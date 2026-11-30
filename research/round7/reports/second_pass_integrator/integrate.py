#!/usr/bin/env python3
"""Integration of the second-pass rulings into a repo checkout (Round 7, Nov 30, 2026).

Use:  python3 integrate.py --root <repo root> [--check-only] [--paths-from <full checkout>]

Run it on a FRESH checkout (origin/main). It writes nothing outside --root, except
`number_map.md` and `run_report.md` beside this script (`run_report_repeat.md` on a run that finds
every edit already made, `run_report_check.md` with --check-only). It never commits and never pushes.

What it does, in order:
 0. Builds one global number map from the row files as they are now:
    the lead's rows (`rows_lead.md`: literal numbers first, then LR-K<n>), then bodies LR-B<n>,
    strips LR-S<n>, screens LR-U<n>, each in the order of its `rows.md`, then the sixth group
    (`rows_later.md` of this folder, then a `rows_later.md` of a drafter's folder if it keeps one, LR-T<n>: rulings made after the others were numbered; they stand last so
    that no number already written into a script moves). A placeholder with no row (LR-U11) gets
    no number and leaves no gap.
 1. Writes the new section at the end of `game-plan/LEAD-RULINGS.md`: the opening
    (`section_opening.md`, group numbers filled in), the table head, and every row with its final
    number, in the order lead, kit, bodies, strips, screens, later. None of the three drafters' scripts
    adds rows, so this script adds them all. If the section is already there it is written again
    from the row files (same files, same text).
 2. Runs the three drafters' `apply.py` (bodies, strips, screens) on the checkout. Each is run
    from a copy in a temp folder in which every placeholder is already its final number (the same
    global map), so that the texts each script looks for when it asks `already applied?` are the
    texts that end up in the repo. That is what makes a second run safe: run as they are, the
    scripts would write placeholders, and after renumbering they would no longer know their own
    edits. `--first N` is still passed to a script that takes it. The drafters' files are not
    changed.
 3. Replaces every placeholder left in `game-plan/**/*.md` and `references/SHEETS-PLAN.md` by the
    same map (whole numbers only: LR-B1 never eats LR-B10). This is also done once before step 2.
 4. Adds one closing sentence to the Ruling cell of LR226 and of LR228, pointing to the strips row
    whose index line names `not to scale`. Then writes the pointers the drafters' scripts refuse
    (the lead's ruling I13): one `(Read with ...)` sentence at the head of the Ruling cell of LR223,
    LR225, LR104, LR167, LR230 and LR58, naming the new rows that add to each (table READ_WITH), and
    the same on LR222, LR113 and LR229 for the fourth file of rulings.
 5. Corrects the AT41-1 m3 line of `research/round6/caption-times.md` and of
    `research/round6/caption-times-pack7.md` to Recovery 0.6 s (the lead's ruling R3), with the
    correction marked in the line (the lead's ruling I5).
 5a. Makes the lead's own plan edits (the fourth file of rulings): a `(Read with ...)` note on the
    two lines of `game-plan/BALANCE-feel.md` that held the outline ladder (R4-2), and the five rows of
    the placeholder table of `game-plan/GAME-PLAN-text.md` section 2 as the text tools builder lists
    them in `dk_compose/list/text_file_edits.md` (R4-6), each marked with its ruling. A file of the lead's
    that `research/round7/lead/` of the repo already holds is replaced by the lead's current copy if it differs. The list's two new rows (TT5 of the fifth file) are added after the rows the list names; no other line is added.
 6. Checks, printed as a table. The exit code is 0 only if no check FAILS.

--check-only skips steps 1 to 5 and writes nothing into --root.
"""
import argparse, fnmatch, hashlib, json, os, re, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROUND7 = os.path.dirname(HERE)
DRAFTERS = [('bodies', 'B'), ('strips', 'S'), ('screens', 'U')]
LATER_FILE = 'rows_later.md'   # the sixth group, LR-T<n>
ORDER_WORDS = 'lead, kit, bodies, strips, screens, later'
LR_FILE = 'game-plan/LEAD-RULINGS.md'
SHEETS = 'references/SHEETS-PLAN.md'
CAP_MAIN = 'research/round6/caption-times.md'
CAP_PACK = 'research/round6/caption-times-pack7.md'
HEAD_R6 = '## Rulings of Nov 30, 2026, on the Round 6 run'
HEAD_NEW = '## Rulings of Nov 30, 2026, on the second pass and the kit'
TABLE_HEAD = '| No. | Point | Ruling | Why |\n|---|---|---|---|'
PH = re.compile(r'LR-([KBSUT])(\d+)(?!\d)')
ROW_START = re.compile(r'^\| (LR-[KBSUT]\d+|LR\d+) \| ')
# A ruling row of LEAD-RULINGS.md (the small `Numbers | What they cover` tables have two cells and are not rows).
FULL_ROW = re.compile(r'(?m)^\| LR(\d+) \| [^|\n]+ \| \S')
END_WORDS = 'PROPOSAL of Project Planner. |'
# A path a new ruling itself brings into being; listed, not failed, until the lead makes it.
NOT_YET_MADE = {'game-plan/layouts/': 'made under LR231; no layout file is in the repo yet'}
# The caption lines of ruling R3 (also read from the strips drafter's caption_check.md when it is there).
CAP_OLD = '| AT41-1 | m3 | recovery | 0.50 | Recovery 0.50 s | card G1: 0.50 s recovery |'
CAP_NEW = '| AT41-1 | m3 | recovery | 0.6 | Recovery 0.6 s | card G1 Warcry Rally: Recovery, 0.6 s |'
POINTER_KEY = 'not to scale'
POINTER_RE = re.compile(r' \(Changed on Nov 30, 2026 by LR\d+: no picture carries the words `not to scale`.*?makes them again\.\)$'
                        r'| \(Changed on Nov 30, 2026 by LR\d+: no picture carries the words `not to scale`[^)]*\)$')
POINTER_TEXT = ('(Changed on Nov 30, 2026 by %s: no picture carries the words `not to scale`; '
                'a mark is laid at the card\'s numbers, and where this row prints those words that row governs.)')
# RULINGS-4, Q1: seven tiles keep the words until the second pass. Said in the pointer when the row is there.
POINTER_KEEP_ROW = 'LR-T6'
POINTER_KEEP_ANCHOR = 'mark not to scale, see plate'
POINTER_TEXT_KEEP = ('(Changed on Nov 30, 2026 by %s: no picture carries the words `not to scale`; '
                     'a mark is laid at the card\'s numbers, and where this row prints those words that row governs. '
                     'The seven tiles of %s (1) keep those words until the second pass makes them again.)')
