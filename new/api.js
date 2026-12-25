/* ============================================================
   api.js — слой данных сайта Poker Community (без сборки).

   Зачем: весь сайт берёт данные только через window.PCApi.
   Сегодня (MODE: "static") данные лежат в data.js и localStorage —
   сайт работает на GitHub Pages за 0 ₽. Завтра достаточно
   переключить MODE на "supabase" и вписать публичные ключи
   TODO_KEY_SUPABASE_URL / TODO_KEY_SUPABASE_ANON_KEY — интерфейс
   менять не нужно.

   Методы:
     getSectionData(name)   — любой раздел из data.js (stories, links, botMenu…)
     getTournaments(filter) — форматы игр/занятий (all | rostov | minsk | school)
     getArchive(game)       — афиши прошедших турниров
     getRating(opts)        — рейтинг игроков (демо, пока нет таблицы)
     getNews(page, size)    — новости канала постранично
     getUserProfile()       — профиль игрока
     toggleRegistration(id) — записаться / отменить запись
     paginate(items, page, pageSize) — помощник постраничного вывода
     lazyImages(ctx)        — loading="lazy" + decoding="async" для картинок
     initTelegramMiniApp()  — совместимость с Telegram Mini App
   Кэш: ответы хранятся в памяти и в sessionStorage (TTL ниже).
   ============================================================ */

