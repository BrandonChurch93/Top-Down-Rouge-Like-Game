#!/usr/bin/env python3
"""plan_root.py: the root the planning's composer reads the plan's words from, with the words the addenda lay.

    python3 -B pipeline/compose/plan_root.py <folder>           make the root in <folder>, a new folder outside the repo
    DK_REPO=<folder> python3 -B pipeline/compose/lay.py <module> --tool <copy> ...       lay with it (README, A WORD AN ADDENDUM GIVES)

NOT APPROVED: Brandon has not seen it. By the third screens helper, Dec 16, 2026, on the lead's pr512 (2) and
pr515 and the word of floor reader 5 of 3:44 PM MT that day.

WHY. The composer knows a word by its key from game-plan/GAME-PLAN-text.md and from its own list of rulings
(research/round7/compose/dk/strings.py, `_load()`), and from nowhere else: a key in neither stops a lay
(`UnknownKey`), and the composer's lint, which lay.py runs as a process of its own over the files it wrote
(`python -m dk.measure --fit-layout`), writes a MISS for it. A word the plan does not give is laid by the lead in
an addendum of the kit, as ONE table in the text file's own form under a heading of its own, and the data reads it
there (pipeline/addenda-words.where.tsv, pipeline/lib/addendawords.mjs; pipeline/README.md, "Where the build needs
a line of words the plan does not give"); it never goes into a plan file (the same part of that README, the
fourth word). So a composed form could bear no such word. The first that does is the row of addendum 064 in the
Controls group of Settings (pipeline/compose/moments/settings.py, section 5).

WHAT IT MAKES. `dk/strings.py` takes the plan's root from the environment (`DK_REPO`, its `_find_repo()`), and the
lint inherits the environment. This tool makes such a root in a folder outside the repo:
  <folder>/game-plan/<file>               every file that stands straight in the repo's game-plan/, COPIED byte for
                                          byte (no link is made: nothing written under <folder> reaches the repo)
  <folder>/game-plan/GAME-PLAN-text.md    the plan's text byte for byte, and behind it, for each row of
                                          pipeline/addenda-words.where.tsv in the file's order, one line that
                                          names the addendum and its heading and then the table under that
                                          heading, each line byte for byte as the addendum writes it.
No key, no word and no room is typed here: the tables are found by the where-file alone. Nothing is written in
the repo; the made root is no file of the build and goes into no piece.

IT STOPS, naming what it met, and writes no made text: <folder> inside the repo or there already; the where-file's
header not the three columns this file reads; an addendum that is not in this clone; a heading that does not
stand once; no table under it; a table whose first two lines are not lines of the plan's text (the text file's own
form); a row whose first cell is no key in code marks; a key the plan's text holds already, or that two tables
give (it picks no winner). After the write it reads the made text back: its head is the plan's text to the byte
and every row behind it is a line of its addendum to the byte, or it stops and says so.

Exit 0: the root stands. Exit 2: a stop.
"""
import hashlib, os, re, shutil, sys
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
PLAN = 'game-plan'
TEXT = 'GAME-PLAN-text.md'
WHERE = os.path.join('pipeline', 'addenda-words.where.tsv')
COLUMNS = ['addendum_file', 'heading', 'why']          # the where-file's header (pipeline/lib/addendawords.mjs reads the same three)
ADDENDA = os.path.join('kit', 'addenda')
KEY = re.compile(rb'^\| `([^`]+)` \|')                # a row of a table in the text file's form: the key first, in code marks
ROW = b'|'


class Stop(Exception):
    pass


def _inside(p, root):
    p, root = os.path.realpath(p), os.path.realpath(root)
    return p == root or p.startswith(root + os.sep)


def _lines(path):
    with open(path, 'rb') as f: return f.read().split(b'\n')


def where_rows():
    """[(the addendum's file, its heading)] of the where-file, in its order."""
    rows = [l.split(b'\t') for l in _lines(os.path.join(REPO, WHERE)) if l]
    if not rows or [c.decode('utf-8') for c in rows[0]] != COLUMNS: raise Stop(f'{WHERE}: its header is not {COLUMNS}')
    for r in rows[1:]:
        if len(r) != len(COLUMNS): raise Stop(f'{WHERE}: a row without its {len(COLUMNS)} columns: {r[0].decode("utf-8")}')
    return [(r[0].decode('utf-8'), r[1]) for r in rows[1:]]


