#!/usr/bin/env python3
"""The proof sheet of a big body's death spray (the Giant Boar Raider's): the spray as the game's painter lays
it, over the giants' last death key, at the size of the game and at 400%, beside the approved FX4-3.

Run from the repository's root, after
    node src/world/effects/dev/still.mjs --strips --only giant --giant <a checkout of assets-src/body-la1-giant-boar-raider of agent/world-giants>
    python3 assets-src/fx-steel/giant_proof.py
It reads the strips of out/work/effects/ (made by the dev page through the game's own painter, at the wide
window's pixels a L; the body under the spray is the giants' key, faded by the page as the giants' painter
fades it, NOT that painter itself) and the approved pictures out of git (origin/main, never checked out), and
writes one JPEG of quality 92 into assets-src/fx-steel/proof/. Nothing is repainted. No approved picture of a
giant's death exists: FX4-3, the regular death with blood, is the one it answers to.
"""
import io, os, subprocess
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'out', 'work', 'effects')
APPROVED = 'references/approved/Dusk Knight - Approved - FX4-3_m{n} - Steel death with blood on moment {n} of 3 - {w}x941.png'
BODY_PX = 430          # MEASURED on FX4-3_m1 (proof.py): the middle Boar Raider, head to heel, in pixels of the picture
GAME_BODY_PX = 44      # the plan's drawn length of a regular body at the wide window (proof.py: 0.55 L of 80 px)
ZOOM = 4
PAD, BG, INK = 24, (24, 24, 28), (236, 236, 230)


def font(size):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',):
        if os.path.exists(f):
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()


def strip(label, zoom):
    return Image.open(os.path.join(OUT, f'strip-giant-spray-{label}-{zoom}x.png')).convert('RGB')


def approved(n):
    path = APPROVED.format(n=n, w=1672 if n == 1 else 1671)
    raw = subprocess.run(['git', 'show', f'origin/main:{path}'], cwd=ROOT, capture_output=True, check=True).stdout
    im = Image.open(io.BytesIO(raw)).convert('RGB')
    k = GAME_BODY_PX * ZOOM / BODY_PX
    return im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)


rows = []
for label, words in (('blood-on', 'blood on'), ('blood-off', 'blood off: dark grit'), ('facing-left', 'blood on, the body facing left: the same, mirrored')):
    rows.append((f'100%: the spray over the whole of its life, {words}', [strip(label, 1)]))
for label, words in (('blood-on', 'blood on'), ('blood-off', 'blood off')):
    big = strip(label, ZOOM)
    half = big.width // 2
    rows.append((f'400%, {words}: the first half of its life', [big.crop((0, 0, half, big.height))]))
    rows.append((f'400%, {words}: the second half', [big.crop((half, 0, big.width, big.height))]))
rows.append(('Approved FX4-3, moments 1 to 3 (the regular death with blood), scaled so its Boar Raider is as tall as the game\'s at 400%. No approved picture of a giant\'s death exists.', [approved(n) for n in (1, 2, 3)]))

f = font(26)
width = max(sum(i.width for i in ims) + PAD * (len(ims) - 1) for _, ims in rows) + 2 * PAD
height = PAD + sum(40 + max(i.height for i in ims) + PAD for _, ims in rows)
sheet = Image.new('RGB', (width, height), BG)
d = ImageDraw.Draw(sheet)
y = PAD
for text, ims in rows:
    d.text((PAD, y), text, fill=INK, font=f)
    y += 40
    x = PAD
    for im in ims:
        sheet.paste(im, (x, y))
        x += im.width + PAD
    y += max(i.height for i in ims) + PAD
os.makedirs(os.path.join(ROOT, 'assets-src', 'fx-steel', 'proof'), exist_ok=True)
for old in os.listdir(os.path.join(ROOT, 'assets-src', 'fx-steel', 'proof')):
    if old.startswith('Dusk Knight - The Giant Boar Raider death spray'):
        os.remove(os.path.join(ROOT, 'assets-src', 'fx-steel', 'proof', old))
name = f'Dusk Knight - The Giant Boar Raider death spray over its last death key at 100 and 400 percent beside FX4-3 - {sheet.width}x{sheet.height}.jpg'
sheet.save(os.path.join(ROOT, 'assets-src', 'fx-steel', 'proof', name), quality=92)
print(name)
