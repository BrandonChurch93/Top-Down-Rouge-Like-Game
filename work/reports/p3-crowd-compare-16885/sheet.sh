#!/usr/bin/env bash
# Run from the root. No image is re-rendered or retouched.
set -Eeuo pipefail
out=work/reports/p3-crowd-compare-16885
frame=work/reports/p3-portrait-crowd-16869/portrait.png
sc=(references/approved/*" SC1 "*)
la=(references/approved/*" LA1 "*)
check() { printf '%s  %s\n' "$1" "$2" | sha256sum -c -; }
check c0bbb295575601dad5efe27a8804fb84525549e73b4ae8c6ee6bdf6c3de0a4fe "$frame"
check ff6987221c93b34257c05a80945596e3167db226a45d7400ae613dd0bfe5bb42 "$sc"
check cf5179cb4859f71e782269ed8f6b6c1e0a7bbea61c0ea6743a26c254bc3f98a0 "$la"
font=/usr/share/fonts/truetype/lato
convert -size 2995x2752 xc:'#14171a' -gravity NorthWest \
  -font "$font/Lato-Bold.ttf" -pointsize 44 -fill '#f3f0e8' \
  -annotate +48+24 'Borderland Keep   /   LA1.1' \
  -font "$font/Lato-Regular.ttf" -pointsize 34 -fill '#e5c78a' \
  -annotate +48+90 'IN GAME    /    Still 1     ·     Upright phone     ·     Step 35,200' \
  -annotate +1275+90 'APPROVED    /    SC1     ·     Finished game view' \
  -annotate +1275+1109 'APPROVED    /    LA1     ·     Land painting' \
  -fill '#c5d7e7' \
  -annotate +1275+2128 'IN GAME    /    Rider and crowd     ·     1.5×' \
  -annotate +2127+2128 'IN GAME    /    Ground detail     ·     2×' \
  "$frame" -geometry +48+148 -composite \
  "$sc" -geometry +1275+148 -composite \
  "$la" -geometry +1275+1169 -composite \
  \( "$frame" -crop 546x342+245+906 +repage -resize 150% \) -geometry +1275+2190 -composite \
  \( "$frame" -crop 410x257+510+390 +repage -sample 200% \) -geometry +2127+2190 -composite \
  -strip "PNG24:$out/still1.png"
verify() {
  convert "$out/still1.png" -crop "$2" +repage png:- | compare -metric AE "$1" - null: 2>&1
  printf ' changed pixels: %s\n' "$1"
}
verify "$frame" 1179x2556+48+148
verify "$sc" 1672x941+1275+148
verify "$la" 1672x941+1275+1169
