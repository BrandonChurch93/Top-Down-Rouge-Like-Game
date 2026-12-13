#!/usr/bin/env python3
"""ROW O443 of work/OWED.md (the mark of the first ten minutes): the wound-up Gargoyle Hound in the level, among the
walking ones, beside the walk's key move-4 and the approved EN1-2, in the four windows at the size of the game
(the lead's bod228 of Dec 12, 2026, 6:47 PM MT). A WORKING PICTURE: shown as not approved and not finished.

Run: node src/world/bodies/dev/still.mjs --seed <seed> --act <second> --within <seconds> --part <this part> --game
     python3 assets-src/<the part>/tell-proof.py <path of the approved EN1 sheet>

One sheet (JPEG, quality 92) on a dark ground, under its legend. A row a window that ACT.json holds, at 100 percent
(the window's own pixels): the approved EN1-2 at the plan's drawn length in that window's pixels (proof.py's own cut
of it); the walk's key move-4 and then, for each of the three wind-up keys, the key IN USE before this cut (read from
the tree BEFORE by git cat-file, its full sha below) and the NEW key, as the pack is cut from them (baked/), scaled as
the painter draws them there (part.json's size over the still's pixels a L), feet on one line; then the game's own
window on the LAST tick of the tell, cut round the wound-up Hound.
THE MEASURE (the lead's bod231 of Dec 12, 2026, 7:09 PM MT: "A key that is lower and as long is a crouch. A key that
is smaller both along and up is a shrink, and a shrink in a wind-up is a fault"): of each key in use and each new one,
on keys/ (the paint alone), its length nose to tail tip, its height, and its trunk: the widest run of columns whose
paint stands at least half as tall as the key's tallest column (the body without the tail and the reaching paws). Under the rows the wide window's cut again, closer, at 300 percent (nearest pixel) beside move-4 at
the same 300. The stills are the game's own pictures of that tick: the level's painted floor, the knight, the others
and the marks are in them as they stood.

The cuts are the page's own framing, not sizes of the game: WIDE and TALL body lengths round a middle LIFT of a length
above the point the painter was handed, CLOSE lengths square for the 300 percent. No size is typed: the pixels a L and
the handed point are read from ACT.json, the length from the plan's table, the key's scale from part.json.
What it removes by its own lines: an older sheet of the same name's beginning in proof/ (level-proof.py, save).
"""
import io, json, os, subprocess, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proof as P  # noqa: E402

lp = __import__('level-proof')
OUT, PAD = lp.OUT, lp.PAD
PART = os.path.basename(HERE)
WIDE, TALL, CLOSE, LIFT = 8.0, 5.0, 3.0, 0.3
# the page's own allowance for 'as long': a new key's length and trunk over the key in use's (a sheet's word, no value of the plan)
SAME = 0.95
ZOOM = 3
DARK = (20, 20, 20)
WALK = 'move-4'
TELL = ('windup-1', 'windup-2', 'windup-3')
# the tree the keys IN USE are read from: my one head, the parent of ROW O443's red test
BEFORE = '0212bc0cd185efd55995f40e2b1ebe33934d78fb'
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."


def cut(still, length, wide, tall):
    h = still['handed']
    size = length * lp.S.camera(still)['pxPerL']
    w, t = round(wide * size), round(tall * size)
    x, y = round(h['px'] - w / 2), round(h['py'] - LIFT * size - t / 2)
    im = Image.open(os.path.join(P.ROOT, still['file'])).convert('RGB')
    x, y = max(0, min(x, im.width - w)), max(0, min(y, im.height - t))
    return im.crop((x, y, x + min(w, im.width), y + min(t, im.height)))


def in_use(folder, key):
    """A key as the tree BEFORE holds it (git cat-file, a read; the flag that forbids a fetch is set)."""
    path = f'assets-src/{PART}/{folder}/{key}.png'
    r = subprocess.run(['git', 'cat-file', 'blob', f'{BEFORE}:{path}'], cwd=P.ROOT, capture_output=True, env=dict(os.environ, GIT_NO_LAZY_FETCH='1'))
    if r.returncode != 0:
        sys.exit(f'STOPPED, no sheet written: {path} of {BEFORE} cannot be read')
    return Image.open(io.BytesIO(r.stdout)).convert('RGBA')


