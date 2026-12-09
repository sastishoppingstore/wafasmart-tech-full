/* Copies the site-wide celebration script into dist under a content-hashed name
   and adds one <script> tag to every HTML page that does not reference it yet.
   Runs after redesign-home.js (which names the current version) and touches
   markup only — no page's own CSS or layout changes. */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = path.join(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const SRC = path.join(__dirname, "src", "js", "celebrate.js");

const src = fs.readFileSync(SRC, "utf8");
const file = "celebrate." + crypto.createHash("sha1").update(src).digest("hex").slice(0, 8) + ".js";
const url = "/assets/js/" + file;
fs.mkdirSync(path.join(DIST, "assets", "js"), { recursive: true });
fs.writeFileSync(path.join(DIST, "assets", "js", file), src);
fs.readdirSync(path.join(DIST, "assets", "js")).forEach(f => {
  if (/^celebrate(\..*)?\.js$/.test(f) && f !== file) fs.unlinkSync(path.join(DIST, "assets", "js", f));
});

let touched = 0, pages = 0;
(function walk(d) {
  fs.readdirSync(d, { withFileTypes: true }).forEach(e => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (e.name !== "node_modules" && e.name !== "demo-backups") walk(p); return; }
    if (!/\.html$/.test(e.name)) return;
    pages++;
    const html = fs.readFileSync(p, "utf8");
    /* refresh an older version in place instead of stacking a second tag */
    if (/\/assets\/js\/celebrate\.[0-9a-f]{8}\.js/.test(html)) {
      const fixed = html.replace(/\/assets\/js\/celebrate\.[0-9a-f]{8}\.js/g, url);
      if (fixed !== html) { fs.writeFileSync(p, fixed); touched++; }
      return;
    }
    if (html.includes(url) || !/<\/body>/i.test(html)) return;
    const at = html.toLowerCase().lastIndexOf("</body>");
    fs.writeFileSync(p, html.slice(0, at) + `<script src="${url}" defer></script>` + html.slice(at));
    touched++;
  });
})(DIST);

console.log(url, "·", touched + "/" + pages, "pages wired");
