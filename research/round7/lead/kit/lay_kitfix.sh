#!/bin/bash
# lay_kitfix.sh <full sha of the sound commit> [--apply | --undo]
# Lays the kit's fixes after Partner's check (commit KF) directly on the sound commit, which must be HEAD and origin/main.
# No push (lead/integrate3/push/push_head.sh does that). Without --apply it only checks and prints.
# --undo takes back an --apply that stopped before its commit (only the paths this script writes).
# What it lays:
#   1. the sixteen kit files from the writers' out/ folders, each tested against EXPECT-KF.txt
#   2. the two tokens: KIT_COMMIT becomes the first commit of the kit, PLAN_COMMIT the sound commit
#   3. kit/shared/ from studio-workflow at 7921650
#   4. the record/ folders of the kit's five writers, of kit_checker and of approved_set_compiler,
#      to research/round7/reports/<helper>/
#   5. what else is new of the lead's folder (lead_delta.py) and of the other helpers (helpers_delta.py)
#   6. research/round7/reports/WHAT-IS-HERE.md gains the section of WHAT-IS-HERE-KIT.md
set -u
R7=/home/user/workspace/dk_decisions/round7
WT=/tmp/dk_integrate
SW=/home/user/workspace/studio-workflow
HERE=$R7/lead/kit
SND=$R7/lead/sound
AUD=research/round5/audit-scripts
K1=291981f5994924bb4e55012bb11bf30e3fea8435
K2=f4b345cf2d643d341ce0268d2b58fd31c54b04ae
PLAN_AT=5cf695e2
SW_WANT=7921650
WIH=research/round7/reports/WHAT-IS-HERE.md
RECORDS="kit_rules_writer kit_subject_writer kit_method_writer kit_look_writer kit_order_writer kit_checker approved_set_compiler"
LEFT_OUT="sound_plan_writer,sound_numbers_checker,sound_coverage_checker,sound_ruling_drafter,kit_checker,kit_look_writer,kit_method_writer,kit_order_writer,kit_rules_writer,kit_subject_writer,approved_set_compiler"
S=${1:-}
MODE=${2:-}
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
stop() { echo "STOP: $*"; exit 1; }
sha() { sha256sum "$1" | cut -d' ' -f1; }
cd "$WT" || exit 9
echo "START $(now) MT mode ${MODE:-dry}"
[ ${#S} = 40 ] || stop "give the full sha of the sound commit"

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
)
declare -A SHARED=(
 [kit/shared/HOUSE-RULES.md]=$SW/HOUSE-RULES.md
 [kit/shared/PERPLEXITY-FACTS.md]=$SW/PERPLEXITY-FACTS.md
 [kit/shared/closing-blocks.md]=$SW/shared/closing-blocks.md
 [kit/shared/openers.md]=$SW/shared/openers.md
 [kit/shared/quality-bar.md]=$SW/shared/quality-bar.md
 [kit/shared/status.md]=$SW/shared/status.md
)

if [ "$MODE" = "--undo" ]; then
  [ "$(git rev-parse HEAD)" = "$S" ] || stop "HEAD is not the sound commit; nothing is undone"
  git restore --staged --worktree -- AGENTS.md kit config research/round7 || stop "restore"
  git clean -fdq -- kit config research/round7 || stop "clean"
  echo "undone. status lines: $(git status --porcelain | wc -l). END $(now) MT"; exit 0
fi

# 1. the sources
[ -s "$HERE/MSG-KF.txt" ] || stop "no MSG-KF.txt"
[ "$(tail -n 1 "$HERE/MSG-KF.txt")" = "Co-authored-by: Perplexity <noreply@perplexity.ai>" ] || stop "MSG-KF.txt does not end in the trailer"
[ "$(grep -c 'Co-authored-by' "$HERE/MSG-KF.txt")" = "1" ] || stop "the trailer must stand once"
[ "$(grep -c . "$HERE/EXPECT-KF.txt")" = "16" ] || stop "EXPECT-KF.txt must hold 16 lines"
[ -s "$HERE/WHAT-IS-HERE-KIT.md" ] || stop "no WHAT-IS-HERE-KIT.md"
[ "$(git -C "$SW" rev-parse --short=7 HEAD)" = "$SW_WANT" ] || stop "studio-workflow is not at $SW_WANT"
[ -z "$(git -C "$SW" status --porcelain)" ] || stop "studio-workflow has changes"
for k in "${!SRC[@]}"; do [ -s "${SRC[$k]}" ] || stop "missing source for $k"; done
for k in "${!SHARED[@]}"; do [ -s "${SHARED[$k]}" ] || stop "missing source for $k"; done
[ "$(find "$R7"/kit_*_writer/out -type f | wc -l)" = "16" ] || stop "the writers' out/ folders do not hold 16 files together"
for k in "${!SRC[@]}"; do
  W=$(grep -E "  $k\$" "$HERE/EXPECT-KF.txt" | cut -d' ' -f1)
  [ -n "$W" ] || stop "no line for $k in EXPECT-KF.txt"
  [ "$(sha "${SRC[$k]}")" = "$W" ] || stop "$k is $(sha "${SRC[$k]}" | cut -c1-12), expected $(echo "$W" | cut -c1-12)"
done
FILL=$(for k in "${!SRC[@]}"; do grep -c '<FILL' "${SRC[$k]}" | sed "s|^|$k |"; done | awk '$2>0')
[ -z "$FILL" ] || stop "slots left: $FILL"
python3 - "$R7" <<'EOF' || exit 1
import json, sys
r7 = sys.argv[1]
for p in (r7 + '/kit_rules_writer/out/config/showcase.json', r7 + '/kit_rules_writer/out/kit/CLOCK.json'):
    json.load(open(p, encoding='utf-8'))
print('json: 2 files valid')
EOF
TP=$(cat "${SRC[@]}" | grep -o 'PLAN_COMMIT' | wc -l); TPC=$(grep -o 'PLAN_COMMIT' "${SRC[config/showcase.json]}" | wc -l)
TK=$(cat "${SRC[@]}" | grep -o 'KIT_COMMIT' | wc -l); TKC=$(grep -o 'KIT_COMMIT' "${SRC[config/showcase.json]}" | wc -l); TKP=$(grep -o 'KIT_COMMIT' "${SRC[kit/PROGRESS.md]}" | wc -l)
echo "tokens: PLAN_COMMIT $TP (config $TPC); KIT_COMMIT $TK (config $TKC, PROGRESS $TKP)"
[ "$TP" = "1" ] && [ "$TPC" = "1" ] || stop "PLAN_COMMIT must stand once, in the config alone"
[ "$TK" = "2" ] && [ "$TKC" = "1" ] && [ "$TKP" = "1" ] || stop "KIT_COMMIT must stand once in the config and once in PROGRESS.md"
NREC=0
for h in $RECORDS; do
  [ -s "$R7/$h/record/README.md" ] || stop "no record/README.md of $h"
  NREC=$((NREC + $(find "$R7/$h/record" -type f | wc -l)))
done
PYC=$(for h in $RECORDS; do find "$R7/$h/record" \( -name '*.pyc' -o -name '__pycache__' \); done | head -n 2)
[ -z "$PYC" ] || stop "a cache in a record: $PYC"
BIG=$(for h in $RECORDS; do find "$R7/$h/record" -type f -size +45M; done | head -n 2)
[ -z "$BIG" ] || stop "a file over 45 MB: $BIG"
echo "sources: 16 kit files equal to EXPECT-KF.txt, no slot left; 6 shared files; records of 7 helpers: $NREC files"

# 2. the worktree and the base
[ -z "$(git status --porcelain)" ] || stop "the worktree is not clean (use --undo after a stopped --apply)"
git fetch -q origin main || stop "fetch"
BASE=$(git rev-parse origin/main); HEAD0=$(git rev-parse HEAD)
echo "HEAD $HEAD0 origin/main $BASE sound commit $S"
[ "$HEAD0" = "$BASE" ] || stop "HEAD is not origin/main"
[ "$BASE" = "$S" ] || stop "origin/main is not the sound commit"
[ "$(git rev-parse "$S^")" = "$K2" ] || stop "the parent of the sound commit is not $K2"
[ "$(git rev-parse "$K2^")" = "$K1" ] || stop "the first commit of the kit is not where it is expected"
for p in game-plan/SOUND.md game-plan/sound/cues.tsv game-plan/sound/music.tsv game-plan/sound/MUSIC-PLAN.md PLAN.md AGENTS.md config/showcase.json; do
  git cat-file -e "$S:$p" 2>/dev/null || stop "$p is not in the sound commit"
done
git show "$S:PLAN.md" | head -n 1200 | cmp -s - <(git show "$PLAN_AT:PLAN.md") || stop "lines 1 to 1200 of PLAN.md at the sound commit are not PLAN.md at $PLAN_AT"
PL=$(git show "$S:PLAN.md" | wc -l); WANTPL=$((1200 + $(wc -l < "$SND/PLAN-APPEND.md")))
[ "$PL" = "$WANTPL" ] || stop "PLAN.md at the sound commit has $PL lines, expected $WANTPL"
echo "PLAN.md at the sound commit: lines 1 to 1200 byte for byte as at $PLAN_AT, $PL lines in all"
[ "$(grep -c 'PLAN_COMMIT' config/showcase.json)" = "1" ] || stop "the config at HEAD does not hold the token PLAN_COMMIT once"
grep -q 'The helpers of the kit' "$WIH" && stop "WHAT-IS-HERE.md already holds the section of the kit"
grep -q 'The helpers of the sound' "$WIH" || stop "WHAT-IS-HERE.md does not hold the section of the sound"
for h in $RECORDS; do [ "$(git ls-tree -r --name-only HEAD -- "research/round7/reports/$h" | wc -l)" = "0" ] || stop "research/round7/reports/$h is in the base already"; done

# 3. what would change, and the checks that need no writing
python3 - "$S" "$K1" <<'EOF' || exit 1
import json, os, re, subprocess, sys
S, K1 = sys.argv[1], sys.argv[2]
R7 = '/home/user/workspace/dk_decisions/round7'
SW = '/home/user/workspace/studio-workflow'
src = {
 'AGENTS.md': 'kit_rules_writer', 'kit/00-README.md': 'kit_rules_writer', 'kit/01-BRIEF.md': 'kit_subject_writer',
 'kit/02-SUBJECT.md': 'kit_subject_writer', 'kit/03-METHOD.md': 'kit_method_writer', 'kit/04-LOOK.md': 'kit_look_writer',
 'kit/05-ARCHITECTURE.md': 'kit_method_writer', 'kit/06-ASSETS.md': 'kit_look_writer', 'kit/07-QUALITY-BAR.md': 'kit_order_writer',
 'kit/08-BUILD-ORDER.md': 'kit_order_writer', 'kit/09-QA-GAUNTLET.md': 'kit_order_writer', 'kit/10-KICKOFF.md': 'kit_rules_writer',
 'kit/PROGRESS.md': 'kit_rules_writer', 'kit/CLOCK.json': 'kit_rules_writer', 'kit/addenda/README.md': 'kit_rules_writer',
 'config/showcase.json': 'kit_rules_writer'}
shared = {'kit/shared/HOUSE-RULES.md': 'HOUSE-RULES.md', 'kit/shared/PERPLEXITY-FACTS.md': 'PERPLEXITY-FACTS.md',
          'kit/shared/closing-blocks.md': 'shared/closing-blocks.md', 'kit/shared/openers.md': 'shared/openers.md',
          'kit/shared/quality-bar.md': 'shared/quality-bar.md', 'kit/shared/status.md': 'shared/status.md'}
def head(p):
    r = subprocess.run(['git', 'show', 'HEAD:' + p], capture_output=True)
    return r.stdout if r.returncode == 0 else None
new = {}
for k, h in src.items():
    b = open(os.path.join(R7, h, 'out', k), 'rb').read()
    b = b.replace(b'KIT_COMMIT', K1[:8].encode()).replace(b'PLAN_COMMIT', S[:8].encode())
    new[k] = b
ch = [k for k in sorted(new) if head(k) != new[k]]
miss = [k for k in sorted(new) if head(k) is None]
print('kit files that change against HEAD: %d of %d: %s' % (len(ch), len(new), ', '.join(ch)))
if miss:
    print('not in HEAD:', miss); sys.exit(1)
tracked = subprocess.run(['git', 'ls-tree', '-r', '--name-only', 'HEAD', '--', 'AGENTS.md', 'kit', 'config'], capture_output=True, text=True).stdout.split('\n')
tracked = sorted(t for t in tracked if t)
want = sorted(list(src) + list(shared))
if tracked != want:
    print('the kit at HEAD holds other files than the sources:', sorted(set(tracked) ^ set(want))[:6]); sys.exit(1)
sch = [k for k, p in sorted(shared.items()) if head(k) != open(os.path.join(SW, p), 'rb').read()]
print('kit/shared files that change against HEAD: %d: %s' % (len(sch), ', '.join(sch)))
if sch != ['kit/shared/PERPLEXITY-FACTS.md']:
    print('expected PERPLEXITY-FACTS.md alone'); sys.exit(1)
# the config's keys equal keys.json of references/approved/ at HEAD
c = json.loads(new['config/showcase.json'].decode('utf-8'))
k = json.loads(head('references/approved/keys.json').decode('utf-8'))
ck = c.get('keys')
same = isinstance(ck, list) and len(ck) == len(k) and [x.get('key') for x in ck] == [x.get('key') for x in k] and [x.get('file') for x in ck] == [x.get('file') for x in k]
print('config keys:', len(ck) if isinstance(ck, list) else ck, '| equal to references/approved/keys.json at HEAD:', same)
if not same:
    sys.exit(1)
print('plan.commit:', c['plan']['commit'], '| plan.quotesCheckedAt:', c['plan']['quotesCheckedAt'], '| kit.commit:', c['kit']['commit'])
if c['plan']['commit'] != S[:8] or c['kit']['commit'] != K1[:8]:
    print('a token did not land where it should'); sys.exit(1)
for k in new:
    if b'KIT_COMMIT' in new[k] or b'PLAN_COMMIT' in new[k]:
        print('token left in', k); sys.exit(1)
# every path the kit names: in the sound commit, or laid by this commit, or a thing the build makes
pat = re.compile(r'`((?:game-plan|research|references|kit|config)/[A-Za-z0-9_./<>*{}\[\] -]*[A-Za-z0-9_/>*}\]]|AGENTS\.md|PLAN\.md|README\.md)`')
RECORDS = 'kit_rules_writer kit_subject_writer kit_method_writer kit_look_writer kit_order_writer kit_checker approved_set_compiler'.split()
def there(p):
    q = p.rstrip('/')
    if q in new or q in shared:
        return True
    if subprocess.run(['git', 'cat-file', '-e', S + ':' + q], capture_output=True).returncode == 0:
        return True
    m = re.match(r'research/round7/reports/([^/]+)(?:/(.*))?$', q)
    if m and m.group(1) in RECORDS and os.path.exists(os.path.join(R7, m.group(1), 'record', m.group(2) or '')):
        return True
    m = re.match(r'research/round7/lead/(.*)$', q)
    if m and os.path.exists(os.path.join(R7, 'lead', m.group(1))):
        return True
    return False
n = 0; skipped = 0; bad = []
for k in sorted(new):
    if k.endswith('.json'):
        txt = new[k].decode('utf-8')
        found = set(re.findall(r'"((?:game-plan|research|references|kit|config)/[A-Za-z0-9_./-]*[A-Za-z0-9_/])"', txt))
    else:
        found = set(pat.findall(new[k].decode('utf-8')))
    for p in sorted(found):
        n += 1
        if any(ch in p for ch in '<>*{}[] '):
            skipped += 1; continue
        if not there(p):
            bad.append((k, p))
print('paths the kit names under the repo\'s folders: %d | with a slot or a star, not tested: %d | not in the sound commit and not laid here: %d' % (n, skipped, len(bad)))
for k, p in bad[:25]:
    print('  NOT THERE:', k, p)
open('/tmp/kf_paths_not_there.txt', 'w').write(''.join('%s\t%s\n' % x for x in bad))
EOF
python3 "$SND/helpers_delta.py" --records "$LEFT_OUT" --out /tmp/kf_helpers_delta.tsv > /tmp/kf_helpers_delta.out || stop "helpers_delta.py"
python3 "$SND/lead_delta.py" --out /tmp/kf_lead_delta.tsv > /tmp/kf_lead_delta.out || stop "lead_delta.py"
head -n 1 /tmp/kf_helpers_delta.out; head -n 1 /tmp/kf_lead_delta.out
BIG=$( { awk -F'\t' 'NR>1 && $4>47185920{print $2"/"$3}' /tmp/kf_helpers_delta.tsv; awk -F'\t' 'NR>1 && $3>47185920{print $2}' /tmp/kf_lead_delta.tsv; } | head -n 3)
[ -z "$BIG" ] || stop "a file over 45 MB: $BIG"

if [ "$MODE" != "--apply" ]; then echo "dry: nothing written. END $(now) MT"; exit 0; fi

# 4. the kit files, the tokens and kit/shared/
for k in "${!SRC[@]}"; do mkdir -p "$(dirname "$k")"; cp "${SRC[$k]}" "$k" || stop "copy $k"; done
for k in "${!SHARED[@]}"; do mkdir -p "$(dirname "$k")"; cp "${SHARED[$k]}" "$k" || stop "copy $k"; done
sed -i "s/KIT_COMMIT/${K1:0:8}/g" kit/PROGRESS.md config/showcase.json || stop "sed KIT_COMMIT"
sed -i "s/PLAN_COMMIT/${S:0:8}/" config/showcase.json || stop "sed PLAN_COMMIT"
LEFT=$(grep -rn -E 'KIT_COMMIT|PLAN_COMMIT' AGENTS.md kit config | head -n 3)
[ -z "$LEFT" ] || stop "token left: $LEFT"
python3 - <<'EOF' || exit 1
import json
c = json.load(open('config/showcase.json', encoding='utf-8'))
json.load(open('kit/CLOCK.json', encoding='utf-8'))
print('written: plan.commit', c['plan']['commit'], '| plan.quotesCheckedAt', c['plan']['quotesCheckedAt'], '| kit.commit', c['kit']['commit'])
EOF
for k in "${!SRC[@]}"; do
  case "$k" in kit/PROGRESS.md|config/showcase.json) continue;; esac
  W=$(grep -E "  $k\$" "$HERE/EXPECT-KF.txt" | cut -d' ' -f1)
  [ "$(sha "$k")" = "$W" ] || stop "$k in the worktree is not the expected file"
