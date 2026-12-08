# Уроки 012 и 013 (Studio VID-006, «7-сабак устаза» → 7А / 7Б) — HANDOFF

Ветка: `ccr-a6bb5212-j57bhd` (от main @ `376ec5a`). Задание пользователя от 2026-12-07: из записи VID-006 (Issue #16)
сделать два самостоятельных урока ~30 мин; уроки 001–011 не трогать. Производственные ID **R12**, **R13**; префиксы сцен
`i..` (012) и `j..` (013); ID мыслей устаза `L01–L141`.

## 1. Источник
| | |
|---|---|
| Studio ID / Issue | VID-006 / [#16](https://github.com/adiletgpt6-beep/lesson-80/issues/16) |
| R2 object | `live/raw/5441d949-fd65-451f-a098-e9b1c9463157/source.mp4` (приватный бакет) |
| Получение | `python3 scripts/studio_fetch.py adiletgpt6-beep/lesson-80 VID-006 DEST --expect-size 262014992 --expect-sha256 3cbdda69…1bc9` (токен `STUDIO_SOURCE_TOKEN`) |
| Медиа | 02:15:13.8; H.264 640×360, 29,863 fps; AAC 44,1 кГц стерео |

## 2. Деление (по смыслу)
| Время источника | Тема | Урок |
|---|---|---|
| 00:00–00:31:06 (L01–L56) | ыйман = связь с Аллахом, Аятул-Курси, 10/90, дуа, счастье, три ключа, 5 намазов, сердце, зикр, честность, шукр, хушуъ, кибр, сердце-падыша | 012 |
| 01:21:12–01:32:18 (L107–L115) | вопросы о хушуъ, 40 днях, кибре, характере → к 012 | 012 |
| 00:31:06–01:02:24 (L57–L91) | халал-еда, хадис о подарке, тауба, «халалан тайибан», прямой путь, Абдуллах, нафс, Фатиха, хадис кудси | 013 |
| 01:02:24–02:15:13 (L92–L141, кроме выше) | аль-Амин, Сафа, запрещённые животные, когда намаз фарз, алкоголь, шайтан, сихр, защита, покаяние, итоговое дуа | 013 |

## 3. Производство (воспроизведение)
1. Правка `lessons/R1N/script/source.ky.txt` → `python3 production/lesson-012-013/build_script.py` → `cutaways.py` → `coverage_check.py`.
2. `LESSON=R1N python3 scripts/tts_generate.py --confirm --max-credits N` (кэш по хешу; фактически ≈0,37 кредита/символ).
3. `LESSON=R1N python3 production/lesson-012-013/backcheck_scribe.py`.
4. `LESSON=R1N python3 scripts/lesson_script.py timeline && LESSON=R1N python3 scripts/check_timeline.py`.
5. Коммит с `[render-1213]` → `.github/workflows/lesson-012-013-render.yml` → релизы `lesson-012-final`, `lesson-013-final`.
Аудиоклипы mp3 добавляются `git add -f`. Часть одинаковых реплик (приветствие, «Ваалейкум ассалам», «Иншаллах») берётся из
клипов прежних уроков (`lessons/003|R04|R09|R10|R11/audio/clips`) — CI копирует все каталоги клипов.

Изменения общих скриптов: `scripts/lesson_script.py` — допускает ID мыслей `L…`; `video/src/art/Cutaway.tsx` — 37 новых
вставок и параметры `caption`/`noMecca` у `WorldMap` (по умолчанию поведение прежних уроков не меняется).

## 4. Ресурсы на 2026-12-08
- ElevenLabs (тариф creator, MCP `account_get_usage`): израсходовано 28 193 из 121 257 → остаток **93 064**. При первом замере
  в этом цикле (после ASR) было 7 805. Озвучка: тест 2 443 + массовая 7 513 + 8 158 + перезапись хоров 32; обратная
  проверка Scribe — остальное.
- OpenAI / MMS не использовались.

## 5. Выдача (2026-12-08)
Релизы [lesson-012-final](https://github.com/adiletgpt6-beep/lesson-80/releases/tag/lesson-012-final) (00:33:04) и
[lesson-013-final](https://github.com/adiletgpt6-beep/lesson-80/releases/tag/lesson-013-final) (00:33:25); страницы просмотра
[012](https://claude.ai/artifact/F9ZBn8xS7DcdFfDLETyaP5), [013](https://claude.ai/artifact/6gfzfAWEK6h9dUw6Yh2XH2) (приватные; плеер
собирается `production/lesson-012-013/watch_page.py` из MP4 релиза). Проверки — REPORT.md. Если CI долго не получает раннер —
запасной локальный рендер `production/lesson-012-013/local_render.sh` (≈8–10 кадров/с на 4 ядрах).
