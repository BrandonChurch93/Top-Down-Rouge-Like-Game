#!/usr/bin/env python3
"""THE ELITE'S HEAD ON ITS OWN LAYER, PLAYED: the head travelling between two keys of the walk, of the tell and of
the strike, tick by tick, at the game's size on land 1's painted floor (row O1535; game-plan/ENEMIES-animation.md
l.32, `Elite | As its regular, plus head or crest`; l.49). No picture is generated.

Run: node src/world/bodies/dev/still.mjs --seed 20261202 --floor painted
     python3 assets-src/<the regular's part>-elite/head-proof.py
     (--kept: the sheet laid anew from the stills the run before kept in out/work/bodies/play-head, none made)

The script cuts the palest and the darkest place of each shown window's still of the floor (walk-proof.py's way),
has the bodies' dev page draw the elite alone by the game's own painter at EVERY tick of one turn of its walk and of
its first card (src/world/bodies/dev/still.mjs --play --clips walk,card --every 1: on the page's flat ground with
no shadow, for the measure, and on both places of the floor), and makes two sheets (JPEG, quality 92, the legend on
each): a window, a place and a pair of keys a row at 100 percent, six moments of the first key of the pair (its first
tick, a quarter, a half, three quarters, its last tick) and the next key's first tick; and a second sheet, the wide window's
pairs again at ZOOM times, nearest pixel, the body's upper part.
MEASURED and printed, and written to proof/head-measures.json: for every key of the two clips, tick by tick, how
far the painter laid the head from its place in its key (PLAY.json, `headShiftL`: read back by the page from the
anchor the painter handed for the frame `head-<key>`; null where the key is drawn whole), and from the pack the page
read how far the next key's head stands from this key's, in L.
A STILL'S DIFFERENCE ALONE PROVES NO HEAD: the pose's squash and lean move the whole body by the tick too
(src/world/bodies/clip.ts), so two ticks of one key were two pictures before the layer was cut. THE PROOF, before
the sheet is written (the script stops otherwise): the painter laid every key of the two clips; in each pair shown
the head stands in its key at the key's first tick, is laid farther from it at every later tick than at the tick
before, and at no tick farther than the next key's head stands; the first key's last tick is another picture than
its first tick; a key of crest.json's `still` is drawn whole at every tick.
No size is typed: the windows' px a L are the stills' own; the length is read from part.json; ZOOM, CLEAR, ROOM and
PAIRS' layout are the sheet's own.
"""
import importlib.util, json, os, shutil, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))


