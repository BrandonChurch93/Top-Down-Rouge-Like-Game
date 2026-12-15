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
Written again for the Rookery Gargoyle by the bodies builder (row O1426; the lead's bod324a (5) and bod325a (6), Dec 14,
2026). What this body brings, and how it is held (cut_by and bar, below; A PICK of the bodies builder):
  - THE MEASURE IS A PICTURE'S WIDTH. This regular's cut-keys.py reads its measure twice: `lengthPx` of keys.json, and
    the width of the paint of passed-in/<reference.key>-crop-alpha.png in the folder it cuts in, and it STOPS where the
    two are not one whole number (assets-src/body-la1-rookery-gargoyle/cut-keys.py l.81 to l.85). This folder's
    keys.json names the tougher form's approved figure (the test asks it: tests/world/bodies/tougher-painted.ts l.288)
    and holds no such picture, and the second cut asks a measure divided by the sheet's fit, which is no whole number.
    So BOTH cuts run the regular's cutter, untouched, in a temp folder that holds this folder's original/ (a link), the
    keys.json of that cut and THE MEASURE BAR: a strip of whole opaque pixels made by bar(), as wide as the measure of
    that cut and named as the cutter looks for it. The first cut's bar is as wide as the regular's `lengthPx`; a sheet's
    second bar is the whole pixel nearest `lengthPx` / fit (that whole number is written into keys.json, `size`, as
    `measurePx`). What the rounding costs: at most half a pixel of the measure, on every key of the sheet alike.
    No file of the regular is turned and no picture is written into this folder for it.
  - THE SCALE FIGURE BY THE SHEET'S NAME. The sheet of the wingbeats holds no `cal`; the regular's keys.json names its
    scale figure by the sheet's name (`calAt`; cut-keys.py l.99). main() carries each such row to the name of this
    form's take of that sheet (own.json, `sheets`).
  - A FILL (own.json, `fills`; the lead's ruling of Dec 15, 2026, 3:13 AM MT, bod330a (3); floor reader 9's words of
    Dec 15, 2026, 3:44 AM and 3:56 AM MT; said here in my words and not quoted). On the fourth figure of the take of
    the wingbeats the regular's cutter does not find the body (0.797 under its line of 0.80, and that line is not
    moved). So that key is cut from the figure at its own place on ANOTHER take of the same sheet, where the cutter
    finds the body: own.json names the key, that take and the regular's sheet, and why. as_cut() gives the cutter its
    own word of it: on its sheet's take the key's place reads `unused`, and the other take is a row of its own on
    which that key alone is named, with the sheet's scale figure (`calAt`). That take is cut ONCE, by the regular's
    own measure, with NO FIT (same_size): one key is no sheet to fit, and no measure is bent to close what own.json
    names as open. The key stays out of its sheet's fit: the fit is taken from the keys the cutter is asked on that
    take. This folder's keys.json keeps the regular's rows, a take for a sheet, as the test asks them
    (tests/world/bodies/tougher-painted.ts, the case of the takes own.json keeps); what the fill was cut by stands in
    its `size`, `fills`, made by this script. A form whose own.json carries no `fills` is made as it always was.
  - A KEY THAT KEEPS ITS FIRST CUT (own.json, `keeps`) and A KEY LAID A SECOND TIME (own.json, `again`): the lead's
    rulings of Dec 15, 2026, 4:41 AM and 5:02 AM MT (bod331a (1), bod332a) and floor reader 9's words of 4:46 AM and
    5:04 AM MT, said here in my words and not quoted. Each fills a key whose own figure, cut with its sheet, does not
    hold a gate, out of what the takes in hand hold; a scratch probe printed each at all three gates before it was
    written into own.json; no line of a gate is moved, and gates() measures such a key as it measures every key.
    `keeps`: the key keeps the FIRST cut of its own figure, the one by the regular's own measure with no fit; the
    sheet's second cut is asked with that key's place read `unused`, so the first cut's picture stays where it lies.
    `again`: the key is ANOTHER key of its sheet, laid a second time: after the sheet's two cuts that key's picture
    is copied to this key's name, and its row of the index with it.
    THE SHEET'S FIT IS MOVED BY NEITHER (same_size): it is taken, as it always was, over every figure of the take on
    which the body stands, as the first cut has it; a figure is a figure of its take whether or not the cut of it
    that the sheet's factor gives is the one shown. So the sisters of such a key are cut as they were. What was done
    stands in keys.json, `size`, `keeps` and `again`, made by this script. A form whose own.json carries neither word
    is made as it always was.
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
# THE MEASURE of this regular's scale figure, by the name its cutter reads (assets-src/body-la1-rookery-gargoyle/
# cut-keys.py l.84), and the rows of a measure bar: the cutter counts a column of the bar where more than one row is
# painted (cut-keys.py l.82), so the bar has the fewest rows that count.
MEASURE = 'lengthPx'
BAR_ROWS = 2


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