# The pointers the drafters' scripts refuse (the lead's ruling I13). For each older row: the new rows that
# add to it, the words the pointer says of each, and words that must still stand in that new row (if a
# drafter rewrites the row so that they do not, the pointer is not written and the check FAILS, so the
# words here are read again). A new row that the older row already names is left out of the pointer.
READ_WITH = [
    ('LR223', [
        ('LR231', 'every screen is composed by code from painted parts on a layout file in pt, which settles what point (7) left open',
         ['made by the compose tool', 'layout file in pt', 'LR223 (7)']),
        ('LR-K3', 'the sizes the plan did not give, and one more kind of control that may be drawn smaller than its touch rectangle, the small button drawn 40 pt high',
         ['Small button', 'drawn 40 high', 'adds one kind to LR223 (2)']),
        ('LR-K7', 'a tab is 52 pt high on every touch shape',
         ['A tab is 52 pt high on every touch shape']),
        ('LR-U10', 'what is measured as a drawn box',
         ['measured as a drawn box', 'LR223']),
        ('LR-U16', 'a tapped seal or flag is drawn at least 52 pt across',
         ['52 pt', 'LR223']),
    ]),
    ('LR225', [
        ('LR233', 'the working picture is the first take, MO15-1, and point (3) stands, the pick is Brandon\'s and both takes are shown to him; the six-place tool takes kit boxes per mount; each of the nine mounts gets one full-stack picture before its mutation pictures are called done',
         ['working picture is the first take, MO15-1', 'LR225 (3) stands', 'kit boxes per mount', 'one full-stack picture']),
    ]),
    ('LR104', [
        ('LR-S22', 'a Test names only pictures that an entry of the same tile orders; where a by-code entry and a draw-again entry of one tile touch the same moment, the mark is laid on the Round 6 take that passed',
         ['names only pictures that an entry of the same tile orders', 'the mark is laid on the Round 6 take that passed', 'LR104']),
    ]),
    ('LR167', [
        ('LR-S12', 'each mark clears at the end of its own strike; on a strip a mark whose strike has ended is not drawn',
         ['each mark clears when its own strike ends', 'a mark whose strike has ended is not drawn', 'LR167']),
    ]),
    ('LR230', [
        ('LR-S16', 'the 29 plates of AT142 to AT150 are laid again by code seen from straight above, in the form of LR164; the squashed plates are retired',
         ['29 plates', 'seen from straight above', 'are laid again by code', 'squashed plates are retired', 'LR230']),
    ]),
    ('LR222', [
        ('LR-T2', 'the knight plate\'s blind question has two words, `in danger` or `clear`, in place of the three-way wording of point (e), and the plate has a pass line',
         ['`in danger`', 'three-way wording', 'The pass line', 'LR222 (e)']),
    ]),
    ('LR113', [
        ('LR-T3', 'every enemy, giant, boss, lord and the rider wear the dark edge and the ivory companion together on every land, one treatment',
         ['wear the coded pair at run time on every land', 'One treatment', 'This amends LR113']),
    ]),
    ('LR229', [
        ('LR-T5', 'a worked example of point (5), a body painted alone on the key colour and its mark laid by code',
         ['LR229 (5)', 'painted alone on the key colour', 'the mark is laid by code']),
    ]),
    ('LR213', [
        ('LR-T9', 'AT22-5 and AT28-5 are three-moment strips; their missing keys are ordered as AT184-1 and AT185-1, so that these two previews carry every key as the other four do',
         ['AT184-1 (after AT22-5)', 'AT185-1 (after AT28-3, for AT28-5)', 'two of the six family previews (LR213)', 'the other four carry every key']),
    ]),
    ('LR58', [
        ('LR-U22', 'on the Defeat screen the first-defeat hint is set on its own line beside the UPGRADES button, outside the button\'s plate',
         ['first-defeat hint', 'beside the UPGRADES button, outside the button\'s plate', 'LR58']),
    ]),
]
# Words a pointer carried in an earlier run of this script; they are taken out when the pointer is written again.
READ_WITH_OLD = [('LR230', 'the 29 plates of AT142 to AT150 are made again seen from straight above, in the form of LR164; the squashed plates are retired')]
# Paths the lead's ruling I14 moved. A drafter's row that still cites the old place is set right in the
# section (the drafter's own file is not changed); the count is listed in the checks.
PATH_FIXES = [('research/round7/reports/lead/', 'research/round7/lead/'),
              ('dk_compose/kit/gaps_run.md', 'research/round7/reports/kit_gaps/gaps_run.md'),
              ('dk_compose/kit/gaps_menus.md', 'research/round7/reports/kit_gaps/gaps_menus.md')]
# The lead's own plan edits (RULINGS-4, R4-2 and R4-6). Each is one line, found by its words, changed on
# that line. Only the two new placeholder rows of the text tools builder's list (TT5) add a line each.
BF_FILE = 'game-plan/BALANCE-feel.md'
TEXT_FILE = 'game-plan/GAME-PLAN-text.md'
TEXT_EDITS = os.path.join(os.path.dirname(os.path.dirname(ROUND7)), 'dk_compose', 'list', 'text_file_edits.md')
LEAD_NOTES = [
    # (row, file, the words the line starts with, the note put right after them, words that must stand in the row)
    ('LR-T3', BF_FILE, '- **Dark or mixed floors:** ',
     '(Read with %s of Nov 30, 2026: the rider wears the dark edge and the ivory companion together on every land, '
     'one treatment; the choice by land in this line, the companion for LA1/2/3/6/7 and the dark edge alone for LA4/5/8, '
     'no longer stands, and the step of the `Pass number` bullet below, `If a floor or lighting preset fails, '
     'test the companion`, falls with it.) ',
     ['the rider wear the coded pair at run time on every land', '`#E7E6E1`']),
    ('LR-T3', BF_FILE, 'At 96.4 px/L, test each enemy, giant, boss and lord\'s painted body',
     None,   # the note goes in front of the paragraph, on its line
     ['Every enemy, giant, boss, lord and the rider wear the coded pair', 'No body is repainted for outline', '0.0104 L']),
]
LEAD_NOTE_FRONT = ('(Read with %s of Nov 30, 2026: every enemy, giant, boss and lord wears the dark edge and the ivory '
                   'companion, `#E7E6E1`, 0.0104 L wide, just inward, together at run time on every land, whether or '
                   'not a patch reads under `3.0:1`; the steps of this paragraph, the edge only where a patch fails and '
                   'the companion only where the edge fails, no longer stand. The measure stays the judge at 3.0 to 1 '
                   'and no body is drawn again for outline.) ')
LEAD_NOTE_RE = re.compile(r'\(Read with LR\d+ of Nov 30, 2026: (?:the rider wears the dark edge|every enemy, giant, boss and lord wears)[^)]*\) ')
TEXT_ROW = 'LR-T7'
# what the mark at the end of the description cell says, by placeholder (the old value is read from the old line)
TEXT_MARK_VALUE = ' (%s; `%s` until Nov 30, 2026)'
TEXT_MARK_PLAIN = ' (%s)'
TEXT_MARK_NEW = ' (%s; a new row of Nov 30, 2026)'
# an edit whose `why` in the list names one of these rulings is marked with that row beside TEXT_ROW
TEXT_ROW_ALSO = [('TT5', 'LR-T11')]
PATHS_FROM = ''
# The kit lister's files use the kit rows' labels as their own names for the rulings and carry the key
# (`final LR238 to LR246`). They are generated by `build_kit.py`; a number written into them by hand would be
# lost at the next build. So they are listed, not failed and not edited.
KEPT_LABELS = 'references/kit/'
LEAD_IN_REPO = 'research/round7/lead'
COMPOSE = os.path.join(os.path.dirname(os.path.dirname(ROUND7)), 'dk_compose')
# The one refusal of the old length model that the lead takes (3:18 AM MT, Nov 30, 2026): key, reason.
OLD_CHECK_ALLOWED = [('menu.codex.tab_bestiary',
                      'the old length model counts a capital as 0.66 of the size and gives 8 capitals at 13 pt 7 characters a line; '
                      'the real face sets `BESTIARY` at 64.9 pt in the true room of 68 pt (the lead, 3:18 AM MT; L15 (3) as amended)')]
REPLACED = {}   # labels turned into final numbers by this run, by file
LABELLED_ENTRIES = ['references/ROUND6-tell-keys.md', 'references/ROUND6-tell-keys.json']
# From revision 3.2 on, the kit lister writes final numbers and keeps one key line (labels beside their numbers)
# in each file's header; then the check `no placeholder left` runs on these files too and lets that line stand.
KIT_STRICT_FROM = (3, 2)
KIT_HEADER_LINES = 40
CAP_MARK = ' (corrected Nov 30, 2026%s: the line said 0.50 s)'
BINARY = ('.png', '.jpg', '.jpeg', '.webp', '.gif', '.pdf', '.zip', '.ttf', '.otf', '.woff', '.woff2', '.psd', '.blend', '.mp4')


def read(p):
    return open(p, encoding='utf-8').read()

def write(p, s):
    if not os.path.isfile(p) or read(p) != s:
        open(p, 'w', encoding='utf-8').write(s)

def drafter_dir(name):
    return os.path.join(ROUND7, 'rulings_drafter_' + name)


