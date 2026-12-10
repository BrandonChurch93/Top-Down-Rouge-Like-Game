#!/usr/bin/env python3
"""THE BRIGAND CROSSBOWMAN AND THE WARHORN HERALD IN THE REAL LEVEL: the stand-in main showed beside the painted
body, each beside its approved key at the game's size.

The lead's word of Dec 5, 2026, 12:18 AM MT (both lines of src/world/bodies/index.ts) and the mapper's row O1183
("both bodies' lines and their keys seen in the game's painter").

  node src/world/bodies/dev/two-lines-still.mjs --seed <seed>
  python3 assets-src/body-common/two-lines-proof.py

The stills (two-lines-still.mjs): the real level the roster first sends each body in (the Crossbowman Level 2, the
Herald Level 4), land 1's painted floor and marks as the game draws them, the real rules riding the seed to the
first card such a body plays whole and well inside the view. Of that one body: some ticks before its tell (it walks, or is struck),
its tell's last tick with the painter OFF (the scene's stand-in: what main showed before the lines) and ON, its
strike's first tick, its recovery's middle tick.

WHAT THE SCRIPT MEASURES AND STOPS ON:
- each still is the file the ride wrote (sha256), of the window's size; the tell's two stills are of one tick;
- TWO STATES: the tell with the painter OFF and ON differ inside the place shown (the count is said), and no two of
  the four painted moments are one picture inside their places;
- the painter laid a key of the clip the rules' state names (the ride's own word, read here again);
- THE SIZE: the plan's drawn length of the body's class in px at the still's pixels a L; beside it how high the
  tell's key stands over its feet as cut, at the game's factor, and the same read back from the still (from the
  feet upward, the rows where the painter ON and OFF differ; a neighbour that stands into the band is read with
  it). The tell's pose is not the standing figure the plan's length measures (the Crossbowman aims low; over the
  Herald's soldier stands his banner);
- the approved key (the part's passed-in cut) is laid by this script at the same factor on land 1's painted floor
  at its palest place, as the game's own window drew that floor; it is NOT the game's drawing.

THE SHEETS: one a body; a row a window; the approved key, the stand-in, then the four moments at 100 percent; the
approved key and the four moments at 300 percent, a nearer place.
"""
import hashlib, importlib.util, json, os, sys
import numpy as np
from PIL import Image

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
# --ride <folder under out/work/bodies>: another ride's stills (the regular Battering Rammer's: `--ride rammer`)
RIDE = sys.argv[sys.argv.index('--ride') + 1] if '--ride' in sys.argv else 'twolines'
OUT = os.path.join(ROOT, 'out', 'work', 'bodies', RIDE)
FLOORS = os.path.join(ROOT, 'out', 'work', 'bodies', 'ice-floors-la1', 'floors.json')
PROOF = os.path.join(HERE, 'proof')
STEMS = {
    'twolines': ('Dusk Knight - The Brigand Crossbowman and the Warhorn Herald painted in the real level', 'two-lines-measures.json', 'the Brigand Crossbowman and the Warhorn Herald'),
    'rammer': ('Dusk Knight - The regular Battering Rammer painted in the real level', 'rammer-measures.json', 'the regular Battering Rammer'),
}
STEM, MEASURES, WHO = STEMS[RIDE]
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
ZOOM = 3
# the sheet's own, no number of the game: the place shown in L (wide, high), how far down it the body's feet stand,
# and how far to each side of the feet the top of the painted body is looked for, in L
PLACE_L = (2.0, 2.0)
FEET = 0.75
# the nearer place of the cells at ZOOM, in L (wide, high), and how far down it the feet stand
NEAR_L = (1.3, 1.7)
NEAR_FEET = 0.88
HEAD = 20   # px: the size of a row's own words
ASIDE_L = 0.3
GAP = 2
MOMENTS = [('walk', 'on'), ('tell', 'on'), ('strike', 'on'), ('recover', 'on')]
WORDS = {'walk': 'BEFORE ITS TELL', 'tell': "THE TELL's last tick", 'strike': "THE STRIKE's first tick", 'recover': "THE RECOVERY's middle tick"}
APPROVED = {
    'body-la1-brigand-crossbowman': ('passed-in/EN1-4-cut.png', 'EN1-4'),
    'body-la1-warhorn-herald': ('passed-in/EN2-1-cut.png', 'EN2-1'),
    'body-la1-battering-rammer': ('passed-in/EN2-2-crop-alpha.png', 'EN2-2'),
}
# A body's kin set beside it (the lead's word of Dec 5, 2026, 3:51 AM MT: "beside the giant Rammer"): the kin's part, the
# key of it laid, what the cell calls it. Laid by this script at the kin's own length, never by the game.
KIN = {
    'body-la1-battering-rammer': ('body-la1-giant-battering-rammer', 'keys/move-1.png', "THE GIANT BATTERING RAMMER's walk key move-1"),
}
# What a sheet says of its body beyond the measures: the tree it was made on, where that is not a main alone.
NOTES = {
    'body-la1-battering-rammer': ["THE TREE: his line of src/world/bodies/index.ts (PAINTED) on this builder's branch, and his frames packed on a LOCAL tree whose pipeline/art/held.json lets him go (the lead's word of Dec 5, 2026, 3:51 AM MT; the row is the sheets' builder's to take off): on main he is held back and a stand-in. His part is the giants' painter's (assets-src/body-la1-battering-rammer/), read here, nothing of it changed."],
}
# What of a body's card is not the bodies' painter's, where it is not the two's own line.
NOT_HIS = {
    'body-la1-battering-rammer': "The charge lane, its band and the dust at his feet are not this painter's (ENEMIES-behaviours.md l.209); the stand-ins round him are bodies with no line yet.",
}
# the kin's cell in L (wide, high) and how far down it its feet stand: the sheet's own, no number of the game
KIN_L = (2.0, 2.3)
KIN_FEET = 0.92


