#!/usr/bin/env python3
"""make_gallery.py: the gallery of the composed screens (task: GALLERY-TASK.md beside this file).

    python3 make_gallery.py --out <folder> [--modules a,b] [--layouts <folder>] [--replace]
                            [--notes below|cell|none]
                            [--head-pictures N --head-modules N --head-date "..." --head-release "..."]
    python3 make_gallery.py --out <folder> --check-only [--modules a,b] [--layouts <folder>]
    python3 make_gallery.py --measure-only [--modules a,b]

It writes into <folder>:
  <module>/<moment>_<shape>.webp          the picture itself, a hard link to the compose tool's file (never a copy)
  <module>/thumbs/<moment>_<shape>.jpg    a small picture inside 440 by 440 px, JPEG at quality 80
  <module>/README.md                      the screen's name and row, then one table: a moment a line, four shapes across;
                                          under it the module's own line on what each moment shows, word for word
  README.md                               the head, then one table of the modules by screen
  GALLERY.tsv                             a line a picture: bytes, md5, its layout, the layout's md5, layout older or not
and then checks what it wrote (the same checks as --check-only). Exit code 0: all written and every check passed;
1: written, a check or a count failed (the lines say which); 2: nothing or not all written (the line says why).

Where things are read from (all read only; nothing is written under the compose folder, and the moments are read in
a child process that is stopped if it opens a file there for writing):
  the pictures     <compose>/out/<module>/<moment>_<shape>.webp   (Text size 100%: no _t125, no _t150 in the name)
  the layouts      <layouts>/<module>/<moment>_<shape>.json       (--layouts: the folder of the layouts the pictures were
                   drawn from, the farm's t100 folder of the round; the default, <compose>/layouts, holds whatever
                   the last count wrote at any Text size and fails the checks. --check-only takes the same folder,
                   or the repo's layouts folder once it is laid)
  the moments      <compose>/screens/<module>.py, its moments(): the list make.py itself draws from, in its order
  the modules      the keys of --split taken together (default ../farm/r3/split.json beside this file's folder)
  screen and row   the table SCREENS below (ENDGAME.md LR492 to LR510, LR517); compared with ENDGAME.md when it is there

A picture is linked only if its module's moments() names the moment at Text size 100% on that shape. A picture whose
moment the module does not name (a stray) is not linked and is listed (a note, not a failure). A moment the module
names with no picture is listed as missing and its cell stays empty (a failure). A moment that states its own Text size (125% or 150%) has no picture at
100% and is named under the module's table.

A hard link is the same file as the compose tool's: if the tool draws that picture again later, the gallery's file
changes with it. Make the gallery after the last drawing; --check-only says if a picture has changed since.
"""
import argparse, hashlib, io, json, os, re, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
COMPOSE = '/home/user/workspace/dk_compose'
SHAPES = ['upright_phone', 'sideways_phone', 'ipad', 'computer']
SHAPE_HEAD = {'upright_phone': 'Upright phone', 'sideways_phone': 'Sideways phone', 'ipad': 'iPad', 'computer': 'Computer'}
SHAPE_ALT = {'upright_phone': 'upright phone', 'sideways_phone': 'sideways phone', 'ipad': 'iPad', 'computer': 'computer'}
NOT_IN_GALLERY = ['_example_parts', '_example_pause', '_example_store', 'examples', 'proof']
THUMB_BOX, THUMB_Q, THUMBS_CAP = 440, 80, 40_000_000
REPO = 'research/round7/compose'

