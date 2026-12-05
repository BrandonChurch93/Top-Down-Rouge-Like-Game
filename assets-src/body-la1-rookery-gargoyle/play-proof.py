#!/usr/bin/env python3
"""The Rookery Gargoyle AS ITS PAINTER PLAYS IT, tick by tick, at the game's size on land 1's painted floor (the
lead's order of Dec 5, 2026, 3:44 AM MT: "the look ... TO ME before any sheet of keys, then the sheets"; his yes
to the look and to the height of 8:27 AM MT). The Siege Sapper's play-proof.py with this body's name, column and
card, and what a Flier needs: the body hangs its pose's lift over its ground point, where its shadow lies
(src/world/bodies/clip.ts, flightOf), so the measure is the body's top and its lowest paint over the ground
point's line and its width (its drawn length lies along its wings); the whole Dive is played (tell, strike,
recovery), the strike and the last key of the recovery at every still. The main the sheet was made on is in its
name (MAIN=).

Run: node src/world/bodies/dev/still.mjs --seed 20261202 --floor painted
     MAIN=<short sha> python3 assets-src/body-la1-rookery-gargoyle/play-proof.py

The script cuts the palest and the darkest place of each shown window's still of the floor, has the bodies'
dev page draw the body alone, a still every EVERY ticks, by the game's own painter (src/world/bodies/dev/
still.mjs --play; each on the page's flat ground with no shadow, for the measure, and on both places of the
floor), and makes its sheets (JPEG, quality 92, the legend on each): both windows at 100 percent on the palest
and the darkest place; the wide window at ZOOM times, nearest pixel, on the palest place. Under every cell: its
tick, the key the painter laid, and the body's top and lowest paint over the ground point's line as measured on
the flat still. MEASURED and printed: the top, the lowest paint, the width and the count of the body's pixels at
every still; every key of every clip was laid; no two stills of a clip that lay two keys are one picture (the
script stops if they are). No size is typed: the windows' px a L are the stills' own, the plan's length is read
as in look-proof.py; EVERY, ZOOM, ACROSS and CLEAR are the sheet's own layout.
"""
import importlib.util, io, json, os, shutil, subprocess, sys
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


look = load('look-proof')
NAME, REF, ZOOM, MAIN = look.NAME, look.REF, look.ZOOM, look.MAIN
SHOWN = ('wide', 'phoneUpright')
PART = os.path.basename(HERE)
OUT = 'out/work/bodies'      # the dev page reads its packs there (dev.ts, PACK_BASE)
FLOORS = 'play-floors'
EVERY = 3           # a still every this many ticks
CARD = 'Dive'
ACROSS = 8          # cells in a row of the enlarged sheet
CLEAR = 0.15        # clear floor beside the widest key's reach, in L: the sheet's own layout
PAD = look.PAD
LINE = (255, 255, 255)
CLIPS = ['walk', 'card', 'death', 'hit', 'arrival', 'idle']
WORDS = {'walk': 'THE WINGBEATS, one turn and its first key again', 'card': 'THE DIVE: the tell aloft, the drop and the landing, the recovery and the kick away', 'death': 'THE DEATH, from the flight\'s height',
         'hit': 'A HIT', 'arrival': 'THE ARRIVAL', 'idle': 'THE IDLE (the wingbeats, slower)'}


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
    wide = PAD * 2 + round(ImageDraw.Draw(Image.new('RGB', (8, 8))).textlength(words, font=font))
    out = Image.new('RGB', (max(row.width, wide), row.height + round(font.size * 1.6)), S.BAND)
    ImageDraw.Draw(out).text((PAD, round(font.size * 0.3)), words, font=font, fill=S.TITLE)
    out.paste(row, (0, round(font.size * 1.6)))
    return out