# ---------------------------------------------------------------- step 0: rows and the number map
def read_rows(path):
    """Rows of a row file: (label, line). Every non-empty line must be a row on one line."""
    rows, bad = [], []
    for i, line in enumerate(read(path).split('\n'), 1):
        if not line.strip():
            continue
        m = ROW_START.match(line)
        if not m:
            bad.append('%s line %d does not start a row: %s' % (path, i, line[:60]))
            continue
        rows.append((m.group(1), line.rstrip()))
    return rows, bad

class Plan:
    """Everything read from the row files: rows in final order, the map, the groups."""
    def __init__(self, last_existing):
        self.problems = []
        self.map = {}
        self.groups = []           # (name, first number, last number, count)
        self.rows = []             # (final number, old label, raw line)
        lead, bad = read_rows(os.path.join(HERE, 'rows_lead.md'))
        self.problems += bad
        fixed = [(l, t) for l, t in lead if not l.startswith('LR-')]
        kit = [(l, t) for l, t in lead if l.startswith('LR-')]
        if [l for l, _ in lead] != [l for l, _ in fixed] + [l for l, _ in kit]:
            self.problems.append('rows_lead.md: a numbered row comes after a placeholder row')
        n = last_existing
        for l, t in fixed:
            n += 1
            if l != 'LR%d' % n:
                self.problems.append('rows_lead.md: %s found where LR%d is next' % (l, n))
            self.rows.append((int(l[2:]), l, t))
            n = int(l[2:])
        if fixed:
            self.groups.append(('lead', int(fixed[0][0][2:]), int(fixed[-1][0][2:]), len(fixed)))
        n = self._take('kit', 'K', kit, n, 'rows_lead.md')
        self.sources = {}
        for name, letter in DRAFTERS:
            path = os.path.join(drafter_dir(name), 'rows.md')
            rows, bad = read_rows(path)
            self.problems += bad
            n = self._take(name, letter, rows, n, path)
        # the sixth group: this folder's rows first, then any a drafter keeps under the same name
        rows, where = [], []
        self.later_from = []
        for label, later in [('this folder', os.path.join(HERE, LATER_FILE))] + [
                (name, os.path.join(drafter_dir(name), LATER_FILE)) for name, _ in DRAFTERS]:
            if os.path.isfile(later):
                got, bad = read_rows(later)
                self.problems += bad
                rows += got
                self.later_from.append((label, [l for l, _ in got]))
        if rows:
            # in the order of the rows' own numbers, whichever file holds a row, so that a row added
            # later in one file never moves the number of a row in another (LR-T8 stays LR328)
            def tnum(r):
                m = re.match(r'^LR-T(\d+)$', r[0])
                return int(m.group(1)) if m else 10 ** 6
            rows.sort(key=tnum)
            want = ['LR-T%d' % k for k in range(1, len(rows) + 1)]
            if [l for l, _ in rows] != want:
                self.problems.append('%s: the sixth group is not LR-T1 to LR-T%d without a gap or a double: %s'
                                     % (LATER_FILE, len(rows), ', '.join(l for l, _ in rows)))
            n = self._take('later', 'T', rows, n, LATER_FILE)
        self.last = n
        self.by_label = dict((l, t) for _, l, t in self.rows)

    def _take(self, name, letter, rows, n, where):
        first = n + 1
        prev = 0
        for l, t in rows:
            m = re.match(r'^LR-([KBSUT])(\d+)$', l)
            if not m or m.group(1) != letter:
                self.problems.append('%s: row %s is not an LR-%s row' % (where, l, letter))
                continue
            k = int(m.group(2))
            if k <= prev or l in self.map:
                self.problems.append('%s: row %s is out of order or double' % (where, l))
            prev = k
            n += 1
            self.map[l] = 'LR%d' % n
            self.rows.append((n, l, t))
        self.groups.append((name, first, n, n - first + 1))
        return n

    def sub(self, text):
        return PH.sub(lambda m: self.map.get(m.group(0), m.group(0)), text)

    def span(self, name):
        for g, a, b, c in self.groups:
            if g == name:
                return 'LR%d' % a if a == b else 'LR%d to LR%d' % (a, b)
        return '(none)'

    def section(self):
        opening = read(os.path.join(HERE, 'section_opening.md')).strip('\n')
        for token, name in (('{LEAD}', 'lead'), ('{KIT}', 'kit'), ('{BODIES}', 'bodies'),
                            ('{STRIPS}', 'strips'), ('{SCREENS}', 'screens'), ('{LATER}', 'later')):
            if name == 'later' and not any(g == 'later' for g, a, b, c in self.groups):
                if token in opening:
                    self.problems.append('section_opening.md names {LATER} but %s is not there' % LATER_FILE)
                continue
            if token not in opening:
                self.problems.append('section_opening.md: the token %s is missing' % token)
            # the sixth group is open at its end: the opening names its first number only
            opening = opening.replace(token, self.span(name).split(' to ')[0] if name == 'later' else self.span(name))
        if not opening.startswith(HEAD_NEW):
            self.problems.append('section_opening.md does not start with the heading')
        lines, self.path_fixed = [], []
        for n, label, t in self.rows:
            t = self.sub(t)
            for old, new in PATH_FIXES:
                if old in t:
                    self.path_fixed.append('LR%d (%s) x%d' % (n, old, t.count(old)))
                    t = t.replace(old, new)
            lines.append(t)
        return opening + '\n\n' + TABLE_HEAD + '\n' + '\n'.join(lines) + '\n'


def last_existing_number(root):
    """The last LR number of the file before the new section."""
    text = read(os.path.join(root, LR_FILE))
    if HEAD_NEW in text:
        text = text[:text.index(HEAD_NEW)]
    nums = [int(m) for m in FULL_ROW.findall(text)]
    return max(nums)


# ---------------------------------------------------------------- steps 1 to 5
def plan_md_files(root):
    out = []
    for base, dirs, files in os.walk(os.path.join(root, 'game-plan')):
        for f in sorted(files):
            if f.endswith('.md'):
                out.append(os.path.relpath(os.path.join(base, f), root))
    if os.path.isfile(os.path.join(root, SHEETS)):
        out.append(SHEETS)
    # the tell key entries (the tell key row, point (9)) came in with the strips drafter's labels
    for rel in LABELLED_ENTRIES:
        if os.path.isfile(os.path.join(root, rel)):
            out.append(rel)
    return sorted(out)

def replace_placeholders(root, plan):
    n = 0
    for rel in plan_md_files(root):
        p = os.path.join(root, rel)
        s = read(p)
        t = plan.sub(s)
        if t != s:
            k = len(PH.findall(s)) - len(PH.findall(t))
            n += k
            REPLACED[rel] = REPLACED.get(rel, 0) + k
            write(p, t)
    return n

def write_section(root, plan):
    p = os.path.join(root, LR_FILE)
    s = read(p)
    if HEAD_NEW in s:
        s = s[:s.index(HEAD_NEW)]
    write(p, s.rstrip('\n') + '\n\n' + plan.section())

def run_script(name, plan, root, tmp):
    """Runs one drafter's apply.py from a copy whose placeholders are final numbers.
    Returns (exit code, output, {file: edits made}, edits made, already applied)."""
    src = os.path.join(drafter_dir(name), 'apply.py')
    code = read(src)
    copy = os.path.join(tmp, 'apply_%s.py' % name)
    write(copy, plan.sub(code))
    cmd = [sys.executable, copy, '--root', root]
    if "'--first'" in code or '"--first"' in code:
        first = [a for g, a, b, c in plan.groups if g == name][0]
        cmd += ['--first', str(first)]
    r = subprocess.run(cmd, capture_output=True, text=True)
    out = r.stdout + r.stderr
    per, made, already = {}, 0, 0
    for line in r.stdout.split('\n'):
        m = re.search(r'((?:game-plan|references)/[^\s|]+)', line)
        if not m:
            continue
        if 'already applied' in line:
            already += 1
        elif re.search(r'\b(applied|edited)\b', line):
            made += 1
            per[m.group(1)] = per.get(m.group(1), 0) + 1
    return r.returncode, out, per, made, already

