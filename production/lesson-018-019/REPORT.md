# Уроки 018 / 019 — отчёт о проверке (2026-12-29)

Источники: лекция **VID-011** ([Issue #24](https://github.com/adiletgpt6-beep/lesson-80/issues/24)) — основа обоих уроков; вопросы-ответы
**VID-012** ([Issue #25](https://github.com/adiletgpt6-beep/lesson-80/issues/25)) — дополнение, отдельным уроком не выпускается.
Правило для пар — [PAIRED_SOURCES_RULES.md](../PAIRED_SOURCES_RULES.md). Сборка — [Actions 52478187352](https://github.com/adiletgpt6-beep/lesson-80/actions/runs/52478187352).

## 018 — 80 САБАКТЫН 18-САБАГЫ | Аллахтын 99 ысымы: Ырыскы берүүчү, Жол ачуучу, Эң Улуу
- Основа: VID-011 00:00:18–00:22:09 (S01–S34) + 00:45:45–00:56:20 (S35–S43); вопросы: T02, T03, T05, T09, T12, T15, T25, T26.
- 20 глав, 44 сцены, 240 реплик (154 — педагогические добавления и реплики детей, [ПЕД]).
- MP4: 00:29:37.70, 1920×1080, 30 fps, H.264 / AAC 48 кГц стерео, 293 577 769 байт;
  SHA-256 `20568e41778201a849e2ff74af70310d4af38e8eb52e8a26198c576fefe70ffb`.
- Миниатюра 1280×720: SHA-256 `2c80c2c2ea375076c13b465bac7dba9c1670d37f8fedff52ce99a2915a2ab703`.
- Файлы: [MP4](https://github.com/adiletgpt6-beep/lesson-80/releases/download/lesson-018-final/lesson-018-final.mp4) · [миниатюра](https://github.com/adiletgpt6-beep/lesson-80/releases/download/lesson-018-final/lesson-018-thumbnail.jpg) · [описание](https://github.com/adiletgpt6-beep/lesson-80/releases/download/lesson-018-final/lesson-018-youtube-description.txt) · [SRT](https://github.com/adiletgpt6-beep/lesson-80/releases/download/lesson-018-final/lesson-018.ky.srt) · [главы](https://github.com/adiletgpt6-beep/lesson-80/releases/download/lesson-018-final/lesson-018-chapters.txt) · [название](https://github.com/adiletgpt6-beep/lesson-80/releases/download/lesson-018-final/lesson-018-youtube-title.txt).
- Страница просмотра (приватная, кнопки копирования): https://claude.ai/artifact/LwpVyCxJMJUAhYprmQAjon

## 019 — 80 САБАКТЫН 19-САБАГЫ | Аллахтын 99 ысымы: Берешен, Даанышман, Өтө Сабырдуу
- Основа: VID-011 00:22:09–00:43:57 (S44–S81) + заключительное дуа (S83); вопросы: T04, T08, T11, T13, T19, T20, T24.
- 19 глав, 38 сцен, 245 реплик (177 [ПЕД]).
- MP4: 00:29:22.10, 1920×1080, 30 fps, H.264 / AAC 48 кГц стерео, 285 346 621 байт;
  SHA-256 `d071887501e30a3b268d119f4dc18f01cd2d4e90f59547415266aabbea03ffd7`.
- Миниатюра 1280×720: SHA-256 `fe2aa7d1e5e91e51f6a846bd7cd9d1f659334099ddeea6341e492562d1c94ce0`.
- Файлы: [MP4](https://github.com/adiletgpt6-beep/lesson-80/releases/download/lesson-019-final/lesson-019-final.mp4) · [миниатюра](https://github.com/adiletgpt6-beep/lesson-80/releases/download/lesson-019-final/lesson-019-thumbnail.jpg) · [описание](https://github.com/adiletgpt6-beep/lesson-80/releases/download/lesson-019-final/lesson-019-youtube-description.txt) · [SRT](https://github.com/adiletgpt6-beep/lesson-80/releases/download/lesson-019-final/lesson-019.ky.srt) · [главы](https://github.com/adiletgpt6-beep/lesson-80/releases/download/lesson-019-final/lesson-019-chapters.txt) · [название](https://github.com/adiletgpt6-beep/lesson-80/releases/download/lesson-019-final/lesson-019-youtube-title.txt).
- Страница просмотра (приватная, кнопки копирования): https://claude.ai/artifact/7KxspTLsxtDH6KVr3r9zPL

## Объединение VID-011 + VID-012
- Деление по смыслу: 018 — первая группа имён и рассказ о величии небес (в записи он стоит в конце, но раскрывает имя «аль-Азим»);
  019 — вторая группа имён, правильная акыда и заключительное дуа. Происхождение каждой строки — `lessons/R18|R19/analysis/meaning-map-reviewed.csv`.
- 83 мысли VID-011: вошли 80 (16 с изменением), исключены S42 (слова без основы), S43 (нисхождение — нужна формулировка устаза),
  S82 (беседа об ИИ — не по теме).
- 29 вопросов VID-012: вошли 15 (018 — 8, 019 — 7); не вошли 14: T06, T07, T18, T27, T29 (для будущих уроков), T14, T28 (требуют проверки),
  T16, T17, T21 (не по возрасту), T10 (раскрыт в лекции), T01, T22, T23 (не по теме). Личные данные спрашивавших не используются.

## Многоуровневый QA
| Уровень | Результат |
|---|---|
| Источники | размер и SHA-256 совпали с карточками; полное декодирование без ошибок |
| Охват мыслей | `coverage_check.py`: 112 идей, 95 вошли, 17 исключены с причиной, неучтённых 0 |
| Религиозная проверка | `lessons/VID-011/analysis/SOURCES.md`: аяты сверены с текстом Корана, хадисы — по сборникам; номера, указанные по памяти, перечислены там же; устазом **не** проверено |
| Изображения | Аллах, пророки, ангелы не изображаются; фоновой музыки нет |
| Произношение | тест 47 клипов до массовой генерации; обратная Scribe-проверка всех 485 клипов: 0,971 / 0,973; ниже 0,80 — 8 реплик (короткие возгласы, арабские формулы латиницей, казахская орфография распознавателя); человеком на слух не проверялось |
| Таймлайн | `check_timeline.py` OK, норма 25–35 мин; `validate` 0 проблем |
| Картинка | просмотрены доски 82 сцен, все вставки, кадры каждые 13 с и 95 кадров вставок в MP4; первая сборка заменена второй из-за обрезанных и нечитаемых подписей, исправленные места проверены в финальных MP4 |
| Звук | рассинхрон 0 мс; 40 случайных реплик финальных MP4 совпали с клипами точно в плановое время; AUDIO JOIN QA OK; ≈ −22,6 dB средн., −4 dB пик |
| Видео (CI) | чёрных кадров 0; застывшей картинки ≥ 8 с 0; тишины ≥ 8 с 0 |
| Публикация | релизы скачаны заново, `sha256sum -c` OK (12 файлов); страницы просмотра проверены в браузере (1200 и 360 px): перемотка, автопереход, копирование |

## Ресурсы
ElevenLabs (creator): израсходовано 20 204 кредита за цикл, остаток 102 700 из 269 757. Кредиты не покупались, тариф не менялся.

## Нерешённое
- Проверка устазом и носителем кыргызского языка не проводилась; вопросы устазу — SOURCES.md.
- Озвучка человеком не прослушивалась (проверка автоматическая).
- Страницы просмотра приватны: открыть их может только владелец, пока сам не поделится ими.
