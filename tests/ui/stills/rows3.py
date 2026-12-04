#!/usr/bin/env python3
"""The row a word's letters stand on in the page's still, beside the row they stand on in the record's proof.

The lead's mail of Dec 4, 2026, 5:09 AM MT, (b): the words 1 or 2 px off the proof's row (O640) are measured
again "by a check that is IN the tree". This is the measure of Dec 3, 2026, 9:10 PM MT (work/reports/
screens_helper_3.md, THE HUD'S 3 PX), brought into the tree as it was: a count, not a gate. It builds no
tolerance and fails nothing; it prints what it finds.

Run (the stills first; the proofs are read out of git into a folder outside the tree, nothing of research/ is
checked out):

    npm run build
    STILL_MOMENT=hud_wave node tests/ui/stills/screens3.mjs hud          # and so for each screen asked below
    python3 tests/ui/stills/rows3.py                                      # the four screens of the first measure
    python3 tests/ui/stills/rows3.py found_banner:found_banner hud:hud_wave   # or any <screen>:<moment>
    python3 tests/ui/stills/rows3.py --spacing                            # the letter spacing, see below

For each word of the carried layout (an element with a style, a size and a box) the middle of its box is cut
out of both pictures with some rows over and under it. A row's mark is the sum of its sideways steps of tone
(a letter's stems; a plate's rim and a soft shadow lie along the row and do not move it). The still's cut is
slid up and down against the proof's, and the slide with the least squared difference is the word's. A word
whose best slide is still unlike the proof (other letters stand there, or none) is counted as no match and not
as a word. A proof and a still are paired by their size, so no window is named here; a pixel of a point is the
picture's width over the layout's.

--spacing (the same mail, (c): the letter spacing against the proof's CSS). The record writes a style's
`tracking_em` as `letter-spacing` in em (compose.py l.943), the painter as px = tracking x the size in px
(src/ui/paint.ts `layingOf`). Here a word's cut is halved at its middle; each half of the still is slid sideways
against the proof's by its columns' marks (the sums of the steps of tone down a column), and the right half's
slide less the left's is how much wider (+) or narrower (-) the still sets the word's letters between its two
halves: with a spacing other than the proof's that grows with the letters between. The words of a style with
no tracking are counted beside the tracked ones: they tell what the measure reads where no spacing is drawn.

Needs: pip install pillow numpy. No number of the game is typed here: the numbers below are the measure's own.
"""
import collections, io, json, os, subprocess, sys

import numpy as np
from PIL import Image

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
STILLS = os.path.join(REPO, 'out', 'work', 'stills', 'screens-3')
RECORD = 'origin/main:research/round7/compose/gallery'
FIRST = ('hud:hud_wave', 'resume_panel:panel', 'level_up:hand_standard', 'codex_bestiary:entry')   # the four of Dec 3, 9:10 PM MT

# The measure's own numbers (none is the game's).
INSET = 0.12        # the share of a box's width left out at each side (a neighbour's edge)
OVER = 8            # rows taken over and under the box
STEP = 40           # a sideways step of tone under this is not a letter's
INK = 2000          # a cut whose marks sum to less holds no letters in the proof
REACH = 5           # the slides tried: this many rows up and down
UNLIKE = 0.35       # the best slide's squared difference over the proof's own squares: over this, no match


def grey(picture):
    return np.asarray(picture.convert('L')).astype(float)


def proof_of(screen, moment, family):
    got = subprocess.run(['git', '-C', REPO, 'show', f'{RECORD}/{screen}/{moment}_{family}.webp'], capture_output=True)
    return Image.open(io.BytesIO(got.stdout)) if got.returncode == 0 else None


def words_of(layout):
    out = []

    def walk(elements, ox, oy):
        for e in elements:
            b = e.get('box') or [0, 0, 0, 0]
            x, y = ox + b[0], oy + b[1]
            if 'style' in e and 'size' in e and b[2] > 0 and b[3] > 0:
                out.append((e['name'], x, y, b[2], b[3], e['size']))
            walk(e.get('children', []), x, y)

    walk(layout['elements'], 0, 0)
    return out


def tracked(layout):
    """The words of a layout and each one's tracking in em: the element's own, else its style's (src/data/ui/styles.json)."""
    styles = json.load(open(os.path.join(REPO, 'src', 'data', 'ui', 'styles.json'), encoding='utf-8'))['styles']
    out = {}

    def walk(elements):
        for e in elements:
            if 'style' in e:
                out[e['name']] = e.get('tracking_em', (styles.get(e['style']) or {}).get('tracking_em', 0)) or 0
            walk(e.get('children', []))

    walk(layout['elements'])
    return out


