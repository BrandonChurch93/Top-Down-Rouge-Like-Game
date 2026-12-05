#!/usr/bin/env python3
"""THE WALK AS A LOOP, BEFORE IT IS CUT: the take's walk keys at the clip's own rate, at the game's size on land
1's painted floor beside the regular Boar Raider's walk: a strip tick by tick, the keys at 300 percent under the
lines of their tops, and a film of three seconds (the lead's mail of Dec 4, 2026, 9:56 AM MT: `its loop in motion
by script at the clip's own rate beside the Boar Raider (the sheet tick by tick and three seconds of film, as the
giants' painter made for its Rammer), so that the short far step and the twin steps are judged as a walk`). The
way is the giants' painter's (assets-src/body-la1-battering-rammer/loop-proof.py). By script, no take.

  python3 assets-src/<body>/loop-sheet.py [look.json]      from the repo's root, after the floor's stills

Nothing of the game is typed: the step rate is `sim_step_hz` of src/data/settings.json; the keys and the poses a
second are the row Move of the clip table (src/data/plan-tables/ENEMIES-behaviours.json, the column Regular) at
the body's gait in src/data/rosters.json; the drawn lengths are the plan's table; the key at a tick is the code's
rule (src/world/bodies/clip.ts, `keyAt`: the whole part of tick * rate / step rate, round the clip). The keys
change by a cut. The code's squash and lean on a walking body are NOT laid and the body is not moved over the
floor: both bodies stand in place, so a rise or a sway is the painting's own.
How a key is set: one factor for all keys of the take, the lowest paint on one line, and on one column EITHER the
middle of the stance (the paint of the lowest share of the key: the bodies' cut-keys.py) OR the middle of the
paint's weight (the giants' painter's way): look.json's `anchor` says which, and BOTH are measured, so that a
jolt of the cut is not taken for a jolt of the painting.

IT PROVES BEFORE IT WRITES: the take holds the keys the table names and the scale figure; no two keys are one
picture; every tick of the strip differs from the tick before it exactly where a key changes; the film's frames
with different keys are different pictures. Where one does not hold it stops with `NOT PROVEN`.
"""
import hashlib, importlib.util, io, json, os, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
spec = importlib.util.spec_from_file_location('look_sheet', os.path.join(HERE, 'look-sheet.py'))
LS = importlib.util.module_from_spec(spec); spec.loader.exec_module(LS)

SECONDS = 3          # the film's length: the lead's word
STRIP = 2            # the strip's cells: 200 percent, nearest pixel
BIG = 3              # the keys' row: 300 percent, nearest pixel
PER_ROW = 8          # cells a row of the strip
PAD = 6
STANCE = 0.12        # the stance: the paint of this lowest share of a key (cut-keys.py: the rows from 0.88 down)
HEAD = 0.25          # the head: the paint of this highest share of a key, for the sway
ROOM_W, ROOM_H, FOOT = 3.3, 1.75, 0.86   # a cell in drawn lengths of the body; where the feet stand down it
APART = 0.5          # the two bodies' feet stand this share of a cell apart
OUT = 'out/work/bodies-q4'


def data(path):
    return json.load(open(os.path.join(ROOT, 'src/data', path)))


def move_cell():
    for table in data('plan-tables/ENEMIES-behaviours.json')['tables']:
        if table['header'][:2] == ['Clip', 'Regular']:
            return next(r for r in table['rows'] if r[0] == 'Move')[1]
    LS.stop('the clip table has no row Move')


def gait_of(name):
    for land in data('rosters.json')['lands']:
        for body in land['bodies']:
            if body['name'] == name:
                c = body['fields']['Stats']['classes']
                return (c.get('gait') or c.get('speed'))['class']
    LS.stop(f'the rosters name no {name}')


