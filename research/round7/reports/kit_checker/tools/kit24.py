#!/usr/bin/env python3
# kit24.py <dir> <dir before>: CHECK-3, the tests of ruling KIT-24 (Partner's second check of the kit, mends M1 to M6).
# Reads only: <dir> and <dir before> (AGENTS.md, kit/, config/), the project repo at 1bae1818 (git show), and the two mail files
# of Dec 2, 2026 (HIS-DEC2-AFTERNOON.txt, PARTNER-KIT-CHECK-2.answer.txt). It prints sentences to read by hand and counts what a pattern can decide.
import re, sys, os, json, subprocess
d, before = sys.argv[1], sys.argv[2]
P196 = '/home/user/workspace/dk_decisions/round7/lead/mail/p196/'
REPO = '/tmp/dk_integrate'; AT = '1bae1818'
files = ['AGENTS.md', 'config/showcase.json'] + ['kit/' + f for f in sorted(os.listdir(d + '/kit')) if f.endswith(('.md', '.json'))] + ['kit/addenda/README.md']
L = {f: open(os.path.join(d, f), encoding='utf-8').read().split('\n') for f in files}
B = {f: open(os.path.join(before, f), encoding='utf-8').read().split('\n') for f in files}
cfg = json.load(open(os.path.join(d, 'config/showcase.json'), encoding='utf-8'))
faults = 0
def short(f): return f.replace('kit/', '').replace('.md', '').replace('config/showcase.json', 'config')
def sents(l): return re.split(r'(?<=[.:;]) (?=[A-Z`"\[(])', l)
def find(pat, ex=None, fs=None):
    out = []
    for f in (fs or files):
        for i, l in enumerate(L[f], 1):
            for s in sents(l):
                if re.search(pat, s) and not (ex and re.search(ex, s)): out.append((f, i, s.strip()))
    return out
def where(hits):
    by = {}
    for f, i, _ in hits: by.setdefault(short(f), []).append(i)
    return '; '.join(f'{k} {",".join(str(x) for x in sorted(set(v)))}' for k, v in by.items()) or 'nowhere'
def old(name, pat, ex=None):
    global faults
    h = find(pat, ex); print(f'  OLD {name}: {len(h)} sentence(s)')
    for f, i, s in h: faults += 1; print(f'      FAULT {f}:{i}: {s[:400]}')
def new(name, pat, must=()):
    global faults
    h = find(pat); print(f'  NEW {name}: in {where(h)}')
    have = {f for f, _, _ in h}
    for m in must:
        if m not in have: faults += 1; print(f'      FAULT {m}: does not say it')
    return h
def fact(name, ok, extra=''):
    global faults
    print(f'  FACT {name}: {"ok" if ok else "FAULT"} {extra}')
    if not ok: faults += 1
def read(name, pat, ex=None, w=420):
    h = find(pat, ex); print(f'  READ {name}: {len(h)} sentence(s), in {where(h)}')
    for f, i, s in h: print(f'      {f}:{i}: {s[:w]}')
    return h
def head(t): print('\n== ' + t)
A, C, K10, PR, O8, G9, M5, A6, S1 = 'AGENTS.md', 'config/showcase.json', 'kit/10-KICKOFF.md', 'kit/PROGRESS.md', 'kit/08-BUILD-ORDER.md', 'kit/09-QA-GAUNTLET.md', 'kit/05-ARCHITECTURE.md', 'kit/06-ASSETS.md', 'kit/01-BRIEF.md'

head('0. the lines that changed since the files as they stood before KIT-24')
import difflib
for f in files:
    sm = difflib.SequenceMatcher(None, B[f], L[f], autojunk=False); ch = []
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == 'replace': ch.append(f'{j1+1}' + (f' to {j2}' if j2 - j1 > 1 else '') + ' changed' + (f' ({i2-i1} lines became {j2-j1})' if i2 - i1 != j2 - j1 else ''))
        elif tag == 'insert': ch.append(f'{j1+1}' + (f' to {j2}' if j2 - j1 > 1 else '') + ' added')
        elif tag == 'delete': ch.append(f'old {i1+1}' + (f' to {i2}' if i2 - i1 > 1 else '') + ' removed')
    print(f'  {f}: {len(B[f])} -> {len(L[f])} lines; ' + ('; '.join(ch) if ch else 'unchanged'))

