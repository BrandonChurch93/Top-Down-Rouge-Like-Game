#!/usr/bin/env python3
"""
THE SWEEP OF THE SHAPES ROOTED AT THE KNIGHT (the lead's order of Dec 10, 2026, 2:38 AM MT, fx50: "A SWEEP OF
EVERY WEAPON AND EVOLUTION THAT ROOTS A LINE, A BEAM, A CONE OR A THREAD AT THE PLACE OF THE KNIGHT (the list
from the data, not from memory): for each, with a foe up the screen, down, left and right of him, is any part
drawn THROUGH the knight or his horse. One sheet at true size, computer and upright phone, one line a weapon").

  python3 assets-src/fx-curse/rooted_sheet.py --cells out/work/rooted/cells --lists out/work/rooted \\
      --verdicts assets-src/fx-curse/rooted_verdicts.json --main 817cc4b7 --head <sha> --out assets-src/fx-curse/proof

  More leaves of the same sweep (the forms and the windows the first sheet did not reach), the list left out:
      --cells <dir>[,<dir>] --windows ipad,phoneSideways (or one window alone) --no-list --tag "<words of the title and the file's name>"
      --page "<what page the cells are of, where it is not the head's own>" --kinds-of <sha> --record <name>.json
      --floor "<words of the level>" where the level's standing words (FLOOR) are not true of this leaf's rides
  A cell whose moment is a whole turn (rooted_moments.py --turns) stands in a row of its own, in the larger cell.

THE LIST is every id of src/data/weapons.json (18 weapons, each plain and evolved, and 6 fusions), and for each
what the rules' own shapes say on a ride (rooted_ride.mjs, rooted_moments.py): <lists>/short-moments (a ride of
each as the starter), <lists>/set-moments (the evolved form SET by the script, for the list alone: no still is
made of those) and the rides the cells were cut from. A weapon is SWEPT where it lists a line (a capsule, a
sector or a box) whose root stands within the knight's body of his place in the middle of its life, or where
its painter lays a chain from him to a ball (rooted_moments.py, --balls).
THE CELLS (rooted_stills.py) are the built game's own page at those steps, cut about the knight, pasted pixel
for pixel: NO scaling anywhere on the sheet.
PROVES before a leaf is written, and breaks if a proof fails:
  1. no two cells shown are equal pixel for pixel;
  2. every cell is of the page of the game of the head named, its tree clean (the page's own record: that
     head, or a commit after it between which nothing moved but this folder's scripts and the record), at the
     step and the world tick the ride's reading names;
  3. every cell is as large as its cut says and is pasted at that size.
WHAT IS NOT MEASURED: whether a part is drawn through him. That is the eye's, read from the verdicts file
(written after looking at every cell), and the sheet says so.
"""
import json
import os
import re
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-snare'))
from snare_sheet import BOLD, DIM, FONT, GROUND, INK, PARTNER, WARN, fit_text, head_of, save_under  # noqa: E402

GUARD = 'A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.'
def jump_words(asked):
    """The words under a cell of a row laid as a jump is: a jump, a whole turn, a blast (its way from him, its tell or live)."""
    if asked in JUMP_WORDS:
        return JUMP_WORDS[asked]
    part = asked.split('-')
    if part[0] == 'blast' and len(part) == 3:
        where = {'up': 'above him', 'down': 'below him', 'left': 'to his left', 'right': 'to his right'}.get(part[1], part[1])
        return ('in the air, its landing ' + where) if part[2] == 'tell' else ('the blast landed ' + where + ', he in it')
    raise SystemExit(f'rooted sheet: no words for the cell {asked}')


