#!/usr/bin/env python3
"""CASTELLAN VANE'S HEAD, KEY BY KEY (the lead's order of Dec 5, 2026, 9:02 AM MT: `ONE strip, his head in every key of
a phase side by side at 300 percent in the order the game plays them, measured key by key (the helms width in
pixels)`; no take is made for it).

  python3 assets-src/body-la1-castellan-vane/head-strip.py "<the tree's words>"
      from the repo's root, after cut-keys.py and after the floor's stills (the Fox's look.json, `floors`)

WHAT IS MEASURED, and by whom: `heads.json` holds, for every key, the box of his helm (Phases I and II: the steel
shell with its rim and visor, without the plume and without the collar) or of his bare head (Phase III: hair, face
and beard, without the collar), in the key's own pixels, READ BY MY EYE on a grid of the key's pixels laid over the
key four times enlarged. It is a reading, not a measure of a script: STATED, good to about three of the key's pixels,
which is about one pixel of the game. This script types none of it; it lays each head at the game's size (the wide
window, the size the part is cut to), enlarges that three times without smoothing, marks the box's two sides with
two ticks above the head, and writes under it the box's width and height in pixels of the game at 100 percent.

IT PROVES BEFORE IT WRITES: the keys named in `heads.json` are the keys of keys/index.json, each once; every box
lies on the key's canvas and holds paint on each of its four sides' inner half; no two heads laid are equal.

KEYS SET APART (`apart` of heads.json, each with its word): a head thrown back, bowed, lying, half hidden, or bare
where the phase wears a helm. Its box is drawn and its figures are written, in grey with the word; it is counted
in no least, middle or most of its phase and is never coloured, because its box does not measure the same thing.

PICKS, mine: ROW, ABOUT, PITCH_MIN, OFF (the share over or under the phase's middle from which a figure is amber).
"""
import glob, importlib.util, json, os, statistics, sys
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
spec = importlib.util.spec_from_file_location('look_sheet', os.path.join(ROOT, 'assets-src/body-la1-warhorn-herald/look-sheet.py'))
LS = importlib.util.module_from_spec(spec); spec.loader.exec_module(LS)
FOX = 'assets-src/body-la1-fox-plunder-rider/look.json'
WINDOW = 'wide'
TIMES = 3                # the enlargement the lead asked for
ROW = 13                 # heads in a line of the sheet (a phase runs over three lines at most)
PITCH_MIN = 124          # px a cell takes at least, so that a key's name is not cut
OFF = 0.1                # a width or a height this share over or under its phase's middle is written in amber
ABOUT = 16               # px of the key about the largest box, so that a plume's root and the collar show
M = 24


def stop(why):
    print('NOT PROVEN: ' + why); sys.exit(1)


