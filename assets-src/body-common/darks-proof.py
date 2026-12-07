#!/usr/bin/env python3
"""THE TOUGHER CROSSBOWMAN'S DARKS LIFTED AT TWO STRENGTHS BESIDE TODAY: ONE SHEET OF A CURE, NOTHING BUILT (the lead's
row of Dec 6, 2026, 5:20 PM MT, on the sheet of the tougher form in the real level, listed as a mild fault: "one sheet
of a cure, the darks of the tougher form lifted at two strengths beside today, on the palest and the darkest floor of
land 1, the computer and the upright phone at true size and 300 percent, and say how the tougher part is made").

  python3 assets-src/body-common/darks-proof.py --stage regular|today|third|twothirds     one stage of stills
  python3 assets-src/body-common/darks-proof.py --sheet                                   the sheet and the record

A stage: the palest and the darkest place of each shown window's still of land 1's painted floor are cut (the
Ogre-Knight's look-proof.py, places; out/work/bodies/FLOOR-PAINTED.json: node src/world/bodies/dev/still.mjs --seed
<seed> --floor painted), and the bodies' dev page draws the body alone, living, at tick 0, by the game's own line
(src/world/bodies/dev/darks-still.mjs: the tougher form is a further picture of its regular and is laid as the level
lays it), on flat black and flat white with no shadow (for the measure) and with its shadow on both places.
`regular` is the plain form's part, `today` the tougher form's as it lies; `third` and `twothirds` are the tougher
form's with its darks lifted toward the plain form's middle tone by darks-trial.py (a trial's sources under out/, packed by the sheets' own packer; nothing
under assets-src/, public/ or src/ is written by a stage).

THE PLAN'S TWO GATES OF THE TOUGHER TIER (game-plan/ENEMIES-rosters.md, `Tougher tier from level 6`) are measured anew
on every key of each stage, by the plan's own tool (research/round6/tools/tougher_check.py, read out of the repo
by its path at the main this tree stands on, with land 1's approved floor picture; neither is checked out), against
the plain form's key of the same name: a lift that brings a key under a gate is said on the sheet.
The script stops where two stages set side by side are one picture (differ.py). No size is typed: the windows' px
a L are the stills' own; SHARES, ZOOM and CLEAR are the trial's and the sheet's own.
"""
import importlib.util, json, os, shutil, subprocess, sys, urllib.parse
from PIL import Image, ImageDraw, ImageFont
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import sheet as S   # noqa: E402
import differ       # noqa: E402