head('1a. old sentences that must be gone')
old('asked of Brandon first', r'(?i)asked of Brandon first')
old('asked of him first', r'(?i)asked of him first')
old('asked to confirm', r'(?i)asked to confirm')
old('No other host stands in for it, without the words on a visitor', r'(?i)no other host stands in for it', r'(?i)no other host stands in for it in anything a visitor is given')
old('his play at a review said to be impossible without the address, flatly', r'(?i)he can play when the address exists\.?$', r'(?i)working copy')
read('every sentence that holds screenshots and a short clip', r'(?i)screenshots and a short clip')

head('M1. no paid call while a push is failing')
h = new('Partner\'s sentence, word for word', r'No paid call is made while a push is failing\.', (A, C, O8))
for f, i, s in h:
    l = L[f][i - 1]
    for name, pat in [('a paid call here is an ElevenLabs call', r'(?i)paid call here is an ElevenLabs call'), ('the spend he budgets', r'(?i)spend he budgets'),
                      ('generated pictures and clips go on', r'(?i)generated pictures and clips go on while (a|the) push fails'),
                      ('kept on the build machine and pushed when the push returns', r'(?i)kept on the build machine and pushed when the push returns'),
                      ('a guard of Partner, not a limit of Brandon\'s', r"(?i)guard of Partner( \([^)]{0,160}\))?, not a limit of Brandon's"),
                      ('it follows the sentence that a status says the push fails', r'(?i)says that the push fails\. No paid call')]:
        if f == C and name.startswith('it follows'):
            print(f'  NOTE {f}:{i} the note of the config never held the sentence on a status (not before KIT-24 either); there the sentence follows the stop sentence: ' + ('ok' if re.search(r'Stop conditions, 4\. No paid call', l) else 'READ')); continue
        fact(f'{f}:{i} {name}', bool(re.search(pat, l)))
read('every sentence that says what a paid call is', r'(?i)paid call')

head('M2. the music he supplies is the exception to the licence line')
h = new('supplied by Brandon as the source', r'`supplied by Brandon`', (A, A6))
for f in (A, A6):
    t = ' '.join(l for l in L[f] if 'supplied by Brandon' in l)
    for name, pat in [('taken as cleared on his word', r'(?i)cleared on his word'), ('rule 16', r'rule 16'),
                      ('his words of 2:03 PM MT, exact', r'"I\'ll be supplying royalty, free music that is completely allowed for this product"'),
                      ('Dec 2, 2026, 2:03 PM MT on the line', r'Dec 2, 2026, 2:03 PM MT'),
                      ('never held back by If unclear, do not use it', r'(?i)never held back by [^.]{0,60}If unclear, do not use it'),
                      ('no licence question is raised about it', r'(?i)no licen[cs]e question is raised')]:
        fact(f'{f} {name}', bool(re.search(pat, t)))
t6 = ' '.join(l for l in L[A6] if 'supplied by Brandon' in l)
fact('06: no URL and no licence text is asked for it', bool(re.search(r'(?i)no URL and no licen[cs]e text is asked', t6)))
read('the licence lines and every sentence on If unclear', r'(?i)If unclear, do not use it|before it is used')

head('M3. the block: Notes of the opening prompt; lines 21 to 32 of kit/10-KICKOFF.md against the file at 1bae1818')
three = 'The build chat decides what the kit and the plan settle. It asks Brandon only for what only he can give, and what would change the game comes to him once, through Partner. The route is in AGENTS.md, Who decides and who is asked.'
oldk = subprocess.run(['git', '-C', REPO, 'show', f'{AT}:kit/10-KICKOFF.md'], capture_output=True, text=True).stdout.split('\n')
fact('the three sentences stand exactly, in line 32', three in L[K10][31])
m = re.search(r'The build chat decides what the kit and the plan settle.*?Who decides and who is asked\.', oldk[31])
fact('the old sentence is found in line 32 at 1bae1818', bool(m))
if m:
    fact('line 32 is the line at 1bae1818 with that sentence replaced by the three, and nothing else', oldk[31].replace(m.group(0), three) == L[K10][31])
