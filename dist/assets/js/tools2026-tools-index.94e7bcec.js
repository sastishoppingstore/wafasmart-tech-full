/* ============================================================
   WAFA Smart Tech — /tools INDEX page only (2026 home design).
   The shared hub filter in /tools/assets/tools.js already hides cards and
   sections by [data-search]; it writes its result count in English and leaves
   the Roman-Urdu hero note hidden, which is wrong once the home language toggle
   switches this page to اردو. This small script runs after that one and keeps the
   live region, the hint line and the note in step with the view.
   No dependencies, no framework; does nothing if #q is missing.
   ============================================================ */
(function () {
  "use strict";
  var doc = document;
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }

  var q = $("#q"), search = $(".wt-search");
  if (!q || !search) return;

  var UR_NUMS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  function urNum(n) {
    return String(n).split("").map(function (d) { return UR_NUMS[+d]; }).join("");
  }
  function isUr() { return doc.body.getAttribute("lang") === "ur"; }

  var cards = $$(".wt-card[data-search]");
  var total = parseInt(q.getAttribute("data-total"), 10) || cards.length;

  /* one bilingual leaf per dynamic string: data-en/data-ur hold the template,
     {n} is replaced at render time so the toggle can still swap textContent */
  var pill = $("#q-count"), pillNode = pill && pill.querySelector("[data-en]");
  var empty = $("#no-res"), emptyNode = empty && empty.querySelector("[data-en]");
  var hint = $("#q-hint"), hintNode = hint && hint.querySelector("[data-en]");
  var note = $(".wt-ur");

  function fill(node, n) {
    if (!node) return;
    var ur = isUr();
    /* n == null means "the whole catalogue": the plain data-en/data-ur form.
       Urdu has its own singular idiom, so the one/many pick is language-aware. */
    var many = n == null ? false : (ur ? (n === 0 || n > 10) : n !== 1);
    var key = (n == null ? "" : (n === 0 && ur ? "zero-" : many ? "many-" : "one-")) + (ur ? "ur" : "en");
    var tpl = node.getAttribute("data-" + key) || node.getAttribute(ur ? "data-ur" : "data-en") || "";
    var val = n == null ? "" : (ur ? urNum(n) : String(n));
    node.textContent = tpl.replace("{n}", val);
  }

  function sync() {
    var v = q.value.trim().toLowerCase();
    /* tools.js owns card/section visibility; mirror its rule for the read-out */
    var shown = v ? cards.filter(function (c) { return !c.hidden; }).length : null;
    fill(pillNode, shown == null ? total : shown);
    if (empty) {
      empty.hidden = !(v && shown === 0);
      if (!empty.hidden) fill(emptyNode, null);   /* hidden text must not be announced */
    }
    fill(hintNode, null);
    if (note) note.hidden = !isUr();              /* Roman-Urdu line: Urdu view only */
    search.classList.toggle("has-q", !!v);
    var clear = $("#q-clear");
    if (clear) clear.hidden = !v;
  }

  /* static attributes the textContent swap cannot reach: placeholder + aria-label */
  function applyAttrs() {
    var ur = isUr();
    var ph = q.getAttribute(ur ? "data-ph-ur" : "data-ph-en");
    if (ph != null && q.placeholder !== ph) q.placeholder = ph;
    $$("[data-al-en]").forEach(function (el) {
      el.setAttribute("aria-label", ur ? el.getAttribute("data-al-ur") : el.getAttribute("data-al-en"));
    });
    sync();
  }

  q.addEventListener("input", function () { setTimeout(sync, 0); });
  q.addEventListener("search", function () { setTimeout(sync, 0); });
  var clearBtn = $("#q-clear");
  if (clearBtn) clearBtn.addEventListener("click", function () { q.value = ""; q.focus(); sync(); });

  /* the home shell flips the language on a body click — re-read right after it */
  doc.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("[data-lang-toggle]")) setTimeout(applyAttrs, 0);
  });

  applyAttrs();
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", applyAttrs);
})();
