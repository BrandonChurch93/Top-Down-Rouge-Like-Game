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
  4. runs the regular's own colour pass on the keys where it has one (quarrel.py, danger.py: the Siege Sapper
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
Written again for the Siege Sapper by the bodies builder (row O1426). What this body brings, and how it is held:
  - THE KEYS ON WHICH NO BODY STANDS. He dies at his own strike (game-plan/ENEMIES-behaviours.md, the card
    `Lit Fuse, Sapper`): on the keys of the strike behind its first and on the keys of the recovery there are smoke,
    hoops and shards, and no body. The lead's ruling of Dec 14, 2026, 3:15 AM MT (bod298a): the plan's first gate is
    asked of every key on which the body stands and of no other; the judge and its line are not moved; such keys
    are listed neither in the test nor in this form's files. So this script lists none and judges as it always did:
    it measures EVERY key by the plan's tool and writes every figure into gates.json. On such a key the tool's word
    stands there as the tool gave it. WHERE it is under the first gate's line (smoke beside nearly the same smoke
    may be), `passes` is false there and the run ends with 1. WHICH keys are not asked the first gate is told in ONE
    place, by the game's own word: tests/world/bodies/tougher-painted.test.ts, which prints each by its name;
    RECIPE.md carries them. A PICK of the bodies builder: for the GATES this script reads no card.
  - THE FIT OF A SHEET (same_size). The lead's ruling of Dec 14, 2026, 4:13 AM MT (bod299a (3) and (4)), in my words:
    a sheet's one factor is fitted from the keys on which the body stands and from no other; which keys those are
    this script reads from the game's own word, the word the test reads (no_body_keys, below: src/data, the two
    sentences of the body's own card), with no list here and none in this form's files; it prints by name each key
    it leaves out of a fit and why, and RECIPE.md carries them; a sheet on which no key shows a body keeps the fit
    over all its keys, and the script says so by name. Why: on the strike's sheet one key shows the body and two
    show smoke, the middle value of the three is a key of smoke, and the smoke set the size of the body.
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
# THE GAME'S OWN WORD of a body that leaves no body (no_body_keys, below): the data's files as the game reads them
# (src/data/index.ts), the set of the behaviours' cards (src/world/bodies/plan.ts, bodyOfPlan), the two sentences of a
# card (tests/world/bodies/tougher-painted.test.ts reads the same two), and the two sets of a look they speak of.
DATA = 'src/data'
BEHAVIOURS = 'behaviours'
DIES_AT = re.compile(r'\bSelf dies at S(\d+)\b')
NO_BODY_LEFT = 'no body left to hit or push'
STRIKE_SET, RECOVERY_SET = 'strike', 'recovery'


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


def data(name):
    return json.load(open(os.path.join(ROOT, DATA, name + '.json')))


def no_body_keys():
    """THE KEYS ON WHICH NO BODY STANDS, each with the data's own words that say so: no key and no body is listed here.
    The road is bodyOfPlan's (src/world/bodies/plan.ts): the look id of the regular's part -> the catalogue's row (its
    shown name and its land) -> the roster's body of that name in that land (its Behaviour, the role) -> the attack
    cards of the set `behaviours` written for that role (`<attack>, <role>`, never `<attack>, elite <role>`) -> each
    card's own fields. Only a card that says BOTH (its Strike names the still at which the body dies, its Recovery says
    no body is left) gives such keys, and they are the keys of the look's set `strike` behind that still and the keys
    of its set `recovery`. A look the data does not hold stops the run: nothing is guessed."""
    look = json.load(open(os.path.join(REG, 'part.json')))['looks'][0]
    item = next((g['items'][look['look']] for g in data('catalogue')['groups'].values() if look['look'] in g['items']), None)
    land = item and next((l for l in data('rosters')['lands'] if l['code'] == item.get('Land', {}).get('raw')), None)
    body = land and next((b for b in land['bodies'] if b['name'] == item.get('Shown name', {}).get('raw')), None)
    role = body and body['fields'].get('Behaviour', {}).get('raw')
    if not role:
        raise SystemExit(f'{DATA} holds no roster body with a role for the look {look["look"]}: the keys on which no body stands cannot be read')
    headings = [c['card'] for c in data('attack-cards')['cards'] if c['set'] == BEHAVIOURS]
    cards = {c['heading']: c['fields'] for c in data('enemy-cards')['cards']}
    gone = {}
    for heading in (h for h in headings if h.endswith(f', {role}') and not h.endswith(f', elite {role}')):
        fields = cards.get(heading, {})
        said = DIES_AT.search(fields.get('Strike', {}).get('raw', ''))
        if not said or NO_BODY_LEFT not in fields.get('Recovery', {}).get('raw', ''):
            continue
        for key in look['sets'].get(STRIKE_SET, [])[int(said.group(1)):]:      # the stills of a set are its keys in their order
            gone[key] = f'{heading}, Strike: `{said.group(0)}`'
        for key in look['sets'].get(RECOVERY_SET, []):
            gone[key] = f'{heading}, Recovery: `{NO_BODY_LEFT}`'
    return gone


