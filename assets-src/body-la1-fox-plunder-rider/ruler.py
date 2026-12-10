#!/usr/bin/env python3
"""THE RULER: the Fox's size key by key, by the hamper on his back (the lead's ruling of Dec 5, 2026, 5:45 AM MT:
`measure his size key by key with a ruler that does not move with the pose. My pick: the hamper on his back ... its
breadth in px in each key, printed on the hand-in's sheet; a key more than 3 percent off the first riding key's is
rescaled at the cut. If the hamper turns too much ... name the ruler you use instead`).

  python3 assets-src/body-la1-fox-plunder-rider/ruler.py          from the repo's root, after cut-keys.py

HOW IT MEASURES. The hamper's wooden face in the FIRST RIDING KEY (keys/rider-ride-1.png) is the ruler: two cuts of
it (keys.json, `ruler`): `face`, the whole face between its left edge and the cloak; `left`, its left half with the
left strap and the lock, which the fox's head and arm never cover. Each cut is laid over every other key at every
size from LOW to HIGH in steps of STEP, where its grey values agree best (the normalised cross-correlation of
OpenCV's matchTemplate); the size at which it agrees best is the key's size against the first riding key, and the
hamper's breadth in that key is the first riding key's breadth (keys.json, `ruler.breadthPx`, marked by hand on the
canvas) times that size.
HOW FAR IT CAN BE TRUSTED, and it says so itself:
  - it is proven on a picture whose answer is known: the first riding key made smaller and larger by SELF must come
    back at those sizes within SELF_WITHIN, or the script stops;
  - `play`: every size at which a cut agrees within PLAY of its best. The picture tool draws the hamper afresh in
    every key (other planks, the straps a little elsewhere, the lock larger or smaller), so on a redrawn key the
    best is a broad hill and the play is several percent wide: THE RULER IS COARSE, and where a play is wider than
    the 3 percent it is asked to rule, it cannot rule;
  - a key in which neither cut agrees better than SEEN is NOT MEASURED: the hamper is turned, thrown clear or hidden.
THE VERDICT a key (written to ruler.json and printed):
  A cut RULES a key when it finds the hamper there (SEEN) and its play is no wider than twice the 3 percent.
  within       every cut that rules has a play that reaches into 3 percent of the first riding key's size;
  off          both cuts rule, and both plays lie wholly more than 3 percent off, on the same side: the key is named
               for a rescale at the cut (keys.json, `rescale`: the factor is one over the mean of the two best sizes);
  off, by one cut alone   one cut rules and says off; the other does not rule: no rescale, the key is named;
  the cuts part  one cut says within, the other off: no rescale, the key is named;
  not ruled    the hamper is found, and every play is wider than twice the 3 percent: the ruler cannot say;
  not measured the hamper is not found (above).
It changes no picture. With --check it stops (exit 1) when a key named in keys.json `rescale` is still off.
"""
import hashlib, json, os, sys
import numpy as np, cv2
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
LOW, HIGH, STEP = 0.80, 1.25, 0.005
PLAY = 0.02          # a size agrees `as well` when its correlation is within this of the best
SEEN = 0.35          # under this correlation the hamper is not found
OFF = 0.03           # the lead's 3 percent
SELF, SELF_WITHIN = (0.90, 0.95, 1.05, 1.10), 0.01


def grey(im):
    px = np.asarray(im.convert('RGBA')).astype(np.float32)
    a = px[..., 3:4] / 255
    return cv2.cvtColor((px[..., :3] * a + 128 * (1 - a)).astype(np.uint8), cv2.COLOR_RGB2GRAY)


def sized(g, s):
    return cv2.resize(g, None, fx=s, fy=s, interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)


def fit(cut, g, sizes):
    """The size at which the cut agrees best with the picture, its correlation, and the play."""
    got, at = [], []
    for s in sizes:
        t = sized(cut, s)
        if t.shape[0] > g.shape[0] or t.shape[1] > g.shape[1]:
            got.append(-1.0)
            at.append((0, 0))
            continue
        m = cv2.minMaxLoc(cv2.matchTemplate(g, t, cv2.TM_CCOEFF_NORMED))
        got.append(float(m[1]))
        at.append(m[3])
    got = np.array(got)
    i = int(got.argmax())
    near = sizes[got >= got[i] - PLAY]
    return float(sizes[i]), float(got[i]), float(near.min()), float(near.max()), at[i]


