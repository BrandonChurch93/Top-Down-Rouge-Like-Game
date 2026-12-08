#!/usr/bin/env python3
"""The blight line's puff with today's line and with the line at 33 percent: one picture, the built game at true size.

WHY. The puff of the blight line (src/world/effects/mutations.ts, sporePuff, PUFF_FRAME) lays the Censer's curls,
tinted. The lead ruled the curls' line to a third (Dec 8, 2026, 11:17 AM MT); the puff was in none of the sheets he
looked at. This picture sets the puff side by side: drawn from today's pack (the inked line) and from a copy of the pack
whose frame of the curls is the built piece (out/work/soft_line/pack-linebuilt, made by soft_line_built_proof.py pack;
never committed).

HOW. The stills are the built game's, one ride (replays/la1-1-none-seed-0.json, seed 0), the puff called on tick T
by the dev page's --pulse (a stand-in the page lays; its place is read back from the DRAWN picture below, not from the
state): `node src/world/effects/dev/still.mjs --windows wide --replay ... --seed 0 --tick T-1 --more T,T+2,T+5
--pulse T --flash blight,censerNone --sum mutation_blight --packed <pack> --out out/work/sl_puff_<today|built>`.

WHAT IT PROVES before the picture is written (it stops otherwise):
  - each pair of stills is not equal px for px;
  - the px that differ lie where the page says the puff (and, after the pulse's tick, the knight's own Censer, which
    lays the same frame) is: outside the two listed circles the stills are equal but for the count it prints (it
    stops over a hundredth of the changed px). The knight, the wolves and the wall cover part of the puff, so the
    picture is NOT read for the puff's place (the lead, Dec 7, 2026, 7:02 PM MT): the middle of the changed px is
    printed as a raw offset from the listed place and nothing is claimed of it.
Nothing here is a number of the game: the radius and the place are read from the page's own FACTS file.

  python3 assets-src/fx-censer/soft_line_puff.py     (DK_LOOK=1: to /tmp/dg only)

SINCE THE LEAD'S MAIL OF DEC 8, 2026, 11:41 AM MT (the puff keeps today's line; PUFF_FRAME reads fx-censer/curls-inked):
  python3 assets-src/fx-censer/soft_line_puff.py packs   the copies of the pack with both frames, under out/ (see packs())
  python3 assets-src/fx-censer/soft_line_puff.py kept    the proof that the puff is today's px for px (see kept())
  python3 assets-src/fx-censer/soft_line_puff.py read    the read by name of the smoke's most on the drawn picture
The rides of `kept` and `read` are made on the level's own start (no stored ride: the stored rides are refused on the
data set of e71b5045): `node src/world/effects/dev/still.mjs --windows wide --level <palest> --tick T-1 --more T,T+2,T+5
--pulse T --flash blight,censerNone --sum mutation_blight --packed <pack> --out out/work/sl_puff3_<name>`, with
src/world/effects/mutations.ts as it was for `today` and `oldcode_built` (the file set aside for the ride and laid back,
compared byte for byte after); `--starter censer --tick T` and index.ts as it was / as it is for `read`.
"""
import json, os, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, str(Path(__file__).resolve().parent))
from soft_line_built_proof import ROOT, PROOF, MAIL, PARTNER, SEEN, font, wrap, die

RIDES = {'today': ROOT / 'out/work/sl_puff_today', 'built': ROOT / 'out/work/sl_puff_built'}
LOOK = 'mutation_blight'
HALF = 190            # PICK: px of the still each way round the puff's middle in a cut (the cut is at true size)
OUTSIDE = 0.01        # PICK: the share of the changed px that may lie outside the listed circles before the script stops
MAIN = os.environ.get('DK_MAIN', '')[:8]
HEAD = os.environ.get('DK_HEAD', '')[:8]


def facts(d):
    f = sorted(d.glob('FACTS-*.json'))
    if len(f) != 1: die(f'{d}: one FACTS file wanted')
    return json.loads(f[0].read_text())