def pointer_target(plan):
    """The strips row whose index line names `not to scale`: (final number or None, the candidates)."""
    idx = os.path.join(drafter_dir('strips'), 'index.md')
    cands = []
    if os.path.isfile(idx):
        for line in read(idx).split('\n'):
            m = re.match(r'^\| (LR-S\d+) \| (.*) \|\s*$', line)
            if m and POINTER_KEY in m.group(2):
                cands.append((m.group(1), m.group(2)))
    if len(cands) == 1 and cands[0][0] in plan.map:
        return plan.map[cands[0][0]], cands
    return None, cands

def add_pointers(root, plan):
    """One closing sentence on the Ruling cell of LR226 and LR228. Returns (how many written, note)."""
    target, cands = pointer_target(plan)
    if target is None:
        return 0, 'not clear which strips row replaces `not to scale`: %s' % (cands or 'no index line names it')
    p = os.path.join(root, LR_FILE)
    lines = read(p).split('\n')
    done = 0
    for want in ('LR226', 'LR228'):
        hits = [i for i, l in enumerate(lines) if l.startswith('| %s | ' % want) and l.count('|') >= 5]
        if len(hits) != 1:
            return done, '%s found %d times' % (want, len(hits))
        cells = lines[hits[0]].split('|')
        if len(cells) != 6:
            return done, '%s does not have four cells' % want
        if POINTER_KEY not in cells[3]:
            return done, '%s no longer prints `not to scale`' % want
        ruling = POINTER_RE.sub('', cells[3].rstrip())
        keep = plan.by_label.get(POINTER_KEEP_ROW)
        if keep is not None and POINTER_KEEP_ANCHOR in keep:
            cells[3] = ruling + ' ' + (POINTER_TEXT_KEEP % (target, plan.map[POINTER_KEEP_ROW])) + ' '
        else:
            cells[3] = ruling + ' ' + (POINTER_TEXT % target) + ' '
        new = '|'.join(cells)
        if new != lines[hits[0]]:
            lines[hits[0]] = new
            done += 1
    write(p, '\n'.join(lines))
    return done, 'points to %s (%s)' % (target, cands[0][0])

def join_and(items):
    return items[0] if len(items) == 1 else ', '.join(items[:-1]) + ' and ' + items[-1]

def add_read_with(root, plan):
    """The pointers of READ_WITH, each at the head of the older row's Ruling cell.
    Returns (how many written, notes, problems)."""
    p = os.path.join(root, LR_FILE)
    lines = read(p).split('\n')
    done, notes, problems = 0, [], []
    for old, sources in READ_WITH:
        hits = [i for i, l in enumerate(lines) if l.startswith('| %s | ' % old) and l.count('|') >= 5]
        if len(hits) != 1:
            problems.append('%s found %d times' % (old, len(hits)))
            continue
        cells = lines[hits[0]].split('|')
        if len(cells) != 6:
            problems.append('%s does not have four cells' % old)
            continue
        ruling = cells[3]
        # any earlier form of this pointer goes first (same words, other numbers)
        every = [w for _, w, _ in sources] + [w for o, w in READ_WITH_OLD if o == old]
        mine = re.compile(r' ?\(Read with LR\d+(?:(?:, | and )LR\d+)* of Nov 30, 2026: (?:%s)(?:; (?:%s))*\.\)' % (
            '|'.join(re.escape(w) for w in every), '|'.join(re.escape(w) for w in every)))
        bare = mine.sub('', ruling)
        use = []
        for label, w, anchors in sources:
            final = plan.map.get(label, label)
            row = plan.by_label.get(label)
            if row is None:
                problems.append('%s: the row %s is not in the row files' % (old, label))
                continue
            text = plan.sub(row)
            gone = [a for a in anchors if plan.sub(a) not in text]
            if gone:
                problems.append('%s: %s (%s) no longer says `%s`; read the pointer words again' % (old, final, label, gone[0]))
                continue
            if re.search(r'\b%s\b' % final, bare):
                notes.append('%s already names %s' % (old, final))
                continue
            use.append((final, w))
        if not use:
            new_ruling = bare
        else:
            pointer = '(Read with %s of Nov 30, 2026: %s.)' % (join_and([f for f, _ in use]), '; '.join(w for _, w in use))
            new_ruling = ' ' + pointer + ' ' + bare.lstrip(' ')
        if new_ruling != ruling:
            cells[3] = new_ruling
            lines[hits[0]] = '|'.join(cells)
            done += 1
    write(p, '\n'.join(lines))
    return done, notes, problems

def caption_mark(plan):
    """The words that mark the correction in the line, with the strips row that rules it when that is clear."""
    cc = os.path.join(drafter_dir('strips'), 'caption_check.md')
    lr = ''
    if os.path.isfile(cc):
        m = re.search(r'^# .*\((LR-S\d+)\)', read(cc), re.M)
        if m and m.group(1) in plan.map:
            lr = ' by ' + plan.map[m.group(1)]
    return CAP_MARK % lr

def caption_lines(plan):
    old, new = CAP_OLD, CAP_NEW
    cc = os.path.join(drafter_dir('strips'), 'caption_check.md')
    if os.path.isfile(cc):
        o = re.search(r'(?m)^old: (\|.*\|)\s*$', read(cc))
        n = re.search(r'(?m)^new: (\|.*\|)\s*$', read(cc))
        if o and n:
            old, new = o.group(1), n.group(1)
    def pack(line):  # the pack 7 table has no Print column: drop the fifth cell
        c = line.split('|')
        return '|'.join(c[:5] + c[6:])
    def marked(line):  # the correction is marked in the line, at the end of its last cell (ruling I5)
        if 'corrected' in line:
            return line
        c = line.split('|')
        c[-2] = c[-2].rstrip() + caption_mark(plan) + ' '
        return '|'.join(c)
    return [(CAP_MAIN, 74, old, marked(new), new), (CAP_PACK, 58, pack(old), marked(pack(new)), pack(new))]

def fix_captions(root, plan):
    """Returns (edits made, notes, problems)."""
    made, notes, problems = 0, [], []
    for rel, at, old, new, unmarked in caption_lines(plan):
        p = os.path.join(root, rel)
        if not os.path.isfile(p):
            problems.append('%s is not in the checkout' % rel)
            continue
        lines = read(p).split('\n')
        if new in lines:
            if old in lines:
                problems.append('%s holds both the old and the new line' % rel)
            continue
        hits = [i for i, l in enumerate(lines) if l == old or l == unmarked or
                (l.startswith(unmarked.rstrip(' |')) and 'corrected Nov 30, 2026' in l)]
        if len(hits) != 1:
            problems.append('%s: the old line was found %d times, not once' % (rel, len(hits)))
            continue
        if hits[0] + 1 != at:
            notes.append('%s: the line was at %d, not %d' % (rel, hits[0] + 1, at))
        lines[hits[0]] = new
        write(p, '\n'.join(lines))
        made += 1
    return made, notes, problems

def parse_text_edits():
    """The text tools builder's list: [(line number or 0 for a new row, old line or None, new line, after line, rulings)].
    One `## Edit` holds one or more changes, each opened by `- file:`; `- old: no line` marks a new row."""
    if not os.path.isfile(TEXT_EDITS):
        return None
    out = []
    for block in re.split(r'(?m)^## Edit \d+: ', read(TEXT_EDITS))[1:]:
        block = re.split(r'(?m)^## ', block)[0]
        why = re.search(r'(?m)^- why: (.*)$', block)
        extra = [row for word, row in TEXT_ROW_ALSO if why and word in why.group(1)]
        parts = re.split(r'(?m)^- file: ', block)[1:]
        if not parts:
            out.append((0, None, None, 0, extra))
        for part in parts:
            f = re.match(r'`([^`]+)`', part)
            at = re.search(r'(?m)^- line: (\d+)$', part)
            after = re.search(r'(?m)^- line: a new line after line (\d+)$', part)
            o = re.search(r'- old:\n\n```\n(.*)\n```', part)
            n = re.search(r'- new:\n\n```\n(.*)\n```', part)
            if f and f.group(1) == TEXT_FILE and at and o and n:
                out.append((int(at.group(1)), o.group(1), n.group(1), 0, extra))
            elif f and f.group(1) == TEXT_FILE and after and n and re.search(r'(?m)^- old: no line$', part):
                out.append((0, None, n.group(1), int(after.group(1)), extra))
            else:
                out.append((0, None, None, 0, extra))
    return out

