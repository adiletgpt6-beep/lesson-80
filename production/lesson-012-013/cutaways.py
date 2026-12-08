#!/usr/bin/env python3
"""Generate video/src/art/scenePlan1213.ts: which illustrated cutaway plays on which beat of lessons 012/013.

Beats are found by a text fragment (so re-indexing after script edits cannot drift); the key is the same
"<scene>#<beat index>" key that scripts/script_lines.py gives. visual -> `visual` beats, line -> ustaz lines.
    python3 production/lesson-012-013/cutaways.py
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SPEC = {
    "R12": [
        ("line", "Кээде жаңылыктан угабыз: «Комета", "comet"),
        ("line", "Түшүнөм, Айзада. Бирок эстегин: ааламдын Ээси", "comet"),
        ("visual", "Комета жер шарынан алыс", "comet"),
        ("line", "Деңиздеги муз тоону элестеткиле", "iceberg"),
        ("visual", "муз тоонун чоң бөлүгү", "iceberg"),
        ("line", "Биз да ошондойбуз: ичибизде толгон-токой", "iceberg"),
        ("line", "Мисалы, сен Аллахка ишенесиң. Отуруп алып, кол жайдың", "kidDua"),
        ("line", "Көзүңдү жумуп, Аллахты эстеп", "kidDua"),
        ("visual", "Бала кол жайып дуба кылат", "kidDua"),
        ("line", "Үч-төрт ай тырышып иштеп", "newPhone"),
        ("line", "Алганда кубаныч келет. Бирок эки-үч", "newPhone"),
        ("visual", "Бала жаңы телефонду кубанып", "newPhone"),
        ("line", "Адамдын акчасы көбөйгөн сайын", "carLadder"),
        ("line", "Бир жумадан кийин бакыты кетип калат", "carLadder"),
        ("line", "Анан Феррари, анан Бугатти", "carLadder"),
        ("line", "Он миң квадрат чоң үй курат", "emptyHouse"),
        ("visual", "Чоң бош үйдүн бир бурчунда", "emptyHouse"),
        ("line", "Устаз мындай мисал келтирет. Сен телефон чалдың", "phoneCall"),
        ("line", "Анан бир күнү — жооп берди!", "phoneCall"),
        ("visual", "Телефондо сигнал белгилери", "phoneCall"),
        ("line", "Эми ойлонгула. Сен заряддагычты", "socketCharge"),
        ("line", "Бирок станциядан ток келбей жатат", "socketCharge"),
        ("visual", "Батарея кызыл бойдон турат", "socketCharge"),
        ("visual", "Батарея белгиси бирден толуп", "battery"),
        ("line", "Ошон үчүн оюнчукту да, телефонду да колдонобуз", "heartRoom"),
        ("visual", "Жүрөк-бөлмөдөгү буюмдар", "heartRoom"),
        ("line", "Сен жаратылган бир кооз нерсени көрдүң", "flowerDew"),
        ("visual", "Көпөлөк гүлгө конот", "flowerDew"),
        ("line", "Анан сага бир жакшылык келди", "dastorkon"),
        ("visual", "Үй-бүлө дасторкондо", "dastorkon"),
        ("line", "Анан жашоодо бир таң калыштуу нерсени", "waterfall"),
        ("visual", "Шаркыратманын үстүндө", "waterfall"),
        ("line", "Жөн эле тил менен «Субханаллах, Субханаллах»", "tasbih"),
        ("line", "Туура. Зикирдин саны да сооп", "tasbih"),
        ("visual", "Бала сынган вазанын жанында", "brokenVase"),
        ("line", "Айзада, муну айтканың — чынчылдык!", "brokenVase"),
        ("line", "Шүгүр да ошондой. Адегенде адамдарга", "thanksGift"),
        ("visual", "Бала мугалимге гүл берет", "thanksGift"),
        ("line", "Бузулуп кетебиз дегенде сырткы келбетибиз", "radioTune"),
        ("visual", "Радионун баскычы бурулат", "radioTune"),
        ("line", "Бирөө сенин кемчилигиңди айтса", "shoelace"),
        ("visual", "Кичинекей бала Бектурдун", "shoelace"),
        ("line", "Кичинекей, бирок бүт денени башкарат", "heartKing"),
        ("visual", "Силуэттин ортосундагы жүрөк", "heartKing"),
    ],
    "R13": [
        ("line", "Мисалы, Адилет кошунасынын тоогун", "chickenFence"),
        ("line", "Акырын кармап алып келип", "chickenFence"),
        ("visual", "Тосмонун аркы жагында тоок", "chickenFence"),
        ("line", "Эми башка учур. Адилет кошунасына кирди", "chickenBuy"),
        ("visual", "Эки кошуна саламдашып", "chickenBuy"),
        ("line", "Элестеткиле: кошунаң үйүңдөн", "fenceReturn"),
        ("line", "Анан ошонун он миңине сага тосмо", "fenceReturn"),
        ("visual", "Тосмо салып жаткан кошуна", "fenceReturn"),
        ("line", "Кайтып келип, бир топ койду", "sheepGift"),
        ("visual", "Койлор эки топко бөлүнөт", "sheepGift"),
        ("line", "Устаз айтат: андай дуба шыптан", "ceilingDua"),
        ("visual", "Жарык шарлар шыпка тийип", "ceilingDua"),
        ("line", "Жүрөктүн үстүндөгү кара тактардын", "heartSpots"),
        ("visual", "Жүрөктөгү кара тактар", "heartSpots"),
        ("line", "Мисалы, бир алма таптым", "appleWash"),
        ("line", "Эми аны жууп, кирин калтырбай", "appleWash"),
        ("visual", "Бала алманы суу менен", "appleWash"),
        ("line", "Элестеткиле: жашооңдо жүз жол бар", "straightPath"),
        ("line", "Бирөө гана — Сыратул-мустаким", "straightPath"),
        ("visual", "Түз сызык жашыл жаркырайт", "straightPath"),
        ("line", "Дүкөндөрдүн үстүнө «24/7»", "nightShop"),
        ("visual", "«24/7» жазуусу жанып-өчүп", "nightShop"),
        ("visual", "Жарык жол алыскы жашыл бакка", "dawnGarden"),
        ("line", "Ким Аллахтын жолуна Аллахты издеп", "lightStep"),
        ("visual", "Бала жарык жол менен бир кадам", "lightStep"),
        ("line", "Кырк жашка чейин аны «Мухаммад аль-Амин»", "meccaValley"),
        ("visual", "Мекке өрөөнүнүн үстүндө", "meccaValley"),
        ("line", "Баары: «Ооба! Сен эч качан", "safaCrowd"),
        ("visual", "Тоонун этегинде чогулган эл", "safaCrowd"),
        ("line", "Ошондо кээ бирөөлөр «жок» деп", "safaCrowd"),
        ("line", "Ал эми Аллах бизге жегенге кой", "pasture"),
        ("visual", "Кой, уй, эчки жайыкта", "pasture"),
        ("line", "Университетте эмне үчүн окуйсуңар", "university"),
        ("line", "Ошондой эле акыретте да жакшы жашаш", "university"),
        ("line", "Кыргызбы, орусбу, өзбекпи", "worldEnemy"),
        ("visual", "Дүйнө картасындагы жарык чекиттер", "worldEnemy"),
        ("line", "Намаз окуган сайын айланаңда", "prayerShield"),
        ("visual", "Бала намаз окуйт", "prayerShield"),
        ("line", "Аятул-Курсини окуп, келиме айтып", "sleepStars"),
        ("visual", "Айзада Аятул-Курсини окуп", "sleepStars"),
        ("line", "Ал киши жолго чыгат", "twoTowns"),
        ("visual", "Жолоочу бозомтук шаардан", "twoTowns"),
        ("line", "Жер бетинде эскертилбеген бир да коом", "worldMap"),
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
    ts.append("export const visual1213: Record<string, CutawayId> = {")
    ts += [f'  "{k}": "{v}",' for k, v in out["visual"].items()] + ["};", ""]
    ts.append("export const scene1213: Record<string, CutawayId> = {};\n")
    ts.append("export const line1213: Record<string, CutawayId> = {")
    ts += [f'  "{k}": "{v}",' for k, v in out["line"].items()] + ["};", ""]
    (ROOT / "video/src/art/scenePlan1213.ts").write_text("\n".join(ts), encoding="utf-8")
    print(f"scenePlan1213.ts: {len(out['visual'])} visual, {len(out['line'])} line cutaways")


if __name__ == "__main__":
    main()
