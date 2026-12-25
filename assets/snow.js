// Canvas ambient effects for the hub. Zero dependencies.
// Effects: snow, stars, bubbles, sparks, matrix, aurora.
// Settings live in localStorage: hub.snow ("on"/"off"), hub.fx (effect id),
// hub.snowDensity ("few"/"mid"/"many"). Respects prefers-reduced-motion and
// pauses when the tab is hidden. Colour follows the --snow CSS variable.
(function () {
  'use strict';

  var KEY_ON = 'hub.snow';
  var KEY_FX = 'hub.fx';
  var KEY_DENSITY = 'hub.snowDensity';
  var DENSITY_K = { few: 0.45, mid: 1, many: 1.9 };
  var FX_TYPES = ['snow', 'stars', 'bubbles', 'sparks', 'matrix', 'aurora'];
  var VALID_FX = {
    snow: true,
    stars: true,
    bubbles: true,
    sparks: true,
    matrix: true,
    aurora: true
  };
  var TAU = Math.PI * 2;

  function has(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function read(key, fallback) {
    try {
      var v = window.localStorage.getItem(key);
      return v === null ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (e) {}
  }

  function normalizeType(t) {
    return typeof t === 'string' && has(VALID_FX, t) ? t : 'snow';
  }

  function normalizeDensity(d) {
    return typeof d === 'string' && has(DENSITY_K, d) ? d : 'mid';
  }

  function rand(a, b) {
    return a + Math.random() * (b - a);
  }

  function newCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  var reduced =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var canvas = document.createElement('canvas');
  canvas.className = 'snow';
  canvas.setAttribute('aria-hidden', 'true');
  var ctx = canvas.getContext('2d');

  var rgb = [235, 242, 255];
  var type = normalizeType(read(KEY_FX, 'snow'));
  var density = normalizeDensity(read(KEY_DENSITY, 'mid'));
  var enabled = read(KEY_ON, reduced ? 'off' : 'on') === 'on';
  var width = 0;
  var height = 0;
  var dpr = 1;
  var raf = 0;
  var last = 0;
  var time = 0;
  var builtKey = '';

  function col(a) {
    return (
      'rgba(' +
      rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' +
      (Math.round(a * 1000) / 1000) +
      ')'
    );
  }

  function parseColor(raw) {
    raw = String(raw || '');
    var m = raw.match(/(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/);
    if (m) return [+m[1], +m[2], +m[3]];
    m = raw.match(/#([0-9a-f]{6})\b/i);
    if (m) {
      var n = parseInt(m[1], 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return null;
  }

  function densityK() {
    return has(DENSITY_K, density) ? DENSITY_K[density] : 1;
  }

  function makeGlow(size, stops) {
    var c = newCanvas(size, size);
    var g = c.getContext('2d');
    var cx = size / 2;
    var gr = g.createRadialGradient(cx, cx, 0, cx, cx, cx);
    for (var i = 0; i < stops.length; i++) {
      gr.addColorStop(stops[i][0], col(stops[i][1]));
    }
    g.fillStyle = gr;
    g.beginPath();
    g.arc(cx, cx, cx, 0, TAU);
    g.fill();
    return c;
  }

  // ---------------------------------------------------------------------------
  // 1. Snow: six-ray crystal sprites, depth, spin, drift and twinkle.
  // ---------------------------------------------------------------------------
  var SPRITE_SIZE = 96;
  var SPRITE_ARM = 34;
  var DRAW_K = SPRITE_SIZE / (SPRITE_ARM * 2);
  var VARIANTS = 6;

  function ray(g, x1, y1, x2, y2, w, a) {
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.lineWidth = w;
    g.strokeStyle = col(a);
    g.stroke();
  }

  function dot(g, x, y, r, a) {
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fillStyle = col(a);
    g.fill();
  }

  function branch(g, x, len, dir, w, a) {
    ray(g, x, 0, x + len * 0.5, dir * len * 0.864, w, a);
  }

  function six(g, fn) {
    for (var i = 0; i < 6; i++) {
      g.save();
      g.rotate((i * Math.PI) / 3);
      fn(g, i);
      g.restore();
    }
  }

  function polygon(g, radius, rot) {
    g.beginPath();
    for (var i = 0; i < 6; i++) {
      var a = (i * Math.PI) / 3 + (rot || 0);
      var x = Math.cos(a) * radius;
      var y = Math.sin(a) * radius;
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.closePath();
  }

  function drawClassic(g) {
    six(g, function (g) {
      ray(g, 3, 0, SPRITE_ARM, 0, 2.4, 0.95);
      branch(g, SPRITE_ARM * 0.55, 9.5, -1, 2.0, 0.9);
      branch(g, SPRITE_ARM * 0.55, 9.5, 1, 2.0, 0.9);
      branch(g, SPRITE_ARM * 0.8, 6.0, -1, 1.7, 0.85);
      branch(g, SPRITE_ARM * 0.8, 6.0, 1, 1.7, 0.85);
      dot(g, SPRITE_ARM, 0, 1.8, 0.95);
    });
    polygon(g, 5.2, Math.PI / 6);
    g.lineWidth = 1.6;
    g.strokeStyle = col(0.85);
    g.stroke();
  }

  function drawFern(g) {
    six(g, function (g) {
      ray(g, 3, 0, SPRITE_ARM, 0, 2.2, 0.95);
      branch(g, SPRITE_ARM * 0.36, 8.2, -1, 1.9, 0.88);
      branch(g, SPRITE_ARM * 0.36, 8.2, 1, 1.9, 0.88);
      branch(g, SPRITE_ARM * 0.58, 6.8, -1, 1.8, 0.86);
      branch(g, SPRITE_ARM * 0.58, 6.8, 1, 1.8, 0.86);
      branch(g, SPRITE_ARM * 0.78, 4.8, -1, 1.6, 0.82);
      branch(g, SPRITE_ARM * 0.78, 4.8, 1, 1.6, 0.82);
      dot(g, SPRITE_ARM, 0, 1.6, 0.95);
    });
    dot(g, 0, 0, 2.8, 0.95);
  }

  function drawStar(g) {
    six(g, function (g) {
      ray(g, 2, 0, SPRITE_ARM, 0, 1.7, 0.9);
      branch(g, SPRITE_ARM * 0.68, 5.4, -1, 1.6, 0.82);
      branch(g, SPRITE_ARM * 0.68, 5.4, 1, 1.6, 0.82);
      dot(g, SPRITE_ARM, 0, 2.1, 0.95);
      dot(g, 0, 0, 1.7, 0.85);
    });
  }

  function drawPlate(g) {
    polygon(g, SPRITE_ARM * 0.8, 0);
    g.fillStyle = col(0.08);
    g.fill();
    g.lineWidth = 1.7;
    g.strokeStyle = col(0.75);
    g.stroke();
    six(g, function (g) {
      ray(g, 3, 0, SPRITE_ARM, 0, 2.2, 0.92);
      dot(g, SPRITE_ARM, 0, 1.7, 0.95);
      dot(g, SPRITE_ARM * 0.8, 0, 1.5, 0.9);
    });
    dot(g, 0, 0, 3.2, 0.92);
  }

  function drawDiamond(g) {
    six(g, function (g) {
      ray(g, 3, 0, SPRITE_ARM * 0.9, 0, 2.0, 0.92);
      branch(g, SPRITE_ARM * 0.52, 8.2, -1, 1.9, 0.88);
      branch(g, SPRITE_ARM * 0.52, 8.2, 1, 1.9, 0.88);
      branch(g, SPRITE_ARM * 0.74, 5.2, -1, 1.7, 0.84);
      branch(g, SPRITE_ARM * 0.74, 5.2, 1, 1.7, 0.84);
      g.beginPath();
      g.moveTo(SPRITE_ARM * 0.84, -3.1);
      g.lineTo(SPRITE_ARM + 1, 0);
      g.lineTo(SPRITE_ARM * 0.84, 3.1);
      g.closePath();
      g.fillStyle = col(0.18);
      g.fill();
      g.lineWidth = 1.5;
      g.strokeStyle = col(0.9);
      g.stroke();
    });
    polygon(g, 4.8, Math.PI / 6);
    g.lineWidth = 1.5;
    g.strokeStyle = col(0.82);
    g.stroke();
  }

  function drawSpark(g) {
    six(g, function (g) {
      ray(g, 0, 0, SPRITE_ARM + 1, 0, 1.4, 0.82);
      dot(g, SPRITE_ARM + 1, 0, 1.7, 0.9);
    });
    for (var i = 0; i < 6; i++) {
      g.save();
      g.rotate((i * Math.PI) / 3 + Math.PI / 6);
      ray(g, 0, 0, SPRITE_ARM * 0.54, 0, 1.2, 0.58);
      dot(g, SPRITE_ARM * 0.54, 0, 1.2, 0.68);
      g.restore();
    }
    dot(g, 0, 0, 2.5, 0.95);
  }

  var DRAWERS = [
    drawClassic, drawFern, drawStar, drawPlate, drawDiamond, drawSpark
  ];

  function makeSnowSprite(drawer) {
    var c = newCanvas(SPRITE_SIZE, SPRITE_SIZE);
    var g = c.getContext('2d');
    var cx = SPRITE_SIZE / 2;

    g.lineCap = 'round';
    g.lineJoin = 'round';

    var halo = g.createRadialGradient(cx, cx, 0, cx, cx, 44);
    halo.addColorStop(0, col(0.2));
    halo.addColorStop(0.36, col(0.08));
    halo.addColorStop(1, col(0));
    g.fillStyle = halo;
    g.beginPath();
    g.arc(cx, cx, 44, 0, TAU);
    g.fill();

    g.save();
    g.translate(cx, cx);
    g.globalAlpha = 0.5;
    g.shadowColor = col(0.8);
    g.shadowBlur = 5;
    drawer(g);
    g.restore();

    g.save();
    g.translate(cx, cx);
    g.globalAlpha = 0.96;
    drawer(g);
    g.restore();

    return c;
  }

  function makeFlake(fx, spawned) {
    var depth = Math.pow(Math.random(), 1.35);
    var r = 1.15 + depth * 6.25;
    return {
      depth: depth,
      x: rand(-12, fx.W + 12),
      y: spawned ? rand(-fx.H * 0.25, fx.H) : rand(-40, -8),
      r: r,
      variant: (Math.random() * VARIANTS) | 0,
      speed: 10 + depth * 30 + rand(0, 7),
      amp: 5 + depth * 14 + Math.random() * 8,
      sway: rand(0.22, 0.62),
      phase: rand(0, TAU),
      twinkle: rand(0.5, 1.7),
      rot: rand(0, TAU),
      spin: rand(0.18, 0.62) * (Math.random() < 0.5 ? -1 : 1),
      windK: 0.55 + depth * 0.8,
      opacity: 0.5 + depth * 0.46
    };
  }

  var snowFx = {
    W: 0,
    H: 0,
    flakes: [],
    sprites: [],
    buildSprites: function () {
      this.sprites = [];
      for (var i = 0; i < VARIANTS; i++) {
        this.sprites.push(makeSnowSprite(DRAWERS[i]));
      }
    },
    layout: function (W, H) {
      this.W = W;
      this.H = H;
      var n = Math.round(((W * H) / 7200) * densityK());
      n = Math.max(18, Math.min(190, n));
      var list = [];
      for (var i = 0; i < n; i++) list.push(makeFlake(this, true));
      list.sort(function (a, b) {
        return a.depth - b.depth;
      });
      this.flakes = list;
    },
    step: function (dt, t) {
      var W = this.W;
      var H = this.H;
      var wind = Math.sin(t * 0.22) * 8 + Math.sin(t * 0.07) * 4.5;
      var list = this.flakes;
      for (var i = 0; i < list.length; i++) {
        var f = list[i];
        f.y += f.speed * dt;
        f.x +=
          (Math.sin(t * f.sway + f.phase) * f.amp + wind * f.windK) * dt;
        f.rot += f.spin * dt;
        if (f.y > H + f.r * 2.4) {
          f.y = -f.r * 2.4 - rand(4, 28);
          f.x = rand(-12, W + 12);
          f.phase = rand(0, TAU);
        }
        if (f.x > W + 14) f.x = -14;
        else if (f.x < -14) f.x = W + 14;
      }
    },
    draw: function (ctx, t) {
      var list = this.flakes;
      var sprites = this.sprites;
      for (var i = 0; i < list.length; i++) {
        var f = list[i];
        var alpha =
          f.opacity * (0.72 + 0.28 * Math.sin(t * f.twinkle + f.phase));
        var d = f.r * 2 * DRAW_K;
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        ctx.globalAlpha = alpha < 0.03 ? 0.03 : alpha;
        ctx.drawImage(sprites[f.variant], -d / 2, -d / 2, d, d);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
  };

  // ---------------------------------------------------------------------------
  // 2. Stars: soft dust with glints, slow drift, twinkle and rare comets.
  // ---------------------------------------------------------------------------
  function makeStarSprite(kind) {
    var S = 64;
    var c = newCanvas(S, S);
    var g = c.getContext('2d');
    var cx = S / 2;
    var cy = S / 2;

    function rayLine(dx, dy, len, w, a) {
      var x0 = cx - dx * len;
      var y0 = cy - dy * len;
      var x1 = cx + dx * len;
      var y1 = cy + dy * len;
      var gr = g.createLinearGradient(x0, y0, x1, y1);
      gr.addColorStop(0, col(0));
      gr.addColorStop(0.5, col(a));
      gr.addColorStop(1, col(0));
      g.strokeStyle = gr;
      g.lineWidth = w;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
    }

    if (kind === 1 || kind === 2) {
      rayLine(1, 0, 29, 1.4, 0.85);
      rayLine(0, 1, 29, 1.4, 0.85);
      if (kind === 2) {
        rayLine(0.7071, 0.7071, 17, 1.0, 0.5);
        rayLine(0.7071, -0.7071, 17, 1.0, 0.5);
      }
    }

    var gr = g.createRadialGradient(cx, cy, 0, cx, cy, 30);
    if (kind === 3) {
      gr.addColorStop(0, col(0.48));
      gr.addColorStop(0.16, col(0.22));
      gr.addColorStop(0.5, col(0.06));
      gr.addColorStop(1, col(0));
    } else {
      gr.addColorStop(0, col(0.98));
      gr.addColorStop(0.08, col(0.82));
      gr.addColorStop(0.2, col(0.26));
      gr.addColorStop(0.5, col(0.06));
      gr.addColorStop(1, col(0));
    }
    g.fillStyle = gr;
    g.beginPath();
    g.arc(cx, cy, 30, 0, TAU);
    g.fill();
    return c;
  }

  function makeStar() {
    return {
      depth: 0,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 0,
      variant: 0,
      phase: 0,
      freq: 0,
      opacity: 0,
      rot: 0,
      spin: 0
    };
  }

  function reseedStar(s, initial, W, H) {
    var depth = Math.pow(Math.random(), 1.35);
    s.depth = depth;
    s.variant = (Math.random() * 4) | 0;
    s.x = initial ? rand(-10, W + 10) : rand(-10, W + 10);
    s.y = initial ? rand(-10, H + 10) : rand(-10, H + 10);
    var k = 0.32 + depth * 0.95;
    s.vx = rand(-3.2, 3.2) * k;
    s.vy = rand(-3.0, 2.4) * k;
    s.size = 13 + depth * 36 + (s.variant === 1 || s.variant === 2 ? 6 : 0);
    s.phase = rand(0, TAU);
    s.freq = rand(0.5, 1.7);
    s.opacity = 0.32 + depth * 0.6;
    s.rot = rand(0, TAU);
    s.spin = (s.variant === 1 || s.variant === 2 ? rand(-0.12, 0.12) : 0);
  }

  var starsFx = {
    W: 0,
    H: 0,
    stars: [],
    sprites: [],
    head: null,
    comets: [],
    cometTimer: 3,
    buildSprites: function () {
      this.sprites = [
        makeStarSprite(0),
        makeStarSprite(1),
        makeStarSprite(2),
        makeStarSprite(3)
      ];
      this.head = makeGlow(48, [
        [0, 1],
        [0.12, 0.85],
        [0.34, 0.32],
        [0.68, 0.07],
        [1, 0]
      ]);
    },
    layout: function (W, H) {
      this.W = W;
      this.H = H;
      var n = Math.round(((W * H) / 5200) * densityK());
      n = Math.max(26, Math.min(230, n));
      var list = [];
      for (var i = 0; i < n; i++) {
        var s = makeStar();
        reseedStar(s, true, W, H);
        list.push(s);
      }
      list.sort(function (a, b) {
        return a.depth - b.depth;
      });
      this.stars = list;
      this.comets = [];
      this.cometTimer = rand(2.5, 6.5);
    },
    spawnComet: function () {
      var W = this.W;
      var H = this.H;
      var left = Math.random() < 0.5;
      var ang = rand(0.3, 0.62);
      var speed = rand(170, 300);
      var vx = Math.cos(ang) * speed * (left ? -1 : 1);
      var vy = Math.sin(ang) * speed;
      this.comets.push({
        x: left ? rand(W * 0.25, W * 1.05) : rand(-W * 0.05, W * 0.75),
        y: rand(-30, H * 0.3),
        vx: vx,
        vy: vy,
        life: rand(0.9, 1.7),
        age: 0,
        len: rand(110, 220),
        size: rand(1.5, 2.6)
      });
    },
    step: function (dt, t) {
      var W = this.W;
      var H = this.H;
      var list = this.stars;
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.rot += s.spin * dt;
        if (s.x < -18) s.x = W + 18;
        else if (s.x > W + 18) s.x = -18;
        if (s.y < -18) s.y = H + 18;
        else if (s.y > H + 18) s.y = -18;
      }

      this.cometTimer -= dt;
      if (this.cometTimer <= 0 && this.comets.length < 2) {
        this.spawnComet();
        var mult = density === 'few' ? 1.35 : density === 'many' ? 0.72 : 1;
        this.cometTimer = rand(4.5, 10.5) * mult;
      }
      var cs = this.comets;
      for (i = cs.length - 1; i >= 0; i--) {
        var cm = cs[i];
        cm.age += dt;
        cm.x += cm.vx * dt;
        cm.y += cm.vy * dt;
        if (
          cm.age >= cm.life ||
          cm.y > H + 80 ||
          cm.x < -160 ||
          cm.x > W + 160
        ) {
          cs.splice(i, 1);
        }
      }
    },
    draw: function (ctx, t) {
      var list = this.stars;
      var sprites = this.sprites;
      var i;
      for (i = 0; i < list.length; i++) {
        var s = list[i];
        var tw = 0.5 + 0.5 * Math.sin(t * s.freq + s.phase);
        tw = 0.28 + 0.72 * Math.pow(tw, 1.2);
        var a = s.opacity * tw;
        if (a < 0.02) continue;
        ctx.globalAlpha = a > 1 ? 1 : a;
        var size = s.size;
        if (s.variant === 1 || s.variant === 2) {
          ctx.save();
          ctx.translate(s.x, s.y);
          ctx.rotate(s.rot);
          ctx.drawImage(
            sprites[s.variant],
            -size / 2,
            -size / 2,
            size,
            size
          );
          ctx.restore();
        } else {
          ctx.drawImage(
            sprites[s.variant],
            s.x - size / 2,
            s.y - size / 2,
            size,
            size
          );
        }
      }

      var cs = this.comets;
      for (i = 0; i < cs.length; i++) {
        var cm = cs[i];
        var p = cm.age / cm.life;
        var fade = Math.min(1, p / 0.12) * Math.min(1, (1 - p) / 0.32);
        if (fade <= 0.01) continue;
        var sp = Math.sqrt(cm.vx * cm.vx + cm.vy * cm.vy) || 1;
        var ux = cm.vx / sp;
        var uy = cm.vy / sp;
        var tx = cm.x - ux * cm.len;
        var ty = cm.y - uy * cm.len;
        var gr = ctx.createLinearGradient(cm.x, cm.y, tx, ty);
        gr.addColorStop(0, col(0.75));
        gr.addColorStop(0.35, col(0.3));
        gr.addColorStop(1, col(0));
        ctx.lineCap = 'round';
        ctx.strokeStyle = gr;
        ctx.globalAlpha = fade * 0.42;
        ctx.lineWidth = cm.size * 2.4;
        ctx.beginPath();
        ctx.moveTo(cm.x, cm.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        ctx.globalAlpha = fade * 0.95;
        ctx.lineWidth = cm.size;
        ctx.beginPath();
        ctx.moveTo(cm.x, cm.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        var hs = cm.size * 13;
        ctx.globalAlpha = fade;
        ctx.drawImage(this.head, cm.x - hs / 2, cm.y - hs / 2, hs, hs);
      }
      ctx.globalAlpha = 1;
    }
  };

  //@@NEXT@@
})();
