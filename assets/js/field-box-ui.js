/* Field-Box shared UI behaviour: day/night theme + 中文/EN language.
   Load in <head> without defer, before field-box-ui.css, so the saved
   theme applies before first paint. All tools share win-hs.github.io,
   so one saved choice follows the visitor across every app.

   Page markup:
     <span class="fb-theme" role="group" aria-label="Theme">
       <button type="button" data-fb-theme="light"></button>
       <button type="button" data-fb-theme="dark"></button>
     </span>
     <span class="fb-lang">
       <button type="button" data-fb-lang="zh">中文</button>
       <button type="button" data-fb-lang="en">EN</button>
     </span>
   Translatable text:
     <span data-i18n-zh="轉換" data-i18n-en="Convert">轉換</span>
     data-i18n-html-zh / -en   for text containing markup
     data-i18n-title-zh / -en, data-i18n-placeholder-zh / -en for attributes
     <html data-fb-title-zh="…" data-fb-title-en="…" data-fb-desc-zh="…" data-fb-desc-en="…">
   Dynamic strings: listen for the "fb:langchange" event (detail.lang),
   or read window.FieldBoxUI.lang / .theme. */
(function () {
  "use strict";
  if (window.FieldBoxUI) return;

  var THEME_KEY = "fieldbox-theme";
  var LANG_KEY = "fieldbox-lang";

  function stored(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* private mode */ }
  }

  var theme = stored(THEME_KEY);
  if (theme !== "light" && theme !== "dark") {
    theme = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark" : "light";
  }
  var lang = stored(LANG_KEY);
  if (lang !== "zh" && lang !== "en") {
    lang = (navigator.language || "").toLowerCase().indexOf("zh") === 0 ? "zh" : "en";
  }

  var MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.39 5.39 0 0 1-4.4 2.26 5.4 5.4 0 0 1-5.4-5.4c0-1.81.89-3.42 2.26-4.4C12.92 3.04 12.46 3 12 3z"/></svg>';
  var SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.76 4.84l-1.8-1.79-1.41 1.41 1.79 1.79 1.42-1.41zM4 10.5H1v2h3v-2zm9-9.95h-2V3.5h2V.55zm7.45 3.91l-1.41-1.41-1.79 1.79 1.41 1.41 1.79-1.79zm-3.21 13.7l1.79 1.79 1.41-1.41-1.8-1.79-1.4 1.41zM20 10.5v2h3v-2h-3zm-8-5c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zm-1 12.95h2V21.5h-2v-3.05zm-7.45-3.91l1.41 1.41 1.79-1.8-1.41-1.41-1.79 1.8z"/></svg>';
  var EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';

  function applyTheme() {
    document.documentElement.setAttribute("data-fb-theme", theme);
    document.querySelectorAll("button[data-fb-theme]").forEach(function (btn) {
      var value = btn.getAttribute("data-fb-theme");
      btn.innerHTML = value === "dark" ? MOON : SUN;
      btn.classList.toggle("on", value === theme);
      btn.setAttribute("aria-pressed", value === theme ? "true" : "false");
      var label = value === "dark"
        ? (lang === "zh" ? "夜間模式" : "Dark mode")
        : (lang === "zh" ? "日間模式" : "Light mode");
      btn.setAttribute("aria-label", label);
      btn.title = label;
    });
  }

  function applyLang() {
    document.documentElement.lang = lang === "zh" ? "zh-TW" : "en";
    var title = document.documentElement.getAttribute("data-fb-title-" + lang);
    if (title) document.title = title;
    var desc = document.documentElement.getAttribute("data-fb-desc-" + lang);
    var metaDesc = document.querySelector('meta[name="description"]');
    if (desc && metaDesc) metaDesc.setAttribute("content", desc);
    document.querySelectorAll("[data-i18n-" + lang + "]").forEach(function (el) {
      el.textContent = el.getAttribute("data-i18n-" + lang);
    });
    document.querySelectorAll("[data-i18n-html-" + lang + "]").forEach(function (el) {
      el.innerHTML = el.getAttribute("data-i18n-html-" + lang);
    });
    ["title", "placeholder"].forEach(function (attr) {
      document.querySelectorAll("[data-i18n-" + attr + "-" + lang + "]").forEach(function (el) {
        el.setAttribute(attr, el.getAttribute("data-i18n-" + attr + "-" + lang));
      });
    });
    document.querySelectorAll("[data-fb-lang]").forEach(function (btn) {
      btn.classList.toggle("on", btn.getAttribute("data-fb-lang") === lang);
      btn.setAttribute("aria-pressed", btn.getAttribute("data-fb-lang") === lang ? "true" : "false");
    });
    applyTheme(); // refresh the toggle's bilingual label
    document.dispatchEvent(new CustomEvent("fb:langchange", { detail: { lang: lang } }));
  }

  function setTheme(next) {
    theme = next === "dark" ? "dark" : "light";
    store(THEME_KEY, theme);
    applyTheme();
    document.dispatchEvent(new CustomEvent("fb:themechange", { detail: { theme: theme } }));
  }
  function setLang(next) {
    lang = next === "en" ? "en" : "zh";
    store(LANG_KEY, lang);
    applyLang();
  }

  // Apply before first paint (this script runs in <head>).
  document.documentElement.setAttribute("data-fb-theme", theme);
  document.documentElement.lang = lang === "zh" ? "zh-TW" : "en";

  window.FieldBoxUI = {
    get theme() { return theme; },
    get lang() { return lang; },
    setTheme: setTheme,
    setLang: setLang,
    t: function (zh, en) { return lang === "zh" ? zh : en; }
  };

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("button[data-fb-theme]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setTheme(btn.getAttribute("data-fb-theme"));
      });
    });
    document.querySelectorAll("[data-fb-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setLang(btn.getAttribute("data-fb-lang"));
      });
    });
    document.querySelectorAll(".visit-chip").forEach(function (chip) {
      if (!chip.querySelector("svg")) chip.insertAdjacentHTML("afterbegin", EYE);
    });
    applyLang();
  });
})();
