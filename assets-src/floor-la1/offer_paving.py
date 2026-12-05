"""FOUR PAVINGS OF THE BRIDGE'S DECK, FOR A SHEET ALONE (the lead's order of Dec 5, 2026, 12:16 AM MT: "ONE SHEET, by
script from the same six pieces and the same twelve frames, none added, land 1's room unmoved, nothing landed until I
pick: (a) as ruled (each px half the way to its piece's middle colour), (b) a lesser share (a quarter of the way), (c)
your own offer: the stone toned in the large toward the ground and its fine step kept whole (pale tops and dark joints
stay), (d) the loud paving of d45fe8dc as the measure").
  python3 assets-src/floor-la1/offer_paving.py <ruled|quarter|fine|loud> <a folder under out/>
NOTHING OF THE GAME IS CUT and no take is made: it writes six files, paving_a_quiet.png to paving_f_quiet.png, each
made from the kept loud piece of that letter, with offer.json, into the folder it is given. The still's script lays
assets-src/ under out/ by links with those six in place and packs it with the game's own packer (--offer).
  ruled    each px drawn toward the piece's own middle colour by make.py's QUIET (ground.quiet): it must make the kept
           twins px for px, and says so;
  quarter  the same sum by QUARTER;
  loud     by nothing: the loud piece's own px under the twin's name (the paving of d45fe8dc);
  fine     MY OFFER: the piece is parted in two by a soft blur of FINE_PX (laid over the px that hold any paint,
           so the piece's edge takes no colour from outside): THE LARGE (the blur: a stone's face against its
           neighbour's, the patch's shade) is drawn toward the piece's own middle colour by make.py's QUIET, as ruled;
           THE FINE (the piece less its blur: a joint's dark line, a face's lit edge, the grain) is laid back WHOLE.
           The middle colour is the piece's own, as the ruling's is, and not the ground's: the hue stays, and `ruled`
           and `fine` differ in the fine step alone.
Alpha is not touched in any of the four. The PICKS stand in PICK below and nowhere else; none is a number of the game.
It writes, for each piece, the step (the mean distance of the luminance between neighbouring px of the body) and
the spread (the luminance's 5th to its 95th of a hundred) of the twin and of the loud piece."""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from ground import quiet  # noqa: E402 (the ruling's own sum, as make.py runs it)
from make import QUIET, QUIET_BODY, QUIET_SUFFIX  # noqa: E402

# 'quarter': the lead's order names it ("a quarter of the way"). 'fine_px': the blur that parts the large from the
# fine, in px of the piece's file (by eye, on the six pieces at three times their size: at one px the joints go pale
# with the faces; at two and over the faces keep nearly all their light; a blur of this width keeps the joints' line
# and tones the faces). 'fine_large': how far the large is drawn to the middle colour: the ruled share.
PICK = {'quarter': 0.25, 'fine_px': 1.5, 'fine_large': QUIET}
LUM = np.array([0.299, 0.587, 0.114])
WAYS = ('ruled', 'quarter', 'fine', 'loud')


def fine(rgba, share, blur_px, body_alpha):
    a = np.asarray(rgba).astype(np.float64)
    body = a[..., 3] >= body_alpha
    mid = np.median(a[..., :3][body], axis=0)
    w = (a[..., 3] > 0).astype(np.float64)
    den = np.maximum(ndimage.gaussian_filter(w, blur_px), 1e-6)
    low = np.stack([ndimage.gaussian_filter(a[..., c] * w, blur_px) / den for c in range(3)], axis=-1)
    b = a.copy()
    b[..., :3] = mid + (low - mid) * (1.0 - share) + (a[..., :3] - low)
    q = np.clip(np.rint(b), 0, 255).astype(np.uint8)
    assert (q[..., 3] == np.asarray(rgba)[..., 3]).all(), 'the alpha moved'
    return q


