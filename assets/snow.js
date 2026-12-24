// Canvas snowfall for the hub. Zero dependencies.
// Settings live in localStorage: hub.snow ("on"/"off"), hub.snowDensity
// ("few"/"mid"/"many"). Respects prefers-reduced-motion and pauses when the
// tab is hidden. Flake colour follows the --snow CSS variable of the theme.
(function () {
  'use strict';

  var KEY_ON = 'hub.snow';
  var KEY_DENSITY = 'hub.snowDensity';
  var DENSITY_K = { few: 0.45, mid: 1, many: 1.9 };

  function store(key, fallback) {
    try {
      var v = window.localStorage.getItem(key);
      return v === null ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }

  var reduced =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var canvas = document.createElement('canvas');
  canvas.className = 'snow';
  canvas.setAttribute('aria-hidden', 'true');
  var ctx = canvas.getContext('2d');

  var flakes = [];
  var width = 0;
  var height = 0;
  var dpr = 1;
  var rgb = [235, 242, 255];
  var enabled = store(KEY_ON, reduced ? 'off' : 'on') === 'on';
  var density = store(KEY_DENSITY, 'mid');
  var raf = 0;
  var last = 0;
  var time = 0;

  function rand(a, b) {
    return a + Math.random() * (b - a);
  }

  function flake(spawned) {
    var depth = Math.random();
    return {
      x: rand(-8, width + 8),
      y: spawned ? rand(-height * 0.2, height) : rand(-30, -4),
      r: 0.7 + depth * 1.9,
      sp: 14 + depth * 26 + rand(0, 8),
      amp: 6 + Math.random() * 14,
      sw: rand(0.25, 0.7),
      ph: rand(0, Math.PI * 2),
      tw: rand(0.4, 1.6),
      o: 0.35 + depth * 0.5
    };
  }

  function target() {
    var k = DENSITY_K[density] || 1;
    var n = Math.round(((width * height) / 15000) * k);
    return Math.max(16, Math.min(170, n));
  }

  function rebuild() {
    flakes.length = 0;
    var n = target();
    for (var i = 0; i < n; i++) flakes.push(flake(true));
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    rebuild();
  }

  function refreshColor() {
    var raw = '';
    try {
      raw = window
        .getComputedStyle(document.documentElement)
        .getPropertyValue('--snow');
    } catch (e) {}
    var m = raw.match(/(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/);
    if (m) rgb = [+m[1], +m[2], +m[3]];
  }

  function frame(ts) {
    raf = 0;
    if (!enabled) return;
    var dt = last ? Math.min(0.06, (ts - last) / 1000) : 0.016;
    last = ts;
    time += dt;
    var wind = Math.sin(time * 0.22) * 9 + Math.sin(time * 0.07) * 5;

    ctx.clearRect(0, 0, width, height);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.sp * dt;
      f.x += (Math.sin(time * f.sw + f.ph) * f.amp + wind) * dt;
      if (f.y > height + 5) {
        f.y = -5;
        f.x = rand(-8, width + 8);
      }
      if (f.x > width + 10) f.x = -10;
      else if (f.x < -10) f.x = width + 10;
      var a = f.o * (0.72 + 0.28 * Math.sin(time * f.tw + f.ph));
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, 6.2832);
      ctx.fillStyle =
        'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + a.toFixed(3) + ')';
      ctx.fill();
    }
    raf = window.requestAnimationFrame(frame);
  }

  function start() {
    if (raf || reduced || !document.body) return;
    last = 0;
    raf = window.requestAnimationFrame(frame);
  }

  function stop() {
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
    ctx.clearRect(0, 0, width, height);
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

  window.__hubSnow = {
    setEnabled: function (on) {
      enabled = !!on;
      store(KEY_ON, enabled ? 'on' : 'off');
      apply();
    },
    setDensity: function (d) {
      density = DENSITY_K[d] ? d : 'mid';
      store(KEY_DENSITY, density);
      if (enabled) resize();
    },
    refresh: refreshColor,
    get enabled() {
      return enabled;
    },
    get density() {
      return density;
    }
  };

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
    document.body.appendChild(canvas);
    apply();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
