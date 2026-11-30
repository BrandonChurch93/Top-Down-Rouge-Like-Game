#!/usr/bin/env python3
"""Q8 proof 1 blind packet builder (painter_ab).

Usage: python3 build_q8.py CONFIG.json OUTDIR KEYFILE

CONFIG.json:
{
  "seed": 8108,
  "tolerance_px": 24,
  "floors": [
    {"id": "ipad", "src": "/abs/path/frame.png", "floor_box": [x0, y0, x1, y1],
     "kind": "mirrored", "mirror_rows": [1180], "mirror_cols": []},
    {"id": "control", "src": "...", "floor_box": [...], "kind": "control"},
    {"id": "dummy", "src": "...", "floor_box": [...], "kind": "dummy",
     "seam": {"axis": "row", "at": 0.47, "shift_px": 37, "jump_px": 120, "tone": 1.12}}
  ]
}
floor_box is in source pixels and must hold only floor: no frame, no HUD, no bodies.
mirror_rows and mirror_cols are in source pixels and are turned into floor pixels here.
The dummy gets a hard seam from floor pixels only: past `at` (a fraction of the floor) the
floor skips jump_px across the seam, moves shift_px along it, and has its tone scaled
(a mismatched tile edge), so one hard straight line runs across.

Output: OUTDIR/reader/ holds "floor <NAME>.png" (the floor at 1:1 with a pixel ruler
outside it), QUESTION.txt and ANSWER-FORM.txt. KEYFILE holds names, kinds, true lines
in floor pixels, sources and sha256. Nothing in reader/ names a device, a kind or a source.
"""
import json, sys, random, hashlib, os
from PIL import Image, ImageDraw, ImageFont

RULER = 64
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'

def ruler(img):
    w, h = img.size
    c = Image.new('RGB', (w + RULER, h + RULER), (24, 24, 24))
    c.paste(img, (RULER, RULER))
    d = ImageDraw.Draw(c); f = ImageFont.truetype(FONT, 20)
    for x in range(0, w + 1, 50):
        L = 22 if x % 100 == 0 else 10
        d.line([(RULER + x, RULER - L), (RULER + x, RULER - 1)], fill=(220, 220, 220))
        if x % 100 == 0 and x + 40 < w:
            d.text((RULER + x + 3, 4), str(x), font=f, fill=(220, 220, 220))
    for y in range(0, h + 1, 50):
        L = 22 if y % 100 == 0 else 10
        d.line([(RULER - L, RULER + y), (RULER - 1, RULER + y)], fill=(220, 220, 220))
        if y % 100 == 0 and y + 24 < h:
            d.text((2, RULER + y + 2), str(y), font=f, fill=(220, 220, 220))
    return c

def seam(src, box, axis, at, shift, jump=0, tone=1.0):
    """Hard seam using floor pixels only, no wrap, one line.
    Row seam: rows [0, r) of the box, then the box from row r + jump on, moved shift px
    sideways; the far side is multiplied by tone (a mismatched tile edge). The dummy is
    shift px narrower and jump px shorter. A column seam is the same turned 90 degrees."""
    fl = src.crop(box)
    if axis == 'column': fl = fl.transpose(Image.TRANSPOSE)
    w, h = fl.size; r = int(round(h * at))
    out = Image.new('RGB', (w - shift, h - jump))
    out.paste(fl.crop((0, 0, w - shift, r)), (0, 0))
    far = fl.crop((shift, r + jump, w, h))
    if tone != 1.0: far = far.point(lambda v: max(0, min(255, int(round(v * tone)))))
    out.paste(far, (0, r))
    if axis == 'column': out = out.transpose(Image.TRANSPOSE)
    return out, r, shift

