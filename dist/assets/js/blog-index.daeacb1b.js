/* ============================================================
   WAFA SMART TECH — BLOG INDEX behaviour (index only)
   Loaded with `defer` from dist/blog.html; article pages never load it.

   Progressive enhancement: every guide is a real link in the HTML and the
   search box posts to /blog.html, where the renderer pre-filters (?q=,
   ?topic=). With JavaScript off nothing is hidden and nothing breaks.
   ============================================================ */
(function () {
  "use strict";
  var doc = document;
  function $$(s, c) { return [].slice.call((c || doc).querySelectorAll(s)); }

  var form = doc.getElementById("bi-search-form");
  var input = doc.getElementById("bi-q");
  var clearBtn = doc.getElementById("bi-clear");
  var countEl = doc.getElementById("bi-count");
  var hitsEl = doc.getElementById("bi-hits");
  var hitGrid = doc.getElementById("bi-hit-grid");
  var emptyEl = doc.getElementById("bi-empty");
  var hitsHead = doc.querySelector("#bi-hits .bi-ghead h2");
  var latestEl = doc.getElementById("bi-latest");
  var groups = $$(".bi-group");
  var cards = $$(".bi-card");
  var chips = $$(".bi-chip[data-bi-filter]");
  /* the shipped count line is built from [data-en] spans; snapshot them so the
     first live render can replace the markup without leaving stale nodes */
  var staticCount = countEl ? [].slice.call(countEl.childNodes) : [];
  var noscript = $$("noscript");
  if (chips.length) noscript.forEach(function (n) { n.parentNode.removeChild(n); });
  if (!form || !input || !cards.length) return;

  /* index-time search haystack lives on each card as data-t / data-k / data-g */
  var list = cards.map(function (c) {
    return {
      el: c,
      t: (c.getAttribute("data-t") || "").toLowerCase(),
      k: (c.getAttribute("data-k") || "").toLowerCase(),
      g: c.getAttribute("data-g") || "",
      inHits: !!(hitGrid && hitGrid.contains(c))
    };
  });
  var allCards = list.filter(function (x) { return !x.inHits; });

  function show(el, on) { if (el) { on ? el.removeAttribute("hidden") : el.setAttribute("hidden", ""); } }
  function isUr() { return doc.body.getAttribute("lang") === "ur"; }
  /* mirror the server-rendered hits panel so JS and no-JS show the same thing */
  var hitSrc = list.filter(function (x) { return x.inHits; });
  var hitPool = hitSrc.map(function (x) { return x.el.cloneNode(true); });
  var hitUsed = hitSrc.map(function () { return false; });
  function takeHitCard(needle) {
    for (var i = 0; i < hitSrc.length; i++) {
      if (hitUsed[i]) continue;
      if (hitSrc[i].t.indexOf(needle) > -1 || hitSrc[i].k.indexOf(needle) > -1) {
        hitUsed[i] = true;
        return hitPool[i];
      }
    }
    return null;
  }

  function activeChip() {
    var on = doc.querySelector(".bi-chip.on[data-bi-filter]");
    return on ? (on.getAttribute("data-bi-filter") || "all") : "all";
  }
  function chipLabel(id) {
    var found = null;
    chips.forEach(function (c) { if (c.getAttribute("data-bi-filter") === id) found = c; });
    if (!found) return "";
    /* the chip's own label is the first [data-en] span; <em> holds the count */
    var spans = $$("[data-en]", found);
    var span = spans[0];
    if (!span) return found.textContent.trim();
    return isUr() ? span.getAttribute("data-ur") : span.getAttribute("data-en");
  }

  function headCount(node, n, one, many) {
    if (!node) return;
    var ur = isUr();
    var pair = n === 1 ? one : many;
    node.textContent = n + " " + (ur ? pair[1] : pair[0]);
    node.setAttribute("data-en", n + " " + pair[0]);
    node.setAttribute("data-ur", n + " " + pair[1]);
  }

  /* the visible results line — both languages are rebuilt, never hardcoded */
  function label(shown, total, searching, topic) {
    if (!countEl) return;
    var ur = isUr();
    var text;
    if (searching) {
      text = ur
        ? shown + " / " + total + " گائیڈز آپ کی تلاش سے میل کھاتے ہیں"
        : shown + " of " + total + ' guides match \u201C' + input.value.trim() + '\u201D';
    } else if (topic !== "all") {
      text = ur ? shown + " گائیڈز · " + chipLabel(topic) : shown + " guides · " + chipLabel(topic);
    } else {
      text = ur
        ? total + " گائیڈز شائع شدہ — ہر ہفتے نئی شامل ہوتی ہیں"
        : total + " guides published — new ones added every week";
    }
    /* the shipped count line is built from [data-en] spans; once JS writes a
       plain live string those nodes are dropped so nothing double-translates */
    if (staticCount.length) {
      while (countEl.firstChild) countEl.removeChild(countEl.firstChild);
      staticCount = [];
    }
    countEl.textContent = text;
  }

  var staticCount = countEl ? [].slice.call(countEl.childNodes) : [];

  function update() {
    var q = input.value.trim().toLowerCase();
    var topic = activeChip();
    var searching = q.length > 0;
    var perGroup = {}, shownMain = 0;

    allCards.forEach(function (x) {
      var ok = searching ? false : (topic === "all" || x.g === topic);
      show(x.el, ok);
      if (ok) { shownMain++; perGroup[x.g] = (perGroup[x.g] || 0) + 1; }
    });
    groups.forEach(function (g) {
      var id = g.getAttribute("data-bi-group");
      show(g, searching ? false : (topic === "all" || perGroup[id]));
    });
    show(latestEl, !(searching || topic === "all"));

    /* results panel: keep the server-rendered cards that still match the
       query, and swap in an equivalent card from the pool for the rest */
    var shown = 0;
    if (hitGrid) {
      hitUsed = hitUsed.map(function () { return false; });
      [].slice.call(hitGrid.children).forEach(function (node) {
        var t = (node.getAttribute("data-t") || "").toLowerCase();
        var k = (node.getAttribute("data-k") || "").toLowerCase();
        var keep = searching && (t.indexOf(q) > -1 || k.indexOf(q) > -1);
        if (keep) { node.removeAttribute("hidden"); shown++; return; }
        if (!searching) { node.setAttribute("hidden", ""); return; }
        var swap = takeHitCard(q);
        if (swap) { swap.removeAttribute("hidden"); hitGrid.replaceChild(swap, node); shown++; }
        else node.setAttribute("hidden", "");
      });
    } else {
      list.forEach(function (x) {
        if (!x.inHits) return;
        var ok = searching && (x.t.indexOf(q) > -1 || x.k.indexOf(q) > -1);
        if (ok) shown++;
        show(x.el, ok);
      });
    }

    show(hitsEl, searching);
    if (searching) {
      show(emptyEl, shown === 0);
      headCount(hitsHead, shown, ["result", "نتیجہ"], ["results", "نتائج"]);
      if (shown === 0 && emptyEl) {
        emptyEl.textContent = isUr()
          ? 'کوئی گائیڈ نہیں ملی: "' + input.value.trim() + '"'
          : 'No guide matches "' + input.value.trim() + '" — try a shorter word like bisp, solar or POS.';
      }
    } else if (hitsHead) {
      var total = allCards.length;
      hitsHead.textContent = String(total);
      hitsHead.setAttribute("data-en", total + " results");
      hitsHead.setAttribute("data-ur", total + " نتائج");
    }

    form.classList.toggle("has-val", input.value.length > 0);
    label(searching ? shown : shownMain, allCards.length, searching, topic);
  }

  /* ---------- events ---------- */
  var pending = false;
  function queue() {
    if (pending) return;
    pending = true;
    (window.requestAnimationFrame || function (f) { setTimeout(f, 16); })(function () { pending = false; update(); });
  }
  input.addEventListener("input", queue);
  input.addEventListener("search", queue);
  form.addEventListener("submit", function (e) { e.preventDefault(); update(); });

  doc.addEventListener("click", function (e) {
    var chip = e.target.closest && e.target.closest(".bi-chip[data-bi-filter]");
    if (!chip) return;
    e.preventDefault();
    chips.forEach(function (c) {
      var on = c === chip;
      c.classList.toggle("on", on);
      c.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (input.value) input.value = "";
    update();
  });

  if (clearBtn) {
    /* type="reset" is the no-JS-friendly fallback: JS stops it resetting and
       clears the field itself, so the button works either way */
    clearBtn.type = "button";
    clearBtn.addEventListener("click", function () {
      input.value = "";
      update();
      input.focus();
      try { history.replaceState(null, "", location.pathname + location.hash); } catch (err) {}
    });
  }

  doc.addEventListener("keydown", function (e) {
    if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (doc.activeElement && doc.activeElement.tagName || "").toUpperCase();
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    e.preventDefault();
    input.focus();
    input.select();
  });

  /* keep our generated strings in step with the EN / اردو toggle */
  if (window.MutationObserver) {
    new MutationObserver(update).observe(doc.body, { attributes: true, attributeFilter: ["lang"] });
  }

  /* first paint: honour a server-rendered ?topic= / ?q= state */
  chips.forEach(function (c) { c.setAttribute("aria-pressed", c.classList.contains("on") ? "true" : "false"); });
  update();
})();
