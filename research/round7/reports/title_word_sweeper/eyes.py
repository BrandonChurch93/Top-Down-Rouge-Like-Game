#!/usr/bin/env python3
"""Make crops for looking by eye.
 eyes.py title  -> sheets of title-area crops for title/ending/swatch/menu pictures (eye/title_*.jpg)
 eyes.py knight -> sheets of small context strips around the word KNIGHT on pictures where
                   the reader found KNIGHT but not DUSK (eye/knight_*.jpg)
"""
import sys, os, re, json
os.environ['OMP_THREAD_LIMIT'] = '1'
from concurrent.futures import ThreadPoolExecutor
import numpy as np, cv2, pytesseract
import sweep
from sweep import short, lev

OUT = os.path.join(sweep.OUT, 'eye'); os.makedirs(OUT, exist_ok=True)

def boxes(bgr, want):
    """OCR with boxes on the normalised picture; return list of (prep, token, x0,y0,x1,y1) in FULL-RES pixels."""
    h, w = bgr.shape[:2]
    res = []
    for name, img, psm in sweep.preps(bgr):
        H, W = img.shape[:2]
        try:
            d = pytesseract.image_to_data(img, config=f'--psm {psm}', output_type=pytesseract.Output.DICT, timeout=30)
        except Exception:
            continue
        for t, x, y, bw, bh in zip(d['text'], d['left'], d['top'], d['width'], d['height']):
            u = re.sub(r'[^A-Za-z]', '', t).upper()
            if want(u):
                res.append((name, u, x / W * w, y / H * h, (x + bw) / W * w, (y + bh) / H * h))
    return res

def is_title_tok(u):
    return (len(u) in (4, 5) and lev(u, 'DUSK') <= 1) or 'NIGH' in u or 'KNIG' in u or lev(u, 'KNIGHT') <= 2 and len(u) >= 5 or 'DUSK' in u

def is_knight_tok(u):
    return 'KNIGH' in u or 'NIGHT' in u or (len(u) >= 5 and lev(u, 'KNIGHT') <= 1)