def new(folder, key):
    return Image.open(os.path.join(HERE, folder, key + '.png')).convert('RGBA')


def measure(key):
    """(length, height, trunk) of a key's paint, in px of the key's canvas."""
    a = np.array(key)[:, :, 3] > 24
    ys, xs = np.where(a)
    cols = a.sum(axis=0)
    best = run = 0
    for v in cols >= cols.max() / 2:
        run = run + 1 if v else 0
        best = max(best, run)
    return int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1), int(best)


def keys_at(px_per_l):
    """The walk's key, then each wind-up key in use and new, at the size the painter draws them at these pixels a L, feet on one line, on the dark ground."""
    size = json.load(open(os.path.join(HERE, 'part.json')))['size']
    k = px_per_l * size['L'] / size['px']
    figs = [new('baked', WALK)] + [f for key in TELL for f in (in_use('baked', key), new('baked', key))]
    figs = [f.crop(f.getbbox()) for f in figs]
    figs = [f.resize((max(1, round(f.width * k)), max(1, round(f.height * k))), Image.LANCZOS) for f in figs]
    out = Image.new('RGB', (sum(f.width for f in figs) + PAD * (len(figs) - 1), max(f.height for f in figs)), DARK)
    x = 0
    for f in figs:
        out.paste(f, (x, out.height - f.height), f)
        x += f.width + PAD
    return out


