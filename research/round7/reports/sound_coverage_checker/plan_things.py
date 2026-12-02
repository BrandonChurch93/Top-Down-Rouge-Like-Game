# plan_things.py: the checker's own list of what in the plan a player would expect to hear.
# Made from the plan copy alone (never from coverage.tsv). Each thing:
#   cat (category), thing, file, line, needles (list of normalised strings; any one found in a coverage row's
#   `thing` or `plan_ref` makes that row a match), ctx (all must also be in the row), groups (cue groups expected)
import re
from lib import GP, STORE, lines, norm, split_row

T = []
def add(cat, thing, f, line, needles, groups='', ctx=(), how='table'):
    T.append(dict(cat=cat, thing=thing, file=f, line=line, needles=[(n if n.startswith('@') else norm(n)) for n in needles if n.strip()],
                  ctx=[norm(c) for c in ctx], groups=groups, how=how))

def find(L, pat, start=0):
    r = re.compile(pat)
    for i in range(start, len(L)):
        if r.search(L[i]): return i
    raise SystemExit('pattern not found: ' + pat)

def table_rows(L, start, stop=None):
    # rows of the first markdown table at or after line index start
    i = start
    while not L[i].startswith('|'): i += 1
    hdr = split_row(L[i]); i += 2
    out = []
    while i < len(L) and L[i].startswith('|') and (stop is None or i < stop):
        out.append((i + 1, split_row(L[i]))); i += 1
    return hdr, out

# ---------- systems: weapons, evolved forms, relics, fusions, statuses, mutations, mounts, pickups, screens
f = 'game-plan/GAME-PLAN-systems.md'; L = lines(GP + '/GAME-PLAN-systems.md')
i = find(L, r'^\| # \| Weapon \| Element')
for ln, c in table_rows(L, i)[1]:
    name = c[1]
    add('weapon', name + ': its attack', f, ln, [name], 'W', how='table')
    ev = c[9].split(':')[0].strip()
    add('weapon evolved', ev + ' (evolved ' + name + '): its attack', f, ln, [ev], 'W')
i = find(L, r'^\| Fusion \| Parents')
for ln, c in table_rows(L, i)[1]:
    add('weapon fused', c[0] + ' (fusion): its attack', f, ln, [c[0]], 'W')
i = find(L, r'^\| Relic \| Raises')
for ln, c in table_rows(L, i)[1]:
    add('relic', c[0] + ' (relic): taken or ranked', f, ln, [c[0]], 'XR')
i = find(L, r'^\| Status \| Element')
for ln, c in table_rows(L, i)[1]:
    for st in re.split(r', then | and ', c[0]):
        add('status', st.strip() + ' (status) takes hold on a foe', f, ln, [st.strip()], 'WXEPL')
ln = find(L, r'^- Crowd control\. Push') + 1
add('status', 'Push (crowd control)', f, ln, ['push'], 'WXEML', how='read')
add('status', 'Root (crowd control)', f, ln, ['root', 'snare'], 'WXE', how='read')
i = find(L, r'^\| Line \| Stage 1')
for ln, c in table_rows(L, i)[1]:
    line_name = c[0].split(',')[0]
    for k in (1, 2, 3):
        nm = c[k].split(':')[0].strip()
        add('mutation', '%s (%s mutation, stage %d): its effect' % (nm, line_name, k), f, ln, [nm], 'X')
ln = find(L, r'A new stage shows with a short glow') + 1
add('mutation', 'A new mutation stage shows (glow on the mount, line on the card)', f, ln, ['mutation stage', 'new stage', 'stage shows', 'stage is reached', 'stage arrives'], 'XR', how='read')
i = find(L, r'^\| Mount \| How it is won')
for ln, c in table_rows(L, i)[1]:
    nm = re.sub(r'\s*\(working name\)', '', c[0]).split(',')[0].strip()
    add('mount', nm + ' (mount): how it moves', f, ln, [nm], 'M', ctx=())
    add('mount voice', nm + ' (mount): its voice', f, ln, ['voice of the ' + nm], 'M')