def load(folder, name):
    spec = importlib.util.spec_from_file_location(name.replace('-', '_'), os.path.join(HERE, '..', folder, name + '.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


look = load('body-la1-ogre-knight', 'look-proof')
trial = load('body-common', 'darks-trial')
TOUGHER, REGULAR = 'body-la1-brigand-crossbowman-tougher', 'body-la1-brigand-crossbowman'
OUT = 'out/work/bodies'
KEPT = 'darks'
SHOWN = ('phoneUpright', 'wide')
NAMES = {'phoneUpright': 'upright phone', 'wide': 'computer'}
# The two strengths: a PICK of the trial (the row names two strengths and no measure): a third and two thirds of the way
# from each dark pixel to THE PLAIN FORM'S MIDDLE TONE (the median L* of the plain form's key of the same name). The first
# trial lifted toward the tougher key's own middle (darker by far): too little to be seen; its record is FIRST.
FIRST = 'darks-own-middle.json'
SHARES = {'third': 1 / 3, 'twothirds': 2 / 3}
STAGES = (('regular', 'the plain form'), ('today', 'the tougher form today'), ('third', 'its darks lifted a third of the way'), ('twothirds', 'its darks lifted two thirds of the way'))
ZOOM = look.ZOOM
CLEAR = 0.15        # clear floor beside the widest key's reach, in L: the sheet's own layout
REPO = 'BrandonChurch93/Top-Down-Rouge-Like-Game'
GROUND, WORDS, GAP, PAD, LABEL = (22, 22, 24), (232, 228, 216), 4, 16, 18
PROOF = os.path.join(HERE, 'proof')
STEM = "Dusk Knight - The tougher Crossbowman's darks lifted at two strengths beside today and the plain form, a cure's sheet and nothing built"
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line "
          "before Brandon's word in writing.")
# What a fresh eye sees, written after the look at the sheet at its full size (the painter's word, no measure).
EYE = "WHAT A FRESH EYE SEES (the painter's word after a look at this sheet at its full size, Dec 6, 2026, 7:29 PM MT; no measure, by the kinds of kit/FAULTS.md): AT 100 PERCENT, on both floors and in both windows, the three tougher figures read as one and the same: a black body under pale trims; the lift is not seen at the game's size. AT 3 TIMES the lift is seen as a greyer cloth: at a third the folds of the cloak and the bend of the rear leg begin to part, at two thirds the hood, the arm and the legs are four shapes, and the body turns from black to charcoal. TODAY'S FORM is not a fault of a kind by this sheet: its shape is carried by the pale trims and the dark edge on the palest and on the darkest floor alike; what a fresh eye would fault is that the cloth between the trims is one flat black (flat or plastic material), at 3 times and not at 100 percent. THE COST is the plan's own: the tougher form is told from the plain by its darkness, and both strengths put keys under the pair gate. THE PAINTER'S PICK: NO LIFT BY SCRIPT; today's form stays. Should Brandon want the cloth to show its folds, that is asked of the takes (a paler trim-work or a lit fold inside the cloak, the darks as dark), not of a recolour."


def stop(why):
    sys.exit(f'STOPPED, no sheet written: {why}')


def stage(which):
    if which not in dict(STAGES):
        sys.exit(f'darks-proof: --stage is one of {[s for s, _ in STAGES]}')
    part = REGULAR if which == 'regular' else TOUGHER
    floor_stills = {st['window']: st for st in json.load(open(os.path.join(ROOT, look.STILLS)))['stills']}
    out = os.path.join(ROOT, OUT)
    floors_at = f'{KEPT}-floors'
    shutil.rmtree(os.path.join(out, floors_at), ignore_errors=True)
    os.makedirs(os.path.join(out, floors_at))
    folder = os.path.join(ROOT, 'assets-src', TOUGHER)   # one cell for all four stages: the tougher part's reach (the plain form's canvas is the same)
    spec, index, size = (json.load(open(os.path.join(folder, f))) for f in ('keys.json', 'keys/index.json', 'part.json'))
    foot_x = spec['canvas']['footX']
    reach = max(max(foot_x - b['box'][0], b['box'][0] + b['box'][2] - foot_x) for b in index['keys'].values())
    cell_l = 2 * (reach * size['size']['L'] / size['size']['px'] + CLEAR)
    room = max(cell_l, 2 * size['size']['L'])
    floors, found_at = {}, {}
    for w in SHOWN:
        st = floor_stills[w]
        still = Image.open(os.path.join(ROOT, st['file'])).convert('RGB')
        side = int(np.ceil(room * st['pxPerL'])) + 1
        found, _ = look.places(still, side, st['pxPerL'])
        floors[w], found_at[w] = {}, {}
        for place, (lum, x, y) in found.items():
            file = f'{OUT}/{floors_at}/{w}-{place}.png'
            still.crop((x, y, x + side, y + side)).save(os.path.join(ROOT, file))
            floors[w][place] = {'file': file}
            found_at[w][place] = {'atPx': [x, y], 'sidePx': side, 'luminance': lum}
    json.dump(floors, open(os.path.join(out, floors_at, 'floors.json'), 'w'), indent=1)
    seed = json.load(open(os.path.join(ROOT, look.STILLS)))['seed']
    lifted, src = None, []
    if which in SHARES:
        to = f'{OUT}/{KEPT}-src-{which}'
        run = subprocess.run([sys.executable, os.path.join(HERE, 'darks-trial.py'), '--part', TOUGHER, '--share', repr(SHARES[which]), '--toward', REGULAR, '--out', to], cwd=ROOT, capture_output=True, text=True)
        sys.stdout.write(run.stdout)
        if run.returncode != 0:
            sys.exit(f'STOPPED: darks-trial.py failed:\n{run.stderr[-1500:]}')
        lifted, src = json.load(open(os.path.join(ROOT, to + '.json'))), ['--src', to]
    kept = os.path.join(out, KEPT, which)
    run = subprocess.run(['node', 'src/world/bodies/dev/darks-still.mjs', '--seed', str(seed), '--windows', ','.join(SHOWN), '--floors', f'{OUT}/{floors_at}', '--part', part,
                          '--out', f'{OUT}/{KEPT}/{which}', *src], cwd=ROOT, capture_output=True, text=True)
    sys.stdout.write('\n'.join(l for l in run.stdout.splitlines() if l.startswith('bodies darks')) + '\n')
    if run.returncode != 0:
        sys.exit(f'STOPPED: darks-still.mjs failed:\n{run.stderr[-1500:]}')
    made = json.load(open(os.path.join(kept, 'STILLS.json')))['stills']
    n = len(made)
    for st in made:   # a floor's cut is laid about the still's middle: it must cover the still
        side = found_at[st['window']]['palest']['sidePx']
        if st['width'] > side or st['height'] > side:
            sys.exit(f"STOPPED: the still {st['file']} ({st['width']}x{st['height']}) is wider than the floor's cut ({side} px)")
    json.dump({'part': part, 'share': SHARES.get(which), 'lifted': lifted, 'floors': found_at, 'cellL': cell_l, 'tree': S.tree()}, open(os.path.join(kept, 'STAGE.json'), 'w'), indent=1)
    print(f'KEPT {n} stills of the stage `{which}` under {OUT}/{KEPT}/{which}/')


def read_stage(which):
    d = os.path.join(ROOT, OUT, KEPT, which)
    if not os.path.isfile(os.path.join(d, 'STAGE.json')):
        stop(f'the stage `{which}` is not made (darks-proof.py --stage {which})')
    made, said = json.load(open(os.path.join(d, 'STILLS.json'))), json.load(open(os.path.join(d, 'STAGE.json')))
    by = {(st['window'], st['ground']): dict(st, path=os.path.join(d, os.path.basename(st['file']))) for st in made['stills']}
    return by, said


def body_of(by, w):
    """The body's own opaque pixels in a window: where its still on flat black and its still on flat white are one colour
    (to differ.SEEN of 255 on a channel): what lies there is the body's paint and nothing of the ground."""
    black, white = (np.asarray(Image.open(by[(w, g)]['path']).convert('RGB'), dtype=np.int16) for g in ('black', 'white'))
    return np.abs(black - white).max(axis=2) <= differ.SEEN


def lightness(st, mask):
    """Of the body's opaque pixels on the flat black still, as drawn: the mean and the median L*, and the L* its darkest tenth lies under."""
    l = trial.to_lab(np.asarray(Image.open(st['path']).convert('RGB'), float) / 255)[..., 0][mask]
    return {'meanL': round(float(l.mean()), 2), 'medianL': round(float(np.median(l)), 2), 'tenthL': round(float(np.percentile(l, 10)), 2)}


def fetched(path, main):
    """A file of the repo at `main`, read by its path with no pack (the lead's rule of the disk, Dec 6, 12:32 PM MT), kept under out/."""
    to = os.path.join(ROOT, OUT, KEPT, 'read', main[:8] + '-' + os.path.basename(path).replace(' ', '_'))
    if not os.path.isfile(to):
        os.makedirs(os.path.dirname(to), exist_ok=True)
        r = subprocess.run(['gh', 'api', '-H', 'Accept: application/vnd.github.raw', f'repos/{REPO}/contents/{urllib.parse.quote(path)}?ref={main}'], capture_output=True)
        if r.returncode != 0 or not r.stdout:
            stop(f'{path} could not be read at {main[:8]}: {r.stderr.decode()[-300:]}')
        open(to, 'wb').write(r.stdout)
    return to


def gates(stages):
    """The plan's two gates on every key of the tougher form as it lies and of each lift, against the plain form's key."""
    main = subprocess.run(['git', 'merge-base', 'HEAD', 'origin/main'], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    record = json.load(open(os.path.join(ROOT, 'assets-src', TOUGHER, 'gates.json')))
    own = json.load(open(os.path.join(ROOT, 'assets-src', TOUGHER, 'own.json')))
    spec = importlib.util.spec_from_file_location('tougher_check', fetched(record['tool'], main))
    tool = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(tool)
    floor = fetched(own['floor'], main)
    out = {'tool': record['tool'], 'floor': own['floor'], 'readAt': main, 'lines': {'pairGreyPct': tool.PAIR_PASS_PCT, 'floorSepPct': tool.FLOOR_PASS_PCT}, 'stages': {}}
    names = sorted(n[:-4] for n in os.listdir(os.path.join(ROOT, 'assets-src', REGULAR, 'keys')) if n.endswith('.png'))
    for which in ('today', *SHARES):
        keys = os.path.join(ROOT, 'assets-src', TOUGHER, 'keys') if which == 'today' else os.path.join(ROOT, f'{OUT}/{KEPT}-src-{which}-keys')
        rows = {}
        for name in names:
            r1, m1 = tool.load_cutout(os.path.join(ROOT, 'assets-src', REGULAR, 'keys', name + '.png'))
            r2, m2 = tool.load_cutout(os.path.join(keys, name + '.png'))
            got = tool.evaluate(r1, m1, r2, m2, floor)
            rows[name] = {'pairGreyPct': got['pair_grey_pct'], 'floorSepPct': got['floor_sep_pct'], 'passes': got['verdict'] == 'PASS'}
        pair, sep = [r['pairGreyPct'] for r in rows.values()], [r['floorSepPct'] for r in rows.values()]
        out['stages'][which] = {'keys': rows, 'pairGreyPct': [min(pair), max(pair)], 'floorSepPct': [min(sep), max(sep)], 'under': sorted(n for n, r in rows.items() if not r['passes'])}
    held = {n: k['pairGreyPct'] for n, k in record['keys'].items()}
    mine = {n: k['pairGreyPct'] for n, k in out['stages']['today']['keys'].items()}
    out['todayAgreesWithThePartsRecord'] = all(abs(held[n] - mine[n]) < 0.05 for n in held)
    return out


def sheet():
    stages = {which: read_stage(which) for which, _ in STAGES}
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM[:60]):
            os.remove(os.path.join(PROOF, f))
    font, bold = ImageFont.load_default(size=13), ImageFont.load_default(size=16)
    facts = {'made': 'assets-src/body-common/darks-proof.py --sheet', 'seed': json.load(open(os.path.join(ROOT, look.STILLS)))['seed'], 'zoom': ZOOM, 'shares': SHARES,
             'stages': {which: said for which, (_, said) in stages.items()}, 'windows': {}}
    rows = []
    for w in SHOWN:
        # The stills of two parts are not of one size (each is its own body's room): every stage is cut about ITS BODY'S
        # GROUND POINT (the still's `place`), by the widest reach of the four bodies from it and as much clear floor as
        # every still holds beyond that reach, so that the four cuts are of one size and each body stands at one place.
        masks = {which: body_of(stages[which][0], w) for which, _ in STAGES}
        at = {which: (round(stages[which][0][(w, 'black')]['place']['x']), round(stages[which][0][(w, 'black')]['place']['y'])) for which, _ in STAGES}
        left = right = up = down = 0
        for which, m in masks.items():
            xs, ys = np.where(m.any(axis=0))[0], np.where(m.any(axis=1))[0]
            left, right = max(left, at[which][0] - int(xs.min())), max(right, int(xs.max()) + 1 - at[which][0])
            up, down = max(up, at[which][1] - int(ys.min())), max(down, int(ys.max()) + 1 - at[which][1])
        room = lambda which: (at[which][0] - left, masks[which].shape[1] - at[which][0] - right, at[which][1] - up, masks[which].shape[0] - at[which][1] - down)
        clear = [min(room(which)[i] for which, _ in STAGES) for i in range(4)]
        if min(clear) < 0:
            stop(f'{w}: a still does not hold the widest body\'s reach about its ground point ({clear})')
        box = {which: (at[which][0] - left - clear[0], at[which][1] - up - clear[2], at[which][0] + right + clear[1], at[which][1] + down + clear[3]) for which, _ in STAGES}
        st0 = stages['today'][0][(w, 'black')]
        facts['windows'][w] = {'pxPerL': st0['pxPerL'], 'zoom': st0['zoom'], 'frames': {which: stages[which][0][(w, 'black')]['frames'] for which, _ in STAGES},
                               'body': {which: lightness(stages[which][0][(w, 'black')], masks[which]) for which, _ in STAGES}, 'differ': []}
        for floor in ('palest', 'darkest'):
            cuts = {which: Image.open(stages[which][0][(w, floor)]['path']).convert('RGB').crop(box[which]) for which, _ in STAGES}
            for a, b in (('regular', 'today'), ('today', 'third'), ('third', 'twothirds')):
                differ.must_differ(cuts[a], cuts[b], f'{w}, {floor}: {a} and {b}')
                facts['windows'][w]['differ'].append({'floor': floor, 'of': [a, b], 'differPx': differ.measure(cuts[a], cuts[b])[0]})
            cells = [(cuts[which], name) for which, name in STAGES] + [(cuts[which].resize((cuts[which].width * ZOOM, cuts[which].height * ZOOM), Image.NEAREST), f'{name}, each pixel {ZOOM} times') for which, name in STAGES]
            probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
            widths = [max(im.width, int(probe.textlength(t, font=font)) + 6) for im, t in cells]
            row = Image.new('RGB', (sum(widths) + GAP * (len(cells) - 1), max(im.height for im, _ in cells) + LABEL), GROUND)
            draw, x = ImageDraw.Draw(row), 0
            for (im, t), width in zip(cells, widths):
                draw.text((x + 2, 1), t, font=font, fill=WORDS)
                row.paste(im, (x, LABEL))
                x += width + GAP
            rows.append((f"{NAMES[w]}, {st0['pxPerL']:.2f} px a L, the {floor} place of the floor: at 100 percent, then each pixel {ZOOM} times", row))
    body = Image.new('RGB', (max(r.width for _, r in rows) + 2 * PAD, sum(r.height + LABEL + GAP + 4 for _, r in rows) + 2 * PAD), GROUND)
    draw, y = ImageDraw.Draw(body), PAD
    for word, r in rows:
        draw.text((PAD, y), word, font=bold, fill=WORDS)
        body.paste(r, (PAD, y + LABEL + 4))
        y += r.height + LABEL + GAP + 4
    g = gates(stages)
    facts['gates'] = g
    lift = {which: stages[which][1]['lifted'] for which in SHARES}
    def gate_line(which):
        s = g['stages'][which]
        return f"pair {s['pairGreyPct'][0]:.1f} to {s['pairGreyPct'][1]:.1f}, floor {s['floorSepPct'][0]:.1f} to {s['floorSepPct'][1]:.1f}" + (f", UNDER A GATE: {', '.join(s['under'])}" if s['under'] else ', no key under a gate')
    first = json.load(open(os.path.join(PROOF, FIRST)))
    fg, fb = first['gates']['stages'], first['windows']['phoneUpright']['body']
    first_line = ("THE FIRST TRIAL (kept in proof/" + FIRST + "): the darks lifted toward the tougher key's OWN middle tone: too little to be seen (the body's mean L* on the upright phone "
                  + ', '.join(f"{fb[w]['meanL']:.1f}" for w in ('today', *SHARES)) + " for today, a third, two thirds), and already "
                  + ', '.join(f"{len(fg[w]['under'])} keys under a gate at {dict(STAGES)[w].split('lifted ')[1]}" for w in SHARES) + '.')
    seen = lambda w: '; '.join(f"{name} {facts['windows'][w]['body'][which]['meanL']:.1f} (its darkest tenth under {facts['windows'][w]['body'][which]['tenthL']:.1f})" for which, name in STAGES)
    words = [
        f"THE BODY ALONE, living, at tick 0, as the game's own line lays it (the bodies' page; the tougher form as the level lays it from the tougher tier on), at the game's size: the upright phone {facts['windows']['phoneUpright']['pxPerL']:.2f} and the computer {facts['windows']['wide']['pxPerL']:.2f} px a L at the view {facts['windows']['wide']['zoom']} of a level of land 1; seed {facts['seed']}. Left to right: the plain form (the first part's picture), the tougher form as it lies today, and the tougher form with its darks lifted a third and two thirds of the way.",
        "HOW THE TOUGHER PART IS MADE (the knight painter's folder, its RECIPE.md and make.py; read, not changed): BY TAKES, not by a recolour: the plain form's own sheets were painted again figure for figure in the approved tougher figure's colours (EN7-4) by gpt_image_2_6_flare (18 takes made, 7 kept), then cut, coloured, edged and baked by the plain form's own scripts. Its darks are as dark as the approved figure's (STATED by that RECIPE).",
        "THE LIFT is a recolour BY SCRIPT of the keys as they lie, a trial under out/ and nothing built (darks-trial.py): on each key every pixel darker than THE PLAIN FORM'S MIDDLE TONE (the median L* of the plain form's key of the same name) is moved toward it by the share; hue, chroma, the lights and THE DARK EDGE are not touched. " + ' '.join(f"{dict(STAGES)[w].capitalize()}: the keys' mean L* {lift[w]['meanLBefore']} to {lift[w]['meanLAfter']}." for w in SHARES),
        f"MEASURED on the stills on flat black, the mean L* of the body's own opaque pixels as drawn (its dark edge among them). Upright phone: {seen('phoneUpright')}. Computer: {seen('wide')}.",
        f"THE PLAN'S TWO GATES OF THE TOUGHER TIER on all {len(g['stages']['today']['keys'])} keys against the plain form's (the plan's own tool; the lines: pair at least {g['lines']['pairGreyPct']}, floor at least {g['lines']['floorSepPct']}): today {gate_line('today')}; a third {gate_line('third')}; two thirds {gate_line('twothirds')}." + ('' if g['todayAgreesWithThePartsRecord'] else " TODAY'S FIGURES DO NOT AGREE WITH THE PART'S OWN RECORD (gates.json)."),
        first_line,
        EYE or 'WHAT A FRESH EYE SEES: not yet looked at.',
        "THE SHEET'S FLOOR is land 1's painted floor as the game draws it: the palest and the darkest place of each window's still of it.",
        STATUS,
    ]
    out = S.legend(body, "THE TOUGHER CROSSBOWMAN'S DARKS LIFTED AT TWO STRENGTHS BESIDE TODAY AND THE PLAIN FORM: a cure's sheet, nothing built", words)
    file = f"{STEM}, upright phone and computer, {S.main_of()} - {out.width}x{out.height}.jpg"
    size = S.write(out, os.path.join(PROOF, file))
    facts['sheet'] = {'file': file, 'bytes': size}
    facts['eye'] = EYE
    json.dump(facts, open(os.path.join(PROOF, 'darks.json'), 'w'), indent=1)
    print(f'WRITTEN {file} ({size} bytes)')
    print('MEASURED gates:', json.dumps({w: {k: v for k, v in s.items() if k != 'keys'} for w, s in g['stages'].items()}))
    print('MEASURED bodies:', json.dumps({w: f['body'] for w, f in facts['windows'].items()}))


if __name__ == '__main__':
    if '--stage' in sys.argv:
        stage(sys.argv[sys.argv.index('--stage') + 1])
    elif '--sheet' in sys.argv:
        sheet()
