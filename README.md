# Telegram Apps — Портал Куб и Салютница

Готовые файлы для деплоя двух Telegram Mini Apps (статический сайт, без сборки и внешних зависимостей, кроме `telegram-web-app.js` с `telegram.org`).

| # | Приложение | Папка | Отдельный архив | Размер |
| --- | --- | --- | --- | --- |
| 01 | **Портал Куб** — неевклидова 3D-галерея (Canyon, Ocean, Neon City, Aurora) | `portal-cube/` | `dist/portal-cube.zip` | `index.html` + `gallery.js` (~0,9 МБ) |
| 02 | **Салютница** — зимний салют, 12 залпов, слово из искр, звук | `fireworks/` | `dist/fireworks.zip` | `index.html` + `style.css` + `app.js` (~650 КБ) |
| — | **Хаб** — страница выбора между приложениями | `index.html` | в `dist/telegram-apps-site.zip` | `index.html` + `assets/i18n.js`, `assets/i18n.css` |

Дополнительно:
- `assets/portal-cube.svg`, `assets/fireworks.svg` — иконки для карточек/аватаров;
- `assets/portal-cube-512.png`, `assets/fireworks-512.png` — иконки 512×512 для профиля бота в BotFather;
- `assets/i18n.js`, `assets/i18n.css`, `assets/nav.js` — общий переключатель языков (English, Русский, 中文, Français, 日本語, Español, Português, Deutsch, Bahasa Indonesia, Türkçe, العربية; по умолчанию **English**) и браузерная кнопка «Назад в меню». Подпроекты подключают их через `../assets/…`, поэтому при отдельном деплое сохраняй структуру, где `assets/` лежит на уровень выше папки приложения (или деплой весь сайт целиком);
- **Автоопределение языка** при первом входе: `?lang=xx` в URL → сохранённый выбор → язык Telegram (`language_code`) / язык браузера → English. Выбор запоминается в `localStorage` и общий для хаба и обоих приложений.
- **RTL (Arabic)**: при выборе арабского весь интерфейс зеркалится (`dir="rtl"`), включая кнопку «Назад», переключатель языков и карточку помощи в Портале.
- `dist/telegram-apps-site.zip` — весь сайт (хаб + оба приложения + иконки) одним архивом.

## Вариант A. Один сайт (хаб + оба приложения)

Задеплой содержимое папки `Telegram_Apps` целиком на любой HTTPS-хостинг статики (GitHub Pages, Cloudflare Pages, Vercel, свой nginx).

### GitHub Pages

1. Создай репозиторий, например `Telegram-Apps`.
2. Загрузи в ветку `main`: `index.html`, `.nojekyll`, `portal-cube/`, `fireworks/`, `assets/` (папку `dist/` можно не загружать).
3. Settings → Pages → Source: `Deploy from a branch`, Branch: `main`, folder: `/ (root)`.
4. Через 1–2 минуты будут доступны:
   - хаб: `https://<username>.github.io/Telegram-Apps/`
   - Портал Куб: `https://<username>.github.io/Telegram-Apps/portal-cube/`
   - Салютница: `https://<username>.github.io/Telegram-Apps/fireworks/`

> Все пути внутри приложений относительные (`./gallery.js`, `./app.js`, `./style.css`), поэтому они работают и в корне домена, и в подпапке.

## Вариант B. Раздельные деплои

Каждое приложение уже опубликовано отдельно:

- Портал Куб: <https://fdorichev.github.io/Portal-Cube-Telegram/> (файлы совпадают с `portal-cube/`, оптимизированная v2)
- Салютница: <https://fdorichev.github.io/Salute-Telegram/> (файлы совпадают с `fireworks/`, M4)

Для нового хостинга просто распакуй `dist/portal-cube.zip` или `dist/fireworks.zip` в корень сайта — внутри уже лежат `index.html` и бандл.

## Подключение в Telegram

Telegram Mini App — это обычная HTTPS-страница. Регистрация делается через [@BotFather](https://t.me/BotFather):

1. Создай бота: `/newbot` (или используй существующего, например `@fdorichev_github_bot`).
2. `/mybots` → выбери бота → **Bot Settings** → **Configure Mini App** → **Enable Mini App** → укажи URL хаба:
   `https://fdorichev.github.io/Telegram-Apps/`
3. Для «главного» приложения в профиле бота и кнопки **Launch app**: **Configure Mini App** → **Main Mini App** (или `/myapps` в BotFather).
4. Кнопка меню в чате: `/setmenubutton` → URL хаба и текст кнопки, например «Мои проекты».
5. Проверка:
   - главное приложение: `https://t.me/fdorichev_github_bot/telegram-apps` или `https://t.me/fdorichev_github_bot?startapp`
   - кнопка меню / прямая ссылка: открой чат с ботом и нажми кнопку меню.

Если оба приложения на одном сайте — зарегистрируй два Mini App на разных URL (`.../portal-cube/` и `.../fireworks/`). Хаб `.../` можно указать как третий Mini App или как кнопку меню.

## Как добавить новый проект в меню

1. Положи файлы проекта в подпапку, например `my-project/` (внутри `index.html` и бандл, пути относительные).
2. В `index.html` (хаб) скопируй блок `<a class="card ...">…</a>` внутри `<section class="grid">`:
   - поменяй класс (`portal` / `salute` или добавь свой оттенок),
   - текст, теги, SVG-иконку и `href="./my-project/"`; добавляй к ссылке `?v=…`, чтобы Telegram не показывал старую закэшированную версию,
   - для новой строки перевода добавь ключи во все 11 языков в `assets/i18n.js` и пометь элементы атрибутом `data-i18n`.
3. Запушь в `main` репозитория `Telegram-Apps` — GitHub Pages обновится автоматически, карточка появится в меню бота.

## Проверено локально

- `index.html` (хаб): открывается, обе ссылки ведут на рабочие приложения, переключатель из 11 языков работает, автоопределение языка (браузер / язык Telegram), ошибок консоли нет.
- `portal-cube/`: сцена загружается, WebGL-ошибок нет, `window.__portalBooted === true`; в Telegram показывается только нативная кнопка «Назад», в обычном браузере — «Back to menu». Весь интерфейс (включая названия порталов и ошибки) переключается между 11 языками, Arabic — с `dir="rtl"`.
- `fireworks/`: ошибок консоли/404 нет, лоадер завершается, HUD и 13 чипов на месте, `lowPower` на мобильном UA; тексты, подсказки, модалки, ошибки ввода слова и финальная надпись переключаются между 11 языками. Арабское слово в небе рисуется строкой целиком (шрифтовый стек с CJK и арабскими шрифтами).
- `dir="rtl"` (Arabic): нулевой горизонтальный скролл, зеркальные элементы управления.
- Архивы `dist/*.zip` распаковываются в рабочую статику (проверено локальным сервером).
- Архивы `dist/*.zip` распаковываются в рабочую статику (проверено локальным сервером).