same = [n for n in range(21, 32) if oldk[n - 1] == L[K10][n - 1]]
fact('lines 21 to 31 are byte for byte the lines at 1bae1818', len(same) == 11, f'{len(same)} of 11')
print('      line 32 now:', L[K10][31])

head('M4. a working reading; rule 50 confirmed')
pat4 = r'(?i)a working reading( on his words of Dec 1, 2026 \([^)]{0,80}\))?: the whole game the plan describes'
h = [(f, i, l) for f in files for i, l in enumerate(L[f], 1) if re.search(pat4, l)]
print(f'  NEW a working reading: the whole game the plan describes (looked for on the whole line): in {where(h)}')
for m_ in (K10, PR, S1):
    if m_ not in {f for f, _, _ in h}: faults += 1; print(f'      FAULT {m_}: does not say it')
for f, i, s in h:
    l = L[f][i - 1]
    fact(f'{f}:{i} PROPOSAL of Project Planner', 'PROPOSAL of Project Planner' in l)
    fact(f'{f}:{i} the build goes on with it', bool(re.search(r'(?i)The build goes on with it', l)))
    fact(f'{f}:{i} he may say otherwise', bool(re.search(r'(?i)(He|You) may say otherwise', l)))
    print(f'      {f}:{i}: {l[:500]}')
h = new('Partner confirmed it on Dec 2, 2026, 3:32 PM MT', r'Partner confirmed it on Dec 2, 2026, 3:32 PM MT\.', (O8,))
for f, i, s in h: print(f'      {f}:{i}: {L[f][i-1][:700]}')

head('M5. spend has one route')
h = new('a question of spend', r'(?i)A new Vercel project, a domain or any paid extra is a question of spend', (A, C, O8, M5))
for f, i, s in h:
    l = L[f][i - 1]
    for name, pat in [('goes to Partner in one line', r'(?i)goes to Partner in one line'), ('the pointer to Who decides and who is asked, 3', r'Who decides and who is asked`?, 3'),
                      ('Partner brings Brandon what is his to pay', r'(?i)Partner brings (Brandon|him|you) what is (his|yours) to pay'),
                      ('holds nothing, and nothing is bought meanwhile', r'(?i)holds nothing, and nothing is bought meanwhile'),
                      ('label Partner, Dec 2, 2026, 3:32 PM MT', r'Partner, Dec 2, 2026, 3:32 PM MT')]:
        fact(f'{f}:{i} {name}', bool(re.search(pat, l)))
q = find(r'A builder asks him first')
print(f'  the line of PERPLEXITY-FACTS.md quoted in: {where(q)}')
for f, i, s in q:
    l = L[f][i - 1]
    fact(f'{f}:{i} the quote stands as the shared file has it', 'Seats, add-ons, domains, budgets and plan settings are his spend. A builder asks him first.' in l)
    fact(f'{f}:{i} followed by: In this project that asking goes through Partner', bool(re.search(r'A builder asks him first\.[`"\']? In this project that asking goes through Partner\.', l)))
read('every sentence on spend, a paid extra, a domain, or what he pays', r'(?i)\bspend\b|paid extra|a domain\b|his to pay|is bought|buy\b')
read('every sentence that names rule 22', r'(?i)rule 22\b|HOUSE-RULES 22|rules? 22')

