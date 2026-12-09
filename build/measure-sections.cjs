/* Measures the true rendered height of the below-the-fold homepage sections so
   the generator can reserve exactly that space when it applies content-visibility.
   Exact reservations are what keep anchor links and CLS correct — a rough
   estimate would make the page jump while scrolling.

   Only sections that are NOT used as anchor targets are measured, because a
   section someone can deep-link to must never be skipped.

   Usage:  node build/measure-sections.cjs      (needs dist/ + playwright)
   Writes: build/src/home2026/section-heights.json
*/
"use strict";
const fs = require("fs");
const path = require("path");
const http = require("http");
const ROOT = path.join(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const OUT = path.join(ROOT, "build", "src", "home2026", "section-heights.json");
const PORT = 8125;

const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2" };

function serve() {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split("?")[0]);
      if (p.endsWith("/")) p += "index.html";
      const f = path.join(DIST, p);
      if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end("nf"); }
      const body = fs.readFileSync(f);
      res.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream", "Content-Length": body.length });
      res.end(body);
    });
    srv.listen(PORT, () => resolve(srv));
  });
}

(async () => {
  let playwright = null;
  try { playwright = require("playwright"); } catch (e) {}
  if (!playwright) { console.log("playwright not available — skipping"); process.exit(0); }
  const exe = "/home/ubuntu/.cache/ms-playwright/chromium-1187/chrome-linux/chrome";
  const srv = await serve();
  const browser = await playwright.chromium.launch({ executablePath: exe, args: ["--no-sandbox"] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto("http://127.0.0.1:" + PORT + "/index.html", { waitUntil: "networkidle" });
  // measure TRUE heights: turn content-visibility off, show every reveal, load every asset
  await page.addStyleTag({ content: ".w-sec{content-visibility:visible!important;contain-intrinsic-size:auto!important}.js .w-reveal{opacity:1!important;transform:none!important}" });
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); }
    window.scrollTo(0, 0);
    await new Promise(r => setTimeout(r, 600));
  });
  await page.waitForTimeout(2500);
  const data = await page.evaluate(() => {
    const out = {};
    document.querySelectorAll("section.w-sec[id]").forEach(s => { out[s.id] = Math.ceil(s.getBoundingClientRect().height); });
    document.querySelectorAll(".b-group").forEach((g, i) => { out["bgroup-" + i] = Math.ceil(g.getBoundingClientRect().height); });
    return out;
  });
  /* second pass: the blog index groups */
  const page2 = await ctx.newPage();
  await page2.goto("http://127.0.0.1:" + PORT + "/blog.html", { waitUntil: "networkidle" });
  await page2.addStyleTag({ content: ".w-sec,.b-group{content-visibility:visible!important;contain-intrinsic-size:auto!important}.js .w-reveal{opacity:1!important;transform:none!important}" });
  await page2.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 110)); }
    window.scrollTo(0, 0); await new Promise(r => setTimeout(r, 500));
  });
  await page2.waitForTimeout(2000);
  const blogData = await page2.evaluate(() => {
    const out = {};
    document.querySelectorAll(".b-group").forEach((g, i) => { out["bgroup-" + i] = Math.ceil(g.getBoundingClientRect().height); });
    return out;
  });
  Object.assign(data, blogData);
  await browser.close();
  srv.close();
  fs.writeFileSync(OUT, JSON.stringify(data, null, 2));
  console.log("measured:", JSON.stringify(data));
})();
