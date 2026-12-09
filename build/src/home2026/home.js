/* WAFA SMART TECH — premium site interactions (no dependencies) */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement, body = doc.body;
  root.classList.add("js");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(pointer:fine)").matches;
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || doc).querySelectorAll(s)); }

  /* ---------- language (EN / اردو) ---------- */
  var LANG_KEY = "wafa_lang_2026";
  function applyLang(lang, force) {
    var ur = lang === "ur";
    var cur = body.getAttribute("lang");
    body.setAttribute("dir", ur ? "rtl" : "ltr");
    /* only rewrite the text nodes when the language actually changes —
       the markup already ships in English, so the default load does no work */
    if (force || (cur && cur !== lang)) {
      $$("[data-en]").forEach(function (el) {
        var v = ur ? el.getAttribute("data-ur") : el.getAttribute("data-en");
        if (v != null && v !== "") el.textContent = v;
      });
      $$("[data-lang-toggle]").forEach(function (t) { t.textContent = ur ? "EN" : "اردو"; });
    }
    body.setAttribute("lang", ur ? "ur" : "en");
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
  }
  /* URL-aware language: /ur/ pages are pre-rendered in Urdu and the toggle
     navigates between the English and Urdu URLs, so Google indexes each
     language independently. Client-side swapping remains a fallback for pages
     that do not have an Urdu twin yet. */
  var UR_PAGES = ["/", "/about.html", "/services.html", "/expertise.html", "/team.html",
    "/portfolio.html", "/demos.html", "/contact.html", "/pricing.html", "/privacy.html",
    "/terms.html", "/blog.html"];
  function pathOf() { return location.pathname + location.hash; }
  function isUrPath() { return location.pathname === "/ur" || location.pathname.indexOf("/ur/") === 0; }
  function urPathFor(path) {
    if (path === "/" || path === "/index.html") return "/ur/";
    if (path.indexOf("/ur/") === 0 || path === "/ur") return null;
    var clean = path.split("#")[0], hash = path.slice(clean.length);
    if (UR_PAGES.indexOf(clean) > -1 || clean.indexOf("/services/") === 0) return "/ur" + clean + hash;
    return null;
  }
  function enPathFor(path) {
    if (path === "/ur" || path === "/ur/") return "/";
    if (path.indexOf("/ur/") === 0) return path.slice(3) || "/";
    return path;
  }
  applyLang(isUrPath() ? "ur" : "en", isUrPath());
  doc.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-lang-toggle]");
    if (!t) return;
    e.preventDefault();
    if (isUrPath()) { location.href = enPathFor(pathOf()); return; }
    var ur = urPathFor(pathOf());
    if (ur) { location.href = ur; return; }
    applyLang(body.getAttribute("lang") === "ur" ? "en" : "ur");
  });

  /* ---------- hero cube: the 16 services cycle through its 3 image faces ---------- */
  var cube = $(".w-cube"), list = cube && cube.getAttribute("data-cycle");
  if (list && !reduce) {
    var SVC = [];
    try { SVC = JSON.parse(list); } catch (e) { SVC = []; }
    var cf = $$(".cf[data-cube-face]", cube).filter(function (f) { return $("img", f) && $("small", f); });
    if (SVC.length > cf.length && cf.length) {
      var step = 0, visible = true, SPAN = Math.ceil(SVC.length / cf.length);
      function show(face, i) {
        var s = SVC[i % SVC.length], im = $("img", face), lb = $("[data-en]", face), num = $("small", face);
        var url = "/assets/img/" + s[0] + "-320.webp";
        new Image().src = url;                     /* decode before the fade */
        im.style.opacity = "0";
        setTimeout(function () {
          im.src = url;
          if (lb) {
            lb.setAttribute("data-en", s[1]); lb.setAttribute("data-ur", s[2]);
            lb.textContent = body.getAttribute("lang") === "ur" ? s[2] : s[1];
          }
          if (num) num.textContent = ("0" + (i % SVC.length + 1)).slice(-2);
          im.style.opacity = "";
        }, 340);
      }
      /* four swaps per 18s rotation: the change lands inside one face turn */
      setInterval(function () {
        if (!visible || doc.hidden) return;
        step++;
        cf.forEach(function (f, k) { show(f, step + k * SPAN); });
      }, 4500);
      if (window.IntersectionObserver) {
        new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0 }).observe(cube);
      }
      /* the faces pull a new file every 4.5s, so warm the ladder once the page
         has finished loading instead of stalling the LCP image on it */
      setTimeout(function () {
        SVC.forEach(function (s) { new Image().src = "/assets/img/" + s[0] + "-320.webp"; });
      }, 4000);
    }
  }

  /* ---------- service cards → "what's included" sheet with the rate ---------- */
  var sheet = $("#svc-sheet");
  var sRaw = sheet && $("#svc-data");
  var SDATA = null;
  if (sRaw) { try { SDATA = JSON.parse(sRaw.textContent); } catch (e) { SDATA = null; } }
  if (SDATA) {
    /* the services section runs content-visibility:auto, and that containment
       makes it a containing block for position:fixed — so the sheet has to
       live on <body> to cover the viewport */
    body.appendChild(sheet);
    var sImg = $(".w-svc-sheet-img", sheet), sTitle = $("#svc-sheet-title", sheet),
      sP = $(".svc-sheet-price b", sheet), sPn = $(".svc-sheet-price span", sheet),
      sWas = $(".svc-sheet-price del", sheet),
      sUl = $(".svc-sheet-inc", sheet), sPage = $("[data-svc-page]", sheet), sLast = null;
    var txt = function (v) { return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
    var sheetClose = function () {
      if (sheet.hidden) return;
      sheet.hidden = true;
      body.classList.remove("w-sheet-open");
      if (sLast && sLast.focus) sLast.focus();
    };
    var sheetOpen = function (i) {
      var s = SDATA[i];
      if (!s) return;
      sImg.src = "/assets/img/" + s.img + "-640.webp";      /* already in cache from the card */
      sImg.alt = s.t + " — delivered by Wafa Smart Tech";
      sTitle.setAttribute("data-en", s.t); sTitle.setAttribute("data-ur", s.u);
      sTitle.textContent = body.getAttribute("lang") === "ur" ? s.u : s.t;
      sP.textContent = s.p; sPn.textContent = s.pn;
      if (sWas) { sWas.textContent = s.was || ""; sWas.hidden = !s.was; }
      sP.setAttribute("dir", "auto"); sPn.setAttribute("dir", "auto");
      sUl.innerHTML = s.inc.map(function (x) { return '<li dir="auto">' + txt(x) + "</li>"; }).join("");
      if (sPage) sPage.href = s.href;
      sLast = doc.activeElement;
      sheet.hidden = false;
      body.classList.add("w-sheet-open");
      sheet.focus();
    };
    doc.addEventListener("click", function (e) {
      var t = e.target && e.target.closest ? e.target.closest("[data-svc-open],[data-svc-close]") : null;
      if (!t) { if (e.target === sheet) sheetClose(); return; }
      if (t.hasAttribute("data-svc-close")) { sheetClose(); return; }
      e.preventDefault();                    /* the title link is also the trigger */
      sheetOpen(+t.getAttribute("data-svc-open"));
    });
    /* every service card is clickable — anywhere on the card opens the sheet,
       except an actual link, which must navigate to its dedicated route */
    doc.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest("a[href]")) return;
      var t = e.target && e.target.closest ? e.target.closest("[data-svc]") : null;
      if (!t || t.tagName !== "ARTICLE") return;
      sheetOpen(+t.getAttribute("data-svc"));
    });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape") sheetClose(); });
    /* ---------- the cube and its orbit cards open the same service sheet ---------- */
    doc.addEventListener("click", function (e) {
      var f = e.target && e.target.closest ? e.target.closest("[data-svc-idx]") : null;
      if (f && sheet) { e.preventDefault(); sheetOpen(+f.getAttribute("data-svc-idx")); }
    });
    /* the orbit cards around the cube open their service too, but a real link
       inside the card must navigate to its dedicated route */
    doc.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest("a[href]")) return;
      var c = e.target && e.target.closest ? e.target.closest("[data-svc-orbit]") : null;
      if (c && SDATA) { e.preventDefault(); sheetOpen(+c.getAttribute("data-svc-orbit")); }
    });
    /* the cube hub + its orbit faces exist only on the homepage; guard both so a
       page that ships the service sheet without a cube (services.html) never
       throws here and still gets reveal, tilt and the filters below */
    if (cube) {
      /* clicking the cube hub opens the primary service the right face shows */
      cube.addEventListener("click", function (e) {
        if (e.target.closest && (e.target.closest(".cf") || e.target.closest("[data-svc-idx]"))) return;
        var idx = cube.querySelector(".cf.r") ? cube.querySelector(".cf.r").getAttribute("data-svc-idx") : null;
        if (idx && sheet) { e.preventDefault(); sheetOpen(+idx); }
      });
      [...cube.querySelectorAll(".cf[data-svc-idx]")].forEach(function (f) {
        f.addEventListener("click", function () {
          if (SDATA) sheetOpen(+f.getAttribute("data-svc-idx"));
        });
      });
    }
  }

  /* ---------- header ---------- */
  var header = $(".w-header");
  function onScroll() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 12);
    var top = $(".w-top");
    if (top) top.classList.toggle("show", window.scrollY > 700);
  }
  /* freeze decorative motion while the visitor is actively scrolling */
  var scrollIdle = null;
  function markScrolling() {
    body.classList.add("w-scrolling");
    if (scrollIdle) clearTimeout(scrollIdle);
    scrollIdle = setTimeout(function () { body.classList.remove("w-scrolling"); }, 180);
  }
  window.addEventListener("scroll", function () { onScroll(); markScrolling(); }, { passive: true });
  window.addEventListener("touchmove", markScrolling, { passive: true });
  onScroll();

  /* ---------- drawer ---------- */
  var burger = $(".w-burger"), drawer = $(".w-drawer");
  function closeDrawer() { if (drawer) { drawer.classList.remove("open"); root.style.overflow = ""; var b = $(".w-burger"); if (b) b.setAttribute("aria-expanded", "false"); } }
  if (burger && drawer) {
    burger.addEventListener("click", function () {
      drawer.classList.add("open"); root.style.overflow = "hidden"; burger.setAttribute("aria-expanded", "true");
    });
    drawer.addEventListener("click", function (e) {
      if (e.target.closest("a") || e.target.closest(".veil") || e.target.closest(".x")) closeDrawer();
    });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDrawer(); });
  }

  /* ---------- reveal ---------- */
  var revealEls = $$(".w-reveal");
  function showAll() { revealEls.forEach(function (el) { el.classList.add("in"); }); }
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: .1, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
    /* safety net for anything the observer missed — spread it over idle
       time so it never becomes one long main-thread task */
    var idle = window.requestIdleCallback || function (fn) { return setTimeout(fn, 200); };
    function showAllSoon() {
      idle(function () {
        var pending = revealEls.filter(function (el) { return !el.classList.contains("in"); });
        var i = 0;
        (function step() {
          var end = Math.min(i + 20, pending.length);
          for (; i < end; i++) pending[i].classList.add("in");
          if (i < pending.length) idle(step);
        })();
      });
    }
    setTimeout(showAllSoon, 2600);
    window.addEventListener("load", function () { setTimeout(showAllSoon, 1200); });
  } else { showAll(); }

  /* ---------- pointer tilt ---------- */
  if (!reduce && fine) {
    /* rAF-throttled: one style update per frame no matter how fast the mouse
       moves — this is what keeps the cursor responsive on slower devices */
    $$("[data-tilt]").forEach(function (card) {
      var pending = false, mx = 0, my = 0, glowX = -999, glowY = -999;
      function applyTilt() {
        pending = false;
        var r = card.getBoundingClientRect();
        if (!r.width) return;
        var x = (mx - r.left) / r.width, y = (my - r.top) / r.height;

        card.style.transform = "perspective(900px) rotateX(" + ((0.5 - y) * 6).toFixed(2) + "deg) rotateY(" + ((x - 0.5) * 8).toFixed(2) + "deg) translateY(-4px)";
      }
      card.addEventListener("pointerenter", function (e) {
        /* promote the card image to its own layer so the hover zoom is a
           cheap composite instead of a full re-raster */
        $$("img", card).forEach(function (im) { im.style.willChange = "transform"; });
        /* place the pointer glow once, where the cursor entered the card */
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 100).toFixed(1) + "%");
      });
      card.addEventListener("pointermove", function (e) {
        mx = e.clientX; my = e.clientY;
        if (!pending) { pending = true; requestAnimationFrame(applyTilt); }
      });
      card.addEventListener("pointerleave", function () {
        card.style.transform = "";
        card.style.removeProperty("--mx");
        card.style.removeProperty("--my");
        $$("img", card).forEach(function (im) { im.style.willChange = ""; });
      });
    });
    var nexus = $(".w-nexus");
    if (nexus) {
      /* pointer parallax on the cube stage only: .w-cube-stage is absolutely
         centred with translate(-50%,-50%) and owns the wBob keyframes, so both
         are saved and restored rather than fought with. The tilt lives on the
         stage (not on .w-nexus) because .w-nexus carries the reveal transform —
         writing to it would be overwritten by the reveal transition. */
      var stage = document.querySelector(".w-cube-stage");
      if (!stage) return;
      var savedAnim = stage.style.animation || "";
      var tilting = false;
      function clearTilt() {
        if (!tilting) return;
        tilting = false;
        stage.style.transform = "";
        stage.style.animation = savedAnim;
      }
      nexus.addEventListener("mousemove", function (e) {
        var r = nexus.getBoundingClientRect();
        var py = (e.clientY - r.top) / r.height - .5, px = (e.clientX - r.left) / r.width - .5;
        if (!tilting) { tilting = true; stage.style.animation = "none"; }
        stage.style.transform = "translate(-50%,-50%) rotateX(" + (-py * 3).toFixed(2) + "deg) rotateY(" + (px * 3).toFixed(2) + "deg)";
      });
      nexus.addEventListener("mouseleave", clearTilt);
      /* a hover lift on the cube must not leave the parallax transform stuck */
      stage.addEventListener("mouseleave", clearTilt);
    }
  }

  /* ---------- pause off-screen animations (saves CPU while scrolling) ---------- */
  if ("IntersectionObserver" in window) {
    var pauseTargets = [[".w-hero", "w-hero-off"], [".w-truststrip", "w-strip-off"]];
    pauseTargets.forEach(function (t) {
      var el = $(t[0]);
      if (!el) return;
      var io2 = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { body.classList.toggle(t[1], !e.isIntersecting); });
      }, { threshold: 0 });
      io2.observe(el);
    });
  }

  /* ---------- motion pause + marquee pause ---------- */
  $$("[data-motion-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var paused = body.classList.toggle("motion-paused");
      btn.setAttribute("aria-pressed", paused ? "true" : "false");
      var lbl = btn.querySelector("[data-motion-label]");
      if (lbl) lbl.textContent = paused ? "Resume motion" : "Pause motion";
    });
  });
  $$("[data-strip-pause]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var strip = btn.closest(".w-truststrip");
      if (!strip) return;
      var paused = strip.classList.toggle("paused");
      btn.setAttribute("aria-pressed", paused ? "true" : "false");
      var track = strip.querySelector(".track");
      if (track) track.style.animationPlayState = paused ? "paused" : "";
    });
  });

  /* ---------- demo filters ---------- */
  var chips = $$("[data-filter]"), demoCards = $$("[data-cat]");
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chips.forEach(function (c) { c.classList.remove("on"); });
      chip.classList.add("on");
      var f = chip.getAttribute("data-filter");
      demoCards.forEach(function (d) {
        var cats = (d.getAttribute("data-cat") || "").split(/\s+/);
        d.style.display = (f === "all" || cats.indexOf(f) > -1) ? "" : "none";
      });
    });
  });

  /* ---------- device switcher ---------- */
  doc.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-device]");
    if (!b) return;
    var wrap = b.closest(".w-demo"); if (!wrap) return;
    var screen = wrap.querySelector(".w-screen"); if (!screen) return;
    var dev = b.getAttribute("data-device");
    screen.classList.remove("desktop", "tablet", "mobile");
    screen.classList.add(dev);
    wrap.querySelectorAll("[data-device]").forEach(function (x) { x.classList.toggle("on", x === b); });
  });

  /* ---------- load live demo in place ---------- */
  doc.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-demo-url]");
    if (!b) return;
    e.preventDefault();
    var wrap = b.closest(".w-demo"); if (!wrap) return;
    var screen = wrap.querySelector(".w-screen"); if (!screen) return;
    var url = b.getAttribute("data-demo-url");
    if (!url) return;
    var dev = (wrap.querySelector("[data-device].on") || {}).getAttribute ? (wrap.querySelector("[data-device].on") || {}).getAttribute("data-device") : "desktop";
    screen.innerHTML = '<iframe src="' + url + '" title="Live demo" loading="lazy" referrerpolicy="no-referrer"></iframe>';
    screen.classList.remove("desktop", "tablet", "mobile"); screen.classList.add(dev || "desktop");
    b.textContent = "Live preview loaded";
    b.disabled = true;
  });

  /* ---------- lightbox ---------- */
  var lb = $(".w-lightbox");
  function openLightbox(html) {
    if (!lb) return;
    var bodyEl = lb.querySelector(".lb-body");
    bodyEl.innerHTML = html;
    lb.classList.add("open"); root.style.overflow = "hidden";
    lb.setAttribute("aria-hidden", "false");
  }
  function closeLightbox() {
    if (!lb) return;
    lb.classList.remove("open"); root.style.overflow = "";
    lb.setAttribute("aria-hidden", "true");
    setTimeout(function () { var b = lb.querySelector(".lb-body"); if (b) b.innerHTML = ""; }, 200);
  }
  doc.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-lb-img]");
    if (t) { e.preventDefault(); openLightbox('<img src="' + t.getAttribute("data-lb-img") + '" alt="' + (t.getAttribute("data-lb-alt") || "Demo preview") + '">'); return; }
    var m = e.target.closest && e.target.closest("[data-lb-mock]");
    if (m) { e.preventDefault(); var src = doc.querySelector(m.getAttribute("data-lb-mock")); if (src) openLightbox(src.innerHTML); return; }
    if (e.target.closest && (e.target.closest(".lb-x") || e.target === lb)) closeLightbox();
  });
  doc.addEventListener("keydown", function (e) { if (e.key === "Escape") closeLightbox(); });

  /* ---------- side-sliding demo carousel ---------- */
  var carTrack = $("[data-car-track]");
  if (carTrack) {
    var slides = $$("[data-slide]", carTrack);
    var dotsWrap = $("[data-car-dots]");
    var carIdx = 0, carTimer = null, carLock = false;

    slides.forEach(function (sl, i) {
      var dot = doc.createElement("button");
      dot.type = "button";
      dot.className = "car-dot" + (i === 0 ? " on" : "");
      dot.setAttribute("aria-label", "Show demo preview " + (i + 1));
      dot.addEventListener("click", function () { carGo(i); });
      if (dotsWrap) dotsWrap.appendChild(dot);
    });

    function carGo(i) {
      if (!slides.length) return;
      carIdx = (i + slides.length) % slides.length;
      var target = slides[carIdx].offsetLeft - carTrack.offsetLeft;
      carTrack.scrollTo({ left: target, behavior: reduce ? "auto" : "smooth" });
      if (dotsWrap) $$(".car-dot", dotsWrap).forEach(function (d, k) { d.classList.toggle("on", k === carIdx); });
      slides[carIdx].setAttribute("aria-current", "true");
      slides.forEach(function (sl, k) { if (k !== carIdx) sl.removeAttribute("aria-current"); });
    }

    function carNext() { carGo(carIdx + 1); }
    function carPrev() { carGo(carIdx - 1); }

    var prevBtn = $("[data-car-prev]"), nextBtn = $("[data-car-next]");
    if (prevBtn) prevBtn.addEventListener("click", function () { carPrev(); restart(); });
    if (nextBtn) nextBtn.addEventListener("click", function () { carNext(); restart(); });

    carTrack.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); carNext(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); carPrev(); }
    });

    /* keep the active dot in sync when the visitor swipes / scrolls */
    var ticking = false;
    carTrack.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var base = carTrack.offsetLeft;
        var best = 0, bestD = Infinity;
        slides.forEach(function (sl, i) {
          var d = Math.abs((sl.offsetLeft - base) - carTrack.scrollLeft);
          if (d < bestD) { bestD = d; best = i; }
        });
        if (best !== carIdx) {
          carIdx = best;
          if (dotsWrap) $$(".car-dot", dotsWrap).forEach(function (dd, k) { dd.classList.toggle("on", k === best); });
        }
      });
    }, { passive: true });

    function start() {
      if (reduce || carTimer) return;
      carTimer = setInterval(function () {
        if (doc.hidden || body.classList.contains("motion-paused")) return;
        var r = carTrack.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        carNext();
      }, 5200);
    }
    function stop() { if (carTimer) { clearInterval(carTimer); carTimer = null; } }
    function restart() { stop(); start(); }

    carTrack.addEventListener("mouseenter", stop);
    carTrack.addEventListener("mouseleave", start);
    carTrack.addEventListener("focusin", stop);
    carTrack.addEventListener("focusout", start);
    doc.addEventListener("visibilitychange", function () { doc.hidden ? stop() : start(); });

    /* pause auto-advance while the visitor has motion paused */
    var motionBtns = $$("[data-motion-toggle]");
    motionBtns.forEach(function (btn) {
      btn.addEventListener("click", function () { setTimeout(start, 60); });
    });

    start();
  }

  /* ---------- deep links: content-visibility sections settle after the first
     layout, so re-apply the anchor once the page has stabilised ---------- */
  function settleHash() {
    if (!location.hash || location.hash.length < 2) return;
    var target;
    try { target = document.querySelector(location.hash); } catch (e) { target = null; }
    if (!target) return;
    var go = function () {
      var y = window.scrollY;
      target.scrollIntoView({ block: "start", behavior: "auto" });
      if (Math.abs(window.scrollY - y) > 2) window.scrollTo(0, window.scrollY);
    };
    requestAnimationFrame(function () { requestAnimationFrame(go); });
    setTimeout(go, 260);
    setTimeout(go, 900);
  }
  window.addEventListener("load", settleHash);
  settleHash();

  /* ---------- back to top ---------- */
  var topBtn = $(".w-top");
  if (topBtn) topBtn.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });

  /* ---------- contact form (validate, hand off to WhatsApp) ---------- */
  var form = $("[data-inquiry]");
  if (form) {
    var status = form.querySelector(".status");
    function setBad(field, bad) { var f = field.closest(".w-field"); if (f) f.classList.toggle("bad", bad); }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var invalid = 0, first = null;
      $$("input,select,textarea", form).forEach(function (f) {
        var bad = false;
        var v = (f.value || "").trim();
        if (f.required && !v) bad = true;
        if (!bad && f.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) bad = true;
        if (!bad && f.name === "phone" && v && v.replace(/\D/g, "").length < 7) bad = true;
        setBad(f, bad);
        if (bad) { invalid++; if (!first) first = f; }
      });
      if (invalid) {
        if (status) { status.className = "status err"; status.textContent = "Please complete the highlighted fields."; }
        if (first) first.focus();
        return;
      }
      var d = {};
      $$("input,select,textarea", form).forEach(function (f) { if (f.name) d[f.name] = (f.value || "").trim(); });
      var msg = "New project inquiry — " + (d.service || "General") + "\n" +
        "Name: " + (d.name || "") + "\n" +
        (d.company ? "Company: " + d.company + "\n" : "") +
        "Email: " + (d.email || "-") + "\n" +
        "Phone/WhatsApp: " + (d.phone || "") + "\n" +
        (d.budget ? "Budget: " + d.budget + "\n" : "") +
        "Details: " + (d.details || "");
      var num = form.getAttribute("data-wa") || "923246627054";
      var url = "https://wa.me/" + num + "?text=" + encodeURIComponent(msg);
      var win = window.open(url, "_blank", "noopener");
      if (status) {
        status.className = "status ok";
        status.innerHTML = win
          ? "WhatsApp opened with your inquiry — press <b>Send</b> in WhatsApp to deliver it."
          : 'Popup blocked. <a href="' + url + '" target="_blank" rel="noopener" style="color:var(--cyan)">Open WhatsApp</a> to send your inquiry.';
      }
    });
  }
})();