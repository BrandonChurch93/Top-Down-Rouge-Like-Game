#!/usr/bin/env python3
"""THE PLACES OF FLASHES, ONE BY ONE: which blocks of the screen flash with a light and do not without it.

The lead's fb53 (Dec 11, 2026, 7:27 AM MT), (b): "the light lays no flashing place over what the game has
without it, on any stretch measured." The one method (the effects painter's tool, assets-src/fx-flare/
flash_guide.py; the lead's fb48) says of a run how many px of flashing blocks one field holds in the worst
second; it does not say WHICH blocks. This reads the runs the tool reduced (its own folder of blocks) with the
tool's OWN functions (load, coarser, lum, count: nothing of the count is written anew here) and lays the blocks
that are over the guide's three flashes in a second with a light beside those without it:

  python3 tests/world/light/dev/flash-places.py --tool <the tool> --folder <guide-NAME> --window wide \
      --without nolight --with rule28,uptopainting,darkerfield --blocks 60,20 --record <file.json>

--blocks: CSS px, whole multiples of the tool's own block. A place NEW is over three flashes in some second with
the light and in no second without it; a place GONE the other way round. Of each new place at the first block
named the record holds the pictures of its transitions without and with the light, so a reader sees whether the
light laid a flash or moved one of the game's own across the edge of a second.

A probe of this seat around his functions: its figures are STATED until a test holds them, and it is no record
of the method (its name does not begin as the method's records do). No number of the game is here: every term is
the tool's own, read from it by name.
"""
import argparse
import hashlib
import importlib.util
import json
import sys
from pathlib import Path

import numpy as np

a = argparse.ArgumentParser()
a.add_argument('--tool', required=True)
a.add_argument('--folder', required=True)
a.add_argument('--window', default='wide')
a.add_argument('--without', default='nolight')
a.add_argument('--with', dest='lit', required=True)
a.add_argument('--blocks', default='60')
a.add_argument('--record', required=True)
a.add_argument('--rev', default=None, help='the rev of the tool, where the caller read it')
a = a.parse_args()

tool = Path(a.tool).resolve()
spec = importlib.util.spec_from_file_location('flash_guide', tool)
fg = importlib.util.module_from_spec(spec)
spec.loader.exec_module(fg)
folder = Path(a.folder).resolve()
per_s = fg.hz()
blocks = [int(b) for b in a.blocks.split(',')]
for b in blocks:
    if b % fg.BLOCK_CSS:
        sys.exit(f'flash places: a block of {b} CSS px is no whole multiple of the tool\'s {fg.BLOCK_CSS}')
words = [a.without] + a.lit.split(',')


def counted(word, k):
    facts, S, w = fg.load(folder, word, a.window)
    scale, block = w['scale'], facts['blockPx']
    fw, fh = fg.FIELD_CSS[0] * scale, fg.FIELD_CSS[1] * scale
    safe = round(fw * fh * fg.QUARTER)
    got = fg.count(fg.lum(fg.coarser(S, k)) if k > 1 else fg.lum(S), per_s, block * k, fw, fh, safe, scale)
    return facts, got, scale


def pictures(tr):
    return [('+' if tr[i] > 0 else '-') + str(int(i)) for i in np.nonzero(tr)[0]]


record = {
    'line': fg.LINE,
    'what': 'the blocks of the screen over the guide\'s flashes in a second, with a light and without it, block by block; a probe of the '
            'floors\' seat around the one method\'s own functions, STATED until a test holds it; no record of the method',
    'tool': {'file': 'assets-src/fx-flare/flash_guide.py', 'rev': a.rev, 'sha256': hashlib.sha256(tool.read_bytes()).hexdigest()},
    'folder': folder.name, 'window': a.window, 'without': a.without,
    'terms': {'flashesInASecondOver': fg.OVER, 'changeOfRelativeLuminance': fg.CHANGE, 'theDarkerStateBelow': fg.DARKER_BELOW,
              'fieldCssPx': list(fg.FIELD_CSS), 'shareOfTheField': fg.QUARTER, 'toolsBlockCssPx': fg.BLOCK_CSS, 'stepsInASecond': per_s},
    'atBlocks': {},
}
for n, css in enumerate(blocks):
    k = css // fg.BLOCK_CSS
    facts, base, scale = counted(a.without, k)
    record.setdefault('shareOfTheTick', fg.share_of(facts))
    record.setdefault('pictures', facts['pictures'])
    b_any = base['over'].any(0)
    here = {'without': {'places': int(b_any.sum()), 'withinOneField_px': base['pxOverInOneSecondInOneField'], 'mostFlashes': base['mostFlashes']}, 'with': {}}
    for word in words[1:]:
        _, got, _ = counted(word, k)
        l_any = got['over'].any(0)
        new, gone = l_any & ~b_any, b_any & ~l_any
        said = {'places': int(l_any.sum()), 'new': int(new.sum()), 'gone': int(gone.sum()),
                'mostNewInOneAndTheSameSecond': int((got['over'] & ~base['over']).sum((1, 2)).max()),
                'withinOneField_px': got['pxOverInOneSecondInOneField'], 'mostFlashes': got['mostFlashes']}
        if n == 0:
            said['theNewPlaces'] = [{
                'row': int(r), 'col': int(c), 'cssPxOfItsCorner': [int(c) * css, int(r) * css],
                'mostFlashesInASecond': {'without': int(base['flashes'][:, r, c].max()), 'with': int(got['flashes'][:, r, c].max())},
                'transitionsAtPictures': {'without': pictures(base['tr'][:, r, c]), 'with': pictures(got['tr'][:, r, c])},
            } for r, c in np.argwhere(new)]
            said['theGonePlaces'] = [{'row': int(r), 'col': int(c),
                                      'mostFlashesInASecond': {'without': int(base['flashes'][:, r, c].max()), 'with': int(got['flashes'][:, r, c].max())}}
                                     for r, c in np.argwhere(gone)]
        here['with'][word] = said
        print(f'{folder.name} {css} css px {word}: places {said["places"]} (without {here["without"]["places"]}), new {said["new"]}, gone {said["gone"]}, '
              f'most new in one and the same second {said["mostNewInOneAndTheSameSecond"]}, within one field {said["withinOneField_px"]} px '
              f'(without {here["without"]["withinOneField_px"]})')
    record['atBlocks'][f'{css} css px'] = here
out = Path(a.record)
if out.exists():
    sys.exit(f'flash places: {out} stands; this writes over no record')
out.write_text(json.dumps(record, indent=1) + '\n')
print(f'wrote {out}')
