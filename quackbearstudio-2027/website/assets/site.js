/* Draws every page from content.js. You should not need to edit this file:
   use editor.html to change text, pictures and projects. */
(function () {
  "use strict";
  var data = window.SITE;
  var preview = /[?&]preview=1/.test(location.search) && window.parent !== window;
  var params = new URLSearchParams(location.search);
  var route = { page: document.body.getAttribute("data-page"), slug: params.get("p") || "" };
  var lang = pickLang();
  var images = {};            // unsaved pictures, only used by the editor preview
  var filter = "all";

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  function pickLang() {
    var q = params.get("lang");
    if (q === "en" || q === "fr") { store("qbs-lang", q); return q; }
    var s = store("qbs-lang");
    if (s === "en" || s === "fr") return s;
    return (navigator.language || "en").toLowerCase().indexOf("fr") === 0 ? "fr" : "en";
  }

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function t(v) { if (!v) return ""; if (typeof v === "string") return v; return v[lang] || v.en || ""; }
  function T(v) { return esc(t(v)); }
  function L(key) { return T(data.labels[key]); }
  function src(p) { return esc(images[p] || p); }
  function safeUrl(u) { return /^(https?:|mailto:|[\w\-./?=&%#]+$)/i.test(u) ? u : "#"; }

  // Simple formatting: blank line = new paragraph, "## " heading, "- " list, **bold**, [text](link)
  function inline(s) {
    return esc(s)
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, a, u) { return '<a href="' + safeUrl(u) + '" target="_blank" rel="noopener">' + a + "</a>"; })
      .replace(/(^|[\s:])(https?:\/\/[^\s<]*[^\s<.,;:)])/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>')
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }
  function md(v) {
    return t(v).replace(/\r/g, "").split(/\n{2,}/).map(function (block) {
      var out = "", list = [], para = [];
      function flush() {
        if (list.length) out += "<ul>" + list.map(function (x) { return "<li>" + inline(x) + "</li>"; }).join("") + "</ul>";
        if (para.length) out += "<p>" + para.map(inline).join("<br>") + "</p>";
        list = []; para = [];
      }
      block.split("\n").forEach(function (line) {
        if (/^##\s+/.test(line)) { flush(); out += "<h2>" + inline(line.replace(/^##\s+/, "")) + "</h2>"; }
        else if (/^-\s+/.test(line)) { if (para.length) flush(); list.push(line.replace(/^-\s+/, "")); }
        else if (line.trim()) { if (list.length) flush(); para.push(line); }
      });
      flush();
      return out;
    }).join("");
  }

  var href = {
    home: "index.html", about: "about.html", contact: "contact.html",
    item: function (slug) { return "page.html?p=" + encodeURIComponent(slug); }
  };
  function find(list, slug) { return list.filter(function (x) { return x.slug === slug; })[0]; }

  function header() {
    function a(page, key) { return '<a href="' + href[page] + '"' + (route.page === page ? ' aria-current="page"' : "") + ">" + L(key) + "</a>"; }
    return '<header class="top"><div class="wrap bar"><a class="brand" href="index.html"><img src="' + src(data.settings.logo) + '" alt=""><span>' + esc(data.settings.name) + "</span></a>" +
      '<nav id="nav">' + a("home", "home") + a("about", "about") + a("contact", "contact") + "</nav>" +
      '<button class="icon" id="theme" type="button" aria-label="Light / dark">◐</button>' +
      '<div class="lang" role="group" aria-label="Language"><button type="button" data-lang="en" aria-pressed="' + (lang === "en") + '">EN</button><button type="button" data-lang="fr" aria-pressed="' + (lang === "fr") + '">FR</button></div></div></header>';
  }
  function footer() {
    return '<footer><div class="wrap foot"><div><strong>' + esc(data.settings.name) + "</strong><br>© " + new Date().getFullYear() + "</div>" +
      '<nav><a href="index.html">' + L("home") + '</a><a href="about.html">' + L("about") + '</a><a href="contact.html">' + L("contact") + "</a></nav>" +
      '<a href="mailto:' + esc(data.settings.email) + '">' + esc(data.settings.email) + "</a></div></footer>" +
      '<dialog id="zoom"><img alt=""></dialog>';
  }

  function statusChip(p) {
    return p.status === "retired" ? '<span class="chip quiet">🪦 ' + L("retired") + "</span>" : p.status === "wip" ? '<span class="chip">🚧 ' + L("wip") + "</span>" : "";
  }
  function card(p) {
    return '<a class="card reveal" data-type="' + esc(p.type) + '" href="' + href.item(p.slug) + '"><div class="shot"><img src="' + src(p.icon) + '" alt="" loading="lazy"></div>' +
      '<div class="info"><div class="chips"><span class="chip">' + L(p.type) + "</span>" + (p.year ? '<span class="chip">' + esc(p.year) + "</span>" : "") + statusChip(p) + "</div>" +
      "<h3>" + esc(p.title) + "</h3><p>" + T(p.tagline) + "</p></div></a>";
  }

  // The moving picture behind the headline: a GIF, a picture, or an MP4 / WebM video
  function banner(h) {
    var file = h.header || "";
    if (!file) return "";
    var still = h.headerStill ? src(h.headerStill) : "";
    var isVideo = /\.(mp4|webm)$/i.test(file);
    var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm && still) return '<img class="banner-media" src="' + still + '" alt="">';
    return isVideo
      ? '<video class="banner-media" src="' + src(file) + '"' + (still ? ' poster="' + still + '"' : "") + (calm ? " controls" : " autoplay loop") + ' muted playsinline aria-hidden="true"></video>'
      : '<img class="banner-media" src="' + src(file) + '" alt="">';
  }

  function home() {
    var h = data.home, f = find(data.projects, h.featured) || data.projects[0];
    var feature = !f ? "" : '<a class="feature reveal" href="' + href.item(f.slug) + '"><img src="' + src((f.screenshots[1] || {}).img || f.icon) + '" alt="">' +
      '<div><span class="chip">' + L("latest") + "</span><h2>" + esc(f.title) + "</h2><p>" + T(f.tagline) + '</p><span class="btn">' + L("view") + " →</span></div></a>";
    var tabs = [["all", "all"], ["game", "games"], ["app", "apps"]].map(function (x) {
      return '<button type="button" data-filter="' + x[0] + '" aria-pressed="' + (filter === x[0]) + '">' + L(x[1]) + "</button>";
    }).join("");
    return '<section class="banner">' + banner(h) + '<div class="wrap banner-text"><h1>' + T(h.headline) + "</h1>" +
      '<p class="actions"><a class="btn" href="#projects" data-scroll="projects">' + L("explore") + '</a><a class="btn ghost" href="about.html">' + L("story") + "</a></p></div></section>" +
      '<section class="wrap">' + feature + "</section>" +
      '<section class="wrap narrow welcome reveal"><h2>' + T(h.welcomeTitle) + "</h2>" + md(h.welcome) + "</section>" +
      '<section class="wrap" id="projects"><div class="section-head"><h2>' + T(h.projectsTitle) + '</h2><div class="tabs">' + tabs + "</div></div>" +
      '<div class="grid">' + data.projects.map(card).join("") + '</div><p class="muted small">' + T(h.note) + "</p></section>";
  }

  function video(id, title) {
    id = String(id || "").replace(/^.*(?:v=|youtu\.be\/|embed\/|shorts\/)/, "").replace(/[^\w-].*$/, "");
    if (!id) return "";
    return '<section class="wrap reveal"><h2>' + title + '</h2><div class="video"><iframe src="https://www.youtube-nocookie.com/embed/' + id +
      '" title="YouTube" loading="lazy" allow="encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div></section>';
  }

  function about() {
    var a = data.about;
    return '<section class="page-head"><div class="wrap narrow"><h1>' + T(a.title) + "</h1>" + '<div class="lead">' + md(a.intro) + "</div></div></section>" +
      '<section class="wrap narrow"><h2>' + T(a.timelineTitle) + '</h2><ol class="timeline">' + a.timeline.map(function (x) {
        return '<li class="reveal"><span class="years">' + T(x.years) + "</span><h3>" + esc(x.name) + "</h3>" + md(x.text) + "</li>";
      }).join("") + "</ol></section>" +
      (a.photo ? '<section class="wrap narrow reveal"><figure class="photo"><img src="' + src(a.photo) + '" alt="' + T(a.caption) + '"><figcaption>' + T(a.caption) + "</figcaption></figure></section>" : "") +
      video(a.video, L("video"));
  }

  function contact() {
    var c = data.contact, m = esc(data.settings.email);
    return '<section class="page-head contact"><div class="wrap narrow"><h1>' + T(c.title) + '</h1><div class="lead">' + md(c.text) + "</div>" +
      '<p><a class="btn big" href="mailto:' + m + '">' + m + "</a></p></div></section>";
  }

  function project(p) {
    var links = (p.links || []).filter(function (l) { return l.url; }).map(function (l) {
      return '<a class="btn" href="' + esc(safeUrl(l.url)) + '" target="_blank" rel="noopener">' + L(l.kind) + " ↗</a>";
    }).join("");
    var side = "";
    if (t(p.background)) side += "<h3>" + L("background") + "</h3>" + md(p.background);
    if (t(p.tools)) side += "<h3>" + L("tools") + '</h3><div class="chips">' + t(p.tools).split(",").map(function (x) { return x.trim() ? '<span class="chip">' + esc(x.trim()) + "</span>" : ""; }).join("") + "</div>";
    if (t(p.release)) side += "<h3>" + L("release") + "</h3>" + md(p.release);
    var shots = (p.screenshots || []).filter(function (s) { return s.img; }).map(function (s) {
      return '<figure class="reveal"><button type="button" class="zoom"><img src="' + src(s.img) + '" alt="' + T(s.caption) + '" loading="lazy"></button><figcaption>' + T(s.caption) + "</figcaption></figure>";
    }).join("");
    return '<section class="page-head"><div class="wrap"><a class="back" href="index.html">← ' + L("back") + "</a>" +
      '<div class="title-row"><img src="' + src(p.icon) + '" alt=""><div><div class="chips"><span class="chip">' + L(p.type) + "</span>" + statusChip(p) + "</div><h1>" + esc(p.title) + "</h1>" +
      '<p class="lead">' + T(p.tagline) + "</p></div></div>" + (links ? '<p class="actions">' + links + "</p>" : "") + "</div></section>" +
      '<section class="wrap ' + (side ? "split" : "narrow") + '"><div class="prose">' + md(p.body) + "</div>" + (side ? '<aside class="panel">' + side + "</aside>" : "") + "</section>" +
      (shots ? '<section class="wrap"><h2>' + L("screenshots") + '</h2><div class="gallery">' + shots + "</div></section>" : "") +
      video(p.video, L("video")) +
      (p.privacy && find(data.policies, p.privacy) ? '<section class="wrap"><a href="' + href.item(p.privacy) + '">' + L("privacy") + "</a></section>" : "");
  }

  function policy(p) {
    return '<section class="page-head"><div class="wrap narrow"><h1>' + T(p.title) + '</h1></div></section><section class="wrap narrow prose">' + md(p.body) + "</section>";
  }

  function render(keepScroll) {
    var y = window.scrollY, body, title = data.settings.name, item;
    if (route.page === "about") { body = about(); title = t(data.about.title) + " – " + title; }
    else if (route.page === "contact") { body = contact(); title = t(data.contact.title) + " – " + title; }
    else if (route.page === "page") {
      if ((item = find(data.projects, route.slug))) { body = project(item); title = item.title + " – " + title; }
      else if ((item = find(data.policies, route.slug))) { body = policy(item); title = t(item.title) + " – " + title; }
      else body = '<section class="page-head"><div class="wrap narrow"><h1>' + L("notfound") + '</h1><p><a class="btn" href="index.html">' + L("home") + "</a></p></div></section>";
    } else body = home();
    document.documentElement.lang = lang;
    document.documentElement.style.setProperty("--accent", data.settings.color || "#f5b51b");
    document.title = title;
    document.getElementById("app").innerHTML = header() + "<main>" + body + "</main>" + footer();
    var v = document.querySelector("video.banner-media");
    if (v) { v.muted = true; if (v.autoplay) v.play().catch(function () {}); }
    applyFilter();
    reveal();
    if (keepScroll) window.scrollTo({ top: y, behavior: "instant" });
  }

  function applyFilter() {
    document.querySelectorAll(".grid .card").forEach(function (c) { c.hidden = filter !== "all" && c.getAttribute("data-type") !== filter; });
    document.querySelectorAll(".tabs button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-filter") === filter); });
  }
  function reveal() {
    var els = document.querySelectorAll(".reveal");
    if (preview || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); });
    els.forEach(function (el) { el.classList.add("wait"); io.observe(el); });
  }

  document.addEventListener("click", function (e) {
    var el = e.target.closest("button, a, dialog");
    if (!el) return;
    if (el.hasAttribute("data-lang")) { lang = el.getAttribute("data-lang"); store("qbs-lang", lang); render(true); }
    else if (el.id === "theme") {
      var dark = document.documentElement.dataset.theme ? document.documentElement.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
      document.documentElement.dataset.theme = dark ? "light" : "dark"; store("qbs-theme", document.documentElement.dataset.theme);
    }
    else if (el.hasAttribute("data-filter")) { filter = el.getAttribute("data-filter"); applyFilter(); }
    else if (el.classList.contains("zoom")) { var d = document.getElementById("zoom"), i = el.querySelector("img"); d.querySelector("img").src = i.src; d.querySelector("img").alt = i.alt; d.showModal(); }
    else if (el.id === "zoom") el.close();
    else if (el.hasAttribute("data-scroll")) { e.preventDefault(); document.getElementById(el.getAttribute("data-scroll")).scrollIntoView(); }
    else if (preview && el.tagName === "A") {      // stay inside the editor preview
      var u = el.getAttribute("href") || "";
      var m = u.match(/^(index|about|contact|page)\.html(?:\?p=(.*))?$/);
      if (!m) return;
      e.preventDefault();
      route = { page: m[1] === "index" ? "home" : m[1], slug: decodeURIComponent(m[2] || "") };
      render(); window.scrollTo(0, 0);
    }
  });

  if (route.page === "index") route.page = "home";
  var theme = store("qbs-theme");
  if (theme) document.documentElement.dataset.theme = theme;

  if (preview) {
    window.addEventListener("message", function (e) {
      if (e.source !== window.parent || !e.data || e.data.type !== "qbs-preview") return;
      data = e.data.data; images = e.data.images || {}; lang = e.data.lang;
      if (e.data.route) route = e.data.route;
      render(!e.data.route);
    });
    window.parent.postMessage({ type: "qbs-ready" }, "*");
  }
  if (data) render();
  else document.getElementById("app").textContent = "content.js could not be loaded.";
})();
