#!/usr/bin/env python3
"""THE REGULAR'S KEYS BROUGHT TO THE LIGHTNESS OF HIS APPROVED PICTURE, by code, no take.

  python3 assets-src/body-la1-brigand-crossbowman/lift.py          the trial: lifted copies under out/work/, the
                                                                   measures beside them; NOTHING IS CUT
  python3 assets-src/body-la1-brigand-crossbowman/lift.py --cut    after cut-keys.py and before quarrel.py: the
                                                                   keys of keys/ lifted in place, keys/lift.json

WHY (the lead's ruling of Dec 5, 2026, 10:04 AM MT, on the tougher form's nine keys under the plan's pair gate:
`THE CURE IS OF THE PICTURE: your road first (the regulars keys brought to the lightness of his approved picture,
which lifts the pair), on these conditions: the regulars own gates hold after it, his look in the game is shown on
ONE sheet beside the approved picture before anything is cut, and the sheets builder is told that the regulars pack
moves`). The takes painted his keys darker than the approved EN1-4, and one clip darker than another.

WHAT IT DOES, to each key at its cut size:
  1. THE MEASURE is the CIE lightness of a pixel, the plan's own tool's (research/round6/tools/tougher_check.py,
     read out of the tree by git), on the key's paint (alpha over the quarrel test's own line), the quarrel left out.
  2. ONE CURVE A CLIP (part.json, the look's sets): the lightness of the clip's keys, pooled, laid on the lightness
     of the approved figure, share for share (STEPS equal shares of the pixels, the curve straight between them).
     One curve a clip and not one a key, so no key of a clip is lifted by another rule than its neighbour.
  3. THE DARK LINE STAYS: a pixel at or under PIN_FROM is not moved, and the curve comes in evenly up to PIN_TO.
  4. THE COLOUR STAYS: a pixel is made lighter by one factor on its three colours in linear light, so its hue and
     its share of colour hold; its alpha is not touched.
  5. THE QUARREL STAYS: every pixel of the danger colour (the plan's tool research/round6/tools/danger_check.py, its
     own window) and KEEP px round it (its dark edge, quarrel.py's EDGE) is left byte for byte; and a pixel the
     lift would carry INTO that window is left as it was, so the danger colour is the same pixels after as before.
THE PICKS of this script (no number of the game): STEPS, PIN_FROM, PIN_TO, KEEP, named below.
WHAT STOPS IT with 1: a key that was lifted before (its bytes are a lifted key's of keys/lift.json); a key whose
quarrel moved; a key whose alpha moved; where the tougher form's folder stands, a key under the plan's pair gate or
floor gate after the lift.
"""
import hashlib, importlib.util, json, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
TOUGHER = HERE + '-tougher'
TOOL = 'research/round6/tools/tougher_check.py'
TRIAL = 'out/work/bodies-q4/lift'
STEPS = 100        # PICK: the curve's equal shares of the pixels
PIN_FROM = 4.0     # PICK: at or under this lightness (0 to 100) a pixel is not moved: the painting's dark line
PIN_TO = 12.0      # PICK: from here up the curve stands whole
KEEP = 3           # PICK: px round the danger colour left untouched (quarrel.py's EDGE)
ALPHA = 127        # the quarrel test's own line of what is paint


def load(path, name):
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


def kept(path, suffix):
    f = tempfile.NamedTemporaryFile('wb', suffix=suffix, delete=False)
    f.write(subprocess.run(['git', '-C', ROOT, 'show', 'HEAD:' + path], check=True, capture_output=True).stdout); f.close()
    return f.name


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def lin(c):
    c = c / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def unlin(v):
    v = np.clip(v, 0, 1)
    return np.where(v <= 0.0031308, v * 12.92, 1.055 * v ** (1 / 2.4) - 0.055) * 255.0


def y_of(L):
    return np.where(L > 8.0, ((L + 16.0) / 116.0) ** 3, L * 27.0 / 24389.0)


