#!/usr/bin/env python3
"""MOMENTS OF A BIG BODY AT PLAY, the game's own frames step by step: a hit while it walks, a hit while it stands,
a pose of its own, its death. One row a moment, each cell the body's own box of one frame.

Two calls. The frames of a clip are thrown away between them (a whole frame of the wide window is some MB):

  python3 src/world/bodies/big/dev/at-play-sheet.py cut <steps.json> <look> <part> <view dir> <cuts dir> <name>
        <steps.json> is what `dev/flinch-count.mjs <ride> --steps <look>` wrote: a row a step of the body's fight,
        read from the rules alone (the step, the rules' tick, the fight's word, the key and the clip the body's
        code named, whether a blow was sent and begins a flash, the view the rules show, where the body stands; and
        its dead body's steps). <view dir> is the --out of
            node tools/view.mjs --replay <the same ride> --tick <step> --window <w> --interface off --clip <s>
                 [--fps <n>] --keep-frames --no-still
        (the capture agent's tool, unedited: the build of the tree opened in the game's own page, the ride played
        again there, the canvas read). Each frame is cut to the body's box round its feet, as the rules' view and
        place say where they are, and kept under <cuts dir>/<name>/ with cuts.json (each frame's step and sha256,
        its box, the row of the rules for it). A frame whose step the record holds no row of STOPS the cut.

  python3 src/world/bodies/big/dev/at-play-sheet.py lay <steps.json> <look> <cuts dir> <main's sha> <part> "<the body's name>"
        "<what the sheet shows, in words>" "<what the pack is, in words>" "<a line of what is seen>"
        "<name>=<the row's words>=<step>,<step>,...[=<steps.json of this row>]" ... [times=<n>]
        One row a spec, its cells the cuts of those steps, left to right, each pixel TIMES times (nearest; `times=<n>`
        among the specs asks another whole count for the sheet, said in its legend, its name and its record).
        A row may name a steps record of its own: the same ride counted in another build of the body's code (a
        LOOK built in the working tree alone beside the game as it is: the rules are the same, the keys are not).
        Rows of one sheet may be clips of more than one Flashing: then each row's line says its own.
        Nothing is laid over a cell. Under each cell, read from <steps.json> as it lies now (the cut's own copy of
        the rules' row is not used): the step and the rules' tick, what the rules said (the fight's word alive; how
        many ticks it is dead), the key the body's code named for that step in the rules (dev/flinch-count.mjs: the
        count, NOT read from the picture), and whether a blow was sent on it and begins a flash, or a status's tick.
        Where the record holds a count of the body's crank for the step (`crank`: the scene's own reading of the
        rules), the cell says the ticks left of it and the bow's picture the body's code names with it.

The box: the part's farthest side and highest top of src/world/bodies/big/tops.json at the clip's most pixels a
L, and this sheet's margins (a frame is cut with wider ones than a cell is laid with). The sheet and its record go to assets-src/<part>/proof/. MEASURED and written in the
record: of each pair of neighbours of a row, how many pixels differ (a pair that is one picture is said so). A
Level Up hand the recorder holds longer than it stood (tools/views.mjs, HAND_HELD) adds copies of its last picture:
they are passed over, proved to be that picture again, and a cell says where a hand stood open on its step. Reads no clock and no random
number, calls no git; no number of the game is typed (the margins and TIMES are this sheet's).
"""
import hashlib, json, math, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..'))
SRC = os.path.join(ROOT, 'assets-src')
sys.path.insert(0, os.path.join(SRC, 'body-common'))
import differ as D   # noqa: E402
import sheet as S    # noqa: E402

SIDE_L, OVER_L, UNDER_L = 0.45, 0.25, 0.55   # the margins a frame is cut with round the body's box, in L
LAID = (0.3, 0.15, 0.45)                     # the margins a cell is laid with (a sheet of four rows must stay under the proof rule's bytes)
TIMES, GAP, LABEL, BACK = 2, 10, 17, (14, 14, 14)


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def rows_of(steps, look):
    record = json.load(open(steps))
    found = [(ride, f) for ride in record['rides'] for f in ride.get('fights', []) if f.get('look') == look and f.get('rows')]
    if len(found) != 1:
        sys.exit(f'{steps}: {len(found)} fights of {look} with rows (flinch-count.mjs --steps {look}, ONE ride)')
    ride, fight = found[0]
    ride['share'] = record['share']
    return ride, {r['step']: r for r in fight['rows']}