head('M6. the private working copy')
wc = find(r'(?i)working copy')
print(f'  working copy said in: {where(wc)}')
must = {A: [107, 119, 125, 219, 220, 228], K10: [42, 57], PR: [17], O8: [24, 38, 39, 67, 74], G9: [], M5: [151, 221]}
facts6 = [('f1', r'(?i)no other host stands in for it in anything a visitor is given'),
          ('f1b the words on an address of Perplexity stay', r'(?i)no link of the game points to an address of Perplexity'),
          ('f2 private to his organization, for his own play at the play reviews', r'(?i)private to (his|your|Brandon\'s) organi[sz]ation'),
          ('f2b until his Vercel project exists', r'(?i)until (his|your) Vercel (project|address) exists'),
          ('f3 address in the status only', r'(?i)in (the|a) status only'),
          ('f3b in nothing delivered', r'(?i)in nothing delivered'),
          ('f4 taken down when the Vercel address exists', r'(?i)taken down when (the|his|your) Vercel address exists'),
          ('f5 the working review page', r'(?i)working review page'),
          ('f5b unless keeping it private there would cost anything; nothing is bought', r'(?i)keeping it private (there|on Vercel) would cost'),
          ('r1 the built dist/ of repo.branch', r'(?i)built `?dist/`? of `?repo\.branch`?'),
          ('r2a published for a play review whose live address does not exist yet', r'(?i)(Publish(es)? (it|the private working copy) for (it|a play review)|published for a play review whose live address does not exist yet|play review whose live address does not exist yet is delivered with the address of the private working copy)'),
          ('r2 refreshed where a deploy would be made', r'(?i)refresh(ed)? (it )?where a deploy would be made'),
          ('r3 opened signed out and must not open', r'(?i)open(ed)? (it )?signed out(:| and) (it )?must not open'),
          ('r3b a sign-in wall is right here', r'(?i)sign-in wall is right'),
          ('r3c made private or taken down at once and the fault is logged', r'(?i)(made|make it) private or (taken|take it) down at once'),
          ('r4 its address is written in no file of the repo', r'(?i)address is written in no file of the repo'),
          ('r4b never in hosting.liveAddress or README.md', r'(?i)never in `?hosting\.liveAddress`? or `?README\.md`?'),
          ('r4c PROGRESS says only whether one is up, since when, and when taken down', r'(?i)whether a working copy is up'),
          ('r4d hosting.workingReviewPage holds an address only when that page is on his Vercel', r'(?i)workingReviewPage`?( in the config)? holds an address only when'),
          ('r5 while one is up, a status gives its address with screenshots', r'(?i)while (one|a (private )?working copy( for his play)?) is up'),
          ('r6 if the build chat cannot publish one, Partner gets one line', r'(?i)cannot publish (one|it|a working copy)'),
          ('r7 meets no gate line and is not the live address', r'(?i)meets no gate line')]
for name, pat in facts6:
    h = find(pat); print(f'  {name}: in {where(h)}')
    if not h: faults += 1; print('      FAULT: said nowhere')
head('M6, place by place (each line the ruling names; read)')
def place(f, n, needs, only=None):
    global faults
    cand = only or [i for i in range(max(1, n - 3), min(len(L[f]), n + 6) + 1) if re.search(r'(?i)working copy|visitor is given', L[f][i - 1])]
    print(f'  {f} near line {n}: lines that speak of it: {cand}')
    t = ' '.join(L[f][i - 1] for i in cand)
    for name, pat in needs:
        ok = bool(re.search(pat, t)); print(f'      {name}: {"ok" if ok else "FAULT"}')
        if not ok: faults += 1