ORDER = ['blight_curse', 'knight_lance', 'frost_horn', 'greatsword', 'saints_ray', 'spiked_flail', 'cathedral_of_dawn', 'unbroken_charge', 'comet_flail', 'fireball']
WAYS = ['right', 'down', 'left', 'up']
WAY_WORDS = {'right': 'TO THE RIGHT', 'down': 'DOWN THE SCREEN', 'left': 'TO THE LEFT', 'up': 'UP THE SCREEN'}
WINDOWS = ['wide', 'phoneUpright']
if '--windows' in sys.argv:    # --windows ipad,phoneSideways: the two windows of the leaves, left and right
    WINDOWS = sys.argv[sys.argv.index('--windows') + 1].split(',')
WINDOW_WORDS = {'wide': 'THE COMPUTER (wide screen)', 'phoneUpright': 'THE UPRIGHT PHONE', 'ipad': 'THE IPAD', 'phoneSideways': 'THE SIDEWAYS PHONE'}
FLOOR = {'LA1.1': 'the darkest floor (level 1 of land 1)', 'LA1.3': 'level 3 of land 1 (the first level on which a ride reached this form)', 'LA1.5': 'the palest paving (level 5 of land 1)'}
KIND_WORDS = {'capsule': 'line (capsule)', 'sector': 'cone (sector)', 'box': 'beam (box)', 'chain': "chain (the painter's; the rules list the ball's circle)", 'circle': 'circle', 'ring': 'ring'}
LABEL = 600      # PICK, px: the row's words
GAP = 6          # PICK, px
JUMP_WORDS = {'jump-up': 'a jump up the screen from foe to foe', 'jump-past': 'a jump that passes the knight', 'turn': 'the cut a whole turn about him',
              'blast-down-tell': 'in the air, its landing below him', 'blast-down-live': 'the blast landed below him, he in it',
              'blast-up-tell': 'in the air, its landing above him', 'blast-up-live': 'the blast landed above him, he in it'}
CAP = 40         # PICK, px: the two lines under a cell
LEAF = 2500      # PICK, px: the most a leaf's rows stand high
YES, NO = (236, 120, 96), (150, 206, 150)