i = find(L, r'^\| Pickup \| What it does')
for ln, c in table_rows(L, i)[1]:
    if c[0].startswith('Experience gem'):
        for g in ('small', 'middle', 'large'):
            add('pickup', 'Experience gem, %s: taken' % g, f, ln, [g + ' gem', 'gem ' + g, 'gem taken ' + g, 'experience gem taken ' + g], 'P')
    elif c[0].startswith('Gold coin'):
        add('pickup', 'Gold coin: taken', f, ln, ['gold coin', 'coin taken', 'coin'], 'P')
        add('pickup', 'Gold pouch: taken', f, ln, ['pouch'], 'P')
    else:
        add('pickup', c[0] + ': taken', f, ln, [c[0]], 'PRB')
ln = find(L, r'drop from breakable props') + 1
add('pickup', 'A breakable prop is broken and drops a pickup', f, ln, ['breakable', 'prop breaks', 'prop is broken', 'prop broken'], 'PAW', how='read')
ln = find(L, r'a new gem joins the nearest large gem') + 1
add('pickup', 'Gem merge: a new gem joins the nearest large gem', f, ln, ['merge', 'merged'], 'P', how='read')

i = find(L, r'^\| Screen \| Shows \| Player can')
SCREENS11 = table_rows(L, i)[1]
for ln, c in SCREENS11:
    scr = c[0]
    add('screen', 'Screen: ' + scr + ' (opens, closes)', f, ln, [scr.split(',')[0].split('(')[0]], 'URSAD')
    for ctl in [x.strip() for x in re.split(r',| or ', re.sub(r'\([^)]*\)', '', c[2])) if x.strip()]:
        if ctl.lower() in ('nothing', 'nothing; fades', 'fades', 'section 12'): continue
        add('control', 'Control: %s on %s' % (ctl, scr), f, ln, [ctl], 'URS', how='table cell split by script')

# ---------- systems prose: the knight, the run, results, gold, codex (read; the line is found by pattern)
def prose(cat, thing, pat, needles, groups, file=f, LL=L, ctx=()):
    add(cat, thing, file, find(LL, pat) + 1, needles, groups, ctx=ctx, how='read')
