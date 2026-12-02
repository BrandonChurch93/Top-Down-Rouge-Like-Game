#!/bin/bash
# lay_kit.sh [--apply] : lays the build kit on top of origin/main in /tmp/dk_integrate and commits it (two commits).
# No push (push_head.sh does that). Without --apply it only checks and prints.
set -u
R7=/home/user/workspace/dk_decisions/round7
WT=/tmp/dk_integrate
SW=/home/user/workspace/studio-workflow
AP=$R7/approved_set_compiler
HERE=$R7/lead/kit
APPLY=${1:-}
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
stop() { echo "STOP: $*"; exit 1; }
cd "$WT" || exit 9
echo "START $(now) MT"

declare -A SRC=(
 [AGENTS.md]=$R7/kit_rules_writer/out/AGENTS.md
 [kit/00-README.md]=$R7/kit_rules_writer/out/kit/00-README.md
 [kit/01-BRIEF.md]=$R7/kit_subject_writer/out/kit/01-BRIEF.md
 [kit/02-SUBJECT.md]=$R7/kit_subject_writer/out/kit/02-SUBJECT.md
 [kit/03-METHOD.md]=$R7/kit_method_writer/out/kit/03-METHOD.md
 [kit/04-LOOK.md]=$R7/kit_look_writer/out/kit/04-LOOK.md
 [kit/05-ARCHITECTURE.md]=$R7/kit_method_writer/out/kit/05-ARCHITECTURE.md
 [kit/06-ASSETS.md]=$R7/kit_look_writer/out/kit/06-ASSETS.md
 [kit/07-QUALITY-BAR.md]=$R7/kit_order_writer/out/kit/07-QUALITY-BAR.md
 [kit/08-BUILD-ORDER.md]=$R7/kit_order_writer/out/kit/08-BUILD-ORDER.md
 [kit/09-QA-GAUNTLET.md]=$R7/kit_order_writer/out/kit/09-QA-GAUNTLET.md
 [kit/10-KICKOFF.md]=$R7/kit_rules_writer/out/kit/10-KICKOFF.md
 [kit/PROGRESS.md]=$R7/kit_rules_writer/out/kit/PROGRESS.md
 [kit/CLOCK.json]=$R7/kit_rules_writer/out/kit/CLOCK.json
 [kit/addenda/README.md]=$R7/kit_rules_writer/out/kit/addenda/README.md
 [config/showcase.json]=$R7/kit_rules_writer/out/config/showcase.json
 [kit/shared/HOUSE-RULES.md]=$SW/HOUSE-RULES.md
 [kit/shared/PERPLEXITY-FACTS.md]=$SW/PERPLEXITY-FACTS.md
 [kit/shared/closing-blocks.md]=$SW/shared/closing-blocks.md
 [kit/shared/openers.md]=$SW/shared/openers.md
 [kit/shared/quality-bar.md]=$SW/shared/quality-bar.md
 [kit/shared/status.md]=$SW/shared/status.md
)
SIDE="README.md MANIFEST.sha256 keys.json APPROVED.tsv SETTLED-DIFFERENCES.md REJECTED.tsv contact-sheet-1.jpg contact-sheet-2.jpg contact-sheet-3.jpg contact-sheet-4.jpg contact-sheet-5.jpg contact-sheet-6.jpg"

