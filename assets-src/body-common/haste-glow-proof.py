#!/usr/bin/env python3
"""THE HASTE OF THE RALLYING ROAR ON A GUARD: a sheet of a WORKING look, shown, not approved; nothing built.

The lead's pr289 of Dec 13, 2026, 4:59 AM MT: "R142s condition stands: a sheet first, a hasted guard beside an elite with
its gold rim and a plain guard, a soft glow that breathes, not a crisp line. BODIES BUILDER: that sheet needs no word of
the contract and may be made NOW by a script; a WORKING look, shown, not approved." The plan: game-plan/ENEMIES-bosses.md
l.502, "Every guard it passes takes a pale gold rim glow (an on-body buff cue, to be drawn; never the danger colour)";
game-plan/LEAD-RULINGS.md l.415, LR328 (3), "Glow and light sit on a thing or a body, never on the bare floor".

  node src/world/bodies/dev/haste-glow-still.mjs --seed <seed> --floors <folder of floors.json>
  python3 assets-src/body-common/haste-glow-proof.py

NOTHING HERE IS BUILT: the glow is a lever of the bodies' dev page (src/world/bodies/dev/dev.ts, outlineStill, a body's
`glow`); the plain guard and the elite with its rim are the game's own painters.

WHAT THE SCRIPT MEASURES AND STOPS ON:
- every still is the one the page wrote, and every floor cut the one the page laid (by their sums);
- the stills of one floor of one window are of one size at one place;
- THE GLOW ALONE: a still with it set against the same still without it. The pixels it changes, the weight of the change
  (the sum of the change over the pixels and the three colours), the changed pixels outside the hasted guard's own side
  (the plain guard and the elite must be one picture with and without it), and the changed pixels that lie in the danger
  colour's window of the plan's body test (game-plan/GAME-PLAN-settings.md l.121, read out of its own sentence);
- SOFT, NOT CRISP: on flat black and flat white a thing's cover is read at every pixel (1 less the mean of white less
  black); the glow's strength is the cover it adds to the plain guard, the rim's the cover it adds to the elite with its
  rim held back; each is averaged over the pixels at each whole pixel of distance from the body, outward. Reported: that
  profile, its steepest fall in one pixel, and how far it reaches. The test holds the glow's fall under the rim's.
It judges no look and calls none finished (the lead's b5): the eye's own list of faults is read from
assets-src/body-common/haste-glow-faults.txt where it stands, by the kinds of kit/FAULTS.md, no number.
"""
import hashlib, importlib.util, json, os, re, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import sheet as S  # noqa: E402


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


P = module('painted_proof', '../body-ice/painted-proof.py')
OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'haste-glow')
PROOF = os.path.join(HERE, 'proof')
RECORD = os.path.join(PROOF, 'haste-glow.json')
SOURCES = ['src/world/bodies/dev/haste-glow-still.mjs', 'assets-src/body-common/haste-glow-proof.py']
STEM = "Dusk Knight - WORKING PICTURE NOT APPROVED - The Rallying Roar's haste on a guard, a soft glow two ways (nothing built)"
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
PLAN = 'game-plan/GAME-PLAN-settings.md'
SENTENCE = r'CIELAB dE76 is under (\d+(?:\.\d+)?) \(strictly less\) from the default core stroke `#([0-9A-Fa-f]{6})` or fill `#([0-9A-Fa-f]{6})`'
FLOORS = ['palest', 'darkest']
WAYS = ['narrow', 'wide']
BREATHS = ['lowest', 'middle', 'highest']
ZOOM = 2        # the sheet's own: the enlarged rows, whole pixels; at 3 the wide window's file came to 3,120,512 bytes, over the limit of sheet.py
ROOM = 8        # the sheet's own: the floor shown round the three bodies, in px of the still
SEEN = 1 / 255  # the script's own: a strength under one step of a colour's 255 is not seen
NOT_SHOWN = [
    "a hasted guard that also holds the banner's glow (game-plan/ENEMIES-bosses.md l.502: \"Other buffs (the banner's glow) are separate and both apply\")",
    'the Gargoyle Hound and the Ogre-Knight as guards (src/sim/boss/warlord.ts l.107 to l.115): the Boar Raider alone stands here',
    'the breath in motion: a still shows three ticks of one breath',
    "the guard's walk: the body stands at the first frame of its walk in every still, the breath alone moves",
]
NOT_BUILT = ("a lever of the bodies' dev page (src/world/bodies/dev/dev.ts, outlineStill, a body's `glow`); the game's painters lay no glow, and the page is no part "
             "of the built game (vite.config.ts names no input; no file of src/ outside a dev folder reads a dev folder: tests/world/bodies/haste-glow.test.ts)")


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def still(s):
    path = os.path.join(ROOT, s['file'])
    if sha(path) != s['sha256']:
        sys.exit(f"STOPPED, no sheet written: {s['file']} is not the still the page wrote")
    return Image.open(path).convert('RGB')


