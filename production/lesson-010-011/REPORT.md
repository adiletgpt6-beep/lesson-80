# Уроки 010 и 011 (Studio VID-005) — технический отчёт (не входит в видео)

Дата: 2026-11-28. Ветка `ccr-4ec3591b-qblj4c`. Финальный рендер: GitHub Actions
[прогон 46162023692](https://github.com/adiletgpt6-beep/lesson-80/actions/runs/46162023692), коммит `850b946` — все задачи `success`
(первый прогон 46160094090 тоже успешен; перерендер — чтобы ни одна пауза без речи не достигала 8 с).
Производство — [HANDOFF.md](HANDOFF.md); источники — [../../lessons/VID-005/analysis/SOURCES.md](../../lessons/VID-005/analysis/SOURCES.md).

## 1. Выдача

| | Урок 010 (6А) | Урок 011 (6Б) |
|---|---|---|
| Название YouTube | `80 САБАКТЫН 10-САБАГЫ \| Аллахка эч нерсе окшобойт: Аллахтын алты заты сыпаты` (76 зн.) | `80 САБАКТЫН 11-САБАГЫ \| Аллах угат, көрөт, билет: сегиз субути сыпат жана сооп` (78 зн.) |
| Релиз | [lesson-010-final](https://github.com/adiletgpt6-beep/lesson-80/releases/tag/lesson-010-final) | [lesson-011-final](https://github.com/adiletgpt6-beep/lesson-80/releases/tag/lesson-011-final) |
| ⬇ MP4 | [lesson-010-final.mp4](https://github.com/adiletgpt6-beep/lesson-80/releases/download/lesson-010-final/lesson-010-final.mp4) | [lesson-011-final.mp4](https://github.com/adiletgpt6-beep/lesson-80/releases/download/lesson-011-final/lesson-011-final.mp4) |
| ⬇ Обложка 1280×720 | [lesson-010-thumbnail.jpg](https://github.com/adiletgpt6-beep/lesson-80/releases/download/lesson-010-final/lesson-010-thumbnail.jpg) | [lesson-011-thumbnail.jpg](https://github.com/adiletgpt6-beep/lesson-80/releases/download/lesson-011-final/lesson-011-thumbnail.jpg) |
| ⬇ Описание / главы / SRT | [описание](https://github.com/adiletgpt6-beep/lesson-80/releases/download/lesson-010-final/lesson-010-youtube-description.txt) · [главы](https://github.com/adiletgpt6-beep/lesson-80/releases/download/lesson-010-final/lesson-010-chapters.txt) · [SRT](https://github.com/adiletgpt6-beep/lesson-80/releases/download/lesson-010-final/lesson-010.ky.srt) | [описание](https://github.com/adiletgpt6-beep/lesson-80/releases/download/lesson-011-final/lesson-011-youtube-description.txt) · [главы](https://github.com/adiletgpt6-beep/lesson-80/releases/download/lesson-011-final/lesson-011-chapters.txt) · [SRT](https://github.com/adiletgpt6-beep/lesson-80/releases/download/lesson-011-final/lesson-011.ky.srt) |
| ▶ Смотреть | [страница-плеер 010](https://claude.ai/artifact/P6MdsW2NvbrSkgSyxQoUe3) | [страница-плеер 011](https://claude.ai/artifact/NLe4J1shT7gU96kNDAvBbb) |
| Длительность | 00:29:13.40 (вкл. обложку 3 с) | 00:28:55.33 |
| Размер MP4 | 302 733 065 байт | 296 756 178 байт |
| SHA-256 MP4 | `1ed5da382f2ee1b0321c5600aa0d5d5a9808b76874ffbe0737d2bbf6c0cd4d2e` | `5f97b1e3f93e5567bbf862847ed18bc797bd2eabec77c929d046c022de678a79` |
| Субтитры | 261 блок | 251 блок |

SHA-256 сверены после повторного скачивания опубликованных файлов в контейнер Claude (совпали с `SHA256SUMS.txt` релиза).

## 2. Проверки итоговых MP4 (опубликованных файлов)

| Проверка | 010 | 011 |
|---|---|---|
| Формат | 1920×1080, 30 fps, H.264; AAC 48 кГц | то же |
| Картинка / звук | 1753.40 / 1753.40 с | 1735.33 / 1735.33 с |
| Громкость (CI) | −22,2 dB средн., пик −4,0 dB | −22,1 / −4,1 dB |
| Чёрные кадры ≥0,5 с / тишина ≥8 с / застывшая картинка ≥8 с | 0 / 0 / 0 | 0 / 0 / 0 |
| Аудиосклейки (AUDIO_JOIN_QA_RULES.md) | OK | OK |
| Обложка кадры 0–89 = 3,00 с | ✓ | ✓ |
| Служебные надписи | нет (16 кадров каждые 2 мин просмотрены) | нет |
| Охват мыслей устаза | 117/117 используемых озвучены, 11 исключены с причиной (`coverage_check.py`) | |
| Синхронизация | каждый клип ≤ своего бита (`check_timeline.py`) | |
| Страница-плеер | 18 частей 960×540, переход по главам проверен в Chromium | 18 частей, проверен |

## 3. Озвучка и произношение (ElevenLabs `eleven_v4`, `ky`, утверждённые голоса проекта; устаз — designed voice, не клон)

- Тест до массовой генерации: 61 реплика из 8 сцен с самыми трудными словами (Вужуд, Мухалафатун лил-хавадис, Кыямун
  бинафсихи, «Лайса камислихи шайун…», «Инна хадайнахус-сабила…», «Фа ман йаъмал…», «Йа Мукаллибал-кулуб…», «Раббана атина…»)
  → Scribe распознал арабские формулы арабским письмом дословно, термины — верно (`lessons/R10/audio/term_test_scribe.json`).
- Обратная проверка **всех** клипов Scribe v2: 010 — 249 клипов, средняя похожесть 0,980; 011 — 238 клипов, 0,970
  (`lessons/R1N/audio/backcheck_scribe.json`). Ниже 0,80: хоровые реплики детей (двухголосый микс) и арабские формулы,
  записанные распознавателем латиницей/казахским письмом при верном содержании. Ошибок кыргызского произношения не найдено.
  Носителем языка не прослушано.
- Фоновой музыки нет.

## 4. Ограничения
- Cloudflare R2: в окружении только read-only доступ к исходникам → MP4 опубликованы в релизах GitHub (как 001–009).
- Баланс ElevenLabs не читается (у ключа нет права `user_read`); расход этого задания ≈9 050 кредитов (ASR 872, тест 916,
  озвучка 6 771, обратная проверка ≈490).
- Обложки — общий шаблон курса (`shared/lesson-cover`): отличаются номером и темой; дизайн единый для 80 уроков.
- Религиозное содержание проверено по источникам (SOURCES.md), устаз ещё не видел; вопросы к нему — SOURCES.md §4.
