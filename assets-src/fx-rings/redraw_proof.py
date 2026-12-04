#!/usr/bin/env python3
"""The sheet of the redraw of a heal, a level earned and a revive inside LR290 and LR328
(game-plan/LEAD-RULINGS.md l.377, l.415; the lead's ruling of Dec 3, 2026, 12:32 PM MT: "as separated segments
or rising motes on the knight, a sheet at play size and a crowd still to me before the rev"): the three at play
size in the wide window on LA1.1's painted floor, tick by tick at 100 and 300 percent, beside what the branch
painted before; and two crowd stills, written beside the sheet as they came from the page.

Run from the repository's root, after the stills (each run packs the art first into its own out folder):
    B="node src/world/effects/dev/still.mjs --windows wide"
    $B --rings --out out/work/lr290/page
    $B --tick 942 --more 943,945,948,951,955,960 --out out/work/lr290/heal
    $B --tick 9046 --more 9047,9049,9052,9055,9059,9064 --out out/work/lr290/level2
    $B --tick 9046 --more 9047,9049,9052,9055,9059,9064 --ringas level:revive --out out/work/lr290/revive
    $B --tick 11560 --more 11561,11563,11566,11569,11573,11578 --ringas level:revive --out out/work/lr290/revive2
  and, for the row "before", in a detached worktree of the commit before the redraw (8070c30d):
    $B --tick 945 --more 948,951 --out out/work/before/heal
    $B --tick 9049 --more 9052,9055 --out out/work/before/level
  copied to out/work/lr290/before/.
    python3 assets-src/fx-rings/redraw_proof.py

The stills are the real rules ridden by the dev page's own rider, seed of the facts (NOT a committed replay).
No ride of the page revives the knight: `--ringas level:revive` has the scene's ring of a level earned painted
by the revive's painter (dev.ts, ringAs), at the place and the moment of that level; the row says so. One JPEG
of quality 90 and two PNGs into assets-src/fx-rings/proof/. Nothing is repainted.
"""
import json, os, shutil, sys
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-greatsword'))
from swing_proof import BG, INK, PAD, ROOT, font  # noqa: E402

W = 2400                      # the sheet's width, in pixels: the page's own
OUT = os.path.join(ROOT, 'out', 'work', 'lr290')
PROOF = os.path.join(HERE, 'proof')
RIDE = "Ridden by the dev page's own rider on the real rules, seed 20261202 (NOT a committed replay)"
UP = 60                       # a cut is centred this many pixels above the knight's place: his picture stands up from it
OFFSETS = (1, 2, 4, 7, 10, 14, 19)   # the ticks after the event that the rows show (a ring lives 21 ticks: LIFE_S.ring at the rules' 60 a second)


def stills(folder):
    out = {}
    for name in sorted(os.listdir(os.path.join(OUT, folder))):
        if name.startswith('FACTS') and name.endswith('.json'):
            for r in json.load(open(os.path.join(OUT, folder, name))).get('stills', []):
                if isinstance(r, dict) and r.get('mode') == 'painted':
                    out[r['tick']] = r
    return out


def picture(folder, tick):
    return Image.open(os.path.join(OUT, folder, f'level-wide-t{tick}-painted.png')).convert('RGB')


def about(im, cx, cy, w, h):
    x = min(max(round(cx - w / 2), 0), im.width - w)
    y = min(max(round(cy - h / 2), 0), im.height - h)
    return im.crop((x, y, x + w, y + h))


def big(im, k):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


