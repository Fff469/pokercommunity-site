/* ============================================================
   data.js — все тексты и ссылки сайта Poker Community.
   Источник: tasks/grok/refs/pokercommunity/bot_content.json
   (тексты меню бота POKER BRO @Poker_nlbot) и текущий сайт
   pokercommunity.by (репозиторий Fff469/pokercommunity-site).
   Чтобы поменять текст или ссылку — правьте этот файл.
   ============================================================ */

window.PC_DATA = {
  /* Базовый путь к фото. Сейчас — живой сайт pokercommunity.by.
     Когда Алина выложит новый сайт в Fff469/pokercommunity-site,
     можно заменить на относительный путь: "assets/img/" */
  IMG_BASE: "/assets/img/",

  bot: {
    username: "@Poker_nlbot",
    url: "https://t.me/Poker_nlbot",
    name: "POKER BRO"
  },

  links: {
    group: "https://t.me/pokercommunitys",
    school: "https://t.me/pokerschoolNC",
    channel: "https://t.me/NeverCallpokercommunity",
    schoolInstagram: "https://www.instagram.com/nevercall.rnd",
    tourGroup: "https://t.me/+ygcTL-8FtQRjNjEy",
    tourInstagram: "https://www.instagram.com/_tour_minsk_rf",
    instagram: "https://www.instagram.com/poker_community21",
    gipsyteam: "https://www.gipsyteam.ru/profile/poker_community",
    tourAvito: "https://www.avito.ru/minsk/bilety_i_puteshestviya/nedelya_v_minske_s_kompaniey_8222177850",
    tourYoula: "https://youla.ru/all/uslugi/drugoe/tur-v-minsk-6a85556b83c830b5c8025b14",
    tourForum: "https://forum.gipsyteam.ru/index.php?viewtopic=182832#entry8280807",
    site: "https://pokercommunity.by"
  },

  /* Реальные фото из assets/img/ репозитория сайта.
     cropBottom — какую долю низа афиши скрываем: там напечатаны
     стоимость участия и контактный телефон, а по правилам сайта
     денег и личных телефонов быть не должно. */
  images: {
    logo: { file: "about-hero.jpg", alt: "Логотип Poker «Наши Люди» Community", cropBottom: 0 },
    tourHero: { file: "tournaments-hero.jpg", alt: "Афиша турнира Chinese Poker «Joker» комьюнити «Наши Люди» в Минске", cropBottom: 0.2 },
  },

  /* ============================================================
     АРХИВ И ИСТОРИЯ — прошедшие турниры и афиши комьюнити.
     Всё, что здесь перечислено, показывается ТОЛЬКО в окне
     «Архив и история» (кнопка в разделе «Турниры», в навигаторе
     и в разделе «Комьюнити»). На прошедших событиях нет кнопки
     «Записаться» — только пометка «Прошедший турнир · Архив».

     Как добавить новую афишу (для Алины):
     1) положите файл в assets/img/ репозитория сайта;
     2) скопируйте одну строку ниже и впишите file, title, game,
        date, start и cropBottom (доля низа афиши, которую нужно
        скрыть, если там напечатаны стоимость участия или телефон).
     Порядок в окне архива — как в этом списке.
     ============================================================ */
  archive: [
    { file: "tournaments-hero.jpg", title: "Chinese Poker «Joker»", game: "Китайский покер", date: "10 февраля, вторник", start: "14:00", city: "minsk", cropBottom: 0.2 },
    { file: "tournament-5.jpg", title: "Chinese Progressive KO", game: "Китайский покер", date: "27 апреля, воскресенье", start: "14:00", city: "minsk", cropBottom: 0.2 },
    { file: "tournament-4.jpg", title: "Нокаут", game: "Холдем", date: "10 мая, суббота", start: "15:00", city: "minsk", cropBottom: 0.2 },
    { file: "tournament-3.jpg", title: "Chinese Progressive PKO", game: "Китайский покер", date: "1 июня, воскресенье", start: "14:00", city: "minsk", cropBottom: 0.17 },
    { file: "tournament-2.jpg", title: "Chinese Poker «Joker»", game: "Китайский покер", date: "28 июня, суббота", start: "14:00", city: "minsk", cropBottom: 0.2 },
    { file: "tournament-1.jpg", title: "Нокаут", game: "Холдем", date: "29 июля, воскресенье", start: "13:00", city: "minsk", cropBottom: 0.22 }
  ],

  /* Календарь. В bot_content.json расписание не опубликовано
     («Расписание на декабрь скоро опубликуем в группе и здесь»),
     поэтому дат здесь нет — только форматы игр из бота.
     Когда появятся даты, добавьте поле date: "2027-01-16". */
  tournaments: [
    { id: "holdem", title: "Техасский холдем", city: "minsk", cityLabel: "Минск · 21+", game: "Холдем",
      text: "Классика: стратегия и выдержка ", image: "tournament-4.jpg", cropBottom: 0.2, age: "21+" },
    { id: "omaha", title: "Омаха", city: "minsk", cityLabel: "Минск · 21+", game: "Омаха",
      text: "Больше карт, больше тактики ", image: "tournaments-hero.jpg", cropBottom: 0.2, age: "21+" },
    { id: "chinese", title: "Китайский покер", city: "minsk", cityLabel: "Минск · 21+", game: "Китайский покер",
      text: "Раскладываешь карты на три руки ", image: "tournament-2.jpg", cropBottom: 0.2, age: "21+" },
    { id: "satellite", title: "Сателлиты", city: "minsk", cityLabel: "Минск · 21+", game: "Отборочный турнир",
      text: "Отборочные турниры с шансом попасть на крупное событие ", image: "tournament-3.jpg", cropBottom: 0.17, age: "21+" },
    { id: "evening", title: "Игровой вечер", city: "minsk", cityLabel: "Минск · 21+", game: "Игровой вечер",
      text: "Дружеская атмосфера: можно не только поиграть, но и завести новые знакомства ", image: "tournament-1.jpg", cropBottom: 0.22, age: "21+" },
    { id: "rostov-game", title: "Живая игра за столом", city: "rostov", cityLabel: "Ростов-на-Дону", game: "Спортивный покер",
      text: "Основная площадка школы: ул. Суворова, 30/35 (во дворике), живые занятия за столом.", image: "about-hero.jpg", cropBottom: 0, age: "18+" },
    { id: "school-rostov", title: "Занятие школы в Ростове", city: "school", cityLabel: "Школа · Ростов-на-Дону", game: "Школа Never Call",
      text: "Живые занятия за столом. Школу проводят покерный клуб Just и комьюнити «Наши Люди».", image: "about-hero.jpg", cropBottom: 0, age: "" },
    { id: "school-city", title: "Занятие в моём городе", city: "school", cityLabel: "Школа · другие города", game: "Школа Never Call",
      text: "Проводим занятия по записи, когда собирается группа.", image: "about-hero.jpg", cropBottom: 0, age: "" },
    { id: "school-online", title: "Онлайн-тренер", city: "school", cityLabel: "Школа · онлайн", game: "Школа Never Call",
      text: "Индивидуально с тренером из любого города: разбор твоих раздач и стратегия.", image: "about-hero.jpg", cropBottom: 0, age: "" }
  ],

  /* Сторис в стиле Instagram: собраны из реальных афиш и текстов бота */
  stories: [
    { id: "school", title: "Школа", cover: "nevercall-poster.jpg", cropBottom: 0, slides: [
      { image: "nevercall-poster.jpg", cropBottom: 0, kicker: "Школа покера «Never Call»", title: "От старта до мастерства",
        text: "Подходит и новичкам, и игрокам с опытом. Ростов-на-Дону, другие города и онлайн.", link: { label: "Группа школы", url: "https://t.me/pokerschoolNC" } },
      { image: "story-table.jpg", cropBottom: 0, kicker: "Чему научишься", title: "Теория сразу с практикой",
        text: "Холдем, омаха и китайский покер · сила руки и позиция · разбор раздач по вероятностям · типичные ошибки новичков.", link: { label: "Instagram школы", url: "https://www.instagram.com/nevercall.rnd" } }
    ]},
    { id: "minsk", region: "by", title: "Минск 21+", cover: "tournament-4.jpg", cropBottom: 0.2, slides: [
      { image: "tournament-4.jpg", cropBottom: 0.2, kicker: "Афиша из архива", title: "Нокаут · холдем", text: "Покерный турнир от комьюнити «Наши Люди» в Минске. Турнир идёт в рейтинг!", link: { label: "Группа комьюнити", url: "https://t.me/pokercommunitys" } },
      { image: "tournament-5.jpg", cropBottom: 0.2, kicker: "Афиша из архива", title: "Chinese Progressive KO", text: "Турниры по разным дисциплинам: холдем, омаха и китайский покер. Игры в клубах Минска — с 21 года.", link: { label: "Группа комьюнити", url: "https://t.me/pokercommunitys" } }
    ]},
    { id: "chinese", region: "by", title: "Китайский", cover: "tournament-2.jpg", cropBottom: 0.2, slides: [
      { image: "tournament-2.jpg", cropBottom: 0.2, kicker: "Афиша из архива", title: "Chinese Poker «Joker»", text: "Китайский покер — раскладываешь карты на три руки ", link: { label: "Открыть @Poker_nlbot", url: "https://t.me/Poker_nlbot" } },
      { image: "tournament-3.jpg", cropBottom: 0.17, kicker: "Афиша из архива", title: "Chinese Progressive PKO", text: "Покерный турнир от комьюнити «Наши Люди» в Минске.", link: { label: "Открыть @Poker_nlbot", url: "https://t.me/Poker_nlbot" } }
    ]},
    { id: "tour", region: "ru", title: "Тур", cover: "tour-gates.jpg", cropBottom: 0, slides: [
      { image: "story-tour-cover.jpg", cropBottom: 0, kicker: "Тур в Минск · 21+", title: "Для тех, кто ценит комфорт", text: "Эксклюзивный проект комьюнити «Наши Люди».", link: { label: "Группа туров", url: "https://t.me/+ygcTL-8FtQRjNjEy" } },
      { image: "story-tour-gates.jpg", cropBottom: 0, kicker: "Минск", title: "Город, с которого всё начинается", text: "Авторская экскурсия, белорусская кухня, прогулки и фотосессия.", link: { label: "Группа туров", url: "https://t.me/+ygcTL-8FtQRjNjEy" } },
      { image: "story-tour-program.jpg", cropBottom: 0, kicker: "Программа", title: "Два мира за одну неделю", text: "Город и загородная база: баня, бассейн, костёр, настолки.", link: { label: "Группа туров", url: "https://t.me/+ygcTL-8FtQRjNjEy" } },
      { image: "story-tour-road.jpg", cropBottom: 0, kicker: "Дорога", title: "Без загранпаспорта", text: "Россиянам достаточно внутреннего паспорта. Самолёт, поезд, автобус или авто.", link: { label: "Группа туров", url: "https://t.me/+ygcTL-8FtQRjNjEy" } }
    ]},
    { id: "rating", title: "Рейтинг", cover: "tournament-1.jpg", cropBottom: 0.22, slides: [
      { image: "tournament-1.jpg", cropBottom: 0.22, kicker: "Рейтинг игроков", title: "Рейтинг в разработке", text: "Скоро здесь будут игроки комьюнити, а лучших отметим подарками и мерчем.", link: { label: "Смотреть рейтинг", url: "#rating" } }
    ]},
    { id: "hand", title: "Разборы", cover: "about-hero.jpg", cropBottom: 0, slides: [
      { image: "about-hero.jpg", cropBottom: 0, kicker: "Разбор раздачи", title: "Пришли раздачу", text: "Позиции, стеки, карты и действия по улицам. Можно скриншот. Передам опытным игрокам комьюнити.", link: { label: "Открыть разбор", url: "#hands" } }
    ]}
  ],

  /* Лента новостей канала Never Call · новости покера.
     Взяты публикации канала t.me/NeverCallpokercommunity (публичная лента t.me/s/…).
     Это статичный снимок: чтобы лента обновлялась сама, см. sitemap.md. */
  news: [
    { date: "2026-10-22", title: "Как наигрывать дистанцию, когда играть совсем не хочется", text: "Советы Run It Once: как выстроить устойчивый график игры на годы вперёд.", url: "https://t.me/NeverCallpokercommunity/2881" },
    { date: "2026-09-21", title: "GTO Wizard: разбор ICM-спотов", text: "Сопоставление стратегий по ICM и ChipEV и настройка условий турнирной раздачи.", url: "https://t.me/NeverCallpokercommunity/2877" },
    { date: "2026-09-18", title: "Психология покера: как выстроить мышление победителя", text: "Почему психология — фундамент стратегии и как держать эмоции под контролем.", url: "https://t.me/NeverCallpokercommunity/2875" },
    { date: "2026-09-01", title: "Почему одни солверы ставят 4-бет-пуш с АК, а другие — нет?", text: "Эксперт Upswing Poker объясняет решения солверов в коротких стеках.", url: "https://t.me/NeverCallpokercommunity/2871" }
  ],

  /* Рейтинг — ДЕМО-данные. Реальной таблицы рейтинга в материалах нет. */
  ratingDemo: [
    { name: "Игрок 01", city: "Минск", points: 128, games: 9 },
    { name: "Игрок 02", city: "Минск", points: 114, games: 8 },
    { name: "Игрок 03", city: "Ростов-на-Дону", points: 97, games: 7 },
    { name: "Игрок 04", city: "Минск", points: 91, games: 8 },
    { name: "Игрок 05", city: "Ростов-на-Дону", points: 76, games: 6 },
    { name: "Игрок 06", city: "Минск", points: 64, games: 5 },
    { name: "Игрок 07", city: "Ростов-на-Дону", points: 52, games: 4 },
    { name: "Игрок 08", city: "Минск", points: 41, games: 4 }
  ],


  /* ============================================================
     ПАРТНЁРЫ И СЕРВИСЫ — карточки в разделе «Мерч и Бот».
     Сейчас одна карточка-прототип: приложение партнёра для
     покеристов («Лесенка») с нашей реферальной ссылкой
     https://app.mes-poker.ru/invite/UWEEGF. Кнопка «Перейти в
     приложение →» открывает её в новой вкладке. Если вместо
     ссылки стоит TODO_PARTNER_REF_URL, кнопка покажет подсказку.

     Как добавить ещё партнёра: скопируйте блок в фигурных
     скобках ниже, вставьте после запятой и поменяйте id, name,
     text и url.
     ============================================================ */
  partners: [
    {
      id: "partner-app-1",
      name: "Лесенка — приложение для покеристов",
      text: "Приложение партнёра для покеристов. Переход по нашей реферальной ссылке.",
      url: "https://app.mes-poker.ru/invite/UWEEGF",
      button: "Перейти в приложение →"
    }
    // { id: "partner-app-2", name: "…", text: "…", url: "https://…", button: "Перейти в приложение →" },
  ],

  /* Кнопки меню бота POKER BRO — из main_menu и sections.*.button */
  botMenu: [
    { key: "about", label: "О комьюнити", anchor: "#community" },
    { key: "events", label: "Турниры и игры", anchor: "#tournaments" },
    { key: "signup", label: "Записаться на игру", anchor: "#tournaments" },
    { key: "tour", label: "Тур в Минск", anchor: "#tour" },
    { key: "school", label: "Школа покера", anchor: "#school" },
    { key: "hand", label: "Разбор раздачи", anchor: "#hands" },
    { key: "links", label: "Группа и соцсети", anchor: "#community" },
    { key: "merch", label: "Мерч", anchor: "#merch" },
    { key: "manager", label: "Менеджер", anchor: "#contacts" }
  ]
};
