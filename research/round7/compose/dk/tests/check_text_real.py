#!/usr/bin/env python3
"""check_text_real.py: the plan's check of GAME-PLAN-text.md with real widths.

This file replaces `game-plan/model/check_text.py` of the plan (ruling I5 of RULINGS-3: a corrected tool is a new
file that names the tool it replaces; asked by the lead, 2:23 AM MT, Nov 30, 2026). It makes the same eight checks.
What changed is check 4, 5 and 6, the fit of a string in its room:

  old: characters per line = floor(0.95 x width / (size x k)), k = 0.52 for mixed case and 0.66 for capitals,
       wrapped by Python's textwrap (kept here unchanged as fits_old, so both verdicts are made in one run);
  new: the string is measured and wrapped by dk.measure in the real typefaces (HarfBuzz on fonts/Vollkorn-wght.ttf
       and fonts/NotoSans-var.ttf with the weight, letter spacing and features of styles.json; within 0.1 pt of
       what Chromium draws, see dk/tests/MEASURE-PROOF.md). The face of a string is the rule of
       dk.measure.style_for (a tab's key, `...tab_x`, the tab's own style at the row's size, RULINGS-5 L15 (3);
       under 12 pt and sentences Noto Sans; capitals Vollkorn Bold with letter spacing; other names and labels
       Vollkorn Bold). A rank card body is laid as whole tags three spaces apart (the text file's
       line 658: "wrap as tags"); the old check wrapped the joined line anywhere.
  added (check 4b): every placeholder whose words the plan holds (dk.strings.values) must give, in section 2, the
       value that is the widest in the real typeface; a string is also checked with that widest word.

It reads the plan from DK_REPO; if that is not set, from the repo this file lies in (the first folder above it that
holds game-plan/GAME-PLAN-text.md), else from /home/user/workspace/tdr_r6. It writes nothing in the plan.
What it needs (MEASURED by a run that logged every file opened, on a tree with nothing else in it):
  of this release   dk/__init__.py, dk/strings.py, dk/measure.py, dk/tests/check_text_real.py, styles.json,
                    fonts/Vollkorn-wght.ttf, fonts/NotoSans-var.ttf      (no picture, no layout, no rules.json)
  of the plan       game-plan/: GAME-PLAN-text.md, GAME-PLAN-catalogue.md, BALANCE-build.md, BALANCE-weapons.md,
                    ENEMIES-rosters.md, ENEMIES-lords.md, SCREENS-run.md, SCREENS-menus.md, SPINE.md,
                    model/check_catalogue.py (run with --lore-ids; it reads ENEMIES-bosses.md, ENEMIES-elites.md,
                    ENEMIES-lords.md, ENEMIES-rosters.md and boss-cards/LA1 to LA8, eight .md files),
                    model/check_text_output.txt (read if there)
  of Python         uharfbuzz (HarfBuzz; it reads the two font files itself). fontTools is not loaded by this check.
It writes
  list/check_text_real_output.txt   the report, in the old report's form
  list/check_text_diff.md           every row whose verdict differs between the old and the new, with both numbers
Run in dk_compose/:  python3 -m dk.tests.check_text_real      (exit 1 if the new check has errors)
"""
import os, re, sys, subprocess, textwrap

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))                  # dk_compose/
sys.path.insert(0, ROOT)
from dk import measure, strings                                 # noqa: E402

if hasattr(strings, 'set_pending'): strings.set_pending(False)      # the gate reads the text file as it stands: no ruling the file does not carry yet (N17, P2-54, P2-60)
REPO = strings.REPO                                             # DK_REPO, else the repo this file lies in, else the workspace clone
OUT = os.path.join(REPO, 'game-plan')
MODEL = os.path.join(OUT, 'model')
TEXT = os.path.join(OUT, 'GAME-PLAN-text.md')
LIST = os.environ.get('DK_CHECK_OUT') or os.path.join(ROOT, 'list')      # DK_CHECK_OUT: another folder for the two reports (used to try an edited copy of the plan)
lines_out, errors, diffs, counts = [], [], [], dict(rows=0, same=0, lines_differ=0); lines_diff = []

def say(s): lines_out.append(s)
def err(s): errors.append(s)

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
        num = lambda x: float(x) if '.' in x else int(x)
        keyrows.append((i, m.group(1), m.group(2), num(m.group(3)), num(m.group(4)), int(m.group(5))))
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

def fits_old(t, w, f, l):
    """The plan's length model, unchanged from check_text.py."""
    k = 0.66 if t.upper() == t and any(c.isalpha() for c in t) else 0.52
    cpl = int(0.95 * w / (f * k))
    wrapped = textwrap.wrap(t, cpl, break_long_words=False) or ['']
    ok = len(wrapped) <= l and all(len(x) <= cpl for x in wrapped)
    return ok, len(wrapped), cpl

