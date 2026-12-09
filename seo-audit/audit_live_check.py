#!/usr/bin/env python3
"""Live HTTP status / redirect / www check for every audited URL (read-only)."""
import json, os, subprocess, concurrent.futures as cf

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = json.load(open(os.path.join(HERE, "_extract.json"), encoding="utf-8"))
DOMAIN = "https://wafasmart.tech"


def check(u):
    u = u.strip()
    try:
        p = subprocess.run(
            ["curl", "-sL", "-I", "--max-time", "25", "-o", "/dev/null",
             "-w", "%{http_code}|%{url_effective}|%{num_redirects}|%{num_connects}", u],
            capture_output=True, text=True, timeout=35)
        bits = p.stdout.strip().split("|")
        if len(bits) < 4:
            return u, {"http": "ERR", "final": "", "redirects": -1}
        return u, {"http": bits[0], "final": bits[1], "redirects": int(bits[2])}
    except Exception as ex:
        return u, {"http": "ERR", "final": "", "redirects": -1, "error": str(ex)[:80]}


def main():
    urls = sorted({r["url"] for r in DATA["records"]})
    out = {}
    with cf.ThreadPoolExecutor(12) as ex:
        for u, res in ex.map(check, urls):
            out[u] = res
    json.dump(out, open(os.path.join(HERE, "_live.json"), "w", encoding="utf-8"), indent=1)
    from collections import Counter
    print("checked", len(out), "URLs")
    print("status:", dict(Counter(v["http"] for v in out.values())))
    print("redirected:", len([v for v in out.values() if v["redirects"] > 0]))
    print("final host www:", len([v for v in out.values() if "www." in v.get("final", "")]))


if __name__ == "__main__":
    main()
