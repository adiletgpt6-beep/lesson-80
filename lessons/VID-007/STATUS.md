# VID-007 (Issue #18) + VID-008 (Issue #19) → уроки 014 / 015 — STATUS

Ветка: `ccr-1f151662-o5xbeh` (от main @ `40ab8a1`). Нумерация: VID-006 → 012–013, поэтому **VID-007 (8-й урок устаза) →
014 и 015**; VID-008 (вопросы и ответы к той же теме) — дополнение, отдельным уроком не выпускается. Производственные ID
R14 / R15, префиксы глав `k..` / `m..`, мысли устаза `M01–M86`, вопросы `Q01–Q33`.

| Этап | Состояние | Доказательство |
|---|---|---|
| 1. Источники | ✓ Studio broker (R2). VID-007: 102 284 764 байт, SHA-256 `84b4e816…a36d` = Issue #18, 00:53:51.9. VID-008: 115 881 711 байт, SHA-256 `cd333d2e…ba27` = Issue #19, 01:00:51.6. Оба H.264 640×360, AAC 44,1 кГц, декодирование без ошибок | `source/manifest.json`, `../VID-008/source/manifest.json` |
| 2. ASR | ✓ Scribe v2 `kir`: VID-007 11 кусков (825 сегментов), VID-008 13 кусков (1092); второй проход по интервалам в казахской орфографии; оригиналы `full.kir.*` отдельно от `full.ky.*`; на слух человеком не сверялось | `transcript/README.md`, `../VID-008/transcript/README.md` |
| 3. Анализ | ✓ 86 мыслей VID-007 (use 70, use-modified 13, omit 3); 33 вопроса VID-008 с категориями (обязательно 7, полезно 10, уже раскрыто 3, не относится 1, не по возрасту 4, требует проверки 2, для будущих 6); 19 вопросов вошли в уроки | `analysis/meaning-map.csv`, `../VID-008/analysis/qa-registry.csv`, `analysis/SOURCES.md` |
| 4. Сценарии | ✓ 014: 19 глав, 43 сцены, 229 реплик; 015: 20 глав, 50 сцен, 246 реплик; охват: 119 идей, 102 озвучены, 17 исключены с причиной — OK | `lessons/R14|R15/script/`, `production/lesson-014-015/coverage_check.py` |
| 5. Озвучка | ✓ ElevenLabs eleven_v4 `ky`, утверждённые голоса (устаз NVEGeFqc…, Бектур 8QMDSJuO…, Айзада 4q3KVinK…); тест произношения 14 сцен до массовой генерации; 014: 229 клипов, 015: 246; обратная проверка Scribe: средняя схожесть 0,969 / 0,965, все отклонения — цифры/латиница/казахская орфография распознавателя | `lessons/R14|R15/audio/backcheck_scribe.json` |
| 6. Анимация | ✓ доски 93 сцен, 28 новых иллюстрированных вставок, 62 привязки; Аллах, пророки, ангелы не изображаются; без фоновой музыки | `video/src/art/boardPlans1415.ts`, `scenePlan1415.ts`, `Cutaway.tsx` |
| 7. Рендер и QA | ✓ CI run [48969149122](https://github.com/adiletgpt6-beep/lesson-80/actions/runs/48969149122): 1920×1080, 30 fps, H.264/AAC; рассинхрон 1 мс; AUDIO JOIN QA OK; чёрных кадров 0; застывшей картинки 0 | release notes |
| 8. Публикация | ✓ [lesson-014-final](https://github.com/adiletgpt6-beep/lesson-80/releases/tag/lesson-014-final) 00:29:18.77, SHA-256 `08c6a4c4…d346`; [lesson-015-final](https://github.com/adiletgpt6-beep/lesson-80/releases/tag/lesson-015-final) 00:32:46.27, SHA-256 `24ed8b01…48d`; файлы скачаны заново, `sha256sum -c` OK | `production/lesson-014-015/REPORT.md` |
| 9. Страницы просмотра | ✓ [014](https://claude.ai/artifact/6NFFsfaNcRfXCBStsKXbSj), [015](https://claude.ai/artifact/PUbAC7HpCqx2up3JjzG4t8) — приватные (видны владельцу), копирование названия/описания, ссылки на скачивание | — |

Не выполнено: проверка устазом и носителем кыргызского языка (вопросы устазу — `analysis/SOURCES.md`).
