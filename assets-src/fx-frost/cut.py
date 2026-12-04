#!/usr/bin/env python3
"""Writes the keys of the frost line's breath as files for the pack (pieces/), from the take as the picture
tool returned it (original/t1_frost.png; bytes untouched).

Run from the repository's root or from this folder: python3 assets-src/fx-frost/cut.py

The keys are the keys of the sheet the lead ruled on (Dec 4, 2026, 9:21 AM MT: "the frost's three stages at the
most 0.45"; "THE FIRST STAGE AS IT IS (needles of spray): YES"), made by the same functions
(assets-src/fx-rot/look_proof.py, read here as a library). The take, as paint by its light, at ONE size, its
painted size: the size at which the whole fan is as long as the longest cone of the data. For each stage of
the data (`mutation_frost_frost_breath`, `mutation_frost_rime_horns`, `mutation_frost_winter_crown`: the length
in L and the whole angle in degrees, read by name, never typed):
  breath-<angle>  the near part of the fan to that stage's length, squeezed across to that stage's angle, its
                  sides and its far end soft, nothing inside the rider's body's round (`rider_body_radius_L`),
                  its mist thinned more than its shards;
  front-<angle>   the same key to FROM of its length only, its end soft: the breath on the tick it is laid;
  tail-<angle>    the same key beyond GONE of its length only: what is left of the breath at its end.
The scene's sink lays whole pictures and cuts none, so the breath's front and its going are two pictures more
of each stage, which the painter crosses with the whole key (src/world/effects/mutations.ts, frostBreath).
Each piece has the fan's point at the middle of its left side (part.json's anchor of that frame). The files are
written at PIECE of the take's size (Lanczos), still over the pack's; what the scaling spreads outside the cone
of the data or inside the rider's body's round is cleared again. Nothing is painted in; no colour is changed.
THE SIZE (part.json): the whole fan's length, MEASURED here, stands for the longest cone of the plan (the second
number of `mutation_frost_winter_crown`, game-plan/BALANCE-build.md l.157), held to part.json by
tests/world/effects/keys.test.ts.
"""
import hashlib, json, os, sys
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rot'))
import look_proof as P  # noqa: E402

PIECE = 0.5          # the files are written at this share of the take's size
STAGES = ('mutation_frost_frost_breath', 'mutation_frost_rime_horns', 'mutation_frost_winter_crown')
LENGTH, ANGLE = 1, 2  # the places in a stage's list of its length in L and of its whole angle in degrees
SEEN = 8             # an alpha that counts as paint


def main():
    take = os.path.join(HERE, 'original', 't1_frost.png')
    fan, deg = P.frost_fan()
    stages = [(P.setting(s)[LENGTH], P.setting(s)[ANGLE]) for s in STAGES]
    longest = max(length for length, _ in stages)
    assert len({a for _, a in stages}) == len(stages), 'two stages share an angle: the keys are named by it'
    body = P.setting('rider_body_radius_L')
    os.makedirs(os.path.join(HERE, 'pieces'), exist_ok=True)
    index = {'take': 'original/t1_frost.png', 'sha256': hashlib.sha256(open(take, 'rb').read()).hexdigest(),
             'shares': {'soft': P.F_SOFT, 'sideDeg': P.F_SIDE, 'from': P.F_FROM, 'gone': P.F_GONE, 'mist': P.F_MIST, 'piece': PIECE},
             'fanDeg': round(deg, 2), 'lengthPx': round(fan.width * PIECE, 2), 'longestL': longest, 'longestSetting': STAGES[-1], 'bodySetting': 'rider_body_radius_L', 'stages': [], 'pieces': {}}
    for (length, angle), name in zip(stages, STAGES):
        key, unit = P.frost_stage_key(fan, deg, length, angle, longest, body)
        r, th = P.frost_polar(key.width, key.height, unit)
        a = np.asarray(key).astype(float)
        front, tail = a.copy(), a.copy()
        front[..., 3] = np.round(a[..., 3] * np.clip((P.F_FROM * length - r) / (P.F_SOFT * length), 0, 1))
        tail[..., 3] = np.round(a[..., 3] * np.clip((r - P.F_GONE * length) / (P.F_SOFT * length), 0, 1))
        three = {'breath': a, 'front': front, 'tail': tail}
        # PROVED on the keys at the take's size: the cone of the data holds every painted pixel; the front ends where it says, the tail begins where it says
        for what, px in three.items():
            on = px[..., 3] > SEEN
            assert on.any(), (name, what)
            assert r[on].max() <= length + 1 / unit and th[on].max() <= angle / 2 and r[on].min() >= body - 1 / unit, (name, what, 'paint outside the cone of the data', float(r[on].max()), float(th[on].max()), float(r[on].min()))
        assert r[front[..., 3] > SEEN].max() <= P.F_FROM * length + 1 / unit, (name, 'the front passes its share')
        assert r[tail[..., 3] > SEEN].min() >= P.F_GONE * length - 1 / unit, (name, 'the tail begins before its share')
        assert (front[..., 3] != a[..., 3]).any() and (tail[..., 3] != a[..., 3]).any() and (front[..., 3] != tail[..., 3]).any(), (name, 'two of the three keys are one picture')
        index['stages'].append({'setting': name, 'lengthL': length, 'angleDeg': angle})
        for what, px in three.items():
            im = Image.fromarray(px.astype(np.uint8), 'RGBA')
            out = im.resize((max(1, round(im.width * PIECE)), max(2, round(im.height * PIECE))), Image.LANCZOS)
            # the scaling spreads a faint edge: what it laid outside the cone of the data or inside the rider's body's round is cleared again
            o = np.asarray(out).copy()
            r2, th2 = P.frost_polar(out.width, out.height, unit * PIECE)
            o[(r2 > length) | (th2 > angle / 2) | (r2 < body)] = 0
            out = Image.fromarray(o, 'RGBA')
            frame = f'{what}-{angle:g}'
            out.save(os.path.join(HERE, 'pieces', frame + '.png'), optimize=True)
            on = np.asarray(out.split()[3]) > SEEN
            ys, xs = np.nonzero(on)
            index['pieces'][frame] = {'file': f'pieces/{frame}.png', 'px': [out.width, out.height], 'anchor': [0, out.height / 2],
                                      'box': [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1], 'painted': int(on.sum())}
    with open(os.path.join(HERE, 'pieces', 'index.json'), 'w') as f:
        json.dump(index, f, indent=2)
        f.write('\n')
    print(json.dumps({k: v for k, v in index.items() if k != 'shares'}))


if __name__ == '__main__':
    main()