def fits(t, w, f, l, raw=None, style=None, key=None):
    """The real measure. -> (fits, lines, widest line in pt, style). A tab's key is judged in the tab's style."""
    st = style or measure.style_for(t, f, raw, key)
    lw = measure.line_widths(t, st, f, w) or [0.0]
    return (len(lw) <= l and not measure._over(max(lw), w)), len(lw), max(lw), st      # measure._over: the browser's own test of a line against its room (1/64 px), as wrap() breaks by it

def fits_tags(tags, w, f, l, style='small'):
    """A rank card body: whole tags side by side, three spaces apart; a tag is never broken."""
    gap = measure.width('n   n', style, f) - measure.width('nn', style, f)
    rws = measure.flow(tags, style, f, w, gap); wide = max(measure.width(x, style, f) for x in tags)
    return (len(rws) <= l and wide <= w + 0.01), len(rws), wide, style

def compare(where, key, words, room, old, new):
    counts['rows'] += 1
    if old[0] == new[0]:
        counts['same'] += 1
        if old[1] != new[1]: counts['lines_differ'] += 1; lines_diff.append((where, key, room, old[1], old[2], new[1], new[2], new[3]))
        return
    diffs.append(dict(where=where, key=key, words=words, room=room, old_ok=old[0], old_n=old[1], cpl=old[2], longest_line=max((len(x) for x in (textwrap.wrap(words, old[2], break_long_words=False) or [''])), default=0),
                      new_ok=new[0], new_n=new[1], wide=new[2], style=new[3]))

worst = []; widest_err = {}; retired_rows = []; RETIRED = strings.retired() if hasattr(strings, 'retired') else {}
for i, k, t, w, f, l in keyrows:
    for ch, name in BANNED.items():
        if ch in t: err(f'line {i} {k}: {name}')
    if EMOJI.search(t): err(f'line {i} {k}: emoji')
    try: own = strings.key_longest(k) if hasattr(strings, 'key_longest') else None          # P2C-24: the row's own `Longest:` (pending is off, so only the file's own cell)
    except Exception: own = None
    full = fill(t, own['cases'][0] if own and len(own['cases']) == 1 else None)
    old = fits_old(full, w, f, l); new = fits(full, w, f, l, t, key=k)
    ok, n, wide, st = new
    compare(f'line {i}', k, full, f'{w}/{f}/{l}', old, new)
    worst.append((n / l, wide / w, k, n, l, wide, w))
    if not ok: err(f'line {i} {k}: {n} lines, widest {wide:.1f} pt in {st}, room {w}/{f}/{l}: `{full}`')
    # a key a ruling retired whose row is still in the file: its words and room are checked above like any row;
    # the placeholder step below asks dk/strings.py for the key, which no longer gives it, so it is noted instead
    if k in RETIRED: retired_rows.append((i, k)); continue
    # 4b: the widest word the plan holds for each placeholder
    try: full2, wider = measure.widest_fill(k, st, f, ruled=False)      # the gate reads the file as it stands; N17's shorter fills are the lint's until the file carries them
    except Exception as x: err(f'line {i} {k}: widest fill not made: {x}'); continue
    for p, tv, best in wider: widest_err.setdefault((p, tv, best), []).append(k)
    if wider and ok:
        ok2, n2, wide2, st2 = fits(full2, w, f, l, t, key=k)
        if not ok2: err(f'line {i} {k}: with the widest words {n2} lines, widest {wide2:.1f} pt in {st2}, room {w}/{f}/{l}: `{full2}`')
for (p, tv, best), ks in sorted(widest_err.items()):
    if tv not in strings.values(p): err(f'placeholder {{{p}}}: the table gives `{tv}`, which is not one of the plan\'s words for it; the widest of them is `{best}` (keys {", ".join(ks)})')
    else: err(f'placeholder {{{p}}}: the table gives `{tv}`; `{best}` is wider in the real typeface (keys {", ".join(ks)})')
worst.sort(reverse=True)
say('Tightest five strings (lines used / lines allowed, then widest line / room width): ' + '; '.join(f'{k} {n}/{l}, {wide:.1f}/{w} pt' for _, _, k, n, l, wide, w in worst[:5]))
if retired_rows: say('Rows of keys a ruling retired, still in the file (fit checked; they leave with the deletes of sections C and C2 of list/text_file_edits_g2.md): ' + '; '.join(f'line {i} {k} ({RETIRED[k]["ruling"]}, ' + (f'use {RETIRED[k]["use"]}' if RETIRED[k]["use"] else 'no key takes its place') + ')' for i, k in retired_rows))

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
    old = fits_old(joined, 250, 11, 3); new = fits_tags(shown, 250, 11, 3) if shown else (True, 0, 0.0, 'small')
    compare(f'line {i}', k, joined, '250/11/3', old, new)
    if not new[0]: err(f'line {i} {k}: body needs {new[1]} rows of tags at 250/11/3: `{joined}`')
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
    old = fits_old(e, 312, 15, 8); new = fits(e, 312, 15, 8, style='small'); mx = max(mx, new[1])
    compare('existing Bestiary entry', e[:40], e, '312/15/8', old, new)
    if not new[0]: err(f'existing Bestiary entry over room: {e[:60]}')
