#!/usr/bin/env python3
# kit15.py <dir>: one test for each point of KIT-15 (A to N, answers 4, 7, 11, P, Q, R), KIT-16, KIT-17 and KIT-18.
# Each test has two halves. OLD: a pattern of the thing as the kit said it before; a hit is a fault.
# NEW: the sentence or fact the ruling gave; every file listed must hold it, and every file that speaks of the
# thing (found by a loose pattern) is listed so that the forms can be read side by side.
# Reads: <dir> (the sixteen kit files), /home/user/workspace/studio-workflow (HOUSE-RULES.md, PERPLEXITY-FACTS.md,
# shared/quality-bar.md, read only), /home/user/workspace/dk_decisions/round7/lead/mail/p196/ (KIT-15.sent.txt,
# PARTNER-KIT-CHECK.answer.txt, HIS-DEC2-AFTERNOON.txt).
import re, sys, os, json
D = sys.argv[1]
SW = '/home/user/workspace/studio-workflow'
P196 = '/home/user/workspace/dk_decisions/round7/lead/mail/p196'
F = {}
for root, _, fs in os.walk(D):
    for f in fs:
        if f.endswith(('.md', '.json')) and f != 'NOTES.md':
            p = os.path.join(root, f); F[os.path.relpath(p, D)] = open(p, encoding='utf-8').read().split('\n')
cfg = json.load(open(os.path.join(D, 'config/showcase.json'))); clock = json.load(open(os.path.join(D, 'kit/CLOCK.json')))
def less_account(text):
    """the text of a file of studio-workflow less the two pieces that KIT-28 and KIT-30 leave out: the paragraph that begins What his
    account showed, with the blank line after it, and the sentence that begins Why he upgraded:, to its full stop, with the space before it.
    Both are dropped as the file is read: they are not kept, not tested and not printed."""
    out, skip = [], False
    for l in text.split('\n'):
        if l.startswith('What his account showed'): skip = True; continue
        if 'Why he upgraded:' in l: l = re.sub(r' ?Why he upgraded:.*?\.(?= |$)', '', l)
        if skip:
            if not l.strip(): skip = False
            continue
        out.append(l)
    return '\n'.join(out)
house = open(SW + '/HOUSE-RULES.md', encoding='utf-8').read(); facts = less_account(open(SW + '/PERPLEXITY-FACTS.md', encoding='utf-8').read())
qb = re.sub(r'\s+', ' ', open(SW + '/shared/quality-bar.md', encoding='utf-8').read())
kit15 = open(P196 + '/KIT-15.sent.txt', encoding='utf-8').read(); partner = open(P196 + '/PARTNER-KIT-CHECK.answer.txt', encoding='utf-8').read()
his = open(P196 + '/HIS-DEC2-AFTERNOON.txt', encoding='utf-8').read()
faults = []; nt = 0
def hits(pat, ex=None, files=None):
    out = []
    for f in sorted(F):
        if files and f not in files: continue
        for i, l in enumerate(F[f], 1):
            if re.search(pat, l) and not (ex and re.search(ex, l)): out.append((f, i, l))
    return out
def short(f): return f.replace('kit/', '').replace('.md', '').replace('config/showcase.json', 'config')
def where(hs): 
    d = {}
    for f, i, l in hs: d.setdefault(short(f), []).append(i)
    return '; '.join(f'{k} {",".join(map(str, v))}' for k, v in d.items()) or 'none'
def head(t): 
    global nt; nt += 1; print(f'\n== {t}')
def old(name, pat, ex=None):
    hs = hits(pat, ex)
    print(f'  OLD {name}: {len(hs)} line(s)' + ('' if not hs else ' <- FAULT'))
    for f, i, l in hs:
        m = re.search(pat, l); print(f'      {f}:{i}: ...{l[max(0, m.start() - 80):m.end() + 80]}...'); faults.append((f, i, 'old: ' + name))
def new(name, pat, must, loose=None):
    hs = hits(pat); got = {f for f, i, l in hs}
    miss = [f for f in must if f not in got]
    print(f'  NEW {name}: in {where(hs)}' + (f' <- FAULT: not in {miss}' if miss else ''))
    for f in miss: faults.append((f, 0, 'missing: ' + name))
    if loose:
        ls = [(f, i, l) for f, i, l in hits(loose) if not re.search(pat, l)]
        if ls: print(f'      READ, speaks of it in other words: {where(ls)}')
