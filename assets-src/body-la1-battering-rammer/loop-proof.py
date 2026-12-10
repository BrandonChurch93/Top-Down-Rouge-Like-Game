#!/usr/bin/env python3
"""The walk of the Battering Rammer as a loop at the clip's own rate, at the game's size on land 1's painted floor
beside the regular Boar Raider's walk, BEFORE the walk is cut for a pack (the lead's order of Dec 4, 2026, 9:21 AM
MT: "lay its six keys as a loop at the clip's own rate at the game's size (a strip tick by tick and a clip of
three seconds, on land 1's floor beside the regular Boar Raider's walk), and say what a fresh eye sees: a tread or
a hop"). By script, no take.

Run: python3 assets-src/body-la1-battering-rammer/loop-proof.py <FACTS of a still of the game> <the walk's take
     under original/> <a folder with the Boar Raider's part.json and keys/move-<n>.png> <a folder for the clip>

What is read and what is typed. Nothing of the game is typed:
  the step rate                `sim_step_hz` of src/data/settings.json;
  the keys and the pose rates  the row Move of the clip table (src/data/plan-tables/ENEMIES-behaviours.json,
                               game-plan/ENEMIES-behaviours.md l.624): the column Heavy at the Rammer's gait, the
                               column Regular at the Boar Raider's; the gaits from src/data/rosters.json;
  the drawn lengths            the Rammer's from the plan's table (BALANCE-feel, the row Heavy), the Boar Raider's
                               from its own part.json (size.L over size.px, as its builder packs it);
  the key at a tick            the code's rule (src/world/bodies/clip.ts, `even` and `keyAt`): key = the whole part
                               of tick * rate / step rate, round the clip. The keys change by a cut. The code's
                               squash and lean on a walking body are NOT laid here, and the body is not moved over
                               the floor: both stand in place, so a rise is the painting's own.
How the Rammer's keys are laid: the take's figures parted by their clear columns, all scaled by ONE factor (the
one that brings the first figure, asked as an unchanged copy of EN2-2, to the plan's length), each with its lowest
paint on one line and the middle of its paint's weight on one column: the way /root/bodies_builder's cut-keys.py
sets a key on its canvas (assets-src/body-la1-boar-raider/cut-keys.py at 977a6dbb).

PROVED before a file is written: the take holds the keys the table names and one figure more; no two keys are one
picture; no two neighbouring frames of the clip that show different keys are one picture; the strip's cells differ
where the key differs.
"""
import hashlib, importlib.util, json, os, re, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S  # noqa: E402

spec = importlib.util.spec_from_file_location('look_proof', os.path.join(HERE, 'look-proof.py'))
LP = importlib.util.module_from_spec(spec)
spec.loader.exec_module(LP)

NAME, MATE = 'Battering Rammer', 'Boar Raider'
SECONDS = 3        # the clip's length: the lead's word
ZOOM = 3
PAD = 6            # px between cells: a picture's own layout
PER_ROW = 12       # cells a row of the strip
FOOT = 0.84        # where the feet stand down a cell, as a share of its height
ROOM_W, ROOM_H = 2.6, 1.7   # a cell in drawn lengths of the Rammer: the two bodies side by side, the tallest key under its top
APART = 0.62       # the two bodies' feet stand this share of a cell apart


def data(path):
    return json.load(open(os.path.join(ROOT, 'src/data', path)))


def move_row():
    for table in data('plan-tables/ENEMIES-behaviours.json')['tables']:
        head = table['header']
        if head[:2] == ['Clip', 'Regular']:
            row = next(r for r in table['rows'] if r[0] == 'Move')
            return {h.split(' ')[0]: c for h, c in zip(head, row)}
    sys.exit('The clip table has no row Move')


def gait_of(name):
    for land in data('rosters.json')['lands']:
        for body in land['bodies']:
            if body['name'] == name:
                classes = body['fields']['Stats']['classes']
                return (classes.get('gait') or classes.get('speed'))['class']
    sys.exit(f'The rosters name no {name}')


