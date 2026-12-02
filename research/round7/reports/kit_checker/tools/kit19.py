#!/usr/bin/env python3
# kit19.py <dir>: the tests of rulings KIT-19 (the route of his music files; the Music Plan put to him), KIT-20 (the two lists; which file wins), KIT-21 (a second track for a land) and KIT-23 (the commits).
# Reads only: <dir> (AGENTS.md, kit/, config/), the Music Plan as the lead holds it, the sound plan as it will be laid.
import re, sys, os, json, hashlib
d = sys.argv[1]
R = '/home/user/workspace/dk_decisions/round7/'
MP = R + 'lead/music/MUSIC-PLAN.partner-v2.md'
SND = R + 'sound_plan_writer/lay/game-plan/SOUND.md'
files = ['AGENTS.md', 'config/showcase.json'] + ['kit/' + f for f in sorted(os.listdir(d + '/kit')) if f.endswith(('.md', '.json'))]
L = {f: open(os.path.join(d, f), encoding='utf-8').read().split('\n') for f in files}
faults = 0
def short(f): return f.replace('kit/', '').replace('.md', '').replace('config/showcase.json', 'config')
def find(pat, ex=None):
    out = []
    for f in files:
        for i, l in enumerate(L[f], 1):
            for s in re.split(r'(?<=[.:;]) (?=[A-Z`"\[(])', l):
                if re.search(pat, s) and not (ex and re.search(ex, s)): out.append((f, i, s.strip()))
    return out
def where(hits):
    by = {}
    for f, i, _ in hits: by.setdefault(short(f), []).append(i)
    return '; '.join(f'{k} {",".join(str(x) for x in sorted(set(v)))}' for k, v in by.items()) or 'nowhere'
def old(name, pat, ex=None):
    global faults
    h = find(pat, ex); print(f'  OLD {name}: {len(h)} line(s)')
    for f, i, s in h: faults += 1; print(f'      FAULT {f}:{i}: {s[:300]}')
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

mp = open(MP, encoding='utf-8').read(); snd = open(SND, encoding='utf-8').read()
print('== F. the facts the ruling gives')
fact('the Music Plan the lead holds has the sha256 that KIT-19 names', hashlib.sha256(open(MP, 'rb').read()).hexdigest() == 'faf22cb3b3ab24c64c31593a1a66f61b5a1609f1f0877ea20266f955d5ed968d')
fact('the Music Plan has 136 lines', mp.count('\n') in (135, 136), str(mp.count('\n')))
for h in ['### 5.6 Music and how it changes', '### 5.8 Phones', '## 7. The music list']: fact('SOUND.md as it will be laid has ' + h, h in snd)
fact('SOUND.md 5.8 point 2 says every file is an MP3', '2. Every file is an MP3.' in snd)
fact('SOUND.md 5.8 point 3 says loop points are written beside the file', 'between two loop points that a build script measures and writes beside the file' in snd)

MUSICF = ['AGENTS.md', 'config/showcase.json', 'kit/01-BRIEF.md', 'kit/03-METHOD.md', 'kit/06-ASSETS.md', 'kit/07-QUALITY-BAR.md', 'kit/08-BUILD-ORDER.md', 'kit/10-KICKOFF.md', 'kit/PROGRESS.md']
print('\n== C1. the route of his music files')
old('his files are named to the build by an addendum', r'(named to the build by an addendum|[Hh]is files are named .{0,40}addendum|music.{0,80}by an addendum of Project Planner|addendum.{0,60}(names|naming) (his|the) (music )?(files|tracks))', r'[Nn]o addendum|film|track and its cut')
new('before the build chat exists the files go to Project Planner', r'[Bb]efore (the build|this) chat exists', [f for f in MUSICF if f != 'kit/PROGRESS.md'])
print('      NOTE kit/PROGRESS.md is kept in the build chat; it says the second half of the route alone')
new('from the start of the build chat on they go to the build chat', r'([Ff]rom the start of (the build|this) chat on he gives them to (the build chat|you))|[Aa]fter the build starts, give them to the build chat|[Hh]e gives his files in this chat', MUSICF)
new('no addendum is needed for a music file', r'[Nn]o addendum is needed for a music file|needs no addendum')
h = new('the pointer to kit/06-ASSETS.md, Music and sounds', r'06-ASSETS\.md`?, Music and sounds', [f for f in MUSICF if f not in ('kit/06-ASSETS.md',)])
fact('kit/06-ASSETS.md has the heading Music and sounds', any(re.match(r'#+ .*Music and sounds', l) or l.strip().startswith('Music and sounds') or '**Music and sounds' in l for l in L['kit/06-ASSETS.md']), where(find(r'^#+ .*Music and sounds|^\*?\*?Music and sounds')))

