#!/usr/bin/env python3
"""The Camp Looter AS HIS PAINTER PLAYS HIM, tick by tick, at the game's size on land 1's painted floor (the
lead's ruling of Dec 5, 2026, 1:52 PM MT, B: "The first play sheet shows the run and the Sprint tick by tick on
the floor: if the rise hops there ... one take of the rise is yours without asking"). The Siege Sapper's
play-proof.py with this body's name and card: THE RUN and THE SPRINT at EVERY TICK (the Sprint is the run's four
keys at the Sprint's own rate: src/world/bodies/clip.ts, BodyClips.burst), the Back Kick whole (tell, strike,
recovery), the death, a hit, the arrival, the idle. The main the sheet was made on is in its name (MAIN=).

Run: node src/world/bodies/dev/still.mjs --seed 20261202 --floor painted
     MAIN=<short sha> python3 assets-src/body-la1-camp-looter/play-proof.py

The script cuts the palest and the darkest place of each shown window's still of the floor, has the bodies'
dev page draw the body alone by the game's own painter (src/world/bodies/dev/still.mjs --play --tick walk,burst:
the run and the Sprint a still a tick, the other clips a still every EVERY ticks; each on the page's flat ground
with no shadow, for the measure, and on both places of the floor), and makes its sheets (JPEG, quality 92, the
legend on each): both windows at 100 percent on the palest and the darkest place; the wide window at ZOOM times,
nearest pixel, on the palest place. Under every cell: its tick, the key the painter laid, and the body's height
above the feet's line as measured on the flat still. MEASURED and printed: the height, the width and the count
of the body's pixels at every still; every key of every clip was laid; no two stills of a clip that lay two keys
are one picture (the script stops if they are). No size is typed: the windows' px a L are the stills' own, the
plan's length is read as in look-proof.py; EVERY, ZOOM, ACROSS and CLEAR are the sheet's own layout.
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
CARD = 'Back Kick'
ACROSS = 8          # cells in a row of the enlarged sheet
CLEAR = 0.15        # clear floor beside the widest key's reach, in L: the sheet's own layout
PAD = look.PAD
LINE = (255, 255, 255)
CLIPS = ['walk', 'burst', 'card', 'death', 'hit', 'arrival', 'idle']
TICKED = ('walk', 'burst')   # the clips stilled at every tick
WORDS = {'walk': 'THE RUN, EVERY TICK, one turn and its first key again', 'burst': 'THE SPRINT, EVERY TICK (the run\'s four keys at the Sprint\'s rate), one turn and its first key again',
         'card': 'THE BACK KICK: the tell, the strike, the recovery', 'death': 'THE DEATH',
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
    room = max(cell_l, 2 * size['size']['L'])   # the cut of the floor: no smaller than the cell on either side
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
                          '--tick', ','.join(TICKED), '--every', str(EVERY), '--cell', f'{cell_l:.4f}'], cwd=ROOT, capture_output=True, text=True)
    sys.stdout.write('\n'.join(l for l in run.stdout.splitlines() if l.startswith('bodies still')) + '\n')
    if reuse:
        print('PLAY_REUSE=1: the stills of the last run are laid out again; NOT a sheet to keep')
    if run.returncode != 0:
        sys.exit(f'STOPPED, no sheet written: the page\'s stills failed: {run.stderr[-600:]}')
    play = json.load(open(os.path.join(out, 'PLAY.json')))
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
        ref, got = S.at_length(approved, want, True, mean['palest'], f'{NAME}, {w}')
        measures[w]['approvedPx'] = got
        part1 = parts.setdefault(w, [])
        tail = []
        at_window = f'{S.WINDOWS[w].upper()} at 100 percent, {px_l:.2f} px a L, zoom {zoom:.2f}, the plan\'s length {want:.1f} px, the approved {REF} painted {got} px. '
        for clip in CLIPS:
            rows = sorted([s for s in stills if s['clip'] == clip], key=lambda s: s['file'])
            flat = [s for s in rows if s['floor'] is None]
            laid = {s['key'].split('/')[-1] for s in flat}
            sets = {'walk': ['move'], 'burst': ['move'], 'card': ['windup', 'strike', 'recovery'], 'death': ['death'], 'hit': ['hit'], 'arrival': ['arrival'], 'idle': ['idle']}[clip]
            wanted = {k for c in sets for k in keys_of[c]}
            # the card's last still may show the walk again; every key of the clip's own sets must have been laid
            if not wanted <= laid:
                sys.exit(f'STOPPED, no sheet written: {w}, {clip}: the painter never laid {sorted(wanted - laid)} in the stills')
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
                    cells.append((c, [f't {round(t["tick"], 1):g}', t['key'], f'{t["heightPx"]} px']))
                first = Image.open(os.path.join(ROOT, floors[w][place]['file'])).convert('RGB')
                cw, ch = cells[0][0].size
                first = first.crop(((first.width - cw) // 2, (first.height - ch) // 2, (first.width - cw) // 2 + cw, (first.height - ch) // 2 + ch))
                first.paste(ref, (cw // 2 - ref.width // 2, round(foot) - ref.height), ref)
                ImageDraw.Draw(first).line([(0, round(foot) - got), (cw, round(foot) - got)], fill=LINE, width=1)
                # the long clips (the card, the idle): the first still of every key and every second still; the others every still
                thin = [c for i, (c, t) in enumerate(zip(cells, table)) if clip not in ('card', 'idle') or i == 0 or t['key'] != table[i - 1]['key'] or t['tick'] % ((4 if clip == 'idle' else 2) * EVERY) == 0]
                every = [(first, [REF, 'approved', f'{got} px'])] + thin
                if clip in ('hit', 'arrival', 'idle'):
                    tail += [captioned(c, [clip.upper() if i == 0 else ''] + words, small) for i, (c, words) in enumerate(thin)]
                else:
                    part1.append(titled(look.row_of([captioned(c, words, small) for c, words in every]), f'{at_window}{WORDS[clip]}, on the {place} place of the floor', head))
                if w == 'wide' and place == 'palest' and clip in ('walk', 'burst', 'card', 'death'):
                    # enlarged: the run's and the Sprint's every tick, the card's as at 100 percent, the death's every still
                    pick = cells if clip in TICKED else thin if clip == 'card' else [c for c, t in zip(cells, table) if t['pixels'] > 0]
                    big = ImageFont.load_default(size=11 * 2)
                    up = [captioned(c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST), [' '.join(words)], big) for c, words in pick]
                    for i in range(0, len(up), ACROSS):
                        part3.append(titled(look.row_of(up[i:i + ACROSS]), f'WIDE at {ZOOM}00 percent, nearest pixel, on the palest place. {WORDS[clip]}' + (f', stills {i + 1} to {min(len(up), i + ACROSS)} of {len(up)}' if len(up) > ACROSS else ''), ImageFont.load_default(size=26)))
        part1.append(titled(look.row_of(tail), f'{at_window}A HIT, THE ARRIVAL, THE IDLE, on the palest place of the floor', head))
        walk, burst, death, card = (measures[w]['clips'][c] for c in ('walk', 'burst', 'death', 'card'))
        hs = [t['heightPx'] for t in walk]
        turns = {c: ', '.join(f'{k} {sum(1 for t in tb[:-1] if t["key"] == k)}' for k in keys_of['move']) for c, tb in (('run', walk), ('Sprint', burst))}
        said.append(f'{S.WINDOWS[w]} ({px_l:.2f} px a L, zoom {zoom:.2f}; the plan\'s {want:.1f} px, the approved figure painted {got} px): the run stands {min(hs)} to {max(hs)} px above the feet\'s line, tick by tick: {", ".join(str(t["heightPx"]) for t in walk)}; ticks a key in one turn of the run: {turns["run"]} ({len(walk) - 1} ticks), of the Sprint: {turns["Sprint"]} ({len(burst) - 1} ticks); '
                    f'the death, tick by tick, height x width: {", ".join(str(t["heightPx"]) + "x" + str(t["widthPx"]) for t in death)}; '
                    f'the Back Kick\'s keys, height and widest: {", ".join(k + " " + str(min(t["heightPx"] for t in card if t["key"] == k)) + " to " + str(max(t["heightPx"] for t in card if t["key"] == k)) + " px high, " + str(max(t["widthPx"] for t in card if t["key"] == k)) + " wide" for k in keys_of["windup"] + keys_of["strike"] + keys_of["recovery"])}')
    hz = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))['sim_step_hz']['value']
    common = [
        f'EVERY CELL IS DRAWN BY THE GAME\'S OWN PAINTER (src/world/bodies/regular.ts, the Regular column of src/world/bodies/plan.ts) from the packed keys, the body alone. THE RUN AND THE SPRINT: a still at EVERY tick of {hz} a second. The other clips: a still every {EVERY} ticks (of the long clips every second still, and the first still of every key). Under a cell: the tick, the key laid, the body\'s height above the feet\'s line.',
        f'THE FIRST CELL of a row at 100 percent is the approved {REF} (a cut of the approved sheet EN2, NOT a take) at the plan\'s length. THE WHITE HAIRLINE is the sheet\'s own, not the game\'s: the approved figure\'s top, the plan\'s length above the feet\'s line.',
        'THE SPRINT (game-plan/ENEMIES-rosters.md l.115, "Run speed (Sprint bursts when chased)") has no key of its own: the painter plays the run\'s four keys at the Sprint\'s pose rate of the clip table (game-plan/ENEMIES-behaviours.md l.623) while the speed the scene hands is over the half-way of the two gaits\' speeds (a pick). The page hands the Sprint\'s own speed of the plan. NO COIN IN THE AIR on any key (the stray coins are a row of the effects painter).',
        'THE BACK KICK (game-plan/ENEMIES-behaviours.md l.486 to l.500), 3 / 3 / 3: W1 plants the lead foot and looks over the shoulder, W2 raises the rear leg, W3 leaned away; S1 the rear leg shot out behind, S2 the chest bends into flight, S3 the leg comes under; R1 the shoulders tip, R2 catching the footing, R3 back to the run. The mark of the kick on the ground is not this painter\'s and is not drawn here.',
        'THE FLOOR IS BUILT: land 1\'s painted floor as the game\'s own window draws it at the run\'s first tick (seed 20261202), cut at the palest and the darkest place of each window\'s still. The contact shadow and the dark outline are the game\'s.',
        'MEASURED: ' + '. '.join(said) + '.',
        'MEASURED before a sheet was written: the approved figure\'s painted height is the plan\'s length within 1 px in both windows; the painter laid every key of every clip; no two neighbouring stills that lay two keys are one picture.',
        f'THE KEYS are generated working pictures, NOT APPROVED (assets-src/body-la1-camp-looter/RECIPE.md says each take\'s model). Made on main {MAIN}.',
        look.STATUS,
    ]
    folder = os.path.join(HERE, 'proof')
    stem = f'Dusk Knight - {NAME} played by his painter tick by tick on land 1\'s painted floor beside {REF} (main {MAIN})'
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
        sheet = S.legend(stack(rows), f'{NAME}: AS HIS PAINTER PLAYS HIM, at the game\'s size on land 1\'s painted floor: the run and the Sprint at every tick, the Back Kick, the death, a hit, the arrival and the idle; {where} (part {n + 1} of {len(sheets)}; each row is named over it)', common)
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
