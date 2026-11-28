# Уроки 010 и 011 (Studio VID-005, «6-сабак устаза» → 6А / 6Б) — HANDOFF

Ветка: `ccr-4ec3591b-qblj4c` (от main @ `4500cb6`, после слияния 001–009). Задание пользователя от 2026-11-28: из записи
VID-005 (Issue #14) сделать два самостоятельных урока ~30 мин; уроки 001–009 не трогать. Производственные ID **R10**, **R11**;
префиксы сцен `g..` (010) и `h..` (011).

## 1. Источник
| | |
|---|---|
| Studio ID / Issue | VID-005 / [#14](https://github.com/adiletgpt6-beep/lesson-80/issues/14) |
| R2 object | `live/raw/273d0851-3822-416d-85db-e926fb9cad74/source.mp4` (приватный бакет) |
| Получение | `python3 scripts/studio_fetch.py adiletgpt6-beep/lesson-80 VID-005 DEST --expect-size 178454833 --expect-sha256 13fa3e49…48c6` (токен `STUDIO_SOURCE_TOKEN`) |
| Медиа | 01:30:51.1; H.264 360×640 (вертикальное), AAC 44,1 кГц |

## 2. Деление (по смыслу)
| Время источника | Тема | Урок |
|---|---|---|
| 00:00–00:38:44 | повтор таухида, ширк, солнце/луна, «Кун», 99 имён, **6 заты сыпатов** (Вужуд, Кыдам, Бака + муташабих, Вахдания, Мухалафа, Кыям), Кадр | 010 |
| 01:12:08–01:13:47 | вопрос «рай тоже вечен?» → к Бака | 010 |
| 00:38:44–01:11:58 | **8 субути сыпатов** (Хаят, Илим, Самъ, Басар, Кудрат, Ирада, Калам, Таквин), итог | 011 |
| 01:14–01:30:46 | вопросы: сооп, ниет, иман, надежда, зикр-собрание, итоговое дуа | 011 |

Устаз сам переходит «заты → субути» на 00:38:44 — естественная граница.

## 3. Производство (воспроизведение)
1. Правка `lessons/R1N/script/source.ky.txt` → `python3 production/lesson-010-011/build_script.py` → `cutaways.py` → `coverage_check.py`.
2. `LESSON=R1N python3 scripts/tts_generate.py --confirm --max-credits N` (кэш по хешу; фактически ≈0,2 кредита/символ — оценка скрипта 0,49 завышена).
3. `LESSON=R1N python3 production/lesson-010-011/backcheck_scribe.py`.
4. `LESSON=R1N python3 scripts/lesson_script.py timeline && LESSON=R1N python3 scripts/check_timeline.py`.
5. Коммит с `[render-1011]` → `.github/workflows/lesson-010-011-render.yml` → релизы `lesson-010-final`, `lesson-011-final`.
Аудиоклипы mp3 добавляются `git add -f` (как в 006–009; они нужны CI).

Изменения общих скриптов: `scripts/lesson_paths.py` и `tts_generate.py` — повторное использование клипов из `R04…R19`
(было `R04…R09`); `scripts/lesson_script.py` — допускает ID мыслей `K…`. Поведение для 001–009 не изменилось.

## 4. Ресурсы на 2026-11-28
- ElevenLabs: ключ без права `user_read` (баланс не читается API), но генерация работает; потрачено 872 (ASR) + 916 (тест) +
  6 771 (массовая озвучка) + ≈490 (обратная проверка) кредитов.
- OpenAI audio API: `credit_balance_exhausted`. PyTorch-колёса недоступны → локальная MMS не ставится; вместо неё Scribe.

## 5. Выдача (2026-11-28)
Релизы [lesson-010-final](https://github.com/adiletgpt6-beep/lesson-80/releases/tag/lesson-010-final) (00:29:13) и
[lesson-011-final](https://github.com/adiletgpt6-beep/lesson-80/releases/tag/lesson-011-final) (00:28:55); страницы просмотра
[010](https://claude.ai/artifact/P6MdsW2NvbrSkgSyxQoUe3), [011](https://claude.ai/artifact/NLe4J1shT7gU96kNDAvBbb) (приватные; плеер
собирается `production/lesson-010-011/watch_page.py` из MP4 релиза). Проверки — REPORT.md.
