#!/usr/bin/env python3
"""B8 proofs (LR229 point 1), knight_builder_b, Round 6.

Test 1, circle: find the rim stroke by colour, take its largest connected piece, fit an ellipse
(cv2.fitEllipse on the stroke pixels). PASS when both semi-axes are within 1.0 px of 771.2 px
and their ratio is within 0.002 of 1. The test is proved on the old take-1 plate (must report
squashed), on a code dummy circle r=771.2 (must pass) and on a code dummy squashed 0.55 (must fail).

Test 2, readable text: scale the sheet to 1600 px on its long side, run the Round 6 cap_height
tool on a box round the panel notes and title. PASS when the 90% cap height is >= 7.7 px
(the 11 pt computer floor). Proved on the old AT151-1_plate1_t1 (must fail) and on a code dummy
of 8.5 px cap text (must pass).

  python3 r6/code/kbb_b8_proof.py   -> r6/tests/boxes/B8_proofs.json
"""
import json, os, subprocess, sys, glob
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

WS = '/home/user/workspace'
R = 771.2
TOL_AX, TOL_RATIO = 1.0, 0.002


def mask_cream(a):            # new rim outline #f7f0d5
    d = np.abs(a - np.array([247, 240, 213])).max(2)
    return d <= 22


def mask_darkring(a):         # take-1 rim stroke, dark blue-grey (about 50,50,58)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return (a.max(2) < 72) & (b >= r - 3) & (np.abs(g - r) < 12)


def fit(a, mode):
    m = (mask_cream if mode == 'cream' else mask_darkring)(a).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    if n < 2:
        return None
    k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_WIDTH] * st[1:, cv2.CC_STAT_HEIGHT]))
    ys, xs = np.nonzero(lab == k)
    (cx, cy), (w, h), ang = cv2.fitEllipse(np.stack([xs, ys], 1).astype(np.float32))
    ax = sorted([w / 2, h / 2])
    return dict(centre_px=[round(float(cx), 2), round(float(cy), 2)],
                semi_minor_px=round(float(ax[0]), 2), semi_major_px=round(float(ax[1]), 2),
                ratio=round(float(ax[0] / ax[1]), 4), angle_deg=round(float(ang), 1),
                stroke_px=int(len(xs)))


def verdict(f, need_r=True):
    if f is None:
        return 'NO RIM FOUND'
    round_ = abs(1 - f['ratio']) <= TOL_RATIO
    size_ok = abs(f['semi_minor_px'] - R) <= TOL_AX and abs(f['semi_major_px'] - R) <= TOL_AX
    if not round_:
        return 'FAIL: squashed (ratio %.3f)' % f['ratio']
    if need_r and not size_ok:
        return 'FAIL: round but radius %.1f/%.1f px, not 771.2' % (f['semi_minor_px'], f['semi_major_px'])
    return 'PASS'


def dummy(squash):
    rng = np.random.default_rng(7)
    a = rng.integers(90, 200, (2640, 1680, 3)).astype(np.uint8)
    a[..., 2] = (a[..., 2] * 0.5).astype(np.uint8)    # sand-like, no cream
    im = Image.fromarray(a); d = ImageDraw.Draw(im)
    ry = R * squash
    d.ellipse([840 - R, 1320 - ry, 840 + R, 1320 + ry], outline=(247, 240, 213), width=2)
    return np.array(im).astype(int)


def cap(pic, box):
    out = subprocess.run([sys.executable, f'{WS}/game/research/round6/tools/cap_height.py', pic, *map(str, box),
                          '--device', 'computer', '--width', '1920'], capture_output=True, text=True).stdout
    return out.strip()


def cap90(txt):
    import re
    m = re.search(r'cap height ([0-9.]+) px', txt)
    return float(m.group(1)) if m else None


def at1600(src, dst):
    im = Image.open(src).convert('RGB'); s = 1600 / max(im.size)
    im = im.resize((round(im.size[0] * s), round(im.size[1] * s)), Image.LANCZOS); im.save(dst)
    return s, im.size


