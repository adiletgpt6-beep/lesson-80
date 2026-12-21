#!/usr/bin/env python3
"""Generate video/src/art/scenePlan1415.ts: which illustrated cutaway plays on which beat of lessons 014/015.

Beats are found by a text fragment (so re-indexing after script edits cannot drift); the key is the same
"<scene>#<beat index>" key that scripts/script_lines.py gives. visual -> `visual` beats, line -> ustaz lines.
    python3 production/lesson-014-015/cutaways.py
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SPEC = {
    "R14": [
        ("visual", "Түнкү асманда токсон тогуз жылдыз", "ninetyNine"),
        ("line", "Ар бир ысым — Аллахты таанууга ачылган бир терезе", "windowsLight"),
        ("visual", "Караңгы бөлмөдө терезелер бирден ачылып", "windowsLight"),
        ("line", "Мисалы, доскага ката жазылды дейли", "cleanSlate"),
        ("line", "Чын жүрөктөн кечирим сураган кулдун күнөөсүн", "cleanSlate"),
        ("visual", "Доскадагы так өчүргүч менен", "cleanSlate"),
        ("line", "Жамгырды карагылачы", "rainAll"),
        ("line", "Күн да бардык үйгө нурун чачат", "rainAll"),
        ("visual", "Жамгыр айылдардын бардык талааларына", "rainAll"),
        ("line", "Он беш жыл деп эле алалы", "nineSigns"),
        ("visual", "Тогуз белги бирден жанат", "nineSigns"),
        ("line", "Бул сөздүн мааниси — «кеч калдың»", "hourglass"),
        ("visual", "Кум саат акырын агып", "hourglass"),
        ("line", "Андан башка да пайгамбарлар келди. Куранда аты аталбаган", "lampRoad"),
        ("visual", "Узун жолдун боюнда чырактар", "lampRoad"),
        ("line", "Азыр сага бир кыйынчылык, бир азап сыяктуу", "rainRainbow"),
        ("visual", "Бала кол чатыр менен жамгырда", "rainRainbow"),
        ("visual", "Бээ кулунун басып албаш", "mareFoal"),
        ("line", "Жөн эле айтып койгон адам «Ла илаха иллаллахты» жашабайт", "heartLamp"),
        ("visual", "Жүрөктүн ичиндеги жарык", "heartLamp"),
        ("line", "Мисалы, алдыда дагы элүү жыл", "hourglassPath"),
        ("visual", "Доскадагы кум саат акырын агат, жанында жашыл жол", "hourglassPath"),
        ("line", "Ошондо Аллах ошол жерден суу чыгарды", "springWater"),
        ("visual", "Кургак жерден таза суу атылып", "springWater"),
        ("visual", "Бала энесинин жанында кол жайып", "kidDua"),
        ("line", "Жүз жолу Аллахты мактадың", "tasbih100"),
        ("visual", "Тасбихтин мончоктору", "tasbih100"),
        ("line", "Мааниси: «Ким зарредей жакшылык кылса", "antStar"),
        ("visual", "Кумурска кичинекей данды", "antStar"),
        ("line", "бир жакшылык он эседен жети жүз эсеге чейин", "sevenEars"),
        ("visual", "Бир дан жерге түшөт, андан жети машак", "sevenEars"),
    ],
    "R15": [
        ("line", "«Ким Аллахка жана акырет күнүнө ишенсе — кошунасына", "neighbor"),
        ("visual", "Бала кошуна апага жылуу нан", "neighbor"),
        ("line", "Аллах үч этапты кылды. Төртүнчүсүн кыла албайбы", "plantCycle"),
        ("visual", "Кичинекей дандан өсүмдүк чыгат", "plantCycle"),
        ("line", "Биз эч нерсеге ээ эмеспиз. Бул дүйнөгө куру кол", "emptyHands"),
        ("line", "Жердин бетиндеги нерселердин баарын убактылуу", "emptyHands"),
        ("visual", "Жолдо бир адам басып баратат", "emptyHands"),
        ("line", "Бардык нерседен таза. Ал ушундай таза", "pureSpring"),
        ("visual", "Тоонун башынан тунук булак", "pureSpring"),
        ("visual", "Жашыл бакта бир дарак турат", "gardenTree"),
        ("line", "Бардык тынчтык, жыргалчылык, амандык Андан келет", "peaceValley"),
        ("visual", "Тынч өрөөн", "peaceValley"),
        ("line", "«Хаййа алас-салах» — намазга келгиле", "azanDawn"),
        ("visual", "Таң атып, мечиттин мунарасынан", "azanDawn"),
        ("line", "Ага толук ишенип, бардык ишиңди тапшырсаң болот", "safeBridge"),
        ("visual", "Шамалдуу дарыянын үстүндө бекем көпүрө", "safeBridge"),
        ("line", "Ал дайыма жеңет. Эгер сен Аллахка каршы чыксаң", "mountainStorm"),
        ("visual", "Бороон-чапкын тоого урунат", "mountainStorm"),
        ("line", "Белгилеп алгыла: Аллахтын дини — күн сыяктуу", "sunEyesClosed"),
        ("line", "Ким ага көзүн жумса, караңгы ошол адамдын", "sunEyesClosed"),
        ("visual", "Күн бүт талааны жарык кылат", "sunEyesClosed"),
        ("line", "Бирок кийин катуу ооруга чалдыгып", "beltFade"),
        ("visual", "Бош рингде чемпиондун", "beltFade"),
        ("line", "Бүт аалам ушунчалык чоң, Жер андан кичинекей", "cosmicZoom"),
        ("visual", "Камера галактикадан Жерге", "cosmicZoom"),
        ("line", "Эгер байлык-бийлик келгенде адам текеберленбесе", "fruitBow"),
        ("visual", "Алма бакта мөмөгө толгон бутак", "fruitBow"),
        ("line", "Адамдын ашказанында пайдалуу бактериялар бар", "microscope"),
        ("visual", "Микроскоптун айнегинде", "microscope"),
        ("line", "Ал караңгыда, жердин астында жашынып турган", "seedSoil"),
        ("visual", "Караңгы топурактын астында кичинекей дан", "seedSoil"),
    ],
}

def beats(lid):
    meta = json.loads((ROOT / f"lessons/{lid}/script/lesson.json").read_text(encoding="utf-8"))
    for c in meta["chapters"]:
        ch = json.loads((ROOT / f"lessons/{lid}/script/chapters/{c}.json").read_text(encoding="utf-8"))
        for s in ch["scenes"]:
            for i, b in enumerate(s["beats"]):
                yield f"{s['id']}#{i}", b


def main():
    out = {"visual": {}, "line": {}}
    for lid, spec in SPEC.items():
        allb = list(beats(lid))
        for kind, frag, cid in spec:
            hits = [k for k, b in allb if (b["type"] == "visual" and kind == "visual" and frag in b["description"])
                    or (b["type"] == "line" and kind == "line" and b["speaker"] == "ustaz" and frag in b["text"])]
            if len(hits) != 1:
                sys.exit(f"{lid}: '{frag}' matched {hits}")
            out[kind][hits[0]] = cid
    ts = ["// GENERATED by production/lesson-012-013/cutaways.py — do not edit by hand.",
          'import type { CutawayId } from "./scenePlan";', ""]
    ts.append("export const visual1415: Record<string, CutawayId> = {")
    ts += [f'  "{k}": "{v}",' for k, v in out["visual"].items()] + ["};", ""]
    ts.append("export const scene1415: Record<string, CutawayId> = {};\n")
    ts.append("export const line1415: Record<string, CutawayId> = {")
    ts += [f'  "{k}": "{v}",' for k, v in out["line"].items()] + ["};", ""]
    (ROOT / "video/src/art/scenePlan1415.ts").write_text("\n".join(ts), encoding="utf-8")
    print(f"scenePlan1415.ts: {len(out['visual'])} visual, {len(out['line'])} line cutaways")


if __name__ == "__main__":
    main()
