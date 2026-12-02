#!/usr/bin/env python3
"""parts_json.py: write the parts.json that compose.py needs into a folder of cut kit parts.

  python3 parts_json.py references/kit/parts [--kit references/kit/kit_parts.json] [--caps button.iron=50,50] [--slice panel.frame=108] [--map panel.frame=K01_frame.png]

A cut part is a picture named by its kit id: button.iron.png, panel.frame.webp, floor.iron.jpg; a painted state is
<id>.<state>: tab.selected.png, pips.diamond.filled.png (spaces in a state are written as dots). --map names a file
that is called something else. For every id of parts.template.json (how each part is fitted: plate, frame, piece or
floor, its glow, its label colour) whose picture is in the folder, an entry is written with the picture's real size.
  plate: the two end caps are MEASURED on the picture (where the columns stop changing), or given with --caps in px.
  frame: the corner is taken from the kit list (corner_px, scaled to the picture), or given with --slice in px.
  floor: px per pt is kept in step with the picture's width.
  stretch (release 6): nothing is fitted; the picture is laid whole, stretched once to its box, never tiled (bar.boss.dread.floor).
Release 6 (Dec 2, 2026): a frame's "rails": "stretch" (each rail resampled whole between its corners, never walked or mirrored: panel.gold) and a
fixed piece's "lay": "tool" (compose.py resamples the picture itself to the px it is drawn at: slot.hud.final) are copied from the template as they stand.
A frame's floor inset and inner shadow are its own numbers in pt in the template ("floor_inset_pt", "inner_shadow_pt",
KIT-RULINGS-2 KG6): they are copied as they stand and never worked out from the corner. Every entry is written with
"status": "not judged" (KP42); load_kit.py reads the kit's status lines and sets each.
Ids with no picture are left out and listed; a layout that uses one stops with "part ... is not in parts.json".
Nothing here is a stand-in: no entry is written without its picture. Exit 0 written; 2 no picture found."""
import argparse, json, os, re, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); EXT = ('.png', '.webp', '.jpg', '.jpeg')
DROP = ('file', 'size', 'placeholder', 'made', 'run', 'caps', 'slice', 'by_code', 'status', 'fault', 'floor_inset')
# What the template holds that no placeholder parts.json does, kept when the template is written again:
# KIT-RULINGS-2 KG7, the crest's seal is painted blank and the emblem "icon.emblem" is pressed into it by code.
KEEP_KEYS = ('emblem', 'kit'); KEEP_IDS = ('icon.emblem',)      # "kit": the kit piece a row is loaded from (load_kit.py, the kit switch, Dec 1, 2026)


