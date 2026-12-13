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
paint stands at least half as tall as the key's tallest column (the body without the tail and the reaching paws).
ON ITS PAWS (the cut of Dec 13, 2026; the fault named on the sheet of Dec 12: the last key lay so flat that it could
read as a body lying down): of each key in use and each new one, the share of its length that touches the ground, by
the measure and the two words of tests/world/bodies/cut-in-tell.test.ts (GROUND_BAND and SOLID are read from that
file's text; the PICK stands there). Under the rows the wide window's cut again, closer, at 300 percent (nearest pixel) beside move-4 at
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
# the tree the keys IN USE are read from: the parent of the red test of Dec 13, 2026 (c8b300e9, "on its paws")
BEFORE = '11ca9aefe157f576692683924cee478e6b8dea3b'
# the test whose own two words the ground's measure reads (its PICK stands there, not here)
TEST = 'tests/world/bodies/cut-in-tell.test.ts'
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
    a = np.array(key)[:, :, 3] > 24   # this sheet's own reading of paint for its three lengths (Dec 12, 2026), no number of the game; the ground's measure below reads the test's SOLID
    ys, xs = np.where(a)
    cols = a.sum(axis=0)
    best = run = 0
    for v in cols >= cols.max() / 2:
        run = run + 1 if v else 0
        best = max(best, run)
    return int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1), int(best)


def test_words():
    """GROUND_BAND and SOLID as the test holds them (read from its text, typed nowhere here): the share of the walk's
    lowest key that is the ground's band, and the alpha over which a pixel is paint."""
    import re
    text = open(os.path.join(P.ROOT, TEST)).read()
    band = re.search(r'^const GROUND_BAND = (\d+) / (\d+);$', text, re.M)
    solid = re.search(r'^const SOLID = (\d+);$', text, re.M)
    if not band or not solid:
        sys.exit(f'STOPPED, no sheet written: {TEST} holds no GROUND_BAND or no SOLID in the form read here')
    return int(band.group(1)) / int(band.group(2)), int(solid.group(1))