def same_size(cut, spec, reg, gone):
    """THE SAME SIZE. The regular's cut-keys.py scales a sheet by its first figure alone (asked as a copy of the
    approved lunge, its length the measure). On a sheet the tool has drawn again that one figure is drawn again
    too, its rear leg a little in or out, and the whole sheet grows or shrinks with it: measured on the first cut
    of round 1, every sheet's keys stood 2 to 5 percent larger than the regular's. The ruling is `the same size`
    and `a tougher tier gets no larger body`, so each sheet is cut a second time with ONE factor still (a body
    never changes its scale between the keys of a sheet): the first figure's factor divided by the sheet's `fit`,
    the middle value, over the sheet's keys, of the square root of (this key's painted pixels / the regular's
    key's). No pose is touched and no key is scaled by itself. What was measured is written into keys.json.
    WHICH KEYS (the lead, Dec 14, 2026, 4:13 AM MT, bod299a (3) and (4)): the keys on which the body stands and no
    other; `gone` (no_body_keys) names the others, each printed here by its name as it is left out; a sheet on which
    no key shows a body keeps the fit over all its keys, printed by its name."""
    first = json.load(open(os.path.join(HERE, 'keys', 'index.json')))
    out = {'rule': 'a sheet is cut by the regular\'s cut-keys.py with ONE factor: its first figure\'s (the regular\'s rule) divided by `fit`, '
                   'the middle value, over the sheet\'s keys on which the body stands (over all its keys where none shows a body; which '
                   'those are is the game\'s own word, read by make.py), of sqrt(painted pixels of this key / of the regular\'s key of the '
                   'same name), both measured on the first cut (alpha over 24). Made by make.py, never typed.', 'sheets': {}}
    index = {}
    for mine, names in spec['sheets'].items():
        keys = [n for n in names if n not in ('cal', 'unused')]
        stood = [n for n in keys if n not in gone]
        fit = float(np.median([np.sqrt(area(os.path.join(HERE, 'keys', n + '.png')) / area(os.path.join(REG, 'keys', n + '.png'))) for n in stood or keys]))
        if not stood:
            print(f'{mine}: no key of this sheet shows a body: it KEEPS the fit over all its keys ({", ".join(keys)}), {fit:.5f}')
        for n in (keys if stood else []):
            if n in gone:
                print(f'{mine}: {n} is LEFT OUT of the sheet\'s fit, no body stands on this key ({gone[n]}); the fit {fit:.5f} is taken from {", ".join(stood)}')
        tmp = tempfile.mkdtemp()
        try:
            measure = next(k for k in ('lengthPx', 'heightPx') if k in spec['reference'])    # the regular's own measure of its first figure, by its name
            one = {**spec, 'sheets': {mine: names}, 'reference': {**spec['reference'], measure: spec['reference'][measure] / fit}}
            one.pop('size', None)
            with open(os.path.join(tmp, 'keys.json'), 'w') as f:
                json.dump(one, f)
            os.symlink(os.path.join(HERE, 'original'), os.path.join(tmp, 'original'))
            cut.HERE = tmp
            try:
                cut.main()
            except SystemExit as e:
                if e.code:
                    raise
            got = json.load(open(os.path.join(tmp, 'keys', 'index.json')))['keys']
            for n in keys:
                shutil.copyfile(os.path.join(tmp, 'keys', n + '.png'), os.path.join(HERE, 'keys', n + '.png'))
                index[n] = got[n]
            out['sheets'][mine] = {'firstFigureFactor': first['keys'][keys[0]]['factor'], 'fit': round(fit, 5), 'factor': got[keys[0]]['factor']}
        finally:
            cut.HERE = HERE
            shutil.rmtree(tmp, ignore_errors=True)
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
    spec['size'] = same_size(cut, spec, reg, no_body_keys())    # and then the sheet is held to the regular's keys (THE SAME SIZE, above)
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
