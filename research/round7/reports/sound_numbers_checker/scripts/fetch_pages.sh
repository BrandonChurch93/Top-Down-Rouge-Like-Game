#!/bin/bash
# fetch_pages.sh <folder>: reads every public page that SOUND.md cites in sections 3, 5, 7, 9 and 10 and keeps a small text copy in pages/.
# fetch_pages.sh <folder> new: keeps what was read and reads only the pages the log does not have yet.
# Reading a public page is not an ElevenLabs call: no API address is touched and no key is used. Checker's own script.
cd "$(dirname "$0")/.."
F="${1:-builds/latest}"
python3 - "$F" <<'PY' > pages/urls.txt
import re,sys
sys.path.insert(0,'scripts')
from sections import load_md, sections
L=load_md(sys.argv[1]); S=sections(L)
seen=[]
for n,ln in enumerate(L,1):
    k=''
    for kk,t,i,j in S:
        if i<=n<=j: k=kk
    if not (k.startswith(('3','5','7','9','10'))): continue
    for m in re.finditer(r'https?://[^)\s|`]+',ln):
        u=m.group(0).rstrip('.,;')
        if u not in seen: seen.append(u)
print('\n'.join(seen))
PY
if [ "$2" != "new" ] || [ ! -f pages/fetch_log.tsv ]; then
  : > pages/fetch_log.tsv
  printf 'url\tfile\thttp\tbytes_text\tread_at_MT\n' >> pages/fetch_log.tsv
fi
while read -r u; do
  [ -z "$u" ] && continue
  if echo "$u" | grep -q 'api\.elevenlabs\.io'; then echo "skip api address $u"; continue; fi
  if [ "$2" = "new" ] && cut -f1 pages/fetch_log.tsv | grep -qxF "$u"; then continue; fi
  name=$(echo "$u" | sed -e 's#https\?://##' -e 's#[^A-Za-z0-9._-]#_#g' | cut -c1-120)
  code=$(curl -sL --max-time 40 -A 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36' -H 'Accept-Language: en-US,en' -o "pages/$name.html" -w '%{http_code}' "$u")
  python3 - "pages/$name.html" "pages/$name.txt" <<'PY'
import sys,re,html,json
try:
    s=open(sys.argv[1],encoding='utf-8',errors='replace').read()
except Exception:
    s=''
# text of the page: tags out; text that sits in script data (pages drawn by script) is kept as a second part
body=re.sub(r'(?is)<(script|style|noscript)\b.*?</\1>',' ',s)
body=html.unescape(re.sub(r'(?s)<[^>]+>',' ',body))
body=re.sub(r'\s+',' ',body)
data=' '.join(re.findall(r'(?is)<script\b[^>]*>(.*?)</script>',s))
data=data.replace('\\n',' ').replace('\\"','"').replace('\\u0026','&').replace('\\u003c','<').replace('\\u003e','>')
data=html.unescape(re.sub(r'\s+',' ',data))
open(sys.argv[2],'w',encoding='utf-8').write(body+'\n=====SCRIPT DATA=====\n'+data[:1500000])
PY
  rm -f "pages/$name.html"
  printf '%s\t%s\t%s\t%s\t%s\n' "$u" "$name.txt" "$code" "$(wc -c < "pages/$name.txt")" "$(TZ=America/Boise date '+%-I:%M %p')" >> pages/fetch_log.tsv
done < pages/urls.txt
ls pages/*.reader.txt 2>/dev/null | sed 's/^/kept, read with the page reader: /'
cut -f1,3,4,5 pages/fetch_log.tsv