def keys_sha(names):
    """One sha256 over the key pictures measured, by name: ruler-sheet.py asks it again before it prints a figure."""
    h = hashlib.sha256()
    for n in sorted(names):
        h.update(n.encode() + open(os.path.join(HERE, 'keys', n + '.png'), 'rb').read())
    return h.hexdigest()


def main():
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    rule = spec['ruler']
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys']
    sizes = np.round(np.arange(LOW, HIGH + STEP / 2, STEP), 3)
    first = grey(Image.open(os.path.join(HERE, 'keys', rule['key'] + '.png')))
    cuts = {n: first[b[1]:b[3], b[0]:b[2]] for n, b in rule['cuts'].items()}
    for s in SELF:
        for n, cut in cuts.items():
            best = fit(cut, sized(first, s), sizes)[0]
            if abs(best - s) > SELF_WITHIN:
                sys.exit(f'ruler: the cut `{n}` reads the first riding key made {s} as {best}: the ruler is not proven')
    keys = {}
    for name in sorted(index):
        if index[name].get('layer') == 'under':
            continue                                        # the boar alone carries no hamper
        x, y, w, h = index[name]['box']
        x0, y0 = max(0, x - 8), max(0, y - 8)
        g = grey(Image.open(os.path.join(HERE, 'keys', name + '.png')))[y0:y + h + 8, x0:x + w + 8]
        row = {}
        for n, cut in cuts.items():
            s, c, lo, hi, (ax, ay) = fit(cut, g, sizes)
            b = rule['cuts'][n]
            row[n] = {'size': s, 'agrees': round(c, 2), 'play': [lo, hi],        # `found`: where the cut lies on the key's canvas at its best size
                      'found': [x0 + ax, y0 + ay, round((b[2] - b[0]) * s), round((b[3] - b[1]) * s)]}
        seen = [n for n in row if row[n]['agrees'] >= SEEN]
        rules = [n for n in seen if row[n]['play'][1] - row[n]['play'][0] <= 2 * OFF + 1e-9]
        side = lambda r: 0 if r['play'][0] <= 1 + OFF and r['play'][1] >= 1 - OFF else (1 if r['play'][0] > 1 + OFF else -1)
        sides = {side(row[n]) for n in rules}
        if not seen:
            verdict = 'not measured'
        elif not rules:
            verdict = 'not ruled'
        elif sides == {0}:
            verdict = 'within'
        elif len(sides) > 1:
            verdict = 'the cuts part'
        else:
            verdict = 'off' if len(rules) == len(row) else 'off, by one cut alone'
        mean = float(np.mean([row[n]['size'] for n in seen])) if seen else None
        keys[name] = {**row, 'verdict': verdict,
                      **({'breadthPx': round(rule['breadthPx'] * mean, 1), 'size': round(mean, 3)} if seen else {}),
                      **({'rescaleBy': round(1 / mean, 3)} if verdict == 'off' else {}),
                      **({'rescaledAtTheCut': spec['rescale'][name]} if name in spec.get('rescale', {}) else {})}
    counts = {}
    for k in keys.values():
        counts[k['verdict']] = counts.get(k['verdict'], 0) + 1
    json.dump({'ofKeys': keys_sha(keys), 'firstRidingKey': rule['key'], 'breadthPx': rule['breadthPx'], 'play': PLAY, 'seen': SEEN, 'off': OFF, 'verdicts': counts, 'keys': keys},
              open(os.path.join(HERE, 'ruler.json'), 'w'), indent=1)
    for name, k in keys.items():
        print(f"{name:26s} {k['verdict']:22s} " + '  '.join(f"{n} {k[n]['size']:.3f} ({k[n]['play'][0]:.3f} to {k[n]['play'][1]:.3f}; agrees {k[n]['agrees']:.2f})" for n in cuts)
              + (f"  breadth {k['breadthPx']} px" if 'breadthPx' in k else '') + (f"  RESCALE BY {k['rescaleBy']}" if 'rescaleBy' in k else '')
              + (f"  rescaled at the cut by {k['rescaledAtTheCut']}" if 'rescaledAtTheCut' in k else ''))
    print(counts)
    if '--check' in sys.argv:
        still = [n for n in spec.get('rescale', {}) if keys.get(n, {}).get('verdict') == 'off']
        if still:
            sys.exit(f'ruler: rescaled at the cut and still off: {still}')


if __name__ == '__main__':
    main()
