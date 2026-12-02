#!/usr/bin/env python3
# kit26.py <dir> <dir before>: the tests of ruling KIT-26 (CHECK-4). <dir before> holds the 16 files as CHECK-3 read them (run 12).
#  A. AGENTS.md, the bullet No other host: its first sentence exactly as ruled, the rest of the bullet as before.
#  B. AGENTS.md, the bullet Review page: the two old sentences replaced by the three ruled, the rest as before;
#     config hosting.note: its last sentence as ruled, the rest as before.
#  D. AGENTS.md, the bullet The private working copy: the cite of PARTNER-KM-1.answer.txt added once after 3:40 PM MT, nothing else;
#     the file exists on this machine.
#  E. nothing else differs: AGENTS.md and the config line by line, the other 14 files byte for byte; json; tokens; labels.
# Reads only: <dir>, <dir before>, and whether lead/mail/p196/PARTNER-KM-1.answer.txt exists.
import sys, os, json, difflib, hashlib, re
d, b = sys.argv[1], sys.argv[2]
P196 = '/home/user/workspace/dk_decisions/round7/lead/mail/p196/'
files = ['AGENTS.md', 'config/showcase.json'] + ['kit/' + f for f in sorted(os.listdir(d + '/kit')) if f.endswith(('.md', '.json'))] + ['kit/addenda/README.md']
rd = lambda r, f: open(os.path.join(r, f), encoding='utf-8').read()
faults = 0
def fact(name, ok, extra=''):
    global faults
    print(f'  FACT {name}: {"ok" if ok else "FAULT"} {extra}')
    if not ok: faults += 1
def only(old, new, a, z):
    """new == old with a replaced once by z"""
    return old.count(a) == 1 and old.replace(a, z) == new
A0, A1 = rd(b, 'AGENTS.md').split('\n'), rd(d, 'AGENTS.md').split('\n')
C0, C1 = rd(b, 'config/showcase.json').split('\n'), rd(d, 'config/showcase.json').split('\n')
def line(L, start):
    n = [i for i, l in enumerate(L) if l.startswith(start)]
    return (n[0], L[n[0]]) if len(n) == 1 else (None, '')

print('== A. AGENTS.md, the bullet No other host')
oldA = "No other host stands in for it in anything a visitor is given, and no link of the game points to an address of Perplexity (his words, above)."
newA = "No other host stands in for it in anything a visitor is given (Partner's reading, in the next sentence), and no link of the game points to an address of Perplexity (his words, above)."
i0, l0 = line(A0, '- No other host stands in for it'); i1, l1 = line(A1, '- No other host stands in for it')
fact(f'the bullet stands once, at the same line ({i1 + 1 if i1 is not None else None})', i0 is not None and i0 == i1)
fact('its first sentence is exactly the sentence of the ruling', l1.startswith('- ' + newA + ' '))
fact('the rest of the bullet is as before', only(l0, l1, oldA, newA))
fact('the old first sentence stands in no line of AGENTS.md', not any(oldA in l for l in A1))
print('      the sentence after it:', l1[len('- ' + newA) + 1:][:120])