# Screen, row, modules: ENDGAME.md's table (LR492 to LR510), and LR517 for the pack pages (GALLERY-TASK.md).
# `kit_swatch` stands with the Ending: it is not in ENDGAME.md's table, and the row LR510 itself names it
# (research/round7/reports/ending_layout_writer/close/row.md: "`campaign_ending`, `credits`, `kit_swatch`, `app_icon`").
# `app_icon` stands with the Ending as ENDGAME.md's table has it.
SCREENS = [
    ('HUD', 'LR492', ['hud']),
    ('Level up', 'LR493', ['level_up', 'banish_confirm']),
    ('Chest', 'LR494', ['chest']),
    ('Evolve', 'LR495', ['evolve_fuse_choice', 'evolution', 'fusion']),
    ('Boss', 'LR496', ['boss_bar', 'boss_warning']),
    ('Lessons', 'LR497', ['found_banner', 'teach_captions', 'land_rules']),
    ('Pause', 'LR498', ['pause', 'leave_prompt', 'end_run_confirm', 'restart_confirm', 'controller_lost']),
    ('Results', 'LR499', ['victory', 'defeat', 'revive_prompt', 'post_revive']),
    ('Title', 'LR500', ['title', 'main_menu', 'resume_panel', 'abandon_confirm']),
    ('World map', 'LR501', ['world_map']),
    ('Land view', 'LR502', ['land_view']),
    ('Loadout', 'LR503', ['loadout', 'outfitter']),
    ('Stable', 'LR504', ['stable', 'mount_won']),
    ('Upgrades', 'LR505', ['upgrades', 'refund_confirm']),
    ('Store', 'LR506', ['store', 'buy_confirm']),
    ('Codex', 'LR507', ['codex_achievements', 'codex_armoury', 'codex_bestiary']),
    ('Settings', 'LR508', ['settings']),
    ('Saves', 'LR509', ['delete_save', 'import_save', 'save_notices', 'remap_keys']),
    ('Ending', 'LR510', ['campaign_ending', 'credits', 'app_icon', 'kit_swatch']),
    ('Packs', 'LR517', ['packs', 'pack_page']),
]
NOT_IN_ENDGAME = {'kit_swatch', 'packs', 'pack_page'}        # the three the table of ENDGAME.md does not hold

HEAD = """# The composed screens

Every screen of the game at every moment it has, on four shapes: an upright phone, a sideways phone, an iPad and a computer. {pictures} pictures of {modules} modules, drawn on {date} by the compose tool ({release}) from the layouts under `research/round7/compose/layouts/`, with the landed kit pieces and the game's own words at Text size 100%.

These are pictures of an arrangement, not of the running game. The layout files govern arrangement; a picture shows what its layout gives. What on them is still a stand-in, and what ends it, is listed in `research/round7/compose/STAND-INS.md`. The layouts of the larger Text sizes (125% and 150%) stand beside the 100% ones with `_t125` and `_t150` in their names, and no pictures of them are here. The pictures of 125% and 150% that a known item of the build names stand under `research/round7/compose/known/`, and the items in `research/round7/compose/KNOWN-ITEMS.md`.
"""


def md5_of(b): return hashlib.md5(b).hexdigest()


def say(*a): print(*a, flush=True)


# ---------------------------------------------------------------- the moments, read in a child process
def _child_moments(compose, names):
    """Runs in the child: import screens/<module>.py, call moments(), print them as JSON. No bytecode is written,
    and the child stops at the first try to open a file under the compose folder for writing."""
    import importlib
    sys.dont_write_bytecode = True
    root = os.path.realpath(compose)

    def guard(ev, args):
        if ev == 'open':
            p, mode, flags = args
            if not isinstance(p, (str, bytes)): return
            wr = bool(mode and any(c in mode for c in 'wax+')) or bool(flags and flags & (os.O_WRONLY | os.O_RDWR | os.O_CREAT | os.O_TRUNC | os.O_APPEND))
            if wr and os.path.realpath(os.fsdecode(p)).startswith(root + os.sep):
                raise PermissionError('make_gallery: a module tried to write under the compose folder: ' + os.fsdecode(p))
        elif ev in ('os.mkdir', 'os.remove', 'os.rename', 'os.rmdir', 'os.link', 'os.symlink', 'os.truncate', 'shutil.copyfile', 'shutil.move', 'shutil.rmtree'):
            if any(isinstance(x, (str, bytes)) and os.path.realpath(os.fsdecode(x)).startswith(root + os.sep) for x in args):
                raise PermissionError(f'make_gallery: a module tried {ev} under the compose folder: {args!r}')
    sys.addaudithook(guard)
    sys.path.insert(0, compose); os.chdir(compose)
    res = {}
    real_out, sys.stdout = sys.stdout, sys.stderr            # a module's own prints must not mix into the JSON
    for name in names:
        try:
            mod = importlib.import_module('screens.' + name)
            res[name] = {'title': mod.TITLE, 'moments': [{'id': m['id'], 'shapes': m.get('shapes'), 'text_scale': m.get('text_scale'), 'note': m.get('note')} for m in mod.moments()]}
        except BaseException as e:
            res[name] = {'error': f'{type(e).__name__}: {e}'}
    sys.stdout = real_out
    json.dump(res, sys.stdout)