def same(name, vals):
    # vals: list of (where, text). All texts must be equal.
    s = {v for w, v in vals}
    print(f'  SAME {name}: {len(vals)} place(s), {len(s)} form(s)' + ('' if len(s) <= 1 else ' <- FAULT'))
    if len(s) > 1:
        for w, v in vals: print(f'      {w}: {v[:200]}')
        faults.append((vals[0][0], 0, 'differs: ' + name))
def fact(name, ok, note=''):
    print(f'  FACT {name}: {"ok" if ok else "FAULT"} {note}')
    if not ok: faults.append(('', 0, 'fact: ' + name))
A, K10, P, CFG = 'AGENTS.md', 'kit/10-KICKOFF.md', 'kit/PROGRESS.md', 'config/showcase.json'
k = lambda n: f'kit/{n}.md'
B08, Q07, Q09, M03, M05, L04, L06, S01, S02 = k('08-BUILD-ORDER'), k('07-QUALITY-BAR'), k('09-QA-GAUNTLET'), k('03-METHOD'), k('05-ARCHITECTURE'), k('04-LOOK'), k('06-ASSETS'), k('01-BRIEF'), k('02-SUBJECT')

head('A. the split of the quality clock')
old('the check or a rule at the 36 hours', r'(36|`quality\.hours`) (quality )?(hours )?(are|is) (all )?used|at 36 hours|after 36 hours')
old('the PROPOSAL ending of the rule for a unit with no score', r'This is a PROPOSAL of Project Planner')
r3 = 'Half of the quality hours are held back for the finished film.'
fact('rule 3 sentence is in HOUSE-RULES.md', r3 in house)
new('A1 rule 3 quoted word for word', re.escape('`' + r3 + '`'), [A, B08, Q07, M05, K10])
new("A1 Partner's reading of Dec 2, 2026 on which half", r"(first half|first 18 hours).{0,60}Partner's reading( of Dec 2, 2026)?", [A, B08, Q07, M05, K10, CFG])
new('A1 a different split is his to state', r"[Aa] different split is (Brandon's|his) to state|(state|State) another split", [A, B08, Q07, M05, K10, CFG, P])
new('A2 buildTeamDone: the freeze of Phase 5, at no other time', r'freeze of Phase 5 is logged.{0,80}at no other time|freeze is logged the build team has finished.{0,80}at no other time', [A, B08, M05, 'kit/CLOCK.json'], r'buildTeamDone')
new('A3 the game check at 18, not at 36', r"game's (quality )?check.{0,130}comes when (the game's 18 hours|those|gameHours).{0,24} are used", [A, B08, Q07, M05, K10, CFG])
new('A3 the rule for a unit with no score begins with the 18 hours', r"When the game's 18 quality hours are used", [Q07, B08])
new("A4 the film's hours start with the film's own quality work", r"start with the film's own quality work", [A, B08, Q07, M05, CFG])
new('A4 not spent on the game without his word', r'not spent on the game without (his|your) word', [A, B08, M05, K10, CFG])
new('A4 none used until Play review 3 approved and the film addendum', r'none of them is used', [A, B08, M05, K10], r'filmHours')
new('A5 hours he adds go to the work his answer was about', r'Hours (he|you) adds? go to the work (his|your) answer was about \(a reading of Project Planner', [A, B08, M05, K10, CFG])
q = cfg['quality']; c = clock['quality']
fact('A6 config quality', q.get('hours') == 36 and q.get('gameHours') == 18 and q.get('filmHours') == 18 and 'splitWhose' in q, str({x: q.get(x) for x in ('hours', 'gameHours', 'filmHours')}))
fact('A6 CLOCK.json', c.get('hours') == 36 and c.get('gameHours') == 18 and c.get('filmHours') == 18 and c.get('usedGameHours') == 0 and c.get('usedFilmHours') == 0 and c.get('usedHours') == 0 and c.get('buildTeamDone') is False and 'buildTeamDoneWhen' in c, str({x: c.get(x) for x in ('hours', 'gameHours', 'filmHours', 'usedHours', 'usedGameHours', 'usedFilmHours', 'buildTeamDone')}))
nums = hits(r'\b18\b[^.]{0,40}\b(hours|held|for the game)|(first|second) 18\b')
print(f'      READ every line that types 18 hours: {where(nums)}')