(function () {
  "use strict";

  var CONFIG = {
    MODE: "static", // "static" | "supabase"
    supabaseUrl: "TODO_KEY_SUPABASE_URL",
    supabaseAnonKey: "TODO_KEY_SUPABASE_ANON_KEY",
    cacheTTLms: 5 * 60 * 1000,
    newsPageSize: 3
  };

  var D = window.PC_DATA || {};
  var Cab = window.PCCabinet;

  function isPlaceholder(v) { return !v || /^TODO_KEY_/.test(v); }
  function supabaseReady() {
    return CONFIG.MODE === "supabase" && !isPlaceholder(CONFIG.supabaseUrl) && !isPlaceholder(CONFIG.supabaseAnonKey);
  }

  /* ---------- Кэш ---------- */
  var mem = {};
  function cacheGet(key) {
    var hit = mem[key];
    if (!hit) {
      try { hit = JSON.parse(sessionStorage.getItem("pc_cache_" + key) || "null"); } catch (e) { hit = null; }
      if (hit) mem[key] = hit;
    }
    if (hit && Date.now() - hit.t < CONFIG.cacheTTLms) return hit.v;
    return undefined;
  }
  function cacheSet(key, v) {
    mem[key] = { t: Date.now(), v: v };
    try { sessionStorage.setItem("pc_cache_" + key, JSON.stringify(mem[key])); } catch (e) { /* приватный режим */ }
    return v;
  }
  function cacheClear(prefix) {
    Object.keys(mem).forEach(function (k) { if (!prefix || k.indexOf(prefix) === 0) delete mem[k]; });
    try {
      Object.keys(sessionStorage).forEach(function (k) {
        if (k.indexOf("pc_cache_") === 0 && (!prefix || k.indexOf("pc_cache_" + prefix) === 0)) sessionStorage.removeItem(k);
      });
    } catch (e) {}
  }
  function cached(key, loader) {
    var hit = cacheGet(key);
    if (hit !== undefined) return Promise.resolve(hit);
    return Promise.resolve().then(loader).then(function (v) { return cacheSet(key, v); });
  }

  /* ---------- Адаптер Supabase (REST PostgREST, без SDK) ----------
     Таблицы (см. cabinet.md): tournaments, archive, rating, news,
     profiles, registrations. Доступ ограничивают политики RLS. */
  function sbSelect(table, query) {
    var url = CONFIG.supabaseUrl.replace(/\/$/, "") + "/rest/v1/" + table + (query ? "?" + query : "");
    return fetch(url, {
      headers: { apikey: CONFIG.supabaseAnonKey, Authorization: "Bearer " + CONFIG.supabaseAnonKey }
    }).then(function (r) {
      if (!r.ok) throw new Error("Supabase " + table + ": HTTP " + r.status);
      return r.json();
    });
  }
  /* Если Supabase недоступен — тихо возвращаемся к статичным данным. */
  function withFallback(remote, local) {
    if (!supabaseReady()) return Promise.resolve().then(local);
    return Promise.resolve().then(remote).catch(function (e) {
      console.warn("[PCApi] Supabase недоступен, используем статичные данные:", e.message);
      return local();
    });
  }

  /* ---------- Помощники ---------- */
  function paginate(items, page, pageSize) {
    items = items || [];
    pageSize = Math.max(1, pageSize || 10);
    var pages = Math.max(1, Math.ceil(items.length / pageSize));
    page = Math.min(Math.max(1, page || 1), pages);
    var start = (page - 1) * pageSize;
    return {
      items: items.slice(start, start + pageSize),
      page: page, pageSize: pageSize, pages: pages, total: items.length,
      hasMore: page < pages
    };
  }

  function lazyImages(ctx) {
    Array.prototype.forEach.call((ctx || document).querySelectorAll("img"), function (img) {
      if (!img.hasAttribute("loading") && !img.hasAttribute("fetchpriority")) img.setAttribute("loading", "lazy");
      img.setAttribute("decoding", "async");
    });
  }

  /* ---------- Публичные методы ---------- */
  var Api = {
    config: CONFIG,
    mode: function () { return supabaseReady() ? "supabase" : "static"; },
    paginate: paginate,
    lazyImages: lazyImages,
    clearCache: cacheClear,

    getSectionData: function (name) {
      return cached("section_" + name, function () { return D[name]; });
    },

    getTournaments: function (filter) {
      filter = filter || "all";
      return cached("tournaments_" + filter, function () {
        return withFallback(
          function () { return sbSelect("tournaments", "select=*&order=sort.asc" + (filter !== "all" ? "&city=eq." + encodeURIComponent(filter) : "")); },
          function () { return (D.tournaments || []).filter(function (t) { return filter === "all" || t.city === filter; }); }
        );
      });
    },

    getArchive: function (game) {
      game = game || "all";
      return cached("archive_" + game, function () {
        return withFallback(
          function () { return sbSelect("archive", "select=*&order=sort.asc" + (game !== "all" ? "&game=eq." + encodeURIComponent(game) : "")); },
          function () { return (D.archive || []).filter(function (p) { return game === "all" || p.game === game; }); }
        );
      });
    },

    getRating: function () {
      return cached("rating", function () {
        return withFallback(
          function () { return sbSelect("rating", "select=*"); },
          function () { return (D.ratingDemo || []).slice(); }
        );
      });
    },

    getNews: function (page, size) {
      return cached("news", function () {
        return withFallback(
          function () { return sbSelect("news", "select=*&order=date.desc"); },
          function () { return (D.news || []).slice(); }
        );
      }).then(function (all) { return paginate(all, page || 1, size || CONFIG.newsPageSize); });
    },

    getUserProfile: function () {
      return Promise.resolve(Cab ? Cab.getProfile() : null);
    },

    getRegistrations: function () {
      return Promise.resolve(Cab ? Cab.getRegistrations() : []);
    },

    /* Переключает запись. Возвращает { registered: true|false, item }. */
    toggleRegistration: function (id) {
      var item = (D.tournaments || []).filter(function (t) { return t.id === id; })[0];
      if (!item || !Cab) return Promise.resolve({ registered: false, item: null });
      var registered;
      if (Cab.isRegistered(id)) { Cab.removeRegistration(id); registered = false; }
      else { Cab.addRegistration({ id: item.id, title: item.title, city: item.city, cityLabel: item.cityLabel }); registered = true; }
      cacheClear("regs");
      // В режиме supabase запись дополнительно уходит в таблицу registrations
      // через Edge Function (после проверки Telegram-подписи) — см. cabinet.md.
      return Promise.resolve({ registered: registered, item: item });
    },

    /* ---------- Telegram Mini App ----------
       Если сайт открыт внутри Telegram (кнопка Web App у @Poker_nlbot),
       подстраиваем высоту и цвета. Скрипт Telegram подгружается только
       когда страница действительно открыта в Telegram. */
    initTelegramMiniApp: function () {
      var inTg = /tgWebAppData|tgWebAppVersion/.test(location.hash + location.search) ||
                 !!(window.TelegramWebviewProxy) || /Telegram/i.test(navigator.userAgent) && /tgWebApp/.test(location.href);
      document.documentElement.classList.toggle("in-telegram", !!inTg);
      if (!inTg) return;
      var s = document.createElement("script");
      s.src = "https://telegram.org/js/telegram-web-app.js";
      s.async = true;
      s.onload = function () {
        var tg = window.Telegram && window.Telegram.WebApp;
        if (!tg) return;
        try {
          tg.ready(); tg.expand();
          if (tg.setHeaderColor) tg.setHeaderColor("#16181D");
          if (tg.setBackgroundColor) tg.setBackgroundColor("#16181D");
          var h = tg.viewportStableHeight || tg.viewportHeight;
          if (h) document.documentElement.style.setProperty("--tg-vh", h + "px");
        } catch (e) {}
      };
      document.head.appendChild(s);
    }
  };

  window.PCApi = Api;
})();
