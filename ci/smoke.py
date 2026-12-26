#!/usr/bin/env python3
"""Browser smoke: хаб + Портал Куб + Салютница (Playwright, chromium).

Запуск: python3 ci/smoke.py  — сам поднимает локальный сервер с корня репо,
так что работает и локально, и в GitHub Actions без настройки.

telegram-web-app.js стабится пустым ответом (вне Telegram он не нужен,
а детерминизм важнее).
"""
import http.server
import sys
import threading
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PORT = 8123
BASE = f'http://127.0.0.1:{PORT}'


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=str(ROOT), **k)

    def log_message(self, *a):
        pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), Handler)
threading.Thread(target=srv.serve_forever, daemon=True).start()

from playwright.sync_api import sync_playwright  # noqa: E402

fails = []
errors = []


def check(name, cond, detail=''):
    print(('PASS ' if cond else 'FAIL ') + name + ((' | ' + str(detail)) if detail else ''), flush=True)
    if not cond:
        fails.append(name)


with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    ctx = browser.new_context(viewport={'width': 390, 'height': 844})
    page = ctx.new_page()
    page.route('**telegram-web-app.js*',
               lambda r: r.fulfill(status=200, content_type='application/javascript', body=''))
    page.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)))
    page.on('console', lambda m: errors.append('console: ' + m.text) if m.type == 'error' else None)
    page.on('response', lambda r: errors.append(f'HTTP {r.status} {r.url}') if r.status >= 400 else None)

    # ---------- Хаб ----------
    page.goto(BASE + '/?lang=ru', wait_until='networkidle')
    page.keyboard.press('/')
    check('хаб: быстрый поиск', page.evaluate("document.activeElement.id === 'find'"))
    page.fill('#find', 'audio')
    check('хаб: поиск по метке', page.locator('.card:visible').count() == 1
          and page.is_visible('.salute'))
    page.fill('#find', 'xyz404')
    check('хаб: пустая выдача', page.is_visible('#no-results'))
    page.click('#dock-home')
    page.click('[data-star="scam"]')
    page.reload(wait_until='networkidle')
    check('хаб: избранное сохраняется и отображается первым', page.evaluate("""() =>
        document.querySelector('.scam.starred')?.offsetTop < document.querySelector('.portal').offsetTop
    """))
    page.click('#dock-settings')
    check('хаб: фон по умолчанию отключён', page.get_attribute('#sw-fx', 'aria-checked') == 'false')
    page.click('#sw-fx')
    page.keyboard.press('Escape')
    page.wait_for_timeout(900)
    hub = page.evaluate("""() => {
        let painted = false;
        const c = document.querySelector('canvas.snow');
        if (c) {
            const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
            let n = 0;
            for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++;
            painted = n > 0;
        }
        return {
            cards: document.querySelectorAll('.grid .card').length,
            painted: painted,
            clock: !!document.getElementById('spbClock'),
            i18n: !!window.TGI18N,
            dir: document.documentElement.dir
        };
    }""")
    check('хаб: 4 карточки', hub['cards'] == 4, hub)
    check('хаб: эффекты рисуются', hub['painted'])
    check('хаб: часы и i18n на месте', hub['clock'] and hub['i18n'] and hub['dir'] == 'ltr')

    page.evaluate('window.__hub.openScam()')
    page.wait_for_timeout(350)
    scam_open = page.evaluate('!document.getElementById("sheet-scam").hidden')
    page.keyboard.press('Escape')
    page.wait_for_timeout(250)
    scam_closed = page.evaluate('document.getElementById("sheet-scam").hidden')
    check('хаб: шторка Anti-Scam открывается/закрывается', scam_open and scam_closed)

    page.evaluate('window.__hub.openAbout()')
    page.wait_for_timeout(450)
    check('хаб: QR в шторке «О проекте»', page.evaluate('!!document.querySelector("#qr-code svg")'))
    page.keyboard.press('Escape')
    page.wait_for_timeout(200)

    # ---------- Портал Куб ----------
    page.goto(BASE + '/portal-cube/', wait_until='networkidle')
    booted = False
    fallback = False
    deadline = time.time() + 90
    while time.time() < deadline:
        st = page.evaluate(
            "() => ({ booted: !!window.__portalBooted,"
            " err: !document.getElementById('error').hidden })")
        booted = st['booted']
        fallback = st['err']
        if booted or fallback:
            break
        page.wait_for_timeout(2000)
    check('портал: сцена грузится (boot или graceful fallback)',
          booted or fallback, {'booted': booted, 'fallback': fallback})

    # ---------- Салютница ----------
    page.goto(BASE + '/fireworks/', wait_until='networkidle')
    page.wait_for_timeout(5000)
    fw = page.evaluate("""() => ({
        salute: !!window.__salute,
        chips: document.querySelectorAll('#shells button').length,
        nowebgl: !document.getElementById('nowebgl').hidden
    })""")
    check('салютница: __salute, HUD и чипы, без WebGL-ошибки',
          fw['salute'] and fw['chips'] >= 12 and not fw['nowebgl'], fw)

    browser.close()

net = [e for e in errors if 'telegram.org' not in e]
check('консоль чиста на всех трёх страницах', not net, str(net[:5]))

print('\n=== SMOKE:', 'ВСЕ PASS' if not fails else 'FAIL: ' + ', '.join(fails), '===')
sys.exit(1 if fails else 0)
