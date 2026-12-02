#!/usr/bin/env python3
"""Check GAME-PLAN-text.md.

Proves, for the file as it stands on disk:
1. Every key appears exactly once.
2. Every placeholder in a string is declared in section 2 (plural selectors too).
3. No string holds an em dash, en dash, exclamation mark, emoji or quotation mark.
4. Every string is fitted into its room on the upright phone under the length model of section 1
   (placeholders filled with their longest value, plurals in their longest form). The model is an
   estimate: a string it refuses is printed as a NOTE, not an error (LR512 P2C-94 (a)). The gate
   for fit is the real measure, research/round7/compose/dk/tests/check_text_real.py, which lays
   each string in the real typefaces.
5. Every rank card row names only stat keys that exist, only weapon settings the weapons
   file defines; its joined body is fitted into 250/11/3 (a refusal is a NOTE).
6. The 96 roster and named-elite Bestiary entries and the 8 lord openings are fitted into 312/15/8
   (a refusal is a NOTE).
7. Every screen heading in SCREENS-run.md and SCREENS-menus.md is listed in section 17,
   and every key prefix listed there has at least one key.
8. The 72 lore keys match the catalogue's lore IDs one for one.
Writes its report to check_text_output.txt beside this script.
"""
import os, re, sys, subprocess, textwrap

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(HERE)
TEXT = os.path.join(OUT, 'GAME-PLAN-text.md')
lines_out, errors, notes = [], [], []

def say(s): lines_out.append(s)
def err(s): errors.append(s)
def note(s): notes.append(s)

src = open(TEXT, encoding='utf-8').read()
rows = src.split('\n')

# placeholders (section 2)
sec2 = src[src.index('## 2. Placeholders'):src.index('## 3.')]
ph = {}
for r in sec2.split('\n'):
    m = re.match(r'\| (`\{[a-z_]+\}`(?:, `\{[a-z_]+\}`)*) \| `([^`]*)` \|', r)
    if m:
        for name in re.findall(r'\{([a-z_]+)\}', m.group(1)):
            ph[name] = m.group(2)
say(f'Placeholders declared: {len(ph)}')

# key rows: | `key` | `text` | status | room | fills |
keyrows, rankrows = [], []
for i, r in enumerate(rows, 1):
    m = re.match(r'\| `([a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+)` \| `(.*?)` \| [^|]* \| (\d+(?:\.\d+)?)/(\d+(?:\.\d+)?)/(\d+) \|', r)
    if m:
        keyrows.append((i, m.group(1), m.group(2), float(m.group(3)), float(m.group(4)), int(m.group(5))))
        continue
    m = re.match(r'\| `(card\.weapon\.[a-z_]+\.rank\d)` \| ([a-z_]+) \| (\d) \| (.*) \|$', r)
    if m:
        rankrows.append((i, m.group(1), m.group(2), int(m.group(3)), m.group(4)))

allkeys = [k for _, k, *_ in keyrows] + [k for _, k, *_ in rankrows]
seen = {}
for k in allkeys:
    seen[k] = seen.get(k, 0) + 1
for k, n in seen.items():
    if n > 1: err(f'key {k} appears {n} times')
say(f'Keys with text: {len(keyrows)}; rank card keys: {len(rankrows)}; total keys: {len(allkeys)}')

EMOJI = re.compile('[\U0001F000-\U0001FAFF\u2600-\u27BF]')
BANNED = {'\u2014': 'em dash', '\u2013': 'en dash', '!': 'exclamation mark', '"': 'quotation mark',
          '\u201c': 'quotation mark', '\u201d': 'quotation mark'}

def expand_plural(t, vals):
    """Return the longest whole form of each {x, plural, ...} in t."""
    while True:
        m = re.search(r'\{([a-z_]+), plural, ', t)
        if not m: return t
        start = m.start(); j = m.end(); depth = 1; k = j
        while depth:
            if t[k] == '{': depth += 1
            elif t[k] == '}': depth -= 1
            k += 1
        body = t[j:k-1]
        forms = re.findall(r'(?:one|other|=\d+) \{([^{}]*)\}', body)
        if m.group(1) not in ph: err(f'plural selector {{{m.group(1)}}} not declared')
        longest = max((f.replace('#', vals.get(m.group(1), '99')) for f in forms), key=len)
        t = t[:start] + longest + t[k:]

def fill(t, extra=None):
    vals = dict(ph); vals.update(extra or {})
    t = expand_plural(t, vals)
    for name in re.findall(r'\{([a-z_]+)\}', t):
        if name not in vals: err(f'undeclared placeholder {{{name}}} in `{t}`')
    return re.sub(r'\{([a-z_]+)\}', lambda m: vals.get(m.group(1), m.group(0)), t)

def fits(t, w, f, l):
    k = 0.66 if t.upper() == t and any(c.isalpha() for c in t) else 0.52
    cpl = int(0.95 * w / (f * k))
    wrapped = textwrap.wrap(t, cpl, break_long_words=False) or ['']
    ok = len(wrapped) <= l and all(len(x) <= cpl for x in wrapped)
    return ok, len(wrapped), cpl

worst = []
for i, k, t, w, f, l in keyrows:
    for ch, name in BANNED.items():
        if ch in t: err(f'line {i} {k}: {name}')
    if EMOJI.search(t): err(f'line {i} {k}: emoji')
    full = fill(t)
    ok, n, cpl = fits(full, w, f, l)
    worst.append((n / l, k, n, l))
    if not ok: note(f'line {i} {k}: {n} lines at {cpl} chars a line, room {w:g}/{f:g}/{l}: `{full}`')
worst.sort(reverse=True)
say('Tightest five strings (lines used / lines allowed): ' + '; '.join(f'{k} {n}/{l}' for _, k, n, l in worst[:5]))