def rate(cell, gait):
    keys = int(re.match(r'(\d+) frames', cell).group(1))
    found = re.search(r'(\d+) frames/s ' + gait + r'\b', cell) or re.search(r'(\d+) ' + gait + r'\b', cell)
    if not found:
        LS.stop(f'the row Move gives no rate at {gait}: {cell}')
    return keys, int(found.group(1))


def stance_x(im):
    a = np.asarray(im)[..., 3] > LS.ALPHA_MIN
    xs = np.where(a[int(im.height * (1 - STANCE)):, :].any(0))[0]
    return (int(xs[0]) + int(xs[-1]) + 1) / 2


def weight_x(im):
    a = np.asarray(im)[..., 3].astype(float).sum(axis=0)
    return float((a * (np.arange(im.width) + 0.5)).sum() / a.sum())


def head_x(im):
    a = (np.asarray(im)[..., 3] > LS.ALPHA_MIN)[:max(1, int(im.height * HEAD)), :].sum(0).astype(float)
    return float((a * (np.arange(im.width) + 0.5)).sum() / a.sum())


def main():
    look = json.load(open(os.path.join(HERE, sys.argv[1] if len(sys.argv) > 1 else 'look.json')))
    hz = data('settings.json')['sim_step_hz']['value']
    cell = move_cell()
    gait = gait_of(look['name'])
    n, per_s = rate(cell, gait)
    nb = look['mate']
    mate_gait = gait_of(nb['name'])
    mate_n, mate_per_s = rate(cell, mate_gait)

    approved = LS.trim(Image.open(os.path.join(HERE, look['approved'])).convert('RGBA'))
    take = Image.open(os.path.join(HERE, look['take'])).convert('RGBA')
    found = LS.figures(take)
    names = look['figures']
    if len(found) != len(names) or len(names) != n + 1:
        LS.stop(f'the take holds {len(found)} figures; the table\'s {n} keys and the scale figure were asked')
    cuts = [c for _, c in found]
    cal = cuts[names.index('cal')]
    band = look.get('soldierBand')
    bands = look.get('soldierBands', {})
    length_px = approved.height - (LS.helm_top(approved, band) if band else 0)
    cal_px = cal.height - (LS.helm_top(cal, bands.get('cal', band)) if band else 0)
    L = LS.drawn_length(look['className'])
    place = json.load(open(os.path.join(ROOT, LS.FLOOR, 'place.json')))
    px_l = place['plain'][0]['pxPerL']
    f = (length_px / cal_px) * (L * px_l / length_px)
    keys = [LS.scaled(c, f) for nme, c in zip(names, cuts) if nme != 'cal']
    key_names = [nme for nme in names if nme != 'cal']
    if len({k.tobytes() for k in keys}) != n:
        LS.stop('two keys of the walk are one picture')

    part = json.loads(LS.git_file(nb['part'] + '/part.json', nb['rev']))
    mate_names = part['looks'][0]['sets']['move']
    if len(mate_names) != mate_n:
        LS.stop(f'the {nb["name"]} holds {len(mate_names)} walk keys, the table says {mate_n}')
    mf = LS.drawn_length(nb['className']) * px_l / part['size']['px']
    mates = []
    for m in mate_names:
        file = next(fr['file'] for fr in part['frames'] if fr['name'] == m)
        mates.append(LS.scaled(LS.trim(Image.open(io.BytesIO(LS.git_file(nb['part'] + '/' + file, nb['rev']))).convert('RGBA')), mf))

    # the floor: the palest place's still, to the right of the knight (the first sheet's place)
    body = L * px_l
    cw, ch = round(body * ROOM_W), round(body * ROOM_H)
    still = Image.open(os.path.join(ROOT, LS.FLOOR, 'plain-0.png')).convert('RGB')
    kx, ky = place['plain'][0]['x'], place['plain'][0]['y']
    fx, fy = round(kx + LS.BESIDE_L * px_l), round(ky - ch * FOOT)
    floor = still.crop((fx, fy, fx + cw, fy + ch))
    foot_y, x_a, x_b = round(ch * FOOT), round(cw * (0.5 - APART / 2 + 0.06)), round(cw * (0.5 + APART / 2 + 0.1))
    if max(k.height for k in keys) > foot_y or max(k.width for k in keys) > cw * APART * 1.5:
        LS.stop('a key does not fit its cell')

    anchor = look.get('anchor', 'stance')
    column = {'stance': stance_x, 'weight': weight_x}[anchor]

    def lay(c, fig, cx, col):
        c.paste(fig, (round(cx - col(fig)), foot_y - fig.height), fig)

    def key_at(tick, keys_n, rate_s):
        return int(tick * rate_s // hz) % keys_n

    def frame(tick):
        c = floor.copy()
        lay(c, keys[key_at(tick, n, per_s)], x_a, column)
        lay(c, mates[key_at(tick, mate_n, mate_per_s)], x_b, stance_x)
        return c

    loop = n * hz // per_s
    if loop * per_s != n * hz:
        LS.stop('the loop is no whole number of ticks')
    cells = [frame(t) for t in range(loop)]
    for t in range(1, loop):
        same = key_at(t, n, per_s) == key_at(t - 1, n, per_s) and key_at(t, mate_n, mate_per_s) == key_at(t - 1, mate_n, mate_per_s)
        if (cells[t].tobytes() == cells[t - 1].tobytes()) != same:
            LS.stop(f'tick {t} and the tick before it do not differ as their keys do')

    # what motion shows, MEASURED on the keys at the game's size
    tops = [k.height for k in keys]
    sways = {a: [head_x(k) - fn(k) for k in keys] for a, fn in (('stance', stance_x), ('weight', weight_x))}
    sway = sways[anchor]
    other = 'weight' if anchor == 'stance' else 'stance'
    words = {'stance': 'the middle of the stance (the bodies\' cut-keys.py)', 'weight': 'the middle of the paint\'s weight (the giants\' painter\'s way)'}
    widths = [k.width for k in keys]
    soldier = [k.height - LS.helm_top(k, bands.get(nme, band)) for nme, k in zip(key_names, keys)] if band else tops
    stay = [sum(1 for t in range(loop) if key_at(t, n, per_s) == i) for i in range(n)]

    f_s, f_b, f_h, f_t = (ImageFont.truetype(LS.FONT, 20), ImageFont.truetype(LS.FONT, 24), ImageFont.truetype(LS.BOLD, 27), ImageFont.truetype(LS.BOLD, 36))
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    M = 30
    W = max(PER_ROW * (cw * STRIP + PAD) + PAD + 2 * M, 2000)
    zw, zh = round(max(widths) * BIG * 1.7), round(max(tops) * BIG * 1.22)
    lines = [
        f'THE STRIP: one loop of the {look["name"]}\'s walk, a cell a tick of the rules ({hz} a second), left to right and down, at {STRIP}00 percent (nearest pixel) of the game\'s size in the wide window ({px_l:g} px a L): {n} keys at {per_s} a second ({gait}, the row Move of the clip table, the column Regular), so the keys stand {", ".join(str(v) for v in stay)} ticks and the loop is {loop} ticks, {loop / hz:.2f} s. '
        f'Beside him the regular {nb["name"]}\'s walk ({mate_n} keys at {mate_per_s} a second, {mate_gait}; its builder\'s cut keys at {nb["rev"][:8]}, read by git, not merged). Under each cell: the tick, his key | the {nb["name"]}\'s key.',
        f'THE KEYS\' ROW: the {n} keys at {BIG}00 percent, feet on one line and {words[anchor]} on one column. The pale line is the top of the tallest key, the blue line the top of the lowest; the thin upright line is that column.',
        f'MEASURED on the keys at the game\'s size: heights {", ".join(str(v) for v in tops)} px (the plan\'s length {body:.1f} px); between the tallest and the lowest {max(tops) - min(tops)} px, {100.0 * (max(tops) - min(tops)) / max(tops):.1f} percent'
        + (f'; the soldier helm to boots {", ".join(str(v) for v in soldier)} px' if band else '')
        + f'; widths {", ".join(str(v) for v in widths)} px; the head\'s middle (the top {HEAD:g} of the key) stands {", ".join(f"{v:+.1f}" for v in sway)} px from that column, so the head jolts {max(sway) - min(sway):.1f} px back and forth across a loop AS LAID HERE; were the keys set on {words[other]} it would stand {", ".join(f"{v:+.1f}" for v in sways[other])} px, a jolt of {max(sways[other]) - min(sways[other]):.1f} px. No two keys are one picture; every tick of the strip differs from the tick before it exactly where a key changes.',
        'HOW IT IS LAID: the keys change by a cut, as the game changes them; the code\'s squash and lean on a walking body are NOT laid and the bodies stand in place (the game moves them over the floor). NOT BUILT: his keys are figures of the working take parted by this script: not cut for a pack, no shadow, no outline pair, not in the game.',
        LS.STATUS,
        'WHAT A FRESH EYE SEES (kit/FAULTS.md). ' + look['loopSays'],
    ]
    wrapped = [(i, l) for i, t in enumerate(lines) for l in LS.wrap(probe, t, f_b if i == len(lines) - 1 else f_s, W - 2 * M)]
    title = LS.wrap(probe, look['loopTitle'], f_t, W - 2 * M)
    rows_n = -(-loop // PER_ROW)
    H = M + len(title) * 46 + 14 + rows_n * (ch * STRIP + 30 + PAD) + 20 + 40 + zh + 58 + 20 + sum(34 if i == len(lines) - 1 else 27 for i, _ in wrapped) + 12 * len(lines) + M
    sheet = Image.new('RGB', (W, H), (24, 24, 28))
    d = ImageDraw.Draw(sheet)
    y = M
    for l in title:
        d.text((M, y), l, font=f_t, fill=(240, 236, 224)); y += 46
    y += 14
    for r0 in range(0, loop, PER_ROW):
        for i, t in enumerate(range(r0, min(loop, r0 + PER_ROW))):
            x = M + i * (cw * STRIP + PAD)
            sheet.paste(cells[t].resize((cw * STRIP, ch * STRIP), Image.NEAREST), (x, y))
            d.text((x + 2, y + ch * STRIP + 3), f'tick {t}   key {key_at(t, n, per_s) + 1} | {key_at(t, mate_n, mate_per_s) + 1}', font=f_s, fill=(210, 210, 210))
        y += ch * STRIP + 30 + PAD
    y += 20
    d.text((M, y), f'THE {n} KEYS AT {BIG}00 PERCENT', font=f_h, fill=(240, 200, 120)); y += 40
    for i, k in enumerate(keys):
        cz = floor.resize((zw, zh), Image.LANCZOS)
        big = k.resize((k.width * BIG, k.height * BIG), Image.NEAREST)
        base, cx = zh - 4 * PAD, zw // 2
        cz.paste(big, (round(cx - column(k) * BIG), base - big.height), big)
        dz = ImageDraw.Draw(cz)
        dz.line([(0, base - max(tops) * BIG), (zw, base - max(tops) * BIG)], fill=(255, 222, 150), width=1)
        dz.line([(0, base - min(tops) * BIG), (zw, base - min(tops) * BIG)], fill=(150, 200, 255), width=1)
        dz.line([(cx, base - max(tops) * BIG), (cx, base + 3 * PAD)], fill=(255, 255, 255), width=1)
        x = M + i * (zw + PAD)
        sheet.paste(cz, (x, y))
        d.text((x + 2, y + zh + 4), f'key {i + 1}, {key_names[i]}', font=f_s, fill=(210, 210, 210))
        d.text((x + 2, y + zh + 28), f'{k.width}x{k.height} px', font=f_s, fill=(210, 210, 210))
    y += zh + 58 + 20
    last = -1
    for i, l in wrapped:
        if i != last:
            y += 12; last = i
        d.text((M, y), l, font=f_b if i == len(lines) - 1 else f_s, fill=(240, 236, 224) if i == len(lines) - 1 else (200, 200, 200)); y += 34 if i == len(lines) - 1 else 27
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    q = LS.QUALITY
    while True:
        buf = io.BytesIO(); sheet.save(buf, 'JPEG', quality=q, subsampling=0)
        if buf.tell() <= LS.MOST:
            break
        q -= 2
    which = 'take ' + re.match(r't(\d+)_', os.path.basename(look['take'])).group(1)
    name = f'Dusk Knight - The {look["name"]}, the walk of {which} as a loop tick by tick at the game\'s size on land 1\'s floor beside the {nb["name"]} - {W}x{H}.jpg'
    open(os.path.join(HERE, 'proof', name), 'wb').write(buf.getvalue())

    # the film: SECONDS at the step rate, a frame a tick; the game's size on the left, the same at BIG beside it. Not committed.
    out = os.path.join(ROOT, OUT)
    os.makedirs(out, exist_ok=True)
    fw, fh = cw + cw * BIG + 3 * PAD, ch * BIG + 2 * PAD
    fw, fh = fw + fw % 2, fh + fh % 2
    total = SECONDS * hz
    film = os.path.join(out, f'Dusk Knight - The {look["name"]}, the walk of {which} as a loop, {SECONDS} s at the game\'s size and at {BIG}00 percent beside the {nb["name"]} - {fw}x{fh}.mp4')
    enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{fw}x{fh}', '-r', str(hz), '-i', '-',
                            '-c:v', 'libx264', '-crf', '12', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', film], stdin=subprocess.PIPE)
    seen = {}
    for t in range(total):
        c = frame(t)
        fr = Image.new('RGB', (fw, fh), (24, 24, 28))
        fr.paste(c, (PAD, (fh - ch) // 2))
        fr.paste(c.resize((cw * BIG, ch * BIG), Image.NEAREST), (cw + 2 * PAD, PAD))
        raw = fr.tobytes()
        seen[(key_at(t, n, per_s), key_at(t, mate_n, mate_per_s))] = hashlib.sha256(raw).hexdigest()
        enc.stdin.write(raw)
    enc.stdin.close()
    if enc.wait() != 0:
        LS.stop('the film was not written')
    if len(set(seen.values())) != len(seen):
        LS.stop('two frames of the film with different keys are one picture')
    json.dump({'take': look['take'], 'takeSha256': hashlib.sha256(open(os.path.join(HERE, look['take']), 'rb').read()).hexdigest(), 'stepHz': hz, 'gait': gait, 'keys': n, 'posesPerS': per_s,
               'ticksAKey': stay, 'loopTicks': loop, 'factor': f, 'pxPerL': px_l, 'heightsPx': tops, 'widthsPx': widths, 'soldierPx': soldier, 'anchor': anchor, 'headFromColumnPx': sways,
               'mate': {'body': nb['name'], 'rev': nb['rev'], 'gait': mate_gait, 'keys': mate_n, 'posesPerS': mate_per_s},
               'sheet': name, 'bytes': buf.tell(), 'quality': q,
               'film': {'name': os.path.basename(film), 'bytes': os.path.getsize(film), 'frames': total, 'differentPictures': len(seen), 'committed': False}},
              open(os.path.join(HERE, 'proof', f'loop-sheet-{which.replace(" ", "-")}.json'), 'w'), indent=1)
    print(name, buf.tell(), 'B, quality', q)
    print(film, os.path.getsize(film), 'B,', total, 'frames,', len(seen), 'different pictures')
    for l in lines[:3]:
        print(l)


if __name__ == '__main__':
    main()