def in_window(danger, px):
    """The pixels of the danger colour, by the plan's tool's own window."""
    lab = danger.to_lab(px[..., :3].astype(float))
    d = np.min(np.stack([np.linalg.norm(lab - c, axis=-1) for c in danger.DLAB]), 0)
    return (d < danger.DE_WINDOW) & (px[..., 3] > ALPHA)


def quarrel(danger, px):
    """The danger colour on a key and KEEP px round it."""
    m = in_window(danger, px)
    return ndimage.binary_dilation(m, iterations=KEEP) if m.any() else m


def lightness(tool, danger, im):
    px = np.asarray(im)
    return tool.srgb_to_cie_L(px[..., :3])[(px[..., 3] > ALPHA) & ~quarrel(danger, px)]


def curve(src, dst):
    q = np.linspace(0, 1, STEPS + 1)
    a = np.maximum.accumulate(np.quantile(src, q) + np.arange(STEPS + 1) * 1e-6)
    b = np.maximum.accumulate(np.quantile(dst, q))

    def f(L):
        to = np.interp(L, a, b)
        part = np.clip((L - PIN_FROM) / (PIN_TO - PIN_FROM), 0, 1)
        return L + (to - L) * part
    return f


def lifted(tool, danger, im, f):
    px = np.asarray(im).astype(float)
    L = tool.srgb_to_cie_L(np.asarray(im)[..., :3]).astype(float)
    v = lin(px[..., :3])
    y = 0.2126729 * v[..., 0] + 0.7151522 * v[..., 1] + 0.0721750 * v[..., 2]
    y2 = y_of(f(L))
    k = np.where(y > 1e-5, y2 / np.maximum(y, 1e-5), 1.0)[..., None]
    rgb = np.round(unlin(np.where(y[..., None] > 1e-5, v * k, y2[..., None])))
    stay = quarrel(danger, np.asarray(im)) | (px[..., 3] == 0) | (L <= PIN_FROM)
    rgb[stay] = px[..., :3][stay]
    new = np.concatenate([np.clip(rgb, 0, 255), px[..., 3:]], -1).astype(np.uint8)
    came = in_window(danger, new) & ~in_window(danger, np.asarray(im))    # a pixel the lift would carry INTO the danger colour stays as it was
    new[came] = np.asarray(im)[came]
    return Image.fromarray(new, 'RGBA')


