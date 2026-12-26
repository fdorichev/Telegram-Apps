(function () {
  'use strict';

  var tg = window.Telegram && window.Telegram.WebApp;
  var inTelegram = !!(tg && tg.platform && tg.platform !== 'unknown');
  var hasNativeBack = false;
  try {
    hasNativeBack = inTelegram && !!tg.BackButton &&
      (typeof tg.isVersionAtLeast !== 'function' || tg.isVersionAtLeast('6.1'));
  } catch (e) {
    hasNativeBack = false;
  }

  if (hasNativeBack) return;

  document.documentElement.classList.add('tg-browser-back-on');

  function label() {
    var T = window.TGI18N && window.TGI18N.T;
    return T ? T('common.backToMenu') : 'Back to menu';
  }

  function syncLabel() {
    var text = label();
    link.setAttribute('aria-label', text);
    link.title = text;
    if (textSpan) textSpan.textContent = text;
  }

  function shouldCaptureBack() {
    if (document.querySelector('.modal:not([hidden]), .help-card.open')) return true;
    if (document.body && document.body.classList.contains('focused')) return true;
    return false;
  }

  function sendEscape() {
    try {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    } catch (err) {
      try {
        var ev = document.createEvent('KeyboardEvent');
        ev.initKeyboardEvent('keydown', true, true, window, 'Escape', 0);
        document.dispatchEvent(ev);
      } catch (e2) {
        var fallback = document.createEvent('Event');
        fallback.initEvent('keydown', true, true);
        Object.defineProperty(fallback, 'key', { value: 'Escape' });
        document.dispatchEvent(fallback);
      }
    }
  }

  var link = document.createElement('a');
  link.className = 'tg-browser-back';
  link.href = '../index.html';
  link.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M19 12H5M11 6l-6 6 6 6"/>' +
    '</svg>' +
    '<span class="tg-browser-back-label"></span>';

  var textSpan = link.querySelector('.tg-browser-back-label');
  syncLabel();

  var capturedOnDown = false;

  // Capture the page state before the page's own pointer handlers can close
  // the modal or help card under our feet.
  link.addEventListener('pointerdown', function (e) {
    e.stopPropagation();
    capturedOnDown = shouldCaptureBack();
  });

  link.addEventListener('click', function (e) {
    var capture = capturedOnDown || shouldCaptureBack();
    capturedOnDown = false;
    if (capture) {
      e.preventDefault();
      sendEscape();
    }
  });

  (document.querySelector('main') || document.body).appendChild(link);

  document.addEventListener('tg-i18n-change', syncLabel);
})();