def read_moments(compose, names):
    env = dict(os.environ, PYTHONDONTWRITEBYTECODE='1')
    r = subprocess.run([sys.executable, '-B', os.path.abspath(__file__), '--child-moments', '--compose', compose, '--modules', ','.join(names)],
                       capture_output=True, text=True, env=env)
    if r.returncode != 0: raise SystemExit(f'STOP: the moments could not be read (exit {r.returncode}): {r.stderr.strip()[-600:]}')
    return json.loads(r.stdout)


# ---------------------------------------------------------------- Markdown pieces
def code(s):
    """A file's or a layout's or a module's words in code marks, word for word; safe inside a table cell."""
    s = str(s)
    runs = re.findall(r'`+', s)
    fence = '`' * (max((len(x) for x in runs), default=0) + 1)
    pad = ' ' if (s.startswith('`') or s.endswith('`') or len(fence) > 1) else ''
    return fence + pad + s.replace('|', '\\|') + pad + fence


def note_lines(note):
    """The module's line on what a moment shows, word for word, each of its lines in code marks."""
    if not isinstance(note, str) or not note.strip(): return []
    return [code(l) for l in note.split('\n') if l.strip()]


def split_row(line):
    """The cells of one Markdown table line (a \\| inside a cell does not part cells)."""
    s = line.strip()
    if s.startswith('|'): s = s[1:]
    if s.endswith('|') and not s.endswith('\\|'): s = s[:-1]
    return [c.strip() for c in re.split(r'(?<!\\)\|', s)]


# ---------------------------------------------------------------- reading the sources
def scan_module(compose, layouts, name, info):
    """What the gallery holds of one module: rows (moment, {shape: picture file}), strays, missing, larger-size-only."""
    out = os.path.join(compose, 'out', name)
    on_disk = {}
    for f in sorted(os.listdir(out)) if os.path.isdir(out) else []:
        if not f.endswith('.webp'): continue
        stem = f[:-5]
        for s in SHAPES:
            if stem.endswith('_' + s) and len(stem) > len(s) + 1: on_disk[(stem[:-len(s) - 1], s)] = f
    rows, missing, larger, used = [], [], [], set()
    for m in info['moments']:
        if m.get('text_scale'):
            larger.append((m['id'], m['text_scale'])); continue
        shapes = m.get('shapes') or SHAPES
        cells = {}
        for s in SHAPES:
            if s not in shapes: continue
            if (m['id'], s) in on_disk: cells[s] = on_disk[(m['id'], s)]; used.add((m['id'], s))
            else: missing.append(f'{name}/{m["id"]}_{s}.webp')
        rows.append({'id': m['id'], 'note': m.get('note'), 'shapes': shapes, 'cells': cells})
    strays = [f'{name}/{f}' for k, f in sorted(on_disk.items()) if k not in used]
    return rows, strays, missing, larger


def layout_facts(layouts, name, stem, shape, pic_mtime_ns):
    """The layout's md5, whether it is older than the picture, its Text size; and what is wrong with it, if anything."""
    p = os.path.join(layouts, name, stem + '.json')
    try:
        b = open(p, 'rb').read(); st = os.stat(p)
    except OSError:
        return 'missing', 'no', 'missing', 'no layout file'
    wrong = []
    try:
        d = json.loads(b); ts = d.get('text_scale'); sh = d.get('shape')
    except Exception:
        ts = sh = None; wrong.append('the layout is not JSON')
    size = f'{ts * 100:g}%' if isinstance(ts, (int, float)) else 'unknown'
    if size != '100%': wrong.append(f'the layout is of Text size {size}')
    if sh != shape and not wrong[:1] == ['the layout is not JSON']: wrong.append(f'the layout is of shape {sh}')
    older = st.st_mtime_ns <= pic_mtime_ns
    if not older: wrong.append('the layout is newer than the picture')
    return md5_of(b), 'yes' if older else 'no', size, '; '.join(wrong)


