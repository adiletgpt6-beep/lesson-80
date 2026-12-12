# Уроки 014 и 015 (Studio VID-007 + VID-008, «8-сабак устаза» → 014 / 015) — HANDOFF

Ветка: `ccr-1f151662-o5xbeh` (от main @ `40ab8a1`). Задание пользователя от 2026-12-12: лекция VID-007 (Issue #18) — основа,
вопросы-ответы VID-008 (Issue #19) — дополнение; два урока ~30 мин; уроки 001–013 не трогать. Производственные ID **R14**,
**R15**; префиксы глав `k..` (014) и `m..` (015); ID мыслей устаза `M01–M86`, вопросов `Q01–Q33`.

## 1. Источники
| | VID-007 | VID-008 |
|---|---|---|
| Issue | [#18](https://github.com/adiletgpt6-beep/lesson-80/issues/18) | [#19](https://github.com/adiletgpt6-beep/lesson-80/issues/19) |
| R2 object (приватный бакет) | `live/raw/99a92a4c-…/source.mp4` | `live/raw/85fbde32-…/source.mp4` |
| Размер / SHA-256 | 102 284 764 / `84b4e816…a36d` | 115 881 711 / `cd333d2e…ba27` |
| Медиа | 00:53:51.9; H.264 640×360 29,863 fps; AAC 44,1 кГц | 01:00:51.6; то же |
| Получение | `python3 scripts/studio_fetch.py adiletgpt6-beep/lesson-80 VID-00N DEST --expect-size … --expect-sha256 …` (токен `STUDIO_SOURCE_TOKEN`; см. `lessons/VID-00N/source/manifest.json`) | |

## 2. Деление (по смыслу)
| Источник | Тема | Урок |
|---|---|---|
| VID-007 00:00–00:19:02 (M01–M31, M84) | 99 ысымов, «жаттоо», Аллах, Гафир/Гафур/Гаффар, Ар-Рахман (Муса и Фараон, Бану Исраил), Ар-Рахим, «Ла илаха иллаллах» | 014 |
| VID-008 Q01–Q04, Q20, Q27–Q29 | число 99, зикр 33, Аюб, обращение по именам, вера сердцем, умножение добра | 014 |
| VID-007 00:19:37–00:53:48 (M32–M83, M85, M86) | Аль-Малик, ахирет, Аль-Куддус, тагдыр, Ас-Салам, азан, Аль-Мумин, Аль-Азиз, Аль-Мутакаббир, Аль-Халик | 015 |
| VID-008 Q06, Q08, Q09, Q13, Q15–Q17, Q19, Q22, Q23, Q33 | Фатиха 4, кибр, Адам и тагдыр, творение, ахирет, воскрешение, доверие, дуа | 015 |

## 3. Производство (воспроизведение)
1. Правка `lessons/R1N/script/source.ky.txt` → `python3 production/lesson-014-015/build_script.py` → `boards.py` → `cutaways.py` → `coverage_check.py`
   (`meaning_map.py` пересобирает карты/реестр; `sources_md.py` — `lessons/VID-007/analysis/SOURCES.md`).
2. `LESSON=R1N python3 scripts/tts_generate.py --confirm --max-credits N` (кэш по хешу; фактически ≈0,37 кредита/символ).
3. `LESSON=R1N python3 production/lesson-014-015/backcheck_scribe.py` (перепроверяет клип, если изменился текст/файл).
4. `LESSON=R1N python3 scripts/lesson_script.py timeline && LESSON=R1N python3 scripts/check_timeline.py`.
5. Коммит с `[render-1415]` → `.github/workflows/lesson-014-015-render.yml` → релизы `lesson-014-final`, `lesson-015-final`.
6. Страницы просмотра: `python3 production/lesson-014-015/watch_page.py N MP4 PKG OUT` → публикация как Claude Artifact.
Аудиоклипы mp3 добавляются `git add -f`.

Изменения общих файлов: `scripts/lesson_script.py` — допускает ID `M…`/`Q…` в строке времени; `video/src/art/Cutaway.tsx` —
28 новых вставок и параметр `hundred` у `Tasbih` (по умолчанию прежнее поведение); `scenePlan.ts`, `boardPlans.ts`,
`timeline.ts`, `Root.tsx` — регистрация R14/R15.

## 4. Ресурсы на 2026-12-12 (ElevenLabs, тариф creator, MCP `account_get_usage`)
- В начале цикла: 43 900 из 121 257; сейчас **65 758** → израсходовано **21 858**, остаток **55 499**.
- ASR первый проход ≈2 181; второй проход ≈2 587; тест произношения 2 370; массовая озвучка 6 599 + 7 332 + перезапись 46;
  обратная проверка Scribe ≈743. OpenAI / MMS не использовались. Higgsfield не использовался.

## 5. Выдача (2026-12-12)
Релизы [lesson-014-final](https://github.com/adiletgpt6-beep/lesson-80/releases/tag/lesson-014-final) (00:29:18.77) и [lesson-015-final](https://github.com/adiletgpt6-beep/lesson-80/releases/tag/lesson-015-final) (00:32:46.27);
страницы просмотра [014](https://claude.ai/artifact/6NFFsfaNcRfXCBStsKXbSj), [015](https://claude.ai/artifact/PUbAC7HpCqx2up3JjzG4t8) (приватные). Проверки — REPORT.md.
Если CI долго не получает раннер — локальный рендер по образцу `production/lesson-012-013/local_render.sh`
(`--browser-executable=/opt/pw-browsers/chromium`).
