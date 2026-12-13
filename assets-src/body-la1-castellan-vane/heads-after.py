#!/usr/bin/env python3
"""CASTELLAN VANE'S HEAD IN EVERY KEY, AFTER THE CUTS: the strip's measure read on the boxes as they stand (the
keeper's row O1653, its fourth: `Phase II heads not of the seven keys ruled, still a tenth off the phase's middle by
the head strip`; his PICK 1586 of Dec 12, 2026, 6:41 PM MT: `what is left of it ... build it, the failing test
first`). NO TAKE is made for it and NO KEY is changed by it: it reads and it lays a sheet.

  python3 assets-src/body-la1-castellan-vane/heads-after.py
      from the repo's root, after cut-keys.py; it needs no still of the game and no pack

WHY A SECOND SCRIPT BESIDE head-strip.py: the strip (proof/head-strip.json) is of Dec 5, 2026. Since then cut-keys.py
made keys smaller and larger (cure 1, cure 2, the single keys), two keys of the Banner's clip were painted anew and
one key slid; heads.json carried or read every such box again, and the strip was not laid again. head-strip.py lays
its heads on the floor's own still, which a seat without the page's stills does not hold; this script lays them on
one flat grey and takes the key's share of the game from the strip's own record (`keyToGame`), proven here against
the plan's drawn length and the reference's height.

WHAT IT MEASURES, two ways, both on heads.json's boxes (READ BY THE PAINTER'S EYE, STATED, good to about three of
the key's pixels):
  the strip's: a head's width and its height against the MIDDLE of its phase's counted keys; a key is OFF when
      either stands the strip's share (`offShare` of proof/head-strip.json) over or under it;
  the helm table's: the root of (width over the guard's) times (height over the guard's), the guard being
      p<phase>-guard-1; a key is CAUGHT at or over the table's line (`caughtLine` of proof/helm-table.json) or as
      far under one. This is the measure the lead ruled the cuts of Dec 5 and 6 by.
Keys set apart in heads.json (thrown back, bowed, hidden, bare) are drawn in grey and counted in neither.

WHAT IT WRITES: heads-after.json beside this file, and ONE sheet under proof/: every head at the game's size (wide
window) and three times enlarged without smoothing, in the order of play. A WORKING SHEET, NOT APPROVED.

IT PROVES BEFORE IT WRITES: heads.json, its order and keys/index.json name the same keys, each once; every box lies
on its key's canvas with paint in each half; the key's share of the game is the strip's.

PICKS, mine: ROW, ABOUT, PITCH_MIN, M, GROUND (the sheet's lay); NAMED (the five keys, as the row names them).
"""
import importlib.util, json, os, statistics, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
AT = 'assets-src/body-la1-castellan-vane'
spec = importlib.util.spec_from_file_location('look_sheet', os.path.join(ROOT, 'assets-src/body-la1-warhorn-herald/look-sheet.py'))
LS = importlib.util.module_from_spec(spec); spec.loader.exec_module(LS)
TIMES = 3                # the enlargement of the strip
ROW = 13                 # heads in a line of the sheet, as the strip
PITCH_MIN = 124          # px a cell takes at least, so that a key's name is not cut
ABOUT = 16               # px of the key about the largest box, so that a plume's root and the collar show
M = 24
GROUND = LS.GREY         # one flat ground under every head, so that an edge is read against one tone
ROW_NAME = 'O1653 (4)'
# The five keys as the row names them (work/OWED.md, row O1653, the painter's mail of Dec 5, 2026, 1:51 PM MT, its fourth).
NAMED = ['p2-v2-tell-3', 'p2-v3-strike-1', 'p2-v3-rec-2', 'p2-v3-tell-1', 'p2-v2-recopen-1']
STATUS = LS.STATUS


def stop(why):
    print('NOT PROVEN: ' + why); sys.exit(1)


