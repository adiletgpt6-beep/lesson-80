#!/usr/bin/env python3
"""Tools for the structured lesson script (lessons/003/script/chapters/chNN.json).

    python3 scripts/lesson_script.py validate            # schema + content rules
    python3 scripts/lesson_script.py estimate            # per-scene duration estimate (words / pace)
    python3 scripts/lesson_script.py render              # chapters.ky.md, storyboard.md, durations.md, assets.md
    python3 scripts/lesson_script.py timeline            # video/src/timeline.json for Remotion (estimated or real audio)

Durations are ESTIMATES until real TTS audio exists (scripts/tts_generate.py writes audio/manifest.json).
"""
import argparse
import csv
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from lesson_paths import ROOT, LESSON, CH_DIR, META, TIMELINE, chapter_files  # noqa: E402,F401
FPS = 30
PLANNED_TOTAL = META["planned_seconds"] if META else 3600
HDR = f"{META['number']}-сабак ({META['id']})" if META else "3-сабак"  # header of the generated .md files


def base(rel):
    """A lesson file, falling back to lessons/003 (R04/R05 share its meaning map and blocker register)."""
    p = LESSON / rel
    return p if p.exists() else ROOT / "lessons/003" / rel

# Pace calibration: measured on the 40 s ElevenLabs eleven_v4 trial (script/tts-trial/trial-ky-40s.json):
# ustaz 110.6 and 100.2 wpm (mean ~105), child 89.2 wpm. "slow" = children's delivery at speed 0.9.
PACE = {"tts": {"ustaz": 105.0, "child": 90.0}, "slow": {"ustaz": 94.5, "child": 81.0}}
LINE_GAP = (META or {}).get("line_gap", 0.6)  # silence between consecutive lines, s (lessons 006/007: 0.8 — calmer pace for children)
QUESTION_GAP = 1.2  # thinking time after a question the ustaz asks the children, s
TITLE_FRAMES = 90  # chapter title card (3 s) before the first scene of ch01..ch16
COVER_FRAMES = 90  # course-wide opening cover, exactly 3 s from frame 0 (OPENING_COVER_RULES.md)
SPEAKERS = {"ustaz", "bektur", "aizada", "both_children"}
WORD = re.compile(r"[^\s«»“”\"—–.,!?…:;()]+")
ARABIC_HINTS = re.compile(r"(халак|лияъбуд|инна лиллахи|илайхи|ражиун|раббук|юдоиф|ля илаха|ла илаха|шухха|муфлихун|лакад|кабад|бисмиллах|субхана|рахман|рахим|халифа|фастабику|ассалому|алейкум|салам|алхамдулиллах|машаллах|иншаллах)", re.I)
TIME = re.compile(r"^[IJKLMNQSTW]\d{2,3} \d{2}:\d{2}:\d{2}–\d{2}:\d{2}:\d{2}$")


def chapters():
    return [json.loads(p.read_text(encoding="utf-8")) for p in chapter_files()]


def words(text):
    return len(WORD.findall(text))


def line_seconds(b, pace):
    rate = pace["ustaz"] if b["speaker"] == "ustaz" else pace["child"]
    return words(b["text"]) / rate * 60 + LINE_GAP


def beat_seconds(b, pace):
    return line_seconds(b, pace) if b["type"] == "line" else float(b["seconds"])


def blockers():
    text = base("script/qa-blockers.md").read_text(encoding="utf-8")
    return set(re.findall(r"^\| ([A-Z]\d+[a-z]?) \|", text, re.M))


