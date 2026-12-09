#!/usr/bin/env node
"use strict";
/* HTML → PDF tool page. Additive only: reads the shared header/footer from an
   already-built /tools page and writes exactly two new files into dist/tools/.
   No catalog, hub, sitemap or existing page is modified.
   Usage: node build/html-to-pdf.js */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const OUT = path.join(DIST, "tools");
const TEMPLATE = path.join(OUT, "case-converter.html");
const SLUG = "html-to-pdf";
const BASE = "https://wafasmart.tech";

const tpl = fs.readFileSync(TEMPLATE, "utf8");

/* ---------- shared chrome (header/footer + hashed asset queries) ---------- */
const header = (tpl.match(/<header class="hdr">[\s\S]*?<\/header>/) || [""])[0]
  .replace(/\s+class="active"\s+aria-current="page"/g, "")
  /* the visible wordmark is the accessible name; the old aria-label did not contain it */
  .replace(/<a class="logo" href="\/index.html" aria-label="Wafa Smart Tech home">/, '<a class="logo" href="/index.html">')
  /* the label is hidden by CSS on phones, so give the icon a name */
  .replace(/<a class="btn btn-sm btn-wa" href="/, '<a class="btn btn-sm btn-wa" aria-label="Chat on WhatsApp" href="');
const footer = (tpl.match(/<footer>[\s\S]*?<\/footer>/) || [""])[0];
const q = (file) => {
  const m = tpl.match(new RegExp(file.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\?v=([a-f0-9]+)"));
  return m ? m[1] : "1";
};
const TOOLS_CSS = "/tools/assets/tools.css?v=" + q("/tools/assets/tools.css");
const TOOLS3D_CSS = "/tools/assets/tools-3d.css?v=" + q("/tools/assets/tools-3d.css");
const TOOLS_JS = "/tools/assets/tools.js?v=" + q("/tools/assets/tools.js");
const TOOLS3D_JS = "/tools/assets/tools-3d.js?v=" + q("/tools/assets/tools-3d.js");
if (!header || !footer) { console.error("template header/footer not found — build /tools first"); process.exit(1); }

const TITLE = "HTML to PDF Converter — one page, no upload | Wafa Smart";
const DESC = "Paste HTML, preview live and save a PDF that fits one page even when content is long. A4, Letter or Legal, custom margins. No upload — runs in your browser.";
const KW = ["html to pdf", "html to pdf converter", "convert html to pdf online", "html code to pdf", "html to pdf free", "html to pdf one page", "fit html on one page pdf", "html to pdf without upload", "html to pdf a4"];

const SAMPLE = `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<title>Invoice WS-1042</title>
<style>
  *{box-sizing:border-box}
  body{font-family:"Segoe UI",Roboto,"Noto Sans",Arial,sans-serif;color:#101828;margin:0;background:#fff}
  .page{max-width:720px;margin:0 auto;padding:36px 40px}
  .top{display:flex;justify-content:space-between;align-items:flex-start;gap:24px;border-bottom:3px solid #25c9bb;padding-bottom:20px}
  .brand{font-size:22px;font-weight:800;letter-spacing:-.02em}
  .brand span{color:#825bff}
  .muted{color:#667085;font-size:12px;line-height:1.65}
  .right{text-align:right}
  h1{font-size:30px;margin:26px 0 4px}
  table{width:100%;border-collapse:collapse;margin-top:22px;font-size:13px}
  th{text-align:left;background:#f2f4f7;padding:10px;border-bottom:1px solid #e4e7ec}
  td{padding:10px;border-bottom:1px solid #eef1f4}
  .r{text-align:right}
  .total{margin:16px 0 0 auto;width:250px;font-size:13px}
  .total div{display:flex;justify-content:space-between;padding:6px 0}
  .total .grand{border-top:2px solid #101828;margin-top:6px;padding-top:10px;font-size:16px;font-weight:700}
  .foot{margin-top:34px;font-size:11px;color:#667085;border-top:1px solid #e4e7ec;padding-top:12px}
</style>
</head>
<body>
<div class="page">
  <div class="top">
    <div>
      <div class="brand">WAFA<span>.</span>SMART TECH</div>
      <div class="muted">Lahore, Pakistan<br>devcommunitypk@gmail.com &middot; 0324 6627054</div>
    </div>
    <div class="muted right">Invoice <b>#WS-1042</b><br>20 Nov 2026<br>Due on receipt</div>
  </div>
  <h1>Invoice</h1>
  <p class="muted">Billed to: Client Name<br>Client address, city</p>
  <table>
    <thead><tr><th>Description</th><th class="r">Qty</th><th class="r">Rate</th><th class="r">Amount</th></tr></thead>
    <tbody>
      <tr><td>Business website &mdash; 6 pages</td><td class="r">1</td><td class="r">14,000</td><td class="r">14,000</td></tr>
      <tr><td>Shared hosting &mdash; 1 year</td><td class="r">1</td><td class="r">0</td><td class="r">0</td></tr>
    </tbody>
  </table>
  <div class="total">
    <div><span>Subtotal</span><span>PKR 14,000</span></div>
    <div><span>Tax</span><span>PKR 0</span></div>
    <div class="grand"><span>Total</span><span>PKR 14,000</span></div>
  </div>
  <div class="foot">Thank you for your business &mdash; Wafa Smart Tech &middot; wafasmart.tech</div>
</div>
</body>
</html>`;

const css = `
/* ---------- HTML → PDF workspace (scoped, additive) ---------- */
.h2p-top{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-bottom:14px}
.h2p-top .h2p-tag{margin-left:auto;display:inline-flex;align-items:center;gap:7px;padding:7px 12px;border-radius:99px;
  border:1px solid rgba(37,211,102,.38);background:rgba(37,211,102,.08);color:#7ee2a8;font-size:.76rem;font-weight:700;letter-spacing:.02em}
.h2p-top .h2p-tag i{width:7px;height:7px;border-radius:50%;background:#25d366;box-shadow:0 0 10px #25d366}
.h2p-bar{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1.3fr);gap:12px 14px;align-items:end;margin-bottom:16px}
.h2p-bar .fld{margin:0}
.h2p-bar .fld select,.h2p-bar .fld input[type=text]{padding:10px 12px;font-size:.92rem}
.h2p-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px}
.h2p-pane{display:flex;flex-direction:column;min-width:0;border:1px solid var(--line);border-radius:var(--r-md);overflow:hidden;background:#070d1d}
.h2p-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;border-bottom:1px solid var(--line);background:rgba(255,255,255,.03)}
.h2p-head b{font-size:.8rem;letter-spacing:.12em;text-transform:uppercase;color:var(--txt-2)}
.h2p-meta{font-size:.74rem;color:var(--txt-3);font-variant-numeric:tabular-nums;white-space:nowrap}
.h2p-code{width:100%;height:440px;margin:0;padding:14px 16px;border:0;border-radius:0;resize:vertical;background:#060b18;color:#d8e3ff;
  font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;font-size:12.5px;line-height:1.62;
  tab-size:2;-moz-tab-size:2;white-space:pre;overflow:auto;outline:none}
.h2p-code:focus-visible{box-shadow:inset 0 0 0 2px rgba(244,196,48,.55)}
.h2p-preview{width:100%;height:440px;border:0;background:#fff;display:block}
.h2p-acts{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:16px}
.h2p-acts .btn{min-height:46px}
.h2p-go{padding-inline:24px;font-size:1rem;letter-spacing:.01em}
.h2p-go svg{width:18px;height:18px}
.h2p-status{margin-left:auto;font-size:.82rem;color:var(--txt-3);min-height:1.2em}
.h2p-status[data-tone=ok]{color:#7ee2a8}
.h2p-status[data-tone=warn]{color:#ffd166}
.h2p-help{margin-top:20px}
.h2p-help h2{font-size:1.1rem;margin:0 0 10px}
.h2p-help ol{margin:0;padding-left:1.15rem;color:var(--txt-2);font-size:.9rem;line-height:1.7}
.h2p-help li{margin-bottom:5px}
.h2p-help h3{font-size:.98rem;margin:16px 0 6px}
.h2p-help .h2p-priv{color:var(--txt-2);font-size:.88rem;line-height:1.7;margin:0}
.h2p-help .ur{margin-top:12px;padding-top:12px;border-top:1px solid var(--line);color:var(--txt-3);font-size:.86rem;line-height:1.8}
.h2p-kbd{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.78em;padding:2px 6px;border:1px solid var(--line-2);border-radius:6px;background:rgba(255,255,255,.05);color:var(--txt-2)}
@media(max-width:900px){
  .h2p-bar{grid-template-columns:repeat(3,1fr)}
  .h2p-grid{grid-template-columns:1fr}
  .h2p-code{height:340px}
  .h2p-preview{height:360px}
}
@media(max-width:520px){
  .h2p-bar{grid-template-columns:1fr 1fr}
  .h2p-bar .fld:nth-child(5){grid-column:1/-1}
  .h2p-code{height:280px;font-size:12px}
  .h2p-preview{height:320px}
  .h2p-acts{gap:8px}
  .h2p-acts .btn{flex:1 1 auto}
  .h2p-acts .h2p-go{flex-basis:100%}
  .h2p-status{margin-left:0;flex-basis:100%;order:5}
}
`;

const iconPdf = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M12 18v-6M9 15l3 3 3-3"/></svg>`;

const jsonld = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "HTML to PDF Converter — WAFA Smart Tech",
      "url": BASE + "/tools/" + SLUG,
      "applicationCategory": "UtilitiesApplication",
      "operatingSystem": "Any",
      "browserRequirements": "Requires a browser with JavaScript",
      "inLanguage": ["en", "ur"],
      "isAccessibleForFree": true,
      "offers": { "@type": "Offer", "price": "0", "priceCurrency": "PKR" },
      "featureList": [
        "Live HTML preview while you type",
        "A4, Letter and Legal page sizes",
        "Portrait and landscape orientation",
        "Six margin presets, including zero",
        "Single-page fit — long HTML is scaled to fit one sheet",
        "Print-ready output with backgrounds preserved",
        "Runs entirely in the browser — no upload"
      ],
      "description": DESC,
      "publisher": { "@type": "Organization", "name": "WAFA Smart Tech", "url": BASE }
    },
    {
      "@type": "HowTo",
      "name": "How to convert HTML to PDF",
      "description": DESC,
      "totalTime": "PT1M",
      "step": [
        { "@type": "HowToStep", "position": 1, "text": "Paste or write HTML in the editor on the left." },
        { "@type": "HowToStep", "position": 2, "text": "Check the live preview and adjust page size, orientation and margins." },
        { "@type": "HowToStep", "position": 3, "text": "Press Generate PDF to open the browser print dialog." },
        { "@type": "HowToStep", "position": 4, "text": "Choose Save as PDF as the destination and save the file." }
      ]
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        { "@type": "Question", "name": "Is the HTML to PDF converter free?", "acceptedAnswer": { "@type": "Answer", "text": "Yes. The tool is a static page with no sign-up, no usage limit and no watermark. Page generation uses the browser's own PDF engine." } },
        { "@type": "Question", "name": "Does my HTML get uploaded anywhere?", "acceptedAnswer": { "@type": "Answer", "text": "No. The code you paste stays in this tab: it is rendered into a local frame, and the PDF is produced by your browser's print-to-PDF feature. There is no server request carrying your HTML." } },
        { "@type": "Question", "name": "Why does it open a print dialog?", "acceptedAnswer": { "@type": "Answer", "text": "Browsers only allow PDF creation through their built-in print engine. In the dialog choose 'Save as PDF' as the destination. That engine renders real text, links and vector graphics better than canvas-based converters." } },
        { "@type": "Question", "name": "Can long HTML be forced onto a single page?", "acceptedAnswer": { "@type": "Answer", "text": "Yes. With Pages set to One page, the tool measures the rendered document against the printable area and scales it down until everything fits on one sheet. Choose Auto instead if you want normal pagination." } },
        { "@type": "Question", "name": "My colours are missing in the PDF — what should I do?", "acceptedAnswer": { "@type": "Answer", "text": "In the print dialog open 'More settings' and tick 'Background graphics'. Chrome and Edge hide page backgrounds by default when printing." } }
      ]
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": BASE + "/" },
        { "@type": "ListItem", "position": 2, "name": "Free Tools", "item": BASE + "/tools" },
        { "@type": "ListItem", "position": 3, "name": "HTML to PDF", "item": BASE + "/tools/" + SLUG }
      ]
    }
  ]
};

