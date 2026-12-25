(function () {
  'use strict';

  var LANGS = ['en', 'ru', 'zh', 'fr', 'ja', 'es', 'pt', 'de', 'id', 'tr', 'ar'];
  var RTL_LANGS = ['ar'];
  var LANG_NAMES = {
    en: 'English',
    ru: 'Русский',
    zh: '中文',
    fr: 'Français',
    ja: '日本語',
    es: 'Español',
    pt: 'Português',
    de: 'Deutsch',
    id: 'Bahasa Indonesia',
    tr: 'Türkçe',
    ar: 'العربية'
  };
  var LANG_CODES = {
    en: 'EN',
    ru: 'RU',
    zh: 'ZH',
    fr: 'FR',
    ja: 'JA',
    es: 'ES',
    pt: 'PT',
    de: 'DE',
    id: 'ID',
    tr: 'TR',
    ar: 'AR'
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
      },
      es: {
        langLabel: "Idioma",
        backToMenu: "Volver al menú"
      },
      pt: {
        langLabel: "Idioma",
        backToMenu: "Voltar ao menu"
      },
      de: {
        langLabel: "Sprache",
        backToMenu: "Zurück zum Menü"
      },
      id: {
        langLabel: "Bahasa",
        backToMenu: "Kembali ke menu"
      },
      tr: {
        langLabel: "Dil",
        backToMenu: "Menüye dön"
      },
      ar: {
        langLabel: "اللغة",
        backToMenu: "العودة إلى القائمة"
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
        footer: 'Works inside Telegram Mini Apps and in regular browsers · no external fonts or assets',
        brandName: "AI projects",
        brandSub: "· Telegram",
        eyebrow: "Telegram Mini Apps",
        'spbLabel': 'Saint Petersburg:',

        'dock.label': "Quick actions",
        'dock.home': "Home",
        'dock.random': "Random",
        'dock.settings': "Settings",
        'dock.about': "About",
        close: "Close",
        'settings.title': "Settings",
        'settings.theme': "Theme",
        'settings.snow': "Snowflakes",
        'settings.anim': "Animations",
        'settings.grid': "Grid",
        'settings.lang': "Language",
        'theme.black': "Black",
        'theme.navy': "Dark blue",
        'theme.white': "White",
        'theme.beige': "Beige",
        'theme.auto': "Auto",
        'theme.oled': "OLED",
        'soon.title': "Coming soon",
        'soon.sub': "A new project is already in the works",
        'snow.few': "Few",
        'snow.mid': "Medium",
        'snow.many': "Lots",
        'grid.auto': "Auto",
        'grid.one': "1 column",
        'about.title': "About",
        'about.p1': "This hub gathers my interactive projects as Telegram Mini Apps. Everything launches right inside Telegram — no installs, no extra taps.",
        'about.p2': "New projects appear here as cards: tap one to open it. The hub also works in any regular browser.",
        'about.close': "Got it",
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
        footer: 'Работает внутри Telegram Mini Apps и в обычном браузере · без внешних шрифтов и ассетов',
        brandName: "AI-проекты",
        brandSub: "· Telegram",
        eyebrow: "Telegram Mini Apps",
        'spbLabel': 'Санкт-Петербург:',

        'dock.label': "Быстрые действия",
        'dock.home': "Главная",
        'dock.random': "Случайный",
        'dock.settings': "Настройки",
        'dock.about': "О проекте",
        close: "Закрыть",
        'settings.title': "Настройки",
        'settings.theme': "Тема",
        'settings.snow': "Снежинки",
        'settings.anim': "Анимации",
        'settings.grid': "Сетка",
        'settings.lang': "Язык",
        'theme.black': "Чёрная",
        'theme.navy': "Тёмно-синяя",
        'theme.white': "Белая",
        'theme.beige': "Бежевая",
        'theme.auto': "Авто",
        'theme.oled': "OLED",
        'soon.title': "Скоро",
        'soon.sub': "Новый проект уже в работе",
        'snow.few': "Мало",
        'snow.mid': "Средне",
        'snow.many': "Много",
        'grid.auto': "Авто",
        'grid.one': "1 колонка",
        'about.title': "О проекте",
        'about.p1': "Этот хаб собирает мои интерактивные проекты в виде Telegram Mini Apps. Всё запускается прямо в Telegram — без установки и лишних тапов.",
        'about.p2': "Новые проекты появляются здесь карточками: достаточно одного тапа. Хаб работает и в обычном браузере.",
        'about.close': "Понятно",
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
        footer: '可在 Telegram Mini Apps 和普通浏览器中使用 · 无外部字体或资源',
        brandName: "AI 项目",
        brandSub: "· Telegram",
        eyebrow: "Telegram 小程序",
        'spbLabel': '圣彼得堡:',

        'dock.label': "快捷操作",
        'dock.home': "首页",
        'dock.random': "随机",
        'dock.settings': "设置",
        'dock.about': "关于",
        close: "关闭",
        'settings.title': "设置",
        'settings.theme': "主题",
        'settings.snow': "雪花",
        'settings.anim': "动画",
        'settings.grid': "布局",
        'settings.lang': "语言",
        'theme.black': "纯黑",
        'theme.navy': "深蓝",
        'theme.white': "白色",
        'theme.beige': "米色",
        'theme.auto': "自动",
        'theme.oled': "OLED",
        'soon.title': "即将推出",
        'soon.sub': "新项目正在开发中",
        'snow.few': "少量",
        'snow.mid': "中等",
        'snow.many': "大量",
        'grid.auto': "自动",
        'grid.one': "单列",
        'about.title': "关于",
        'about.p1': "这个中心汇集了我的互动项目，全部以 Telegram 小程序的形式运行。一切都在 Telegram 内直接启动——无需安装，无需多余操作。",
        'about.p2': "新项目会以卡片形式出现在这里：轻点即可打开。这里同样支持普通浏览器。",
        'about.close': "知道了",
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
        footer: 'Fonctionne dans Telegram Mini Apps et les navigateurs classiques · sans polices ni ressources externes',
        brandName: "Projets IA",
        brandSub: "· Telegram",
        eyebrow: "Mini Apps Telegram",
        'spbLabel': 'Saint-Pétersbourg:',

        'dock.label': "Actions rapides",
        'dock.home': "Accueil",
        'dock.random': "Aléatoire",
        'dock.settings': "Réglages",
        'dock.about': "À propos",
        close: "Fermer",
        'settings.title': "Réglages",
        'settings.theme': "Thème",
        'settings.snow': "Flocons de neige",
        'settings.anim': "Animations",
        'settings.grid': "Grille",
        'settings.lang': "Langue",
        'theme.black': "Noir",
        'theme.navy': "Bleu foncé",
        'theme.white': "Blanc",
        'theme.beige': "Beige",
        'theme.auto': "Auto",
        'theme.oled': "OLED",
        'soon.title': "Bientôt",
        'soon.sub': "Un nouveau projet est en préparation",
        'snow.few': "Peu",
        'snow.mid': "Moyen",
        'snow.many': "Beaucoup",
        'grid.auto': "Auto",
        'grid.one': "1 colonne",
        'about.title': "À propos",
        'about.p1': "Ce hub rassemble mes projets interactifs sous forme de Mini Apps Telegram. Tout se lance directement dans Telegram — sans installation ni étapes superflues.",
        'about.p2': "Les nouveaux projets apparaissent ici sous forme de cartes : un simple appui suffit pour les ouvrir. Le hub fonctionne aussi dans n'importe quel navigateur.",
        'about.close': "Compris",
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
        footer: 'Telegram Mini Apps と通常のブラウザで動作 · 外部フォント・アセットなし',
        brandName: "AIプロジェクト",
        brandSub: "· Telegram",
        eyebrow: "Telegramミニアプリ",
        'spbLabel': 'サンクトペテルブルク:',

        'dock.label': "クイック操作",
        'dock.home': "ホーム",
        'dock.random': "ランダム",
        'dock.settings': "設定",
        'dock.about': "情報",
        close: "閉じる",
        'settings.title': "設定",
        'settings.theme': "テーマ",
        'settings.snow': "雪片",
        'settings.anim': "アニメーション",
        'settings.grid': "レイアウト",
        'settings.lang': "言語",
        'theme.black': "ブラック",
        'theme.navy': "ダークブルー",
        'theme.white': "ホワイト",
        'theme.beige': "ベージュ",
        'theme.auto': "自動",
        'theme.oled': "OLED",
        'soon.title': "近日公開",
        'soon.sub': "新しいプロジェクトは開発中",
        'snow.few': "少なめ",
        'snow.mid': "ふつう",
        'snow.many': "多め",
        'grid.auto': "自動",
        'grid.one': "1列",
        'about.title': "このハブについて",
        'about.p1': "ここには私のインタラクティブプロジェクトをTelegramミニアプリとして集めています。すべてTelegram内で直接起動します — インストールも余計な操作も不要です。",
        'about.p2': "新しいプロジェクトはカードとして追加され、ワンタップで開けます。通常のブラウザでも動作します。",
        'about.close': "わかりました",
      },
      es: {
        docTitle: "Mis proyectos de IA — Telegram Apps",
        description: "Mis proyectos de IA en Telegram: Portal Cube — una galería 3D no euclidiana de portales, y Fuegos artificiales de invierno — fuegos artificiales sobre una ciudad nocturna.",
        titleHtml: "Mis <span>proyectos de IA</span>",
        lead: "Mundos interactivos que se abren directamente en Telegram. Elige un proyecto y lánzalo con un solo toque.",
        statsLabel: "Resumen de proyectos",
        'stat.projects': "proyectos",
        'stat.worlds': "mundos en el cubo",
        'stat.volleys': "andanas de fuegos artificiales",
        appsLabel: "Aplicaciones",
        'portal.num': "01 / Portal Cube",
        'portal.kind': "WebGL · 3D",
        'portal.title': "Portal Cube",
        'portal.desc': "Un cubo de obsidiana con cuatro portales: Canyon, Ocean, Neon City y Aurora. Gira, acércate y entra en el mundo tras la cara.",
        'portal.tag1': "4 mundos",
        'portal.tag2': "gestos y ratón",
        'portal.tag3': "no euclidiano",
        'portal.cta': "Abrir Portal Cube",
        'fireworks.num': "02 / Fuegos artificiales",
        'fireworks.kind': "Sonido · Canvas",
        'fireworks.title': "Fuegos artificiales de invierno",
        'fireworks.desc': "Lanza 12 tipos de andanas sobre una ciudad nevada, escribe palabras con chispas en el cielo y activa el final. Sonido, nieve y hielo se generan por procedimiento.",
        'fireworks.tag1': "12 andanas",
        'fireworks.tag2': "palabra con chispas",
        'fireworks.tag3': "sonido",
        'fireworks.cta': "Abrir Fuegos artificiales de invierno",
        footer: "Funciona en Telegram Mini Apps y en navegadores normales · sin fuentes ni recursos externos",
        brandName: "Proyectos IA",
        brandSub: "· Telegram",
        eyebrow: "Mini Apps de Telegram",
        'spbLabel': 'San Petersburgo:',

        'dock.label': "Acciones rápidas",
        'dock.home': "Inicio",
        'dock.random': "Aleatorio",
        'dock.settings': "Ajustes",
        'dock.about': "Acerca de",
        close: "Cerrar",
        'settings.title': "Ajustes",
        'settings.theme': "Tema",
        'settings.snow': "Copos de nieve",
        'settings.anim': "Animaciones",
        'settings.grid': "Cuadrícula",
        'settings.lang': "Idioma",
        'theme.black': "Negro",
        'theme.navy': "Azul oscuro",
        'theme.white': "Blanco",
        'theme.beige': "Beige",
        'theme.auto': "Auto",
        'theme.oled': "OLED",
        'soon.title': "Pronto",
        'soon.sub': "Un nuevo proyecto está en camino",
        'snow.few': "Pocos",
        'snow.mid': "Medio",
        'snow.many': "Muchos",
        'grid.auto': "Auto",
        'grid.one': "1 columna",
        'about.title': "Acerca de",
        'about.p1': "Este centro reúne mis proyectos interactivos como Mini Apps de Telegram. Todo se lanza directamente en Telegram, sin instalaciones ni pasos extra.",
        'about.p2': "Los nuevos proyectos aparecen aquí como tarjetas: un toque basta para abrirlos. El centro también funciona en cualquier navegador.",
        'about.close': "Entendido",
      },
      pt: {
        docTitle: "Meus projetos de IA — Telegram Apps",
        description: "Meus projetos de IA no Telegram: Portal Cube — uma galeria 3D não euclidiana de portais, e Fogos de artifício de inverno — fogos sobre uma cidade noturna.",
        titleHtml: "Meus <span>projetos de IA</span>",
        lead: "Mundos interativos que abrem direto no Telegram. Escolha um projeto e inicie com um toque.",
        statsLabel: "Visão geral dos projetos",
        'stat.projects': "projetos",
        'stat.worlds': "mundos no cubo",
        'stat.volleys': "baterias de fogos",
        appsLabel: "Aplicativos",
        'portal.num': "01 / Portal Cube",
        'portal.kind': "WebGL · 3D",
        'portal.title': "Portal Cube",
        'portal.desc': "Um cubo de obsidiana com quatro portais: Canyon, Ocean, Neon City e Aurora. Gire, aproxime-se e entre no mundo além da face.",
        'portal.tag1': "4 mundos",
        'portal.tag2': "gestos e mouse",
        'portal.tag3': "não euclidiano",
        'portal.cta': "Abrir Portal Cube",
        'fireworks.num': "02 / Fogos de artifício",
        'fireworks.kind': "Som · Canvas",
        'fireworks.title': "Fogos de artifício de inverno",
        'fireworks.desc': "Lance 12 tipos de baterias sobre uma cidade nevada, escreva palavras com faíscas no céu e inicie o final. Som, neve e gelo são gerados por procedimento.",
        'fireworks.tag1': "12 baterias",
        'fireworks.tag2': "palavra em faíscas",
        'fireworks.tag3': "som",
        'fireworks.cta': "Abrir Fogos de artifício de inverno",
        footer: "Funciona em Telegram Mini Apps e em navegadores comuns · sem fontes ou recursos externos",
        brandName: "Projetos de IA",
        brandSub: "· Telegram",
        eyebrow: "Mini Apps do Telegram",
        'spbLabel': 'São Petersburgo:',

        'dock.label': "Ações rápidas",
        'dock.home': "Início",
        'dock.random': "Aleatório",
        'dock.settings': "Ajustes",
        'dock.about': "Sobre",
        close: "Fechar",
        'settings.title': "Ajustes",
        'settings.theme': "Tema",
        'settings.snow': "Flocos de neve",
        'settings.anim': "Animações",
        'settings.grid': "Grade",
        'settings.lang': "Idioma",
        'theme.black': "Preto",
        'theme.navy': "Azul-escuro",
        'theme.white': "Branco",
        'theme.beige': "Bege",
        'theme.auto': "Automático",
        'theme.oled': "OLED",
        'soon.title': "Em breve",
        'soon.sub': "Um novo projeto está a caminho",
        'snow.few': "Poucos",
        'snow.mid': "Médio",
        'snow.many': "Muitos",
        'grid.auto': "Auto",
        'grid.one': "1 coluna",
        'about.title': "Sobre",
        'about.p1': "Este hub reúne meus projetos interativos como Mini Apps do Telegram. Tudo é iniciado direto no Telegram — sem instalações e sem etapas extras.",
        'about.p2': "Novos projetos aparecem aqui como cartões: um toque basta para abrir. O hub também funciona em qualquer navegador.",
        'about.close': "Entendido",
      },
      de: {
        docTitle: "Meine KI-Projekte — Telegram Apps",
        description: "Meine KI-Projekte in Telegram: Portal Cube — eine nichteuklidische 3D-Galerie mit Portalen und Winter-Feuerwerk — Feuerwerk über einer Nachtstadt.",
        titleHtml: "Meine <span>KI-Projekte</span>",
        lead: "Interaktive Welten, die direkt in Telegram geöffnet werden. Wähle ein Projekt und starte es mit einem Fingertipp.",
        statsLabel: "Projektübersicht",
        'stat.projects': "Projekte",
        'stat.worlds': "Welten im Würfel",
        'stat.volleys': "Feuerwerkssalven",
        appsLabel: "Anwendungen",
        'portal.num': "01 / Portal Cube",
        'portal.kind': "WebGL · 3D",
        'portal.title': "Portal Cube",
        'portal.desc': "Ein Obsidianwürfel mit vier Portalen: Canyon, Ocean, Neon City und Aurora. Drehe, zoome heran und tritt in die Welt hinter der Fläche.",
        'portal.tag1': "4 Welten",
        'portal.tag2': "Gesten & Maus",
        'portal.tag3': "nichteuklidisch",
        'portal.cta': "Portal Cube öffnen",
        'fireworks.num': "02 / Feuerwerk",
        'fireworks.kind': "Klang · Canvas",
        'fireworks.title': "Winter-Feuerwerk",
        'fireworks.desc': "Lasse 12 Salvenarten über einer verschneiten Stadt ab, schreibe Wörter aus Funken an den Himmel und starte das Finale. Klang, Schnee und Eis sind prozedural.",
        'fireworks.tag1': "12 Salven",
        'fireworks.tag2': "Funkenwort",
        'fireworks.tag3': "Klang",
        'fireworks.cta': "Winter-Feuerwerk öffnen",
        footer: "Läuft in Telegram Mini Apps und normalen Browsern · ohne externe Fonts oder Assets",
        brandName: "KI-Projekte",
        brandSub: "· Telegram",
        eyebrow: "Telegram Mini Apps",
        'spbLabel': 'Sankt Petersburg:',

        'dock.label': "Schnellaktionen",
        'dock.home': "Start",
        'dock.random': "Zufällig",
        'dock.settings': "Einstellungen",
        'dock.about': "Info",
        close: "Schließen",
        'settings.title': "Einstellungen",
        'settings.theme': "Design",
        'settings.snow': "Schneeflocken",
        'settings.anim': "Animationen",
        'settings.grid': "Raster",
        'settings.lang': "Sprache",
        'theme.black': "Schwarz",
        'theme.navy': "Dunkelblau",
        'theme.white': "Weiß",
        'theme.beige': "Beige",
        'theme.auto': "Auto",
        'theme.oled': "OLED",
        'soon.title': "Bald",
        'soon.sub': "Ein neues Projekt ist bereits in Arbeit",
        'snow.few': "Wenig",
        'snow.mid': "Mittel",
        'snow.many': "Viel",
        'grid.auto': "Auto",
        'grid.one': "1 Spalte",
        'about.title': "Über",
        'about.p1': "Dieser Hub versammelt meine interaktiven Projekte als Telegram Mini Apps. Alles startet direkt in Telegram — ohne Installation und ohne Umwege.",
        'about.p2': "Neue Projekte erscheinen hier als Karten: ein Tipp genügt. Der Hub funktioniert auch in jedem normalen Browser.",
        'about.close': "Alles klar",
      },
      id: {
        docTitle: "Proyek AI saya — Telegram Apps",
        description: "Proyek AI saya di Telegram: Portal Cube — galeri portal 3D non-euklides, dan Kembang Api Musim Dingin — kembang api di atas kota malam.",
        titleHtml: "Proyek <span>AI saya</span>",
        lead: "Dunia interaktif yang terbuka langsung di Telegram. Pilih proyek dan jalankan dengan satu ketukan.",
        statsLabel: "Ringkasan proyek",
        'stat.projects': "proyek",
        'stat.worlds': "dunia dalam kubus",
        'stat.volleys': "rentetan kembang api",
        appsLabel: "Aplikasi",
        'portal.num': "01 / Portal Cube",
        'portal.kind': "WebGL · 3D",
        'portal.title': "Portal Cube",
        'portal.desc': "Kubus obsidian dengan empat portal: Canyon, Ocean, Neon City, dan Aurora. Putar, dekati, dan masuk ke dunia di balik sisinya.",
        'portal.tag1': "4 dunia",
        'portal.tag2': "gestur & mouse",
        'portal.tag3': "non-euklides",
        'portal.cta': "Buka Portal Cube",
        'fireworks.num': "02 / Kembang Api",
        'fireworks.kind': "Suara · Canvas",
        'fireworks.title': "Kembang Api Musim Dingin",
        'fireworks.desc': "Luncurkan 12 jenis rentetan di atas kota bersalju, tulis kata dari percikan di langit, dan mulai pertunjukan penutup. Suara, salju, dan es dibuat secara prosedural.",
        'fireworks.tag1': "12 rentetan",
        'fireworks.tag2': "kata percikan",
        'fireworks.tag3': "suara",
        'fireworks.cta': "Buka Kembang Api Musim Dingin",
        footer: "Berjalan di Telegram Mini Apps dan peramban biasa · tanpa font atau aset eksternal",
        brandName: "Proyek AI",
        brandSub: "· Telegram",
        eyebrow: "Mini App Telegram",
        'spbLabel': 'Saint Petersburg:',

        'dock.label': "Aksi cepat",
        'dock.home': "Beranda",
        'dock.random': "Acak",
        'dock.settings': "Pengaturan",
        'dock.about': "Tentang",
        close: "Tutup",
        'settings.title': "Pengaturan",
        'settings.theme': "Tema",
        'settings.snow': "Butiran salju",
        'settings.anim': "Animasi",
        'settings.grid': "Tata letak",
        'settings.lang': "Bahasa",
        'theme.black': "Hitam",
        'theme.navy': "Biru gelap",
        'theme.white': "Putih",
        'theme.beige': "Krem",
        'theme.auto': "Otomatis",
        'theme.oled': "OLED",
        'soon.title': "Segera",
        'soon.sub': "Proyek baru sedang dikerjakan",
        'snow.few': "Sedikit",
        'snow.mid': "Sedang",
        'snow.many': "Banyak",
        'grid.auto': "Otomatis",
        'grid.one': "1 kolom",
        'about.title': "Tentang",
        'about.p1': "Hub ini mengumpulkan proyek interaktifku sebagai Mini App Telegram. Semuanya langsung berjalan di dalam Telegram — tanpa instalasi, tanpa langkah ekstra.",
        'about.p2': "Proyek baru muncul di sini sebagai kartu: satu ketukan untuk membuka. Hub ini juga bekerja di browser biasa.",
        'about.close': "Mengerti",
      },
      tr: {
        docTitle: "Yapay zekâ projelerim — Telegram Apps",
        description: "Telegram’daki yapay zekâ projelerim: Portal Cube — öklid dışı 3B portal galerisi ve Kış Havai Fişekleri — gece şehri üzerinde havai fişek.",
        titleHtml: "Yapay zekâ <span>projelerim</span>",
        lead: "Telegram içinde doğrudan açılan etkileşimli dünyalar. Bir proje seç ve tek dokunuşla başlat.",
        statsLabel: "Projelere genel bakış",
        'stat.projects': "proje",
        'stat.worlds': "küpte dünya",
        'stat.volleys': "havai fişek atışı",
        appsLabel: "Uygulamalar",
        'portal.num': "01 / Portal Cube",
        'portal.kind': "WebGL · 3D",
        'portal.title': "Portal Cube",
        'portal.desc': "Dört portallı obsidyen küp: Canyon, Ocean, Neon City ve Aurora. Döndür, yakınlaş ve yüzün ardındaki dünyaya gir.",
        'portal.tag1': "4 dünya",
        'portal.tag2': "jestler ve fare",
        'portal.tag3': "öklid dışı",
        'portal.cta': "Portal Cube’ü aç",
        'fireworks.num': "02 / Havai Fişek",
        'fireworks.kind': "Ses · Canvas",
        'fireworks.title': "Kış Havai Fişekleri",
        'fireworks.desc': "Karlı bir şehir üzerinde 12 tür atış yap, gökyüzünde kıvılcımlardan kelime yaz ve finali başlat. Ses, kar ve buz tamamen prosedürel.",
        'fireworks.tag1': "12 atış",
        'fireworks.tag2': "kıvılcım kelime",
        'fireworks.tag3': "ses",
        'fireworks.cta': "Kış Havai Fişekleri’ni aç",
        footer: "Telegram Mini Apps ve normal tarayıcılarda çalışır · harici yazı tipi veya varlık yok",
        brandName: "AI projeleri",
        brandSub: "· Telegram",
        eyebrow: "Telegram Mini Apps",
        'spbLabel': 'Saint Petersburg:',

        'dock.label': "Hızlı işlemler",
        'dock.home': "Ana sayfa",
        'dock.random': "Rastgele",
        'dock.settings': "Ayarlar",
        'dock.about': "Hakkında",
        close: "Kapat",
        'settings.title': "Ayarlar",
        'settings.theme': "Tema",
        'settings.snow': "Kar taneleri",
        'settings.anim': "Animasyonlar",
        'settings.grid': "Izgara",
        'settings.lang': "Dil",
        'theme.black': "Siyah",
        'theme.navy': "Lacivert",
        'theme.white': "Beyaz",
        'theme.beige': "Bej",
        'theme.auto': "Otomatik",
        'theme.oled': "OLED",
        'soon.title': "Yakında",
        'soon.sub': "Yeni bir proje üzerinde çalışılıyor",
        'snow.few': "Az",
        'snow.mid': "Orta",
        'snow.many': "Çok",
        'grid.auto': "Otomatik",
        'grid.one': "1 sütun",
        'about.title': "Hakkında",
        'about.p1': "Bu merkez etkileşimli projelerimi Telegram Mini Apps olarak toplar. Her şey doğrudan Telegram içinde açılır — kurulum ya da ek adım yok.",
        'about.p2': "Yeni projeler burada kartlar olarak belirir: açmak için tek bir dokunuş yeter. Merkez normal tarayıcılarda da çalışır.",
        'about.close': "Anladım",
      },
      ar: {
        docTitle: "مشاريعي في الذكاء الاصطناعي — Telegram Apps",
        description: "مشاريعي في الذكاء الاصطناعي على تيليجرام: مكعب البوابات — معرض ثلاثي الأبعاد لاإقليدي للبوابات، وألعاب نارية شتوية — ألعاب نارية فوق مدينة ليلية.",
        titleHtml: "مشاريعي في <span>الذكاء الاصطناعي</span>",
        lead: "عوالم تفاعلية تُفتح مباشرة داخل تيليجرام. اختر مشروعًا وأطلقه بلمسة واحدة.",
        statsLabel: "نظرة عامة على المشاريع",
        'stat.projects': "مشروع",
        'stat.worlds': "عوالم في المكعب",
        'stat.volleys': "ألعاب نارية",
        appsLabel: "التطبيقات",
        'portal.num': "01 / مكعب البوابات",
        'portal.kind': "WebGL · 3D",
        'portal.title': "مكعب البوابات",
        'portal.desc': "مكعب من الأوبسيديان بأربع بوابات: Canyon وOcean وNeon City وAurora. دوّر، قرّب، وادخل إلى العالم خلف الوجه.",
        'portal.tag1': "4 عوالم",
        'portal.tag2': "الإيماءات والفأرة",
        'portal.tag3': "لاإقليدي",
        'portal.cta': "افتح مكعب البوابات",
        'fireworks.num': "02 / الألعاب النارية",
        'fireworks.kind': "صوت · Canvas",
        'fireworks.title': "ألعاب نارية شتوية",
        'fireworks.desc': "أطلق 12 نوعًا من الألعاب النارية فوق مدينة ثلجية، واكتب كلمات من الشرر في السماء، وابدأ الختام. الصوت والثلج والجليد مولّدة إجرائيًا.",
        'fireworks.tag1': "12 نوعًا",
        'fireworks.tag2': "كلمة من الشرر",
        'fireworks.tag3': "صوت",
        'fireworks.cta': "افتح الألعاب النارية الشتوية",
        footer: "يعمل في تطبيقات تيليجرام المصغّرة وفي المتصفحات العادية · بدون خطوط أو موارد خارجية",
        brandName: "مشاريع الذكاء الاصطناعي",
        brandSub: "· Telegram",
        eyebrow: "تطبيقات تيليجرام المصغّرة",
        'spbLabel': 'سانت بطرسبرغ:',

        'dock.label': "إجراءات سريعة",
        'dock.home': "الرئيسية",
        'dock.random': "عشوائي",
        'dock.settings': "الإعدادات",
        'dock.about': "حول",
        close: "إغلاق",
        'settings.title': "الإعدادات",
        'settings.theme': "المظهر",
        'settings.snow': "رقاقات الثلج",
        'settings.anim': "الحركات",
        'settings.grid': "الشبكة",
        'settings.lang': "اللغة",
        'theme.black': "أسود",
        'theme.navy': "أزرق داكن",
        'theme.white': "أبيض",
        'theme.beige': "بيج",
        'theme.auto': "تلقائي",
        'theme.oled': "OLED",
        'soon.title': "قريبًا",
        'soon.sub': "مشروع جديد قيد العمل",
        'snow.few': "قليل",
        'snow.mid': "متوسط",
        'snow.many': "كثير",
        'grid.auto': "تلقائي",
        'grid.one': "عمود واحد",
        'about.title': "حول",
        'about.p1': "يجمع هذا المركز مشاريعي التفاعلية في شكل تطبيقات تيليجرام مصغّرة. كل شيء يفتح مباشرة داخل تيليجرام — بدون تثبيت أو خطوات إضافية.",
        'about.p2': "تظهر المشاريع الجديدة هنا كبطاقات: لمسة واحدة تكفي لفتحها. يعمل المركز أيضًا في أي متصفح عادي.",
        'about.close': "فهمت",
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
      },
      es: {
        docTitle: "Portal Cube — Galería no euclidiana",
        brandTitle: "Portal Cube",
        brandSub: "Galería no euclidiana",
        helpBtnAria: "Sobre esta escena",
        hint: "Arrastra para girar · Toca un portal",
        'help.title': "Cuatro mundos, un cubo",
        'help.text': "Cada cara es una ventana viva a un mundo construido en tiempo real. Gira el cubo y los mundos se mueven con paralaje real. Toca un portal para acercarte; tócalo de nuevo, toca fuera o pulsa Esc para volver.",
        'help.note': "Totalmente procedural: todos los paisajes se generan en tiempo real.",
        'error.webglTitle': "WebGL no está disponible.",
        'error.webglText': "Abre esta página en un navegador con aceleración de hardware activada.",
        'error.startTitle': "No se pudo iniciar la escena.",
        'error.startText': "Comprueba tu conexión y que WebGL esté activado.",
        'error.loadTitle': "No se pudo cargar la escena 3D.",
        'error.hint': "Comprueba tu conexión y que WebGL esté activado.",
        'error.timeoutTitle': "Sigue cargando…",
        'error.timeoutText': "Si este mensaje no desaparece, WebGL puede no estar disponible o el dispositivo puede necesitar más tiempo.",
        'portal.CANYON': "Cañón",
        'portal.OCEAN': "Océano",
        'portal.NEON CITY': "Ciudad neón",
        'portal.AURORA': "Aurora"
      },
      pt: {
        docTitle: "Portal Cube — Galeria não euclidiana",
        brandTitle: "Portal Cube",
        brandSub: "Galeria não euclidiana",
        helpBtnAria: "Sobre esta cena",
        hint: "Arraste para girar · Toque em um portal",
        'help.title': "Quatro mundos, um cubo",
        'help.text': "Cada face é uma janela viva para um mundo construído em tempo real. Gire o cubo e os mundos se movem com paralaxe real. Toque em um portal para se aproximar; toque de novo, toque fora ou pressione Esc para voltar.",
        'help.note': "Totalmente procedural: todas as paisagens são geradas em tempo real.",
        'error.webglTitle': "WebGL não está disponível.",
        'error.webglText': "Abra esta página em um navegador com aceleração de hardware ativada.",
        'error.startTitle': "Não foi possível iniciar a cena.",
        'error.startText': "Verifique sua conexão e se o WebGL está ativado.",
        'error.loadTitle': "Não foi possível carregar a cena 3D.",
        'error.hint': "Verifique sua conexão e se o WebGL está ativado.",
        'error.timeoutTitle': "Ainda carregando…",
        'error.timeoutText': "Se esta mensagem persistir, o WebGL pode estar indisponível ou o dispositivo pode precisar de mais tempo.",
        'portal.CANYON': "Cânion",
        'portal.OCEAN': "Oceano",
        'portal.NEON CITY': "Cidade neon",
        'portal.AURORA': "Aurora"
      },
      de: {
        docTitle: "Portal Cube — Nichteuklidische Galerie",
        brandTitle: "Portal Cube",
        brandSub: "Nichteuklidische Galerie",
        helpBtnAria: "Über diese Szene",
        hint: "Ziehen zum Drehen · Portal antippen",
        'help.title': "Vier Welten, ein Würfel",
        'help.text': "Jede Fläche ist ein lebendes Fenster in eine Welt, die in Echtzeit entsteht. Drehe den Würfel, und die Welten bewegen sich mit echtem Parallax. Tippe ein Portal an, um näher zu kommen; tippe erneut, tippe außerhalb oder drücke Esc, um zurückzukehren.",
        'help.note': "Vollständig prozedural: alle Landschaften werden in Echtzeit generiert.",
        'error.webglTitle': "WebGL ist nicht verfügbar.",
        'error.webglText': "Öffne diese Seite in einem Browser mit aktivierter Hardwarebeschleunigung.",
        'error.startTitle': "Die Szene konnte nicht gestartet werden.",
        'error.startText': "Prüfe deine Verbindung und ob WebGL aktiviert ist.",
        'error.loadTitle': "Die 3D-Szene konnte nicht geladen werden.",
        'error.hint': "Prüfe deine Verbindung und ob WebGL aktiviert ist.",
        'error.timeoutTitle': "Lädt immer noch…",
        'error.timeoutText': "Wenn diese Meldung bleibt, ist WebGL möglicherweise nicht verfügbar oder das Gerät braucht mehr Zeit.",
        'portal.CANYON': "Schlucht",
        'portal.OCEAN': "Ozean",
        'portal.NEON CITY': "Neon-Stadt",
        'portal.AURORA': "Polarlicht"
      },
      id: {
        docTitle: "Portal Cube — Galeri Non-Euklides",
        brandTitle: "Portal Cube",
        brandSub: "Galeri Non-Euklides",
        helpBtnAria: "Tentang adegan ini",
        hint: "Geser untuk memutar · Ketuk portal",
        'help.title': "Empat dunia, satu kubus",
        'help.text': "Setiap sisi adalah jendela hidup menuju dunia yang dibangun dalam waktu nyata. Putar kubusnya dan dunia bergeser dengan paralaks sesungguhnya. Ketuk portal untuk mendekat; ketuk lagi, ketuk di luar, atau tekan Esc untuk kembali.",
        'help.note': "Sepenuhnya prosedural: semua lanskap dihasilkan dalam waktu nyata.",
        'error.webglTitle': "WebGL tidak tersedia.",
        'error.webglText': "Buka halaman ini di peramban dengan akselerasi perangkat keras yang aktif.",
        'error.startTitle': "Tidak dapat memulai adegan.",
        'error.startText': "Periksa koneksi dan apakah WebGL aktif.",
        'error.loadTitle': "Tidak dapat memuat adegan 3D.",
        'error.hint': "Periksa koneksi dan apakah WebGL aktif.",
        'error.timeoutTitle': "Masih memuat…",
        'error.timeoutText': "Jika pesan ini tetap ada, WebGL mungkin tidak tersedia atau perangkat membutuhkan waktu lebih.",
        'portal.CANYON': "Ngarai",
        'portal.OCEAN': "Samudra",
        'portal.NEON CITY': "Kota Neon",
        'portal.AURORA': "Aurora"
      },
      tr: {
        docTitle: "Portal Cube — Öklid Dışı Galeri",
        brandTitle: "Portal Cube",
        brandSub: "Öklid Dışı Galeri",
        helpBtnAria: "Bu sahne hakkında",
        hint: "Döndürmek için sürükle · Portala dokun",
        'help.title': "Dört dünya, tek küp",
        'help.text': "Her yüz, gerçek zamanlı inşa edilen bir dünyaya açılan canlı bir penceredir. Küpü döndür ve dünyalar gerçek paralaksla kayar. Yakınlaşmak için bir portala dokun; dönmek için tekrar dokun, dışına dokun veya Esc’ye bas.",
        'help.note': "Tamamen prosedürel: tüm manzaralar gerçek zamanlı üretilir.",
        'error.webglTitle': "WebGL kullanılamıyor.",
        'error.webglText': "Bu sayfayı donanım hızlandırma etkin bir tarayıcıda aç.",
        'error.startTitle': "Sahne başlatılamadı.",
        'error.startText': "Bağlantını ve WebGL’in etkin olup olmadığını kontrol et.",
        'error.loadTitle': "3B sahne yüklenemedi.",
        'error.hint': "Bağlantını ve WebGL’in etkin olup olmadığını kontrol et.",
        'error.timeoutTitle': "Hâlâ yükleniyor…",
        'error.timeoutText': "Bu mesaj kalıcıysa WebGL kullanılamıyor olabilir veya cihazın zamana ihtiyacı olabilir.",
        'portal.CANYON': "Kanyon",
        'portal.OCEAN': "Okyanus",
        'portal.NEON CITY': "Neon Şehir",
        'portal.AURORA': "Aurora"
      },
      ar: {
        docTitle: "مكعب البوابات — معرض لاإقليدي",
        brandTitle: "مكعب البوابات",
        brandSub: "معرض لاإقليدي",
        helpBtnAria: "حول هذا المشهد",
        hint: "اسحب للتدوير · المس بوابة",
        'help.title': "أربعة عوالم ومكعب واحد",
        'help.text': "كل وجه نافذة حية على عالم يُبنى في الوقت الفعلي. دوّر المكعب وتتحرك العوالم بمنظور حقيقي. المس بوابة لتقترب؛ المسها مرة أخرى أو المس خارجها أو اضغط Esc للعودة.",
        'help.note': "إجرائي بالكامل: كل المناظر تُولّد في الوقت الفعلي.",
        'error.webglTitle': "WebGL غير متوفر.",
        'error.webglText': "افتح هذه الصفحة في متصفح مع تفعيل تسريع العتاد.",
        'error.startTitle': "تعذّر بدء المشهد.",
        'error.startText': "تحقق من اتصالك ومن تفعيل WebGL.",
        'error.loadTitle': "تعذّر تحميل المشهد ثلاثي الأبعاد.",
        'error.hint': "تحقق من اتصالك ومن تفعيل WebGL.",
        'error.timeoutTitle': "ما زال يحمّل…",
        'error.timeoutText': "إذا بقيت هذه الرسالة، فقد يكون WebGL غير متوفر أو يحتاج الجهاز إلى مزيد من الوقت.",
        'portal.CANYON': "الوادي",
        'portal.OCEAN': "المحيط",
        'portal.NEON CITY': "مدينة النيون",
        'portal.AURORA': "الشفق"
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
        'word.sub': "Words are drawn in the sky with sparks. Up to 16 characters — letters, digits, spaces and punctuation: ? ! $ / : , . and more.",
        'word.placeholder': "HAPPY NEW YEAR!",
        'word.hint': "Letters, digits, signs and spaces — up to 16 characters.",
        'word.submit': 'Launch into the sky',
        'word.errorEmpty': "Enter a word — at least one letter, digit or symbol.",
        'word.errorChars': "Use letters, digits, spaces and punctuation.",
        'help.title': 'How to launch',
        'help.1': '<b>Tap the sky</b> — a rocket flies to the touch point and bursts into the selected firework. Tap repeatedly for a volley.',
        'help.2': '<b>Firework type</b> — the strip below: mix, peony, chrysanthemum, willow, palm, ring, heart, star, snowflake, crossette, crackle, double or spiral.',
        'help.3': "<b>Word</b> — type up to 16 characters — letters, digits, spaces and signs — and they light up in the sky as sparks.",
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
        'word.sub': "Слова собираются в небе из искр. До 16 символов — буквы, цифры, пробел и знаки пунктуации: ? ! $ / : , . и другие.",
        'word.placeholder': "С НОВЫМ ГОДОМ!",
        'word.hint': "Буквы, цифры, знаки и пробел — до 16 знаков.",
        'word.submit': 'Запустить в небо',
        'word.errorEmpty': "Введи слово — хотя бы одну букву, цифру или символ.",
        'word.errorChars': "Можно использовать буквы, цифры, пробел и знаки пунктуации.",
        'help.title': 'Как запускать',
        'help.1': '<b>Тап по небу</b> — ракета взлетает к точке касания и раскрывается выбранным залпом. Можно тапать сериями.',
        'help.2': '<b>Тип залпа</b> — лента внизу: микс, пион, хризантема, ива, пальма, кольцо, сердце, звезда, снежинка, кроссет, треск, двойной или спираль.',
        'help.3': "<b>Слово</b> — введи до 16 букв, цифр, пробелов и знаков, и они загорятся в небе искрами.",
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
        'word.sub': "文字会由火花在夜空中拼出。最多 16 个字符——支持字母、数字、空格和标点符号（? ! $ / : , . 等）。",
        'word.placeholder': "新年快乐!",
        'word.hint': "支持字母、数字、符号和空格——最多 16 个字符。",
        'word.submit': '发射到天空',
        'word.errorEmpty': "请输入文字——至少一个字母、数字或符号。",
        'word.errorChars': "只能使用字母、数字、空格和标点符号。",
        'help.title': '如何发射',
        'help.1': '<b>轻触天空</b> — 火箭飞向触点并绽放为所选烟花。可以连续轻触连发。',
        'help.2': '<b>烟花类型</b> — 底部栏：混合、牡丹、菊花、垂柳、棕榈、圆环、爱心、星星、雪花、十字花、爆裂、双重或螺旋。',
        'help.3': "<b>文字</b> — 输入最多 16 个字符（字母、数字、空格、符号），它们会化作火花在天空中亮起。",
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
        'word.sub': "Les mots sont dessinés dans le ciel avec des étincelles. Jusqu'à 16 caractères — lettres, chiffres, espaces et ponctuation : ? ! $ / : , . et plus.",
        'word.placeholder': "BONNE ANNÉE!",
        'word.hint': "Lettres, chiffres, signes et espaces — jusqu'à 16 caractères.",
        'word.submit': 'Lancer dans le ciel',
        'word.errorEmpty': "Saisis un mot — au moins une lettre, un chiffre ou un symbole.",
        'word.errorChars': "Utilise lettres, chiffres, espaces et signes de ponctuation.",
        'help.title': 'Comment lancer',
        'help.1': "<b>Touche le ciel</b> — une fusée vole jusqu'au point touché et éclate en feu d'artifice choisi. Touche plusieurs fois pour un tir en série.",
        'help.2': "<b>Type de feu d'artifice</b> — la barre en bas : mix, pivoine, chrysanthème, saule, palmier, anneau, cœur, étoile, flocon, croisette, crépitement, double ou spirale.",
        'help.3': "<b>Mot</b> — saisis jusqu'à 16 caractères (lettres, chiffres, espaces et signes) et ils s'allument dans le ciel en étincelles.",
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
        'word.sub': "言葉は火花で空に描かれます。最大 16 文字 — 文字・数字・スペース・記号（? ! $ / : , . など）に対応。",
        'word.placeholder': "あけましておめでとう!",
        'word.hint': "文字・数字・記号・スペースで最大 16 文字。",
        'word.submit': '空へ打ち上げる',
        'word.errorEmpty': "言葉を入力してください — 文字・数字・記号を 1 つ以上。",
        'word.errorChars': "使えるのは文字・数字・スペース・記号です。",
        'help.title': '打ち上げ方',
        'help.1': '<b>空をタップ</b> — ロケットが触れた場所へ飛び、選んだ花火が開く。連続タップで連発できる。',
        'help.2': '<b>花火の種類</b> — 下のバー：ミックス、牡丹、菊、柳、ヤシ、リング、ハート、スター、雪結晶、クロセット、クラックル、ダブル、スパイラル。',
        'help.3': "<b>言葉</b> — 文字・数字・スペース・記号を合わせて最大 16 文字入力すると、空に火花として光ります。",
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
      },
      es: {
        docTitle: "Fuegos artificiales de invierno",
        description: "Fuegos artificiales de invierno: andanas interactivas sobre una ciudad nocturna",
        canvasLabel: "Ciudad invernal nocturna y fuegos artificiales",
        loaderAria: "Cargando los fuegos artificiales de invierno",
        loaderTitle: "FUEGOS ARTIFICIALES",
        loaderSub: "sobre la ciudad nocturna",
        hint: "Toca el cielo para lanzar un fuego artificial",
        shellsAria: "Tipo de fuego artificial",
        'action.word': "Palabra",
        'action.wordAria': "Escribe tu propia palabra en el cielo",
        'finale.label': "Final",
        'finale.aria': "Show final",
        'finale.stop': "Parar",
        'finale.stopAria': "Detener el final",
        'finale.text': "FELIZ AÑO NUEVO",
        'action.auto': "Auto",
        'action.autoAria': "Lanzar fuegos automáticamente",
        'action.sound': "Sonido",
        'action.soundAria': "Sonido",
        'action.help': "Cómo jugar",
        close: "Cerrar",
        'word.title': "Tu propia palabra",
        'word.sub': "Las palabras se dibujan en el cielo con chispas. Hasta 16 caracteres: letras, dígitos, espacios y signos de puntuación (?!$/:,. y más).",
        'word.placeholder': "¡FELIZ AÑO NUEVO!",
        'word.hint': "Letras, dígitos, signos y espacios — hasta 16 caracteres.",
        'word.submit': "Lanzar al cielo",
        'word.errorEmpty': "Escribe una palabra: al menos una letra, dígito o símbolo.",
        'word.errorChars': "Se pueden usar letras, dígitos, espacios y signos de puntuación.",
        'help.title': "Cómo lanzar",
        'help.1': "<b>Toca el cielo</b>: un cohete vuela hasta el punto tocado y estalla en el fuego artificial elegido. Toca varias veces para una andana.",
        'help.2': "<b>Tipo de fuego artificial</b>: la franja de abajo: mix, peonía, crisantemo, sauce, palmera, anillo, corazón, estrella, copo, crossette, crujido, doble o espiral.",
        'help.3': "<b>Palabra</b>: escribe hasta 16 caracteres (letras, dígitos, espacios y signos) y se encenderán en el cielo como chispas.",
        'help.4': "<b>Final</b>: un espectáculo coreografiado de unos 20 segundos. Pulsa de nuevo para detenerlo.",
        'help.5': "<b>Auto</b>: los fuegos se lanzan solos cuando nadie toca la pantalla.",
        'help.6': "<b>Sonido</b>: se sintetiza en el navegador y se activa tras el primer toque.",
        'help.close': "Entendido",
        'nowebgl.title': "Se necesita WebGL",
        'nowebgl.text': "El navegador no pudo iniciar la escena 3D. Prueba a abrir esta página en la versión más reciente de Chrome, Safari o Telegram.",
        'shell.auto.short': "Mix",
        'shell.auto.full': "Andana aleatoria",
        'shell.peony.short': "Peonía",
        'shell.peony.full': "Peonía",
        'shell.chrysanthemum.short': "Crisantemo",
        'shell.chrysanthemum.full': "Crisantemo",
        'shell.willow.short': "Sauce",
        'shell.willow.full': "Sauce",
        'shell.palm.short': "Palmera",
        'shell.palm.full': "Palmera",
        'shell.ring.short': "Anillo",
        'shell.ring.full': "Anillo",
        'shell.heart.short': "Corazón",
        'shell.heart.full': "Corazón",
        'shell.star.short': "Estrella",
        'shell.star.full': "Estrella",
        'shell.snowflake.short': "Copo",
        'shell.snowflake.full': "Copo de nieve",
        'shell.crossette.short': "Crossette",
        'shell.crossette.full': "Crossette",
        'shell.crackle.short': "Crujido",
        'shell.crackle.full': "Crujido",
        'shell.double.short': "Doble",
        'shell.double.full': "Doble",
        'shell.spiral.short': "Espiral",
        'shell.spiral.full': "Espiral"
      },
      pt: {
        docTitle: "Fogos de artifício de inverno",
        description: "Fogos de artifício de inverno: baterias interativas sobre uma cidade noturna",
        canvasLabel: "Cidade noturna de inverno e fogos",
        loaderAria: "Carregando os fogos de artifício de inverno",
        loaderTitle: "FOGOS DE ARTIFÍCIO",
        loaderSub: "sobre a cidade noturna",
        hint: "Toque no céu para lançar um fogo",
        shellsAria: "Tipo de fogo",
        'action.word': "Palavra",
        'action.wordAria': "Escreva sua própria palavra no céu",
        'finale.label': "Final",
        'finale.aria': "Show final",
        'finale.stop': "Parar",
        'finale.stopAria': "Parar o final",
        'finale.text': "FELIZ ANO NOVO",
        'action.auto': "Auto",
        'action.autoAria': "Lançar fogos automaticamente",
        'action.sound': "Som",
        'action.soundAria': "Som",
        'action.help': "Como usar",
        close: "Fechar",
        'word.title': "Sua própria palavra",
        'word.sub': "As palavras são desenhadas no céu com faíscas. Até 16 caracteres: letras, dígitos, espaços e sinais de pontuação (?!$/:,. e mais).",
        'word.placeholder': "FELIZ ANO NOVO!",
        'word.hint': "Letras, dígitos, sinais e espaços — até 16 caracteres.",
        'word.submit': "Lançar no céu",
        'word.errorEmpty': "Escreva uma palavra — pelo menos uma letra, dígito ou símbolo.",
        'word.errorChars': "Use letras, dígitos, espaços e sinais de pontuação.",
        'help.title': "Como lançar",
        'help.1': "<b>Toque no céu</b>: um foguete voa até o ponto tocado e explode no fogo escolhido. Toque repetidamente para uma bateria.",
        'help.2': "<b>Tipo de fogo</b>: a faixa abaixo: mix, peônia, crisantemo, salgueiro, palmeira, anel, coração, estrela, floco, crossette, estalo, duplo ou espiral.",
        'help.3': "<b>Palavra</b>: digite até 16 caracteres (letras, dígitos, espaços e sinais) e eles acenderão no céu como faíscas.",
        'help.4': "<b>Final</b>: um espetáculo coreografado de cerca de 20 segundos. Pressione de novo para parar.",
        'help.5': "<b>Auto</b>: os fogos são lançados sozinhos quando ninguém toca na tela.",
        'help.6': "<b>Som</b>: sintetizado no navegador e ativado após o primeiro toque.",
        'help.close': "Entendi",
        'nowebgl.title': "WebGL necessário",
        'nowebgl.text': "O navegador não conseguiu iniciar a cena 3D. Tente abrir esta página na versão mais recente do Chrome, Safari ou Telegram.",
        'shell.auto.short': "Mix",
        'shell.auto.full': "Bateria aleatória",
        'shell.peony.short': "Peônia",
        'shell.peony.full': "Peônia",
        'shell.chrysanthemum.short': "Crisantemo",
        'shell.chrysanthemum.full': "Crisantemo",
        'shell.willow.short': "Salgueiro",
        'shell.willow.full': "Salgueiro",
        'shell.palm.short': "Palmeira",
        'shell.palm.full': "Palmeira",
        'shell.ring.short': "Anel",
        'shell.ring.full': "Anel",
        'shell.heart.short': "Coração",
        'shell.heart.full': "Coração",
        'shell.star.short': "Estrela",
        'shell.star.full': "Estrela",
        'shell.snowflake.short': "Floco",
        'shell.snowflake.full': "Floco de neve",
        'shell.crossette.short': "Crossette",
        'shell.crossette.full': "Crossette",
        'shell.crackle.short': "Estalo",
        'shell.crackle.full': "Estalo",
        'shell.double.short': "Duplo",
        'shell.double.full': "Duplo",
        'shell.spiral.short': "Espiral",
        'shell.spiral.full': "Espiral"
      },
      de: {
        docTitle: "Winter-Feuerwerk",
        description: "Winter-Feuerwerk: interaktive Salven über einer Nachtstadt",
        canvasLabel: "Winterliche Nachtstadt und Feuerwerk",
        loaderAria: "Winter-Feuerwerk wird geladen",
        loaderTitle: "WINTER-FEUERWERK",
        loaderSub: "über der Nachtstadt",
        hint: "Tippe auf den Himmel und starte ein Feuerwerk",
        shellsAria: "Feuerwerksart",
        'action.word': "Wort",
        'action.wordAria': "Schreibe dein eigenes Wort an den Himmel",
        'finale.label': "Finale",
        'finale.aria': "Finalshow",
        'finale.stop': "Stopp",
        'finale.stopAria': "Finale stoppen",
        'finale.text': "GUTES NEUES JAHR",
        'action.auto': "Auto",
        'action.autoAria': "Feuerwerk automatisch starten",
        'action.sound': "Ton",
        'action.soundAria': "Ton",
        'action.help': "Spielanleitung",
        close: "Schließen",
        'word.title': "Dein eigenes Wort",
        'word.sub': "Wörter werden mit Funken an den Himmel geschrieben. Bis zu 16 Zeichen — Buchstaben, Ziffern, Leerzeichen und Satzzeichen: ? ! $ / : , . und mehr.",
        'word.placeholder': "GUTES NEUES JAHR!",
        'word.hint': "Buchstaben, Ziffern, Zeichen und Leerzeichen — bis zu 16 Zeichen.",
        'word.submit': "In den Himmel starten",
        'word.errorEmpty': "Gib ein Wort ein — mindestens ein Buchstabe, eine Ziffer oder ein Symbol.",
        'word.errorChars': "Erlaubt sind Buchstaben, Ziffern, Leerzeichen und Satzzeichen.",
        'help.title': "So startest du",
        'help.1': "<b>Tippe auf den Himmel</b> — eine Rakete fliegt zum Berührpunkt und zerplatzt als gewähltes Feuerwerk. Tippe mehrfach für eine Salve.",
        'help.2': "<b>Feuerwerksart</b> — die Leiste unten: Mix, Päonie, Chrysantheme, Weide, Palme, Ring, Herz, Stern, Schneeflocke, Crossette, Knistern, Doppelt oder Spirale.",
        'help.3': "<b>Wort</b> — gib bis zu 16 Zeichen ein (Buchstaben, Ziffern, Leerzeichen und Zeichen) und sie leuchten als Funken am Himmel.",
        'help.4': "<b>Finale</b> — eine choreografierte Show von etwa 20 Sekunden. Erneut drücken zum Stoppen.",
        'help.5': "<b>Auto</b> — Feuerwerke starten von selbst, wenn niemand den Bildschirm berührt.",
        'help.6': "<b>Ton</b> — direkt im Browser synthetisiert und nach der ersten Berührung aktiviert.",
        'help.close': "Verstanden",
        'nowebgl.title': "WebGL erforderlich",
        'nowebgl.text': "Der Browser konnte die 3D-Szene nicht starten. Versuche, diese Seite in der neuesten Version von Chrome, Safari oder Telegram zu öffnen.",
        'shell.auto.short': "Mix",
        'shell.auto.full': "Zufällige Salve",
        'shell.peony.short': "Päonie",
        'shell.peony.full': "Päonie",
        'shell.chrysanthemum.short': "Chrysantheme",
        'shell.chrysanthemum.full': "Chrysantheme",
        'shell.willow.short': "Weide",
        'shell.willow.full': "Weide",
        'shell.palm.short': "Palme",
        'shell.palm.full': "Palme",
        'shell.ring.short': "Ring",
        'shell.ring.full': "Ring",
        'shell.heart.short': "Herz",
        'shell.heart.full': "Herz",
        'shell.star.short': "Stern",
        'shell.star.full': "Stern",
        'shell.snowflake.short': "Flocke",
        'shell.snowflake.full': "Schneeflocke",
        'shell.crossette.short': "Crossette",
        'shell.crossette.full': "Crossette",
        'shell.crackle.short': "Knistern",
        'shell.crackle.full': "Knistern",
        'shell.double.short': "Doppelt",
        'shell.double.full': "Doppelt",
        'shell.spiral.short': "Spirale",
        'shell.spiral.full': "Spirale"
      },
      id: {
        docTitle: "Kembang Api Musim Dingin",
        description: "Kembang api musim dingin: rentetan interaktif di atas kota malam",
        canvasLabel: "Kota malam bersalju dan kembang api",
        loaderAria: "Memuat kembang api musim dingin",
        loaderTitle: "KEMBANG API",
        loaderSub: "di atas kota malam",
        hint: "Ketuk langit untuk meluncurkan kembang api",
        shellsAria: "Jenis kembang api",
        'action.word': "Kata",
        'action.wordAria': "Tulis kata Anda sendiri di langit",
        'finale.label': "Penutup",
        'finale.aria': "Pertunjukan penutup",
        'finale.stop': "Stop",
        'finale.stopAria': "Hentikan penutup",
        'finale.text': "SELAMAT TAHUN",
        'action.auto': "Auto",
        'action.autoAria': "Luncurkan kembang api otomatis",
        'action.sound': "Suara",
        'action.soundAria': "Suara",
        'action.help': "Cara bermain",
        close: "Tutup",
        'word.title': "Kata Anda sendiri",
        'word.sub': "Kata digambar di langit dengan percikan. Hingga 16 karakter — huruf, angka, spasi, dan tanda baca: ? ! $ / : , . dan lainnya.",
        'word.placeholder': "SELAMAT TAHUN!",
        'word.hint': "Huruf, angka, tanda, dan spasi — hingga 16 karakter.",
        'word.submit': "Luncurkan ke langit",
        'word.errorEmpty': "Masukkan kata — setidaknya satu huruf, angka, atau simbol.",
        'word.errorChars': "Gunakan huruf, angka, spasi, dan tanda baca.",
        'help.title': "Cara meluncurkan",
        'help.1': "<b>Ketuk langit</b> — roket terbang ke titik sentuh dan meledak menjadi kembang api pilihan. Ketuk berulang kali untuk rentetan.",
        'help.2': "<b>Jenis kembang api</b> — pita di bawah: campuran, peony, krisan, willow, palem, cincin, hati, bintang, kepingan salju, crossette, dentum, ganda, atau spiral.",
        'help.3': "<b>Kata</b> — ketik hingga 16 karakter (huruf, angka, spasi, dan tanda) dan akan menyala di langit sebagai percikan.",
        'help.4': "<b>Penutup</b> — pertunjukan terkoreografasi sekitar 20 detik. Tekan lagi untuk menghentikan.",
        'help.5': "<b>Auto</b> — kembang api meluncur sendiri saat layar tidak disentuh.",
        'help.6': "<b>Suara</b> — disintesis langsung di peramban dan aktif setelah sentuhan pertama.",
        'help.close': "Mengerti",
        'nowebgl.title': "WebGL diperlukan",
        'nowebgl.text': "Peramban tidak dapat memulai adegan 3D. Coba buka halaman ini di Chrome, Safari, atau Telegram versi terbaru.",
        'shell.auto.short': "Campuran",
        'shell.auto.full': "Rentetan acak",
        'shell.peony.short': "Peony",
        'shell.peony.full': "Peony",
        'shell.chrysanthemum.short': "Krisan",
        'shell.chrysanthemum.full': "Krisan",
        'shell.willow.short': "Willow",
        'shell.willow.full': "Willow",
        'shell.palm.short': "Palem",
        'shell.palm.full': "Palem",
        'shell.ring.short': "Cincin",
        'shell.ring.full': "Cincin",
        'shell.heart.short': "Hati",
        'shell.heart.full': "Hati",
        'shell.star.short': "Bintang",
        'shell.star.full': "Bintang",
        'shell.snowflake.short': "Kepingan",
        'shell.snowflake.full': "Kepingan salju",
        'shell.crossette.short': "Crossette",
        'shell.crossette.full': "Crossette",
        'shell.crackle.short': "Dentum",
        'shell.crackle.full': "Dentum",
        'shell.double.short': "Ganda",
        'shell.double.full': "Ganda",
        'shell.spiral.short': "Spiral",
        'shell.spiral.full': "Spiral"
      },
      tr: {
        docTitle: "Kış Havai Fişekleri",
        description: "Kış havai fişekleri: gece şehri üzerinde etkileşimli atışlar",
        canvasLabel: "Kış gecesi şehri ve havai fişekler",
        loaderAria: "Kış havai fişekleri yükleniyor",
        loaderTitle: "KIŞ HAVAİ FİŞEKLERİ",
        loaderSub: "gece şehrinin üzerinde",
        hint: "Havai fişek fırlatmak için gökyüzüne dokun",
        shellsAria: "Havai fişek türü",
        'action.word': "Kelime",
        'action.wordAria': "Kendi kelimeni gökyüzüne yaz",
        'finale.label': "Final",
        'finale.aria': "Final gösterisi",
        'finale.stop': "Durdur",
        'finale.stopAria': "Finali durdur",
        'finale.text': "MUTLU YILLAR",
        'action.auto': "Oto",
        'action.autoAria': "Havai fişekleri otomatik fırlat",
        'action.sound': "Ses",
        'action.soundAria': "Ses",
        'action.help': "Nasıl oynanır",
        close: "Kapat",
        'word.title': "Kendi kelimen",
        'word.sub': "Kelimeler gökyüzünde kıvılcımlarla çizilir. En fazla 16 karakter — harf, rakam, boşluk ve noktalama işaretleri: ? ! $ / : , . ve diğerleri.",
        'word.placeholder': "MUTLU YILLAR!",
        'word.hint': "Harf, rakam, işaret ve boşluk — en fazla 16 karakter.",
        'word.submit': "Gökyüzüne fırlat",
        'word.errorEmpty': "Bir kelime gir — en az bir harf, rakam veya simge.",
        'word.errorChars': "Harf, rakam, boşluk ve noktalama işaretleri kullanabilirsin.",
        'help.title': "Nasıl fırlatılır",
        'help.1': "<b>Gökyüzüne dokun</b> — roket dokunulan noktaya uçar ve seçilen fişekte patlar. Seri atış için tekrar tekrar dokun.",
        'help.2': "<b>Fişek türü</b> — alttaki şerit: karışık, şakayık, krizantem, söğüt, palmiye, halka, kalp, yıldız, kar tanesi, crossette, çıtırtı, çift veya spiral.",
        'help.3': "<b>Kelime</b> — en fazla 16 karakter (harf, rakam, boşluk ve işaret) yaz, gökyüzünde kıvılcım olarak parlar.",
        'help.4': "<b>Final</b> — yaklaşık 20 saniyelik koreografili gösteri. Durdurmak için tekrar bas.",
        'help.5': "<b>Oto</b> — ekrana dokunulmadığında fişekler kendiliğinden fırlar.",
        'help.6': "<b>Ses</b> — doğrudan tarayıcıda sentezlenir ve ilk dokunuştan sonra etkinleşir.",
        'help.close': "Anladım",
        'nowebgl.title': "WebGL gerekli",
        'nowebgl.text': "Tarayıcı 3B sahneyi başlatamadı. Bu sayfayı en son Chrome, Safari veya Telegram sürümünde açmayı dene.",
        'shell.auto.short': "Karışık",
        'shell.auto.full': "Rastgele atış",
        'shell.peony.short': "Şakayık",
        'shell.peony.full': "Şakayık",
        'shell.chrysanthemum.short': "Krizantem",
        'shell.chrysanthemum.full': "Krizantem",
        'shell.willow.short': "Söğüt",
        'shell.willow.full': "Söğüt",
        'shell.palm.short': "Palmiye",
        'shell.palm.full': "Palmiye",
        'shell.ring.short': "Halka",
        'shell.ring.full': "Halka",
        'shell.heart.short': "Kalp",
        'shell.heart.full': "Kalp",
        'shell.star.short': "Yıldız",
        'shell.star.full': "Yıldız",
        'shell.snowflake.short': "Kar tanesi",
        'shell.snowflake.full': "Kar tanesi",
        'shell.crossette.short': "Crossette",
        'shell.crossette.full': "Crossette",
        'shell.crackle.short': "Çıtırtı",
        'shell.crackle.full': "Çıtırtı",
        'shell.double.short': "Çift",
        'shell.double.full': "Çift",
        'shell.spiral.short': "Spiral",
        'shell.spiral.full': "Spiral"
      },
      ar: {
        docTitle: "ألعاب نارية شتوية",
        description: "ألعاب نارية شتوية: إطلاقات تفاعلية فوق مدينة ليلية",
        canvasLabel: "مدينة شتوية ليلية وألعاب نارية",
        loaderAria: "جارٍ تحميل الألعاب النارية الشتوية",
        loaderTitle: "ألعاب نارية شتوية",
        loaderSub: "فوق المدينة الليلية",
        hint: "المس السماء لإطلاق لعبة نارية",
        shellsAria: "نوع اللعبة النارية",
        'action.word': "كلمة",
        'action.wordAria': "اكتب كلمتك في السماء",
        'finale.label': "الختام",
        'finale.aria': "عرض ختامي",
        'finale.stop': "إيقاف",
        'finale.stopAria': "إيقاف الختام",
        'finale.text': "سنة جديدة سعيدة",
        'action.auto': "تلقائي",
        'action.autoAria': "إطلاق الألعاب النارية تلقائيًا",
        'action.sound': "الصوت",
        'action.soundAria': "الصوت",
        'action.help': "طريقة اللعب",
        close: "إغلاق",
        'word.title': "كلمتك الخاصة",
        'word.sub': "تُرسم الكلمات في السماء بشرارات. حتى 16 حرفًا — أحرف وأرقام ومسافات وعلامات ترقيم: ? ! $ / : , . وغيرها.",
        'word.placeholder': "سنة جديدة سعيدة!",
        'word.hint': "أحرف وأرقام وعلامات ومسافات — حتى 16 حرفًا.",
        'word.submit': "أطلقها في السماء",
        'word.errorEmpty': "اكتب كلمة — حرفًا أو رقمًا أو رمزًا واحدًا على الأقل.",
        'word.errorChars': "يمكن استخدام الأحرف والأرقام والمسافات وعلامات الترقيم.",
        'help.title': "كيف تُطلق",
        'help.1': "<b>المس السماء</b> — يطير صاروخ إلى نقطة اللمس وينفجر بالنوع المختار. كرّر اللمس لسلسلة إطلاقات.",
        'help.2': "<b>نوع اللعبة النارية</b> — الشريط في الأسفل: خليط، بيوني، أقحوانة، صفصاف، نخلة، حلقة، قلب، نجمة، ندفة ثلج، كروسيت، فرقعة، مزدوج أو حلزوني.",
        'help.3': "<b>كلمة</b> — اكتب حتى 16 حرفًا (أحرفًا وأرقامًا ومسافات وعلامات) وستضيء في السماء كشرارات.",
        'help.4': "<b>الختام</b> — عرض مُنسّق يستغرق نحو 20 ثانية. اضغط مجددًا للإيقاف.",
        'help.5': "<b>تلقائي</b> — تُطلق الألعاب النارية من تلقاء نفسها عند عدم لمس الشاشة.",
        'help.6': "<b>الصوت</b> — يُخلق مباشرة في المتصفح ويُفعّل بعد أول لمسة.",
        'help.close': "فهمت",
        'nowebgl.title': "يلزم WebGL",
        'nowebgl.text': "لم يستطع المتصفح بدء المشهد ثلاثي الأبعاد. جرّب فتح هذه الصفحة في أحدث إصدار من Chrome أو Safari أو تيليجرام.",
        'shell.auto.short': "خليط",
        'shell.auto.full': "إطلاق عشوائي",
        'shell.peony.short': "بيوني",
        'shell.peony.full': "بيوني",
        'shell.chrysanthemum.short': "أقحوانة",
        'shell.chrysanthemum.full': "أقحوانة",
        'shell.willow.short': "صفصاف",
        'shell.willow.full': "صفصاف",
        'shell.palm.short': "نخلة",
        'shell.palm.full': "نخلة",
        'shell.ring.short': "حلقة",
        'shell.ring.full': "حلقة",
        'shell.heart.short': "قلب",
        'shell.heart.full': "قلب",
        'shell.star.short': "نجمة",
        'shell.star.full': "نجمة",
        'shell.snowflake.short': "ندفة",
        'shell.snowflake.full': "ندفة ثلج",
        'shell.crossette.short': "كروسيت",
        'shell.crossette.full': "كروسيت",
        'shell.crackle.short': "فرقعة",
        'shell.crackle.full': "فرقعة",
        'shell.double.short': "مزدوج",
        'shell.double.full': "مزدوج",
        'shell.spiral.short': "حلزوني",
        'shell.spiral.full': "حلزوني"
      }
    }
  };

  function normalizeCode(code) {
    var base = String(code || '').toLowerCase();
    var dash = base.indexOf('-');
    if (dash > 0) base = base.slice(0, dash);
    // legacy Java/ISO code for Indonesian
    if (base === 'in') return 'id';
    return base;
  }

  function pickSystemLang() {
    try {
      var tg = window.Telegram && window.Telegram.WebApp;
      var user = tg && tg.initDataUnsafe && tg.initDataUnsafe.user;
      if (user && user.language_code) {
        var tgLang = normalizeCode(user.language_code);
        if (LANGS.indexOf(tgLang) >= 0) return tgLang;
      }
      var list = navigator.languages && navigator.languages.length
        ? navigator.languages
        : [navigator.language];
      for (var i = 0; i < list.length; i++) {
        var code = normalizeCode(list[i]);
        if (LANGS.indexOf(code) >= 0) return code;
      }
    } catch (e) {}
    return 'en';
  }

  function detectLang() {
    try {
      var m = new RegExp('[?&]lang=([a-z]{2})').exec(window.location.search);
      if (m && LANGS.indexOf(m[1]) >= 0) return m[1];
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && LANGS.indexOf(saved) >= 0) return saved;
    } catch (e) {}
    return pickSystemLang();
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
    document.documentElement.dir = RTL_LANGS.indexOf(current) >= 0 ? 'rtl' : 'ltr';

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
