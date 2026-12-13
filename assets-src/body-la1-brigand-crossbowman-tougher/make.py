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
  3. cuts every key with the regular's own cut-keys.py;
  4. runs the regular's own colour pass on the keys where it has one (quarrel.py: the quarrel's crimson measured
     on every key, put back from the approved figure on the keys own.json names; danger.py: no danger colour);
  5. writes part.json: the regular's, with this part's name, the regular's own form and the tougher tier's
     picture, read by its name out of the door's own file (src/world/sheets/levels.ts) and never typed here;
  6. runs the regular's own derive.py on this folder: edge/, flash/, marks.json, each frame's `from`;
  7. THE GATES, on every key at its cut size, into gates.json, and stops with 1 where one does not hold:
       the same keys: the key names are the regular's, name for name;
       the same size: the key's paint is as tall as the regular's key within own.json's `heightWithin`;
       the plan's two gates by the plan's own tool (read out of the tree by git, its own lines): the key against
       the regular's key of the same name, and against the land's approved floor picture.
"""
import hashlib, importlib.util, json, os, re, shutil, subprocess, sys, tempfile
import numpy as np
from PIL import Image


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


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
    return subprocess.run(['git', '-C', ROOT, 'show', f'HEAD:{path}'], check=True, capture_output=True).stdout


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


# PICK (the mapper's row O1626; the knight's painter's, Dec 9, 2026): THE PALE BANDS ARE LEFT. The tougher Crossbowman's
# bone-white bands at the knees and the boot cuffs read as stripes at the game's size (one thing reads as another).
# The function below does not paint them down: the approved figure wears them (passed-in/EN7-4-cut.png: the same
# bone-white fringe at the knees and the boot cuffs as at the cloak's edge and the tunic's hem), and RECIPE.md l.53 says
# why the third round asked `the trim as broad and as bright` (18 of 23 keys fell under the plan's first gate with less
# of it). The plan's line: game-plan/BALANCE-feel.md l.220, `Enemy body edge and contact shadow`. TO UNDO: on Brandon's
# look, the bands painted down to the cloth's trim tone by this script, on ONE sheet first.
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
    for s in spec['sheets']:
        if not os.path.exists(os.path.join(HERE, 'original', s)):
            raise SystemExit(f'own.json names original/{s}, which is not here')
    if 'quarrel' in spec:
        spec['quarrel'] = {**reg['quarrel'], 'putBack': own['putBack']}
    with open(os.path.join(HERE, 'keys.json'), 'w') as f:
        json.dump(spec, f, indent=1); f.write('\n')
    for sub in ('keys', 'edge', 'flash'):
        _removes_nothing(os.path.join(HERE, sub), ignore_errors=True)
    run(module(REG, 'cut-keys'))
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