# rank rows
texts = {k: t for _, k, t, *_ in keyrows}
wtxt = open(os.path.join(OUT, 'BALANCE-weapons.md'), encoding='utf-8').read()
wset = set(re.findall(r'`(w_[A-Za-z0-9_]+)`', wtxt[wtxt.index('## Settings introduced'):]))
say(f'Weapon settings in the weapons file closing table: {len(wset)}')
for i, k, wid, rank, body in rankrows:
    parts = [p.strip() for p in body.split(';')]
    shown = []
    for p in parts:
        m = re.match(r'`([a-z_.]+)`(?: ([a-z]+)=([0-9.]+))?(?: from `([A-Za-z0-9_]+)`)?$', p)
        if not m: err(f'line {i} {k}: cannot read part `{p}`'); continue
        sk, var, val, st = m.groups()
        if sk not in texts: err(f'line {i} {k}: stat key {sk} has no text'); continue
        if st and st not in wset: err(f'line {i} {k}: setting {st} not in BALANCE-weapons.md')
        if not st: err(f'line {i} {k}: part `{p}` names no setting')
        shown.append(fill(texts[sk], {var: val} if var else None))
    joined = '   '.join(shown)
    ok, n, cpl = fits(joined, 250, 11, 3)
    if not ok: note(f'line {i} {k}: body needs {n} lines at 250/11/3: `{joined}`')
say(f'Rank card bodies checked: {len(rankrows)} (18 weapons x ranks 2 to 5 = 72 expected)')
if len(rankrows) != 72: err('rank card rows are not 72')

# existing Bestiary entries
ros = open(os.path.join(OUT, 'ENEMIES-rosters.md'), encoding='utf-8').read().split('\n')
ent = [re.match(r'\s*- Bestiary entry:\s*(.*)', r).group(1).strip() for r in ros if re.match(r'\s*- Bestiary entry:', r)]
lords = open(os.path.join(OUT, 'ENEMIES-lords.md'), encoding='utf-8').read().split('\n')
for j, r in enumerate(lords):
    if re.match(r'## [A-Z][^:]*: ', r) and not r.startswith('## Rules'):
        q = j + 1
        while not lords[q].strip(): q += 1
        ent.append(' '.join(re.split(r'(?<=\.)\s', lords[q])[:2]))
mx = 0
for e in ent:
    ok, n, _ = fits(e, 312, 15, 8); mx = max(mx, n)
    if not ok: note(f'existing Bestiary entry over room: {e[:60]}')
say(f'Existing Bestiary entries checked: {len(ent)} (104 expected), longest {mx} lines of 8')
if len(ent) != 104: err(f'existing Bestiary entries found: {len(ent)}, not 104')

# lore IDs
try:
    ids = subprocess.run([sys.executable, os.path.join(HERE, 'check_catalogue.py'), '--lore-ids'],
                         capture_output=True, text=True, cwd=os.path.dirname(OUT)).stdout.split('\n')
    ids = {x.split()[0] for x in ids if x.strip()}
    mine = {k.split('.')[1] for k in allkeys if k.startswith('bestiary.')}
    if ids != mine: err(f'lore keys differ from catalogue: missing {sorted(ids - mine)}, extra {sorted(mine - ids)}')
    say(f'Lore keys: {len(mine)}; catalogue lore IDs: {len(ids)}')
except Exception as x:
    err(f'could not run check_catalogue.py --lore-ids: {x}')

# coverage
cov = src[src.index('## 17. Screen coverage'):src.index('## 18.')]
covrows = [r for r in cov.split('\n') if r.startswith('| SCREENS-')]
covtext = '\n'.join(covrows)
for r in covrows:
    for p in re.findall(r'`([a-z_]+\.[a-z_.]*)`', r.split('|')[2]):
        if not any(k.startswith(p) for k in allkeys): err(f'coverage prefix {p} has no key')
run = open(os.path.join(OUT, 'SCREENS-run.md'), encoding='utf-8').read()
nums = sorted({int(n) for n in re.findall(r'^## Screen (\d+)', run, re.M)})
for n in nums:
    if not re.search(rf'SCREENS-run Screen {n}:', covtext): err(f'SCREENS-run Screen {n} not in coverage')
menus = open(os.path.join(OUT, 'SCREENS-menus.md'), encoding='utf-8').read()
uis = re.findall(r'^### (UI\d+-\d+):', menus, re.M)
for u in uis:
    if u not in covtext: err(f'SCREENS-menus {u} not in coverage')
for h in ['Found-weapon proofs', 'Bestiary land pages']:
    if h not in covtext: err(f'SCREENS-menus {h} not in coverage')
copy = menus[menus.index('### Copy for new screens and states'):menus.index('### Parent and Back')]
crow = re.findall(r'^\| ([^|]+?) \| `', copy, re.M)
for c in crow:
    words = [w for w in re.split(r'[ ,]+', c) if len(w) > 3 and w[0].isupper()]
    if not any(w in covtext for w in words): err(f'SCREENS-menus copy row {c} not in coverage')
say(f'Screens covered: {len(nums)} run screens, {len(uis)} menu pictures, {len(crow)} menu copy rows')

say('')
say('NOTES (the length model refuses these; it is an estimate, and the gate for fit is research/round7/compose/dk/tests/check_text_real.py): ' + ('none' if not notes else str(len(notes))))
for e in notes: say('- ' + e)
say('')
say('ERRORS: none' if not errors else f'ERRORS: {len(errors)}')
for e in errors: say('- ' + e)
report = '\n'.join(lines_out) + '\n'
open(os.path.join(HERE, 'check_text_output.txt'), 'w', encoding='utf-8').write(report)
print(report, end='')
sys.exit(1 if errors else 0)