def bar(folder, key, width):
    """THE MEASURE BAR of a cut (the head of this file: THE MEASURE IS A PICTURE'S WIDTH): a strip of opaque pixels,
    `width` wide and BAR_ROWS high, under the name the regular's cutter reads its measure from. It is a measure and no
    picture of any body; it lies in a temp folder alone and goes with it."""
    os.makedirs(os.path.join(folder, 'passed-in'))
    Image.new('RGBA', (width, BAR_ROWS), (0, 0, 0, 255)).save(os.path.join(folder, 'passed-in', key + '-crop-alpha.png'))


def cut_by(cut, spec, measure_px):
    """The regular's cutter, untouched, run on `spec` in a temp folder: this folder's original/ (a link), the keys.json
    of this cut with the measure `measure_px`, and the measure bar of that width. The keys it cuts are copied into
    keys/ here; its index is returned. A cut that ends in a fault stops the run with the cutter's own lines."""
    tmp = tempfile.mkdtemp()
    try:
        one = {**spec, 'reference': {**spec['reference'], MEASURE: measure_px}}
        one.pop('size', None)
        with open(os.path.join(tmp, 'keys.json'), 'w') as f:
            json.dump(one, f)
        os.symlink(os.path.join(HERE, 'original'), os.path.join(tmp, 'original'))
        bar(tmp, one['reference']['key'], measure_px)
        cut.HERE = tmp
        try:
            cut.main()
        except SystemExit as e:
            if e.code:
                raise
        got = json.load(open(os.path.join(tmp, 'keys', 'index.json')))
        os.makedirs(os.path.join(HERE, 'keys'), exist_ok=True)
        for n in got['keys']:
            shutil.copyfile(os.path.join(tmp, 'keys', n + '.png'), os.path.join(HERE, 'keys', n + '.png'))
        return got
    finally:
        cut.HERE = HERE
        shutil.rmtree(tmp, ignore_errors=True)


def as_cut(spec, own):
    """THE SHEETS AS THE CUTTER IS ASKED THEM (the head of this file: A FILL). `spec` holds the regular's rows under this
    form's takes. A filled key reads `unused` at its place on its sheet's take; the take it is filled from is a row of
    its own: the regular's row of that sheet with every name but `cal` and the keys filled from that take read
    `unused`, and the sheet's scale figure (`calAt`) carried to it. Returns that spec and, by key, the take the key is
    cut from. What own.json may not say stops the run here, before anything is written. A form without `fills` gets
    `spec` back as it is."""
    fills = own.get('fills', {})
    if not fills:
        return spec, {}
    of_take = {}
    for key, fill in fills.items():
        take, of = fill['take'], fill['of']
        if of not in own['sheets'] or key not in spec['sheets'][own['sheets'][of]]:
            raise SystemExit(f'own.json fills {key} from a take of {of}: the regular has no such sheet with that key')
        if take in spec['sheets']:
            raise SystemExit(f'own.json fills {key} from {take}, the take `sheets` names for a sheet: that is no fill')
        if of_take.setdefault(take, of) != of:
            raise SystemExit(f'own.json fills from {take} as a take of two sheets ({of_take[take]} and {of})')
        if not os.path.exists(os.path.join(HERE, 'original', take)):
            raise SystemExit(f'own.json names original/{take}, which is not here')
    sheets = {mine: ['unused' if n in fills else n for n in names] for mine, names in spec['sheets'].items()}
    cal_at = dict(spec['calAt'])
    for take, of in of_take.items():
        mine = own['sheets'][of]
        sheets[take] = [n if n == 'cal' or fills.get(n, {}).get('take') == take else 'unused' for n in spec['sheets'][mine]]
        if mine in cal_at:
            cal_at[take] = cal_at[mine]
    return {**spec, 'sheets': sheets, 'calAt': cal_at}, {key: fill['take'] for key, fill in fills.items()}