const main = `
<div class="wrap"><nav class="bcrumbs" aria-label="Breadcrumb"><a href="/index.html">Home</a><span aria-hidden="true">›</span><a href="/tools/index.html">Free Tools</a><span aria-hidden="true">›</span><span>HTML to PDF</span></nav></div>
<div class="wrap tool-hero">
  <span class="eyebrow">PDF tools · free · no upload</span>
  <h1>HTML to PDF — paste your code, get a one-page PDF</h1>
  <p class="sub">Write or paste HTML on the left and watch it render on the right. Long content is scaled to fit a single sheet, or let it flow across pages when you prefer. Choose the paper size, orientation and margins, then generate with your browser's own print engine — real text, sharp vectors, selectable links.</p>
</div>
<div class="wrap">
  <section class="t-card h2p" aria-label="HTML to PDF workspace">
    <div class="h2p-top">
      <span class="privacy"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 5 6v5c0 4.6 2.9 8.3 7 10 4.1-1.7 7-5.4 7-10V6Z"/><path d="m9 12 2 2 4-4"/></svg> Your HTML never leaves this tab</span>
      <span class="h2p-tag"><i></i> Live preview</span>
    </div>

    <div class="h2p-bar">
      <div class="fld"><label for="h2p-size">Page size</label>
        <select id="h2p-size">
          <option value="A4" selected>A4 — 210 × 297 mm</option>
          <option value="Letter">Letter — 8.5 × 11 in</option>
          <option value="Legal">Legal — 8.5 × 14 in</option>
        </select>
      </div>
      <div class="fld"><label for="h2p-orient">Orientation</label>
        <select id="h2p-orient">
          <option value="portrait" selected>Portrait</option>
          <option value="landscape">Landscape</option>
        </select>
      </div>
      <div class="fld"><label for="h2p-margin">Margins</label>
        <select id="h2p-margin">
          <option value="0">None</option>
          <option value="6mm">6 mm</option>
          <option value="10mm">10 mm</option>
          <option value="12mm" selected>12 mm</option>
          <option value="18mm">18 mm</option>
          <option value="25mm">25 mm</option>
        </select>
      </div>
      <div class="fld"><label for="h2p-fit">Pages</label>
        <select id="h2p-fit">
          <option value="one" selected>One page (fit)</option>
          <option value="auto">Auto (multi-page)</option>
        </select>
      </div>
      <div class="fld"><label for="h2p-name">PDF file name</label>
        <input id="h2p-name" type="text" value="document" autocomplete="off" spellcheck="false" maxlength="80" enterkeyhint="done">
      </div>
    </div>

    <div class="h2p-grid">
      <div class="h2p-pane">
        <div class="h2p-head"><b>HTML editor</b><span class="h2p-meta" id="h2p-count">0 lines</span></div>
        <textarea id="h2p-src" class="h2p-code" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off" aria-label="HTML code"></textarea>
      </div>
      <div class="h2p-pane">
        <div class="h2p-head"><b>Live preview</b><span class="h2p-meta" id="h2p-paper">A4 · portrait</span></div>
        <iframe id="h2p-pv" class="h2p-preview" title="Rendered HTML preview" sandbox="allow-scripts allow-forms allow-modals allow-popups"></iframe>
      </div>
    </div>

    <div class="h2p-acts">
      <button id="h2p-go" class="btn h2p-go" type="button">${iconPdf} Generate PDF</button>
      <button id="h2p-sample" class="btn btn-ghost" type="button">Load sample</button>
      <button id="h2p-open" class="btn btn-ghost" type="button">Open in new tab</button>
      <button id="h2p-clear" class="btn btn-ghost" type="button">Clear</button>
      <span class="h2p-status" id="h2p-status" role="status" aria-live="polite"></span>
    </div>
    <p class="hint">With <b>One page</b> selected, long HTML is measured and scaled down so the whole document lands on a single sheet. Generate PDF opens the browser print dialog — pick <b>Save as PDF</b> as the destination. If your page uses background colours, enable <b>Background graphics</b> in the dialog. On a phone, if the dialog does not appear, use <b>Open in new tab</b> and print from that tab. <span class="h2p-kbd">Ctrl</span> or <span class="h2p-kbd">Cmd</span> + <span class="h2p-kbd">Enter</span> also generates the PDF.</p>
  </section>

  <section class="t-card h2p-help" aria-labelledby="h2p-how">
    <h2 id="h2p-how">How this converter works</h2>
    <ol>
      <li>Your HTML is rendered inside an isolated frame in this tab — nothing is sent to a server.</li>
      <li>Page size, orientation and margins are written into a temporary <code>@page</code> rule for the print job.</li>
      <li>In <b>One page</b> mode the rendered height is measured against the printable area and the document is scaled until everything fits; pick <b>Auto</b> to keep normal pagination.</li>
      <li>The browser's print engine produces the PDF, so text stays selectable and links keep working.</li>
      <li>External images and fonts must be reachable from this browser; local <code>file://</code> assets will not load.</li>
    </ol>
    <h3 id="h2p-privacy">Privacy</h3>
    <p class="h2p-priv">The editor, the preview and the print document all run in your own browser. Drafts are saved to this device's local storage so a refresh does not lose your code; use <b>Clear</b> to remove the draft.</p>
    <p class="ur" lang="ur" dir="rtl">اردو: ایڈیٹر میں اپنا ایچ ٹی ایم ایل لکھیں یا پیسٹ کریں، دائیں طرف پیش نظارہ دیکھیں، پھر «Generate PDF» دبائیں اور پرنٹ ڈائیلاگ میں «Save as PDF» منتخب کریں۔ آپ کا کوڈ کہیں اپ لوڈ نہیں ہوتا۔ اگر مواد ایک صفحے سے زیادہ ہو تو «One page» منتخب ہونے پر وہ خودکار طور پر چھوٹا کر کے ایک ہی صفحے پر آ جاتا ہے۔</p>
  </section>
</div>
`;