def spacing(proof, still, layout):
    """For each word: (name, size, tracking in em, the right half's slide less the left's, px)."""
    P, S = grey(proof), grey(still)
    k = P.shape[1] / max((e.get('box') or [0, 0, 0, 0])[2] for e in layout['elements'])
    em = tracked(layout)
    out = []
    for name, x, y, w, h, size in words_of(layout):
        x0, x1, y0, y1 = int((x + w * INSET) * k), int((x + w * (1 - INSET)) * k), int(y * k), int((y + h) * k)
        mid = (x0 + x1) // 2
        if y0 < 0 or y1 > P.shape[0] or x0 < REACH or x1 > P.shape[1] - REACH or mid - x0 < 6:
            continue

        def slide(a, b):
            def marks(A, s):
                steps = np.abs(np.diff(A[y0:y1, a + s:b + s], axis=0))
                steps[steps < STEP] = 0
                return steps.sum(axis=0)

            told = marks(P, 0)
            if told.sum() < INK:
                return None
            errs = {s: float(((told - marks(S, s)) ** 2).sum()) for s in range(-REACH, REACH + 1)}
            best = min(errs, key=errs.get)
            return None if errs[best] > UNLIKE * float((told ** 2).sum()) else best

        left, right = slide(x0, mid), slide(mid, x1)
        if left is not None and right is not None:
            out.append((name, size, em.get(name, 0), right - left))
    return k, out


def measure(proof, still, layout):
    P, S = grey(proof), grey(still)
    wide = max((e.get('box') or [0, 0, 0, 0])[2] for e in layout['elements'])
    k = P.shape[1] / wide
    slides, off, unlike = collections.Counter(), [], 0
    for name, x, y, w, h, size in words_of(layout):
        x0, x1, y0, y1 = int((x + w * INSET) * k), int((x + w * (1 - INSET)) * k), int(y * k) - OVER, int((y + h) * k) + OVER
        if y0 < OVER or y1 > P.shape[0] - OVER or x1 - x0 < 6:
            continue

        def marks(A, s):
            steps = np.abs(np.diff(A[y0 + s:y1 + s, x0:x1], axis=1))
            steps[steps < STEP] = 0
            return steps.sum(axis=1)

        told = marks(P, 0)
        if told.sum() < INK:
            continue
        errs = {s: float(((told - marks(S, s)) ** 2).sum()) for s in range(-REACH, REACH + 1)}
        best = min(errs, key=errs.get)
        if errs[best] > UNLIKE * float((told ** 2).sum()):
            unlike += 1
            continue
        slides[best] += 1
        if best != 0:
            off.append((name, size, best))
    return k, slides, off, unlike


def main(asked, spaced=False):
    words = on = lost = 0
    wide = {True: collections.Counter(), False: collections.Counter()}
    for pair in asked:
        screen, moment = pair.split(':')
        folder = os.path.join(REPO, 'src', 'ui', 'layouts', screen)
        stills = {}
        for f in sorted(os.listdir(os.path.join(STILLS, screen))) if os.path.isdir(os.path.join(STILLS, screen)) else []:
            window = f[len(moment) + 1:-len('.png')]
            if f.startswith(moment + '_') and f.endswith('.png') and '_' not in window:
                stills[Image.open(os.path.join(STILLS, screen, f)).size] = f
        for f in sorted(os.listdir(folder)):
            family = f[len(moment) + 1:-len('.json')]
            layout = json.load(open(os.path.join(folder, f), encoding='utf-8')) if f.startswith(moment + '_') and f.endswith('.json') else None
            if layout is None or layout.get('shape') != family:
                continue
            proof = proof_of(screen, moment, family)
            if proof is None:
                print(f'rows3: {screen} {moment} {family}: NO PROOF in the record')
                continue
            if proof.size not in stills:
                print(f'rows3: {screen} {moment} {family}: NO STILL of the proof\'s size {proof.size[0]} x {proof.size[1]} (make it: STILL_MOMENT={moment} node tests/ui/stills/screens3.mjs {screen})')
                continue
            if spaced:
                k, rows = spacing(proof, Image.open(os.path.join(STILLS, screen, stills[proof.size])), layout)
                for name, size, em, d in rows:
                    wide[em != 0][d] += 1
                told = [r for r in rows if r[2] != 0]
                print(f'rows3: spacing: {screen} {moment} {family} ({k:g} px a point): tracked words {len(told)}, of them set as the proof {sum(1 for r in told if r[3] == 0)}'
                      + ''.join(f'\n    {d:+d} px between its halves: {name} ({size:g} pt, {em:g} em: {em * size * k:.2f} px a letter)' for name, size, em, d in told if d != 0))
                continue
            k, slides, off, unlike = measure(proof, Image.open(os.path.join(STILLS, screen, stills[proof.size])), layout)
            n = sum(slides.values())
            words, on, lost = words + n, on + slides[0], lost + unlike
            print(f'rows3: {screen} {moment} {family} ({stills[proof.size]}, {k:g} px a point): {slides[0]} of {n} words on the proof\'s row; no match {unlike}'
                  + ''.join(f'\n    off by {s:+d} px: {name} ({size:g} pt)' for name, size, s in off))
    if spaced:
        for is_tracked, label in ((True, 'words with letter spacing'), (False, 'words with none')):
            c = wide[is_tracked]
            print(f'rows3: spacing: IN ALL {label}: {sum(c.values())}; set as the proof {c[0]}; by px between the halves: ' + ', '.join(f'{d:+d}: {n}' for d, n in sorted(c.items())))
        return
    print(f'rows3: IN ALL {on} of {words} words on the proof\'s row, {words - on} off it; no match {lost}')


if __name__ == '__main__':
    named = [a for a in sys.argv[1:] if not a.startswith('--')]
    main(named or FIRST, spaced='--spacing' in sys.argv[1:])