def row(label, images=(), gap=PAD, size=26):
    f = font(size)
    step = size + 8
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    lines, line = [], ''
    for word in label.split(' '):
        if line and probe.textlength(f'{line} {word}', font=f) > W - 2 * PAD:
            lines.append(line)
            line = word
        else:
            line = f'{line} {word}' if line else word
    lines.append(line)
    top = PAD + step * len(lines) + 6
    need = sum(i.width for i in images) + gap * (len(images) + 1)
    if need > W:
        raise SystemExit(f'a row of {need} px is wider than the sheet ({W}): {label[:60]}')
    sheet = Image.new('RGB', (W, top + (max(i.height for i in images) + PAD if images else 0)), BG)
    d = ImageDraw.Draw(sheet)
    for n, text in enumerate(lines):
        d.text((PAD, PAD + step * n), text, fill=INK, font=f)
    x = gap
    for i in images:
        sheet.paste(i, (x, top))
        x += i.width + gap
    return sheet


def event(facts, kind):
    """The place in the window of the newest event of a kind that the first still of a folder lists."""
    first = facts[min(facts)]
    got = [e for e in first.get('recent', []) if e['type'] == kind]
    if not got:
        raise SystemExit(f'no {kind} in the first still of the folder')
    return got[-1]


def three(folder, kind, what, note):
    facts = stills(folder)
    e = event(facts, kind)
    ticks = [e['tick'] + o for o in OFFSETS]
    missing = [t for t in ticks if t not in facts]
    if missing:
        raise SystemExit(f'{folder}: no still of ticks {missing}')
    bodies = sorted({facts[t]['bodies'] for t in ticks})
    small = [about(picture(folder, t), e['px'], e['py'] - UP, 320, 300) for t in ticks]
    large = [big(about(picture(folder, t), e['px'], e['py'] - UP, 250, 250), 3) for t in ticks[2:5]]
    said = ', '.join(f'+{o}' for o in OFFSETS)
    return [
        row(f'{what} AT 100 PERCENT, the wide window (80 px a L): the ticks {said} after the event of tick {e["tick"]} ({bodies[0] if bodies[0] == bodies[-1] else f'{bodies[0]} to {bodies[-1]}'} bodies on the field). {note} {RIDE}.', small, gap=16),
        row(f'The ticks +{OFFSETS[2]}, +{OFFSETS[3]}, +{OFFSETS[4]} at 300 percent (enlarged for the reader: not the game\'s size).', large, gap=16),
    ]


