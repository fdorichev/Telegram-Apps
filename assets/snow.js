// Canvas ambient effects for the hub. Zero dependencies.
// Effects: snow, stars, bubbles, sparks, matrix, meteor.
// Settings live in localStorage: hub.snow ("on"/"off"), hub.fx (effect id),
// hub.snowDensity ("few"/"mid"/"many"). Respects prefers-reduced-motion and
// pauses when the tab is hidden. Colour follows the --snow CSS variable.
(function () {
  'use strict';

  const KEY_ON = 'hub.snow';
  const KEY_FX = 'hub.fx';
  const KEY_DENSITY = 'hub.snowDensity';
  const DENSITY_K = { few: 0.45, mid: 1, many: 1.9 };
  const VALID_FX = {
    snow: true,
    stars: true,
    bubbles: true,
    sparks: true,
    matrix: true,
    meteor: true
  };
  const TAU = Math.PI * 2;

  function has(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function read(key, fallback) {
    try {
      const v = window.localStorage.getItem(key);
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
    // миграция: aurora заменена на meteor
    if (t === 'aurora') t = 'meteor';
    return typeof t === 'string' && has(VALID_FX, t) ? t : 'snow';
  }

  function normalizeDensity(d) {
    return typeof d === 'string' && has(DENSITY_K, d) ? d : 'mid';
  }

  function rand(a, b) {
    return a + Math.random() * (b - a);
  }

  function newCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  const reduced =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canvas = document.createElement('canvas');
  canvas.className = 'snow';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    // Canvas 2D недоступен (некоторые WebView/режимы экономии): тихо отключаем
    // движок, приложение продолжает работать без фоновых эффектов.
    window.__hubFx = {
      setEnabled: function (on) { write(KEY_ON, on ? 'on' : 'off'); },
      setType: function (t) { write(KEY_FX, normalizeType(t)); },
      setDensity: function (d) { write(KEY_DENSITY, normalizeDensity(d)); },
      refresh: function () {},
      get enabled() { return false; },
      get type() { return normalizeType(read(KEY_FX, 'snow')); },
      get density() { return normalizeDensity(read(KEY_DENSITY, 'mid')); }
    };
    window.__hubSnow = window.__hubFx;
    return;
  }

  let rgb = [235, 242, 255];
  let type = normalizeType(read(KEY_FX, 'snow'));
  let density = normalizeDensity(read(KEY_DENSITY, 'mid'));
  let enabled = read(KEY_ON, 'off') === 'on';
  let width = 0;
  let height = 0;
  let dpr = 1;
  let raf = 0;
  let last = 0;
  let time = 0;
  let builtKey = '';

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
    let m = raw.match(/(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/);
    if (m) return [+m[1], +m[2], +m[3]];
    m = raw.match(/#([0-9a-f]{6})\b/i);
    if (m) {
      const n = parseInt(m[1], 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return null;
  }

  function densityK() {
    return has(DENSITY_K, density) ? DENSITY_K[density] : 1;
  }

  function makeGlow(size, stops) {
    const c = newCanvas(size, size);
    const g = c.getContext('2d');
    const cx = size / 2;
    const gr = g.createRadialGradient(cx, cx, 0, cx, cx, cx);
    for (let i = 0; i < stops.length; i++) {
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
  const SPRITE_SIZE = 96;
  const SPRITE_ARM = 34;
  const DRAW_K = SPRITE_SIZE / (SPRITE_ARM * 2);
  const VARIANTS = 6;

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
    for (let i = 0; i < 6; i++) {
      g.save();
      g.rotate((i * Math.PI) / 3);
      fn(g, i);
      g.restore();
    }
  }

  function polygon(g, radius, rot) {
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + (rot || 0);
      const x = Math.cos(a) * radius;
      const y = Math.sin(a) * radius;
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
    for (let i = 0; i < 6; i++) {
      g.save();
      g.rotate((i * Math.PI) / 3 + Math.PI / 6);
      ray(g, 0, 0, SPRITE_ARM * 0.54, 0, 1.2, 0.58);
      dot(g, SPRITE_ARM * 0.54, 0, 1.2, 0.68);
      g.restore();
    }
    dot(g, 0, 0, 2.5, 0.95);
  }

  const DRAWERS = [
    drawClassic, drawFern, drawStar, drawPlate, drawDiamond, drawSpark
  ];

  function makeSnowSprite(drawer) {
    const c = newCanvas(SPRITE_SIZE, SPRITE_SIZE);
    const g = c.getContext('2d');
    const cx = SPRITE_SIZE / 2;

    g.lineCap = 'round';
    g.lineJoin = 'round';

    const halo = g.createRadialGradient(cx, cx, 0, cx, cx, 44);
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
    const depth = Math.pow(Math.random(), 1.35);
    const r = 1.15 + depth * 6.25;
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

  const snowFx = {
    W: 0,
    H: 0,
    flakes: [],
    sprites: [],
    buildSprites: function () {
      this.sprites = [];
      for (let i = 0; i < VARIANTS; i++) {
        this.sprites.push(makeSnowSprite(DRAWERS[i]));
      }
    },
    layout: function (W, H) {
      this.W = W;
      this.H = H;
      let n = Math.round(((W * H) / 7200) * densityK());
      n = Math.max(18, Math.min(190, n));
      const list = [];
      for (let i = 0; i < n; i++) list.push(makeFlake(this, true));
      list.sort(function (a, b) {
        return a.depth - b.depth;
      });
      this.flakes = list;
    },
    step: function (dt, t) {
      const W = this.W;
      const H = this.H;
      const wind = Math.sin(t * 0.22) * 8 + Math.sin(t * 0.07) * 4.5;
      const list = this.flakes;
      for (let i = 0; i < list.length; i++) {
        const f = list[i];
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
      const list = this.flakes;
      const sprites = this.sprites;
      for (let i = 0; i < list.length; i++) {
        const f = list[i];
        const alpha =
          f.opacity * (0.72 + 0.28 * Math.sin(t * f.twinkle + f.phase));
        const d = f.r * 2 * DRAW_K;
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
    const S = 64;
    const c = newCanvas(S, S);
    const g = c.getContext('2d');
    const cx = S / 2;
    const cy = S / 2;

    function rayLine(dx, dy, len, w, a) {
      const x0 = cx - dx * len;
      const y0 = cy - dy * len;
      const x1 = cx + dx * len;
      const y1 = cy + dy * len;
      const gr = g.createLinearGradient(x0, y0, x1, y1);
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

    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, 30);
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
    const depth = Math.pow(Math.random(), 1.35);
    s.depth = depth;
    s.variant = (Math.random() * 4) | 0;
    s.x = rand(-10, W + 10);
    s.y = initial ? rand(-10, H + 10) : rand(-10, H + 10);
    const k = 0.32 + depth * 0.95;
    s.vx = rand(-3.2, 3.2) * k;
    s.vy = rand(-3.0, 2.4) * k;
    s.size = 13 + depth * 36 + (s.variant === 1 || s.variant === 2 ? 6 : 0);
    s.phase = rand(0, TAU);
    s.freq = rand(0.5, 1.7);
    s.opacity = 0.32 + depth * 0.6;
    s.rot = rand(0, TAU);
    s.spin = (s.variant === 1 || s.variant === 2 ? rand(-0.12, 0.12) : 0);
  }

  const starsFx = {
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
      let n = Math.round(((W * H) / 5200) * densityK());
      n = Math.max(26, Math.min(230, n));
      const list = [];
      for (let i = 0; i < n; i++) {
        const s = makeStar();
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
      const W = this.W;
      const H = this.H;
      const left = Math.random() < 0.5;
      const ang = rand(0.3, 0.62);
      const speed = rand(170, 300);
      const vx = Math.cos(ang) * speed * (left ? -1 : 1);
      const vy = Math.sin(ang) * speed;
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
      const W = this.W;
      const H = this.H;
      const list = this.stars;
      for (var i = 0; i < list.length; i++) {
        const s = list[i];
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
        const mult = density === 'few' ? 1.35 : density === 'many' ? 0.72 : 1;
        this.cometTimer = rand(4.5, 10.5) * mult;
      }
      const cs = this.comets;
      for (i = cs.length - 1; i >= 0; i--) {
        const cm = cs[i];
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
      const list = this.stars;
      const sprites = this.sprites;
      let i;
      for (i = 0; i < list.length; i++) {
        const s = list[i];
        let tw = 0.5 + 0.5 * Math.sin(t * s.freq + s.phase);
        tw = 0.28 + 0.72 * Math.pow(tw, 1.2);
        const a = s.opacity * tw;
        if (a < 0.02) continue;
        ctx.globalAlpha = a > 1 ? 1 : a;
        const size = s.size;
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

      const cs = this.comets;
      for (i = 0; i < cs.length; i++) {
        const cm = cs[i];
        const p = cm.age / cm.life;
        const fade = Math.min(1, p / 0.12) * Math.min(1, (1 - p) / 0.32);
        if (fade <= 0.01) continue;
        const sp = Math.sqrt(cm.vx * cm.vx + cm.vy * cm.vy) || 1;
        const ux = cm.vx / sp;
        const uy = cm.vy / sp;
        const tx = cm.x - ux * cm.len;
        const ty = cm.y - uy * cm.len;
        const gr = ctx.createLinearGradient(cm.x, cm.y, tx, ty);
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
        const hs = cm.size * 13;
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
    const S = 128;
    const c = newCanvas(S, S);
    const g = c.getContext('2d');
    const cx = 64;
    const cy = 64;
    const R = 52;

    const body = g.createRadialGradient(cx - 10, cy - 12, 2, cx, cy, R + 2);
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

    const ox = [-21, -16, -24][variant];
    const oy = [-23, -27, -17][variant];
    const ang = [-0.72, -0.48, -0.95][variant];
    g.save();
    g.translate(cx + ox, cy + oy);
    g.rotate(ang);
    const hl = g.createRadialGradient(0, 0, 0, 0, 0, 17);
    hl.addColorStop(0, col(0.78));
    hl.addColorStop(0.35, col(0.42));
    hl.addColorStop(1, col(0));
    g.fillStyle = hl;
    g.beginPath();
    g.ellipse(0, 0, 16, 8, 0, 0, TAU);
    g.fill();
    g.restore();

    const hl2 = g.createRadialGradient(cx + 20, cy + 22, 0, cx + 20, cy + 22, 7);
    hl2.addColorStop(0, col(0.3));
    hl2.addColorStop(1, col(0));
    g.fillStyle = hl2;
    g.beginPath();
    g.arc(cx + 20, cy + 22, 7, 0, TAU);
    g.fill();

    return c;
  }

  const BUBBLE_K = 64 / 52;

  function reseedBubble(b, fx, initial) {
    const depth = Math.pow(Math.random(), 1.15);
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

  const bubblesFx = {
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
      let n = Math.round(((W * H) / 13500) * densityK());
      n = Math.max(10, Math.min(95, n));
      const list = [];
      for (let i = 0; i < n; i++) {
        const b = {};
        reseedBubble(b, this, true);
        list.push(b);
      }
      list.sort(function (a, b) {
        return a.depth - b.depth;
      });
      this.list = list;
    },
    step: function (dt, t) {
      const W = this.W;
      const H = this.H;
      const list = this.list;
      for (let i = 0; i < list.length; i++) {
        const b = list[i];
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
      const list = this.list;
      const sprites = this.sprites;
      for (let i = 0; i < list.length; i++) {
        const b = list[i];
        if (b.pop >= 0) {
          const p = b.pop;
          const rr = b.r * (1 + 0.55 * p);
          ctx.globalAlpha = 1;
          ctx.strokeStyle = col((1 - p) * 0.42 * (0.45 + b.depth * 0.55));
          ctx.lineWidth = 1.2 + (1 - p) * 0.8;
          ctx.beginPath();
          ctx.arc(b.x, b.y, rr, 0, TAU);
          ctx.stroke();
          continue;
        }
        const sw = Math.sin(t * b.wobble + b.wphase);
        const flick = 0.88 + 0.12 * Math.sin(t * 1.3 + b.wphase);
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
  const SPARK_FACTOR = { few: 1.4, mid: 1, many: 0.72 };

  function reseedSpark(s, fx, initial) {
    const depth = Math.pow(Math.random(), 1.2);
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

  const sparksFx = {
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
      let n = Math.round(((W * H) / 9000) * densityK());
      n = Math.max(18, Math.min(150, n));
      const list = [];
      for (let i = 0; i < n; i++) {
        const s = {};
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
      const W = this.W;
      const H = this.H;
      const cx = rand(W * 0.12, W * 0.88);
      const cy = rand(H * 0.32, H * 0.92);
      let count = 5 + ((Math.random() * 4) | 0);
      if (density === 'many') count += 2;
      else if (density === 'few') count = Math.max(4, count - 1);
      for (let i = 0; i < count; i++) {
        const ang = -Math.PI / 2 + rand(-1.55, 1.55);
        const sp = rand(18, 78);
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
      const W = this.W;
      const H = this.H;
      const list = this.list;
      let i;
      for (i = 0; i < list.length; i++) {
        const s = list[i];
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
        const mult = density === 'few' ? 1.35 : density === 'many' ? 0.72 : 1;
        this.burstTimer = rand(2.8, 6.4) * mult;
      }
      for (i = this.bursts.length - 1; i >= 0; i--) {
        const p = this.bursts[i];
        p.age += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 1 - Math.min(1, 0.9 * dt);
        p.vy -= 12 * dt;
        if (p.age >= p.life || p.y < -30) this.bursts.splice(i, 1);
      }
      for (i = this.flashes.length - 1; i >= 0; i--) {
        const f = this.flashes[i];
        f.age += dt;
        if (f.age >= f.life) this.flashes.splice(i, 1);
      }
    },
    drawSpark: function (ctx, x, y, vx, vy, r, a, glow) {
      const tx = x - vx * 0.11;
      const ty = y - vy * 0.11;
      const mx = x - vx * 0.055;
      const my = y - vy * 0.055;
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
      const hs = r * 8.5;
      ctx.globalAlpha = a > 1 ? 1 : a;
      ctx.drawImage(glow, x - hs / 2, y - hs / 2, hs, hs);
    },
    draw: function (ctx, t) {
      const glow = this.glow;
      let i;
      for (i = 0; i < this.flashes.length; i++) {
        const f = this.flashes[i];
        const fp = f.age / f.life;
        const fr = f.rad * (0.55 + 0.65 * fp) * 2;
        ctx.globalAlpha = (1 - fp) * (1 - fp) * 0.55;
        ctx.drawImage(glow, f.x - fr / 2, f.y - fr / 2, fr, fr);
      }
      ctx.globalAlpha = 1;
      for (i = 0; i < this.bursts.length; i++) {
        const p = this.bursts[i];
        const life = 1 - p.age / p.life;
        const a =
          life *
          (0.62 + 0.38 * Math.sin(t * 13 + p.phase)) *
          (0.65 + p.r * 0.25);
        if (a <= 0.02) continue;
        this.drawSpark(ctx, p.x, p.y, p.vx, p.vy, p.r, a, glow);
        ctx.globalAlpha = 1;
      }
      const list = this.list;
      for (i = 0; i < list.length; i++) {
        const s = list[i];
        const fl =
          (0.58 + 0.42 * Math.sin(t * s.flicker + s.phase)) *
          (0.82 + 0.18 * Math.sin(t * s.flicker * 2.3 + s.phase * 1.7));
        const a2 = s.opacity * fl;
        if (a2 <= 0.03) continue;
        const vx =
          Math.cos(t * s.freq + s.phase) * s.amp * s.freq +
          Math.sin(t * 0.25 + s.phase) * 6;
        const vy = -s.speed;
        this.drawSpark(ctx, s.x, s.y, vx, vy, s.r, a2, glow);
        ctx.globalAlpha = 1;
      }
    }
  };

  // ---------------------------------------------------------------------------
  // 5. Matrix: digital rain of 0/1 glyphs, cached sprites, fading tails.
  // ---------------------------------------------------------------------------
  const MATRIX_SPR_W = 48;
  const MATRIX_SPR_H = 56;
  const MATRIX_CELL_W = 24;
  const MATRIX_CELL_H = 28;

  function makeMatrixGlyph(bit) {
    const c = newCanvas(MATRIX_SPR_W, MATRIX_SPR_H);
    const g = c.getContext('2d');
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

  const matrixFx = {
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
      const W = this.W;
      const H = this.H;
      const ch = this.cellH;
      const trailK =
        density === 'few' ? 0.7 : density === 'many' ? 1.3 : 1;
      const speedK =
        density === 'few' ? 0.85 : density === 'many' ? 1.12 : 1;
      const rows = Math.ceil(H / ch) + 2;
      col.speed = rand(5.5, 13) * speedK;
      col.len = Math.max(6, Math.round(rand(9, 20) * trailK));
      col.pos = initial ? rand(-20, rows) : -rand(0, 12);
      col.lastRow = Math.floor(col.pos);
      col.shimmer = rand(0.78, 1);
      const gl = [];
      for (let i = 0; i < col.len; i++) gl.push(randBit());
      col.glyphs = gl;
      col.x = col.offsetX;
    },
    layout: function (W, H) {
      this.W = W;
      this.H = H;
      const cw = W < 560 ? 20 : 24;
      this.cellW = cw;
      this.cellH = (cw * MATRIX_CELL_H) / MATRIX_CELL_W;
      const n = Math.floor(W / cw) + 1;
      const offset = (W - n * cw) / 2;
      const activeP = density === 'few' ? 0.42 : density === 'many' ? 0.8 : 0.62;
      const list = [];
      for (let i = 0; i < n; i++) {
        if (Math.random() > activeP) continue;
        const col = { offsetX: offset + i * cw };
        this.resetColumn(col, true);
        list.push(col);
      }
      this.cols = list;
    },
    step: function (dt, t) {
      const H = this.H;
      const cellH = this.cellH;
      const rows = Math.ceil(H / cellH) + 2;
      const list = this.cols;
      for (let i = 0; i < list.length; i++) {
        const col = list[i];
        col.pos += col.speed * dt;
        const row = Math.floor(col.pos);
        if (row > col.lastRow) {
          let d = row - col.lastRow;
          if (d > 4) d = 4;
          for (let k = 0; k < d; k++) {
            col.glyphs.pop();
            col.glyphs.unshift(randBit());
          }
          col.lastRow = row;
          if (col.len > 2 && Math.random() < 0.35) {
            const idx = 1 + ((Math.random() * (col.len - 1)) | 0);
            col.glyphs[idx] = col.glyphs[idx] ? 0 : 1;
          }
        }
        if (row - col.len > rows + 1) this.resetColumn(col, false);
      }
    },
    draw: function (ctx, t) {
      const list = this.cols;
      const glyphs = this.glyphs;
      const cw = this.cellW;
      const ch = this.cellH;
      const H = this.H;
      const haloSize = cw * 1.9;
      for (let i = 0; i < list.length; i++) {
        const col = list[i];
        const row = Math.floor(col.pos);
        const gl = col.glyphs;
        for (let j = 0; j < gl.length; j++) {
          const y = (row - j) * ch;
          if (y < -ch) break;
          if (y > H) continue;
          const bit = gl[j];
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
            const fade = 1 - j / col.len;
            const a = Math.pow(fade, 1.65) * 0.46 * col.shimmer;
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
  // 6. Meteors: meteor shower over a sparse dim starfield. Streaks with
  // gradient tails and glowing heads; a few tiny twinkling stars fill the
  // gaps so the night sky never looks empty.
  // ---------------------------------------------------------------------------
  const meteorFx = {
    W: 0,
    H: 0,
    meteors: [],
    stars: [],
    head: null,
    headBright: null,
    timer: 0.4,
    buildSprites: function () {
      this.head = makeGlow(48, [
        [0, 1],
        [0.1, 0.9],
        [0.3, 0.4],
        [0.65, 0.08],
        [1, 0]
      ]);
      this.headBright = makeGlow(72, [
        [0, 1],
        [0.08, 0.95],
        [0.26, 0.5],
        [0.58, 0.14],
        [1, 0]
      ]);
    },
    layout: function (W, H) {
      this.W = W;
      this.H = H;
      this.meteors = [];
      this.timer = rand(0.3, 0.9);
      const n = density === 'few' ? 6 : density === 'many' ? 22 : 12;
      const list = [];
      for (let i = 0; i < n; i++) {
        list.push({
          x: rand(0, W),
          y: rand(0, H * 0.75),
          freq: rand(0.5, 2.2),
          phase: rand(0, TAU),
          size: rand(1.6, 3.6),
          opacity: rand(0.1, 0.28)
        });
      }
      this.stars = list;
    },
    spawn: function () {
      const W = this.W;
      const H = this.H;
      const left = Math.random() < 0.5;
      const ang = rand(0.28, 0.6);
      const speed = rand(230, 430);
      const bright = Math.random() < 0.22;
      this.meteors.push({
        x: left ? rand(W * 0.35, W * 1.05) : rand(-W * 0.05, W * 0.65),
        y: rand(-20, H * 0.34),
        vx: Math.cos(ang) * speed * (left ? -1 : 1),
        vy: Math.sin(ang) * speed,
        life: rand(0.8, 1.6),
        age: 0,
        len: rand(90, 240) * (bright ? 1.35 : 1),
        size: bright ? rand(2.4, 3.4) : rand(1.2, 2.1),
        bright: bright
      });
    },
    step: function (dt, t) {
      const maxCount = density === 'few' ? 1 : density === 'many' ? 5 : 3;
      this.timer -= dt;
      if (this.timer <= 0 && this.meteors.length < maxCount) {
        this.spawn();
        const mult = density === 'few' ? 1.55 : density === 'many' ? 0.58 : 1;
        this.timer = rand(1.4, 4.2) * mult;
      }
      const ms = this.meteors;
      for (let i = ms.length - 1; i >= 0; i--) {
        const m = ms[i];
        m.age += dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (
          m.age >= m.life ||
          m.y > this.H + 90 ||
          m.x < -280 ||
          m.x > this.W + 280
        ) {
          ms.splice(i, 1);
        }
      }
    },
    draw: function (ctx, t) {
      const list = this.stars;
      let i;
      for (i = 0; i < list.length; i++) {
        const s = list[i];
        const tw = 0.5 + 0.5 * Math.sin(t * s.freq + s.phase);
        const a = s.opacity * (0.35 + 0.65 * tw);
        if (a < 0.02) continue;
        ctx.globalAlpha = a;
        ctx.drawImage(this.head, s.x - s.size, s.y - s.size, s.size * 2, s.size * 2);
      }

      const ms = this.meteors;
      for (i = 0; i < ms.length; i++) {
        const m = ms[i];
        const p = m.age / m.life;
        const fade = Math.min(1, p / 0.1) * Math.min(1, (1 - p) / 0.3);
        if (fade <= 0.01) continue;
        const sp = Math.sqrt(m.vx * m.vx + m.vy * m.vy) || 1;
        const ux = m.vx / sp;
        const uy = m.vy / sp;
        const tx = m.x - ux * m.len;
        const ty = m.y - uy * m.len;
        const gr = ctx.createLinearGradient(m.x, m.y, tx, ty);
        gr.addColorStop(0, col(m.bright ? 0.85 : 0.6));
        gr.addColorStop(0.32, col(m.bright ? 0.3 : 0.2));
        gr.addColorStop(1, col(0));
        ctx.lineCap = 'round';
        ctx.globalAlpha = fade * (m.bright ? 0.5 : 0.34);
        ctx.lineWidth = m.size * 2.6;
        ctx.strokeStyle = gr;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        ctx.globalAlpha = fade;
        ctx.lineWidth = m.size;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        const hs = m.size * (m.bright ? 16 : 11);
        ctx.globalAlpha = fade;
        ctx.drawImage(
          m.bright ? this.headBright : this.head,
          m.x - hs / 2,
          m.y - hs / 2,
          hs,
          hs
        );
      }
      ctx.globalAlpha = 1;
    }
  };

  const EFFECTS = {
    snow: snowFx,
    stars: starsFx,
    bubbles: bubblesFx,
    sparks: sparksFx,
    matrix: matrixFx,
    meteor: meteorFx
  };
  let current = EFFECTS[type] || snowFx;

  function refreshColor() {
    let raw = '';
    try {
      raw = window
        .getComputedStyle(document.documentElement)
        .getPropertyValue('--snow');
    } catch (e) {}
    const next = parseColor(raw);
    let changed = false;
    if (
      next &&
      (next[0] !== rgb[0] || next[1] !== rgb[1] || next[2] !== rgb[2])
    ) {
      rgb = next;
      changed = true;
    }
    const key = type + ':' + rgb[0] + ',' + rgb[1] + ',' + rgb[2];
    if (changed || builtKey !== key) {
      builtKey = key;
      current.buildSprites();
    }
  }

  function resize() {
    width = window.innerWidth || document.documentElement.clientWidth || 1;
    height = window.innerHeight || document.documentElement.clientHeight || 1;
    dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (current && current.layout) current.layout(width, height);
  }

  function frame(ts) {
    raf = 0;
    if (!enabled) return;
    // Keep physics time-based while limiting decorative redraws to ~30 fps.
    if (last && ts - last < 32) {
      raf = window.requestAnimationFrame(frame);
      return;
    }
    const dt = last ? Math.min(0.06, (ts - last) / 1000) : 0.016;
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
    if (raf || reduced || document.documentElement.dataset.anim === "off" || !enabled || !document.body || document.hidden) return;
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

  const api = {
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

  new MutationObserver(function () {
    if (document.documentElement.dataset.anim === 'off') stop();
    else start();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-anim'] });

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
