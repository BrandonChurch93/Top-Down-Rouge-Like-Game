#!/usr/bin/env python3
"""Castellan Vane, THE THRUST'S PLAIN RECOVERY OF PHASE I (p1-v2-rec-1, the mapper's row O1704) in THE GAME'S OWN
STILLS beside the guard of its phase, in the four judged windows of config/showcase.json. No take, nothing cut: the
key as it lies in this tree. One state alone, so nothing is set side by side with another state.

    node assets-src/body-la1-castellan-vane/clip-stills.mjs --round --clips assets-src/body-la1-castellan-vane/rec-stills.json \
         --windows wide --out out/work/bodies-q4/rec/wide       (and --nopack, phoneUpright, ipad, phoneSideways)
    python3 assets-src/body-la1-castellan-vane/rec-stills-sheet.py

This script lays no figure: it cuts a rectangle out of each still about the place the page itself gives for his feet
(where(), px and py), by the key's own box of keys/index.json, and sets the stills of a window on one ground line.
IT PROVES BEFORE IT WRITES, and stops with `NOT PROVEN` where one does not hold:
  - the rides are of rec-stills.json's clips, by the page's round after his first step, the rider kept alive;
  - each still is the window's size, the key the page says it laid is the key the still is named for, and the
    page says no hit's flash lies on him;
  - the guard stands first, the key the file names is stilled in every window, and the two are not one picture;
  - a cell holds the whole figure, or the clips' file names it under `cutOff` (and none it names stands whole).
JPEG at the kit's quality; a sheet of 3 MB or more is not written.
"""
import glob, importlib.util, io, json, os, sys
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


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod


# the look rows' sheet beside this file: its floor about a cell, its page's measures, its words of a key, the kit's quality
LK = load('look_stills_sheet', os.path.join(HERE, 'look-stills-sheet.py'))
LS = LK.LS
STILLS = 'out/work/bodies-q4/rec'
CLIPS = 'rec-stills.json'
RECORD = 'rec-stills-sheet.json'
NAME = "Dusk Knight - Castellan Vane, the thrust's plain recovery of Phase I beside the guard, the game's own stills"
WINDOWS = {'wide': 'wide window', 'phoneUpright': 'upright phone', 'ipad': 'iPad', 'phoneSideways': 'sideways phone'}
ROUND = 'meet to the first step the page lays him at, then round'      # clip-stills.mjs's word of the way it rode with `--round`


def stop(why):
    print('NOT PROVEN: ' + why); sys.exit(1)