def here(name):
    spec = importlib.util.spec_from_file_location(name.replace('-', '_'), os.path.join(HERE, name + '.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


W = here('walk-proof')
S, differ, look, kp = W.S, W.differ, W.look, W.kp
ROOT, OUT, FLOORS, SHOWN, BODY, NAME = W.ROOT, W.OUT, W.FLOORS, W.SHOWN, W.BODY, W.NAME
ZOOM, CLEAR, ROOM, PAD = W.ZOOM, W.CLEAR, W.ROOM, W.PAD
CLIPS = ('walk', 'card')
# the pairs shown: the first key of the walk, of the tell and of the strike, each with the key after it
PAIRS = (('move', 'the walk'), ('windup', 'the tell'), ('strike', 'the strike'))
QUARTERS = (0, 1 / 4, 1 / 2, 3 / 4)
KEPT = '--kept' in sys.argv[1:]
UNDER = 0.6         # the enlarged cut reaches this share of the Elite's length down from the body's top: the sheet's own layout
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."


def trow_of(table, key, clip):
    return next(t for t in table if t['key'] == key and t['clip'] == clip)


def main():
    part = json.load(open(os.path.join(HERE, 'part.json')))
    crest = json.load(open(os.path.join(HERE, 'crest.json')))
    sets = part['looks'][0]['sets']
    floor_stills = {st['window']: st for st in json.load(open(os.path.join(ROOT, look.STILLS)))['stills']}
    seed = json.load(open(os.path.join(ROOT, look.STILLS)))['seed']
    out = os.path.join(ROOT, OUT)
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json')))
    foot_x = json.load(open(os.path.join(HERE, 'keys.json')))['canvas']['footX']
    shown_sets = [k for s in ('move', 'windup', 'strike', 'recovery') for k in sets[s]]
    reach = max(max(foot_x - index['keys'][k]['box'][0], index['keys'][k]['box'][0] + index['keys'][k]['box'][2] - foot_x) for k in shown_sets)
    px_per_l_key = part['size']['px'] / part['size']['L']
    cell_l = 2 * (reach / px_per_l_key + CLEAR)
    room = max(cell_l, ROOM * part['size']['L'])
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
    keep = os.path.join(out, 'play-head')
    if KEPT:
        # --kept: the stills of the run before, where they were kept (a sheet laid anew with no still made)
        play = json.load(open(os.path.join(out, 'PLAY.json')))
        for s in play['stills']:
            s['file'] = os.path.join(keep, os.path.basename(s['file']))
            if not os.path.exists(s['file']):
                sys.exit(f'STOPPED, no sheet written: --kept, and {s["file"]} is not there')
    else:
        for f in os.listdir(out):
            if f.startswith('play-') and f.endswith('.png'):
                os.remove(os.path.join(out, f))
        run = subprocess.run(['node', 'src/world/bodies/dev/still.mjs', '--seed', str(seed), '--windows', ','.join(SHOWN), '--play', f'{OUT}/{FLOORS}', '--part', NAME,
                              '--clips', ','.join(CLIPS), '--every', '1', '--cell', f'{cell_l:.4f}'], cwd=ROOT, capture_output=True, text=True)
        sys.stdout.write('\n'.join(l for l in run.stdout.splitlines() if l.startswith('bodies still')) + '\n')
        if run.returncode != 0:
            sys.exit(f'STOPPED, no sheet written: the page\'s stills failed: {run.stderr[:900]}')
        play = json.load(open(os.path.join(out, 'PLAY.json')))
        shutil.rmtree(keep, ignore_errors=True)
        os.makedirs(keep)
        for s in play['stills']:
            moved = os.path.join(keep, os.path.basename(s['file']))
            shutil.move(os.path.join(ROOT, s['file']), moved)
            s['file'] = moved
    # the heads as the pack the page read holds them: where the middle of each key's head lies from its anchor, in L
    frames = json.load(open(os.path.join(out, 'pack', part['pack'], 'pack.json')))['frames']
    def middle(key):
        f = frames.get(f'{NAME}/head-{key}')
        return None if f is None else ((0.5 - f['ax']) * f['wL'], (0.5 - f['ay']) * f['hL'])
    layered = sum(1 for k in index['keys'] if f'{NAME}/nohead-{k}' in frames)
    heads = sum(1 for k in index['keys'] if f'{NAME}/head-{k}' in frames)
    if heads != len(index['keys']) or layered != len(index['keys']) - len(crest['still']):
        sys.exit(f'STOPPED, no sheet written: the pack the page read holds {heads} heads and {layered} bodies without their head; crest.json asks {len(index["keys"])} and {len(index["keys"]) - len(crest["still"])}')
    small, head, big = ImageFont.load_default(size=11), ImageFont.load_default(size=18), ImageFont.load_default(size=22)
    measures, rows100, rows300, said = {}, [], [], []
    for w in SHOWN:
        stills = [s for s in play['stills'] if s['window'] == w]
        px_l, zoom, foot = stills[0]['pxPerL'], stills[0]['zoom'], stills[0]['footPx']
        ground = tuple((stills[0]['ground'] >> sh) & 255 for sh in (16, 8, 0))
        order = {c: i for i, c in enumerate(CLIPS)}
        flat = sorted([s for s in stills if s['floor'] is None], key=lambda s: (order[s['clip']], s['tick']))
        laid = {s['key'].split('/')[-1] for s in flat}
        wanted = set(shown_sets)
        if not wanted <= laid:
            sys.exit(f'STOPPED, no sheet written: {w}: the painter never laid {sorted(wanted - laid)}')
        length_px = part['size']['L'] * px_l
        # runs of one key, in the order they play
        runs = []
        for s in flat:
            k = s['key'].split('/')[-1]
            if runs and runs[-1]['key'] == k and runs[-1]['clip'] == s['clip']:
                runs[-1]['stills'].append(s)
            else:
                runs.append({'clip': s['clip'], 'key': k, 'stills': [s]})
        table = []
        far_of = lambda sh: 0.0 if sh is None else float(np.hypot(sh[0], sh[1]))
        for i, r in enumerate(runs):
            nxt = runs[i + 1]['key'] if i + 1 < len(runs) and runs[i + 1]['clip'] == r['clip'] else None
            a, b = middle(r['key']), middle(nxt) if nxt else None
            far = None if a is None or b is None else float(np.hypot(b[0] - a[0], b[1] - a[1]))
            shifts = [far_of(s['headShiftL']) for s in r['stills']]
            row = {'clip': r['clip'], 'key': r['key'], 'next': nxt, 'ticks': len(r['stills']), 'firstTick': r['stills'][0]['tick'], 'still': r['key'] in crest['still'],
                   'headFromItsKeyL': [round(v, 4) for v in shifts], 'mostL': round(max(shifts), 4), 'mostPx': round(max(shifts) * px_l, 2), 'nextHeadFarL': None if far is None else round(far, 4)}
            table.append(row)
            if r['key'] in crest['still'] and any(s['headShiftL'] is not None for s in r['stills']):
                sys.exit(f'STOPPED, no sheet written: {w}, {r["key"]}: a key the head never travels from was laid in two layers')
            if far is not None and max(shifts) > far + 1e-9:
                sys.exit(f'STOPPED, no sheet written: {w}, {r["key"]}: the head was laid {max(shifts):.4f} L from its key, the next key\'s head stands {far:.4f} L from it')
        travels = [t for t in table if t['mostL'] > 0]
        print(f'MEASURED {w}: clip, key, ticks, the head\'s most from its key in L and in px: ' + '; '.join(f'{t["clip"]} {t["key"]} {t["ticks"]} {t["mostL"]} {t["mostPx"]}' for t in table))
        measures[w] = {'pxPerL': px_l, 'zoom': zoom, 'lengthPx': round(length_px, 1), 'footPx': foot, 'floor': found_at[w], 'keys': table}
        at_window = f'{S.WINDOWS[w].upper()} at 100 percent, {px_l:.2f} px a L, zoom {zoom:.2f}, the Elite\'s length {length_px:.1f} px. '
        for set_name, word in PAIRS:
            ka, kb = sets[set_name][0], sets[set_name][1]
            ia = next(i for i, r in enumerate(runs) if r['key'] == ka)
            if runs[ia + 1]['key'] != kb:
                sys.exit(f'STOPPED, no sheet written: {w}: after {ka} the painter laid {runs[ia + 1]["key"]}, not {kb}')
            ra, rb = runs[ia], runs[ia + 1]
            n = len(ra['stills'])
            picks = sorted({min(n - 1, int(n * q)) for q in QUARTERS} | {n - 1})
            chosen = [ra['stills'][i] for i in picks] + [rb['stills'][0]]
            a0, a1 = Image.open(chosen[0]['file']), Image.open(ra['stills'][-1]['file'])
            if differ.measure(a0, a1)[1] == 0:
                sys.exit(f'STOPPED, no sheet written: {w}, {word}: the last tick of {ka} is its first tick\'s picture')
            way = trow_of(table, ka, ra['clip'])['headFromItsKeyL']
            if way[0] != 0 or not all(y > x for x, y in zip(way, way[1:])):
                sys.exit(f'STOPPED, no sheet written: {w}, {word}, {ka}: the head does not stand in its key at the first tick and go farther at every tick after: {way}')
            trow = trow_of(table, ka, ra['clip'])
            for place in ('palest', 'darkest'):
                if place == 'darkest' and set_name != 'move':
                    continue          # the walk on both places, the tell and the strike on the palest: the sheet's weight
                side = found_at[w][place]['sidePx']
                cells = []
                for s in chosen:
                    on = next(x for x in stills if x['floor'] == place and x['clip'] == s['clip'] and x['tick'] == s['tick'])
                    if on['width'] > side or on['height'] > side:
                        sys.exit(f'STOPPED, no sheet written: {w}, {place}: the page\'s cell is {on["width"]}x{on["height"]} px, the cut of the floor {side} px a side')
                    c = Image.open(on['file']).convert('RGB')
                    cells.append((c, [f't {s["tick"]} {s["key"].split("/")[-1]}', f'head {far_of(s["headShiftL"]) * px_l:.1f} px']))
                for (ca, _), (cb, _) in zip(cells[:1], cells[-2:-1]):
                    differ.must_differ(ca, cb, f'{w}, {place}, {word}: the first tick of {ka} and its last')
                rows100.append(W.titled(look.row_of([W.captioned(c, words, small) for c, words in cells]),
                                        f'{at_window}{word.upper()}, {ka} through its {n} ticks, then {kb}, on the {place} place: the head goes {trow["mostPx"]:.1f} px from its place in {ka} (the next key\'s head stands {trow["nextHeadFarL"] * px_l:.1f} px from it)', head))
                if w == SHOWN[0] and place == 'palest':
                    # round the head at ZOOM times: from over the body's top (measured on the same ticks' stills of the
                    # flat ground) down UNDER of the Elite's length, the body's whole width
                    flats = [Image.open(s['file']) for s in chosen]
                    masks = [W.seen(f, ground) for f in flats]
                    top = min(int(np.where(m.any(axis=1))[0].min()) for m in masks)
                    left = min(int(np.where(m.any(axis=0))[0].min()) for m in masks)
                    right = max(int(np.where(m.any(axis=0))[0].max()) for m in masks)
                    box = (max(0, left - PAD), max(0, top - PAD), min(flats[0].width, right + PAD), min(flats[0].height, top + int(round(length_px * UNDER))))
                    up = []
                    for c, words in (cells[0], cells[len(cells) // 2 - 1], cells[-2], cells[-1]):
                        cut = c.crop(box)
                        up.append(W.captioned(cut.resize((cut.width * ZOOM, cut.height * ZOOM), Image.NEAREST), [', '.join(words)], big))
                    rows300.append(W.titled(look.row_of(up), f'{S.WINDOWS[w].upper()} at {ZOOM}00 percent, nearest pixel, on the palest place, the upper part of the body: {word}, {ka} at its first tick, near its half, at its last tick, then {kb}', ImageFont.load_default(size=26)))
        said.append(f'{S.WINDOWS[w]} ({px_l:.2f} px a L): of {len(table)} runs of a key in the two clips, the head leaves its place in {len(travels)}; the most it is laid from its key is '
                    f'{max(t["mostL"] for t in travels):.3f} L, {max(t["mostPx"] for t in travels):.1f} px ({max(travels, key=lambda t: t["mostL"])["key"]})')
    fars = [t['nextHeadFarL'] for t in measures[SHOWN[0]]['keys'] if t['nextHeadFarL'] is not None]
    lines = [
        'EVERY CELL IS DRAWN BY THE GAME\'S OWN PAINTER (src/world/bodies/regular.ts) from the packed keys, the body alone, through the bodies\' dev page (src/world/bodies/dev: no level, no knight, no effect), a still a tick. THE RIM is the game\'s, by code.',
        f'WHAT IS NEW (row O1535; game-plan/ENEMIES-animation.md l.32, `Elite | As its regular, plus head or crest`): the head of each of his {len(index["keys"])} keys is a layer of its own, cut from the key by code (crest.py, an oval a key: crest.json; no picture generated): {heads} heads and {layered} bodies without their head. Between two keys the head goes by the tick along the straight line to where the next key\'s head stands, no turn, and no farther than the limit of regular.ts (headShift); the body under it holds its key. Until this cut he was drawn whole and the head stayed in its key until the key changed (STATED: no still of that is on this sheet).',
        'A ROW at 100 percent: the first key of a clip at its first tick, a quarter, a half and three quarters of the way through it, its last tick, then the next key\'s first tick. THE ENLARGED ROWS: the first tick, near the half, the last tick, the next key.',
        'THE FLOOR IS BUILT: land 1\'s painted floor as the game\'s own window draws it at the run\'s first tick (seed 20261202), cut at the palest and the darkest place of each window\'s still. The contact shadow is the game\'s.',
        'MEASURED: ' + '. '.join(said) + f'. In the pack the page read, the next key\'s head stands {min(fars):.3f} to {max(fars):.3f} L from its own key\'s (the middles of the two cut heads).',
        'MEASURED before the sheet was written: the painter laid every key of the walk and of the card; in each pair shown the head stands in its key at the key\'s first tick, is laid farther from it at every later tick, and never farther than the next key\'s head stands; a key the head never travels from is drawn whole at every tick. THE FIGURE UNDER A CELL is how far the painter laid the head from its place in the key at that tick, in px of the window (read back from the painter\'s own lay, not from the picture: the pose\'s squash and lean move the whole body by the tick too).',
        'NOT SHOWN, NOT MEASURED: the iPad and the sideways phone; the head in a real level, in a crowd, under a hit, frozen or dying; the head beside the approved rim form.',
        f'THE KEYS are generated working pictures, NOT APPROVED (assets-src/{NAME}/RECIPE.md; original/prompts.json says the models). A working look, not called finished.',
        STATUS,
    ]
    folder = os.path.join(HERE, 'proof')
    os.makedirs(folder, exist_ok=True)
    stem = f'Dusk Knight - {BODY} elite, his head on its own layer tick by tick, walk, tell and strike, on land 1\'s painted floor'
    for f in os.listdir(folder):
        if f.startswith(stem):
            os.remove(os.path.join(folder, f))
    main_of = S.main_of()
    # two sheets, each under the limit of a proof's bytes (body-common/sheet.py, LIMIT): the game's size, and the enlarged cuts
    sheets = []
    for rows, what, short in ((rows100, 'wide and upright phone at 100 percent', 'wide and upright phone at 100 percent'), (rows300, f'the wide window at {ZOOM}00 percent, nearest pixel', f'wide at {ZOOM}00 percent')):
        sheet = S.legend(kp.stack(rows), f'{BODY.upper()} ELITE, HIS HEAD ON ITS OWN LAYER: travelling between two keys of the walk, the tell and the strike, tick by tick, on land 1\'s painted floor; {what} ({main_of}; each row is named over it)', lines)
        name = f'{stem}, {short} ({main_of}) - {sheet.width}x{sheet.height}.jpg'
        got = S.write(sheet, os.path.join(folder, name))
        print(f'{name}  {got} bytes')
        sheets.append({'name': name, 'bytes': got})
    hz = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))['sim_step_hz']['value']
    json.dump({'tree': S.tree(), 'main': main_of, 'stepHz': hz, 'browser': play['browser'], 'seed': seed, 'heads': heads, 'bodiesWithoutHead': layered, 'still': crest['still'],
               'windows': measures, 'sheets': sheets}, open(os.path.join(folder, 'head-measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