def cmd_validate(_):
    errs, ids = [], set()
    known_blockers = blockers()
    ideas = {r["idea_id"] for r in csv.DictReader(open(base("analysis/meaning-map-reviewed.csv"), encoding="utf-8"))}
    chs = chapters()
    for ch in chs:
        for k in ("id", "title_ky", "planned_seconds", "source_ideas", "scenes"):
            if k not in ch:
                errs.append(f"{ch.get('id')}: missing {k}")
        for i in ch.get("source_ideas", []):
            if i not in ideas:
                errs.append(f"{ch['id']}: unknown idea {i}")
        for s in ch["scenes"]:
            if s["id"] in ids:
                errs.append(f"duplicate scene id {s['id']}")
            ids.add(s["id"])
            for k in ("title_ky", "setting", "camera", "characters", "board", "animation", "beats"):
                if k not in s:
                    errs.append(f"{s['id']}: missing {k}")
            for n, b in enumerate(s["beats"]):
                where = f"{s['id']}#{n}"
                if b["type"] == "line":
                    if b["speaker"] not in SPEAKERS:
                        errs.append(f"{where}: bad speaker {b['speaker']}")
                    if not b["text"].strip():
                        errs.append(f"{where}: empty text")
                    for src in b["source"]:
                        if not TIME.match(src):
                            errs.append(f"{where}: bad source '{src}' (want 'I12 00:01:02–00:03:04')")
                    if not b["source"] and not b["ped"]:
                        errs.append(f"{where}: line without source must be ped=true")
                    if b["blocked"] and b["blocked"] not in known_blockers:
                        errs.append(f"{where}: unknown blocker {b['blocked']}")
                    if re.search(r"[құіәғһ]", b["text"], re.I):
                        errs.append(f"{where}: Kazakh letters in text")
                    if "⟦" in b["text"] or "⟪" in b["text"]:
                        errs.append(f"{where}: editorial brackets in spoken text")
                elif b["type"] in ("pause", "visual"):
                    if not (0 < float(b["seconds"]) <= 30):
                        errs.append(f"{where}: seconds out of range")
                else:
                    errs.append(f"{where}: bad beat type")
    print(f"{len(chs)} chapters, {len(ids)} scenes, {len(errs)} problems")
    for e in errs:
        print("  -", e)
    return 1 if errs else 0


def estimate(chs):
    rows = []
    for ch in chs:
        for s in ch["scenes"]:
            lines = [b for b in s["beats"] if b["type"] == "line"]
            r = {"chapter": ch["id"], "scene": s["id"], "title": s["title_ky"],
                 "lines": len(lines), "words": sum(words(b["text"]) for b in lines),
                 "words_ustaz": sum(words(b["text"]) for b in lines if b["speaker"] == "ustaz"),
                 "words_children": sum(words(b["text"]) for b in lines if b["speaker"] != "ustaz"),
                 "words_ws": sum(len(b["text"].split()) for b in lines),  # whitespace split, for comparison only
                 "pause_visual_s": sum(float(b["seconds"]) for b in s["beats"] if b["type"] != "line"),
                 "pause_s": sum(float(b["seconds"]) for b in s["beats"] if b["type"] == "pause"),
                 "visual_s": sum(float(b["seconds"]) for b in s["beats"] if b["type"] == "visual"),
                 "gaps_s": len(lines) * LINE_GAP,
                 "blocked_lines": sum(1 for b in lines if b["blocked"]),
                 "blocked_words": sum(words(b["text"]) for b in lines if b["blocked"]),
                 "ped_lines": sum(1 for b in lines if b["ped"])}
            for k, pace in PACE.items():
                r[f"est_{k}_s"] = round(sum(beat_seconds(b, pace) for b in s["beats"]), 1)
                r[f"speech_{k}_s"] = round(sum(line_seconds(b, pace) - LINE_GAP for b in lines), 1)
                r[f"blocked_{k}_s"] = round(sum(line_seconds(b, pace) for b in lines if b["blocked"]), 1)
            rows.append(r)
    return rows


def cmd_estimate(_):
    chs = chapters()
    rows = estimate(chs)
    tot = {k: 0.0 for k in ("words", "est_tts_s", "est_slow_s")}
    for ch in chs:
        rr = [r for r in rows if r["chapter"] == ch["id"]]
        w = sum(r["words"] for r in rr)
        a, b = sum(r["est_tts_s"] for r in rr), sum(r["est_slow_s"] for r in rr)
        tot["words"] += w; tot["est_tts_s"] += a; tot["est_slow_s"] += b
        print(f"{ch['id']} plan {ch['planned_seconds']:>4}s  words {w:>4}  est {a:6.0f}–{b:6.0f}s")
    print(f"TOTAL plan {sum(c['planned_seconds'] for c in chs)}s  words {tot['words']:.0f}  est {tot['est_tts_s']:.0f}–{tot['est_slow_s']:.0f}s")


