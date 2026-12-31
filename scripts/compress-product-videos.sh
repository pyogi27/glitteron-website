#!/bin/sh
# Shrinks product videos for the website: 720p H.264, ~1-2 Mbps, no sound, index first.
# Run it on a folder before uploading in the admin. Originals are left untouched.
#   scripts/compress-product-videos.sh <input-folder> <output-folder>
# Needs ffmpeg (brew install ffmpeg).
set -eu
[ $# -eq 2 ] || { echo "Usage: $0 <input-folder> <output-folder>" >&2; exit 1; }
command -v ffmpeg >/dev/null || { echo "ffmpeg is not installed: brew install ffmpeg" >&2; exit 1; }
in=$(cd "$1" && pwd); mkdir -p "$2"; out=$(cd "$2" && pwd)
[ "$in" != "$out" ] || { echo "Use a different output folder, so the originals are kept." >&2; exit 1; }

for f in "$in"/*.mp4 "$in"/*.MP4 "$in"/*.mov "$in"/*.MOV; do
  [ -f "$f" ] || continue
  name=$(basename "$f"); dest="$out/${name%.*}.mp4"
  [ -f "$dest" ] && continue
  # Written under a temporary name, so an interrupted run never leaves half a video.
  ffmpeg -v error -nostdin -y -i "$f" -vf "scale='min(720,iw)':-2:flags=lanczos" -an \
    -c:v libx264 -profile:v high -preset slow -crf 23 -maxrate 2500k -bufsize 5000k -g 60 \
    -pix_fmt yuv420p -movflags +faststart -f mp4 "$dest.part"
  mv "$dest.part" "$dest"
  echo "$name: $(($(wc -c < "$f") / 1024)) KB -> $(($(wc -c < "$dest") / 1024)) KB"
done