done
# 5. the records, the lead and the other helpers
for h in $RECORDS; do
  (cd "$R7/$h/record" && find . -type f | sed 's|^\./||') | while read -r p; do d="research/round7/reports/$h/$p"; mkdir -p "$(dirname "$d")" && cp "$R7/$h/record/$p" "$d" || exit 1; done || stop "copying the record of $h"
done
python3 - <<'EOF' || exit 1
import csv, os, shutil
R7 = '/home/user/workspace/dk_decisions/round7'
n = 0
for r in csv.DictReader(open('/tmp/kf_helpers_delta.tsv', encoding='utf-8'), delimiter='\t'):
    src = os.path.join(R7, r['helper'], r['path']); dst = r['repo path']
    os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copyfile(src, dst); n += 1
m = 0
for r in csv.DictReader(open('/tmp/kf_lead_delta.tsv', encoding='utf-8'), delimiter='\t'):
    src = os.path.join(R7, 'lead', r['path']); dst = r['repo path']
    os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copyfile(src, dst); m += 1
print('copied: helpers', n, '| lead', m)
EOF
# 6. WHAT-IS-HERE.md gains the section of the kit's helpers
[ "$(tail -c 1 "$WIH" | od -An -c | tr -d ' ')" = '\n' ] || stop "WHAT-IS-HERE.md does not end in a newline"
cat "$HERE/WHAT-IS-HERE-KIT.md" >> "$WIH" || stop "append to WHAT-IS-HERE.md"
python3 "$AUD/style_check.py" "$WIH" > /tmp/kf_style.out; E1=$?
python3 "$AUD/verify_quotes.py" "$WIH" > /tmp/kf_quotes.out; E2=$?
echo "WHAT-IS-HERE.md: style_check.py exit $E1; verify_quotes.py exit $E2"
[ "$E1" = "0" ] || { tail -n 4 /tmp/kf_style.out; stop "style"; }
[ "$E2" = "0" ] || { grep 'NOT FOUND' /tmp/kf_quotes.out | head -n 4 | cut -c1-200; stop "quotes"; }

