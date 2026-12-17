#!/usr/bin/env python3
"""THE TOUGHER FORM of a regular body, made by the body's own recipe: the same keys, the same size.

Run: python3 assets-src/<the regular's part>-tougher/make.py     (after the regular's cut-keys.py and derive.py)

The plan (game-plan/ENEMIES-rosters.md, `Tougher tier from level 6`): every regular gains a tougher tier from
level 6 of its land, drawn for Borderland Keep on the approved EN7 and EN8; `pose stays locked to the first form`;
two gates, checked by research/round6/tools/tougher_check.py. The lead's ruling of Dec 5, 2026, 4:20 AM MT (the
mapper's row O1431): `the tier is painted by the body's own recipe with the same keys and the same size, and its
sheet shows it beside the plain form on the palest and the darkest floor`; `a tougher tier gets no larger body`.
The part's shape is the bodies' builder's word of Dec 5, 2026, 9:04 AM MT (O1438): a part of its own
assets-src/<the regular's part>-tougher/, the regular's pack, the same look id, the same set names and counts,
the same canvas, anchor and size, every key with its edge frame, frames named as in the plain part.
THE FORM'S WORD is the pack's (pipeline/art/PACK.md, The groups, `A body's form`; the sheets' builder's mail of
Dec 5, 2026, 2:13 PM MT): a regular's tougher form is the regular's own form in the picture the level's list
names for the tougher tier, and its part's look says that picture. The 9:04 AM word said form `tougher`; no
level's list names such a form, so the group would have loaded late, at first sight. This script
  1. reads own.json: the approved figure of the tougher form (cut off its approved sheet, passed-in/), which
     sheet of the tool here (original/, bytes untouched) stands for which sheet of the regular, and the picks;
  2. writes keys.json: the regular's own, with those sheets' names and the approved figure's name; the canvas,
     the foot, the reference measure, the anchor's rule and the order of the keys on each sheet are the regular's;
  3. cuts every key with the regular's own cut-keys.py, twice: by the regular's rule, and then each sheet with its
     ONE factor held to the regular's keys (same_size, below: THE SAME SIZE);
  4. runs the regular's own colour pass on the keys where it has one (quarrel.py, danger.py: the Ogre-Knight
     has neither, so none runs here);
  5. writes part.json: the regular's, with this part's name, the regular's own form and the tougher tier's
     picture, read by its name out of the door's own file (src/world/sheets/levels.ts) and never typed here;
  6. runs the regular's own derive.py on this folder: edge/, flash/, marks.json, each frame's `from`;
  7. THE GATES, on every key at its cut size, into gates.json, and stops with 1 where one does not hold:
       the same keys: the key names are the regular's, name for name;
       the same size: the key's paint is as tall as the regular's key within own.json's `heightWithin`;
       the plan's two gates by the plan's own tool (read out of the tree as git holds it at HEAD, blobs.py: on a
       lean clone the blob comes by its own sha from GitHub and is held to that sha), its own lines: the key
       against the regular's key of the same name, and against the land's approved floor picture.
  8. THE DARK EDGE: the regular's part says `"edge": "baked"`, and so does this part's part.json, which is the
     regular's. After this script run `python3 assets-src/body-common/bake.py --again <this folder>`: baked/ anew.

This script is the knight painter's (assets-src/body-la1-brigand-crossbowman-tougher/make.py), written again for
the Battering Rammer by the painter of the big bodies (what differed there: blobs.py and the lines of 4 and 8), and
written again for the Boar Raider by the bodies builder (row O1426): what differs is the measure of the first
figure, read by its own name out of the regular's keys.json (the Boar Raider's is `heightPx`, the Rammer's
`lengthPx`), and blobs.py, which reads a blob kept once before it calls anyone.
Written again for the Ogre-Knight by the bodies builder (row O1426). What differs from the Boar Raider's, and why:
  - the regular's keys.json lists under `rearHeel` the sheets whose keys its cut sets by the rear heel, by the
    sheet's name. keys.json here carries that list with each name turned to this form's take (own.json, `sheets`):
    left as it was, no sheet of this form would be in it and every key would be set by the stance;
  - the regular cuts one key to the height of another (keys.json, `toHeightOf`: the wind-up's first key to the
    idle's first, the lead's ruling of Dec 6, 2026, 7:09 PM MT), and the other key stands on a sheet before it. So
    the second cut (same_size) cuts no sheet alone in a folder of its own: it calls the regular's own `cut` on each
    sheet in the regular's order, in this folder, and hands it the keys the second cut has already made. The key is
    then brought to the height the other key has HERE, in its own form. No line of cut-keys.py is turned;
  - such a key is left out of its sheet's `fit` (same_size says why), and the sheet's ONE factor is read from the
    key's `sheetFactor` where the cut wrote one: its `factor` is then the product of two.
"""
import hashlib, importlib.util, json, os, re, shutil, sys, tempfile
sys.dont_write_bytecode = True      # the regular's scripts are loaded from its folder: no __pycache__ left there
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
NAME = os.path.basename(HERE)
if not NAME.endswith('-tougher'):
    raise SystemExit('make.py stands in a folder named <the regular\'s part>-tougher')
