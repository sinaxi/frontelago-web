(function () {
  var STORAGE_KEY = "frontelago_cookie_consent";
  var GA_ID = "G-F4CVY4TERN";

  function readChoice() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (err) {
      return null;
    }
  }

  function writeChoice(value) {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch (err) {}
  }

  function loadAnalytics() {
    if (window.__frontelagoGaLoaded) return;
    window.__frontelagoGaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID);
    var script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(script);
  }

  function clearAnalyticsCookies() {
    var cookies = document.cookie ? document.cookie.split(";") : [];
    cookies.forEach(function (entry) {
      var name = entry.split("=")[0].trim();
      if (name === "_ga" || name.indexOf("_ga_") === 0 || name === "_gid") {
        document.cookie = name + "=; Max-Age=0; path=/";
        var host = location.hostname.replace(/^www\./, "");
        document.cookie = name + "=; Max-Age=0; path=/; domain=." + host;
      }
    });
  }

  function banner() {
    return document.querySelector("[data-cookie-banner]");
  }

  function showBanner() {
    var el = banner();
    if (el) el.classList.add("is-visible");
  }

  function hideBanner() {
    var el = banner();
    if (el) el.classList.remove("is-visible");
  }

  function ensureBanner() {
    if (banner()) return;
    var wrap = document.createElement("div");
    wrap.className = "cookie-banner";
    wrap.setAttribute("data-cookie-banner", "");
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-labelledby", "cookie-banner-title");
    wrap.setAttribute("aria-describedby", "cookie-banner-text");
    wrap.innerHTML =
      '<p class="cookie-banner__title" id="cookie-banner-title">Cookie</p>' +
      '<p class="cookie-banner__text" id="cookie-banner-text">Usiamo cookie tecnici e, solo se accetti, Google Analytics per statistiche di visita. Puoi accettare o rifiutare con la stessa facilità. Dettagli nella <a href="/cookies">pagina Cookie</a>.</p>' +
      '<div class="cookie-banner__actions">' +
      '<button type="button" class="cookie-banner__btn" data-cookie-reject>Rifiuta</button>' +
      '<button type="button" class="cookie-banner__btn" data-cookie-accept>Accetta</button>' +
      "</div>";
    document.body.appendChild(wrap);

    wrap.querySelector("[data-cookie-accept]").addEventListener("click", function () {
      writeChoice("accepted");
      hideBanner();
      loadAnalytics();
    });
    wrap.querySelector("[data-cookie-reject]").addEventListener("click", function () {
      var hadAnalytics = !!window.__frontelagoGaLoaded;
      writeChoice("rejected");
      hideBanner();
      clearAnalyticsCookies();
      if (hadAnalytics) window.location.reload();
    });
  }

  function openPreferences() {
    ensureBanner();
    showBanner();
  }

  document.addEventListener("click", function (event) {
    var trigger = event.target.closest("[data-cookie-preferences]");
    if (!trigger) return;
    event.preventDefault();
    openPreferences();
  });

  function start() {
    ensureBanner();
    var choice = readChoice();
    if (choice === "accepted") {
      loadAnalytics();
      return;
    }
    if (choice !== "rejected") showBanner();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
