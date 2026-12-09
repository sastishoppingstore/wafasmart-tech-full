#!/usr/bin/env python3
"""Phase 2 implementation — wafasmart.tech ONLY.

Backs up every touched file into seo-audit/backups/ before writing.
Safe/reversible actions:
  1. sitemap hub <loc> values -> canonical /index.html URLs (fix 'Page with redirect')
  2. F-class off-topic URLs -> noindex,follow + removed from sitemap
  3. llms.txt / llms-full.txt drafts -> dist root
"""
import os, re, csv, shutil, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))
DIST = os.path.join(ROOT, "dist")
BACKUPS = os.path.join(HERE, "backups")
CSV = os.path.join(HERE, "wafasmart-450-audit.csv")
DOMAIN = "https://wafasmart.tech"
HUBS = ["locations", "industries", "ar", "courses"]


def backup(rel):
    src = os.path.join(ROOT, rel)
    if not os.path.exists(src):
        return
    dst = os.path.join(BACKUPS, rel)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    if not os.path.exists(dst):
        shutil.copyfile(src, dst)


def rows():
    return list(csv.DictReader(open(CSV, encoding="utf-8")))


def fix_sitemap():
    rel = "dist/sitemap.xml"
    backup(rel)
    p = os.path.join(ROOT, rel)
    s = open(p, encoding="utf-8").read()
    f_urls = {r["URL"] for r in rows() if r["Classification_Code"] == "F"}
    changed = []
    for h in HUBS:
        old = DOMAIN + "/" + h + "/"
        new = DOMAIN + "/" + h + "/index.html"
        if old in s:
            s = s.replace("<loc>%s</loc>" % old, "<loc>%s</loc>" % new)
            changed.append((old, new))
    removed = 0
    for u in sorted(f_urls):
        pat = re.compile(r"  <url>\s*<loc>%s</loc>.*?</url>\n?" % re.escape(u), re.S)
        s, n = pat.subn("", s)
        removed += n
    open(p, "w", encoding="utf-8").write(s)
    locs = re.findall(r"<loc>(.*?)</loc>", s)
    print("sitemap: hub locs fixed", changed)
    print("sitemap: F URLs removed", removed, "| total locs now", len(locs))
    return locs


def noindex_f():
    n = 0
    for r in rows():
        if r["Classification_Code"] != "F":
            continue
        rel = r["URL"].replace(DOMAIN + "/", "")
        p = os.path.join(DIST, rel)
        if not os.path.exists(p):
            print("  MISSING", rel)
            continue
        backup("dist/" + rel)
        s = open(p, encoding="utf-8").read()
        if re.search(r'<meta[^>]+name=["\']robots["\']', s, re.I):
            s = re.sub(r'<meta[^>]+name=["\']robots["\'][^>]*>',
                       '<meta name="robots" content="noindex,follow,max-image-preview:large">', s, count=1, flags=re.I)
        else:
            m = re.search(r"<head[^>]*>", s, re.I)
            if not m:
                print("  NO HEAD", rel)
                continue
            s = s[:m.end()] + '\n<meta name="robots" content="noindex,follow,max-image-preview:large">' + s[m.end():]
        open(p, "w", encoding="utf-8").write(s)
        n += 1
    print("noindex applied to", n, "F-class pages")


def deploy_llms():
    for name in ("llms.txt", "llms-full.txt"):
        src = os.path.join(HERE, name + ".draft")
        dst = os.path.join(DIST, name)
        if not os.path.exists(src):
            continue
        backup("dist/" + name)
        shutil.copyfile(src, dst)
        print("deployed", name, os.path.getsize(dst), "bytes")


if __name__ == "__main__":
    os.makedirs(BACKUPS, exist_ok=True)
    steps = sys.argv[1:] or ["sitemap", "noindex", "llms"]
    if "sitemap" in steps:
        fix_sitemap()
    if "noindex" in steps:
        noindex_f()
    if "llms" in steps:
        deploy_llms()
    print("done. backups in", BACKUPS)