def main():
    part = json.load(open(os.path.join(HERE, 'part.json'), encoding='utf8'))
    spec = json.load(open(os.path.join(HERE, 'keys.json'), encoding='utf8'))
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json'), encoding='utf8'))
    table = json.load(open(os.path.join(HERE, 'proof', 'helm-table.json'), encoding='utf8'))
    clipset = json.load(open(os.path.join(HERE, CLIPS), encoding='utf8'))
    key = clipset['key']
    if [c for c in clipset['clips'] if key in c['keys']] != clipset['clips']: stop(f'{CLIPS}: a clip does not still {key}')
    helm = [r['each'][key] for r in table['rows'] if key in r.get('each', {})]
    if len(helm) != 1: stop(f'the helm\'s table holds {len(helm)} rows of {key}')
    key_px_a_l = part['size']['px'] / part['size']['L']
    fx, fy = spec['canvas']['footX'], spec['canvas']['footY']
    tree = LK.git('rev-parse', '--short=8', 'HEAD').strip()
    cut_off = clipset.get('cutOff', [])
    for c in cut_off:
        if c['window'] not in WINDOWS or c['key'] not in [k for x in clipset['clips'] for k in [x['guard']] + x['keys'] + x.get('maybe', [])]: stop(f"`cutOff` names {c['window']}, {c['key']}")
    record = dict(made_by='rec-stills-sheet.py', stillsBy='clip-stills.mjs --round', clipsOf=CLIPS, tree=tree, key=key, helmAgainstTheGuards=helm[0], cutOff=cut_off, notStilled={}, windows={}, sheets=[])
    per_window = {}
    for window, wword in WINDOWS.items():
        p = os.path.join(ROOT, STILLS, window, 'CLIPS.json')
        if not os.path.exists(p): stop(f'no stills of {window}: run clip-stills.mjs (the head of this file)')
        ride = json.load(open(p, encoding='utf8'))
        if ride['clips'] != clipset['clips']: stop(f'{window}: the ride is not of the clips of {CLIPS}')
        if ride['rider'] != ROUND or ride['keptAlive'] is not True or ride['windows'] != [window]: stop(f"{window}: the ride's way is {ride['rider']}, kept alive {ride['keptAlive']}, windows {ride['windows']}")
        clips = []; lacking = []
        for clip in clipset['clips']:
            st = [s for s in ride['stills'] if s['clip'] == clip['name']]
            keys = [s['at']['key'] for s in st]
            if keys != [k for k in [clip['guard']] + clip['keys'] + clip.get('maybe', []) if k in keys] or any(k not in keys for k in [clip['guard']] + clip['keys']): stop(f"{window}: the stills of {clip['name']} are not its keys: {keys}")
            lacking += [k for k in clip.get('maybe', []) if k not in keys]
            cells = []; facts = []
            st = st[:1] + sorted(st[1:], key=lambda s: s['tick']); keys = [s['at']['key'] for s in st]          # after the guard, as he played them
            for s in st:
                n = s['at']['key']
                if not os.path.basename(s['file']).endswith(f'-{n}.png'): stop(f"{window}: {s['file']} is not named for {n}")
                if s['at'].get('flash') is not False: stop(f"{window} {n}: a still was taken while the page said a hit's flash lay on him")
                im = Image.open(os.path.join(ROOT, s['file'])).convert('RGB')
                if im.size != (s['width'], s['height']): stop(f'{window} {n}: a still is not the window')
                per = s['at']['pxPerL']; f = per / key_px_a_l; face = s['at']['facing']
                bx, by, bw, bh = index['keys'][n]['box']
                left, right, top = fx - bx, bx + bw - fx, fy - by
                if face < 0: left, right = right, left
                px, py = s['at']['px'], s['at']['py']
                rect = (round(px - left * f - LK.PAD_L * per), round(py - top * f - LK.PAD_L * per), round(px + right * f + LK.PAD_L * per), round(py + LK.BELOW_L * per))
                clipped = rect[0] < 0 or rect[1] < 0 or rect[2] > s['width'] or rect[3] > s['height']
                named_cut = any(c['window'] == window and c['key'] == n for c in cut_off)
                if clipped != named_cut: stop(f"{window} {n}: its cell {'meets' if clipped else 'does not meet'} the window's edge and {CLIPS} says otherwise (`cutOff`)")
                rect = (max(rect[0], 0), max(rect[1], 0), min(rect[2], s['width']), min(rect[3], s['height']))
                cells.append(im.crop(rect))
                facts.append(dict(key=n, flash=s['at']['flash'], tick=s['tick'], keyFirstTick=s['keyFirstTick'], ticksPassedForAFlash=s['tick'] - s['keyFirstTick'], feetPx=[round(px, 2), round(py, 2)], pxPerL=round(per, 3),
                                  zoom=s['at'].get('zoom'), facing=face, state=s['at']['state'], cell=list(rect), cellMeetsTheWindowsEdge=clipped, file=s['file']))
            g, k = cells[0], cells[keys.index(key)]
            if g.size == k.size and np.array_equal(np.asarray(g), np.asarray(k)): stop(f'{window}: the guard and {key} are one picture')
            clips.append((clip, keys, cells, facts))
        record['notStilled'][window] = lacking
        per_window[window] = dict(word=wword, ride=ride, clips=clips, W=ride['stills'][0]['width'], H=ride['stills'][0]['height'])
        record['windows'][window] = dict(width=per_window[window]['W'], height=per_window[window]['H'], seed=ride['seed'], level=ride['level'], rider=ride['rider'], drawing=ride['drawing'], clips=[dict(clip=cl['name'], stills=fs) for cl, _, _, fs in clips])

    first = next(iter(per_window.values()))['ride']
    for w in per_window.values():
        for k in ('seed', 'level', 'drawing'):
            if w['ride'][k] != first[k]: stop(f"the rides differ in {k}")
    where = []
    for w in per_window.values():
        pers = sorted({round(t['pxPerL'], 1) for _, _, _, fs in w['clips'] for t in fs})
        zooms = sorted({round(t['zoom'], 3) for _, _, _, fs in w['clips'] for t in fs if t['zoom']})
        where.append(f"{w['word']} {w['W']}x{w['H']}, drawn at {' and '.join(str(p) for p in pers)} px a L" + (f" (the rules' camera stands back by {' and '.join(f'{z:.3g}' for z in zooms)})" if zooms and zooms != [1] else ''))
    passed = [f"{LK.word(t['key'])} ({w['word']}) {t['ticksPassedForAFlash']}" for w in per_window.values() for _, _, _, fs in w['clips'] for t in fs if t['ticksPassedForAFlash']]
    says = [
        f"NOTHING IS CUT HERE AND NO TAKE WAS MADE: A WORKING PICTURE FOR THE LOOK SAMPLE, THE KEY AS IT LIES. THE GAME'S OWN STILLS (clip-stills.mjs --round on the bodies' dev page: the real rules of {first['level']}, seed {first['seed']}, "
        f"the page's rider kept alive, on the page's own `meet` until Vane enters and then on the page's slow round, the game's floor and marks, the lord laid by the game's code from a pack of assets-src/). {LK.cap('; '.join(where))}. "
        "This script lays no figure: each cell is a rectangle of a still about the place the page gives for his feet. The guard of the phase stands first.",
        f"WHY THIS KEY (the mapper's row O1704): the helm's table (proof/helm-table.json) measures its helm at {helm[0]} of the guard's, and the lead ruled on Dec 5, 2026 that the ends of Phase I are not cut larger. "
        "It was judged on a sheet laid by code alone: no ride of mine had laid it, since in Phase I the thrust is the loop's last slot and a rider at him is played its open recovery. "
        "The tools' builder's count of Dec 10, 2026 (tools/keys-laid.mjs, one fight under Node, not landed as this sheet was made) says A RIDER WHO RIDES ROUND HIM IS LAID THIS KEY: "
        "out of the sweep's range the approach fails and the thrust takes the sweep's slot as the fallback (READ in the rules, src/sim/boss/lords/frame.ts), where its recovery is the plain one.",
        "A still is taken at its key's first tick at which the page says no hit's flash lies on him (where().flash) and the picture holds no white flash"
        + (f": ticks passed over, {', '.join(passed)}. " if passed else '; none was passed over. ')
        + "What else stands in a cell (a number of a hit, the game's marks on the ground) is the game's.",
    ]
    foot = [f"Ridden on one working tree (git's HEAD as this sheet was made: {tree}). Drawing: {first['drawing']}. {LS.STATUS}"]
    f_t, f_h, f_b, f_s = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 20), ImageFont.truetype(LS.FONT, 18), ImageFont.truetype(LS.FONT, 15))
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    out = os.path.join(HERE, 'proof'); os.makedirs(out, exist_ok=True)
    for old in glob.glob(os.path.join(out, glob.escape(NAME) + '*')): _removes_nothing(old)
    M, GAP, GUT, DARK = LK.M, LK.GAP, LK.GUT, LK.DARK

    def strip(cs, times):
        high_of = max(c.height for c in cs)
        s = Image.new('RGB', (sum(c.width for c in cs) * times + (len(cs) - 1) * GUT, high_of * times), DARK); x = 0
        for c in cs:
            s.paste(c.resize((c.width * times, c.height * times), Image.NEAREST), (x, (high_of - c.height) * times)); x += c.width * times + GUT
        return s

    for times in (1, LK.BIG):
        blocks = []
        for window, w in per_window.items():
            for clip, keys, cells, facts in w['clips']:
                names = ', '.join(LK.word(k) for k in keys) + ''.join('. ' + c['say'] for c in cut_off if c['window'] == window and c['key'] in keys)
                blocks.append((f"{LK.cap(w['word'])}: {clip['name']}, {times * 100} percent{', no smoothing' if times > 1 else ''}: {names}", strip(cells, times)))
        wide = max(2 * M + max(b[1].width for b in blocks), 1500)
        title_l = LS.wrap(probe, f"Dusk Knight: Castellan Vane, the thrust's plain recovery of Phase I beside the guard, in the game's own stills (working pictures, nothing finished). {times * 100} percent. The four judged windows", f_t, wide - 2 * M)
        says_l = [l for para in says for l in LS.wrap(probe, para, f_b, wide - 2 * M) + ['']]
        foot_l = [l for para in foot for l in LS.wrap(probe, para, f_s, wide - 2 * M)]
        labels = [LS.wrap(probe, b[0], f_h, wide - 2 * M) for b in blocks]
        high = M + len(title_l) * 38 + 8 + len(says_l) * 24 + sum(26 * len(labels[i]) + b[1].height + GAP for i, b in enumerate(blocks)) + len(foot_l) * 20 + M
        s = Image.new('RGB', (wide, high), DARK); d = ImageDraw.Draw(s); y = M
        for l in title_l: d.text((M, y), l, font=f_t, fill=(255, 255, 255)); y += 38
        y += 8
        for l in says_l: d.text((M, y), l, font=f_b, fill=(232, 232, 232)); y += 24
        for i, (label, pic) in enumerate(blocks):
            for l in labels[i]: d.text((M, y), l, font=f_h, fill=(255, 214, 120)); y += 26
            s.paste(pic, (M, y)); y += pic.height + GAP
        for l in foot_l: d.text((M, y), l, font=f_s, fill=(210, 210, 210)); y += 20
        buf = io.BytesIO(); s.save(buf, 'JPEG', quality=LS.QUALITY, optimize=True, progressive=True); b = buf.getvalue()
        if len(b) > LS.MOST: stop(f'the sheet at {times * 100} percent is over the proof\'s limit')
        name = f"{NAME}, the four judged windows at {times * 100} percent - {s.size[0]}x{s.size[1]}.jpg"
        open(os.path.join(out, name), 'wb').write(b)
        record['sheets'].append(dict(file=name, bytes=len(b), percent=times * 100)); print('written', name, len(b), 'B')
    with open(os.path.join(out, RECORD), 'w', encoding='utf8') as f: f.write(json.dumps(record, indent=1, ensure_ascii=False))


if __name__ == '__main__':
    if sys.argv[1:]: stop('rec-stills-sheet.py takes no word')
    main()
