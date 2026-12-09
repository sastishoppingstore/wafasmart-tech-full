# -*- coding: utf-8 -*-
"""Master content builder: generates content/<id>.json for all 110 pages.

Deterministic, re-runnable. Output is the ONLY input the renderer needs
(besides seo-master-plan.json for meta fields).

Run: python3 seo-programmatic/scripts/build_content.py
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))
PLAN = os.path.join(ROOT, "seo-master-plan.json")
OUTDIR = os.path.join(ROOT, "content")
sys.path.insert(0, HERE)

import build_content_s12 as S12
import build_content_s34 as S34


def main():
    doc = json.load(open(PLAN, encoding="utf-8"))
    os.makedirs(OUTDIR, exist_ok=True)
    out = {}
    for p in doc["pages"]:
        if p["silo"] in (1, 2):
            S12_fn = S12.build_silo1 if p["silo"] == 1 else S12.build_silo2
        elif p["silo"] == 3:
            S12_fn = S34.build_silo3
        else:
            S12_fn = S34.build_silo4
        S12_fn(p, out)
    # normalize tuple items -> dicts (comparison rows, scope/need items)
    for c in out.values():
        rows = c["comparison"]["rows"]
        if rows and isinstance(rows[0], (tuple, list)):
            c["comparison"]["rows"] = [
                {"label": r[0], "wafa": r[1], "freelancer": r[2], "agency": r[3]} for r in rows]
        for key in ("scope", "need"):
            if key in c and c[key]["items"] and isinstance(c[key]["items"][0], (tuple, list)):
                c[key]["items"] = [{"title": r[0], "desc": r[1]} for r in c[key]["items"]]
        if "delivery" in c and c["delivery"]["items"] and isinstance(c["delivery"]["items"][0], (tuple, list)):
            c["delivery"]["items"] = [{"title": r[0], "desc": r[1]} for r in c["delivery"]["items"]]
    # validate counts + word counts
    assert len(out) == 110, len(out)
    bad = []
    for pid, c in out.items():
        wc = len(" ".join([c["aeo_answer"], c["intro"]] +
                          [f["title"] + " " + f["desc"] for f in c["features"]] +
                          [pr["problem"] + " " + pr["solution"] for pr in c["pains"]] +
                          [f["q"] + " " + f["a"] for f in c["faqs"]] +
                          [st["step"] + " " + st["desc"] for st in c["process"]] +
                          [r["label"] + " " + r["wafa"] + " " + r["freelancer"] + " " + r["agency"]
                           for r in c["comparison"]["rows"]] +
                          [t["tier"] + " " + " ".join(t["includes"]) for t in c["pricing"]] +
                          ([c["scope"]["title"] + " " + " ".join(it["title"] + " " + it["desc"] for it in c["scope"]["items"])] if "scope" in c else []) +
                          ([c["need"]["title"] + " " + " ".join(it["title"] + " " + it["desc"] for it in c["need"]["items"])] if "need" in c else []) +
                          ([c["assurance"]["title"] + " " + " ".join(it["title"] + " " + it["desc"] for it in c["assurance"]["items"])] if "assurance" in c else []) +
                          ([c["delivery"]["title"] + " " + " ".join(it["title"] + " " + it["desc"] for it in c["delivery"]["items"])] if "delivery" in c else []) +
                          ([c["expansion"]["title"] + " " + " ".join(it["title"] + " " + it["desc"] for it in c["expansion"]["items"])] if "expansion" in c else []) +
                          [c.get("pricing_note", ""), c["cta"][0], c["cta"][1],
                           c["local_block"]["title"], c["local_block"]["text"], c["local_block"]["note"]]).split())
        if not (1000 <= wc <= 1900):
            bad.append((pid, wc))
        aw = len(c["aeo_answer"].split())
        if not (40 <= aw <= 60):
            bad.append((pid, "aeo_words:" + str(aw)))
        for need, n in (("pains", 3), ("features", 6), ("faqs", 5)):
            if len(c[need]) != n:
                bad.append((pid, need + ":" + str(len(c[need]))))
        if len(c["comparison"]["rows"]) != 5:
            bad.append((pid, "cmp_rows"))
        if len(c["process"]) != 5:
            bad.append((pid, "process"))
        if len(c["pricing"]) != 3:
            bad.append((pid, "pricing"))
    if bad:
        for b in bad[:20]:
            print("BAD:", b)
        raise SystemExit("content validation failed: %d issues" % len(bad))
    for pid, c in out.items():
        with open(os.path.join(OUTDIR, pid + ".json"), "w", encoding="utf-8") as f:
            json.dump(c, f, ensure_ascii=False, indent=1)
    print("wrote", len(out), "content JSONs to", OUTDIR)


if __name__ == "__main__":
    main()