INKED_FRAME = 'fx-censer/curls-inked'
CURLS_FRAME = 'fx-censer/curls'
BOTH = {'inkedboth': (ROOT / 'public/assets', ROOT / 'out/work/soft_line/pack-inkedboth'),
        'lineboth': (ROOT / 'out/work/soft_line/pack-linebuilt', ROOT / 'out/work/soft_line/pack-lineboth')}


def packs():
    """Two copies of the pack under out/ (never committed), each with the frame curls-inked the part now names:
    `inkedboth` = the game's pack as it is and the frame more; `lineboth` = the copy with the built piece
    (soft_line_built_proof.py pack) and the frame more. The frame's pixels are TODAY'S FRAME OF THE CURLS, cut
    out of the game's own sheet (the pack was laid from the inked cut: soft-line-built-measures.json), laid as a
    second sheet of the common pack; the first sheet is not touched. The game's own pack is not written."""
    import hashlib, shutil
    game = json.loads((ROOT / 'public/assets/common/pack.json').read_text())
    was = game['frames'][CURLS_FRAME]
    sheet0 = ROOT / 'public/assets/common' / game['sheets'][was['sheet']]['file']
    before = hashlib.sha256(sheet0.read_bytes()).hexdigest()
    frame = Image.open(sheet0).convert('RGBA').crop((was['x'], was['y'], was['x'] + was['w'], was['y'] + was['h']))
    said = {}
    for name, (base, out) in BOTH.items():
        if not (base / 'common/pack.json').exists(): die(f'{base} is not on this disk')
        shutil.rmtree(out, ignore_errors=True)
        (out / 'common').mkdir(parents=True)
        for n in sorted(os.listdir(base)):
            if n == 'common': continue
            src = base / n
            if src.is_dir(): shutil.copytree(src, out / n, copy_function=os.link)
            else: os.link(src, out / n)
        for n in sorted(os.listdir(base / 'common')):
            if n != 'pack.json': os.link(base / 'common' / n, out / 'common' / n)
        pk = json.loads((base / 'common/pack.json').read_text())
        if INKED_FRAME in pk['frames']: die(f'{base} holds the frame already')
        file = f"common-{len(pk['sheets'])}.webp"
        frame.save(out / 'common' / file, 'WEBP', lossless=True, exact=True, quality=100, method=4)
        back = np.asarray(Image.open(out / 'common' / file).convert('RGBA'))
        if (back != np.asarray(frame)).any(): die('the second sheet read back is not the frame laid')
        raw = (out / 'common' / file).read_bytes()
        pk['sheets'].append({'file': file, 'width': was['w'], 'height': was['h'], 'bytes': len(raw), 'sha256': hashlib.sha256(raw).hexdigest()})
        pk['frames'][INKED_FRAME] = {**was, 'sheet': len(pk['sheets']) - 1, 'x': 0, 'y': 0}
        pk['memoryBytes'] = pk.get('memoryBytes', 0) + was['w'] * was['h'] * 4
        (out / 'common/pack.json').write_text(json.dumps(pk))
        said[name] = {'pack': str(out.relative_to(ROOT)), 'from': str(base.relative_to(ROOT)), 'secondSheet': file, 'frame': pk['frames'][INKED_FRAME]}
    # `sameplace`: the two frames the other way round on the sheets: curls-inked is TODAY'S RECTANGLE of the game's
    # own first sheet (not a px of it touched), and the curls with the line at 33 percent (the packer's own frame,
    # out/work/soft_line/frame-built.png of soft_line_built_proof.py) lie on a second sheet. The puff then samples
    # the very px of today at the very place of the sheet: what differs from today on a still of `lineboth` and not
    # on a still of this copy is the rounding of the sampling at another place of a sheet, not the frame.
    out = ROOT / 'out/work/soft_line/pack-sameplace'
    base = ROOT / 'public/assets'
    built = Image.open(ROOT / 'out/work/soft_line/frame-built.png').convert('RGBA')
    if built.size != (was['w'], was['h']): die('the built frame is not of the size of today\'s')
    shutil.rmtree(out, ignore_errors=True)
    (out / 'common').mkdir(parents=True)
    for n in sorted(os.listdir(base)):
        if n == 'common': continue
        src = base / n
        if src.is_dir(): shutil.copytree(src, out / n, copy_function=os.link)
        else: os.link(src, out / n)
    for n in sorted(os.listdir(base / 'common')):
        if n != 'pack.json': os.link(base / 'common' / n, out / 'common' / n)
    pk = json.loads((base / 'common/pack.json').read_text())
    file = f"common-{len(pk['sheets'])}.webp"
    built.save(out / 'common' / file, 'WEBP', lossless=True, exact=True, quality=100, method=4)
    if (np.asarray(Image.open(out / 'common' / file).convert('RGBA')) != np.asarray(built)).any(): die('the second sheet read back is not the frame laid')
    raw = (out / 'common' / file).read_bytes()
    pk['sheets'].append({'file': file, 'width': was['w'], 'height': was['h'], 'bytes': len(raw), 'sha256': hashlib.sha256(raw).hexdigest()})
    pk['frames'][INKED_FRAME] = dict(was)
    pk['frames'][CURLS_FRAME] = {**was, 'sheet': len(pk['sheets']) - 1, 'x': 0, 'y': 0}
    pk['memoryBytes'] = pk.get('memoryBytes', 0) + was['w'] * was['h'] * 4
    (out / 'common/pack.json').write_text(json.dumps(pk))
    said['sameplace'] = {'pack': str(out.relative_to(ROOT)), 'from': 'public/assets', 'secondSheet': file, 'curlsInked': pk['frames'][INKED_FRAME], 'curls': pk['frames'][CURLS_FRAME]}
    if hashlib.sha256(sheet0.read_bytes()).hexdigest() != before: die("THE GAME'S OWN PACK WAS WRITTEN: stop and say it")
    print(json.dumps(said))


