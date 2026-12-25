/* ============================================================
   app.js — интерактив сайта Poker Community:
   меню, фильтр турниров, запись, сторис, галерея,
   рейтинг, разбор раздач, предпросмотр бота, кабинет.
   ============================================================ */

(function () {
  "use strict";

  var D = window.PC_DATA;
  var Cab = window.PCCabinet;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function imgUrl(file) { return D.IMG_BASE + file; }

  /* Картинка с запасным фоном: если фото не загрузилось,
     остаётся аккуратная плашка с подписью (см. .media.is-fallback). */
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

  /* ---------- Модальные окна: общая логика ---------- */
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
    if ($$(".modal").every(function (m) { return m.hidden; }) && $("#drawer").hidden) {
      document.body.classList.remove("no-scroll");
    }
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ---------- Мобильное меню ---------- */
  function initDrawer() {
    var drawer = $("#drawer");
    var burger = $("[data-burger]");
    function open() { drawer.hidden = false; burger.setAttribute("aria-expanded", "true"); document.body.classList.add("no-scroll"); }
    function close() { drawer.hidden = true; burger.setAttribute("aria-expanded", "false"); document.body.classList.remove("no-scroll"); }
    burger.addEventListener("click", open);
    $$("[data-close-drawer]").forEach(function (el) { el.addEventListener("click", close); });
    $$(".drawer__panel a[href^='#']").forEach(function (a) { a.addEventListener("click", close); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !drawer.hidden) close(); });
  }

  /* ---------- Подсветка активного пункта меню ---------- */
  function initScrollSpy() {
    var links = $$(".nav a");
    var sections = links.map(function (a) { return $(a.getAttribute("href")); }).filter(Boolean);
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id); });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach(function (s) { io.observe(s); });
  }

  /* ---------- Появление блоков ---------- */
  function initReveal() {
    var items = $$(".reveal");
    if (!("IntersectionObserver" in window)) { items.forEach(function (i) { i.classList.add("is-visible"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { threshold: 0.08 });
    items.forEach(function (i) { io.observe(i); });
  }

  /* ---------- Кабинет ---------- */
  var cabModal = null;
  function openCabinet(showRegs) {
    if (showRegs && window.PCCabinetUI) window.PCCabinetUI.showRegistrations();
    openModal(cabModal);
  }
  function initCabinet() {
    cabModal = $("#cabinet-modal");
    $$("[data-open-cabinet]").forEach(function (b) {
      b.addEventListener("click", function () { openCabinet(false); });
    });
    document.addEventListener("click", function (e) {
      if (e.target.closest("[data-close-cabinet]")) closeModal(cabModal);
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !cabModal.hidden) closeModal(cabModal); });

    function updateCount() {
      var n = Cab.getRegistrations().length;
      $$("[data-reg-count]").forEach(function (b) { b.hidden = n === 0; b.textContent = n; });
    }
    Cab.onChange(updateCount);
    updateCount();

    if (location.hash === "#cabinet") setTimeout(function () { openCabinet(false); }, 300);
  }

  /* ---------- Турниры ---------- */
  var currentFilter = "all";
  function findTournament(id) {
    return D.tournaments.filter(function (t) { return t.id === id; })[0];
  }
  function renderTournaments() {
    var grid = $("#tournament-grid");
    var list = D.tournaments.filter(function (t) { return currentFilter === "all" || t.city === currentFilter; });
    if (!list.length) { grid.innerHTML = '<p class="empty">В этом разделе пока нет анонсов.</p>'; return; }
    grid.innerHTML = list.map(function (t) {
      var reg = Cab.isRegistered(t.id);
      var dateText = t.date ? esc(t.date) : "Дата — в анонсе группы, уточнит менеджер";
      return '<article class="card t-card reveal is-visible' + (reg ? " is-registered" : "") + '">' +
        mediaHTML(t.image, t.title, t.cropBottom) +
        '<div class="t-card__body">' +
          '<div class="t-card__meta"><span class="pill pill--city">' + esc(t.cityLabel) + '</span><span class="pill">' + esc(t.game) + '</span>' +
            (t.age ? '<span class="pill pill--gold">' + esc(t.age) + '</span>' : "") + '</div>' +
          '<h3>' + esc(t.title) + '</h3>' +
          '<p>' + esc(t.text) + '</p>' +
          '<p class="t-card__date">🗓 ' + dateText + '</p>' +
          '<div class="t-card__actions">' +
            '<button class="btn ' + (reg ? "" : "btn--emerald") + ' btn-register" type="button" data-register="' + esc(t.id) + '">' + (reg ? "✓ Вы записаны" : "Записаться") + '</button>' +
            '<a class="btn btn--ghost btn--sm" href="' + esc(D.bot.url) + '" target="_blank" rel="noopener">В боте</a>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join("");
    bindFallbacks(grid);
  }

  function register(id) {
    var t = findTournament(id);
    if (!t) return;
    if (Cab.isRegistered(id)) {
      toast("Вы уже записаны: " + t.title, "Мои записи", function () { openCabinet(true); });
      return;
    }
    Cab.addRegistration({ id: t.id, title: t.title, city: t.city, cityLabel: t.cityLabel });
    toast("Записали: " + t.title + ". Подтверждение — у менеджера в @Poker_nlbot.", "Мои записи", function () { openCabinet(true); });
    // Открываем бота в новой вкладке: менеджер подтвердит запись в Telegram.
    window.open(D.bot.url, "_blank", "noopener");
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
    Cab.onChange(renderTournaments);
    renderTournaments();

    // Архив афиш
    var strip = $("#archive-strip");
    strip.innerHTML = D.images.posters.map(function (p, i) {
      return '<button class="archive__item" type="button" data-gallery="' + (i + 1) + '">' +
        mediaHTML(p.file, p.title + " · " + p.game, p.cropBottom) +
        '<b>' + esc(p.title) + '</b><small>' + esc(p.date) + ' · старт ' + esc(p.start) + ' · Минск 21+</small>' +
      '</button>';
    }).join("");
    bindFallbacks(strip);
  }

  /* ---------- Сторис ---------- */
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
    media.innerHTML = '<img src="' + esc(imgUrl(slide.image)) + '" alt="' + esc(slide.title) + '">';
    bindFallbacks(media);
    $("#story-kicker").textContent = slide.kicker;
    $("#story-title").textContent = slide.title;
    $("#story-text").textContent = slide.text;
    var link = $("#story-link");
    link.textContent = slide.link.label;
    link.href = slide.link.url;
    var internal = slide.link.url.charAt(0) === "#";
    if (internal) link.removeAttribute("target"); else link.setAttribute("target", "_blank");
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

  /* ---------- Новости ---------- */
  function initNews() {
    var months = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
    $("#news-list").innerHTML = D.news.map(function (n) {
      var d = new Date(n.date + "T12:00:00");
      var label = d.getDate() + " " + months[d.getMonth()];
      return '<li><a href="' + esc(n.url) + '" target="_blank" rel="noopener">' +
        '<span class="news__date">' + esc(label) + '</span>' +
        '<span><b>' + esc(n.title) + '</b><p>' + esc(n.text) + '</p></span>' +
      '</a></li>';
    }).join("");
  }

  /* ---------- Галерея и лайтбокс ---------- */
  var gallery = [];
  var lbIndex = 0;
  function galleryItems() {
    return [{ file: D.images.logo.file, title: "Логотип Poker «Наши Люди» Community", cropBottom: 0, logo: true }]
      .concat(D.images.posters.map(function (p) {
        return { file: p.file, title: p.title + " · " + p.game + " · " + p.date + " · Минск 21+", cropBottom: p.cropBottom };
      }))
      .concat([{ file: D.images.tourHero.file, title: "Афиша турнира комьюнити «Наши Люди» в Минске · 21+", cropBottom: D.images.tourHero.cropBottom }]);
  }
  function showLightbox() {
    var g = gallery[lbIndex];
    var m = $("#lightbox-media");
    m.classList.remove("is-fallback");
    m.setAttribute("data-fallback", g.title);
    m.style.setProperty("--crop", g.cropBottom || 0);
    m.innerHTML = '<img src="' + esc(imgUrl(g.file)) + '" alt="' + esc(g.title) + '">';
    bindFallbacks(m);
    $("#lightbox-caption").textContent = g.title + "  ·  " + (lbIndex + 1) + " / " + gallery.length;
  }
  function openLightbox(i) { lbIndex = (i + gallery.length) % gallery.length; openModal($("#lightbox")); showLightbox(); }
  function initGallery() {
    gallery = galleryItems();
    var grid = $("#gallery-grid");
    grid.innerHTML = gallery.map(function (g, i) {
      return '<button class="gallery__item" type="button" data-gallery="' + i + '" aria-label="Открыть: ' + esc(g.title) + '">' +
        mediaHTML(g.file, g.title, g.cropBottom, g.logo ? "media--logo" : "media--poster") + '</button>';
    }).join("");
    bindFallbacks(grid);
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-gallery]");
      if (b) openLightbox(Number(b.dataset.gallery));
    });
    var lb = $("#lightbox");
    $$("[data-close-lightbox]").forEach(function (el) { el.addEventListener("click", function () { closeModal(lb); }); });
    $("[data-lb-prev]").addEventListener("click", function () { lbIndex = (lbIndex - 1 + gallery.length) % gallery.length; showLightbox(); });
    $("[data-lb-next]").addEventListener("click", function () { lbIndex = (lbIndex + 1) % gallery.length; showLightbox(); });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") closeModal(lb);
      if (e.key === "ArrowRight") { lbIndex = (lbIndex + 1) % gallery.length; showLightbox(); }
      if (e.key === "ArrowLeft") { lbIndex = (lbIndex - 1 + gallery.length) % gallery.length; showLightbox(); }
    });
  }

  /* ---------- Рейтинг (демо) ---------- */
  var rating = { city: "all", q: "", sort: "points", dir: -1 };
  function renderRating() {
    var rows = D.ratingDemo.slice().sort(function (a, b) { return b.points - a.points; });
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
        if (rating.sort === b.dataset.sort) rating.dir *= -1;
        else { rating.sort = b.dataset.sort; rating.dir = b.dataset.sort === "name" || b.dataset.sort === "city" ? 1 : -1; }
        renderRating();
      });
    });
    renderRating();
  }

  /* ---------- Разбор раздач ---------- */
  function handText() {
    var f = $("#hand-form");
    var v = function (n) { return (f.elements[n].value || "").trim(); };
    var lines = ["🔍 Разбор раздачи", "Дисциплина: " + v("game")];
    if (v("position")) lines.push("Моя позиция: " + v("position"));
    if (v("stacks")) lines.push("Стеки: " + v("stacks"));
    if (v("cards")) lines.push("Мои карты: " + v("cards"));
    if (v("actions")) lines.push("Действия по улицам:\n" + v("actions"));
    if (v("question")) lines.push("Вопрос: " + v("question"));
    return lines.join("\n");
  }
  function initHands() {
    var form = $("#hand-form");
    var preview = $("#hand-preview");
    function upd() { preview.textContent = handText(); }
    form.addEventListener("input", upd);
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    upd();
    $("#hand-copy").addEventListener("click", function () {
      var text = handText();
      var status = $("#hand-status");
      function ok() { status.textContent = "Текст скопирован. Вставь его в чат с @Poker_nlbot."; }
      function fallback() {
        var ta = document.createElement("textarea");
        ta.value = text; document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); ok(); } catch (e) { status.textContent = "Скопируй текст из блока выше вручную."; }
        document.body.removeChild(ta);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fallback);
      else fallback();
    });
    $("#hand-open").addEventListener("click", function () {
      var text = handText();
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(function () {});
      $("#hand-status").textContent = "Текст скопирован — вставь его сообщением в боте @Poker_nlbot.";
    });
  }

  /* ---------- Предпросмотр бота ---------- */
  var botTexts = {
    about: "Комьюнити «Наши Люди» · Poker Community RB. Турниры по холдему, омахе и китайскому покеру, рейтинг игроков, дружеская атмосфера.",
    events: "Наши игры: техасский холдем, омаха, китайский покер и сателлиты. Расписание скоро опубликуем в группе и здесь.",
    signup: "Запись на игру: турнир, игровой вечер или «пока не знаю». Заявку подтверждает менеджер в Telegram.",
    tour: "Тур в Минск (21+): два мира за одну неделю — город и загородная база, отдельное покерное направление.",
    school: "Школа покера «Never Call» — от старта до мастерства. Ростов-на-Дону, другие города и онлайн.",
    hand: "Пришли раздачу одним сообщением: позиции, стеки, карты и действия по улицам. Можно скриншот.",
    links: "Подписывайся и будь в курсе игр и новостей! Группа, школа, канал, Instagram и GipsyTeam.",
    merch: "Свой мерч: кофты, худи и футболки с фирменными принтами. Менеджер расскажет, что есть в наличии.",
    manager: "Напиши вопрос одним сообщением — бот передаст менеджеру, ответят там же."
  };
  function initBot() {
    var menu = $("#bot-menu");
    menu.innerHTML = D.botMenu.map(function (b) {
      return '<button type="button" data-bot="' + esc(b.key) + '" data-anchor="' + esc(b.anchor) + '"' + (b.key === "signup" ? ' class="wide"' : "") + '>' + esc(b.label) + '</button>';
    }).join("");
    menu.addEventListener("click", function (e) {
      var b = e.target.closest("[data-bot]");
      if (!b) return;
      $$("#bot-menu button").forEach(function (x) { x.classList.toggle("is-active", x === b); });
      var reply = $("#bot-reply");
      reply.hidden = false;
      reply.innerHTML = esc(botTexts[b.dataset.bot] || "") +
        '<br><a href="' + esc(b.dataset.anchor) + '">Показать раздел на сайте ↓</a> · <a href="' + esc(D.bot.url) + '" target="_blank" rel="noopener">Открыть в Telegram ↗</a>';
    });
  }

  /* ---------- Старт ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    bindFallbacks(document);
    initDrawer();
    initScrollSpy();
    initCabinet();
    initTournaments();
    initStories();
    initNews();
    initGallery();
    initRating();
    initHands();
    initBot();
    initReveal();
  });
})();