print('== B. AGENTS.md, the bullet Review page')
oldB = "Until his Vercel project exists it is on the private working copy (The live address, below), and its address is given in a status only. After that it is on his Vercel, unless keeping it private there would cost anything: then it lives on the private working copy and nothing is bought (Partner, Dec 2, 2026, 3:32 PM MT)."
newB = "Until his Vercel project exists it is published as the working copy of the game is: from this chat, private to his organization, with its address given in a status only and written in no file of the repo (The live address, below). It is published so from Phase 0 on, whether or not a copy of the game is up; that is the reading of Project Planner. After that it is on his Vercel, unless keeping it private there would cost anything: then it stays as it was, published privately from this chat, and nothing is bought (Partner, Dec 2, 2026, 3:32 PM MT)."
i0, l0 = line(A0, '- Review page: there are two.'); i1, l1 = line(A1, '- Review page: there are two.')
fact(f'the bullet stands once, at the same line ({i1 + 1 if i1 is not None else None})', i0 is not None and i0 == i1)
fact('the three sentences of the ruling stand in it, exactly', l1.count(newB) == 1)
fact('the rest of the bullet is as before (the two old sentences replaced, nothing else)', only(l0, l1, oldB, newB))
fact('the sentence on hosting.workingReviewPage follows them', newB + ' `hosting.workingReviewPage` in the config holds an address only when that page is on his Vercel.' in l1)
fact('no line of AGENTS.md still says on the private working copy of the page', not any('it is on the private working copy' in l or 'it lives on the private working copy' in l for l in A1))
print('== B. config, hosting.note')
oldN = "workingReviewPage holds an address only when that page is on his Vercel: until his Vercel project exists the page is on the private working copy, and it stays there if keeping it private on his Vercel would cost anything; nothing is bought."
newN = "workingReviewPage holds an address only when that page is on his Vercel: until his Vercel project exists the page is published privately from the build chat, as the working copy of the game is and from Phase 0 on, and it stays so if keeping it private on his Vercel would cost anything; nothing is bought."
try:
    c0, c1 = json.loads('\n'.join(C0)), json.loads('\n'.join(C1)); fact('config/showcase.json parses', True)
except Exception as e:
    c0 = c1 = None; fact('config/showcase.json parses', False, str(e))
if c1:
    n0, n1 = c0['hosting']['note'], c1['hosting']['note']
    fact('hosting.note ends with the sentence of the ruling, exactly', n1.endswith(' ' + newN))
    fact('the rest of hosting.note is as before', only(n0, n1, oldN, newN))
    def flat(o, p=''):
        if isinstance(o, dict):
            for k, v in o.items(): yield from flat(v, p + '.' + k if p else k)
        elif isinstance(o, list):
            for i, v in enumerate(o): yield from flat(v, f'{p}[{i}]')
        else: yield p, o
    F0, F1 = dict(flat(c0)), dict(flat(c1))
    ch = sorted(k for k in F1 if k in F0 and F0[k] != F1[k]); ad = sorted(set(F1) - set(F0)); rm = sorted(set(F0) - set(F1))
    fact('the leaves of the config that changed are hosting.note alone', ch == ['hosting.note'] and not ad and not rm, f'changed {ch} added {ad} removed {rm}; leaves {len(F1)}')
    fact('hosting.workingCopy is as before (7 keys)', c0['hosting']['workingCopy'] == c1['hosting']['workingCopy'] and len(c1['hosting']['workingCopy']) == 7)
    fact('hosting.liveAddress and hosting.workingReviewPage hold no address', c1['hosting']['liveAddress'] is None and c1['hosting']['workingReviewPage'] is None)
    fact('the config has its 172 keys, as before', len(c1['keys']) == 172 and c1['keys'] == c0['keys'])

print('== D. AGENTS.md, the bullet The private working copy')
cite = '`research/round7/lead/mail/p196/PARTNER-KM-1.answer.txt`'
i0, l0 = line(A0, '- The private working copy, for his play'); i1, l1 = line(A1, '- The private working copy, for his play')
fact(f'the bullet stands once, at the same line ({i1 + 1 if i1 is not None else None})', i0 is not None and i0 == i1)
at = 'which Partner let stand on Dec 2, 2026, 3:40 PM MT'
fact('the cite follows the words which Partner let stand on Dec 2, 2026, 3:40 PM MT, in code marks and in brackets', at + ' (' + cite + ')' in l1)
fact('the rest of the bullet is as before (the cite added, nothing else)', only(l0, l1, at, at + ' (' + cite + ')'))
sm = difflib.SequenceMatcher(None, l0, l1, autojunk=False)
print('      what differs in the bullet:', [(t, l0[a:c], l1[e:f]) for t, a, c, e, f in sm.get_opcodes() if t != 'equal'])
n = {f: rd(d, f).count('PARTNER-KM-1.answer.txt') for f in files}
fact('PARTNER-KM-1.answer.txt is named once in the 16 files, in AGENTS.md', sum(n.values()) == 1 and n['AGENTS.md'] == 1, str({f: v for f, v in n.items() if v}))
p = P196 + 'PARTNER-KM-1.answer.txt'
fact('the file exists on this machine at lead/mail/p196/PARTNER-KM-1.answer.txt', os.path.isfile(p), f'{os.path.getsize(p) if os.path.isfile(p) else 0} bytes')
fact('the sentence The working copy of the game is taken down when the Vercel address exists stands in AGENTS.md and in hosting.workingCopy',
     sum('The working copy of the game is taken down when the Vercel address exists.' in l for l in A1) == 1 and c1 is not None and 'The working copy of the game is taken down when the Vercel address exists.' in json.dumps(c1['hosting']['workingCopy']))

