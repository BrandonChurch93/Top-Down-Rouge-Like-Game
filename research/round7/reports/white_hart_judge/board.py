#!/usr/bin/env python3
"""Board for Brandon: the two takes of the White Hart and the War Wolf at game size on the Land 7 floor
(1x and 4x), and the forehead of each take at 2x. Read only on the repo; writes one JPG in this folder."""
import sys; sys.dont_write_bytecode = True
from pathlib import Path
import numpy as np, cv2 as cv
from PIL import Image, ImageDraw, ImageFont
REPO = Path('/home/user/workspace/tdr_r6'); sys.path.insert(0, str(REPO / 'research/round6/tools'))
import mount_proof as mp
cv.setNumThreads(1)
HART2 = '/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 MO16-1 - Clean - 1515x1038.webp'
OUT = Path(__file__).parent / 'Dusk Knight - White Hart, first and second take.jpg'
F = '/usr/share/fonts/truetype/roboto/unhinted/RobotoTTF/'
font = lambda s, w='Regular': ImageFont.truetype(F + f'Roboto-{w}.ttf', s)
rig = {'MO15-1': mp.load_rig(REPO, 'MO15-1'), 'MO16-1': mp.transparent_rig(Image.open(HART2).convert('RGBA')), 'MO4-1': mp.load_rig(REPO, 'MO4-1')}
BG, PANEL, INK, SOFT = (24, 26, 30), (38, 41, 47), (240, 240, 236), (168, 172, 180)
TW, TH, Z = 190, 120, 4            # game-size tile and its enlargement
COLW, GAP, M = TW * Z, 48, 60      # 760 px columns
W = M * 2 + COLW * 3 + GAP * 2
# Land 7 floor at 96.4 px per L (the land plate is about 24 L wide)
fl = mp.clean(REPO, 4, 'LA7').convert('RGB'); s = 96.4 * 24 / fl.width
fl = fl.resize((round(fl.width * s), round(fl.height * s)), Image.LANCZOS)
fx, fy = fl.width // 2 - TW // 2, fl.height // 2 - TH // 2
floor = np.array(fl.crop((fx, fy, fx + TW, fy + TH)))
def tile(code):
    t = floor.copy(); rgb, a = mp.resize_rig(rig[code], 91); h, w = a.shape; x, y = (TW - w) // 2, (TH - h) // 2
    t[y:y + h, x:x + w] = mp.over(t[y:y + h, x:x + w], rgb.astype(np.float32), a); return Image.fromarray(t)
def forehead(code, z=2):
    r = rig[code]; h, w = r.shape[:2]; x0 = int(w * .5) + 250
    c = Image.fromarray(r, 'RGBA').crop((x0, 150, x0 + 370, 420))
    bg = Image.new('RGBA', c.size, (104, 107, 112, 255)); bg.alpha_composite(c)
    return bg.convert('RGB').resize((c.width * z, c.height * z), Image.LANCZOS)
heads = [forehead('MO15-1'), forehead('MO16-1')]
y_title, y_sub = 44, 112
y_lab = 196; y_cap1 = y_lab + 66; y_1x = y_cap1 + 46; y_cap4 = y_1x + TH + 28; y_4x = y_cap4 + 46
y_lab2 = y_4x + TH * Z + 80; y_cap2 = y_lab2 + 66; y_head = y_cap2 + 46
H = y_head + heads[0].height + 64
im = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(im)
def centred(text, cx, y, f, fill=INK):
    w = d.textlength(text, font=f); d.text((cx - w / 2, y), text, font=f, fill=fill); return w
d.text((M, y_title), 'Dusk Knight: the White Hart, first and second take', font=font(52, 'Bold'), fill=INK)
d.text((M, y_sub), 'Top: rider and mount as seen in the game on the Land 7 floor (upright phone), and the same picture enlarged 4 times. Bottom: the forehead of each take, enlarged 2 times.', font=font(30), fill=SOFT)
cols = [('First take (MO15-1)', 'MO15-1'), ('Second take (MO16-1)', 'MO16-1'), ('War Wolf, for comparison', 'MO4-1')]
for i, (label, code) in enumerate(cols):
    x = M + i * (COLW + GAP); cx = x + COLW // 2
    centred(label, cx, y_lab, font(44, 'Medium'))
    centred('Game size', cx, y_cap1, font(30), SOFT)
    t = tile(code); im.paste(t, (cx - TW // 2, y_1x))
    centred('Enlarged 4 times', cx, y_cap4, font(30), SOFT)
    im.paste(t.resize((TW * Z, TH * Z), Image.NEAREST), (x, y_4x))
hw = heads[0].width; total = hw * 2 + GAP; x0 = (W - total) // 2
for i, label in enumerate(('Forehead, first take', 'Forehead, second take')):
    x = x0 + i * (hw + GAP); cx = x + hw // 2
    centred(label, cx, y_lab2, font(44, 'Medium'))
    centred('Enlarged 2 times', cx, y_cap2, font(30), SOFT)
    im.paste(heads[i], (x, y_head))
im.save(OUT, quality=93, subsampling=0); print(OUT, im.size, 'subtitle width', d.textlength('Top: rider and mount as seen in the game on the Land 7 floor (upright phone), and the same picture enlarged 4 times. Bottom: the forehead of each take, enlarged 2 times.', font=font(30)), 'of', W - 2 * M)
