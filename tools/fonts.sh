#!/usr/bin/env bash
# Optional authoring step for Korean text changes. Needs Python fonttools
# with Brotli support and the Noto CJK collection (Korean face, index 1).
set -euo pipefail
cd "$(dirname "$0")/../dist"
fonts="${NOTO_CJK:-/usr/share/fonts/opentype/noto}"
for style in Sans-Bold Serif-Bold Sans-Regular; do
  family=$(echo "$style" | cut -d- -f1)
  weight=$(echo "$style" | cut -d- -f2)
  cat index.html classroom.html scripts/*.js story/*.js |
    pyftsubset "$fonts/Noto${family}CJK-${weight}.ttc" --font-number=1 --output-file="art/$style.woff2" --flavor=woff2 --text-file=/dev/stdin --unicodes='U+0020-007F,U+00A0-00FF,U+2026,U+2018-201D,U+2190-2193,U+3000-3011' --no-hinting
done

# Only the world title, names and locations need a serif face on first entry.
node --input-type=module -e 'import {chapters,placeNames} from "./scripts/story.js";
  console.log("여백의 사람들 윤슬", ...chapters.map(c=>c.hero.name), ...Object.values(placeNames))' |
  pyftsubset "$fonts/NotoSerifCJK-Bold.ttc" --font-number=1 --output-file="art/Street.woff2" --flavor=woff2 --text-file=/dev/stdin --no-hinting
