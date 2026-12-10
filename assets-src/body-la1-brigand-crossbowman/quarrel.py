#!/usr/bin/env python3
"""THE QUARREL ON EVERY KEY, measured at the key's final cut size, and put back where a take cut it off.

  python3 assets-src/body-la1-brigand-crossbowman/quarrel.py      after cut-keys.py, before derive.py

The lead's ruling (Dec 4, 2026, 9:32 AM MT; the colour sentence is LR255's): the quarrel is crimson exactly as
approved and the only crimson on him. THE TEST, on each key of keys/ at its cut size, by the plan's own measure
(research/round6/tools/danger_check.py, read out of the tree by git; its window, its line of 0.10 percent):
  a key that carries the quarrel (keys.json, quarrel.on): in the quarrel's box at least HALF of the approved
      figure's count of the danger colour; outside the box at most the tool's line of the body;
  a key whose bow is empty (quarrel.off): at most the tool's line on the whole figure.
WHAT IT CHANGES, and nothing else (the same ruling: `where a take repainted the quarrel it is put back from the
approved figure by code, no picture drawn again for this fault alone`):
  1. a key named in keys.json, quarrel.putBack (its quarrel's head was cut off by the sheet's edge): the stub of
     the head is cleared from where its crimson begins, and the approved figure's head (its crimson, its dark
     edge) is laid there, the column where the approved head's barbs begin on the column where the stub's begin,
     the quarrel's line on the quarrel's line; where the key holds no stub at all (the edge cut the quarrel
     off before its head) the head is laid where the key's paint ends, on the middle row of its last columns;
  2. a key that carries the danger colour OUTSIDE the box over the tool's line: those pixels are moved out of the
     window by the tool's own `recolour` (its clause b: lightness kept), the box left alone.
It stops with 1 where a key fails the test after that. keys/quarrel.json holds every measure, before and after.
"""
import importlib.util, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('look_sheet', os.path.join(HERE, 'look-sheet.py'))
LS = importlib.util.module_from_spec(spec); spec.loader.exec_module(LS)
EDGE = 3    # px round the crimson that hold its dark edge: cleared with a stub, carried with the approved head
BASE = 4    # the head's first columns, whose middle row is the quarrel's line


def crimson(tool, im):
    """The largest piece of the danger colour on a figure: (its mask, its first column, the middle row of its first columns)."""
    px = np.asarray(im)
    lab = tool.to_lab(px[..., :3].astype(float))
    d = np.min(np.stack([np.linalg.norm(lab - c, axis=-1) for c in tool.DLAB]), 0)
    m = (d < tool.DE_WINDOW) & (px[..., 3] > 127)
    pieces, n = ndimage.label(ndimage.binary_dilation(m, iterations=2))
    if not n:
        return None
    sizes = ndimage.sum(m, pieces, range(1, n + 1))
    m = m & (pieces == int(np.argmax(sizes)) + 1)
    ys, xs = np.where(m)
    cols = m.sum(0)
    x0 = int(np.argmax(cols * 2 >= cols.max()))     # where the head's barbs begin: a take may paint the shaft's end red too
    return m, x0, int(round(ys[(xs >= x0) & (xs < x0 + BASE)].mean()))


def main():
    tool = LS.danger_tool()
    spec_ = json.load(open(os.path.join(HERE, 'keys.json')))
    q = spec_['quarrel']
    approved = LS.trim(Image.open(os.path.join(HERE, 'passed-in', spec_['reference']['key'] + '-cut.png')).convert('RGBA'))   # the approved figure keys.json names: EN1-4 here, EN7-4 in the tougher form's folder (its make.py runs this file)
    base = LS.danger_of(tool, approved, True)
    am, ax, ay = crimson(tool, approved)
    ys, xs = np.where(am)
    head = approved.crop((ax - EDGE, int(ys.min()) - EDGE, approved.width, int(ys.max()) + 1 + EDGE))
    head_line = ay - (int(ys.min()) - EDGE)
    out, bad = {'approved': {'inside': base['inside'], 'outside': base['outside'], 'sharePct': base['share']}, 'linePct': tool.MAX_PCT, 'keys': {}}, 0
    for name in q['on'] + q['off']:
        path = os.path.join(HERE, 'keys', name + '.png')
        im = Image.open(path).convert('RGBA')
        on = name in q['on']
        before = LS.danger_of(tool, im, on)
        did = []
        if name in q['putBack']:
            stub = crimson(tool, im)
            px = np.array(im)
            if stub is None:
                # no stub: the take cut the quarrel off before its head. The head begins where the key's paint ends,
                # on the middle row of its last columns (the shaft's end); nothing is cleared. No key of the regular
                # comes here (each of its three has a stub); the tougher form's arrival-3 does.
                ys, xs = np.where(px[..., 3] > 127)
                x0 = int(xs.max()) + 1
                y0 = int(round(ys[xs > x0 - 1 - BASE].mean()))
                did.append('the head put back from the approved figure at the shaft\'s end (no stub of it on the key)')
            else:
                m, x0, y0 = stub
                ys, xs = np.where(m)
                top = min(int(ys.min()) - EDGE, y0 - head_line)
                px[max(0, top):max(int(ys.max()) + 1 + EDGE, y0 - head_line + head.height), x0 - EDGE:] = 0     # the stub and its dark edge
                did.append('the head put back from the approved figure')
            im = Image.fromarray(px, 'RGBA')
            im.alpha_composite(head, (x0 - EDGE, y0 - head_line))
        mid = LS.danger_of(tool, im, on)
        if mid['share'] > tool.MAX_PCT:
            a = tool.recolour(np.asarray(im).astype(float), [mid['box']] if mid['box'] else [])
            im = Image.fromarray(a.astype(np.uint8), 'RGBA')
            did.append(f'{mid["outside"]} px outside the box moved out of the window by the tool\'s recolour')
        after = LS.danger_of(tool, im, on)
        ok = after['share'] <= tool.MAX_PCT and (not on or after['inside'] * 2 >= base['inside'])
        bad += not ok
        if did:
            im.save(path, optimize=True)
        out['keys'][name] = {'quarrel': 'on' if on else 'off', 'before': {k: before[k] for k in ('inside', 'outside', 'share', 'box')},
                             'after': {k: after[k] for k in ('inside', 'outside', 'share', 'box')}, 'changed': did, 'passes': bool(ok)}
        print(f'{name:11s} {"on " if on else "off"} inside {before["inside"]:3d} -> {after["inside"]:3d}  outside {before["outside"]:3d} -> {after["outside"]:3d} px, {after["share"]:.3f} percent  {"PASS" if ok else "FAIL"}  {"; ".join(did)}')
    json.dump(out, open(os.path.join(HERE, 'keys', 'quarrel.json'), 'w'), indent=1)
    print(f'{len(out["keys"])} keys, {bad} fail; the approved figure: {base["inside"]} px in its box, the line {tool.MAX_PCT:.2f} percent')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
