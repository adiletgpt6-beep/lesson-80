# Уроки 016 и 017 (Studio VID-009 + VID-010, «9-сабак устаза» → 016 / 017) — HANDOFF

Ветка: `claude/intelligent-hypatia-tanxs2` (от main @ `340b171`). Задание пользователя от 2026-12-21: лекция VID-009 (Issue #21) —
основа, вопросы-ответы VID-010 (Issue #22) — дополнение; два урока ~30 мин (25–35); уроки 001–015 не трогать. Производственные ID
**R16**, **R17**; префиксы глав `n..` (016) и `p..` (017); ID мыслей устаза `N01–N104`, вопросов `W01–W20` (M/Q заняты VID-007/008).
Порядок работы с парой исходников закреплён в [production/PAIRED_SOURCES_RULES.md](../PAIRED_SOURCES_RULES.md).

## 1. Источники
| | VID-009 | VID-010 |
|---|---|---|
| Issue | [#21](https://github.com/adiletgpt6-beep/lesson-80/issues/21) | [#22](https://github.com/adiletgpt6-beep/lesson-80/issues/22) |
| R2 object (приватный бакет) | `live/raw/fd5f58ff-…/source.mp4` | `live/raw/7e1ff557-…/source.mp4` |
| Размер / SHA-256 | 129 528 690 / `e2490491…32d4` | 55 489 314 / `88f796ba…0fd7` |
| Медиа | 01:08:09.4; H.264 640×360 29 fps; AAC 44,1 кГц | 00:32:05.8; H.264 640×360 25 fps; AAC 44,1 кГц |
| Роль | основная лекция | вопросы-ответы после лекции (начинается продолжением темы «муфлихун») |
| Получение | `python3 scripts/studio_fetch.py adiletgpt6-beep/lesson-80 VID-00N DEST --expect-size … --expect-sha256 …` (токен `STUDIO_SOURCE_TOKEN`; см. `lessons/VID-00N/source/manifest.json`) | |

## 2. Деление (по смыслу)
| Источник | Тема | Урок |
|---|---|---|
| VID-009 00:00:00–00:20:44 (N01–N36) | ыйман — нур; Аллах таза; майлуу идиш; жүрөк — кабыл алгыч; заряд; түнкү намаз, көз жаш; намаздагы сөздөр; «кырк күн» (устаздын кеңеши); зикир, тафаккур | 016 |
| VID-009 00:58:53–01:07:22 (N91–N103) | Бисмиллах, Алиф-Лам-Мим, Бакара 2:2–5: шек жок китеп, такуа, гайып, намаз, бөлүшүү, китептер, акырет, муфлихун; Куранга чакырык (окшош сүрө алып келүү) | 016 |
| VID-010 W01, W04, W06, W11, W13, W19 | муфлихун, Мусъаб ибн Умайр (жашы аталбайт), дүнүйө — курал, Аллахтан коркуу ≠ арстандан коркуу, дүнүйө — көлөкө, уйку | 016 |
| VID-009 00:20:44–00:58:53 (N37–N90) + N104 | байлык/эки урук; рия, ихлас; Иблис (Куран боюнча) — рия, кибир, хасад; Адамдын жаратылышы; «мен андан жакшымын»; хасад; кулпуланган эшик; Куранды түшүнүп окуу; биз эч нерсеге ээ эмеспиз; ак чач; коон сатуучу; гибрид машина; заряддагычтар; кырк күн, итикаф; ыймандын даамы; дуа | 017 |
| VID-010 W02, W05, W09 | ыймандын даамы (устаздын тажрыйбасы), рия (мактанчу нерсе), «жүрөктүн көзү» (Хаж 22:46) | 017 |

## 3. Производство (воспроизведение)
1. Правка `lessons/R1N/script/source.ky.txt` → `python3 production/lesson-016-017/build_script.py` → `boards.py` → `cutaways.py` →
   `coverage_check.py` (`meaning_map.py` пересобирает карты/реестр; `sources_md.py` — `lessons/VID-009/analysis/SOURCES.md`).
2. `LESSON=R1N python3 scripts/tts_generate.py --confirm --max-credits N` (кэш по хешу; фактически ≈0,4–0,49 кредита/символ).
3. `LESSON=R1N python3 production/lesson-016-017/backcheck_scribe.py`.
4. `LESSON=R1N python3 scripts/lesson_script.py timeline && LESSON=R1N python3 scripts/check_timeline.py`.
5. Контроль вставок: `npx remotion render QA-CutawaySheet1617 OUT --sequence --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`.
6. Коммит с `[render-1617]` → `.github/workflows/lesson-016-017-render.yml` → релизы `lesson-016-final`, `lesson-017-final`.
7. Страницы просмотра: `python3 production/lesson-016-017/watch_page.py N MP4 PKG OUT` → публикация как Claude Artifact.
Аудиоклипы mp3 добавляются `git add -f`.

Изменения общих файлов (обратно совместимы):
- `scripts/lesson_script.py` — допускает ID `N…`/`W…` в строке времени;
- `scripts/mix_audio.py` — необязательный `lessons/<LESSON>/audio/edge_fades.json` (`--edge-fades`): более длинное затухание
  отдельных клипов; без файла поведение прежнее. Использовано для `n16-s01#2` (fade-out 40 мс) и `p07-s02#2` (fade-in 60 мс) —
  AUDIO JOIN QA нашёл там скачок фонового шума −49,6 / −48,6 dBFS (порог −50);
- `video/src/art/Cutaway.tsx` — 31 новая вставка; у 10 прежних вставок необязательный параметр `cap` (подпись; по умолчанию прежняя);
- `scenePlan.ts`, `boardPlans.ts`, `timeline.ts`, `Root.tsx` — регистрация R16/R17; `CutawaySheet.tsx` — QA-композиция.

## 4. Ресурсы на 2026-12-21 (ElevenLabs, тариф creator, MCP `account_get_usage`)
- В начале цикла: 110 074 из 154 257 (остаток 44 183); сейчас **133 135** → израсходовано **23 061**, остаток **21 122**.
- ASR (два прохода, оба видео) ≈5 484; тест произношения 1 668; массовая озвучка 6 938 + 8 060; обратная проверка Scribe ≈900.
  Кредиты не покупались, тариф не менялся. OpenAI / MMS / Higgsfield не использовались.

## 5. Выдача
См. [REPORT.md](REPORT.md) (ссылки, SHA-256, проверка перекачкой, страницы просмотра).
