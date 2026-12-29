# Уроки 018 и 019 (Studio VID-011 + VID-012) — HANDOFF

Ветка: `claude/peaceful-brown-e1b1mw` (от main после слияния 016/017). Задание пользователя: лекция VID-011 (Issue #24) — основа,
вопросы-ответы VID-012 (Issue #25) — дополнение; два урока ~30 мин (25–35); уроки 001–017 не трогать. Производственные ID **R18**,
**R19**; префиксы глав `q..` (018) и `r..` (019); мысли устаза `S01–S83`, вопросы `T01–T29`.
Порядок работы с парой исходников — [production/PAIRED_SOURCES_RULES.md](../PAIRED_SOURCES_RULES.md).

## 1. Источники
| | VID-011 | VID-012 |
|---|---|---|
| Issue | [#24](https://github.com/adiletgpt6-beep/lesson-80/issues/24) | [#25](https://github.com/adiletgpt6-beep/lesson-80/issues/25) |
| Размер / SHA-256 | 108 459 065 / `78e94682…cc10` | 78 522 870 / `752420a5…8e79` |
| Длительность | 00:56:40.1 | 00:40:09.6 |
| Роль | основная лекция: 99 имён Аллаха, величие небес | вопросы-ответы после лекции |
| Получение | `python3 scripts/studio_fetch.py adiletgpt6-beep/lesson-80 VID-01N DEST --expect-size … --expect-sha256 …` (см. `lessons/VID-01N/source/manifest.json`) | |

## 2. Деление (по смыслу)
| Источник | Тема | Урок |
|---|---|---|
| VID-011 00:00:18–00:22:09 (S01–S34) | имена Аллах … аль-Мукит; как просить Аллаха Его именами | 018 |
| VID-011 00:45:45–00:56:20 (S35–S43) | величие небес — смысл имени «аль-Азим» | 018 |
| VID-011 00:22:09–00:43:57 (S44–S81) | имена аль-Хасиб … ас-Сабур; правильная акыда | 019 |
| VID-011 00:56:20–00:56:40 (S83) | заключительное дуа (Бакара 2:32) | 019 |
| VID-012 T02, T03, T05, T09, T12, T15, T25, T26 | жизнь на других планетах, благодарность, упование и труд и др. | 018 |
| VID-012 T04, T08, T11, T13, T19, T20, T24 | воскрешение, невидимое, халяль, терпение и др. | 019 |

## 3. Производство (воспроизведение)
1. Правка `lessons/R1N/script/source.ky.txt` → `meaning_map.py` → `build_script.py` → `boards.py` → `cutaways.py` → `coverage_check.py` →
   `sources_md.py` (все в `production/lesson-018-019/`). В строке `board:` пункты разделяет `;`, а `^` в начале пункта означает «всегда отдельной строкой».
2. `LESSON=R1N python3 scripts/tts_generate.py --confirm --max-credits N` (кэш по хешу).
3. `LESSON=R1N python3 production/lesson-018-019/backcheck_scribe.py` (кэш по ключу реплики: после перегенерации клипа удалить его запись из JSON).
4. `LESSON=R1N python3 scripts/lesson_script.py validate && … timeline && LESSON=R1N python3 scripts/check_timeline.py`.
5. Контроль картинки: композиции `QA-CutawaySheet1819`, `QA-BoardSheet`; весь урок — `npx remotion render BUNDLE Lesson018 OUT --sequence --every-nth-frame=390 --scale=0.25`
   (клипы должны лежать в `public/audio`).
6. Коммит с `[render-1819]` → `.github/workflows/lesson-018-019-render.yml` → релизы `lesson-018-final`, `lesson-019-final`.
7. Страницы просмотра: `python3 production/lesson-018-019/watch_page.py N MP4 PKG OUT` → публикация как Claude Artifact.
Аудиоклипы mp3 добавляются `git add -f`.

Изменения общих файлов (обратно совместимы):
- `scripts/lesson_script.py` — допускает ID `S…`/`T…` в строке времени;
- `video/src/art/Cutaway.tsx` — 43 новые сцены; у прежних вставок необязательные `cap` и `shelfDy` (по умолчанию вид прежний);
- `scenePlan.ts`, `boardPlans.ts`, `timeline.ts`, `Root.tsx`, `CutawaySheet.tsx` — регистрация R18/R19;
- `lessons/R19/audio/edge_fades.json` — затухание 60 мс у `r17-s01#2` (скачок шума −49 dBFS на стыке).

## 4. Ресурсы (ElevenLabs, тариф creator, `account_get_usage`)
Начало цикла 146 853, после всей озвучки и проверок **167 057** из 269 757 → израсходовано **20 204**, остаток **102 700**.
Расшифровка обоих видео ≈4 560; озвучка (с тестом произношения) и обратная проверка — остальное. Кредиты не покупались, тариф не менялся.

## 5. Выдача
См. [REPORT.md](REPORT.md).
