/* Quack Bear Studio – shared header/footer, language switch and lightbox.
   To translate any element, give it a data-fr="..." attribute holding the French text;
   its normal content is the English text. */
(function () {
  var EMAIL = "quackbearstudio@gmail.com";
  var NAV = [
    { href: "index.html", id: "home", en: "Home", fr: "Accueil" },
    { href: "about.html", id: "about", en: "About", fr: "À propos" },
    { href: "contact.html", id: "contact", en: "Contact", fr: "Contact" }
  ];
  var KEY = "qbs-lang";

  function esc(s) { return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;"); }

  function buildHeader() {
    var cur = document.body.getAttribute("data-nav") || "";
    var links = NAV.map(function (n) {
      var active = (n.id === cur || (cur === "games" || cur === "apps") && n.id === "home") ? " active" : "";
      return '<a class="' + active.trim() + '" href="' + n.href + '" data-fr="' + esc(n.fr) + '">' + n.en + "</a>";
    }).join("");
    return '<header class="site-header"><div class="wrap">' +
      '<a class="brand" href="index.html"><img src="assets/img/logo.png" alt=""><span>Quack Bear Studio</span></a>' +
      '<nav class="nav" id="nav" aria-label="Main" data-fr-aria="Navigation principale">' + links + "</nav>" +
      '<div class="lang" role="group" aria-label="Language">' +
      '<button type="button" data-lang="en" aria-label="English">EN</button>' +
      '<button type="button" data-lang="fr" aria-label="Français">FR</button></div>' +
      '<button class="menu-btn" id="menu-btn" type="button" aria-label="Menu" aria-expanded="false">☰</button>' +
      "</div></header>";
  }

  function buildFooter() {
    return '<footer class="site-footer"><div class="wrap">' +
      '<p>© <span id="yr"></span> Quack Bear Studio</p>' +
      '<p><span data-fr="Nous joindre :">Contact us:</span> <a href="mailto:' + EMAIL + '">' + EMAIL + "</a></p></div></footer>" +
      '<div class="lightbox" id="lightbox"><img alt=""></div>';
  }

  function getLang() {
    var q = new URLSearchParams(location.search).get("lang");
    if (q === "fr" || q === "en") { try { localStorage.setItem(KEY, q); } catch (e) {} return q; }
    try { var s = localStorage.getItem(KEY); if (s === "fr" || s === "en") return s; } catch (e) {}
    return (navigator.language || "en").toLowerCase().indexOf("fr") === 0 ? "fr" : "en";
  }

  function apply(lang) {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-fr]").forEach(function (el) {
      if (!el.hasAttribute("data-en")) el.setAttribute("data-en", el.innerHTML);
      var v = lang === "fr" ? el.getAttribute("data-fr") : el.getAttribute("data-en");
      if (el.tagName === "TITLE") el.textContent = v; else el.innerHTML = v;
    });
    document.querySelectorAll("[data-fr-alt]").forEach(function (el) {
      if (!el.hasAttribute("data-en-alt")) el.setAttribute("data-en-alt", el.getAttribute("alt") || "");
      el.setAttribute("alt", lang === "fr" ? el.getAttribute("data-fr-alt") : el.getAttribute("data-en-alt"));
    });
    document.querySelectorAll("[data-fr-aria]").forEach(function (el) {
      if (!el.hasAttribute("data-en-aria")) el.setAttribute("data-en-aria", el.getAttribute("aria-label") || "");
      el.setAttribute("aria-label", lang === "fr" ? el.getAttribute("data-fr-aria") : el.getAttribute("data-en-aria"));
    });
    document.querySelectorAll(".lang button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-lang") === lang ? "true" : "false");
    });
    try { localStorage.setItem(KEY, lang); } catch (e) {}
  }

  function init() {
    document.getElementById("site-header").outerHTML = buildHeader();
    document.getElementById("site-footer").outerHTML = buildFooter();
    document.getElementById("yr").textContent = new Date().getFullYear();

    document.querySelectorAll(".lang button").forEach(function (b) {
      b.addEventListener("click", function () { apply(b.getAttribute("data-lang")); });
    });
    var mb = document.getElementById("menu-btn"), nav = document.getElementById("nav");
    mb.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      mb.setAttribute("aria-expanded", open ? "true" : "false");
    });

    var lb = document.getElementById("lightbox"), lbi = lb.querySelector("img");
    document.querySelectorAll(".gallery img").forEach(function (img) {
      img.addEventListener("click", function () { lbi.src = img.src; lbi.alt = img.alt; lb.classList.add("open"); });
    });
    lb.addEventListener("click", function () { lb.classList.remove("open"); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") lb.classList.remove("open"); });

    apply(getLang());
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
