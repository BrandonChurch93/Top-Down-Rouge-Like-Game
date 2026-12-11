#!/usr/bin/env python3
"""
One leaf of the game's own stills: the Blight Curse's thread where it leaves the KNIGHT and runs UP the screen,
at the window's own pixels. A look for a fault's row; it sets no two states side by side and claims no size or
place of the picture: what the cells' lines say (the step, the tick, the thread's length and way) is read from
the scan of the rules, and what the eye is asked to see is said as the eye's.

  node assets-src/fx-falcon/falcon_ride.mjs --weapon blight_curse --name curse --level LA1.1 --window wide --kept --dangers --out out/work/curse/rides
  node assets-src/fx-pyre/pyre_views.mjs --replay <the ride> --window wide --steps <each moment's step + AFTER, ...> --out out/work/curse/stills/up
  python3 assets-src/fx-curse/thread_look.py <the ride's scan> out/work/curse/stills/up --moments 2846,3391,8776 --main <8 letters> --head <8 letters> --out assets-src/fx-curse/proof

A moment is a step of the scan on which the rules list a thread whose near end is the knight's own place. The
cell is cut about the middle of the thread as the scan's view of that step places it (the still is AFTER steps
later: the knight has ridden on a little, so the cut is about the thread, not measured against it).
"""
import json
import math
import os
import sys

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-snare'))
from snare_sheet import BOLD, DIM, FONT, GROUND, INK, PARTNER, fit_text, head_of, save_under  # noqa: E402

AFTER = 3            # PICK: the still stands this many steps after the thread is laid (the vine has grown out)
CELL = (640, 480)    # PICK, px of the window: holds the knight and a thread of the data's reach at the first minutes' view


def arg(name, default=None):
    if name in sys.argv:
        return sys.argv[sys.argv.index(name) + 1]
    if default is None:
        raise SystemExit(f'thread look: {name} is needed')
    return default


