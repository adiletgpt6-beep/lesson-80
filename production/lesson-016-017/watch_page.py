#!/usr/bin/env python3
"""Build the private watch page (Claude Artifact) of a finished lesson: the release MP4 is cut into 960×540 parts of
100 s (each < 15 MB) played back-to-back; chapters jump; title/description have copy buttons; download buttons point
to the GitHub release. The page is published outside the repository (Artifact tool).
    python3 production/lesson-014-015/watch_page.py N MP4 PACKAGE_DIR OUT_DIR
"""
import html, json, subprocess, sys
from pathlib import Path

n, mp4, pkg, out = int(sys.argv[1]), sys.argv[2], Path(sys.argv[3]), Path(sys.argv[4])
N = f"{n:03d}"
(out / "parts").mkdir(parents=True, exist_ok=True)
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp4],
                           capture_output=True, text=True, check=True).stdout)
parts, t, i = [], 0.0, 0
while t < dur - 0.05:
    d = min(100.0, dur - t)
    f = out / f"parts/p{i:02d}.mp4"
    if not f.exists():
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t}", "-i", mp4, "-t", f"{d}", "-vf", "scale=960:540",
                        "-c:v", "libx264", "-preset", "veryfast", "-crf", "28", "-maxrate", "900k", "-bufsize", "1800k",
                        "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", str(f)], check=True)
    parts.append({"file": f"parts/p{i:02d}.mp4", "start": round(t, 3), "dur": round(d, 3)})
    t += d; i += 1
title = (pkg / f"lesson-{N}-youtube-title.txt").read_text(encoding="utf-8").strip()
desc = (pkg / f"lesson-{N}-youtube-description.txt").read_text(encoding="utf-8").strip()
chapters = []
for line in (pkg / f"lesson-{N}-chapters.txt").read_text(encoding="utf-8").splitlines():
    tc, name = line.split(" ", 1)
    p = [int(x) for x in tc.split(":")]
    chapters.append({"t": p[-1] + 60 * p[-2] + (3600 * p[0] if len(p) == 3 else 0), "title": name})
topic = title.split("|", 1)[1].strip()
mm = f"{int(dur // 60):02d}:{int(dur % 60):02d}"
rel = f"https://github.com/adiletgpt6-beep/lesson-80/releases/download/lesson-{N}-final"
tpl = Path(__file__).with_name("watch_page.template.html").read_text(encoding="utf-8")
page = (tpl.replace("{{N}}", str(n)).replace("{{TOPIC}}", html.escape(topic)).replace("{{TITLE}}", html.escape(title))
        .replace("{{DESC}}", html.escape(desc)).replace("{{DUR}}", mm).replace("{{REL}}", rel).replace("{{NNN}}", N)
        .replace("{{DATA}}", json.dumps({"duration": dur, "parts": parts, "chapters": chapters}, ensure_ascii=False)))
(out / "index.html").write_text(page, encoding="utf-8")
print(f"{len(parts)} parts, max {max((out / p['file']).stat().st_size for p in parts) / 1e6:.1f} MB, total "
      f"{sum((out / p['file']).stat().st_size for p in parts) / 1e6:.0f} MB")