prose('knight', 'The knight is hit: outline pulse, recoil, safety window starts', r'^- A hit flashes the knight', ['hurt', 'knight is hit', 'takes a hit', 'rider is hit'], 'MXRPUS')
prose('knight', 'Contact damage on touching an enemy', r'^- Touching an enemy deals contact damage', ['contact'], 'MXEB')
prose('knight', 'Health comes back (Healing upgrade, Trolls Heart, Censer evolution, Holy mutation, healing pickup)', r'^- Health comes back from', ['heal', 'health back', 'health comes back'], 'MXPW')
prose('knight', 'Zero health with a revive owned: the fight freezes, the revive prompt shows', r'^- At zero health with a revive owned', ['revive prompt', 'fallen prompt', 'prompt opens'], 'URMS')
prose('knight', 'Rise again: health back, attacks cleared, near enemies pushed back', r'^- Rise again restores', ['rise again', 'rises', 'revive'], 'URMS')
prose('knight', 'Death moment: the knight falls, the mount rears', r'^- Without a revive, or on Fall', ['death moment', 'knight falls', 'knight dies', 'death of the knight'], 'MURS')
prose('knight', 'The horse stops when the thumb lifts; pushes off again', r'The horse stops when the thumb lifts', ['stop and settle', 'push off'], 'M')
prose('knight', 'Safety after a hand or chest closes (overlay_safety_s)', r'he cannot be hurt for `overlay_safety_s`', ['overlay safety', 'play starts again', 'hand closes', 'resume'], 'MURX')
prose('run', 'The level starts (run level 1, waves begin)', r'^4\. The level starts at run level 1', ['level starts', 'level start', 'level opens', 'run begins', 'start of a level'], 'URSA')
prose('run', 'Found-weapon banner as the level opens', r'^4\. The level starts at run level 1', ['found weapon banner', 'weapon revealed', 'found weapon'], 'UR')
prose('run', 'Experience bar fills: the card screen opens, the fight freezes', r'^5\. Gems fill the experience bar', ['level up', 'hand opens', 'card screen opens'], 'RU')
prose('run', 'An elite arrives (five times a level)', r'^6\. Elites arrive five times', ['elite arriv', 'arrival'], 'L')
prose('run', 'An elite withdraws when a boss is due and comes back after', r'^6\. Elites arrive five times', ['withdraw'], 'L')
prose('run', 'Boss warning, 3 seconds', r'^7\. Bosses arrive at set times', ['boss warning', 'war horn'], 'BSAUR')
prose('run', 'The field clears at a warning: ordinary enemies on screen die', r'^7\. Bosses arrive at set times', ['field clear', 'field falls', 'field is cleared', 'clearing'], 'BESA')
prose('run', 'The ring arena closes; waves and clock stop', r'^7\. Bosses arrive at set times', ['ring locks', 'ring closes', 'ring wall rises', 'wall rises', 'arena ring'], 'BAS')
prose('run', 'The boss dies and the ring breaks into gems', r'^7\. Bosses arrive at set times', ['ring breaks', 'wall breaks', 'breaks into'], 'BAS')
prose('run', 'A middle boss drops a chest; a caught Runner drops its war chest', r'^7\. Bosses arrive at set times', ['war chest'], 'BPR')
prose('run', 'The last kill ends the level: every gem and coin flies to the knight', r'^9\. The last kill ends the level', ['last kill', 'fly to', 'flies to', 'sweep', 'vacuum', 'level ends'], 'PRSBD')
prose('run', 'Victory screen: clear bonus, first-clear bonus', r'^9\. The last kill ends the level', ['victory'], 'SRU')
prose('run', 'Defeat screen', r'^10\. If health hits zero', ['defeat'], 'SRU')
prose('run', 'Results list the gold lines (gold counted)', r'^11\. Results \(victory UI11-2', ['gold line', 'gold lines', 'gold is counted', 'gold count', 'tally'], 'RU')
prose('run', 'Level clock: boss times, the timer parks', r'^Boss times from the spine', ['clock', 'timer'], 'UBRS')
prose('cards', 'Level-up hand: three cards shown', r'^### The card screen \(UI3-1\)', ['level up hand', 'hand opens', 'cards are dealt', 'cards dealt', 'level up'], 'RU')
prose('cards', 'A card is picked', r'^### The card screen \(UI3-1\)', ['card is picked', 'card picked', 'pick a card', 'card taken', 'card is taken', 'card chosen', 'choice card'], 'RU')
prose('cards', 'Reroll', r'^### The four buttons', ['reroll'], 'RU')
prose('cards', 'Banish', r'^### The four buttons', ['banish'], 'RU')
prose('cards', 'Hold', r'^### The four buttons', ['hold'], 'RU')
prose('cards', 'Skip', r'^### The four buttons', ['skip'], 'RU')
prose('chest', 'A chest drops from an elite or middle boss', r'^### Where chests come from', ['chest drops', 'chest falls', 'chest lands', 'drops a chest', 'chest appears'], 'RPLB')
prose('chest', 'The chest is touched: the chest screen opens', r'^### The chest screen \(UI13\)', ['chest opens', 'chest is touched', 'chest screen', 'chest opening'], 'RPU')
prose('chest', 'The chest pays 1, 3 or 5 items (the reveal of each item)', r'^### What a chest pays', ['item', 'reveal'], 'RS', ctx=['chest'])
prose('chest', 'Chest: Collect', r'^### The chest screen \(UI13\)', ['collect'], 'RU')
prose('chest', 'Chest: Skip the show', r'^### The chest screen \(UI13\)', ['skip'], 'RU', ctx=['chest'])
prose('chest', 'Chest: Redraw', r'^### The chest redraw', ['redraw'], 'RU')
prose('chest', 'Evolution plays on UI14', r'^### Evolution and fusion \(UI14\)', ['evolution'], 'RS')
prose('chest', 'Fusion plays on UI14', r'^### Evolution and fusion \(UI14\)', ['fusion'], 'RS')
prose('map', 'World map: a land is picked', r'^### The world map \(UI12-1', ['land is picked', 'pick a land', 'land picked', 'land banner', 'banner pressed', 'land chosen', 'map'], 'UAS')
prose('map', 'World map: fog lifts from a new land or level', r'the map with the new land.s fog lifting', ['fog'], 'URS')
prose('map', 'Mount won: the mount reveal after a lord', r'plays the mount reveal', ['mount reveal', 'mount won', 'mount is won'], 'RUSM')
prose('map', 'The ending plays', r'^10\. The eighth lord', ['ending'], 'SRU')
prose('map', 'The credits play', r'^10\. The eighth lord', ['credits'], 'SRU')
prose('gold', 'Permanent upgrade bought (UI11-3)', r'^### Permanent upgrades \(UI11-3\)', ['upgrade bought', 'buy', 'bought', 'purchase'], 'UR')
prose('gold', 'Refund on the Upgrades screen', r'^### Permanent upgrades \(UI11-3\)', ['refund'], 'UR')
prose('gold', 'Store: an item is bought with gold', r'^### The Store \(UI16, layout B\)', ['bought', 'buy', 'purchase'], 'UR', ctx=['store'])
prose('gold', 'Store: a purchase is refused (not enough gold, locked)', r'^### The Store \(UI16, layout B\)', ['denied', 'refused', 'cannot', 'not enough', 'locked', 'dimmed'], 'U')
prose('gold', 'Wearing looks: a look is put on', r'^### Wearing looks', ['wear', 'worn', 'equip', 'look is put on'], 'UR')
prose('gold', 'Codex: an entry is opened or read', r'^### The Codex \(UI7-1, UI15\)', ['codex', 'bestiary', 'armoury'], 'UR')
prose('gold', 'Achievement earned (a deed is done)', r'^### Achievement rules', ['achievement', 'deed'], 'RU')
prose('save', 'Progress cannot be saved: the banner and its sound', r'^\| Progress cannot be saved', ['cannot be saved', 'save failed', 'save that failed', 'save fails'], 'UR')
prose('save', 'Open in another tab: read-only notice', r'^\| Open in another tab', ['another tab'], 'U')
prose('save', 'Controller lost: paused', r'^\| Controller lost', ['controller lost'], 'U')
prose('save', 'Export code generated and copied', r'^- Save tools: save status', ['export'], 'U')
prose('save', 'Import with a preview', r'^- Save tools: save status', ['import'], 'U')
prose('save', 'Delete save, two confirmations', r'^- Save tools: save status', ['delete'], 'U')
prose('first run', 'First-run teaching captions (Hold to ride; first card, chest, boss warning)', r'^\| First-run teaching', ['caption', 'teaching'], 'UR')