print('\n== C2. the list was put to him')
old('a list is being put to him', r'(is|are) being put to (him|you)|will be put to (him|you)|(list|plan) .{0,60}is (being )?(made|written) for (him|you)')
new('put to him by Partner on Dec 2, 2026, 2:30 PM MT', r'2:30 PM')
h = find(r'2:30 PM')
for f, i, s in h:
    l = L[f][i - 1]
    if not re.search(r'Dec(ember)? 2, 2026', l): faults += 1; print(f'      FAULT {f}:{i}: 2:30 PM with no date on the line')
    if not re.search(r'STATED|Partner', l): faults += 1; print(f'      FAULT {f}:{i}: 2:30 PM with no source on the line')
new('its copy is game-plan/sound/MUSIC-PLAN.md', r'game-plan/sound/MUSIC-PLAN\.md')
cfg = json.load(open(os.path.join(d, 'config/showcase.json'), encoding='utf-8'))
snd_c = cfg.get('sound', {})
fact('config sound.musicPlan exists and names the path', 'musicPlan' in snd_c and 'game-plan/sound/MUSIC-PLAN.md' in json.dumps(snd_c.get('musicPlan')), json.dumps(snd_c.get('musicPlan'))[:300])
fact('config sound.musicFiles exists', 'musicFiles' in snd_c, json.dumps(snd_c.get('musicFiles'))[:120])
print('  READ PROPOSAL label near the Music Plan:'); 
for f, i, s in find(r'Music Plan'): print(f'      {f}:{i}: {s[:260]}')

print('\n== The rule R1 to R9: one home')
a = L['kit/06-ASSETS.md']
marks = {'R2 audio/music/': r'audio/music/', 'R2 FLAC': r'FLAC', 'R3 stems': r'\(stems\)', 'R4 public/audio/': r'public/audio/', 'R4 a model cannot hear a join': r'cannot hear', 'R7 an entry of sound.musicFiles': r'sha256 of the original', 'R8 a land track under 2 minutes': r'under 2 minutes', 'R9 the six extras fall back': r'World Map, the Store and the credits'}
for k, pat in marks.items():
    h = find(pat); print(f'  {k}: in {where(h)}')
    if not any(f == 'kit/06-ASSETS.md' for f, _, _ in h): faults += 1; print('      FAULT kit/06-ASSETS.md does not say it')
print('  READ every line outside 06 that carries a mark of the rule (repeats it, or only points):')
for k, pat in marks.items():
    for f, i, s in find(pat):
        if f != 'kit/06-ASSETS.md': print(f'      {k}: {f}:{i}: {s[:300]}')

print('\n== The words of the Music Plan in code marks')
n = bad = 0
for f in files:
    for i, l in enumerate(L[f], 1):
        if 'Music Plan' not in l: continue
        for t in re.findall(r'`([^`]+)`', l):
            if ' ' not in t or len(t) < 12: continue
            n += 1
            if t in mp: print(f'      {f}:{i}: in the Music Plan word for word: {t[:120]}')
            else: bad += 1; print(f'      READ {f}:{i}: a code span with spaces that is not in the Music Plan: {t[:160]}')
print(f'  code spans with spaces on lines that name the Music Plan: {n}; not found in it: {bad}')

