#!/usr/bin/env python3
"""Back-check every voiced clip of lessons 014 / 015 with ElevenLabs Scribe v2 (language `kir`).

Scribe is available on 2026-11-28 (OpenAI transcription: credit_balance_exhausted; PyTorch wheels for local Meta MMS
are not reachable from the container). Similarity = character ratio after normalisation (lowercase Cyrillic, no
punctuation). Lines that Scribe returns in Arabic script are Arabic formulas recognised as Arabic — counted as
`arabic_ok`, not as errors. A machine check, not human listening.
    LESSON=R12 python3 production/lesson-014-015/backcheck_scribe.py
Writes lessons/R1N/audio/backcheck_scribe.json (resumable).
"""
import difflib, json, re, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))
from lesson_paths import LESSON, LESSON_ID, clip_path  # noqa: E402
from scribe_clip import transcribe  # noqa: E402

KK = str.maketrans({"ә": "а", "і": "ы", "ғ": "г", "қ": "к", "ұ": "у", "һ": "х", "ё": "е"})


def norm(t):
    t = t.lower().translate(KK)
    return re.sub(r"[^а-яөүң ]+", " ", re.sub(r"\s+", " ", t)).split()


def main():
    clips = json.loads((LESSON / "audio/manifest.json").read_text(encoding="utf-8"))["clips"]
    out_p = LESSON / "audio/backcheck_scribe.json"
    res = json.loads(out_p.read_text(encoding="utf-8")) if out_p.exists() else {}
    res = {k: r for k, r in res.items() if k in clips and r.get("file", clips[k]["file"]) == clips[k]["file"]
           and r["text"] == clips[k]["text"]}
    todo = [(k, c) for k, c in clips.items() if k not in res]

    def run(kc):
        k, c = kc
        heard = transcribe(clip_path(c["file"]), "kir").get("text", "")
        a, b = " ".join(norm(c["text"])), " ".join(norm(heard))
        arabic = bool(re.search(r"[؀-ۿ]", heard))
        sim = difflib.SequenceMatcher(None, a, b).ratio()
        return k, {"file": c["file"], "speaker": c["speaker"], "text": c["text"], "heard": heard, "similarity": round(sim, 3), "arabic_script": arabic}

    with ThreadPoolExecutor(6) as ex:
        for k, r in ex.map(run, todo):
            res[k] = r
    out_p.write_text(json.dumps(res, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    sims = [r["similarity"] for r in res.values() if not r["arabic_script"]]
    low = sorted((r["similarity"], k) for k, r in res.items() if r["similarity"] < 0.8 and not r["arabic_script"])
    print(f"[{LESSON_ID}] {len(res)} clips; Kyrgyz-script mean similarity {sum(sims) / len(sims):.3f}; "
          f"Arabic formulas recognised in Arabic script: {sum(r['arabic_script'] for r in res.values())}; below 0.80: {len(low)}")
    for s, k in low:
        print(f"  {s:.2f} {k} [{res[k]['speaker']}] {res[k]['text'][:70]} → {res[k]['heard'][:70]}")


if __name__ == "__main__":
    main()
