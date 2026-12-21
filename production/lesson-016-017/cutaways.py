#!/usr/bin/env python3
"""Generate video/src/art/scenePlan1617.ts: which illustrated cutaway plays on which beat of lessons 016/017.

Beats are found by a text fragment (so re-indexing after script edits cannot drift); the key is the same
"<scene>#<beat index>" key that scripts/script_lines.py gives. visual -> `visual` beats, line -> ustaz lines.
    python3 production/lesson-016-017/cutaways.py
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SPEC = {
    "R16": [
        ("visual", "Доскада жүрөк тартылат, анын ичинде кичинекей жарык", "heartNur"),
        ("line", "Ошол майды суу менен жуусаң, тазаланабы", "greasePan"),
        ("visual", "Майлуу идиш суу менен жуулат", "greasePan"),
        ("visual", "Жүрөктүн ичинде жарык чоңоюп", "heartNur"),
        ("line", "Көзүбүзгө көрүнбөгөн толкундар менен келет, телефон аны кабыл алат", "signalPhone"),
        ("visual", "Көрүнбөгөн толкундар абада тарап", "signalPhone"),
        ("line", "Анан бара-бара кайра азая баштайт", "heartDrain"),
        ("visual", "Жүрөк-батареянын ичиндеги жарык бир-бирден азаят", "heartDrain"),
        ("line", "Ойлонгондо байланыш башталат", "heartFill"),
        ("visual", "Асманда булуттар жылат, күн нурун чачат", "heartFill"),
        ("visual", "Түнкү асманда жылдыздар жымыңдайт, терезенин алдында жайнамаз", "prayerMatNight"),
        ("line", "күнөө кыла бергенде жүрөгүбүз таш болуп", "stoneHeart"),
        ("visual", "Боз таш жүрөккө тамчылар тамып", "stoneHeart"),
        ("visual", "Бала төшөгүндө жатып, колун жайып дуба кылат", "sleepDua"),
        ("visual", "Бала колун жайып дуба кылат; терезеден кирген жарык", "kidDuaNear"),
        ("line", "Телефонуңдун заряды беш пайыз калды", "phoneUnplug"),
        ("visual", "Телефондун батареясы кызыл жанып", "phoneUnplug"),
        ("line", "Устаз өз тажрыйбасынан айтат: жүрөктүн заряды кырк күн", "calendar40"),
        ("visual", "Календардын кырк күнү бирден белгиленет", "calendar40"),
        ("visual", "Бала гүлдү карап таң калат", "zikrFlower"),
        ("line", "«Силер да ушундай тамгалардан ушундай сүйлөм куруп көргүлөчү»", "lettersPage"),
        ("visual", "Тамгалар учуп келип сап-сап болуп тизилет", "lettersPage"),
        ("line", "Алдыңан арстан чыга калса, чочуп, коркуп кетесиң", "lionBush"),
        ("visual", "Бутанын артынан арстан чыгат", "lionBush"),
        ("line", "Жанынан өтүп бараткан адамдар карап да коюшкан жок", "helpBags"),
        ("visual", "Адамдар шашып өтүп кетишет", "helpBags"),
        ("line", "Дүнүйө ушундай нерсе: аны кубаласаң — качат", "shadowChase"),
        ("visual", "Бала көлөкөсүн кубалап чуркайт", "shadowChase"),
        ("line", "Бирок ал сенин жүрөгүңдү ээлеп албашы керек", "toolsHeart"),
        ("visual", "Жүрөктүн сыртында велосипед, телефон, китеп", "toolsHeart"),
        ("visual", "Шамал дарактын жалбырактарын термелтет", "windTree"),
        ("line", "Күнүнө беш жолу Аллах менен байланышып", "fivePrayers"),
        ("visual", "Күн чыгыштан батышка жылат; беш жолу", "fivePrayers"),
        ("visual", "Бала чөнтөк акчасынын бир тыйынын кутуга салып", "shareCoin"),
        ("line", "Эң чоң ийгилик — тозоктон кутулуу", "gardenGate"),
        ("visual", "Медаль жаркырайт, анан көрүнүш жашыл бакчанын", "gardenGate"),
        ("visual", "Бир чырактын жарыгынан экинчиси, үчүнчүсү жанып", "lampChain"),
    ],
    "R17": [
        ("visual", "Доскада жүрөк тартылат, анын жанында үч кара булут", "heartClouds"),
        ("line", "Мисалы, жүрөгүбүздө бул сезимдердин уруктары бар", "twoPots"),
        ("visual", "Бир идиште тикенек тез өсөт", "twoPots"),
        ("line", "Бирок жерде кыйналып жаткан бир кедейдин курсагын тойгузсаң", "secretGood"),
        ("visual", "Бала жаңы кийими менен күзгүнүн алдында турат", "secretGood"),
        ("visual", "Азан угулат; бала оюнчугун коюп", "azanNow"),
        ("line", "Аллах ушунчалык улуу. Биздин жашообуз Анын колунда", "greatCosmos"),
        ("visual", "Жылдыздар, галактикалар жаркырайт", "greatCosmos"),
        ("line", "Оттун же топурактын кайсынысы жакшы экенине өкүмдү эч ким бере албайт", "fireClay"),
        ("visual", "Жалын менен чопо кумура катар турат", "fireClay"),
        ("line", "Эң күчтүү сен эмессиң", "medalHandshake"),
        ("visual", "Бир бала медалын көтөрүп мактанат", "medalHandshake"),
        ("line", "Ичинен: «Мен андан жакшымын», — дейт", "benchFriend"),
        ("visual", "Эскирген курткачан бала орундукта жалгыз отурат", "benchFriend"),
        ("visual", "Бала беш алып сүйүнөт", "gradeClap"),
        ("line", "Ушул үчөө жүрөккө отуруп алса, ыймандын эшигин жаап коёт", "lockedHeart"),
        ("visual", "Жүрөктүн эшигиндеги үч кулпу", "lockedHeart"),
        ("line", "Ыйман — эң чоң белек. Аллах ыйман берген кулун бейишке киргизет", "unlockHeart"),
        ("visual", "Үч кулпу бирден ачылып", "unlockHeart"),
        ("line", "Куранды арабча окугула", "twoPages"),
        ("visual", "Китептин бир бетинде араб тамгалары", "twoPages"),
        ("line", "Адам баласы Аллах жаратып койгон нерселерди гана изилдейт", "leafCells"),
        ("visual", "Микроскоптун айнегинде жалбырактын", "leafCells"),
        ("line", "Сен жаныңа ээ эмессиң. Көзүңө да, кулагыңа да ээ эмессиң", "eyeEar"),
        ("visual", "Жарык көздүн ичине кирип", "eyeEar"),
        ("visual", "Чоң ата небересине жылмайып", "grandpaDua"),
        ("line", "Бир киши отуз жыл коон эгиптир", "melonStall"),
        ("visual", "Сатуучу коондорду тизип", "melonStall"),
        ("line", "Азыр плагин-гибрид деген машиналар келип жатат", "carCharge"),
        ("visual", "Машина розеткага сайылат", "carCharge"),
        ("visual", "Жүрөктүн айланасындагы алты кабель", "heartCables"),
        ("visual", "Календардын күндөрүнө бирден жылдызча коюлат", "calendarStars"),
        ("line", "Итикафта ал дүнүйө сөзүн сүйлөгөн эмес", "itikafNight"),
        ("visual", "Мечиттин терезелеринен жарык төгүлөт", "itikafNight"),
        ("line", "Заряд толгондо урушпайсың", "bookDrop"),
        ("visual", "Бала байкабай Айзаданын китебин түшүрөт", "bookDrop"),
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
    ts = ["// GENERATED by production/lesson-016-017/cutaways.py — do not edit by hand.",
          'import type { CutawayId } from "./scenePlan";', ""]
    ts.append("export const visual1617: Record<string, CutawayId> = {")
    ts += [f'  "{k}": "{v}",' for k, v in out["visual"].items()] + ["};", ""]
    ts.append("export const scene1617: Record<string, CutawayId> = {};\n")
    ts.append("export const line1617: Record<string, CutawayId> = {")
    ts += [f'  "{k}": "{v}",' for k, v in out["line"].items()] + ["};", ""]
    (ROOT / "video/src/art/scenePlan1617.ts").write_text("\n".join(ts), encoding="utf-8")
    print(f"scenePlan1617.ts: {len(out['visual'])} visual, {len(out['line'])} line cutaways")


if __name__ == "__main__":
    main()