def kept_and_laid(spec, own):
    """THE KEYS THAT KEEP THEIR FIRST CUT and THE KEYS LAID A SECOND TIME (the head of this file), as own.json names
    them. `spec` holds the regular's rows under this form's takes. Returns, by key, the take of its sheet (`keeps`)
    and, by key, the other key (`again`). What own.json may not say stops the run here, before anything is written:
    a key is filled ONE way; a kept key is a key of the regular's sheet own.json names with it; a sheet keeps a key it
    cuts a second time; the two keys of `again` are two keys of ONE sheet, and the one laid again is cut from its own
    figure with its sheet. A form with neither word gets two empty rows back."""
    fills, keeps, again = own.get('fills', {}), own.get('keeps', {}), own.get('again', {})
    kept, laid = {}, {}
    for key, row in keeps.items():
        mine = own['sheets'].get(row['of'])
        if mine is None or key not in spec['sheets'][mine]:
            raise SystemExit(f'own.json keeps {key} of {row["of"]}: the regular has no such sheet with that key')
        if key in fills or key in again:
            raise SystemExit(f'own.json names {key} in `keeps` and in `fills` or `again`: a key is filled one way')
        kept[key] = mine
    for mine, names in spec['sheets'].items():
        twice = [n for n in names if n not in ('cal', 'unused') and n not in fills and n not in kept]
        if not twice and any(n in kept for n in names):
            raise SystemExit(f'own.json keeps every key of {mine}: a sheet with no key cut a second time has no factor of its own')
    for key, row in again.items():
        other = row['key']
        mine = next((s for s, names in spec['sheets'].items() if key in names and key not in ('cal', 'unused')), None)
        if mine is None or other not in spec['sheets'][mine] or other in ('cal', 'unused', key):
            raise SystemExit(f'own.json lays {other} a second time as {key}: they are not two keys of one sheet of the regular')
        if key in fills or other in fills or other in keeps or other in again:
            raise SystemExit(f'own.json lays {other} a second time as {key}: a key is filled one way, and the key laid again is cut from its own figure with its sheet')
        laid[key] = other
    return kept, laid