def main():
    ft, fb = facts(RIDES['today']), facts(RIDES['built'])
    rows, tiles = [], []
    for sb in fb['stills']:
        m = [x for x in sb['shapes'] if x['look'] == LOOK]
        if not m or 'standin' in sb['file']: continue
        m = m[0]
        st = [x for x in ft['stills'] if x['tick'] == sb['tick'] and 'standin' not in x['file']][0]
        a = np.asarray(Image.open(ROOT / st['file']).convert('RGB')).astype(int)
        b = np.asarray(Image.open(ROOT / sb['file']).convert('RGB')).astype(int)
        if a.shape != b.shape: die('the stills are not of one size')
        d = np.abs(a - b).max(axis=2)
        if not d.any(): die(f"tick {sb['tick']}: the stills are equal px for px")
        h, w = d.shape
        yy, xx = np.mgrid[0:h, 0:w]
        r = m['sizeL'] * sb['pxPerL']
        inpuff = (xx - m['px']) ** 2 + (yy - m['py']) ** 2 <= (r + 2) ** 2
        c = [x for x in sb['shapes'] if x['look'] == 'censer']
        incenser = np.zeros_like(inpuff)
        if c:
            rc = c[0]['sizeL'] * sb['pxPerL']
            incenser = (xx - c[0]['px']) ** 2 + (yy - c[0]['py']) ** 2 <= (rc + 2) ** 2
        ch = d > 0
        cy, cx = (yy[ch & inpuff].mean(), xx[ch & inpuff].mean())
        off = float(np.hypot(cx - m['px'], cy - m['py']))
        row = {
            'tick': sb['tick'], 'still_px': [w, h], 'px_per_L': round(sb['pxPerL'], 3),
            'puff_listed_at_px': [round(m['px'], 1), round(m['py'], 1)], 'puff_radius_px': round(r, 1),
            'censer_drawn_too': bool(c),
            'px_differ': int(ch.sum()), 'px_differ_in_the_puff': int((ch & inpuff).sum()),
            'px_differ_seen_in_the_puff': int(((d >= SEEN) & inpuff).sum()),
            'px_differ_outside_puff_and_censer': int((ch & ~inpuff & ~incenser).sum()),
            'deepest_step': int(d.max()),
            'raw_offset_of_changed_px_from_listed_place_px_covered_not_read_for_place': round(off, 2),
            'today': st['file'], 'built': sb['file'],
        }
        if row['px_differ_outside_puff_and_censer'] > OUTSIDE * row['px_differ']:
            die(f"tick {sb['tick']}: {row['px_differ_outside_puff_and_censer']} px differ outside the listed puff and Censer")
        rows.append(row)
        x0, y0 = round(m['px']) - HALF, round(m['py']) - HALF
        tiles.append((Image.fromarray(a.astype('uint8')).crop((x0, y0, x0 + 2 * HALF, y0 + 2 * HALF)),
                      Image.fromarray(b.astype('uint8')).crop((x0, y0, x0 + 2 * HALF, y0 + 2 * HALF))))
    if len(rows) < 3: die('three stills with the puff wanted')
    rows, tiles = rows[:3], tiles[:3]
    # the picture
    S, G, M = 2 * HALF, 10, 24
    W = M * 2 + 3 * S + 2 * G
    f_t, f_b, f_s = font(22, True), font(15), font(13)
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    title = "The blight line's puff, which lays the Censer's curls tinted: with today's line and with the line at 33 percent"
    sub = (f"The built game (main {MAIN} under {HEAD}), the computer, cuts at true size, one ride and one seed; the puff called by the dev page's "
           "pulse (a stand-in of the page), read back from the drawn pictures. Top: today's pack. Bottom: the pack's copy with the built piece. "
           "Columns: the tick of the puff, two ticks after, five ticks after (after the first, the knight's own Censer is drawn as well).")
    meas = ' | '.join(
        f"tick +{r['tick'] - rows[0]['tick']}: {r['px_differ_in_the_puff']:,} px differ in the puff ({r['px_differ_seen_in_the_puff']:,} by {SEEN} steps or more, deepest {r['deepest_step']}), "
        f"{r['px_differ_outside_puff_and_censer']:,} outside the listed circles (0 wanted); raw offset {r['raw_offset_of_changed_px_from_listed_place_px_covered_not_read_for_place']} px, the puff covered, not read for the place"
        for r in rows)
    fault = ("A fresh eye would fault, bottom row: one thing reads as another (the green puff pales toward a dust of no colour and its shapes lose their edge on the road); "
             "top row: flat or plastic material (the drawn rim the ruling cures in the Censer). MY PICK: the puff keeps today's line (the frame curls-inked) until the lead has looked.")
    lines = []
    for text, fnt, col in ((title, f_t, (240, 236, 224)), (sub, f_b, (200, 198, 190)), ('MEASURED: ' + meas, f_s, (170, 200, 170)), (fault, f_s, (220, 200, 160)), (PARTNER, f_s, (150, 150, 150))):
        for ln in wrap(probe, text, fnt, W - 2 * M): lines.append((ln, fnt, col))
        lines.append(None)
    th = sum((fnt.size + 6) if x else 8 for x in lines for fnt in ([x[1]] if x else [None]))
    H = M + th + 2 * (S + 22) + G + M
    im = Image.new('RGB', (W, H), (16, 16, 20)); dr = ImageDraw.Draw(im)
    y = M
    for x in lines:
        if x is None: y += 8; continue
        dr.text((M, y), x[0], font=x[1], fill=x[2]); y += x[1].size + 6
    for ri, (name, k) in enumerate((("today's line (the pack as it is)", 0), ('the line at 33 percent (the built piece)', 1))):
        dr.text((M, y), name, font=f_b, fill=(230, 226, 214)); y += 22
        for ci in range(3): im.paste(tiles[ci][k], (M + ci * (S + G), y))
        y += S + (G if ri == 0 else 0)
    name = f"Dusk Knight - The blight puff with todays line and with the Censers line at 33 percent, computer at true size - main {MAIN} under {HEAD} - {W}x{H}.png"
    if len(name.encode()) > 255: die('the name is too long')
    if os.environ.get('DK_LOOK'):
        out = Path('/tmp/dg/puff_sheet.png'); im.save(out); print(out, W, H, out.stat().st_size); print(json.dumps(rows, indent=1)); return
    if not MAIN or not HEAD: die('DK_MAIN and DK_HEAD are wanted')
    for d in (PROOF, MAIL):
        d.mkdir(parents=True, exist_ok=True); im.save(d / name, optimize=True)
    size = (PROOF / name).stat().st_size
    if size > 3_000_000: die('the picture is over 3,000,000 B')
    (PROOF / 'soft-line-puff-measures.json').write_text(json.dumps({'picture': name, 'bytes': size, 'seen_steps': SEEN, 'stills': rows}, indent=1) + '\n')
    print(name, size)