def thumb_bytes(data):
    from PIL import Image
    im = Image.open(io.BytesIO(data)); im.load()
    alpha = im.mode not in ('RGB', 'L')
    if im.mode != 'RGB': im = im.convert('RGB')
    im.thumbnail((THUMB_BOX, THUMB_BOX), Image.LANCZOS)
    buf = io.BytesIO(); im.save(buf, 'JPEG', quality=THUMB_Q, optimize=True)
    return buf.getvalue(), im.size, alpha


# ---------------------------------------------------------------- writing
def module_readme(name, screen, row, title, rows, larger, notes):
    n_pic = sum(len(r['cells']) for r in rows)
    L = [f'# {code(name)}', '',
         f'Screen: {screen}. Row: {row}. The module\'s own title: {code(title)}. Built by `{REPO}/screens/{name}.py` from the layouts in `{REPO}/layouts/{name}/`.', '',
         f'{len(rows)} {"moment" if len(rows) == 1 else "moments"} and {n_pic} {"picture" if n_pic == 1 else "pictures"} at Text size 100%, the moments in the order the module draws them. '
         'A small picture opens the picture itself. An empty cell: the moment is not drawn on that shape.', '',
         '| Moment | ' + ' | '.join(SHAPE_HEAD[s] for s in SHAPES) + ' |', '|---|' + '---|' * len(SHAPES)]
    for r in rows:
        first = '<br>'.join([code(r['id'])] + (note_lines(r['note']) if notes == 'cell' else []))
        cells = []
        for s in SHAPES:
            f = r['cells'].get(s)
            cells.append(f'[![{r["id"]}, {SHAPE_ALT[s]}](thumbs/{f[:-5]}.jpg)]({f})' if f else '')
        L.append('| ' + first + ' | ' + ' | '.join(cells) + ' |')
    if notes == 'below' and any(note_lines(r['note']) for r in rows):
        L += ['', 'What each moment shows, in the module\'s own words:', '']
        L += [f'- {code(r["id"])}: ' + ' '.join(note_lines(r['note'])) for r in rows if note_lines(r['note'])]
    if larger:
        L += ['', 'Drawn only at a larger Text size, so with no picture here: ' + ', '.join(f'{code(i)} ({ts * 100:g}%)' for i, ts in larger) + '.']
    L += ['', 'Back to [the list of screens](../README.md).', '']
    return '\n'.join(L)


def top_readme(done, head):
    n_mom = sum(len(d['rows']) for d in done.values()); n_pic = sum(d['pictures'] for d in done.values())
    L = [HEAD.format(**head).rstrip('\n'), '',
         'A module\'s page shows its moments in the order the module draws them, the four shapes across; a small picture opens the picture itself. '
         '`GALLERY.tsv` lists every picture with its bytes, its md5 and its layout.', '',
         '| Screen | Row | Module | Moments | Pictures |', '|---|---|---|---|---|']
    for screen, row, mods in SCREENS:
        for m in mods:
            if m in done: L.append(f'| {screen} | {row} | [{code(m)}]({m}/README.md) | {len(done[m]["rows"])} | {done[m]["pictures"]} |')
    L += ['', f'In all: {len(done)} modules, {n_mom} moments, {n_pic} pictures.']
    if 'kit_swatch' in done or 'app_icon' in done:
        L += ['', '`kit_swatch` and `app_icon` are sheets, not device screens, laid once on the computer\'s canvas; row LR510 holds them with the Ending.']
    return '\n'.join(L) + '\n'


