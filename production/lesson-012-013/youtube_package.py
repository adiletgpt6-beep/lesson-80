#!/usr/bin/env python3
"""YouTube package of lessons 012 / 013 from the frame-accurate timeline (no service text, Kyrgyz only).

    LESSON=R10 python3 production/lesson-012-013/youtube_package.py --out DIR

Writes lesson-00N-youtube-title.txt, lesson-00N-youtube-description.txt (with chapter timecodes),
lesson-00N-chapters.txt and lesson-00N.ky.srt (same caption chunks as the burned-in captions, Caption.tsx).
"""
import argparse
import json
import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LESSON_ID = os.environ.get("LESSON", "R12")
SPEAKER = {"ustaz": "Устаз", "bektur": "Бектур", "aizada": "Айзада", "both_children": "Балдар"}
MAX_CHARS = 120  # video/src/components/Caption.tsx

INTRO = {
    "R12": """Ыйман деген эмне? Бул сабакта балдар ыйман — жүрөктү Аллахка байлоо, Аллах менен тирүү байланыш экенин үйрөнүшөт. Аятул-Курси: ааламды кармап турган — Аллах, ошон үчүн коркпойбуз. Адамдын ички дүйнөсү — деңиздеги муз тоодой: сырты аз, ичи чоң.

Чыныгы бакыт кайда? Жаңы телефон, машина, чоң үй жүрөктү толтура албайт. Чыныгы бакыт — Аллахты таануу, сүйүү жана Ага кулчулук кылуу. Беш убак намаз — күнүнө беш жолу байланыш; телефон чалуу жана розетка мисалдары. Зикир: Субханаллах, Алхамдулиллах, Аллаху акбар — маанисин ойлоп, жүрөктөн. Чынчылдык, адамдарга «рахмат», убаданы аткаруу, текеберликти тарбиялоо жана «жүрөк — дененин падышасы» деген хадис.

Бектур менен Айзада суроо берип, жооп издешет. Сен да үйдөн жооп бергин!""",
    "R13": """Адал тамак жана Туура жол! Бул сабакта балдар тамак жүрөккө таасир этерин үйрөнүшөт: адал жана таза — «халалан тайибан». Кошунанын тоогу, уурдалган акча жана «белек», зекет чогулткан кишинин окуясы, арам тамак менен дуба, тообо кылганда жүрөктөгү кара тактын өчүшү.

Туура жол — бирөө гана, Сыратул-мустаким; шайтандын жолдору көп. Абдуллах — Аллахтын кулу болуу эң бийик наам. Фатиха сүрөсүндөгү дуба, «бир карыш жакындасаң…» деген хадис кудси, Аль-Амин жана Сафа тоосундагы окуя, текеберлик жана анын дарысы. Арам жаныбарлар, намаз качан парз болот, сыйкыр жана көз ачыктан сактануу, намаз — калкан, жатаар алдында Аятул-Курси. Акырында — Аллахтын кечиримдүүлүгү жана тообо.

Сабактын аягында дуба кылабыз: «Раббана атина фид-дунья хасанатан ва фил-ахирати хасанатан ва кына азабан-нар».""",
}
OUTRO = "\n\n4–12 жаштагы балдар үчүн исламдык сабак. Фондук музыка жок.\n\n#ислам #балдарүчүн #ыйман #адалтамак #тууражол #кыргызча #сабак"


def tc(sec, srt=False):
    ms = round(sec * 1000)
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}" if srt else (f"{h}:{m:02d}:{s:02d}" if h else f"{m:02d}:{s:02d}")


def chunks(text):
    """Same splitting as video/src/components/Caption.tsx."""
    if len(text) <= MAX_CHARS:
        return [text]
    parts = [p for p in re.split(r"(?<=[.!?…:;])\s+|(?<=,)\s+(?=[^,]{30,})", text) if p]
    out, cur = [], ""
    for p in parts:
        if len((cur + " " + p).strip()) > MAX_CHARS and cur:
            out.append(cur.strip())
            cur = p
        else:
            cur = (cur + " " + p).strip()
    if cur:
        out.append(cur.strip())
    return out or [text]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=".")
    a = ap.parse_args()
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    t = json.loads((ROOT / f"video/src/timeline-{LESSON_ID}.json").read_text(encoding="utf-8"))
    meta = json.loads((ROOT / f"lessons/{LESSON_ID}/script/lesson.json").read_text(encoding="utf-8"))
    n = f"{meta['number']:03d}"
    fps = t["fps"]

    chapters = []
    for i, c in enumerate(t["chapters"]):
        start = 0 if i == 0 else c["from"] / fps
        chapters.append(f"{tc(start)} {'Ачылыш' if i == 0 else c['title']}")
    (out / f"lesson-{n}-chapters.txt").write_text("\n".join(chapters) + "\n", encoding="utf-8")

    title = meta["youtube_title"]
    assert len(title) <= 100, title
    (out / f"lesson-{n}-youtube-title.txt").write_text(title + "\n", encoding="utf-8")
    desc = INTRO[LESSON_ID] + "\n\nБөлүмдөр:\n" + "\n".join(chapters) + OUTRO
    assert len(desc) <= 5000
    (out / f"lesson-{n}-youtube-description.txt").write_text(desc + "\n", encoding="utf-8")

    srt, k = [], 0
    for sc in t["scenes"]:
        for b in sc["beats"]:
            if b["type"] != "line":
                continue
            start = (sc["from"] + b["from"]) / fps
            speech = max(1, b["frames"] - 18) / fps  # trailing gap has no speech (Caption.tsx)
            parts = chunks(b["text"])
            total = sum(len(p) for p in parts)
            acc = 0
            for p in parts:
                s0 = start + acc / total * speech
                acc += len(p)
                s1 = start + acc / total * speech
                k += 1
                srt.append(f"{k}\n{tc(s0, True)} --> {tc(s1, True)}\n{SPEAKER[b['speaker']]}: {p}\n")
    (out / f"lesson-{n}.ky.srt").write_text("\n".join(srt), encoding="utf-8")
    print(f"{LESSON_ID}: title {len(title)} chars, description {len(desc)} chars, {len(chapters)} chapters, {k} subtitles, "
          f"duration {tc(t['durationInFrames'] / fps)}")


if __name__ == "__main__":
    main()