KEPT = {'today': ROOT / 'out/work/sl_puff3_today', 'oldbuilt': ROOT / 'out/work/sl_puff3_oldcode_built',
        'newbuilt': ROOT / 'out/work/sl_puff3_new_sameplace', 'newmoved': ROOT / 'out/work/sl_puff3_new_built',
        'newbare': ROOT / 'out/work/sl_puff3_new_nopack'}
ROUNDING = 1          # PICK: steps of 255 a px may differ where the same frame lies at another place of a sheet (under SEEN by far)


def kept():
    """THE PUFF KEEPS TODAY'S LINE (the lead, Dec 8, 2026, 11:41 AM MT), proved on the drawn pictures.

    Four rides of the built game on the merged tree, one field and one seed (the level's own start, the palest
    floor, the computer; NO stored ride: every stored ride is refused on the data set e71b5045 brings), the puff
    called by the dev page's pulse on its tick and drawn on that tick, two ticks after and five ticks after:
      today    = PUFF_FRAME as it was (fx-censer/curls) on the game's pack as it is: TODAY'S PUFF;
      oldbuilt = PUFF_FRAME as it was on the pack's copy with the built piece (packs(): lineboth): THE FAULT;
      newbuilt = PUFF_FRAME of this sha (fx-censer/curls-inked) on the built pack whose inked frame lies at
                 today's place of the sheet and whose paled curls lie on a second sheet (packs(): sameplace): THE CURE;
      newmoved = PUFF_FRAME of this sha on the built pack whose inked frame lies on a second sheet (lineboth);
      newbare  = PUFF_FRAME of this sha on the game's pack as it is, which has no such frame yet.
    It stops unless, on each of the three steps: today and newbuilt are EQUAL px for px over the whole still;
    today and newmoved differ by no more than ROUNDING steps anywhere and only inside the listed circle (the same
    px sampled at another place of a sheet round otherwise; where the packer lays the frame is the packer's);
    today and oldbuilt DIFFER, and differ only inside the listed circle of the puff; today and newbare DIFFER
    inside that circle (so the puff IS in the picture and the equality is of something drawn)."""
    f = {k: facts(d) for k, d in KEPT.items()}
    def still(k, tick):
        got = [x for x in f[k]['stills'] if x['tick'] == tick and 'standin' not in x['file']]
        if len(got) != 1: die(f'{k}: one still of tick {tick} wanted')
        return got[0], np.asarray(Image.open(ROOT / got[0]['file']).convert('RGB')).astype(int)
    if len({(x['seed'], x.get('replay')) for x in f.values()}) != 1: die('the rides are not of one seed')
    ticks = [x['tick'] for x in f['today']['stills'] if any(m['look'] == LOOK for m in x['shapes']) and 'standin' not in x['file']]
    if len(ticks) != 3: die('three stills with the puff wanted')
    rows, tiles = [], []
    for t in ticks:
        st, a = still('today', t)
        m = [x for x in st['shapes'] if x['look'] == LOOK][0]
        if any(x['look'] == 'censer' for x in st['shapes']): die('the Censer is in the field: this proof is of the puff alone')
        h, w = a.shape[:2]
        yy, xx = np.mgrid[0:h, 0:w]
        r = m['sizeL'] * st['pxPerL']
        inpuff = (xx - m['px']) ** 2 + (yy - m['py']) ** 2 <= (r + 2) ** 2
        got = {}
        for k in ('oldbuilt', 'newbuilt', 'newmoved', 'newbare'):
            so, b = still(k, t)
            mo = [x for x in so['shapes'] if x['look'] == LOOK]
            if a.shape != b.shape: die('the stills are not of one size')
            if not mo or abs(mo[0]['px'] - m['px']) + abs(mo[0]['py'] - m['py']) > 0: die(f'{k} tick {t}: the puff is not listed at the same place')
            d = np.abs(a - b).max(axis=2)
            got[k] = (b, d)
        if got['newbuilt'][1].any(): die(f"tick {t}: this sha's puff on the built pack is NOT today's: {int((got['newbuilt'][1] > 0).sum())} px differ")
        dm = got['newmoved'][1]
        if dm.max() > ROUNDING or ((dm > 0) & ~inpuff).any(): die(f"tick {t}: the frame at another place of a sheet differs by {int(dm.max())} steps, {int(((dm > 0) & ~inpuff).sum())} px outside the circle")
        for k in ('oldbuilt', 'newbare'):
            d = got[k][1]
            if not (d > 0).any(): die(f'tick {t}: today and {k} are equal px for px')
            if ((d > 0) & ~inpuff).any(): die(f"tick {t}: today and {k} differ on {int(((d > 0) & ~inpuff).sum())} px outside the listed circle")
        ch = got['oldbuilt'][1] > 0
        off = float(np.hypot(xx[ch].mean() - m['px'], yy[ch].mean() - m['py']))
        rows.append({
            'tick': t, 'step': t - ticks[0], 'still_px': [w, h], 'px_per_L': round(st['pxPerL'], 3),
            'puff_listed_at_px': [round(m['px'], 1), round(m['py'], 1)], 'puff_radius_px': round(r, 1),
            'this_sha_on_the_built_pack_against_today_px_differ': 0,
            'this_sha_on_the_built_pack_against_today_sha256_equal': still('newbuilt', t)[0].get('sha256') == st.get('sha256'),
            'this_sha_with_the_inked_frame_on_a_second_sheet_against_today_px_differ': int((dm > 0).sum()),
            'this_sha_with_the_inked_frame_on_a_second_sheet_against_today_deepest_step': int(dm.max()),
            'old_code_on_the_built_pack_against_today_px_differ': int(ch.sum()),
            'old_code_on_the_built_pack_against_today_px_differ_seen': int((got['oldbuilt'][1] >= SEEN).sum()),
            'old_code_on_the_built_pack_against_today_deepest_step': int(got['oldbuilt'][1].max()),
            'old_code_px_differ_outside_the_listed_circle': 0,
            'this_sha_on_a_pack_without_the_frame_against_today_px_differ': int((got['newbare'][1] > 0).sum()),
            'this_sha_on_a_pack_without_the_frame_px_differ_outside_the_listed_circle': 0,
            'raw_offset_of_changed_px_from_listed_place_px_covered_not_read_for_place': round(off, 2),
            'stills': {k: still(k, t)[0]['file'] for k in KEPT},
        })
        x0, y0 = round(m['px']) - HALF, round(m['py']) - HALF
        box = (x0, y0, x0 + 2 * HALF, y0 + 2 * HALF)
        tiles.append([Image.fromarray(x.astype('uint8')).crop(box) for x in (a, got['oldbuilt'][0], got['newbuilt'][0])])
    S, G, M = 2 * HALF, 10, 24
    W = M * 2 + 3 * S + 2 * G
    f_t, f_b, f_s = font(22, True), font(15), font(13)
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    title = "The blight line's puff keeps today's line while the Censer's curls pale: the puff of this build, drawn from the built pack, is today's px for px"
    sub = (f"The built game (main {MAIN} with the data sha e71b5045 merged, under {HEAD}), the computer, the palest floor, cuts at true size, one field and one seed, "
           "no stored ride (the stored rides are refused on the new data set); the puff called by the dev page's pulse (a stand-in of the page), read back from the drawn pictures. "
           "Columns: the tick of the puff, two ticks after, five ticks after. The Censer is not in this field.")
    meas = ' | '.join(
        f"tick +{r['step']}: bottom against top 0 px differ over the whole still {r['still_px'][0]}x{r['still_px'][1]} (0 wanted); middle against top {r['old_code_on_the_built_pack_against_today_px_differ']:,} px differ "
        f"({r['old_code_on_the_built_pack_against_today_px_differ_seen']:,} by {SEEN} steps or more, deepest {r['old_code_on_the_built_pack_against_today_deepest_step']}), 0 outside the listed circle; "
        f"the inked frame laid on a second sheet instead of today's place: {r['this_sha_with_the_inked_frame_on_a_second_sheet_against_today_px_differ']} px by {r['this_sha_with_the_inked_frame_on_a_second_sheet_against_today_deepest_step']} step of 255 (the rounding of the sampling, not shown); "
        f"with no such frame in the pack {r['this_sha_on_a_pack_without_the_frame_against_today_px_differ']:,} px of the puff are gone; raw offset {r['raw_offset_of_changed_px_from_listed_place_px_covered_not_read_for_place']} px, the puff covered by the knight, not read for the place"
        for r in rows)
    fault = ("A fresh eye would fault, middle row: one thing reads as another (the green puff pales to a smudge of no colour); top and bottom rows: nothing new, they are one picture. "
             "NOT SHOWN: with this build and a pack that has no frame curls-inked the puff is not drawn at all, so the sha rides only with the sheets builder's pack.")
    lines = []
    for text, fnt, col in ((title, f_t, (240, 236, 224)), (sub, f_b, (200, 198, 190)), ('MEASURED: ' + meas, f_s, (170, 200, 170)), (fault, f_s, (220, 200, 160)), (PARTNER, f_s, (150, 150, 150))):
        for ln in wrap(probe, text, fnt, W - 2 * M): lines.append((ln, fnt, col))
        lines.append(None)
    th = sum((x[1].size + 6) if x else 8 for x in lines)
    names = ("TODAY: the puff's frame as it was (curls), the game's pack as it is",
             "THE FAULT: the puff's frame as it was, the pack with the curls' line at 33 percent",
             "THIS BUILD: the puff's frame curls-inked, the pack with the curls' line at 33 percent and the inked frame at today's place of the sheet")
    H = M + th + 3 * (S + 22) + 2 * G + M
    im = Image.new('RGB', (W, H), (16, 16, 20)); dr = ImageDraw.Draw(im)
    y = M
    for x in lines:
        if x is None: y += 8; continue
        dr.text((M, y), x[0], font=x[1], fill=x[2]); y += x[1].size + 6
    for ri, name in enumerate(names):
        dr.text((M, y), name, font=f_b, fill=(230, 226, 214)); y += 22
        for ci in range(3): im.paste(tiles[ci][ri], (M + ci * (S + G), y))
        y += S + (G if ri < 2 else 0)
    name = f"Dusk Knight - The blight puff keeps todays line on the built pack, px for px, computer at true size - main {MAIN} and e71b5045 under {HEAD} - {W}x{H}.png"
    if len(name.encode()) > 255: die('the name is too long')
    if os.environ.get('DK_LOOK'):
        out = Path('/tmp/dg/puff_kept.png'); im.save(out); print(out, W, H, out.stat().st_size); print(json.dumps(rows, indent=1)); return
    if not MAIN or not HEAD: die('DK_MAIN and DK_HEAD are wanted')
    for d in (PROOF, MAIL):
        d.mkdir(parents=True, exist_ok=True); im.save(d / name, optimize=True)
    size = (PROOF / name).stat().st_size
    if size > 3_000_000: die('the picture is over 3,000,000 B')
    (PROOF / 'soft-line-puff-kept-measures.json').write_text(json.dumps({'picture': name, 'bytes': size, 'seen_steps': SEEN, 'seed': f['today']['seed'], 'stored_ride': None, 'stills': rows}, indent=1) + '\n')
    print(name, size)


