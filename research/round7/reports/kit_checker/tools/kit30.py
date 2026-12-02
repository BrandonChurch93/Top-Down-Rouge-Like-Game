#!/usr/bin/env python3
# kit30.py <dir> <dir before>: the tests of rulings KIT-28 and KIT-30 (CHECK-5), each place as KIT-30 words it. <dir before> holds the 16 files as CHECK-4 read them (run 13).
#  R1 AGENTS.md 5, R2 kit/PROGRESS.md 12, R3 config kit.sharedRulesNote, O1 and O2 kit/08-BUILD-ORDER.md 59 and 81: each exact;
#  nothing else differs; json; 1503 leaves; tokens; the note exists; the first words of the two cut pieces stand twice each, in step 2.
# It reads only <dir>, <dir before>, and whether lead/mail/p196/PARTNER-FACTS-PARAGRAPH.note.txt exists. It opens no file of
# kit/shared/ or of studio-workflow, and it holds of the paragraph only its first four words and of the sentence only its first three and the colon, as the rulings give them.
import sys, os, json, difflib, hashlib, re
d, b = sys.argv[1], sys.argv[2]
P196 = '/home/user/workspace/dk_decisions/round7/lead/mail/p196/'
files = ['AGENTS.md', 'config/showcase.json'] + ['kit/' + f for f in sorted(os.listdir(d + '/kit')) if f.endswith(('.md', '.json'))] + ['kit/addenda/README.md']
CH = ['AGENTS.md', 'kit/PROGRESS.md', 'config/showcase.json', 'kit/08-BUILD-ORDER.md']
rd = lambda r, f: open(os.path.join(r, f), encoding='utf-8').read()
faults = 0
def fact(name, ok, extra=''):
    global faults
    print(f'  FACT {name}: {"ok" if ok else "FAULT"} {extra}')
    if not ok: faults += 1
def diffl(L0, L1):
    return [(t, list(range(a + 1, c + 1)), list(range(e + 1, f + 1))) for t, a, c, e, f in difflib.SequenceMatcher(None, L0, L1, autojunk=False).get_opcodes() if t != 'equal']
def ins(l0, l1):
    return [(t, l0[a:c], l1[e:f]) for t, a, c, e, f in difflib.SequenceMatcher(None, l0, l1, autojunk=False).get_opcodes() if t != 'equal']
L0 = {f: rd(b, f).split('\n') for f in files}; L1 = {f: rd(d, f).split('\n') for f in files}
FOUR = 'What his account showed'; THREE = 'Why he upgraded:'

print('== R1. AGENTS.md line 5')
R1 = "One paragraph and one sentence of `PERPLEXITY-FACTS.md` are left out of that copy and of every later one, because this repo is public: `kit/08-BUILD-ORDER.md`, Phase 0, step 2."
o, n = L0['AGENTS.md'][4], L1['AGENTS.md'][4]
after = 'does not hold the start.'
fact('the old line holds the words does not hold the start. once', o.count(after) == 1)
fact('the sentence of the ruling follows them, exactly', after + ' ' + R1 in n)
fact('the rest of line 5 is as before (one sentence inserted, nothing else)', o.count(after) == 1 and o.replace(after, after + ' ' + R1) == n, str(ins(o, n))[:400])
dA = diffl(L0['AGENTS.md'], L1['AGENTS.md']); print('      AGENTS.md against CHECK-4:', dA)
fact('AGENTS.md: line 5 differs and no other; as many lines as before', dA == [('replace', [5], [5])] and len(L0['AGENTS.md']) == len(L1['AGENTS.md']))

print('== R2. kit/PROGRESS.md line 12')
R2 = "- Shared rules: `kit/shared/` copied from `studio-workflow` at commit: 7921650 (the copy laid with the kit, less one paragraph and one sentence of `PERPLEXITY-FACTS.md` that were cut on Partner's word of Dec 2, 2026, 4:02 PM MT and 4:15 PM MT, because this repo is public; Phase 0 copies again, leaves both out as well and writes the commit here: `kit/08-BUILD-ORDER.md`, Phase 0, step 2)"
fact('line 12 is exactly the line of the ruling', L1['kit/PROGRESS.md'][11] == R2)
dP = diffl(L0['kit/PROGRESS.md'], L1['kit/PROGRESS.md']); print('      kit/PROGRESS.md against CHECK-4:', dP)
fact('kit/PROGRESS.md: line 12 differs and no other; as many lines as before', dP == [('replace', [12], [12])] and len(L0['kit/PROGRESS.md']) == len(L1['kit/PROGRESS.md']))

