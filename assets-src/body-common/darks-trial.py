#!/usr/bin/env python3
"""A TRIAL OF A BODY'S DARKS LIFTED, for one sheet and nothing built (the lead's row of Dec 6, 2026, 5:20 PM MT, on the
sheet of the tougher form in the real level: "one sheet of a cure, the darks of the tougher form lifted at two
strengths beside today, on the palest and the darkest floor of land 1").

  python3 assets-src/body-common/darks-trial.py --part <a body's folder> --share <0 to 1> --out out/work/bodies/<name>
                                                [--toward <another body's folder>]

THE LIFT, a PICK of this script (no line of the plan names a lift; the plan's two gates of the tougher tier,
game-plan/ENEMIES-rosters.md, `Tougher tier from level 6`, are measured on what it makes, by darks-proof.py): on each
key's own paint the lightness (CIE L*, D65) of every pixel DARKER THAN THE KEY'S OWN MIDDLE (the median L* of its
paint, each pixel weighed by its coverage) is moved toward that middle by `share` of the way; its hue and its
chroma (a*, b*) stay, and a pixel as light as the middle or lighter is not touched. So the darkest folds rise the
most, the middle tones and the lights stay where they are, and the order of the tones never turns round.
WITH --toward <part> THE MIDDLE IS ANOTHER BODY'S: the median L* of that part's key of the same name (a tougher form
lifted toward its plain form's middle tone: the first trial, toward the key's own middle, changed too little to be
seen, MEASURED by darks-proof.py and kept in proof/darks-own-middle.json).
THE DARK EDGE IS NOT LIFTED (the dark outline is the choice of Brandon and stays): the key is lifted without its
edge and its edge is laid over it anew, as bake.py lays it.

WHAT IS WRITTEN: a copy of assets-src/ under out/ (every entry a link but the files named below), for the sheets' own
packer (pipeline/art/pack.mjs --src), in which the part's baked keys (part.json, "of": [key, edge]) are the lifted
key under its edge; and beside it `<out>-keys/<key>.png`, the lifted keys with no edge, for the plan's gates.
The part must be baked. Nothing under assets-src/, public/ or src/ is written. Facts to <out>.json.
"""
import importlib.util, json, os, shutil, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(HERE)
ROOT = os.path.dirname(SRC)


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


# sRGB (IEC 61966-2-1) to CIE L*a*b* under D65 and back: the standard's own figures, none of the game's.
M = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
WHITE = M.sum(axis=1)
E, K = 216 / 24389, 24389 / 27


def to_lab(rgb):
    c = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    t = (c @ M.T) / WHITE
    f = np.where(t > E, np.cbrt(t), (K * t + 16) / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], axis=-1)


def to_rgb(lab):
    fy = (lab[..., 0] + 16) / 116
    f = np.stack([fy + lab[..., 1] / 500, fy, fy - lab[..., 2] / 200], axis=-1)
    t = np.where(f ** 3 > E, f ** 3, (116 * f - 16) / K)
    c = np.clip((t * WHITE) @ np.linalg.inv(M).T, 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)


def middle(l, weight):
    """The median of `l`, each pixel weighed by its coverage."""
    order = np.argsort(l)
    cum = np.cumsum(weight[order])
    return float(l[order][np.searchsorted(cum, cum[-1] / 2)])


def middle_of(key):
    """The middle lightness of a key's paint."""
    px = np.asarray(key.convert('RGBA'), float) / 255
    on = px[..., 3] > 0
    return middle(to_lab(px[..., :3])[..., 0][on], px[..., 3][on])


def lifted(key, share, mid=None):
    """(the key with its darks lifted, the middle L* they are lifted toward, the mean L* of its paint before and after)."""
    px = np.asarray(key.convert('RGBA'), float) / 255
    alpha = px[..., 3]
    on = alpha > 0
    lab = to_lab(px[..., :3])
    l = lab[..., 0]
    if mid is None:
        mid = middle(l[on], alpha[on])
    new = lab.copy()
    new[..., 0] = np.where(on & (l < mid), l + share * (mid - l), l)
    out = px.copy()
    out[..., :3] = np.where(on[..., None], to_rgb(new), px[..., :3])
    mean = lambda x: float((x[on] * alpha[on]).sum() / alpha[on].sum())
    back = to_lab(np.rint(out[..., :3] * 255) / 255)[..., 0]
    return Image.fromarray(np.rint(out * 255).astype(np.uint8), 'RGBA'), mid, mean(l), mean(back)


