"""MISSING sheets: things the painted screens use that the kit has no piece for. Crops only, labelled, same pt rulers as the compare sheets."""
from kc import *
import sys
def msheet(name, items, Z=6.0, W=1500, maxpx=990000):
    while True:
        cells = []
        for it in items:
            key, box, lab = it[:3]; zz = Z * (it[3] if len(it) > 3 else 1)
            im, k = ref(key); x0, y0, x1, y1 = box
            c = im.crop((round(x0 * k), round(y0 * k), round(x1 * k), round(y1 * k))).resize((max(1, round((x1 - x0) * zz)), max(1, round((y1 - y0) * zz))), LANCZOS)
            txt = f'{lab}\n{key} at ({x0:g}, {y0:g}) {x1 - x0:g} x {y1 - y0:g} pt, shown at {zz:.1f} px per pt'
            lines = []
            for para in txt.split('\n'):
                cur = ''
                for wd in para.split(' '):
                    if len(cur) + len(wd) + 1 > max(16, int(max(c.width, 150) / 6.3)): lines.append(cur); cur = wd
                    else: cur = (cur + ' ' + wd).strip()
                lines.append(cur)
            cw = max(c.width, 150) + 12; chh = c.height + 12 + 13 * len(lines) + 6
            cell = Image.new('RGB', (cw, chh), (28, 28, 34)); cell.paste(c, (6, 6)); d = ImageDraw.Draw(cell)
            for i, l in enumerate(lines): d.text((6, c.height + 10 + 13 * i), l, fill=(255, 224, 120) if i < len(lines) - 1 else (190, 190, 190), font=F)
            cells.append(cell)
        x = y = 6; rowh = 0; pos = []
        for cell in cells:
            if x + cell.width > W: x = 6; y += rowh + 6; rowh = 0
            pos.append((x, y)); x += cell.width + 6; rowh = max(rowh, cell.height)
        H = y + rowh + 6
        if W * H <= maxpx: break
        Z *= 0.92
    s = Image.new('RGB', (W, H), (16, 16, 20))
    for cell, p in zip(cells, pos): s.paste(cell, p)
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sheets', name + '.png'); s.save(out); print(out, s.size, W * H, f'{Z:.2f} px per pt')
which = sys.argv[1:]
def go(name, items, **kw):
    if not which or name in which: msheet(name, items, **kw)
go('missing_1', [
  ('UI62-1', (78,108,316,174), '1 Hanging red banner on a spear pole, gold trim, 12-point star (under VICTORY)', 0.5),
  ('UI62-1', (48,176,78,214), '2 Hourglass (Victory TIME)'),
  ('UI62-1', (153,176,186,214), '3 Skull, large (Victory KILLS)'),
  ('UI62-1', (262,178,296,212), '4 Level star, four-point (Victory LEVEL)'),
  ('UI62-1', (58,266,88,336), '5 Coin stacks as row bullets (Victory gold rows)', 0.6),
  ('UI58-3_m1', (52,378,76,399), '6 Horse head (card foot, mount line)'),
  ('UI58-3_m1', (216,378,244,399), '7 Whetstone bar (card foot, "Evolves with")'),
  ('UI58-3_m1', (186,291,204,308), '8 Horseshoe (Mutation tag)'),
  ('UI58-3_m1', (142,329,199,347), '9 Material pill, pale steel face ("Steel")'),
  ('UI58-3_m1', (44,374,352,402), '10 Card foot strip: thin rule above, upright rule between the halves', 0.4),
], Z=8.0)
go('missing_2', [
  ('UI68-3_m1', (268,794,315,838), '11 Open book (Main menu CODEX)', 0.8),
  ('UI68-3_m1', (146,791,187,839), '12 Horse head, gold (Main menu STABLE)', 0.8),
  ('UI68-3_m1', (69,776,128,805), '13 NEW tag, gold, notched ends', 0.9),
  ('UI73-3_m1', (117,320,135,341), '14 Padlock (Loadout locked tile)'),
  ('UI73-3_m1', (129,514,181,535), '15 Price: coin stack and number'),
  ('UI69-3_m2', (52,525,85,556), '16 Warning triangle', 0.8),
  ('R6UI85-3_m1', (27,704,50,730), '17 Reroll glyph'),
  ('R6UI85-3_m1', (119,705,141,730), '18 Hold glyph (bookmark)'),
  ('R6UI85-3_m1', (204,704,228,730), '19 Banish glyph'),
  ('R6UI85-3_m1', (300,707,325,729), '20 Skip glyph'),
  ('UI74-3_m1', (23,241,72,294), '21 Turn arrow in its box (Outfitter)', 0.7),
  ('UI75-3_m1', (15.7,24.9,75.2,88.1), '22 Back arrow in its box (Store)', 0.6),
  ('UI69-4_m6', (566,172,592,203), '23 Stepper arrow head, gold bevelled (lying phone picture)'),
  ('UI83-1_m2', (350,133,393,163), '24 Chest button, pointed plate with a chest (HUD)', 0.8),
  ('UI83-1_m2', (36,57,56,66), '25 READY tag above a slot'),
  ('UI71-3_m1', (48,360,74,388), '26 Tick on a cleared level seal'),
], Z=8.0)
go('missing_3', [
  ('UI68-3_m1', (22,397,372,636), '27 Tall gold panel (Main menu RESUME card): gold face 239 pt high, picture well, corner rivets', 0.26),
  ('UI68-3_m1', (22,643,372,717), '28 Tall two-line iron button (LEVEL SELECT, 74 pt high)', 0.4),
  ('UI69-3_m1', (29,494,191,571), '29 Tall two-line iron button (Export save code, 77 pt high)', 0.45),
  ('UI69-3_m3', (201,541,361,589), '30 Disabled button (IMPORT greyed)', 0.5),
  ('UI69-4_m6', (285,212,770,292), '31 Selected-row frame: gold line with glow, cut corners (lying phone picture)', 0.25),
  ('UI79-3_m1', (3,105,387,174), '32 Selected row, gold rim with glow (Codex achievements)', 0.3),
  ('UI73-3_m1', (9,268,387,285), '33 Section heading line: gold word, hairline, small diamond', 0.45),
  ('UI73-3_m1', (16,214,62,260), '34 Portrait frame, gold (Loadout RIDER)', 0.8),
  ('UI69-3_m2', (217,356,229,387), '35 Upright gold rule inside a row'),
  ('R6UI85-3_m1', (14,797,380,823), '36 Foot hint bar: thin gold line, end rivets, cut corners', 0.35),
  ('UI75-3_m1', (124,217,271,342), '37 Round medallion: double ring, four studs, side leaves', 0.3),
  ('UI59-3_m4', (160,190,232,236), '38 Seal on the top edge of the evolved card', 0.6),
], Z=8.0)
