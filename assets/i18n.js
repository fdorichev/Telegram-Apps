(function () {
  'use strict';

  var LANGS = ['en', 'ru', 'zh', 'fr', 'ja'];
  var LANG_NAMES = {
    en: 'English',
    ru: 'Русский',
    zh: '中文',
    fr: 'Français',
    ja: '日本語'
  };
  var LANG_CODES = {
    en: 'EN',
    ru: 'RU',
    zh: 'ZH',
    fr: 'FR',
    ja: 'JA'
  };
  var STORAGE_KEY = 'telegram_apps.lang';

  var DICT = {
    common: {
      en: {
        langLabel: 'Language',
        backToMenu: 'Back to menu'
      },
      ru: {
        langLabel: 'Язык',
        backToMenu: 'Назад в меню'
      },
      zh: {
        langLabel: '语言',
        backToMenu: '返回菜单'
      },
      fr: {
        langLabel: 'Langue',
        backToMenu: 'Retour au menu'
      },
      ja: {
        langLabel: '言語',
        backToMenu: 'メニューに戻る'
      }
    },

    hub: {
      en: {
        docTitle: 'My AI Projects — Telegram Apps',
        description: 'My AI projects in Telegram: Portal Cube — a non-Euclidean 3D gallery of portals, and Winter Fireworks — fireworks over a night city.',
        titleHtml: 'My <span>AI projects</span>',
        lead: 'Interactive worlds that open right inside Telegram. Pick a project and launch it with a single tap.',
        statsLabel: 'Project overview',
        'stat.projects': 'projects',
        'stat.worlds': 'worlds in the cube',
        'stat.volleys': 'firework volleys',
        appsLabel: 'Applications',
        'portal.num': '01 / Portal Cube',
        'portal.kind': 'WebGL · 3D',
        'portal.title': 'Portal Cube',
        'portal.desc': 'An obsidian cube with four portals: Canyon, Ocean, Neon City and Aurora. Orbit, zoom in and step into the world beyond the face.',
        'portal.tag1': '4 worlds',
        'portal.tag2': 'gestures & mouse',
        'portal.tag3': 'non-Euclidean',
        'portal.cta': 'Open Portal Cube',
        'fireworks.num': '02 / Fireworks',
        'fireworks.kind': 'Sound · Canvas',
        'fireworks.title': 'Winter Fireworks',
        'fireworks.desc': 'Launch 12 kinds of firework volleys over a snowy city, write sparks in the sky and start the finale. Sound, snow and ice are procedurally generated.',
        'fireworks.tag1': '12 volleys',
        'fireworks.tag2': 'spark word',
        'fireworks.tag3': 'sound',
        'fireworks.cta': 'Open Winter Fireworks',
        footer: 'Works inside Telegram Mini Apps and in regular browsers · no external fonts or assets'
      },
      ru: {
        docTitle: 'Мои AI-проекты — Telegram Apps',
        description: 'Мои AI-проекты в Telegram: Портал Куб — неевклидова 3D-галерея порталов и Салютница — зимний фейерверк над ночным городом.',
        titleHtml: 'Мои <span>AI-проекты</span>',
        lead: 'Интерактивные миры, которые открываются прямо в Telegram. Выбери проект и запусти его в одно касание.',
        statsLabel: 'Кратко о проектах',
        'stat.projects': 'проекта',
        'stat.worlds': 'мира в кубе',
        'stat.volleys': 'залпов салюта',
        appsLabel: 'Приложения',
        'portal.num': '01 / Портал Куб',
        'portal.kind': 'WebGL · 3D',
        'portal.title': 'Портал Куб',
        'portal.desc': 'Обсидиановый куб с четырьмя порталами: Canyon, Ocean, Neon City и Aurora. Вращай, приближай и входи в мир за гранью.',
        'portal.tag1': '4 мира',
        'portal.tag2': 'жесты и мышь',
        'portal.tag3': 'неевклидово',
        'portal.cta': 'Открыть Портал Куб',
        'fireworks.num': '02 / Салютница',
        'fireworks.kind': 'Звук · Canvas',
        'fireworks.title': 'Салютница',
        'fireworks.desc': 'Запускай 12 видов залпов над заснеженным городом, пиши слово из искр и включай финал. Звук, снег и лёд — процедурные.',
        'fireworks.tag1': '12 залпов',
        'fireworks.tag2': 'слово из искр',
        'fireworks.tag3': 'звук',
        'fireworks.cta': 'Открыть Салютницу',
        footer: 'Работает внутри Telegram Mini Apps и в обычном браузере · без внешних шрифтов и ассетов'
      },
      zh: {
        docTitle: '我的 AI 项目 — Telegram Apps',
        description: '我在 Telegram 上的 AI 项目：传送门立方——非欧几里得 3D 传送门画廊；冬日烟花——夜空城市上空的烟花秀。',
        titleHtml: '我的 <span>AI 项目</span>',
        lead: '直接在 Telegram 中打开的互动世界。选择一个项目，轻触即可启动。',
        statsLabel: '项目概览',
        'stat.projects': '个项目',
        'stat.worlds': '个立方世界',
        'stat.volleys': '种烟花',
        appsLabel: '应用',
        'portal.num': '01 / 传送门立方',
        'portal.kind': 'WebGL · 3D',
        'portal.title': '传送门立方',
        'portal.desc': '黑曜石立方，内含四个传送门：Canyon、Ocean、Neon City 和 Aurora。旋转、拉近，走进平面之外的世界。',
        'portal.tag1': '4 个世界',
        'portal.tag2': '手势与鼠标',
        'portal.tag3': '非欧几里得',
        'portal.cta': '打开传送门立方',
        'fireworks.num': '02 / 冬日烟花',
        'fireworks.kind': '音效 · Canvas',
        'fireworks.title': '冬日烟花',
        'fireworks.desc': '在雪夜城市上空发射 12 种烟花，用火花拼出文字，并开启终场秀。音效、雪花与冰面均为程序生成。',
        'fireworks.tag1': '12 种烟花',
        'fireworks.tag2': '火花文字',
        'fireworks.tag3': '音效',
        'fireworks.cta': '打开冬日烟花',
        footer: '可在 Telegram Mini Apps 和普通浏览器中使用 · 无外部字体或资源'
      },
      fr: {
        docTitle: 'Mes projets IA — Telegram Apps',
        description: "Mes projets IA dans Telegram : Cube Portail — une galerie 3D non euclidienne de portails, et Feux d'artifice d'hiver — un feu d'artifice au-dessus d'une ville nocturne.",
        titleHtml: 'Mes <span>projets IA</span>',
        lead: "Des mondes interactifs qui s'ouvrent directement dans Telegram. Choisis un projet et lance-le d'un simple toucher.",
        statsLabel: 'Aperçu des projets',
        'stat.projects': 'projets',
        'stat.worlds': 'mondes dans le cube',
        'stat.volleys': "tirs de feu d'artifice",
        appsLabel: 'Applications',
        'portal.num': '01 / Cube Portail',
        'portal.kind': 'WebGL · 3D',
        'portal.title': 'Cube Portail',
        'portal.desc': "Un cube d'obsidienne doté de quatre portails : Canyon, Ocean, Neon City et Aurora. Tourne, zoome et entre dans le monde derrière la face.",
        'portal.tag1': '4 mondes',
        'portal.tag2': 'gestes et souris',
        'portal.tag3': 'non euclidien',
        'portal.cta': 'Ouvrir Cube Portail',
        'fireworks.num': '02 / Feux d’artifice',
        'fireworks.kind': 'Son · Canvas',
        'fireworks.title': "Feux d'artifice",
        'fireworks.desc': "Lance 12 types de feux d'artifice au-dessus d'une ville enneigée, écris un mot avec des étincelles et déclenche le final. Son, neige et glace sont générés par procédure.",
        'fireworks.tag1': '12 tirs',
        'fireworks.tag2': 'mot en étincelles',
        'fireworks.tag3': 'son',
        'fireworks.cta': "Ouvrir Feux d'artifice",
        footer: 'Fonctionne dans Telegram Mini Apps et les navigateurs classiques · sans polices ni ressources externes'
      },
      ja: {
        docTitle: '私の AI プロジェクト — Telegram Apps',
        description: 'Telegram の私の AI プロジェクト：ポータルキューブ — 非ユークリッド 3D ポータルギャラリー、ウィンター花火 — 夜の街に上がる花火。',
        titleHtml: '私の<span>AI プロジェクト</span>',
        lead: 'Telegram の中でそのまま開くインタラクティブな世界。プロジェクトを選んで、ワンタップで起動しよう。',
        statsLabel: 'プロジェクト概要',
        'stat.projects': 'プロジェクト',
        'stat.worlds': 'つの世界',
        'stat.volleys': '種類の花火',
        appsLabel: 'アプリ',
        'portal.num': '01 / ポータルキューブ',
        'portal.kind': 'WebGL · 3D',
        'portal.title': 'ポータルキューブ',
        'portal.desc': '4つのポータルを持つ黒曜石のキューブ：Canyon、Ocean、Neon City、Aurora。回転・ズームして、面の向こうの世界へ。',
        'portal.tag1': '4 つの世界',
        'portal.tag2': '操作・マウス対応',
        'portal.tag3': '非ユークリッド',
        'portal.cta': 'ポータルキューブを開く',
        'fireworks.num': '02 / ウィンター花火',
        'fireworks.kind': 'サウンド · Canvas',
        'fireworks.title': 'ウィンター花火',
        'fireworks.desc': '雪の街の上に 12 種類の花火を打ち上げ、火花で言葉を描き、フィナーレを始めよう。音・雪・氷はすべてプロシージャル生成。',
        'fireworks.tag1': '12 種類',
        'fireworks.tag2': '火花の文字',
        'fireworks.tag3': 'サウンド',
        'fireworks.cta': 'ウィンター花火を開く',
        footer: 'Telegram Mini Apps と通常のブラウザで動作 · 外部フォント・アセットなし'
      }
    },

    cube: {
      en: {
        docTitle: 'Portal Cube — Non-Euclidean Gallery',
        brandTitle: 'Portal Cube',
        brandSub: 'Non-Euclidean Gallery',
        helpBtnAria: 'About this scene',
        hint: 'Drag to orbit · Tap a portal',
        'help.title': 'Four worlds, one cube',
        'help.text': 'Each face is a live window into a world built in real time. Orbit the cube and the worlds shift with true parallax. Tap a portal to step closer; tap it again, tap outside, or press Esc to return.',
        'help.note': 'Fully procedural: all scenery is generated in real time.',
        'error.webglTitle': 'WebGL is unavailable.',
        'error.webglText': 'Open this page in a browser with hardware acceleration enabled.',
        'error.startTitle': 'Could not start the scene.',
        'error.startText': 'Check your connection and that WebGL is enabled.',
        'error.loadTitle': 'Could not load the 3D scene.',
        'error.hint': 'Check your connection and that WebGL is enabled.',
        'error.timeoutTitle': 'Still loading…',
        'error.timeoutText': 'If this message stays, WebGL may be unavailable or the device may need more time.',
        'portal.CANYON': 'Canyon',
        'portal.OCEAN': 'Ocean',
        'portal.NEON CITY': 'Neon City',
        'portal.AURORA': 'Aurora'
      },
      ru: {
        docTitle: 'Портал Куб — Неевклидова галерея',
        brandTitle: 'Портал Куб',
        brandSub: 'Неевклидова галерея',
        helpBtnAria: 'Об этой сцене',
        hint: 'Вращай · Коснись портала',
        'help.title': 'Четыре мира, один куб',
        'help.text': 'Каждая грань — живое окно в мир, который строится в реальном времени. Вращай куб, и миры двигаются с настоящим параллаксом. Коснись портала, чтобы приблизиться; коснись ещё раз, коснись вне портала или нажми Esc, чтобы вернуться.',
        'help.note': 'Полностью процедурно: все пейзажи генерируются в реальном времени.',
        'error.webglTitle': 'WebGL недоступен.',
        'error.webglText': 'Открой эту страницу в браузере с включённым аппаратным ускорением.',
        'error.startTitle': 'Не удалось запустить сцену.',
        'error.startText': 'Проверь соединение и включён ли WebGL.',
        'error.loadTitle': 'Не удалось загрузить 3D-сцену.',
        'error.hint': 'Проверь соединение и включён ли WebGL.',
        'error.timeoutTitle': 'Всё ещё загружается…',
        'error.timeoutText': 'Если сообщение не исчезает, WebGL может быть недоступен или устройству нужно больше времени.',
        'portal.CANYON': 'Каньон',
        'portal.OCEAN': 'Океан',
        'portal.NEON CITY': 'Неоновый город',
        'portal.AURORA': 'Аврора'
      },
      zh: {
        docTitle: '传送门立方 — 非欧几里得画廊',
        brandTitle: '传送门立方',
        brandSub: '非欧几里得画廊',
        helpBtnAria: '关于此场景',
        hint: '拖动旋转 · 轻触传送门',
        'help.title': '四个世界，一个立方',
        'help.text': '每个面都是通向实时构建世界的窗口。旋转立方，世界会随真实视差移动。轻触传送门即可靠近；再次轻触、点击外部或按 Esc 可返回。',
        'help.note': '完全程序化：所有景观均实时生成。',
        'error.webglTitle': 'WebGL 不可用。',
        'error.webglText': '请在启用硬件加速的浏览器中打开此页面。',
        'error.startTitle': '无法启动场景。',
        'error.startText': '请检查网络连接以及 WebGL 是否已启用。',
        'error.loadTitle': '无法加载 3D 场景。',
        'error.hint': '请检查网络连接以及 WebGL 是否已启用。',
        'error.timeoutTitle': '仍在加载…',
        'error.timeoutText': '如果此消息一直显示，可能是 WebGL 不可用或设备需要更多时间。',
        'portal.CANYON': '峡谷',
        'portal.OCEAN': '海洋',
        'portal.NEON CITY': '霓虹城',
        'portal.AURORA': '极光'
      },
      fr: {
        docTitle: 'Cube Portail — Galerie non euclidienne',
        brandTitle: 'Cube Portail',
        brandSub: 'Galerie non euclidienne',
        helpBtnAria: 'À propos de cette scène',
        hint: 'Glisse pour tourner · Touche un portail',
        'help.title': 'Quatre mondes, un cube',
        'help.text': "Chaque face est une fenêtre vivante sur un monde construit en temps réel. Tourne le cube et les mondes se déplacent avec un vrai parallaxe. Touche un portail pour t'en approcher ; touche-le de nouveau, touche l'extérieur ou appuie sur Échap pour revenir.",
        'help.note': 'Entièrement procédural : tous les paysages sont générés en temps réel.',
        'error.webglTitle': "WebGL n'est pas disponible.",
        'error.webglText': "Ouvre cette page dans un navigateur avec l'accélération matérielle activée.",
        'error.startTitle': 'Impossible de démarrer la scène.',
        'error.startText': 'Vérifie ta connexion et que WebGL est activé.',
        'error.loadTitle': 'Impossible de charger la scène 3D.',
        'error.hint': 'Vérifie ta connexion et que WebGL est activé.',
        'error.timeoutTitle': 'Chargement en cours…',
        'error.timeoutText': "Si ce message reste affiché, WebGL est peut-être indisponible ou l'appareil a besoin de plus de temps.",
        'portal.CANYON': 'Canyon',
        'portal.OCEAN': 'Océan',
        'portal.NEON CITY': 'Ville néon',
        'portal.AURORA': 'Aurore'
      },
      ja: {
        docTitle: 'ポータルキューブ — 非ユークリッド・ギャラリー',
        brandTitle: 'ポータルキューブ',
        brandSub: '非ユークリッド・ギャラリー',
        helpBtnAria: 'このシーンについて',
        hint: 'ドラッグで回転 · ポータルをタップ',
        'help.title': '4 つの世界、1 つのキューブ',
        'help.text': '各面はリアルタイムで生成される世界への窓。キューブを回すと、世界が本物のパララックスで動く。ポータルをタップすると近づき、もう一度タップする、外側をタップする、または Esc を押すと戻る。',
        'help.note': '完全プロシージャル：すべての風景はリアルタイムで生成されます。',
        'error.webglTitle': 'WebGL を利用できません。',
        'error.webglText': 'ハードウェアアクセラレーションを有効にしたブラウザでこのページを開いてください。',
        'error.startTitle': 'シーンを開始できませんでした。',
        'error.startText': '接続と WebGL が有効か確認してください。',
        'error.loadTitle': '3D シーンを読み込めませんでした。',
        'error.hint': '接続と WebGL が有効か確認してください。',
        'error.timeoutTitle': 'まだ読み込み中…',
        'error.timeoutText': 'このメッセージが消えない場合、WebGL が使えないか、端末にもう少し時間が必要かもしれません。',
        'portal.CANYON': 'キャニオン',
        'portal.OCEAN': 'オーシャン',
        'portal.NEON CITY': 'ネオンシティ',
        'portal.AURORA': 'オーロラ'
      }
    },

    fireworks: {
      en: {
        docTitle: 'Winter Fireworks',
        description: 'Winter fireworks: interactive volleys over a night city',
        canvasLabel: 'Night winter city and fireworks',
        loaderAria: 'Loading winter fireworks',
        loaderTitle: 'WINTER FIREWORKS',
        loaderSub: 'over the night city',
        hint: 'Tap the sky to launch a firework',
        shellsAria: 'Firework type',
        'action.word': 'Word',
        'action.wordAria': 'Write your own word in the sky',
        'finale.label': 'Finale',
        'finale.aria': 'Finale show',
        'finale.stop': 'Stop',
        'finale.stopAria': 'Stop finale',
        'finale.text': 'HAPPY NEW YEAR',
        'action.auto': 'Auto',
        'action.autoAria': 'Auto-launch fireworks',
        'action.sound': 'Sound',
        'action.soundAria': 'Sound',
        'action.help': 'How to play',
        close: 'Close',
        'word.title': 'Your own word',
        'word.sub': 'Words are drawn in the sky with sparks. Up to 16 characters — Cyrillic, Latin letters and digits.',
        'word.placeholder': 'HAPPY NEW YEAR',
        'word.hint': 'Letters, digits and spaces — up to 16 characters.',
        'word.submit': 'Launch into the sky',
        'word.errorEmpty': 'Enter a word — at least one letter or digit.',
        'word.errorChars': 'Use letters, digits and spaces only.',
        'help.title': 'How to launch',
        'help.1': '<b>Tap the sky</b> — a rocket flies to the touch point and bursts into the selected firework. Tap repeatedly for a volley.',
        'help.2': '<b>Firework type</b> — the strip below: mix, peony, chrysanthemum, willow, palm, ring, heart, star, snowflake, crossette, crackle, double or spiral.',
        'help.3': '<b>Word</b> — type up to 16 characters and they light up in the sky as sparks.',
        'help.4': '<b>Finale</b> — a choreographed show lasting about 20 seconds. Press again to stop.',
        'help.5': '<b>Auto</b> — fireworks launch on their own when the screen is untouched.',
        'help.6': '<b>Sound</b> — synthesised right in the browser and enabled after the first touch.',
        'help.close': 'Got it',
        'nowebgl.title': 'WebGL required',
        'nowebgl.text': 'The browser could not start the 3D scene. Try opening this page in the latest Chrome, Safari or Telegram.',
        'shell.auto.short': 'Mix',
        'shell.auto.full': 'Random volley',
        'shell.peony.short': 'Peony',
        'shell.peony.full': 'Peony',
        'shell.chrysanthemum.short': 'Chrysanthemum',
        'shell.chrysanthemum.full': 'Chrysanthemum',
        'shell.willow.short': 'Willow',
        'shell.willow.full': 'Willow',
        'shell.palm.short': 'Palm',
        'shell.palm.full': 'Palm',
        'shell.ring.short': 'Ring',
        'shell.ring.full': 'Ring',
        'shell.heart.short': 'Heart',
        'shell.heart.full': 'Heart',
        'shell.star.short': 'Star',
        'shell.star.full': 'Star',
        'shell.snowflake.short': 'Snowflake',
        'shell.snowflake.full': 'Snowflake',
        'shell.crossette.short': 'Crossette',
        'shell.crossette.full': 'Crossette',
        'shell.crackle.short': 'Crackle',
        'shell.crackle.full': 'Crackle',
        'shell.double.short': 'Double',
        'shell.double.full': 'Double',
        'shell.spiral.short': 'Spiral',
        'shell.spiral.full': 'Spiral'
      },
      ru: {
        docTitle: 'Зимний салют',
        description: 'Зимний салют: интерактивные залпы фейерверка над ночным городом',
        canvasLabel: 'Ночной зимний город и салют',
        loaderAria: 'Загрузка зимнего салюта',
        loaderTitle: 'ЗИМНИЙ САЛЮТ',
        loaderSub: 'над ночным городом',
        hint: 'Коснись неба — запусти залп',
        shellsAria: 'Тип залпа',
        'action.word': 'Слово',
        'action.wordAria': 'Своё слово в небе',
        'finale.label': 'Финал',
        'finale.aria': 'Финальный салют',
        'finale.stop': 'Стоп',
        'finale.stopAria': 'Остановить финал',
        'finale.text': 'С НОВЫМ ГОДОМ',
        'action.auto': 'Авто',
        'action.autoAria': 'Автозапуск залпов',
        'action.sound': 'Звук',
        'action.soundAria': 'Звук',
        'action.help': 'Как пользоваться',
        close: 'Закрыть',
        'word.title': 'Своё слово',
        'word.sub': 'Слова собираются в небе из искр. До 16 символов — кириллица, латиница, цифры.',
        'word.placeholder': 'С НОВЫМ ГОДОМ',
        'word.hint': 'Буквы, цифры и пробел — до 16 знаков.',
        'word.submit': 'Запустить в небо',
        'word.errorEmpty': 'Введи слово — хотя бы одну букву или цифру.',
        'word.errorChars': 'Можно использовать только буквы, цифры и пробел.',
        'help.title': 'Как запускать',
        'help.1': '<b>Тап по небу</b> — ракета взлетает к точке касания и раскрывается выбранным залпом. Можно тапать сериями.',
        'help.2': '<b>Тип залпа</b> — лента внизу: микс, пион, хризантема, ива, пальма, кольцо, сердце, звезда, снежинка, кроссет, треск, двойной или спираль.',
        'help.3': '<b>Слово</b> — введи до 16 символов, и они загорятся в небе искрами.',
        'help.4': '<b>Финал</b> — срежиссированное шоу примерно на 20 секунд. Повторное нажатие останавливает.',
        'help.5': '<b>Авто</b> — залпы запускаются сами, если экран никто не трогает.',
        'help.6': '<b>Звук</b> — синтезируется прямо в браузере и включается после первого касания.',
        'help.close': 'Понятно',
        'nowebgl.title': 'Нужен WebGL',
        'nowebgl.text': 'Браузер не смог запустить 3D-сцену. Попробуй открыть страницу в Chrome, Safari или Telegram последней версии.',
        'shell.auto.short': 'Микс',
        'shell.auto.full': 'Случайный залп',
        'shell.peony.short': 'Пион',
        'shell.peony.full': 'Пион',
        'shell.chrysanthemum.short': 'Хризантема',
        'shell.chrysanthemum.full': 'Хризантема',
        'shell.willow.short': 'Ива',
        'shell.willow.full': 'Ива',
        'shell.palm.short': 'Пальма',
        'shell.palm.full': 'Пальма',
        'shell.ring.short': 'Кольцо',
        'shell.ring.full': 'Кольцо',
        'shell.heart.short': 'Сердце',
        'shell.heart.full': 'Сердце',
        'shell.star.short': 'Звезда',
        'shell.star.full': 'Звезда',
        'shell.snowflake.short': 'Снежинка',
        'shell.snowflake.full': 'Снежинка',
        'shell.crossette.short': 'Кроссет',
        'shell.crossette.full': 'Кроссет',
        'shell.crackle.short': 'Треск',
        'shell.crackle.full': 'Треск',
        'shell.double.short': 'Двойной',
        'shell.double.full': 'Двойной',
        'shell.spiral.short': 'Спираль',
        'shell.spiral.full': 'Спираль'
      },
      zh: {
        docTitle: '冬日烟花',
        description: '冬日烟花：夜空中城市的互动烟花',
        canvasLabel: '冬夜城市与烟花',
        loaderAria: '正在加载冬日烟花',
        loaderTitle: '冬日烟花',
        loaderSub: '绽放在夜空城市之上',
        hint: '轻触天空，发射烟花',
        shellsAria: '烟花类型',
        'action.word': '文字',
        'action.wordAria': '在天空写下自己的文字',
        'finale.label': '终场',
        'finale.aria': '终场烟花秀',
        'finale.stop': '停止',
        'finale.stopAria': '停止终场秀',
        'finale.text': '新年快乐',
        'action.auto': '自动',
        'action.autoAria': '自动发射烟花',
        'action.sound': '音效',
        'action.soundAria': '音效',
        'action.help': '使用说明',
        close: '关闭',
        'word.title': '自己的文字',
        'word.sub': '文字会由火花在夜空中拼出。最多 16 个字符——支持西里尔字母、拉丁字母和数字。',
        'word.placeholder': '新年快乐',
        'word.hint': '支持字母、数字和空格——最多 16 个字符。',
        'word.submit': '发射到天空',
        'word.errorEmpty': '请输入文字——至少一个字母或数字。',
        'word.errorChars': '只能使用字母、数字和空格。',
        'help.title': '如何发射',
        'help.1': '<b>轻触天空</b> — 火箭飞向触点并绽放为所选烟花。可以连续轻触连发。',
        'help.2': '<b>烟花类型</b> — 底部栏：混合、牡丹、菊花、垂柳、棕榈、圆环、爱心、星星、雪花、十字花、爆裂、双重或螺旋。',
        'help.3': '<b>文字</b> — 输入最多 16 个字符，它们会化作火花在天空中亮起。',
        'help.4': '<b>终场</b> — 约 20 秒的编排烟花秀。再次按下即可停止。',
        'help.5': '<b>自动</b> — 无人触碰屏幕时，烟花会自动发射。',
        'help.6': '<b>音效</b> — 直接在浏览器中合成，首次触碰后启用。',
        'help.close': '明白了',
        'nowebgl.title': '需要 WebGL',
        'nowebgl.text': '浏览器无法启动 3D 场景。请尝试使用最新版 Chrome、Safari 或 Telegram 打开此页面。',
        'shell.auto.short': '混合',
        'shell.auto.full': '随机烟花',
        'shell.peony.short': '牡丹',
        'shell.peony.full': '牡丹',
        'shell.chrysanthemum.short': '菊花',
        'shell.chrysanthemum.full': '菊花',
        'shell.willow.short': '垂柳',
        'shell.willow.full': '垂柳',
        'shell.palm.short': '棕榈',
        'shell.palm.full': '棕榈',
        'shell.ring.short': '圆环',
        'shell.ring.full': '圆环',
        'shell.heart.short': '爱心',
        'shell.heart.full': '爱心',
        'shell.star.short': '星星',
        'shell.star.full': '星星',
        'shell.snowflake.short': '雪花',
        'shell.snowflake.full': '雪花',
        'shell.crossette.short': '十字花',
        'shell.crossette.full': '十字花',
        'shell.crackle.short': '爆裂',
        'shell.crackle.full': '爆裂',
        'shell.double.short': '双重',
        'shell.double.full': '双重',
        'shell.spiral.short': '螺旋',
        'shell.spiral.full': '螺旋'
      },
      fr: {
        docTitle: "Feux d'artifice d'hiver",
        description: "Feux d'artifice d'hiver : tirs interactifs au-dessus d'une ville nocturne",
        canvasLabel: 'Ville hivernale nocturne et feux d’artifice',
        loaderAria: "Chargement des feux d'artifice d'hiver",
        loaderTitle: "FEUX D'ARTIFICE",
        loaderSub: 'au-dessus de la ville',
        hint: 'Touche le ciel — lance un feu',
        shellsAria: "Type de feu d'artifice",
        'action.word': 'Mot',
        'action.wordAria': 'Écrire son propre mot dans le ciel',
        'finale.label': 'Final',
        'finale.aria': "Feu d'artifice final",
        'finale.stop': 'Stop',
        'finale.stopAria': 'Arrêter le final',
        'finale.text': 'BONNE ANNÉE',
        'action.auto': 'Auto',
        'action.autoAria': 'Lancer les feux automatiquement',
        'action.sound': 'Son',
        'action.soundAria': 'Son',
        'action.help': "Mode d'emploi",
        close: 'Fermer',
        'word.title': 'Ton propre mot',
        'word.sub': "Les mots sont dessinés dans le ciel avec des étincelles. Jusqu'à 16 caractères — cyrillique, latin et chiffres.",
        'word.placeholder': 'BONNE ANNÉE',
        'word.hint': "Lettres, chiffres et espaces — jusqu'à 16 caractères.",
        'word.submit': 'Lancer dans le ciel',
        'word.errorEmpty': 'Saisis un mot — au moins une lettre ou un chiffre.',
        'word.errorChars': 'Utilise uniquement des lettres, des chiffres et des espaces.',
        'help.title': 'Comment lancer',
        'help.1': "<b>Touche le ciel</b> — une fusée vole jusqu'au point touché et éclate en feu d'artifice choisi. Touche plusieurs fois pour un tir en série.",
        'help.2': "<b>Type de feu d'artifice</b> — la barre en bas : mix, pivoine, chrysanthème, saule, palmier, anneau, cœur, étoile, flocon, croisette, crépitement, double ou spirale.",
        'help.3': '<b>Mot</b> — saisis jusqu’à 16 caractères et ils s’allument dans le ciel en étincelles.',
        'help.4': '<b>Final</b> — un spectacle orchestré d’environ 20 secondes. Appuie de nouveau pour arrêter.',
        'help.5': "<b>Auto</b> — les feux se lancent tout seuls quand l'écran n'est pas touché.",
        'help.6': '<b>Son</b> — synthétisé directement dans le navigateur et activé après le premier toucher.',
        'help.close': 'Compris',
        'nowebgl.title': 'WebGL requis',
        'nowebgl.text': "Le navigateur n'a pas pu démarrer la scène 3D. Essaie d'ouvrir cette page dans la dernière version de Chrome, Safari ou Telegram.",
        'shell.auto.short': 'Mix',
        'shell.auto.full': 'Tir aléatoire',
        'shell.peony.short': 'Pivoine',
        'shell.peony.full': 'Pivoine',
        'shell.chrysanthemum.short': 'Chrysanthème',
        'shell.chrysanthemum.full': 'Chrysanthème',
        'shell.willow.short': 'Saule',
        'shell.willow.full': 'Saule',
        'shell.palm.short': 'Palmier',
        'shell.palm.full': 'Palmier',
        'shell.ring.short': 'Anneau',
        'shell.ring.full': 'Anneau',
        'shell.heart.short': 'Cœur',
        'shell.heart.full': 'Cœur',
        'shell.star.short': 'Étoile',
        'shell.star.full': 'Étoile',
        'shell.snowflake.short': 'Flocon',
        'shell.snowflake.full': 'Flocon',
        'shell.crossette.short': 'Croisette',
        'shell.crossette.full': 'Croisette',
        'shell.crackle.short': 'Crépitement',
        'shell.crackle.full': 'Crépitement',
        'shell.double.short': 'Double',
        'shell.double.full': 'Double',
        'shell.spiral.short': 'Spirale',
        'shell.spiral.full': 'Spirale'
      },
      ja: {
        docTitle: 'ウィンター花火',
        description: 'ウィンター花火：夜の街に上がるインタラクティブな花火',
        canvasLabel: '冬の夜の街と花火',
        loaderAria: 'ウィンター花火を読み込み中',
        loaderTitle: 'ウィンター花火',
        loaderSub: '夜の街の上に',
        hint: '空をタップして花火を打ち上げ',
        shellsAria: '花火の種類',
        'action.word': '言葉',
        'action.wordAria': '自分の言葉を空に描く',
        'finale.label': 'フィナーレ',
        'finale.aria': 'フィナーレ花火',
        'finale.stop': '停止',
        'finale.stopAria': 'フィナーレを停止',
        'finale.text': 'あけましておめでとう',
        'action.auto': '自動',
        'action.autoAria': '花火を自動で打ち上げ',
        'action.sound': '音',
        'action.soundAria': 'サウンド',
        'action.help': '使い方',
        close: '閉じる',
        'word.title': '自分の言葉',
        'word.sub': '言葉は火花で空に描かれます。最大 16 文字——キリル文字、ラテン文字、数字に対応。',
        'word.placeholder': 'あけましておめでとう',
        'word.hint': '文字・数字・スペースで最大 16 文字。',
        'word.submit': '空へ打ち上げる',
        'word.errorEmpty': '言葉を入力してください——文字か数字を 1 文字以上。',
        'word.errorChars': '使えるのは文字・数字・スペースのみです。',
        'help.title': '打ち上げ方',
        'help.1': '<b>空をタップ</b> — ロケットが触れた場所へ飛び、選んだ花火が開く。連続タップで連発できる。',
        'help.2': '<b>花火の種類</b> — 下のバー：ミックス、牡丹、菊、柳、ヤシ、リング、ハート、スター、雪結晶、クロセット、クラックル、ダブル、スパイラル。',
        'help.3': '<b>言葉</b> — 最大 16 文字入力すると、火花になって空に浮かび上がる。',
        'help.4': '<b>フィナーレ</b> — 約 20 秒の演出ショー。もう一度押すと停止する。',
        'help.5': '<b>自動</b> — 画面に触れていないとき、花火が自動で打ち上がる。',
        'help.6': '<b>音</b> — ブラウザ内で直接合成され、最初のタッチ後に有効になる。',
        'help.close': 'わかった',
        'nowebgl.title': 'WebGL が必要です',
        'nowebgl.text': 'ブラウザが 3D シーンを開始できませんでした。最新の Chrome、Safari、または Telegram でこのページを開いてみてください。',
        'shell.auto.short': 'ミックス',
        'shell.auto.full': 'ランダム花火',
        'shell.peony.short': '牡丹',
        'shell.peony.full': '牡丹',
        'shell.chrysanthemum.short': '菊',
        'shell.chrysanthemum.full': '菊',
        'shell.willow.short': '柳',
        'shell.willow.full': '柳',
        'shell.palm.short': 'ヤシ',
        'shell.palm.full': 'ヤシ',
        'shell.ring.short': 'リング',
        'shell.ring.full': 'リング',
        'shell.heart.short': 'ハート',
        'shell.heart.full': 'ハート',
        'shell.star.short': 'スター',
        'shell.star.full': 'スター',
        'shell.snowflake.short': '雪結晶',
        'shell.snowflake.full': '雪結晶',
        'shell.crossette.short': 'クロセット',
        'shell.crossette.full': 'クロセット',
        'shell.crackle.short': 'クラックル',
        'shell.crackle.full': 'クラックル',
        'shell.double.short': 'ダブル',
        'shell.double.full': 'ダブル',
        'shell.spiral.short': 'スパイラル',
        'shell.spiral.full': 'スパイラル'
      }
    }
  };

  function detectLang() {
    try {
      var m = new RegExp('[?&]lang=([a-z]{2})').exec(window.location.search);
      if (m && LANGS.indexOf(m[1]) >= 0) return m[1];
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && LANGS.indexOf(saved) >= 0) return saved;
    } catch (e) {}
    return 'en';
  }

  var current = detectLang();

  function t(section, key) {
    var table = DICT[section];
    if (!table) return key;
    var langTable = table[current] || {};
    if (Object.prototype.hasOwnProperty.call(langTable, key)) return langTable[key];
    var enTable = table.en || {};
    if (Object.prototype.hasOwnProperty.call(enTable, key)) return enTable[key];
    return key;
  }

  function T(fullKey) {
    var dot = fullKey.indexOf('.');
    if (dot < 0) return fullKey;
    return t(fullKey.slice(0, dot), fullKey.slice(dot + 1));
  }

  function portalName(name) {
    var raw = String(name || '');
    var key = 'portal.' + raw.toUpperCase();
    var value = t('cube', key);
    return value === key ? raw : value;
  }

  function applyDom() {
    document.documentElement.lang = current;

    var textNodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < textNodes.length; i++) {
      var el = textNodes[i];
      var key = el.getAttribute('data-i18n');
      if (key) el.textContent = T(key);
    }

    var htmlNodes = document.querySelectorAll('[data-i18n-html]');
    for (var j = 0; j < htmlNodes.length; j++) {
      var hEl = htmlNodes[j];
      var hKey = hEl.getAttribute('data-i18n-html');
      if (hKey) hEl.innerHTML = T(hKey);
    }

    var attrNodes = document.querySelectorAll('[data-i18n-attr]');
    for (var k = 0; k < attrNodes.length; k++) {
      var aEl = attrNodes[k];
      var spec = aEl.getAttribute('data-i18n-attr');
      if (!spec) continue;
      var pairs = spec.split(';');
      for (var p = 0; p < pairs.length; p++) {
        var pair = pairs[p].trim();
        if (!pair) continue;
        var sep = pair.indexOf(':');
        if (sep < 0) continue;
        var attr = pair.slice(0, sep).trim();
        var aKey = pair.slice(sep + 1).trim();
        if (attr && aKey) aEl.setAttribute(attr, T(aKey));
      }
    }
  }

  function closeMenu(host) {
    if (!host || !host._langMenu || !host._langBtn) return;
    host._langMenu.hidden = true;
    host._langBtn.setAttribute('aria-expanded', 'false');
  }

  function closeAllMenus(except) {
    var hosts = document.querySelectorAll('.lang-switch');
    for (var i = 0; i < hosts.length; i++) {
      if (hosts[i] !== except) closeMenu(hosts[i]);
    }
  }

  function updateSwitchers() {
    var hosts = document.querySelectorAll('.lang-switch');
    for (var i = 0; i < hosts.length; i++) {
      var host = hosts[i];
      var btn = host._langBtn;
      var menu = host._langMenu;
      if (!btn || !menu) continue;

      var label = t('common', 'langLabel') + ': ' + LANG_NAMES[current];
      btn.setAttribute('aria-label', label);
      btn.title = label;

      var code = btn.querySelector('.lang-code');
      if (code) code.textContent = LANG_CODES[current];

      var options = menu.querySelectorAll('.lang-option');
      for (var j = 0; j < options.length; j++) {
        var opt = options[j];
        var selected = opt.getAttribute('data-lang') === current;
        opt.setAttribute('aria-selected', selected ? 'true' : 'false');
        opt.classList.toggle('is-active', selected);
        opt.setAttribute('tabindex', selected ? '0' : '-1');
      }
    }
  }

  function buildSwitchers() {
    var hosts = document.querySelectorAll('[data-lang-switch]');
    for (var i = 0; i < hosts.length; i++) {
      (function (host) {
        if (host._langBuilt) return;
        host._langBuilt = true;
        host.classList.add('lang-switch');

        var mode = host.getAttribute('data-lang-switch') || 'pill';
        host.setAttribute('data-mode', mode);

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lang-toggle' + (mode === 'icon' ? ' lang-toggle-icon' : '');
        btn.setAttribute('aria-haspopup', 'listbox');
        btn.setAttribute('aria-expanded', 'false');
        btn.innerHTML =
          '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<circle cx="12" cy="12" r="9"/>' +
            '<path d="M3 12h18M12 3c2.7 2.6 4.1 5.6 4.1 9s-1.4 6.4-4.1 9c-2.7-2.6-4.1-5.6-4.1-9S9.3 5.6 12 3Z"/>' +
          '</svg>' +
          (mode === 'icon'
            ? ''
            : '<span class="lang-code"></span>' +
              '<svg class="lang-caret" viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>');

        var menu = document.createElement('div');
        menu.className = 'lang-menu';
        menu.hidden = true;
        menu.setAttribute('role', 'listbox');

        for (var j = 0; j < LANGS.length; j++) {
          (function (code) {
            var opt = document.createElement('button');
            opt.type = 'button';
            opt.className = 'lang-option';
            opt.setAttribute('data-lang', code);
            opt.setAttribute('role', 'option');

            var name = document.createElement('span');
            name.className = 'lang-name';
            name.textContent = LANG_NAMES[code];

            var mark = document.createElement('span');
            mark.className = 'lang-mark';
            mark.setAttribute('aria-hidden', 'true');
            mark.textContent = '✓';

            opt.appendChild(name);
            opt.appendChild(mark);
            opt.addEventListener('click', function () {
              setLang(code);
              closeMenu(host);
              btn.focus();
            });
            menu.appendChild(opt);
          })(LANGS[j]);
        }

        host.appendChild(btn);
        host.appendChild(menu);
        host._langBtn = btn;
        host._langMenu = menu;

        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          var opening = menu.hidden;
          closeAllMenus(host);
          if (opening) {
            menu.hidden = false;
            btn.setAttribute('aria-expanded', 'true');
          } else {
            closeMenu(host);
          }
        });

        btn.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            if (menu.hidden) {
              closeAllMenus(host);
              menu.hidden = false;
              btn.setAttribute('aria-expanded', 'true');
            }
            var target = menu.querySelector('.lang-option.is-active') || menu.querySelector('.lang-option');
            if (target) target.focus();
          }
        });

        menu.addEventListener('keydown', function (e) {
          var items = Array.prototype.slice.call(menu.querySelectorAll('.lang-option'));
          var idx = items.indexOf(document.activeElement);
          if (e.key === 'Escape') {
            e.preventDefault();
            closeMenu(host);
            btn.focus();
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (items.length) items[(idx + 1 + items.length) % items.length].focus();
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (items.length) items[(idx - 1 + items.length) % items.length].focus();
          } else if (e.key === 'Tab') {
            closeMenu(host);
          }
        });

        menu.addEventListener('click', function (e) {
          e.stopPropagation();
        });
      })(hosts[i]);
    }
  }

  function setLang(code) {
    if (LANGS.indexOf(code) < 0) return;
    if (code === current) {
      updateSwitchers();
      return;
    }
    current = code;
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
    } catch (e) {}
    applyDom();
    updateSwitchers();
    try {
      document.dispatchEvent(new CustomEvent('tg-i18n-change', { detail: { lang: current } }));
    } catch (e) {
      var ev = document.createEvent('CustomEvent');
      ev.initCustomEvent('tg-i18n-change', false, false, { lang: current });
      document.dispatchEvent(ev);
    }
  }

  window.TGI18N = {
    get lang() { return current; },
    get languages() { return LANGS.slice(); },
    names: LANG_NAMES,
    codes: LANG_CODES,
    t: t,
    T: T,
    portalName: portalName,
    setLang: setLang,
    apply: applyDom,
    refresh: applyDom
  };

  buildSwitchers();
  applyDom();
  updateSwitchers();

  document.addEventListener('click', function () {
    closeAllMenus();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var openHost = null;
    var hosts = document.querySelectorAll('.lang-switch');
    for (var i = 0; i < hosts.length; i++) {
      if (hosts[i]._langMenu && !hosts[i]._langMenu.hidden) {
        openHost = hosts[i];
        break;
      }
    }
    if (!openHost) return;
    closeMenu(openHost);
    if (openHost._langBtn) openHost._langBtn.focus();
  });
})();
