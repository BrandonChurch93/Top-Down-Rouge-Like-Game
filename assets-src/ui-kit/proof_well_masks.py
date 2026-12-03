#!/usr/bin/env python3
"""The proof of the wells' shapes: for every track of wells/wells.json its two ends, each shown three ways one
under another: the track's own picture; the mask (white where the well is); and the track with a fill shown
only inside the mask, as the screens' painter is to lay it.

    python3 assets-src/ui-kit/proof_well_masks.py

Nothing is smoothed: each pixel of the picture is a square. A picture the record marks `turned` is shown as the
file lies (upright). The fill's colour is the top colour of a fill the kit holds by code (kit.json), read, not
typed. The captions are the only letters added. Writes assets-src/ui-kit/proof/Dusk Knight - <what> - WxH.png.
Reads no clock and no random number. Needs Pillow and numpy.
"""
import json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
kit = json.load(open(os.path.join(HERE, 'kit.json')))
wells = json.load(open(os.path.join(HERE, 'wells', 'wells.json')))
font = ImageFont.truetype(os.path.join(HERE, kit['fonts']['display']['file']), 24)
PAPER, INK = (24, 25, 28), (236, 232, 220)
GAP, HEAD, TALL = 24, 44, 156  # the sheet's own: margins, a caption's band, the height an end is enlarged towards
# The fill each track is shown with: a fill the layouts lay in it where one does, else the gold.
FILL = {'bar.xp.track': 'bar.fill.cyan', 'bar.health.track': 'bar.fill.red', 'bar.boss.track': 'bar.fill.red'}
WHAT = 'the wells of the five tracks as masks, kit rev 4'

bands = []
for name, w in wells['rows'].items():
    row = kit['rows'][name]
    pic = Image.open(os.path.join(HERE, row['original'])).convert('RGBA')
    mask = np.asarray(Image.open(os.path.join(HERE, w['file'])).convert('RGBA'))[..., 3] > 0
    fill_name = FILL.get(name, 'bar.fill.gold')
    c = kit['rows'][fill_name]['top']; colour = tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
    ground = Image.new('RGBA', pic.size, PAPER + (255,)); ground.alpha_composite(pic)
    filled = np.asarray(ground).copy(); filled[mask, :3] = colour
    shown = [ground.convert('RGB'), Image.fromarray(np.where(mask[..., None], 255, 0).astype('uint8').repeat(3, axis=2)), Image.fromarray(filled).convert('RGB')]
    W, H = pic.size
    # The two ends: twice an end's length from each end, along the way the track runs.
    along = H if w.get('turned') else W; across = W if w.get('turned') else H
    times = max(1, round(TALL / across)); reach = min(along // 2, 2 * max(row['caps']))
    cuts = []
    for im in shown:
        if w.get('turned'): ends = [im.crop((0, 0, W, reach)), im.crop((0, H - reach, W, H))]
        else: ends = [im.crop((0, 0, reach, H)), im.crop((W - reach, 0, W, H))]
        cuts.append([e.resize((e.width * times, e.height * times), Image.NEAREST) for e in ends])
    same = w['well'] == w['record_well']
    caption = f'{name}  {W} x {H}  well {w["well"]}' + ('' if same else f'  (the record\'s {w["record_well"]})') + f'  fill shown: {fill_name}  x{times}' + ('  turned: as the file lies' if w.get('turned') else '')
    bands.append((caption, cuts, bool(w.get('turned'))))

def size_of(cuts, turned):
    ew, eh = cuts[0][0].size
    return (3 * (ew + GAP) - GAP, 2 * eh + GAP) if turned else (2 * ew + GAP, 3 * (eh + GAP) - GAP)

width = max(max(size_of(c, t)[0] for _, c, t in bands), max(int(font.getlength(cap)) for cap, _, _ in bands)) + 2 * GAP
height = GAP + sum(HEAD + size_of(c, t)[1] + GAP for _, c, t in bands)
sheet = Image.new('RGB', (width, height), PAPER); d = ImageDraw.Draw(sheet)
y = GAP
for caption, cuts, turned in bands:
    d.text((GAP, y), caption, font=font, fill=INK); y += HEAD
    ew, eh = cuts[0][0].size
    for i, (a, b) in enumerate(cuts):
        if turned: sheet.paste(a, (GAP + i * (ew + GAP), y)); sheet.paste(b, (GAP + i * (ew + GAP), y + eh + GAP))
        else: sheet.paste(a, (GAP, y + i * (eh + GAP))); sheet.paste(b, (GAP + ew + GAP, y + i * (eh + GAP)))
    y += size_of(cuts, turned)[1] + GAP
os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
out = os.path.join(HERE, 'proof', f'Dusk Knight - {WHAT} - {sheet.width}x{sheet.height}.png')
sheet.save(out); print(out)
