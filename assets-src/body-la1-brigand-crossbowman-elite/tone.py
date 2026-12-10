#!/usr/bin/env python3
"""THE TONE STEP: every key of this elite set toward its approved rim form at the cut, by two figures.

The lead's word of Dec 5, 2026, 8:24 AM MT: "all 31 keys toned toward EN11-2 at the cut with your figures (L star
power 0.7632, chroma times 1.4202), as ONE step of the recipe written in RECIPE.md so that a later take is toned
the same way ... the gold rim is the game's and is not toned".

Run by make.py (own.json, `afterShared`: after the keys are cut, after the regular's quarrel.py has mended
them, after each shared key was checked to be the regular's file byte for byte; before derive.py, so the edge
frames are made from the toned keys). Alone: python3 assets-src/<part>/tone.py, on keys AS CUT only (it stops on
a folder already toned: toned.json's `toned` sha of a key is the key's).

WHAT IT DOES to each key of keys/index.json (CIE Lab, D65): L* raised by one power curve, 100 x (L*/100)^power
(black stays black, white stays white); a* and b* multiplied by `gain` (the hue is not turned); the two figures
are tone.json's and are never found here. LEFT AS CUT, byte for byte: the alpha of every pixel; every pixel of
no paint; the quarrel's crimson with EDGE px of its dark edge round it (the regular's quarrel.py finds it: "the
quarrel is crimson exactly as approved and the only crimson on him", the lead, Dec 4, 2026, 9:32 AM MT); and
every pixel of paint outside the quarrel that the two figures would bring into the danger colour's window
(some dozens a key, of some 65,000: a red-brown of the leather beside it), so that the tone makes no crimson.
PROVED on each key before it is written, or the script stops and writes nothing more: the alpha is the cut
key's; the crimson's pixels are the cut key's; outside the crimson no pixel of paint stands in the danger
colour's window that did not stand there as cut (the tone makes no new crimson); the key is not the cut key.
WRITES toned.json: the figures, and key by key the sha256 of the file as cut and as toned
(tests/world/bodies/keys.test.ts holds a shared key's `cut` to the regular's file and each `toned` to the file),
with the pooled measure of the keys' paint as cut and as toned (`measure`, below).

THE MEASURE (the one tone-proof.py took of the approved form): the paint inside the figure and off its lines:
alpha over ALPHA, the shape drawn in by IN of the figure's height, and of what is left the pixels lighter than
LINE; the crimson left out; a toned key is read on the very pixels of its cut key. Of those the mean red, green,
blue, the mean luminance (Rec. 601), the mean L* and the mean chroma C*. ALPHA, IN and LINE are the measure's own.
"""
import hashlib, importlib.util, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
REG = HERE[:-len('-elite')]
ALPHA = 200         # paint counted: alpha over this
IN = 0.02           # the shape drawn in by this share of the figure's height before it is measured
LINE = 40           # a pixel no lighter than this (luminance) is a line, not a field of colour

_spec = importlib.util.spec_from_file_location('quarrel_of_the_regular', os.path.join(REG, 'quarrel.py'))
Q = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(Q)
TOOL = Q.LS.danger_tool()
EDGE = Q.EDGE
_M = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
_WHITE = np.array([0.95047, 1.0, 1.08883])


