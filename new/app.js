/* ============================================================
   app.js — Poker Community «Наши Люди», SPA-разделы.
   Хэш-роутер (#home, #school, #tournaments, #tour, #community,
   #archive, #hands, #merch, #cabinet): показывается только
   активный раздел, без перезагрузки страницы.
   Данные — через window.PCApi (api.js), записи — PCCabinet.
   ============================================================ */

(function () {
  "use strict";

  var D = window.PC_DATA;
  var Cab = window.PCCabinet;
  var Api = window.PCApi;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function imgUrl(file) { return D.IMG_BASE + file; }
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function mediaHTML(file, alt, crop, cls) {
    return '<figure class="media ' + (cls || "media--poster") + '" data-fallback="' + esc(alt) + '" style="--crop:' + (crop || 0) + '">' +
      '<img src="' + esc(imgUrl(file)) + '" alt="' + esc(alt) + '" loading="lazy" decoding="async">' +
      '</figure>';
  }
  function bindFallbacks(ctx) {
    $$("img", ctx || document).forEach(function (img) {
      if (img.dataset.fbBound) return;
      img.dataset.fbBound = "1";
      img.addEventListener("error", function () {
        var fig = img.closest(".media");
        if (fig) fig.classList.add("is-fallback");
      });
      if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) {
        var fig = img.closest(".media");
        if (fig) fig.classList.add("is-fallback");
      }
    });
    if (Api) Api.lazyImages(ctx || document);
  }

  /* ---------- Уведомление ---------- */
  var toastTimer = null;
  function toast(text, actionLabel, action) {
    var el = $("#toast");
    el.innerHTML = "<span>" + esc(text) + "</span>";
    if (actionLabel) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = actionLabel;
      b.addEventListener("click", function () { el.hidden = true; if (action) action(); });
      el.appendChild(b);
    }
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 5200);
  }
  window.PCToast = toast;

  /* ---------- Модальные окна ---------- */
  var lastFocus = null;
  function openModal(modal) {
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add("no-scroll");
    var f = modal.querySelector("button, a, input");
    if (f) setTimeout(function () { f.focus(); }, 30);
  }
  function closeModal(modal) {
    modal.hidden = true;
    if ($$(".modal").every(function (m) { return m.hidden; })) document.body.classList.remove("no-scroll");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ============================================================
     Хэш-роутер
     ============================================================ */
  var ROUTES = ["home", "school", "tournaments", "tour", "community", "archive", "hands", "merch", "cabinet"];
  var ALIASES = { rating: "hands", bot: "home", contacts: "merch", clubs: "tournaments", cash: "tournaments", navigator: "home", top: "home", main: "home", "": "home" };
  var TITLES = {
    home: "Главная", school: "Школа Never Call", tournaments: "Турниры и клубы", tour: "Тур в Минск",
    community: "Комьюнити", archive: "Архив турниров", hands: "Разборы и рейтинг", merch: "Мерч", cabinet: "Личный кабинет"
  };
  var current = null;

  /* ---------- Страна посетителя ----------
     Турниры и клубы Минска видны только посетителям из Беларуси.
     Страна: выбор в меню «три точки» → часовой пояс устройства → Россия.
     Проверить вид: ?region=by или ?region=ru в адресе. */
  var region = (function () {
    var q = /[?&]region=(by|ru)\b/.exec(location.search);
    try {
      if (q) { localStorage.setItem("pc_region", q[1]); return q[1]; }
      var saved = localStorage.getItem("pc_region");
      if (saved === "by" || saved === "ru") return saved;
    } catch (e) { if (q) return q[1]; }
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone === "Europe/Minsk" ? "by" : "ru"; } catch (e) { return "ru"; }
  })();
  function regionOk(r) { return !r || r === region; }
  function initRegion() {
    $$("[data-region]").forEach(function (el) { el.hidden = !regionOk(el.dataset.region); });
    var name = $("#region-name"), btn = $("#region-toggle");
    if (name) name.textContent = region === "by" ? "Беларусь · сменить" : "Россия · сменить";
    if (btn) btn.addEventListener("click", function () {
      try { localStorage.setItem("pc_region", region === "by" ? "ru" : "by"); } catch (e) {}
      location.href = location.pathname + "#home"; location.reload();
    });
  }

  function parseHash() {
    var h = (location.hash || "").replace(/^#/, "").split(/[?&]/)[0];
    try { h = decodeURIComponent(h); } catch (e) {}
    if (ALIASES.hasOwnProperty(h)) return { route: ALIASES[h], alias: h };
    return { route: ROUTES.indexOf(h) !== -1 ? h : "home", alias: null };
  }

  function playDeal() {
    if (reduceMotion) return;
    var d = $("#deal");
    d.classList.remove("is-on");
    void d.offsetWidth;
    d.classList.add("is-on");
    setTimeout(function () { d.classList.remove("is-on"); }, 600);
  }

  function showRoute(route, opts) {
    opts = opts || {};
    if (region !== "by" && (route === "tournaments" || route === "archive")) route = "home";
    if (region === "by" && route === "tour") route = "home";
    // #archive открывает «Турниры» на под-вкладке «Архив»
    var isArchive = route === "archive";
    var viewRoute = isArchive ? "tournaments" : route;
    var changed = route !== current;
    ROUTES.forEach(function (r) {
      var v = $("#view-" + r);
      if (v) v.hidden = r !== viewRoute;
    });
    $$("#tabbar .pill-tab").forEach(function (t) {
      var on = t.dataset.tab === viewRoute;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
      if (on && t.scrollIntoView) {
        try { t.scrollIntoView({ inline: "center", block: "nearest", behavior: changed && !reduceMotion ? "smooth" : "auto" }); } catch (e) {}
      }
    });
    var cab = $(".header__cab");
    if (cab) cab.classList.toggle("is-active", route === "cabinet");
    if (viewRoute === "tournaments") setTourSub(isArchive ? "archive" : "schedule");
    if (changed) {
      var v = $("#view-" + viewRoute);
      if (v && !reduceMotion) {
        v.classList.remove("is-entering");
        void v.offsetWidth;
        v.classList.add("is-entering");
      }
      if (current !== null) playDeal();
      window.scrollTo({ top: 0, behavior: "auto" });
      document.title = (route === "home" ? "" : TITLES[route] + " — ") + "Poker Community «Наши Люди»";
    }
    if (route === "hands" && opts.alias === "rating") setHandsTab("rating");
    // #bot открывает главную на блоке «Наши соцсети и бот»
    if (opts.alias === "bot") {
      var soc = $("#home-social");
      if (soc) setTimeout(function () { soc.scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" }); }, 60);
    }
    if (opts.alias === "cash" || opts.alias === "clubs") {
      var clubs = $("#clubs");
      if (clubs) setTimeout(function () { clubs.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" }); }, 60);
    }
    current = route;
    bindFallbacks($("#view-" + viewRoute));
  }

  /* Под-вкладки «Расписание / Архив» внутри «Турниров» */
  function setTourSub(name) {
    var sch = $("#tour-schedule"), arc = $("#tour-archive");
    if (!sch || !arc) return;
    sch.hidden = name === "archive";
    arc.hidden = name !== "archive";
    $$("#tour-sub [data-tsub]").forEach(function (b) {
      var on = b.dataset.tsub === name;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    if (name === "archive") { renderArchive(); bindFallbacks(arc); }
  }
  function initTourSub() {
    $$("#tour-sub [data-tsub]").forEach(function (b) {
      b.addEventListener("click", function () {
        var h = b.dataset.tsub === "archive" ? "#archive" : "#tournaments";
        if (location.hash === h) setTourSub(b.dataset.tsub);
        else location.hash = h;
      });
    });
  }

  function onHash() {
    var p = parseHash();
    showRoute(p.route, { alias: p.alias });
  }

  function initRouter() {
    window.addEventListener("hashchange", onHash);
    // Старые якоря (#rating, #bot, #contacts) ведут в новые разделы.
    if (!location.hash) history.replaceState(null, "", "#home");
    onHash();
  }

  /* ============================================================
     Счётчики записей
     ============================================================ */
  function updateCounts() {
    var n = Cab.getRegistrations().length;
    $$("[data-reg-count]").forEach(function (b) { b.textContent = n; b.hidden = n === 0; });
    $$("[data-reg-metric]").forEach(function (b) { b.textContent = n; });
    $$("[data-archive-count]").forEach(function (b) { b.textContent = D.archive.length; });
  }

  /* ============================================================
     Игрушка «Холдем / Омаха»: случайная раздача из колоды 52 карты.
     Холдем — 2 карты, Омаха — 5 карт, без повторов (Fisher–Yates).
     Клик по карте — 3D-переворот.
     ============================================================ */
  var SUITS = {
    s: { name: "пики", color: "#1c1f26", d: "M50 6C60 24 90 36 90 58a18 18 0 0 1-31 12c0 9 4 15 9 21H32c5-6 9-12 9-21A18 18 0 0 1 10 58C10 36 40 24 50 6z" },
    h: { name: "черви", color: "#c9787f", d: "M50 90C28 72 8 58 8 36A20 20 0 0 1 50 24 20 20 0 0 1 92 36c0 22-20 36-42 54z" },
    d: { name: "бубны", color: "#5f86b3", d: "M50 4L88 50 50 96 12 50z" },
    c: { name: "трефы", color: "#1c1f26", d: "M50 8a17 17 0 0 1 12 29 17 17 0 1 1-7 29c1 9 4 17 10 25H35c6-8 9-16 10-25a17 17 0 1 1-7-29A17 17 0 0 1 50 8z" }
  };
  var RANKS = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"];
  var dealMode = "holdem";

  function shuffledDeck() {
    var deck = [];
    Object.keys(SUITS).forEach(function (su) { RANKS.forEach(function (r) { deck.push({ r: r, s: su }); }); });
    for (var i = deck.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = deck[i]; deck[i] = deck[j]; deck[j] = t;
    }
    return deck;
  }

  function suitSVG(su, x, y, size) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (size / 100) + ')"><path d="' + SUITS[su].d + '" fill="' + SUITS[su].color + '"/></g>';
  }

  function cardFace(c) {
    var col = SUITS[c.s].color;
    var fs = c.r === "10" ? 30 : 36;
    var corner = '<text x="20" y="46" font-family="Unbounded, Manrope, sans-serif" font-weight="700" font-size="' + fs + '" fill="' + col + '">' + c.r + '</text>' + suitSVG(c.s, 21, 54, 24);
    return '<svg viewBox="0 0 200 280" aria-hidden="true">' +
      '<rect x="2" y="2" width="196" height="276" rx="16" fill="#f6f3ea" stroke="#d8d2c2" stroke-width="2"/>' +
      '<rect x="10" y="10" width="180" height="260" rx="11" fill="none" stroke="#D4AF37" stroke-opacity=".55" stroke-width="1.5"/>' +
      corner + suitSVG(c.s, 55, 100, 90) +
      '<g transform="rotate(180 100 140)">' + corner + '</g></svg>';
  }

  function cardBack(uid) {
    return '<svg viewBox="0 0 200 280" aria-hidden="true"><defs>' +
      '<pattern id="bp' + uid + '" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M10 2 L18 10 L10 18 L2 10 Z" fill="none" stroke="#D4AF37" stroke-opacity=".38" stroke-width="1"/></pattern>' +
      '<radialGradient id="bg' + uid + '" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#1f6b52"/><stop offset="1" stop-color="#0f2a22"/></radialGradient></defs>' +
      '<rect x="2" y="2" width="196" height="276" rx="16" fill="#f6f3ea"/>' +
      '<rect x="10" y="10" width="180" height="260" rx="11" fill="url(#bg' + uid + ')"/>' +
      '<rect x="10" y="10" width="180" height="260" rx="11" fill="url(#bp' + uid + ')"/>' +
      '<rect x="16" y="16" width="168" height="248" rx="8" fill="none" stroke="#D4AF37" stroke-opacity=".8" stroke-width="1.5"/>' +
      '<circle cx="100" cy="140" r="40" fill="#0f2a22" stroke="#D4AF37" stroke-width="2"/>' +
      '<path d="M100 116c7 10 18 15 18 25a9 9 0 0 1-15.5 6c0 5.5 2.2 9 5.5 12.5H92c3.3-3.5 5.5-7 5.5-12.5A9 9 0 0 1 82 141c0-10 11-15 18-25z" fill="#D4AF37"/></svg>';
  }

  var dealSeq = 0;
  function dealCards(animate) {
    var fan = $("#fan");
    var n = dealMode === "omaha" ? 5 : 2;
    var hand = shuffledDeck().slice(0, n);
    var mid = (n - 1) / 2;
    fan.dataset.n = n;
    fan.innerHTML = hand.map(function (c, i) {
      var label = c.r + " " + SUITS[c.s].name;
      return '<button class="pcard" type="button" data-card data-rank="' + c.r + '" data-suit="' + c.s + '" aria-pressed="false" aria-label="Карта ' + label + ' — перевернуть" style="--i:' + i + ';--o:' + (i - mid) + '">' +
        '<span class="pcard__inner"><span class="pcard__side pcard__front">' + cardFace(c) + '</span>' +
        '<span class="pcard__side pcard__back">' + cardBack(++dealSeq) + '</span></span>' +
        '<span class="pcard__shine" aria-hidden="true"></span></button>';
    }).join("");
    $$("[data-card]", fan).forEach(function (c) {
      c.addEventListener("click", function () {
        var on = c.classList.toggle("is-flipped");
        c.setAttribute("aria-pressed", on ? "true" : "false");
      });
    });
    if (animate && !reduceMotion) {
      fan.classList.remove("is-dealing");
      void fan.offsetWidth;
      fan.classList.add("is-dealing");
      setTimeout(function () { fan.classList.remove("is-dealing"); }, 700 + n * 120);
    }
  }

  function initCards() {
    var fan = $("#fan");
    if (!fan) return;
    dealCards(false);
    $$("#deal-mode [data-mode]").forEach(function (b) {
      b.addEventListener("click", function () {
        dealMode = b.dataset.mode;
        $$("#deal-mode [data-mode]").forEach(function (x) {
          var on = x === b;
          x.classList.toggle("is-active", on);
          x.setAttribute("aria-pressed", on ? "true" : "false");
        });
        dealCards(true);
      });
    });
    $("#deal-cards").addEventListener("click", function () { dealCards(true); });
  }

  /* ============================================================
     Партнёры и сервисы (данные — массив partners в data.js)
     ============================================================ */
  function initPartners() {
    var box = $("#partners");
    if (!box) return;
    var list = D.partners || [];
    box.innerHTML = list.map(function (p, i) {
      return '<article class="card partner">' +
        '<span class="partner__icon" aria-hidden="true"><svg class="ico" viewBox="0 0 24 24"><path d="M9 3h6l-1 5h-4z"/><path d="M10 8c-3 2-4 5-4 9v4h12v-4c0-4-1-7-4-9"/><path d="M9 14h6"/></svg></span>' +
        '<div class="partner__main"><p class="eyebrow">Приложение партнёра</p><h3>' + esc(p.name) + '</h3><p>' + esc(p.text) + '</p></div>' +
        (/^https:\/\//.test(p.url || "")
          ? '<a class="btn btn--gold partner__btn" href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer">' + esc(p.button || "Перейти в приложение →") + '</a>'
          : '<button class="btn btn--gold partner__btn" type="button" data-partner="' + i + '">' + esc(p.button || "Перейти в приложение →") + '</button>') +
      '</article>';
    }).join("");
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-partner]");
      if (!b) return;
      var p = list[Number(b.dataset.partner)];
      if (p && /^https:\/\//.test(p.url || "")) window.open(p.url, "_blank", "noopener");
      else toast("Здесь откроется реферальная ссылка партнёра — вставьте URL в data.js");
    });
  }

  /* ============================================================
     Турниры и запись
     ============================================================ */
  var currentFilter = "all";
  function renderTournaments() {
    var grid = $("#tournament-grid");
    Api.getTournaments(currentFilter).then(function (list) {
      if (!list.length) { grid.innerHTML = '<p class="empty">В этом разделе пока нет анонсов.</p>'; return; }
      grid.innerHTML = list.map(function (t) {
        var reg = Cab.isRegistered(t.id);
        var icon = t.city === "school" ? "<svg class='ico' viewBox='0 0 24 24' aria-hidden='true'><path d='M2 9l10-5 10 5-10 5z'/><path d='M6 11v5c3 2 9 2 12 0v-5'/></svg>" : t.city === "rostov" ? "♠" : "♦";
        var dateText = t.date ? esc(t.date) : "Дата — в анонсе группы";
        return '<article class="fmt-row' + (reg ? " is-registered" : "") + '">' +
          '<span class="fmt-row__icon" aria-hidden="true">' + icon + '</span>' +
          '<div class="fmt-row__main">' +
            '<div class="fmt-row__title"><h3>' + esc(t.title) + '</h3>' +
              '<span class="pill pill--city">' + esc(t.cityLabel) + '</span>' +
              (t.age && t.city !== "minsk" ? '<span class="pill pill--gold">' + esc(t.age) + '</span>' : "") + '</div>' +
            '<p>' + esc(t.text) + '</p>' +
          '</div>' +
          '<span class="fmt-row__date">' + dateText + '</span>' +
          '<div class="fmt-row__actions">' +
            '<button class="btn ' + (reg ? "" : "btn--emerald") + ' btn--sm btn-register" type="button" data-register="' + esc(t.id) + '">' + (reg ? "✓ Вы записаны" : "Записаться") + '</button>' +
            '<a class="fmt-row__bot" href="' + esc(D.bot.url) + '" target="_blank" rel="noopener">Узнать дату в боте</a>' +
          '</div>' +
        '</article>';
      }).join("");
    });
  }

  function refreshRegistrations() {
    renderTournaments();
    updateSchoolButtons();
    updateCounts();
  }

  function updateSchoolButtons() {
    $$("[data-register]").forEach(function (b) {
      if (b.closest("#tournament-grid")) return;
      var reg = Cab.isRegistered(b.dataset.register);
      if (!b.dataset.label) b.dataset.label = b.textContent;
      b.textContent = reg ? "✓ Вы записаны" : b.dataset.label;
      b.classList.toggle("is-registered", reg);
      var card = b.closest(".format");
      if (card) card.classList.toggle("is-registered", reg);
    });
  }

  function register(id) {
    var t = D.tournaments.filter(function (x) { return x.id === id; })[0];
    if (!t) return;
    if (Cab.isRegistered(id)) {
      toast("Вы уже записаны: " + t.title, "Мои записи", function () { goCabinetRegs(); });
      return;
    }
    Api.toggleRegistration(id).then(function () {
      toast("Записали: " + t.title + ". Подтверждение — у менеджера в @Poker_nlbot.", "Мои записи", function () { goCabinetRegs(); });
    });
  }
  function goCabinetRegs() {
    if (window.PCCabinetUI) window.PCCabinetUI.showRegistrations();
    location.hash = "#cabinet";
  }

  function initTournaments() {
    $$("[data-tabs] .tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        currentFilter = tab.dataset.filter;
        $$("[data-tabs] .tab").forEach(function (x) {
          var on = x === tab;
          x.classList.toggle("is-active", on);
          x.setAttribute("aria-selected", on ? "true" : "false");
        });
        renderTournaments();
      });
    });
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-register]");
      if (b) register(b.dataset.register);
    });
    Cab.onChange(refreshRegistrations);
    refreshRegistrations();
  }

  /* ============================================================
     Сторис
     ============================================================ */
  var storyState = { s: 0, i: 0, timer: null };
  var seen = {};
  function renderStories() {
    var strip = $("#stories-strip");
    strip.innerHTML = D.stories.map(function (st, idx) {
      return '<button class="story-bubble' + (seen[st.id] ? " is-seen" : "") + '" type="button" data-story="' + idx + '" aria-label="Сторис: ' + esc(st.title) + '">' +
        '<span class="story-bubble__ring">' + mediaHTML(st.cover, st.title, st.cropBottom, "media--logo") + '</span>' +
        '<span>' + esc(st.title) + '</span>' +
      '</button>';
    }).join("");
    bindFallbacks(strip);
  }
  function showStory() {
    var st = D.stories[storyState.s];
    var slide = st.slides[storyState.i];
    var media = $("#story-media");
    media.classList.remove("is-fallback");
    media.setAttribute("data-fallback", slide.title);
    media.style.setProperty("--crop", slide.cropBottom || 0);
    media.innerHTML = '<img src="' + esc(imgUrl(slide.image)) + '" alt="' + esc(slide.title) + '" decoding="async">';
    bindFallbacks(media);
    $("#story-kicker").textContent = slide.kicker;
    $("#story-title").textContent = slide.title;
    $("#story-text").textContent = slide.text;
    var link = $("#story-link");
    var url = slide.link.url === "#rating" ? "#hands" : slide.link.url;
    link.textContent = slide.link.label;
    link.href = url;
    if (url.charAt(0) === "#") link.removeAttribute("target"); else link.setAttribute("target", "_blank");
    $("#story-progress").innerHTML = st.slides.map(function (_, k) {
      return '<i class="' + (k < storyState.i ? "done" : k === storyState.i ? "active" : "") + '"><b></b></i>';
    }).join("");
    seen[st.id] = true;
    clearTimeout(storyState.timer);
    storyState.timer = setTimeout(nextStory, 6000);
  }
  function nextStory() {
    var st = D.stories[storyState.s];
    if (storyState.i < st.slides.length - 1) storyState.i++;
    else if (storyState.s < D.stories.length - 1) { storyState.s++; storyState.i = 0; }
    else { closeStory(); return; }
    showStory();
  }
  function prevStory() {
    if (storyState.i > 0) storyState.i--;
    else if (storyState.s > 0) { storyState.s--; storyState.i = D.stories[storyState.s].slides.length - 1; }
    showStory();
  }
  function closeStory() {
    clearTimeout(storyState.timer);
    closeModal($("#story-modal"));
    renderStories();
  }
  function initStories() {
    renderStories();
    var modal = $("#story-modal");
    $("#stories-strip").addEventListener("click", function (e) {
      var b = e.target.closest("[data-story]");
      if (!b) return;
      storyState.s = Number(b.dataset.story); storyState.i = 0;
      openModal(modal); showStory();
    });
    $("[data-story-next]").addEventListener("click", nextStory);
    $("[data-story-prev]").addEventListener("click", prevStory);
    $$("[data-close-story]").forEach(function (el) { el.addEventListener("click", closeStory); });
    $("#story-link").addEventListener("click", function () {
      if (this.getAttribute("href").charAt(0) === "#") closeStory();
    });
    document.addEventListener("keydown", function (e) {
      if (modal.hidden) return;
      if (e.key === "Escape") closeStory();
      if (e.key === "ArrowRight") nextStory();
      if (e.key === "ArrowLeft") prevStory();
    });
  }

  /* ============================================================
     Новости канала — постранично («Показать ещё»)
     ============================================================ */
  var newsShown = 0;
  var NEWS_STEP = 2;
  function renderNews(reset) {
    if (reset) newsShown = 0;
    var months = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
    Api.getNews(1, 1000).then(function (res) {
      var all = res.items;
      newsShown = Math.min(all.length, (newsShown || 0) + NEWS_STEP);
      $("#news-list").innerHTML = all.slice(0, newsShown).map(function (n) {
        var d = new Date(n.date + "T12:00:00");
        var label = d.getDate() + " " + months[d.getMonth()];
        return '<li><a href="' + esc(n.url) + '" target="_blank" rel="noopener">' +
          '<span class="news__date">' + esc(label) + '</span>' +
          '<span><b>' + esc(n.title) + '</b><p>' + esc(n.text) + '</p></span>' +
        '</a></li>';
      }).join("");
      $("#news-more").hidden = newsShown >= all.length;
      $("#news-count").textContent = "Показано " + newsShown + " из " + all.length;
    });
  }
  function initNews() {
    renderNews(true);
    $("#news-more").addEventListener("click", function () { renderNews(false); });
  }

  /* ============================================================
     Архив + лайтбокс
     ============================================================ */
  var gallery = [];
  var lbIndex = 0;
  var archiveFilter = "all";

  function renderArchive() {
    var grid = $("#archive-grid");
    Api.getArchive("all").then(function (all) {
      gallery = [];
      var html = "";
      all.forEach(function (p, i) {
        if (archiveFilter !== "all" && p.game !== archiveFilter) return;
        var gi = gallery.length;
        gallery.push({
          file: p.file, cropBottom: p.cropBottom,
          title: p.title + " · " + p.game + " · " + p.date + " · Минск 21+ · Прошедший турнир"
        });
        html += '<button class="archive-card" type="button" data-archive-item="' + gi + '" style="animation-delay:' + (gi * 0.05) + 's" aria-label="Открыть афишу: ' + esc(p.title) + '">' +
          mediaHTML(p.file, p.title + " · " + p.game, p.cropBottom) +
          '<span class="archive-card__tag">Прошедший турнир · Архив</span>' +
          '<b>' + esc(p.title) + '</b>' +
          '<small>' + esc(p.game) + ' · ' + esc(p.date) + ' · старт ' + esc(p.start) + ' · Минск 21+</small>' +
        '</button>';
      });
      grid.innerHTML = html || '<p class="empty">В этом разделе архива пока нет афиш.</p>';
      bindFallbacks(grid);
    });
  }

  function showLightbox() {
    var g = gallery[lbIndex];
    if (!g) return;
    var m = $("#lightbox-media");
    m.classList.remove("is-fallback");
    m.setAttribute("data-fallback", g.title);
    m.style.setProperty("--crop", g.cropBottom || 0);
    m.innerHTML = '<img src="' + esc(imgUrl(g.file)) + '" alt="' + esc(g.title) + '" decoding="async">';
    bindFallbacks(m);
    $("#lightbox-caption").textContent = g.title + "  ·  " + (lbIndex + 1) + " / " + gallery.length;
  }
  function openLightbox(i) { lbIndex = (i + gallery.length) % gallery.length; openModal($("#lightbox")); showLightbox(); }

  function initArchive() {
    var lb = $("#lightbox");
    document.addEventListener("click", function (e) {
      var item = e.target.closest("[data-archive-item]");
      if (item) { openLightbox(Number(item.dataset.archiveItem)); return; }
      var f = e.target.closest("[data-archive-filter] [data-agame]");
      if (f) {
        archiveFilter = f.dataset.agame;
        $$("[data-archive-filter] .tab").forEach(function (x) { x.classList.toggle("is-active", x === f); });
        renderArchive();
      }
    });
    $$("[data-close-lightbox]").forEach(function (el) { el.addEventListener("click", function () { closeModal(lb); }); });
    $("[data-lb-prev]").addEventListener("click", function () { lbIndex = (lbIndex - 1 + gallery.length) % gallery.length; showLightbox(); });
    $("[data-lb-next]").addEventListener("click", function () { lbIndex = (lbIndex + 1) % gallery.length; showLightbox(); });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") closeModal(lb);
      if (e.key === "ArrowRight") { lbIndex = (lbIndex + 1) % gallery.length; showLightbox(); }
      if (e.key === "ArrowLeft") { lbIndex = (lbIndex - 1 + gallery.length) % gallery.length; showLightbox(); }
    });
    renderArchive();
  }

  /* ============================================================
     Разборы и рейтинг: под-вкладки
     ============================================================ */
  function setHandsTab(name) {
    $$("[data-hands-tabs] [data-htab]").forEach(function (x) {
      var on = x.dataset.htab === name;
      x.classList.toggle("is-active", on);
      x.setAttribute("aria-selected", on ? "true" : "false");
    });
    $$("[data-hpanel]").forEach(function (p) { p.hidden = p.dataset.hpanel !== name; });
  }
  function initHandsTabs() {
    $$("[data-hands-tabs] [data-htab]").forEach(function (t) {
      t.addEventListener("click", function () { setHandsTab(t.dataset.htab); });
    });
  }

  var rating = { city: "all", q: "", sort: "points", dir: -1 };
  var ratingRows = [];
  function renderRating() {
    var rows = ratingRows.slice().sort(function (a, b) { return b.points - a.points; });
    rows.forEach(function (r, i) { r.rank = i + 1; });
    rows = rows.filter(function (r) {
      return (rating.city === "all" || r.city === rating.city) &&
             (!rating.q || r.name.toLowerCase().indexOf(rating.q) !== -1);
    });
    rows.sort(function (a, b) {
      var x = a[rating.sort], y = b[rating.sort];
      if (typeof x === "string") return x.localeCompare(y, "ru") * rating.dir;
      return (x - y) * rating.dir;
    });
    var tb = $("#rating-table tbody");
    tb.innerHTML = rows.length ? rows.map(function (r) {
      return '<tr><td><span class="rank rank--' + r.rank + '">' + r.rank + '</span></td>' +
        '<td>' + esc(r.name) + '</td><td>' + esc(r.city) + '</td><td>' + r.games + '</td>' +
        '<td class="points">' + r.points + '</td></tr>';
    }).join("") : '<tr><td colspan="5" class="empty">Никого не нашли</td></tr>';
    $$("#rating-table th button").forEach(function (b) {
      var on = b.dataset.sort === rating.sort;
      b.classList.toggle("is-sorted", on);
      var base = b.textContent.replace(/[↑↓]\s*$/, "").trim();
      b.textContent = base + (on ? (rating.dir === 1 ? " ↑" : " ↓") : "");
    });
  }
  function initRating() {
    // Рейтинг в технической разработке: таблицы на странице пока нет.
    if (!$("#rating-table")) return;
    Api.getRating().then(function (rows) { ratingRows = rows; renderRating(); });
    $$("[data-rating-filter] .tab").forEach(function (t) {
      t.addEventListener("click", function () {
        rating.city = t.dataset.city;
        $$("[data-rating-filter] .tab").forEach(function (x) { x.classList.toggle("is-active", x === t); });
        renderRating();
      });
    });
    $("#rating-search").addEventListener("input", function () { rating.q = this.value.trim().toLowerCase(); renderRating(); });
    $$("#rating-table th button").forEach(function (b) {
      b.addEventListener("click", function () {
        if (rating.sort === b.dataset.sort) rating.dir = -rating.dir;
        else { rating.sort = b.dataset.sort; rating.dir = (rating.sort === "name" || rating.sort === "city") ? 1 : -1; }
        renderRating();
      });
    });
  }

  /* ---------- Разбор раздач: конструктор текста ---------- */
  function initHands() {
    var form = $("#hand-form");
    function build() {
      var f = new FormData(form);
      var lines = ["Разбор раздачи · " + f.get("game")];
      if (f.get("position")) lines.push("Позиция: " + f.get("position"));
      if (f.get("stacks")) lines.push("Стеки: " + f.get("stacks"));
      if (f.get("cards")) lines.push("Карты: " + f.get("cards"));
      if (f.get("actions")) lines.push("Действия:\n" + f.get("actions"));
      if (f.get("question")) lines.push("Вопрос: " + f.get("question"));
      return lines.join("\n");
    }
    function upd() { $("#hand-preview").textContent = build(); }
    form.addEventListener("input", upd);
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    upd();
    $("#hand-copy").addEventListener("click", function () {
      var text = build();
      var done = function () { $("#hand-status").textContent = "Текст скопирован — вставь его в чат @Poker_nlbot."; };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { $("#hand-status").textContent = "Скопируй текст из блока выше вручную."; });
      } else { $("#hand-status").textContent = "Скопируй текст из блока выше вручную."; }
    });
  }

  /* ---------- Бот POKER BRO ---------- */
  var botTexts = {
    about: "Комьюнити «Наши Люди» — не только про покер, а про сообщество людей, которые готовы становиться лучше.",
    events: "Турниры по холдему, омахе и китайскому покеру. Расписание скоро опубликуем.",
    signup: "Выбери игру в разделе «Турниры» и нажми «Записаться» — менеджер подтвердит запись.",
    tour: "Тур в Минск (21+): полный тур на неделю или тур выходного дня.",
    school: "Школа покера «Never Call» — от старта до мастерства: Ростов-на-Дону, другие города, онлайн.",
    hand: "Пришли раздачу одним сообщением: позиции, стеки, карты и действия по улицам. Можно скриншот.",
    links: "Подписывайся и будь в курсе игр и новостей! Группа, школа, канал, Instagram и GipsyTeam.",
    merch: "Свой мерч: кофты, худи и футболки с фирменными принтами. Менеджер расскажет, что есть в наличии.",
    manager: "Напиши вопрос одним сообщением — бот передаст менеджеру, ответят там же."
  };
  var botRoutes = { about: "#community", events: "#tournaments", signup: "#tournaments", tour: "#tour", school: "#school", hand: "#hands", links: "#community", merch: "#merch", manager: "#contacts" };
  function initBot() {
    var menu = $("#bot-menu");
    menu.innerHTML = D.botMenu.map(function (b) {
      return '<button type="button" data-bot="' + esc(b.key) + '"' + (b.key === "signup" ? ' class="wide"' : "") + '>' + esc(b.label) + '</button>';
    }).join("");
    menu.addEventListener("click", function (e) {
      var b = e.target.closest("[data-bot]");
      if (!b) return;
      $$("#bot-menu button").forEach(function (x) { x.classList.toggle("is-active", x === b); });
      var reply = $("#bot-reply");
      reply.hidden = false;
      reply.innerHTML = esc(botTexts[b.dataset.bot] || "") +
        '<br><a href="' + esc(botRoutes[b.dataset.bot] || "#home") + '">Показать раздел на сайте →</a> · <a href="' + esc(D.bot.url) + '" target="_blank" rel="noopener">Открыть в Telegram ↗</a>';
    });
  }

  /* ---------- Меню «три точки» в шапке ---------- */
  function initMoreMenu() {
    var menu = $("#more-menu");
    if (!menu) return;
    document.addEventListener("click", function (e) {
      if (!menu.open) return;
      if (!menu.contains(e.target) || e.target.closest(".more-menu__item[href]")) menu.open = false;
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.open) { menu.open = false; var sm = $("summary", menu); if (sm) sm.focus(); }
    });
  }

  /* ---------- Старт ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    if (Api) Api.initTelegramMiniApp();
    initRegion();
    D.stories = D.stories.filter(function (x) { return regionOk(x.region); });
    if (region === "by") D.botMenu = D.botMenu.filter(function (b) { return b.key !== "tour"; });
    if (region !== "by") D.botMenu = D.botMenu.filter(function (b) { return b.key !== "events" && b.key !== "signup"; });
    bindFallbacks(document);
    initCards();
    initTournaments();
    initStories();
    initNews();
    initArchive();
    initTourSub();
    initPartners();
    initHandsTabs();
    initRating();
    initHands();
    initBot();
    initMoreMenu();
    initRouter();
  });
})();
