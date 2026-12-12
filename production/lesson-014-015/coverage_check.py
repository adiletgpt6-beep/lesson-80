#!/usr/bin/env python3
"""Coverage of the ustaz's ideas (lessons/R14/analysis/meaning-map-reviewed.csv = VID-007 meaning map + VID-008 question register) in lessons 014 / 015.

Every idea whose decision starts with `use` must be voiced by at least one ustaz line (U, not U+) in the lesson the
map assigns it to; ideas marked `omit…` must not be cited anywhere; every idea of the source is accounted for.
Exit 1 on any gap.
    python3 production/lesson-014-015/coverage_check.py
"""
import csv
import json
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def cited(lid):
    meta = json.loads((ROOT / f"lessons/{lid}/script/lesson.json").read_text(encoding="utf-8"))
    res = defaultdict(list)
    for c in meta["chapters"]:
        ch = json.loads((ROOT / f"lessons/{lid}/script/chapters/{c}.json").read_text(encoding="utf-8"))
        for s in ch["scenes"]:
            for i, b in enumerate(s["beats"]):
                if b["type"] == "line":
                    for src in b["source"]:
                        res[src.split()[0]].append((f"{s['id']}#{i}", b["ped"]))
    return res


def main():
    rows = list(csv.DictReader(open(ROOT / "lessons/R14/analysis/meaning-map-reviewed.csv", encoding="utf-8")))
    where = {"014": cited("R14"), "015": cited("R15")}
    errors, used, omitted, modified = [], 0, 0, 0
    for r in rows:
        i, lesson, dec = r["idea_id"], r["lesson"], r["decision"]
        anywhere = [k for w in where.values() for k in w.get(i, [])]
        if dec.startswith("omit"):
            omitted += 1
            if anywhere:
                errors.append(f"{i}: marked omit but cited in {anywhere}")
            continue
        used += 1
        modified += dec.startswith("use-modified")
        lines = where.get(lesson, {}).get(i, [])
        if not any(not ped for _, ped in lines):
            errors.append(f"{i} ({lesson}): not voiced by an ustaz line")
    print(f"ideas: {len(rows)} (use {used}, of them modified {modified}; omit {omitted}); lines citing ideas: "
          + ", ".join(f"{k} {sum(map(len, v.values()))}" for k, v in where.items()))
    for e in errors:
        print("ERROR", e)
    print("OK" if not errors else f"{len(errors)} gap(s)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