def fmt(sec):
    sec = int(round(sec))
    return f"{sec // 3600:02d}:{sec % 3600 // 60:02d}:{sec % 60:02d}"


NAMES = {"ustaz": "УСТАЗ", "bektur": "БЕКТУР", "aizada": "АЙЗАДА", "both_children": "БАЛДАР"}


def cmd_render(_):
    chs = chapters()
    rows = {r["scene"]: r for r in estimate(chs)}
    out = LESSON / "script"
    # chapters.ky.md - readable full script
    md = [f"# {HDR} — толук сценарий\n" if META else "# 3-сабак (VID-001) — толук сценарий (ДОЛБООР)\n",
          "> Автоматтык түрдө `chapters/chNN.json` файлдарынан түзүлдү (`python3 scripts/lesson_script.py render`). Кол менен оңдобоңуз.  ",
          "> **[ПЕД]** — авторлук педагогикалык кошумча (устаздын сөзү эмес). **⛔ Rx/Bx** — текшерүү күтүп жаткан реплика ([qa-blockers.md](qa-blockers.md)); үнгө жазылбайт.  ",
          "> Булак: `I.. чч:мм:сс–чч:мм:сс` — оригиналдык лекциянын убактысы ([meaning-map-reviewed.csv](../analysis/meaning-map-reviewed.csv)).  ",
          "> Убакыт — **болжолдуу баа** (сөз саны / темп), чыныгы узундук TTS'тен кийин гана белгилүү болот.\n"]
    for ch in chs:
        cr = [rows[s["id"]] for s in ch["scenes"]]
        md.append(f"\n## {ch['id'].upper()} · {ch['title_ky']}\n")
        md.append(f"План: {ch['planned_seconds']} сек · болжол: {sum(r['est_tts_s'] for r in cr):.0f}–{sum(r['est_slow_s'] for r in cr):.0f} сек · "
                  f"сөз: {sum(r['words'] for r in cr)} · булак: {', '.join(ch['source_ideas']) or '—'}\n")
        for s in ch["scenes"]:
            r = rows[s["id"]]
            md.append(f"\n### {s['id']} · {s['title_ky']}  \n*{s['setting']} · {s['camera']} · ≈{r['est_tts_s']:.0f}–{r['est_slow_s']:.0f} сек*\n")
            for b in s["beats"]:
                if b["type"] == "line":
                    tags = []
                    if b["ped"]:
                        tags.append("[ПЕД]")
                    if b["blocked"]:
                        tags.append(f"⛔ {b['blocked']}")
                    src = f" <sub>{'; '.join(b['source'])}</sub>" if b["source"] else ""
                    md.append(f"**{NAMES[b['speaker']]}:** {b['text']} {' '.join(tags)}{src}  ")
                elif b["type"] == "pause":
                    md.append(f"*⏸ тыным {b['seconds']} сек — {b['reason']}*  ")
                else:
                    md.append(f"*🎬 {b['seconds']} сек — {b['description']}*  ")
    (out / "chapters.ky.md").write_text("\n".join(md) + "\n", encoding="utf-8")

    # storyboard.md
    sb = [f"# {HDR} — раскадровка (storyboard)\n",
          "Ар бир сахна: локация, камера, каармандар, доскадагы сүрөттөр жана анимациялар. Булак: `chapters/chNN.json`.\n",
          "| Сахна | Аталышы | Локация / камера | Каармандар | Доска | Анимация жана кыймыл | Болжол, сек |",
          "|---|---|---|---|---|---|---|"]
    for ch in chs:
        for s in ch["scenes"]:
            r = rows[s["id"]]
            esc = lambda xs: "<br>".join(x.replace("|", "/") for x in xs)
            sb.append(f"| {s['id']} | {s['title_ky']} | {s['setting']}<br>*{s['camera']}* | {', '.join(s['characters'])} | "
                      f"{esc(s['board'])} | {esc(s['animation'])} | {r['est_tts_s']:.0f}–{r['est_slow_s']:.0f} |")
    (out / "storyboard.md").write_text("\n".join(sb) + "\n", encoding="utf-8")

    # durations.md
    t_a = t_b = 0.0
    du = [f"# {HDR} — узундуктун болжолдуу баасы\n",
          "**Бул өлчөнгөн узундук эмес.** Формула: сөз саны / темп × 60 + ар бир репликадан кийин 0,6 сек + белгиленген тыным/визуалдык бөлүктөр.",
          f"Темп ElevenLabs eleven_v4 сыноосунан өлчөнгөн (40 сек, `tts-trial/trial-ky-40s.json`): устаз ≈ {PACE['tts']['ustaz']:.0f} сөз/мүн, бала ≈ {PACE['tts']['child']:.0f}. "
          f"«Жай» вариант — балдар үчүн 0,9 ылдамдык (устаз ≈ {PACE['slow']['ustaz']:.0f}, бала ≈ {PACE['slow']['child']:.0f}).",
          f"План: {PLANNED_TOTAL} сек = {PLANNED_TOTAL * FPS} кадр @ {FPS} fps — **максат, ырасталган узундук эмес**.\n",
          "| Глава | Сахна | Реплика | Сөз (устаз / балдар) | Тыным+визуал, сек | Болжол TTS темпи | Болжол жай темп | ⛔ | [ПЕД] |",
          "|---|---|---|---|---|---|---|---|---|"]
    for ch in chs:
        for s in ch["scenes"]:
            r = rows[s["id"]]
            du.append(f"| {ch['id']} | {s['id']} {s['title_ky']} | {r['lines']} | {r['words']} ({r['words_ustaz']} / {r['words_children']}) | "
                      f"{r['pause_visual_s']:.0f} | {fmt(r['est_tts_s'])} | {fmt(r['est_slow_s'])} | {r['blocked_lines']} | {r['ped_lines']} |")
    du.append("\n## Главалар боюнча\n\n| Глава | Аталышы | План | Болжол (TTS – жай) | Айырма (жай темп − план) | Сөз |\n|---|---|---|---|---|---|")
    for ch in chs:
        cr = [rows[s["id"]] for s in ch["scenes"]]
        a, b = sum(r["est_tts_s"] for r in cr), sum(r["est_slow_s"] for r in cr)
        t_a += a; t_b += b
        du.append(f"| {ch['id']} | {ch['title_ky']} | {fmt(ch['planned_seconds'])} | {fmt(a)} – {fmt(b)} | {b - ch['planned_seconds']:+.0f} сек | {sum(r['words'] for r in cr)} |")
    allr = list(rows.values())
    du.append(f"| **Бардыгы** | | **{fmt(sum(c['planned_seconds'] for c in chs))}** | **{fmt(t_a)} – {fmt(t_b)}** | {t_b - PLANNED_TOTAL:+.0f} сек | {sum(r['words'] for r in allr)} |")
    du.append(f"\nРеплика: {sum(r['lines'] for r in allr)} · сөз: {sum(r['words'] for r in allr)} (устаз {sum(r['words_ustaz'] for r in allr)}, балдар {sum(r['words_children'] for r in allr)}) · "
              f"⛔ бөгөттөлгөн реплика: {sum(r['blocked_lines'] for r in allr)} · [ПЕД] реплика: {sum(r['ped_lines'] for r in allr)}")
    du.append(f"\nСөз саноо: бул файлда — тыныш белгилерсиз сөздөр (`WORD` regex): **{sum(r['words'] for r in allr)}**; "
              f"боштук менен бөлүү (ChatGPT аудитиндеги ыкма): **{sum(r['words_ws'] for r in allr)}**. Айырма — «—», «–» сыяктуу өзүнчө турган белгилерде.")

    # components: what the film time is made of
    du.append("\n## Убакыттын курамы (жай темп)\n\n| Глава | Речь | Реплика арасы | Тыным | Сүрөт/анимация | Бардыгы | ⛔ реплика (сөз / сек) | ⛔'сыз болжол |\n|---|---|---|---|---|---|---|---|")
    keys = ("speech_slow_s", "gaps_s", "pause_s", "visual_s", "est_slow_s", "blocked_slow_s")
    tot = dict.fromkeys(keys, 0.0); tb_l = tb_w = 0
    for ch in chs:
        cr = [rows[s["id"]] for s in ch["scenes"]]
        v = {k: sum(r[k] for r in cr) for k in keys}
        bl, bw = sum(r["blocked_lines"] for r in cr), sum(r["blocked_words"] for r in cr)
        for k in keys:
            tot[k] += v[k]
        tb_l += bl; tb_w += bw
        du.append(f"| {ch['id']} | {fmt(v['speech_slow_s'])} | {v['gaps_s']:.0f} сек | {v['pause_s']:.0f} сек | {v['visual_s']:.0f} сек | {fmt(v['est_slow_s'])} | "
                  f"{bl} ({bw} / {v['blocked_slow_s']:.0f} сек) | {fmt(v['est_slow_s'] - v['blocked_slow_s'])} |")
    du.append(f"| **Бардыгы** | **{fmt(tot['speech_slow_s'])}** | {tot['gaps_s']:.0f} сек | {tot['pause_s']:.0f} сек | {tot['visual_s']:.0f} сек | **{fmt(tot['est_slow_s'])}** | "
              f"{tb_l} ({tb_w} / {tot['blocked_slow_s']:.0f} сек) | **{fmt(tot['est_slow_s'] - tot['blocked_slow_s'])}** |")
    du.append("\n⛔'сыз болжол — бөгөттөлгөн реплика азыркы түрүндө алынып салынса калган узундук (алар оңдолуп же алмаштырылып кайтарылышы мүмкүн).")
    (out / "durations.md").write_text("\n".join(du) + "\n", encoding="utf-8")

    # assets.md - drawings and animations list
    asset = [f"# {HDR} — доскадагы сүрөттөр жана анимациялар тизмеси\n",
             "Remotion үчүн өндүрүш тизмеси. Ар бир пункт сахнанын id'си менен.\n", "## Доска\n"]
    for ch in chs:
        for s in ch["scenes"]:
            for x in s["board"]:
                asset.append(f"- `{s['id']}` {x}")
    asset.append("\n## Анимациялар жана кыймылдар\n")
    for ch in chs:
        for s in ch["scenes"]:
            for x in s["animation"]:
                asset.append(f"- `{s['id']}` {x}")
            for b in s["beats"]:
                if b["type"] == "visual":
                    asset.append(f"- `{s['id']}` 🎬 {b['seconds']} сек: {b['description']}")
    (out / "assets.md").write_text("\n".join(asset) + "\n", encoding="utf-8")
    print("rendered chapters.ky.md, storyboard.md, durations.md, assets.md")


