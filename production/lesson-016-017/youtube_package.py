#!/usr/bin/env python3
"""YouTube package of lessons 016 / 017 from the frame-accurate timeline (no service text, Kyrgyz only).

    LESSON=R10 python3 production/lesson-016-017/youtube_package.py --out DIR

Writes lesson-00N-youtube-title.txt, lesson-00N-youtube-description.txt (with chapter timecodes),
lesson-00N-chapters.txt and lesson-00N.ky.srt (same caption chunks as the burned-in captions, Caption.tsx).
"""
import argparse
import json
import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LESSON_ID = os.environ.get("LESSON", "R16")
SPEAKER = {"ustaz": "Устаз", "bektur": "Бектур", "aizada": "Айзада", "both_children": "Балдар"}
MAX_CHARS = 120  # video/src/components/Caption.tsx

INTRO = {
    "R16": """Ыйман — жүрөктүн нуру! Бул сабакта балдар ыйман жүрөккө Аллахтан келген нур экенин жана ал адамды кантип өзгөртөрүн билишет.

Аллах таза — Ал таза жүрөккө нурун салат. Майлуу идишти суу менен жууп тазалай албайсың — жүрөктү тазалоочу «каражат» да бар: ал — ыйман. Жүрөк — телефон сыяктуу кабыл алгыч: Аллах менен байланыш үзүлсө, нур бара-бара азаят; ойлонуп, Аллахты эстесең — кайра толот. Түнкү намаз, көз жаш, намаздагы сөздөрдүн маанисин түшүнүү, жүрөктүн заряды жана зикир. Бакара сүрөсүнүн башы: Бисмиллах, Алиф-Лам-Мим, шек жок Китеп жана муттакийлердин белгилери — гайыпка ишенүү, намаз, бөлүшүү, мурунку китептерге жана акыретке ишенүү (Бакара, 1–5). Эң чоң ийгилик — тозоктон кутулуу.

Бектур менен Айзада устазга суроо беришет: Аллахтан коркуу арстандан коркконго окшошпу? Велосипедимди таштап коюшум керекпи? Сен да үйдөн жооп бергин!""",
    "R17": """Жүрөктүн үч душманы! Бул сабакта балдар ыймандын эшигин жаап коюучу үч оору — рия, кибир жана хасад — жөнүндө билишет.

Рия — адамдар мактасын деп жакшылык кылуу; ихлас — Аллах үчүн гана кылуу. Иблис эмне үчүн баш ийбеди? «Мен андан жакшымын» деген кибир (Аъраф, 12). Адам атанын жаратылышы жана периштелердин баш ийиши — Куранда айтылгандай. Хасад — башкага жакшылык каалабоо: «Өзүңө каалаганды бир тууганыңа да каалабасаң, толук ыймандуу болбойсуң» (Бухари). Куранды түшүнүп окуу, биз эч нерсеге ээ эмес экенибиз, ак чач — эскертүү. Коон сатуучу жана гибрид машина мисалы: ыймандын даамын татуу үчүн жүрөктү шашпай толтуруу керек — Куран, зикир, тафаккур, дуба, орозо, садака. Ыймандын даамы деген эмне (Муслим, 34) жана ал адамды кантип өзгөртөт: ачууланбайсың, кечиримдүү болосуң.

Сабактын аягында дуба кылабыз: «Аллахумма йа Мусаррифал-кулуб, сарриф кулубана ала тааатик».""",
}
OUTRO = "\n\n4–12 жаштагы балдар үчүн исламдык сабак. Фондук музыка жок.\n\n#ислам #балдарүчүн #ыйман #жүрөк #кыргызча #сабак"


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
