/* qr.js — генератор QR-кодов без внешних зависимостей.
   Байтовый режим, коррекция ошибок L, версии 1–9, выбор лучшей из 8 масок.
   Алгоритм по эталонной реализации Project Nayuki (MIT).
   API: window.QRCode.encode(text) → матрица N×N (Uint8Array: 1 = тёмный модуль)
   или null, если текст не помещается. */
(function () {
  'use strict';

  // Параметры коррекции ошибок уровня L по версиям 1–9
  var ECC_PER_BLOCK = [7, 10, 15, 20, 26, 18, 20, 24, 30];
  var NUM_BLOCKS    = [1,  1,  1,  1,  1,  2,  2,  2,  2];
  // Центры выравнивающих шаблонов по версиям
  var ALIGN_POS = [null, null, [6,18], [6,22], [6,26], [6,30], [6,34], [6,22,38], [6,24,42], [6,26,46]];

  // GF(256)
  var EXP = new Uint8Array(512), LOG = new Uint8Array(256);
  (function () {
    var x = 1;
    for (var i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x = (x << 1) ^ ((x & 0x80) ? 0x11d : 0); }
    for (var i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();
  function mul(a, b) { return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]]; }
  function getBit(x, i) { return ((x >>> i) & 1) != 0; }

  // Рид-Соломон: остаток от деления data·x^degree на порождающий многочлен
  function rsGen(degree) {
    var poly = [1];
    for (var i = 0; i < degree; i++) {
      var next = poly.concat([0]);
      for (var j = 0; j < poly.length; j++) next[j + 1] ^= mul(poly[j], EXP[i]);
      poly = next;
    }
    return poly; // старшие степени вперёд, poly[0] = 1
  }
  function rsRemainder(data, degree) {
    var gen = rsGen(degree);
    var res = data.slice();
    for (var k = 0; k < degree; k++) res.push(0);
    for (var i = 0; i < data.length; i++) {
      var lead = res[i];
      if (lead !== 0)
        for (var j = 1; j <= degree; j++) res[i + j] ^= mul(gen[j], lead);
    }
    return res.slice(data.length);
  }

  // Число «сырых» модулей данных (минус служебные шаблоны)
  function rawModules(ver) {
    var result = (16 * ver + 128) * ver + 64;
    if (ver >= 2) {
      var numAlign = Math.floor(ver / 7) + 2;
      result -= (25 * numAlign - 10) * numAlign - 55;
      if (ver >= 7) result -= 36;
    }
    return result;
  }
  function numDataCodewords(ver) {
    var i = ver - 1;
    return Math.floor(rawModules(ver) / 8) - ECC_PER_BLOCK[i] * NUM_BLOCKS[i];
  }

  // UTF-8 кодирование (байтовый режим QR подразумевает UTF-8 по спецификации).
  // Одиночные суррогаты заменяются на U+FFFD, как это делает TextEncoder.
  function toUtf8(str) {
    var out = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length &&
               str.charCodeAt(i + 1) >= 0xdc00 && str.charCodeAt(i + 1) <= 0xdfff) {
        var cp = ((c - 0xd800) << 10) + (str.charCodeAt(i + 1) - 0xdc00) + 0x10000;
        out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
        i++;
      } else if (c >= 0xd800 && c <= 0xdfff) {
        out.push(0xef, 0xbf, 0xbd); // U+FFFD
      } else {
        out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      }
    }
    return out;
  }

  function encode(text) {
    var bytes = toUtf8(String(text));

    // Подбор версии
    var ver = 0;
    for (var v = 1; v <= 9; v++) {
      if (bytes.length + 2 <= numDataCodewords(v)) { ver = v; break; }
    }
    if (!ver) return null;

    var size = ver * 4 + 17;
    var idx = ver - 1;
    var eccLen = ECC_PER_BLOCK[idx];
    var nBlocks = NUM_BLOCKS[idx];
    var dataLen = numDataCodewords(ver);
    var shortLen = Math.floor(dataLen / nBlocks);
    var numShort = nBlocks - (dataLen % nBlocks);

    // Битовый поток: режим 0100 (байт), длина 8 бит, данные, терминатор, паддинг
    var bb = [];
    function put(val, len) { for (var i = len - 1; i >= 0; i--) bb.push((val >>> i) & 1); }
    put(4, 4);
    put(bytes.length, 8);
    for (var i = 0; i < bytes.length; i++) put(bytes[i], 8);
    var cap = dataLen * 8;
    put(0, Math.min(4, cap - bb.length));
    while (bb.length % 8) bb.push(0);
    var pads = [0xEC, 0x11], pi = 0;
    while (bb.length < cap) put(pads[pi++ & 1], 8);
    var dataCW = [];
    for (var i = 0; i < bb.length; i += 8) {
      var b = 0;
      for (var j = 0; j < 8; j++) b = (b << 1) | bb[i + j];
      dataCW.push(b);
    }

    // Блоки данных + ECC, чередование кодовых слов
    var dBlocks = [], eBlocks = [], off = 0;
    for (var i = 0; i < nBlocks; i++) {
      var dLen = shortLen + (i < numShort ? 0 : 1);
      var d = dataCW.slice(off, off + dLen); off += dLen;
      dBlocks.push(d);
      eBlocks.push(rsRemainder(d, eccLen));
    }
    var cw = [];
    for (var j = 0; j <= shortLen; j++)
      for (var i = 0; i < nBlocks; i++)
        if (j < dBlocks[i].length) cw.push(dBlocks[i][j]);
    for (var j = 0; j < eccLen; j++)
      for (var i = 0; i < nBlocks; i++) cw.push(eBlocks[i][j]);

    // --- матрица ---
    var modules = [], isFun = [];
    for (var y = 0; y < size; y++) {
      modules.push(new Uint8Array(size));
      isFun.push(new Uint8Array(size));
    }
    function set(x, yy, dark) { modules[yy][x] = dark ? 1 : 0; isFun[yy][x] = 1; }

    // Временные шаблоны (порядок важен: сначала они, потом «глазки»)
    for (var i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }

    // Поисковые шаблоны (7×7) + разделители (внешняя обводка 9×9)
    function drawFinder(fx, fy) {
      for (var dy = -1; dy <= 7; dy++)
        for (var dx = -1; dx <= 7; dx++) {
          var dist = Math.max(Math.abs(dx - 3), Math.abs(dy - 3));
          var xx = fx + dx, yy2 = fy + dy;
          if (xx >= 0 && xx < size && yy2 >= 0 && yy2 < size)
            set(xx, yy2, dist !== 2 && dist !== 4);
        }
    }
    drawFinder(0, 0);
    drawFinder(size - 7, 0);
    drawFinder(0, size - 7);

    // Выравнивающие шаблоны (5×5), кроме трёх угловых (совпадают с «глазками»)
    var ap = ALIGN_POS[ver];
    if (ap) {
      for (var ai = 0; ai < ap.length; ai++)
        for (var aj = 0; aj < ap.length; aj++) {
          var corner = (ai === 0 && aj === 0) ||
                       (ai === 0 && aj === ap.length - 1) ||
                       (ai === ap.length - 1 && aj === 0);
          if (corner) continue;
          var cx = ap[ai], cy = ap[aj];
          for (var dy = -2; dy <= 2; dy++)
            for (var dx = -2; dx <= 2; dx++)
              set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }
    }

    // Резервируем зоны форматной информации (сами биты — после маскирования)
    function drawFormatBits(mask) {
      // ECL L = 01 (биты 4–3), маска 0–2
      var data = (1 << 3) | mask;
      var rem = data;
      for (var i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      var bits = ((data << 10) | rem) ^ 0x5412; // 15 бит
      // Первая копия
      for (var i = 0; i <= 5; i++) set(8, i, getBit(bits, i));
      set(8, 7, getBit(bits, 6));
      set(8, 8, getBit(bits, 7));
      set(7, 8, getBit(bits, 8));
      for (var i = 9; i < 15; i++) set(14 - i, 8, getBit(bits, i));
      // Вторая копия
      for (var i = 0; i < 8; i++) set(size - 1 - i, 8, getBit(bits, i));
      for (var i = 8; i < 15; i++) set(8, size - 15 + i, getBit(bits, i));
      set(8, size - 8, true); // всегда тёмный модуль
    }
    drawFormatBits(0);

    // Информация о версии (версии 7+)
    if (ver >= 7) {
      var rem2 = ver;
      for (var i = 0; i < 12; i++) rem2 = (rem2 << 1) ^ ((rem2 >>> 11) * 0x1F25);
      var vbits = (ver << 12) | rem2;
      for (var i = 0; i < 18; i++) {
        var bit = getBit(vbits, i);
        var a = size - 11 + (i % 3), b = Math.floor(i / 3);
        set(a, b, bit);
        set(b, a, bit);
      }
    }

    // Кодовые слова зигзагом, пропуская служебные модули
    var bi = 0;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < size; vert++) {
        for (var j = 0; j < 2; j++) {
          var x = right - j;
          var up = ((right + 1) & 2) === 0;
          var yy = up ? size - 1 - vert : vert;
          if (!isFun[yy][x] && bi < cw.length * 8) {
            modules[yy][x] = getBit(cw[bi >>> 3], 7 - (bi & 7)) ? 1 : 0;
            bi++;
          }
        }
      }
    }

    // Маски: применяются ТОЛЬКО к модулям данных (служебные не трогаем)
    function maskBit(m, x, yy) {
      switch (m) {
        case 0: return (x + yy) % 2 === 0;
        case 1: return yy % 2 === 0;
        case 2: return x % 3 === 0;
        case 3: return (x + yy) % 3 === 0;
        case 4: return (Math.floor(x / 3) + Math.floor(yy / 2)) % 2 === 0;
        case 5: return ((x * yy) % 2 + (x * yy) % 3) === 0;
        case 6: return (((x * yy) % 2 + (x * yy) % 3) % 2) === 0;
        case 7: return (((x + yy) % 2 + (x * yy) % 3) % 2) === 0;
      }
      return false;
    }
    function applyMask(m) {
      for (var yy = 0; yy < size; yy++)
        for (var x = 0; x < size; x++)
          if (!isFun[yy][x] && maskBit(m, x, yy)) modules[yy][x] ^= 1;
    }

    // Штрафы по правилам спецификации
    function penalty() {
      var res = 0;
      // N1: серии ≥5 одинаковых (3 + по 1 за каждый лишний)
      for (var yy = 0; yy < size; yy++) {
        var run = 1;
        for (var x = 1; x < size; x++) {
          if (modules[yy][x] === modules[yy][x - 1]) {
            run++;
            if (run === 5) res += 3; else if (run > 5) res++;
          } else run = 1;
        }
      }
      for (var x = 0; x < size; x++) {
        var run = 1;
        for (var yy = 1; yy < size; yy++) {
          if (modules[yy][x] === modules[yy - 1][x]) {
            run++;
            if (run === 5) res += 3; else if (run > 5) res++;
          } else run = 1;
        }
      }
      // N2: блоки 2×2 (по 3)
      for (var yy = 0; yy < size - 1; yy++)
        for (var x = 0; x < size - 1; x++) {
          var c = modules[yy][x];
          if (c === modules[yy][x + 1] && c === modules[yy + 1][x] && c === modules[yy + 1][x + 1]) res += 3;
        }
      // N3: похожие на поисковый шаблон (1011101 с 4 светлыми по бокам)
      var PAT = [1, 0, 1, 1, 1, 0, 1];
      function scanLine(get) {
        var r = 0;
        for (var a = 0; a < size; a++)
          for (var s = 0; s + 7 <= size; s++) {
            var okCore = true;
            for (var k = 0; k < 7; k++)
              if (get(a, s + k) !== PAT[k]) { okCore = false; break; }
            if (!okCore) continue;
            var light = false;
            if (s >= 4) {
              light = true;
              for (var k = 1; k <= 4; k++) if (get(a, s - k)) { light = false; break; }
            }
            if (!light && s + 11 <= size) {
              light = true;
              for (var k = 0; k < 4; k++) if (get(a, s + 7 + k)) { light = false; break; }
            }
            if (light) r += 40;
          }
        return r;
      }
      res += scanLine(function (a, s) { return modules[a][s]; }); // строки
      res += scanLine(function (a, s) { return modules[s][a]; }); // столбцы
      // N4: доля тёмных модулей
      var dark = 0;
      for (var yy = 0; yy < size; yy++)
        for (var x = 0; x < size; x++) dark += modules[yy][x];
      var total = size * size;
      var k = Math.ceil((dark * 20 - total * 10) / total) - 1;
      res += k * 10;
      return res;
    }

    // Выбираем лучшую маску из 8
    var base = modules.map(function (row) { return row.slice(); });
    var best = null, bestPenalty = Infinity;
    for (var m = 0; m < 8; m++) {
      modules = base.map(function (row) { return row.slice(); });
      applyMask(m);
      drawFormatBits(m);
      var p = penalty();
      if (p < bestPenalty) { bestPenalty = p; best = modules; }
    }
    return best;
  }

  window.QRCode = { encode: encode };
})();
