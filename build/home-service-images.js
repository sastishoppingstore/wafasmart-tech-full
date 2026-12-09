#!/usr/bin/env node
/* Build the 16 home-page service images from build/src/img16/*.jpg.

   The artwork arrives as 1376x768 JPGs (~1 MB each). The home page needs three
   rungs per service: 640 for the card preview, 320 for the hero cube faces and
   a square 96 for the badge that used to be an inline SVG icon. Encoding goes
   through Pillow because this ImageMagick build ignores -quality for WebP and
   does not honour webp:target-size, which leaves every card around 300 KB
   instead of around 25 KB.

   Job format  width:quality:sizeCapKB[:sq]  — :sq centre-crops to 1:1 first.
   Quality drops in 6-point steps until the file fits the cap (floor 42).

   Usage: node build/home-service-images.js
*/
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const SRC = path.join(__dirname, "src", "img16");
const OUT = path.join(__dirname, "..", "dist", "assets", "img");

const PY = `
import io, sys
from PIL import Image
src, base, jobs = sys.argv[1], sys.argv[2], sys.argv[3:]
im = Image.open(src).convert("RGB")
for spec in jobs:
    w, q, cap, sq = int(spec.split(":")[0]), int(spec.split(":")[1]), int(spec.split(":")[2]), spec.endswith(":sq")
    step = q
    while True:
        art = im
        if sq:
            h = min(art.width, art.height)
            l, t = (art.width - h) // 2, (art.height - h) // 2
            art = art.crop((l, t, l + h, t + h))
            out = art.resize((w, w), Image.LANCZOS)
        else:
            out = art.resize((w, round(w * 9 / 16)), Image.LANCZOS)
        buf = io.BytesIO()
        out.save(buf, "WEBP", quality=step, method=6)
        data = buf.getvalue()
        if len(data) <= cap * 1024 or step <= 42:
            break
        step -= 6
    open("%s-%d%s.webp" % (base, w, "-sq" if sq else ""), "wb").write(data)
    print("%dw %d%% %dKB" % (w, step, len(data) // 1024))
`;

const JOBS = ["96:76:5:sq", "320:70:11", "640:72:28"];
let total = 0, count = 0;
for (const f of fs.readdirSync(SRC).filter(x => /\.jpg$/i.test(x)).sort()) {
  const base = path.join(OUT, path.basename(f, path.extname(f)));
  const line = execFileSync("python3", ["-c", PY, path.join(SRC, f), base, ...JOBS], { encoding: "utf8" }).trim().split("\n");
  total += line.reduce((n, l) => n + (+l.match(/(\d+)KB/)[1]), 0);
  count += line.length;
  console.log(path.basename(f, ".jpg").padEnd(18), line.join("  "));
}
console.log("images: " + count + " webp, " + (total / 1024).toFixed(2) + " MB total");