def main():
    floor_stills = {st['window']: st for st in json.load(open(os.path.join(ROOT, look.STILLS)))['stills']}
    out = os.path.join(ROOT, OUT)
    reuse = os.environ.get('PLAY_REUSE') == '1'
    shutil.rmtree(os.path.join(out, FLOORS), ignore_errors=True)
    os.makedirs(os.path.join(out, FLOORS))
    for f in os.listdir(out):
        if f.startswith('play-') and f.endswith('.png') and not reuse:
            os.remove(os.path.join(out, f))
    floors, found_at = {}, {}
    # the cell's width: twice the farthest reach of any key from the foot point, at the part's own scale, and clear floor beside it
    spec, index, size = (json.load(open(os.path.join(HERE, f))) for f in ('keys.json', 'keys/index.json', 'part.json'))
    foot_x = spec['canvas']['footX']
    reach = max(max(foot_x - b['box'][0], b['box'][0] + b['box'][2] - foot_x) for b in index['keys'].values())
    cell_l = 2 * (reach * size['size']['L'] / size['size']['px'] + CLEAR)
    # the cut of the floor: the page's cell of a Flier grows by the body's kept top (dev.ts, strip: its room over the
    # feet), so the cut is twice that top and the clear floor too, which covers the cell on every side; PROVED below
    # on the stills' own size (a floor smaller than its cell leaves the body on the page's flat ground)
    top_l = json.load(open(os.path.join(HERE, 'top.json')))['topL']
    room = max(cell_l, 2 * size['size']['L'], 2 * (top_l + CLEAR))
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
    seed = json.load(open(os.path.join(ROOT, look.STILLS)))['seed']
    run = subprocess.CompletedProcess([], 0, '', '') if reuse else subprocess.run(['node', 'src/world/bodies/dev/still.mjs', '--seed', str(seed), '--windows', ','.join(SHOWN), '--play', f'{OUT}/{FLOORS}', '--part', PART,
                          '--every', str(EVERY), '--cell', f'{cell_l:.4f}'], cwd=ROOT, capture_output=True, text=True)
    sys.stdout.write('\n'.join(l for l in run.stdout.splitlines() if l.startswith('bodies still')) + '\n')
    if reuse:
        print('PLAY_REUSE=1: the stills of the last run are laid out again; NOT a sheet to keep')
    if run.returncode != 0:
        sys.exit(f'STOPPED, no sheet written: the page\'s stills failed: {run.stderr[-600:]}')
    play = json.load(open(os.path.join(out, 'PLAY.json')))
    for st in play['stills']:
        side = found_at[st['window']]['palest']['sidePx']
        if st['width'] > side or st['height'] > side:
            sys.exit(f"STOPPED, no sheet written: {st['window']}: the cell is {st['width']}x{st['height']} px, the floor's cut {side} px a side: the floor does not cover the cell")
    drawn_l = look.plan_length()
    approved = S.trimmed(Image.open(os.path.join(HERE, 'passed-in', f'{REF}-crop-alpha.png')))
    keys_of = json.load(open(os.path.join(HERE, 'part.json')))['looks'][0]['sets']
    small = ImageFont.load_default(size=11)
    head = ImageFont.load_default(size=18)
    measures, parts, part3, said = {}, {}, [], []
    for w in SHOWN:
        stills = [s for s in play['stills'] if s['window'] == w]
        px_l, zoom = stills[0]['pxPerL'], stills[0]['zoom']
        want = drawn_l * px_l
        foot = stills[0]['footPx']
        ground = tuple((stills[0]['ground'] >> sh) & 255 for sh in (16, 8, 0))
        measures[w] = {'pxPerL': px_l, 'zoom': zoom, 'planPx': round(want, 1), 'cellPx': [stills[0]['width'], stills[0]['height']], 'footPx': foot, 'floor': found_at[w], 'clips': {}}
        mean = {p: tuple(int(v) for v in np.asarray(Image.open(os.path.join(ROOT, floors[w][p]['file'])).convert('RGB')).reshape(-1, 3).mean(axis=0)) for p in floors[w]}
        ref, got = S.at_length(approved, want, False, mean['palest'], f'{NAME}, {w}')
        hung = round(want)   # the lift of the flight: one drawn length over the ground point (clip.ts, flightOf)
        measures[w]['approvedPx'] = got
        part1 = parts.setdefault(w, [])
        tail = []
        at_window = f'{S.WINDOWS[w].upper()} at 100 percent, {px_l:.2f} px a L, zoom {zoom:.2f}, the plan\'s length {want:.1f} px, the approved {REF} painted {got} px wide. '
        for clip in CLIPS:
            rows = sorted([s for s in stills if s['clip'] == clip], key=lambda s: s['file'])
            flat = [s for s in rows if s['floor'] is None]
            laid = {s['key'].split('/')[-1] for s in flat}
            sets = {'walk': ['move'], 'card': ['windup', 'strike', 'recovery'], 'death': ['death'], 'hit': ['hit'], 'arrival': ['arrival'], 'idle': ['move']}[clip]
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
                    table.append({'tick': s['tick'], 'key': s['key'].split('/')[-1], 'heightPx': 0, 'lowPx': 0, 'widthPx': 0, 'leftPx': 0, 'rightPx': 0, 'pixels': 0})
                    continue
                table.append({'tick': s['tick'], 'key': s['key'].split('/')[-1], 'heightPx': int(round(foot) - ys.min()), 'lowPx': int(round(foot) - ys.max() - 1), 'widthPx': int(xs.max() - xs.min() + 1),
                              'leftPx': int(xs.min()), 'rightPx': int(xs.max()), 'pixels': int(m.sum())})
            measures[w]['clips'][clip] = table
            print(f'MEASURED {w}, {clip}: tick, key, top and lowest paint over the ground point\'s line, width, pixels: ' + '; '.join(f'{t["tick"]} {t["key"]} {t["heightPx"]} {t["lowPx"]} {t["widthPx"]} {t["pixels"]}' for t in table))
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
                    ImageDraw.Draw(c).line([(0, round(foot) - hung), (c.width, round(foot) - hung)], fill=LINE, width=1)
                    cells.append((c, [f't {t["tick"]}', t['key'], f'{t["lowPx"]} to {t["heightPx"]} px']))
                first = Image.open(os.path.join(ROOT, floors[w][place]['file'])).convert('RGB')
                cw, ch = cells[0][0].size
                first = first.crop(((first.width - cw) // 2, (first.height - ch) // 2, (first.width - cw) // 2 + cw, (first.height - ch) // 2 + ch))
                first.paste(ref, (cw // 2 - ref.width // 2, round(foot) - hung - ref.height), ref)
                ImageDraw.Draw(first).line([(0, round(foot) - hung), (cw, round(foot) - hung)], fill=LINE, width=1)
                # the long clips (the card, the idle): the first still of every key and every second still; the others every still
                # the drop (the strike) and the kick away (the recovery's last key) are shown at every still
                thin = [c for i, (c, t) in enumerate(zip(cells, table)) if clip not in ('card', 'idle') or i == 0 or t['key'] != table[i - 1]['key'] or t['tick'] % ((4 if clip == 'idle' else 2) * EVERY) == 0
                        or (clip == 'card' and (t['key'].startswith('strike-') or t['key'] == keys_of['recovery'][-1]))]
                every = [(first, [REF, 'approved', f'{got} px wide'])] + thin
                if clip in ('hit', 'arrival', 'idle'):
                    tail += [captioned(c, [clip.upper() if i == 0 else ''] + words, small) for i, (c, words) in enumerate(thin)]
                else:
                    part1.append(titled(look.row_of([captioned(c, words, small) for c, words in every]), f'{at_window}{WORDS[clip]}, on the {place} place of the floor', head))
                if w == 'wide' and place == 'palest' and clip in ('walk', 'card', 'death'):
                    # enlarged: the walk's every second still, the card's as at 100 percent, the death's every still
                    pick = cells[::2] if clip == 'walk' else thin if clip == 'card' else [c for c, t in zip(cells, table) if t['pixels'] > 0]
                    big = ImageFont.load_default(size=11 * 2)
                    up = [captioned(c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST), [' '.join(words)], big) for c, words in pick]
                    for i in range(0, len(up), ACROSS):
                        part3.append(titled(look.row_of(up[i:i + ACROSS]), f'WIDE at {ZOOM}00 percent, nearest pixel, on the palest place. {WORDS[clip]}' + (f', stills {i + 1} to {min(len(up), i + ACROSS)} of {len(up)}' if len(up) > ACROSS else ''), ImageFont.load_default(size=26)))
        part1.append(titled(look.row_of(tail), f'{at_window}A HIT, THE ARRIVAL, THE IDLE, on the palest place of the floor', head))
        walk, death, card = (measures[w]['clips'][c] for c in ('walk', 'death', 'card'))
        span = lambda rows, f: f'{min(t[f] for t in rows)} to {max(t[f] for t in rows)}'
        of = lambda name: [t for t in card if t['key'].startswith(name)]
        said.append(f'{S.WINDOWS[w]} ({px_l:.2f} px a L, zoom {zoom:.2f}; the plan\'s {want:.1f} px, the approved figure painted {got} px wide; the hairline {hung} px over the ground point): '
                    f'the wingbeats are {span(walk, "widthPx")} px wide, their lowest paint {span(walk, "lowPx")} px and their top {span(walk, "heightPx")} px over the ground point\'s line; '
                    f'the Dive: the tell\'s lowest paint {span(of("windup-"), "lowPx")} px, the strike\'s, still by still: {", ".join(str(t["lowPx"]) for t in of("strike-"))} px, '
                    f'the recovery\'s: {", ".join(str(t["lowPx"]) for t in of("recovery-"))} px; '
                    f'the death, still by still, lowest paint and top: {", ".join(str(t["lowPx"]) + " to " + str(t["heightPx"]) for t in death)}')
    hz = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))['sim_step_hz']['value']
    common = [
        f'EVERY CELL IS DRAWN BY THE GAME\'S OWN PAINTER (src/world/bodies/regular.ts, the Flier column of src/world/bodies/plan.ts) from the packed keys, the body alone with its contact shadow on its ground point, a still every {EVERY} ticks of {hz} a second (of the tell, the recovery\'s first two keys and the idle every second or fourth still, and the first still of every key; the strike and the kick away at every still). Under a cell: the tick, the key laid, and how far the body\'s lowest paint and its top stand over the ground point\'s line (measured on the page\'s flat ground with no shadow).',
        f'THE FIRST CELL of a row at 100 percent is the approved {REF} (a cut of the approved sheet EN2, NOT a take) at the plan\'s length along its wings, hung on the hairline. THE WHITE HAIRLINE is the sheet\'s own, not the game\'s: one drawn length over the ground point, where the PICK hangs the body\'s foot line in flight (the lead\'s yes of Dec 5, 2026, 8:27 AM MT: "its own drawn length read by name, down over S1\'s first 0.18 s, up at R3, down over the death; no new number"; src/world/bodies/clip.ts, flightOf).',
        'THE DIVE (game-plan/ENEMIES-behaviours.md l.440 to l.445): the tell aloft, W3 above striking height; S1 held while the body comes down evenly, the feet on the ground at the strike\'s second key; the recovery on the ground through R1 and R2, R3 kicks away up to the flight\'s height. THE DEATH falls from the flight\'s height in every case (the painter is not told whether the body died on the ground: one line asked of the scene). THE IDLE is the six wingbeats at the plan\'s slower rate (l.625). In flight the body rises and sinks once a turn of its wings by the plan\'s squash share (a PICK, clip.ts). The landing ring is a mark of the ground, not on this sheet.',
        'THE FLOOR IS BUILT: land 1\'s painted floor as the game\'s own window draws it at the run\'s first tick (seed 20261202), cut at the palest and the darkest place of each window\'s still. The contact shadow and the dark outline are the game\'s.',
        'MEASURED: ' + '. '.join(said) + '.',
        'MEASURED before a sheet was written: the approved figure\'s painted width is the plan\'s length within 1 px in both windows; the painter laid every key of every clip; no two neighbouring stills that lay two keys are one picture.',
        f'THE KEYS are generated working pictures, NOT APPROVED (assets-src/body-la1-rookery-gargoyle/RECIPE.md says each take\'s model). Made on main {MAIN}.',
        look.STATUS,
    ]
    folder = os.path.join(HERE, 'proof')
    stem = f'Dusk Knight - {NAME} played by its painter tick by tick on land 1\'s painted floor beside {REF} (main {MAIN})'
    for f in os.listdir(folder):
        if f.startswith(stem):
            os.remove(os.path.join(folder, f))
    names = []
    def fits(rows):
        buf = io.BytesIO()
        S.legend(stack(rows), 'x' * 240, common).save(buf, 'JPEG', quality=92)
        return buf.tell() <= S.LIMIT * 0.97

    # a sheet over the limit is parted where it stands: as many rows a file as the limit holds
    sheets = []
    for rows, where in [(parts[w], f'{S.WINDOWS[w]} at 100 percent') for w in SHOWN] + [(part3, f'wide at {ZOOM}00 percent')]:
        held = []
        for r in rows:
            if held and not fits(held + [r]):
                sheets.append((held, where))
                held = []
            held.append(r)
        sheets.append((held, where))
    for n, (rows, where) in enumerate(sheets):
        sheet = S.legend(stack(rows), f'{NAME}: AS ITS PAINTER PLAYS IT, tick by tick, at the game\'s size on land 1\'s painted floor: the wingbeats, the Dive whole, the death, a hit, the arrival and the idle; {where} (part {n + 1} of {len(sheets)}; each row is named over it)', common)
        name = f'{stem}, part {n + 1} of {len(sheets)}, {where} - {sheet.width}x{sheet.height}.jpg'
        size = S.write(sheet, os.path.join(folder, name))
        names.append({'sheet': name, 'bytes': size})
        print(f'{name}  {size} bytes')
    json.dump({'tree': S.tree(), 'drawnL': drawn_l, 'every': EVERY, 'stepHz': hz, 'browser': play['browser'], 'windows': measures, 'sheets': names},
              open(os.path.join(folder, 'play-measures.json'), 'w'), indent=1)


def stack(rows):
    out = Image.new('RGB', (max(r.width for r in rows), sum(r.height for r in rows)), S.BAND)
    y = 0
    for r in rows:
        out.paste(r, (0, y))
        y += r.height
    return out


if __name__ == '__main__':
    main()