def main():
    if len(sys.argv) != 2: raise SystemExit(__doc__)
    tree = sys.argv[1]
    heads = json.load(open(os.path.join(HERE, 'heads.json')))
    spec_v = json.load(open(os.path.join(HERE, 'keys.json')))
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys']
    order = [k for ph in heads['order'] for k in ph['keys']]
    apart = heads.get('apart', {})
    if not set(apart) <= set(order): stop('a key set apart is no key')
    if sorted(order) != sorted(index): stop('heads.json and keys/index.json do not name the same keys, each once')
    if sorted(heads['boxes']) != sorted(index): stop('heads.json holds no box for a key, or a box for no key')
    L = LS.drawn_length('Lord'); body = spec_v['reference']['heightPx']
    fl = json.load(open(os.path.join(ROOT, FOX)))['floors'][WINDOW]
    facts = json.load(open(os.path.join(ROOT, fl['facts'])))
    g = glob.glob(os.path.join(ROOT, fl['still'], '*.png'))
    if len(g) != 1: stop(f'{len(g)} stills')
    still = Image.open(g[0]).convert('RGB')
    per = still.width / facts['floor']['view']['w']; f = per * L / body
    tone = tuple(int(v) for v in np.median(np.asarray(still).reshape(-1, 3), axis=0))     # the floor's middle tone, flat, so that an edge is read against one ground
    ims = {k: Image.open(os.path.join(HERE, 'keys', k + '.png')).convert('RGBA') for k in order}
    for k in order:
        x0, y0, x1, y1 = heads['boxes'][k]; w, h = ims[k].size
        if not (0 <= x0 < x1 <= w and 0 <= y0 < y1 <= h): stop(f'{k}: the box leaves the canvas')
        a = np.asarray(ims[k])[y0:y1, x0:x1, 3] > LS.ALPHA_MIN
        mx, my = (x1 - x0) // 2, (y1 - y0) // 2
        if not (a[:, :mx].any() and a[:, mx:].any() and a[:my].any() and a[my:].any()): stop(f'{k}: a half of the box holds no paint')
    bw = max(b[2] - b[0] for b in heads['boxes'].values()) + 2 * ABOUT
    bh = max(b[3] - b[1] for b in heads['boxes'].values()) + 2 * ABOUT
    cw, ch = round(bw * f) * TIMES, round(bh * f) * TIMES
    f_t, f_h, f_s = ImageFont.truetype(LS.BOLD, 24), ImageFont.truetype(LS.BOLD, 17), ImageFont.truetype(LS.FONT, 13)
    pitch = max(cw + 6, PITCH_MIN)
    wide = 2 * M + ROW * pitch
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    title = LS.wrap(probe, f"Dusk Knight: Castellan Vane, his head in every key of each phase in the order of play, at {TIMES * 100} percent of the game's size (wide window, {per:.1f} px a L): the head's width and height in pixels of the game, key by key", f_t, wide - 2 * M)
    record = {'made_by': 'head-strip.py', 'window': WINDOW, 'pxPerL': round(per, 3), 'keyToGame': round(f, 5), 'times': TIMES, 'readBy': heads['readBy'], 'whatIsBoxed': heads['whatIsBoxed'], 'offShare': OFF, 'phases': []}
    rows_px = 0; plan = []
    LINE = ch + 14 + 4 * 15 + 8
    for ph in heads['order']:
        keys = ph['keys']; ws = [(heads['boxes'][k][2] - heads['boxes'][k][0]) * f for k in keys]
        hs = [(heads['boxes'][k][3] - heads['boxes'][k][1]) * f for k in keys]
        cw_, ch_ = [w for k, w in zip(keys, ws) if k not in apart], [h for k, h in zip(keys, hs) if k not in apart]
        lines = -(-len(keys) // ROW); mw, mh = statistics.median(cw_), statistics.median(ch_)
        plan.append((ph, keys, ws, hs, lines, mw, mh, cw_, ch_)); rows_px += 30 + lines * LINE + 10
        record['phases'].append({'phase': ph['phase'], 'what': ph['what'], 'keys': len(keys), 'counted': len(cw_), 'apart': {k: apart[k] for k in keys if k in apart},
                                 'widthPx': {'least': round(min(cw_), 1), 'middle': round(mw, 1), 'most': round(max(cw_), 1)},
                                 'heightPx': {'least': round(min(ch_), 1), 'middle': round(mh, 1), 'most': round(max(ch_), 1)},
                                 'off': [k for k, w, h in zip(keys, ws, hs) if k not in apart and (abs(w / mw - 1) >= OFF or abs(h / mh - 1) >= OFF)],
                                 'byKey': {k: {'box': heads['boxes'][k], 'widthPx': round(w, 1), 'heightPx': round(h, 1), 'widthOverMiddle': round(w / mw, 3), 'heightOverMiddle': round(h / mh, 3)} for k, w, h in zip(keys, ws, hs)}})
    foot = [l for para in [f"Each head is cut from its key about the box named in heads.json, laid at the size the part is cut to ({L} L helm to boots, the class row), then enlarged {TIMES} times without smoothing, on the floor's middle tone. "
                           "The two pale ticks over a head are the box's two sides. THE BOXES ARE READ BY MY EYE on a grid over the key three times enlarged, then drawn back over the key and looked at again: STATED, good to about three pixels of the key, which is under one pixel of the game. "
                           "What is boxed: Phase I, " + heads['whatIsBoxed']['I'] + "; Phase II, " + heads['whatIsBoxed']['II'] + "; Phase III, " + heads['whatIsBoxed']['III'] + ". "
                           f"A figure in amber is {round(OFF * 100)} percent or more over or under its phase's middle. A key in grey with a word under it is set apart (the head thrown back, bowed, hidden or bare where the phase wears a helm): its box is not the same measure, it is counted in no middle and never coloured. The order: " + heads['orderSay'], tree, LS.STATUS]
            for l in LS.wrap(probe, para, f_s, wide - 2 * M)]
    high = M + len(title) * 30 + 8 + rows_px + len(foot) * 17 + M
    s = Image.new('RGB', (wide, high), (24, 24, 28)); d = ImageDraw.Draw(s)
    y = M
    for l in title: d.text((M, y), l, font=f_t, fill=(255, 255, 255)); y += 30
    y += 8
    laid = []
    for ph, keys, ws, hs, lines, mw, mh, cw_, ch_ in plan:
        d.text((M, y), f"Phase {ph['phase']} ({ph['what']}): {len(keys)} keys, {len(cw_)} counted; width {min(cw_):.1f} to {max(cw_):.1f} px, middle {mw:.1f}; height {min(ch_):.1f} to {max(ch_):.1f} px, middle {mh:.1f}", font=f_h, fill=(255, 255, 255)); y += 30
        for i, k in enumerate(keys):
            x0, y0 = M + (i % ROW) * pitch, y + (i // ROW) * LINE
            b = heads['boxes'][k]; cx, cy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2
            c0 = (round(cx - bw / 2), round(cy - bh / 2))
            crop = Image.new('RGBA', (bw, bh), (0, 0, 0, 0)); crop.paste(ims[k].crop((c0[0], c0[1], c0[0] + bw, c0[1] + bh)), (0, 0))
            small = LS.scaled(crop, f)
            cell = Image.new('RGB', (round(bw * f), round(bh * f)), tone); cell.paste(small, (0, 0), small)
            laid.append(np.asarray(cell).copy())
            big = cell.resize((cw, ch), Image.NEAREST)
            s.paste(big, (x0, y0 + 14))
            for side in (b[0], b[2]):
                tx = x0 + round((side - c0[0]) * f * TIMES)
                d.line((tx, y0 + 2, tx, y0 + 12), fill=(255, 244, 200), width=1)
            out_of = k in apart; grey = (150, 150, 156); amber = (255, 190, 70); plain = (232, 232, 232)
            d.text((x0 + 1, y0 + 14 + ch + 2), k, font=f_s, fill=grey if out_of else plain)
            d.text((x0 + 1, y0 + 14 + ch + 17), f"w {ws[i]:.1f} px ({round(ws[i] / mw * 100)}%)", font=f_s, fill=grey if out_of else amber if abs(ws[i] / mw - 1) >= OFF else plain)
            d.text((x0 + 1, y0 + 14 + ch + 32), f"h {hs[i]:.1f} px ({round(hs[i] / mh * 100)}%)", font=f_s, fill=grey if out_of else amber if abs(hs[i] / mh - 1) >= OFF else plain)
            if out_of:
                word = apart[k]
                while d.textlength(word, font=f_s) > pitch - 4: word = word[:-2].rstrip() + '.'
                d.text((x0 + 1, y0 + 14 + ch + 47), word, font=f_s, fill=grey)
        y += lines * LINE + 10
    for i, a in enumerate(laid):
        for b2 in laid[i + 1:]:
            if np.array_equal(a, b2): stop('two heads laid are equal pixel for pixel')
    for l in foot: d.text((M, y), l, font=f_s, fill=(210, 210, 210)); y += 17
    out = os.path.join(HERE, 'proof'); os.makedirs(out, exist_ok=True)
    what = "Castellan Vane, his head in every key of each phase in the order of play at 300 percent, the helm's width measured key by key"
    name = f"Dusk Knight - {what} - {wide}x{high}.jpg"
    for old in glob.glob(os.path.join(out, f"Dusk Knight - {what} - *")): _removes_nothing(old)
    s.save(os.path.join(out, name), quality=LS.QUALITY)
    if os.path.getsize(os.path.join(out, name)) > LS.MOST: stop(f"{name} is over the proof's limit")
    record['sheet'] = name; record['bytes'] = os.path.getsize(os.path.join(out, name))
    json.dump(record, open(os.path.join(out, 'head-strip.json'), 'w'), indent=1)
    print('written', name, record['bytes'])
    print('PROVEN:', len(order), 'keys, no two heads equal')
    for p in record['phases']: print(' ', p['phase'], p['counted'], 'counted', p['widthPx'], p['heightPx'], 'off:', p['off'])


if __name__ == '__main__':
    main()