def main():
    heads = json.load(open(os.path.join(HERE, 'heads.json')))
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys']
    strip = json.load(open(os.path.join(HERE, 'proof', 'head-strip.json')))
    table = json.load(open(os.path.join(HERE, 'proof', 'helm-table.json')))
    body = json.load(open(os.path.join(HERE, 'keys.json')))['reference']['heightPx']
    off_share, line, f = strip['offShare'], table['caughtLine'], strip['keyToGame']
    if round(strip['pxPerL'] * LS.drawn_length('Lord') / body, 5) != f: stop("the strip's share of the game is not the plan's drawn length over the reference's height")
    order = [k for ph in heads['order'] for k in ph['keys']]
    apart = heads.get('apart', {})
    if sorted(order) != sorted(index) or sorted(heads['boxes']) != sorted(index): stop('heads.json, its order and keys/index.json do not name the same keys, each once')
    ims = {k: Image.open(os.path.join(HERE, 'keys', k + '.png')).convert('RGBA') for k in order}
    for k in order:
        x0, y0, x1, y1 = heads['boxes'][k]; w, h = ims[k].size
        if not (0 <= x0 < x1 <= w and 0 <= y0 < y1 <= h): stop(f'{k}: the box leaves the canvas')
        a = np.asarray(ims[k])[y0:y1, x0:x1, 3] > LS.ALPHA_MIN
        mx, my = (x1 - x0) // 2, (y1 - y0) // 2
        if not (a[:, :mx].any() and a[:, mx:].any() and a[:my].any() and a[my:].any()): stop(f'{k}: a half of the box holds no paint')

    wid = lambda k: heads['boxes'][k][2] - heads['boxes'][k][0]
    hig = lambda k: heads['boxes'][k][3] - heads['boxes'][k][1]
    phases = []
    for i, ph in enumerate(heads['order']):
        guard = f'p{i + 1}-guard-1'
        if guard not in ph['keys'] or guard in apart: stop(f'{guard} is no counted key of its phase')
        counted = [k for k in ph['keys'] if k not in apart]
        mw, mh = statistics.median([wid(k) for k in counted]), statistics.median([hig(k) for k in counted])
        by = {}
        for k in ph['keys']:
            by[k] = {'box': heads['boxes'][k], 'widthPx': round(wid(k) * f, 1), 'heightPx': round(hig(k) * f, 1),
                     'widthOverMiddle': round(wid(k) / mw, 3), 'heightOverMiddle': round(hig(k) / mh, 3),
                     'helmOverGuard': round(((wid(k) / wid(guard)) * (hig(k) / hig(guard))) ** 0.5, 3)}
            if k in apart: by[k]['apart'] = apart[k]
        helm = lambda k: ((wid(k) / wid(guard)) * (hig(k) / hig(guard))) ** 0.5
        phases.append({'phase': ph['phase'], 'what': ph['what'], 'guard': guard, 'keys': len(ph['keys']), 'counted': len(counted),
                       'middle': {'width': mw, 'height': mh}, 'middlePx': {'width': round(mw * f, 1), 'height': round(mh * f, 1)},
                       'off': [k for k in counted if abs(wid(k) / mw - 1) >= off_share or abs(hig(k) / mh - 1) >= off_share],
                       'caught': [k for k in counted if helm(k) >= line or helm(k) <= 1 / line],
                       'byKey': by})
    p2 = phases[1]
    if not set(NAMED) <= set(heads['order'][1]['keys']): stop('a key the row names is no key of Phase II')
    cut = [k for k in NAMED if k in heads.get('singles', {}).get('keys', [])]
    for k in cut:
        if k in p2['off']: stop(f'{k} was cut and still stands a tenth off')
    left = {}
    for k in [k for k in NAMED if k not in cut]:
        v = p2['byKey'][k]; mw, mh = p2['middle']['width'], p2['middle']['height']
        sides = [abs(wid(k) / mw - 1) >= off_share, abs(hig(k) / mh - 1) >= off_share]
        if sum(sides) != 1: stop(f'{k} is not off by one side alone')
        left[k] = {'offBy': 'width' if sides[0] else 'height', 'share': v['widthOverMiddle'] if sides[0] else v['heightOverMiddle'],
                   'px': v['widthPx'] if sides[0] else v['heightPx'], 'helmOverGuard': v['helmOverGuard'], 'caught': k in p2['caught']}
    moved = [k for i, ph in enumerate(heads['order']) for k in ph['keys'] if strip['phases'][i]['byKey'].get(k, {}).get('box') != heads['boxes'][k]]

    # THE SHEET
    bw = max(wid(k) for k in order) + 2 * ABOUT; bh = max(hig(k) for k in order) + 2 * ABOUT
    sw, sh = round(bw * f), round(bh * f); cw, ch = sw * TIMES, sh * TIMES
    f_t, f_h, f_s = ImageFont.truetype(LS.BOLD, 24), ImageFont.truetype(LS.BOLD, 17), ImageFont.truetype(LS.FONT, 13)
    pitch = max(cw + 6, PITCH_MIN); wide = 2 * M + ROW * pitch
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    title = LS.wrap(probe, f"Dusk Knight: Castellan Vane, his head in every key of each phase in the order of play, AFTER THE CUTS, at the game's size (wide window, {strip['pxPerL']:.0f} px a L) and at {TIMES * 100} percent. A WORKING SHEET, NOT APPROVED (the keeper's row {ROW_NAME})", f_t, wide - 2 * M)
    LINE = 14 + ch + 4 + sh + 4 + 5 * 15 + 10
    says = ("WHAT IT IS: every head cut from its key about the box heads.json names, laid at the size the part is cut to and, above it, enlarged "
            f"{TIMES} times without smoothing, on one flat grey. The two pale ticks over a head are its box's two sides. NOT APPROVED; no key is changed by this sheet and no take was made for it. "
            "THE BOXES ARE READ BY THE PAINTER'S EYE (STATED, good to about three pixels of the key, under one of the game), or carried by code into a key the cut resized. "
            f"UNDER EACH HEAD: its width and height in pixels of the game and as a share of the middle of its phase's counted keys (AMBER: {round(off_share * 100)} percent or more over or under, the strip's line), "
            f"and `helm`, the root of the two shares against the phase's guard (AMBER at {line} or over, or as far under one: the helm table's line, the measure the cuts of Dec 5 and 6 were ruled by). "
            "A key in GREY is set apart (thrown back, bowed, hidden, bare): counted in no middle. A key under a WHITE BAR is one of the five the row named: "
            f"{', '.join(cut)} were cut smaller by code on Dec 6 and stand within the line; {', '.join(left)} are LEFT, each off by one side alone and under the helm's line.")
    faults = ("flicker or pop (p2-v3-rec-2, the pikes' second recovery: at 300 percent the helm reads a little broader than the guard's and the walk's, its brim longer; at the game's size I do not see it); "
              "flicker or pop (p2-v2-recopen-1, the thrust's open recovery: at 300 percent the helm sits lower and squarer, the head turned a little to us with the mouth open; at the game's size it reads as the same man, the head a little sunk); "
              "flicker or pop (p2-v6-tell-2, the Banner's second tell, painted anew on Dec 10: the helm has no raised comb band on its crown, so it stands lower than tell 1's and tell 4's; it is the lowest head of its phase by the box and is said in heads.json). "
              "NOT seen by me: the heads in motion; a clip of the game is the judge of a pop and none was ridden for this sheet. Judged by the painter alone; no fresh eye has seen it.")
    pick = ("PICK (rule 24, the painter's, inside his own piece): NO KEY IS CUT BY CODE for the two left. Each is off by one side alone, by a pose (a broader brim, a sunk head), and stands under the helm's line, "
            "the measure the lead ruled every cut by; a cut by code would make the whole man smaller or larger to mend one side of a helm. They go on the look list of Phase 3 with this sheet; "
            "if Brandon faults one, the cure is the road ruled on Dec 5 (the key's own figure passed in, the walk's head laid on at the walk's size), a take, and no take is made before his word on the look sample.")
    foot = [l for para in (says, 'WHAT A FRESH EYE WOULD FAULT: ' + faults, pick, STATUS) for l in LS.wrap(probe, para, f_s, wide - 2 * M)]
    rows_px = sum(30 + (-(-p['keys'] // ROW)) * LINE + 10 for p in phases)
    high = M + len(title) * 30 + 8 + rows_px + len(foot) * 17 + M
    s = Image.new('RGB', (wide, high), (24, 24, 28)); d = ImageDraw.Draw(s)
    y = M
    for l in title: d.text((M, y), l, font=f_t, fill=(255, 255, 255)); y += 30
    y += 8
    grey, amber, plain = (150, 150, 156), (255, 190, 70), (232, 232, 232)
    laid = []
    for ph, p in zip(heads['order'], phases):
        d.text((M, y), f"Phase {p['phase']} ({p['what']}): {p['keys']} keys, {p['counted']} counted; the middle head {p['middlePx']['width']:.1f} by {p['middlePx']['height']:.1f} px; off by a side: {len(p['off'])}; at the helm's line: {len(p['caught'])}", font=f_h, fill=(255, 255, 255)); y += 30
        for i, k in enumerate(ph['keys']):
            x0, y0 = M + (i % ROW) * pitch, y + (i // ROW) * LINE
            b = heads['boxes'][k]; cx, cy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2
            c0 = (round(cx - bw / 2), round(cy - bh / 2))
            crop = Image.new('RGBA', (bw, bh), (0, 0, 0, 0)); crop.paste(ims[k].crop((c0[0], c0[1], c0[0] + bw, c0[1] + bh)), (0, 0))
            small = LS.scaled(crop, f)
            cell = Image.new('RGB', (sw, sh), GROUND); cell.paste(small, (0, 0), small)
            laid.append(np.asarray(cell).copy())
            s.paste(cell.resize((cw, ch), Image.NEAREST), (x0, y0 + 14))
            s.paste(cell, (x0, y0 + 14 + ch + 4))
            for side in (b[0], b[2]):
                tx = x0 + round((side - c0[0]) * f * TIMES)
                d.line((tx, y0 + 2, tx, y0 + 12), fill=(255, 244, 200), width=1)
            if k in NAMED: d.rectangle((x0 + sw + 6, y0 + 14 + ch + 6, x0 + cw - 1, y0 + 14 + ch + 9), fill=(255, 255, 255))
            v = p['byKey'][k]; out_of = k in apart; ty = y0 + 14 + ch + 4 + sh + 3
            d.text((x0 + 1, ty), k, font=f_s, fill=grey if out_of else plain)
            d.text((x0 + 1, ty + 15), f"w {v['widthPx']:.1f} px ({round(v['widthOverMiddle'] * 100)}%)", font=f_s, fill=grey if out_of else amber if abs(v['widthOverMiddle'] - 1) >= off_share else plain)
            d.text((x0 + 1, ty + 30), f"h {v['heightPx']:.1f} px ({round(v['heightOverMiddle'] * 100)}%)", font=f_s, fill=grey if out_of else amber if abs(v['heightOverMiddle'] - 1) >= off_share else plain)
            d.text((x0 + 1, ty + 45), f"helm {v['helmOverGuard']:.3f}", font=f_s, fill=grey if out_of else amber if k in p['caught'] else plain)
            word = apart[k] if out_of else ('LEFT, by ' + left[k]['offBy'] if k in left else 'cut Dec 6' if k in cut else '')
            while d.textlength(word, font=f_s) > pitch - 4: word = word[:-2].rstrip() + '.'
            d.text((x0 + 1, ty + 60), word, font=f_s, fill=grey if out_of else (255, 255, 255))
        y += (-(-p['keys'] // ROW)) * LINE + 10
    for i, a in enumerate(laid):
        for b2 in laid[i + 1:]:
            if np.array_equal(a, b2): stop('two heads laid are equal pixel for pixel')
    for l in foot: d.text((M, y), l, font=f_s, fill=(210, 210, 210)); y += 17
    what = "Castellan Vane, his head in every key of each phase after the cuts, at the game's size and at 300 percent, a working sheet not approved"
    name = f"Dusk Knight - {what} - {wide}x{high}.jpg"
    out = os.path.join(HERE, 'proof')
    rec_at = os.path.join(HERE, 'heads-after.json')
    if os.path.exists(rec_at):                                # the sheet this script laid before, by its one whole name; nothing else is taken out
        old = json.load(open(rec_at)).get('sheet', {}).get('file')
        if old and old != name and old.startswith(f"Dusk Knight - {what} - ") and os.path.exists(os.path.join(out, old)): _removes_nothing(os.path.join(out, old))
    s.save(os.path.join(out, name), quality=LS.QUALITY)
    size = os.path.getsize(os.path.join(out, name))
    if size > LS.MOST: stop(f"{name} is over the proof's limit")
    record = {'madeBy': f'{AT}/heads-after.py', 'approved': False, 'take': 'none',
              'says': 'A WORKING SHEET, NOT APPROVED. ' + says, 'readBy': heads['readBy'], 'whatIsBoxed': heads['whatIsBoxed'],
              'offShare': off_share, 'offShareOf': f'{AT}/proof/head-strip.json', 'caughtLine': line, 'caughtLineOf': f'{AT}/proof/helm-table.json',
              'keyToGame': f, 'window': strip['window'], 'pxPerL': strip['pxPerL'], 'phases': phases,
              'row': {'name': ROW_NAME, 'named': NAMED, 'broughtIn': cut, 'broughtInSay': heads['singles']['say'], 'left': left},
              'boxesNotTheStrips': moved,
              'boxesNotTheStripsSay': "the keys whose box in heads.json is no longer the box proof/head-strip.json holds (the strip of Dec 5, 2026): cut, painted anew or slid since, the box carried by code or read anew by the same eye",
              'sheet': {'file': name, 'bytes': size}, 'faults': faults, 'pick': pick, 'status': STATUS}
    json.dump(record, open(rec_at, 'w'), indent=1)
    print('written', name, size)
    print('PROVEN:', len(order), 'keys, no two heads equal;', len(moved), "boxes are not the strip's")
    for p in phases: print(' ', p['phase'], p['counted'], 'counted', p['middlePx'], 'off:', p['off'], 'caught:', p['caught'])
    print('  the row:', 'brought in', cut, 'left', left)


if __name__ == '__main__':
    main()