def cut(steps, look, part, view_dir, cuts_dir, name):
    ride, by = rows_of(steps, look)
    view = json.load(open(os.path.join(view_dir, 'view.json')))
    clips = [f for f in view['files'] if f['kind'] == 'clip']
    if len(clips) != 1:
        sys.exit(f'{view_dir}: view.json holds {len(clips)} clips')
    clip = clips[0]
    if os.path.normpath(view['replay']) != os.path.normpath(ride['ride']):
        sys.exit(f"the clip is of {view['replay']}, the steps of {ride['ride']}")
    if clip['interface'] is not False:
        sys.exit('the clip holds the interface')
    # the ride's own pictures: a Level Up hand that stood fewer pictures than the recorder holds one is held on its
    # last picture (tools/views.mjs, heldSource: the copies come right after that picture, before the ride's next);
    # the copies are passed over here, and a cell says the hand that stood open on its step
    ride_pictures = clip.get('ridePictures', clip['pictures'])
    if ride_pictures + sum(h['added'] for h in clip['held']) != clip['pictures']:
        sys.exit(f"{clip['pictures']} pictures are not the ride's {ride_pictures} and the held ones")
    every = (clip['lastStep'] - clip['firstStep']) / (ride_pictures - 1)
    if every != int(every):
        sys.exit(f"{ride_pictures} pictures over the steps {clip['firstStep']} to {clip['lastStep']}: not a whole count of steps apart")
    every = int(every)
    hands = {}
    for h in clip['held']:
        for k in range(h['stood']):
            hands[h['step'] - k * every] = h['hand']
    frames = os.path.join(ROOT, clip['frames'])
    top = json.load(open(os.path.join(ROOT, 'src', 'world', 'bodies', 'big', 'tops.json')))['parts'][part]
    want = [clip['firstStep'] + n * every for n in range(ride_pictures)]
    # a clip may run on past the last step the rules' record holds a row for (the dead body is laid no more): those
    # pictures are passed over and counted; a step with no row BEFORE the last row is a fault
    last_row = max(by)
    past = [s for s in want if s > last_row]
    missing = [s for s in want if s not in by and s <= last_row]
    if missing:
        sys.exit(f'no row of the rules for the steps {missing[:6]} of the clip')
    most = max(clip['width'] / by[s]['view']['w'] for s in want if s in by)
    cw = 2 * math.ceil((top['sideL'] + SIDE_L) * most)
    up, down = math.ceil((top['topL'] + OVER_L) * most), math.ceil(UNDER_L * most)
    out = os.path.join(cuts_dir, name)
    os.makedirs(out, exist_ok=True)
    cells, outside = [], 0
    for j, s in enumerate(want):
        if s > last_row: continue
        n = j + sum(h['added'] for h in clip['held'] if h['step'] < s)
        path = os.path.join(frames, f'frame-{n:05d}.png')
        im = Image.open(path).convert('RGB')
        if im.size != (clip['width'], clip['height']):
            sys.exit(f'{path}: {im.size}')
        r = by[s]
        v = r['view']
        px = im.width / v['w']
        fx, fy = (r['body']['x'] - (v['x'] - v['w'] / 2)) * px, (r['body']['y'] - (v['y'] - v['h'] / 2)) * px
        box = (round(fx - cw / 2), round(fy - up), round(fx - cw / 2) + cw, round(fy - up) + up + down)
        if box[0] < 0 or box[1] < 0 or box[2] > im.width or box[3] > im.height:
            outside += 1   # PIL fills what lies outside the frame with black; the sheet says how many
        file = f's{s}.png'
        im.crop(box).save(os.path.join(out, file))
        cells.append({'step': s, 'file': file, 'frame': f'frame-{n:05d}.png', 'frameSha256': sha(path), 'box': list(box), 'feetPx': [round(fx, 2), round(fy, 2)], 'pxAL': round(px, 4), 'hand': hands.get(s),
                      'rules': {k: r[k] for k in ('tick', 'word', 'key', 'clip', 'hit', 'guarded', 'held', 'speed', 'dead', 'alpha') if k in r}})
    json.dump({'name': name, 'look': look, 'part': part, 'steps': os.path.relpath(steps, ROOT), 'ride': ride['ride'], 'rideSteps': ride['steps'], 'level': ride.get('level'), 'seed': ride.get('seed'),
               'view': {k: view[k] for k in ('commit', 'dirty', 'capRow', 'flashing', 'interface', 'drawing', 'builtNow', 'stepHz')},
               'clip': {k: clip[k] for k in ('window', 'width', 'height', 'firstStep', 'lastStep', 'firstTick', 'lastTick', 'pictures', 'ridePictures', 'held', 'fps', 'sha256', 'replaySha256', 'flashingTold', 'stateEqual', 'checkpointsMet')},
               'everySteps': every, 'cell': [cw, up + down], 'feetInTheCell': [cw // 2, up], 'mostPxAL': round(most, 4), 'cellsPartlyOutsideTheWindow': outside, 'picturesPastTheLastRowOfTheRules': len(past), 'cells': cells},
              open(os.path.join(out, 'cuts.json'), 'w'), indent=1)
    for h in clip['held']:
        # proved: the copies the recorder added are the hand's last picture again
        at = want.index(h['step']) + sum(o['added'] for o in clip['held'] if o['step'] < h['step'])
        last = sha(os.path.join(frames, f'frame-{at:05d}.png'))
        if any(sha(os.path.join(frames, f'frame-{at + k:05d}.png')) != last for k in range(1, h['added'] + 1)):
            sys.exit(f"{h['hand']}: the {h['added']} pictures after frame {at} are not that picture again")
    print(f"cut {name}: {len(cells)} frames, steps {cells[0]['step']} to {cells[-1]['step']}, one every {every}; a cell {cw}x{up + down} px at {most:.2f} px a L; {outside} partly outside the window; {len(past)} pictures past the last row of the rules passed over; "
          f"{len(clip['held'])} Level Up hands stand in it ({', '.join(f'{h["hand"]} to step {h["step"]}, {h["stood"]} pictures' for h in clip['held']) or 'none'}); the build of {view['commit'][:8]}{' with uncommitted files' if view['dirty'] else ''}, Flashing {clip['flashingTold']}")


def words(c, r):
    first = f"step {c['step']}, tick {r['tick']}"
    if 'dead' in r:
        return [first, f"DEAD {r['dead']} ticks: {r['key']}", f"strength {r['alpha']:g}; {c['pxAL']:.1f} px a L" + ('; LEVEL UP HAND' if c.get('hand') else '')]
    key = r['key'] + (f" ({r['clip']})" if r.get('clip') and not r['key'].startswith(r['clip']) else '')
    hit = ('A BLOW SENT: A FLASH BEGINS' if r['flash'] else 'A BLOW SENT, inside the rest between two flashes') if r['hit'] else "a status's tick sent: no blow" if r['status'] else 'a guarded hit sent' if r['guarded'] else 'no hit sent'
    # a step the scene hands the item a count of its crank on: the count, and the bow's picture the body's code names with it
    crank = f"; crank {r['crank']['left']} left: {r['crank']['picture']}" if r.get('crank') else ''
    return [first, f"{r['word']}: {key}{crank}", hit + ('; HELD' if r['held'] else '')]


def lay(steps, look, cuts_dir, main, part, body, what, pack, seen, specs):
    TIMES = next((int(s[len('times='):]) for s in specs if s.startswith('times=')), globals()['TIMES'])
    specs = [s for s in specs if not s.startswith('times=')]
    records = {}

    def rows_in(path):
        # a steps record, read once: its ride and its rows by step, counted at the share the capture draws
        if path not in records:
            records[path] = rows_of(path, look)
            if records[path][0]['share'] != 1:
                sys.exit(f"{path}: the steps were counted at the share {records[path][0]['share']}: the capture's pictures are the share 1 (flinch-count.mjs --share 1)")
        return records[path]
    ride = rows_in(steps)[0]
    top = json.load(open(os.path.join(ROOT, 'src', 'world', 'bodies', 'big', 'tops.json')))['parts'][part]
    font = ImageFont.load_default(size=LABEL - 3)
    title_font = ImageFont.load_default(size=LABEL + 3)
    bands, record, first = [], [], None
    for spec in specs:
        name, said, wanted, own = (spec.split('=') + [None])[:4]
        ride, rules = rows_in(own or steps)
        cuts = json.load(open(os.path.join(cuts_dir, name, 'cuts.json')))
        first = first or cuts
        if (cuts['ride'], cuts['view']['commit'], cuts['clip']['window']) != (first['ride'], first['view']['commit'], first['clip']['window']):
            sys.exit(f'{name}: of another ride, build or window than {first["name"]}')
        if os.path.normpath(cuts['ride']) != os.path.normpath(ride['ride']) or cuts['look'] != look:
            sys.exit(f'{name}: cut of {cuts["ride"]}, the steps are of {ride["ride"]}')
        by = {c['step']: c for c in cuts['cells']}
        picked = [int(s) for s in wanted.split(',')]
        gone = [s for s in picked if s not in by]
        if gone:
            sys.exit(f'{name}: no cut of the steps {gone}')
        # a cell: the cut, cut again to the laid margins round the same feet
        most, (fx, fy) = cuts['mostPxAL'], cuts['feetInTheCell']
        half, up, down = math.ceil((top['sideL'] + LAID[0]) * most), math.ceil((top['topL'] + LAID[1]) * most), math.ceil(LAID[2] * most)
        inner = (fx - half, fy - up, fx + half, fy + down)
        if inner[0] < 0 or inner[1] < 0 or inner[2] > cuts['cell'][0] or inner[3] > cuts['cell'][1]:
            sys.exit(f'{name}: the laid box {inner} leaves the cut {cuts["cell"]}')
        cells = [Image.open(os.path.join(cuts_dir, name, by[s]['file'])).convert('RGB').crop(inner) for s in picked]
        pairs = []
        for k in range(len(cells) - 1):
            differs, seen_px = D.measure(cells[k], cells[k + 1])
            pairs.append({'steps': [picked[k], picked[k + 1]], 'pxThatDiffer': differs, 'byMoreThanSeen': seen_px})
        for s in picked:
            # the place the cut was made by is the place the record holds now
            was = by[s]['rules']
            if s not in rules or rules[s]['tick'] != was['tick']:
                sys.exit(f'{name}: step {s}: the record holds another tick than the cut was made by')
        bands.append((said, cells, [words(by[s], rules[s]) for s in picked], cuts))
        record.append({'name': name, 'row': said, 'stepsRecord': os.path.basename(own or steps), 'flashingTold': cuts['clip']['flashingTold'], 'steps': picked, 'cell': list(cells[0].size), 'feetInTheCell': [half, up], 'mostPxAL': cuts['mostPxAL'], 'clip': cuts['clip'], 'everySteps': cuts['everySteps'],
                       'cells': [{**{k: v for k, v in by[s].items() if k != 'rules'}, 'rules': {k: rules[s][k] for k in ('tick', 'word', 'key', 'clip', 'crank', 'hit', 'flash', 'status', 'guarded', 'held', 'speed', 'dead', 'alpha') if k in rules[s]}} for s in picked], 'neighbours': pairs, 'neighboursThatAreOnePicture': sum(1 for p in pairs if p['pxThatDiffer'] == 0)})
        print(f"{name}: {len(cells)} cells; neighbours that are one picture: {record[-1]['neighboursThatAreOnePicture']} of {len(pairs)}")
    # a column is as wide as the widest cell, and as the widest line under a cell where the cells are narrower than their words
    ruler = ImageDraw.Draw(Image.new('RGB', (1, 1)))
    col = max(max(c.width for _, cells, _, _ in bands for c in cells) * TIMES, math.ceil(max(ruler.textlength(line, font=font) for _, _, labels, _ in bands for three in labels for line in three)) + 4) + GAP
    told = sorted({cuts['clip']['flashingTold'] for _, _, _, cuts in bands})
    width = GAP + max(len(cells) for _, cells, _, _ in bands) * col
    height = sum(GAP + LABEL + 8 + max(c.height for c in cells) * TIMES + 3 * LABEL + GAP for _, cells, _, _ in bands)
    grid = Image.new('RGB', (width, height), BACK)
    draw, y = ImageDraw.Draw(grid), 0
    for said, cells, labels, cuts in bands:
        y += GAP
        draw.text((GAP, y), said + (f" [Flashing {cuts['clip']['flashingTold']}]" if len(told) > 1 else ''), font=title_font, fill=(255, 222, 150))
        y += LABEL + 8
        tall = max(c.height for c in cells) * TIMES
        for k, c in enumerate(cells):
            big = c.resize((c.width * TIMES, c.height * TIMES), Image.NEAREST)
            grid.paste(big, (GAP + k * col, y))
            for n, line in enumerate(labels[k]):
                draw.text((GAP + k * col + 2, y + tall + 2 + n * LABEL), line, font=font, fill=(236, 236, 236))
        y += tall + 3 * LABEL + GAP
    v, c = first['view'], first['clip']
    win = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))['windows'][c['window']]
    lines = [f"{body} AT PLAY IN THE GAME ITSELF, {win['name']} ({c['width']}x{c['height']}), each pixel {TIMES} times; a cell is the body's own box of one frame, nothing laid over it, the interface not drawn. One row a moment, left to right in time.",
             f"THE GAME'S OWN FRAMES: the ride {os.path.basename(first['ride'])} ({first['level'] + ', ' if first['level'] else ''}seed {first['seed']}, {first['rideSteps']} steps, recorded in this window's own shape), played again by tools/view.mjs, unedited, "
             f"in the build of {v['commit']}{' with uncommitted files (dev tools of this folder; of the build none but what the line THE PACK and the line of a row name)' if v['dirty'] else ', no uncommitted file'}; Flashing {told[0] if len(told) == 1 else 'as each row says (' + ', '.join(told) + ')'}; drawn in {v['drawing']}. No dev page draws a pixel of it.",
             f'THE PACK: {pack}',
             f"UNDER EACH CELL, from the rules alone (src/world/bodies/big/dev/flinch-count.mjs --steps; NOT read from the picture): the step and the rules' tick; the fight's word and the key the body's code names at the share {ride['share']:g} of that tick (the capture draws the state as it is, the share 1: src/capture/game-interface.ts, gamePng) "
             f"(a dead body: the ticks since it died, the key and the strength its death's pose names); where the scene hands the body a count of its crank, the ticks left of it and the bow's picture the code names with it; whether a blow of it was sent on that step (a hit no guard halved and no tick of a status) and whether it begins a flash by the scene's rest between two flashes. The rules' tick stands still while a Level Up hand is open (said under the cell: LEVEL UP HAND).",
             seen,
             f'This tree was made from main {main}.']
    title = f'Dusk Knight - WORK IN PROGRESS - {body}: {what} at play in the game itself, {win["name"]}'
    out = S.legend(grid, title, lines)
    file = f'Dusk Knight - Work In Progress - {body}, {what} at play in the game itself, {win["name"]} at {TIMES * 100} percent, main {main[:8]} - {out.width}x{out.height}.jpg'
    proof = os.path.join(SRC, part, 'proof')
    size = S.write(out, os.path.join(proof, file))
    json.dump({'sheet': file, 'bytes': size, 'sha256': sha(os.path.join(proof, file)), 'madeFrom': main, 'build': v, 'ride': {'path': first['ride'], 'sha256': c['replaySha256'], 'steps': first['rideSteps'], 'level': first['level'], 'seed': first['seed']},
               'window': c['window'], 'times': TIMES, 'pack': pack, 'seen': seen, 'rows': record},
              open(os.path.join(proof, 'AT-PLAY-' + '-'.join(r['name'] for r in record) + '.json'), 'w'), indent=1)
    print(file, size)


if __name__ == '__main__':
    if len(sys.argv) >= 8 and sys.argv[1] == 'cut':
        cut(*sys.argv[2:8])
    elif len(sys.argv) >= 12 and sys.argv[1] == 'lay':
        lay(*sys.argv[2:11], sys.argv[11:])
    else:
        sys.exit(__doc__)