head('B. gates and the live address')
old('a gate that needs the address with no other way', r'^Gate:.*(live address|deployed address)', r'question to (Brandon|him) logged')
hs7 = [(f, i, l) for f, i, l in hits(r'^\| [0125] \|.*live address', r'question to Brandon logged|own server') if f == Q07]
fact('07 deliverable rows 0, 1, 2, 5: each names the second way', not hs7, where(hs7))
new('B1 gate met by the address or the logged question', r'[Aa] gate line that names the live address is met by', [A, B08, CFG])
new('B2 a status carries screenshots and a short clip and says why', r'(?s)[Uu]ntil (the live address|it|the address|your Vercel address) exists(, a status carries|: while a (private )?working copy( for his play)? is up[^.]{0,80}; with none up, a status carries|, a status gives the address of the private working copy[^.]{0,80}\. With none up, a status carries|, a status gives the address of the private working copy with screenshots while one is up; with none up, it carries) screenshots and a short clip and says why', [A, B08, M05, K10, CFG])
new("B3 the build machine's own server stands in, repeated at the address", r"build machine's own server", [A, B08, Q07, Q09, M05])
new('B4 a play review without the address is still delivered', r'play review (whose (live )?address does not exist yet )?is still delivered', [A, B08, K10, CFG, M05])
for n in (81, 91, 120, 159):
    l = F[B08][n - 1]; fact(f'08 line {n} is a gate with the second way', l.startswith('Gate:') and ('own server' in l or 'question to Brandon logged' in l))

head('C. the host is his Vercel')
old('the host is the Builder to choose', r"[Cc]hooses? a (static )?host|host (is|stays) (the Builder's|yours) to choose|[Cc]hoose the host|any static host|a static host of (its|your) choice")
old('another host named', r'GitHub Pages|Netlify|Cloudflare|pplx\.app|perplexity\.ai/apps', r'no link|nothing to perplexity')
old('the old commit of the shared rules', r'f3d58b2')
m = re.search(r'C\. The host\..*?"(.*?)"', partner); hw = m.group(1)
qh = hits(re.escape('"' + hw + '"'))
fact('C1 his words: once in AGENTS.md, once in the config, nowhere else', sorted(f for f, i, l in qh) == [A, CFG], where(qh))
fact('C1 config hosting.hisWords, said, relayedBy', cfg['hosting'].get('hisWords') == hw and '1:23 PM MT' in cfg['hosting'].get('said', '') and '1:52 PM MT' in cfg['hosting'].get('relayedBy', ''))
frag = hits(r'host the review pages|point of our sale|nothing to perplexity'); 
fact('C1 no part of his words quoted elsewhere', {f for f, i, l in frag} <= {A, CFG}, where(frag))
new('C1 a Vercel project of his', r"Vercel project of (Brandon's|yours|his)|Brandon's Vercel project|his Vercel|Vercel: a project of Brandon's", [A, B08, Q09, M05, M03, S01, K10, P, CFG])
vp = hits(r'Vercel'); pt = [(f, i, l) for f, i, l in vp if f not in (A, CFG) and not re.search(r'AGENTS\.md|The live address|step 14|Phase 0|Hosting and the live address|PERPLEXITY-FACTS|your words|of yours|Vercel ignore|[Vv]ercel\.json|vercelignore', l)]
print(f'      READ lines that name Vercel with no pointer to AGENTS.md or to the place that has it: {where(pt)}')
new('C2 no other host, no link to Perplexity', r"[Nn]o other host stands in for it in anything a visitor is given( \(Partner's reading, in the next sentence\))?, and no link of the game points to an address of Perplexity", [A, B08, M05, CFG])
new('C3 from repo.branch only, from the built dist/', r'from `?repo\.branch`? only,? (and )?from the built `?dist/`?', [A, B08, Q09, M05, CFG])
new("C3 no build for an agent's branch", r"[Nn]o build (is made )?for an agent's branch", [A, B08, M05, CFG])
new('C3 .vercelignore keeps the planning record out', r'\.vercelignore`? (keeps|kept) the planning record', [A, B08, Q09, M05, CFG])
new('C4 a new project, a domain or any paid extra is a question of spend and goes to Partner (KIT-24, M5)', r'[Aa] new Vercel project, a domain or any paid extra is a question of spend\. It goes to Partner in one line', [A, B08, M05, CFG])
c5 = re.search(r'C5\. STATED.*?\n(- https.*?)\n(- https.*?)\n', kit15, re.S)
for n, line in enumerate(c5.groups(), 1):
    body = line[2:].strip(); url = body.split(' : ')[0]
    vals = []
    for f, i, l in hits(re.escape(url)):
        l2 = l.replace('`vercel.json`', 'vercel.json'); s = l2[l2.index(url):]; e = s.find('UNKNOWN.') if n == 2 else s.find('to false.`')
        vals.append((f'{f}:{i}', s[:e + (8 if n == 2 else 10)]))
    vals.append(('KIT-15', body))
    same(f'C5 Vercel page {n} as KIT-15 gave it', vals)