F = dict(facts6)
def pick(*ks): return [(k, v) for k, v in facts6 if k.split(' ')[0] in ks]
place(A, 107, pick('r2a', 'r6')); place(A, 119, pick('r5'), only=[119]); place(A, 125, pick('f5', 'f5b', 'r4d')); place(A, 219, pick('f1', 'f1b'))
place(A, 220, pick('f2', 'f3', 'f3b', 'f4', 'r1', 'r2a', 'r2', 'r3', 'r3b', 'r3c', 'r4', 'r4b', 'r4c', 'r7')); place(A, 229, pick('r5', 'r7'))
place(K10, 42, pick('f2', 'f3', 'f4')); place(K10, 57, pick('r5', 'r6'))
place(O8, 24, pick('r5', 'r7')); place(O8, 38, pick('r2a', 'r6'), only=[38]); place(O8, 39, [("the block carries the working copy's address when there is no live address", r"(?i)when there is none, with the working copy's address")], only=[39]); place(O8, 67, [('README.md gets no address of it', r'(?i)`README\.md` gets no address of it'), ('the working copy of step 14 serves his play', r'(?i)working copy of step 14 serves his play')]); place(O8, 74, pick('f1', 'f2', 'f3', 'f3b', 'f4', 'r1', 'r2', 'r3', 'r4', 'r7'))
place(M5, 151, pick('r5'), only=[151]); place(M5, 221, pick('f1', 'f2', 'f3', 'f4', 'r1', 'r2a', 'r2', 'r3', 'r4', 'r5'), only=[221]); place(PR, 137, [('one sentence: the build may publish a private working copy for his play', r'(?i)may publish a private working copy for his play'), ("Partner's reading, and he may say no", r"(?i)Partner's reading of Dec 2, 2026, 3:32 PM MT, and he may say no")], only=[137])
h5 = [(i, l) for i, l in enumerate(L[G9], 1) if re.match(r'\| H5 \|', l)]
for i, l in h5:
    print(f'  kit/09-QA-GAUNTLET.md:{i}: {l[:900]}')
    fact('H5: a working copy that was published has been taken down', bool(re.search(r'(?i)working copy.{0,80}taken down', l)))
    fact('H5: its address stands in nothing delivered; the search of README.md, review/, deliver/ and dist/', all(x in l for x in ('README.md', 'review/', 'deliver/', 'dist/')))
pw = [(i, l) for i, l in enumerate(L[PR], 1) if re.search(r'(?i)^- Working copy for his play', l)]
fact('kit/PROGRESS.md: the Status line Working copy for his play: none, with the pointer to AGENTS.md, The live address', len(pw) == 1 and bool(re.search(r'(?i)Working copy for his play: none', pw[0][1])) and bool(re.search(r'`?AGENTS\.md`?, The live address', pw[0][1])), str([i for i, _ in pw]))
for k in ('host', 'note', 'workingCopy', 'deploys', 'liveAddress', 'workingReviewPage'):
    v = cfg.get('hosting', {}).get(k, 'KEY MISSING'); print(f'  config hosting.{k}: {json.dumps(v)[:1500]}')
print(f'  config reviews.noAddressYet: {json.dumps(cfg.get("reviews", {}).get("noAddressYet", "KEY MISSING"))[:900]}')
wcv = json.dumps(cfg.get('hosting', {}).get('workingCopy', ''))
fact('config hosting.workingCopy exists', 'workingCopy' in cfg.get('hosting', {}))
fact('config hosting.workingCopy holds no address', not re.search(r'https?://|\.pplx\.app|\.vercel\.app', wcv))
urls = sorted({(f, m.group(0)) for f in files for l in L[f] for m in re.finditer(r'https?://[^\s`)"\']+', l)} - {(f, m.group(0)) for f in files for l in B[f] for m in re.finditer(r'https?://[^\s`)"\']+', l)})
fact('no address entered the kit with the mends', not urls, str(urls))
read('every sentence that names an address of Perplexity, a host, or publishing', r'(?i)address of Perplexity|pplx|stands in for|publish(ed|es|ing)? (a|the|one|from)|hosted on')

head('ALSO. the two commits of the fixes')
fx = r"fixes after Partner's first check of Dec 2, 2026, are in the commit that follows the one `?plan\.commit`?( in the config)? names, and the mends after its second check( \(`research/round7/lead/mail/p196/PARTNER-KIT-CHECK-2\.answer\.txt`\))? are in the commit after that"
fact('config kit.commitNote', bool(re.search(fx, cfg['kit']['commitNote'])), cfg['kit']['commitNote'])
kl = [l for l in L[PR] if l.startswith('- Kit:')]
fact('kit/PROGRESS.md, the line Kit', len(kl) == 1 and bool(re.search(fx, kl[0])), kl[0] if kl else '')