# ---------- settings
f = 'game-plan/GAME-PLAN-settings.md'; L = lines(GP + '/GAME-PLAN-settings.md')
i = find(L, r'^### Master settings table')
for ln, c in table_rows(L, i)[1]:
    key = c[2].strip('`')
    add('setting', 'Setting: %s (%s), %s' % (c[1], key, c[4].replace('`', '')[:40]), f, ln, [key, c[1]], 'U')
i = find(L, r'^### Save and About rows in Settings')
for ln, c in table_rows(L, i)[1]:
    add('setting row', 'Settings row: ' + c[0], f, ln, [c[0]], 'US')
i = find(L, r'^### Bindings for every screen')
hdr, rows = table_rows(L, i)
for ln, c in rows:
    BIND = {'Move': ['Gallop, hoofed mounts', 'Walk at a small stick tilt'], 'Optional forward-weapon facing': ['Sharp turn or facing flip'], 'Pause': ['Pause opens and the fight freezes'],
            'Move focus / pick card': ['A card is picked', 'Focus'], 'Reroll': ['Reroll'], 'Banish': ['Banish confirmed'], 'Hold': ['Hold', 'A card is held'], 'Skip': ['Hand skipped for XP', 'Skip'],
            'Back': ['Back pressed', 'Back or Cancel'], 'Skip reveal / Collect / Choose': ['The chest show is skipped', '`COLLECT` pressed'], 'Navigate, switch `BUILD`/`STATS`, confirm, resume': ['Tab switched on Pause', 'Resume: the fight goes on'],
            'Choose `RISE AGAIN` or `FALL`': ['Rise again', 'RISE AGAIN', 'FALL'], 'Navigate, Continue, Retry, Upgrades': ['Gold primary button pressed', 'The level starts again from a results or pause button'],
            'Navigate, Ride, Resume, open Settings': ['Ride begins', 'Focus moves to another control'], 'Move stops, inspect, Start, Back': ['Land selected on the World Map', 'Level seal selected'],
            'Navigate 10 rows + 3 singles + Refund': ['Upgrade rank bought at the forge', 'Refund confirmed'], 'Change tab (Store 6 tabs; Outfitter 5 tabs)': ['Tab changed'], 'Turn the plinth': ['Plinth turns one step'],
            'Switch tab, scroll, inspect detail, Back': ['Codex entry opened or page turned', 'Tab changed'], 'Switch category, adjust slider, toggle, Back': ['Slider moves one step', 'Toggle switched on']}
    add('binding', 'Binding on %s: %s' % (c[0], c[1]), f, ln, BIND.get(c[1], [c[1]]), 'URMSP', how='table; the needles are the checker\'s reading of the action')