def lead_edits(root, plan):
    """The lead's own plan edits. Returns (edits made, already there, notes, problems, {file: edits})."""
    made, already, notes, problems, per = 0, 0, [], [], {}
    def norm(l):
        return re.sub(r'LR\d+', 'LR#', l)
    # the two notes of R4-2
    for label, rel, start, note, anchors in LEAD_NOTES:
        row = plan.by_label.get(label)
        if row is None:
            notes.append('%s is not in the row files: its note in %s is not written' % (label, rel))
            continue
        gone = [a for a in anchors if a not in row]
        if gone:
            problems.append('%s no longer says `%s`; read the note in %s again' % (label, gone[0], rel))
            continue
        p = os.path.join(root, rel)
        lines = read(p).split('\n')
        named = re.findall(r'bullet below, `([^`]+)`', note or '')
        lost = [w for w in named if not any(w in l for l in lines)]
        if lost:
            problems.append('%s: the words `%s` that the note names are not in the file' % (rel, lost[0]))
            continue
        hits = [i for i, l in enumerate(lines) if LEAD_NOTE_RE.sub('', l, 1).startswith(start)]
        if len(hits) != 1:
            problems.append('%s: the line `%s` was found %d times, not once' % (rel, start[:40], len(hits)))
            continue
        bare = LEAD_NOTE_RE.sub('', lines[hits[0]], 1)
        if note is None:
            new = (LEAD_NOTE_FRONT % plan.map[label]) + bare
        else:
            new = start + (note % plan.map[label]) + bare[len(start):]
        if new == lines[hits[0]]:
            already += 1
        else:
            lines[hits[0]] = new
            write(p, '\n'.join(lines))
            made += 1
            per[rel] = per.get(rel, 0) + 1
    # the placeholder values of R4-6
    if TEXT_ROW not in plan.map:
        notes.append('%s is not in the row files: the placeholder table is not edited' % TEXT_ROW)
        return made, already, notes, problems, per
    edits = parse_text_edits()
    if edits is None:
        problems.append('the text tools builder\'s list is not at %s' % TEXT_EDITS)
        return made, already, notes, problems, per
    if not edits or any(n is None for _, _, n, _, _ in edits):
        problems.append('the text tools builder\'s list could not be read')
        return made, already, notes, problems, per
    for _, _, _, _, extra in edits:
        for row in extra:
            if row not in plan.map:
                problems.append('%s is not in the row files, and an edit of the list is made under it' % row)
                return made, already, notes, problems, per
    p = os.path.join(root, TEXT_FILE)
    lines = read(p).split('\n')
    def cell1(l):
        return l.split('|')[1].strip() if l.count('|') >= 2 else ''
    def count(n=1):
        per[TEXT_FILE] = per.get(TEXT_FILE, 0) + n
    first_of = dict((at, cell1(old)) for at, old, _, _, _ in edits if old)   # line number of the list -> first cell
    # rows changed on their own line first (found by their words), then the new rows (found by the row they follow)
    for at, old, new, after, extra in edits:
        if old is None:
            continue
        lr = ' and '.join([plan.map[TEXT_ROW]] + [plan.map[r] for r in extra])
        oc, nc = old.split('|'), new.split('|')
        if len(oc) != len(nc) or len(oc) not in (5, 7) or oc[1] != nc[1]:
            problems.append('%s line %d: the edit is not one table row of three or five cells' % (TEXT_FILE, at))
            continue
        if oc[2] != nc[2]:
            mark = TEXT_MARK_VALUE % (lr, oc[2].strip().strip('`'))
        else:
            mark = TEXT_MARK_PLAIN % lr
        nc[-2] = nc[-2].rstrip() + mark + ' '     # the mark closes the row's last cell
        marked = '|'.join(nc)
        hits = [i for i, l in enumerate(lines) if l == old or norm(l) == norm(marked)]
        if len(hits) != 1:
            problems.append('%s: the row of %s was found %d times, not once' % (TEXT_FILE, oc[1].strip(), len(hits)))
            continue
        if lines[hits[0]] == marked:
            already += 1
        else:
            lines[hits[0]] = marked
            made += 1
            count()
    for at, old, new, after, extra in edits:
        if old is not None:
            continue
        lr = ' and '.join([plan.map[TEXT_ROW]] + [plan.map[r] for r in extra])
        nc = new.split('|')
        anchor = first_of.get(after, '')
        if len(nc) != 5 or not anchor:
            problems.append('%s: the new row %s is not a row of three cells after a row the list also edits' % (TEXT_FILE, cell1(new)))
            continue
        nc[-2] = nc[-2].rstrip() + (TEXT_MARK_NEW % lr) + ' '
        marked = '|'.join(nc)
        there = [i for i, l in enumerate(lines) if cell1(l) == cell1(new) and l.startswith('| `{')]
        home = [i for i, l in enumerate(lines) if cell1(l) == anchor and l.startswith('| `{')]
        if len(home) != 1 or len(there) > 1 or (there and there[0] != home[0] + 1):
            problems.append('%s: the place of the new row %s could not be found once (row %s found %d times)'
                            % (TEXT_FILE, cell1(new), anchor, len(home)))
            continue
        if there and lines[there[0]] == marked:
            already += 1
        elif there:
            lines[there[0]] = marked
            made += 1
            count()
        else:
            lines.insert(home[0] + 1, marked)
            made += 1
            count()
            notes.append('%s: one row added after the row of %s (the lines below it move down by one)' % (TEXT_FILE, anchor))
    write(p, '\n'.join(lines))
    return made, already, notes, problems, per

def pipeline(root, plan, quiet=False):
    """Steps 1 to 5 on root. Returns a dict of what happened."""
    res = {'scripts': {}, 'stop': None, 'files': {}}
    res['pre'] = replace_placeholders(root, plan)
    write_section(root, plan)
    tmp = tempfile.mkdtemp(prefix='dk_apply_')
    try:
        for name, _ in DRAFTERS:
            code, out, per, made, already = run_script(name, plan, root, tmp)
            res['scripts'][name] = (code, made, already, out)
            for f, c in per.items():
                res['files'].setdefault(f, {})[name] = c
            if code != 0:
                res['stop'] = name
                break
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    res['post'] = replace_placeholders(root, plan)
    res['pointers'] = add_pointers(root, plan)
    res['read_with'] = add_read_with(root, plan)
    res['captions'] = fix_captions(root, plan)
    res['lead_edits'] = lead_edits(root, plan)
    res['lead_files'] = sync_lead(root)
    return res


# ---------------------------------------------------------------- step 6: the checks
def text_files(root, rels):
    for rel in rels:
        p = os.path.join(root, rel)
        if os.path.isfile(p):
            yield rel
        for base, dirs, files in os.walk(p):
            dirs.sort()
            for f in sorted(files):
                if f.lower().endswith(BINARY):
                    continue
                full = os.path.join(base, f)
                if os.path.getsize(full) > 30 * 1024 * 1024:
                    continue
                yield os.path.relpath(full, root)

def snapshot(root, rels):
    snap = {}
    for rel in text_files(root, rels):
        snap[rel] = hashlib.sha1(open(os.path.join(root, rel), 'rb').read()).hexdigest()
    return snap