def lab(rgb):
    """sRGB (an array of ... x 3, 0 to 255) to CIELAB under D65, as the plan's script converts it (research/round6/tools/danger_check.py, to_lab)."""
    c = np.asarray(rgb, dtype=np.float64) / 255
    lin = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    xyz = lin @ np.array([[0.4124, 0.2126, 0.0193], [0.3576, 0.7152, 0.1192], [0.1805, 0.0722, 0.9505]]) / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], axis=-1)


def hexed(rgb):
    return f'#{rgb:06X}'


def cover(black, white):
    """How much of each pixel a thing covers, 0 to 1: the same thing on flat black and on flat white."""
    return 1 - (np.asarray(white, dtype=np.float64) - np.asarray(black, dtype=np.float64)).mean(axis=2) / 255


def soft(added, body):
    """The strength a thing adds, averaged over the pixels at each whole pixel of distance outward from the body; its steepest fall in one pixel; its reach."""
    far = ndimage.distance_transform_edt(~body)
    profile = []
    d = 1
    while True:
        ring = (far > d - 1) & (far <= d)
        if not ring.any() or added[ring].max() < SEEN:
            break
        profile.append(float(added[ring].mean()))
        d += 1
    steps = [a - b for a, b in zip(profile, profile[1:] + [0.0])]
    return {'profile': [round(v, 4) for v in profile], 'steepest': round(max(steps), 4) if steps else 0.0, 'reachPx': len(profile)}


