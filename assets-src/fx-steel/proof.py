#!/usr/bin/env python3
"""The proof sheet of the Steel death: the approved pictures FX4-3 (blood on) and FX4-2 (blood off) beside the
death as the game's painter lays it, at the size of the game.

Run from the repository's root, after `node src/world/effects/dev/still.mjs --strips`:
    python3 assets-src/fx-steel/proof.py
It reads the strips of out/work/effects/ (made by the dev page through the game's own painters, at the wide
window's 80 pixels a L) and the approved pictures out of git (origin/main, never checked out), and writes one
JPEG of quality 92 into assets-src/fx-steel/proof/. An approved picture is scaled so that its Boar Raider is as
tall as the game's (the measure BODY_PX below is taken on the approved picture; the game's is the plan's drawn
length times the window's pixels a L). Nothing is repainted.
"""
import io, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'out', 'work', 'effects')
APPROVED = 'references/approved/Dusk Knight - Approved - {key} - Steel death with blood {word} moment {n} of 3 - {w}x941.png'
BODY_PX = 430          # MEASURED on FX4-3_m1 and FX4-2_m1: the middle Boar Raider, head to heel, in pixels of the picture
GAME_BODY_L = 0.55     # game-plan/BALANCE-feel.md l.235: Fodder, drawn length (the bodies' part.json holds the same pick)
PAD, BG, INK = 24, (24, 24, 28), (236, 236, 230)
CELL_KEEP = 0.72       # the share of a strip's cell kept, about its middle: the page's cell is wider than the effect


def approved(key, word, n):
    w = 1672 if n == 1 else 1671
    path = APPROVED.format(key=f'{key}_m{n}', word=word, n=n, w=w)
    raw = subprocess.run(['git', 'show', f'origin/main:{path}'], cwd=ROOT, capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(raw)).convert('RGB')


def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def cells(strip, n, keep):
    im = Image.open(os.path.join(OUT, strip)).convert('RGB')
    cw = im.width // n
    k = round(cw * keep)
    out = Image.new('RGB', (k * n, im.height))
    for i in range(n):
        x = i * cw + (cw - k) // 2
        out.paste(im.crop((x, 0, x + k, im.height)), (i * k, 0))
    return out


def row_of(images, gap=PAD):
    h = max(i.height for i in images)
    w = sum(i.width for i in images) + gap * (len(images) - 1)
    out = Image.new('RGB', (w, h), BG)
    x = 0
    for i in images:
        out.paste(i, (x, (h - i.height) // 2))
        x += i.width + gap
    return out


def main():
    facts = json.load(open(os.path.join(OUT, 'FACTS-strips.json')))
    px = facts['stills'][0]['pxPerL']
    n = len(facts['stills'][0]['shares'])
    rows = []
    for word, key, strip in (('on', 'FX4-3', 'death-blood-on'), ('off', 'FX4-2', 'death-blood-off')):
        for zoom in (4, 1):
            f = GAME_BODY_L * px * zoom / BODY_PX
            ref = [approved(key, word, m) for m in (1, 2, 3)]
            ref = [r.resize((round(r.width * f), round(r.height * f)), Image.LANCZOS) for r in ref]
            mine = cells(f'strip-{strip}-{zoom}x.png', n, CELL_KEEP)
            label = (f'Blood {word}. Above: approved {key}, its three moments, scaled so that its Boar Raider is as tall as the game\'s '
                     f'at {zoom * 100} percent. Below: the death as the game lays it at {zoom * 100} percent of the wide window, '
                     f'eight moments of its life from its first tick to its last.')
            rows.append((label, row_of(ref), mine))
    extra = []
    for name, text in (('hit', 'A weapon\'s hit on a living body, eight moments, 400 percent.'), ('guard', 'A hit a guard halved: the cold glint, eight moments, 400 percent.'),
                       ('hit-half-bright', 'The same hit with vfx_brightness_pct at 50, 400 percent.')):
        extra.append((text, cells(f'strip-{name}-4x.png', n, CELL_KEEP).crop((0, 60, round(512 * CELL_KEEP) * n, 420))))
    width = max(max(r.width, m.width) for _, r, m in rows) + 2 * PAD
    f1 = font(22)
    height = PAD
    for _, r, m in rows:
        height += 34 + r.height + 8 + m.height + PAD
    height += sum(30 + e.height + PAD // 2 for _, e in extra)
    sheet = Image.new('RGB', (width, height), BG)
    d = ImageDraw.Draw(sheet)
    y = PAD
    for label, r, m in rows:
        d.text((PAD, y), label, fill=INK, font=f1)
        y += 34
        sheet.paste(r, (PAD, y)); y += r.height + 8
        sheet.paste(m, (PAD, y)); y += m.height + PAD
    for text, e in extra:
        d.text((PAD, y), text, fill=INK, font=f1)
        sheet.paste(e, (PAD, y + 30))
        y += 30 + e.height + PAD // 2
    os.makedirs(os.path.join(os.path.dirname(__file__), 'proof'), exist_ok=True)
    name = f'Dusk Knight - Steel death blood on and off beside FX4-3 and FX4-2 at the game size - {sheet.width}x{sheet.height}.jpg'
    path = os.path.join(os.path.dirname(__file__), 'proof', name)
    sheet.save(path, quality=92)
    print(path, sheet.size, os.path.getsize(path))


if __name__ == '__main__':
    main()