const script = `
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var src = $("h2p-src"), pv = $("h2p-pv"), count = $("h2p-count"), paper = $("h2p-paper"),
      size = $("h2p-size"), orient = $("h2p-orient"), margin = $("h2p-margin"), fit = $("h2p-fit"),
      name = $("h2p-name"), status = $("h2p-status"), pf = $("h2p-print");
  var KEY = "wst_html_pdf_v1";
  var SAMPLE = $("h2p-sample-src").textContent;
  var renderT = 0, saveT = 0, busy = false;
  var PAPER = { A4: [210, 297], Letter: [215.9, 279.4], Legal: [215.9, 355.6] };
  var MM_PX = 96 / 25.4;
  var MIN_ZOOM = 0.01; /* last-resort scale so even huge documents stay on one sheet */

  function note(text, tone) {
    status.textContent = text || "";
    if (tone) status.setAttribute("data-tone", tone); else status.removeAttribute("data-tone");
  }

  /* page style + optional <title> (the title becomes the PDF file name) */
  function inject(html, forPrint, zoom) {
    var doc = String(html || "");
    if (!doc.trim()) return "<!doctype html><html><head><meta charset='utf-8'></head><body></body></html>";
    var fitCss = (zoom && zoom < 0.9999) ? "html{zoom:" + Number(zoom).toFixed(4) + "}" : "";
    var pageCss = "<style data-h2p>@page{size:" + size.value + " " + orient.value + ";margin:" + margin.value + "}" +
      "html{-webkit-print-color-adjust:exact;print-color-adjust:exact}" + fitCss + "</style>";
    var isDoc = /<html[\\s>]/i.test(doc);
    var vp = /<meta[^>]+name=["']?viewport/i.test(doc) ? "" : "<meta name='viewport' content='width=device-width,initial-scale=1'>";
    if (!isDoc) {
      doc = "<!doctype html><html><head><meta charset='utf-8'>" + vp +
        pageCss + "</head><body>" + doc + "</body></html>";
    } else if (/<head[^>]*>/i.test(doc)) {
      doc = doc.replace(/<head[^>]*>/i, function (m) { return m + vp + pageCss; });
    } else if (/<html[^>]*>/i.test(doc)) {
      doc = doc.replace(/<html[^>]*>/i, function (m) { return m + "<head>" + vp + pageCss + "</head>"; });
    } else {
      doc = pageCss + doc;
    }
    if (!forPrint) return doc;

    var file = (name.value || "document").replace(/[\\\\/:*?"<>|]+/g, "-").replace(/\\.pdf$/i, "").trim() || "document";
    var titleTag = "<title>" + file.replace(/</g, "") + "</title>";
    if (/<title[\\s>]/i.test(doc)) return doc.replace(/<title[^>]*>[\\s\\S]*?<\\/title>/i, titleTag);
    if (/<head[^>]*>/i.test(doc)) return doc.replace(/<head[^>]*>/i, function (m) { return m + titleTag; });
    return doc.replace(/<html[^>]*>/i, function (m) { return m + "<head>" + titleTag + "</head>"; });
  }

  function metrics() {
    var n = src.value ? src.value.split("\\n").length : 0;
    count.textContent = n + " line" + (n === 1 ? "" : "s") + " · " + src.value.length.toLocaleString() + " chars";
    paper.textContent = size.value + " · " + orient.value + " · " + (fit.value === "one" ? "1 page" : "auto");
  }

  function render() {
    pv.srcdoc = inject(src.value, false);
    metrics();
  }

  function scheduleRender() {
    clearTimeout(renderT);
    renderT = setTimeout(render, 260);
  }
  function scheduleSave() {
    clearTimeout(saveT);
    saveT = setTimeout(function () {
      try {
        localStorage.setItem(KEY, JSON.stringify({
          src: src.value, name: name.value, size: size.value, orient: orient.value, margin: margin.value, fit: fit.value
        }));
      } catch (e) {}
    }, 650);
  }

  /* printable content box in CSS pixels (1 in = 96 px) */
  function dims() {
    var d = PAPER[size.value] || PAPER.A4;
    var wmm = orient.value === "landscape" ? d[1] : d[0];
    var hmm = orient.value === "landscape" ? d[0] : d[1];
    var m = parseFloat(margin.value) || 0;
    return { w: Math.max(1, (wmm - 2 * m) * MM_PX), h: Math.max(1, (hmm - 2 * m) * MM_PX) };
  }

  /* wait for webfonts and images so the measured height is the final one */
  function waitAssets(doc, done) {
    var finished = false, imgsLeft = 0, fontsLeft = 1, timer;
    function finish() { if (finished) return; finished = true; clearTimeout(timer); done(); }
    function maybe() { if (imgsLeft <= 0 && fontsLeft <= 0) finish(); }
    timer = setTimeout(finish, 4000);
    var list = doc.images || [];
    for (var i = 0; i < list.length; i++) {
      if (!list[i].complete) {
        imgsLeft++;
        list[i].addEventListener("load", function () { imgsLeft--; maybe(); }, { once: true });
        list[i].addEventListener("error", function () { imgsLeft--; maybe(); }, { once: true });
      }
    }
    if (doc.fonts && doc.fonts.ready) {
      doc.fonts.ready.then(function () { fontsLeft--; maybe(); }, function () { fontsLeft--; maybe(); });
    } else {
      fontsLeft--;
    }
    maybe();
  }

  /* One page: binary-search the largest zoom whose rendered height still fits
     the sheet. Reflow means height is not linear in zoom, so measuring beats
     a single ratio. */
  function applyFit(doc, box) {
    var root = doc.documentElement;
    if (fit.value !== "one") { root.style.zoom = ""; return 1; }
    /* compare against the frame's integer viewport height: scrollHeight is
       rounded, and the printable height is fractional (mm converted to px) */
    var P = doc.defaultView ? doc.defaultView.innerHeight : box.h;
    var lo = MIN_ZOOM, hi = 1, i, mid;
    root.style.zoom = "1";
    if (root.scrollHeight <= P) return 1;
    root.style.zoom = String(lo);
    if (root.scrollHeight > P) return lo;
    for (i = 0; i < 14; i++) {
      mid = (lo + hi) / 2;
      root.style.zoom = String(mid);
      if (root.scrollHeight <= P) lo = mid; else hi = mid;
    }
    var z = Math.max(MIN_ZOOM, lo - 0.002);
    root.style.zoom = String(z);
    return z;
  }

  /* Load the composed print document at the exact printable size, then call back. */
  function printReady(fn) {
    var box = dims();
    busy = true;
    pf.style.width = box.w + "px";
    pf.style.height = box.h + "px";
    pf.onload = function () {
      pf.onload = null;
      var doc = pf.contentDocument;
      if (!doc) { busy = false; note("Could not build the print document.", "warn"); return; }
      waitAssets(doc, function () {
        var z = applyFit(doc, box);
        busy = false;
        fn(doc, box, z);
      });
    };
    pf.srcdoc = inject(src.value, true);
  }

  function generate() {
    if (!src.value.trim()) { note("Add some HTML first.", "warn"); src.focus(); return; }
    if (busy) { note("Still preparing the previous document…", "warn"); return; }
    note("Preparing the print view…");
    printReady(function (doc, box, z) {
      var msg = (fit.value === "one" && z < 0.995)
        ? "Fitted to one page at " + Math.max(1, Math.round(z * 100)) + "% — print dialog opened."
        : "Print dialog opened — choose Save as PDF.";
      setTimeout(function () {
        try {
          pf.contentWindow.focus();
          pf.contentWindow.print();
          note(msg, "ok");
        } catch (e) {
          note("Print dialog was blocked. Use Open in new tab and print from there.", "warn");
        }
      }, 150);
    });
  }

  /* restore draft */
  var saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
  if (saved && typeof saved.src === "string") {
    src.value = saved.src;
    if (saved.name) name.value = saved.name;
    if (saved.size) size.value = saved.size;
    if (saved.orient) orient.value = saved.orient;
    if (saved.margin) margin.value = saved.margin;
    if (saved.fit) fit.value = saved.fit;
  } else {
    src.value = SAMPLE;
  }

  src.addEventListener("input", function () { scheduleRender(); scheduleSave(); });
  [size, orient, margin, fit].forEach(function (el) { el.addEventListener("change", function () { render(); scheduleSave(); }); });
  name.addEventListener("input", scheduleSave);

  /* Tab inserts two spaces instead of leaving the editor */
  src.addEventListener("keydown", function (e) {
    if (e.key === "Tab" && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      var s = src.selectionStart, t = src.selectionEnd;
      src.value = src.value.slice(0, s) + "  " + src.value.slice(t);
      src.selectionStart = src.selectionEnd = s + 2;
      scheduleRender(); scheduleSave();
    }
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); generate(); }
  });

  $("h2p-go").addEventListener("click", generate);
  /* some mobile browsers refuse to print a sub-frame, so the composed document
     can be opened as a top-level page and printed from there */
  $("h2p-open").addEventListener("click", function () {
    if (!src.value.trim()) { note("Add some HTML first.", "warn"); src.focus(); return; }
    if (busy) { note("Still preparing the previous document…", "warn"); return; }
    /* open the tab inside the click so pop-up blockers allow it, then fill it in */
    var w = window.open("", "_blank");
    if (!w) { note("Pop-up blocked — allow pop-ups for this site and try again.", "warn"); return; }
    try {
      w.document.write("<!doctype html><meta charset='utf-8'><title>Preparing…</title><body style='margin:0;padding:32px;font:15px/1.6 system-ui,sans-serif;color:#101828'>Preparing your document…</body>");
      w.document.close();
    } catch (e) {}
    note("Preparing the document…");
    printReady(function (doc, box, z) {
      var html = inject(src.value, true, z);
      try {
        w.document.open();
        w.document.write(html);
        w.document.close();
        note("Opened in a new tab — press Ctrl/Cmd + P and choose Save as PDF.", "ok");
      } catch (e) {
        note("Could not write to the new tab. Allow pop-ups and try again.", "warn");
        try { w.close(); } catch (e2) {}
      }
    });
  });

  $("h2p-sample").addEventListener("click", function () {
    src.value = SAMPLE; render(); scheduleSave();
    note("Sample loaded.", "ok");
  });
  $("h2p-clear").addEventListener("click", function () {
    src.value = ""; render(); scheduleSave(); note("Editor cleared."); src.focus();
  });

  render();
})();
`;