def row_of(parts):
    row = Image.new('RGB', (sum(p.width for p in parts) + PAD * (len(parts) + 1), max(p.height for p in parts) + 2 * PAD), DARK)
    x = PAD
    for p in parts:
        row.paste(p, (x, PAD + (row.height - 2 * PAD - p.height) // 2), p if p.mode == 'RGBA' else None)
        x += p.width + PAD
    return row


def main():
    act = json.load(open(os.path.join(OUT, 'ACT.json')))
    if not act.get('game'):
        raise SystemExit('ACT.json was not ridden with --game: the sheet stands on the level\'s painted floor or not at all')
    stills = [s for s in act['stills'] if s['part'] == PART and s['painter'] == 'on' and s['state'] == 'tell']
    if not stills:
        raise SystemExit(f'ACT.json holds no still of a tell of {PART}: run still.mjs --act with --part {PART}')
    ref = P.en1_2(sys.argv[1])
    length, _ = P.plan_sizes()
    rows, got, last_of = [], {}, {}
    for window in lp.S.WINDOWS:
        own = {s['at']: s for s in stills if s['window'] == window}
        if 'last' not in own:
            continue
        last = own['last']
        if not last['handed']['key'].startswith('windup-'):
            raise SystemExit(f"{window}: on the tell's last tick the painter laid {last['handed']['key']}, no wind-up key")
        tile = cut(last, length, WIDE, TALL)
        if 'middle' in own:   # the proof that the tell's stills are not one still again (body-common/differ.py)
            lp.must_differ(cut(own['middle'], length, WIDE, TALL), tile, f'{P.NAME}, {window}: the tell at its middle and on its last tick')
        px_per_l = lp.S.camera(last)['pxPerL']
        fig, px = lp.S.at_length(ref, length * px_per_l, False, DARK, f'{P.NAME}, {window}, {P.KEY}')
        got[window] = (px, length * px_per_l, last['handed']['key'], last['tick'] - last['since'], last['id'])
        last_of[window] = last
        rows.append(row_of([fig, keys_at(px_per_l), tile]))
    if 'wide' in last_of:
        s = last_of['wide']
        close = cut(s, length, CLOSE, CLOSE)
        walk = keys_at(lp.S.camera(s)['pxPerL'])
        rows.append(row_of([im.resize((im.width * ZOOM, im.height * ZOOM), Image.NEAREST) for im in (walk, close)]))
    sheet = Image.new('RGB', (max(r.width for r in rows), sum(r.height for r in rows)), DARK)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    was, now = {k: measure(in_use('keys', k)) for k in TELL}, {k: measure(new('keys', k)) for k in TELL}
    for k in TELL:   # the pair set side by side is not one key twice
        lp.must_differ(in_use('baked', k), new('baked', k), f'{P.NAME}, {k}: the key in use and the new key')
    walk = measure(new('keys', WALK))
    said = '; '.join(f"{k} in use {was[k][0]} long, {was[k][1]} tall, trunk {was[k][2]}; new {now[k][0]} long, {now[k][1]} tall, trunk {now[k][2]} (new over in use: length {now[k][0] / was[k][0]:.2f}, height {now[k][1] / was[k][1]:.2f}, trunk {now[k][2] / was[k][2]:.2f})" for k in TELL)
    crouch = all(now[k][1] < was[k][1] for k in TELL) and all(min(now[k][0] / was[k][0], now[k][2] / was[k][2]) >= SAME for k in TELL)
    verdict = ('BY THIS MEASURE A CROUCH: each new key is lower, and its length and its trunk are the key in use\'s or more, within the page\'s own allowance' if crouch
               else 'BY THIS MEASURE NOT PLAINLY A CROUCH: a new key is shorter along or in its trunk than the key in use by more than the page\'s own allowance, or no lower')
    first = stills[0]
    lp.save(sheet, f"{P.NAME} wound up for its Cut-in among the walking ones, WORKING PICTURE NOT APPROVED, beside the keys in use, {WALK} and {P.KEY} at the game size, the four windows at 100 percent and wide at 300, seed {act['seed']}", 'jpg', [
        "WORKING PICTURE, NOT APPROVED AND NOT FINISHED (ROW O443 of work/OWED.md, the mark of the first ten minutes; the lead's bod228 of Dec 12, 2026): the three wind-up keys are cut from the second take of this round (original/t4_windup.png) by the words of game-plan/ENEMIES-behaviours.md l.132: muzzle flat, shoulders coiled, the wings hang back. No painted look is judged before the look sample, Borderland Keep level 1, is approved.",
        lp.S.act_rows(stills, f"; under them the wide window's cut again, closer, at {ZOOM}00 percent, nearest pixel, beside the seven keys at the same {ZOOM}00"),
        f"COLUMNS, left to right. 1, NOT BUILT: {P.KEY} of the approved picture EN1, cut to its paint and scaled to the plan's drawn length of {length} L in that window's pixels: "
        + ', '.join(f'{lp.S.WINDOWS[w]} {a} px for {b:.1f} px' for w, (a, b, _, _, _) in got.items())
        + f". 2, NOT STILLS, seven keys as the pack is cut from them (baked/), scaled as the painter draws them at that window's pixels a L, feet on one line: the walk's {WALK}, then windup-1 IN USE and NEW, windup-2 IN USE and NEW, windup-3 IN USE and NEW (in use: the tree {BEFORE}). 3, BUILT: the game's own window on the last tick of the tell, cut round the wound-up Hound, which stands at the middle of the cut: "
        + ', '.join(f"{lp.S.WINDOWS[w]} body id {i}, key {k}, tick {t} of the attack" for w, (_, _, k, t, i) in got.items()) + '.',
        f"A CROUCH OR A SHRINK (the lead's bod231), MEASURED by this script on keys/ (the paint alone, px of the key's canvas; trunk: the widest run of columns painted at least half as tall as the key's tallest column): {said}. The walk's {WALK}: {walk[0]} long, {walk[1]} tall, trunk {walk[2]}. {verdict} ({SAME} of it).",
        "THE WING FAN: the new keys lay the wings back along the flanks (the plan's l.132: \"hound wings hang back\"), spread over the near flank as a pale fan; the second column sets each new key beside the key in use, whose wings stand raised. The first take of this round (original/not-kept/t3_windup.png, in no pack) folded them so thin and dark that at the size of the game the Hound read wingless: the lead ruled that a fault and a second take owed (bod233 of Dec 12, 2026, 7:13 PM MT). Whether the fan of this take reads in each window is for the eye on this sheet; no test holds it.",
        "MEASURED before this sheet was written: in every row the tell's last tick differs from its middle, and each new key differs from the key in use (body-common/differ.py).",
        "BUILT: the third column and the 300 percent are cuts of the game's own window in the level, as the rules play the seed, on land 1's painted floor, with the game's own painters of the effects, the knight and the great bodies (dev.ts, floorOn, marksOn, gameOn); the rider is the page's own.",
        STATUS,
    ])


if __name__ == '__main__':
    main()