def title_crop(path):
    bgr = sweep.load(path); h, w = bgr.shape[:2]
    bs = boxes(bgr, is_title_tok)
    # keep the big ones (title is large): box height >= 2.5% of picture height
    big = [b for b in bs if (b[5] - b[3]) >= 0.025 * h and (b[5] - b[3]) < 0.3 * h]
    note = ''
    if big:
        # cluster: use boxes whose centre is within the median band
        ys = sorted((b[3] + b[5]) / 2 for b in big); my = ys[len(ys) // 2]
        bh = np.median([b[5] - b[3] for b in big])
        sel = [b for b in big if abs((b[3] + b[5]) / 2 - my) < 2.5 * bh]
        x0 = min(b[2] for b in sel); x1 = max(b[4] for b in sel); y0 = min(b[3] for b in sel); y1 = max(b[5] for b in sel)
        px = 0.35 * (x1 - x0) + 0.05 * w; py = 1.0 * (y1 - y0)
        x0 = int(max(0, x0 - px)); x1 = int(min(w, x1 + px)); y0 = int(max(0, y0 - py)); y1 = int(min(h, y1 + py))
        crop = bgr[y0:y1, x0:x1]
        note = f'crop x{x0}-{x1} y{y0}-{y1} of {w}x{h}; ocr:' + ','.join(sorted({b[1] for b in sel}))
    else:
        crop = bgr
        note = f'WHOLE {w}x{h} (no large DUSK/KNIGHT box); small:' + ','.join(sorted({b[1] for b in bs}))
    return path, crop, note, (bgr if not big else None)

def tile(items, prefix, cols, cellw, cellh, rows):
    """items: list of (label, image). Writes sheets, returns index."""
    per = cols * rows; idx = []
    for si in range(0, len(items), per):
        batch = items[si:si + per]
        sheet = np.full((rows * cellh, cols * cellw, 3), 45, np.uint8)
        for k, (label, im) in enumerate(batch):
            r, c = divmod(k, cols)
            ih, iw = im.shape[:2]
            s = min((cellw - 6) / iw, (cellh - 22) / ih)
            t = cv2.resize(im, (max(1, int(iw * s)), max(1, int(ih * s))), interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)
            y = r * cellh + 20; x = c * cellw + 3
            sheet[y:y + t.shape[0], x:x + t.shape[1]] = t
            cv2.putText(sheet, label[:60], (x, r * cellh + 15), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (255, 255, 255), 1, cv2.LINE_AA)
        name = f'{prefix}_{si // per + 1:02d}.jpg'
        cv2.imwrite(os.path.join(OUT, name), sheet, [cv2.IMWRITE_JPEG_QUALITY, 82])
        idx.append((name, [l for l, _ in batch]))
        print(name, len(batch), flush=True)
    return idx

def title_targets():
    A = [p for p in sweep.paths_for('A') if re.search(r'Round 5 UI(32|33|46|47)-|Round 5 UI34-\d_m7', p)]
    B = [p for p in sweep.paths_for('B') if re.search(r'Round 6 UI(67|68)-|Round 6 UI69-\d_m7', p)]
    return [('A', p) for p in A] + [('B', p) for p in B]

def do_title():
    tg = title_targets()
    with ThreadPoolExecutor(4) as ex:
        res = list(ex.map(lambda sp: title_crop(sp[1]), tg))
    items = []; notes = {}
    for (s, p), (_, crop, note, whole) in zip(tg, res):
        items.append((f'{s} {short(p)}', crop)); notes[p] = note
    json.dump(notes, open(os.path.join(OUT, 'title_notes.json'), 'w'), indent=1)
    idx = tile(items, 'title', 3, 500, 240, 5)
    json.dump(idx, open(os.path.join(OUT, 'title_index.json'), 'w'), indent=0)

def knight_strip(path):
    bgr = sweep.load(path); h, w = bgr.shape[:2]
    bs = boxes(bgr, is_knight_tok)
    if not bs:
        return path, None, 'no box on re-read'
    # take up to 2 distinct places (by position)
    outs = []
    used = []
    for b in sorted(bs, key=lambda b: -(b[5] - b[3])):
        cx, cy = (b[2] + b[4]) / 2, (b[3] + b[5]) / 2
        if any(abs(cx - ux) < 0.08 * w and abs(cy - uy) < 0.04 * h for ux, uy in used):
            continue
        used.append((cx, cy))
        bw, bh = b[4] - b[2], b[5] - b[3]
        x0 = int(max(0, b[2] - 1.2 * bw - 20)); x1 = int(min(w, b[4] + 2.2 * bw + 20))
        y0 = int(max(0, b[3] - 0.9 * bh - 4)); y1 = int(min(h, b[5] + 0.9 * bh + 4))
        outs.append((bgr[y0:y1, x0:x1], round(bh / h, 3), b[1]))
        if len(outs) == 3: break
    return path, outs, ''

def do_knight():
    tg = []
    for s in 'AB':
        for l in open(os.path.join(sweep.OUT, f'ocr_{s}.jsonl')):
            r = json.loads(l)
            if r['knight'] and not r['dusk']:
                tg.append((s, r['path']))
    print('knight-only pictures', len(tg), flush=True)
    with ThreadPoolExecutor(4) as ex:
        res = list(ex.map(lambda sp: knight_strip(sp[1]), tg))
    items = []; notes = {}
    for (s, p), (_, outs, note) in zip(tg, res):
        if not outs:
            notes[p] = note; continue
        notes[p] = [(o[1], o[2]) for o in outs]
        for o in outs:
            items.append((f'{s} {short(p)} h={o[1]}', o[0]))
    json.dump(notes, open(os.path.join(OUT, 'knight_notes.json'), 'w'), indent=1)
    idx = tile(items, 'knight', 4, 375, 75, 16)
    json.dump(idx, open(os.path.join(OUT, 'knight_index.json'), 'w'), indent=0)

if __name__ == '__main__':
    {'title': do_title, 'knight': do_knight}[sys.argv[1]]()