def rate(cell, gait, what):
    """The keys and the poses a second at `gait`, read from a cell of the row Move."""
    keys = int(re.match(r'(\d+) frames', cell).group(1))
    found = re.search(r'(\d+) frames/s at ' + gait, cell) or re.search(r'(\d+) at ' + gait, cell) or re.search(r'(\d+) ' + gait + r'\b', cell) or re.search(r'(\d+) frames/s ' + gait, cell)
    if not found:
        sys.exit(f'The row Move gives {what} no rate at {gait}: {cell}')
    return keys, int(found.group(1))


def anchored(fig):
    """(the middle of the paint's weight, in px from the figure's left)."""
    a = np.asarray(fig)[..., 3].astype(float).sum(axis=0)
    return float((a * (np.arange(fig.width) + 0.5)).sum() / a.sum())


def lay(floor, fig, cx, foot_y):
    floor.paste(fig, (round(cx - anchored(fig)), foot_y - fig.height), fig)


def font(px):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(f):
            return ImageFont.truetype(f, px)
    return ImageFont.load_default()


def main():
    facts_path, take, mate_dir, clip_dir = sys.argv[1:5]
    facts = json.load(open(facts_path))
    st = next(s for s in facts['stills'] if s.get('window') == 'wide' and s.get('painter') == 'item')
    still_file = os.path.join(os.path.dirname(os.path.abspath(facts_path)), os.path.basename(st['file']))
    if hashlib.sha256(open(still_file, 'rb').read()).hexdigest() != st['sha256']:
        sys.exit('STOPPED, nothing written: the still is not the file its FACTS name (sha256 differs)')
    still = Image.open(still_file).convert('RGB')
    top = round(still.height * facts['topStrip']['wide']) if facts.get('topStrip') else 0
    game = st['pxPerL']
    hz = data('settings.json')['sim_step_hz']['value']
    row = move_row()
    gait, mate_gait = gait_of(NAME), gait_of(MATE)
    n, per_s = rate(row['Heavy'], gait, NAME)
    mate_n, mate_per_s = rate(row['Regular'], mate_gait, MATE)
    drawn_l = LP.plan_length()

    figs = LP.figures(os.path.join(HERE, take))
    if len(figs) != n + 1:
        sys.exit(f'STOPPED, nothing written: {take} holds {len(figs)} figures, the table\'s {n} keys and one more were asked')
    k = drawn_l * game / figs[0].width
    keys = [g.resize((max(1, round(g.width * k)), max(1, round(g.height * k))), Image.LANCZOS) for g in figs[1:]]
    if len({g.tobytes() for g in keys}) != n:
        sys.exit('STOPPED, nothing written: two keys of the walk are one picture')

    part = json.load(open(os.path.join(mate_dir, 'part.json')))
    mate_names = part['looks'][0]['sets']['move']
    if len(mate_names) != mate_n:
        sys.exit(f'STOPPED, nothing written: the {MATE} holds {len(mate_names)} walk keys, the table says {mate_n}')
    mk = part['size']['L'] * game / part['size']['px']
    mate_files = [os.path.join(mate_dir, next(f['file'] for f in part['frames'] if f['name'] == m)) for m in mate_names]
    mate_shas = {os.path.basename(f): hashlib.sha256(open(f, 'rb').read()).hexdigest() for f in mate_files}
    mates = []
    for f in mate_files:
        g = S.trimmed(Image.open(f))
        mates.append(g.resize((max(1, round(g.width * mk)), max(1, round(g.height * mk))), Image.LANCZOS))

    # the floor: the evenest clean cut of the still that holds a cell (the least spread of its greys), so that no
    # road's line or prop crosses a body: the first sheet's search, by evenness and not by paleness
    cw, ch = round(drawn_l * game * ROOM_W), round(drawn_l * game * ROOM_H)
    a = np.asarray(still).astype(np.int16)
    foul = ((a[..., 2] - a[..., 0] > LP.BLUE) & (a[..., 2] - a[..., 1] > 0)) | (a.max(axis=2) < LP.DARK)
    step = max(1, round(ch * LP.STEP))
    cuts = []
    for y in range(top, still.height - ch + 1, step):
        for x in range(0, still.width - cw + 1, step):
            if not foul[y:y + ch, x:x + cw].any():
                grey = a[y:y + ch, x:x + cw].astype(np.float64).mean(axis=2)
                cuts.append((float(grey.std()), x, y))
    if not cuts:
        sys.exit('STOPPED, nothing written: the still holds no clean cut of the floor as large as a cell')
    cuts.sort()
    _, fx, fy = cuts[0]
    floor = still.crop((fx, fy, fx + cw, fy + ch))
    foot_y, x_a, x_b = round(ch * FOOT), round(cw * (1 - APART) / 2 + cw * 0.04), round(cw * (1 + APART) / 2 + cw * 0.04)
    tallest = max(g.height for g in keys)
    if tallest > foot_y or max(g.width for g in keys) > cw * APART:
        sys.exit('STOPPED, nothing written: a key does not fit its cell')

    def key_at(tick, keys_n, rate_s):
        return int(tick * rate_s // hz) % keys_n

    def frame(tick):
        c = floor.copy()
        lay(c, keys[key_at(tick, n, per_s)], x_a, foot_y)
        lay(c, mates[key_at(tick, mate_n, mate_per_s)], x_b, foot_y)
        return c

    loop = n * hz // per_s
    if loop * per_s != n * hz:
        sys.exit('STOPPED, nothing written: the loop is no whole number of ticks; the strip would cut a key short')
    cells = [frame(t) for t in range(loop)]
    for t in range(1, loop):
        same_keys = key_at(t, n, per_s) == key_at(t - 1, n, per_s) and key_at(t, mate_n, mate_per_s) == key_at(t - 1, mate_n, mate_per_s)
        if (cells[t].tobytes() == cells[t - 1].tobytes()) != same_keys:
            sys.exit(f'STOPPED, nothing written: tick {t} and the tick before it do not differ as their keys do')

    # what motion shows, MEASURED on the keys at the game's size
    tops = [g.height for g in keys]
    boxes = [[g.width, g.height] for g in keys]
    helm = max(tops) - min(tops)

    # the strip: one loop of the Rammer tick by tick, then its six keys at 300 percent under a line at the tallest key's top
    f_small = font(11)
    label_h = 16
    rows = []
    for r0 in range(0, loop, PER_ROW):
        rw = Image.new('RGB', (PER_ROW * (cw + PAD) + PAD, ch + label_h + 2 * PAD), S.BAND)
        d = ImageDraw.Draw(rw)
        for i, t in enumerate(range(r0, min(loop, r0 + PER_ROW))):
            x = PAD + i * (cw + PAD)
            rw.paste(cells[t], (x, PAD))
            d.text((x + 2, PAD + ch + 2), f'tick {t}   key {key_at(t, n, per_s) + 1} | {key_at(t, mate_n, mate_per_s) + 1}', font=f_small, fill=S.WORDS)
        rows.append(rw)
    zw = max(g.width for g in keys) * ZOOM + 4 * PAD
    zh = round(tallest * ZOOM * 1.12) + 2 * PAD
    zoom = Image.new('RGB', (n * (zw + PAD) + PAD, zh + label_h + 2 * PAD), S.BAND)
    d = ImageDraw.Draw(zoom)
    names = ['near step', 'heel plant', 'rise', 'far step', 'drop', 'shoulder lag']
    for i, g in enumerate(keys):
        cellz = floor.resize((zw, zh), Image.LANCZOS)
        big = g.resize((g.width * ZOOM, g.height * ZOOM), Image.NEAREST)
        base = zh - PAD
        cellz.paste(big, (round(zw / 2 - anchored(g) * ZOOM), base - big.height), big)
        dz = ImageDraw.Draw(cellz)
        dz.line([(0, base - tallest * ZOOM), (zw, base - tallest * ZOOM)], fill=(255, 222, 150), width=1)
        dz.line([(0, base - min(tops) * ZOOM), (zw, base - min(tops) * ZOOM)], fill=(150, 200, 255), width=1)
        x = PAD + i * (zw + PAD)
        zoom.paste(cellz, (x, PAD))
        d.text((x + 2, PAD + zh + 2), f'key {i + 1}, {names[i] if i < len(names) else ""}: {g.width}x{g.height} px', font=f_small, fill=S.WORDS)
    width = max(r.width for r in rows + [zoom])
    sheet = Image.new('RGB', (width, sum(r.height for r in rows) + zoom.height), S.BAND)
    y = 0
    for r in rows + [zoom]:
        sheet.paste(r, (0, y))
        y += r.height
    heights = ', '.join(str(h) for h in tops)
    out = S.legend(sheet, f'{NAME}: the walk as a loop at the clip\'s own rate, tick by tick at the game\'s size on land 1\'s painted floor beside the regular {MATE}\'s walk. A WORKING PICTURE, not approved.', [
        f'ROWS 1 to {len(rows)}: one loop of the {NAME}\'s walk, a cell a tick of the rules ({hz} a second), left to right and down: {n} keys at {per_s} a second ({gait}, the column Heavy of the clip table), so a key stands {hz // per_s} ticks and the loop is {loop} ticks. In each cell the {NAME} on the left and the regular {MATE} on the right ({mate_n} keys at {mate_per_s} a second, {mate_gait}, the column Regular). Under a cell: the tick, then the key the {NAME} shows | the key the {MATE} shows.',
        f'THE SIZE: 100 percent of the wide window as the game drew it in the committed replay {st["replay"]} at tick {st["tick"]} ({game:.2f} px a L); the floor is the evenest clean cut of that still, the game\'s own pixels. The {NAME} at the plan\'s {drawn_l} L along its lunge (ONE factor for every key; its upright keys stand taller than that length: said under SIZE below); the {MATE} at its own {part["size"]["L"]} L.',
        f'LAST ROW: the six keys again at {ZOOM}00 percent, nearest pixel, feet on one line, with the pose each was asked as and its size at the game\'s size. The pale line is the top of the tallest key, the blue line the top of the lowest: the heights are {heights} px at the game\'s size, {helm} px between the lowest and the tallest, {helm / max(tops) * 100:.0f} percent of the tallest.',
        f'SIZE, for Brandon: the body keeps ONE scale in all its keys, set so that its approved lunge EN2-2 is as long as the plan\'s {drawn_l} L. Standing up in its walk it is taller than its lunge is long: the tallest walk key is {max(tops) / (drawn_l * game) * 100 - 100:.0f} percent over the plan\'s length.',
        f'HOW IT IS LAID: the keys change by a cut, as the game changes them; the code\'s own squash and lean on a walking body are NOT laid and the bodies stand in place (the game moves them over the floor). Each key stands with its lowest paint on one line and the middle of its paint\'s weight on one column, the bodies\' builder\'s way of a canvas.',
        f'NOT BUILT: the {NAME}\'s keys are figures of the working take `{take}` parted by this script: not cut for a pack, no shadow, no outline pair, not in the game. The {MATE}\'s keys are its builder\'s cut keys (agent/world-bodies 977a6dbb).',
        f'MEASURED before this sheet was written: {n} keys, {n} different pictures; every tick of the strip differs from the tick before it exactly where a key changes.',
        'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.',
    ])
    which = 'take ' + re.match(r't(\d+)_', os.path.basename(take)).group(1)
    stem = f'Dusk Knight - Work In Progress - {NAME} walk {which} as a loop tick by tick at the game size on land 1\'s painted floor beside the {MATE}'
    folder = os.path.join(HERE, 'proof')
    for old in os.listdir(folder):
        if old.startswith(stem):
            os.remove(os.path.join(folder, old))
    name = f'{stem} - {out.width}x{out.height}.jpg'
    size = S.write(out, os.path.join(folder, name))

    # the clip: SECONDS at the step rate, a frame a tick; the game's size on the left, the same at ZOOM beside it
    os.makedirs(clip_dir, exist_ok=True)
    fw, fh = cw + cw * ZOOM + 3 * PAD, ch * ZOOM + 2 * PAD
    fw, fh = fw + fw % 2, fh + fh % 2
    total = SECONDS * hz
    clip_name = f'Dusk Knight - Work In Progress - {NAME} walk {which} loop {SECONDS} s at the game size beside the {MATE} - {fw}x{fh}.mp4'
    clip_path = os.path.join(clip_dir, clip_name)
    enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{fw}x{fh}', '-r', str(hz), '-i', '-',
                            '-c:v', 'libx264', '-crf', '12', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', clip_path], stdin=subprocess.PIPE)
    seen = {}
    for t in range(total):
        c = frame(t)
        f = Image.new('RGB', (fw, fh), S.BAND)
        f.paste(c, (PAD, (fh - ch) // 2))
        f.paste(c.resize((cw * ZOOM, ch * ZOOM), Image.NEAREST), (cw + 2 * PAD, PAD))
        raw = f.tobytes()
        seen[(key_at(t, n, per_s), key_at(t, mate_n, mate_per_s))] = hashlib.sha256(raw).hexdigest()
        enc.stdin.write(raw)
    enc.stdin.close()
    if enc.wait() != 0:
        sys.exit('STOPPED: the clip was not written')
    if len(set(seen.values())) != len(seen):
        sys.exit('STOPPED: two frames of the clip with different keys are one picture')
    clip_bytes = os.path.getsize(clip_path)
    json.dump({'take': take, 'takeSha256': hashlib.sha256(open(os.path.join(HERE, take), 'rb').read()).hexdigest(), 'tree': S.tree(),
               'still': {'file': st['file'], 'sha256': st['sha256'], 'replay': st['replay'], 'tick': st['tick'], 'pxPerL': game, 'floorAtPx': [fx, fy], 'cellPx': [cw, ch]},
               'stepHz': hz, 'walk': {'body': NAME, 'gait': gait, 'keys': n, 'posesPerS': per_s, 'ticksAKey': hz // per_s, 'loopTicks': loop, 'drawnL': drawn_l,
                                      'factor': k, 'keysPx': boxes, 'heightsPx': tops, 'betweenLowestAndTallestPx': helm, 'tallestOverPlanLength': max(tops) / (drawn_l * game)},
               'mate': {'body': MATE, 'gait': mate_gait, 'keys': mate_n, 'posesPerS': mate_per_s, 'L': part['size']['L'], 'from': 'origin/agent/world-bodies 977a6dbb3d9523aab1e7bbe315b131df78482982, assets-src/body-la1-boar-raider/', 'sha256': mate_shas},
               'sheet': name, 'bytes': size,
               'clip': {'name': clip_name, 'bytes': clip_bytes, 'sha256': hashlib.sha256(open(clip_path, 'rb').read()).hexdigest(), 'seconds': SECONDS, 'frames': total, 'differentPictures': len(seen), 'committed': False}},
              open(os.path.join(folder, f'walk-loop-measures-{which.replace(" ", "-")}.json'), 'w'), indent=1)
    print(f'MEASURED: {n} keys at {per_s}/s ({gait}), {hz // per_s} ticks a key, loop {loop} ticks; heights {heights} px; {MATE} {mate_n} keys at {mate_per_s}/s ({mate_gait})')
    print(f'{name}  {size} bytes')
    print(f'{clip_path}  {clip_bytes} bytes, {total} frames, {len(seen)} different pictures')


if __name__ == '__main__':
    main()
