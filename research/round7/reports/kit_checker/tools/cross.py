#!/usr/bin/env python3
"""Check 5 (the files agree) on a merged kit dir. Usage: cross.py <kit_dir>"""
import sys, os, re, json
BRIEF = open('/home/user/workspace/dk_decisions/round7/lead/kit/KIT-BRIEF.md', encoding='utf-8').read()
OPENERS = open('/home/user/workspace/studio-workflow/shared/openers.md', encoding='utf-8').read()
KITFILES = ['AGENTS.md', 'kit/00-README.md', 'kit/01-BRIEF.md', 'kit/02-SUBJECT.md', 'kit/03-METHOD.md',
            'kit/04-LOOK.md', 'kit/05-ARCHITECTURE.md', 'kit/06-ASSETS.md', 'kit/07-QUALITY-BAR.md',
            'kit/08-BUILD-ORDER.md', 'kit/09-QA-GAUNTLET.md', 'kit/10-KICKOFF.md', 'kit/PROGRESS.md',
            'kit/CLOCK.json', 'kit/addenda/README.md', 'config/showcase.json']
UNITS = ['sample'] + [f'land-{i}' for i in range(1, 9)] + ['rider', 'arsenal', 'screens-run', 'screens-menus', 'game', 'film']
PHASES = {0: 'Ground truth', 1: 'The first playable run', 2: 'Engine and blockout', 3: 'The look sample (quality team)',
          4: 'The remaining units (build team)', 5: 'The whole product', 6: 'Quality finish and delivery'}
TPL_CMDS = 'build caps budget clock look status still crops compare sheet seq measure pack gate determinism audiomap cut mix animatic film loop stress render:local keep review hostcheck'.split()
ADD_CMDS = ['data', 'bots', 'replay', 'probe', 'packs']
WINDOWS = {'1920x1080', '2048x1536', '1179x2556', '2556x1179'}

