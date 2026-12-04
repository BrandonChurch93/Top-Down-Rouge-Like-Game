#!/usr/bin/env python3
"""The Ogre-Knight AS HIS PAINTER PLAYS HIM, tick by tick, at the game's size on land 1's painted floor
(the lead's ruling of Dec 4, 2026, 9:36 AM MT, 5: "the death's first key (95 of 84) and the wind-up's third
(76) are judged moving once the Heavy column plays them, not before; say then if the death reads as a recoil
or as a body that grows").

Run: node src/world/bodies/dev/still.mjs --seed 20261202 --floor painted
     python3 assets-src/body-la1-ogre-knight/play-proof.py

The script cuts the palest and the darkest place of each shown window's still of the floor, has the bodies'
dev page draw the body alone, a still every EVERY ticks, by the game's own painter (src/world/bodies/dev/
still.mjs --play: the walk, the card Shield Shove whole, the death, a hit, the arrival, the idle; each on the
page's flat ground with no shadow, for the measure, and on both places of the floor), and makes two sheets
(JPEG, quality 92, the legend on each): part 1, both windows at 100 percent on the palest and the darkest
place; part 2, the wide window at ZOOM times, nearest pixel, on the palest place. Under every cell: its tick,
the key the painter laid, and the body's height above the feet's line as measured on the flat still.
MEASURED and printed: the height, the width and the count of the body's pixels at every still; every key of
every clip was laid; no two stills of a clip that lay two keys are one picture (the script stops if they are).
No size is typed: the windows' px a L are the stills' own, the plan's length is read as in look-proof.py;
EVERY, ZOOM, ACROSS and ROOM are the sheet's own layout.
"""
import importlib.util, json, os, shutil, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S   # noqa: E402
import differ       # noqa: E402


