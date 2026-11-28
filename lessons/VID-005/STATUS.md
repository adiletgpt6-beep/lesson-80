# VID-005 (Issue #14) → уроки 010 / 011 — STATUS

Ветка: `ccr-4ec3591b-qblj4c` (рабочая ветка этого чата, создана от main @ `4500cb6`). Нумерация: VID-002 → 001–003,
VID-001 → 004–005, VID-003 → 006–007, VID-004 → 008–009, поэтому **VID-005 (6-й урок устаза) → 010 (6А) и 011 (6Б)**,
производственные ID R10 / R11.

| Этап | Состояние | Доказательство |
|---|---|---|
| 1. Источник | ✓ Studio broker (R2): 178 454 833 байт, SHA-256 `13fa3e49…48c6` = Issue #14; 01:30:51 | `source/manifest.json` |
| 2. ASR | ✓ Scribe v2 `kir` ×2 прохода (872 кредита) | `transcript/README.md` |
| 3. Анализ | ✓ 128 мыслей, 117 озвучены, 11 исключены, 13 изменены | `analysis/meaning-map.csv`, `analysis/SOURCES.md` |
| 4. Сценарии | ✓ 010: 13 глав, 33 сцены, 249 реплик; 011: 13 глав, 35 сцен, 238 реплик; охват OK | `lessons/R10|R11/script/`, `production/lesson-010-011/coverage_check.py` |
| 5. Озвучка | ✓ ElevenLabs eleven_v4 `ky`, утверждённые голоса; тест 61 реплики с терминами; 6 771 кредит на массовую генерацию | `lessons/R1N/audio/manifest.json`, `term_test_scribe.json` |
| 6. Обратная проверка | ✓ Scribe по всем клипам: 010 — 0,980, 011 — 0,970 | `lessons/R1N/audio/backcheck_scribe.json` |
| 7. Анимация | ✓ 68 досок, 26 новых вставок + 4 переиспользованные, полосы 6/8 звёзд-сыпатов | `video/src/art/boardPlans1011.ts`, `scenePlan1011.ts`, `Cutaway.tsx` |
| 8. Рендер и публикация | ✓ run 46162023692; релизы lesson-010-final (29:13), lesson-011-final (28:55); SHA-256 сверены; страницы-плееры | `production/lesson-010-011/REPORT.md` |

**Состояние 2026-11-28: оба урока готовы и опубликованы.** Смотреть: [010](https://claude.ai/artifact/P6MdsW2NvbrSkgSyxQoUe3), [011](https://claude.ai/artifact/NLe4J1shT7gU96kNDAvBbb).
Открыто: устаз содержание не проверял (SOURCES.md §4).
