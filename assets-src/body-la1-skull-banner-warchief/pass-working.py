#!/usr/bin/env python3
"""The WORKING pictures that were passed in to the takes of his stronger form beside the approved ones.

Run: python3 assets-src/body-la1-skull-banner-warchief/pass-working.py

Writes, under passed-in/, each laid on white (a take reads a clear ground badly):
  working-t1_standard.png  ../body-la1-warchief-standard/original/t1_standard.png whole, the plain standard's sheet
                           (passed to the take t1_dreadstandard.png alone, which copied its one banner: no later
                           take of the standard was given it)
  working-t2_musterc.png   original/t2_musterc.png whole, the Muster Line's levelled key (passed to the take
                           t2_musterd.png alone, the same figure with the head thrown up)
Neither is an approved picture: each is a made picture of these folders, shown to a take beside the approved EN10-2
and the approved sheet EN10, never in their place. Nothing is typed.
"""
import os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))


def on_white(path):
    im = Image.open(path).convert('RGBA')
    white = Image.new('RGB', im.size, (255, 255, 255))
    white.paste(im, (0, 0), im)
    return white


os.makedirs(os.path.join(HERE, 'passed-in'), exist_ok=True)
for out, src in (('working-t1_standard.png', os.path.join(HERE, '..', 'body-la1-warchief-standard', 'original', 't1_standard.png')),
                 ('working-t2_musterc.png', os.path.join(HERE, 'original', 't2_musterc.png'))):
    im = on_white(src)
    im.save(os.path.join(HERE, 'passed-in', out))
    print(out, f'{im.width}x{im.height}')