def main():
    os.makedirs(PROOF, exist_ok=True)
    rows = [row('DUSK KNIGHT: A HEAL, A LEVEL EARNED AND A REVIVE REDRAWN INSIDE LR290 AND LR328. NOT ON MAIN: the branch agent/world-effects, the sheet before the rev.', size=40),
            row('LR290 (game-plan/LEAD-RULINGS.md l.377): danger alone owns the closed loop, the moving front and glow on the floor; a ring-shaped harmless cue is broken into separated segments. '
                'LR328 (l.415): a harmless effect that spreads is things in motion, never a line that travels; glow sits on a thing or a body, never on the bare floor. '
                'Before: each of the three was a closed ring of light that opened about the knight. Now: a heal is green motes that rise on the knight and his horse; a level earned is a short starburst on his breast and gold motes that rise on him; '
                'a revive is the larger starburst, more gold motes, and five separated dashes of paint (no light) that stand still on the floor before and beside him. '
                'No new picture was generated: the mote and the dash are cut by script (cut.py) from the kept original of this part (generated, gpt_image_2_6_flare); the green of a heal is the painter\'s tint. '
                'The faint gold round on the grass in the crowd rows is the Censer\'s ground (another piece, not redrawn here); the blue-white and gold glints at his feet are the gem\'s and the pickup\'s (built after these).')]

    # before: what the branch painted at the commit before the redraw
    before = []
    for folder, tick in (('before/heal', 948), ('before/level', 9052)):
        facts = stills(folder)
        if tick not in facts:
            raise SystemExit(f'{folder}: no still of tick {tick}')
        kind = 'heal' if folder.endswith('heal') else 'level'
        ev = [e for f in facts.values() for e in f.get('recent', []) if e['type'] == kind]
        if not ev:
            raise SystemExit(f'{folder}: the stills list no {kind}')
        e = ev[-1]
        cut = about(picture(folder, tick), e['px'], e['py'] - UP, 320, 300)
        before += [cut, big(about(picture(folder, tick), e['px'], e['py'] - UP, 250, 250), 3)]
    rows.append(row('BEFORE (commit 8070c30d of this branch, the same ride): a heal at tick 948 and a level earned at tick 9052, each at 100 and at 300 percent. A closed ring of light that opens on the floor about the knight: the breach.', before, gap=16))

    rows += three('heal', 'heal', 'NOW, A HEAL', 'Ten green motes, born one after another, rise on the knight and his horse and fade; nothing lies on the floor.')
    rows += three('level2', 'level', 'NOW, A LEVEL EARNED', 'A starburst on his breast, gone by half of the life, and fourteen gold motes that rise on him. (A heal follows at tick 9051: its green motes are in the later ticks.)')
    rows += three('revive', 'level', 'NOW, A REVIVE (A STAND-IN FOR THE MOMENT: no ride of the page revives him, so the ring of the level earned at this tick is painted by the revive\'s painter; the picture is the revive\'s own)',
                  'The larger starburst, eighteen gold motes, and five dashes of eight places on the floor, laid as paint: none behind him, where the scene\'s order would lay a dash over his picture.')
    rows += three('revive2', 'level', 'NOW, A REVIVE IN THE CROWD (the same stand-in, a later level)', 'The crowd of this ride stands beside him, not on him. A dash is laid over a body that stands on it (the scene lists a ring after the bodies): the fault is named in the mail.')

    # the two crowd stills, whole, as the page wrote them
    crowd = []
    for folder, kind, off, what in (('revive2', 'level', 4, 'A Revive In The Crowd Painted At A Level Earned'), ('level2', 'level', 4, 'A Level Earned In The Crowd')):
        facts = stills(folder)
        e = event(facts, kind)
        t = e['tick'] + off
        im = picture(folder, t)
        name = f'Dusk Knight - {what} Tick {t} With {facts[t]["bodies"]} Bodies Wide Not In Main Yet - {im.width}x{im.height}.png'
        shutil.copyfile(os.path.join(OUT, folder, f'level-wide-t{t}-painted.png'), os.path.join(PROOF, name))
        crowd.append((name, im, t, facts[t]['bodies']))
        print(f'wrote {name}')
    for name, im, t, bodies in crowd:
        rows.append(row(f'THE CROWD, THE WHOLE WINDOW AT 100 PERCENT: tick {t}, {bodies} bodies on the field. The same picture is beside this sheet as "{name}".', [im]))

    page = Image.open(os.path.join(OUT, 'page', 'rings-wide.png')).convert('RGB')
    third = page.height // 6
    rows.append(row('THE PAGE OF THE PAINTERS ALONE, flat ground, 100 percent: a heal, a level and a revive at 0, 0.1, 0.2, 0.35, 0.5, 0.65, 0.8 and 0.95 of the life. '
                    'The dark disc is the knight\'s place and radius (rider_body_radius_L); his picture stands above it, where the lights are laid.', [page.crop((0, 3 * third, page.width, page.height))]))

    sheet = Image.new('RGB', (W, sum(r.height for r in rows) + PAD), BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    name = f'Dusk Knight - A Heal A Level And A Revive Redrawn Inside LR290 At Play Size Tick By Tick With Before And A Crowd Not In Main Yet - {sheet.width}x{sheet.height}.jpg'
    for old in os.listdir(PROOF):
        if old.startswith('Dusk Knight - A Heal A Level And A Revive Redrawn Inside LR290') and old != name:
            os.remove(os.path.join(PROOF, old))
    sheet.save(os.path.join(PROOF, name), quality=90)
    print(f'wrote {name}  {os.path.getsize(os.path.join(PROOF, name))} bytes')


if __name__ == '__main__':
    main()