print('== R3. config/showcase.json, kit.sharedRulesNote')
R3 = "kit/shared/ is the copy of studio-workflow at that commit but for one paragraph and one sentence of PERPLEXITY-FACTS.md, under Vercel plan, cut on Partner's word of Dec 2, 2026, 4:02 PM MT and 4:15 PM MT, because this repo is public. The fresh copy of Phase 0 leaves both out as well: kit/08-BUILD-ORDER.md, Phase 0, step 2."
try:
    c0, c1 = json.loads(rd(b, 'config/showcase.json')), json.loads(rd(d, 'config/showcase.json')); fact('config/showcase.json parses', True)
except Exception as e:
    c0 = c1 = None; fact('config/showcase.json parses', False, str(e))
if c1:
    fact('kit.sharedRulesNote holds exactly the value of the ruling', c1['kit'].get('sharedRulesNote') == R3)
    ks = list(c1['kit'].keys())
    fact('the key stands right after sharedRulesCommit', 'sharedRulesNote' in ks and ks[ks.index('sharedRulesNote') - 1] == 'sharedRulesCommit', str(ks))
    fact('kit.sharedRulesCommit is 7921650, as before', c1['kit']['sharedRulesCommit'] == '7921650' == c0['kit']['sharedRulesCommit'])
    def flat(o, p=''):
        if isinstance(o, dict):
            for k, v in o.items(): yield from flat(v, p + '.' + k if p else k)
        elif isinstance(o, list):
            for i, v in enumerate(o): yield from flat(v, f'{p}[{i}]')
        else: yield p, o
    F0, F1 = dict(flat(c0)), dict(flat(c1))
    ch = sorted(k for k in F1 if k in F0 and F0[k] != F1[k]); ad = sorted(set(F1) - set(F0)); rm = sorted(set(F0) - set(F1))
    fact('the config holds 1503 leaves: one key added, none removed, none changed', len(F1) == 1503 and ad == ['kit.sharedRulesNote'] and not rm and not ch, f'leaves {len(F1)} (before {len(F0)}); added {ad}; removed {rm}; changed {ch}')
    c2 = json.loads(rd(d, 'config/showcase.json')); c2['kit'].pop('sharedRulesNote', None)
    fact('with that key taken out the config equals the config of CHECK-4, keys in the same order', json.dumps(c2) == json.dumps(c0))
    fact('the config has its 172 keys of the approved set, as before', len(c1['keys']) == 172 and c1['keys'] == c0['keys'])
dC = diffl(L0['config/showcase.json'], L1['config/showcase.json']); print('      config/showcase.json against CHECK-4:', dC)
fact('the config: one line added and no other differs', len(dC) == 1 and dC[0][0] == 'insert' and len(dC[0][2]) == 1 and len(L1['config/showcase.json']) == len(L0['config/showcase.json']) + 1, f'line {dC[0][2] if dC else None}')
if dC and dC[0][2]: fact('the added line is the key and its value, nothing else', L1['config/showcase.json'][dC[0][2][0] - 1].strip() == '"sharedRulesNote": ' + json.dumps(R3, ensure_ascii=False) + ',')

print('== O1. kit/08-BUILD-ORDER.md line 59, step 2 of Phase 0')
O1 = "Two things stay out of the copy, because this repo is public and studio-workflow is private. Both are in `PERPLEXITY-FACTS.md`, under the heading that begins `## Vercel plan`, and both hold figures of Brandon's own account: the paragraph that begins `What his account showed`, with the blank line after it, and the sentence that begins `Why he upgraded:`, to its full stop, with the space before it. If the file you fetch still has either, cut it before you commit, write `less the account lines` beside the commit in `kit/PROGRESS.md`, and prove it: `grep -c -e 'What his account showed' -e 'Why he upgraded:' kit/shared/PERPLEXITY-FACTS.md` prints 0. No figure of either goes into a file of this repo, a log, a status or a commit message. Both stood in one earlier commit of this repo; whether that history is rewritten is Brandon's to decide and Partner asks him, so do nothing about it (`AGENTS.md`, Git). These are Partner's rulings of Dec 2, 2026, 4:02 PM MT and 4:15 PM MT, not words of Brandon's: `research/round7/lead/mail/p196/PARTNER-FACTS-PARAGRAPH.note.txt`."
B8 = 'kit/08-BUILD-ORDER.md'; o, n = L0[B8][58], L1[B8][58]
fact('the old line 59 is step 2 (it begins 2. Copy)', o.startswith('2. Copy `HOUSE-RULES.md`'))
fact('line 59 is the old line, its three sentences, and after them exactly the text of the ruling', n == o + ' ' + O1)
print('== O2. kit/08-BUILD-ORDER.md line 81, the gate of Phase 0')
oa, ob = '`kit/shared/` copied with its commit;', '`kit/shared/` copied with its commit, the account lines left out;'
o, n = L0[B8][80], L1[B8][80]
fact('the old line 81 is the gate and holds the old words once', o.startswith('Gate: ') and o.count(oa) == 1)
fact('line 81 is the old line with those words replaced as ruled, nothing else', o.count(oa) == 1 and o.replace(oa, ob) == n, str(ins(o, n))[:300])
d8 = diffl(L0[B8], L1[B8]); print('      kit/08-BUILD-ORDER.md against CHECK-4:', d8)
fact('kit/08-BUILD-ORDER.md: lines 59 and 81 differ and no other; as many lines as before', d8 == [('replace', [59], [59]), ('replace', [81], [81])] and len(L0[B8]) == len(L1[B8]))