# ---------- rosters
f = 'game-plan/ENEMIES-rosters.md'; L = lines(GP + '/ENEMIES-rosters.md')
ROSTER = []
for i, s in enumerate(L):
    m = re.match(r'^#### (\d+)\. (.+?)(?: \(Named Elite (\d)\))?$', s)
    if m:
        beh = ''
        for j in range(i + 1, i + 6):
            mm = re.search(r'Behaviour: ([^|]+)', L[j])
            if mm: beh = mm.group(1).strip(); break
        ROSTER.append((int(m.group(1)), m.group(2).strip(), m.group(3), beh, i + 1))
for n, nm, el, beh, ln in ROSTER:
    if el:
        add('named elite', 'Roster %d. %s (named elite; %s)' % (n, nm, beh), f, ln, [nm], 'L')
    else:
        add('regular enemy', 'Roster %d. %s (%s): moves, attacks, is hit, falls' % (n, nm, beh), f, ln, [nm], 'E')
# land intro lines: land twist / place
for i, s in enumerate(L):
    m = re.match(r'^## Land (\d): (.+?) \(LA\d', s)
    if m:
        add('land', 'Land %s, %s: the place (air, weather, floor)' % (m.group(1), m.group(2)), f, i + 1, ['la%s %s the air' % (m.group(1), m.group(2)), 'la%s %s' % (m.group(1), m.group(2))], 'A')

# ---------- behaviours
f = 'game-plan/ENEMIES-behaviours.md'; L = lines(GP + '/ENEMIES-behaviours.md')
sec = ''
for i, s in enumerate(L):
    if s.startswith('### ') and i > find(L, r'^## The twelve behaviours') and i < find(L, r'^## What changes from one land'):
        sec = s[4:].strip()
        add('behaviour', 'Behaviour: %s (how it moves)' % sec, f, i + 1, ['### ' + sec, sec], 'EL')
    if s.startswith('#### '):
        h = s[5:].strip()
        nm = h.split(',')[0].strip()
        add('attack card', 'Attack card: ' + h, f, i + 1, ['#### ' + h, nm], 'ELBA', how='heading')
ln = find(L, r'^### Falls and elemental finish') + 1
for el in ('Steel', 'Fire', 'Frost', 'Storm', 'Holy', 'Blight'):
    add('fall', 'A regular enemy falls, %s finish' % el, f, find(L, r'^\| %s \|' % el, ln) + 1, [el + ' finish', 'falls ' + el, 'dies by ' + el, el + ' death', 'death ' + el, 'fall ' + el, 'finish ' + el, 'killed by ' + el], 'EW', how='table')

# ---------- every `Sound:` the plan itself writes in a card (all enemy files and boss cards)
SOUND_LINES = []
import glob, os
for path in sorted(glob.glob(GP + '/ENEMIES-*.md') + glob.glob(GP + '/boss-cards/*.md')):
    LL = lines(path); rel = 'game-plan/' + os.path.relpath(path, GP)
    head = ''
    for i, s in enumerate(LL):
        if s.startswith('#') : head = s.lstrip('#').strip()
        mb = re.match(r'^\*\*(Card [A-Z][a-z]?\d+: [^*]+)\*\*', s)
        if mb: head = mb.group(1)
        for m in re.finditer(r'Sound: ([^.]+(?:\.[^ ][^.]*)*)\.', s):
            SOUND_LINES.append((rel, i + 1, head, m.group(1).strip()))