def load(name):
    spec = importlib.util.spec_from_file_location(name.replace('-', '_'), os.path.join(HERE, name + '.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


look, kp = load('look-proof'), load('keys-proof')
NAME, REF, SHOWN, ZOOM = look.NAME, look.REF, kp.SHOWN, look.ZOOM
PART = os.path.basename(HERE)
OUT = 'out/work/bodies'      # the dev page reads its packs there (dev.ts, PACK_BASE)
FLOORS = 'play-floors'
EVERY = 3           # a still every this many ticks
ACROSS = 8          # cells in a row of the enlarged sheet
ROOM = 2.0          # the cut of the floor is this many L a side: wider than the page's cell, whose middle shows
PAD = look.PAD
LINE = (255, 255, 255)
CLIPS = ['walk', 'card', 'death', 'hit', 'arrival', 'idle']
WORDS = {'walk': 'THE WALK, one turn and its first key again', 'card': 'SHIELD SHOVE whole: the tell, the strike, the recovery', 'death': 'THE DEATH',
         'hit': 'A HIT', 'arrival': 'THE ARRIVAL', 'idle': 'THE IDLE'}


def seen(im, ground):
    """The body's own pixels on a flat still: those that part from the ground by more than differ.SEEN."""
    return np.abs(np.asarray(im.convert('RGB'), dtype=np.int16) - np.array(ground, dtype=np.int16)).max(axis=2) > differ.SEEN


def captioned(cell, words, font):
    out = Image.new('RGB', (cell.width, cell.height + round(font.size * 1.4) * len(words)), S.BAND)
    out.paste(cell, (0, 0))
    d = ImageDraw.Draw(out)
    for i, w in enumerate(words):
        d.text((2, cell.height + round(font.size * 1.4) * i), w, font=font, fill=S.WORDS)
    return out


def titled(row, words, font):
    out = Image.new('RGB', (row.width, row.height + round(font.size * 1.6)), S.BAND)
    ImageDraw.Draw(out).text((PAD, round(font.size * 0.3)), words, font=font, fill=S.TITLE)
    out.paste(row, (0, round(font.size * 1.6)))
    return out


def main():
    floor_stills = {st['window']: st for st in json.load(open(os.path.join(ROOT, look.STILLS)))['stills']}
    out = os.path.join(ROOT, OUT)
    shutil.rmtree(os.path.join(out, FLOORS), ignore_errors=True)
    os.makedirs(os.path.join(out, FLOORS))
    for f in os.listdir(out):
        if f.startswith('play-') and f.endswith('.png'):
            os.remove(os.path.join(out, f))
    floors, found_at = {}, {}
    for w in SHOWN:
        st = floor_stills[w]
        still = Image.open(os.path.join(ROOT, st['file'])).convert('RGB')
        side = int(np.ceil(ROOM * st['pxPerL']))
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
    seed = json.load(open(os.path.join(ROOT, look.STILLS)))['seed']
    run = subprocess.run(['node', 'src/world/bodies/dev/still.mjs', '--seed', str(seed), '--windows', ','.join(SHOWN), '--play', f'{OUT}/{FLOORS}', '--part', PART,
                          '--every', str(EVERY)], cwd=ROOT, capture_output=True, text=True)
    sys.stdout.write('\n'.join(l for l in run.stdout.splitlines() if l.startswith('bodies still')) + '\n')
    if run.returncode != 0:
        sys.exit(f'STOPPED, no sheet written: the page\'s stills failed: {run.stderr[-600:]}')
    play = json.load(open(os.path.join(out, 'PLAY.json')))
    drawn_l = look.plan_length()
    approved = S.trimmed(Image.open(os.path.join(HERE, 'passed-in', f'{REF}-crop-alpha.png')))
    keys_of = json.load(open(os.path.join(HERE, 'part.json')))['looks'][0]['sets']
    small = ImageFont.load_default(size=11)
    head = ImageFont.load_default(size=18)
    measures, part1, part2, said = {}, [], [], []
    for w in SHOWN:
        stills = [s for s in play['stills'] if s['window'] == w]
        px_l, zoom = stills[0]['pxPerL'], stills[0]['zoom']
        want = drawn_l * px_l
        foot = stills[0]['footPx']
        ground = tuple((stills[0]['ground'] >> sh) & 255 for sh in (16, 8, 0))
        measures[w] = {'pxPerL': px_l, 'zoom': zoom, 'planPx': round(want, 1), 'cellPx': [stills[0]['width'], stills[0]['height']], 'footPx': foot, 'floor': found_at[w], 'clips': {}}
        mean = {p: tuple(int(v) for v in np.asarray(Image.open(os.path.join(ROOT, floors[w][p]['file'])).convert('RGB')).reshape(-1, 3).mean(axis=0)) for p in floors[w]}
        ref, got = S.at_length(approved, want, True, mean['palest'], f'{NAME}, {w}')
        measures[w]['approvedPx'] = got
        part1.append(titled(Image.new('RGB', (8, 2), S.BAND), f'{S.WINDOWS[w].upper()} at 100 percent: {px_l:.2f} px a L, zoom {zoom:.2f}; the plan\'s length {want:.1f} px, the approved {REF} painted {got} px', head))
        for clip in CLIPS:
            rows = sorted([s for s in stills if s['clip'] == clip], key=lambda s: s['file'])
            flat = [s for s in rows if s['floor'] is None]
            laid = {s['key'].split('/')[-1] for s in flat}
            sets = {'walk': ['move'], 'card': ['windup', 'strike', 'recovery'], 'death': ['death'], 'hit': ['hit'], 'arrival': ['arrival'], 'idle': ['idle']}[clip]
            wanted = {k for c in sets for k in keys_of[c]}
            # the card's last still may show the walk again; every key of the clip's own sets must have been laid
            if not wanted <= laid:
                sys.exit(f'STOPPED, no sheet written: {w}, {clip}: the painter never laid {sorted(wanted - laid)} in the stills (a still every {EVERY} ticks)')
            table = []
            for s in flat:
                m = seen(Image.open(os.path.join(ROOT, s['file'])), ground)
                ys, xs = np.where(m)
                if not len(ys):
                    # the death's last tick: the body is gone (its alpha has fallen to nothing)
                    table.append({'tick': s['tick'], 'key': s['key'].split('/')[-1], 'heightPx': 0, 'widthPx': 0, 'leftPx': 0, 'rightPx': 0, 'pixels': 0})
                    continue
                table.append({'tick': s['tick'], 'key': s['key'].split('/')[-1], 'heightPx': int(round(foot) - ys.min()), 'widthPx': int(xs.max() - xs.min() + 1),
                              'leftPx': int(xs.min()), 'rightPx': int(xs.max()), 'pixels': int(m.sum())})
            measures[w]['clips'][clip] = table
            print(f'MEASURED {w}, {clip}: tick, key, height above the feet\'s line, width, pixels: ' + '; '.join(f'{t["tick"]} {t["key"]} {t["heightPx"]} {t["widthPx"]} {t["pixels"]}' for t in table))
            # no two neighbouring stills that lay two keys are one picture
            for a, b in zip(flat, flat[1:]):
                if a['key'] != b['key'] and differ.measure(Image.open(os.path.join(ROOT, a['file'])), Image.open(os.path.join(ROOT, b['file'])))[0] == 0:
                    sys.exit(f'STOPPED, no sheet written: {w}, {clip}: ticks {a["tick"]} and {b["tick"]} lay two keys and are one picture')
            for place in ('palest', 'darkest'):
                if clip in ('hit', 'arrival', 'idle') and place == 'darkest':
                    continue
                on = [s for s in rows if s['floor'] == place]
                if len(on) != len(flat):
                    sys.exit(f'STOPPED, no sheet written: {w}, {clip}, {place}: {len(on)} stills on the floor, {len(flat)} on the flat ground')
                cells = []
                for s, t in zip(on, table):
                    c = Image.open(os.path.join(ROOT, s['file'])).convert('RGB')
                    ImageDraw.Draw(c).line([(0, round(foot) - got), (c.width, round(foot) - got)], fill=LINE, width=1)
                    cells.append((c, [f't {t["tick"]}', t['key'], f'{t["heightPx"]} px']))
                first = Image.open(os.path.join(ROOT, floors[w][place]['file'])).convert('RGB')
                cw, ch = cells[0][0].size
                first = first.crop(((first.width - cw) // 2, (first.height - ch) // 2, (first.width - cw) // 2 + cw, (first.height - ch) // 2 + ch))
                first.paste(ref, (cw // 2 - ref.width // 2, round(foot) - ref.height), ref)
                ImageDraw.Draw(first).line([(0, round(foot) - got), (cw, round(foot) - got)], fill=LINE, width=1)
                every = [(first, [REF, 'approved', f'{got} px'])] + cells
                part1.append(titled(look.row_of([captioned(c, words, small) for c, words in every]), f'{WORDS[clip]}, on the {place} place of the floor', head))
                if w == 'wide' and place == 'palest' and clip in ('walk', 'card', 'death'):
                    # enlarged: the walk's every second still, the card's and the death's every still
                    pick = every[:1] + (cells[::2] if clip == 'walk' else cells)
                    big = ImageFont.load_default(size=11 * 2)
                    up = [captioned(c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST), [' '.join(words)], big) for c, words in pick]
                    for i in range(0, len(up), ACROSS):
                        part2.append(titled(look.row_of(up[i:i + ACROSS]), f'{WORDS[clip]}' + (f', stills {i + 1} to {min(len(up), i + ACROSS)} of {len(up)}' if len(up) > ACROSS else ''), ImageFont.load_default(size=26)))
        walk, death, card = (measures[w]['clips'][c] for c in ('walk', 'death', 'card'))
        hs = [t['heightPx'] for t in walk]
        said.append(f'{S.WINDOWS[w]} ({px_l:.2f} px a L, zoom {zoom:.2f}; the plan\'s {want:.1f} px, the approved figure painted {got} px): the walk stands {min(hs)} to {max(hs)} px above the feet\'s line; '
                    f'the death, tick by tick, height x width: {", ".join(str(t["heightPx"]) + "x" + str(t["widthPx"]) for t in death)}; '
                    f'the wind-up\'s keys: {", ".join(k + " " + str(min(t["heightPx"] for t in card if t["key"] == k)) + " to " + str(max(t["heightPx"] for t in card if t["key"] == k)) for k in keys_of["windup"])}; '
                    f'the strike\'s: {", ".join(k + " " + str(max(t["heightPx"] for t in card if t["key"] == k)) for k in keys_of["strike"])}')
    hz = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))['sim_step_hz']['value']
    common = [
        f'EVERY CELL IS DRAWN BY THE GAME\'S OWN PAINTER (src/world/bodies/regular.ts, the Heavy column of src/world/bodies/plan.ts) from the packed keys, the body alone, a still every {EVERY} ticks of {hz} a second, through the bodies\' dev page (src/world/bodies/dev/still.mjs --play): BUILT as a painter; NOT in a level: he is first met at Level 2 and the sample level holds none of him.',
        f'THE FIRST CELL of a row at 100 percent is the approved {REF} standing (a cut of the approved sheet EN1, NOT a take) at the plan\'s length. THE WHITE HAIRLINE is the sheet\'s own, not the game\'s: the approved figure\'s top above the feet\'s line. UNDER A CELL: its tick, the key the painter laid, the body\'s height above the feet\'s line (MEASURED on the same still on a flat ground with no shadow; the outline pair is in it).',
        'THE FLOOR IS BUILT: land 1\'s painted floor as the game\'s own window draws it at the run\'s first tick (seed 20261202), cut at the palest and the darkest place of each window\'s still. The contact shadow is the game\'s.',
        'MEASURED: ' + '. '.join(said) + '.',
        'MEASURED before a sheet was written: the approved figure\'s painted height is the plan\'s length within 1 px in both windows; the painter laid every key of every clip; no two neighbouring stills that lay two keys are one picture; the palest place and the darkest are two places.',
        'THE KEYS are generated working pictures, NOT APPROVED (assets-src/body-la1-ogre-knight/ASSETS.md says each one\'s model).',
        'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.',
    ]
    folder = os.path.join(HERE, 'proof')
    stem = f'Dusk Knight - {NAME} played by his painter tick by tick on land 1\'s painted floor beside {REF}'
    for f in os.listdir(folder):
        if f.startswith(stem):
            os.remove(os.path.join(folder, f))
    names = []
    for n, (rows, what, where) in enumerate([(part1, 'the walk, Shield Shove, the death, a hit, the arrival and the idle', 'wide and upright phone at 100 percent'),
                                             (part2, 'the walk, Shield Shove and the death', f'wide at {ZOOM}00 percent')]):
        sheet = S.legend(kp.stack(rows), f'{NAME}: AS HIS PAINTER PLAYS HIM, tick by tick, at the game\'s size on land 1\'s painted floor: {what}; {where} (part {n + 1} of 2)', common)
        name = f'{stem}, part {n + 1} of 2, {where} - {sheet.width}x{sheet.height}.jpg'
        size = S.write(sheet, os.path.join(folder, name))
        names.append({'sheet': name, 'bytes': size})
        print(f'{name}  {size} bytes')
    json.dump({'tree': S.tree(), 'drawnL': drawn_l, 'every': EVERY, 'stepHz': hz, 'browser': play['browser'], 'windows': measures, 'sheets': names},
              open(os.path.join(folder, 'play-measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
