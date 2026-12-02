#!/usr/bin/env python3
# kit25.py <dir>: the tests that ruling KIT-25 adds to CHECK-3.
#  a. the 16 files of <dir> against the repo at 1bae1818: the same but for the two tokens, or changed.
#  b. his words of Dec 2, 2026, 2:03 PM MT (message 3 of HIS-DEC2-AFTERNOON.txt), character by character, wherever they stand.
#  c. every line added or changed since 1bae1818: the passages in double quotation marks that are new, and every sentence that
#     speaks of his words or of a limit of his, printed to be read.
#  d. the mark to confirm on MO1-1: the two lists that cover it.
#  e. the pointers that the changed lines give to a heading or a numbered point.
# Reads only: <dir>, the repo /tmp/dk_integrate with git show (1bae1818 and 5cf695e2), and HIS-DEC2-AFTERNOON.txt.
import re, sys, os, json, subprocess, difflib
d = sys.argv[1]
P196 = '/home/user/workspace/dk_decisions/round7/lead/mail/p196/'
REPO = '/tmp/dk_integrate'
def show(rev, path):
    r = subprocess.run(['git', '-C', REPO, 'show', f'{rev}:{path}'], capture_output=True)
    return r.stdout.decode('utf-8') if r.returncode == 0 else None
files = ['AGENTS.md', 'config/showcase.json'] + ['kit/' + f for f in sorted(os.listdir(d + '/kit')) if f.endswith(('.md', '.json'))] + ['kit/addenda/README.md']
faults = 0
def fact(name, ok, extra=''):
    global faults
    print(f'  FACT {name}: {"ok" if ok else "FAULT"} {extra}')
    if not ok: faults += 1
def sents(l): return re.split(r'(?<=[.;]) (?=[A-Z`"\[(])', l)

print('== a. the 16 files against the repo at 1bae1818')
NOW, OLD = {}, {}
same = []; chg = []
for f in files:
    NOW[f] = open(os.path.join(d, f), encoding='utf-8').read()
    o = show('1bae1818', f)
    if o is None: print(f'  {f}: NOT IN THE REPO at 1bae1818'); faults += 1; OLD[f] = ''; continue
    tok = o.replace('291981f5', 'KIT_COMMIT').replace('540d55cd', 'PLAN_COMMIT') if f in ('config/showcase.json', 'kit/PROGRESS.md') else o
    OLD[f] = tok
    if NOW[f] == o: same.append(f)
    elif NOW[f] == tok: same.append(f + ' (but for the tokens)')
    else: chg.append(f)
print(f'  the same as at 1bae1818: {len(same)}: ' + '; '.join(same))
print(f'  changed: {len(chg)}: ' + '; '.join(chg))
fact('nine files changed and seven are the files of 1bae1818, as the lead says', len(chg) == 9 and len(same) == 7)
CH = []   # (file, line number now, old line or None, new line)
for f in chg:
    A, C = OLD[f].split('\n'), NOW[f].split('\n')
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, A, C, autojunk=False).get_opcodes():
        if tag == 'equal': continue
        for k in range(j1, j2):
            CH.append((f, k + 1, A[i1 + (k - j1)] if tag == 'replace' and i1 + (k - j1) < i2 else None, C[k]))
        if tag == 'delete' or (tag == 'replace' and i2 - i1 > j2 - j1): print(f'  {f}: old lines {i1+1} to {i2} went with no line in their place: READ')
print(f'  lines added or changed since 1bae1818: {len(CH)} (the two token lines not counted: they stand as before)')
by = {}
for f, n, o, c in CH: by.setdefault(f, []).append(str(n) + ('' if o is not None else ' new'))
for f in by: print(f'      {f}: ' + ', '.join(by[f]))