new('C6 the connector is not connected; UNKNOWN whether the chat can deploy', r'Vercel connector exists for his account and is not connected', [A, B08, M05])
new('C7 how a deploy is started is the Builder to choose and prove in Phase 0', r"[Hh]ow a deploy is started.{0,160}(yours|the Builder's) to choose and prove in (Phase 0|this phase)", [A, B08, M05])
c8 = ['Every push that Vercel builds now costs build minutes.', 'Do not cut needed deploys for it; do not multiply them either.', 'A refused or blocked deploy is reported to Partner at once.', 'Seats, add-ons, domains, budgets and plan settings are his spend. A builder asks him first.']
fact('C8 the four sentences are in PERPLEXITY-FACTS.md, section Vercel plan, outside the paragraph and the sentence that KIT-28 and KIT-30 leave out', all(s in facts[facts.index('## Vercel plan'):] for s in c8))
new('C8 the four sentences word for word', re.escape(' '.join('`' + s + '`' for s in c8)), [A, B08, M05], r'costs build minutes|multiply them|his spend')
new("C9 the film's review page is under Partner's audit", r"under Partner's audit", [A, B08, Q09, M05, CFG])
new('C10 the shared rules at 7921650', r'7921650', [A, P, CFG, Q07, L04])
fact('C10 config kit.sharedRulesCommit', cfg['kit'].get('sharedRulesCommit') == '7921650')

head('D. a push that fails')
old('stop after one retry', r'after one retry|fails twice|push (fails|failed) (again|a second time)|second failed push|retry once, then stop')
new('D1 keep working, try again after every commit', r'(tr(y|ies)|tried) (the push )?again after every commit', [A, B08, CFG])
new('D2 60 minutes, one line to Project Planner, stop', r'pushRetryMinutes', [A, B08, CFG])
new('D2 the blocker line', re.escape('`BLOCKED: cannot push to the repo.`'), [A, B08])
new('D3 the reason', r"GitHub's sign-in has dropped for over 15 minutes twice", [A, B08, CFG])
fact('D config working.pushRetryMinutes is 60', cfg['working'].get('pushRetryMinutes') == 60)
sixty = hits(r'\b60 minutes|\b60\b.{0,20}guard|\(60\)')
print(f'      READ every line that types the 60: {where(sixty)}')

head('E. the comparison sets')
old('the Builder asks Partner for the sets', r'(?<!does not )(?<!do not )(asks?|mails?|sends?) Partner (one line )?(for|about) (the )?(comparison )?sets|asked Partner for (the )?sets|Partner (is|was) asked for the sets')
old('the sets wait for Partner to lay them', r'until Partner (lays|sends|supplies)|Partner (lays|sends|supplies) the sets')
new('E1 the sets do not exist anywhere (STATED by Partner)', r'STATED by Partner, Dec 2, 2026: the sets do not exist anywhere', [Q07, B08, L04, P])
new('E1 chosen by Brandon, rule 28', r"(chosen by Brandon|yours to choose) \((`?kit/shared/quality-bar\.md`?, )?rule 28\)", [Q07, B08, L04, P, K10])
new('E1 Partner puts a proposed set to him on Dec 3, 2026', r'proposed set (to him |)on Dec 3, 2026', [Q07, B08, L04, P, K10])
new('E1 by an addendum of Project Planner', r'gets them by an addendum( of Project Planner)?( \(`kit/addenda/`\))? once (he has|you have) picked', [Q07, B08, L04, P, K10])
new('E2 not scored: no comparison sets', re.escape('`not scored: no comparison sets`'), [Q07, B08, P, K10, L04])
new("E2 no critics' number, his eye at the play reviews is the pass", r"(his|your) eye at the play reviews is the pass", [Q07, P, K10, L04])
new('E3 the Builder does not ask Partner', r'does not ask Partner for (the sets|them)', [Q07, B08, L04, P])
e4 = "Partner's reading of Dec 2, 2026, on a PROPOSAL of Project Planner: it is `kit/shared/HOUSE-RULES.md`, rule 3, `the build shows Brandon where it stands and asks`, with the missing number named. An addendum changes it if Brandon says otherwise."
new('E4 the last sentences of the rule', re.escape(e4), [Q07, B08])
fact('E4 the words of rule 3 are in HOUSE-RULES.md', 'the build shows Brandon where it stands and asks' in house)
r1 = F[Q07][130].lstrip('- '); r2 = F[B08][182].lstrip('- '); r2 = r2.replace(' The same words stand in `kit/07-QUALITY-BAR.md`, The critics.', '')
same('E4 the rule in 07 line 131 and 08 line 183', [('07:131', r1), ('08:183', r2)])