KIT_BODY = {'B': 'Siege-Breaker Ogre', 'M': 'Brigand Quarrelmaster', 'Bo': 'Powder-Badger', 'S': 'Battlement Gargoyle', 'W': 'Skull-Banner Warchief', 'R': 'Fox Plunder-Rider', 'G1': 'Giant Boar Raider', 'G2': 'Giant Gargoyle Hound', 'G3': 'Giant Battering Rammer', 'G4': 'Giant Barkskin Treant'}
for rel, ln, head, txt in SOUND_LINES:
    mk = re.match(r'^Card ([A-Z][a-z]?\d): (.+)$', head)
    if 'ENEMIES-bosses' in rel and mk:
        body = KIT_BODY.get(mk.group(1)) or KIT_BODY.get(re.match(r'[A-Za-z]+', mk.group(1)).group(0))
        add('plan names a sound', '%s (LA%s): tell of kit card %s %s, named by the plan: %s' % (body, '2' if mk.group(1) == 'G4' else '1', mk.group(1), mk.group(2), txt[:110]), rel, ln, ['@tell:%s|%s' % (mk.group(1), mk.group(2))], 'B', how='grep of `Sound:`, read against the cues of the body the kit is written on')
    elif 'boss-cards' in rel:
        add('plan names a sound', '%s: sound sentence of the card: %s' % (head, txt[:110]), rel, ln, ['@cardtell:' + re.sub(r'\s*\(.*$', '', head)], 'B', how='grep of `Sound:`')
    else:
        add('plan names a sound', 'Sound named by the plan at `%s`: %s' % (head, txt[:110]), rel, ln, ['line %d' % ln, head.split(',')[0]], 'ELBDA', ctx=[os.path.basename(rel).replace('.md', '')], how='grep of `Sound:`')

# ---------- elites
f = 'game-plan/ENEMIES-elites.md'; L = lines(GP + '/ENEMIES-elites.md')
cur = None
for i, s in enumerate(L):
    m = re.match(r'^### (\d+)\. (.+?) \(LA(\d) Named Elite (\d)\)', s)
    if m:
        cur = m.group(2)
        add('elite', 'Elite %s. %s (LA%s): arrival, withdrawal, death and chest' % (m.group(1), cur, m.group(3)), f, i + 1, [cur], 'L')
        continue
    m = re.match(r'^#### (.+), (.+)$', s)
    if m and cur and m.group(2).strip() == cur:
        mv = m.group(1).strip()
        add('elite move', 'Elite %s: %s, tell' % (cur, mv), f, i + 1, [mv + ' tell', mv], 'L', ctx=[cur])
        add('elite move', 'Elite %s: %s, strike' % (cur, mv), f, i + 1, [mv + ' strike', mv + ' hit', mv + ' the strike'], 'L', ctx=[cur])
prose('elite rule', 'An elite arrives: gold edge arrow, 4-frame arrival clip', r'^- \*\*Arrival and far-behind recovery\*\*', ['arrival'], 'L', file=f, LL=L)
prose('elite rule', 'Elites withdraw at a boss warning with a gold departure cue', r'^- \*\*Boss withdrawal \(LR4\)\*\*', ['withdraw'], 'L', file=f, LL=L)
prose('elite rule', 'An elite is killed: chest, experience and pouch', r'^- \*\*Chest, summons and `LiveAdds` clamp\*\*', ['elite dies', 'elite is killed', 'death', 'killed', 'reward'], 'L', file=f, LL=L)
prose('elite rule', 'Veteran trim from level 6', r'^- \*\*Level 6 veteran trim', ['veteran'], 'L', file=f, LL=L)