print('\n== b. his words of Dec 2, 2026, 2:03 PM MT, character by character')
src = open(P196 + 'HIS-DEC2-AFTERNOON.txt', encoding='utf-8').read().split('\n')
i3 = [i for i, l in enumerate(src) if re.match(r'3\. Dec 2, 2026, 2:03 PM MT:', l)]
fact('the file holds one head line of message 3, Dec 2, 2026, 2:03 PM MT', len(i3) == 1)
his = src[i3[0] + 1]
fact('the line under it is one passage in double quotation marks', his.startswith('"') and his.endswith('"') and his.count('"') == 2)
his = his[1:-1]
print(f'      message 3, {len(his)} characters: {his}')
print(f'      characters outside plain ASCII in it: {sorted({c for c in his if ord(c) > 126})}')
w = his.split(' ')
runs = {' '.join(w[i:i + 3]) for i in range(len(w) - 2)}
whole = part = bad = other = 0
plan_ = show('5cf695e2', 'PLAN.md')
for f in files:
    for n, l in enumerate(NOW[f].split('\n'), 1):
        raw = l.replace('\\"', '"') if f.endswith('.json') else l
        for q in re.findall(r'"([^"]*)"', raw):
            if not any(r in q for r in runs): continue
            if q == his:
                whole += 1; lab = 'whole, every character the same'
            elif q in his: part += 1; lab = 'a part, every character the same'
            elif q in plan_:
                other += 1; print(f'      {f}:{n}: another passage of his, not message 3, an exact part of PLAN.md at 5cf695e2: {q[:60]}'); continue
            else:
                bad += 1; faults += 1
                k = next((x for x in range(min(len(q), len(his))) if q[x] != his[x]), min(len(q), len(his)))
                lab = f'FAULT: differs at character {k + 1}'
            new = any(f == cf and n == cn for cf, cn, _, _ in CH)
            t203 = 'Dec 2, 2026, 2:03 PM MT' in l or '2:03 PM' in l
            named = 'HIS-DEC2-AFTERNOON.txt' in l
            if f.endswith('.json'): print(f'      {f}:{n}: {lab}; a key of the config: the time and the file stand in the keys beside it (the print of quotes2.py)'); continue
            print(f'      {f}:{n}: {lab}; the time 2:03 PM on the line: {"yes" if t203 else "no"}; the file named on the line: {"yes" if named else "no"}' + ('; a line of KIT-24' if new else ''))
print(f'  passages in double quotation marks that hold three words in a row of message 3: whole {whole}, a part {part}, not exact {bad}; passages of another message of his: {other}')
for f, n in (('AGENTS.md', None), ('kit/06-ASSETS.md', None)):
    ls = [(cn, c) for cf, cn, o, c in CH if cf == f and his in c]
    fact(f'{f}: a line of KIT-24 holds the whole of message 3 in double quotation marks, with the date, the time and the file', len(ls) == 1 and ('"' + his + '"') in ls[0][1] and 'Dec 2, 2026, 2:03 PM MT' in ls[0][1] and 'research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt' in ls[0][1] and 'message 3' in ls[0][1], str([x for x, _ in ls]))

print('\n== c. the lines added or changed since 1bae1818: what is called his')
plan = show('5cf695e2', 'PLAN.md')
aft = open(P196 + 'HIS-DEC2-AFTERNOON.txt', encoding='utf-8').read()
host = open(P196 + 'PARTNER-KIT-CHECK.answer.txt', encoding='utf-8').read()
nq = 0
for f, n, o, c in CH:
    cq = re.findall(r'"([^"]{12,})"', c.replace('\\"', '"') if f.endswith('.json') else c)
    oq = re.findall(r'"([^"]{12,})"', (o or '').replace('\\"', '"') if f.endswith('.json') else (o or ''))
    if f.endswith('.json'): cq = [q for q in cq if not re.match(r'^[A-Za-z]+$', q)]; cq = []  # a json line is a key and its text: no passage of his in the changed keys, see below
    for q in cq:
        if q in oq: continue
        nq += 1
        where = 'message of the afternoon' if q in aft else 'PLAN.md' if q in plan else 'the host words' if q in host else None
        if where is None: faults += 1
        print(f'      {f}:{n}: new passage in double quotation marks: {"exact, " + where if where else "FAULT: found in no record of his words"}: {q[:90]}')
print(f'  new passages in double quotation marks in those lines (the md files): {nq}')
jq = [(f, n, c) for f, n, o, c in CH if f.endswith('.json') and '\\"' in c]
fact('no changed line of the config holds a passage in double quotation marks inside its text', not jq, str([(f, n) for f, n, _ in jq]))
MEND = r"(?i)No paid call is made|paid call here|guard of Partner|supplied by Brandon`|exception to (this line|the two lines)|taken as cleared|a working reading|question of spend|goes through Partner|his to pay|working copy|visitor is (given|pointed)|Partner confirmed it|comes to him once, through Partner|working review page|nothing is bought"
HISM = r"\b[Hh]is words?\b|\b[Yy]our words?\b|\bHIS\b|limit of Brandon's|limit of his\b|word of Brandon's|Brandon said|\b[Hh]e said\b|\b[Hh]e wants\b|Brandon wants|STATED by Brandon"
DENY = r"not a limit of Brandon's|no word of Brandon's and no limit of his|not a limit of his|Partner's reading of (his|your) words|[Hh]is word replaces (it|this)|Partner's reading, .{0,40}of his words|cleared on his word|his words of (Dec 2, 2026, 2:03 PM MT|Nov 27, 2026)|[Hh]is words on it are in|[Hh]is words, said to Partner|[Yy]our words to Partner of Dec 2, 2026, 1:23 PM MT, are in|a working reading on his words of Dec 1, 2026|Your words, Dec 1, 2026, about 10:21 AM MT"
toread = 0
for f, n, o, c in CH:
    olds = set(sents(o or ''))
    for s in sents(c):
        if s in olds: continue                      # a sentence that stood before, untouched
        if not re.search(HISM, s): continue
        rest = re.sub(DENY, '', s)
        if re.search(HISM, rest) and re.search(MEND, s):
            toread += 1; print(f'      READ {f}:{n}: {s.strip()[:520]}')
        else:
            print(f'      ok   {f}:{n}: {s.strip()[:200]}')