def table_of(name, heading):
    """The lines of the one table under `heading` of the addendum `name`, as the file writes them."""
    path = os.path.join(REPO, ADDENDA, name)
    if not os.path.isfile(path): raise Stop(f'{ADDENDA}/{name}: not in this clone')
    lines = _lines(path); at = [i for i, l in enumerate(lines) if l == heading]
    if len(at) != 1: raise Stop(f'{ADDENDA}/{name}: the heading {heading.decode("utf-8")!r} stands {len(at)} times')
    i = at[0] + 1
    while i < len(lines) and not lines[i].startswith(ROW) and not lines[i].startswith(b'#'): i += 1
    table = []
    while i < len(lines) and lines[i].startswith(ROW): table.append(lines[i]); i += 1
    if len(table) < 3: raise Stop(f'{ADDENDA}/{name}: no table with a row under {heading.decode("utf-8")!r}')
    return table


def made_text(plan):
    """(the made text, [(addendum, heading, the table's lines, its keys)]) for the plan's text `plan`."""
    own = plan.split(b'\n'); held = {m.group(1) for m in map(KEY.match, own) if m}
    out = plan if plan.endswith(b'\n') else plan + b'\n'
    tables, given = [], {}
    for name, heading in where_rows():
        table = table_of(name, heading)
        if table[0] not in own or table[1] not in own: raise Stop(f'{ADDENDA}/{name}: the table under {heading.decode("utf-8")!r} is not in the form of {PLAN}/{TEXT}')
        keys = []
        for row in table[2:]:
            m = KEY.match(row)
            if not m: raise Stop(f'{ADDENDA}/{name}: a row whose first cell is no key in code marks: {row[:60].decode("utf-8", "replace")}')
            key = m.group(1).decode('utf-8')
            if m.group(1) in held: raise Stop(f'{ADDENDA}/{name}: the key {key} stands in {PLAN}/{TEXT} already; no winner is picked here')
            if key in given: raise Stop(f'{ADDENDA}/{name}: the key {key} is given by {ADDENDA}/{given[key]} as well; no winner is picked here')
            given[key] = name; keys.append(key)
        mark = f'## {ADDENDA}/{name}, {heading.decode("utf-8").lstrip("# ")}'.replace(os.sep, '/').encode('utf-8')
        out += b'\n' + mark + b'\n\n' + b'\n'.join(table) + b'\n'
        tables.append((name, heading, table, keys))
    return out, tables


def main(argv=None):
    argv = sys.argv[1:] if argv is None else argv
    if len(argv) != 1: print(__doc__.split('\n')[2].strip()); return 2
    folder = os.path.abspath(argv[0])
    if _inside(folder, REPO): print('ERROR the root is made outside the repo'); return 2
    if os.path.lexists(folder): print(f'ERROR {folder} is there already: give a new folder (nothing is written over)'); return 2
    with open(os.path.join(REPO, PLAN, TEXT), 'rb') as f: plan = f.read()
    try: made, tables = made_text(plan)
    except Stop as e: print(f'ERROR {e}'); return 2
    to = os.path.join(folder, PLAN); os.makedirs(to)
    names = sorted(n for n in os.listdir(os.path.join(REPO, PLAN)) if n != TEXT and os.path.isfile(os.path.join(REPO, PLAN, n)))
    for n in names: shutil.copyfile(os.path.join(REPO, PLAN, n), os.path.join(to, n))
    with open(os.path.join(to, TEXT), 'wb') as f: f.write(made)
    # read back (the made text as it lies, not as it was meant)
    with open(os.path.join(to, TEXT), 'rb') as f: back = f.read()
    if back[:len(plan)] != plan: print(f'ERROR the head of the made text is not {PLAN}/{TEXT} to the byte'); return 2
    behind = [l for l in back[len(plan):].split(b'\n') if l.startswith(ROW)]
    meant = [l for _, _, table, _ in tables for l in table]
    if behind != meant: print('ERROR a row behind the plan\'s text is not its addendum\'s row to the byte'); return 2
    for n in names:
        with open(os.path.join(REPO, PLAN, n), 'rb') as a, open(os.path.join(to, n), 'rb') as b:
            if a.read() != b.read(): print(f'ERROR the copy of {PLAN}/{n} is not the plan\'s file to the byte'); return 2
    for name, heading, table, keys in tables: print(f'{ADDENDA}/{name}, {heading.decode("utf-8")}: {len(table) - 2} row(s): {", ".join(keys)}'.replace(os.sep, '/'))
    print(f'{folder}: {len(names)} file(s) of {PLAN}/ copied; {PLAN}/{TEXT} {len(plan)} B of the plan (md5 {hashlib.md5(plan).hexdigest()}) '
          f'and {len(back) - len(plan)} B behind it, {sum(len(k) for _, _, _, k in tables)} key(s) of {len(tables)} table(s) (md5 of the made text {hashlib.md5(back).hexdigest()})')
    return 0


if __name__ == '__main__':
    sys.exit(main())
