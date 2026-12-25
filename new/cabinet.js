/* ============================================================
   cabinet.js — прототип личного кабинета игрока.
   Сейчас работает ДЕМО-режим: профиль и записи хранятся
   в localStorage браузера (никуда не отправляются).
   Для боевого режима заполните CONFIG ниже значениями
   TODO_KEY_* (см. cabinet.md). Секреты (токен бота,
   service_role) во фронтенд класть НЕЛЬЗЯ.
   ============================================================ */

(function () {
  "use strict";

  /* ---------- Настройки подключения ---------- */
  var CONFIG = {
    // Имя бота для Telegram Login Widget (без @). Домен сайта нужно
    // привязать к боту командой /setdomain у @BotFather.
    telegramBotUsername: "TODO_KEY_TELEGRAM_BOT_USERNAME",
    // Проект Supabase: URL и публичный anon-ключ (anon-ключ публичный,
    // доступ ограничивают политики RLS).
    supabaseUrl: "TODO_KEY_SUPABASE_URL",
    supabaseAnonKey: "TODO_KEY_SUPABASE_ANON_KEY"
  };

  var KEY_PROFILE = "pc_profile_v1";
  var KEY_REGS = "pc_registrations_v1";

  function isPlaceholder(v) { return !v || /^TODO_KEY_/.test(v); }
  function liveReady() {
    return !isPlaceholder(CONFIG.telegramBotUsername) &&
           !isPlaceholder(CONFIG.supabaseUrl) &&
           !isPlaceholder(CONFIG.supabaseAnonKey);
  }

  /* ---------- Хранилище ---------- */
  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* приватный режим */ }
  }

  var listeners = [];
  function emit() { listeners.forEach(function (fn) { try { fn(); } catch (e) { console.error(e); } }); }

  var Store = {
    config: CONFIG,
    isLive: liveReady,
    getProfile: function () { return read(KEY_PROFILE, null); },
    saveProfile: function (p) {
      var prev = read(KEY_PROFILE, {}) || {};
      var next = Object.assign({}, prev, p, { updatedAt: new Date().toISOString() });
      if (!next.createdAt) next.createdAt = new Date().toISOString();
      write(KEY_PROFILE, next);
      emit();
      return next;
    },
    logout: function () {
      try { localStorage.removeItem(KEY_PROFILE); } catch (e) {}
      emit();
    },
    getRegistrations: function () { return read(KEY_REGS, []); },
    isRegistered: function (id) {
      return this.getRegistrations().some(function (r) { return r.id === id; });
    },
    addRegistration: function (item) {
      var list = this.getRegistrations();
      if (list.some(function (r) { return r.id === item.id; })) return false;
      list.push(Object.assign({}, item, { registeredAt: new Date().toISOString() }));
      write(KEY_REGS, list);
      emit();
      return true;
    },
    removeRegistration: function (id) {
      write(KEY_REGS, this.getRegistrations().filter(function (r) { return r.id !== id; }));
      emit();
    },
    onChange: function (fn) { listeners.push(fn); }
  };
  window.PCCabinet = Store;

  /* ---------- Отрисовка окна кабинета ---------- */
  var root = null;
  var view = "profile"; // profile | regs
  var authTab = "login"; // login | register

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function normNick(v) {
    v = String(v || "").trim().replace(/^https?:\/\/t\.me\//i, "").replace(/^@+/, "");
    return v ? "@" + v : "";
  }
  function fmtDate(iso) {
    try { return new Date(iso).toLocaleDateString("ru-RU", { day: "numeric", month: "long" }); }
    catch (e) { return ""; }
  }

  function modeBadge() {
    return Store.isLive()
      ? '<span class="mode-pill mode-pill--live">Подключено: Telegram + Supabase</span>'
      : '<span class="mode-pill">Демо-режим · данные хранятся только в этом браузере</span>';
  }

  function telegramBlock() {
    var ready = !isPlaceholder(CONFIG.telegramBotUsername);
    return '<div class="tg-login">' +
      '<b>Вход через Telegram</b>' +
      (ready
        ? '<div id="tg-widget"></div>'
        : '<span class="tg-placeholder">Войти через Telegram</span>' +
          '<p class="note">Кнопка Telegram Login Widget появится здесь, когда в <code>cabinet.js</code> вместо <code>TODO_KEY_TELEGRAM_BOT_USERNAME</code> будет указано имя бота. Инструкция — в cabinet.md.</p>') +
      '</div>';
  }

  function renderAuth() {
    root.innerHTML =
      '<p>' + modeBadge() + '</p>' +
      '<div class="cab-tabs" role="tablist">' +
        '<button type="button" data-auth-tab="login" class="' + (authTab === "login" ? "is-active" : "") + '">Вход</button>' +
        '<button type="button" data-auth-tab="register" class="' + (authTab === "register" ? "is-active" : "") + '">Регистрация</button>' +
      '</div>' +
      '<form class="cab-form" id="cab-auth-form" novalidate>' +
        (authTab === "register"
          ? '<label>Имя<input name="name" type="text" maxlength="60" placeholder="Как к тебе обращаться" required></label>'
          : "") +
        '<label>Ник в Telegram<input name="telegram" type="text" maxlength="40" placeholder="@username" required></label>' +
        '<label>Город<select name="city"><option>Минск</option><option>Ростов-на-Дону</option><option>Другой город</option></select></label>' +
        (authTab === "register"
          ? '<label>Направление в школе Never Call<select name="track">' +
              '<option>Пока не учусь</option><option>Ростов-на-Дону · живые занятия</option>' +
              '<option>Занятие в моём городе</option><option>Онлайн-тренер</option></select></label>' +
            '<label class="check"><input type="checkbox" name="age"><span>Подтверждаю возраст: спортивный покер в России — с 18 лет, игры в клубах Минска и тур в Минск — с 21 года.</span></label>'
          : "") +
        '<p class="note" id="cab-auth-error" role="alert"></p>' +
        '<button class="btn btn--gold" type="submit">' + (authTab === "register" ? "Зарегистрироваться" : "Войти") + '</button>' +
        '<p class="note">Пароль не нужен: в демо-режиме профиль сохраняется в браузере, в боевом — вход подтверждает Telegram.</p>' +
      '</form>' +
      telegramBlock() +
      regsPreview();
    mountTelegramWidget();
  }

  function regsPreview() {
    var regs = Store.getRegistrations();
    if (!regs.length) return "";
    return '<div class="cab-note">У тебя уже есть записи: ' + regs.length + '. Войди или зарегистрируйся, чтобы управлять ими в профиле.</div>';
  }

  function renderProfile(p) {
    var regs = Store.getRegistrations();
    root.innerHTML =
      '<p>' + modeBadge() + '</p>' +
      '<div class="cab-user">' +
        '<div class="avatar">' + esc((p.name || p.telegram || "?").replace("@", "").charAt(0).toUpperCase()) + '</div>' +
        '<div><b>' + esc(p.name || "Игрок") + '</b><small>' + esc(p.telegram || "") + (p.city ? " · " + esc(p.city) : "") + '</small></div>' +
        '<button class="btn btn--ghost btn--sm" type="button" data-cab-logout>Выйти</button>' +
      '</div>' +
      '<div class="cab-tabs" role="tablist">' +
        '<button type="button" data-cab-view="profile" class="' + (view === "profile" ? "is-active" : "") + '">Профиль</button>' +
        '<button type="button" data-cab-view="regs" class="' + (view === "regs" ? "is-active" : "") + '">Мои записи (' + regs.length + ')</button>' +
      '</div>' +
      (view === "profile" ? profileForm(p) : regsList(regs));
  }

  function profileForm(p) {
    var tracks = ["Пока не учусь", "Ростов-на-Дону · живые занятия", "Занятие в моём городе", "Онлайн-тренер"];
    var cities = ["Минск", "Ростов-на-Дону", "Другой город"];
    function opts(arr, cur) {
      return arr.map(function (x) { return '<option' + (x === cur ? " selected" : "") + '>' + esc(x) + '</option>'; }).join("");
    }
    return '<form class="cab-form" id="cab-profile-form">' +
      '<label>Имя<input name="name" type="text" maxlength="60" value="' + esc(p.name || "") + '"></label>' +
      '<label>Ник в Telegram<input name="telegram" type="text" maxlength="40" value="' + esc(p.telegram || "") + '"></label>' +
      '<div class="form-row">' +
        '<label>Город<select name="city">' + opts(cities, p.city) + '</select></label>' +
        '<label>Школа Never Call<select name="track">' + opts(tracks, p.track) + '</select></label>' +
      '</div>' +
      '<label>О себе<input name="about" type="text" maxlength="140" value="' + esc(p.about || "") + '" placeholder="Любимая дисциплина, опыт…"></label>' +
      '<div class="hand-form__actions"><button class="btn btn--emerald" type="submit">Сохранить профиль</button></div>' +
      '<p class="note" id="cab-profile-status" role="status"></p>' +
    '</form>';
  }

  function regsList(regs) {
    if (!regs.length) {
      return '<div class="cab-empty">Записей пока нет. Нажми «Записаться» у любого турнира или занятия в разделе «Турниры» — запись появится здесь.<br><br><a class="btn btn--outline btn--sm" href="#tournaments" data-goto-calendar>К турнирам</a></div>';
    }
    return '<ul class="reg-list">' + regs.map(function (r) {
      return '<li class="reg-item">' +
        '<span class="reg-item__icon" aria-hidden="true">' + (r.city === "school" ? "<svg class='ico' viewBox='0 0 24 24' aria-hidden='true'><path d='M2 9l10-5 10 5-10 5z'/><path d='M6 11v5c3 2 9 2 12 0v-5'/></svg>" : "♠") + '</span>' +
        '<div><b>' + esc(r.title) + '</b><small>' + esc(r.cityLabel || "") + ' · записан ' + esc(fmtDate(r.registeredAt)) + ' · ждёт подтверждения менеджера</small></div>' +
        '<button class="btn btn--danger" type="button" data-cancel-reg="' + esc(r.id) + '">Отменить</button>' +
      '</li>';
    }).join("") + '</ul>' +
    '<p class="note" style="margin-top:12px">Чтобы подтвердить запись, напиши менеджеру в <a href="https://t.me/Poker_nlbot" target="_blank" rel="noopener">@Poker_nlbot</a>.</p>';
  }

  function render() {
    if (!root) return;
    var p = Store.getProfile();
    if (p) renderProfile(p); else renderAuth();
  }

  /* ---------- Telegram Login Widget (подключается, когда задано имя бота) ---------- */
  window.onTelegramAuth = function (user) {
    // В боевом режиме данные user (id, hash, auth_date) отправляются
    // в Edge Function Supabase, которая проверяет подпись токеном бота.
    // Здесь — локальный прототип: сохраняем профиль из данных Telegram.
    var name = [user.first_name, user.last_name].filter(Boolean).join(" ");
    Store.saveProfile({ name: name, telegram: user.username ? "@" + user.username : "", telegramId: user.id, provider: "telegram" });
    if (window.PCToast) window.PCToast("Вход через Telegram выполнен");
  };

  function mountTelegramWidget() {
    if (isPlaceholder(CONFIG.telegramBotUsername)) return;
    var box = document.getElementById("tg-widget");
    if (!box) return;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://telegram.org/js/telegram-widget.js?22";
    s.setAttribute("data-telegram-login", CONFIG.telegramBotUsername);
    s.setAttribute("data-size", "large");
    s.setAttribute("data-radius", "20");
    s.setAttribute("data-onauth", "onTelegramAuth(user)");
    s.setAttribute("data-request-access", "write");
    box.appendChild(s);
  }

  /* ---------- События ---------- */
  function onClick(e) {
    var t = e.target.closest("button, a");
    if (!t || !root.contains(t)) return;
    if (t.dataset.authTab) { authTab = t.dataset.authTab; render(); }
    if (t.dataset.cabView) { view = t.dataset.cabView; render(); }
    if (t.hasAttribute("data-cab-logout")) { Store.logout(); view = "profile"; render(); }
    if (t.dataset.cancelReg) {
      Store.removeRegistration(t.dataset.cancelReg);
      if (window.PCToast) window.PCToast("Запись отменена");
    }
  }

  function onSubmit(e) {
    var form = e.target;
    if (form.id === "cab-auth-form") {
      e.preventDefault();
      var fd = new FormData(form);
      var nick = normNick(fd.get("telegram"));
      var err = document.getElementById("cab-auth-error");
      if (!nick || nick.length < 4) { err.textContent = "Укажи ник в Telegram, например @username."; return; }
      if (authTab === "register") {
        var name = String(fd.get("name") || "").trim();
        if (!name) { err.textContent = "Укажи имя."; return; }
        if (!fd.get("age")) { err.textContent = "Подтверди возраст участия."; return; }
        Store.saveProfile({ name: name, telegram: nick, city: fd.get("city"), track: fd.get("track"), provider: "demo" });
        if (window.PCToast) window.PCToast("Профиль создан");
      } else {
        var prev = Store.getProfile();
        Store.saveProfile({ name: (prev && prev.name) || nick, telegram: nick, city: fd.get("city"), provider: "demo" });
        if (window.PCToast) window.PCToast("С возвращением!");
      }
    }
    if (form.id === "cab-profile-form") {
      e.preventDefault();
      var f = new FormData(form);
      Store.saveProfile({
        name: String(f.get("name") || "").trim(),
        telegram: normNick(f.get("telegram")),
        city: f.get("city"), track: f.get("track"),
        about: String(f.get("about") || "").trim()
      });
      var st = document.getElementById("cab-profile-status");
      if (st) st.textContent = "Сохранено ✓";
      if (window.PCToast) window.PCToast("Профиль сохранён");
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    root = document.getElementById("cabinet-root");
    if (!root) return;
    root.addEventListener("click", onClick);
    root.addEventListener("submit", onSubmit);
    Store.onChange(render);
    render();
  });

  window.PCCabinetUI = {
    showRegistrations: function () { view = "regs"; render(); },
    refresh: render
  };
})();
