#!/usr/bin/env python3
"""Reviewed meaning map of VID-011 (S01…, main lecture) and question register of VID-012 (T01…) for lessons 018 / 019.

The rows live in ideas_vid011.txt and questions_vid012.txt (' | ' separated, edited by hand from the transcripts);
this script checks them (ids, times, order, decisions) and writes the CSV files every other tool reads.
    python3 production/lesson-018-019/meaning_map.py
Decisions: use | use-modified: reason | omit: reason.
"""
import csv
import re
import sys
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
CAT = {"must": "обязательно использовать", "useful": "полезно как дополнение", "covered": "уже раскрыт в основном уроке",
       "future": "сохранить для будущего урока", "age": "не подходит по возрасту", "off": "не относится к теме",
       "check": "требует проверки"}
M_HEAD = ["idea_id", "start", "end", "lesson", "chapter", "ustaz_thought", "child_form", "source_check", "decision"]
Q_HEAD = ["q_id", "start", "end", "question", "answer", "topic", "related_to_VID011", "helps_children", "new_info",
          "adaptable_4_12", "lesson", "source_check", "repeats", "category", "decision"]
TIME = re.compile(r"\d\d:\d\d:\d\d")


def load(name, width):
    rows = []
    for n, line in enumerate((HERE / name).read_text(encoding="utf-8").splitlines(), 1):
        if not line.strip() or line.startswith("#"):
            continue
        r = [x.strip() for x in line.split(" | ")]
        if len(r) != width:
            sys.exit(f"{name}:{n}: {len(r)} fields, expected {width}")
        if not (TIME.fullmatch(r[1]) and TIME.fullmatch(r[2]) and r[1] < r[2]):
            sys.exit(f"{name}:{n}: bad time span {r[1]}–{r[2]}")
        if not re.match(r"use$|use-modified: .|omit: .", r[-1]):
            sys.exit(f"{name}:{n}: bad decision {r[-1]!r}")
        rows.append(r)
    ids = [r[0] for r in rows]
    if len(set(ids)) != len(ids):
        sys.exit(f"{name}: duplicate ids")
    return rows


def write_csv(path, header, rows):
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(rows)


def main():
    ideas, qs = load("ideas_vid011.txt", 9), load("questions_vid012.txt", 15)
    write_csv(ROOT / "lessons/VID-011/analysis/meaning-map.csv", M_HEAD, ideas)
    write_csv(ROOT / "lessons/VID-012/analysis/qa-registry.csv", Q_HEAD, [q[:13] + [CAT[q[13]], q[14]] for q in qs])
    merged = [["VID-011"] + r for r in ideas]
    for q in qs:
        lesson, chapter = q[10].split() if q[10] != "—" else ("—", "—")
        merged.append(["VID-012", q[0], q[1], q[2], lesson, chapter, f"{q[3]} — {q[4]}", "", q[11], q[14]])
    for lid in ("R18", "R19"):
        write_csv(ROOT / f"lessons/{lid}/analysis/meaning-map-reviewed.csv", ["source"] + M_HEAD, merged)
    print(f"VID-011: {len(ideas)} ideas, {dict(Counter(r[8].split(':')[0] for r in ideas))}, {dict(Counter(r[3] for r in ideas))}")
    print(f"VID-012: {len(qs)} questions, {dict(Counter(q[13] for q in qs))}, used {dict(Counter(q[10].split()[0] for q in qs))}")


if __name__ == "__main__":
    main()
