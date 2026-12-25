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
    s.x = rand(-10, W + 10);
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

  // ---------------------------------------------------------------------------
  // 3. Bubbles: translucent rising rings with highlights, sway and top pop.
  // ---------------------------------------------------------------------------
  function makeBubbleSprite(variant) {
    var S = 128;
    var c = newCanvas(S, S);
    var g = c.getContext('2d');
    var cx = 64;
    var cy = 64;
    var R = 52;

    var body = g.createRadialGradient(cx - 10, cy - 12, 2, cx, cy, R + 2);
    body.addColorStop(0, col(0.02));
    body.addColorStop(0.58, col(0.045));
    body.addColorStop(0.86, col(0.09));
    body.addColorStop(0.97, col(0.19));
    body.addColorStop(1, col(0.05));
    g.beginPath();
    g.arc(cx, cy, R, 0, TAU);
    g.fillStyle = body;
    g.fill();

    g.lineWidth = 2.6;
    g.strokeStyle = col(0.44);
    g.beginPath();
    g.arc(cx, cy, R, 0, TAU);
    g.stroke();

    g.lineWidth = 1;
    g.strokeStyle = col(0.14);
    g.beginPath();
    g.arc(cx, cy, R - 5, 0, TAU);
    g.stroke();

    g.beginPath();
    g.arc(cx, cy, R - 7, 0.35, 1.45);
    g.strokeStyle = col(0.22);
    g.lineWidth = 3;
    g.stroke();

    var ox = [-21, -16, -24][variant];
    var oy = [-23, -27, -17][variant];
    var ang = [-0.72, -0.48, -0.95][variant];
    g.save();
    g.translate(cx + ox, cy + oy);
    g.rotate(ang);
    var hl = g.createRadialGradient(0, 0, 0, 0, 0, 17);
    hl.addColorStop(0, col(0.78));
    hl.addColorStop(0.35, col(0.42));
    hl.addColorStop(1, col(0));
    g.fillStyle = hl;
    g.beginPath();
    g.ellipse(0, 0, 16, 8, 0, 0, TAU);
    g.fill();
    g.restore();

    var hl2 = g.createRadialGradient(cx + 20, cy + 22, 0, cx + 20, cy + 22, 7);
    hl2.addColorStop(0, col(0.3));
    hl2.addColorStop(1, col(0));
    g.fillStyle = hl2;
    g.beginPath();
    g.arc(cx + 20, cy + 22, 7, 0, TAU);
    g.fill();

    return c;
  }

  var BUBBLE_K = 64 / 52;

  function reseedBubble(b, fx, initial) {
    var depth = Math.pow(Math.random(), 1.15);
    b.depth = depth;
    b.r = 4.5 + depth * 21;
    b.size = b.r * 2 * BUBBLE_K;
    b.baseX = rand(0, fx.W);
    b.x = b.baseX;
    b.y = initial
      ? rand(0, fx.H)
      : fx.H + b.r * 2 + rand(6, Math.max(20, fx.H * 0.4));
    b.speed = 14 + depth * 40 + rand(0, 10);
    b.amp = 4 + depth * 16;
    b.freq = rand(0.35, 0.9);
    b.phase = rand(0, TAU);
    b.wobble = rand(1.2, 2.6);
    b.wphase = rand(0, TAU);
    b.variant = (Math.random() * 3) | 0;
    b.alpha = 0.34 + depth * 0.52;
    b.pop = -1;
  }

  var bubblesFx = {
    W: 0,
    H: 0,
    list: [],
    sprites: [],
    buildSprites: function () {
      this.sprites = [
        makeBubbleSprite(0),
        makeBubbleSprite(1),
        makeBubbleSprite(2)
      ];
    },
    layout: function (W, H) {
      this.W = W;
      this.H = H;
      var n = Math.round(((W * H) / 13500) * densityK());
      n = Math.max(10, Math.min(95, n));
      var list = [];
      for (var i = 0; i < n; i++) {
        var b = {};
        reseedBubble(b, this, true);
        list.push(b);
      }
      list.sort(function (a, b) {
        return a.depth - b.depth;
      });
      this.list = list;
    },
    step: function (dt, t) {
      var W = this.W;
      var H = this.H;
      var list = this.list;
      for (var i = 0; i < list.length; i++) {
        var b = list[i];
        if (b.pop >= 0) {
          b.pop += dt / 0.36;
          if (b.pop >= 1) reseedBubble(b, this, false);
          continue;
        }
        b.y -= b.speed * dt;
        b.x =
          b.baseX +
          Math.sin(t * b.freq + b.phase) * b.amp +
          Math.sin(t * b.freq * 0.43 + b.phase * 2.1) * b.amp * 0.25;
        if (b.y < b.r + 4) {
          b.pop = 0;
        }
        if (b.x < -b.r * 2) b.baseX += W + b.r * 4;
        else if (b.x > W + b.r * 2) b.baseX -= W + b.r * 4;
      }
    },
    draw: function (ctx, t) {
      var list = this.list;
      var sprites = this.sprites;
      for (var i = 0; i < list.length; i++) {
        var b = list[i];
        if (b.pop >= 0) {
          var p = b.pop;
          var rr = b.r * (1 + 0.55 * p);
          ctx.globalAlpha = 1;
          ctx.strokeStyle = col((1 - p) * 0.42 * (0.45 + b.depth * 0.55));
          ctx.lineWidth = 1.2 + (1 - p) * 0.8;
          ctx.beginPath();
          ctx.arc(b.x, b.y, rr, 0, TAU);
          ctx.stroke();
          continue;
        }
        var sw = Math.sin(t * b.wobble + b.wphase);
        var flick = 0.88 + 0.12 * Math.sin(t * 1.3 + b.wphase);
        ctx.globalAlpha = b.alpha * flick;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.scale(1 + sw * 0.035, 1 - sw * 0.035);
        ctx.drawImage(
          sprites[b.variant],
          -b.size / 2,
          -b.size / 2,
          b.size,
          b.size
        );
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
  };

  // ---------------------------------------------------------------------------
  // 4. Sparks: rising embers with flicker, short tails, swirls and mini bursts.
  // ---------------------------------------------------------------------------
  var SPARK_FACTOR = { few: 1.4, mid: 1, many: 0.72 };

  function reseedSpark(s, fx, initial) {
    var depth = Math.pow(Math.random(), 1.2);
    s.depth = depth;
    s.r = 0.65 + depth * 1.5;
    s.speed = 20 + depth * 55 + rand(0, 18);
    s.baseX = rand(-10, fx.W + 10);
    s.y = initial ? rand(-20, fx.H) : fx.H + rand(8, 50);
    s.amp = 6 + depth * 20;
    s.freq = rand(0.5, 1.5);
    s.phase = rand(0, TAU);
    s.flicker = rand(2.2, 6.5);
    s.opacity = 0.38 + depth * 0.56;
    s.tail = rand(0.10, 0.19);
    s.x = s.baseX;
  }

  var sparksFx = {
    W: 0,
    H: 0,
    list: [],
    glow: null,
    bursts: [],
    flashes: [],
    burstTimer: 2,
    buildSprites: function () {
      this.glow = makeGlow(64, [
        [0, 1],
        [0.1, 0.94],
        [0.25, 0.44],
        [0.55, 0.1],
        [1, 0]
      ]);
    },
    layout: function (W, H) {
      this.W = W;
      this.H = H;
      var n = Math.round(((W * H) / 9000) * densityK());
      n = Math.max(18, Math.min(150, n));
      var list = [];
      for (var i = 0; i < n; i++) {
        var s = {};
        reseedSpark(s, this, true);
        list.push(s);
      }
      list.sort(function (a, b) {
        return a.depth - b.depth;
      });
      this.list = list;
      this.bursts = [];
      this.flashes = [];
      this.burstTimer = rand(1.2, 3.6);
    },
    spawnBurst: function () {
      var W = this.W;
      var H = this.H;
      var cx = rand(W * 0.12, W * 0.88);
      var cy = rand(H * 0.32, H * 0.92);
      var count = 5 + ((Math.random() * 4) | 0);
      if (density === 'many') count += 2;
      else if (density === 'few') count = Math.max(4, count - 1);
      for (var i = 0; i < count; i++) {
        var ang = -Math.PI / 2 + rand(-1.55, 1.55);
        var sp = rand(18, 78);
        this.bursts.push({
          x: cx + rand(-3, 3),
          y: cy + rand(-3, 3),
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp,
          age: 0,
          life: rand(0.45, 1.0),
          r: rand(0.55, 1.45),
          phase: rand(0, TAU)
        });
      }
      if (this.bursts.length > 90) {
        this.bursts.splice(0, this.bursts.length - 90);
      }
      this.flashes.push({
        x: cx,
        y: cy,
        age: 0,
        life: rand(0.32, 0.52),
        rad: rand(24, 48)
      });
      if (this.flashes.length > 6) this.flashes.shift();
    },
    step: function (dt, t) {
      var W = this.W;
      var H = this.H;
      var list = this.list;
      var i;
      for (i = 0; i < list.length; i++) {
        var s = list[i];
        s.y -= s.speed * dt;
        s.baseX += Math.sin(t * 0.25 + s.phase) * 6 * dt;
        s.x =
          s.baseX +
          Math.sin(t * s.freq + s.phase) * s.amp +
          Math.sin(t * s.freq * 0.47 + s.phase * 1.9) * s.amp * 0.3;
        if (s.y < -25) {
          s.y = H + rand(8, 50);
          s.baseX = rand(-10, W + 10);
          s.x = s.baseX;
          s.phase = rand(0, TAU);
        }
      }

      this.burstTimer -= dt;
      if (this.burstTimer <= 0) {
        this.spawnBurst();
        var mult = density === 'few' ? 1.35 : density === 'many' ? 0.72 : 1;
        this.burstTimer = rand(2.8, 6.4) * mult;
      }
      for (i = this.bursts.length - 1; i >= 0; i--) {
        var p = this.bursts[i];
        p.age += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 1 - Math.min(1, 0.9 * dt);
        p.vy -= 12 * dt;
        if (p.age >= p.life || p.y < -30) this.bursts.splice(i, 1);
      }
      for (i = this.flashes.length - 1; i >= 0; i--) {
        var f = this.flashes[i];
        f.age += dt;
        if (f.age >= f.life) this.flashes.splice(i, 1);
      }
    },
    drawSpark: function (ctx, x, y, vx, vy, r, a, glow) {
      var tx = x - vx * 0.11;
      var ty = y - vy * 0.11;
      var mx = x - vx * 0.055;
      var my = y - vy * 0.055;
      ctx.lineCap = 'round';
      ctx.strokeStyle = col(a * 0.36);
      ctx.lineWidth = r * 1.05;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.strokeStyle = col(a * 0.62);
      ctx.lineWidth = r * 0.85;
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.lineTo(x, y);
      ctx.stroke();
      var hs = r * 8.5;
      ctx.globalAlpha = a > 1 ? 1 : a;
      ctx.drawImage(glow, x - hs / 2, y - hs / 2, hs, hs);
    },
    draw: function (ctx, t) {
      var glow = this.glow;
      var i;
      for (i = 0; i < this.flashes.length; i++) {
        var f = this.flashes[i];
        var fp = f.age / f.life;
        var fr = f.rad * (0.55 + 0.65 * fp) * 2;
        ctx.globalAlpha = (1 - fp) * (1 - fp) * 0.55;
        ctx.drawImage(glow, f.x - fr / 2, f.y - fr / 2, fr, fr);
      }
      ctx.globalAlpha = 1;
      for (i = 0; i < this.bursts.length; i++) {
        var p = this.bursts[i];
        var life = 1 - p.age / p.life;
        var a =
          life *
          (0.62 + 0.38 * Math.sin(t * 13 + p.phase)) *
          (0.65 + p.r * 0.25);
        if (a <= 0.02) continue;
        this.drawSpark(ctx, p.x, p.y, p.vx, p.vy, p.r, a, glow);
        ctx.globalAlpha = 1;
      }
      var list = this.list;
      for (i = 0; i < list.length; i++) {
        var s = list[i];
        var fl =
          (0.58 + 0.42 * Math.sin(t * s.flicker + s.phase)) *
          (0.82 + 0.18 * Math.sin(t * s.flicker * 2.3 + s.phase * 1.7));
        var a2 = s.opacity * fl;
        if (a2 <= 0.03) continue;
        var vx =
          Math.cos(t * s.freq + s.phase) * s.amp * s.freq +
          Math.sin(t * 0.25 + s.phase) * 6;
        var vy = -s.speed;
        this.drawSpark(ctx, s.x, s.y, vx, vy, s.r, a2, glow);
        ctx.globalAlpha = 1;
      }
    }
  };

  // ---------------------------------------------------------------------------
  // 5. Matrix: digital rain of 0/1 glyphs, cached sprites, fading tails.
  // ---------------------------------------------------------------------------
  var MATRIX_SPR_W = 48;
  var MATRIX_SPR_H = 56;
  var MATRIX_CELL_W = 24;
  var MATRIX_CELL_H = 28;

  function makeMatrixGlyph(bit) {
    var c = newCanvas(MATRIX_SPR_W, MATRIX_SPR_H);
    var g = c.getContext('2d');
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font =
      '700 34px ui-monospace, SFMono-Regular, Menlo, Consolas, "Courier New", monospace';
    g.shadowColor = col(0.7);
    g.shadowBlur = 7;
    g.fillStyle = col(0.96);
    g.fillText(bit ? '1' : '0', MATRIX_SPR_W / 2, MATRIX_SPR_H / 2 + 1);
    g.shadowBlur = 0;
    g.fillText(bit ? '1' : '0', MATRIX_SPR_W / 2, MATRIX_SPR_H / 2 + 1);
    return c;
  }

  function randBit() {
    return Math.random() < 0.5 ? 0 : 1;
  }

  var matrixFx = {
    W: 0,
    H: 0,
    cellW: MATRIX_CELL_W,
    cellH: MATRIX_CELL_H,
    cols: [],
    glyphs: [],
    halo: null,
    buildSprites: function () {
      this.glyphs = [makeMatrixGlyph(0), makeMatrixGlyph(1)];
      this.halo = makeGlow(64, [
        [0, 0.62],
        [0.3, 0.24],
        [0.62, 0.05],
        [1, 0]
      ]);
    },
    resetColumn: function (col, initial) {
      var W = this.W;
      var H = this.H;
      var ch = this.cellH;
      var trailK =
        density === 'few' ? 0.7 : density === 'many' ? 1.3 : 1;
      var speedK =
        density === 'few' ? 0.85 : density === 'many' ? 1.12 : 1;
      var rows = Math.ceil(H / ch) + 2;
      col.speed = rand(5.5, 13) * speedK;
      col.len = Math.max(6, Math.round(rand(9, 20) * trailK));
      col.pos = initial ? rand(-20, rows) : -rand(0, 12);
      col.lastRow = Math.floor(col.pos);
      col.shimmer = rand(0.78, 1);
      var gl = [];
      for (var i = 0; i < col.len; i++) gl.push(randBit());
      col.glyphs = gl;
      col.x = col.offsetX;
    },
    layout: function (W, H) {
      this.W = W;
      this.H = H;
      var cw = W < 560 ? 20 : 24;
      this.cellW = cw;
      this.cellH = (cw * MATRIX_CELL_H) / MATRIX_CELL_W;
      var n = Math.floor(W / cw) + 1;
      var offset = (W - n * cw) / 2;
      var activeP = density === 'few' ? 0.42 : density === 'many' ? 0.8 : 0.62;
      var list = [];
      for (var i = 0; i < n; i++) {
        if (Math.random() > activeP) continue;
        var col = { offsetX: offset + i * cw };
        this.resetColumn(col, true);
        list.push(col);
      }
      this.cols = list;
    },
    step: function (dt, t) {
      var H = this.H;
      var cellH = this.cellH;
      var rows = Math.ceil(H / cellH) + 2;
      var list = this.cols;
      for (var i = 0; i < list.length; i++) {
        var col = list[i];
        col.pos += col.speed * dt;
        var row = Math.floor(col.pos);
        if (row > col.lastRow) {
          var d = row - col.lastRow;
          if (d > 4) d = 4;
          for (var k = 0; k < d; k++) {
            col.glyphs.pop();
            col.glyphs.unshift(randBit());
          }
          col.lastRow = row;
          if (col.len > 2 && Math.random() < 0.35) {
            var idx = 1 + ((Math.random() * (col.len - 1)) | 0);
            col.glyphs[idx] = col.glyphs[idx] ? 0 : 1;
          }
        }
        if (row - col.len > rows + 1) this.resetColumn(col, false);
      }
    },
    draw: function (ctx, t) {
      var list = this.cols;
      var glyphs = this.glyphs;
      var cw = this.cellW;
      var ch = this.cellH;
      var H = this.H;
      var haloSize = cw * 1.9;
      for (var i = 0; i < list.length; i++) {
        var col = list[i];
        var row = Math.floor(col.pos);
        var gl = col.glyphs;
        for (var j = 0; j < gl.length; j++) {
          var y = (row - j) * ch;
          if (y < -ch) break;
          if (y > H) continue;
          var bit = gl[j];
          if (j === 0) {
            ctx.globalAlpha = 0.2 * col.shimmer;
            ctx.drawImage(
              this.halo,
              col.x + (cw - haloSize) / 2,
              y + (ch - haloSize) / 2,
              haloSize,
              haloSize
            );
            ctx.globalAlpha = 0.82 * col.shimmer;
            ctx.drawImage(glyphs[bit], col.x, y, cw, ch);
          } else {
            var fade = 1 - j / col.len;
            var a = Math.pow(fade, 1.65) * 0.46 * col.shimmer;
            if (a < 0.015) continue;
            ctx.globalAlpha = a;
            ctx.drawImage(glyphs[bit], col.x, y, cw, ch);
          }
        }
      }
      ctx.globalAlpha = 1;
    }
  };

  // ---------------------------------------------------------------------------
  // 6. Aurora: soft wavy curtains with gradient fills, low alpha, no blur.
  // ---------------------------------------------------------------------------
  var auroraFx = {
    W: 0,
    H: 0,
    ribbons: [],
    buildSprites: function () {},
    layout: function (W, H) {
      this.W = W;
      this.H = H;
      var n = density === 'few' ? 2 : density === 'many' ? 5 : 3;
      var offW = Math.max(1, Math.round(W * 0.3));
      var offH = Math.max(1, Math.round(H * 0.3));
      this.buf = newCanvas(offW, offH);
      this.bctx = this.buf.getContext('2d');
      this.offW = offW;
      this.offH = offH;
      var list = [];
      for (var i = 0; i < n; i++) {
        var frac = (i + 0.5) / n;
        var strength = rand(0.75, 1);
        if (n >= 5) strength *= 0.82;
        else if (n === 4) strength *= 0.88;
        var dir = Math.random() < 0.5 ? -1 : 1;
        var center = (0.14 + frac * 0.72 + rand(-0.07, 0.07)) * W;
        var rw = rand(0.46, 0.82) * W * (n >= 5 ? 0.86 : 1);
        if (rw > W * 0.96) rw = W * 0.96;
        var x0 = center - rw / 2;
        var x1 = center + rw / 2;
        list.push({
          x0: x0,
          x1: x1,
          baseY: (-0.12 + frac * 0.24) * H + rand(-0.05, 0.05) * H,
          height: rand(0.55, 0.95) * H,
          amp1: rand(0.045, 0.085) * H,
          amp2: rand(0.012, 0.028) * H,
          f1: rand(0.0018, 0.0038),
          f2: rand(0.0034, 0.0068),
          sp1: rand(0.06, 0.14) * dir,
          sp2: rand(0.09, 0.2) * dir,
          ph1: rand(0, TAU),
          ph2: rand(0, TAU),
          hmod: rand(0.05, 0.13) * H,
          fh: rand(0.0014, 0.003),
          sph: rand(0.05, 0.12) * dir,
          phh: rand(0, TAU),
          alpha: rand(0.15, 0.21) * strength,
          edgeH: rand(0.04, 0.08) * H
        });
      }
      this.ribbons = list;
    },
    step: function () {},
    topAt: function (q, x, t) {
      return (
        q.baseY +
        Math.sin(x * q.f1 + t * q.sp1 + q.ph1) * q.amp1 +
        Math.sin(x * q.f2 - t * q.sp2 + q.ph2) * q.amp2
      );
    },
    bottomAt: function (q, x, t) {
      return (
        q.baseY + q.height +
        Math.sin(x * q.f1 + t * q.sp1 + q.ph1 + 0.75) * q.amp1 * 0.85 +
        Math.sin(x * q.f2 - t * q.sp2 + q.ph2) * q.amp2 * 0.5 +
        Math.sin(x * q.fh + t * q.sph + q.phh) * q.hmod
      );
    },
    draw: function (ctx, t) {
      if (!this.ribbons.length || !this.buf) return;
      var bctx = this.bctx;
      var W = this.W;
      var H = this.H;
      var self = this;
      var step = 10;
      for (var r = 0; r < this.ribbons.length; r++) {
        var q = this.ribbons[r];
        bctx.setTransform(this.offW / W, 0, 0, this.offH / H, 0, 0);
        bctx.globalCompositeOperation = 'source-over';
        bctx.globalAlpha = 1;
        bctx.clearRect(0, 0, W, H);

        var yTopMin = q.baseY - q.amp1 - q.amp2;
        var yTopMax = q.baseY + q.amp1 + q.amp2;
        var yMin = yTopMin - 4;
        var yMax = q.baseY + q.height + q.amp1 + q.hmod + 6;
        var grad = bctx.createLinearGradient(0, yMin, 0, yMax);
        grad.addColorStop(0, col(0));
        grad.addColorStop(0.12, col(q.alpha * 0.2));
        grad.addColorStop(0.34, col(q.alpha * 0.68));
        grad.addColorStop(0.52, col(q.alpha));
        grad.addColorStop(0.72, col(q.alpha * 0.52));
        grad.addColorStop(0.9, col(q.alpha * 0.12));
        grad.addColorStop(1, col(0));

        var x;
        bctx.beginPath();
        x = q.x0;
        bctx.moveTo(x, self.topAt(q, x, t));
        for (x = q.x0 + step; x < q.x1; x += step) {
          bctx.lineTo(x, self.topAt(q, x, t));
        }
        bctx.lineTo(q.x1, self.topAt(q, q.x1, t));
        for (x = q.x1; x > q.x0; x -= step) {
          bctx.lineTo(x, self.bottomAt(q, x, t));
        }
        bctx.lineTo(q.x0, self.bottomAt(q, q.x0, t));
        bctx.closePath();
        bctx.fillStyle = grad;
        bctx.fill();

        var eMin = yTopMin - 2;
        var eMax = yTopMax + q.edgeH + 4;
        var eGrad = bctx.createLinearGradient(0, eMin, 0, eMax);
        eGrad.addColorStop(0, col(0));
        eGrad.addColorStop(0.18, col(q.alpha * 0.65));
        eGrad.addColorStop(0.48, col(q.alpha * 1.2));
        eGrad.addColorStop(0.78, col(q.alpha * 0.35));
        eGrad.addColorStop(1, col(0));
        bctx.beginPath();
        bctx.moveTo(q.x0, self.topAt(q, q.x0, t) - 1);
        for (x = q.x0 + step; x < q.x1; x += step) {
          bctx.lineTo(x, self.topAt(q, x, t) - 1);
        }
        bctx.lineTo(q.x1, self.topAt(q, q.x1, t) - 1);
        for (x = q.x1; x > q.x0; x -= step) {
          var eh =
            q.edgeH *
            (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(x * q.fh + t * q.sph + q.phh)));
          if (eh < 4) eh = 4;
          bctx.lineTo(x, self.topAt(q, x, t) + eh);
        }
        var eh0 =
          q.edgeH *
          (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(q.x0 * q.fh + t * q.sph + q.phh)));
        if (eh0 < 4) eh0 = 4;
        bctx.lineTo(q.x0, self.topAt(q, q.x0, t) + eh0);
        bctx.closePath();
        bctx.fillStyle = eGrad;
        bctx.fill();

        bctx.globalCompositeOperation = 'destination-in';
        var hg = bctx.createLinearGradient(q.x0, 0, q.x1, 0);
        hg.addColorStop(0, 'rgba(0,0,0,0)');
        hg.addColorStop(0.16, 'rgba(0,0,0,0.42)');
        hg.addColorStop(0.38, 'rgba(0,0,0,0.9)');
        hg.addColorStop(0.58, 'rgba(0,0,0,1)');
        hg.addColorStop(0.8, 'rgba(0,0,0,0.62)');
        hg.addColorStop(1, 'rgba(0,0,0,0)');
        bctx.fillStyle = hg;
        bctx.fillRect(q.x0, 0, q.x1 - q.x0, H);
        bctx.globalCompositeOperation = 'source-over';

        ctx.globalAlpha = 1;
        ctx.drawImage(this.buf, 0, 0, this.offW, this.offH, 0, 0, W, H);
      }
    }
  };

  var EFFECTS = {
    snow: snowFx,
    stars: starsFx,
    bubbles: bubblesFx,
    sparks: sparksFx,
    matrix: matrixFx,
    aurora: auroraFx
  };
  var current = EFFECTS[type] || snowFx;

  function refreshColor() {
    var raw = '';
    try {
      raw = window
        .getComputedStyle(document.documentElement)
        .getPropertyValue('--snow');
    } catch (e) {}
    var next = parseColor(raw);
    var changed = false;
    if (
      next &&
      (next[0] !== rgb[0] || next[1] !== rgb[1] || next[2] !== rgb[2])
    ) {
      rgb = next;
      changed = true;
    }
    var key = type + ':' + rgb[0] + ',' + rgb[1] + ',' + rgb[2];
    if (changed || builtKey !== key) {
      builtKey = key;
      current.buildSprites();
    }
  }

  function resize() {
    width = window.innerWidth || document.documentElement.clientWidth || 1;
    height = window.innerHeight || document.documentElement.clientHeight || 1;
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (current && current.layout) current.layout(width, height);
  }

  function frame(ts) {
    raf = 0;
    if (!enabled) return;
    var dt = last ? Math.min(0.06, (ts - last) / 1000) : 0.016;
    last = ts;
    time += dt;
    ctx.clearRect(0, 0, width, height);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    if (current.step) current.step(dt, time);
    if (current.draw) current.draw(ctx, time);
    if (enabled) raf = window.requestAnimationFrame(frame);
  }

  function start() {
    if (raf || reduced || !enabled || !document.body || document.hidden) return;
    last = 0;
    raf = window.requestAnimationFrame(frame);
  }

  function stop() {
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
    if (width && height) ctx.clearRect(0, 0, width, height);
  }

  function apply() {
    canvas.style.display = enabled ? 'block' : 'none';
    if (enabled) {
      refreshColor();
      resize();
      start();
    } else {
      stop();
    }
  }

  var api = {
    setEnabled: function (on) {
      enabled = !!on;
      write(KEY_ON, enabled ? 'on' : 'off');
      apply();
    },
    setType: function (t) {
      type = normalizeType(t);
      write(KEY_FX, type);
      current = EFFECTS[type] || snowFx;
      if (width && height) {
        refreshColor();
        current.layout(width, height);
        if (enabled) {
          ctx.clearRect(0, 0, width, height);
          start();
        }
      }
    },
    setDensity: function (d) {
      density = normalizeDensity(d);
      write(KEY_DENSITY, density);
      if (enabled && width && height && current && current.layout) {
        current.layout(width, height);
      }
    },
    refresh: function () {
      refreshColor();
    },
    get enabled() {
      return enabled;
    },
    get type() {
      return type;
    },
    get density() {
      return density;
    }
  };

  window.__hubFx = api;
  window.__hubSnow = api;

  window.addEventListener('resize', function () {
    if (enabled) resize();
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      stop();
    } else if (enabled) {
      start();
    }
  });

  function init() {
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', init, { once: true });
      return;
    }
    if (!canvas.parentNode) document.body.appendChild(canvas);
    refreshColor();
    apply();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