def measure_caps(im):
    """-> (left, right) px: where the plate's columns stop changing towards the middle (outline and colour)."""
    a = np.asarray(im.convert('RGBA')).astype(float); h, w = a.shape[:2]; op = a[..., 3] > 128
    top = np.where(op.any(0), op.argmax(0), h); bot = np.where(op.any(0), h - 1 - op[::-1].argmax(0), -1)
    c0, c1 = w // 4, w - w // 4; mt, mb = int(np.median(top[c0:c1])), int(np.median(bot[c0:c1]))
    rgb = a[..., :3] * op[..., None]; ref = np.median(rgb[:, c0:c1], axis=1)                    # the middle's column
    d = np.abs(rgb - ref[:, None, :]).mean(axis=(0, 2)); k = max(3, h // 12); d = np.convolve(d, np.ones(k) / k, 'same'); lim = 3 * float(np.median(d[c0:c1])) + 6
    odd = (np.abs(top - mt) > 1) | (np.abs(bot - mb) > 1) | (d > lim)
    L = int(np.max(np.where(odd[:w // 2])[0])) + 3 if odd[:w // 2].any() else 1
    Rr = w - int(np.min(np.where(odd[w // 2:])[0]) + w // 2) + 2 if odd[w // 2:].any() else 1
    return max(1, min(L, w // 2 - 1)), max(1, min(Rr, w // 2 - 1))


def measure_unit(im, unit, tol=3):
    """Release 4 (kit load 3, Dec 1, 2026): a plate whose run is one unit painted over and over (bar.boss.dread: a stud each 256 px on both rails).
    MEASURED on the picture: the longest stretch whose every column equals the column `unit` px further on (to `tol` of 255 in every channel), and
    in one unit the columns that stand out from the plain rail (the stud). The run begins half a unit before the first stud's middle that lies in
    the stretch and holds whole units only, so each cap ends midway between two studs. -> (left cap, right cap, units, the stud's first and last
    column in a unit that begins at the left cap) or None when the picture does not repeat by `unit`."""
    A = np.asarray(im.convert('RGBA')).astype(int); W = A.shape[1]; unit = int(unit)
    if unit < 8 or W < 3 * unit: return None
    same = np.abs(A[:, :W - unit] - A[:, unit:]).max(axis=(0, 2)) <= tol; best = (0, 0); i = 0
    while i < len(same):
        if same[i]:
            j = i
            while j < len(same) and same[j]: j += 1
            if j - i > best[1] - best[0]: best = (i, j)
            i = j
        else: i += 1
    a, b = best[0], best[1] + unit      # columns a to b - 1 repeat
    if b - a < 2 * unit: return None
    U = A[:, a:a + unit].astype(float); dev = np.abs(U - np.median(U, axis=1, keepdims=True)).max(axis=(0, 2))
    if dev.max() < 12: return None      # nothing stands out: a plain run, not a run of units
    on = dev > 0.5 * dev.max(); ang = np.arange(unit)[on] * 2 * np.pi / unit; c = (np.arctan2(np.sin(ang).mean(), np.cos(ang).mean()) * unit / (2 * np.pi)) % unit
    left = a + int(round(c + unit / 2)) % unit; n = (b - left) // unit
    if n < 1: return None
    xs = (np.flatnonzero(on) + a - left) % unit
    return left, W - (left + n * unit), int(n), (int(xs.min()), int(xs.max()))


def main(argv=None):
    ap = argparse.ArgumentParser(description='Write parts.json into a folder of cut kit parts.')
    ap.add_argument('folder'); ap.add_argument('--kit', default=None, help='kit_parts.json (default: beside the folder, ../kit_parts.json)')
    ap.add_argument('--template', default=os.path.join(HERE, 'parts.template.json'))
    ap.add_argument('--caps', action='append', default=[], help='id=left,right in px of the picture'); ap.add_argument('--slice', action='append', default=[], help='id=corner in px of the picture')
    ap.add_argument('--map', action='append', default=[], help='id=file name in the folder')
    ap.add_argument('--write-template', default=None, help='(tool builder) write the template from this parts.json and stop')
    a = ap.parse_args(argv)
    if a.write_template:
        P = json.load(open(a.write_template)); T = {}
        for pid, e in P.items():
            if pid.endswith('.wrong'): continue      # a piece made wrong on purpose for a proof
            t = {k: v for k, v in e.items() if k not in DROP or (e.get('kind') == 'ramp' and k in ('made', 'by_code'))}
            t.pop('way', None); t.pop('grain_from', None)       # the way a long run is made is read from the kit list, piece by piece
            if e.get('kind') == 'plate' and e.get('caps'): t['caps_of_height'] = [round(c / e['size'][1], 3) for c in e['caps']]
            if e.get('kind') == 'frame' and e.get('slice'): t['corner_of_width'] = round(e['slice']['left'] / e['size'][0], 4)
            if e.get('kind') == 'floor': t['px_per_pt_at_width'] = [e.get('px_per_pt', 2), e['size'][0]]
            T[pid] = t
        old = json.load(open(a.template)) if os.path.exists(a.template) else {}
        for pid, t in old.items():
            if pid in KEEP_IDS and pid not in T: T[pid] = t
            for k in KEEP_KEYS:
                if k in t and pid in T: T[pid].setdefault(k, t[k])
        json.dump(dict(sorted(T.items())), open(a.template + '.new', 'w'), indent=1); os.replace(a.template + '.new', a.template); print(f'{a.template}: {len(T)} ids'); return 0
    T = json.load(open(a.template)); folder = os.path.abspath(a.folder)
    if not os.path.isdir(folder): print(f'ERROR no such folder: {folder}', file=sys.stderr); return 2
    kp = a.kit or os.path.join(os.path.dirname(folder), 'kit_parts.json'); kit = {}
    if os.path.exists(kp):
        kl_ = json.load(open(kp)); kl_ = kl_.get('parts') if isinstance(kl_, dict) else None      # a file with no list of the first pieces (a status file of another table alone): no kit list, not a stop
        for p in (kl_ if isinstance(kl_, list) else []):
            for pc in p.get('pieces', []): kit.setdefault(p['id'], pc); kit.setdefault(p['id'] + '.' + str(pc.get('piece')), pc)
    def kitpiece(pid):      # scroll.track is the kit's scroll, piece track; section.strip.gold is a state of the kit's section.strip
        return kit.get(pid) or kit.get(pid.rsplit('.', 1)[0]) or {}
    opt = lambda rows: dict(r.split('=', 1) for r in rows)
    caps, slc, fmap = opt(a.caps), opt(a.slice), opt(a.map); files = {os.path.splitext(f)[0]: f for f in sorted(os.listdir(folder)) if f.lower().endswith(EXT)}
    out = {}; said = []; missing = []
    for pid, t in T.items():
        if 'states' in t or 'copy_of' in t or 'to_come' in t or t.get('kind') == 'dashed': continue
        if t.get('kind') == 'ramp': out[pid] = dict(t, status=t.get('status', 'not judged')); said.append(f'{pid}: a fill made by code (G22 way 5), no picture: ramp {t["top"]} to {t["bottom"]}, gloss {t["gloss"]}'); continue
        f = fmap.get(pid) or files.get(pid)
        if not f or not os.path.exists(os.path.join(folder, f)): missing.append(pid); continue
        with Image.open(os.path.join(folder, f)) as im:
            w, h = im.size; e = {k: v for k, v in t.items() if k not in ('caps_of_height', 'corner_of_width', 'px_per_pt_at_width', 'kit', 'when_kit', 'stand_in_from')}; e.update(file=f, size=[w, h]); kind = t.get('kind')
            if kind == 'plate' and h > w:      # an upright strip (the kit's scroll bar): compose.py reads it lying down, its top at the left
                im = im.transpose(Image.ROTATE_90); w, h = im.size; e.update(size=[w, h], turned=True)
            if kind == 'plate':
                if pid in caps: l, r = (int(v) for v in caps[pid].split(',')); how = 'given with --caps'
                else: l, r = measure_caps(im); how = 'MEASURED on the picture'
                if t.get('unit') and pid not in caps:      # release 4: a run of whole units; the caps end midway between two studs
                    mu = measure_unit(im, t['unit'])
                    if mu: l, r = mu[0], mu[1]; e['unit'] = int(t['unit']); e['stud'] = list(mu[3]); how = f'MEASURED on the picture: the run is {mu[2]} units of {int(t["unit"])} px, the same to the pixel; the stud stands at px {mu[3][0]} to {mu[3][1]} of a unit'
                    else: e.pop('unit', None); how += f'; the template\'s "unit" {t["unit"]} is NOT found on the picture (its run does not repeat by it): laid as a plain plate'
                kpc = kitpiece(pid); way = kpc.get('way'); field = (re.findall(r'`([a-z.]+)`', str(kpc.get('made', ''))) or [None])[0]; hw = ''
                if e.get('unit'): way = None; hw = '; its run is laid in whole units (release 4), not by a way of G22'
                if way in (1, 3): e['way'] = way; hw = f'; long runs made by G22 way {way}'
                if way == 3 and field: e['grain_from'] = field; hw += f', grain from {field}' + ('' if (fmap.get(field) or files.get(field)) else ' (its picture is not in the folder yet: a flat ramp until it is)')
                if way == 2 and field:
                    if fmap.get(field) or files.get(field): e['face_from'] = field; hw = f'; long runs made by G22 way 2, the face cropped from {field}'
                    else: hw = f'; G22 way 2 asks for {field}, whose picture is not in the folder: its own run is mirrored and repeated until it is'
                e['caps'] = [l, r]; e['run'] = w - l - r; said.append(f'{pid}: plate {w} by {h} px, caps {l} and {r} px ({how}), plain run {w - l - r} px' + (f'; the kit list: {kit[pid].get("plain_run")}' if pid in kit and kit[pid].get('plain_run') else '')); said[-1] += hw
            elif kind == 'frame':
                if pid in slc: c = int(slc[pid]); how = 'given with --slice'
                elif pid in kit and kit[pid].get('corner_px') and kit[pid].get('paint_px'): c = round(kit[pid]['corner_px'] * w / kit[pid]['paint_px'][0]); how = f'the kit list\'s corner_px {kit[pid]["corner_px"]} scaled to this picture; not measured'
                else: c = round(t.get('corner_of_width', 0.07) * w); how = 'UNKNOWN, a guess from the template; give --slice'
                e['slice'] = dict(left=c, top=c, right=c, bottom=c); e['run'] = [w - 2 * c, h - 2 * c]; said.append(f'{pid}: frame {w} by {h} px, corner {c} px ({how}), edge runs {w - 2 * c} and {h - 2 * c} px')
            elif kind == 'floor':
                pp, w0 = t.get('px_per_pt_at_width', [2, w]); e['px_per_pt'] = round(pp * w / w0, 3); said.append(f'{pid}: floor {w} by {h} px at {e["px_per_pt"]} px per pt')
            elif kind == 'stretch': said.append(f'{pid}: stretch {w} by {h} px: laid whole, stretched once to its box, never tiled (release 6)')
            else: said.append(f'{pid}: piece {w} by {h} px' + ('; "lay": "tool": resampled by compose.py to the px it is drawn at (release 6)' if e.get('lay') == 'tool' else ''))
            if kind == 'frame' and e.get('rails') == 'stretch': said.append(f'{pid}: "rails": "stretch": each rail is resampled whole between its corners (release 6)')
        e.setdefault('status', 'not judged')      # KIT-RULINGS-2 KP42: a cut part is not passed until its status line says so (load_kit.py sets it)
        if kind == 'frame' and not all(isinstance(e.get(q), (int, float, dict)) for q in ('floor_inset_pt', 'inner_shadow_pt')):
            said.append(f'{pid}: WARNING the template gives no "floor_inset_pt" and "inner_shadow_pt" (KG6): a layout that draws its floor stops until they are written')
        out[pid] = e
    if all(e.get('kind') == 'ramp' for e in out.values()): out = {}
    for pid, t in T.items():
        if 'states' in t:
            st = {s: c for s, c in t['states'].items() if c in out}
            if st: out[pid] = dict(t, states=st, default_state=t.get('default_state') if t.get('default_state') in st else next(iter(st)))
        elif 'copy_of' in t and t['copy_of'] in out and (not t.get('face_from') or t['face_from'] in out): out[pid] = {k_: v_ for k_, v_ in t.items() if k_ not in ('kit', 'when_kit')}
    if not out: print(f'ERROR no picture in {folder} is named by a kit id (for example button.iron.png). Ids: see parts.template.json', file=sys.stderr); return 2
    json.dump(dict(sorted(out.items())), open(os.path.join(folder, 'parts.json'), 'w'), indent=1)
    print('\n'.join(said)); print(f'{os.path.join(folder, "parts.json")}: {len(out)} ids written; {len(missing)} ids of the kit have no picture yet')
    extra = sorted(set(files) - set(T)); 
    if extra: print('pictures not named by a kit id (not used): ' + ', '.join(extra[:40]))
    return 0


if __name__ == '__main__':
    sys.exit(main())