def main():
    scan_path, stills = sys.argv[1], sys.argv[2]
    moments = [int(v) for v in arg('--moments').split(',')]
    main8, head8, out = arg('--main'), arg('--head'), arg('--out')
    scan = json.load(open(scan_path))
    views = json.load(open(os.path.join(stills, 'views.json')))
    lines = {l['step']: l for l in scan['lines']}
    cells = []
    for step in moments:
        l = lines.get(step)
        if l is None or l['overlay'] is not None:
            raise SystemExit(f'thread look: step {step} is no step of the scan with the field open')
        own = [s for s in l['shapes'] if s['kind'] == 'capsule' and abs(s['x0'] - l['x']) < 1e-6 and abs(s['y0'] - l['y']) < 1e-6]
        if len(own) != 1:
            raise SystemExit(f'thread look: step {step} lists {len(own)} threads from the knight\'s place, one wanted')
        s = own[0]
        dx, dy = s['x1'] - s['x0'], s['y1'] - s['y0']
        if not dy < 0:
            raise SystemExit(f'thread look: the thread of step {step} does not run up the screen')
        im = Image.open(os.path.join(stills, f's{step + AFTER}.png')).convert('RGB')
        W, H = im.size
        if (W, H) != (1920, 1080) and '--any-size' not in sys.argv:
            raise SystemExit(f'thread look: the still is {W}x{H}, not the wide window')
        per = W / l['view']['w']
        mx = W / 2 + ((s['x0'] + s['x1']) / 2 - l['view']['x']) * per
        my = H / 2 + ((s['y0'] + s['y1']) / 2 - l['view']['y']) * per
        x0 = min(max(int(round(mx - CELL[0] / 2)), 0), W - CELL[0])
        y0 = min(max(int(round(my - CELL[1] / 2)), 0), H - CELL[1])
        cells.append({'step': step, 'still': step + AFTER, 'tick': l['tick'], 'form': l['form'], 'rank': l['rank'], 'per': per,
                      'long': math.hypot(dx, dy), 'way': math.degrees(math.atan2(-dy, dx)), 'near': l['inView'],
                      'cut': im.crop((x0, y0, x0 + CELL[0], y0 + CELL[1]))})
    if not str(views['commit']).startswith(head8) or views['dirty']:
        raise SystemExit(f"thread look: the stills are of {views['commit']} (dirty: {views['dirty']}), not of the head named with a clean tree")
    held = {r['name'] for r in views['stills']}
    for c in cells:
        if f"s{c['still']}" not in held:
            raise SystemExit(f"thread look: views.json holds no still of step {c['still']}")
    gap, strip = 8, 74
    cols = 2 if len(cells) > 3 else len(cells)
    rows = (len(cells) + cols - 1) // cols
    Wl = cols * CELL[0] + (cols - 1) * gap
    head = [
        ("THE BLIGHT CURSE'S THREAD IS LAID THROUGH THE KNIGHT where the foe it strikes stands up the screen from him. The game's own built page of head " + head8 + " over main " + main8 + ", the darkest floor (LA1.1), the computer's window at its own pixels, no other scale; a ride of the real rules with the Blight Curse from the start, seed " + str(scan['seed']) + ". A working picture under the guard: nothing here is called finished or judged.", INK),
        ("WHAT THE EYE IS ASKED TO SEE (the eye's, not measured): the rules lay the thread from the knight's place on the ground, his horse's feet, to the foe's; the scene lays it over every body; so a thread that runs up the screen is drawn across the horse and the rider. A thread that runs down the screen leaves from under the hooves and crosses nothing of him.", INK),
        ("Over each cell, from the scan of the rules (STATED, not read from the picture): the step the thread was laid, the still's step, the tick, the weapon's form and rank, the thread's length and its way (0 to the right, 90 straight up the screen), the bodies in the view.", DIM),
        (PARTNER, INK),
    ]
    title_h = 60
    hl, f, hh = head_of(head, Wl, size=17, lead=22, top=title_h)
    Hl = hh + rows * (strip + CELL[1]) + (rows - 1) * gap
    leaf = Image.new('RGB', (Wl, Hl), GROUND)
    dr = ImageDraw.Draw(leaf)
    dr.text((16, 16), "DUSK KNIGHT  ·  THE BLIGHT CURSE'S THREAD THROUGH THE KNIGHT", font=fit_text(dr, "DUSK KNIGHT  ·  THE BLIGHT CURSE'S THREAD THROUGH THE KNIGHT", BOLD, 28, Wl - 32), fill=INK)
    for text, ink, y in hl:
        dr.text((16, y), text, font=f, fill=ink)
    for i, c in enumerate(cells):
        x = (i % cols) * (CELL[0] + gap)
        y = hh + (i // cols) * (strip + CELL[1] + gap)
        l1 = f"the thread laid on step {c['step']}, the still stands on step {c['still']} · tick {c['tick']}"
        l2 = f"{c['form']}, rank {c['rank']} · {c['long']:.2f} L long, its way {c['way']:.0f} degrees · {c['near']} bodies in the view · {c['per']:.1f} px a L"
        dr.text((x + 6, y + 8), l1, font=fit_text(dr, l1, BOLD, 16, CELL[0] - 12), fill=INK)
        dr.text((x + 6, y + 36), l2, font=fit_text(dr, l2, FONT, 15, CELL[0] - 12), fill=DIM)
        leaf.paste(c['cut'], (x, y + strip))
    os.makedirs(out, exist_ok=True)
    name = f"Dusk Knight - The Blight Curse thread laid through the knight in the game, the darkest floor, computer - main {main8} - {Wl}x{Hl}.jpg"
    q = save_under(leaf, os.path.join(out, name))
    print(f'thread look: {name}: {os.path.getsize(os.path.join(out, name))} B, quality {q}, {len(cells)} cells')


if __name__ == '__main__':
    main()
