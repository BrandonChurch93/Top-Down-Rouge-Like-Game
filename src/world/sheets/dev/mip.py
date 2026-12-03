# The numbers and the proof sheet of mip.mjs. For each set (a zoom, mipmaps off or on) of pictures of one
# tick whose bodies move by parts of a pixel:
#   edge: the mean over the pictures of the summed step of brightness between neighbours in the bodies' box,
#         a number for sharpness (higher is crisper);
#   flicker: how much that sum swings from picture to picture, as its standard deviation over its mean in
#         percent. A picture that only slides keeps its edges; one that shimmers gains and loses them.
# The sheet: per zoom, the first picture of both sets at 400 percent side by side (off left, on right). JPEG 92.
import json
import sys
import numpy as np
from PIL import Image

job_path, root = sys.argv[1:3]
job = json.load(open(job_path))
TIMES = 4
W, H = job['width'], job['height']
cw, ch = W // TIMES // 2, H // TIMES // 2

def lum(path):
    return np.asarray(Image.open(f'{root}/{path}').convert('L'), dtype=np.float64)

rows, tiles = [], []
box_of = {}
for s in job['sets']:
    z = s['zoom']
    if z not in box_of:
        # the box with the most pixels that differ between the stand-ins and the painted picture: the bodies
        d = (np.abs(lum(s['standIn']) - lum(s['files'][0])) > 12).astype(np.float64)
        t = np.pad(d.cumsum(0).cumsum(1), ((1, 0), (1, 0)))
        win = t[ch:, cw:] - t[:-ch, cw:] - t[ch:, :-cw] + t[:-ch, :-cw]
        y, x = np.unravel_index(int(win.argmax()), win.shape)
        box_of[z] = (int(x), int(y), int(x) + cw, int(y) + ch)
    x0, y0, x1, y1 = box_of[z]
    energy = []
    for f in s['files']:
        g = lum(f)[y0:y1, x0:x1]
        energy.append(np.abs(np.diff(g, axis=0)).sum() + np.abs(np.diff(g, axis=1)).sum())
    e = np.array(energy)
    rows.append({'zoom': z, 'mipmaps': s['mipmaps'], 'box': box_of[z], 'edge': round(float(e.mean()), 1), 'flickerPercent': round(float(e.std() / e.mean() * 100), 3), 'mipLevels': s['sheet']['mipLevels']})
    tiles.append(Image.open(f"{root}/{s['files'][0]}").convert('RGB').crop(box_of[z]).resize((cw * TIMES, ch * TIMES), Image.NEAREST))

gap = 8
sheet = Image.new('RGB', (cw * TIMES * 2 + gap, (ch * TIMES) * 2 + gap), (0, 0, 0))
for i, t in enumerate(tiles):
    sheet.paste(t, ((i % 2) * (cw * TIMES + gap), (i // 2) * (ch * TIMES + gap)))
name = f"{job['out']}/Dusk Knight - mipmaps off and on at 400 percent, zoom 1 above and the widest zoom below - {sheet.width}x{sheet.height}.jpg"
sheet.save(f'{root}/{name}', 'JPEG', quality=92)
facts = {k: job[k] for k in ('made', 'browser', 'drawing', 'width', 'height', 'seed', 'tick', 'steps')}
facts['sets'] = rows
facts['sheet'] = name
json.dump(facts, open(f"{root}/{job['out']}/mipmaps.json", 'w'), indent=2)
for r in rows:
    print(f"mip: zoom {r['zoom']}, mipmaps {'on ' if r['mipmaps'] else 'off'}: {r['mipLevels']} levels, edge {r['edge']}, flicker {r['flickerPercent']} %  box {r['box']}")
print(f'mip: {name}')