print('== E. nothing else differs from the files of CHECK-3')
def diffl(L0, L1):
    out = []
    for t, a, c, e, f in difflib.SequenceMatcher(None, L0, L1, autojunk=False).get_opcodes():
        if t != 'equal': out.append((t, list(range(a + 1, c + 1)), list(range(e + 1, f + 1))))
    return out
dA, dC = diffl(A0, A1), diffl(C0, C1)
print('      AGENTS.md:', dA); print('      config/showcase.json:', dC)
chA = sorted(n for t, _, new in dA for n in new); chC = sorted(n for t, _, new in dC for n in new)
fact('AGENTS.md has as many lines as before, and three lines differ: the three bullets', len(A0) == len(A1) and all(t == 'replace' for t, _, _ in dA) and len(chA) == 3 and all(A1[n - 1].startswith(('- Review page: there are two.', '- No other host stands in for it', '- The private working copy, for his play')) for n in chA), f'lines {chA}')
fact('the config has as many lines as before, and one line differs: hosting.note', len(C0) == len(C1) and all(t == 'replace' for t, _, _ in dC) and len(chC) == 1 and C1[chC[0] - 1].lstrip().startswith('"note": "No host is linked'), f'lines {chC}')
same = [f for f in files if f not in ('AGENTS.md', 'config/showcase.json') and hashlib.sha256(open(os.path.join(d, f), 'rb').read()).hexdigest() == hashlib.sha256(open(os.path.join(b, f), 'rb').read()).hexdigest()]
fact('the other 14 files are byte for byte as in CHECK-3 (sha256)', len(same) == 14, f'{len(same)} of 14')
try: json.loads(rd(d, 'kit/CLOCK.json')); fact('kit/CLOCK.json parses', True)
except Exception as e: fact('kit/CLOCK.json parses', False, str(e))
tok = {t: {f: rd(d, f).count(t) for f in files if rd(d, f).count(t)} for t in ('KIT_COMMIT', 'PLAN_COMMIT')}
fact('KIT_COMMIT once in the config and once in kit/PROGRESS.md; PLAN_COMMIT once, in the config', tok == {'KIT_COMMIT': {'config/showcase.json': 1, 'kit/PROGRESS.md': 1}, 'PLAN_COMMIT': {'config/showcase.json': 1}}, str(tok))
q0 = set(re.findall(r'"[^"]+"', '\n'.join(A0))); q1 = set(re.findall(r'"[^"]+"', '\n'.join(A1)))
fact('no passage in double quotation marks is new or gone in AGENTS.md', q0 == q1, f'{len(q1)} passages')
print('== the changed sentences, to read: who is named')
for s in (newA, newB, newN):
    for x in re.split(r'(?<=[.;]) (?=[A-Z`])', s): print('      ' + x)
bad = [x for s in (l1 for _, l1 in [line(A1, '- Review page: there are two.')]) for x in re.findall(r"[^.]*\b(Brandon's (word|limit|reading)|his (word|limit))\b[^.]*\.", s)]
fact('the label of the reading from Phase 0 on names Project Planner', 'It is published so from Phase 0 on, whether or not a copy of the game is up; that is the reading of Project Planner.' in line(A1, '- Review page: there are two.')[1])
print(f'\nfaults counted by the script: {faults}')