# ---------- bosses file: rules, kit cards, giants' cards
f = 'game-plan/ENEMIES-bosses.md'; L = lines(GP + '/ENEMIES-bosses.md')
prose('boss rule', 'The 3 second warning: one war horn of the land, then two drum beats', r'^- What the rider hears: one war horn', ['war horn'], 'ASB', file=f, LL=L)
prose('boss rule', 'The warning drum: two beats at 1.0 s and 2.0 s', r'^- What the rider hears: one war horn', ['drum'], 'ASBD', file=f, LL=L)
prose('boss rule', 'The warning banner slides in; vignette pulses once a second', r'^- What the rider sees: the boss.s name slides in', ['banner', 'warning'], 'ASBUR', file=f, LL=L)
for h, needles, groups in (
    ('### The field clearing', ['field clear', 'clearing', 'field falls'], 'BEAS'),
    ('### The arena ring', ['ring'], 'ABS'),
    ('### What the HUD shows', ['boss bar', 'health bar'], 'UBR'),
    ('### Helpers a boss may call', ['helper'], 'BE'),
    ('### The clock', ['clock'], 'UBRS'),
    ('### What a boss drops', ['chest', 'drops'], 'BRP'),
    ('### If the knight dies', ['knight dies', 'defeat', 'death'], 'MSRUB'),
    ('### How a stronger form differs', ['dread', 'stronger form'], 'B'),
    ('### Key poses every boss needs', ['flinch'], 'B'),
):
    add('boss rule', 'Boss fight rule: ' + h[4:], f, find(L, '^' + re.escape(h)) + 1, needles, groups, how='read')
role = ''
for i, s in enumerate(L):
    m = re.match(r'^### 2\.\d (\w+)', s)
    if m: role = m.group(1); add('boss role', 'Boss role kit: ' + role, f, i + 1, [role], 'B')
    m = re.match(r'^\*\*Card ([A-Z][a-z]?\d+): ([^*]+)\*\*', s)
    if m:
        add('kit card', 'Kit card %s: %s' % (m.group(1), m.group(2).strip()), f, i + 1, ['@kit:%s|%s' % (m.group(1), m.group(2).strip())], 'B', how='bold card heading; looked for in the `plays_when` of the boss cues')
KIT_LINES = [(i + 1, re.match(r'^\*\*Card ([A-Z][a-z]?\d+): ([^*]+)\*\*', s)) for i, s in enumerate(L) if re.match(r'^\*\*Card ([A-Z][a-z]?\d+): ', s)]

# ---------- boss cards
CARDS = []
for path in sorted(glob.glob(GP + '/boss-cards/*.md')):
    LL = lines(path); rel = 'game-plan/boss-cards/' + os.path.basename(path)
    land = re.search(r'LA(\d)', path).group(1)
    heads = [(i, s) for i, s in enumerate(LL) if re.match(r'^#{2,3} ', s)]
    for hi, (i, s) in enumerate(heads):
        end = heads[hi + 1][0] if hi + 1 < len(heads) else len(LL)
        body = LL[i:end]
        if not any(b.startswith('- Sounds needed') or b.startswith('- **Sounds needed') for b in body): continue
        name = re.sub(r'^#+ ', '', s).strip()
        short = re.sub(r'\s*\(.*\)$', '', name)
        card = dict(file=rel, line=i + 1, name=name, short=short, land=land, attacks=[], tokens=[], parts={})
        for j, b in enumerate(body):
            if b.startswith('- '):
                label = b[2:].split(':')[0].strip('* ').lower()
                for part, pat in (('Entry', r'\bentry\b'), ('Death', r'\bdeath\b'), ('Flinch', r'\bflinch\b'), ('Opening pose', r'\bopening\b'),
                                  ('Signature', r'^signature'), ('Giant-only move', r'giant-only|^g\d '), ('Stronger form', r'stronger form|dread'),
                                  ('Attacks inherited', r'inherited')):
                    if re.search(pat, label) and part not in card['parts']: card['parts'][part] = (i + j + 1, b)
            if b.startswith('|') and not b.startswith('| Attack') and not b.startswith('|---'):
                c = split_row(b)
                if len(c) >= 6 and not set(c[0]) <= set('-: '):
                    km = re.search(r'\b(Bo|B|M|S|W|R|G)\d\b', c[1])
                    card['attacks'].append((i + j + 1, re.sub(r'[*`]', '', c[0]).strip(), km.group(0) if km else c[1]))
            if re.match(r'^- \*{0,2}Sounds needed', b):
                card['sn_line'] = i + j + 1
                txt = b.split(':', 1)[1]
                card['sn_text'] = b
                card['tokens'] = [t.strip(' `.') for t in re.split(r'[,;]', re.sub(r'stronger form adds|Stronger form adds', '', txt)) if t.strip(' `.')]
        CARDS.append(card)