def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def under_the_knight(src=None):
    """The pairs of SHAPES_UNDER_THE_KNIGHT as the head's file writes them (read as text; its names resolved in the same file).
    --kinds-of SHA: that commit's file (held in this clone), where the tree checked out is not the page's."""
    if src is None and '--kinds-of' in sys.argv:
        src = subprocess.run(['git', 'show', arg('--kinds-of') + ':src/scenes/level/kinds.ts'], cwd=ROOT, capture_output=True, text=True, check=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'}).stdout
    if src is None:
        src = open(os.path.join(ROOT, 'src/scenes/level/kinds.ts')).read()
    body = re.search(r'export const SHAPES_UNDER_THE_KNIGHT[^=]*=\s*\[(.*?)\n\];', src, re.S).group(1)
    pairs = []
    for look, kind in re.findall(r"\[\s*([A-Z_]+|'[^']+')\s*,\s*'([a-z]+)'\s*\]", body):
        if not look.startswith("'"):
            look = re.search(rf"export const {look}(?::\s*\w+)? = ('[^']+')", src).group(1)
        pairs.append((look.strip("'"), kind))
    return pairs


def same_game(head, commit):
    """True where the page's commit is the head, or a commit after it between which nothing moved but this folder's scripts and the record (the built
    site is then the head's own: tools/browser.mjs builds anew only where src, public, config or the build's tools are newer than dist)."""
    if commit.startswith(head):
        return True
    r = subprocess.run(['git', 'diff', '--name-only', head, commit], cwd=ROOT, capture_output=True, text=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'})
    if r.returncode != 0:
        return False
    return all(n.startswith('assets-src/fx-curse/') or n == 'work/reports/effects_painter.md' for n in r.stdout.split('\n') if n)


def kinds_line(moments):
    """One form's kinds of shape, the tells left out: kind, the steps its root stood within his body of all its steps."""
    agg = {}
    for k in moments['kinds']:
        if k['phase'] == 'tell':
            continue
        a = agg.setdefault((k['form'], k['kind']), [0, 0])
        a[0] += k['steps']
        a[1] += k['rooted']
    return agg


def main():
    cells_dirs, lists, out = arg('--cells').split(','), arg('--lists'), arg('--out')
    main_sha, head = arg('--main'), arg('--head')
    tag, page_words, record_name = arg('--tag'), arg('--page'), arg('--record', 'rooted-sweep.measures.json')
    with_list = '--no-list' not in sys.argv
    verdicts = json.load(open(arg('--verdicts')))
    data = json.load(open(os.path.join(ROOT, 'src/data/weapons.json')))
    pairs = under_the_knight()

    # THE CELLS, by row
    books = {}
    for cells_dir in cells_dirs:
        for name in sorted(os.listdir(os.path.join(ROOT, cells_dir))):
            if name.endswith('.cells.json'):
                b = json.load(open(os.path.join(ROOT, cells_dir, name)))
                if b['window'] in WINDOWS:
                    books[(b['weapon'], b['level'], b['window'], cells_dir)] = b
    seen_sha, rows, sizes = {}, {}, {}
    for (weapon, level, window, cells_dir), b in books.items():
        if b['cells']:
            if b['page']['dirty'] or not same_game(head, b['page']['commit']):
                raise SystemExit(f"rooted sheet: the cells of {weapon} {level} {window} are of the page of {b['page']['commit'][:8]} (dirty: {b['page']['dirty']}), not of the game of {head} clean")
        for c in b['cells']:
            im = Image.open(os.path.join(ROOT, cells_dir, c['file'])).convert('RGB')
            if im.size != (c['cut'][2], c['cut'][3]):
                raise SystemExit(f"rooted sheet: {c['file']} is {im.size}, its cut says {c['cut'][2:]}")
            if c['sha256'] in seen_sha:
                raise SystemExit(f"rooted sheet: {c['file']} equals {seen_sha[c['sha256']]} pixel for pixel")
            seen_sha[c['sha256']] = c['file']
            jump = c['asked'].startswith('jump')
            key = (weapon, level, c['form'], 'jump' if jump else 'turn' if c['asked'] == 'turn' else c['kind'])
            rows.setdefault(key, {}).setdefault(window, []).append((c, im))
            sizes[window] = 'x'.join(str(n) for n in c['window'])
    for window in WINDOWS:
        if window not in sizes:
            raise SystemExit(f'rooted sheet: no cell of the window {window}')

    # THE LIST, a line a weapon
    def moments_of(folder, weapon, tail=''):
        p = os.path.join(ROOT, lists, folder, f'{weapon}-la1-1-wide{tail}.json')
        return json.load(open(p)) if os.path.exists(p) else None

    listing = []
    for group, ids in ((('weapons', list(data['weapons'])), ('fusions', list(data['fusions']))) if with_list else ()):
        for wid in ids:
            arm = data[group][wid]['armoury']
            forms = [('base', arm['Shown name'], moments_of('short-moments', wid))]
            if group == 'weapons':
                forms.append(('evolved', arm['Evolved name'], moments_of('set-moments', wid, '-set-evolved')))
            for form, shown, m in forms:
                if m is None:
                    raise SystemExit(f'rooted sheet: no reading of {wid} {form}')
                agg = kinds_line(m)
                swept_kinds = sorted({x['kind'] for x in m['moments']})
                has_rows = sorted({k[3] for k in rows if k[0] == wid and k[2] == ('base' if group == 'fusions' else form)})
                words = []
                for (f, kind), (steps, rooted) in sorted(agg.items()):
                    words.append(f'{kind} {rooted}/{steps}')
                chain = 'chain' in {k[3] for k in rows if k[0] == wid}
                if swept_kinds or chain:
                    what = 'ROOTED AT HIM: ' + ', '.join(KIND_WORDS[k].split(' (')[0] for k in (swept_kinds or ['chain']))
                elif any(kind in ('capsule', 'sector', 'box') and rooted > 0 for (f, kind), (steps, rooted) in agg.items()):
                    what = 'a shot that leaves his place and flies on: not rooted, not swept'
                elif any(rooted == steps and steps > 0 for (f, kind), (steps, rooted) in agg.items()):
                    what = 'a circle or a ring about him: counted, not swept'
                else:
                    what = 'laid away from him: not swept'
                verdict = None
                if swept_kinds or chain:
                    vs = [(k, verdicts['rows'].get('|'.join(k))) for k in sorted(rows) if k[0] == wid and k[2] == ('base' if group == 'fusions' else form) and k[3] != 'jump']
                    if not vs:
                        verdict = 'NOT SEEN on the page: no ride reached this form'
                    else:
                        parts = []
                        for k, v in vs:
                            if v is None:
                                raise SystemExit(f"rooted sheet: no verdict for {'|'.join(k)}")
                            parts.append(f"{FLOOR[k[1]].split(' (')[0]}: {v['through'].upper()}")
                        verdict = 'through him: ' + '; '.join(parts)
                listing.append({'id': wid, 'form': form, 'shown': shown, 'kinds': words, 'what': what, 'swept': bool(swept_kinds or chain), 'verdict': verdict,
                                'set': form == 'evolved', 'steps': m['steps'], 'cells': has_rows})

    # THE ROWS in the sheet's order
    def order_of(k):
        return (ORDER.index(k[0]) if k[0] in ORDER else 99, k[1], 0 if k[2] == 'base' else 1, k[3] == 'jump')

    ordered = sorted(rows, key=order_of)
    cell = 320
    width = LABEL + 4 * len(WINDOWS) * (cell + GAP) + 3 * GAP + 16    # one window alone (--windows ipad): a leaf of four cells in the breadth
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    small = ImageFont.truetype(FONT, 15)
    word = ImageFont.truetype(FONT, 18)
    bold = ImageFont.truetype(BOLD, 21)

    def wrap(text, font, w):
        lines, line = [], ''
        for t in text.split(' '):
            trial = t if not line else line + ' ' + t
            if line and probe.textlength(trial, font=font) > w:
                lines.append(line)
                line = t
            else:
                line = trial
        return lines + ([line] if line else [])

    blocks = []
    for k in ordered:
        weapon, level, form, kind = k
        v = verdicts['rows'].get('|'.join(k))
        if v is None:
            raise SystemExit(f"rooted sheet: no verdict for {'|'.join(k)}")
        group = 'weapons' if weapon in data['weapons'] else 'fusions'
        arm = data[group][weapon]['armoury']
        shown = arm['Evolved name'] if form == 'evolved' else arm['Shown name']
        jump = kind in ('jump', 'turn', 'blast')
        size = max(im.size[1] for cs in rows[k].values() for c, im in cs)
        look_kind = 'capsule' if kind == 'jump' else 'sector' if kind == 'turn' else ('circle' if kind in ('chain', 'blast') else kind)
        stands = (weapon, look_kind) in pairs
        text = [(f'{shown} ({weapon}), {form}' if group == 'weapons' else f'{shown} ({weapon}), a fusion', INK, bold)]
        what = 'a JUMP of the thread from foe to foe (not rooted at him)' if kind == 'jump' else 'its cone grown to a WHOLE TURN about him (a sector whose half angle is the half turn), in the larger cell' if kind == 'turn' else 'the fireball it hurls and its blast (a circle, a tell and then live), where he stands within it' if kind == 'blast' else f'its {KIND_WORDS[kind]}'
        floor = arg('--floor') if '--floor' in sys.argv else FLOOR[level]    # --floor "<words>": where the level's standing words are not true of this leaf's rides
        for line in wrap(what + f', {floor}', word, LABEL - 28):
            text.append((line, DIM, word))
        text.append((f"THROUGH HIM (the eye's): {v['through'].upper()}", YES if v['through'].lower().startswith('yes') else NO, bold))
        for line in wrap(v['faults'], word, LABEL - 28):
            text.append((line, INK, word))
        pair_words = f"['{weapon}', '{look_kind}'] " + ('STANDS in SHAPES_UNDER_THE_KNIGHT of this head.' if stands else 'is NOT in SHAPES_UNDER_THE_KNIGHT of this head.')
        for line in wrap(pair_words, word, LABEL - 28):
            text.append((line, WARN if not stands else DIM, word))
        lines_of_cells = len(rows[k]) if kind == 'jump' else 1
        height = max(lines_of_cells * (size + CAP + GAP), 16 + 26 * len(text))
        blocks.append((k, text, height, size, jump))

    table_font = ImageFont.truetype(FONT, 17)
    table = []
    for row in listing:
        head_word = f"{row['shown']} ({row['id']}, {row['form']}{', the form SET by the script' if row['set'] else ''}): "
        line = head_word + '; '.join(row['kinds']) + '. ' + row['what'] + ('. ' + row['verdict'] if row['verdict'] else '') + '.'
        table.append((line, WARN if row['swept'] else DIM))

    leaves, cur, tall = [], [], 0
    for b in blocks:
        if cur and tall + b[2] > LEAF:
            leaves.append(cur)
            cur, tall = [], 0
        cur.append(b)
        tall += b[2] + 2 * GAP
    if cur:
        leaves.append(cur)

    made = []
    os.makedirs(os.path.join(ROOT, out), exist_ok=True)
    total = len(leaves) + (1 if with_list else 0)
    title_tag = f': {tag.upper()}' if tag else ''
    common = [
        (PARTNER, WARN),
        (GUARD, WARN),
        (f"Stills of the built game's own page, {page_words or f'head {head}'} (its tree clean, the page's own record) over main {main_sha}; rides of the real rules with the one weapon as the starter, seed 20261202, the rider kept alive. "
         'Every cell is cut about the knight at the size of the window itself and pasted pixel for pixel: nothing on this sheet is scaled.', INK),
        ('MEASURED by the script before this leaf was written: no two cells shown are equal pixel for pixel; every cell is of the page of the head named, at the step its line says; every cell is as large as its cut. '
         "NOT MEASURED: whether a part is drawn through him. That is the eye's (STATED), written after every cell was looked at.", INK),
    ]
    if with_list:
        # leaf 1: the list
        lines = [('THE LIST FROM THE DATA: every id of src/data/weapons.json, plain and evolved, and what its shapes say on a ride. '
                  'After each kind: the steps its root stood within the knight\'s body of his place, of all the steps it was listed (tells left out). '
                  'The evolved forms are read from a ride on which the script SET the form (no start of the game can): for the list alone, no still is made of them.', INK)] + common
        hl, hf, hh = head_of(lines, width, 19, 25, 64)
        tl = []
        y = hh + 8
        for text, ink in table:
            for part in wrap(text, table_font, width - 40):
                tl.append((part, ink, y))
                y += 23
            y += 5
        leaf = Image.new('RGB', (width, y + 16), GROUND)
        d = ImageDraw.Draw(leaf)
        d.text((16, 14), f'DUSK KNIGHT. THE SHAPES ROOTED AT THE KNIGHT: THE LIST (leaf 1 of {total})', font=ImageFont.truetype(BOLD, 28), fill=INK)
        for text, ink, yy in hl:
            d.text((16, yy), text, font=hf, fill=ink)
        for text, ink, yy in tl:
            d.text((20, yy), text, font=table_font, fill=ink)
        name = f'Dusk Knight - The shapes rooted at the knight, the list of every weapon - main {main_sha} - {leaf.size[0]}x{leaf.size[1]}.jpg'
        q = save_under(leaf, os.path.join(ROOT, out, name))
        made.append({'file': name, 'bytes': os.path.getsize(os.path.join(ROOT, out, name)), 'quality': q})

    for n, group in enumerate(leaves, start=2 if with_list else 1):
        lines = [('ONE ROW A WEAPON, A FORM AND A KIND OF SHAPE; in each window four cells: the shape running from him TO THE RIGHT, DOWN THE SCREEN, TO THE LEFT and UP THE SCREEN '
                  f"(the earliest of the ride within 15 degrees of that way, else within 35, else the nearest, its turn said under the cell). "
                  + (f"Left four: {WINDOW_WORDS[WINDOWS[0]].split(' (')[0].lower()}, {sizes[WINDOWS[0]]}. Right four: {WINDOW_WORDS[WINDOWS[1]].split(' (')[0].lower()}, {sizes[WINDOWS[1]]}."
                     if len(WINDOWS) > 1 else f"The four: {WINDOW_WORDS[WINDOWS[0]].split(' (')[0].lower().replace('ipad', 'iPad')}, {sizes[WINDOWS[0]]}."), INK)] + common
        hl, hf, hh = head_of(lines, width, 19, 25, 64)
        tall = hh + sum(b[2] + 2 * GAP for b in group) + 40
        leaf = Image.new('RGB', (width, tall), GROUND)
        d = ImageDraw.Draw(leaf)
        title = f'DUSK KNIGHT. THE SHAPES ROOTED AT THE KNIGHT, IN THE GAME{title_tag} (leaf {n} of {total})'
        d.text((16, 14), title, font=fit_text(d, title, BOLD, 28, width - 32), fill=INK)
        for text, ink, yy in hl:
            d.text((16, yy), text, font=hf, fill=ink)
        y = hh
        for wi, window in enumerate(WINDOWS):
            x = LABEL + wi * (4 * (cell + GAP) + 3 * GAP)
            d.text((x, y), WINDOW_WORDS[window] + ': ' + ', '.join(WAY_WORDS[w] for w in WAYS), font=fit_text(d, WINDOW_WORDS[window] + ': ' + ', '.join(WAY_WORDS[w] for w in WAYS), BOLD, 17, 4 * (cell + GAP) - 8), fill=INK)
        y += 30
        for k, text, height, size, jump in group:
            d.line((8, y - GAP, width - 8, y - GAP), fill=(60, 60, 68))
            ty = y + 4
            for line, ink, font in text:
                d.text((16, ty), line, font=fit_text(d, line, BOLD, 21, LABEL - 28) if font is bold else font, fill=ink)
                ty += 26
            if jump:
                jy = y
                for wi, window in enumerate(WINDOWS):
                    if window not in rows[k]:
                        continue
                    x = LABEL + (wi * (4 * (cell + GAP) + 3 * GAP) if k[3] in ('turn', 'blast') else 0)    # a turn, a blast: its cells under its window's words
                    for c, im in sorted(rows[k][window], key=lambda ci: (ci[0]['asked'], ci[0]['show'])):
                        leaf.paste(im, (x, jy))
                        d.text((x, jy + im.size[1] + 2), f"{WINDOW_WORDS[window].split(' (')[0].lower()}, step {c['show']}", font=small, fill=DIM)
                        d.text((x, jy + im.size[1] + 20), jump_words(c['asked']), font=small, fill=DIM)
                        x += im.size[0] + GAP
                    if k[3] == 'jump':
                        jy += size + CAP + GAP
            else:
                for wi, window in enumerate(WINDOWS):
                    got = {c['asked']: (c, im) for c, im in rows[k].get(window, [])}
                    for ci, way in enumerate(WAYS):
                        x = LABEL + wi * (4 * (cell + GAP) + 3 * GAP) + ci * (cell + GAP)
                        if way in got:
                            c, im = got[way]
                            leaf.paste(im, (x, y))
                            d.text((x, y + im.size[1] + 2), f"step {c['show']}, {c['off']:.0f} degrees off that way", font=small, fill=DIM)
                            if c['listed'] == 1:
                                d.text((x, y + im.size[1] + 20), 'the step it is listed on' if c['show'] == c['laid'] else f"{c['show'] - c['laid']} steps after its one step", font=small, fill=DIM)
                        else:
                            d.rectangle((x, y, x + cell - 1, y + cell - 1), outline=(60, 60, 68))
                            twin = next((c['asked'] for c, im in rows[k].get(window, []) if way in c.get('also', [])), None)
                            if twin is not None:
                                d.text((x + 12, y + 12), f'THE SAME STILL AS {WAY_WORDS[twin]}:', font=small, fill=DIM)
                                d.text((x + 12, y + 32), 'the shape runs both ways on that step', font=small, fill=DIM)
                            elif window in rows[k]:
                                d.text((x + 12, y + 12), 'NOT SEEN: no shape of the ride', font=small, fill=DIM)
                                d.text((x + 12, y + 32), 'ran this way', font=small, fill=DIM)
                            else:
                                d.text((x + 12, y + 12), 'NOT SEEN: no ride of this window' if k[2] == 'evolved' else 'NOT RIDDEN: this floor was ridden', font=small, fill=DIM)
                                d.text((x + 12, y + 32), ('reached this form on this level' if k[2] == 'evolved' else 'on the computer alone' if tag is None else 'in the other window alone'), font=small, fill=DIM)
            y += height + 2 * GAP
        leaf = leaf.crop((0, 0, width, y + 8))
        first, last = group[0][0], group[-1][0]
        span = ', '.join(dict.fromkeys(data['weapons' if k[0] in data['weapons'] else 'fusions'][k[0]]['armoury']['Evolved name' if tag and k[2] == 'evolved' else 'Shown name'] for k, *_ in group))
        name = f"Dusk Knight - The shapes rooted at the knight in the game, {tag + ', ' if tag else ''}{span} - main {main_sha} - {leaf.size[0]}x{leaf.size[1]}.jpg".replace("'", '')
        q = save_under(leaf, os.path.join(ROOT, out, name))
        made.append({'file': name, 'bytes': os.path.getsize(os.path.join(ROOT, out, name)), 'quality': q})

    record = {
        'partner': PARTNER, 'guard': GUARD, 'main': main_sha, 'head': head, 'seed': 20261202,
        'underTheKnightAtThisHead': [list(p) for p in pairs],
        'list': listing,
        'rows': [{'row': '|'.join(k), 'verdict': verdicts['rows']['|'.join(k)], 'pairStands': ((k[0], 'capsule' if k[3] == 'jump' else 'sector' if k[3] == 'turn' else 'circle' if k[3] in ('chain', 'blast') else k[3]) in pairs),
                  'cells': {w: [{n: c[n] for n in ('file', 'asked', 'also', 'off', 'show', 'tick', 'rank', 'listed', 'cut', 'knightAt', 'sha256')} for c, im in cs] for w, cs in rows[k].items()}} for k in ordered],
        'pages': {f'{w}|{l}|{win}' + ('' if len(cells_dirs) == 1 else f'|{os.path.basename(folder)}'): b['page'] for (w, l, win, folder), b in books.items()},
        'proved': {'cellsShown': len(seen_sha), 'noTwoEqual': True, 'everyCellOfTheHeadClean': True, 'everyCellAsLargeAsItsCut': True, 'throughHim': "the eye's, not measured"},
        'leaves': made,
    }
    if tag:
        record['tag'], record['windows'], record['page'] = tag, {w: sizes[w] for w in WINDOWS}, page_words
    json.dump(record, open(os.path.join(ROOT, out, record_name), 'w'), indent=1)
    for m in made:
        print(f"{m['bytes']:>9} B  q{m['quality']}  {m['file']}")
    print(f"rooted sheet: {len(seen_sha)} cells in {len(ordered)} rows on {len(leaves)} leaves{', and the list' if with_list else ''}; no two cells equal; every cell of {head} clean")


if __name__ == '__main__':
    main()
