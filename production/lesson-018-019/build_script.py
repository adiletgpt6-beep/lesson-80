#!/usr/bin/env python3
"""Build lessons 018 / 019 (production ids R18 / R19, Studio VID-011 main lesson + VID-012 questions) from their compact
script sources.

    python3 production/lesson-018-019/build_script.py

Input:  lessons/R0N/script/source.ky.txt  (one line = one beat; see the header of lessons/R06/script/source.ky.txt)
        lessons/R18/analysis/meaning-map-reviewed.csv  (S = VID-011, T = VID-012 idea id -> absolute source timecodes)
Output: lessons/R0N/script/chapters/<id>.json  (the standard chapter schema, lessons/003/script/SCHEMA.md)
        lessons/R0N/script/lesson.json, lessons/R0N/analysis/meaning-map-reviewed.csv (copy for the validator)
Then the usual tools apply with LESSON=R06 / R07: lesson_script.py validate|render|timeline, tts_generate.py,
check_timeline.py, mix_audio.py.
"""
import csv
import json
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MAP = ROOT / "lessons/R18/analysis/meaning-map-reviewed.csv"  # merged VID-011 + VID-012 (meaning_map.py)
SPEAKER = {"U": "ustaz", "B": "bektur", "A": "aizada", "K": "both_children"}

LESSONS = {
    "R18": {"number": 18, "title": "Аллахтын 99 ысымы", "subtitle": "Ырыскы берүүчү, Жол ачуучу, Эң Улуу",
            "topic": "Аллахтын 99 ысымы: Ырыскы берүүчү, Жол ачуучу, Эң Улуу",
            "youtube_title": "80 САБАКТЫН 18-САБАГЫ | Аллахтын 99 ысымы: Ырыскы берүүчү, Жол ачуучу, Эң Улуу",
            "source_span": "VID-011 00:00:18–00:22:09 (S01–S34) + 00:45:45–00:56:20 (S35–S41) + VID-012 суроо-жооп T02, T03, T05, T09, T12, T15, T25, T26"},
    "R19": {"number": 19, "title": "Аллахтын 99 ысымы", "subtitle": "Берешен, Даанышман, Өтө Сабырдуу",
            "topic": "Аллахтын 99 ысымы: Берешен, Даанышман, Өтө Сабырдуу",
            "youtube_title": "80 САБАКТЫН 19-САБАГЫ | Аллахтын 99 ысымы: Берешен, Даанышман, Өтө Сабырдуу",
            "source_span": "VID-011 00:22:09–00:43:57 (S44–S81) + 00:56:20–00:56:40 (S83) + VID-012 суроо-жооп T04, T08, T11, T13, T19, T20, T24"},
}

def idea_times():
    out = {}
    for r in csv.DictReader(open(MAP, encoding="utf-8")):
        out[r["idea_id"]] = (r["start"], r["end"])
    return out


def sources(field, times, where):
    res = []
    for i in [x.strip() for x in field.split(",") if x.strip()]:
        if i not in times:
            sys.exit(f"{where}: unknown idea {i}")
        a, b = times[i]
        res.append(f"{i} {a}–{b}")
    return res


def parse(path, times):
    chapters, ch, sc = [], None, None
    for n, raw in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        line = raw.strip()
        where = f"{path.name}:{n}"
        if not line or (line.startswith("#") and not line.startswith("# ") and not line.startswith("## ")):
            continue
        if line.startswith("## "):
            sid, title, setting, camera, chars = [x.strip() for x in line[3:].split("|")]
            sc = {"id": sid, "title_ky": title, "setting": setting, "camera": camera,
                  "characters": chars.split(","), "board": [], "animation": [], "beats": []}
            ch["scenes"].append(sc)
        elif line.startswith("# "):
            parts = [x.strip() for x in line[2:].split("|")]
            if len(parts) != 4 or not re.fullmatch(r"[qr]\d\d", parts[0]):
                continue  # free comment line
            cid, title, planned, ideas = parts
            ch = {"id": cid, "title_ky": title, "planned_seconds": int(planned),
                  "source_ideas": [x.strip() for x in ideas.split(",") if x.strip()], "scenes": []}
            chapters.append(ch)
        elif line.startswith("board:"):
            sc["board"] += [x.strip() for x in line[6:].split(";") if x.strip()]
        elif line.startswith("anim:"):
            sc["animation"] += [x.strip() for x in line[5:].split(";") if x.strip()]
        elif re.match(r"^[PV] \d", line):
            kind, rest = line[0], line[2:]
            secs, _, text = rest.partition("|")
            b = {"type": "pause", "seconds": float(secs), "reason": text.strip()} if kind == "P" else \
                {"type": "visual", "seconds": float(secs), "description": text.strip()}
            sc["beats"].append(b)
        else:
            m = re.match(r"^([UBAK])(\+?) \| (.+?)(?: \| ([ST\d, ]+))?$", line)
            if not m:
                sys.exit(f"{where}: cannot parse: {line}")
            code, ped, text, ideas = m.groups()
            src = sources(ideas or "", times, where)
            if not ped and not src:
                sys.exit(f"{where}: ustaz line without idea id must be marked U+ ([ПЕД])")
            sc["beats"].append({"type": "line", "speaker": SPEAKER[code], "text": text.strip(), "source": src,
                                "ped": bool(ped), "blocked": None})
    return chapters


def main():
    times = idea_times()
    for lid, meta in LESSONS.items():
        base = ROOT / "lessons" / lid
        chapters = parse(base / "script/source.ky.txt", times)
        out = base / "script/chapters"
        if out.exists():
            shutil.rmtree(out)
        out.mkdir(parents=True)
        for ch in chapters:
            (out / f"{ch['id']}.json").write_text(json.dumps(ch, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        lesson = {"id": lid, **{k: meta[k] for k in ("number", "title", "subtitle")},
                  "chapters": [c["id"] for c in chapters],
                  "opening_scene": chapters[0]["scenes"][0]["id"], "final_scene": chapters[-1]["scenes"][-1]["id"],
                  "cover": True, "planned_seconds": 1800, "minutes": [25, 35], "line_gap": 0.8,
                  "source": "Studio VID-011 (Issue #24), source.mp4, SHA-256 78e94682…cc10 + Studio VID-012 (Issue #25), source.mp4, SHA-256 752420a5…8e79",
                  "source_span": meta["source_span"], "topic": meta["topic"], "youtube_title": meta["youtube_title"]}
        (base / "script/lesson.json").write_text(json.dumps(lesson, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        (base / "analysis").mkdir(exist_ok=True)
        (base / "youtube-title.txt").write_text(meta["youtube_title"] + "\n", encoding="utf-8")
        n_lines = sum(1 for c in chapters for s in c["scenes"] for b in s["beats"] if b["type"] == "line")
        n_ped = sum(1 for c in chapters for s in c["scenes"] for b in s["beats"] if b["type"] == "line" and b["ped"])
        print(f"{lid}: {len(chapters)} chapters, {sum(len(c['scenes']) for c in chapters)} scenes, {n_lines} lines ({n_ped} [ПЕД])")


if __name__ == "__main__":
    main()
