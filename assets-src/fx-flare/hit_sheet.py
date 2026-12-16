#!/usr/bin/env python3
"""
A HIT FOE IN ITS STATES ON ONE SHEET A WINDOW, FOR THE LEAD'S EYE (row O2983 (b)). The lead's fx187 of Dec 13, 2026, 11:03 AM MT, (4)(d): "THE SHEET BEFORE
ANYTHING IS LAID, for my eye: whether a hit still reads as a hit I rule on the picture, not on the figure. At the games own size, computer and upright
phone: the whole white beside the found share and beside reduced as built; ONE lone foe at a hit on the palest paving and on the darkest floor, a pale body
and a dark body, a regular and an elite; and the crowd of the measured second, before beside after. Attached to a line of yours with the figures, named with
its true pixel size."; and his fx188 of 11:17 AM MT: "ADD one more lone foe: a body of the form captain (the Ironclad Captain) ... If no stored ride brings a
captain to a hit, do not ride a new one for it: lay him by your tool word, say so on the sheet in plain words, and name the panel as laid by a tool."

NO TAKE and NO LOOK OF THE GAME TURNED: the stills are cuts of the game's own drawn picture at its own pixels, made by the stills tool's word `--hits`
(src/world/effects/dev/still.mjs; dev/hits.ts), one run a stored ride and window:
    node src/world/effects/dev/still.mjs --replay <ride> --windows <window> --hits <from>,<to>,<every> --hitshare <S> [--hitcrowd <from>,<to>]
         [--hitstand <from>:<look>:<form>:<size in L>] --out out/work/<dir>
This script reads the facts of those runs (hits-<run>-<share>-<window>.json) and their cuts and writes nothing but the sheet. It starts no browser and no node.

ONE SHEET A RIDE AND A PART (`--part lone`: the lone foes of the ride, a row a foe; `--part crowd`: the ride's crowd, the whole white beside the white at
the share), because the cuts are laid as PNG at their own pixels and a sheet of a whole window's cuts weighs over the lead's cap of 3,000,000 B a proof;
no cut is scaled or smeared to fit.

WHAT IT PROVES ON THE DRAWN CUTS BEFORE A SHEET IS WRITTEN (the lead's rule: a sheet that sets two states side by side is made by a script that proves the
stills differ), and stops where one fails:
  1. of every row, the four cuts (no white, the whole white, the white at the share, reduced) differ pair by pair: the count of px that differ, each over 0;
  0. every cut laid is the very file its run wrote (its sha256 in the run's facts);
  2. the tool's own two proofs of every cut stand in its facts: the page's word turns nothing (`wrapTurnsNothing`; of a stand-in, not asked) and the picture
     comes back after the word reduced (`backAsItWas`);
  3. where the whole white differs from no white: the middle of those px against the body's ground point as the page placed it, across (0 wanted) and up
     (the body stands over its ground point: said, not judged). A stand-in is read back so, from the drawn picture and not from the state.
  SAID, NOT A STOP: over those px, the mean byte of no white, of the share and of the whole white (the share lies between the two where the white lightens);
  and of the cut with no white: the brightness (Rec. 709, 0 to 255) of the body (those px) and of the ground (every other px of the cut), so the sheet
  says of each panel how pale its body and its ground are instead of naming them pale or dark by eye.

    python3 assets-src/fx-flare/hit_sheet.py --facts <the facts of one run> --window <window> --share <S> --part lone|crowd --said <a text, a line a line> --look
         (the look lies in the clone's own out folder: out/work/hit-look.png, written over by the next look; nothing in /tmp)
    python3 assets-src/fx-flare/hit_sheet.py --facts ... --window <window> --share <S> --part lone|crowd --said <text> --out assets-src/fx-flare/proof
It holds no number of the game: the share is read from the runs' facts and must be the one named; the sizes below are the sheet's own.
"""
import argparse
import hashlib
import io
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))
import hit_leaf as H     # noqa: E402

STATES = (('none', 'NO WHITE (the body as if not hit: a control)'), ('whole', 'THE WHOLE WHITE (the game today, Flashing on)'),
          ('share', 'THE WHITE AT {share} (the find of the search, Flashing on)'), ('reduced', 'REDUCED AS BUILT (the scene told reduced at this draw)'))
THREE = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line "
         "before Brandon's word in writing.", 'No sheet already made is made again for the line and nothing already sent is rewritten.')
