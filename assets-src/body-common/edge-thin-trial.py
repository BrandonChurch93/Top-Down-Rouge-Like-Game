#!/usr/bin/env python3
"""A TRIAL OF THE DARK EDGE ONE STEP THINNER, for one sheet and nothing built (the lead's row of Dec 6, 2026, 2:14 PM MT:
"THE CROWD READS AS ONE DARK MASS AT THE SIZE OF THE UPRIGHT PHONE: one sheet, as built beside the outline one step
thinner at the scale of the phone alone. The dark outline is the choice of Brandon and stays.").

  python3 assets-src/body-common/edge-thin-trial.py [--out out/work/bodies/thin-src]

THE STEP. The plan's dark edge is `edge_dark_L` wide, `edge_dark_inside_L` of it inside the body's contour and the rest
outside it (src/data/settings.json, read by name; every derive.py of a body lays its edge so). PICK
(game-plan/BALANCE-feel.md l.214, the line every derive.py reads the edge from): ONE STEP THINNER IS THE INSIDE PART
ALONE, the part outside the contour not laid. It is a width the plan names, no number typed here, and at the upright
phone's pixels a L the edge as built is about two pixels and the inside part about one: one pixel thinner, which is the
least a line can be thinned by at that size. The colour and the strength stay.

WHAT IS WRITTEN: a copy of assets-src/ under out/ (every entry a link but the files named below), for the sheets' own
packer (pipeline/art/pack.mjs --src), in which
  - a BAKED part's baked key (part.json, "of": [key, edge]) is its plain key with its edge laid over it only where the
    key itself is: the edge's coverage times the key's;
  - a part whose edge is a frame of its own (a frame `edge-<key>` beside `<key>`) has that edge's coverage times the
    key's in the edge's file.
Only the parts of bodies (assets-src/body-*) are touched: the knight, the props, the walls and the effects stay as they
are. Nothing under assets-src/, public/ or src/ is written. Facts to <out>.json.
"""
import hashlib, importlib.util, json, os, shutil, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(HERE)
ROOT = os.path.dirname(SRC)
EDGE, BODY = 'edge-', 'body-'


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def within(edge, key):
    """`edge` with its coverage times `key`'s: what of the edge lies on the key itself. Both straight-alpha RGBA of one size."""
    e, k = np.asarray(edge, float) / 255, np.asarray(key, float) / 255
    out = e.copy()
    out[..., 3] = e[..., 3] * k[..., 3]
    return Image.fromarray(np.rint(out * 255).astype(np.uint8), 'RGBA')


def whole_part(folder, to):
    """A part as it is: a folder of its own (the packer reads folders, not links to folders), every entry of it a link."""
    os.makedirs(to)
    for entry in sorted(os.listdir(folder)):
        os.symlink(os.path.join(folder, entry), os.path.join(to, entry))


def coverage(im):
    return float((np.asarray(im, float)[..., 3] / 255).sum())


def main():
    out = os.path.join(ROOT, sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else 'out/work/bodies/thin-src')
    if not os.path.abspath(out).startswith(os.path.join(ROOT, 'out') + os.sep):
        sys.exit('edge-thin-trial: it writes under out/ alone')
    bake = module('bake', 'bake.py')
    settings = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))
    value = lambda name: settings[name]['value']
    shutil.rmtree(out, ignore_errors=True)
    os.makedirs(out)
    facts = {'edgeDarkL': value('edge_dark_L'), 'edgeDarkInsideL': value('edge_dark_inside_L'), 'parts': {}}
    whole = thin = 0.0
    for name in sorted(os.listdir(SRC)):
        folder = os.path.join(SRC, name)
        manifest = os.path.join(folder, 'part.json')
        if not os.path.isdir(folder):
            os.symlink(folder, os.path.join(out, name))
            continue
        if not (name.startswith(BODY) and os.path.isfile(manifest)):
            whole_part(folder, os.path.join(out, name))
            continue
        part = json.load(open(manifest))
        by_name = {f['name']: f for f in part['frames']}
        # the files to write anew, each with the key and the edge it is made of and whether the key lies under it
        made = {}
        for f in part['frames']:
            if 'of' in f:
                made[f['file']] = (f['of'][0], f['of'][1], True)
            elif f['name'].startswith(EDGE) and f['name'][len(EDGE):] in by_name:
                made[f['file']] = (by_name[f['name'][len(EDGE):]]['file'], f['file'], False)
        if not made:
            whole_part(folder, os.path.join(out, name))
            continue
        # every other file of the part a link, each folder that holds a file made anew a folder of its own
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
        a = b = 0.0
        for file, (key, edge, under) in sorted(made.items()):
            k, e = Image.open(os.path.join(folder, key)).convert('RGBA'), Image.open(os.path.join(folder, edge)).convert('RGBA')
            if k.size != e.size:
                sys.exit(f'{name}: {key} is {k.size}, {edge} is {e.size}: the two must lie on one canvas')
            t = within(e, k)
            a += coverage(e)
            b += coverage(t)
            (bake.over(t, k) if under else t).save(os.path.join(out, name, file))
        if not (0 < b < a):
            sys.exit(f'{name}: the edge inside the key covers {b:.0f} px of the edge\'s {a:.0f}: nothing was thinned')
        facts['parts'][name] = {'files': len(made), 'baked': part.get(bake.WORD) == bake.BAKED, 'edgeCoverage': round(a, 1), 'insideCoverage': round(b, 1), 'share': round(b / a, 4)}
        whole += a
        thin += b
        print(f"{name}: {len(made)} files, the edge's coverage kept {b / a:.3f}")
    facts['share'] = round(thin / whole, 4)
    facts['made_by'] = 'assets-src/body-common/edge-thin-trial.py'
    facts['sha256'] = hashlib.sha256(open(os.path.abspath(__file__), 'rb').read()).hexdigest()
    json.dump(facts, open(out + '.json', 'w'), indent=1)
    print(f"edge-thin-trial: {len(facts['parts'])} parts of bodies, {sum(p['files'] for p in facts['parts'].values())} files; of the edge's coverage {facts['share']:.3f} is kept (the part inside the contour)")


if __name__ == '__main__':
    main()