def main():
    kit = sys.argv[1]
    F = {}
    for f in KITFILES:
        p = os.path.join(kit, f)
        if os.path.exists(p): F[f] = open(p, encoding='utf-8').read()
    print('files:', ', '.join(F)); print('absent:', ', '.join(f for f in KITFILES if f not in F) or 'none')
    faults = 0
    def fault(msg):
        nonlocal faults; faults += 1; print('  FAULT:', msg)
    cfg = None
    if 'config/showcase.json' in F:
        try: cfg = json.loads(F['config/showcase.json'])
        except Exception as e: fault(f'config/showcase.json is not valid JSON: {e}')
    md = {f: t for f, t in F.items() if f.endswith('.md')}

    print('\n== a. config: the keys the brief names, and their values')
    if cfg is not None:
        def get(path):
            o = cfg
            for k in path.split('.'):
                if not isinstance(o, dict) or k not in o: return KeyError
                o = o[k]
            return o
        want = {'name': 'Dusk Knight', 'slug': 'dusk-knight', 'repo.url': 'https://github.com/BrandonChurch93/Top-Down-Rouge-Like-Game', 'repo.branch': 'main',
                'quality.aim': 9, 'quality.minimum': 7, 'quality.hours': 36, 'sound.elevenLabsCredits': 0}
        for k, v in want.items():
            g = get(k)
            if g is KeyError: fault(f'config key {k} is missing')
            elif g != v: fault(f'config {k} is {g!r}, the brief says {v!r}')
            else: print(f'  ok {k} = {g!r}')
        for k in ['seed', 'repo.maxFileMb', 'units', 'keys', 'export.files', 'film', 'formats', 'settled']:
            g = get(k)
            if g is KeyError: fault(f'config key {k} is missing')
            else: print(f'  present {k}: {json.dumps(g)[:300]}')
        film = get('film')
        if isinstance(film, dict):
            nn = {k: v for k, v in film.items() if v is not None and not k.startswith('_') and k not in ('note', 'comment')}
            if nn: fault(f'config film has values that are not null before the film addendum: {nn}')
        mf = get('repo.maxFileMb')
        if mf is not KeyError and mf != 50 and mf != 49: print(f'  READ: repo.maxFileMb is {mf}; the brief says under 50 MB')
        us = get('units')
        ids = None
        if isinstance(us, list): ids = [u['id'] if isinstance(u, dict) else u for u in us]
        elif isinstance(us, dict): ids = list(us.keys())
        if ids is not None:
            if ids != UNITS: fault(f'config units are {ids}; the brief has {UNITS}')
            else: print('  ok units ids equal the brief, in order')
    else: print('  config not present yet')

    print('\n== b. unit ids in each file (backticked)')
    cand = re.compile(r'`((?:land|lands|screens|screen|look|sample|rider|arsenal|game|film|whole|unit)[A-Za-z0-9_-]*)`')
    for f, t in md.items():
        found = {}
        for m in cand.finditer(t): found[m.group(1)] = found.get(m.group(1), 0) + 1
        odd = [k for k in found if k not in UNITS]
        named = [u for u in UNITS if u in found]
        miss = [u for u in UNITS if u not in found]
        print(f'  {f}: names {len(named)} of {len(UNITS)}' + (f'; not named: {miss}' if miss and named else '') + (f'; OTHER TOKENS: {odd}' if odd else ''))
        for m in re.finditer(r'`land-(\d+)`', t):
            if not 1 <= int(m.group(1)) <= 8: fault(f'{f}: unit id land-{m.group(1)}')
    if 'kit/PROGRESS.md' in F:
        rows = re.findall(r'^\| `?([a-z][a-z0-9-]*)`? \| not started', F['kit/PROGRESS.md'], re.M)
        if rows != UNITS: fault(f'kit/PROGRESS.md Units rows are {rows}; the brief has {UNITS}')
        else: print('  ok kit/PROGRESS.md Units rows equal the brief')

    print('\n== c. phase names')
    for f, t in md.items():
        seen = set()
        for m in re.finditer(r'Phase (\d)\b(?: ·|:|,| \(|\. | -)? ?\(?([A-Z][A-Za-z ()]{3,48})?', t):
            n = int(m.group(1)); name = (m.group(2) or '').strip()
            if not name: continue
            ok = PHASES.get(n) is not None and (name.startswith(PHASES[n]) or PHASES[n].startswith(name.rstrip(') ')) or name.rstrip(') ').startswith(PHASES[n].split(' (')[0]))
            if not ok and (n, name) not in seen:
                seen.add((n, name)); print(f'  READ {f}: Phase {n} followed by: {name!r} (brief: {PHASES.get(n)!r})')
        for m in re.finditer(r'^\| (\d) \| ([^|]+)\|', t, re.M):
            pass
        for h in re.findall(r'^## Phase (\d) · (.+)$', t, re.M):
            if PHASES.get(int(h[0])) != h[1].strip(): fault(f'{f}: heading Phase {h[0]} · {h[1]}; the brief has {PHASES.get(int(h[0]))!r}')
        if re.search(r'rough cut', t, re.I): print(f'  READ {f}: the words rough cut appear (the template name of Phase 1): lines ' + str([i + 1 for i, l in enumerate(t.split(chr(10))) if re.search('rough cut', l, re.I)]))
        for m in re.finditer(r'Phase (\d+)', t):
            if int(m.group(1)) > 6: fault(f'{f}: Phase {m.group(1)}')

    print('\n== d. the play reviews and the approval lines')
    for f, t in md.items():
        c = [len(re.findall(r'Play review %d approved' % i, t)) for i in (1, 2, 3)]
        var = set(m.group(0) for m in re.finditer(r'[Pp]lay[- ][Rr]eview ?\d[^.\n|`]{0,40}approv\w+|approv\w+[^.\n|`]{0,30}[Pp]lay[- ][Rr]eview ?\d', t)) - {f'Play review {i} approved' for i in (1, 2, 3)}
        n = len(re.findall(r'[Pp]lay[- ]reviews?', t))
        if n or any(c): print(f'  {f}: play review named {n}x; exact approval lines {c}' + (f'; OTHER WORDINGS: {sorted(var)}' if var else ''))
        for m in re.finditer(r'[Pp]lay[- ]review (\d+)', t):
            if m.group(1) not in '123': fault(f'{f}: {m.group(0)}')
        for m in re.finditer(r'\b(four|five|two|4|5|2) play reviews', t): fault(f'{f}: {m.group(0)}')
        for i, l in enumerate(t.split('\n'), 1):
            if re.search(r'review stop', l, re.I) and re.search(r'\b(waits?|stops?|pauses?|halts?|holds?)\b', l, re.I) and 'play review' in l.lower():
                print(f'    read L{i}: {l.strip()[:260]}')

    print('\n== e. helper commands')
    arch = F.get('kit/05-ARCHITECTURE.md', '')
    table_cmds = set()
    for row in re.findall(r'^\| (`[^|]+) \|', arch, re.M):
        table_cmds |= set(re.findall(r'`([a-z:]+)`', row))
    if arch:
        for c in TPL_CMDS + ADD_CMDS:
            if c not in table_cmds: fault(f'kit/05-ARCHITECTURE.md command table lacks {c}')
        extra = table_cmds - set(TPL_CMDS) - set(ADD_CMDS)
        if extra: print(f'  READ: commands in the table that neither the template nor the brief names: {sorted(extra)}')
    known = (table_cmds or set(TPL_CMDS + ADD_CMDS)) | {'test', 'dev', 'lint', 'install', 'ci'}
    for f, t in F.items():
        used = set(re.findall(r'npm run ([a-z:]+)', t))
        bad = used - known
        if bad: fault(f'{f}: npm run {sorted(bad)} is not in the command table of 05-ARCHITECTURE' + ('' if arch else ' (05 not present yet: compared with template plus brief)'))

    print('\n== f. names of delivered files')
    name_rx = re.compile(r'Dusk Knight - [^`"|\n]*?(?=`|"|\||$|\)|,| and | \(|; |\. )')
    sets = {}
    for f, t in F.items():
        s = set(x.strip().rstrip('.') for x in name_rx.findall(t))
        if s: sets[f] = s
    if cfg is not None:
        ef = cfg.get('export', {}).get('files')
        vals = []
        def walk(o):
            if isinstance(o, str): vals.append(o)
            elif isinstance(o, dict): [walk(v) for v in o.values()]
            elif isinstance(o, list): [walk(v) for v in o]
        walk(ef)
        sets['config export.files'] = set(v for v in vals if v.startswith('Dusk Knight'))
        nonname = [v for v in vals if not v.startswith('Dusk Knight') and ' - ' in v]
        if nonname: fault(f'config export.files has names that do not start with Dusk Knight: {nonname}')
        if len(vals) != len(set(vals)): fault('config export.files has a name twice (house rule 11)')
    allnames = set().union(*sets.values()) if sets else set()
    for nme in sorted(allnames):
        where = [f for f, s in sets.items() if nme in s]
        parts = nme.split(' - ')
        note = ''
        if len(parts) < 3: note = '  <- NOT <Project> - <What it is> - <Resolution>'
        print(f'  {nme!r}: {where}{note}')
    for f in ['kit/01-BRIEF.md', 'kit/09-QA-GAUNTLET.md', 'kit/10-KICKOFF.md', 'config export.files', 'kit/08-BUILD-ORDER.md', 'AGENTS.md']:
        if f in sets or f in F or f == 'config export.files' and cfg is not None:
            core = {'Dusk Knight - With Prompt - <Resolution>', 'Dusk Knight - Without Prompt - <Resolution>', 'Dusk Knight - Portfolio Looping Video - <Resolution>', 'Dusk Knight - Portfolio Screenshot - <Resolution>'}
            got = sets.get(f, set())
            def n2(x): return re.sub(r'<[^>]+>|\{[^}]+\}', '<R>', x)
            miss = [c for c in core if n2(c) not in {n2(g) for g in got}]
            if miss: print(f'  READ {f}: does not spell out {miss}')

    print('\n== g. the fixed views (brief 5a) in 02-SUBJECT and 07-QUALITY-BAR')
    brows = [l for l in BRIEF.split('\n') if re.match(r'\| `(sample|land-1|rider|arsenal|screens-run|screens-menus|game|film)`', l) and BRIEF.index(l) > BRIEF.index('### 5a')]
    brows = [l for l in BRIEF[BRIEF.index('### 5a'):BRIEF.index('## 6.')].split('\n') if l.startswith('| `')]
    for f in ['kit/02-SUBJECT.md', 'kit/07-QUALITY-BAR.md']:
        if f not in F: print(f'  {f} not present yet'); continue
        lines = F[f].split('\n')
        for r in brows:
            if r in lines: continue
            cells = [c.strip() for c in r.strip('|').split('|')]
            # every cell text present on one line?
            hit = [l for l in lines if cells[0] in l and all(c in l for c in cells[1:] if c)]
            if hit: print(f'  {f}: row {cells[0]} holds every cell of the brief word for word, but the line is not the brief line (extra columns or order): read')
            else:
                near = [l for l in lines if l.startswith('| ' + cells[0])]
                fault(f'{f}: the fixed views of {cells[0]} differ from the brief 5a' + (f'\n      brief: {r}\n      file : {near[0]}' if near else ' (no such row)'))
        for w in ['1920x1080', '2048x1536', '1179x2556', '2556x1179']:
            if w not in F[f]: print(f'  READ {f}: window {w} not named')
    a = F.get('kit/02-SUBJECT.md'); b = F.get('kit/07-QUALITY-BAR.md')
    if a and b:
        ra = [l for l in a.split('\n') if re.match(r'\| `(sample|land-|rider|arsenal|screens-|game|film)', l) and ('Still' in a) and l.count('|') >= 6]
        rb = [l for l in b.split('\n') if re.match(r'\| `(sample|land-|rider|arsenal|screens-|game|film)', l) and l.count('|') >= 6]
        for r in brows:
            ina = r in a.split('\n'); inb = r in b.split('\n')
            if ina != inb: fault(f'02 and 07 do not both carry the brief line for {r.split("|")[1].strip()}: 02 {ina}, 07 {inb}')
    for f, t in F.items():
        for m in re.finditer(r'\b(\d{3,4})\s?[x×]\s?(\d{3,4})\b', t):
            w = f'{m.group(1)}x{m.group(2)}'
            if w not in WINDOWS: print(f'  READ {f}: size {m.group(0)} is not one of the four windows of the brief')

    print('\n== h. the opening prompt')
    s9 = BRIEF[BRIEF.index('## 9.'):]
    want = re.search(r'```\n(BUILD MODE\n.*?)\n```', s9, re.S).group(1)
    k = F.get('kit/10-KICKOFF.md')
    if k:
        blocks = re.findall(r'```[a-z]*\n(BUILD MODE\n.*?)\n```', k, re.S)
        if not blocks: fault('kit/10-KICKOFF.md has no code block that opens with BUILD MODE')
        else:
            got = blocks[0]
            if got == want: print('  ok: the first BUILD MODE block equals the brief section 9 character for character')
            else:
                fault('kit/10-KICKOFF.md opening prompt differs from the brief section 9')
                import difflib
                for d in difflib.unified_diff(want.split('\n'), got.split('\n'), 'brief', 'kickoff', lineterm='', n=0): print('      ' + d[:400])
            fields = re.findall(r'^([A-Z][A-Za-z ]+):', re.search(r'## 1\. BUILD MODE\n\n```text\n(.*?)```', OPENERS, re.S).group(1), re.M)
            gotf = re.findall(r'^([A-Z][A-Za-z ]+):', got, re.M)
            if gotf != fields: fault(f'opening prompt fields {gotf} differ from the opener {fields}')
            else: print('  ok: the fields and their order are those of the BUILD MODE opener of shared/openers.md')
            if got.split('\n')[0] != 'BUILD MODE': fault('first line is not BUILD MODE')
            for b in blocks[1:]:
                for l in b.split('\n'):
                    if l.startswith('Project:') and l != 'Project: Dusk Knight': fault(f'kickoff prompt line {l!r}')
                    if 'Pull ' in l and 'https://github.com/BrandonChurch93/Top-Down-Rouge-Like-Game' not in l: fault(f'kickoff prompt line without the repo address: {l!r}')
    else: print('  kit/10-KICKOFF.md not present yet')

    print('\n== i. ElevenLabs: every line (must say 0, no call until he states a number)')
    for f, t in F.items():
        for i, l in enumerate(t.split('\n'), 1):
            if re.search(r'ElevenLabs|elevenLabs|11 ?labs|eleven labs', l, re.I):
                nums = re.findall(r'\b(\d[\d,]*)\s*(credits?|characters|USD|dollars)\b', l)
                flag = ''
                if any(n.replace(',', '') != '0' for n, u in nums): flag = '  <- A NUMBER OF CREDITS OTHER THAN 0'
                print(f'  {f} L{i}: {l.strip()[:330]}{flag}')
                if flag: faults += 1

    print('\n== j. the name')
    for f, t in F.items():
        for i, l in enumerate(t.split('\n'), 1):
            for m in re.finditer(r'dusk[\s_-]*k?night', l, re.I):
                g = m.group(0)
                if g in ('Dusk Knight', 'DUSK KNIGHT', 'dusk-knight'): continue
                inq = re.search(r'"[^"]*' + re.escape(g) + r'[^"]*"', l)
                print(f'  {"his words" if inq else "READ"} {f} L{i}: {g!r} :: {l.strip()[:200]}')
            l2 = l.replace('Top-Down-Rouge-Like-Game', '').replace('Top-Down Roguelike - Planning research.md', '').replace('Top-Down Roguelike - Systems research and proposals.md', '')
            for m in re.finditer(r'Rouge|Roguelite Game|Rougelite|Top-Down|Steedshift|Hoofstorm|ROUGELITE', l2):
                print(f'  READ {f} L{i}: {m.group(0)!r} :: {l.strip()[:200]}')
    if 'config/showcase.json' in F and cfg:
        for k in ('title', 'pageTitle', 'packageName', 'package'):
            if k in cfg: print(f'  config {k} = {cfg[k]!r}')

    print('\n== k. build kit against interface kit')
    for f, t in md.items():
        for i, l in enumerate(t.split('\n'), 1):
            low = l.lower()
            if 'references/kit' in l or 'kit-parts' in low or 'kit_parts' in low or re.search(r'kit (parts?|pieces?|painter|take|sheet)', low) or 'painted kit' in low or 'ui17' in low:
                # every 'kit' word that is not preceded by interface, and is not a path
                bare = [m.group(0) for m in re.finditer(r'(?<!interface )(?<![/`\w-])\bkit\b(?![/.\w-])', l, re.I)]
                if bare: print(f'  READ {f} L{i}: kit without the word interface on a line about the interface kit :: {l.strip()[:300]}')
            if re.search(r'interface kit', low) and re.search(r'`kit/', l) and 'references/kit' not in l:
                print(f'  read {f} L{i}: interface kit and kit/ on one line :: {l.strip()[:300]}')
            if re.search(r'\bbuild kit\b', low) and 'references/kit' in l:
                print(f'  read {f} L{i}: build kit and references/kit on one line :: {l.strip()[:300]}')

    print('\n== l. KIT-1: part states and pipeline/OVERRIDES.tsv')
    for f, t in md.items():
        for i, l in enumerate(t.split('\n'), 1):
            if re.search(r"(state|states|marked|registered|listed) [^.|]{0,40}`(working|finished|done|final|approved|complete|placeholder)`", l) or re.search(r'`(stand-in|built|fallback)`[^.\n]{0,60}`(working|finished|done|final|complete)`', l):
                print(f'  READ {f} L{i}: a part state other than stand-in, built, fallback? :: {l.strip()[:300]}')
            if re.search(r'overrid', l, re.I):
                ok = 'pipeline/OVERRIDES.tsv' in l
                print(f'  {"ok" if ok else "READ"} {f} L{i}: {l.strip()[:300]}')
        if re.search(r'OVERRIDES', t) and 'pipeline/OVERRIDES.tsv' not in t: fault(f'{f}: names an overrides file that is not pipeline/OVERRIDES.tsv')
    who = [f for f, t in md.items() if 'pipeline/OVERRIDES.tsv' in t]
    print('  files that name pipeline/OVERRIDES.tsv:', who)

    print('\n== m. folders and owners (lines to read against the brief section 6)')
    brief_folders = ['src/core/', 'src/sim/', 'src/data/', 'src/world/', 'src/scenes/', 'src/ui/', 'src/app/', 'src/film/', 'src/capture/', 'bots/', 'pipeline/', 'assets-src/', 'public/', 'audio/', 'cut/', 'tools/', 'references/', 'deliver/', 'out/', 'review/', 'kit/shared/']
    for f, t in md.items():
        srcs = set(re.findall(r'\b(src/[a-z-]+)/', t))
        odd = [s for s in srcs if s + '/' not in brief_folders]
        if odd: fault(f'{f}: folders under src/ that the brief does not have: {sorted(odd)}')
        for i, l in enumerate(t.split('\n'), 1):
            if re.search(r'(src/|bots/|pipeline/|assets-src/|audio/|cut/)', l) and re.search(r'(build team|quality team)', l):
                print(f'  {f} L{i}: {l.strip()[:260]}')

    print('\n== n. working values (lines with the required words) against the brief table')
    WV = 'working value, PROPOSAL of Project Planner, the Builder may change it and logs why'
    for f, t in md.items():
        for i, l in enumerate(t.split('\n'), 1):
            if WV in l: print(f'  {f} L{i}: {l.strip()[:420]}')
            elif re.search(r'working value', l, re.I): print(f'  READ (not the required words) {f} L{i}: {l.strip()[:420]}')


    print('\n== p. KIT-2: typeface, self-drawn pictures, ground view')
    for f, t in F.items():
        for i, l in enumerate(t.split('\n'), 1):
            if re.search(r'Vollkorn|Noto', l):
                old = bool(re.search(r'Vollkorn Bold (with|and) Noto Sans|Vollkorn Bold for headings', l)) or ('Noto Sans' in l and not re.search(r'lacks|missing|only for a character', l))
                print(f'  {"FAULT-OLD-WORDING" if old else "ok?"} {f} L{i}: {l.strip()[:360]}')
                if old: faults += 1
            for m in re.finditer(r'`(references/[a-z-]+)/', l):
                if m.group(1) not in ('references/approved', 'references/drafts', 'references/working', 'references/items', 'references/kit', 'references/study', 'references/anchors'):
                    print(f'  READ {f} L{i}: folder {m.group(1)}/ :: {l.strip()[:260]}')
            if re.search(r'references/(working|items)/', l): print(f'  kit-2.2 {f} L{i}: {l.strip()[:360]}')
            if re.search(r'\b(tilt|tilted|flat to the screen|ground view|LR230)\b', l, re.I):
                bad = bool(re.search(r'settled', l, re.I)) and not re.search(r'not (one of his )?settled|is not settled|no file calls', l, re.I)
                print(f'  {"READ-SETTLED?" if bad else "ground"} {f} L{i}: {l.strip()[:420]}')

    print('\n== o. CLOCK.json')
    if 'kit/CLOCK.json' in F:
        try:
            c = json.loads(F['kit/CLOCK.json'])
            if c.get('quality', {}).get('hours') != 36: fault(f"kit/CLOCK.json quality.hours is {c.get('quality', {}).get('hours')!r}")
            if c.get('quality', {}).get('pickedOn') != '2026-12-02': fault(f"kit/CLOCK.json pickedOn is {c.get('quality', {}).get('pickedOn')!r}")
            tpl = json.load(open('/home/user/workspace/studio-workflow/kit-template/kit/CLOCK.json'))
            for k, v in tpl.items():
                if k == 'quality':
                    for k2, v2 in v.items():
                        if k2 in ('hours', 'pickedOn'): continue
                        if c['quality'].get(k2, KeyError) != v2: fault(f'kit/CLOCK.json quality.{k2} is {c["quality"].get(k2)!r}, template {v2!r}')
                elif c.get(k, KeyError) != v: fault(f'kit/CLOCK.json {k} is {c.get(k)!r}, template {v!r}')
            ex = set(c) - set(tpl); ex2 = set(c.get('quality', {})) - set(tpl['quality'])
            if ex or ex2: print(f'  READ: keys added to CLOCK.json: {sorted(ex)} {sorted(ex2)}')
            print('  checked')
        except Exception as e: fault(f'kit/CLOCK.json: {e}')
    print(f'\nFAULTS counted by this script: {faults}')

if __name__ == '__main__':
    main()