# STATED, not measured here: which level is the darkest floor and which the palest paving is the keeper's rows' word (my record, the entries of the Snares
# and of the Hunt). MEASURED here, a cut: the brightness of the ground the blow fell on, since a ride's blow falls where it falls and not on a ground chosen.
FLOORS = (('la1-1-', 'LA1.1', 'LA1.1, THE DARKEST FLOOR (by the keeper\'s rows)'), ('la1-5-', 'LA1.5', 'LA1.5, THE PALEST PAVING (by the keeper\'s rows)'))
LUMA = np.array([0.2126, 0.7152, 0.0722])    # Rec. 709: the brightness of a px, 0 to 255; the sheet's own measure, no number of the game
FORMS = {'regular': 'a regular', 'elite': 'an elite', 'namedElite': 'a captain (a named elite)'}
LABEL_W = 470            # the sheet's own: the width of a row's words
HEAD_H = 68              # the sheet's own: the height of the columns' names (three lines)


def cut(entry, crop):
    """A cut as its run wrote it: the file must be the very bytes whose sha256 the run's facts hold (another run of the same window may have written over it)."""
    raw = (ROOT / entry['file']).read_bytes()
    if hashlib.sha256(raw).hexdigest() != entry['sha256']:
        H.die(f"{entry['file']} is not the cut its run wrote (sha256): written over by a later run")
    im = Image.open(io.BytesIO(raw)).convert('RGB')
    if crop and crop < im.width:
        o = (im.width - crop) // 2
        im = im.crop((o, o, o + crop, o + crop))
    return im


def differ(a, b):
    return int((np.asarray(a, dtype=np.int16) != np.asarray(b, dtype=np.int16)).any(axis=2).sum())