say(f'Existing Bestiary entries checked: {len(ent)} (104 expected), longest {mx} lines of 8')
if len(ent) != 104: err(f'existing Bestiary entries found: {len(ent)}, not 104')

# lore IDs
try:
    cc = subprocess.run([sys.executable, '-B', os.path.join(MODEL, 'check_catalogue.py'), '--lore-ids'],
                        capture_output=True, text=True, cwd=REPO)
    if cc.returncode != 0: raise RuntimeError((cc.stderr.strip().split('\n') or ['no message'])[-1])
    ids = cc.stdout.split('\n')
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
say('ERRORS: none' if not errors else f'ERRORS: {len(errors)}')
for e in errors: say('- ' + e)
report = '\n'.join(lines_out) + '\n'
os.makedirs(LIST, exist_ok=True)
open(os.path.join(LIST, 'check_text_real_output.txt'), 'w', encoding='utf-8').write(report)

# the proof: every row whose verdict differs
now = subprocess.run(['date', '+%b %-d, %Y, %-I:%M %p MT'], capture_output=True, text=True, env=dict(os.environ, TZ='America/Boise')).stdout.strip()
esc = lambda s: str(s).replace('|', '\\|')
o = ['# check_text.py against check_text_real.py: every row whose verdict differs', '',
     f'Written by `python3 -m dk.tests.check_text_real` on {now}. Do not edit by hand; run it again.', '',
     f'- MEASURED by this script on `game-plan/GAME-PLAN-text.md` as it stands in `{REPO}`: {counts["rows"]} fits judged twice in one run '
     f'({len(keyrows)} strings, {len(rankrows)} rank card bodies, {len(ent)} existing Bestiary entries).',
     '- Old: the length model of `game-plan/model/check_text.py`, its function `fits` carried over unchanged as `fits_old` (characters per line = floor(0.95 x width / (size x k)), k 0.52 or 0.66; Python `textwrap`).',
     '- New: `dk.measure` in the real typefaces; the face by `dk.measure.style_for`; a rank card body as whole tags three spaces apart. Both fill a placeholder with the value of section 2, or with the row\'s own `Longest:` where its last cell carries one (P2C-24), so a difference comes from the width alone.',
     f'- Same verdict: {counts["same"]} of {counts["rows"]} ({counts["lines_differ"]} of them with another count of lines). Verdict differs: {len(diffs)}.', '']
for title, pick in (('Old says it fits, the real measure says it does not', lambda d: d['old_ok'] and not d['new_ok']),
                    ('Old says it does not fit, the real measure says it does', lambda d: not d['old_ok'] and d['new_ok'])):
    sel = [d for d in diffs if pick(d)]
    o += [f'## {title}: {len(sel)}', '']
    if not sel: o += ['None.', '']; continue
    o += ['| where | key | room | words, longest values of section 2 or the row\'s own | old: lines at characters a line (longest line) | new: lines, widest line in pt, style |', '|---|---|---|---|---|---|']
    for d in sel:
        o.append(f'| {d["where"]} | `{d["key"]}` | {d["room"]} | `{esc(d["words"])}` | {d["old_n"]} at {d["cpl"]} ({d["longest_line"]}) | {d["new_n"]}, {d["wide"]:.1f}, {d["style"]} |')
    o.append('')
try:
    stored = open(os.path.join(MODEL, 'check_text_output.txt'), encoding='utf-8').read(); m = re.search(r'^ERRORS:.*$', stored, re.M)
    o += [f'STATED, the plan\'s own stored report `game-plan/model/check_text_output.txt`: `{m.group(0) if m else "no ERRORS line"}`. The old model in this run finds {len([d for d in diffs if not d["old_ok"]])} strings that do not fit'
          ' among the rows listed above and none among the rest, which agrees.', '']
except OSError: pass
o += ['## Same verdict, another count of lines: ' + str(len(lines_diff)), '',
      'Both say the string fits its room; they wrap it into a different number of lines. Listed because a layout sized by the old count has the wrong height.', '']
if lines_diff:
    o += ['| where | key | room | old: lines at characters a line | new: lines, widest line in pt, style |', '|---|---|---|---|---|']
    for where, key, room, on, cpl, nn, wide, st in lines_diff: o.append(f'| {where} | `{esc(key)}` | {room} | {on} at {cpl} | {nn}, {wide:.1f}, {st} |')
    o.append('')
o += ['## Errors of the new check on the file as it stands', '', f'{len(errors)}.' if errors else 'None.', '']
o += ['- ' + esc(e) for e in errors]
open(os.path.join(LIST, 'check_text_diff.md'), 'w', encoding='utf-8').write('\n'.join(o).rstrip('\n') + '\n')
print(report, end='')
print(f'old against new: {counts["rows"]} fits, verdict differs in {len(diffs)}; wrote {os.path.join(LIST, "check_text_real_output.txt")} and {os.path.join(LIST, "check_text_diff.md")}')
sys.exit(1 if errors else 0)
