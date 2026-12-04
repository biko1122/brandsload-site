/* Brandsload 2.0 — theme, nav, reveals, demos, pricing filter, forms, tracking. No dependencies. */
(function () {
  var d = document, root = d.documentElement;

  /* ---- Tracking: every [data-track] click is pushed to dataLayer (wire to GA4/GTM later).
         Nothing is recorded unless the visitor pressed Accept in the cookie notice. ---- */
  window.dataLayer = window.dataLayer || [];
  function consented() { try { return localStorage.getItem("bl-cookie") === "all"; } catch (e) { return false; } }
  function track(name, detail) { if (consented()) window.dataLayer.push({ event: name, detail: detail || "", page: location.pathname }); }
  d.addEventListener("click", function (e) {
    var el = e.target.closest("[data-track]");
    if (el) track(el.getAttribute("data-track"), el.getAttribute("data-detail") || el.textContent.trim().slice(0, 40));
  });

  /* ---- Theme: light (Sky) / dark, remembered; follows OS until the user chooses ---- */
  var KEY = "bl-theme";
  function isDark() {
    var t = root.getAttribute("data-theme");
    return t ? t === "dark" : matchMedia("(prefers-color-scheme:dark)").matches;
  }
  function syncToggle() {
    d.querySelectorAll("[data-theme-toggle]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(isDark()));
      var TL = { en: ["Switch to dark theme", "Switch to light theme"], fr: ["Passer au thème sombre", "Passer au thème clair"], ar: ["التبديل إلى الوضع الداكن", "التبديل إلى الوضع الفاتح"] }[(d.documentElement.lang || "en").slice(0, 2)] || ["Switch to dark theme", "Switch to light theme"];
      b.setAttribute("aria-label", isDark() ? TL[1] : TL[0]);
    });
  }
  d.querySelectorAll("[data-theme-toggle]").forEach(function (b) {
    b.addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
      syncToggle();
    });
  });
  syncToggle();

  /* ---- Nav ---- */
  var burger = d.querySelector(".burger"), nav = d.querySelector(".nav");
  if (burger) burger.addEventListener("click", function () {
    var o = nav.classList.toggle("open"); burger.setAttribute("aria-expanded", String(o));
  });
  d.querySelectorAll(".dd > button").forEach(function (b) {
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      var dd = b.parentElement, o = dd.classList.toggle("open"); b.setAttribute("aria-expanded", String(o));
    });
  });
  d.addEventListener("click", function () { d.querySelectorAll(".dd.open").forEach(function (x) { x.classList.remove("open"); x.firstElementChild.setAttribute("aria-expanded", "false"); }); });
  d.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { d.querySelectorAll(".dd.open").forEach(function (x) { x.classList.remove("open"); x.firstElementChild.setAttribute("aria-expanded", "false"); }); if (nav) nav.classList.remove("open"); }
  });

  /* ---- Reveal on scroll ---- */
  var rv = d.querySelectorAll(".rv");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: .12 });
    rv.forEach(function (n) { io.observe(n); });
  } else rv.forEach(function (n) { n.classList.add("in"); });

  /* ---- Cookie notice (shown to everyone until answered; EU-safe default) ---- */
  var ck = d.querySelector(".cookie");
  if (ck) {
    var v; try { v = localStorage.getItem("bl-cookie"); } catch (e) {}
    if (v !== "all" && v !== "essential") ck.classList.add("show");
    ck.querySelectorAll("[data-cookie]").forEach(function (b) {
      b.addEventListener("click", function () {
        var val = b.dataset.cookie === "all" ? "all" : "essential";
        try { localStorage.setItem("bl-cookie", val); } catch (e) {}
        if (val !== "all") window.dataLayer.length = 0;
        ck.classList.remove("show");
      });
    });
    d.querySelectorAll("[data-cookie-reset]").forEach(function (b) {
      b.addEventListener("click", function () {
        try { localStorage.removeItem("bl-cookie"); } catch (e) {}
        window.dataLayer.length = 0; ck.classList.add("show");
        var first = ck.querySelector("button"); if (first) first.focus();
      });
    });
  }

  /* ---- Demos: load only when requested ---- */
  var tabs = d.querySelectorAll("[role=tab]");
  tabs.forEach(function (t) {
    t.addEventListener("click", function () {
      tabs.forEach(function (x) { x.setAttribute("aria-selected", String(x === t)); });
      d.querySelectorAll(".demo").forEach(function (p) { p.hidden = p.id !== t.getAttribute("aria-controls"); });
    });
  });
  /* ---- Pricing filter by goal ---- */
  var fb = d.querySelectorAll(".fbtn");
  fb.forEach(function (b) {
    b.addEventListener("click", function () {
      fb.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      var g = b.dataset.goal, n = 0;
      d.querySelectorAll(".prow").forEach(function (r) {
        var show = g === "all" || r.dataset.goals.split(" ").indexOf(g) > -1; r.hidden = !show; if (show) n++;
      });
      var s = d.getElementById("fcount"); if (s) s.textContent = n + (n === 1 ? " option" : " options");
      track("price_filter", g);
    });
  });

  /* ---- Booking slots (placeholder until the Calendly link is supplied) ---- */
  d.querySelectorAll(".slot").forEach(function (s) {
    s.addEventListener("click", function () {
      d.querySelectorAll(".slot").forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
      s.setAttribute("aria-pressed", "true"); track("slot_pick", s.textContent);
    });
  });
  var tz = d.getElementById("tz");
  var TZ = { en: "Our time zone: Egypt, Cairo (Africa/Cairo). Times shown in yours: ", fr: "Notre fuseau horaire : Égypte, Le Caire (Africa/Cairo). Horaires affichés dans le vôtre : ", ar: "منطقتنا الزمنية: مصر، القاهرة (Africa/Cairo). الأوقات معروضة بمنطقتك: " };
  if (tz) tz.textContent = (TZ[d.documentElement.lang] || TZ.en) + Intl.DateTimeFormat().resolvedOptions().timeZone + ".";

  /* ---- Forms: name, email, one question; errors say how to fix ---- */
  d.querySelectorAll("form.form").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var ok = true;
      var trap = f.querySelector(".hp input"); if (trap && trap.value) return;   // spam trap: bots fill hidden fields
      f.querySelectorAll(".field").forEach(function (fl) {
        var i = fl.querySelector("input,textarea"), bad = !i.value.trim() || (i.type === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value));
        fl.classList.toggle("bad", bad); i.setAttribute("aria-invalid", String(bad)); if (bad) ok = false;
      });
      if (ok) { f.querySelector(".form-ok").style.display = "block"; track("form_submit", f.id || "contact"); f.reset(); }
      else f.querySelector(".bad input,.bad textarea").focus();
    });
  });
})();
