"""Measure LR199's shot boxes on equal-long-side cut-outs, without editing any original."""
import argparse
import importlib.util
import json
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image

ROOT = Path('/home/user/workspace')
spec = importlib.util.spec_from_file_location('danger_check',ROOT/'game/research/round6/tools/danger_check.py')
danger = importlib.util.module_from_spec(spec)
spec.loader.exec_module(danger)

def shot(path, box, side, dst):
    im = Image.open(path).convert('RGBA')
    crop = im.getchannel('A').point(lambda x: 255 if x > 127 else 0).getbbox()
    assert crop is not None
    sx = side/max(crop[2]-crop[0],crop[3]-crop[1])
    im = im.crop(crop)
    im.resize((round(im.width*sx),round(im.height*sx)), Image.Resampling.LANCZOS).save(dst)
    mapped = tuple(max(0,round((b-crop[i%2])*sx)) for i,b in enumerate(box))
    a = danger.load(str(dst))
    full = danger.measure(a,[])[1]
    excluded = danger.measure(a,[mapped])[1]
    return dict(source=str(path),box=list(box),scaled_box=list(mapped),all_window=full,excluded_window=excluded,shot_count=full-excluded)

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('first')
    parser.add_argument('first_box',type=lambda s:tuple(map(int,s.split(','))))
    parser.add_argument('tougher')
    parser.add_argument('tougher_box',type=lambda s:tuple(map(int,s.split(','))))
    parser.add_argument('--long-side',type=int,default=512)
    a = parser.parse_args()
    with TemporaryDirectory() as d:
        before = shot(a.first,a.first_box,a.long_side,Path(d)/'first.png')
        after = shot(a.tougher,a.tougher_box,a.long_side,Path(d)/'tougher.png')
    print(json.dumps(dict(scaled_long_side_px=a.long_side,first=before,tougher=after,gate_pass=2*after['shot_count']>=before['shot_count'] and after['shot_count']>0)))