def still(s):
    path = os.path.join(ROOT, s['file'])
    data = open(path, 'rb').read()
    if hashlib.sha256(data).hexdigest() != s['sha256']:
        sys.exit(f"STOPPED, no sheet written: {s['file']} is not the still the ride wrote")
    im = Image.open(path).convert('RGB')
    if im.size != (s['width'], s['height']):
        sys.exit(f"STOPPED, no sheet written: {s['file']} is {im.size[0]}x{im.size[1]}, the window is {s['width']}x{s['height']}")
    return im


def off(a, b):
    return np.abs(np.asarray(a, dtype=np.int16) - np.asarray(b, dtype=np.int16)).max(axis=2)


def place(s, size=PLACE_L, feet=FEET):
    """The place shown of a still: `size` L round the body, its feet `feet` down it, kept inside the window."""
    k = s['handed']['pxPerL']
    w, h = round(size[0] * k), round(size[1] * k)
    x = int(min(max(s['handed']['px'] - w / 2, 0), s['width'] - w))
    y = int(min(max(s['handed']['py'] - h * feet, 0), s['height'] - h))
    return (x, y, x + w, y + h)


def near(cell):
    """The nearer place of a cell cut by place(): NEAR_L of its PLACE_L, the feet where NEAR_FEET says."""
    w, h = round(cell.width * NEAR_L[0] / PLACE_L[0]), round(cell.height * NEAR_L[1] / PLACE_L[1])
    x, y = round(cell.width / 2 - w / 2), round(cell.height * FEET - h * NEAR_FEET)
    x, y = min(max(x, 0), cell.width - w), min(max(y, 0), cell.height - h)
    return cell.crop((x, y, x + w, y + h))


