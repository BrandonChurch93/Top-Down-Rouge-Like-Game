#!/usr/bin/env python3
"""Writes the keys of the blight death's burst and its stain as files for the pack (pieces/), from the two
takes as the picture tool returned them (original/t2_rot.png, original/t1_rot.png; bytes untouched).

Run from the repository's root or from this folder: python3 assets-src/fx-rot/cut.py

The keys are the keys of the sheet the lead ruled on (Dec 4, 2026, 9:21 AM MT: "Write the keys as files for the
sheets' builder: the Rot's three with take 1's stain"), made by the same functions (look_proof.py, read here as a
library): nothing is painted in or out and no colour is changed.
  burst      take 2 whole, cut to what is painted;
  burst-low  its ropes (the upper ROPES of its height) at KEY_LOW of their height over its splash as painted;
  burst-sag  the ropes' feet as painted, their heads brought down to KEY_SAG of the height;
  splash     the splash alone (what lies under the ropes), for a player who has turned Flashing off;
  stain      take 1's right piece, the stain, made STAIN px wide so that at the part's size it is as wide as the
             rider's body's round (twice `rider_body_radius_L`, read by name; the pack scales every piece down
             from here, so no pixel is made up at the game's size).
The files are written at PIECE of the take's size (Lanczos), which is still over four times what the pack keeps.
Every burst key stands on a canvas as wide as the take, its foot on the canvas's lower edge: the anchor of each
is the middle of that edge, so the painter sets the foot of each key on the foot of the dying body's box.
THE SIZE (part.json): the whole key's height stands for twice the largest body radius the data names
(`enemy_lord_body_radius_L`, proved the largest here): the painter fits the key into the dying body's box and
never lays it larger than the pack holds it, so the pack keeps the pixels the largest body can ask for.
"""
import hashlib, json, os, sys
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import look_proof as P  # noqa: E402

SIZE_SETTING = 'enemy_lord_body_radius_L'   # part.json: the key's height stands for twice this
STAIN_SETTING = 'rider_body_radius_L'       # the stain is twice this wide
PIECE = 0.5                                 # the files are written at this share of the take's size: over four times what the sharpest window draws of the largest body


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def main():
    take2, take1 = os.path.join(HERE, 'original', 't2_rot.png'), os.path.join(HERE, 'original', 't1_rot.png')
    take = Image.open(take2)
    assert take.mode == 'RGBA' and take.getpixel((2, 2))[3] == 0, 'the take has no clear ground'
    whole = P.whole_piece(take)
    cut = round(whole.height * P.ROPES)
    keys = {'burst-low': P.rot_key(whole, P.KEY_LOW), 'burst': whole, 'burst-sag': P.rot_key(whole, P.KEY_SAG, True),
            'splash': whole.crop((0, cut, whole.width, whole.height))}
    radii = {k: v['value'] for k, v in P.SETTINGS.items() if k.startswith('enemy_') and k.endswith('_body_radius_L')}
    assert max(radii.values()) == radii[SIZE_SETTING], ('the size\'s setting is not the largest body of the data', radii)
    # PROVED on the keys at the take's size: each differs from each; the low and the sagging are lower than the whole; under the ropes the splash is as painted
    names = ['burst-low', 'burst', 'burst-sag']
    for i in range(3):
        for j in range(i + 1, 3):
            a, b = keys[names[i]], keys[names[j]]
            assert a.size != b.size or (np.asarray(a) != np.asarray(b)).any(), ('two keys are one picture', names[i], names[j])
    assert keys['burst-low'].height < keys['burst-sag'].height < whole.height
    assert all(keys[n].width == whole.width for n in names + ['splash'])
    for n in ('burst-low', 'burst-sag'):
        assert (np.asarray(keys[n])[-keys['splash'].height:] == np.asarray(keys['splash'])).all(), (n, 'the splash under the ropes is not as painted')
    wide = round(whole.width * PIECE)
    keys = {n: k.resize((wide, max(1, round(k.height * PIECE))), Image.LANCZOS) for n, k in keys.items()}
    whole = keys['burst']
    px_a_l = whole.height / (2 * radii[SIZE_SETTING])
    stain_px = round(2 * P.setting(STAIN_SETTING) * px_a_l)
    s = P.rot_pieces(Image.open(take1))[2]
    keys['stain'] = s.resize((stain_px, round(s.height * stain_px / s.width)), Image.LANCZOS)
    os.makedirs(os.path.join(HERE, 'pieces'), exist_ok=True)
    index = {'takes': {'original/t2_rot.png': sha(take2), 'original/t1_rot.png': sha(take1)},
             'shares': {'ropes': P.ROPES, 'low': P.KEY_LOW, 'sag': P.KEY_SAG, 'piece': PIECE},
             'wholePx': [whole.width, whole.height], 'sizeSetting': SIZE_SETTING, 'stainSetting': STAIN_SETTING, 'stainPx': stain_px, 'pieces': {}}
    for name, im in keys.items():
        a = np.asarray(im.split()[3])
        assert (a > 8).any(), name
        im.save(os.path.join(HERE, 'pieces', name + '.png'), optimize=True)
        anchor = [im.width / 2, im.height / 2] if name == 'stain' else [im.width / 2, im.height]
        index['pieces'][name] = {'file': f'pieces/{name}.png', 'px': [im.width, im.height], 'anchor': anchor, 'painted': int((a > 8).sum())}
    json.dump(index, open(os.path.join(HERE, 'pieces', 'index.json'), 'w'), indent=2)
    open(os.path.join(HERE, 'pieces', 'index.json'), 'a').write('\n')
    print(json.dumps(index['pieces']))


if __name__ == '__main__':
    main()