def cmd_timeline(_):
    """Frame-accurate timeline for Remotion. Uses real clip durations from audio/manifest.json when present.

    Blocked lines are never placed on the timeline: either their [ПЕД] replacement (script/ped-replacements.json)
    is used or the line is dropped; scenes left without lines are dropped (scripts/script_lines.py).
    Every chapter after ch00 opens with a 3 s title card beat; every scene starts with a short transition.
    """
    sys.path.insert(0, str(ROOT / "scripts"))
    from script_lines import effective_chapters
    manifest_path = LESSON / "audio/manifest.json"
    real = json.loads(manifest_path.read_text()).get("clips", {}) if manifest_path.exists() else {}
    frame, scenes, chapters_out, dropped = 0, [], [], []
    stats = {"lines": 0, "audio": 0, "estimate": 0, "replaced": 0}
    eff_chapters = effective_chapters()
    first_ch = eff_chapters[0][0]["id"]
    for n_ch, (ch, eff) in enumerate(eff_chapters):
        ch_start = frame
        for n_scene, (s, beats_in, st) in enumerate(eff):
            beats, start = [], frame
            if META and META.get("cover") and n_ch == 0 and n_scene == 0:
                beats.append({"key": f"{s['id']}#cover", "type": "cover", "speaker": None,
                              "text": f"80 САБАКТЫН {META['number']}-САБАГЫ · {META['topic']}",
                              "from": 0, "frames": COVER_FRAMES, "timing": "fixed", "audio": None})
                frame += COVER_FRAMES
            if n_scene == 0 and ch["id"] != first_ch:
                beats.append({"key": f"{s['id']}#title", "type": "title", "speaker": None, "text": ch["title_ky"],
                              "from": 0, "frames": TITLE_FRAMES, "timing": "fixed", "audio": None})
                if META:  # chapter number inside this lesson (the opening chapter has no card)
                    beats[-1]["n"] = n_ch
                frame += TITLE_FRAMES
            for b in beats_in:
                key = b["key"]
                if b["type"] == "line":
                    stats["lines"] += 1
                    clip = real.get(key)
                    gap = QUESTION_GAP if b["speaker"] == "ustaz" and b["voiced_text"].rstrip().endswith("?") else LINE_GAP
                    if clip and clip.get("text", b["voiced_text"]) == b["voiced_text"]:
                        sec, src, audio = clip["seconds"] + gap, "audio", clip["file"]
                        stats["audio"] += 1
                    else:
                        sec, src, audio = line_seconds({**b, "text": b["voiced_text"]}, PACE["tts"]), "estimate", None
                        stats["estimate"] += 1
                    if b.get("replaced_from"):
                        stats["replaced"] += 1
                    beats.append({"key": key, "type": "line", "speaker": b["speaker"], "text": b["voiced_text"],
                                  "from": frame - start, "frames": max(1, round(sec * FPS)), "timing": src, "audio": audio,
                                  "ped": bool(b.get("ped")), "replaced_from": b.get("replaced_from")})
                else:
                    sec = float(b["seconds"])
                    beats.append({"key": key, "type": b["type"], "speaker": None,
                                  "text": b.get("description") or b.get("reason") or "",
                                  "from": frame - start, "frames": max(1, round(sec * FPS)), "timing": "fixed", "audio": None})
                frame += beats[-1]["frames"]
            scenes.append({"id": s["id"], "chapter": ch["id"], "chapterTitle": ch["title_ky"], "title": s["title_ky"],
                           "setting": s["setting"], "camera": s["camera"], "characters": s["characters"],
                           "board": s["board"], "animation": s["animation"], "from": start, "frames": frame - start,
                           "beats": beats})
        for s in ch["scenes"]:
            if s["id"] not in {x["id"] for x in scenes}:
                dropped.append(s["id"])
        chapters_out.append({"id": ch["id"], "title": ch["title_ky"], "from": ch_start, "frames": frame - ch_start,
                             "planned_seconds": ch["planned_seconds"]})
    out = TIMELINE
    out.parent.mkdir(parents=True, exist_ok=True)
    planned = (META["planned_seconds"] if META else PLANNED_TOTAL) * FPS
    extra = {"lesson": {k: META[k] for k in ("id", "number", "title", "subtitle", "opening_scene", "final_scene", "cover", "topic")}} if META else {}
    out.write_text(json.dumps({**extra, "fps": FPS, "width": 1920, "height": 1080, "durationInFrames": frame,
                               "plannedFrames": planned,
                               "timing_note": "estimate unless beat.timing == 'audio'; blocked lines absent or replaced ([ПЕД])",
                               "stats": {**stats, "dropped_scenes": dropped},
                               "chapters": chapters_out, "scenes": scenes}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"timeline: {len(chapters_out)} chapters, {len(scenes)} scenes, {frame} frames ({fmt(frame / FPS)}); "
          f"lines {stats['lines']} (audio {stats['audio']}, estimate {stats['estimate']}, replaced {stats['replaced']}); "
          f"dropped scenes {dropped or 'none'}; planned {planned}")
    for c in chapters_out:
        print(f"  {c['id']} {fmt(c['frames'] / FPS)} (plan {fmt(c['planned_seconds'])})")


def main():
    p = argparse.ArgumentParser()
    p.add_argument("cmd", choices=["validate", "estimate", "render", "timeline"])
    a = p.parse_args()
    sys.exit({"validate": cmd_validate, "estimate": cmd_estimate, "render": cmd_render, "timeline": cmd_timeline}[a.cmd](a) or 0)


if __name__ == "__main__":
    main()