def body(im):
    px = np.asarray(im)
    m = px[..., 3] > 20
    ys, xs = np.where(m)
    return px[ys.min():ys.max() + 1, xs.min():xs.max() + 1, :3], m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def main():
    cut = '--cut' in sys.argv[1:]
    LS = load(os.path.join(HERE, 'look-sheet.py'), 'look_sheet')
    danger = LS.danger_tool()
    tool = load(kept(TOOL, '.py'), 'tougher_check')
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    part = json.load(open(os.path.join(HERE, 'part.json')))
    sets = part['looks'][0]['sets']
    approved = LS.trim(Image.open(os.path.join(HERE, 'passed-in', spec['reference']['key'] + '-cut.png')).convert('RGBA'))
    want = lightness(tool, danger, approved)
    record = os.path.join(HERE, 'keys', 'lift.json')
    done = set(v['sha256'] for v in json.load(open(record))['keys'].values()) if os.path.exists(record) else set()
    out_dir = os.path.join(HERE, 'keys') if cut else os.path.join(ROOT, TRIAL, 'keys')
    os.makedirs(out_dir, exist_ok=True)
    pair = os.path.isdir(os.path.join(TOUGHER, 'keys'))
    floor = kept(json.load(open(os.path.join(TOUGHER, 'own.json')))['floor'], '.png') if pair else None
    r_ap, m_ap = body(approved)
    ap_l = float(tool.srgb_to_cie_L(tool.scale_cutout(r_ap, m_ap)[0])[tool.scale_cutout(r_ap, m_ap)[1]].mean())
    out = {'made_by': 'lift.py' + (' --cut' if cut else ', the trial: nothing is cut'), 'tool': TOOL, 'approved': spec['reference']['key'],
           'picks': {'STEPS': STEPS, 'PIN_FROM': PIN_FROM, 'PIN_TO': PIN_TO, 'KEEP': KEEP},
           'approvedL': {'atCutSize': round(float(want.mean()), 1), 'atTheToolsSize': round(ap_l, 1)},
           'lines': {'pairGreyPct': tool.PAIR_PASS_PCT, 'floorSepPct': tool.FLOOR_PASS_PCT} if pair else None,
           'curves': {}, 'keys': {}}
    bad = 0
    for name, keys in sets.items():
        ims = {k: Image.open(os.path.join(HERE, 'keys', k + '.png')).convert('RGBA') for k in keys}
        for k in keys:
            if sha(os.path.join(HERE, 'keys', k + '.png')) in done:
                raise SystemExit(f'{k} was lifted before (keys/lift.json): run cut-keys.py first')
        f = curve(np.concatenate([lightness(tool, danger, im) for im in ims.values()]), want)
        out['curves'][name] = {str(L): round(float(f(np.array([float(L)]))[0]), 1) for L in (0, 4, 8, 12, 20, 30, 40, 60, 80)}
        for k, im in ims.items():
            new = lifted(tool, danger, im, f)
            a, b = np.asarray(im), np.asarray(new)
            q = quarrel(danger, a)
            if not np.array_equal(a[..., 3], b[..., 3]):
                raise SystemExit(f'{k}: the alpha moved')
            if not np.array_equal(a[q], b[q]) or not np.array_equal(in_window(danger, a), in_window(danger, b)):
                raise SystemExit(f'{k}: the quarrel moved, or a pixel came into the danger colour')
            row = {'clip': name, 'pxMoved': int((np.abs(a.astype(int) - b.astype(int)).sum(-1) > 0).sum()), 'quarrelPxKept': int(q.sum()),
                   'meanL': [round(float(lightness(tool, danger, im).mean()), 1), round(float(lightness(tool, danger, new).mean()), 1)]}
            if pair:
                t = Image.open(os.path.join(TOUGHER, 'keys', k + '.png')).convert('RGBA')
                was, now = tool.evaluate(*body(im), *body(t), floor), tool.evaluate(*body(new), *body(t), floor)
                own_was, own_now = tool.evaluate(*body(t), *body(im), floor), tool.evaluate(*body(t), *body(new), floor)
                row.update(pairGreyPct=[was['pair_grey_pct'], now['pair_grey_pct']], regularL=[was['first_L_mean'], now['first_L_mean']],
                           tougherFloorSepPct=now['floor_sep_pct'], regularFloorSepPct=[own_was['floor_sep_pct'], own_now['floor_sep_pct']])
                ok = now['pair_grey_pct'] >= tool.PAIR_PASS_PCT and now['floor_sep_pct'] >= tool.FLOOR_PASS_PCT and own_now['floor_sep_pct'] >= tool.FLOOR_PASS_PCT
                row['passes'] = bool(ok); bad += not ok
                print(f'{k:11s} pair {was["pair_grey_pct"]:5.1f} -> {now["pair_grey_pct"]:5.1f}  his lightness {was["first_L_mean"]:5.1f} -> {now["first_L_mean"]:5.1f}  '
                      f'his floor gate {own_was["floor_sep_pct"]:5.1f} -> {own_now["floor_sep_pct"]:5.1f}  {"PASS" if ok else "FAIL"}')
            path = os.path.join(out_dir, k + '.png')
            new.save(path, optimize=True)
            row['sha256'] = sha(path)
            out['keys'][k] = row
    with open(os.path.join(out_dir, 'lift.json'), 'w') as fh:
        json.dump(out, fh, indent=1); fh.write('\n')
    print(f'{len(out["keys"])} keys {"lifted in keys/" if cut else "lifted under " + TRIAL + "/keys, nothing cut"}; the approved figure {out["approvedL"]}; {bad} fail')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