# 1. the sources
[ "$(git -C "$SW" rev-parse --short HEAD)" = "f3d58b2" ] || stop "studio-workflow is not at f3d58b2"
[ -z "$(git -C "$SW" status --porcelain)" ] || stop "studio-workflow has changes"
for k in "${!SRC[@]}"; do [ -s "${SRC[$k]}" ] || stop "missing source for $k: ${SRC[$k]}"; done
for f in $SIDE; do [ -s "$AP/$f" ] || stop "missing $AP/$f"; done
FILL=$(for k in "${!SRC[@]}"; do case "$k" in kit/shared/*) ;; *) grep -c '<FILL' "${SRC[$k]}" | sed "s|^|$k |";; esac; done | awk '$2>0')
[ -z "$FILL" ] || stop "slots left: $FILL"
python3 - "$R7" <<'EOF' || exit 1
import json,sys
r7=sys.argv[1]
for p in (r7+'/kit_rules_writer/out/config/showcase.json', r7+'/kit_rules_writer/out/kit/CLOCK.json', r7+'/approved_set_compiler/keys.json'):
    json.load(open(p,encoding='utf-8'))
print('json: 3 files valid')
EOF
echo "sources: ${#SRC[@]} files present, no slot left outside kit/shared/"

# 2. the worktree and the base
[ -z "$(git status --porcelain)" ] || stop "the worktree is not clean"
git fetch -q origin main || stop "fetch"
BASE=$(git rev-parse origin/main); HEAD0=$(git rev-parse HEAD)
echo "HEAD $HEAD0 origin/main $BASE"
if [ "$HEAD0" != "$BASE" ]; then
  git merge-base --is-ancestor "$HEAD0" "$BASE" || stop "HEAD is not behind origin/main"
  if [ "$APPLY" = "--apply" ]; then git checkout -q --detach "$BASE" || stop "checkout of origin/main"; echo "moved to origin/main"; else echo "dry: would move to origin/main"; fi
fi
for p in AGENTS.md kit config; do [ "$(git ls-tree -r --name-only "$BASE" -- "$p" | wc -l)" = "0" ] || stop "$p is already in the base"; done
N0=$(git ls-tree -r --name-only "$BASE" -- references/approved | wc -l)
echo "references/approved in the base: $N0 file(s)"
git diff --quiet 5cf695e2 "$BASE" -- PLAN.md || stop "PLAN.md at the base is not PLAN.md at 5cf695e2"
echo "PLAN.md at the base equals PLAN.md at 5cf695e2"
# the two tokens: PLAN_COMMIT stays until the sound commit is in (lay_kit3.sh fills it); KIT_COMMIT is filled by commit 2
TP=$(cat "${SRC[@]}" | grep -o 'PLAN_COMMIT' | wc -l); TPC=$(grep -o 'PLAN_COMMIT' "${SRC[config/showcase.json]}" | wc -l)
TK=$(cat "${SRC[@]}" | grep -o 'KIT_COMMIT' | wc -l); TKC=$(grep -o 'KIT_COMMIT' "${SRC[config/showcase.json]}" | wc -l); TKP=$(grep -o 'KIT_COMMIT' "${SRC[kit/PROGRESS.md]}" | wc -l)
echo "tokens: PLAN_COMMIT $TP (config $TPC); KIT_COMMIT $TK (config $TKC, PROGRESS $TKP)"
[ "$TP" = "1" ] && [ "$TPC" = "1" ] || stop "PLAN_COMMIT must stand once, in the config alone"
[ "$TK" = "$((TKC+TKP))" ] && [ "$TKC" -ge 1 ] && [ "$TKP" -ge 1 ] || stop "KIT_COMMIT must stand in the config and in PROGRESS.md alone"

# 3. the approved pictures, checked against the base and their hashes (streamed, nothing written)
python3 - "$AP" "$BASE" <<'EOF' || exit 1
import csv,sys,subprocess,hashlib,json
ap,base=sys.argv[1],sys.argv[2]
rows=list(csv.DictReader(open(ap+'/APPROVED.tsv',encoding='utf-8'),delimiter='\t'))
man={}
for line in open(ap+'/MANIFEST.sha256',encoding='utf-8'):
    line=line.rstrip('\n')
    if line: h,n=line.split('  ',1); man[n]=h
keys=json.load(open(ap+'/keys.json',encoding='utf-8'))
bad=0; names=set(); total=0
out=subprocess.run(['git','ls-tree','-r','-z',base],capture_output=True).stdout.decode('utf-8','surrogateescape')
tree={}
for e in out.split('\0'):
    if e:
        meta,p=e.split('\t',1); tree[p]=meta.split()[2]
for r in rows:
    n=r['new_name']
    if n in names: print('repeat',n); bad+=1
    names.add(n)
    if '/' in n or n.encode('ascii','ignore').decode()!=n: print('name',n); bad+=1
    if tree.get(r['source_path'])!=r['blob']: print('blob differs at base',r['key']); bad+=1; continue
    data=subprocess.run(['git','cat-file','blob',r['blob']],capture_output=True).stdout
    total+=len(data)
    if hashlib.sha256(data).hexdigest()!=r['sha256'] or len(data)!=int(r['bytes']): print('sha or size',r['key']); bad+=1
    if man.get(n)!=r['sha256']: print('manifest',r['key']); bad+=1
if set(man)!=names: print('manifest names differ', len(set(man)^names)); bad+=1
kf={k['file'] for k in keys}
if kf!={'references/approved/'+n for n in names}: print('keys.json files differ', len(kf^{'references/approved/'+n for n in names})); bad+=1
if len(keys)!=len(rows): print('keys count',len(keys),len(rows)); bad+=1
print(f'approved: {len(rows)} rows, {total} bytes streamed, {len(man)} manifest lines, {len(keys)} keys, faults {bad}')
sys.exit(1 if bad else 0)
EOF

# 4. the config's keys equal keys.json
python3 - "$R7" <<'EOF' || exit 1
import json,sys
r7=sys.argv[1]
c=json.load(open(r7+'/kit_rules_writer/out/config/showcase.json',encoding='utf-8'))
k=json.load(open(r7+'/approved_set_compiler/keys.json',encoding='utf-8'))
ck=c.get('keys')
same = isinstance(ck,list) and len(ck)==len(k) and [x.get('key') for x in ck]==[x.get('key') for x in k] and [x.get('file') for x in ck]==[x.get('file') for x in k]
print('config keys:', len(ck) if isinstance(ck,list) else ck, 'equal to keys.json:', same)
sys.exit(0 if same else 1)
EOF

if [ "$APPLY" != "--apply" ]; then echo "dry: nothing written. END $(now) MT"; exit 0; fi

# 5. write the kit files and stage them
for k in "${!SRC[@]}"; do mkdir -p "$(dirname "$k")"; cp "${SRC[$k]}" "$k" || stop "copy $k"; done
git add -- AGENTS.md kit config || stop "git add"

# 6. the approved folder, by the index alone
python3 - "$AP" <<'EOF' || exit 1
import csv,sys,subprocess
ap=sys.argv[1]
rows=list(csv.DictReader(open(ap+'/APPROVED.tsv',encoding='utf-8'),delimiter='\t'))
lines=[]
for r in rows: lines.append(f"100644 {r['blob']}\treferences/approved/{r['new_name']}")
side="README.md MANIFEST.sha256 keys.json APPROVED.tsv SETTLED-DIFFERENCES.md REJECTED.tsv contact-sheet-1.jpg contact-sheet-2.jpg contact-sheet-3.jpg contact-sheet-4.jpg contact-sheet-5.jpg contact-sheet-6.jpg".split()
for f in side:
    b=subprocess.run(['git','hash-object','-w',ap+'/'+f],capture_output=True,text=True,check=True).stdout.strip()
    lines.append(f"100644 {b}\treferences/approved/{f}")
p=subprocess.run(['git','update-index','--add','--index-info'],input='\n'.join(lines)+'\n',text=True)
if p.returncode: sys.exit(1)
paths='\0'.join(l.split('\t',1)[1] for l in lines)+'\0'
p=subprocess.run(['git','update-index','--skip-worktree','-z','--stdin'],input=paths,text=True)
print('approved folder staged:',len(lines),'entries'); sys.exit(p.returncode)
EOF

# 7. what is staged must be the kit's paths only
ALIEN=$(git diff --cached --name-only | grep -v -E '^(AGENTS\.md|kit/|config/showcase\.json|references/approved/)' || true)
[ -z "$ALIEN" ] || stop "staged outside the kit: $(echo "$ALIEN" | head -n 3)"
echo "staged: $(git diff --cached --name-status | cut -c1 | sort | uniq -c | tr '\n' ' ')"
[ -z "$(git status --porcelain | grep -v -E '^[MA]  ' || true)" ] || stop "something is not staged: $(git status --porcelain | grep -v -E '^[MA]  ' | head -n 3)"
git commit -q -F "$HERE/MSG-KIT-1.txt" || stop "commit 1"
K1=$(git rev-parse HEAD)
echo "K1 $K1 $(now) MT"

# 8. the second commit records the first
grep -c 'KIT_COMMIT' kit/PROGRESS.md config/showcase.json
sed -i "s/KIT_COMMIT/${K1:0:8}/g" kit/PROGRESS.md config/showcase.json
LEFT=$(grep -rn 'KIT_COMMIT' AGENTS.md kit config | head -n 3)
[ -z "$LEFT" ] || stop "token left: $LEFT"
python3 -c "import json;json.load(open('config/showcase.json',encoding='utf-8'))" || stop "config json after the token"
git add -- kit/PROGRESS.md config/showcase.json
[ "$(git diff --cached --name-only | sort | tr '\n' ' ')" = "config/showcase.json kit/PROGRESS.md " ] || stop "second commit holds other files"
git commit -q -F "$HERE/MSG-KIT-2.txt" || stop "commit 2"
K2=$(git rev-parse HEAD)
echo "K2 $K2 $(now) MT"
git log -2 --format='%h %an <%ae> | %s%n%(trailers)' | head -n 6
echo "K1 $K1" > "$HERE/COMMITS-KIT.txt"; echo "K2 $K2" >> "$HERE/COMMITS-KIT.txt"
echo "tree: $(git ls-tree -r --name-only HEAD -- AGENTS.md kit config | wc -l) kit files, $(git ls-tree -r --name-only HEAD -- references/approved | wc -l) in references/approved"
echo "status lines: $(git status --porcelain | wc -l)"
echo "END $(now) MT"
