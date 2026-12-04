#!/usr/bin/env python3
"""The proof of KIT 11's mend of the wells' masks (the lead's order of Dec 3, 2026, 2:51 PM MT): for every track
whose mask had a hole one row deep closed (wells/wells.json, `closed_px` above 0), the place of the hole with a
fill shown only inside the mask, BEFORE (the mask of a commit named on the line) and AFTER (the mask as it
stands), each pixel a square; and, for a track a layout is named for below, the same end at the game's size, at
100% and at 400%.

    python3 assets-src/ui-kit/proof_well_nick.py <rev of the masks before>

Nothing is drawn by hand and nothing is typed of the game. The fill's colour is the top colour of a fill the
kit holds by code (kit.json), read. The game's size is read from a carried layout of the wide window: the
track's own box there; the end is scaled by that box's height over the picture's height (the ends of a plate of
three parts keep their shape). THE SCALING IS PILLOW'S (LANCZOS), NOT THE SCREENS' PAINTER'S: what the page
shows is the painter's to show; this sheet shows what the mask lets through. The captions are the only letters
added. Writes assets-src/ui-kit/proof/Dusk Knight - <what> - WxH.png. Reads no clock and no random number.
"""
import io, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
BEFORE = sys.argv[1]
kit = json.load(open(os.path.join(HERE, 'kit.json')))
wells = json.load(open(os.path.join(HERE, 'wells', 'wells.json')))
font = ImageFont.truetype(os.path.join(HERE, kit['fonts']['display']['file']), 24)
PAPER, INK = (24, 25, 28), (236, 232, 220)
GAP, HEAD, ROOM, SQUARE, TIMES = 24, 44, 14, 12, 4  # the sheet's own: margins, a caption's band, px kept round the hole, a pixel's square, the 400%
# The fill each track is shown with, and the layout its size in the game is read from (the wide window's).
FILL = {'bar.xp.track': 'bar.fill.cyan'}
LAYOUT = {'bar.xp.track': 'src/ui/layouts/hud/hud_wave_computer.json'}
WHAT = 'kit 11, the nick in a well\'s mask closed, before and after'


def box_of(e, name):
    if isinstance(e, dict):
        if e.get('part') == name and isinstance(e.get('box'), list):
            return e['box']
        for v in e.values():
            hit = box_of(v, name)
            if hit:
                return hit
    elif isinstance(e, list):
        for v in e:
            hit = box_of(v, name)
            if hit:
                return hit
    return None


def filled(pic, mask, colour):
    """The track on the sheet's ground with the fill laid by the mask's own share (a float H x W, 0 to 1)."""
    ground = Image.new('RGBA', pic.size, PAPER + (255,))
    ground.alpha_composite(pic)
    a = np.asarray(ground).astype(float)
    a[..., :3] = a[..., :3] * (1 - mask[..., None]) + np.array(colour, float) * mask[..., None]
    return Image.fromarray(a.round().astype('uint8')).convert('RGB')


bands = []
for name, w in wells['rows'].items():
    if not w.get('closed_px'):
        continue
    row = kit['rows'][name]
    pic = Image.open(os.path.join(HERE, row['original'])).convert('RGBA')
    after = np.asarray(Image.open(os.path.join(HERE, w['file'])).convert('RGBA'))[..., 3] > 0
    old = subprocess.run(['git', '-C', ROOT, 'show', f'{BEFORE}:assets-src/ui-kit/{w["file"]}'], check=True, capture_output=True).stdout
    before = np.asarray(Image.open(io.BytesIO(old)).convert('RGBA'))[..., 3] > 0
    ys, xs = np.where(after & ~before)
    if (before & ~after).any():
        raise SystemExit(f'{name}: the mask as it stands lacks px the mask of {BEFORE} held: not a closing')
    fill_name = FILL.get(name, 'bar.fill.gold')
    c = kit['rows'][fill_name]['top']
    colour = tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
    W, H = pic.size
    near = (max(0, int(xs.min()) - ROOM), max(0, int(ys.min()) - ROOM), min(W, int(xs.max()) + 1 + ROOM), min(H, int(ys.max()) + 1 + ROOM))
    panels = []
    for said, mask in (('BEFORE', before), ('AFTER', after)):
        cut = filled(pic, mask.astype(float), colour).crop(near)
        panels.append((f'{said}: each pixel a square, x {near[0]} to {near[2] - 1}, y {near[1]} to {near[3] - 1} of the file', cut.resize((cut.width * SQUARE, cut.height * SQUARE), Image.NEAREST)))
    if name in LAYOUT:
        box = box_of(json.load(open(os.path.join(ROOT, LAYOUT[name])))['elements'], name)
        k = box[3] / H
        left_end = xs.mean() < W / 2
        reach = 2 * max(row['caps'])
        end = (0, 0, reach, H) if left_end else (W - reach, 0, W, H)
        size = (round(reach * k), round(H * k))
        for said, mask in (('BEFORE', before), ('AFTER', after)):
            small_pic = pic.crop(end).resize(size, Image.LANCZOS)
            small_mask = np.asarray(Image.fromarray((mask * 255).astype('uint8'), 'L').crop(end).resize(size, Image.LANCZOS)).astype(float) / 255
            game = filled(small_pic, small_mask, colour)
            both = Image.new('RGB', (game.width * TIMES + GAP + game.width, game.height * TIMES), PAPER)
            both.paste(game, (0, 0))
            both.paste(game.resize((game.width * TIMES, game.height * TIMES), Image.NEAREST), (game.width + GAP, 0))
            panels.append((f'{said}: its {"left" if left_end else "right"} end at the game\'s size ({LAYOUT[name].split("/")[-1]}: {box[2]:g} x {box[3]:g}; scaled by Pillow, not the painter), at 100% and at {TIMES * 100}%', both))
    caption = f'{name}  {W} x {H}  {w["closed_px"]} px closed (row{"s" if len(set(ys.tolist())) > 1 else ""} {sorted(set(ys.tolist()))}, x {int(xs.min())} to {int(xs.max())})  fill shown: {fill_name}  before: the mask of {BEFORE}'
    bands.append((caption, panels))

width = max(max(max(p.width, int(font.getlength(said))) for _, panels in bands for said, p in panels), max(int(font.getlength(cap)) for cap, _ in bands)) + 2 * GAP
height = GAP + sum(HEAD + sum(HEAD + p.height + GAP for _, p in panels) + GAP for _, panels in bands)
sheet = Image.new('RGB', (width, height), PAPER)
d = ImageDraw.Draw(sheet)
y = GAP
for caption, panels in bands:
    d.text((GAP, y), caption, font=font, fill=INK)
    y += HEAD
    for said, p in panels:
        d.text((GAP, y), said, font=font, fill=INK)
        y += HEAD
        sheet.paste(p, (GAP, y))
        y += p.height + GAP
    y += GAP
os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
out = os.path.join(HERE, 'proof', f'Dusk Knight - {WHAT} - {sheet.width}x{sheet.height}.png')
sheet.save(out)
print(out)