print('== E. the rest')
same = [f for f in files if f not in CH and hashlib.sha256(open(os.path.join(d, f), 'rb').read()).hexdigest() == hashlib.sha256(open(os.path.join(b, f), 'rb').read()).hexdigest()]
fact('the other 12 files are byte for byte the files of CHECK-4 (sha256)', len(same) == 12, f'{len(same)} of 12')
try: json.loads(rd(d, 'kit/CLOCK.json')); fact('kit/CLOCK.json parses', True)
except Exception as e: fact('kit/CLOCK.json parses', False, str(e))
tok = {t: {f: rd(d, f).count(t) for f in files if rd(d, f).count(t)} for t in ('KIT_COMMIT', 'PLAN_COMMIT')}
fact('KIT_COMMIT once in the config and once in kit/PROGRESS.md; PLAN_COMMIT once, in the config', tok == {'KIT_COMMIT': {'config/showcase.json': 1, 'kit/PROGRESS.md': 1}, 'PLAN_COMMIT': {'config/showcase.json': 1}}, str(tok))
p = P196 + 'PARTNER-FACTS-PARAGRAPH.note.txt'
fact('the note exists on this machine at lead/mail/p196/PARTNER-FACTS-PARAGRAPH.note.txt', os.path.isfile(p), f'{os.path.getsize(p) if os.path.isfile(p) else 0} bytes (size alone; the script does not open it)')
n = {f: rd(d, f).count('PARTNER-FACTS-PARAGRAPH.note.txt') for f in files}
fact('the note is cited once in the 16 files, in kit/08-BUILD-ORDER.md', {f: v for f, v in n.items() if v} == {B8: 1}, str({f: v for f, v in n.items() if v}))
w = {f: [i + 1 for i, l in enumerate(L1[f]) for _ in range(l.count(FOUR))] for f in files}; w = {f: v for f, v in w.items() if v}
fact('the first four words of the paragraph stand twice in the 16 files, both in kit/08-BUILD-ORDER.md line 59', w == {B8: [59, 59]}, str(w))
w0 = sum(rd(b, f).count(FOUR) for f in files)
fact('they stood nowhere in the files of CHECK-4', w0 == 0, str(w0))
w = {f: [i + 1 for i, l in enumerate(L1[f]) for _ in range(l.count(THREE))] for f in files}; w = {f: v for f, v in w.items() if v}
fact('the first three words and the colon of the sentence stand twice in the 16 files, both in kit/08-BUILD-ORDER.md line 59', w == {B8: [59, 59]}, str(w))
fact('they stood nowhere in the files of CHECK-4', sum(rd(b, f).count(THREE) for f in files) == 0)
old28 = ['One paragraph of `PERPLEXITY-FACTS.md` is left out', 'less one paragraph of `PERPLEXITY-FACTS.md` that was cut', 'but for one paragraph of PERPLEXITY-FACTS.md', 'One paragraph stays out of the copy', 'less the account paragraph', 'the account paragraph left out', 'leaves it out as well', 'leaves that paragraph out as well']
left = {x: [f for f in files if x in rd(d, f)] for x in old28}; left = {x: v for x, v in left.items() if v}
fact('no wording of KIT-28 that KIT-30 replaced is left in the 16 files', not left, str(left))
q0 = {f: sorted(re.findall(r'"[^"\n]+"', rd(b, f))) for f in CH if f.endswith('.md')}; q1 = {f: sorted(re.findall(r'"[^"\n]+"', rd(d, f))) for f in CH if f.endswith('.md')}
fact('no passage in double quotation marks is new or gone in the three changed md files', q0 == q1)
heads = [l for l in L1['AGENTS.md'] if l.strip() == '## Git']
fact('AGENTS.md has the heading Git that step 2 points to', len(heads) == 1)
fact('step 2 of Phase 0 is the line the three pointers name (line 59 begins 2. and Phase 0 is the nearest heading above)', L1[B8][58].startswith('2. ') and [l for l in L1[B8][:58] if l.startswith('#')][-1].lstrip('# ').startswith('Phase 0'), [l for l in L1[B8][:58] if l.startswith('#')][-1])
print('== the added sentences, to read: who is named, and what is called his')
for s in [R1] + re.split(r'(?<=[.]) (?=[A-Z])', R3) + re.split(r'(?<=[.]) (?=[A-Z])', O1): print('      ' + s)
print(f'\nfaults counted by the script: {faults}')
