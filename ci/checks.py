#!/usr/bin/env python3
"""Static integrity checks for the Telegram Apps site.

Запуск: python3 ci/checks.py  (из любой папки; пути считаются от корня репо)

Проверяет:
1. Целостность ?v= хешей — каждый ?v= в трёх index.html должен равняться
   sha1(файла)[:10] (сброс кэша Telegram). Устаревший хеш -> FAIL.
2. Синтаксис — node --check всех JS-бандлов и всех inline-скриптов.
3. Свежесть dist/*.zip — содержимое закоммиченных архивов должно точно
   совпадать с текущим деревом (имена файлов + sha1 каждого файла).
   Забыл пересобрать dist -> FAIL.
"""
import hashlib
import re
import shutil
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HTMLS = ['index.html', 'portal-cube/index.html', 'fireworks/index.html']

# Общие ассеты, на которые ссылаются подпроекты через ../assets/…
SHARED_ASSETS = ['assets/i18n.css', 'assets/i18n.js', 'assets/nav.js']

# Standalone-архивы: файлы приложения лежат в корне архива + общие ассеты
STANDALONE = {
    'dist/portal-cube.zip': [('index.html', 'portal-cube/index.html'),
                             ('gallery.js', 'portal-cube/gallery.js')],
    'dist/fireworks.zip': [('index.html', 'fireworks/index.html'),
                           ('style.css', 'fireworks/style.css'),
                           ('app.js', 'fireworks/app.js')],
}

failures = []


def report(name, ok, detail=''):
    print(('PASS ' if ok else 'FAIL ') + name + ((' | ' + str(detail)) if detail else ''), flush=True)
    if not ok:
        failures.append(name)


def sha1(path):
    return hashlib.sha1(Path(path).read_bytes()).hexdigest()


def check_zip(zip_rel, expected):
    """expected: список пар (arcname, путь в дереве)."""
    zp = ROOT / zip_rel
    if not zp.is_file():
        return [f'{zip_rel}: архив отсутствует']
    problems = []
    with zipfile.ZipFile(zp) as zf:
        names = zf.namelist()
        want_names = [arc for arc, _ in expected]
        if sorted(names) != sorted(want_names):
            extra = set(names) - set(want_names)
            missing = set(want_names) - set(names)
            problems.append(f'{zip_rel}: состав не совпал (лишние: {sorted(extra)}, нет: {sorted(missing)})')
            return problems
        for arc, src in expected:
            in_zip = hashlib.sha1(zf.read(arc)).hexdigest()
            in_tree = sha1(ROOT / src)
            if in_zip != in_tree:
                problems.append(f'{zip_rel}: {arc} отличается от {src} — пересобери dist')
    return problems


# --- 1. Целостность ?v= хешей ---------------------------------------------
chain_bad = []
for html in HTMLS:
    base = (ROOT / html).parent
    text = (ROOT / html).read_text(encoding='utf-8')
    for attr, url in re.findall(r'(src|href)="([^"]+)"', text):
        if '?v=' not in url or url.startswith('http'):
            continue
        ref, ver = url.split('?v=', 1)
        target = (base / ref).resolve()
        if target.is_dir():
            target = target / 'index.html'
        actual = sha1(target)[:10]
        if actual != ver:
            chain_bad.append(f'{html}: {url} -> фактический {actual}')
report('1. хеш-цепочка ?v=', not chain_bad, '; '.join(chain_bad[:6]))

# --- 2. Синтаксис JS и inline-скриптов -------------------------------------
node = shutil.which('node')
if not node:
    report('2. синтаксис (node --check)', False, 'node не найден')
    syntax_bad = ['node missing']
else:
    syntax_bad = []
    js_files = sorted(str(p.relative_to(ROOT)) for p in (ROOT / 'assets').glob('*.js'))
    js_files += ['portal-cube/gallery.js', 'fireworks/app.js']
    for js in js_files:
        r = subprocess.run([node, '--check', str(ROOT / js)], capture_output=True, text=True)
        if r.returncode != 0:
            syntax_bad.append(f'{js}: {r.stderr.strip()[:160]}')
    tmp = Path(tempfile.mkdtemp(prefix='ci-inline-'))
    for html in HTMLS:
        text = (ROOT / html).read_text(encoding='utf-8')
        for i, m in enumerate(re.finditer(r'<script(?![^>]*\bsrc=)([^>]*)>(.*?)</script>', text, re.S)):
            p = tmp / (html.replace('/', '_') + f'.inline{i}.js')
            p.write_text(m.group(2), encoding='utf-8')
            r = subprocess.run([node, '--check', str(p)], capture_output=True, text=True)
            if r.returncode != 0:
                syntax_bad.append(f'{html} inline#{i}: {r.stderr.strip()[:160]}')
    report('2. синтаксис (node --check)', not syntax_bad, '; '.join(syntax_bad[:4]))

# --- 3. Свежесть dist/*.zip -------------------------------------------------
dist_bad = []

# 3a. standalone-архивы
for zip_rel, app_files in STANDALONE.items():
    expected = [(arc, src) for arc, src in app_files] + [(a, a) for a in SHARED_ASSETS]
    dist_bad += check_zip(zip_rel, expected)

# 3b. весь сайт одним архивом: пути как на сайте
assets = sorted(
    str(p.relative_to(ROOT)) for p in (ROOT / 'assets').iterdir()
    if p.is_file() and p.name != '.DS_Store'
)
site_files = (['index.html', '.nojekyll', 'README.md'] + assets
              + ['portal-cube/index.html', 'portal-cube/gallery.js',
                 'fireworks/index.html', 'fireworks/style.css', 'fireworks/app.js'])
dist_bad += check_zip('dist/telegram-apps-site.zip', [(f, f) for f in site_files])

report('3. свежесть dist/*.zip', not dist_bad, '; '.join(dist_bad[:6]))

print('\n=== CHECKS:', 'ВСЕ PASS' if not failures else f'FAIL: {len(failures)}', '===')
sys.exit(1 if failures else 0)