def copy_tree(root, dest, rels):
    for rel in rels:
        src = os.path.join(root, rel)
        dst = os.path.join(dest, rel)
        if os.path.isdir(src):
            shutil.copytree(src, dst)
        elif os.path.isfile(src):
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            shutil.copy2(src, dst)

def tracked(root):
    try:
        r = subprocess.run(['git', '-C', root, 'ls-tree', '-r', '--name-only', 'HEAD'],
                           capture_output=True, text=True)
        if r.returncode == 0:
            return set(r.stdout.split('\n'))
    except OSError:
        pass
    return set()

def path_exists(root, files, p):
    if any(ch in p for ch in '*?['):
        if any(fnmatch.fnmatch(f, p) for f in files):
            return True
        base = os.path.dirname(p)
        return os.path.isdir(os.path.join(root, base)) and any(
            fnmatch.fnmatch(os.path.join(base, f), p) for f in os.listdir(os.path.join(root, base)))
    if os.path.exists(os.path.join(root, p)) or p in files:
        return True
    d = p.rstrip('/') + '/'
    return any(f.startswith(d) for f in files)

def kit_is_final(root):
    """The revision of references/kit/KIT-PARTS.md as a string if it is 3.2 or later, else ''."""
    p = os.path.join(root, KEPT_LABELS, 'KIT-PARTS.md')
    if not os.path.isfile(p):
        return ''
    m = re.search(r'(?:version|revision) (\d+)\.(\d+)', read(p)[:400])
    if m and (int(m.group(1)), int(m.group(2))) >= KIT_STRICT_FROM:
        return '%s.%s' % (m.group(1), m.group(2))
    return ''

def is_key_line(line, plan):
    """A key line names labels beside the final numbers the map gives them, and says nothing the map denies."""
    labels = [m.group(0) for m in PH.finditer(line)]
    if not labels:
        return False
    return all(re.search(r'\b%s\b' % plan.map.get(l, 'NO ROW'), line) for l in labels)

def sync_lead(root, write_them=True):
    """The lead's own files under research/round7/lead/ that the repo already holds: a copy that differs from
    the lead's current file is replaced by it (the lead, 3:12 AM MT). A file the repo does not hold is left to
    the lead. Returns (replaced or differing, same)."""
    there = os.path.join(root, LEAD_IN_REPO)
    here = os.path.join(ROUND7, 'lead')
    diff, same = [], 0
    for base, _, names in os.walk(there):
        for name in sorted(names):
            rel = os.path.relpath(os.path.join(base, name), there)
            cur = os.path.join(here, rel)
            if not os.path.isfile(cur):
                continue
            with open(cur, 'rb') as a, open(os.path.join(base, name), 'rb') as b:
                if a.read() == b.read():
                    same += 1
                    continue
            diff.append(rel)
            if write_them:
                shutil.copyfile(cur, os.path.join(base, name))
    return sorted(diff), same

def text_gate(root):
    """The fit of strings (the lead, 3:18 AM MT). Returns [(check name, ok, detail, listed)].
    1. `python3 -B -m dk.tests.check_text_real` in dk_compose/, DK_REPO = root: must exit 0. It writes nothing in
       root; its two reports go to a temporary folder.
    2. The old `game-plan/model/check_text.py`, run on a temporary copy of game-plan/ (it writes its report beside
       itself): the refusals named in OLD_CHECK_ALLOWED are listed with their reason; any other error FAILS."""
    out = []
    tmp = tempfile.mkdtemp(prefix='dk_text_')
    try:
        name = 'the fit of strings by `dk.tests.check_text_real` (the plan\'s check of text fit from Nov 30, 2026)'
        mod = os.path.join(COMPOSE, 'dk', 'tests', 'check_text_real.py')
        if not os.path.isfile(mod):
            out.append((name, False, 'not run: it needs %s with `dk/`, `fonts/` and `styles.json` beside it' % mod, False))
        else:
            env = dict(os.environ, DK_REPO=root, DK_CHECK_OUT=os.path.join(tmp, 'real'))
            os.makedirs(env['DK_CHECK_OUT'])
            try:
                r = subprocess.run([sys.executable, '-B', '-m', 'dk.tests.check_text_real'], cwd=COMPOSE, env=env,
                                   capture_output=True, text=True, timeout=600)
                tail = [l for l in (r.stdout + r.stderr).strip().split('\n') if l.strip()]
                errs = [l for l in tail if l.startswith('- ')]
                last = [l for l in tail if l.startswith(('ERRORS', 'old against new'))]
                if r.returncode == 0 and 'ERRORS: none' in r.stdout:
                    out.append((name, True, 'exit 0; ' + '; '.join(l.split('; wrote')[0] for l in last), False))
                elif 'Traceback' in r.stderr:
                    out.append((name, False, 'could not run: %s' % ' '.join(tail[-2:])[:400], False))
                else:
                    out.append((name, False, 'exit %d; %s' % (r.returncode, '; '.join(errs[:6] or tail[-2:]))[:900], False))
            except (OSError, subprocess.TimeoutExpired) as e:
                out.append((name, False, 'could not run: %s' % e, False))
        name = 'the old `game-plan/model/check_text.py`, kept as the record'
        copy_tree(root, tmp, ['game-plan'])
        old = os.path.join(tmp, 'game-plan', 'model', 'check_text.py')
        if not os.path.isfile(old):
            out.append((name, False, 'game-plan/model/check_text.py is not in the tree', False))
        else:
            r = subprocess.run([sys.executable, '-B', old], cwd=os.path.dirname(old), capture_output=True, text=True, timeout=600)
            if 'ERRORS' not in r.stdout:
                out.append((name, False, 'could not run: %s' % ' '.join((r.stdout + r.stderr).strip().split('\n')[-2:])[:400], False))
            else:
                errs = [l[2:] for l in r.stdout.split('\n') if l.startswith('- ')]
                taken, other = [], []
                for e in errs:
                    why = [w for k, w in OLD_CHECK_ALLOWED if re.match(r'line \d+ %s: \d+ lines at ' % re.escape(k), e)]
                    (taken if why else other).append((e, why[0] if why else ''))
                double = len(taken) > len(OLD_CHECK_ALLOWED)
                if other or double:
                    out.append((name, False, '%d errors not taken: %s' % (len(other), '; '.join(e for e, _ in other[:6]))[:900], False))
                elif taken:
                    out.append((name, True, '; '.join('refused: %s. Taken, because %s' % (e, w) for e, w in taken), True))
                else:
                    out.append((name, True, 'exit %d, ERRORS: none' % r.returncode, False))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    return out

def new_rows(root):
    text = read(os.path.join(root, LR_FILE))
    if HEAD_NEW not in text:
        return []
    return [l for l in text[text.index(HEAD_NEW):].split('\n') if l.startswith('| LR')]