def proved(c, crop, share):
    """A cut's four pictures and what the drawn px say of them; stops where a proof fails."""
    if c['standIn'] is False and c['wrapTurnsNothing'] is not True:
        H.die(f"step {c['step']}: the page's word turned the picture (wrapTurnsNothing)")
    if c['backAsItWas'] is not True:
        H.die(f"step {c['step']}: the picture did not come back after the word reduced (backAsItWas)")
    pics = {s: cut(c['files'][s], crop) for s, _ in STATES}
    pairs = {}
    for i, (s, _) in enumerate(STATES):
        for t, _ in STATES[i + 1:]:
            n = differ(pics[s], pics[t])
            if n == 0:
                H.die(f"step {c['step']}: the cuts {s} and {t} are one picture: the stills do not differ")
            pairs[f'{s}|{t}'] = n
    none, whole, sh = (np.asarray(pics[s], dtype=np.float64) for s in ('none', 'whole', 'share'))
    mask = (none != whole).any(axis=2)
    ys, xs = np.nonzero(mask)
    say = {'pxThatDiffer': pairs, 'whitePx': int(mask.sum())}
    if 'foe' in c:
        off = (pics['none'].width - c['cut']['side']) // 2    # the crop's own shift, 0 or under
        gx, gy = c['foe']['px'] - c['cut']['x'] + off, c['foe']['py'] - c['cut']['y'] + off
        say['whiteMiddleAgainstGroundPoint_px'] = {'across': round(float(xs.mean()) - gx, 1), 'up': round(gy - float(ys.mean()), 1)}
        say['bodyRadius_px'] = round(c['foe']['rPx'], 1)
    say['brightnessWithNoWhite'] = {'body': round(float((none[mask] @ LUMA).mean()), 1), 'ground': round(float((none[~mask] @ LUMA).mean()), 1)}
    say['meanByteOverTheWhite'] = {'none': round(float(none[mask].mean()), 1), f'share {share}': round(float(sh[mask].mean()), 1), 'whole': round(float(whole[mask].mean()), 1)}
    return pics, say


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--facts', required=True)
    p.add_argument('--window', required=True)
    p.add_argument('--share', required=True)
    p.add_argument('--said', required=True)
    p.add_argument('--part', required=True, choices=('lone', 'crowd'))
    p.add_argument('--crop', type=int, default=0)
    p.add_argument('--crowdcrop', type=int, default=0)
    p.add_argument('--drop', default='')      # cuts left off the sheet, as <replay's name>:<step>, each said in --said with its why
    p.add_argument('--look', action='store_true')
    p.add_argument('--out')
    a = p.parse_args()
    share = float(a.share)
    drop = set(x for x in a.drop.split(',') if x)
    runs = []
    for f in a.facts.split(','):
        r = json.loads((ROOT / f).read_text())
        if r['window'] != a.window:
            H.die(f"{f} is of the window {r['window']}, not of {a.window}")
        if r['share'] != share:
            H.die(f"{f} was cut at the share {r['share']}, not at {share}")
        floor = [(tag, say) for mark, tag, say in FLOORS if mark in Path(r['replay']).name]
        if len(floor) != 1:
            H.die(f"{f}: the ride {r['replay']} names no floor of this sheet")
        runs.append((f, r, floor[0]))
    W, Hh = runs[0][1]['width'], runs[0][1]['height']
    rows, crowds, proofs, left_off = [], [], [], []
    for f, r, (tag, floor) in runs:
        # a body the ride itself brought alone to a hit is shown by that cut alone: a stand-in of the same body in the same ride is left off, and counted
        true_looks = {c['foe']['look'] for c in r['cuts'] if not c['standIn']}
        for c in r['cuts']:
            if f"{Path(r['replay']).name}:{c['step']}" in drop:
                continue
            if c['standIn'] and c['laidAs']['look'] in true_looks:
                left_off.append({'ride': r['replay'], 'step': c['step'], 'standInOf': c['laidAs']['look'], 'why': 'the ride brought that body alone to a hit: its own cut is on the sheet'})
                continue
            pics, say = proved(c, a.crop, share)
            stand = c['standIn']
            body = c['laidAs'] if stand else c['foe']
            # what the row says of the blow is READ from the facts, not typed (floor reader 2, 1:38:17 PM MT): a stand-in's foe was not hit; a ride's own
            # foe was hit and has no other foe within the reach
            if stand and c['foe']['hit'] is not False:
                H.die(f"step {c['step']}: the stand-in's foe was hit (foe.hit {c['foe']['hit']}): the row would say 'not hit' of a hit foe")
            if not stand and c['foe']['hit'] is not True:
                H.die(f"step {c['step']}: the ride's own foe was not hit (foe.hit {c['foe']['hit']}): the row would say 'the ride's own blow' of no blow")
            if not stand and c['foe']['near'] != 0:
                H.die(f"step {c['step']}: {c['foe']['near']} other foes within {r['nearL']} L of the foe (foe.near): the row would say 'none other' of a foe not alone")
            words = [floor, f"{FORMS.get(body['form'], body['form'])}: {body['look']}",
                     'LAID BY A TOOL, NOT OF A RIDE: no blow fell here;' if stand else "the ride's own blow",
                     f"a foe of the ride ({c['foe']['look']}, {'not hit' if c['foe']['hit'] is False else 'HIT'}) drawn as him, the hit laid by the tool" if stand
                     else f"{'none other' if c['foe']['near'] == 0 else str(c['foe']['near']) + ' others'} within {r['nearL']} L of him; {c['foesInThePicture']} foes drawn in the window, {c['foesHit']} at a hit",
                     f"{Path(r['replay']).name}", f"step {c['step']}, {round(c['pxPerL'], 2)} px a length unit",
                     f"white middle {say['whiteMiddleAgainstGroundPoint_px']['across']} px across from the ground point (0 wanted), {say['whiteMiddleAgainstGroundPoint_px']['up']} up",
                     f"brightness with no white, of 255: body {say['brightnessWithNoWhite']['body']}, ground {say['brightnessWithNoWhite']['ground']}"]
            rows.append((pics, words, stand))
            proofs.append({'ride': r['replay'], 'step': c['step'], 'body': body['look'], 'form': body['form'], 'laidByATool': stand, **say})
        if r.get('crowd') and a.part == 'crowd':
            c = r['crowd']
            pics, say = proved(c, a.crowdcrop, share)
            crowds.append((pics, f"{floor}, {Path(r['replay']).name}, step {c['step']}: {c['foesHit']} foes at a hit of {c['foesInThePicture']} drawn in the window; the cut lies about the knight", say))
            proofs.append({'ride': r['replay'], 'step': c['step'], 'crowd': True, **say})
    if a.part == 'crowd':
        rows = []
        if not crowds:
            H.die('no crowd in the facts named')
    elif not rows:
        H.die('no cut of a lone foe in the facts named')
    said = [l for l in Path(a.said).read_text().split('\n') if l.strip()]
    side = rows[0][0]['none'].width if rows else 0
    cside = crowds[0][0]['whole'].width if crowds else 0
    pad, gap = 24, 8
    width = max(pad * 2 + LABEL_W + 4 * (side + gap) if rows else 0, pad * 2 + 2 * cside + gap, 1400)
    f, fbold, fbig = H.font(15), H.font(15, True), H.font(22, True)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    head = [f'{W}x{Hh} ({a.window}): every panel is a cut of the game\'s own drawn picture at its own pixels, nothing scaled. Tool: src/world/effects/dev/still.mjs --hits.',
            'NOT APPROVED. A WORKING LOOK, Brandon\'s to refuse. THE SHARE IS WHAT THE SEARCH FOUND, NOT A RULING: whether a hit still reads as a hit is the lead\'s to rule on this picture.',
            'A LONE FOE is the tool\'s word for a foe at a hit with no other foe within the reach named in its row (not for the only foe hit in the window). '
            'A ROW NAMED "LAID BY A TOOL" is not of the rules: a foe of the ride that was NOT hit is drawn as the body named, and the hit\'s bit is laid by the tool; '
            'of such a row the tool proves that the picture comes back to the laid body in its whole white after the word reduced, not to the ride\'s own picture.',
            'REDUCED AS BUILT is cut at the same step, the scene told reduced for that draw alone: it shows HOW one flash is laid under reduced, not how often '
            '(a ride under reduced begins fewer flashes).',
            H.GUARD, *THREE, *said]
    lines = [l for t in head for l in H.wrap(probe, t, f, width - 2 * pad)]
    # a row's words, each wrapped whole (none cut short): the first three bold; a row is as high as its cut or its words, whichever is more
    laid = [[(ll, n) for n, l in enumerate(words) for ll in H.wrap(probe, l, fbold if n < 3 else f, LABEL_W - 12)] for _, words, _ in rows]
    row_hs = [max(side, 20 * len(ls)) + gap for ls in laid]
    crowd_h = sum(cside + 26 + gap for _ in crowds)
    height = pad + 34 + 20 * len(lines) + 16 + (HEAD_H + sum(row_hs) if rows else 0) + (40 + crowd_h if crowds else 0) + pad
    im = Image.new('RGB', (width, height), H.BG)
    d = ImageDraw.Draw(im)
    yy = pad
    tags = ' '.join(tag for _, _, (tag, _) in runs)
    d.text((pad, yy), f'Dusk Knight: a hit foe, the whole white beside the white at {share:.2f} beside reduced ({a.window}, {tags}, {"the lone foes" if rows else "the crowd"})', font=fbig, fill=H.INK)
    yy += 34
    for l in lines:
        d.text((pad, yy), l, font=f, fill=H.DIM)
        yy += 20
    yy += 16
    for i, (_, say) in enumerate(STATES if rows else ()):
        for n, l in enumerate(H.wrap(d, say.format(share=f'{share:.2f}'), fbold, side)):
            d.text((pad + LABEL_W + i * (side + gap), yy + 20 * n), l, font=fbold, fill=H.INK)
    yy += HEAD_H if rows else 0
    for (pics, _, stand), ls, row_h in zip(rows, laid, row_hs):
        for m, (ll, n) in enumerate(ls):
            d.text((pad, yy + 20 * m), ll, font=fbold if n < 3 else f, fill=H.MARK if stand and n in (2, 3) else H.INK if n < 3 else H.DIM)
        for i, (s, _) in enumerate(STATES):
            im.paste(pics[s], (pad + LABEL_W + i * (side + gap), yy))
        yy += row_h
    if crowds:
        d.text((pad, yy + 8), f'THE CROWD, BEFORE BESIDE AFTER: left THE WHOLE WHITE (the game today, Flashing on), right THE WHITE AT {share:.2f}', font=fbold, fill=H.INK)
        yy += 40
        for pics, say, _ in crowds:
            im.paste(pics['whole'], (pad, yy))
            im.paste(pics['share'], (pad + cside + gap, yy))
            d.text((pad, yy + cside + 4), say, font=f, fill=H.DIM)
            yy += cside + 26 + gap
    told = {'window': a.window, 'share': share, 'part': a.part, 'rides': tags, 'rows': len(rows), 'crowds': len(crowds), 'cutPx': side, 'crowdCutPx': cside, 'standInsLeftOff': left_off, 'proofs': proofs}
    if a.look:
        look = ROOT / 'out/work/hit-look.png'
        im.save(look)
        print(json.dumps({'look': str(look), 'size': [im.width, im.height], **told}))
        return
    if not a.out:
        H.die('--look or --out')
    out = ROOT / a.out
    out.mkdir(parents=True, exist_ok=True)
    b = io.BytesIO()
    im.save(b, 'PNG', optimize=True)
    if len(b.getvalue()) > H.CAP_B:
        H.die(f'{len(b.getvalue())} B: over the cap as a PNG (no other form is tried: a smeared cut would lie); a smaller --crop or fewer rows (--drop)')
    path = out / f'Dusk Knight - hit foe white at {share:.2f} {a.window} {tags} {a.part} - {im.width}x{im.height}.png'
    if path.exists():
        H.die(f'{path.name} stands already: a sheet mailed is never written over')
    path.write_bytes(b.getvalue())
    print(json.dumps({'sheet': str(path.relative_to(ROOT)), 'bytes': len(b.getvalue()), **told}))


if __name__ == '__main__':
    main()
