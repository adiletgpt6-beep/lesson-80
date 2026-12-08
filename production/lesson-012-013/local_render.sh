#!/bin/bash
# Resumable local fallback render: picture-only chapters for lessons 012/013.
cd /home/user/lesson-80/video
mkdir -p out
for spec in "012 R12" "013 R13"; do
  set -- $spec; n=$1; L=$2
  for c in $(python3 -c "import json;print(' '.join(json.load(open('../lessons/$L/script/lesson.json'))['chapters']))"); do
    f=out/$n-$c.mp4
    [ -s "$f" ] && continue
    npx remotion render src/index.ts Lesson$n-$c "$f.part.mp4" --concurrency=4 --codec=h264 --crf=20 --jpeg-quality=85 \
      --pixel-format=yuv420p --muted --log=warn --browser-executable=/opt/pw-browsers/chromium && mv "$f.part.mp4" "$f"
    echo "$(date -u +%T) done $f"
  done
done
echo ALL_DONE