def main():
    arg = lambda name: sys.argv[sys.argv.index(name) + 1] if name in sys.argv else None
    name, share, to, toward = arg('--part'), arg('--share'), arg('--out'), arg('--toward')
    if not (name and share and to):
        sys.exit('darks-trial: --part <a body\'s folder> --share <0 to 1> --out out/... are needed')
    share = float(share)
    out = os.path.join(ROOT, to)
    if not os.path.abspath(out).startswith(os.path.join(ROOT, 'out') + os.sep):
        sys.exit('darks-trial: it writes under out/ alone')
    if not 0 < share <= 1:
        sys.exit('darks-trial: --share is over 0 and at most 1')
    bake = module('bake', 'bake.py')
    folder = os.path.join(SRC, name)
    part = json.load(open(os.path.join(folder, 'part.json')))
    if part.get(bake.WORD) != bake.BAKED:
        sys.exit(f'darks-trial: {name} is not baked (part.json, "{bake.WORD}")')
    made = {f['file']: f['of'] for f in part['frames'] if 'of' in f}
    if not made:
        sys.exit(f'darks-trial: {name} holds no baked key')
    for d in (out, out + '-keys'):
        shutil.rmtree(d, ignore_errors=True)
        os.makedirs(d)
    for entry in sorted(os.listdir(SRC)):
        there = os.path.join(SRC, entry)
        if entry == name:
            continue
        if not os.path.isdir(there):
            os.symlink(there, os.path.join(out, entry))
            continue
        os.makedirs(os.path.join(out, entry))   # the packer reads folders, not links to folders
        for e in sorted(os.listdir(there)):
            os.symlink(os.path.join(there, e), os.path.join(out, entry, e))
    own = set()
    for file in made:
        d = os.path.dirname(file)
        while d:
            own.add(d)
            d = os.path.dirname(d)
    os.makedirs(os.path.join(out, name))

    def link(rel):
        for entry in sorted(os.listdir(os.path.join(folder, rel))):
            r = os.path.join(rel, entry) if rel else entry
            if r in own:
                os.makedirs(os.path.join(out, name, r))
                link(r)
            elif r not in made:
                os.symlink(os.path.join(folder, r), os.path.join(out, name, r))
    link('')
    facts = {'made_by': 'assets-src/body-common/darks-trial.py', 'part': name, 'share': share, 'toward': toward or 'the key\'s own middle', 'keys': {}}
    for file, (key, edge) in sorted(made.items()):
        k, e = Image.open(os.path.join(folder, key)).convert('RGBA'), Image.open(os.path.join(folder, edge)).convert('RGBA')
        other = os.path.join(SRC, toward, key) if toward else None
        if other and not os.path.isfile(other):
            sys.exit(f'{toward}: holds no key {key}: the lift has no middle to go toward')
        up, mid, before, after = lifted(k, share, middle_of(Image.open(other)) if other else None)
        if not after > before:
            sys.exit(f'{name}: {key}: the mean lightness went from {before:.2f} to {after:.2f}: nothing was lifted')
        bake.over(e, up).save(os.path.join(out, name, file))
        up.save(os.path.join(out + '-keys', os.path.basename(key)))
        facts['keys'][os.path.basename(key)[:-4]] = {'middleL': round(mid, 2), 'meanLBefore': round(before, 2), 'meanLAfter': round(after, 2)}
    means = [(v['meanLBefore'], v['meanLAfter']) for v in facts['keys'].values()]
    facts['meanLBefore'], facts['meanLAfter'] = round(float(np.mean([m[0] for m in means])), 2), round(float(np.mean([m[1] for m in means])), 2)
    json.dump(facts, open(out + '.json', 'w'), indent=1)
    print(f"{name}: {len(made)} keys, the darks lifted by {share} of the way to each key's middle: the paint's mean L* {facts['meanLBefore']} to {facts['meanLAfter']}")


if __name__ == '__main__':
    main()