def read(q, body):
    lum = q[..., :3].astype(np.float64) @ LUM
    dx, dy = np.abs(lum[:, 1:] - lum[:, :-1])[body[:, 1:] & body[:, :-1]], np.abs(lum[1:] - lum[:-1])[body[1:] & body[:-1]]
    lo, hi = np.percentile(lum[body], [5, 95])
    step, spread = float(np.concatenate([dx, dy]).mean()), float(hi - lo)
    return {'step': round(step, 3), 'spread': round(spread, 2), 'step_a_spread': round(step / spread, 4)}


def main():
    if len(sys.argv) != 3 or sys.argv[1] not in WAYS: sys.exit(__doc__)
    way, folder = sys.argv[1], os.path.abspath(sys.argv[2])
    assert os.sep + 'out' + os.sep in folder + os.sep and not folder.startswith(HERE), 'an offer is written under out/ alone'
    os.makedirs(folder, exist_ok=True)
    for n in os.listdir(folder):
        if n.endswith('.png') or n.endswith('.json'): os.remove(os.path.join(folder, n))
    part = json.load(open(os.path.join(HERE, 'part.json')))
    names = [f['name'] for f in part['frames'] if f['name'].startswith('paving_') and not f['name'].endswith(QUIET_SUFFIX)]
    twins = {f['name']: f['file'] for f in part['frames'] if f['name'].endswith(QUIET_SUFFIX)}
    assert len(names) == 6 and sorted(twins) == sorted(n + QUIET_SUFFIX for n in names), (names, sorted(twins))
    facts = {'made': f'python3 assets-src/floor-la1/offer_paving.py {way} <folder>', 'part': 'floor-la1', 'offer': way, 'pick': PICK, 'quiet': QUIET, 'body_alpha': QUIET_BODY, 'pieces': {}, 'frames_added': 0}
    for name in names:
        loud = Image.open(os.path.join(HERE, name + '.png')).convert('RGBA')
        kept = np.asarray(Image.open(os.path.join(HERE, twins[name + QUIET_SUFFIX])).convert('RGBA'))
        la = np.asarray(loud)
        if way == 'ruled': q = quiet(loud, QUIET, QUIET_BODY)[0]
        elif way == 'quarter': q = quiet(loud, PICK['quarter'], QUIET_BODY)[0]
        elif way == 'fine': q = fine(loud, PICK['fine_large'], PICK['fine_px'], QUIET_BODY)
        else: q = la.copy()
        assert q.shape == kept.shape and (q[..., 3] == kept[..., 3]).all(), (name, 'the size or the alpha is not the kept twin\'s')
        if way == 'ruled': assert (q == kept).all(), (name, 'ruled does not make the kept twin')
        if way == 'loud': assert (q == la).all()
        Image.fromarray(q, 'RGBA').save(os.path.join(folder, twins[name + QUIET_SUFFIX]))
        body = la[..., 3] >= QUIET_BODY
        facts['pieces'][name] = {'file': twins[name + QUIET_SUFFIX], 'size_px': [loud.width, loud.height], 'body_px': int(body.sum()), 'twin': read(q, body), 'loud': read(la, body), 'kept_twin': read(kept, body),
                                 'px_that_differ_from_the_kept_twin': int((q != kept).any(axis=2).sum()), 'sha256_of_the_px': hashlib.sha256(q.tobytes()).hexdigest()}
    mean = lambda who, k: round(sum(p[who][k] for p in facts['pieces'].values()) / len(facts['pieces']), 3)
    facts['mean_of_the_six'] = {who: {k: mean(who, k) for k in ('step', 'spread', 'step_a_spread')} for who in ('twin', 'loud', 'kept_twin')}
    facts['twin_of_loud'] = {k: round(facts['mean_of_the_six']['twin'][k] / facts['mean_of_the_six']['loud'][k], 3) for k in ('step', 'spread', 'step_a_spread')}
    json.dump(facts, open(os.path.join(folder, 'offer.json'), 'w'), indent=2)
    print(f"paving {way}: six twins written; of the loud piece's, the mean of the six: step {facts['twin_of_loud']['step']}, spread {facts['twin_of_loud']['spread']}; px that differ from the kept twins: {sum(p['px_that_differ_from_the_kept_twin'] for p in facts['pieces'].values())}")


if __name__ == '__main__':
    main()
