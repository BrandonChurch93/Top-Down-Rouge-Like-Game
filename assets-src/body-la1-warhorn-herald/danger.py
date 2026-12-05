#!/usr/bin/env python3
"""NO DANGER COLOUR ON THE HERALD, measured on every key at its final cut size.

  python3 assets-src/body-la1-warhorn-herald/danger.py      after cut-keys.py, before derive.py

The colour sentence is LR255's (`no magenta, pink, rose or crimson anywhere on the figure`); the measure is the
plan's own (research/round6/tools/danger_check.py, read out of the tree by git; its window, its line of 0.10
percent of the body). WHAT IT CHANGES, and nothing else: a key over the line has those pixels moved out of the
window by the tool's own `recolour` (its clause b: lightness kept). It stops with 1 where a key fails after that.
keys/danger.json holds every measure, before and after.
"""
import importlib.util, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('look_sheet', os.path.join(HERE, 'look-sheet.py'))
LS = importlib.util.module_from_spec(spec); spec.loader.exec_module(LS)


def main():
    tool = LS.danger_tool()
    names = [n for ns in json.load(open(os.path.join(HERE, 'keys.json')))['sheets'].values() for n in ns if n not in ('cal', 'unused')]
    out, bad = {'linePct': tool.MAX_PCT, 'keys': {}}, 0
    for name in names:
        path = os.path.join(HERE, 'keys', name + '.png')
        im = Image.open(path).convert('RGBA')
        before = LS.danger_of(tool, im, False)
        did = []
        if before['share'] > tool.MAX_PCT:
            im = Image.fromarray(tool.recolour(np.asarray(im).astype(float), []).astype(np.uint8), 'RGBA')
            im.save(path, optimize=True)
            did.append(f'{before["outside"]} px moved out of the window by the tool\'s recolour')
        after = LS.danger_of(tool, im, False)
        ok = after['share'] <= tool.MAX_PCT
        bad += not ok
        out['keys'][name] = {'before': {'px': before['outside'], 'share': before['share']}, 'after': {'px': after['outside'], 'share': after['share']}, 'changed': did, 'passes': bool(ok)}
        print(f'{name:11s} {before["outside"]:3d} -> {after["outside"]:3d} px, {after["share"]:.3f} percent  {"PASS" if ok else "FAIL"}  {"; ".join(did)}')
    json.dump(out, open(os.path.join(HERE, 'keys', 'danger.json'), 'w'), indent=1)
    print(f'{len(names)} keys, {bad} fail; the line {tool.MAX_PCT:.2f} percent')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
