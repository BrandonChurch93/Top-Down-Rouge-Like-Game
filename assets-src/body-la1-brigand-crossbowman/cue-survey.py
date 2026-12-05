#!/usr/bin/env python3
"""WHERE ELSE A CRIMSON OF THE DANGER'S COLOUR LIES UNDER THE DARK EDGE (the lead's ruling of Dec 4, 2026, 9:45 PM
MT: "Where another body shows a crimson cue eaten the same way, name it to me; do not switch it on unasked").

  python3 assets-src/body-la1-brigand-crossbowman/cue-survey.py     from the repo's root; READS, writes one file

It reads every folder of assets-src/ that holds keys/ and edge/ with frames of one name (the bodies, the giants,
the lords, the knight and his horse: whatever is checked out) and changes nothing in them. On each key, at the
key's own cut size: the pixels of the plan's danger colour on the paint (research/round6/tools/danger_check.py,
its window, read out of the tree by git; alpha over 127; NOT the wider red of keys.json's `dangerCue.red`, which
outside a cue's own box is also leather, wood and skin: tried Dec 4, 2026, it named pieces of 100 to 800 px that
are no cue), the largest piece of them that hangs together (as
look-sheet.py's `danger_of` finds the quarrel), and how many of that piece lie under an inked pixel of the key's
edge frame. A folder is NAMED where on some key the largest piece holds at least PIECE_MIN px and at least
EATEN_MIN of it lies under the edge. Whether such a piece is a danger's cue is not this script's to say: it names
the folder, the key and the numbers, and the lead rules. Writes proof/cue-survey.json.
"""
import importlib.util, json, os
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
spec = importlib.util.spec_from_file_location('look_sheet', os.path.join(HERE, 'look-sheet.py'))
LS = importlib.util.module_from_spec(spec); spec.loader.exec_module(LS)
PIECE_MIN = 40       # px of the key: a piece smaller than this is a fleck, not a cue an eye is asked to read
EATEN_MIN = 0.25     # the share of the piece under the edge's ink from which the folder is named


def main():
    tool = LS.danger_tool()
    out = {}
    for folder in sorted(os.listdir(os.path.join(ROOT, 'assets-src'))):
        kd, ed = (os.path.join(ROOT, 'assets-src', folder, sub) for sub in ('keys', 'edge'))
        if not (os.path.isdir(kd) and os.path.isdir(ed)):
            continue
        rows = {}
        for n in sorted(os.listdir(kd)):
            if not n.endswith('.png') or not os.path.exists(os.path.join(ed, n)):
                continue
            k = np.asarray(Image.open(os.path.join(kd, n)).convert('RGBA'))
            e = np.asarray(Image.open(os.path.join(ed, n)).convert('RGBA'))
            if k.shape != e.shape:
                continue
            lab = tool.to_lab(k[..., :3].astype(float))
            d = np.min(np.stack([np.linalg.norm(lab - c, axis=-1) for c in tool.DLAB]), 0)
            m = (d < tool.DE_WINDOW) & (k[..., 3] > 127)
            if not m.any():
                continue
            pieces, count = ndimage.label(ndimage.binary_dilation(m, iterations=2))
            sizes = ndimage.sum(m, pieces, range(1, count + 1))
            piece = m & (pieces == int(np.argmax(sizes)) + 1)
            ys, xs = np.where(piece)
            rows[n[:-4]] = {'dangerPx': int(m.sum()), 'largestPiecePx': int(piece.sum()), 'ofItUnderTheEdgePx': int((piece & (e[..., 3] > 0)).sum()),
                            'box': [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]}
        if not rows:
            continue
        named = {n: r for n, r in rows.items() if r['largestPiecePx'] >= PIECE_MIN and r['ofItUnderTheEdgePx'] >= EATEN_MIN * r['largestPiecePx']}
        worst = max(rows.items(), key=lambda kv: kv[1]['ofItUnderTheEdgePx'] / max(1, kv[1]['largestPiecePx']) if kv[1]['largestPiecePx'] >= PIECE_MIN else -1)
        out[folder] = {'keysWithTheColour': len(rows), 'keysNamed': len(named), 'worstKey': worst[0], **worst[1], 'named': named}
        print(f'{folder:44s} {len(rows):3d} keys with the colour, {len(named):3d} named; the worst {worst[0]}: piece {worst[1]["largestPiecePx"]} px, {worst[1]["ofItUnderTheEdgePx"]} under the edge')
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    with open(os.path.join(HERE, 'proof', 'cue-survey.json'), 'w') as f:
        json.dump({'made_by': 'cue-survey.py', 'pieceMinPx': PIECE_MIN, 'eatenMinShare': EATEN_MIN, 'folders': out}, f, indent=1)
        f.write('\n')
    print(f'{sum(1 for v in out.values() if v["keysNamed"])} folders named of {len(out)} that hold the colour')


if __name__ == '__main__':
    main()
