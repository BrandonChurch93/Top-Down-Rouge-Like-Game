# The one sheet of border.mjs a reader looks at. For the first window of the job (the wide one where it was
# taken), a row a view (the closest above, the widest ring below): the same spot of the level at 800 percent
# with NO border around a frame (the red control, left), with the border laid (middle) and with twice the
# border (right). The spot is where the red control differs most from the laid border: a neighbour's line
# at a frame's edge on the left, none in the middle and on the right. JPEG 92.
import json
import sys
from PIL import Image

job_path, root = sys.argv[1:3]
job = json.load(open(job_path))
TIMES = 8
CW, CH = 96, 54
GAP = 8

stills = [s for s in job['stills'] if s['window'] == job['stills'][0]['window']]
tiles = []
for s in stills:
    at = s['control']['at'] or [s['width'] // 2, s['height'] // 2]
    x0 = min(max(at[0] - CW // 2, 0), s['width'] - CW)
    y0 = min(max(at[1] - CH // 2, 0), s['height'] - CH)
    for key in ('none', 'laid', 'twice'):
        tiles.append(Image.open(f"{root}/{s[key]}").convert('RGB').crop((x0, y0, x0 + CW, y0 + CH)).resize((CW * TIMES, CH * TIMES), Image.NEAREST))

rows = len(stills)
sheet = Image.new('RGB', (CW * TIMES * 3 + GAP * 2, CH * TIMES * rows + GAP * (rows - 1)), (0, 0, 0))
for i, t in enumerate(tiles):
    sheet.paste(t, ((i % 3) * (CW * TIMES + GAP), (i // 3) * (CH * TIMES + GAP)))
name = f"{job['out']}/Dusk Knight - a frame's edge at 800 percent with no border, {job['laid']} px and {job['twice']} px, the closest view above and the widest ring below - {sheet.width}x{sheet.height}.jpg"
sheet.save(f'{root}/{name}', 'JPEG', quality=92)
print(f'border: {name}')