const manifest = {
  id: "/tools/" + SLUG,
  name: "HTML to PDF — WAFA Smart Tech",
  short_name: "HTML→PDF",
  description: DESC,
  start_url: "/tools/" + SLUG,
  scope: "/tools/",
  display: "standalone",
  orientation: "any",
  lang: "en",
  dir: "ltr",
  background_color: "#050d20",
  theme_color: "#050d20",
  categories: ["utilities", "productivity"],
  prefer_related_applications: false,
  icons: [
    { src: "/assets/img/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "/assets/img/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "/assets/img/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
  ],
  shortcuts: [{ name: "All free tools", short_name: "All tools", url: "/tools/", icons: [{ src: "/assets/img/icon-192.png", sizes: "192x192", type: "image/png" }] }]
};

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const page = `<!doctype html>
<html lang="en" dir="ltr" data-page="tools/${SLUG}.html">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(TITLE)}</title>
<meta name="description" content="${esc(DESC)}">
<link rel="canonical" href="${BASE}/tools/${SLUG}">
<link rel="alternate" hreflang="en" href="${BASE}/tools/${SLUG}"><link rel="alternate" hreflang="ur" href="${BASE}/tools/${SLUG}"><link rel="alternate" hreflang="x-default" href="${BASE}/tools/${SLUG}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="website"><meta property="og:site_name" content="WAFA Smart Tech">
<meta property="og:title" content="${esc(TITLE)}"><meta property="og:description" content="${esc(DESC)}">
<meta property="og:url" content="${BASE}/tools/${SLUG}"><meta property="og:image" content="${BASE}/assets/img/og-cover.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(TITLE)}"><meta name="twitter:description" content="${esc(DESC)}"><meta name="twitter:image" content="${BASE}/assets/img/og-cover.jpg">
<meta name="theme-color" content="#050d20"><meta name="format-detection" content="telephone=no">
<meta name="author" content="WAFA Smart Tech, Lahore">
<link rel="icon" href="/assets/img/favicon-32.png" sizes="32x32"><link rel="icon" href="/assets/img/favicon-16.png" sizes="16x16">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png"><link rel="manifest" href="/tools/${SLUG}.webmanifest">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="HTML→PDF"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="preload" href="/assets/css/styles.css" as="style"><link rel="stylesheet" href="/assets/css/styles.css">
<link rel="stylesheet" href="${TOOLS_CSS}">
<link rel="stylesheet" href="${TOOLS3D_CSS}">
<script type="application/ld+json">${JSON.stringify(jsonld)}</script>
<style>${css}</style>
</head>
<body dir="ltr">${header}<main id="main" class="tools-main" data-slug="${SLUG}" data-cat="pdf">${main}</main>${footer}
<iframe id="h2p-print" title="Print document" aria-hidden="true" tabindex="-1" style="position:fixed;left:-10000px;top:0;width:1024px;height:800px;border:0;opacity:0;pointer-events:none"></iframe>
<script type="text/plain" id="h2p-sample-src">${SAMPLE.replace(/<\/script/gi, "<\\/script")}</script>
<script src="/assets/js/main.js" defer></script>
<script src="${TOOLS_JS}" defer></script>
<script src="${TOOLS3D_JS}" defer></script>
<script>${script}</script>
</body>
</html>`;

fs.writeFileSync(path.join(OUT, SLUG + ".html"), page);
fs.writeFileSync(path.join(OUT, SLUG), page);
fs.writeFileSync(path.join(OUT, SLUG + ".webmanifest"), JSON.stringify(manifest, null, 1));

/* register the page in the sitemap TOOLS block (idempotent) */
const SM = path.join(DIST, "sitemap.xml");
if (fs.existsSync(SM)) {
  let sm = fs.readFileSync(SM, "utf8");
  const loc = `${BASE}/tools/${SLUG}.html`;
  if (!sm.includes(loc + "</loc>") && sm.includes("<!-- /TOOLS -->")) {
    const entry = `  <url><loc>${loc}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>\n`;
    sm = sm.replace("  <!-- /TOOLS -->", entry + "  <!-- /TOOLS -->");
    fs.writeFileSync(SM, sm);
  }
}
console.log("wrote dist/tools/" + SLUG + ".html (" + Buffer.byteLength(page) + " bytes), extensionless copy + webmanifest");