print(f'  sentences new or changed that name his words or a limit of his beside words of a mend, and do not deny or point: {toread} (read by hand)')

print('\n== d. the mark to confirm on MO1-1')
pl = plan.split('\n')
h = [i for i, l in enumerate(pl, 1) if l.strip() == '## Open, for Brandon']
nxt = [i for i, l in enumerate(pl, 1) if l.startswith('## ') and h and i > h[0]]
m = [i for i, l in enumerate(pl, 1) if 'The mounts, two older points' in l and 'means the horse' in l]
fact('PLAN.md at 5cf695e2: the line The mounts, two older points says To confirm: that MO1 means the horse, and stands under ## Open, for Brandon', len(h) == 1 and len(m) == 1 and h[0] < m[0] < (nxt[0] if nxt else 10**9), f'head line {h}, the line {m}, next head {nxt[:1]}')
gr = show('5cf695e2', 'game-plan/README.md').split('\n')
gh = [i for i, l in enumerate(gr, 1) if l.strip() == "## Still Brandon's to decide"]; gn = [i for i, l in enumerate(gr, 1) if l.startswith('## ') and gh and i > gh[0]]
gm = [i for i, l in enumerate(gr, 1) if re.search(r'`MO1` means the horse', l)]
fact("game-plan/README.md at 5cf695e2: that MO1 means the horse stands under ## Still Brandon's to decide", len(gh) == 1 and len(gm) == 1 and gh[0] < gm[0] < gn[0], f'head line {gh}, the line {gm}')
K = NOW['kit/10-KICKOFF.md'].split('\n'); PRL = NOW['kit/PROGRESS.md'].split('\n')
def under(L, head):
    a = [i for i, l in enumerate(L) if l.strip() == head]
    if not a: return []
    b = [i for i, l in enumerate(L) if l.startswith('## ') and i > a[0]]
    return [(i + 1, L[i]) for i in range(a[0] + 1, b[0] if b else len(L))]
u = under(K, '## Things only you decide')
k1 = [n for n, l in u if '`PLAN.md` lists under `## Open, for Brandon`' in l and 'The build works from the working picks until you say otherwise.' in l]
k0 = [n for n, l in u if l.strip() == 'Each is open: you have not stated it. None holds the build.']
fact('kit/10-KICKOFF.md, Things only you decide: names that list of PLAN.md, and says the build works from the working picks until you say otherwise; None holds the build', len(k1) == 1 and len(k0) == 1, f'lines {k1} and {k0}')
u = under(PRL, '## For Brandon to decide')
p1 = [n for n, l in u if '`PLAN.md` lists under `## Open, for Brandon`' in l]
p0 = [n for n, l in u if l.strip() == 'Open when the kit was written. None holds the build.']
fact('kit/PROGRESS.md, For Brandon to decide, under Open when the kit was written. None holds the build.: names the same list of PLAN.md', len(p1) == 1 and len(p0) == 1 and p0[0] < p1[0], f'lines {p0} and {p1}')
marks = [(f, n) for f in files for n, l in enumerate(NOW[f].split('\n'), 1) if 'MO1' in l and re.search(r'to confirm', l)]
print('      the mark stands in: ' + '; '.join(f'{f} {n}' for f, n in marks))
ask = [(f, n, l) for f in files for n, l in enumerate(NOW[f].split('\n'), 1) if 'MO1' in l and re.search(r'(?i)\bask(s|ed)?\b', l)]
fact('no line that names MO1 says that anybody is asked', not ask, str([(f, n) for f, n, _ in ask]))
keys = json.load(open(os.path.join(d, 'config/showcase.json'), encoding='utf-8'))
def walk(o):
    if isinstance(o, dict):
        if o.get('key') == 'MO1-1': yield o
        for v in o.values(): yield from walk(v)
    elif isinstance(o, list):
        for v in o: yield from walk(v)
