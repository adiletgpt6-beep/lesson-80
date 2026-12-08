# VID-006 (Issue #16) → уроки 012 / 013 — STATUS

Ветка: `ccr-a6bb5212-j57bhd` (рабочая ветка этого чата, от main @ `376ec5a`). Нумерация: VID-005 → 010–011, поэтому
**VID-006 (7-й урок устаза) → 012 (7А) и 013 (7Б)**, производственные ID R12 / R13, префиксы сцен `i..` / `j..`.

| Этап | Состояние | Доказательство |
|---|---|---|
| 1. Источник | ✓ Studio broker (R2): 262 014 992 байт, SHA-256 `3cbdda69…1bc9` = Issue #16; 02:15:13.8; 640×360 H.264, AAC 44,1 кГц | `source/manifest.json` |
| 2. ASR | ✓ Scribe v2 `kir`, 28 кусков + второй проход 25 интервалов в казахской орфографии | `transcript/README.md` |
| 3. Анализ | ✓ 141 мысль: 118 озвучены (32 изменены с причиной), 23 исключены с причиной | `analysis/meaning-map.csv`, `analysis/SOURCES.md` |
| 4. Сценарии | ✓ 012: 17 глав, 44 сцены; 013: 20 глав, 47 сцен; охват мыслей OK | `lessons/R12|R13/script/`, `production/lesson-012-013/coverage_check.py` |
| 5. Озвучка | ✓ ElevenLabs eleven_v4 `ky`, утверждённые голоса (устаз NVEGeFqc…, Бектур 8QMDSJuO…, Айзада 4q3KVinK…); 012: 268 клипов, 013: 253; массовая генерация 7 513 + 8 158 кредитов, тест произношения 2 443, перезапись 2 хоровых реплик 32 и j14-s03#2 45 | `lessons/R12|R13/audio/manifest.json` |
| 6. Обратная проверка | ✓ Scribe v2 по всем клипам: 012 — средняя схожесть 0,975 (ниже 0,80: 3 — узбекская латиница при верном смысле, латиница арабской формулы, цифры «255»); 013 — 0,972 (ниже 0,80: 5 — хоровые миксы детей, цифры, арабская формула латиницей). Хоровые j19-s02#1/#7 перегенерированы: каждый голос по отдельности распознан дословно. Машинная проверка, не прослушивание человеком | `lessons/R12|R13/audio/backcheck_scribe.json` |
| 7. Анимация | ✓ 37 новых анимированных вставок (Cutaway.tsx), 35 visual + 52 line привязок, доски для 91 сцены, обложки 012/013; таймлайны 33:04 / 33:25, `check_timeline.py` OK; `tsc` OK; кадры всех вставок и досок просмотрены | `video/src/art/boardPlans1213.ts`, `scenePlan1213.ts`, `video/src/timeline-R12|R13.json` |
| 8. Рендер и публикация | ✓ run 47965914041: [lesson-012-final](https://github.com/adiletgpt6-beep/lesson-80/releases/tag/lesson-012-final) 00:33:04, [lesson-013-final](https://github.com/adiletgpt6-beep/lesson-80/releases/tag/lesson-013-final) 00:33:25; audio join QA OK; скачаны и сверены SHA-256; страницы просмотра [012](https://claude.ai/artifact/F9ZBn8xS7DcdFfDLETyaP5), [013](https://claude.ai/artifact/6gfzfAWEK6h9dUw6Yh2XH2) | `production/lesson-012-013/REPORT.md` |
