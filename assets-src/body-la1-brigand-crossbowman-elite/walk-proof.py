#!/usr/bin/env python3
"""THE ELITE'S FIRST SHEET: its walk at the Elite's length with the rim, beside its regular, at the game's size on
land 1's painted floor (the lead's word of Dec 5, 2026, 3:46 AM MT: "the FIRST sheet of each (the walk at the
Elite's length with the rim, beside its regular, at the game's size on land 1's floor, wide and upright phone
at 100 and 300 percent, your own faults listed) to me before the others").

Run: node src/world/bodies/dev/still.mjs --seed 20261202 --floor painted
     python3 assets-src/<the regular's part>-elite/walk-proof.py <the approved sheet of rim forms>
(the sheet's name is the catalogue's: src/data/catalogue.json by the body's id, read by body-common/rimform.py;
its file is read out of git one at a time: git show "origin/main:<path>" > /tmp/ref/<name>.png)

The script cuts the palest and the darkest place of each shown window's still of the floor, has the bodies' dev
page draw the regular alone and then the elite alone by the game's own painter, a still every EVERY ticks of one
turn of the walk (src/world/bodies/dev/still.mjs --play --clips walk: on the page's flat ground with no shadow,
for the measure, and on both places of the floor), and makes one sheet (JPEG, quality 92, the legend on it): a
window and a place a row at 100 percent, the approved regular first, then the regular's first still of each key,
then the approved rim form, then the elite's; under them the wide window and the upright phone at ZOOM times, nearest pixel, on the palest
and the darkest place: the regular's first key and two of the elite's.
MEASURED and printed: each still's height above the feet's line (the elite's with its rim); every key of the
walk was laid by both painters; no two stills that lay two keys are one picture, and the elite's still of a key
is no copy of the regular's (the script stops if one is).
No size is typed: the windows' px a L are the stills' own; the two lengths are read from the two part.json
(which the bodies' tests hold to the plan's table); EVERY, ZOOM, CLEAR, ROOM and BIG are the sheet's own layout.
"""
import importlib.util, json, os, shutil, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
NAME = os.path.basename(HERE)
REG = os.path.join(ROOT, 'assets-src', NAME[:-len('-elite')])
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S   # noqa: E402
import differ       # noqa: E402


import rimform      # noqa: E402

# the sheet's own helpers (the floor's two places, a row, a stack) are the Ogre-Knight's proof scripts': this
# regular's folder is the knight's painter's and holds none of that name. Nothing of the Ogre-Knight is drawn.
HELP = os.path.join(ROOT, 'assets-src', 'body-la1-ogre-knight')