def clear_own(folder, top):
    """Remove what an earlier run of this script wrote there, and nothing else. Returns the names it will not touch."""
    odd = []
    for f in sorted(os.listdir(folder)):
        p = os.path.join(folder, f)
        if top and f in ('README.md', 'GALLERY.tsv') or (not top and (f == 'README.md' or f.endswith('.webp'))) and os.path.isfile(p): os.remove(p)
        elif not top and f == 'thumbs' and os.path.isdir(p):
            for g in sorted(os.listdir(p)):
                if g.endswith('.jpg'): os.remove(os.path.join(p, g))
                else: odd.append(os.path.join(p, g))
            if not os.listdir(p): os.rmdir(p)
        elif top and os.path.isdir(p): continue
        else: odd.append(p)
    return odd


def ordered(names):
    order = [m for _, _, mods in SCREENS for m in mods]
    return [m for m in order if m in names]


def screen_of(name):
    for screen, row, mods in SCREENS:
        if name in mods: return screen, row
    raise KeyError(name)


def compare_endgame():
    p = os.path.join(HERE, '..', 'integrate3', 'ENDGAME.md')
    if not os.path.exists(p): return 'ENDGAME.md is not beside this folder: the table of screens and rows was not compared'
    theirs = {}
    for l in open(p, encoding='utf-8'):
        m = re.match(r'\| (LR\d+) \| ([^(|]+?) \(([^)]*)\) \|', l)
        if m and 492 <= int(m.group(1)[2:]) <= 510: theirs[m.group(1)] = (m.group(2), re.findall(r'`([a-z0-9_]+)`', m.group(3)))
    diff = []
    for screen, row, mods in SCREENS:
        if row not in theirs:
            if row != 'LR517': diff.append(f'{row} is not in ENDGAME.md')
            continue
        mine = [m for m in mods if m not in NOT_IN_ENDGAME]
        if theirs[row] != (screen, mine): diff.append(f'{row}: ENDGAME.md has {theirs[row]}, the script has {(screen, mine)}')
    return ('the table of screens and rows agrees with ENDGAME.md (LR492 to LR510)' if not diff else 'DIFFERS from ENDGAME.md: ' + '; '.join(diff))