def to_lab(rgb):
    c = rgb / 255.0
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    xyz = c @ _M.T / _WHITE
    f = np.where(xyz > 216 / 24389, np.cbrt(xyz), (24389 / 27 * xyz + 16) / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def to_rgb(lab):
    fy = (lab[..., 0] + 16) / 116
    f = np.stack([fy + lab[..., 1] / 500, fy, fy - lab[..., 2] / 200], -1)
    xyz = np.where(f ** 3 > 216 / 24389, f ** 3, (116 * f - 16) * 27 / 24389) * _WHITE
    c = np.clip(xyz @ np.linalg.inv(_M).T, 0, 1)
    return np.clip(np.where(c > 0.0031308, 1.055 * c ** (1 / 2.4) - 0.055, 12.92 * c) * 255, 0, 255)


def lum(rgb):
    return rgb[..., 0] * 0.299 + rgb[..., 1] * 0.587 + rgb[..., 2] * 0.114


def crimson_of(im):
    """The quarrel's crimson on a figure with EDGE px round it, as a mask (none: all False)."""
    got = Q.crimson(TOOL, im)
    if got is None:
        return np.zeros((im.height, im.width), bool)
    return ndimage.binary_dilation(got[0], iterations=EDGE)


def danger(im):
    """Every pixel of paint in the danger colour's window (the regular's quarrel.py reads the largest piece of these)."""
    px = np.asarray(im)
    lab = TOOL.to_lab(px[..., :3].astype(float))
    d = np.min(np.stack([np.linalg.norm(lab - c, axis=-1) for c in TOOL.DLAB]), 0)
    return (d < TOOL.DE_WINDOW) & (px[..., 3] > 127)


def field(im):
    """The pixels the measure reads: inside the figure, off its lines, off the crimson."""
    px = np.asarray(im).astype(float)
    solid = px[..., 3] > ALPHA
    ys = np.where(solid.any(1))[0]
    inset = max(1, int(round((ys.max() - ys.min() + 1) * IN)))
    inner = ndimage.binary_erosion(solid, iterations=inset)
    return inner & (lum(px[..., :3]) > LINE) & ~crimson_of(im)


def measure(im, of=None):
    """The measure of a figure on its own field, or on the field of `of` (a toned key is read on the very pixels of its cut key)."""
    px = np.asarray(im).astype(float)[..., :3]
    m = field(of if of is not None else im)
    lab = to_lab(px[m])
    r, g, b = px[m].mean(0)
    return {'pixels': int(m.sum()), 'rgb': [round(float(v), 1) for v in (r, g, b)], 'luminance': round(float(lum(px[m]).mean()), 1),
            'L': round(float(lab[:, 0].mean()), 1), 'chroma': round(float(np.hypot(lab[:, 1], lab[:, 2]).mean()), 1)}


def pooled(ms):
    n = sum(m['pixels'] for m in ms)
    return {'pixels': n} | {f: round(sum(m[f] * m['pixels'] for m in ms) / n, 1) for f in ('luminance', 'L', 'chroma')} | \
           {'rgb': [round(sum(m['rgb'][i] * m['pixels'] for m in ms) / n, 1) for i in range(3)]}


def toned(im, power, gain):
    """The key set toward the approved form: L* by the power `power`, the chroma times `gain`; the crimson and the alpha as cut. With it: the pixels held as cut so that no new crimson is made."""
    px = np.asarray(im).astype(float)
    lab = to_lab(px[..., :3])
    lab[..., 0] = 100 * (np.clip(lab[..., 0], 0, 100) / 100) ** power
    lab[..., 1:] *= gain
    out = px.copy()
    out[..., :3] = to_rgb(lab)
    keep = crimson_of(im) | (px[..., 3] == 0)
    out[keep] = px[keep]
    # the tone makes no new crimson: a pixel of paint outside the quarrel that the two figures would bring into
    # the danger colour's window, and that did not stand in it as cut, stays as cut
    first = Image.fromarray(np.round(out).astype(np.uint8), 'RGBA')
    held = danger(first) & ~keep & ~danger(im)
    out[held] = px[held]
    return Image.fromarray(np.round(out).astype(np.uint8), 'RGBA'), int(held.sum())


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def main():
    step = json.load(open(os.path.join(HERE, 'tone.json')))
    power, gain = step['power'], step['gain']
    keys = sorted(json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys'])
    record_path = os.path.join(HERE, 'toned.json')
    if os.path.exists(record_path):
        was = json.load(open(record_path))['keys']
        again = [k for k in keys if k in was and was[k]['toned'] == sha(os.path.join(HERE, 'keys', k + '.png'))]
        if again:
            sys.exit(f'tone.py: {len(again)} key(s) of keys/ are toned already ({again[0]} ...): it tones keys as cut, by make.py')
    record, cut_m, tone_m, red_kept, red_new, held_all = {}, [], [], 0, 0, 0
    for k in keys:
        path = os.path.join(HERE, 'keys', k + '.png')
        cut = Image.open(path).convert('RGBA')
        out, held = toned(cut, power, gain)
        held_all += held
        a, b = np.asarray(cut), np.asarray(out)
        red = crimson_of(cut)
        if not np.array_equal(a[..., 3], b[..., 3]):
            sys.exit(f'tone.py: {k}: the alpha moved')
        if not np.array_equal(a[red], b[red]):
            sys.exit(f'tone.py: {k}: the crimson moved')
        new = danger(out) & ~red & ~danger(cut)
        if new.any():
            sys.exit(f'tone.py: {k}: {int(new.sum())} px of paint outside the quarrel stand in the danger colour\'s window toned and did not as cut')
        if np.array_equal(a, b):
            sys.exit(f'tone.py: {k}: toned and cut are one picture')
        cut_m.append(measure(cut))
        tone_m.append(measure(out, cut))
        red_kept += int((red & (a[..., 3] > 0)).sum())
        red_new += int(new.sum())
        was = sha(path)
        out.save(path)
        record[k] = {'cut': was, 'toned': sha(path)}
    with open(record_path, 'w') as f:
        json.dump({'note': 'Written by tone.py at each make: the figures of tone.json and, key by key, the sha256 of the key as cut and as toned. '
                           '`measure`: the pooled measure of the paint of all keys as cut and as toned (tone.py, THE MEASURE; the edge frames are not in it). '
                           '`crimsonKeptPx`: the pixels of paint left as cut (the quarrel with its dark edge); `heldAsCutPx`: paint outside it left as cut because the two figures would have brought it into the danger colour\'s window; `dangerNewPx`: paint outside the quarrel that stands in that window toned and did not as cut (the script stops on one).',
                   'toward': step['toward'], 'power': power, 'gain': gain,
                   'measure': {'cut': pooled(cut_m), 'toned': pooled(tone_m)}, 'crimsonKeptPx': red_kept, 'heldAsCutPx': held_all, 'dangerNewPx': red_new,
                   'keys': record}, f, indent=1)
        f.write('\n')
    c, t = pooled(cut_m), pooled(tone_m)
    print(f'tone.py: {len(keys)} keys toned toward {step["toward"]} (L* power {power}, chroma times {gain}): L* {c["L"]} to {t["L"]}, chroma {c["chroma"]} to {t["chroma"]}, '
          f'luminance {c["luminance"]} to {t["luminance"]}; {red_kept} px of crimson and its edge left as cut; {held_all} px outside it held as cut (they would have entered the danger colour\'s window); {red_new} new px in that window')


if __name__ == '__main__':
    main()