head('F. the check of the approved pictures')
old('a failed check stops at once', r'(hash|check).{0,60}(differs|fails).{0,40}(stop|BLOCKED)', r'restore')
new('F1 restore once from origin/main, check again', r'restores? `?references/approved/`? from `?origin/main`? once', [A, B08, L06, M05])
new('F1 stop only if it still differs', r'[Ss]tops? only if the folder still differs', [A, B08, L06, M05])
new('F1 the blocker line', re.escape('`BLOCKED: the reference images are not approved.`'), [A, B08, L06])
new('F1 logged in kit/PROGRESS.md', r'(fault and the restore|Log the fault and the restore).{0,30}`kit/PROGRESS\.md`', [A, B08, L06])

head('G. M10')
m10 = [l for l in F[Q07] if l.startswith('| M10 ')][0]
fact('07 M10 allows named as not reached', 'fired at least once across the runs, or is named as not reached' in m10)
new('G fired at least once, or named as not reached', r'named as not reached', [Q07, M03, M05])
old('every event must fire, with no other way', r'every (sound )?event.{0,60}fired at least once', r'not reached')

head('H. F9 carries the live address')
f9 = [l for l in F[Q09] if l.startswith('| F9 ')][0]
fact('09 F9 names the live address and Play it', 'live address' in f9 and '`Play it`' in f9)

head('I. Render host')
ri = 'Render host: Cloud (not a choice of host: the host of the film\'s final render is asked with the resolution)'
fact('10 opening prompt line', ri in F[K10])
old('Render host: Cloud with the old bracket', r'^Render host: Cloud \(the host')

head('J. the status he can ask for')
new('J live address and the newest screenshots', r'with the live address and the newest screenshots attached', [K10])
old('the film wording for the game status', r'Post a status now.*newest preview(?! too)')

head('K. leftovers of the template')
for f, n in ((S02, 86), (S02, 88), (S01, 79), (S02, 119), (L06, 315)):
    print(f'  READ {f}:{n}: {F[f][n - 1][:330]}')
old('a fill inside a template sentence', r'none in the plan\b|: not stated(?! by Brandon)|\(not stated\)|: n/a\b')
ns = hits(r'not stated by Brandon'); print(f'      READ lines that say not stated by Brandon, each a whole sentence: {where(ns)}')

head('L. config kit.commitNote')
fact('the sentence of KIT-15, true after the lay, stands first (KIT-23 adds one sentence after it)', cfg['kit']['commitNote'].startswith('The first commit of the kit, written here and in kit/PROGRESS.md, Status, by Project Planner.'), cfg['kit']['commitNote'])
old('the note of what the lay does', r'replaces both at the lay|The token stands here')

head('M. 02 line 99')
old('the ban on exclamation points', r'exclamation')
print(f'  READ {S02}:99: {F[S02][98][:400]}')
fact('02:99 labelled STATED by Partner, Dec 2, 2026', 'STATED by Partner, Dec 2, 2026' in F[S02][98] and 'no long dashes in copy written for him' in F[S02][98])

head('N. the title of the build chat')
new('Dusk Knight (Building)', r'Dusk Knight \(Building\)', [A, K10, CFG])
old('another title for the build chat', r'Dusk Knight \((Build|Builder|Planning|Reference)\)|title of (this|the build) chat is `(?!Dusk Knight \(Building\))')
fact('config chatTitle', cfg.get('chatTitle') == 'Dusk Knight (Building)')

head('Answer 4. no gate passes because tries ran out')
a4 = 'No gate passes and no unit counts as done because tries ran out.'
old('a check met or passed after the last try', r'(counts|counted|logged|marked) as (met|passed|done|green) after|after \d+ attempts.{0,60}(met|passes|counts as done)|severe open item after 3 attempts|then (the gate|it) (passes|is met)')
new('the first sentence', r'[Nn]o gate passes and no unit counts as done because tries ran out', [A, CFG, B08, K10, M03])
new('the second sentence', r'[Ww]hen a guard( of `?working`?)? trips, the thing is logged as failed or open and shows in the next status', [A, CFG, K10])
fact('config working.label holds both', a4 in cfg['working']['label'] and 'When a guard of working trips, the thing is logged as failed or open and shows in the next status.' in cfg['working']['label'])
fact('08 line 14: met only when green', F[B08][13].startswith('- Machine check: met only when green.') and 'never met' in F[B08][13])
print('      READ every line that names a key of working:')
for f, i, l in hits(r'`working\.[A-Za-z]+`'):
    for m in re.finditer(r'[^.]*`working\.[A-Za-z]+`[^.]*\.', l): print(f'        {short(f)}:{i}: {m.group(0).strip()[:230]}')

