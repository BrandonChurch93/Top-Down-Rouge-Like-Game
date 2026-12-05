#!/usr/bin/env python3
"""THE REGULAR'S KEYS AGAINST ITS APPROVED PICTURE, measured as the elite's keys are against theirs: a measure
alone; it writes no key and changes nothing of the regular's folder (which is its painter's, read here only).

The lead's word of Dec 5, 2026, 8:24 AM MT: "measure the REGULARS keys against his approved picture the same
way and give me the two figures; no change to the regular without my word."

Run: python3 assets-src/<the regular's part>-elite/regular-measure.py

THE MEASURE is tone.py's own (the paint inside the figure, off its lines, off the quarrel's crimson): the
approved cut of the regular (passed-in/EN1-4-cut.png of its folder, trimmed) and each of its keys with its edge
frame over it, as the painter lays it. THE TWO FIGURES are found as the elite's were (tone-proof.py): the power
of L* and the gain of the chroma that would bring the pooled means of all its keys to the approved cut's. They
are a picture's own figures, no number of the game. Written to proof/regular-measures.json of this folder.
"""
import importlib.util, json, os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
REG = HERE[:-len('-elite')]
spec = importlib.util.spec_from_file_location('tone', os.path.join(HERE, 'tone.py'))
T = importlib.util.module_from_spec(spec)
spec.loader.exec_module(T)


def trim(im):
    return im.crop(im.getchannel('A').point(lambda v: 255 if v > 0 else 0).getbbox())


def key(k):
    a = Image.open(os.path.join(REG, 'keys', k + '.png')).convert('RGBA')
    e = os.path.join(REG, 'edge', k + '.png')
    return Image.alpha_composite(a, Image.open(e).convert('RGBA')) if os.path.exists(e) else a


def main():
    approved = trim(Image.open(os.path.join(REG, 'passed-in', 'EN1-4-cut.png')).convert('RGBA'))
    want = T.measure(approved)
    keys = sorted(json.load(open(os.path.join(REG, 'keys', 'index.json')))['keys'])
    cut = {k: trim(key(k)) for k in keys}
    each = {k: T.measure(im) for k, im in cut.items()}
    pooled = np.concatenate([T.to_lab(np.asarray(im).astype(float)[..., :3][T.field(im)]) for im in cut.values()])
    lo, hi = 0.2, 3.0
    for _ in range(60):
        g = (lo + hi) / 2
        if (100 * (np.clip(pooled[:, 0], 0, 100) / 100) ** g).mean() > want['L']:
            lo = g
        else:
            hi = g
    power = round((lo + hi) / 2, 4)
    gain = round(want['chroma'] / float(np.hypot(pooled[:, 1], pooled[:, 2]).mean()), 4)
    out = {'note': 'MEASURED by regular-measure.py: the regular\'s keys against its approved cut, by tone.py\'s measure. `power` and `gain`: the two figures that WOULD bring the pooled means of its keys to the approved cut\'s (L* to that power, chroma times that gain). Nothing of the regular is changed.',
           'approved': {'name': 'EN1-4', 'file': os.path.relpath(os.path.join(REG, 'passed-in', 'EN1-4-cut.png'), os.path.dirname(os.path.dirname(HERE)))} | want,
           'keys': T.pooled(list(each.values())), 'power': power, 'gain': gain,
           'range': {f: [min(m[f] for m in each.values()), max(m[f] for m in each.values())] for f in ('luminance', 'L', 'chroma')},
           'each': each}
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    json.dump(out, open(os.path.join(HERE, 'proof', 'regular-measures.json'), 'w'), indent=1)
    print(json.dumps({k: out[k] for k in ('approved', 'keys', 'power', 'gain', 'range')}))


main()