for c in CARDS:
    nm = c['short']
    add('boss card', 'Card: %s (LA%s)' % (c['name'], c['land']), c['file'], c['line'], [nm], 'B')
    for part in ('Entry', 'Death', 'Flinch', 'Opening pose', 'Signature', 'Giant-only move', 'Stronger form', 'Attacks inherited'):
        if part in c['parts']:
            ln, b = c['parts'][part]
            extra = ''
            if part == 'Signature':
                extra = b.split(':', 1)[1].split('(')[0].strip(' .')
            if part == 'Giant-only move':
                mm = re.search(r'card (G\d)|^- (G\d) ', b); extra = (mm.group(1) or mm.group(2)) if mm else ''
            add('boss card part', '%s (LA%s): %s%s' % (nm, c['land'], part, (' ' + extra) if extra else ''), c['file'], ln, ['@part:' + part + '|' + extra], 'BAE', ctx=[nm], how='card bullet')
    for ln, an, kit in c['attacks']:
        add('boss card attack', '%s (LA%s): attack %s (kit %s), tell' % (nm, c['land'], an, kit), c['file'], ln, ['@tell:' + kit + '|' + an], 'B', ctx=[nm], how='card table row')
        add('boss card attack', '%s (LA%s): attack %s (kit %s), strike' % (nm, c['land'], an, kit), c['file'], ln, ['@strike:' + kit + '|' + an], 'B', ctx=[nm], how='card table row')
    for tk in c['tokens']:
        add('boss card sound', '%s (LA%s): sound needed `%s`' % (nm, c['land'], tk), c['file'], c['sn_line'], [tk], 'BEAL', ctx=[nm], how='Sounds needed line')

# ---------- lords
f = 'game-plan/ENEMIES-lords.md'; L = lines(GP + '/ENEMIES-lords.md')
prose('lord rule', 'Lord arrival: the title and a distinct entrance sound, then the ring closes', r'^- \*\*Arrival\*\*', ['enters', 'entrance'], 'DS', file=f, LL=L)
prose('lord rule', 'Lord phases: two gates, a 2.0 s break at each', r'^- \*\*Phases\*\*', ['phase break', 'phase breaks', 'gate'], 'DS', file=f, LL=L)
prose('lord rule', 'Lord helpers are called', r'^- \*\*Helpers\*\*', ['helper'], 'DBE', file=f, LL=L)
prose('lord rule', 'Lord end state: six death keys in 3.0 s; the ring breaks into gems that sweep to the rider', r'^- \*\*End states\*\*', ['death', 'dies'], 'DS', file=f, LL=L)
prose('lord rule', 'Lord HUD: shield hatch and text cue signal invulnerability in breaks', r'^- \*\*HUD\*\*', ['guarded', 'shield hatch', 'phase'], 'DSU', file=f, LL=L)
LORDS = []
cur = None
for i, s in enumerate(L):
    m = re.match(r'^## (.+?): (.+)$', s)
    if m and i < find(L, r'^## What each lord asks'):
        cur = m.group(2).strip(); LORDS.append(cur)
        for what, nd in (('entrance', ['enters', 'entrance']), ('march between marks', ['march', 'step']), ('first phase gate', ['first gate', 'gate 1', 'phase ii', 'first phase', 'phase break', 'gate']), ('second phase gate', ['second gate', 'gate 2', 'phase iii', 'second phase', 'phase break', 'gate']), ('death, six keys', ['death', 'dies']), ('helpers called', ['helper', 'calls', 'call'])):
            add('lord', 'Lord %s (%s): %s' % (cur, m.group(1), what), f, i + 1, nd, 'DSBE', ctx=[re.sub(r'^The ', '', cur)], how='lord heading and its bullets')
        continue
    m = re.match(r'^### ([A-Z]\d)\. (.+), (.+)$', s)
    if m:
        code, an, lord = m.group(1), m.group(2).strip(), m.group(3).strip()
        add('lord attack', 'Lord %s: %s %s, tell' % (lord, code, an), f, i + 1, [code + ' ' + an + ' tell', code + ' ' + an], 'D', how='card heading')
        add('lord attack', 'Lord %s: %s %s, strike' % (lord, code, an), f, i + 1, [code + ' ' + an + ' strike', code + ' ' + an + ' the strike', code + ' ' + an + ' hit'], 'D', how='card heading')