head('Answer 7. the addendum line goes to Project Planner')
old('the addendum asked of Partner', r'(sends?|mails?|[Ss]end|[Mm]ail) Partner one line (that asks|asking) for an addendum|Partner (writes|lays) the addendum')
new('one line to Project Planner that asks for an addendum', r'(Project Planner one line that asks for an addendum|Project Planner was asked for its addendum)', [A, Q07, Q09])
new('Partner copied only if', r"(Copy Partner|Partner is copied) only if his approval there changes a house rule or needs something from another chat", [A, Q07])

head('Answer 11. ElevenLabs: 0, and the test first')
t2 = re.search(r'2\. Dec 2, 2026, 2:00 PM MT:\n"(.*?)"', his, re.S).group(1); last = t2[t2.index('Of course'):]
qs = hits(re.escape('"' + last + '"'))
fact('the last sentence of message 2 quoted exactly, each time with 2:00 PM MT', all('2:00 PM MT' in l for f, i, l in qs if f != CFG) and len(qs) > 0 and '2:00 PM MT' in cfg['sound']['test'].get('said', ''), where(qs))
fact('config sound.elevenLabsCredits is 0 and sound.test holds his words', cfg['sound'].get('elevenLabsCredits') == 0 and cfg['sound']['test'].get('hisWords') == last)
new('the reading: tokens are credits, side effects are sound effects', r'tokens (=|are) (ElevenLabs )?credits', [A, K10, CFG, B08])
new('the first batch of game-plan/SOUND.md', r'first batch of `?game-plan/SOUND\.md`?', [A, K10, CFG, B08])
new('the first status asks for the number of the test', r'asks? (him |you )?for (the number of the test|its number)', [A, K10, CFG, B08, P])
new('no call until he states a number', r'[Nn]o call,? (is made,? )?(not even a test,? )?until|stays (at )?0 until|No ElevenLabs call', [A, K10, B08, Q07, P])
figs = hits(r'28 calls|2,560|3,000 credits'); bad = [(f, i, l) for f, i, l in figs if not ('28 calls, 2,560 credits at the published rate; the first number proposed for it is 3,000 credits, a PROPOSAL of Project Planner' in l)]
fact('the figures 28, 2,560 and 3,000 stand only in the ruled sentence', not bad, f'typed in {where(figs)}')
old('a test without his number', r'(a|one) test (call|batch) (may|can) (be made|run)|test (is|may be) (made|run) (before|without) (his|a) number')

head('P. the opening prompt')
blk = '\n'.join(F[K10]); blk = blk[blk.index('```\nBUILD MODE') + 4:]; blk = blk[:blk.index('```')]
notes = [l for l in blk.split('\n') if l.startswith('Notes:')][0]
for nm, pat in (('the split and another split', r'18 hours for the game and 18 held back.*another split'), ('E2 and Partner brings the sets', r"critics' number until the comparison sets exist; Partner brings them"), ('his Vercel, asked once', r"Vercel project of Brandon's; the build asks him once"), ('the test first', r'test of the sound first, and the first status asks him for its number'), ('the music', r'The music is supplied by Brandon'), ('who decides (KIT-18, 4)', r'It asks Brandon only for what only he can give, and what would change the game comes to him once, through Partner\. The route is in AGENTS\.md, Who decides and who is asked'), ('the review checks, no number', r'2:07 PM MT, name review checks and no number of them')):
    fact('Notes: ' + nm, bool(re.search(pat, notes)))
fact('Music file: None and ElevenLabs budget: 0 (no calls)', any(l.startswith('Music file: None') for l in blk.split('\n')) and any(re.match(r'ElevenLabs budget: 0 \(no calls\)', l) for l in blk.split('\n')), str([l for l in blk.split('\n') if l.startswith(('Music file', 'ElevenLabs'))]))
old('the old sentence of the Notes (KIT-18, 4)', r'makes the small decisions itself and asks Brandon only what would change the game')
op = open(SW + '/shared/openers.md', encoding='utf-8').read(); ob = op[op.index('\nBUILD MODE\n') + 1:]; ob = ob[:ob.index('```')]
fo = [l.split(':')[0] for l in ob.strip().split('\n')[1:] if ':' in l]; fk = [l.split(':')[0] for l in blk.strip().split('\n')[1:] if ':' in l]
fact('the fields are those of kit/shared/openers.md, in its order', fo == fk, f'{len(fk)} fields')

