#!/bin/bash
# lay_kitmend.sh <full sha of the commit KF> [--apply | --undo]
# Lays the six small mends after Partner's second check of the kit and the cut of two pieces of the shared facts (commit KM) directly on KF,
# which must be HEAD and origin/main. No push (lead/integrate3/push/push_head.sh does that).
# Without --apply it only checks and prints. --undo takes back an --apply that stopped before its commit.
# What it lays:
#   1. the kit files from the writers' out/ folders that differ from HEAD, each tested against EXPECT-KM.txt
#   2. the two tokens, as the commit KF did: KIT_COMMIT is the first commit of the kit, PLAN_COMMIT the sound commit
#   3. the record/ folders of the kit's five writers and of kit_checker, to research/round7/reports/<helper>/
#   4. what else is new of the lead's folder (lead_delta.py) and of the other helpers (helpers_delta.py)
#   5. kit/shared/PERPLEXITY-FACTS.md less two pieces: one paragraph with the blank line after it, and one sentence at the end of an
#      earlier paragraph (Partner's rulings of Dec 2, 2026, 4:02 PM MT and 4:15 PM MT: this repo is public;
#      lead/mail/p196/PARTNER-FACTS-PARAGRAPH.note.txt). The other five files of kit/shared/ are not touched.
#      Before the cut kit/shared/ is tested to be the copy of studio-workflow at 7921650; after it, to differ by those pieces alone.
#      The figures and the words of the pieces are tested against two private lists on the planning machine ($PRIV), never laid:
#      none may stand in a file this commit holds. The script prints names of files and counts only, never a line of either piece.
set -u
R7=/home/user/workspace/dk_decisions/round7
WT=/tmp/dk_integrate
SW=/home/user/workspace/studio-workflow
HERE=$R7/lead/kit
SND=$R7/lead/sound
AUD=research/round5/audit-scripts
K1=291981f5994924bb4e55012bb11bf30e3fea8435
K2=f4b345cf2d643d341ce0268d2b58fd31c54b04ae
S=540d55cde13ef0cbf1516b49a260a3413bb22235
SW_WANT=7921650
PRIV=/home/user/workspace/dk_decisions/private
FACTS=kit/shared/PERPLEXITY-FACTS.md
CUTHEAD='What his account showed'
CUTHEAD2='Why he upgraded:'
RECORDS="kit_rules_writer kit_subject_writer kit_method_writer kit_look_writer kit_order_writer kit_checker"
LEFT_OUT="sound_plan_writer,sound_numbers_checker,sound_coverage_checker,sound_ruling_drafter,kit_checker,kit_look_writer,kit_method_writer,kit_order_writer,kit_rules_writer,kit_subject_writer,approved_set_compiler"
KF=${1:-}
MODE=${2:-}
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
stop() { echo "STOP: $*"; exit 1; }
sha() { sha256sum "$1" | cut -d' ' -f1; }
cd "$WT" || exit 9
echo "START $(now) MT mode ${MODE:-dry}"
[ ${#KF} = 40 ] || stop "give the full sha of the commit KF"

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

if [ "$MODE" = "--undo" ]; then
  [ "$(git rev-parse HEAD)" = "$KF" ] || stop "HEAD is not KF; nothing is undone"
  git restore --staged --worktree -- AGENTS.md kit config research/round7 || stop "restore"
  git clean -fdq -- kit config research/round7 || stop "clean"
  echo "undone. status lines: $(git status --porcelain | wc -l). END $(now) MT"; exit 0
fi

# 1. the sources
[ -s "$HERE/MSG-KM.txt" ] || stop "no MSG-KM.txt"
[ "$(tail -n 1 "$HERE/MSG-KM.txt")" = "Co-authored-by: Perplexity <noreply@perplexity.ai>" ] || stop "MSG-KM.txt does not end in the trailer"
[ "$(grep -c 'Co-authored-by' "$HERE/MSG-KM.txt")" = "1" ] || stop "the trailer must stand once"
[ "$(grep -c . "$HERE/EXPECT-KM.txt")" = "16" ] || stop "EXPECT-KM.txt must hold 16 lines"
[ -s "$PRIV/figs.txt" ] && [ -s "$PRIV/phrases.txt" ] || stop "the private lists are not on this machine; the cut cannot be tested"
[ -s "$R7/lead/mail/p196/PARTNER-FACTS-PARAGRAPH.note.txt" ] || stop "no note on Partner's ruling"
[ "$(grep -c -F -f "$PRIV/figs.txt" -f "$PRIV/phrases.txt" "$HERE/MSG-KM.txt")" = "0" ] || stop "a private figure or phrase stands in MSG-KM.txt"
[ "$(git -C "$SW" rev-parse --short=7 HEAD)" = "$SW_WANT" ] || stop "studio-workflow is not at $SW_WANT"
[ -z "$(git -C "$SW" status --porcelain)" ] || stop "studio-workflow has changes"
for k in "${!SRC[@]}"; do [ -s "${SRC[$k]}" ] || stop "missing source for $k"; done
[ "$(find "$R7"/kit_*_writer/out -type f | wc -l)" = "16" ] || stop "the writers' out/ folders do not hold 16 files together"
for k in "${!SRC[@]}"; do
  W=$(grep -E "  $k\$" "$HERE/EXPECT-KM.txt" | cut -d' ' -f1)
  [ -n "$W" ] || stop "no line for $k in EXPECT-KM.txt"
  [ "$(sha "${SRC[$k]}")" = "$W" ] || stop "$k is $(sha "${SRC[$k]}" | cut -c1-12), expected $(echo "$W" | cut -c1-12)"
done
FILL=$(for k in "${!SRC[@]}"; do grep -c '<FILL' "${SRC[$k]}" | sed "s|^|$k |"; done | awk '$2>0')
[ -z "$FILL" ] || stop "slots left: $FILL"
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
echo "sources: 16 kit files equal to EXPECT-KM.txt, no slot left; records of 6 helpers: $NREC files"

# 2. the worktree and the base
[ -z "$(git status --porcelain)" ] || stop "the worktree is not clean (use --undo after a stopped --apply)"
git fetch -q origin main || stop "fetch"
BASE=$(git rev-parse origin/main); HEAD0=$(git rev-parse HEAD)
echo "HEAD $HEAD0 origin/main $BASE KF $KF"
[ "$HEAD0" = "$BASE" ] || stop "HEAD is not origin/main"
[ "$BASE" = "$KF" ] || stop "origin/main is not KF"
[ "$(git rev-parse "$KF^")" = "$S" ] || stop "the parent of KF is not the sound commit"
[ "$(git rev-parse "$S^")" = "$K2" ] || stop "the parent of the sound commit is not $K2"

# 3. what would change, and the checks that need no writing
python3 - "$KF" "$S" "$K1" <<'EOF' || exit 1
import json, os, re, subprocess, sys
KF, S, K1 = sys.argv[1], sys.argv[2], sys.argv[3]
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
for k in new:
    if b'KIT_COMMIT' in new[k] or b'PLAN_COMMIT' in new[k]:
        print('token left in', k); sys.exit(1)
ch = [k for k in sorted(new) if head(k) != new[k]]
miss = [k for k in sorted(new) if head(k) is None]
print('kit files that change against HEAD: %d of %d: %s' % (len(ch), len(new), ', '.join(ch)))
if miss:
    print('not in HEAD:', miss); sys.exit(1)
open('/tmp/km_changed.txt', 'w').write('\n'.join(ch) + '\n')
tracked = subprocess.run(['git', 'ls-tree', '-r', '--name-only', 'HEAD', '--', 'AGENTS.md', 'kit', 'config'], capture_output=True, text=True).stdout.split('\n')
tracked = sorted(t for t in tracked if t)
want = sorted(list(src) + list(shared))
if tracked != want:
    print('the kit at HEAD holds other files than the sources:', sorted(set(tracked) ^ set(want))[:6]); sys.exit(1)
sch = [k for k, p in sorted(shared.items()) if head(k) != open(os.path.join(SW, p), 'rb').read()]
print('kit/shared files that differ from studio-workflow: %d' % len(sch))
if sch:
    print(sch); sys.exit(1)
# the cut: one paragraph of the shared facts and the blank line after it; nothing of it is printed
FACTS = 'kit/shared/PERPLEXITY-FACTS.md'
fl = head(FACTS).split(b'\n')
at = [i for i, l in enumerate(fl) if l.startswith(b'What his account showed')]
if len(at) != 1:
    print('the paragraph is not there once:', len(at)); sys.exit(1)
i = at[0]
sec = [l for l in fl[:i] if l.startswith(b'## ')][-1]
if not (fl[i - 1] == b'' and fl[i + 1] == b'' and fl[i + 2].startswith(b'## ') and sec.startswith(b'## Vercel plan')):
    print('the paragraph does not stand as expected: a blank line before and after it, then a heading, under Vercel plan'); sys.exit(1)
sj = [n for n, l in enumerate(fl) if b'Why he upgraded:' in l]
if len(sj) != 1 or sj[0] >= i or fl[sj[0]].count(b' Why he upgraded:') != 1:
    print('the sentence is not there once, before the paragraph:', len(sj)); sys.exit(1)
ln = fl[sj[0]]; j = ln.find(b' Why he upgraded:')
sec2 = [l for l in fl[:sj[0]] if l.startswith(b'## ')][-1]
if not (ln.endswith(b'.') and ln[j:].count(b'.') == 1 and ln[:j].endswith(b'until a deploy shows it.') and sec2 == sec):
    print('the sentence does not stand as expected: last of its line, one full stop, after the words until a deploy shows it., under the same heading'); sys.exit(1)
fl2 = list(fl); fl2[sj[0]] = ln[:j]
cut = fl2[:i] + fl2[i + 2:]
cutb = b'\n'.join(cut)
print('the cut of the sentence: the end of line %d, from the space before its first word to its full stop; the line then ends with [%s]' % (sj[0] + 1, ln[:j][-24:].decode('utf-8')))
PRIV = '/home/user/workspace/dk_decisions/private'
figs = [x for x in open(PRIV + '/figs.txt', 'rb').read().split(b'\n') if x.strip()]
phr = [x for x in open(PRIV + '/phrases.txt', 'rb').read().split(b'\n') if x.strip()]
was = sum(1 for x in figs + phr if x in head(FACTS))
left = sum(1 for x in figs + phr if x in cutb)
print('the cut: line %d and the blank line after it, under [%s]; lines %d -> %d; bytes %d -> %d; of the %d private figures and %d phrases, in the file before the cut: %d, after it: %d' % (
    i + 1, sec.decode('utf-8')[:40], len(fl), len(cut), len(head(FACTS)), len(cutb), len(figs), len(phr), was, left))
if left or was != len(figs) + len(phr) or len(fl) - len(cut) != 2 or b'What his account showed' in cutb or b'Why he upgraded' in cutb:
    print('the cut does not test as it should'); sys.exit(1)
open('/tmp/km_facts_cut.md', 'wb').write(cutb)
hit = [(k, sum(1 for x in figs + phr if x in new[k])) for k in sorted(new)]
hit = [(k, n) for k, n in hit if n]
print('private figures or phrases in the 16 kit files: %d files' % len(hit), hit)
if hit:
    sys.exit(1)
# the json files
c = json.loads(new['config/showcase.json'].decode('utf-8'))
json.loads(new['kit/CLOCK.json'].decode('utf-8'))
k = json.loads(head('references/approved/keys.json').decode('utf-8'))
ck = c.get('keys')
same = isinstance(ck, list) and len(ck) == len(k) and [x.get('key') for x in ck] == [x.get('key') for x in k] and [x.get('file') for x in ck] == [x.get('file') for x in k]
print('json: 2 files valid | config keys:', len(ck) if isinstance(ck, list) else ck, '| equal to references/approved/keys.json at HEAD:', same)
if not same:
    sys.exit(1)
print('plan.commit:', c['plan']['commit'], '| kit.commit:', c['kit']['commit'], '| quality:', c['quality'].get('hours'), c['quality'].get('gameHours'), c['quality'].get('filmHours'),
      '| elevenLabsCredits:', c['sound'].get('elevenLabsCredits'), '| musicFiles:', c['sound'].get('musicFiles'))
if c['plan']['commit'] != S[:8] or c['kit']['commit'] != K1[:8]:
    print('a token did not land where it should'); sys.exit(1)
if c['sound'].get('elevenLabsCredits') != 0:
    print('the ElevenLabs number is not 0'); sys.exit(1)
h = c['hosting']
if h.get('liveAddress') is not None or h.get('workingReviewPage') is not None or h.get('publicReviewPage') is not None:
    print('an address stands in hosting'); sys.exit(1)
wc = h.get('workingCopy')
wcs = json.dumps(wc)
if not isinstance(wc, dict) or not wc or not all(isinstance(v, str) and v for v in wc.values()) or 'http' in wcs or '://' in wcs or 'www.' in wcs:
    print('hosting.workingCopy is not an object of words, or holds an address'); sys.exit(1)
print('hosting.workingCopy: %d keys of words, no address: %s' % (len(wc), ', '.join(wc)))
# no address of a published page stands in a changed line of the kit
adr = re.compile(r'https?://[^\s`)\]"]+')
for k0 in sorted(new):
    old0 = (head(k0) or b'').decode('utf-8').split('\n'); new0 = new[k0].decode('utf-8').split('\n')
    olds = set(old0)
    added = [l for l in new0 if l not in olds]
    oldadr = set(adr.findall('\n'.join(old0)))
    fresh = sorted(set(a for l in added for a in adr.findall(l)) - oldadr)
    if fresh:
        print('a new address stands in', k0, fresh[:4]); sys.exit(1)
print('new addresses in changed lines of the 16 files: 0')
# the block: lines 21 to 32 of the kickoff
OLD = 'The build chat decides what the kit and the plan settle, and it asks Brandon only for what only he can give and for what would change the game; the route is in AGENTS.md, Who decides and who is asked.'
NEW = 'The build chat decides what the kit and the plan settle. It asks Brandon only for what only he can give, and what would change the game comes to him once, through Partner. The route is in AGENTS.md, Who decides and who is asked.'
a = head('kit/10-KICKOFF.md').decode('utf-8').split('\n'); b = new['kit/10-KICKOFF.md'].decode('utf-8').split('\n')
okb = a[19] == '```' and b[19] == '```' and a[32] == '```' and b[32] == '```' and a[20:31] == b[20:31] and a[31].count(OLD) == 1 and a[31].replace(OLD, NEW) == b[31]
print('the block: lines 20 and 33 are the fences, 21 to 31 unchanged, 32 differs in the one sentence of M3 alone:', okb)
if not okb:
    sys.exit(1)
open('/tmp/km_block.txt', 'w').write('\n'.join(b[20:32]) + '\n')
# old sentences gone, new ones there
txt = {k: v.decode('utf-8') for k, v in new.items()}
gone = ['the account paragraph left out', 'One paragraph stays out of the copy', 'asked of Brandon first', 'asked of him first', 'asked to confirm', 'No other host stands in for it, and no link', 'and for what would change the game']
bad = [(g, k) for g in gone for k in sorted(txt) if g in txt[k]]
need = {
 'No paid call is made while a push is failing.': ['AGENTS.md', 'kit/08-BUILD-ORDER.md', 'config/showcase.json'],
 'supplied by Brandon': ['AGENTS.md', 'kit/06-ASSETS.md'],
 'a working reading': ['kit/10-KICKOFF.md', 'kit/PROGRESS.md', 'kit/01-BRIEF.md'],
 'Partner confirmed it on Dec 2, 2026, 3:32 PM MT': ['kit/08-BUILD-ORDER.md'],
 'a question of spend': ['AGENTS.md', 'kit/08-BUILD-ORDER.md', 'kit/05-ARCHITECTURE.md', 'config/showcase.json'],
 'that asking goes through Partner': ['AGENTS.md', 'kit/08-BUILD-ORDER.md', 'kit/05-ARCHITECTURE.md'],
 'in anything a visitor is given': ['AGENTS.md', 'kit/08-BUILD-ORDER.md', 'kit/05-ARCHITECTURE.md', 'config/showcase.json'],
 'working copy': ['AGENTS.md', 'kit/08-BUILD-ORDER.md', 'kit/05-ARCHITECTURE.md', 'kit/09-QA-GAUNTLET.md', 'kit/10-KICKOFF.md', 'kit/PROGRESS.md', 'config/showcase.json'],
 'PARTNER-KIT-CHECK-2.answer.txt': ['AGENTS.md'],
 'One paragraph and one sentence of `PERPLEXITY-FACTS.md` are left out of that copy and of every later one, because this repo is public': ['AGENTS.md'],
 'less one paragraph and one sentence of `PERPLEXITY-FACTS.md` that were cut on Partner\'s word of Dec 2, 2026, 4:02 PM MT and 4:15 PM MT': ['kit/PROGRESS.md'],
 '"sharedRulesNote": "kit/shared/ is the copy of studio-workflow at that commit but for one paragraph and one sentence of PERPLEXITY-FACTS.md': ['config/showcase.json'],
 'the account lines left out;': ['kit/08-BUILD-ORDER.md'],
 'under the heading that begins `## Vercel plan`, and both hold figures of Brandon\'s own account: the paragraph that begins `What his account showed`, with the blank line after it, and the sentence that begins `Why he upgraded:`, to its full stop': ['kit/08-BUILD-ORDER.md'],
 "`grep -c -e 'What his account showed' -e 'Why he upgraded:' kit/shared/PERPLEXITY-FACTS.md` prints 0": ['kit/08-BUILD-ORDER.md'],
 'PARTNER-FACTS-PARAGRAPH.note.txt': ['kit/08-BUILD-ORDER.md'],
}
lack = [(s, k) for s, ks in need.items() for k in ks if s not in txt[k]]
print('old sentences still there: %d | new sentences missing: %d' % (len(bad), len(lack)))
for x in bad[:12]:
    print('  STILL THERE:', x)
for x in lack[:12]:
    print('  MISSING:', x)
if bad or lack:
    sys.exit(1)
for w in ('What his account showed', 'Why he upgraded:'):
    nm = {k: txt[k].count(w) for k in sorted(txt) if w in txt[k]}
    print('the first words of a cut piece [%s] in the 16 files:' % w, nm)
    if nm != {'kit/08-BUILD-ORDER.md': 2}:
        print('they must stand twice in kit/08-BUILD-ORDER.md and nowhere else'); sys.exit(1)
# his words of 2:03 PM MT are whole wherever a part of them stands
HIS = '"I\'ll be supplying royalty, free music that is completely allowed for this product"'
part = [(k, txt[k].count('completely allowed for this product'), txt[k].count(HIS)) for k in sorted(txt) if 'completely allowed for this product' in txt[k]]
print('his words of 2:03 PM MT: file, times a part stands, times whole:', part)
if any(p != w for _, p, w in part):
    print('a part of his words stands without the whole'); sys.exit(1)
# every path the kit names: in HEAD, or a file of the lead or of a record on this machine, or a thing the build makes
pat = re.compile(r'`((?:game-plan|research|references|kit|config)/[A-Za-z0-9_./<>*{}\[\] -]*[A-Za-z0-9_/>*}\]]|AGENTS\.md|PLAN\.md|README\.md)`')
RECORDS = 'kit_rules_writer kit_subject_writer kit_method_writer kit_look_writer kit_order_writer kit_checker approved_set_compiler'.split()
def there(p):
    q = p.rstrip('/')
    if q in new or q in shared:
        return True
    if subprocess.run(['git', 'cat-file', '-e', 'HEAD:' + q], capture_output=True).returncode == 0:
        return True
    m = re.match(r'research/round7/reports/([^/]+)(?:/(.*))?$', q)
    if m and m.group(1) in RECORDS and os.path.exists(os.path.join(R7, m.group(1), 'record', m.group(2) or '')):
        return True
    m = re.match(r'research/round7/lead/(.*)$', q)
    if m and os.path.exists(os.path.join(R7, 'lead', m.group(1))):
        return True
    return False
n = 0; skipped = 0; nt = []
for k in sorted(new):
    if k.endswith('.json'):
        found = set(re.findall(r'"((?:game-plan|research|references|kit|config)/[A-Za-z0-9_./-]*[A-Za-z0-9_/])"', txt[k]))
    else:
        found = set(pat.findall(txt[k]))
    # paths named in running text of a json value or without code marks
    found |= set(re.findall(r'(research/round7/lead/[A-Za-z0-9_./-]*[A-Za-z0-9_])', txt[k]))
    for p in sorted(found):
        n += 1
        if any(x in p for x in '<>*{}[] '):
            skipped += 1; continue
        if not there(p):
            nt.append((k, p))
made = {'kit/FAULTS.md', 'kit/REQUESTS.md', 'references/cache/', 'references/items/', 'references/working/', 'references/cache', 'references/items', 'references/working'}
other = [(k, p) for k, p in nt if p not in made]
print("paths the kit names: %d | with a slot or a star, not tested: %d | not in HEAD and not laid here: %d, of which not one of the five paths the build makes: %d" % (n, skipped, len(nt), len(other)))
for k, p in other[:25]:
    print('  NOT THERE:', k, p)
if other:
    sys.exit(1)
EOF
# the two audit scripts: no changed file may be worse than it is at HEAD
mkdir -p /tmp/km_audit && rm -f /tmp/km_audit/*
while read -r k; do
  [ -n "$k" ] || continue
  case "$k" in *.json) continue;; esac
  n=$(echo "$k" | tr '/' '_')
  git show "HEAD:$k" > "/tmp/km_audit/old_$n"
  if [ "$k" = "kit/PROGRESS.md" ]; then sed "s/KIT_COMMIT/${K1:0:8}/g" "${SRC[$k]}" > "/tmp/km_audit/new_$n"; else cp "${SRC[$k]}" "/tmp/km_audit/new_$n"; fi
  python3 "$AUD/style_check.py" "/tmp/km_audit/old_$n" > "/tmp/km_audit/so_$n" 2>&1; SO=$?
  python3 "$AUD/style_check.py" "/tmp/km_audit/new_$n" > "/tmp/km_audit/sn_$n" 2>&1; SN=$?
  python3 "$AUD/verify_quotes.py" "/tmp/km_audit/old_$n" > "/tmp/km_audit/qo_$n" 2>&1; QO=$?
  python3 "$AUD/verify_quotes.py" "/tmp/km_audit/new_$n" > "/tmp/km_audit/qn_$n" 2>&1; QN=$?
  NFO=$(grep -c 'NOT FOUND' "/tmp/km_audit/qo_$n"); NFN=$(grep -c 'NOT FOUND' "/tmp/km_audit/qn_$n")
  NEWNF=$(grep 'NOT FOUND' "/tmp/km_audit/qn_$n" | sort | comm -23 - <(grep 'NOT FOUND' "/tmp/km_audit/qo_$n" | sort) | head -n 3)
  SLO=$(grep -v '^==' "/tmp/km_audit/so_$n" | sed 's/first \[.*//' | cut -d: -f1 | sort | uniq -c | tr '\n' ';'); SLN=$(grep -v '^==' "/tmp/km_audit/sn_$n" | sed 's/first \[.*//' | cut -d: -f1 | sort | uniq -c | tr '\n' ';')
  echo "audit $k: style exit $SO -> $SN | quotes exit $QO -> $QN, not found $NFO -> $NFN"
  [ "$SO" = "0" ] && [ "$SN" != "0" ] && { tail -n 5 "/tmp/km_audit/sn_$n" | cut -c1-200; stop "style of $k got worse"; }
  [ "$SLO" = "$SLN" ] || echo "  style lines differ: was [$SLO] is [$SLN]"
  [ -z "$NEWNF" ] || { echo "$NEWNF" | cut -c1-200; stop "a quoted string of $k is not found that was not there before"; }
done < /tmp/km_changed.txt
python3 "$SND/helpers_delta.py" --records "$LEFT_OUT" --out /tmp/km_helpers_delta.tsv > /tmp/km_helpers_delta.out || stop "helpers_delta.py"
python3 "$SND/lead_delta.py" --out /tmp/km_lead_delta.tsv > /tmp/km_lead_delta.out || stop "lead_delta.py"
head -n 1 /tmp/km_helpers_delta.out; head -n 1 /tmp/km_lead_delta.out
BIG=$( { awk -F'\t' 'NR>1 && $4>47185920{print $2"/"$3}' /tmp/km_helpers_delta.tsv; awk -F'\t' 'NR>1 && $3>47185920{print $2}' /tmp/km_lead_delta.tsv; } | head -n 3)
[ -z "$BIG" ] || stop "a file over 45 MB: $BIG"
python3 - <<'EOF' || stop "a private figure or phrase stands in a file that would be laid"
import csv, os, sys
R7 = '/home/user/workspace/dk_decisions/round7'
PRIV = '/home/user/workspace/dk_decisions/private'
pat = [x for f in ('figs.txt', 'phrases.txt') for x in open(os.path.join(PRIV, f), 'rb').read().split(b'\n') if x.strip()]
paths = []
for r in csv.DictReader(open('/tmp/km_helpers_delta.tsv', encoding='utf-8'), delimiter='\t'):
    paths.append(os.path.join(R7, r['helper'], r['path']))
for r in csv.DictReader(open('/tmp/km_lead_delta.tsv', encoding='utf-8'), delimiter='\t'):
    paths.append(os.path.join(R7, 'lead', r['path']))
for h in 'kit_rules_writer kit_subject_writer kit_method_writer kit_look_writer kit_order_writer kit_checker'.split():
    for dp, dn, fn in os.walk(os.path.join(R7, h, 'record')):
        paths += [os.path.join(dp, f) for f in fn]
hit = []
for p in paths:
    b = open(p, 'rb').read()
    if any(x in b for x in pat):
        hit.append(p.replace(R7 + '/', ''))
print('to be laid of the lead, the other helpers and the six records: %d files read, with a private figure or phrase: %d' % (len(paths), len(hit)))
for p in hit[:8]:
    print('  HIT (name only):', p)
sys.exit(1 if hit else 0)
EOF

if [ "$MODE" != "--apply" ]; then echo "dry: nothing written. END $(now) MT"; exit 0; fi

# 4. the kit files and the tokens
while read -r k; do
  [ -n "$k" ] || continue
  cp "${SRC[$k]}" "$k" || stop "copy $k"
done < /tmp/km_changed.txt
sed -i "s/KIT_COMMIT/${K1:0:8}/g" kit/PROGRESS.md config/showcase.json || stop "sed KIT_COMMIT"
sed -i "s/PLAN_COMMIT/${S:0:8}/" config/showcase.json || stop "sed PLAN_COMMIT"
LEFT=$(grep -rn -E 'KIT_COMMIT|PLAN_COMMIT' AGENTS.md kit config | head -n 3)
[ -z "$LEFT" ] || stop "token left: $LEFT"
cmp -s <(git show "HEAD:$FACTS") "$SW/PERPLEXITY-FACTS.md" || stop "$FACTS at HEAD is not the copy of studio-workflow"
cp /tmp/km_facts_cut.md "$FACTS" || stop "copy the cut $FACTS"
[ "$(grep -c -e "$CUTHEAD" -e "$CUTHEAD2" "$FACTS")" = "0" ] || stop "a cut piece is still in $FACTS"
for k in "${!SRC[@]}"; do
  case "$k" in kit/PROGRESS.md|config/showcase.json) continue;; esac
  W=$(grep -E "  $k\$" "$HERE/EXPECT-KM.txt" | cut -d' ' -f1)
  [ "$(sha "$k")" = "$W" ] || stop "$k in the worktree is not the expected file"
done
python3 - <<'EOF' || exit 1
import json
c = json.load(open('config/showcase.json', encoding='utf-8'))
json.load(open('kit/CLOCK.json', encoding='utf-8'))
print('written: plan.commit', c['plan']['commit'], '| kit.commit', c['kit']['commit'])
EOF
cmp -s <(sed -n '21,32p' kit/10-KICKOFF.md) /tmp/km_block.txt || stop "the block in the worktree is not the block that was tested"
# 5. the records, the lead and the other helpers
for h in $RECORDS; do
  (cd "$R7/$h/record" && find . -type f | sed 's|^\./||') | while read -r p; do d="research/round7/reports/$h/$p"; mkdir -p "$(dirname "$d")" && cp "$R7/$h/record/$p" "$d" || exit 1; done || stop "copying the record of $h"
done
python3 - <<'EOF' || exit 1
import csv, os, shutil
R7 = '/home/user/workspace/dk_decisions/round7'
n = 0
for r in csv.DictReader(open('/tmp/km_helpers_delta.tsv', encoding='utf-8'), delimiter='\t'):
    src = os.path.join(R7, r['helper'], r['path']); dst = r['repo path']
    os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copyfile(src, dst); n += 1
m = 0
for r in csv.DictReader(open('/tmp/km_lead_delta.tsv', encoding='utf-8'), delimiter='\t'):
    src = os.path.join(R7, 'lead', r['path']); dst = r['repo path']
    os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copyfile(src, dst); m += 1
print('copied: helpers', n, '| lead', m)
EOF

# 6. stage and commit
git add -A -- AGENTS.md kit config research/round7 || stop "git add"
ALIEN=$(git diff --cached --name-only | grep -v -E '^(AGENTS\.md|kit/|config/showcase\.json|research/round7/)' || true)
[ -z "$ALIEN" ] || stop "staged outside the paths of this commit: $(echo "$ALIEN" | head -n 3)"
SHAREDCH=$(git diff --cached --name-only | grep -E '^kit/shared/' | tr '\n' ' ')
[ "$SHAREDCH" = "$FACTS " ] || stop "kit/shared/ must change in $FACTS alone: $SHAREDCH"
[ "$(git diff --cached --numstat -- "$FACTS" | tr '\t' ' ')" = "1 3 $FACTS" ] || stop "$FACTS must lose three lines and gain one (the line that lost its last sentence): $(git diff --cached --numstat -- "$FACTS" | tr '\t' ' ')"
python3 - "$SW/PERPLEXITY-FACTS.md" "$FACTS" <<'EOF' || stop "$FACTS is not the file of studio-workflow less the two pieces"
import sys
a = open(sys.argv[1], 'rb').read().split(b'\n'); b = open(sys.argv[2], 'rb').read().split(b'\n')
i = [n for n, l in enumerate(a) if l.startswith(b'What his account showed')]
s = [n for n, l in enumerate(a) if b' Why he upgraded:' in l]
ok = len(i) == 1 and len(s) == 1 and s[0] < i[0]
if ok:
    a2 = list(a); a2[s[0]] = a[s[0]][:a[s[0]].find(b' Why he upgraded:')]
    ok = a2[:i[0]] + a2[i[0] + 2:] == b and a[s[0]].endswith(b'.') and b[s[0]].endswith(b'until a deploy shows it.')
print('kit/shared/PERPLEXITY-FACTS.md equals the file of studio-workflow less line %d with the blank line after it and less the last sentence of line %d: %s (lines %d -> %d)' % (
    i[0] + 1 if i else 0, s[0] + 1 if s else 0, ok, len(a), len(b)))
sys.exit(0 if ok else 1)
EOF
for f in HOUSE-RULES.md:HOUSE-RULES.md closing-blocks.md:shared/closing-blocks.md openers.md:shared/openers.md quality-bar.md:shared/quality-bar.md status.md:shared/status.md; do
  cmp -s "kit/shared/${f%%:*}" "$SW/${f##*:}" || stop "kit/shared/${f%%:*} is not the copy of studio-workflow"
done
echo "kit/shared/: the other five files equal to studio-workflow at $SW_WANT"
PRIVHIT=$(git diff --cached --name-only --diff-filter=AM -z | xargs -0 grep -I -l -F -f "$PRIV/figs.txt" -f "$PRIV/phrases.txt" -- 2>/dev/null | head -n 5)
[ -z "$PRIVHIT" ] || stop "a private figure or phrase stands in a file of this commit (names only): $PRIVHIT"
TREEHIT=$(grep -r -I -l -F -f "$PRIV/figs.txt" -- AGENTS.md kit config PLAN.md game-plan research/round7/lead research/round7/reports 2>/dev/null | head -n 5)
[ -z "$TREEHIT" ] || stop "a private figure stands in the worktree (names only): $TREEHIT"
echo "private lists: 0 hits in the $(git diff --cached --name-only --diff-filter=AM | wc -l) files this commit adds or changes, 0 in the commit message; figures: 0 in AGENTS.md, kit, config, PLAN.md, game-plan, research/round7/lead and reports"
GONE=$(git diff --cached --name-status | grep -E '^D' | head -n 3)
[ -z "$GONE" ] || stop "this commit would remove a file: $GONE"
LEFT=$(git status --porcelain | grep -v -E '^[MADR]  ' || true)
[ -z "$LEFT" ] || stop "not staged: $(echo "$LEFT" | head -n 3)"
echo "staged: $(git diff --cached --name-status | cut -c1 | sort | uniq -c | tr '\n' ' ')| files $(git diff --cached --name-only | wc -l)"
git diff --cached --numstat -- AGENTS.md kit config | tr '\t' ' '
git commit -q -F "$HERE/MSG-KM.txt" || stop "commit"
KM=$(git rev-parse HEAD)
echo "KM $KM $(now) MT"
echo "KM $KM" > "$HERE/COMMITS-KM.txt"
git log -1 --format='%h %an <%ae> | %s%n%(trailers)' | head -n 3
[ "$(git rev-parse HEAD^)" = "$KF" ] || stop "the parent of KM is not KF"
echo "tree: kit $(git ls-tree -r --name-only HEAD -- AGENTS.md kit config | wc -l) files; references/approved $(git ls-tree -r --name-only HEAD -- references/approved | wc -l); research/round7 $(git ls-tree -r --name-only HEAD -- research/round7 | wc -l)"
echo "status lines: $(git status --porcelain | wc -l)"
echo "END $(now) MT"