# ---------------------------------------------------------------- the checks
def check(out, compose, names, layouts):
    """Every link leads to a file; every table has the same cells in each line; every picture is the source's file
    with the source's md5 and the md5 of GALLERY.tsv; every thumb is a JPEG inside the box; the thumbs' bytes."""
    from PIL import Image
    bad, links, tables, table_rows = [], 0, 0, 0
    readmes = [os.path.join(out, 'README.md')] + [os.path.join(out, m, 'README.md') for m in names]
    banned = re.compile(r'[\u2012\u2013\u2014\u2015"\u201c\u201d]|scrape|crawl', re.I)
    for r in readmes:
        if not os.path.exists(r): bad.append(f'no {os.path.relpath(r, out)}'); continue
        text = open(r, encoding='utf-8').read()
        for m in banned.finditer(text): bad.append(f'{os.path.relpath(r, out)}: holds {m.group(0)!r}, which the rules for what is written forbid')
        for target in re.findall(r'\]\(([^)\s]+)\)', text):
            links += 1
            if re.match(r'[a-z]+:', target) or not os.path.isfile(os.path.join(os.path.dirname(r), target)):
                bad.append(f'{os.path.relpath(r, out)}: the link {target} leads to no file')
        cur = None
        for line in text.split('\n') + ['']:
            if line.startswith('|'):
                n = len(split_row(line))
                if cur is None: cur = n; tables += 1
                elif n != cur: bad.append(f'{os.path.relpath(r, out)}: a table line of {n} cells under a head of {cur}: {line[:80]}')
                table_rows += 1
            else: cur = None
    tsv = os.path.join(out, 'GALLERY.tsv'); rows = []
    if not os.path.exists(tsv): bad.append('no GALLERY.tsv')
    else:
        lines = open(tsv, encoding='utf-8').read().split('\n')
        rows = [l.split('\t') for l in lines[1:] if l]
    listed, thumbs_bytes, n_same, n_thumb, not_older, not_100 = set(), 0, 0, 0, 0, 0
    for mod, pic, nbytes, md5, lay, lay_md5, older, size in rows:
        listed.add(pic)
        g = os.path.join(out, pic); src = os.path.join(compose, 'out', pic)
        if not os.path.isfile(g): bad.append(f'{pic}: in GALLERY.tsv, not in the gallery'); continue
        gb = open(g, 'rb').read()
        if not os.path.isfile(src): bad.append(f'{pic}: its source is gone')
        else:
            if md5_of(open(src, 'rb').read()) != md5_of(gb): bad.append(f'{pic}: its md5 is not its source\'s')
            elif not os.path.samefile(g, src): bad.append(f'{pic}: equal to its source and not a link to it (a copy)')
            else: n_same += 1
        if md5_of(gb) != md5 or len(gb) != int(nbytes): bad.append(f'{pic}: its bytes or md5 are not those of GALLERY.tsv (drawn again since?)')
        lp = os.path.join(layouts, pic[:-5] + '.json')
        if lay != f'{REPO}/layouts/{pic[:-5]}.json': bad.append(f'{pic}: GALLERY.tsv names the layout {lay}')
        if not os.path.isfile(lp) or md5_of(open(lp, 'rb').read()) != lay_md5: bad.append(f'{pic}: the layout\'s md5 is not that of GALLERY.tsv')
        if older != 'yes': not_older += 1
        if size != '100%': not_100 += 1
        t = os.path.join(out, mod, 'thumbs', os.path.basename(pic)[:-5] + '.jpg')
        if not os.path.isfile(t): bad.append(f'{pic}: no thumb'); continue
        thumbs_bytes += os.path.getsize(t)
        try:
            with Image.open(t) as im:
                if im.format != 'JPEG' or max(im.size) > THUMB_BOX: bad.append(f'{pic}: its thumb is {im.format} {im.size}')
                else: n_thumb += 1
        except Exception as e: bad.append(f'{pic}: its thumb does not open ({e})')
    for m in names:                                           # nothing in the gallery that GALLERY.tsv does not list
        d = os.path.join(out, m)
        for f in sorted(os.listdir(d)) if os.path.isdir(d) else []:
            if f.endswith('.webp') and f'{m}/{f}' not in listed: bad.append(f'{m}/{f}: in the gallery, not in GALLERY.tsv')
            elif f == 'thumbs':
                for g in os.listdir(os.path.join(d, f)):
                    if f'{m}/{g[:-4]}.webp' not in listed: bad.append(f'{m}/thumbs/{g}: a thumb with no picture')
            elif not f.endswith('.webp') and f != 'README.md': bad.append(f'{m}/{f}: not the gallery\'s')
    if not_older: bad.append(f'{not_older} of {len(rows)} layouts are NOT older than their picture (GALLERY.tsv, column layout_older_than_picture)')
    if not_100: bad.append(f'{not_100} of {len(rows)} layouts are not of Text size 100% (GALLERY.tsv, column layout_text_size)')
    if thumbs_bytes >= THUMBS_CAP: bad.append(f'the thumbs are {thumbs_bytes} bytes, not under {THUMBS_CAP}')
    say(f'CHECK: {len(readmes)} README files, {links} links, {tables} tables of {table_rows} lines; {len(rows)} pictures in GALLERY.tsv, '
        f'{n_same} the same file as their source with its md5; {n_thumb} thumbs open as JPEG inside {THUMB_BOX} by {THUMB_BOX} px, {thumbs_bytes} bytes together')
    for b in bad[:40]: say('CHECK FAILED: ' + b)
    if len(bad) > 40: say(f'CHECK FAILED: and {len(bad) - 40} more')
    say('CHECK: ' + ('all passed' if not bad else f'{len(bad)} failed'))
    return len(bad)


# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser(description='The gallery of the composed screens.')
    ap.add_argument('--out'); ap.add_argument('--modules', default='')
    ap.add_argument('--compose', default=COMPOSE); ap.add_argument('--layouts', default=None, help='the layouts the pictures were drawn from (default <compose>/layouts)')
    ap.add_argument('--split', default=os.path.join(HERE, '..', 'farm', 'r3', 'split.json'))
    ap.add_argument('--head-pictures', type=int); ap.add_argument('--head-modules', type=int); ap.add_argument('--head-date'); ap.add_argument('--head-release')
    ap.add_argument('--notes', default='below', choices=['below', 'cell', 'none'],
                    help='the module\'s line on what a moment shows: in a list under the table (the lead\'s choice of 3:31 AM MT, Dec 2, 2026), under the moment\'s name in its cell, or left out')
    ap.add_argument('--replace', action='store_true', help='write over an earlier gallery in --out (only files this script makes are removed)')
    ap.add_argument('--check-only', action='store_true'); ap.add_argument('--measure-only', action='store_true', help='make every thumb in memory and say the bytes; write nothing')
    ap.add_argument('--child-moments', action='store_true', help=argparse.SUPPRESS)
    a = ap.parse_args()
    if a.child_moments: _child_moments(a.compose, a.modules.split(',')); return 0
    compose = os.path.realpath(a.compose); layouts = os.path.realpath(a.layouts or os.path.join(compose, 'layouts'))
    split = json.load(open(a.split)); every = sorted(m for v in split.values() for m in v)
    for m in every:
        if m in NOT_IN_GALLERY: say(f'STOP: {m} is in the split and is not to be in the gallery'); return 2
    unplaced = [m for m in every if m not in ordered(every)]
    if unplaced: say(f'STOP: no screen and row is known for {unplaced}'); return 2
    names = [x for x in a.modules.split(',') if x] or every
    for m in names:
        if m not in every: say(f'STOP: {m} is not one of the {len(every)} modules of the split'); return 2
    names = ordered(names)
    if not a.measure_only:
        if not a.out: say('STOP: --out is needed'); return 2
        out = os.path.realpath(a.out)
        if (out + os.sep).startswith(compose + os.sep): say('STOP: nothing is written under the compose folder'); return 2
    if a.check_only: return 1 if check(out, compose, names, layouts) else 0

    t0 = time.time()
    infos = read_moments(compose, names)
    errs = [f'{m}: {infos[m]["error"]}' for m in names if 'error' in infos[m]]
    if errs: say('STOP: a module\'s moments could not be read: ' + ' | '.join(errs)); return 2
    scans = {m: scan_module(compose, layouts, m, infos[m]) for m in names}

    if a.measure_only:
        total = n = 0
        for m in names:
            b = 0
            for r in scans[m][0]:
                for s, f in r['cells'].items():
                    tb, _, _ = thumb_bytes(open(os.path.join(compose, 'out', m, f), 'rb').read()); b += len(tb); n += 1
            total += b; say(f'{m}\t{sum(len(r["cells"]) for r in scans[m][0])}\t{b}')
        say(f'MEASURED: {n} thumbs of {len(names)} modules, {total} bytes together ({total / 1e6:.1f} MB), made in memory, none written; {time.time() - t0:.0f} s')
        return 0

    os.makedirs(out, exist_ok=True)
    if os.listdir(out):
        if not a.replace: say(f'STOP: {out} is not empty; --replace writes over an earlier gallery there'); return 2
        others = [f for f in sorted(os.listdir(out)) if os.path.isdir(os.path.join(out, f)) and f not in names]
        if others: say(f'STOP: {out} holds folders that are not among the modules of this run ({", ".join(others[:8])}): README.md and GALLERY.tsv would no longer cover them. Run the whole, or another folder.'); return 2
        odd = clear_own(out, True)
        for m in names:
            if os.path.isdir(os.path.join(out, m)): odd += clear_own(os.path.join(out, m), False)
        if odd: say('STOP: files in the folder that this script did not make: ' + ', '.join(odd[:10])); return 2

    done, tsv, strays, missing, problems, n_alpha, thumbs_total = {}, [], [], [], [], 0, 0
    for m in names:
        rows, st, mi, larger = scans[m]; strays += st; missing += mi
        d = os.path.join(out, m); os.makedirs(os.path.join(d, 'thumbs'), exist_ok=True)
        n = tb_mod = 0
        for r in rows:
            for s in SHAPES:
                f = r['cells'].get(s)
                if not f: continue
                src = os.path.join(compose, 'out', m, f); dst = os.path.join(d, f)
                st0 = os.stat(src); data = open(src, 'rb').read()
                try: os.link(src, dst)
                except OSError as e:
                    say(f'STOP: no hard link could be made from {src} to {dst} ({e}). Nothing is copied. The gallery is not whole.'); return 2
                tb, size, alpha = thumb_bytes(data); n_alpha += alpha
                open(os.path.join(d, 'thumbs', f[:-5] + '.jpg'), 'wb').write(tb); tb_mod += len(tb)
                lay_md5, older, tsize, wrong = layout_facts(layouts, m, f[:-5], s, st0.st_mtime_ns)
                st1 = os.stat(src)
                if (st1.st_size, st1.st_mtime_ns) != (st0.st_size, st0.st_mtime_ns) or len(data) != st0.st_size: wrong = (wrong + '; ' if wrong else '') + 'the picture changed while it was read'
                if wrong: problems.append(f'{m}/{f}: {wrong}')
                tsv.append([m, f'{m}/{f}', str(len(data)), md5_of(data), f'{REPO}/layouts/{m}/{f[:-5]}.json', lay_md5, older, tsize]); n += 1
        screen, row = screen_of(m)
        open(os.path.join(d, 'README.md'), 'w', encoding='utf-8').write(module_readme(m, screen, row, infos[m]['title'], rows, larger, a.notes))
        done[m] = {'rows': rows, 'pictures': n}; thumbs_total += tb_mod
        say(f'{m}: {len(rows)} moments, {n} pictures linked, thumbs {tb_mod} bytes' + (f', {len(larger)} moment(s) at a larger Text size only' if larger else ''))

    n_pic = len(tsv)
    head = {'pictures': a.head_pictures if a.head_pictures is not None else n_pic, 'modules': a.head_modules if a.head_modules is not None else len(done),
            'date': a.head_date or '{date}', 'release': a.head_release or '{release}'}
    open(os.path.join(out, 'README.md'), 'w', encoding='utf-8').write(top_readme(done, head))
    with open(os.path.join(out, 'GALLERY.tsv'), 'w', encoding='utf-8') as f:
        f.write('\t'.join(['module', 'picture', 'bytes', 'md5', 'layout', 'layout_md5', 'layout_older_than_picture', 'layout_text_size']) + '\n')
        for r in tsv: f.write('\t'.join(r) + '\n')

    fails = 0
    say(f'WRITTEN: {out}: {len(done)} modules, {sum(len(d["rows"]) for d in done.values())} moments, {n_pic} pictures linked, '
        f'thumbs {thumbs_total} bytes ({thumbs_total / 1e6:.2f} MB; the cap is {THUMBS_CAP / 1e6:g} MB), {time.time() - t0:.0f} s')
    say('SOURCES: pictures ' + os.path.join(compose, 'out') + '; layouts ' + layouts + '; moments from each module\'s moments(); ' + compare_endgame())
    if head['pictures'] != n_pic or head['modules'] != len(done):
        fails += 1; say(f'HEAD FAILED: the head says {head["pictures"]} pictures of {head["modules"]} modules; the gallery holds {n_pic} of {len(done)}')
    if not (a.head_date and a.head_release): say('HEAD: {date} and {release} are not filled (no --head-date, no --head-release)')
    if n_alpha: fails += 1; say(f'THUMBS: {n_alpha} pictures are not plain RGB; their thumbs were flattened by the picture library')
    if strays:
        say(f'NOTE, STRAY (a picture at 100% in the compose tool\'s folder that the module\'s moments() does not name; not linked, not counted): {len(strays)}')
        for x in strays[:12]: say('  ' + x)
        if len(strays) > 12: say(f'  and {len(strays) - 12} more')
    for label, lst in (('MISSING (a moment the module names at 100% on that shape, with no picture; the cell is empty)', missing),
                       ('LAYOUT (see GALLERY.tsv)', problems)):
        if lst:
            fails += 1; say(f'{label}: {len(lst)}')
            for x in lst[:12]: say('  ' + x)
            if len(lst) > 12: say(f'  and {len(lst) - 12} more')
    fails += check(out, compose, names, layouts)
    return 1 if fails else 0


if __name__ == '__main__':
    sys.exit(main())
