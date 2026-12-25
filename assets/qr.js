/* qr.js — компактный генератор QR-кода (байтовый режим, EC L, версии 1–4, маска 0)
   Генерация матрицы без внешних зависимостей. Использование:
   var matrix = QRCode.encode(text); // Uint8Array[] (1=чёрный, 0=белый), size x size
*/
(function () {
  var EXP = new Uint8Array(512);
  var LOG = new Uint8Array(256);
  var v = 1;
  for (var i = 0; i < 256; i++) {
    EXP[i] = v;
    LOG[v] = i;
    v = (v << 1) ^ ((v & 0x80) ? 0x11D : 0);
  }
  for (var i = 256; i < 512; i++) EXP[i] = EXP[i - 256];

  function mul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  // Version info: [width, ecCodewords, dataCodewords]
  var VERSIONS = [
    null,
    [21, 7, 19],
    [25, 10, 34],
    [29, 15, 55],
    [33, 20, 80],
  ];

  var PAD = [0xEC, 0x11];

  function toBin(n, len) {
    var b = "";
    for (var k = len - 1; k >= 0; k--) b += (n >> k) & 1;
    return b;
  }

  function rsEncode(msg, nsym) {
    var gen = [1];
    for (var i = 0; i < nsym; i++) {
      var g = [1];
      for (var j = 0; j < gen.length; j++) g.push(mul(gen[j], EXP[i]));
      gen = g;
    }
    var mc = msg.concat(new Array(nsym).fill(0));
    for (var i = 0; i < msg.length; i++) {
      var coef = mc[i];
      if (coef !== 0) {
        var l = LOG[coef];
        for (var j = 1; j < gen.length; j++)
          mc[i + j] ^= EXP[(LOG[gen[j]] + l) % 255];
      }
    }
    return mc.slice(-nsym);
  }

  function encode(text) {
    var bytes = [];
    for (var i = 0; i < text.length; i++) bytes.push(text.charCodeAt(i) & 0xff);

    // find version
    var ver = 1;
    while (ver < VERSIONS.length - 1) {
      var vv = VERSIONS[ver];
      if (bytes.length + 2 /* mode+count overhead */ <= vv[2]) break;
      ver++;
    }
    var vv = VERSIONS[ver];
    var size = vv[0];
    var nsym = vv[1];
    var dataWords = vv[2];

    // bit stream: mode(4) + char count(8) + data + terminator
    var bits = "0100"; // byte mode
    bits += toBin(bytes.length, 8);
    for (var i = 0; i < bytes.length; i++) bits += toBin(bytes[i], 8);

    var totalBits = dataWords * 8;
    var rem = totalBits - bits.length;
    var padBits = rem > 4 ? 4 : rem;
    bits += toBin(0, padBits);
    while (bits.length % 8 !== 0) bits += "0";
    var padIdx = 0;
    while (bits.length < totalBits) {
      bits += toBin(PAD[padIdx % 2], 8);
      padIdx++;
    }

    var codewords = [];
    for (var i = 0; i < bits.length; i += 8)
      codewords.push(parseInt(bits.slice(i, i + 8), 2));

    var ec = rsEncode(codewords, nsym);
    var cw = codewords.concat(ec);

    var cwBits = "";
    for (var i = 0; i < cw.length; i++) cwBits += toBin(cw[i], 8);

    // matrix
    var matrix = [];
    for (var r = 0; r < size; r++) matrix.push(new Uint8Array(size));

    function set(r, c, val) {
      if (r >= 0 && r < size && c >= 0 && c < size) matrix[r][c] = val;
    }

    function addPattern(r, c) {
      for (var i = 0; i < 7; i++) {
        set(r + i, c, i === 0 || i === 6 ? 1 : 0);
        set(r, c + i, i === 0 || i === 6 ? 1 : 0);
        set(r + i, c + 6, i === 0 || i === 6 ? 1 : 0);
        set(r + 6, c + i, i === 0 || i === 6 ? 1 : 0);
      }
      for (var i = 1; i < 6; i++)
        for (var j = 1; j < 6; j++)
          set(r + i, c + j, i > 1 && i < 5 && j > 1 && j < 5 ? 1 : 0);
      for (var i = -1; i < 8; i++) {
        set(r - 1 + i, c - 1, 0);
        set(r - 1, c - 1 + i, 0);
        set(r - 1 + i, c + 7, 0);
        set(r + 7, c - 1 + i, 0);
      }
    }
    addPattern(0, 0);
    addPattern(0, size - 7);
    addPattern(size - 7, 0);

    for (var i = 8; i < size - 8; i++) {
      set(i, 6, i % 2);
      set(6, i, i % 2);
    }

    // alignment patterns (versions 2+)
    if (size >= 25) {
      var apos = size === 25 ? [6, 18] : size === 29 ? [6, 22] : [6, 26];
      for (var ai = 0; ai < apos.length; ai++)
        for (var aj = 0; aj < apos.length; aj++) {
          if ((ai === 0 && aj === 0) || (ai === apos.length - 1 && aj === 0) || (ai === 0 && aj === apos.length - 1)) continue;
          addPattern(apos[ai] - 2, apos[aj] - 2);
        }
    }

    // place data (zigzag)
    var bitIdx = 0;
    var upward = true;
    var col = size - 1;
    while (col > 0) {
      if (col === 6) col--;
      for (var pair = 0; pair < 2; pair++) {
        var c = col - pair;
        var rows = upward
          ? [size - 1, size - 2, 0, 1, 2, 3, 4, 5]
          : [0, 1, 2, 3, 4, 5, size - 1, size - 2];
        for (var ri = 0; ri < rows.length; ri++) {
          var r = rows[ri];
          if (r >= 0 && r < size && matrix[r][c] === 0) {
            matrix[r][c] = bitIdx < cwBits.length ? parseInt(cwBits[bitIdx++], 2) : 0;
          }
        }
      }
      col -= 2;
      upward = !upward;
    }

    // mask pattern 0
    var best = matrix;
    var minPenalty = Infinity;
    for (var m = 0; m < 1; m++) {
      var mask = [];
      for (var r = 0; r < size; r++) mask.push(new Uint8Array(size));
      for (var r = 0; r < size; r++)
        for (var c = 0; c < size; c++)
          mask[r][c] = matrix[r][c] ^ ((r + c) % 2 === 0 ? 1 : 0);
      var penalty = 0;
      for (var r = 0; r < size; r++)
        for (var c = 0; c < size; c++) {
          if (c < size - 3 && mask[r][c] && mask[r][c + 1] && mask[r][c + 2] && mask[r][c + 3]) penalty += 3;
          if (r < size - 3 && mask[r][c] && mask[r + 1][c] && mask[r + 2][c] && mask[r + 3][c]) penalty += 3;
        }
      if (penalty < minPenalty) { minPenalty = penalty; best = mask; }
    }

    // format info (EC L, mask 0)
    var formatData = 0b0100000;
    var genPoly = 0b10100110111;
    var f = formatData << 10;
    for (var i = 14; i >= 0; i--)
      if ((f >> i) & 1) f ^= genPoly << i;
    var formatBits = toBin((formatData << 10) ^ f, 15);
    var fmtIdx = 0;
    for (var i = 0; i < 8; i++) {
      best[8][i] = parseInt(formatBits[fmtIdx++], 2);
      best[i][8] = parseInt(formatBits[fmtIdx++], 2);
    }
    best[8][7] = parseInt(formatBits[fmtIdx++], 2);
    best[8][8] = parseInt(formatBits[fmtIdx++], 2);
    best[7][8] = parseInt(formatBits[fmtIdx++], 2);
    for (var i = 0; i < 7; i++) {
      best[size - 1 - i][8] = parseInt(formatBits[fmtIdx++], 2);
      best[8][size - 1 - i] = parseInt(formatBits[fmtIdx++], 2);
    }

    return best;
  }

  window.QRCode = { encode: encode };
})();
