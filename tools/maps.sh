#!/usr/bin/env bash
# Re-encode the mobile variants from the original PNGs, never from a WebP.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p dist/world/mobile
for file in art-source/world/*.png; do
  name=$(basename "$file" .png)
  magick "$file" -resize 1280x720 -strip -quality 82 -define webp:method=6 "dist/world/mobile/$name.webp"
done