print('\n== R9. a place with no file: silent (the 13) or falling back (the extras)')
flat = find(r'[Aa] place with no file( of his)? is silent(?! or falls back)', r'of the 13')
both = find(r'silent or falls back as that rule says|place of the 13 .{0,40}with no file is silent')
print(f'  said with the fall back, or of the 13 alone: {where(both)}')
print(f'  OLD said flatly of every place: {len(flat)} line(s)')
for f, i, s_ in flat: faults += 1; print(f'      FAULT {f}:{i}: {s_[:200]}')

print('\n== READ lines that say no music file is supplied (true when written; the lead looks at them at the lay if he gives files first)')
for f, i, s_ in find(r'(?i)(none|no file|not) (is |was )?supplied|No file yet|supplied no file|Not supplied: any music|Music files supplied: none|`None` because no file'): print(f'      {f}:{i}: {s_[:160]}')

print('\n== The prompt block: Music file stays None')
h = find(r'Music file')
for f, i, s in h: print(f'      {f}:{i}: {s[:200]}')

print('\n== No limit of the rule is a gate; no file of his is refused')
for f, i, s in find(r'(2 minutes|maxFileMb|refus|rejected?)', None):
    if re.search(r'music|track|his file|WAV|FLAC|original', L[f][i - 1], re.I): print(f'      READ {f}:{i}: {s[:300]}')

print('\n== Play reviews 2 and 3: what he listens for gains the joins and the cuts of the stingers')
for f, i, s in find(r'(joins?|loop points?|stingers?).{0,200}([Pp]lay review)|([Pp]lay review).{0,200}(joins?|stingers?)'): print(f'      {f}:{i}: {s[:300]}')


print('\n== KIT-20, point 1. the two lists of what stays with Brandon')
ag = L['AGENTS.md']; k10 = L['kit/10-KICKOFF.md']
i6 = next((i for i, l in enumerate(ag, 1) if l.startswith('6. Some things stay with Brandon')), 0)
ik = next((i for i, l in enumerate(k10, 1) if 'Some things you are still asked for' in l), 0)
things = [('an account action', r'[Aa]ccount action'), ('a number of ElevenLabs credits', r'ElevenLabs credits'), ('his music files', r'music files'),
          ('the approval of a play review', r'approval of a play review'), ('the final resolution and the render host', r'final resolution and the render host'),
          ('the choices of the film', r'choices of the film'), ('a run of the measurement page on his phones', r'measurement page on (his|your) own phones'),
          ('the approval of a picture drawn in the build', r'approval of a (reference )?picture drawn in the build'),
          ('his answer to a quality check', r'answer to a quality check'), ('an open choice of his that the plan records', r'(choice of (his|yours) that the plan records|open choice of (his|yours))')]
ca = ck = 0
for name, pat in things:
    a_ = bool(i6 and re.search(pat, ag[i6 - 1])); k_ = bool(ik and re.search(pat, k10[ik - 1])); ca += a_; ck += k_
    print(f'  {name}: AGENTS.md {i6} {"yes" if a_ else "NO"}; 10-KICKOFF {ik} {"yes" if k_ else "NO"}')
    if not (a_ and k_): faults += 1; print('      FAULT one of the two lists does not hold it')
print(f'  things in item 6 of AGENTS.md: {ca} of 10; in the list of 10-KICKOFF: {ck} of 10')
if i6:
    l6 = ag[i6 - 1]
    fact('item 6 keeps its closing sentence', 'Each is asked once and holds only what the kit names' in l6)
    fact('the closing sentence gains the clause on the quality check', bool(re.search(r'Each is asked once and holds only what the kit names.{0,80}quality check is asked as its rule says', l6)))
    fact('the quality check: rule 3 and rules 18 to 27 named', 'rule 3' in l6 and 'rules 18 to 27' in l6)
    fact('the open choice: PLAN.md, Open, for Brandon; the ground view; shown once; holds nothing', all(x in l6 for x in ['Open, for Brandon', 'ground view']) and bool(re.search(r'shown once', l6)) and bool(re.search(r'holds nothing', l6)))
    fact('the other points of that list are not turned into questions', bool(re.search(r'(?i)(does|do) not turn the other points of that list into questions', l6)))
