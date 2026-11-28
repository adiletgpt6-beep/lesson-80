#!/usr/bin/env python3
"""Generate video/src/art/scenePlan1011.ts: which illustrated cutaway plays on which beat of lessons 010/011.

Beats are found by a text fragment (so re-indexing after script edits cannot drift); the key is the same
"<scene>#<beat index>" key that scripts/script_lines.py gives. visual -> `visual` beats, line -> ustaz lines.
    python3 production/lesson-010-011/cutaways.py
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SPEC = {
    "R10": [
        ("line", "Кээ бир адамдар мындай дешет: «Сулайман-Тоого", "ragTree"),
        ("line", "Же бир аалымдын мүрзөсүнө барсаң", "ragTree"),
        ("visual", "Даракка байланган чүпүрөктөр", "ragTree"),
        ("line", "Андай нерсе жок, балдар. Даракка", "ragTree"),
        ("line", "«Күн менен айды силерге баш ийдирип", "sunMoon"),
        ("line", "Бул маани Ибрахим жана Лукман", "sunMoon"),
        ("line", "Элестеткиле: жер бетиндеги жашоо үчүн", "sunMoon"),
        ("line", "Күн жылуулук жана жарык берет", "sunMoon"),
        ("visual", "Күн асманда жылып, батат", "sunMoon"),
        ("line", "Ай да, күн да, жер да — баары өз орбитасында", "orbits"),
        ("line", "Бул — Ясин сүрөсүнүн кыркынчы аятынын", "orbits"),
        ("line", "Мисалы, жамгыр жаап, сейилдөөгө", "rainBread"),
        ("line", "Пайгамбарыбыз саллаллаху алейхи ва салламдын убагында Ридван", "ridwanTree"),
        ("line", "Сахабалар Пайгамбарыбызга кол берип", "ridwanTree"),
        ("line", "Бул убаданы «биат» деп", "ridwanTree"),
        ("line", "Ошондо Аллах ал сахабалардан ыраазы", "ridwanTree"),
        ("line", "Ошол жерде аят түшкөн", "ridwanTree"),
        ("visual", "Чоң дарактын көлөкөсүндө", "ridwanTree"),
        ("line", "Рахман сүрөсүндө мындай аят бар", "starsFade"),
        ("line", "Бүт аалам — жер, асман, күн, ай", "starsFade"),
        ("line", "Анын бар болушу түбөлүк. Түбөлүк деген", "starsFade"),
        ("visual", "Жылдыздар акырын бирден өчөт", "starsFade"),
        ("line", "Эл арасында Сулайман алейхиссалам жана кумурска", "antGrain"),
        ("line", "Бир күнү кумурскадан сураптыр", "antGrain"),
        ("line", "Анда кумурсканы бир идишке", "antGrain"),
        ("line", "Бир жылдан кийин идишти ачса", "antGrain"),
        ("line", "Кумурска мындай деп жооп бериптир", "antGrain"),
        ("line", "Азыр ырыскым сенин колуңа өттү", "antGrain"),
        ("visual", "Кумурска данды эки бөлүккө", "antGrain"),
        ("line", "Көзгө көрүнбөгөн эң кичинекей жандыктан", "whaleSea"),
        ("visual", "Кит деңиздин түбүнөн", "whaleSea"),
        ("line", "Аллах ар бир нерсени өз ордуна коюп койгон. Ал бардык", "whaleSea"),
        ("line", "Ошондо «адам деле мээримдүү го»", "motherHearts"),
        ("line", "Бирок биздин мээримдүүлүгүбүз Аллахтын мээримине", "motherHearts"),
        ("line", "Апаларыбыз бизди абдан жакшы көрөт", "motherHearts"),
        ("visual", "Асман жүрөкчөлөргө толуп", "motherHearts"),
        ("line", "Ойлонуп көргүлө: Аллах сени дал ушул убакта", "villageCity"),
        ("line", "Эмне үчүн сен миң тогуз жүзүнчү", "villageCity"),
        ("visual", "Эски айыл үйлөрү акырындап", "villageCity"),
        ("line", "Куранда Кадр сүрөсү бар", "nightMosque"),
        ("line", "Арабча: «Лайлатул-кадри", "nightMosque"),
        ("line", "Кээ бир тафсир аалымдары мындай түшүндүрөт: илгери", "nightMosque"),
        ("line", "Ал эми Пайгамбарыбыз саллаллаху алейхи ва салламдын үммөтүнүн", "nightMosque"),
        ("visual", "Мечиттин айланасында жылдыздар", "nightMosque"),
    ],
    "R11": [
        ("line", "Студенттер үйдөн үйгө көчкөндө", "movingTruck"),
        ("line", "Бала-чакалуу болсоң, андан да көп", "movingTruck"),
        ("visual", "Жүк машинасы буюмдарга толуп", "movingTruck"),
        ("line", "Дүйнөдө азыр миңдеген кесип", "library"),
        ("line", "Ошонун бирөөсүнөн профессор", "library"),
        ("line", "А чынында профессор болсоң да", "library"),
        ("visual", "Китепкананын текчелери", "library"),
        ("line", "Мисалы, ушул залда баарыбыз бир убакта", "honkStreet"),
        ("line", "Көчөдө элүү машина", "honkStreet"),
        ("visual", "Машиналар сигнал беришет", "honkStreet"),
        ("line", "Бирок Аллахтын угуусу андай эмес.", "honkStreet"),
        ("line", "Үйдө жаздыкка жатып алып", "whisperDua"),
        ("line", "«Дуба кылганда кыйкырбагыла", "whisperDua"),
        ("line", "Бул хадисти имам Бухари жана имам Муслим", "whisperDua"),
        ("line", "Аллах силердин шыбырап", "whisperDua"),
        ("visual", "Айзаданын дубасынан", "whisperDua"),
        ("line", "Анын көрүүсүнө эч бир тосмо", "fogNight"),
        ("visual", "Коюу туман жана түн", "fogNight"),
        ("line", "Сен кайда болсоң да — жердин эң терең", "fogNight"),
        ("line", "Жердин он километр астына", "seedSoil"),
        ("line", "Аллах алардан да кабардар.", "seedSoil"),
        ("line", "Жердин астындагы силер көрбөгөн", "seedSoil"),
        ("visual", "Урук тамыр чыгарып", "seedSoil"),
        ("line", "Ушул ааламдагы чоп-чоң асмандар", "bigStars"),
        ("visual", "Космостогу чоң жылдыздар", "bigStars"),
        ("line", "Жети кат асмандын ичинде", "bigStars"),
        ("line", "Эл арасында мындай окуя айтылат. Бир киши", "socksLetter"),
        ("line", "Анан бир кагазга кат жазып", "socksLetter"),
        ("line", "Атасы дүйнөдөн өткөндө", "socksLetter"),
        ("line", "Бала капа болуп үйүнө келип", "socksLetter"),
        ("line", "«Балам, көрдүңбү? Байпагымды", "socksLetter"),
        ("visual", "Кат ачылып", "socksLetter"),
        ("line", "Куранда «Инсан» деген сүрө бар", "forkPath"),
        ("line", "«Инна хадайнахус-сабила имма", "forkPath"),
        ("line", "Аллах дейт: «Биз ага туура жолду", "forkPath"),
        ("line", "Эми жолуң эки айрыда турат", "forkPath"),
        ("visual", "Бала айрылган жолдо", "forkPath"),
        ("line", "Аллах Муса алейхиссалам менен түз", "mountNight"),
        ("line", "Бирок Аллахтын сүйлөөсү бизге такыр", "mountNight"),
        ("visual", "Тоонун үстүндө тынч жарык", "mountNight"),
        ("line", "Жыйырма, отуз, кырк томдон", "library"),
        ("line", "Куранда мындай аят бар: «Жер бетиндеги бардык дарактар калем", "inkSea"),
        ("line", "Элестеткиле: бир ручканын ичинде", "inkSea"),
        ("line", "А эми бардык деңиз-океандарды", "inkSea"),
        ("visual", "Деңиздин суусу акырындап", "inkSea"),
        ("line", "Мурунку китептерде — Тауратта", "books"),
        ("line", "Ал эми Куран кыяматка чейин келе турган", "books"),
        ("line", "Мисал айтайын. Бир даракты жаратуу үчүн", "growth"),
        ("line", "Анан аны жаратуу үчүн күч-кудурет", "growth"),
        ("line", "Анан аны бар кылып, жаратылган нерсе", "growth"),
        ("visual", "Урук жарылып, көк чыгып", "growth"),
        ("line", "Мисалы, бир киши операция жасатайын", "clinic"),
        ("line", "Хирург өз эмгегинин акысын", "clinic"),
        ("line", "Азыр Мбанк, О!Деньги", "phoneStars"),
        ("line", "Сооп да ушуга окшош", "phoneStars"),
        ("line", "Аны акыретте барып аласың", "phoneStars"),
        ("visual", "Бала кемпирге жардам берет", "phoneStars"),
        ("line", "Бул — Бакара сүрөсүнүн эки жүз алтымыш", "wheatField"),
        ("visual", "Бир дан жерге түшүп", "wheatField"),
        ("line", "Аллахтын кулдары Аны эскерип", "zikrLight"),
        ("line", "Аллах периштелерден сурайт", "zikrLight"),
        ("line", "Периштелер: «Сени мактап", "zikrLight"),
        ("line", "«Алар эмне сурашат?»", "zikrLight"),
        ("line", "«Эмнеден коргонушат?»", "zikrLight"),
        ("visual", "Жарык нурлар асманга", "zikrLight"),
        ("line", "Аллах Адамды жаратаарда периштелер", "earthLights"),
        ("line", "Биз Сени мактап, Сага тасбих", "earthLights"),
        ("line", "Ошондо Аллах аларга: «Мен силер", "earthLights"),
        ("line", "Ошон үчүн адамдар чогулуп Аллахты эскергенде", "earthLights"),
        ("visual", "Жер шарынын түнкү бетинде", "earthLights"),
        ("visual", "Бектур тыйындарды садака", "coinBox"),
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
    ts = ["// GENERATED by production/lesson-010-011/cutaways.py — do not edit by hand.",
          'import type { CutawayId } from "./scenePlan";', ""]
    ts.append("export const visual1011: Record<string, CutawayId> = {")
    ts += [f'  "{k}": "{v}",' for k, v in out["visual"].items()] + ["};", ""]
    ts.append("export const scene1011: Record<string, CutawayId> = {};\n")
    ts.append("export const line1011: Record<string, CutawayId> = {")
    ts += [f'  "{k}": "{v}",' for k, v in out["line"].items()] + ["};", ""]
    (ROOT / "video/src/art/scenePlan1011.ts").write_text("\n".join(ts), encoding="utf-8")
    print(f"scenePlan1011.ts: {len(out['visual'])} visual, {len(out['line'])} line cutaways")


if __name__ == "__main__":
    main()