def checks(root, plan, res):
    out = []   # (name, PASS or FAIL or LIST, detail)
    def add(name, ok, detail='', listed=False):
        out.append((name, 'LIST' if listed else ('PASS' if ok else 'FAIL'), detail))

    if plan.problems:
        add('row files are well formed', False, '; '.join(plan.problems[:6]))
    else:
        add('row files are well formed', True, '%d rows in %d groups' % (len(plan.rows), len(plan.groups)))

    if res is not None:
        for name, _ in DRAFTERS:
            if name in res['scripts']:
                code, made, already, o = res['scripts'][name]
                tail = '' if code == 0 else ' | ' + ' '.join(o.strip().split('\n')[-4:])[:400]
                add('apply.py of %s ran' % name, code == 0, '%d edits made, %d already applied%s' % (made, already, tail))
            else:
                add('apply.py of %s ran' % name, False, 'not run: an earlier script stopped')
        n, note = res['pointers']
        ok = 'points to' in note
        add('pointers on LR226 and LR228', ok, '%d written; %s' % (n, note), listed=not ok and 'not clear' in note)
        n, notes, problems = res['read_with']
        add('pointers at the head of older rows (I13, the fourth and the fifth file of rulings): %s' % ', '.join(o for o, _ in READ_WITH), not problems,
            '; '.join(problems + ['%d written' % n] + notes))
        made, notes, problems = res['captions']
        add('caption lines corrected, the correction marked in the line', not problems, '; '.join(problems + notes) or '%d written' % made)
        made, already, notes, problems, per = res['lead_edits']
        add('the lead\'s own plan edits (two notes in %s, the rows of the text tools builder\'s list in %s)' % (BF_FILE, TEXT_FILE), not problems,
            '; '.join(problems + ['%d edits made, %d already applied' % (made, already)] + notes))
        if getattr(plan, 'later_from', None):
            add('rows of the sixth group, where they come from', True,
                '; '.join('%s: %s' % (w, ', '.join(ls)) for w, ls in plan.later_from), listed=True)

    # the fit of strings
    for name, ok, detail, listed in text_gate(root):
        add(name, ok, detail, listed=listed)

    # the entries files that came in with labels
    held = [rel for rel in LABELLED_ENTRIES if os.path.isfile(os.path.join(root, rel))]
    if held:
        bad = []
        for rel in held:
            if rel.endswith('.json'):
                try:
                    json.loads(read(os.path.join(root, rel)))
                except ValueError as e:
                    bad.append('%s does not parse: %s' % (rel, e))
        got = ['%s %d' % (rel, REPLACED[rel]) for rel in held if REPLACED.get(rel)]
        add('the tell key entries carry final numbers, and the JSON still parses', not bad,
            '; '.join(bad + (['labels replaced by this run: ' + ', '.join(got)] if got else ['no label to replace'])), listed=bool(got) and not bad)

    # the lead's own files that the repo already holds
    if os.path.isdir(os.path.join(root, LEAD_IN_REPO)):
        if res is not None:
            diff, same = res['lead_files']
            add('the lead\'s files that %s/ already holds are the lead\'s current copies' % LEAD_IN_REPO, True,
                ('%d replaced by the current copy: %s; ' % (len(diff), ', '.join(diff)) if diff else '') + '%d already the same' % same,
                listed=bool(diff))
        else:
            diff, same = sync_lead(root, write_them=False)
            add('the lead\'s files that %s/ already holds are the lead\'s current copies' % LEAD_IN_REPO, True,
                ('%d differ and a run replaces them: %s; ' % (len(diff), ', '.join(diff)) if diff else '') + '%d the same' % same,
                listed=bool(diff))

    # no placeholder left
    hits, kept, keylines = [], {}, []
    kit_final = kit_is_final(root)
    for rel in text_files(root, ['game-plan', 'references', 'prompts', 'PLAN.md']):
        try:
            s = read(os.path.join(root, rel))
        except UnicodeDecodeError:
            continue
        key_seen = False
        for i, line in enumerate(s.split('\n'), 1):
            if kit_final and rel.startswith(KEPT_LABELS) and not key_seen and i <= KIT_HEADER_LINES and is_key_line(line, plan):
                key_seen = True      # the one key line of the header stands (the lead, 3:06 AM MT)
                keylines.append('%s:%d' % (rel, i))
                continue
            for m in PH.finditer(line):
                if rel.startswith(KEPT_LABELS) and not kit_final:
                    kept.setdefault(m.group(0), {}).setdefault(rel, 0)
                    kept[m.group(0)][rel] += 1
                else:
                    hits.append('%s:%d %s' % (rel, i, m.group(0)))
    add('no placeholder left in game-plan/, references/, prompts/, PLAN.md', not hits,
        '%d left: %s' % (len(hits), ', '.join(hits[:8])) if hits else '')
    if keylines:
        add('the key line kept in each header of %s (revision %s)' % (KEPT_LABELS, kit_final), True, ', '.join(keylines), listed=True)
    if kept:
        def key(l):
            return (l[3], int(l[4:]))
        files = sorted(set(f for v in kept.values() for f in v))
        add('labels kept in %s (the kit lister\'s own files; this script does not write there)' % KEPT_LABELS, True,
            '%d in %s: %s' % (sum(sum(v.values()) for v in kept.values()), ', '.join(os.path.basename(f) for f in files),
                              ', '.join('%s = %s x%d' % (l, plan.map.get(l, 'NO ROW'), sum(kept[l].values())) for l in sorted(kept, key=key))),
            listed=True)

    text = read(os.path.join(root, LR_FILE))
    rows = new_rows(root)
    if not rows:
        add('the new section is in ' + LR_FILE, False, 'heading not found')
        return out
    plan.section()
    if plan.path_fixed:
        add('paths set right in the new rows (ruling I14); the row files still carry the old ones', True,
            '; '.join(plan.path_fixed), listed=True)
    # consecutive numbers from LR222
    tail = text[text.index(HEAD_R6):] if HEAD_R6 in text else ''
    nums = [int(m) for m in FULL_ROW.findall(tail)]
    want = list(range(222, plan.last + 1))
    if nums == want:
        add('LR numbers run from LR222 to LR%d, no gap, no double' % plan.last, True, '%d rows' % len(nums))
    else:
        gaps = sorted(set(want) - set(nums))
        doubles = sorted(set(n for n in nums if nums.count(n) > 1))
        add('LR numbers run from LR222 to LR%d, no gap, no double' % plan.last, False,
            'missing %s; double %s; order %s' % (gaps[:8], doubles[:8], 'kept' if nums == sorted(nums) else 'broken'))
    # order of the groups
    labels = [int(re.match(r'^\| LR(\d+) ', l).group(1)) for l in rows]
    add('rows stand in the order ' + ORDER_WORDS, labels == [n for n, _, _ in plan.rows],
        ', '.join('%s %s (%d)' % (g, plan.span(g), c) for g, a, b, c in plan.groups))
    # four cells
    bad = [l[:14] for l in rows if l.count('|') != 5 or not re.match(r'^\| LR\d+ \| [^|]+ \| [^|]+ \| [^|]+ \|$', l)]
    add('every new row has exactly four cells', not bad, ', '.join(bad[:10]))
    bad = [l[:10].strip('| ') for l in rows if not l.endswith(END_WORDS)]
    add('every new row closes with `PROPOSAL of Project Planner.`', not bad, ', '.join(bad[:12]))
    bad = [l[:10].strip('| ') for l in rows if '\u2014' in l or '\u2013' in l]
    add('no long dash in a new row', not bad, ', '.join(bad[:12]))
    # every LR cited exists
    defined = set(int(m) for m in FULL_ROW.findall(text))
    missing = {}
    for l in rows:
        me = l.split(' | ')[0].strip('| ')
        for m in re.findall(r'\bLR(\d+)\b', l):
            if int(m) not in defined:
                missing.setdefault('LR' + m, []).append(me)
    add('every LR cited in the new rows exists', not missing,
        '; '.join('%s cited by %s' % (k, ', '.join(sorted(set(v)))) for k, v in sorted(missing.items())[:10]))
    # numbers written by hand that fall where placeholders are numbered
    kit = [(a, b) for g, a, b, c in plan.groups if g == 'kit']
    lead = [(a, b) for g, a, b, c in plan.groups if g == 'lead']
    lo = lead[0][0] if lead else 0
    hand = {}
    srcs = [('rows_lead.md', os.path.join(HERE, 'rows_lead.md')), (LATER_FILE, os.path.join(HERE, LATER_FILE))]
    for name, _ in DRAFTERS:
        for f in ('rows.md', 'apply.py'):
            srcs.append(('%s/%s' % (name, f), os.path.join(drafter_dir(name), f)))
    for label, p in srcs:
        if not os.path.isfile(p):
            continue
        for m in re.findall(r'\bLR(\d+)\b', read(p)):
            n = int(m)
            if n > (kit[0][1] if kit else lo):
                hand.setdefault('LR%d' % n, set()).add(label)
    add('no final number written by hand past the kit rows', not hand,
        '; '.join('%s in %s' % (k, ', '.join(sorted(v))) for k, v in sorted(hand.items())[:10]), listed=bool(hand))
    # file paths
    files = tracked(root)
    if PATHS_FROM:
        files = files | tracked(PATHS_FROM)   # a scratch copy holds the plan only; the path list is read from a full checkout
    absent, later, notyet, outside = {}, set(), set(), set()
    for l in rows:
        me = l.split(' | ')[0].strip('| ')
        for span in re.findall(r'`([^`]+)`', l):
            for tok in span.split():
                tok = tok.rstrip('.,;:)')
                if '<' in tok:
                    continue
                if tok.startswith('research/round7/'):
                    later.add(tok)
                elif tok.startswith(('game-plan/', 'references/', 'prompts/')):
                    if path_exists(root, files, tok):
                        pass
                    elif tok in NOT_YET_MADE:
                        notyet.add(tok)
                    else:
                        absent.setdefault(tok, set()).add(me)
                elif tok.startswith(('dk_', '/home/', '/tmp/')):
                    outside.add(tok)
    add('every game-plan/, references/ or prompts/ path in the new rows exists', not absent,
        '; '.join('%s (%s)' % (k, ', '.join(sorted(v))) for k, v in sorted(absent.items())[:10]))
    if notyet:
        add('paths a new ruling brings into being', True, '; '.join('%s: %s' % (p, NOT_YET_MADE[p]) for p in sorted(notyet)), listed=True)
    if outside:
        add('paths outside the repo', True, ', '.join(sorted(outside)), listed=True)
    if later:
        there = sorted(p for p in later if path_exists(root, files, p))
        notthere = sorted(later - set(there))
        add('paths under research/round7/ (the lead commits them; not failed)', True,
            '%d paths: %d are in this checkout, %d are not yet (list in the run report)' % (len(later), len(there), len(notthere)), listed=True)
    else:
        there, notthere = [], []
    out_later = (there, notthere)

    # the scripts' own stop tests, and a second run, both on a temp copy
    rels = ['game-plan', SHEETS, CAP_MAIN, CAP_PACK]
    tmp = tempfile.mkdtemp(prefix='dk_second_')
    try:
        copy_tree(root, tmp, rels)
        before = snapshot(root, rels)
        st = tempfile.mkdtemp(prefix='dk_apply_')
        bad = []
        for name, _ in DRAFTERS:
            code, o, per, made, already = run_script(name, plan, tmp, st)
            if code != 0:
                bad.append('%s stopped: %s' % (name, ' '.join(o.strip().split('\n')[-3:])[:300]))
            elif made:
                bad.append('%s made %d edits on its second run' % (name, made))
        shutil.rmtree(st, ignore_errors=True)
        if snapshot(tmp, rels) != before:
            bad.append('files changed')
        add("the three scripts' own stop tests pass on a second run", not bad, '; '.join(bad))
        pipeline(tmp, plan)
        after = snapshot(tmp, rels)
        diff = sorted(k for k in set(before) | set(after) if before.get(k) != after.get(k))
        add('a second run of integrate.py changes nothing', not diff, ', '.join(diff[:8]))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    return out, out_later


