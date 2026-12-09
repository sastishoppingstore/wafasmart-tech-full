/* WAFA SMART TECH — celebration layer, loaded on every page of the site.

   1. Any button or call-to-action click throws a shower of flowers.
   2. Any card click bursts fireworks at the pointer. A card whose heading links
      somewhere becomes clickable as a whole (the click lands on that link).
   3. A CTA that navigates in the same tab holds the jump for the first beat of
      the shower, so the flowers are actually seen; any scroll, touch or key
      releases the hold immediately, so nobody ever feels stuck.

   The stylesheet comes with the script because the legacy service, tool and
   article pages do not all load the same CSS bundle. Nothing here is
   interactive (the layer is pointer-events:none and aria-hidden) and the whole
   effect is skipped when the visitor asks for reduced motion. */
(function () {
  "use strict";
  var doc = document, body = doc.body;
  if (!body) return;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var CSS = [
    ".wfx{position:fixed;inset:0;z-index:2147483000;pointer-events:none;overflow:hidden}",
    ".wfx i,.wfx b,.wfx s{position:absolute;display:block;will-change:transform,opacity}",
    ".wfx i{width:13px;height:11px;border-radius:62% 8% 62% 8%;opacity:0;",
    "  background:linear-gradient(140deg,var(--c1),var(--c2));box-shadow:0 0 8px var(--c2);",
    "  animation:wfxRain var(--d) cubic-bezier(.35,.1,.6,.9) var(--dl) forwards}",
    ".wfx b{width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:var(--c);",
    "  box-shadow:0 0 9px var(--c),0 0 3px #fff;animation:wfxSpark 1.15s cubic-bezier(.16,.7,.3,1) forwards}",
    ".wfx s{width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;border:2px solid var(--c);",
    "  animation:wfxRing .7s ease-out forwards}",
    "@keyframes wfxRain{0%{opacity:0;transform:translate3d(var(--x),-8vh,0) rotate(0deg) scale(.6)}",
    "  12%{opacity:1}88%{opacity:.9}",
    "  100%{opacity:0;transform:translate3d(calc(var(--x) + var(--sw)),104vh,0) rotate(var(--rot)) scale(1.05)}}",
    "@keyframes wfxSpark{0%{opacity:1;transform:translate3d(0,0,0) scale(1)}",
    "  70%{opacity:.9}100%{opacity:0;transform:translate3d(var(--dx),var(--dy),0) scale(.25)}}",
    "@keyframes wfxRing{0%{opacity:.95;transform:scale(.4)}100%{opacity:0;transform:scale(7.5)}}",
    ".wfx i.fly{animation:wfxBloom var(--d) cubic-bezier(.22,.72,.3,1) var(--dl) forwards}",
    "@keyframes wfxBloom{0%{opacity:0;transform:translate3d(var(--sx),var(--sy),0) scale(.3) rotate(0deg)}",
  "  10%{opacity:1}",
  "  34%{transform:translate3d(calc(var(--sx) + var(--bx)),calc(var(--sy) + var(--by)),0) scale(1.12) rotate(var(--r1))}",
  "  82%{opacity:.92}",
  "  100%{opacity:0;transform:translate3d(calc(var(--sx) + var(--ex)),calc(var(--sy) + var(--ey)),0) scale(.8) rotate(var(--r2))}}",
    "@media(prefers-reduced-motion:reduce){.wfx{display:none}}"
  ].join("");

  var layer;
  function fx() {
    if (!layer || !layer.parentNode) {
      if (!doc.querySelector("style[data-wfx]")) {
        var st = doc.createElement("style");
        st.setAttribute("data-wfx", "");
        st.textContent = CSS;
        doc.head.appendChild(st);
      }
      layer = doc.createElement("div");
      layer.className = "wfx";
      layer.setAttribute("aria-hidden", "true");
      body.appendChild(layer);
    }
    return layer;
  }
  function drop(node, ms) { setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, ms); }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  var TINT = [["#25E6D5", "#438BFF"], ["#F2C879", "#FF9E7A"], ["#825BFF", "#25E6D5"],
    ["#FF6FA5", "#F2C879"], ["#7CF6C6", "#438BFF"], ["#FFD166", "#FF6FA5"]];

  /* --- flowers: a fan thrown from the pointer, plus a light site-wide shower --- */
  var live = 0;
  function petal(host) {
    var p = doc.createElement("i"), t = TINT[(Math.random() * TINT.length) | 0];
    p.style.setProperty("--c1", t[0]);
    p.style.setProperty("--c2", t[1]);
    return p;
  }
  function rain(x, y) {
    var host = fx(), made = 0, i, p, d;
    if (x == null) { x = innerWidth / 2; y = innerHeight / 2; }
    for (i = 0; i < 16; i++) {                       /* upward fan out of the click point */
      p = petal(host); p.className = "fly";
      d = rnd(1.5, 2.5);
      var a = rnd(-Math.PI * .93, -Math.PI * .07), r = rnd(70, 210);
      p.style.setProperty("--sx", x + "px");
      p.style.setProperty("--sy", y + "px");
      p.style.setProperty("--bx", Math.cos(a) * r + "px");
      p.style.setProperty("--by", Math.sin(a) * r * rnd(.55, 1) + "px");
      p.style.setProperty("--ex", Math.cos(a) * r * rnd(1.5, 2.4) + rnd(-70, 70) + "px");
      p.style.setProperty("--ey", (innerHeight - y) + rnd(30, 260) + "px");   /* then it falls past the fold */
      p.style.setProperty("--r1", rnd(140, 420) + "deg");
      p.style.setProperty("--r2", rnd(520, 1150) + "deg");
      p.style.setProperty("--d", d + "s");
      p.style.setProperty("--dl", rnd(0, .12) + "s");
      host.appendChild(p); drop(p, (d + .9) * 1000); made++;
    }
    if (live < 40) {                                  /* and petals drifting down the page */
      for (i = 0; i < 10; i++) {
        p = petal(host);
        d = rnd(2.1, 3.4);
        p.style.setProperty("--x", rnd(2, Math.max(320, innerWidth) - 20) + "px");
        p.style.setProperty("--sw", rnd(-130, 130) + "px");
        p.style.setProperty("--rot", rnd(240, 900) + "deg");
        p.style.setProperty("--d", d + "s");
        p.style.setProperty("--dl", rnd(0, .5) + "s");
        host.appendChild(p); drop(p, (d + .9) * 1000); made++;
      }
      live += 10;
      setTimeout(function () { live -= 10; }, 4200);
    }
  }

  /* --- fireworks burst at a point --- */
  function burst(x, y) {
    var host = fx(), t = TINT[(Math.random() * TINT.length) | 0];
    var ring = doc.createElement("s");
    ring.style.left = x + "px"; ring.style.top = y + "px";
    ring.style.setProperty("--c", t[0]);
    host.appendChild(ring);
    drop(ring, 800);
    for (var i = 0, n = 24; i < n; i++) {
      var b = doc.createElement("b"), a = (Math.PI * 2 * i) / n + rnd(-.14, .14), r = rnd(54, 140);
      b.style.left = x + "px"; b.style.top = y + "px";
      b.style.setProperty("--c", Math.random() < .45 ? t[1] : t[0]);
      b.style.setProperty("--dx", Math.cos(a) * r + "px");
      b.style.setProperty("--dy", Math.sin(a) * r + rnd(18, 48) + "px");   /* + gravity */
      b.style.animationDelay = rnd(0, .08) + "s";
      host.appendChild(b);
      drop(b, 1400);
    }
  }

  /* --- selectors: buttons and the card shells used across the site --- */
  var CTA = ".w-btn,.btn,a.btn,.nav-cta,.cta,.w-actions a,.w-nav a,.w-header a,.w-hero a,.w-cta-row a," +
    ".w-drawer a,.svc-acts a,.w-acts a,.w-case .acts a,.w-rev-cta a,.w-member-tel a,.pkg-cta a,.hdr a," +
    ".nav-links a,.foot a,.btn-row a,.cta-row a,.price-cta a,.w-fab";
  var BTN = "button," + CTA + ",input[type=submit],[role=button]";
  var CARD = ".w-svc,.w-case,.w-cw,.w-ind,.w-tl,.w-panel,.w-cert,.w-ai-card,.w-rev,.w-founder-card," +
    ".w-pcard,.w-stack-card,.w-car-slide,.w-recover,.w-feat,.mk-card,.b-card,.bi-card,.svc-card," +
    ".rec-card,.demo-card,.t3d-card,.rel-card,.wt-card,.t-card,.pf-card,.car-card,.box3d,.price-hero,.card";
  var LIVE = "a,button,input,select,textarea,label,summary,[role=button],[data-svc-open],[data-lang-toggle]";
  /* dialogs, chrome and forms own their own clicks — no burst, no auto-jump */
  var SKIP = ".wfx,.modal-box,.w-lightbox,.w-drawer,.w-header,.w-foot,footer,nav,form,.hdr,.burger";
  var HOLD = 340, pending = null;

  function hold(url) {
    if (pending) return false;
    var fired = false;
    function go() {
      if (fired) return; fired = true;
      doc.removeEventListener("wheel", go, true);
      doc.removeEventListener("touchstart", go, true);
      doc.removeEventListener("keydown", go, true);
      pending = null;
      location.href = url;
    }
    doc.addEventListener("wheel", go, { capture: true, passive: true });
    doc.addEventListener("touchstart", go, { capture: true, passive: true });
    doc.addEventListener("keydown", go, { capture: true });
    pending = go;
    setTimeout(go, HOLD);
    return true;
  }

  function navNeeded(a) {
    var raw = a.getAttribute("href") || "";
    return a.href && a.target !== "_blank" && !a.hasAttribute("download") &&
      a.origin === location.origin && !/^[#?]/.test(raw) && !/^mailto:|^tel:/.test(a.href);
  }

  doc.addEventListener("click", function (e) {
    if (!e.isTrusted) return;
    var t = e.target, el = t && t.closest ? t : null;
    if (!el) return;

    var btn = el.closest(BTN);
    if (btn) {
      rain(e.clientX, e.clientY);
      if (btn.matches("a") && navNeeded(btn) && hold(btn.href)) e.preventDefault();
    }

    var card = el.closest(CARD);
    if (!card || el.closest(SKIP)) return;
    burst(e.clientX, e.clientY);
    /* a card that is itself a link (the tool and guide indexes) holds the jump
       for the burst, then continues */
    if (card.matches("a") && navNeeded(card) && hold(card.href)) e.preventDefault();
    /* the service grid opens its own detail sheet */
    if (card.hasAttribute("data-svc") || card.querySelector("[data-svc-open]")) return;
    if (el.closest(LIVE)) return;
    /* auto-navigate only through the card's own heading link, so a stray click on
       a decorative card never jumps to its WhatsApp or footer href */
    var link = card.querySelector(".svc-h a,.w-case-h a,.b-t a,.bi-t a,.wt-t a,.t3d-t a,h2 a,h3 a,h4 a");
    if (!link || link.closest(SKIP) || link.target === "_blank") return;
    setTimeout(function () { link.click(); }, 260);
  }, true);
})();