REG = os.path.join(ROOT, 'assets-src', NAME[:-len('-tougher')])
TOOL = 'research/round6/tools/tougher_check.py'
PLAN = 'game-plan/ENEMIES-rosters.md'
PASSES = ('quarrel', 'danger')      # the regular's colour pass, where it has one of these
LEVELS = 'src/world/sheets/levels.ts'   # the door's list of what a level shows: the tougher tier's picture is named there
PICTURE = 'TOUGHER'


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def git_file(path):
    sys.path.insert(0, HERE)
    try:
        import blobs
    finally:
        sys.path.remove(HERE)
    return blobs.blob(ROOT, path)


def picture():
    """The picture of a regular's tougher form, as the level's list names it: the door's own line, read by its name."""
    m = re.search(r'^const ' + PICTURE + r' = (\d+);$', open(os.path.join(ROOT, LEVELS)).read(), re.M)
    if not m:
        raise SystemExit(f'{LEVELS} no longer names the picture {PICTURE}: say so to the sheets\' builder before this part is made')
    return int(m.group(1))


def kept(path, suffix):
    f = tempfile.NamedTemporaryFile('wb', suffix=suffix, delete=False)
    f.write(git_file(path)); f.close()
    return f.name


def module(folder, name):
    spec = importlib.util.spec_from_file_location(name.replace('-', '_'), os.path.join(folder, name + '.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def run(mod):
    mod.HERE = HERE
    try:
        mod.main()
    except SystemExit as e:
        if e.code:
            raise


def paint(path):
    a = np.asarray(Image.open(path).convert('RGBA'))[..., 3] > 24
    ys, xs = np.where(a)
    return int(xs.max() + 1 - xs.min()), int(ys.max() + 1 - ys.min())


def area(path):
    return int((np.asarray(Image.open(path).convert('RGBA'))[..., 3] > 24).sum())


def same_size(cut, spec, reg):
    """THE SAME SIZE. The regular's cut-keys.py scales a sheet by its first figure alone (asked as a copy of the
    approved lunge, its length the measure). On a sheet the tool has drawn again that one figure is drawn again
    too, its rear leg a little in or out, and the whole sheet grows or shrinks with it: measured on the first cut
    of round 1, every sheet's keys stood 2 to 5 percent larger than the regular's. The ruling is `the same size`
    and `a tougher tier gets no larger body`, so each sheet is cut a second time with ONE factor still (a body
    never changes its scale between the keys of a sheet): the first figure's factor divided by the sheet's `fit`,
    the middle value, over the sheet's keys, of the square root of (this key's painted pixels / the regular's
    key's). No pose is touched and no key is scaled by itself. What was measured is written into keys.json.
    (The lunge, its length and the 2 to 5 percent above are the words of the Battering Rammer's make.py, of that body,
    carried here word for word. This body's first figure is asked as a copy of the approved figure and measured by
    its height; what its own sheets measured is in keys.json, `size`, and nowhere typed.)
    THE KEY THE REGULAR CUTS TO THE HEIGHT OF ANOTHER (keys.json, `toHeightOf`) is the one key the regular itself
    scales alone, and it is cut so here, by the regular's own `cut`: after its sheet's one factor it is brought to
    the height the other key got in this second cut. That is why the sheets are cut in the regular's order with the
    keys already made handed on (`index`), in this folder and not each alone in a folder of its own.
    A PICK of the bodies builder (O1426): such a key is left out of its sheet's `fit`. On the first cut its painted
    pixels were set by the other key's height and not by its own sheet's factor, so it says nothing of how large
    the tool drew this sheet. To undo: take `if n not in like` out of the line of `sized`. The key is held to the
    regular's height like every other, by the gates below and by tests/world/bodies/tougher-painted.test.ts."""
    first = json.load(open(os.path.join(HERE, 'keys', 'index.json')))
    like = spec.get('toHeightOf', {}).get('keys', {})
    out = {'rule': 'a sheet is cut by the regular\'s cut-keys.py with ONE factor: its first figure\'s (the regular\'s rule) divided by `fit`, '
                   'the middle value over the sheet\'s keys of sqrt(painted pixels of this key / of the regular\'s key of the same name), '
                   'both measured on the first cut (alpha over 24); a key the regular cuts to the height of another key (`toHeightOf`) is '
                   'left out of that middle value and is brought, after its sheet\'s ONE factor, to the height the other key has here. '
                   'Made by make.py, never typed.', 'sheets': {}}
    index = {}
    for mine, names in spec['sheets'].items():
        keys = [n for n in names if n not in ('cal', 'unused')]
        sized = [n for n in keys if n not in like]
        if not sized:
            raise SystemExit(f'{mine}: every key of it is cut to the height of another key, so nothing says how large the sheet was drawn')
        fit = float(np.median([np.sqrt(area(os.path.join(HERE, 'keys', n + '.png')) / area(os.path.join(REG, 'keys', n + '.png'))) for n in sized]))
        measure = next(k for k in ('lengthPx', 'heightPx') if k in spec['reference'])    # the regular's own measure of its first figure, by its name
        one = {**spec, 'reference': {**spec['reference'], measure: spec['reference'][measure] / fit}}
        got, wrong = cut.cut(one, mine, names, index)   # the regular's own cut of ONE sheet (cut.HERE is this folder since the first cut)
        if wrong or [n for n, _, _ in got] != keys:
            raise SystemExit(f'{mine}: the second cut did not give its keys {keys} ({wrong} did not fit or found no key to take its height from)')
        for n, canvas, facts in got:
            canvas.save(os.path.join(HERE, 'keys', n + '.png'), optimize=True)      # as the regular's cut-keys.py writes a key
            index[n] = facts
        # a key cut to the height of another carries two factors: `sheetFactor` is its sheet's ONE factor, `factor` the product
        was, now = first['keys'][keys[0]], index[keys[0]]
        out['sheets'][mine] = {'firstFigureFactor': was.get('sheetFactor', was['factor']), 'fit': round(fit, 5), 'factor': now.get('sheetFactor', now['factor'])}
    if sorted(index) != sorted(first['keys']):
        raise SystemExit(f'the second cut gave other keys than the first: {sorted(set(index) ^ set(first["keys"]))}')
    first['keys'] = {n: index[n] for n in first['keys']}
    with open(os.path.join(HERE, 'keys', 'index.json'), 'w') as f:
        json.dump(first, f, indent=1)
    return out


def main():
    own = json.load(open(os.path.join(HERE, 'own.json')))
    reg = json.load(open(os.path.join(REG, 'keys.json')))
    if set(own['sheets']) != set(reg['sheets']):
        raise SystemExit(f'own.json names the sheets {sorted(own["sheets"])}, the regular has {sorted(reg["sheets"])}')
    spec = dict(reg)
    spec['note'] = (f"Made by make.py from assets-src/{os.path.basename(REG)}/keys.json and own.json, never typed: the regular's own "
                    f"keys.json with this form's sheets and its approved figure ({own['approved']['key']}). " + reg['note'])
    spec['reference'] = {**reg['reference'], 'key': own['approved']['key']}
    spec['sheets'] = {own['sheets'][s]: names for s, names in reg['sheets'].items()}
    if 'rearHeel' in reg:
        # the regular's cut reads this list by the sheet's name: the names are this form's here, or no key is set by the rear heel
        spec['rearHeel'] = [own['sheets'][s] for s in reg['rearHeel']]
    for s in spec['sheets']:
        if not os.path.exists(os.path.join(HERE, 'original', s)):
            raise SystemExit(f'own.json names original/{s}, which is not here')
    if 'quarrel' in spec:
        spec['quarrel'] = {**reg['quarrel'], 'putBack': own['putBack']}
    with open(os.path.join(HERE, 'keys.json'), 'w') as f:
        json.dump(spec, f, indent=1); f.write('\n')
    for sub in ('keys', 'edge', 'flash'):
        shutil.rmtree(os.path.join(HERE, sub), ignore_errors=True)
    cut = module(REG, 'cut-keys')
    run(cut)                                    # the regular's own rule: a sheet's first figure sets its scale
    spec['size'] = same_size(cut, spec, reg)    # and then the sheet is held to the regular's keys (THE SAME SIZE, above)
    with open(os.path.join(HERE, 'keys.json'), 'w') as f:
        json.dump(spec, f, indent=1); f.write('\n')
    for name in PASSES:
        if os.path.exists(os.path.join(REG, name + '.py')):
            run(module(REG, name))
    part = json.load(open(os.path.join(REG, 'part.json')))
    regular = part['part']
    part['part'] = NAME
    part['size']['pick'] = (f"The regular's own size, read from assets-src/{regular}/part.json and never typed here (the lead's ruling of "
                            f"Dec 5, 2026, 4:20 AM MT: the same keys and the same size; a tougher tier gets no larger body). There: " + part['size']['pick'])
    for i, look in enumerate(part['looks']):
        # the regular's own form, in the tougher tier's picture; the order of the row's words is kept, the picture after the form
        row = {}
        for k, v in look.items():
            row[k] = v
            if k == 'form':
                row['picture'] = picture()
        part['looks'][i] = row
    for frame in part['frames']:
        frame.pop('from', None)
    with open(os.path.join(HERE, 'part.json'), 'w') as f:
        json.dump(part, f, indent=2); f.write('\n')
    derive = module(REG, 'derive')
    derive.HERE, derive.PART, derive.PX_PER_L = HERE, part, part['size']['px'] / part['size']['L']
    derive.main()
    marks_path = os.path.join(HERE, 'marks.json')
    marks = json.load(open(marks_path))
    marks['made_by'] = ['make.py'] + [f'assets-src/{regular}/{n}.py' for n in ('cut-keys',) + tuple(p for p in PASSES if os.path.exists(os.path.join(REG, p + '.py'))) + ('derive',)]
    with open(marks_path, 'w') as f:
        json.dump(marks, f, indent=1); f.write('\n')
    os.makedirs(os.path.join(HERE, 'baked'), exist_ok=True)     # bake.py --again reads the folder, on a first make too
    sys.exit(gates(own, part, regular))


def gates(own, part, regular):
    mine = sorted(n[:-4] for n in os.listdir(os.path.join(HERE, 'keys')) if n.endswith('.png'))
    theirs = sorted(n[:-4] for n in os.listdir(os.path.join(REG, 'keys')) if n.endswith('.png'))
    if mine != theirs:
        raise SystemExit(f'the keys are not the regular\'s, name for name: {sorted(set(mine) ^ set(theirs))}')
    path = kept(TOOL, '.py')
    spec = importlib.util.spec_from_file_location('tougher_check', path)
    tool = importlib.util.module_from_spec(spec); spec.loader.exec_module(tool)
    floor = kept(own['floor'], '.png')
    within = own['heightWithin']
    out = {'made_by': 'make.py, on the keys of keys/ at their cut size',
           'tool': TOOL, 'plan': PLAN, 'floor': own['floor'], 'regular': f'assets-src/{regular}',
           'lines': {'pairGreyPct': tool.PAIR_PASS_PCT, 'floorSepPct': tool.FLOOR_PASS_PCT, 'heightWithin': within},
           'keys': {}}
    bad = 0
    for name in mine:
        a, b = os.path.join(REG, 'keys', name + '.png'), os.path.join(HERE, 'keys', name + '.png')
        r1, m1 = tool.load_cutout(a)
        r2, m2 = tool.load_cutout(b)
        got = tool.evaluate(r1, m1, r2, m2, floor)
        (rw, rh), (tw, th) = paint(a), paint(b)
        tall = th / rh - 1
        ok = got['verdict'] == 'PASS' and abs(tall) <= within
        bad += not ok
        out['keys'][name] = {'pairGreyPct': got['pair_grey_pct'], 'floorSepPct': got['floor_sep_pct'], 'outlineDiffPct': got['outline_diff_pct'],
                             'floorL': got['floor_L_median'], 'regularL': got['first_L_mean'], 'tougherL': got['tougher_L_mean'],
                             'regularPx': [rw, rh], 'tougherPx': [tw, th], 'taller': round(tall, 4),
                             'regularSha256': sha(a), 'sha256': sha(b), 'passes': bool(ok)}
        print(f'{name:11s} pair {got["pair_grey_pct"]:5.1f}  floor {got["floor_sep_pct"]:5.1f}  outline {got["outline_diff_pct"]:5.1f}  '
              f'{rw}x{rh} -> {tw}x{th} ({100 * tall:+.1f} percent tall)  {"PASS" if ok else "FAIL"}')
    with open(os.path.join(HERE, 'gates.json'), 'w') as f:
        json.dump(out, f, indent=1); f.write('\n')
    print(f'{NAME}: {len(mine)} keys, {bad} fail (pair at least {tool.PAIR_PASS_PCT}, floor at least {tool.FLOOR_PASS_PCT}, as tall as the regular\'s key within {within})')
    return 1 if bad else 0


if __name__ == '__main__':
    main()