head('Q. the music is supplied by Brandon')
m3 = re.search(r'3\. Dec 2, 2026, 2:03 PM MT:\n"(.*?)"', his, re.S).group(1)
old('the sentence Q4 replaces', r'asks once, in a status, which files he will supply')
old('music generated or bought with credits', r'(generate|generates|generated) (the )?music|music (is|may be|can be) generated|credits? (for|go(es)? to) music', r'[Nn]o music is generated|no credit goes to music|none is generated|No music was generated|no credit went to music')
qs = hits(re.escape('"' + m3 + '"'))
fact('message 3 quoted exactly, each time with 2:03 PM MT', all('2:03 PM MT' in l for f, i, l in qs if f != CFG) and '2:03 PM MT' in cfg['sound']['musicSaid'].get('said', ''), where(qs))
nov = hits(r'"I can use royalty, free music"'); fact('Q1 every line with his words of Nov 27 on the music also has message 3', all(m3 in l for f, i, l in nov if f != CFG), where(nov))
new('Q1 no music is generated and no credit goes to music', r'([Nn]o music|none) (is|was) generated and no credit (goes|went) to music', [A, S01, M03, L06, B08, Q07, Q09, K10, CFG, P], r'none is generated')
print("  NOTE Q2, the addendum that names his files: replaced by ruling KIT-19, C1 (tools/kit19.py tests the new route)")
new("Q2 the plan's list: SOUND.md section 7 and music.tsv", r"`?game-plan/SOUND\.md`?, section 7,? and `?game-plan/sound/music\.tsv`?", [A, S01, M03, L06, B08, Q07, CFG, P])
new('Q3 the stingers: supplied, or cut from the head or the end of a track (in 06 it is point 6 of the rule since KIT-19)', r'stingers( of that list)? are music and come with the tracks: supplied, or cut on the build machine from the head or the end of a track|six stingers are cut from the head or the end of his tracks, or are short pieces he supplies', [A, S01, M03, L06, B08, CFG])
new('Q4 the first status tells him which places still have no file (in 06 it is point 9 of the rule since KIT-19)', r'(tells (him|you) which places (of the game )?still have no (music )?file of (his|yours))|first status names the places with no file and asks once', [A, S01, M03, L06, B08, K10, CFG, P])
new('Q4 music never holds a gate', r'[Mm]usic never holds a gate', [A, S01, M03, L06, B08, Q07, K10, CFG, P])
cnt = hits(r'18 tracks|6 stingers|\b(six|eighteen) (stingers|tracks)'); print(f'      READ lines that type the counts of the music list: {where(cnt)}')

head('R. his words of 2:07 PM MT')
m5 = re.search(r'5\. Dec 2, 2026, 2:07 PM MT.*?\n"(.*?)"', his, re.S).group(1); r1 = m5[m5.index('once we start building'):m5.index('need my eyes.') + 13]
qs = hits(re.escape('"' + r1 + '"'))
fact('R1 quoted exactly once in AGENTS.md and once in 10-KICKOFF, with 2:07 PM MT, nowhere else', sorted(f for f, i, l in qs) == [A, K10] and all('2:07 PM MT' in l for f, i, l in qs), where(qs))
frag = hits(r'hands off\. |in the moment decisions|need my eyes'); fact('R1 no part of them quoted elsewhere', {f for f, i, l in frag} <= {A, K10}, where(frag))
old('the three were not answered', r'not answered when (the|this) kit was written|sent to (him|you|Brandon) on Dec 2, 2026, about 10:58 AM MT, and not answered')
new('R2 name review checks and no number of them', r'2:07 PM MT.{0,90}name review checks and no number of them', [A, B08, Q07, K10, P, CFG])
new('R2 the three stay a PROPOSAL he may change in the chat', r'stay a PROPOSAL( of Project Planner)? (that )?(he|you) may change in the chat', [A, B08, Q07, K10, P, CFG])
new('R2 PLAN.md line 593 cited', r'`PLAN\.md`, line 593', [A])
plan = open('/tmp/plan_5cf695e2/PLAN.md', encoding='utf-8').read().split('\n')
fact('PLAN.md line 593 holds He should never not be working and Nov 29, about 5:41 PM', 'He should never not be working' in plan[592], plan[592][:140])
new('KIT-18, 3: the last section of PLAN.md', r'last section', [A])