head('4. his words of 2:03 PM MT, wherever they stand')
his = "I'll be supplying royalty, free music that is completely allowed for this product"
src = open(P196 + 'HIS-DEC2-AFTERNOON.txt', encoding='utf-8').read()
fact('the words stand in HIS-DEC2-AFTERNOON.txt, message 3', '"' + his + '"' in src)
n = 0
for f in files:
    for i, l in enumerate(L[f], 1):
        raw = l.replace('\\"', '"')
        for m in re.finditer(r'(?i)suppl\w+ royalty|allowed for this product|royalty, free music that', raw):
            a = raw.rfind('"', 0, m.start()); b_ = raw.find('"', m.end() - 1)
            q = raw[a + 1:b_] if a >= 0 and b_ >= 0 else None
            ok = q is not None and q in his and q in raw
            if q == his: n += 1
            if not ok: faults += 1; print(f'      FAULT {f}:{i}: not an exact part of his words in double quotation marks: {raw[max(0, m.start()-60):m.end()+60]}')
print(f'  the whole sentence in double quotation marks, exact: {n} time(s) counted by its marks')
wh = [(f, i) for f in files for i, l in enumerate(L[f], 1) if his in l]
print('  lines that hold the whole sentence: ' + '; '.join(f'{short(f)} {i}' for f, i in wh))

head('5. json and the tokens')
for f in ('config/showcase.json', 'kit/CLOCK.json'):
    try: json.load(open(os.path.join(d, f), encoding='utf-8')); fact(f'{f} parses', True)
    except Exception as e: fact(f'{f} parses', False, str(e))
tk = {t: [(f, i) for f in files for i, l in enumerate(L[f], 1) for _ in re.finditer(t, l)] for t in ('KIT_COMMIT', 'PLAN_COMMIT')}
fact('KIT_COMMIT once in the config and once in kit/PROGRESS.md', sorted(f for f, _ in tk['KIT_COMMIT']) == ['config/showcase.json', 'kit/PROGRESS.md'], str(tk['KIT_COMMIT']))
fact('PLAN_COMMIT once, in the config', [f for f, _ in tk['PLAN_COMMIT']] == ['config/showcase.json'], str(tk['PLAN_COMMIT']))
fact('config plan.commit and kit.commit hold the tokens', cfg['plan']['commit'] == 'PLAN_COMMIT' and cfg['kit']['commit'] == 'KIT_COMMIT')

head('7. no mend is labelled as a word or a limit of Brandon\'s')
marks = r'(?i)No paid call is made|paid call here|supplied by Brandon`|a working reading|question of spend|goes through Partner|working copy|visitor is given|Partner confirmed it|comes to him once, through Partner'
for f in files:
    for i, l in enumerate(L[f], 1):
        raw = l.replace('\\"', '"')
        for q in re.findall(r'"([^"]{12,})"', raw) if f != 'config/showcase.json' else []:
            if re.search(marks, q): faults += 1; print(f'      FAULT {f}:{i}: words of a mend inside double quotation marks: {q[:200]}')
        for s in sents(l):
            if re.search(marks, s) and re.search(r"\bHIS\b|\b[Hh]is words\b|\b[Yy]our words\b|limit of Brandon's|limit of his\b|Brandon said|he said", s):
                print(f'      READ {f}:{i}: {s.strip()[:420]}')
cited = {f: sum(l.count('research/round7/lead/mail/p196/PARTNER-KIT-CHECK-2.answer.txt') for l in L[f]) for f in files}
print('  PARTNER-KIT-CHECK-2.answer.txt cited by its repo path (times): ' + '; '.join(f'{short(f)} {n}' for f, n in cited.items() if n))
chg = [f for f in files if L[f] != B[f]]
for f in chg:
    if cited[f] != 1: print(f'      READ {f}: changed, and cites the file {cited[f]} time(s); the ruling says once in a file, where a mend first stands')

print(f'\nfaults counted by the script: {faults}')