# 7. stage and commit
git add -A -- AGENTS.md kit config research/round7 || stop "git add"
ALIEN=$(git diff --cached --name-only | grep -v -E '^(AGENTS\.md|kit/|config/showcase\.json|research/round7/)' || true)
[ -z "$ALIEN" ] || stop "staged outside the paths of this commit: $(echo "$ALIEN" | head -n 3)"
GONE=$(git diff --cached --name-status | grep -E '^D' | head -n 3)
[ -z "$GONE" ] || stop "this commit would remove a file: $GONE"
LEFT=$(git status --porcelain | grep -v -E '^[MADR]  ' || true)
[ -z "$LEFT" ] || stop "not staged: $(echo "$LEFT" | head -n 3)"
echo "staged: $(git diff --cached --name-status | cut -c1 | sort | uniq -c | tr '\n' ' ')| files $(git diff --cached --name-only | wc -l)"
git diff --cached --numstat -- AGENTS.md kit config "$WIH" | tr '\t' ' '
git commit -q -F "$HERE/MSG-KF.txt" || stop "commit"
KF=$(git rev-parse HEAD)
echo "KF $KF $(now) MT"
echo "KF $KF" > "$HERE/COMMITS-KF.txt"
git log -1 --format='%h %an <%ae> | %s%n%(trailers)' | head -n 3
[ "$(git rev-parse HEAD^)" = "$S" ] || stop "the parent of KF is not the sound commit"
echo "tree: kit $(git ls-tree -r --name-only HEAD -- AGENTS.md kit config | wc -l) files; references/approved $(git ls-tree -r --name-only HEAD -- references/approved | wc -l); research/round7 $(git ls-tree -r --name-only HEAD -- research/round7 | wc -l)"
echo "status lines: $(git status --porcelain | wc -l)"
echo "END $(now) MT"