def git_numstat(root):
    try:
        r = subprocess.run(['git', '-C', root, 'diff', '--numstat'], capture_output=True, text=True)
        if r.returncode != 0:
            return {}
    except OSError:
        return {}
    d = {}
    for line in r.stdout.split('\n'):
        c = line.split('\t')
        if len(c) == 3:
            d[c[2]] = (c[0], c[1])
    return d


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', required=True)
    ap.add_argument('--check-only', action='store_true')
    ap.add_argument('--paths-from', default='', help='a full git checkout whose list of files is read (not written) for the path checks, when --root is a scratch copy of the plan files only')
    a = ap.parse_args()
    global PATHS_FROM
    PATHS_FROM = os.path.abspath(a.paths_from) if a.paths_from else ''
    root = os.path.abspath(a.root)
    if not os.path.isfile(os.path.join(root, LR_FILE)):
        sys.exit('STOP: %s is not in %s' % (LR_FILE, root))
    plan = Plan(last_existing_number(root))
    print('Number map (%d rows, LR%d to LR%d):' % (len(plan.rows), plan.rows[0][0], plan.last))
    for g, x, y, c in plan.groups:
        print('  %-8s %-16s %d rows' % (g, plan.span(g), c))
    res = None
    if not a.check_only:
        if plan.problems:
            for p in plan.problems:
                print('STOP: ' + p)
            sys.exit(1)
        res = pipeline(root, plan)
        for name, _ in DRAFTERS:
            if name in res['scripts'] and res['scripts'][name][0] != 0:
                print('\n--- apply.py of %s stopped ---\n%s' % (name, res['scripts'][name][3][-3000:]))
    result = checks(root, plan, res)
    table, later = result if isinstance(result, tuple) else (result, ([], []))
    print('\n| Check | Result | Detail |\n|---|---|---|')
    for name, verdict, detail in table:
        print('| %s | %s | %s |' % (name, verdict, detail.replace('|', '/')))
    fails = [t for t in table if t[1] == 'FAIL']
    print('\n%d checks, %d FAIL, %d LIST' % (len(table), len(fails), len([t for t in table if t[1] == 'LIST'])))

    # the two files beside this script
    lines = ['# Number map', '', '| Placeholder | Final | Topic |', '|---|---|---|']
    for n, label, t in plan.rows:
        lines.append('| %s | LR%d | %s |' % (label, n, plan.sub(t.split(' | ')[1])))
    write(os.path.join(HERE, 'number_map.md'), '\n'.join(lines) + '\n')
    rep = ['# Run report', '', 'Root: `%s`%s' % (root, ' (check only)' if a.check_only else ''), '', '## Groups', '']
    rep += ['- %s: %s, %d rows' % (g, plan.span(g), c) for g, x, y, c in plan.groups]
    rep += ['', '## Checks', '', '| Check | Result | Detail |', '|---|---|---|']
    rep += ['| %s | %s | %s |' % (n, v, d.replace('|', '/')) for n, v, d in table]
    if res is not None:
        stat = git_numstat(root)
        names = sorted(set(res['files']) | set(stat) | set(res['lead_edits'][4]))
        rep += ['', '## Files changed', '', '| File | bodies | strips | screens | this script | lines added | lines removed |', '|---|---|---|---|---|---|---|']
        for f in names:
            e = res['files'].get(f, {})
            mine = ''
            if f == LR_FILE:
                mine = '%d rows and the opening, %d pointers on LR226 and LR228, %d pointers at the head of older rows' % (
                    len(plan.rows), 2 if 'points to' in res['pointers'][1] else 0, res['read_with'][0])
            elif f in (CAP_MAIN, CAP_PACK):
                mine = '1 line'
            elif f in res['lead_edits'][4]:
                mine = '%d lines (the lead\'s edits)' % res['lead_edits'][4][f]
            add_, rem = stat.get(f, ('', ''))
            rep.append('| `%s` | %s | %s | %s | %s | %s | %s |' % (f, e.get('bodies', ''), e.get('strips', ''), e.get('screens', ''), mine, add_, rem))
        for name, _ in DRAFTERS:
            if name in res['scripts']:
                code, made, already, o = res['scripts'][name]
                rep += ['', '## Output of apply.py, %s (exit %d)' % (name, code), '', '```', o.strip()[-12000:], '```']
    rep += ['', '## Paths under research/round7/ cited by the new rows that are NOT in this checkout', ''] + ['- `%s`' % p for p in later[1]]
    rep += ['', '## Paths under research/round7/ cited by the new rows that are in this checkout', ''] + ['- `%s`' % p for p in later[0]]
    # A repeat run or a check-only run does not write over the report of the run that made the edits.
    name = 'run_report.md'
    if a.check_only:
        name = 'run_report_check.md'
    elif res is not None and not any(v[1] for v in res['scripts'].values()):
        name = 'run_report_repeat.md'
    write(os.path.join(HERE, name), '\n'.join(rep) + '\n')
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
