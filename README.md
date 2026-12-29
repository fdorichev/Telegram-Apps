---
title: "Telegram Apps"
type: project
status: active
updated: 2026-12-29
summary: "Static hub and deployment bundle for the Portal Cube, Salute-Telegram, and Anti-Scam Telegram Mini Apps."
---

# Telegram Apps — Portal Cube, Salute-Telegram, and Anti-Scam

Ready-to-deploy files for two Telegram Mini Apps and a moderator bot card (static site, no build and no external dependencies except `telegram-web-app.js` from `telegram.org`).

| # | App | Folder | Standalone archive | Size |
| --- | --- | --- | --- | --- |
| 01 | **Portal Cube** — non-Euclidean 3D gallery (Canyon, Ocean, Neon City, Aurora) | `portal-cube/` | `dist/portal-cube.zip` | `index.html` + `gallery.js` (~0.9 MB) |
| 02 | **Salute-Telegram** — winter fireworks, 12 salvos, word made of sparks (including punctuation marks and Arabic), sound | `fireworks/` | `dist/fireworks.zip` | `index.html` + `style.css` + `app.js` (~650 KB) |
| 03 | **Anti-Scam** — card → sheet with description → Telegram bot [`@RedPythonPandaBot`](https://t.me/RedPythonPandaBot) for checking messages in groups and channels | — (external bot) | in `dist/telegram-apps-site.zip` | card and sheet in `index.html`, keys `hub.scam.*` in `assets/i18n.js` |
| — | **Hub** — start page with app cards, top navigation, and settings sheet | `index.html` | in `dist/telegram-apps-site.zip` | `index.html` + `assets/i18n.js`, `assets/i18n.css`, `assets/snow.js`, `assets/qr.js` |

## Hub (`index.html`)

The start page that can be registered in BotFather as the main Mini App. Everything works both in Telegram and in a regular browser.

**Appearance and settings**
- 6 theme options: **OLED (true black, `#000000`)**, black (`#0a0a0c`), dark blue (default), white, beige, and **Auto** (follows the system). Theme via `html[data-theme=...]` with CSS variables; saved in `localStorage` (`hub.theme`) and restored before the first paint (no flash).
- Top bar with 4 utilities: **Home**, **Random** (opens a random card), **Settings**, **About**.
- St. Petersburg time (UTC+3) in the header, updated once a minute.
- Settings sheet (opened by the “Settings” button or `window.__hub.openSettings()`):
  - theme (5 options + “Auto”),
  - background effect: **snowflakes, stardust, bubbles, sparks, digital rain, meteors** — on/off (`hub.snow`) + choice (`hub.fx`) + density low/medium/high (`hub.snowDensity`),
  - hub animations, including the background, on/off (`hub.anim`),
  - grid: auto (2 columns from 780 px, 1 column on narrow screens) / 1 column (`hub.grid`),
  - language (11 languages, shared with the subprojects).
- Background effects are disabled by default and available only on the hub (`assets/snow.js`, canvas, `window.__hubFx` API: `setEnabled` / `setType` / `setDensity` / `refresh`, alias `window.__hubSnow`; pause on hidden tab, `prefers-reduced-motion`, up to 30 fps, DPR limit 1.25). Subprojects have no background effects. A saved old “aurora” selection is automatically converted to “meteors”.
- “About” sheet: contacts + **QR code** of the current hub address (dependency-free generator in `assets/qr.js`, byte mode, ECL L, versions 1–9, UTF-8) and a “Copy link” button with honest feedback (if clipboard is denied, it tries `execCommand`, then reports an error).
- Card grid: 2 columns from 780 px, 1 column on narrow screens; in settings you can lock it to 1 column.

All settings are stored in `localStorage` and shared between the hub and both apps (language).

Search by name, description, and tags opens with the `/` key. A star moves a project to the top of the list and saves the choice in `hub.favorite.*` on the device. The “Code” button opens the repository.

**App cards**
- Portal Cube → `./portal-cube/` (WebGL · 3D)
- Salute-Telegram → `./fireworks/` (Sound · Canvas)
- Anti-Scam → sheet with description → [`https://t.me/RedPythonPandaBot`](https://t.me/RedPythonPandaBot) (Telegram · Bot). The button card has no `data-app`, so the “Random” button does not open it.
- “Coming soon” → a fourth placeholder card, 2×2 grid.

Additionally:
- `assets/portal-cube.svg`, `assets/fireworks.svg` — icons for cards/avatars;
- `assets/portal-cube-512.png`, `assets/fireworks-512.png` — 512×512 icons for the bot profile in BotFather;
- `assets/i18n.js`, `assets/i18n.css`, `assets/nav.js` — shared language switcher (`English`, `Русский`, `中文`, `Français`, `日本語`, `Español`, `Português`, `Deutsch`, `Bahasa Indonesia`, `Türkçe`, `العربية`; default **English**) and browser “Back to menu” button. Subprojects include them via `../assets/…`, so for a standalone deployment keep a structure where `assets/` is one level above the app folder (or deploy the entire site).
- **Automatic language detection** on first visit: `?lang=xx` in the URL → saved selection → Telegram language (`language_code`) / browser language → English.
- **RTL (Arabic)**: when Arabic is selected, the entire interface is mirrored (`dir="rtl"`).
- `dist/telegram-apps-site.zip` — the entire site (hub + both apps + icons) in one archive.

## Salute-Telegram (`fireworks/`) — new in this version

- **Punctuation in “Word”**: now accepts letters, digits, spaces *and* punctuation (`? ! $ / : , .` and more), up to 16 characters. Validation regex updated to `/^[\p{L}\p{N}\p{P}\p{S} ]+$/u` with new fallback messages.
- Arabic words (for example `سلام`) are rendered in the sky in full via the RTL path (`window.__salute.word('سلام')`).
- Default word placeholder: `HAPPY NEW YEAR!` (and localized variants).

## Option A. Single site (hub + both apps)

Deploy the contents of the `telegram-apps` folder as a whole to any static HTTPS hosting (GitHub Pages, Cloudflare Pages, Vercel, your own nginx).

### GitHub Pages

1. Create a repository, for example `Telegram-Apps`.
2. Upload to the `main` branch: `index.html`, `.nojekyll`, `portal-cube/`, `fireworks/`, `assets/` (the `dist/` folder can be skipped).
3. Settings → Pages → Source: `Deploy from a branch`, Branch: `main`, folder: `/ (root)`.
4. After 1–2 minutes, these will be available:
   - hub: `https://<username>.github.io/Telegram-Apps/`
   - Portal Cube: `https://<username>.github.io/Telegram-Apps/portal-cube/`
   - Salute-Telegram: `https://<username>.github.io/Telegram-Apps/fireworks/`

> All paths inside the apps are relative (`./gallery.js`, `./app.js`, `./style.css`), so they work both at the domain root and in a subfolder. Card links in the hub and bundle links include `?v=` to bust the cache in Telegram; the version is `sha1(file)[:10]`, not a manual counter (same in the standalone cube repository).

## Option B. Separate deployments

Each app is already published separately:

- Portal Cube: <https://fdorichev.github.io/Portal-Cube-Telegram/> (the same engine as in `portal-cube/`; only the i18n wrapper and BackButton behavior differ: in the hub the button is always visible and outside focus leads to the menu, in standalone it is shown only in focus and clears focus)
- Salute-Telegram: <https://fdorichev.github.io/Salute-Telegram/> (files match `fireworks/`, M4)

For a new hosting, simply unpack `dist/portal-cube.zip` or `dist/fireworks.zip` into the site root — inside are `index.html`, the bundle, and the `assets/` folder with the shared language switcher and navigation (needed because the app references them as `../assets/…`).

## Connecting in Telegram

A Telegram Mini App is a regular HTTPS page. Registration is done via [@BotFather](https://t.me/BotFather):

1. Create a bot: `/newbot` (or use an existing one, for example `@fdorichev_github_bot`).
2. `/mybots` → select the bot → **Bot Settings** → **Configure Mini App** → **Enable Mini App** → specify the hub URL:
   `https://fdorichev.github.io/Telegram-Apps/`
3. For the “main” app in the bot profile and the **Launch app** button: **Configure Mini App** → **Main Mini App** (or `/myapps` in BotFather).
4. Chat menu button: `/setmenubutton` → hub URL and button text, for example “My projects”.
5. Verification:
   - main app: `https://t.me/fdorichev_github_bot/telegram-apps` or `https://t.me/fdorichev_github_bot?startapp`
   - menu button / direct link: open the chat with the bot and click the menu button.

If both apps are on the same site — register two Mini Apps at different URLs (`.../portal-cube/` and `.../fireworks/`). The hub `.../` can be specified as a third Mini App or as the menu button.

## How to add a new project to the menu

1. Put the project files into a subfolder, for example `my-project/` (with `index.html` and the bundle inside, paths relative).
2. In `index.html` (hub), copy the block `<a class="card ...">…</a>` inside `<section class="grid">`:
   - change the class (`portal` / `salute` or add your own tint),
   - text, tags, SVG icon, and `href="./my-project/"`; add `?v=…` to the link so Telegram does not show an old cached version,
   - for a new translation line, add keys to all 11 languages in `assets/i18n.js` and mark the elements with the `data-i18n` attribute.
3. Push to `main` of the `Telegram-Apps` repository — GitHub Pages updates automatically, and the card appears in the bot menu.

## Verified locally

- `index.html` (hub): 5 themes + “Auto” switch, settings sheet opens/closes (close button, backdrop, Escape), Tab trap keeps focus inside the open sheet, theme/effect/density/animation/grid toggles work, all 6 effects render on dark and light themes (canvas `display: block`, draw calls without errors), `hub.fx=aurora → meteor` migration works, dock random navigates to one of the apps, no console errors/404/horizontal overflow (mobile 320/390/360 and desktop 1280×800), RTL (Arabic) does not break the layout.
- QR code in the “About” sheet: decoded by an independent decoder (zxing-cpp) across all versions 1–9, capacity boundaries and UTF-8 (Cyrillic, emoji) verified; copying the link gives honest feedback when denied.
- “Anti-Scam” card: opens the description sheet (without navigation), the link leads to `https://t.me/RedPythonPandaBot` with `target="_blank" rel="noopener"`, Tab trap and ESC work, “Random” does not select the card, the 2×2 grid is even at 320/390/1280, RTL does not break the layout, all 11 languages have no raw keys.
- **Accessibility (a11y)**: axe-core across all three pages — 0 violations (contrast of all 5 themes ≥ 4.5:1 for text: beige `--muted/--ice` and white `--ice` darkened; toggles, language menu, and word field have accessible names; `:focus-visible` focus rings on all interactive elements; headers and UI of subprojects wrapped in `<main>`); Salute-Telegram modals keep focus inside. In a regular browser, user zoom is allowed (WCAG 1.4.4); in Telegram WebView zoom remains blocked (Mini Apps convention).
- Known limitation: rotating Portal Cube is only via gestures/mouse (keyboard orbit is not connected).
- `localStorage` persistence: theme, effect, density, and language are saved after reload; garbage values safely fall back to defaults; storage overflow does not break settings.
- `portal-cube/`: the scene loads, no WebGL errors, `window.__portalBooted === true`; in Telegram only the native “Back” button is shown, in a regular browser — “Back to menu”. The entire interface (including portal names and errors) switches between 11 languages, Arabic — with `dir="rtl"`. Shared world build budget is 4 ms per frame for all visible unresolved faces, idle slice ≤4 ms; on a forced `requestIdleCallback` timeout without a visible black face, the build is deferred, and with it exactly one step is done. Shader compilation: `compileAsync` with `KHR_parallel_shader_compile`, otherwise synchronous `compile()` before the first visible frame. BackButton works both during the focus animation and when help is open (closes it first); switching the portal inside focus preserves the original orbit angle, and touch drag in focus explores the world with a 6 px threshold.
- `fireworks/`: no console errors/404, loader completes, HUD and 13 chips in place, `lowPower` on mobile UA; the word `2027!?/:.` is accepted (submit closes the modal, cursor grows), the Arabic word `سلام` via `__salute.word()` renders (RTL path); texts, hints, modals, word input errors, and the final caption switch between 11 languages.
- `dir="rtl"` (Arabic): zero horizontal scroll, mirrored controls.
- `dist/*.zip` archives unpack into working static files (verified with a local server).

## CI

On every push to `main` and on PRs, checks run automatically (`.github/workflows/ci.yml`):

- **Static checks** (`ci/checks.py`) — integrity of `?v=` hashes (hub cards always point to current file versions), syntax of all bundles and inline scripts (`node --check`), and freshness of `dist/*.zip` (archive contents must match the current tree — if you forgot to rebuild, CI turns red).
- **Browser smoke** (`ci/smoke.py`) — Playwright starts the site itself and runs through the hub, Portal Cube, and Salute-Telegram: cards and effects, sheets, 3D scene loading, clean console.

The standalone cube repository (`fdorichev/Portal-Cube-Telegram`) is maintained separately: the engine is synced with `portal-cube/gallery.js` (the differences are only the i18n blocks and BackButton), and `?v=` there also equals `sha1(gallery.js)[:10]`.