if ik: fact('10-KICKOFF keeps You are asked for nothing else after the list', bool(re.search(r'(quality check|ground view).*You are asked for nothing else', k10[ik - 1])))
l99 = next((l for l in ag if l.startswith('- When you need something only Brandon can give')), '')
fact('AGENTS.md line 99 stands as it was', l99 == open('snap/pre19/AGENTS.md', encoding='utf-8').read().split('\n')[98], str(ag.index(l99) + 1 if l99 else 0))

print('\n== KIT-20, point 2. kit/00-README.md, the order of which file wins')
r0 = L['kit/00-README.md']
for i, l in enumerate(r0, 1):
    if re.search(r'Who decides and who is asked|answer of (Project Planner|Partner)', l): print(f'      READ kit/00-README.md:{i}: {l[:700]}')
fact('the order names an answer of Project Planner under item 2, before LEAD-RULINGS.md and the plan file', any(re.search(r'answer of Project Planner.*Who decides and who is asked.*LEAD-RULINGS\.md.*plan file', l) for l in r0))
fact('logged word for word with its time in kit/PROGRESS.md', any(re.search(r'word for word.{0,60}PROGRESS', l) for l in r0))
fact('an answer of Partner under item 3 stands with line 2', any(re.search(r'answer of Partner.{0,200}(line 2|house rule)', l) for l in r0))
fact('the Builder still never edits the plan', any(re.search(r'(?i)never (edits?|changes?) the plan', l) for l in r0))

print('\n== KIT-21. a second track for a land (extra 2 of the Music Plan); a file whose place is in neither list')
A6 = L['kit/06-ASSETS.md']
p10 = [(i, l) for i, l in enumerate(A6, 1) if re.match(r'\s+10\. ', l) and 'second track' in l.lower()]
fact('kit/06-ASSETS.md holds the point on a second track', len(p10) == 1, ' '.join(str(i) for i, _ in p10))
t = p10[0][1] if p10 else ''
for name, pat in [('plays in levels 6 to 10 of that land', r'levels 6 to 10 of that land'),
                  ("the land's first track plays in levels 1 to 5", r"first track plays in levels 1 to 5"),
                  ('the boss track and the lord track play as before', r'boss track and the lord track play as before'),
                  ('a land with one track plays it in all ten levels', r'A land with one track plays it in all ten levels'),
                  ("kept under audio/music/, named by the land's row, its place and the mark 2", r"`audio/music/`, named by the land's row, its place and the mark 2"),
                  ('the example path of the ruling', r'`audio/music/S001-land-1-borderland-keep-2\.wav`'),
                  ("the entry in sound.musicFiles holds the land's row with the words second track", r"`sound\.musicFiles` holds the land's row with the words second track"),
                  ('no row is added to the plan list', r"No row is added to the plan's list"),
                  ('labelled PROPOSAL of Project Planner, Dec 2, 2026', r'PROPOSAL of Project Planner, Dec 2, 2026')]:
    fact('point 10: ' + name, bool(re.search(pat, t)))
p1 = [l for l in A6 if re.match(r'\s+1\. The place of a file', l)]
fact('point 1: a file whose place is in neither list is asked about once, kept and logged meanwhile', bool(p1) and bool(re.search(r'The same holds for a file whose place is in neither list \(not one of the 13 places[^)]*, not one of (the|its) six extras\); it is kept and logged meanwhile', p1[0])))
pts = [int(m.group(1)) for l in A6 for m in [re.match(r'  (\d+)\. ', l)] if m and 330 < A6.index(l) < 350]
fact('the points of the rule are numbered 1 to 10, the old nine in their places', pts == list(range(1, 11)), str(pts))
ex2 = 'A second track for each land that takes over from level 6, when the veteran elites arrive'
fact('the Music Plan has the words of its extra 2', ex2 in mp)
h = find(r'(?i)second track')
print(f'  second track said in: {where(h)}')
for f, i, s_ in h:
    if f != 'kit/06-ASSETS.md': print(f'      READ {f}:{i}: {s_[:240]}')
