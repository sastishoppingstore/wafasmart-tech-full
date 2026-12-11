"use strict";

// Explicit HTTPS origins only. The embedded view is never a mirror or screenshot.
// Recheck an origin here before adding it: it must permit wafasmart.tech to frame it.
const frameAllowed = new Set([
  "https://alsyedtravels.pk",
  "https://brightnewspk.online",
  "https://qureshijobhunter.online",
  "https://masarumrahtaxi.com"
]);
const directOnly = new Set([
  "https://yasco.tech",
  "https://yafco.tech",
  "https://fileen.store"
]);
const e = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const l = (en, ur, local) => `<span data-en="${e(en)}" data-ur="${e(ur)}">${e(local ? ur : en)}</span>`;

function render(row, ur) {
  const [,name,urduName,industry,urduIndustry,href] = row;
  const {origin,hostname,protocol,username,password} = new URL(href);
  if (protocol !== "https:" || username || password || !(frameAllowed.has(origin) || directOnly.has(origin))) {
    throw new Error("Unverified WAFA client URL: " + href);
  }
  const title = ur ? urduName : name;
  const inline = frameAllowed.has(origin);
  const caption = inline
    ? l("Scroll the real homepage inside this panel. If it does not load, open the live site below.","اصل ہوم پیج اس باکس میں اسکرول کریں۔ اگر نہ کھلے تو نیچے موجود لنک سے اصل سائٹ کھولیں۔",ur)
    : l("This site does not allow a reliable embedded preview. Open its real homepage in a new tab.","اس سائٹ کا پیش نظارہ یہاں نہیں کھلتا۔ اصل ہوم پیج نئے ٹیب میں کھولیں۔",ur);
  const preview = inline ? `<details class="wc-client-details" data-wc-client-preview="${e(href)}" data-wc-client-title="${e(title + (ur ? " کا اصل ہوم پیج" : " live homepage"))}">
  <summary>${l("Open scrollable preview","اسکرول والا پری ویو کھولیں",ur)}</summary>
  <div class="wc-client-viewport"></div><p class="wc-client-note">${caption}</p>
  <noscript>${l("Open the live site using the link below.","نیچے موجود لنک سے اصل سائٹ کھولیں۔",ur)}</noscript></details>`
    : `<p class="wc-client-note">${caption}</p>`;
  return `<article class="wc-card wc-client-card">
  <div class="wc-card-body">
    <span class="wc-kicker">${l("Real client website","اصل کلائنٹ ویب سائٹ",ur)}</span>
    <h3>${l(name,urduName,ur)}</h3>
    <p>${l(industry,urduIndustry,ur)} <span aria-hidden="true">·</span> <bdi dir="ltr">${e(hostname)}</bdi></p>
    ${preview}
    <div class="wc-card-footer"><a class="wc-btn" href="${e(href)}" target="_blank" rel="noopener noreferrer">${l("Open live site (new tab)","اصل سائٹ نئے ٹیب میں کھولیں",ur)} <span aria-hidden="true">↗</span></a></div>
  </div></article>`;
}

const style = `<style id="wc-client-preview-style">
.wc-client-card .wc-card-body{gap:.62rem}
.wc-client-card .wc-card-footer{padding-top:.42rem}
.wc-client-details{border:1px solid #67959188;border-radius:8px;overflow:hidden}
.wc-client-details summary{display:list-item;cursor:pointer;min-height:44px;padding:.65rem .7rem;line-height:1.45;background:#173d42;color:#e5fff6;font-weight:720;font-size:.87rem}
.wc-client-details summary:hover{background:#23525b}
.wc-client-details summary:focus-visible{outline:2px solid #f4d499;outline-offset:-2px}
.wc-client-viewport{width:100%;background:#fff}
.wc-client-viewport iframe{display:block;width:100%;height:clamp(220px,55vh,440px);border:0}
.wc-client-details .wc-client-note,.wc-client-details noscript{display:block;padding:.65rem}
</style>`;

const script = `<script id="wc-client-preview-script">
for (const d of document.querySelectorAll("details[data-wc-client-preview]")) {
  const viewport = d.querySelector(".wc-client-viewport");
  const update = () => {
    if (!d.open) { viewport.replaceChildren(); return; }
    if (viewport.firstChild) return;
    const frame = document.createElement("iframe");
    frame.title = d.dataset.wcClientTitle;
    frame.loading = "lazy";
    frame.referrerPolicy = "no-referrer";
    frame.setAttribute("sandbox","allow-scripts allow-same-origin");
    frame.src = d.dataset.wcClientPreview;
    viewport.append(frame);
  };
  d.addEventListener("toggle",update);
  update();
}
</script>`;

module.exports = {render,style,script,canEmbed:href=>frameAllowed.has(new URL(href).origin)};