def load(name):
    spec = importlib.util.spec_from_file_location(name.replace('-', '_'), os.path.join(HELP, name + '.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


look, kp = load('look-proof'), load('keys-proof')
SHOWN = kp.SHOWN
ID = rimform.id_of(NAME)
ROW = rimform._find(json.load(open(os.path.join(ROOT, 'src/data/catalogue.json'))), ID)
BODY, REF = ROW['Shown name']['raw'], ROW['Base picture']['raw'].split()[0]     # the catalogue's own words
OUT = 'out/work/bodies'      # the dev page reads its packs there (dev.ts, PACK_BASE)
FLOORS = 'play-floors'
EVERY = 3           # a still every this many ticks
ZOOM = 3
CLEAR = 0.15        # clear floor beside the widest key's reach, in L: the sheet's own layout
ROOM = 1.75         # the cut of the floor is this many of the Elite's lengths a side: no cell of the page may be larger (checked)
BIG = (0, 3)        # which of the elite's keys stand enlarged (the first and the fourth: the two contacts)
PAD = look.PAD
LINE = (255, 255, 255)
PARTS = {'regular': (REG, 'the regular'), 'elite': (HERE, 'the elite')}


def seen(im, ground):
    return np.abs(np.asarray(im.convert('RGB'), dtype=np.int16) - np.array(ground, dtype=np.int16)).max(axis=2) > differ.SEEN


def captioned(cell, words, font):
    out = Image.new('RGB', (cell.width, cell.height + round(font.size * 1.4) * len(words)), S.BAND)
    out.paste(cell, (0, 0))
    d = ImageDraw.Draw(out)
    for i, w in enumerate(words):
        d.text((2, cell.height + round(font.size * 1.4) * i), w, font=font, fill=S.WORDS)
    return out


def titled(row, words, font):
    wide = PAD * 2 + round(ImageDraw.Draw(Image.new('RGB', (8, 8))).textlength(words, font=font))
    out = Image.new('RGB', (max(row.width, wide), row.height + round(font.size * 1.6)), S.BAND)
    ImageDraw.Draw(out).text((PAD, round(font.size * 0.3)), words, font=font, fill=S.TITLE)
    out.paste(row, (0, round(font.size * 1.6)))
    return out


def main():
    if len(sys.argv) != 2:
        sys.exit(f'walk-proof.py <the approved sheet {rimform.name_of(ID)[1]}>')
    rim, rim_name, rim_where = rimform.figure(sys.argv[1], ID)
    floor_stills = {st['window']: st for st in json.load(open(os.path.join(ROOT, look.STILLS)))['stills']}
    seed = json.load(open(os.path.join(ROOT, look.STILLS)))['seed']
    out = os.path.join(ROOT, OUT)
    size = {k: json.load(open(os.path.join(folder, 'part.json'))) for k, (folder, _) in PARTS.items()}
    # one cell for both bodies: twice the farthest reach of any key of the elite from the foot point, and clear floor beside it
    spec, index = (json.load(open(os.path.join(HERE, f))) for f in ('keys.json', 'keys/index.json'))
    foot_x = spec['canvas']['footX']
    reach = max(max(foot_x - b['box'][0], b['box'][0] + b['box'][2] - foot_x) for k, b in index['keys'].items() if k.startswith('move-'))
    cell_l = 2 * (reach * size['elite']['size']['L'] / size['elite']['size']['px'] + CLEAR)
    room = max(cell_l, ROOM * size['elite']['size']['L'])
    shutil.rmtree(os.path.join(out, FLOORS), ignore_errors=True)
    os.makedirs(os.path.join(out, FLOORS))
    floors, found_at = {}, {}
    for w in SHOWN:
        st = floor_stills[w]
        still = Image.open(os.path.join(ROOT, st['file'])).convert('RGB')
        side = int(np.ceil(room * st['pxPerL'])) + 1
        found, _ = look.places(still, side, st['pxPerL'])
        if found['palest'][1:] == found['darkest'][1:] or not found['palest'][0] > found['darkest'][0]:
            sys.exit(f'STOPPED, no sheet written: {w}: the palest place and the darkest are one')
        floors[w], found_at[w] = {}, {}
        for place, (lum, x, y) in found.items():
            file = f'{OUT}/{FLOORS}/{w}-{place}.png'
            still.crop((x, y, x + side, y + side)).save(os.path.join(ROOT, file))
            floors[w][place] = {'file': file}
            found_at[w][place] = {'atPx': [x, y], 'sidePx': side, 'luminance': lum}
    json.dump(floors, open(os.path.join(out, FLOORS, 'floors.json'), 'w'), indent=1)
    plays = {}
    for kind, (folder, _) in PARTS.items():
        for f in os.listdir(out):
            if f.startswith('play-') and f.endswith('.png'):
                os.remove(os.path.join(out, f))
        run = subprocess.run(['node', 'src/world/bodies/dev/still.mjs', '--seed', str(seed), '--windows', ','.join(SHOWN), '--play', f'{OUT}/{FLOORS}', '--part', os.path.basename(folder),
                              '--clips', 'walk', '--every', str(EVERY), '--cell', f'{cell_l:.4f}'], cwd=ROOT, capture_output=True, text=True)
        sys.stdout.write('\n'.join(l for l in run.stdout.splitlines() if l.startswith('bodies still')) + '\n')
        if run.returncode != 0:
            sys.exit(f'STOPPED, no sheet written: the page\'s stills of {kind} failed: {run.stderr[-600:]}')
        play = json.load(open(os.path.join(out, 'PLAY.json')))
        keep = os.path.join(out, f'play-walk-{kind}')
        shutil.rmtree(keep, ignore_errors=True)
        os.makedirs(keep)
        for s in play['stills']:
            moved = os.path.join(keep, os.path.basename(s['file']))
            shutil.move(os.path.join(ROOT, s['file']), moved)
            s['file'] = moved
        plays[kind] = play
    approved = S.trimmed(Image.open(os.path.join(REG, 'passed-in', f'{REF}-cut.png')))
    small, head, big = ImageFont.load_default(size=11), ImageFont.load_default(size=18), ImageFont.load_default(size=22)
    measures, rows100, rows300, said = {}, [], [], []
    for w in SHOWN:
        firsts, table, feet, px_l, zoom, foot, got, ref = {}, {}, {}, None, None, None, None, None
        for kind, (folder, word) in PARTS.items():
            stills = [s for s in plays[kind]['stills'] if s['window'] == w]
            px_l, zoom, foot = stills[0]['pxPerL'], stills[0]['zoom'], stills[0]['footPx']
            feet[kind] = foot       # the page's cell is as tall as its body asks: each body's feet's line is its own
            ground = tuple((stills[0]['ground'] >> sh) & 255 for sh in (16, 8, 0))
            flat = sorted([s for s in stills if s['floor'] is None], key=lambda s: s['file'])
            wanted = set(size[kind]['looks'][0]['sets']['move'])
            laid = {s['key'].split('/')[-1] for s in flat}
            if not wanted <= laid:
                sys.exit(f'STOPPED, no sheet written: {w}, {kind}: the painter never laid {sorted(wanted - laid)} of the walk')
            rows = []
            for s in flat:
                m = seen(Image.open(s['file']), ground)
                ys, xs = np.where(m)
                rows.append({'tick': s['tick'], 'key': s['key'].split('/')[-1], 'heightPx': int(round(foot) - ys.min()), 'widthPx': int(xs.max() - xs.min() + 1), 'pixels': int(m.sum())})
            for a, b in zip(flat, flat[1:]):
                if a['key'] != b['key'] and differ.measure(Image.open(a['file']), Image.open(b['file']))[0] == 0:
                    sys.exit(f'STOPPED, no sheet written: {w}, {kind}: ticks {a["tick"]} and {b["tick"]} lay two keys and are one picture')
            table[kind] = rows
            # the first still of each key, in the order they play
            firsts[kind] = [i for i, t in enumerate(rows) if i == 0 or t['key'] != rows[i - 1]['key']][:len(wanted)]
            print(f'MEASURED {w}, {word}: tick, key, height above the feet\'s line, width, pixels: ' + '; '.join(f'{t["tick"]} {t["key"]} {t["heightPx"]} {t["widthPx"]} {t["pixels"]}' for t in rows))
        want = {k: size[k]['size']['L'] * px_l for k in PARTS}
        mean = {p: tuple(int(v) for v in np.asarray(Image.open(os.path.join(ROOT, floors[w][p]['file'])).convert('RGB')).reshape(-1, 3).mean(axis=0)) for p in floors[w]}
        ref, got = S.at_length(approved, want['regular'], True, mean['palest'], f'{BODY}, {w}')
        rim_ref, rim_got = S.at_length(rim, want['elite'], True, mean['palest'], f'{rim_name}, {w}')
        measures[w] = {'pxPerL': px_l, 'zoom': zoom, 'planPx': {k: round(v, 1) for k, v in want.items()}, 'approvedPx': got, 'rimFormPx': rim_got, 'footPx': feet, 'floor': found_at[w], 'walk': table}
        at_window = f'{S.WINDOWS[w].upper()} at 100 percent, {px_l:.2f} px a L, zoom {zoom:.2f}: the regular\'s length {want["regular"]:.1f} px, the Elite\'s {want["elite"]:.1f} px, the approved {REF} painted {got} px, the approved {rim_name} {rim_got} px. '
        for place in ('palest', 'darkest'):
            cells, bigs = [], []
            for kind, (folder, word) in PARTS.items():
                on = sorted([s for s in plays[kind]['stills'] if s['window'] == w and s['floor'] == place], key=lambda s: s['file'])
                side = found_at[w][place]['sidePx']
                over = [s for s in on if s['width'] > side or s['height'] > side]
                if over:
                    sys.exit(f'STOPPED, no sheet written: {w}, {kind}, {place}: the page\'s cell is {over[0]["width"]}x{over[0]["height"]} px, the cut of the floor {side} px a side: the floor would not fill the cell')
                if len(on) != len(table[kind]):
                    sys.exit(f'STOPPED, no sheet written: {w}, {kind}, {place}: {len(on)} stills on the floor, {len(table[kind])} on the flat ground')
                for n, i in enumerate(firsts[kind]):
                    c = Image.open(on[i]['file']).convert('RGB')
                    t = table[kind][i]
                    cells.append((kind, n, c, [f'{word}, t {t["tick"]}', t['key'], f'{t["heightPx"]} px']))
            # the elite's still of a key is no copy of the regular's
            for (ka, na, ca, _), (kb, nb, cb, _) in [(a, b) for a in cells for b in cells if a[0] == 'regular' and b[0] == 'elite' and a[1] == b[1]]:
                differ.must_differ(ca, cb, f'{w}, {place}, key {na + 1} of the walk: the regular and the elite')
            floor = Image.open(os.path.join(ROOT, floors[w][place]['file'])).convert('RGB')
            def beside(kind, fig):
                # an approved figure on the same place of the floor, in a cell of that body's own size, on its feet's line
                cw, ch = next(c for k, n, c, _ in cells if k == kind).size
                cut = floor.crop(((floor.width - cw) // 2, (floor.height - ch) // 2, (floor.width - cw) // 2 + cw, (floor.height - ch) // 2 + ch))
                if fig.height > round(feet[kind]) or fig.width > cw:
                    sys.exit(f'STOPPED, no sheet written: {w}, {place}: the approved figure beside {kind} is {fig.width}x{fig.height} px and its cell {cw}x{ch} px with the feet at {feet[kind]:.0f}')
                cut.paste(fig, (cw // 2 - fig.width // 2, round(feet[kind]) - fig.height), fig)
                return cut
            first, second = beside('regular', ref), beside('elite', rim_ref)
            lined = []
            for kind, n, c, words in cells:
                if kind == 'elite' and n == 0:
                    lined.append(captioned(second, [rim_name, 'approved, not built', f'{rim_got} px'], small))
                c = c.copy()
                # the sheet's own hairline: the plan's length of that body above the feet's line
                ImageDraw.Draw(c).line([(0, round(feet[kind] - want[kind])), (6, round(feet[kind] - want[kind]))], fill=LINE, width=1)
                lined.append(captioned(c, words, small))
            rows100.append(titled(look.row_of([captioned(first, [REF, 'approved, not built', f'{got} px'], small)] + lined), f'{at_window}THE WALK, the first still of each key, on the {place} place of the floor', head))
            pick = [(c, words) for kind, n, c, words in cells if (kind == 'regular' and n == 0) or (kind == 'elite' and n in BIG)]
            up = [captioned(c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST), [' '.join(words)], big) for c, words in pick]
            rows300.append(titled(look.row_of(up), f'{S.WINDOWS[w].upper()} at {ZOOM}00 percent, nearest pixel, on the {place} place: the regular\'s first key, then the elite\'s keys {", ".join(str(n + 1) for n in BIG)}', ImageFont.load_default(size=26)))
        hs = {k: [table[k][i]['heightPx'] for i in firsts[k]] for k in PARTS}
        said.append(f'{S.WINDOWS[w]} ({px_l:.2f} px a L, zoom {zoom:.2f}): the regular\'s {len(hs["regular"])} keys stand {", ".join(map(str, hs["regular"]))} px above the feet\'s line (the plan\'s {want["regular"]:.1f}); '
                    f'the elite\'s {len(hs["elite"])} {", ".join(map(str, hs["elite"]))} px with its rim (the Elite\'s {want["elite"]:.1f} without it)')
    hz = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))['sim_step_hz']['value']
    own = json.load(open(os.path.join(HERE, 'own.json')))['sheets']
    made = len(json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys'])
    # THE TONE STEP, said on the sheet from the step's own record (toned.json, written by tone.py at the make): a
    # folder with no such record says that its keys stand as cut.
    at = os.path.join(HERE, 'toned.json')
    if os.path.exists(at):
        t = json.load(open(at))
        m = t['measure']
        toned_line = (f'THE KEYS ARE TONED AT THE CUT toward the approved rim form {t["toward"]} (the lead\'s word of Dec 5, 2026, 8:24 AM MT; tone.json: L star to the power {t["power"]}, chroma times {t["gain"]}; one step of the recipe, tone.py). '
                      f'MEASURED over the paint of all {made} keys (toned.json): as cut L star {m["cut"]["L"]}, chroma {m["cut"]["chroma"]}; toned L star {m["toned"]["L"]}, chroma {m["toned"]["chroma"]}. '
                      f'The quarrel and its dark edge stand as cut ({t["crimsonKeptPx"]} px); {t["heldAsCutPx"]} px outside it stand as cut because the tone would have brought them into the danger colour\'s window; {t["dangerNewPx"]} px of new danger colour. '
                      'The gold rim and its dark line are the game\'s, laid by code over the toned key, and are not toned. THE REGULAR is not toned.')
    else:
        toned_line = 'THE KEYS stand as cut: this folder holds no tone step (no toned.json).'
    lines = [
        f'EVERY CELL BUT THE FIRST OF A ROW IS DRAWN BY THE GAME\'S OWN PAINTER (src/world/bodies/regular.ts) from the packed keys, the body alone, through the bodies\' dev page (src/world/bodies/dev: no level, no knight, no effect): the first still of each key of one turn of the walk, a still every {EVERY} ticks of {hz} a second. '
        f'THE REGULAR plays the Regular column of the plan\'s clip table (a walk of {len(size["regular"]["looks"][0]["sets"]["move"])} keys), THE ELITE the Elite column (game-plan/ENEMIES-behaviours.md l.622 to l.629: a walk of {len(size["elite"]["looks"][0]["sets"]["move"])} keys), at the Elite\'s length, with the gold rim and its dark line laid by code.',
        f'THE FIRST CELL of a row at 100 percent is the approved {REF} (a cut of the approved sheet {REF.split("-")[0]}, NOT a take, NOT built) at the regular\'s length; THE CELL BEFORE THE ELITE\'S is the approved rim form {rim_name} (the {rim_where} figure of the approved sheet {rim_name.split("-")[0]}; its name read from src/data/catalogue.json by the body\'s id {ID}; NOT a take, NOT built) at the Elite\'s length. THE WHITE TICK at a cell\'s left edge is the sheet\'s own, not the game\'s: the plan\'s length of that body above the feet\'s line. UNDER A CELL: which body and its tick, the key the painter laid, its height above the feet\'s line as measured on the page\'s flat ground (the elite\'s with its rim).',
        'THE FLOOR IS BUILT: land 1\'s painted floor as the game\'s own window draws it at the run\'s first tick (seed 20261202), cut at the palest and the darkest place of each window\'s still. The contact shadow is the game\'s.',
        'MEASURED: ' + '. '.join(said) + '.',
        'MEASURED before the sheet was written: each approved figure\'s painted height is its body\'s length within 1 px in both windows; both painters laid every key of the walk; no two stills that lay two keys are one picture; the elite\'s still of each key is no copy of the regular\'s; the palest place and the darkest are two places.',
        f'THE ELITE\'S WALK IS ITS OWN: one take of six keys (original/e1_move.png, the model and the words in original/prompts.json), because the Elite column asks six keys of a walk and the regular has four. The quarrel\'s crimson is the one allowed danger colour on him (the lead\'s ruling of Dec 4, 2026, 9:32 AM MT) and is measured key by key (keys/quarrel.json). ' + 'Its own sheets: ' + ', '.join(sorted(own)) + f' ({made} keys in keys/).',
        toned_line,
        f'THE KEYS are generated working pictures, NOT APPROVED (assets-src/{os.path.basename(REG)}/RECIPE.md says the regular\'s models, original/prompts.json of this folder the elite\'s).',
        'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.',
    ]
    folder = os.path.join(HERE, 'proof')
    os.makedirs(folder, exist_ok=True)
    stem = f'Dusk Knight - {BODY} elite, the walk at the Elite\'s length with the rim beside its regular on land 1\'s painted floor'
    for f in os.listdir(folder):
        if f.startswith(stem):
            os.remove(os.path.join(folder, f))
    main_of = S.main_of()
    sheet = S.legend(kp.stack(rows100 + rows300), f'{BODY.upper()} ELITE, THE FIRST SHEET: the walk at the Elite\'s length with the rim, beside its regular, at the game\'s size on land 1\'s painted floor; wide and upright phone at 100 and {ZOOM}00 percent ({main_of}; each row is named over it)', lines)
    name = f'{stem}, wide and upright phone at 100 and {ZOOM}00 percent ({main_of}) - {sheet.width}x{sheet.height}.jpg'
    got = S.write(sheet, os.path.join(folder, name))
    print(f'{name}  {got} bytes')
    json.dump({'tree': S.tree(), 'main': main_of, 'rimForm': {'name': rim_name, 'where': rim_where, 'readFrom': 'src/data/catalogue.json', 'id': ID}, 'every': EVERY, 'stepHz': hz, 'browser': plays['elite']['browser'], 'windows': measures, 'sheet': {'name': name, 'bytes': got}},
              open(os.path.join(folder, 'walk-measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