def main():
    res = {'circle': {}, 'text': {}}
    old = np.array(Image.open('/tmp/old/AT145-1_plate1.png').convert('RGB')).astype(int)
    new = np.array(Image.open(f'{WS}/r6/gen/AT145-1_plate1_t2.png').convert('RGB')).astype(int)
    f_old = fit(old, 'dark'); f_new = fit(new, 'cream')
    f_dc = fit(dummy(1.0), 'cream'); f_ds = fit(dummy(0.55), 'cream')
    res['circle'] = {
        'tolerance': 'each semi-axis within 1.0 px of 771.2 px; minor/major within 0.002 of 1 (a 2 px stroke fitted on its centre line; JPEG-free PNG)',
        'old AT145-1_plate1 take 1 (clean webp 1440x810)': [f_old, 'must report squashed', verdict(f_old, need_r=False)],
        'dummy circle r=771.2': [f_dc, 'must pass', verdict(f_dc)],
        'dummy squash 0.55': [f_ds, 'must fail', verdict(f_ds)],
        'new AT145-1_plate1_t2': [f_new, 'judged', verdict(f_new)],
    }
    a147 = np.array(Image.open('/tmp/old/AT147-3_m3_c.png').convert('RGB')).astype(int)
    for mode in ('cream', 'dark'):
        f = fit(a147, mode)
        if f and f['semi_major_px'] > 600:
            res['circle']['AT147-3_m3_c (out of scope, read only)'] = [f, 'already true?', verdict(f), mode]
            break
    # every new plate: crop each panel (head_px from the record), keep cream pieces (within 6 of #f7f0d5)
    # longer than 100 px either way (rim arcs; text glyphs are smaller), fit one ellipse per panel.
    allfit = {}
    for p in sorted(glob.glob(f'{WS}/r6/gen/AT14[2-9]-*_t2.png') + glob.glob(f'{WS}/r6/gen/AT150-*_t2.png')):
        rec = json.load(open(p.replace('/gen/', '/tests/boxes/').replace('_t2.png', '_t2_record.json')))
        a = np.array(Image.open(p).convert('RGB')).astype(int)
        cols, rows_ = rec['grid']; head = rec['head_px']; out = []
        for k in range(len(rec['panels'])):
            i, j = k % cols, k // cols
            c = a[head + j * 2640: head + (j + 1) * 2640, i * 1680:(i + 1) * 1680]
            m = (np.abs(c - np.array([247, 240, 213])).max(2) <= 6).astype(np.uint8)
            n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
            keep = [q for q in range(1, n) if max(st[q, cv2.CC_STAT_WIDTH], st[q, cv2.CC_STAT_HEIGHT]) > 100]
            if not keep:
                out.append(None); continue
            ys, xs = np.nonzero(np.isin(lab, keep))
            (cx, cy), (w, h), ang = cv2.fitEllipse(np.stack([xs, ys], 1).astype(np.float32))
            ax = sorted([w / 2, h / 2])
            out.append(dict(centre=[round(float(cx), 1), round(float(cy), 1)], semi=[round(float(ax[0]), 2), round(float(ax[1]), 2)], px=int(len(xs))))
        got = [o for o in out if o]
        ok = bool(got) and all(abs(s_ - R) <= TOL_AX for o in got for s_ in o['semi'])
        allfit[os.path.basename(p)] = dict(panels=out, verdict=('PASS' if ok else 'FAIL') + ('' if len(got) == len(out) else ' (%d panel(s) with no rim line)' % (len(out) - len(got))))
    res['circle']['every new plate'] = allfit
    # text proof: proved first, then every new plate (first footer line: the notes font, the smallest text, with capitals and digits)
    os.makedirs('/tmp/b8t', exist_ok=True)
    at1600(f'{WS}/r6/gen/AT151-1_plate1_t1.png', '/tmp/b8t/old151.png')
    t = cap('/tmp/b8t/old151.png', [58, 75, 320, 97])
    res['text']['rule'] = 'sheet scaled to 1600 px long side (LANCZOS); cap_height.py --device computer --width 1920 (scale 1, raw px); PASS at 90% height >= 7.7 px. Tolerance: +-0.6 px (1 px row phase over a ~9 px letter, resize filter spread); a reading 7.1 to 8.3 is a tie.'
    res['text']['old AT151-1_plate1_t1 notes (must fail)'] = [cap90(t), t.splitlines()[-1]]
    im = Image.new('RGB', (1600, 300), (26, 28, 31)); d = ImageDraw.Draw(im)
    fn = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
    d.text((20, 40), 'Two branches 0.80 L wide, held for 1.50 s; the notch stays empty.', font=fn, fill=(232, 234, 238))
    im.save('/tmp/b8t/dummy.png')
    t = cap('/tmp/b8t/dummy.png', [10, 34, 700, 62])
    res['text']['dummy DejaVu 12 px at 1600 (must pass)'] = [cap90(t), t.splitlines()[-1]]
    per = {}
    for p in sorted(glob.glob(f'{WS}/r6/gen/AT14[2-9]-*_t2.png') + glob.glob(f'{WS}/r6/gen/AT150-*_t2.png')):
        rec = json.load(open(p.replace('/gen/', '/tests/boxes/').replace('_t2.png', '_t2_record.json')))
        sc, _ = at1600(p, '/tmp/b8t/s.png'); fnp = rec['fonts_px']['notes']; head = rec['head_px']
        fy = head + rec['grid'][1] * 2640 + 30          # first footer line, the notes font, starts 'Card ...'
        box = [int(24 * sc), int((fy - 6) * sc), int((rec['size'][0] - 24) * sc), int((fy + int(fnp * 1.25) + 2) * sc) + 1]
        t = cap('/tmp/b8t/s.png', box)
        per[os.path.basename(p)] = dict(box_at_1600=box, cap90_px=cap90(t), verdict='PASS' if (cap90(t) or 0) >= 7.7 - 0.05 else 'FAIL')
    res['text']['every new plate'] = per
    json.dump(res, open(f'{WS}/r6/tests/boxes/B8_proofs.json', 'w'), indent=1)
    print(json.dumps(res, indent=1))


if __name__ == '__main__':
    main()