def main(cfg_path, outdir, keyfile):
    cfg = json.load(open(cfg_path))
    rnd = random.Random(cfg['seed'])
    tol = cfg.get('tolerance_px', 24)
    kinds = [f['kind'] for f in cfg['floors']]
    assert kinds.count('dummy') >= 1, 'a hard-seam dummy is required'
    assert kinds.count('control') >= 1, 'an unmirrored control is required'
    letters = 'BCDFGHJKLMNPRSTVWXZ'
    names = set()
    while len(names) < len(cfg['floors']):
        names.add(''.join(rnd.choice(letters) for _ in range(4)))
    names = sorted(names); rnd.shuffle(names)
    rd = os.path.join(outdir, 'reader'); os.makedirs(rd, exist_ok=True)
    key = {'seed': cfg['seed'], 'tolerance_px': tol, 'floors': []}
    order = list(range(len(cfg['floors']))); rnd.shuffle(order)
    for slot, i in enumerate(order):
        f = cfg['floors'][i]; nm = names[slot]
        x0, y0, x1, y1 = f['floor_box']
        srcim = Image.open(f['src']).convert('RGB'); img = srcim.crop((x0, y0, x1, y1))
        lines = []
        for r in f.get('mirror_rows', []):
            if y0 <= r < y1: lines.append({'axis': 'row', 'at': r - y0, 'what': 'mirror line'})
        for c in f.get('mirror_cols', []):
            if x0 <= c < x1: lines.append({'axis': 'column', 'at': c - x0, 'what': 'mirror line'})
        if f['kind'] == 'dummy':
            s = f['seam']; img, at, off = seam(srcim, (x0, y0, x1, y1), s['axis'], s['at'], s['shift_px'], s.get('jump_px', 0), s.get('tone', 1.0))
            lines.append({'axis': s['axis'], 'at': at, 'what': 'hard seam (dummy): far side moved %d px along, %d px skipped across, tone x%s' % (off, s.get('jump_px', 0), s.get('tone', 1.0))})
        out = os.path.join(rd, 'floor %s.png' % nm)
        ruler(img).save(out)
        key['floors'].append({'name': nm, 'file': os.path.basename(out), 'id': f['id'], 'kind': f['kind'],
            'src': f['src'], 'floor_box': f['floor_box'], 'floor_size': list(img.size),
            'ruler_px': RULER, 'true_lines_floor_px': lines,
            'sha256_16': hashlib.sha256(open(out, 'rb').read()).hexdigest()[:16]})
    files = sorted(k['file'] for k in key['floors'])
    q = ["Blind reading: floors.", "",
         "Each file shows one patch of game floor at full size. A ruler outside the floor gives pixel rows (left edge) and pixel columns (top edge), counted from the floor's top-left corner.",
         "Look at each floor at 100% (one picture pixel to one screen pixel). Scroll over the whole floor.",
         "Question: do you see any line, seam or repeated patch in the floor? Mark every one you see.",
         "For a line across the floor, give its row (a line from side to side) or its column (a line from top to bottom), read from the ruler.",
         "For a repeat, give the rows or columns of both copies. If you see nothing, write none.",
         "Before your answers, write one line saying what you already know of these floors, or 'nothing'.",
         "Work alone. Do not talk to anyone about these floors until all answers are in.", "",
         "Files: " + ', '.join(files)]
    open(os.path.join(rd, 'QUESTION.txt'), 'w').write('\n'.join(q) + '\n')
    form = ["Reader:", "What I already knew of these floors:", "Read at 100%: yes / no", ""]
    for fl in files:
        form += [fl + ':', '  none / row ___ / column ___ (as many as you see)', '  what it looks like (one line):', '']
    open(os.path.join(rd, 'ANSWER-FORM.txt'), 'w').write('\n'.join(form))
    os.makedirs(os.path.dirname(keyfile), exist_ok=True)
    json.dump(key, open(keyfile, 'w'), indent=1)
    print('built', len(files), 'floors ->', rd, '; key ->', keyfile)

if __name__ == '__main__':
    main(*sys.argv[1:4])