def centred(im, width):
    out = Image.new('RGB', (max(width, im.width), im.height), S.BAND)
    out.paste(im, ((out.width - im.width) // 2, 0))
    return out


def main():
    path = os.path.join(OUT, 'HASTE-GLOW.json')
    if not os.path.exists(path):
        sys.exit('STOPPED: no stills: node src/world/bodies/dev/haste-glow-still.mjs --seed <seed> --floors <folder>')
    ride = json.load(open(path))
    if list(ride['glow']['ways']) != WAYS or [s['word'] for s in ride['breath']['shown']] != BREATHS:
        sys.exit(f"STOPPED: the stills are of the ways {list(ride['glow']['ways'])} and the ticks {[s['word'] for s in ride['breath']['shown']]}, the sheet's are {WAYS} and {BREATHS}")
    if sha(os.path.join(ROOT, ride['floors']['file'])) != ride['floors']['sha256']:
        sys.exit(f"STOPPED, no sheet written: {ride['floors']['file']} is not the file the page read")
    found = re.search(SENTENCE, open(os.path.join(ROOT, PLAN), encoding='utf-8').read())
    if not found:
        sys.exit(f'STOPPED: {PLAN} holds no sentence of the body test')
    under_de, danger = float(found.group(1)), {'stroke': found.group(2), 'fill': found.group(3)}
    danger_lab = [lab([[int(h[i:i + 2], 16) for i in (0, 2, 4)]])[0] for h in danger.values()]
    os.makedirs(PROOF, exist_ok=True)
    G, B = ride['glow'], ride['breath']
    glow_de = [float(np.linalg.norm(lab([[(G['rgb'] >> 16) & 255, (G['rgb'] >> 8) & 255, G['rgb'] & 255]])[0] - d)) for d in danger_lab]
    windows, cuts, blocks, shown_all = {}, {}, {}, {}
    for name, w in ride['windows'].items():
        alone = {(s['who'], s['ground']): still(s) for s in w['alone']}
        covers = {who: cover(alone[(who, 'black')], alone[(who, 'white')]) for who in {k[0] for k in alone}}
        plain, bare = covers['guard-plain'], covers['elite-norim']
        measured = {'rim': soft(np.clip(covers['elite-rim'] - bare, 0, 1), bare > 0)}
        for way in WAYS:
            if covers[f'guard-{way}'].shape != plain.shape:
                sys.exit(f'STOPPED, no sheet written: {name}: the guard with the {way} glow and the plain guard are not of one size')
            measured[way] = soft(np.clip(covers[f'guard-{way}'] - plain, 0, 1), plain > 0)
        by = {(s['floor'], s['way'], s['breath']): s for s in w['stills']}
        places, shown = {}, {}
        for floor in FLOORS:
            none = by.get((floor, 'none', 'none'))
            if none is None:
                sys.exit(f'STOPPED, no sheet written: {name}, {floor}: the still without a glow is missing')
            if sha(os.path.join(ROOT, none['floorFile'])) != none['floorSha256']:
                sys.exit(f"STOPPED, no sheet written: {none['floorFile']} is not the cut the page laid")
            cuts[f'{name}/{floor}'] = none['floorSha256']
            base = np.asarray(still(none), dtype=np.int16)
            floor_im = Image.open(os.path.join(ROOT, none['floorFile'])).convert('RGB')
            fx, fy = (floor_im.width - none['width']) // 2, (floor_im.height - none['height']) // 2   # the page lays the floor about the still's middle
            ground = np.asarray(floor_im.crop((fx, fy, fx + none['width'], fy + none['height'])), dtype=np.int16)
            drawn = (base != ground).any(axis=2)
            if drawn.all() or not drawn.any():
                sys.exit(f'STOPPED, no sheet written: {name}, {floor}: the floor under the still is not the floor it stands on')
            lo, hi = w['itsSidePx']
            for way in WAYS:
                for breath in BREATHS:
                    s = by.get((floor, way, breath))
                    if s is None:
                        sys.exit(f'STOPPED, no sheet written: {name}, {floor}, {way}, {breath}: a still is missing')
                    if (s['width'], s['height'], s['place']) != (none['width'], none['height'], none['place']):
                        sys.exit(f'STOPPED, no sheet written: {name}, {floor}, {way}, {breath}: not of one size at one place with the still without a glow')
                    im = np.asarray(still(s), dtype=np.int16)
                    change = np.abs(im - base)
                    mask = change.any(axis=2)
                    if not mask.any():
                        sys.exit(f'STOPPED, no sheet written: {name}, {floor}, {way}, {breath}: the glow changes no pixel')
                    labs = lab(im[mask])
                    inside = np.zeros(len(labs), dtype=bool)
                    for d in danger_lab:
                        inside |= np.linalg.norm(labs - d, axis=1) < under_de
                    places[f'{floor}/{way}/{breath}'] = {
                        'sha256': s['sha256'], 'glowPx': int(mask.sum()), 'weight': int(change.sum()),
                        'outsideItsSide': int(mask[:, :lo].sum() + mask[:, hi:].sum()), 'inDangerWindow': int(inside.sum()),
                    }
                    drawn |= mask
            ys, xs = np.where(drawn)
            shown[floor] = (max(0, int(xs.min()) - ROOM), max(0, int(ys.min()) - ROOM), min(none['width'], int(xs.max()) + 1 + ROOM), min(none['height'], int(ys.max()) + 1 + ROOM))
        windows[name] = {'width': w['width'], 'height': w['height'], 'pxPerL': w['pxPerL'], 'zoom': w['zoom'], 'soft': measured, 'places': places}
        shown_all[name] = shown

        # THE WINDOW'S BLOCK OF THE SHEET
        cam = {'pxPerL': w['pxPerL'], 'zoom': w['zoom'], 'basePxPerL': w['pxPerL'] * w['zoom']}
        wide_px = max(b[2] - b[0] for b in shown.values()) * ZOOM
        rows = [P.label(f"{S.WINDOWS.get(name, name).upper()} {w['width']}x{w['height']}, {S.scale([cam])}. IN EACH PICTURE, FROM THE LEFT: a plain guard; the same guard HASTED, with the glow; "
                        f"the same body's elite with its gold rim (the game's own). Each row: the three ticks of one breath at 100 percent, then the lowest and the highest at {ZOOM}00 percent.", width=2 * wide_px)]
        for way in WAYS:
            for floor in FLOORS:
                ims = {b: still(by[(floor, way, b)]).crop(shown[floor]) for b in BREATHS}
                reach = G['ways'][way]['reachPx']
                rows.append(P.label(f"{way.upper()}: the glow reaches {reach} device px past the body's dark edge ({G['ways'][way]['rimWidths']} widths of the rim). The {floor} place of the floor.", width=2 * wide_px))
                rows.append(P.beside([P.under([P.label(f'{b}, 100 percent', size=P.SMALL - 2), ims[b]], gap=4) for b in BREATHS]))
                rows.append(P.beside([P.under([P.label(f'{b}, {ZOOM}00 percent', size=P.SMALL - 2), centred(P.big(ims[b], ZOOM), wide_px)], gap=4) for b in ('lowest', 'highest')]))
        flat = [(f'the guard, the {way} glow at its highest', alone[(f'guard-{way}', 'black')]) for way in WAYS] + [('the elite, its rim', alone[('elite-rim', 'black')])]
        rows.append(P.label(f"ON FLAT BLACK, {ZOOM}00 percent, each alone, without its shadow (a measure's stills; the game draws no black ground):", width=2 * wide_px))
        rows.append(P.beside([P.under([P.label(text, size=P.SMALL - 2), P.big(im, ZOOM)], gap=4) for text, im in flat]))
        blocks[name] = P.under(rows)

    def per(way, key, fmt='{:.2f}'):
        v = [windows[n]['soft'][way][key] for n in windows]
        return fmt.format(min(v)) if max(v) - min(v) < 5e-3 else fmt.format(min(v)) + ' to ' + fmt.format(max(v))

    outside = sum(p['outsideItsSide'] for w in windows.values() for p in w['places'].values())
    in_window = sum(p['inDangerWindow'] for w in windows.values() for p in w['places'].values())
    count = sum(len(w['places']) for w in windows.values())
    said = [
        f"THE GLOW'S COLOUR {hexed(G['rgb'])}: the rim's gold {hexed(G['goldRgb'])} (elite_rim_gold_rgb) and the plan's warm pale {hexed(G['paleRgb'])} (veteran_ring_light_rgb), {G['share']:.2f} of the way from the first "
        f"to the second (the sheet's own pick). MEASURED, NEVER THE DANGER COLOUR: it stands {glow_de[0]:.0f} from the danger's stroke #{danger['stroke']} and {glow_de[1]:.0f} from its fill #{danger['fill']} "
        f"(CIELAB dE76; the plan's window is under {under_de:g}: {PLAN} l.121); of the pixels the glow changes in {count} stills, {in_window} lie in that window.",
        f"HOW IT IS MADE (not built): the body's own white shape, the shape the elite's rim is made of, laid under the body {G['steps']} times round in each of {G['rounds']} rounds of growing reach, "
        f"{G['shapesAGuard']} shapes a guard, each at a low strength: no blur, no filter. The elite's rim is {ride['rim']['goldPx']} px of gold and {ride['rim']['darkPx']} px of dark, in device px in every window.",
        f"TWO WAYS OFFERED (the sheet's own picks): NARROW reaches {G['ways']['narrow']['reachPx']} device px past the body's dark edge, WIDE {G['ways']['wide']['reachPx']}. "
        "LR328 (3), game-plan/LEAD-RULINGS.md l.415: \"Glow and light sit on a thing or a body, never on the bare floor\": the eye judges how far each way lies on the floor round the body.",
        f"MEASURED, SOFT OR CRISP (the strength a thing adds, averaged at each whole pixel outward from the body, 0 to 1; over the four windows): the steepest fall in one pixel: the elite's rim {per('rim', 'steepest')}, "
        f"narrow {per('narrow', 'steepest')}, wide {per('wide', 'steepest')}; the reach in px: the rim {per('rim', 'reachPx', '{:.0f}')}, narrow {per('narrow', 'reachPx', '{:.0f}')}, wide {per('wide', 'reachPx', '{:.0f}')}.",
        f"IT BREATHES (the sheet's own picks): {B['breathsAHaste']} breaths in the haste's {B['hasteS']:g} s (warlord.roar_haste_s), one breath {B['periodTicks']:g} ticks; the strength goes between {B['low']:.2f} of the whole "
        f"and the whole. SHOWN: tick {', tick '.join(f'''{s['tick']:g} ({s['word']}, {s['share']:.2f})''' for s in B['shown'])}. MEASURED: {outside} px of the plain guard's and the elite's sides change with the glow.",
    ]
    faults_file = os.path.join(HERE, 'haste-glow-faults.txt')
    faults = [l.strip() for l in open(faults_file, encoding='utf-8').read().splitlines() if l.strip()] if os.path.exists(faults_file) else []
    main_of = S.main_of()
    lines = [
        "A WORKING LOOK, SHOWN, NOT APPROVED (the lead's pr289 of Dec 13, 2026; kit/REQUESTS.md l.158, R142: \"a hasted guard beside an elite with its gold rim and a plain guard, a soft glow that breathes and not a crisp line\"; "
        "game-plan/ENEMIES-bosses.md l.502: \"a pale gold rim glow (an on-body buff cue, to be drawn; never the danger colour)\").",
        f"WHO: the Boar Raider as a guard of the Warlord (the form the game gives a called helper), plain and hasted, and the Boar Raider elite with its gold rim, on land 1's painted floor as the game draws it "
        f"(seed {ride['seed']}, the run's first tick). ONE SHEET IN {len(blocks)} FILES, a window a file (no proof over 3 MB).",
        f"BUILT: the plain guard and the elite, the game's own painters. NOT BUILT: the glow, {NOT_BUILT}. The pack is this tree's own pictures ({main_of}).",
        *said,
        *[f'NOT SHOWN: {n}.' for n in NOT_SHOWN],
        *[f"A FRESH EYE (the painter's own list, no number; kinds of kit/FAULTS.md): {f}" for f in faults],
        f"Drawn by {ride['browser']}, {ride['drawing']}.",
        STATUS,
    ]
    for old in os.listdir(PROOF):
        if old.startswith(STEM):
            os.remove(os.path.join(PROOF, old))
    made = []
    for n, name in enumerate(blocks):
        w = windows[name]
        sheet = S.legend(blocks[name], f"WORKING PICTURE, NOT APPROVED. The Rallying Roar's haste on a guard: a soft pale gold glow that breathes, two ways, beside a plain guard and an elite with its gold rim. "
                         f"Nothing built. Part {n + 1} of {len(blocks)}: the {S.WINDOWS.get(name, name)} {w['width']}x{w['height']}.", lines)
        f = os.path.join(PROOF, f"{STEM}, part {n + 1} of {len(blocks)}, {S.WINDOWS.get(name, name)} at 100 and {ZOOM}00 percent, {main_of} - {sheet.width}x{sheet.height}.jpg")
        made.append((f, sheet, S.write(sheet, f, fine=True)))
    tree = S.tree()
    json.dump({
        'what': "the haste of the Rallying Roar on a guard, a working look on a sheet, nothing built (assets-src/body-common/haste-glow-proof.py)",
        'tree': tree, 'main': main_of, 'seed': ride['seed'], 'sources': {p: sha(os.path.join(ROOT, p)) for p in SOURCES},
        'floors': {**ride['floors'], 'cuts': cuts}, 'bodies': ride['bodies'], 'glow': G, 'rim': ride['rim'], 'breath': B,
        'danger': {'under': under_de, **danger}, 'glowFromDanger': {'stroke': round(glow_de[0], 2), 'fill': round(glow_de[1], 2)},
        'notShown': NOT_SHOWN, 'notBuilt': NOT_BUILT, 'faults': faults, 'windows': windows,
        'sheets': [os.path.basename(f) for f, _, _ in made],
    }, open(RECORD, 'w'), indent=2)
    for line in said:
        print(line)
    for f, sheet, size in made:
        print(f'{os.path.relpath(f, ROOT)}  {sheet.width}x{sheet.height}  {size} bytes')


if __name__ == '__main__':
    main()