h = find(r'(?i)(Music and sounds|take-in rule|rule of taking)[^.]{0,60}\b(point|rule|item)s? \d|\b(point|rule|item)s? \d+ of (the|that) rule (of|in) [^.]{0,40}Music and sounds')
print(f'  a point of the rule cited by its number outside 06: {len([x for x in h if x[0] != "kit/06-ASSETS.md"])} line(s)')
for f, i, s_ in h:
    if f != 'kit/06-ASSETS.md': faults += 1; print(f'      FAULT {f}:{i}: {s_[:240]}')
print('  READ the sound plan as it lies in the lay of sound_plan_writer now (SND-27, point 3, is not mine to check):')
for name, pat in [('says levels 6 to 10 of that land', r'levels 6 to 10 of that land'), ('still says that rows are added for a second track', r'eight rows are added')]:
    print(f'      SOUND.md {name}: {"yes" if re.search(pat, snd) else "no"}')
print('\n== KIT-23. the commits: PLAN.md gains a last section in the commit plan.commit names; the fixes of the kit follow it')
cfg = json.load(open(os.path.join(d, 'config/showcase.json'), encoding='utf-8'))
qn = cfg['plan']['quotesCheckedAtNote']; cn = cfg['kit']['commitNote']
print('      READ plan.quotesCheckedAtNote:', qn); print('      READ kit.commitNote:', cn)
kl = [(i, l) for i, l in enumerate(L['kit/PROGRESS.md'], 1) if l.startswith('- Kit:')]
for i, l in kl: print(f'      READ kit/PROGRESS.md:{i}: {l}')
fact('plan.quotesCheckedAtNote: lines 1 to 1200 of PLAN.md are the same at both commits', bool(re.search(r'Lines 1 to 1200 of PLAN\.md are the same at both commits', qn)))
fact('plan.quotesCheckedAtNote: the commit plan.commit names adds one last section, his words of the afternoon of Dec 2, 2026', bool(re.search(r'commit that plan\.commit names adds one last section to PLAN\.md: his words of the afternoon of Dec 2, 2026', qn)))
fact('plan.quotesCheckedAtNote: Project Planner measures that at the lay', 'Project Planner measures that at the lay' in qn)
fix = r"fixes after Partner's first check of Dec 2, 2026, are in the commit that follows the one `?plan\.commit`?( in the config)? names, and the mends after its second check( \(`research/round7/lead/mail/p196/PARTNER-KIT-CHECK-2\.answer\.txt`\))? are in the commit after that"  # the words of KIT-24, ALSO
fact('kit.commitNote: still the first commit of the kit, and the fixes follow the commit plan.commit names', cn.startswith('The first commit of the kit') and bool(re.search(fix, cn)))
fact('kit/PROGRESS.md, the line Kit: the same words', len(kl) == 1 and bool(re.search(fix, kl[0][1])))
import subprocess
n = int(subprocess.run(['git', '-C', '/tmp/dk_integrate', 'show', '5cf695e2:PLAN.md'], capture_output=True, text=True).stdout.count('\n'))
fact('PLAN.md at 5cf695e2 has 1200 lines', n == 1200, str(n))
tk = {t: [(f, i) for f in files for i, l in enumerate(L[f], 1) for _ in re.finditer(t, l)] for t in ('KIT_COMMIT', 'PLAN_COMMIT')}
fact('KIT_COMMIT once in kit/PROGRESS.md and once in the config, nowhere else', sorted(f for f, _ in tk['KIT_COMMIT']) == ['config/showcase.json', 'kit/PROGRESS.md'], str(tk['KIT_COMMIT']))
fact('PLAN_COMMIT once, in the config alone', [f for f, _ in tk['PLAN_COMMIT']] == ['config/showcase.json'], str(tk['PLAN_COMMIT']))
old('PLAN.md said to be the same file at both commits, or unchanged after 5cf695e2', r'(?i)PLAN\.md is the same file|PLAN\.md (did|has) not chang|same file at both commits')
old('the kit said to be whole in its first commit', r'(?i)kit is whole in|whole kit is in (its|the) first commit')
h = find(r'1 to 1200')
print(f'  lines 1 to 1200 said in: {where(h)}')
print(f'\nfaults counted by the script: {faults}')
