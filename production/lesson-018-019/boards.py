#!/usr/bin/env python3
"""Board drawings of lessons 018 / 019 → video/src/art/boardPlans1819.ts.

Reads the `board:` line of every scene in lessons/R18|R19/script/chapters/*.json and turns it into rows of tokens
(text, arrows, pictograms) the Remotion Board draws with a marker. Rules: ';' separates rows; ' → ' becomes an arrow;
emoji become line pictograms from art/icons.tsx (the board font has no colour emoji); a trailing source reference
("(Бухари, Муслим)", "— Аъраф, 180") is written small and grey; ✗ parts red, ✓ parts green, upper-case keywords
gold. Long rows are split in two. Allah, prophets and angels are never drawn — only words and symbols.
Board layout scales every plan to fit (components/Board.tsx boardLayout), checked with the BoardSheet stills.
"""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "video/src/art/boardPlans1819.ts"

ICON = {"👑": "crown", "💧": "drop", "🌊": "waves", "☀": "sun", "☁": "cloud", "☔": "cloud", "🐍": "snake", "🌾": "wheat",
        "🍞": "bread", "🏠": "house", "👶": "babyFace", "🧍": "person", "🌍": "earth", "👁": "eye", "🕊": "dove",
        "⛰": "mountain", "🔬": "magnifier", "🌌": "star", "🌉": "bridge", "🏆": "medal", "✎": "pen", "🤒": "thermometer",
        "🩺": "pill", "⚠": "exclaim", "♥": "heart", "🌈": "sun", "🐜": "grain", "🐝": "sun"}
DROP = "🧽🤐🙈🦠🧠⌛️"
SWAP = {"⤵": "↓", "⤴": "↑"}
REF = re.compile(r"^(.*?)\s*(\((?:[^()]*?(?:\d|Бухари|Муслим|Тирмизи|Абу Дауд|сабак)[^()]*)\)|— [А-ЯЁӨҮҢ][\w\-]+,? \d[\d–\-, ]*)$")


def colour(t: str) -> str:
    if "✗" in t:
        return "r"
    if "✓" in t:
        return "g"
    letters = [c for c in t if c.isalpha()]
    if letters and sum(c.isupper() for c in letters) / len(letters) > 0.6:
        return "g"
    return "b"


def text_tokens(seg: str, first_row: bool) -> list[str]:
    out = []
    # pictograms: emoji inside a segment become icons placed before the remaining words
    icons = [ICON[ch] for ch in seg if ch in ICON]
    for ch in list(ICON) + list(DROP):
        seg = seg.replace(ch, "")
    for a, b in SWAP.items():
        seg = seg.replace(a, b)
    seg = re.sub(r"\s+", " ", seg).strip(" ,")
    col = colour(seg)
    for ic in icons:
        out.append(f'I("{ic}", "{ "r" if ic in ("heart", "exclaim", "thermometer") else "y" if ic in ("crown", "sun", "star", "medal") else "b"}", undefined, 90)')
    if seg:
        size = 56 if col == "g" and len(seg) <= 22 else 46
        if first_row and len(seg) <= 26:
            size += 6
        out.append(f'T({json.dumps(seg, ensure_ascii=False)}, "{col}", {size})')
    return out


def split_long(row: str) -> list[str]:
    if len(row) <= 46:
        return [row]
    for sep in (" → ", " · ", " — ", ", "):
        def depth(i):  # inside (...) or «...»: never split there
            return row[:i].count("(") - row[:i].count(")") + row[:i].count("«") - row[:i].count("»")
        idx = [m.start() for m in re.finditer(re.escape(sep), row) if depth(m.start()) == 0]
        if idx:
            mid = min(idx, key=lambda i: abs(i - len(row) / 2))
            a, b = row[:mid], row[mid + len(sep):]
            if sep == " → ":
                b = "→ " + b
            elif sep == " · ":
                a = a  # dot separates list items: plain split
            return split_long(a) + split_long(b)
    return [row]


def row_tokens(row: str, first: bool) -> list[str]:
    row = row.strip()
    if row in ("↓", "⤵"):
        return ['A("↓")']
    ref = None
    m = REF.match(row)
    if m and m.group(1).strip():
        row, ref = m.group(1).strip(" ;—"), m.group(2).strip()
        ref = ref.lstrip("— ").strip()
    elif m and not m.group(1).strip():
        return [f'T({json.dumps(row, ensure_ascii=False)}, "k", 36)']
    toks = []
    parts = re.split(r"\s*→\s*", row)
    for i, p in enumerate(parts):
        if i:
            toks.append('A()')
        if p:
            toks += text_tokens(p, first)
    if ref:
        toks += ["SP(16)", f'T({json.dumps(ref, ensure_ascii=False)}, "k", 32)']
    return toks


def boards(lesson: str) -> list[tuple[str, list[list[str]]]]:
    res = []
    for f in sorted((ROOT / f"lessons/{lesson}/script/chapters").glob("*.json")):
        ch = json.loads(f.read_text(encoding="utf-8"))
        for sc in ch["scenes"]:
            b = sc.get("board") or []
            b = b if isinstance(b, list) else b.split(";")
            raw = []
            for r in [x.strip() for x in b if x.strip()]:
                # short plain rows (a list of words) are joined so the board does not shrink: "бит; бака; кан"
                keep = r.startswith("^")  # "^" = always a row of its own
                r = r.lstrip("^ ")
                if not keep and raw and "→" not in r and "→" not in raw[-1] and not REF.match(r) and len(raw[-1]) + len(r) <= 34 \
                        and len(r) <= 18:
                    raw[-1] = raw[-1] + " · " + r
                else:
                    raw.append(r)
            rows = []
            for r in raw:
                for piece in split_long(r.strip()):
                    t = row_tokens(piece, not rows)
                    if t:
                        rows.append(t)
            res.append((sc["id"], rows))
    return res


def main():
    lines = ['import type { IconId } from "./icons";', 'import type { Row, Tok, Col } from "./boardPlans";', "",
             "// GENERATED by production/lesson-018-019/boards.py from lessons/R18|R19/script/chapters/*.json `board`.",
             "// Lessons 018 / 019 (Studio VID-011 + VID-012): the beautiful names of Allah. Only words, arrows and",
             "// simple pictograms — Allah, the prophets and the angels are never drawn.",
             "const T = (t: string, c?: Col, s?: number): Tok => ({ t, c, s });",
             "const I = (i: IconId, c?: Col, label?: string, size?: number): Tok => ({ i, c, label, size });",
             'const A = (a: "→" | "↓" | "↔" | "=" | "·" | "+" | "×" = "→"): Tok => ({ a });',
             "const SP = (sp: number): Tok => ({ sp });", "", "export const boardPlans1819: Record<string, Row[]> = {"]
    n = 0
    for lesson, title in (("R18", "lesson 018"), ("R19", "lesson 019")):
        lines.append(f"  // ---- {title} ----")
        for sid, rows in boards(lesson):
            lines.append(f'  "{sid}": [' + ", ".join("[" + ", ".join(r) + "]" for r in rows) + "],")
            n += 1
    lines.append("};")
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"{OUT.relative_to(ROOT)}: {n} scenes")


if __name__ == "__main__":
    main()