def main():
    path = os.path.join(OUT, 'TWOLINES.json')
    if not os.path.exists(path):
        sys.exit('STOPPED: no stills: node src/world/bodies/dev/two-lines-still.mjs --seed <seed>')
    ride = json.load(open(path))
    floors = json.load(open(FLOORS))
    os.makedirs(PROOF, exist_ok=True)
    main_of = S.main_of()
    for old in os.listdir(PROOF):
        if old.startswith(STEM):
            os.remove(os.path.join(PROOF, old))
    measures, said, files = {}, [], []
    for body in ride['bodies']:
        part = json.load(open(os.path.join(ROOT, 'assets-src', body['part'], 'part.json')))
        L, ref_px = part['size']['L'], part['size']['px']
        file, key = APPROVED[body['part']]
        approved = Image.open(os.path.join(ROOT, 'assets-src', body['part'], file)).convert('RGBA')
        rows, measures[body['part']] = [], {}
        for name in ride['windows']:
            stills = {(s['moment'], s['painter']): s for s in ride['stills'] if s['window'] == name and s['body'] == body['part']}
            what = f"{body['name']}, {name}"
            need = [*MOMENTS, ('tell', 'off')]
            if sorted(stills) != sorted(need):
                sys.exit(f'STOPPED, no sheet written: {what}: the ride wrote {sorted(stills)}, the sheet needs {sorted(need)}')
            ims = {k: still(s) for k, s in stills.items()}
            on, bare = stills[('tell', 'on')], stills[('tell', 'off')]
            if on['tick'] != bare['tick']:
                sys.exit(f'STOPPED, no sheet written: {what}: the tell with the painter on and off are not of one tick')
            clips = {'walk': ('move-', 'idle-', 'hit-'), 'tell': ('windup-',), 'strike': ('strike-',), 'recover': ('recovery-',)}
            for (moment, _), s in stills.items():
                if not any(c in s['handed']['key'] for c in clips[moment]):
                    sys.exit(f"STOPPED, no sheet written: {what}: {moment}: the painter laid \"{s['handed']['key']}\"")
            k = on['handed']['pxPerL']
            box = place(on)
            pair = off(ims[('tell', 'on')], ims[('tell', 'off')])
            here = pair[box[1]:box[3], box[0]:box[2]]
            two = int((here > 0).sum())
            if two == 0:
                sys.exit(f'STOPPED, no sheet written: {what}: the painter ON and OFF are one picture in the place shown')
            # the top of what is painted, two ways. AS CUT: the laid key's highest painted pixel over its anchor, at the game's
            # factor. READ BACK: from the feet upward, ASIDE_L to each side, the rows where ON and OFF differ, to the first
            # GAP rows that are the same (a neighbour that stands into the band is read with it: the sheet says both numbers).
            px, py = on['handed']['px'], on['handed']['py']
            laid_key = Image.open(os.path.join(ROOT, 'assets-src', body['part'], 'keys', on['handed']['key'].split('/')[-1].replace('edge-', '') + '.png')).convert('RGBA')
            key_top = np.where(np.asarray(laid_key)[..., 3] > 0)[0].min()
            cut_px = (part['anchor'][1] - key_top) * L * k / ref_px
            x0, x1 = max(0, round(px - ASIDE_L * k)), min(on['width'], round(px + ASIDE_L * k))
            y0 = max(0, round(py - PLACE_L[1] * FEET * k))
            rows_off = (pair[y0:round(py) + 1, x0:x1] > 0).any(axis=1)[::-1]   # from the feet upward
            seen = np.where(rows_off)[0]
            top_px, gap = 0.0, 0
            if len(seen):
                at = int(seen[0])
                for r in range(at, len(rows_off)):
                    if rows_off[r]:
                        top_px, gap = float(r), 0
                    else:
                        gap += 1
                        if gap >= GAP:
                            break
            crops = {m: ims[(m, 'on')].crop(place(stills[(m, 'on')])) for m, _ in MOMENTS}
            arrays = {m: np.asarray(c) for m, c in crops.items()}
            for i, (a, _) in enumerate(MOMENTS):
                for b, _ in MOMENTS[i + 1:]:
                    if arrays[a].shape == arrays[b].shape and (arrays[a] == arrays[b]).all():
                        sys.exit(f'STOPPED, no sheet written: {what}: {a} and {b} are one picture in their places')
            # the approved key at the game's factor on the floor's palest place, as the game's window drew that floor
            f = floors[name]['palest']
            if abs(f['pxPerL'] - on['handed']['basePxPerL']) > 0.01 * f['pxPerL']:
                sys.exit(f"STOPPED, no sheet written: {what}: the floor's cut is of {f['pxPerL']} px a L, the window's own is {on['handed']['basePxPerL']:.2f}")
            g = L * k / ref_px
            fig = approved.resize((max(1, round(approved.width * g)), max(1, round(approved.height * g))), Image.LANCZOS)
            ground = Image.open(os.path.join(ROOT, f['file'])).convert('RGB')
            w, h = box[2] - box[0], box[3] - box[1]
            gx, gy = (ground.width - w) // 2, (ground.height - h) // 2
            cell = ground.crop((gx, gy, gx + w, gy + h))
            cell.paste(fig, (round(w / 2 - fig.width / 2), round(h * FEET - fig.height)), fig)
            plan_px = L * k
            kin_cell, kin_said = None, ''
            if body['part'] in KIN:
                kin_part, kin_file, kin_name = KIN[body['part']]
                kp = json.load(open(os.path.join(ROOT, 'assets-src', kin_part, 'part.json')))
                kim = Image.open(os.path.join(ROOT, 'assets-src', kin_part, kin_file)).convert('RGBA')
                bb = kim.getbbox()
                kg = kp['size']['L'] * k / kp['size']['px']
                # the kin's key is laid by its own anchor: the feet of the canvas at KIN_FEET of the cell
                kfig = kim.resize((max(1, round(kim.width * kg)), max(1, round(kim.height * kg))), Image.LANCZOS)
                kw, kh = round(KIN_L[0] * k), round(KIN_L[1] * k)
                kx, ky = (ground.width - kw) // 2, (ground.height - kh) // 2
                if kx < 0 or ky < 0:
                    sys.exit(f"STOPPED, no sheet written: {what}: the floor's cut {ground.width}x{ground.height} is smaller than the kin's cell {kw}x{kh}")
                kin_cell = ground.crop((kx, ky, kx + kw, ky + kh))
                kin_cell.paste(kfig, (round(kw / 2 - kp['anchor'][0] * kg), round(kh * KIN_FEET - kp['anchor'][1] * kg)), kfig)
                kin_tall = (kp['anchor'][1] - bb[1]) * kg
                kin_said = f"{kin_name} at its plan's {kp['size']['L']:g} L ({kp['size']['L'] * k:.1f} px; the key stands {kin_tall:.1f} px over its feet)"
            m = {
                'width': on['width'], 'height': on['height'], 'level': on['level'], 'card': on['card'], 'bodyId': on['id'], 'pxPerL': k, 'basePxPerL': on['handed']['basePxPerL'], 'zoom': on['handed']['zoom'],
                'planL': L, 'planPx': plan_px, 'approvedLaidPx': [fig.width, fig.height], 'keyTopOverFeetPx': cut_px, 'keyTopOverFeetL': cut_px / k, 'readBackTopOverFeetPx': top_px, 'readBackTopOverFeetL': top_px / k,
                'pixelsOnOffOffInThePlace': two, 'place': [box[0], box[1], w, h],
                'moments': {mo: {'tick': stills[(mo, 'on')]['tick'], 'key': stills[(mo, 'on')]['handed']['key'], 'state': stills[(mo, 'on')]['handed'].get('state', 'move'), 'sha256': stills[(mo, 'on')]['sha256']} for mo, _ in MOMENTS},
                'standIn': {'tick': bare['tick'], 'sha256': bare['sha256'], 'standInsFlagged': bare['standIns']},
            }
            if kin_cell is not None:
                m['kin'] = {'part': KIN[body['part']][0], 'key': KIN[body['part']][1], 'planL': kp['size']['L'], 'planPx': kp['size']['L'] * k, 'keyTopOverFeetPx': kin_tall}
            measures[body['part']][name] = m
            said.append(f"MEASURED {what} {on['width']}x{on['height']} (level {on['level']}, \"{on['card']}\", {k:.2f} px a L): the plan's {L:g} L is {plan_px:.1f} px; the laid key {on['handed']['key'].split('/')[-1]} stands {cut_px:.1f} px over its feet as cut ({cut_px / k:.2f} L), read back from the still {top_px:.0f} px; "
                        f"the approved {key} laid at the same factor is {fig.width}x{fig.height} px; painter ON and OFF differ in {two} px of the place shown; keys laid: " + ', '.join(f"{mo} {stills[(mo, 'on')]['handed']['key'].split('/')[-1]}" for mo, _ in MOMENTS))
            cells = [P.captioned(cell, f"100 percent. APPROVED {key} at the game's factor on land 1's painted floor, its palest place. LAID BY THIS SCRIPT, not by the game"),
                     P.captioned(ims[('tell', 'off')].crop(box), "100 percent. PAINTER OFF: the scene's stand-in, what main showed before the lines. The tell's last tick")]
            cells += [P.captioned(crops[mo], f"100 percent. PAINTED, AS BUILT. {WORDS[mo]} (tick {stills[(mo, 'on')]['tick']}): key {stills[(mo, 'on')]['handed']['key'].split('/')[-1]}") for mo, _ in MOMENTS]
            if kin_cell is not None:
                cells += [P.captioned(kin_cell, f"100 percent. HIS KIN: {kin_said}. LAID BY THIS SCRIPT, not by the game")]
            # the nearer cells are cut from the still itself, so a body near the window's edge is still in them
            cells += [P.captioned(P.big(near(cell), ZOOM), f'{ZOOM * 100} percent. APPROVED {key}, laid by this script')]
            cells += [P.captioned(P.big(ims[(mo, 'on')].crop(place(stills[(mo, 'on')], NEAR_L, NEAR_FEET)), ZOOM), f"{ZOOM * 100} percent. PAINTED, AS BUILT. {WORDS[mo]}") for mo, _ in MOMENTS]
            if kin_cell is not None:
                cells += [P.captioned(P.big(kin_cell, ZOOM), f"{ZOOM * 100} percent. HIS KIN, laid by this script")]
            row = P.beside(cells)
            head = P.label(f"{S.WINDOWS.get(name, name).upper()} {on['width']}x{on['height']}, {S.scale([on])}; level {on['level']}, the rules' own card \"{on['card']}\" of body {on['id']}; the place shown is {PLACE_L[0]:g} x {PLACE_L[1]:g} L round the body. "
                           f"THE SIZE: the plan's drawn length {L:g} L is {plan_px:.1f} px here; the tell's key as cut stands {cut_px:.1f} px over its feet; READ BACK from the still (where painter ON and OFF differ over the feet, a neighbour in the band read with it): {top_px:.0f} px. "
                           f"MEASURED: painter ON and OFF differ in {two} px of the place; no two of the four painted moments are one picture.", size=HEAD, width=row.width)
            rows.append(P.under([head, row]))
        sheet = P.under(rows, gap=2 * P.PAD)
        first = next(s for s in ride['stills'] if s['body'] == body['part'])
        kin_col = f"; his kin, {KIN[body['part']][2]}, laid by this script at its own length ({KIN_L[0]:g} x {KIN_L[1]:g} L)" if body['part'] in KIN else ''
        lines = [
            f"ROWS: the windows of the ride ({', '.join(S.WINDOWS.get(n, n) for n in ride['windows'])}). COLUMNS: the approved key; the scene's stand-in (painter off); the painted body walking, at its tell's last tick, its strike's first tick, its recovery's middle tick, at 100 percent ({PLACE_L[0]:g} x {PLACE_L[1]:g} L){kin_col}; then the approved key and the same four moments at {ZOOM * 100} percent ({NEAR_L[0]:g} x {NEAR_L[1]:g} L){kin_col}.",
            f"THE FLOOR: land 1's painted floor and marks as the game draws them in level {first['level']}; seed {ride['seed']}, the first ride's starter, the page's rider '{ride['rider']}' kept alive; the rules themselves play the card. {main_of}.",
            "BUILT: every cell named PAINTED is a cut of the bodies' dev page drawing the level by the game's own painter of this tree (the knight and his weapons are the scene's stand-ins on that page). NOT BUILT: the cell APPROVED (laid by this script on the floor's palest place). " + NOT_HIS.get(body['part'], "The shot in flight and the Rally's ring are not this painter's."),
            f"MEASURED by this script, which stops where the stills are not what it says. Drawn by {ride['browser']}, {ride['drawing']}. THE HUD'S NOTE: the approved HUD picture draws its boar 0.66 x 0.76 L (BALANCE-feel.md l.237) in a view 2.73 times larger (l.74); the plan's size holds.",
            *NOTES.get(body['part'], []),
            STATUS,
        ]
        out = S.legend(sheet, f"{body['name'][0].upper() + body['name'][1:]} painted in the real level, beside the stand-in and the approved key. {main_of}.", lines)
        target = os.path.join(PROOF, f"{STEM}, {body['name'][4:]} ({main_of}) - {out.width}x{out.height}.jpg")
        size = S.write(out, target)
        files.append((target, out.width, out.height, size))
    json.dump({'what': f'{WHO} painted in the real level (assets-src/body-common/two-lines-proof.py)', 'tree': S.tree(), 'main': main_of, 'seed': ride['seed'], 'rider': ride['rider'], 'browser': ride['browser'], 'drawing': ride['drawing'], 'bodies': measures},
              open(os.path.join(PROOF, MEASURES), 'w'), indent=2)
    for line in said:
        print(line)
    for file, w, h, size in files:
        print(f'{os.path.relpath(file, ROOT)}  {w}x{h}  {size} bytes')


if __name__ == '__main__':
    main()