def touch(key, band, solid):
    """The share of a key's length whose columns hold paint in the lowest `band` rows of its paint (the test's measure)."""
    a = np.array(key)[:, :, 3] > solid
    ys, xs = np.where(a)
    foot = ys.max()
    return float(a[max(0, foot - band + 1):foot + 1, xs.min():xs.max() + 1].any(axis=0).mean())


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
    lower = all(now[k][1] < walk[1] for k in TELL)
    higher = [k for k in TELL if now[k][1] > was[k][1]]
    # the length and the trunk are said each apart: the sheet of Dec 13, 1:46 AM said both SHORTER where the trunk alone was
    as_long = all(now[k][0] / was[k][0] >= SAME for k in TELL)
    as_wide = all(now[k][2] / was[k][2] >= SAME for k in TELL)
    verdict = ('BY THIS MEASURE: each new key is ' + ('lower' if lower else 'NOT lower') + f" than the walk's {WALK}; its length is "
               + ("the key in use's or more, within the page's own allowance" if as_long else "SHORTER than the key in use's by more than the page's own allowance")
               + '; its trunk is '
               + ("the key in use's or more, within the same allowance" if as_wide else "NARROWER than the key in use's by more than the same allowance in " + ', '.join(k for k in TELL if now[k][2] / was[k][2] < SAME))
               + (f'. SAID: {len(higher)} of the {len(TELL)} new keys stand higher than the key in use (the heights above); so far the wound-up Hound stands less far under its walk than it did, which is what standing on its paws costs' if higher else ''))
    # on its paws: the test's own measure, with the test's own two words
    idx = json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys']
    numbered = lambda clip: sorted((k for k in idx if k.startswith(clip + '-')), key=lambda k: int(k.rsplit('-', 1)[1]))  # noqa: E731
    share, solid = test_words()
    band = max(1, int(min(idx[k]['box'][3] for k in numbered('move')) * share + 0.5))
    walks = max(touch(new('keys', k), band, solid) for k in numbered('move'))
    dead_key = numbered('death')[-1]
    dead = touch(new('keys', dead_key), band, solid)
    lay, stand = {k: touch(in_use('keys', k), band, solid) for k in TELL}, {k: touch(new('keys', k), band, solid) for k in TELL}
    paws = all(stand[k] < (walks + dead) / 2 for k in TELL)   # the test's own bound (its clause "on its paws", the last line of it): nearer the walk than the dead key
    ground = '; '.join(f'{k} in use {lay[k]:.2f}, new {stand[k]:.2f}' for k in TELL)
    first = stills[0]
    lp.save(sheet, f"{P.NAME} wound up for its Cut-in among the walking ones, WORKING PICTURE NOT APPROVED, beside the keys in use, {WALK} and {P.KEY} at the game size, the four windows at 100 percent and wide at 300, seed {act['seed']}", 'jpg', [
        "WORKING PICTURE, NOT APPROVED AND NOT FINISHED (ROW O443 of work/OWED.md, the mark of the first ten minutes; the lead's bod228 of Dec 12, 2026): the three wind-up keys are cut anew on Dec 13, 2026, windup-1 from the second figure of the wind-up's twelfth take (original/t12_windup.png), windup-2 and windup-3 from the second and the third figure of its seventeenth (original/t17_windup.png), by the words of game-plan/ENEMIES-behaviours.md l.132: the body low, muzzle flat, shoulders coiled, the wings hang back; low, and on its paws. THE FAULT OF THE KEYS IN USE, named by their builder on the sheet of Dec 12: the last key lay so flat that it could read as a body lying down (the take original/not-kept/t4_windup.png). No painted look is judged before the look sample, Borderland Keep level 1, is approved.",
        lp.S.act_rows(stills, f"; under them the wide window's cut again, closer, at {ZOOM}00 percent, nearest pixel, beside the seven keys at the same {ZOOM}00"),
        f"COLUMNS, left to right. 1, NOT BUILT: {P.KEY} of the approved picture EN1, cut to its paint and scaled to the plan's drawn length of {length} L in that window's pixels: "
        + ', '.join(f'{lp.S.WINDOWS[w]} {a} px for {b:.1f} px' for w, (a, b, _, _, _) in got.items())
        + f". 2, NOT STILLS, seven keys as the pack is cut from them (baked/), scaled as the painter draws them at that window's pixels a L, feet on one line: the walk's {WALK}, then windup-1 IN USE and NEW, windup-2 IN USE and NEW, windup-3 IN USE and NEW (in use: the tree {BEFORE}). 3, BUILT: the game's own window on the last tick of the tell, cut round the wound-up Hound, which stands at the middle of the cut: "
        + ', '.join(f"{lp.S.WINDOWS[w]} body id {i}, key {k}, tick {t} of the attack" for w, (_, _, k, t, i) in got.items()) + '.',
        f"A CROUCH OR A SHRINK (the lead's bod231), MEASURED by this script on keys/ (the paint alone, px of the key's canvas; trunk: the widest run of columns painted at least half as tall as the key's tallest column): {said}. The walk's {WALK}: {walk[0]} long, {walk[1]} tall, trunk {walk[2]}. {verdict} ({SAME} of it).",
        f"ON ITS PAWS, MEASURED by this script on keys/ by the measure and the two words of {TEST} (its PICK stands there): the ground is the lowest {band} px of a key's paint; a key touches it in the share of its length whose columns hold paint there. The walk's keys touch it in at most {walks:.2f} of their length, the dead key {dead_key} in {dead:.2f}; {ground}. "
        + ('Every new key stands nearer the walk than the dead key: ON ITS PAWS by this measure.' if paws else 'A NEW KEY STANDS NEARER THE DEAD KEY THAN THE WALK: NOT ON ITS PAWS by this measure.'),
        "THE WINGS: the new keys lay both wings back flat along the top of the back as a pale fan (the plan's l.132: \"hound wings hang back\"; the lead's bod233 of Dec 12, 2026, 7:13 PM MT: the wings laid back and still pale); the second column sets each new key beside the key in use, whose near wing lies spread over the flank as a pale fan. THE KEYS OF THE ELEVENTH TAKE, cut and looked at in the four windows on Dec 13, 1:46 AM, were not kept: their wings were thin dark slivers and read as none at the game's size. Whether the wings of these keys read in each window is for the eye on this sheet; no test holds it.",
        "MEASURED before this sheet was written: in every row the tell's last tick differs from its middle, and each new key differs from the key in use (body-common/differ.py).",
        "BUILT: the third column and the 300 percent are cuts of the game's own window in the level, as the rules play the seed, on land 1's painted floor, with the game's own painters of the effects, the knight and the great bodies (dev.ts, floorOn, marksOn, gameOn); the rider is the page's own.",
        STATUS,
    ])


if __name__ == '__main__':
    main()
