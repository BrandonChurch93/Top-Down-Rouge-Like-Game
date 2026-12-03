#!/usr/bin/env python3
"""The proof of what a death and a hit read of their item since kit/REQUESTS.md R15 and R16: the way of the
blow, the dead body's id (a body of stone throws grit), its form (an elite, a giant), on the dev page's strips
at 400 percent, and a crowd's deaths in the real level at 100 and at 400 percent beside the approved FX4-3.

Run from the repository's root, after
    node src/world/effects/dev/still.mjs --strips --only death
    node src/world/effects/dev/still.mjs --strips --only hit-ways
    node src/world/effects/dev/still.mjs --tick <n> --windows wide --out out/work/effects-r15
    python3 assets-src/fx-steel/ways_proof.py <n>
It reads the strips of out/work/effects/ and the level's still and facts of out/work/effects-r15/ (the real
rules ridden by the dev page's own rider with the seed of the facts, NOT a committed replay: a committed
replay is refused until it is ridden again), and the approved picture out of git (origin/main, never checked
out), and writes one JPEG of quality 92 into assets-src/fx-steel/proof/. Nothing is repainted.
"""
import json, os, sys
from PIL import Image
from proof import BODY_PX, GAME_BODY_L, OUT, ROOT, approved, cells
from level_proof import labelled, save

ZOOM = 4
CROP = 300      # the side of the square cut about the level's deaths, in pixels of the window
KEEP = 0.8      # the share of a strip's cell kept about its middle


def stack(blocks, gap=0):
    w = max(b.width for b in blocks)
    sheet = Image.new('RGB', (w, sum(b.height for b in blocks) + gap * (len(blocks) - 1)), (24, 24, 28))
    y = 0
    for b in blocks:
        sheet.paste(b, (0, y))
        y += b.height + gap
    return sheet


def main():
    tick = int(sys.argv[1])
    level = os.path.join(ROOT, 'out', 'work', 'effects-r15')
    facts = json.load(open(os.path.join(level, f'FACTS-t{tick}.json')))
    still = next(s for s in facts['stills'] if s['mode'] == 'painted')
    px = still['pxPerL']
    blocks = []
    for name, n, words in (
        ('death-ways-blood-on', 8, 'R15, blood on: one moment of a death (three tenths of its life), the blow from eight ways; the dark dot is where the knight stands. The spray flies to the side the blow went and leans by it; the embers and splinters are thrown off the body, away from him.'),
        ('death-ways-blood-off', 8, 'R15, blood off: the same eight ways, grit and embers in the spray\'s place.'),
        ('hit-ways', 8, 'R15, a hit on a living body from the same eight ways: its embers fly the blow\'s way.'),
        ('death-stone-blood-on', 8, 'R16, a body of stone (look enemy_la1_gargoyle_hound) with blood ON, eight moments of its life: grit, never blood. The body itself is its own painter\'s and is not drawn here.'),
    ):
        blocks.append(labelled(f'{words} Dev page, {px:g} pixels a L (the wide window), 400 percent.', [cells(f'strip-{name}-{ZOOM}x.png', n, KEEP)]))
    for name, words in (
        ('death-elite-blood-on', 'R16, an elite\'s death (form elite, the data\'s elite radius: the thin ring), blood on, eight moments: larger by its radius, one spray, away from the knight; none towards him.'),
        ('death-giant-blow', 'R16, the blow that kills a giant (form giant, the data\'s giant radius: the thin ring), eight moments: the flash, the dust and the splinters only, none larger than the pack keeps pixels for; its spray comes at the end of its own death keys.'),
    ):
        strip = cells(f'strip-{name}-{ZOOM}x.png', 8, KEEP)
        blocks.append(labelled(f'{words} Dev page, 200 percent.', [strip.resize((strip.width // 2, strip.height // 2), Image.LANCZOS)]))
    # the level: the youngest deaths in the view, and a square about their middle
    shot = Image.open(os.path.join(ROOT, still['file'])).convert('RGB')
    kills = [r for r in still['recent'] if r['type'] == 'kill' and r['inView']]
    cx = round(sum(k['px'] for k in kills) / len(kills))
    cy = round(sum(k['py'] for k in kills) / len(kills)) - CROP // 8
    x0 = min(max(cx - CROP // 2, 0), shot.width - CROP)
    y0 = min(max(cy - CROP // 2, 0), shot.height - CROP)
    cut = shot.crop((x0, y0, x0 + CROP, y0 + CROP))
    big = cut.resize((CROP * ZOOM, CROP * ZOOM), Image.NEAREST)
    f = GAME_BODY_L * px * ZOOM / BODY_PX
    ref = approved('FX4-3', 'on', 1)
    ref = ref.resize((round(ref.width * f), round(ref.height * f)), Image.LANCZOS)
    ages = ', '.join(str(tick - k['tick']) for k in kills)
    blocks.append(labelled(
        f'The real level LA1.1 at tick {tick}, wide window, blood on: the rules ridden by the dev page\'s own rider, seed {facts["seed"]} '
        f'(NOT the committed replay, which is refused until it is ridden again). {len(kills)} deaths in the last half second, '
        f'{ages} ticks old; the scene gives each burst the way of the blow, the body\'s id and its form. Left: the cut at 100 percent. '
        f'Middle: the same cut at 400 percent, pixel by pixel. Right: approved FX4-3 moment 1, scaled so that its Boar Raider is as tall as the game\'s at 400 percent.',
        [cut, big, ref]))
    save(stack(blocks), 'Steel death by the way of the blow, a stone body, an elite and a crowd in the level at 400 percent beside FX4-3')


if __name__ == '__main__':
    main()