def same_size(cut, spec, first, gone, filled, kept, laid):
    """THE SAME SIZE. The regular's cut-keys.py scales a sheet by its scale figure alone (asked as the approved pose,
    its width the measure). On a sheet the tool has drawn again that one figure is drawn again too, a wing or the
    tail a little in or out, and the whole sheet grows or shrinks with it (measured on the Siege Sapper's first cut
    of round 1: every sheet's keys stood 2 to 5 percent larger than the regular's; of this body NOT MEASURED at this
    writing). The ruling is `the same size` and `a tougher tier gets no larger body`, so each sheet is cut a second
    time with ONE factor still (a body never changes its scale between the keys of a sheet): the measure divided by
    the sheet's `fit`, the middle value, over the sheet's keys, of the square root of (this key's painted pixels /
    the regular's key's), taken to the nearest whole pixel (the head of this file). No pose is touched and no key is
    scaled by itself. What was measured is written into keys.json.
    WHICH KEYS (the lead, Dec 14, 2026, 4:13 AM MT, bod299a (3) and (4)): the keys on which the body stands and no
    other; `gone` (no_body_keys) names the others, each printed here by its name as it is left out; a sheet on which
    no key shows a body keeps the fit over all its keys, printed by its name.
    A FILL (the head of this file; `filled`, by key the take it is cut from; `spec` is the cutter's own, as_cut): a take
    of fills is NOT cut a second time. Its first cut, by the regular's own measure, stands, printed by its name; it has
    no row in `sheets` and no fit, and what it was cut by is written by its key into `fills`.
    A KEY THAT KEEPS ITS FIRST CUT and A KEY LAID A SECOND TIME (the head of this file; `kept`, by key the take of its
    sheet; `laid`, by key the other key; kept_and_laid): the sheet's fit is taken as it always was, the first cut of
    every figure in it. The second cut of a sheet is asked with a kept key's place read `unused`: the first cut's
    picture of that key stays in keys/, its row of the index is the first cut's, and what it was cut by is written by
    its key into `keeps`. When every sheet is cut, a key of `laid` gets the other key's picture and its row of the
    index, written by its key into `again`. Each is printed by its name."""
    out = {'rule': 'a sheet is cut by the regular\'s cut-keys.py with ONE factor: its scale figure made as wide as `measurePx`, the whole pixel '
                   'nearest the regular\'s measure (keys.json, `reference`) divided by `fit`, the middle value, over the sheet\'s keys on which '
                   'the body stands (over all its keys where none shows a body; which those are is the game\'s own word, read by make.py), of '
                   'sqrt(painted pixels of this key / of the regular\'s key of the same name), both measured on the first cut (alpha over 24). '
                   '`firstFigureFactor` is the sheet\'s factor of the first cut, by the regular\'s measure itself. Made by make.py, never typed.',
           'sheets': {}}
    if filled:
        out['fillRule'] = ('a key of `fills` is cut from the figure at its own place on ANOTHER take of its sheet than the one its row of `sheets` '
                           '(the regular\'s rows) stands under: own.json, `fills`, says which take and why. That take is cut ONCE by the regular\'s '
                           'cut-keys.py, its scale figure made as wide as the regular\'s own measure (`measurePx`), with NO fit: `firstFigureFactor` '
                           'is that take\'s factor of that cut and `factor` the key\'s own in keys/index.json, and they are one number. The key '
                           'stays out of its sheet\'s fit. Made by make.py, never typed.')
        out['fills'] = {}
    if kept:
        out['keepRule'] = ('a key of `keeps` keeps the FIRST cut of its own figure on its sheet\'s take: the cut by the regular\'s own measure '
                           '(`measurePx`) with NO fit, while the other keys of the sheet are cut a second time by the sheet\'s ONE factor: own.json, '
                           '`keeps`, says which key and why. `firstFigureFactor` is the sheet\'s factor of the first cut and `factor` the key\'s own in '
                           'keys/index.json, and they are one number. The sheet\'s fit is taken with the key, as the first cut has it. Made by make.py, '
                           'never typed.')
        out['keeps'] = {}
    if laid:
        out['againRule'] = ('a key of `again` is ANOTHER key of its sheet laid a second time: own.json, `again`, says which key and why. Its picture '
                            'in keys/ is that key\'s, byte for byte, and its row of keys/index.json is that key\'s row. The sheet\'s fit is taken with '
                            'the key\'s own figure, as the first cut has it. Made by make.py, never typed.')
        out['again'] = {}
    index = {}
    for mine, names in spec['sheets'].items():
        keys = [n for n in names if n not in ('cal', 'unused')]
        if mine in filled.values():
            for n in keys:
                index[n] = first['keys'][n]
                out['fills'][n] = {'take': mine, 'measurePx': spec['reference'][MEASURE], 'firstFigureFactor': first['sheets'][mine]['factor'], 'factor': first['keys'][n]['factor']}
                print(f'{mine}: {n} is FILLED from this take: it is cut ONCE, by the regular\'s own measure {spec["reference"][MEASURE]} px, with no fit; its factor {first["keys"][n]["factor"]}')
            continue
        stood = [n for n in keys if n not in gone]
        fit = float(np.median([np.sqrt(area(os.path.join(HERE, 'keys', n + '.png')) / area(os.path.join(REG, 'keys', n + '.png'))) for n in stood or keys]))
        if not stood:
            print(f'{mine}: no key of this sheet shows a body: it KEEPS the fit over all its keys ({", ".join(keys)}), {fit:.5f}')
        for n in (keys if stood else []):
            if n in gone:
                print(f'{mine}: {n} is LEFT OUT of the sheet\'s fit, no body stands on this key ({gone[n]}); the fit {fit:.5f} is taken from {", ".join(stood)}')
        measure_px = int(round(spec['reference'][MEASURE] / fit))
        first_factor = first['sheets'][mine]['factor']
        again = cut_by(cut, {**spec, 'sheets': {mine: ['unused' if n in kept else n for n in names]}}, measure_px)   # a kept key's first cut stays in keys/
        got = again['keys']
        twice = [n for n in keys if n not in kept]
        for n in twice:
            index[n] = got[n]
        for n in (k for k in keys if k in kept):
            index[n] = first['keys'][n]
            out['keeps'][n] = {'take': mine, 'measurePx': spec['reference'][MEASURE], 'firstFigureFactor': first_factor, 'factor': first['keys'][n]['factor']}
            print(f'{mine}: {n} KEEPS its first cut, by the regular\'s own measure {spec["reference"][MEASURE]} px, with no fit; its factor {first["keys"][n]["factor"]}, '
                  f'the sheet\'s {got[twice[0]]["factor"]}; it stood in the sheet\'s fit {fit:.5f}')
        first['sheets'][mine] = again['sheets'][mine]          # the index says the cut that stands: the sheet's factor of the second cut
        out['sheets'][mine] = {'firstFigureFactor': first['keys'][keys[0]]['factor'], 'fit': round(fit, 5), 'measurePx': measure_px, 'factor': got[twice[0]]['factor']}
    for key, other in laid.items():
        shutil.copyfile(os.path.join(HERE, 'keys', other + '.png'), os.path.join(HERE, 'keys', key + '.png'))
        index[key] = dict(index[other])
        out['again'][key] = {'key': other}
        print(f'{key} is {other} LAID A SECOND TIME: keys/{other}.png is copied to keys/{key}.png, and its row of the index with it')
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
    spec['calAt'] = {own['sheets'][s]: at for s, at in reg.get('calAt', {}).items()}    # the scale figure of a sheet that holds no cal, by this form's take of that sheet
    for s in spec['sheets']:
        if not os.path.exists(os.path.join(HERE, 'original', s)):
            raise SystemExit(f'own.json names original/{s}, which is not here')
    if 'quarrel' in spec:
        spec['quarrel'] = {**reg['quarrel'], 'putBack': own['putBack']}
    asked, filled = as_cut(spec, own)       # THE FILLS: the sheets as the cutter is asked them; keys.json keeps the regular's rows
    kept, laid = kept_and_laid(spec, own)   # THE KEYS THAT KEEP THEIR FIRST CUT and THE KEYS LAID A SECOND TIME, held before anything is written
    with open(os.path.join(HERE, 'keys.json'), 'w') as f:
        json.dump(spec, f, indent=1); f.write('\n')
    for sub in ('keys', 'edge', 'flash'):
        shutil.rmtree(os.path.join(HERE, sub), ignore_errors=True)
    cut = module(REG, 'cut-keys')
    first = cut_by(cut, asked, reg['reference'][MEASURE])    # the regular's own rule: a sheet's scale figure sets its scale
    spec['size'] = same_size(cut, asked, first, no_body_keys(), filled, kept, laid)  # and then the sheet is held to the regular's keys (THE SAME SIZE, above)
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