head('KIT-16. who decides and who is asked')
pp = 'https://www.perplexity.ai/computer/tasks/145f5686-3531-413b-a454-e636ea548c81'; pa = 'https://www.perplexity.ai/computer/tasks/bdbb2938-8540-483e-906c-8485c8c301e1'
urls = [(f, i, u) for f, i, l in hits(r'perplexity\.ai/computer/tasks/') for u in re.findall(r'https://www\.perplexity\.ai/computer/tasks/[0-9a-f-]+', l)]
fact('every address of a chat is one of the two of KIT-16', all(u in (pp, pa) for f, i, u in urls), '; '.join(f'{short(f)}:{i} {"Project Planner" if u == pp else "Partner" if u == pa else u}' for f, i, u in urls))
fact('config contacts', cfg['contacts'].get('projectPlanner') == pp and cfg['contacts'].get('partner') == pa)
for f, i, u in urls:
    l = F[f][i - 1]; seg = l[max(0, l.index(u) - 160):l.index(u)]
    who = 'Project Planner' if u == pp else 'Partner'
    fact(f'{short(f)}:{i} the address stands with the name {who}', who.split()[0] in seg or ('projectPlanner' if u == pp else 'partner') in seg)
fact('AGENTS.md has the section and items 1 to 7', '## Who decides and who is asked' in F[A] and all(any(l.startswith(f'{n}. ') for l in F[A][F[A].index('## Who decides and who is asked'):F[A].index('## The live address')]) for n in range(1, 8)))
old('a question about the game put to Brandon', r"(ask|asks) (Brandon|him) (in (the|this) chat|what|which|whether|how)|[Bb]randon decides (in the chat)?|his to decide in the chat|(question|gap|fault) (is|goes|is put) to Brandon|ask Brandon (about|whether|which|what)", r'rule 22|HOUSE-RULES 22|resolution|render|only he can give')
new('S5 none is put to Brandon in the chat', r'([Nn]one( of this)?|[Nn]o question.{0,40}) (is |)put to (Brandon|him|you) in the chat|never put to him in the chat|neither is put to you in the chat', [A, B08, M05, K10, CFG])
s6 = [('an account action', r'[Aa]ccount action'), ('ElevenLabs credits', r'ElevenLabs credits'), ('music files', r'music files'), ('approval of a play review', r'approval of a play review'), ('final resolution and the render host', r'final resolution and the render host'), ('choices of the film', r'choices of the film'), ('measurement page on his phones (KIT-18, 2)', r'measurement page on (his|your) own phones'), ('approval of a picture drawn in the build (KIT-17)', r'approval of a (reference )?picture drawn in the build')]
la = [l for l in F[A] if l.startswith('6. Some things stay with Brandon')][0]; lk = [l for l in F[K10] if l.startswith('- Some things you are still asked for')][0]
for nm, pat in s6: fact(f'S6 {nm}: AGENTS.md item 6 and 10-KICKOFF', bool(re.search(pat, la)) and bool(re.search(pat, lk)))
new('S7 a status lists the picks still open with Project Planner', r'lists the picks.{0,60}(still open|open with Project Planner)', [A])

head('KIT-17. a picture drawn in the build needs his approval')
old('shown, not asked', r'shown, not asked|needs no approval|without his approval|no approval (of his )?is needed|does not need (his|Brandon)')
dr = hits(r"(draws? (itself|first)|drawn (first|in the build|for a thing)|picture of yours|working picture)")
bad = [(f, i, l) for f, i, l in dr if re.search(r'drawn (first|in the build|for a thing)|draws itself', l) and not re.search(r'approv', l)]
print(f'  READ lines on a picture the Builder draws: {where(dr)}')
print(f'  READ of those, lines that name such a picture and do not say approve: {where(bad)}')
new('not a critic target until he approves it', r"(not|never) a critic('s)? target(:| until he approves)", [A, M03, L06, Q07, B08])
new('the build does not wait for his answer', r'[Bb]uild does not wait for his answer|the build does not wait', [A, M03, L06, B08, K10])

head('KIT-18. the quarter of rule 50')
fact('rule 50 of quality-bar.md names a quarter of the quality hours', 'a quarter of the quality hours are used' in qb)
qu = hits(r'quarter of'); print(f'  READ lines with a quarter: {where(qu)}')
new('a quarter of quality.gameHours, 4.5 while the key holds 18, labelled', r"quarter of the game's quality hours, `quality\.gameHours`.{0,40}: 4\.5 hours while that key holds 18\. That is the reading of Project Planner, Dec 2, 2026.{0,120}Partner confirmed it on Dec 2, 2026, 3:32 PM MT\.", [B08])
fact('08 line 129 names the key', '`quality.gameHours`' in F[B08][128] and 'quarter' in F[B08][128], F[B08][128][150:330])
f45 = hits(r'\b4\.5\b'); fact('4.5 is typed only beside the key', all('quality.gameHours' in l for f, i, l in f45), where(f45))

print(f'\ntests: {nt}; faults counted by this script: {len(faults)}')
for f in faults: print('  ', f)