def read_by_name():
    """THE READ BY NAME ON THE DRAWN PICTURE, the scene as it is on main (its showing of the setting not yet in).
    Two rides, one field and one seed, the Censer as the starter, the pack lineboth: `old` with the painter handed
    the ground's cap (src/world/effects/index.ts as it was), `new` with it handed censer_smoke_alpha_max_outside_mark
    by name. The scene lays each ground part at min(1, alpha / the layer's most) in ONE layer shown at the ground's
    cap, so until the scene shows the Censer at its own most the smoke goes from the painter's share of that layer
    to the whole of it and no further. It stops if the stills are equal or differ outside the Censer's listed circle.
    THE LEAD, Dec 8, 2026, 11:57 AM MT: "a page still made there is labelled as laid over the old cap"; the two lines
    themselves are proved by the test of what censerSmoke is handed and asks (tests/world/effects/censer-setting.test.ts),
    not by these stills."""
    rides = {k: ROOT / f'out/work/sl_read_{k}' for k in ('old', 'new')}
    f = {k: facts(d) for k, d in rides.items()}
    sn = [x for x in f['new']['stills'] if 'standin' not in x['file']][0]
    so = [x for x in f['old']['stills'] if x['tick'] == sn['tick'] and 'standin' not in x['file']][0]
    c = [x for x in sn['shapes'] if x['look'] == 'censer'][0]
    a = np.asarray(Image.open(ROOT / so['file']).convert('RGB')).astype(int)
    b = np.asarray(Image.open(ROOT / sn['file']).convert('RGB')).astype(int)
    d = np.abs(a - b).max(axis=2)
    h, w = d.shape
    yy, xx = np.mgrid[0:h, 0:w]
    r = c['sizeL'] * sn['pxPerL']
    inc = (xx - c['px']) ** 2 + (yy - c['py']) ** 2 <= (r + 2) ** 2
    if not d.any(): die('the stills are equal px for px')
    if ((d > 0) & ~inc).any(): die(f'{int(((d > 0) & ~inc).sum())} px differ outside the listed circle')
    row = {'label': "LAID OVER THE OLD CAP: a still of the dev page on the painter's own tree, the scene's cap for the setting not in it (the lead, Dec 8, 2026, 11:57 AM MT); it proves nothing of the smoke at its setting, only that the read by name moves the drawn smoke no further than the old cap's whole",
           'tick': sn['tick'], 'seed': f['new']['seed'], 'stored_ride': None, 'still_px': [w, h], 'px_per_L': round(sn['pxPerL'], 3),
           'censer_listed_at_px': [round(c['px'], 1), round(c['py'], 1)], 'censer_radius_px': round(r, 1),
           'px_differ': int((d > 0).sum()), 'px_differ_outside_the_listed_circle': 0, 'deepest_step': int(d.max()),
           'px_differ_seen': int((d >= SEEN).sum()), 'seen_steps': SEEN, 'old': so['file'], 'new': sn['file']}
    if not os.environ.get('DK_LOOK'): (PROOF / 'soft-line-read-by-name-measures.json').write_text(json.dumps(row, indent=1) + '\n')
    print(json.dumps(row))


if __name__ == '__main__':
    {'packs': packs, 'kept': kept, 'read': read_by_name}.get(' '.join(sys.argv[1:]), main)()