mo = list(walk(keys)); print('      config, the key MO1-1:', json.dumps(mo)[:400])
fact('the mark changed in no file since 1bae1818', not [1 for f, n, o, c in CH if 'MO1' in c or (o and 'MO1' in o)])

print('\n== e. the pointers of the changed lines')
def heads(f): return [(i, l) for i, l in enumerate(NOW[f].split('\n'), 1) if l.startswith('#')]
def has(f, name): return [i for i, l in heads(f) if l.lstrip('#').strip() == name or l.lstrip('#').strip().startswith(name + ' (')]   # the template's heading is Music and sounds (projects with audio)
for f, name in (('AGENTS.md', 'The live address'), ('AGENTS.md', 'Who decides and who is asked'), ('AGENTS.md', 'Showing the work'), ('AGENTS.md', 'Stop conditions'), ('AGENTS.md', 'Assets'), ('kit/06-ASSETS.md', 'Music and sounds'), ('kit/06-ASSETS.md', 'Rules'), ('kit/08-BUILD-ORDER.md', 'The play reviews')):
    fact(f'{f} has the heading {name}', len(has(f, name)) == 1, str(has(f, name)))
A = NOW['AGENTS.md'].split('\n')
w3 = [i for i, l in enumerate(A, 1) if l.startswith('3. ') and 'spend' in l and 'Partner' in l and has('AGENTS.md', 'Who decides and who is asked') and i > has('AGENTS.md', 'Who decides and who is asked')[0] and i < has('AGENTS.md', 'The live address')[0]]
fact('AGENTS.md, Who decides and who is asked, 3 is the point that sends a question of a spend to Partner in one line', len(w3) == 1, str(w3) + ' ' + (A[w3[0] - 1][:160] if w3 else ''))
s4 = [i for i, l in enumerate(A, 1) if l.startswith('4. A true blocker') and 'No paid call is made while a push is failing.' in l]
fact('AGENTS.md, Stop conditions, 4 is the blocker point that holds the sentence on a paid call', len(s4) == 1, str(s4))
a6 = NOW['kit/06-ASSETS.md'].split('\n'); p7 = [i for i, l in enumerate(a6, 1) if re.match(r'\s+7\. Each file gets a row in `ASSETS.md`', l)]
fact('kit/06-ASSETS.md, Music and sounds, point 7 is the point on the row of ASSETS.md', len(p7) == 1 and has('kit/06-ASSETS.md', 'Music and sounds')[0] < p7[0], str(p7))
r2 = [i for i, l in enumerate(a6, 1) if 'The music Brandon supplies is the exception to the two lines above' in l]
fact('kit/06-ASSETS.md: the two lines above the new bullet are the two licence lines of Rules', len(r2) == 1 and 'licen' in a6[r2[0] - 2].lower() and 'licen' in a6[r2[0] - 3].lower() and has('kit/06-ASSETS.md', 'Rules')[0] < r2[0], f'{r2}: ' + ' // '.join(x[:110] for x in a6[r2[0] - 3:r2[0] - 1]) if r2 else '')
o8 = NOW['kit/08-BUILD-ORDER.md'].split('\n'); s14 = [i for i, l in enumerate(o8, 1) if l.startswith('14. The host of the live address')]
ph0 = [i for i, l in enumerate(o8, 1) if re.match(r'#+ Phase 0', l)]; ph1 = [i for i, l in enumerate(o8, 1) if re.match(r'#+ Phase 1', l)]
fact('kit/08-BUILD-ORDER.md, Phase 0, step 14 is the step on the host', len(s14) == 1 and ph0 and ph1 and ph0[0] < s14[0] < ph1[0], f'{s14}, Phase 0 at {ph0[:1]}, Phase 1 at {ph1[:1]}')
m5 = NOW['kit/05-ARCHITECTURE.md'].split('\n'); la = [i for i, l in enumerate(m5, 1) if l.startswith('- Live address:')]; pr = [i for i, l in enumerate(m5, 1) if 'A working copy for his play is no proof here' in l]
fact('kit/05-ARCHITECTURE.md: Live address, above is the bullet Live address, and it stands above the line that points to it', len(la) == 1 and len(pr) == 1 and la[0] < pr[0], f'{la} {pr}')
fact('config: hosting.workingCopy is named by reviews.noAddressYet and hosting.note and is a key', 'workingCopy' in keys['hosting'] and 'hosting.workingCopy' in keys['reviews']['noAddressYet'] and 'workingCopy' in keys['hosting']['note'])
print(f'      config hosting.workingCopy, its keys: {list(keys["hosting"]["workingCopy"].keys())}')
print(f'\nfaults counted by the script: {faults}')
