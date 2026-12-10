#!/usr/bin/env python3
"""THE SEVEN ROWS THE KIT DRAWS BY CODE, AS THE GAME'S OWN PAINTER DRAWS THEM TODAY: ONE SHEET FOR THE LEAD'S LOOK
(KIT 82; work/OWED.md O1712: "the four rows not judged come to the lead's look on one sheet from the kit's builder",
and the mapper's pick that the three with no status come on the same sheet). A sheet, nothing built.

The rows are the register's own (public/assets/ui/kit/register.json, `by_code`): this script types none of them.
A row whose record holds the word `proposal` is NOT JUDGED; a row without it has NO STATUS in the register.
The stills are moments of the carried layouts drawn by the game's painter served from the source, at Text 100:

  node tests/world/kit/stills.mjs --source --windows wide,phoneUpright --without hatch --out out/work/code_bare boss_bar/bar_runner_paused
  node tests/world/kit/stills.mjs --source --windows wide,phoneUpright --out out/work/code \
      hud/hud_wave boss_bar/bar_giant boss_bar/bar_runner_running boss_bar/bar_runner_paused \
      codex_achievements/list_save_a codex_armoury/early resume_panel/incompatible \
      level_up/hand_tools_used_up chest/chest_summary_redraw_0
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_by_code.py "<main, short sha>" "<the head, in words>"

WHERE A ROW STANDS is read from the layout (src/ui/layouts/<screen>/<moment>_<family>.json): the first element
whose `part` or `icon` is the row's name, with its place in px of the still (a child's box is in its parent's, a
fill with no box of its own takes its track's). A fill wider than a cell is shown twice: its left end, and about
the end of its amount. Every px of a still is drawn as a whole square of sheet px (a window's own figure, WINDOWS),
none smoothed; an icon is drawn again larger.
The colours named under a fill are the still's own, the median along the filled part at a third and at two thirds
of its height; the px named under a
glyph are counted in its box of the still (INK_LIGHT, GROUND_LIGHT): both MEASURED by this script.
ONE PAIR stands side by side (the steel under its hatch, and with the hatch left out): IT PROVES BEFORE IT WRITES that
the two stills differ inside the bar. Reads no clock and no random number.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE)); sys.path.insert(0, str(HERE / 'free'))
import proof_defeat_free as base    # noqa: E402

ROOT = base.ROOT
WORK = ROOT / 'out/work/code'
LAYOUTS = ROOT / 'src/ui/layouts'
REGISTER = ROOT / 'public/assets/ui/kit/register.json'
# A window: its name, its family of layouts, its words, the sheet px a px of its still, the same for an icon drawn again alone.
WINDOWS = [('wide', 'computer', 'the computer', 3, 9), ('phoneUpright', 'upright_phone', 'the upright phone', 2, 6)]
# The moments drawn, the row seen in each (the first moment of a row's list that holds it is the row's use there).
MOMENTS = ['hud/hud_wave', 'boss_bar/bar_giant', 'boss_bar/bar_runner_running', 'boss_bar/bar_runner_paused',
           'codex_achievements/list_save_a', 'codex_armoury/early',
           'level_up/hand_tools_used_up', 'chest/chest_summary_redraw_0']
# What the script cannot read off a still, said under a row's name (each read from the layouts, see the report).
NOTES = {
    'bar.fill.gold': 'The Codex bar of the carried moment is filled 0.04 of its length: a sliver in the point of its well, and the colours under that cut are the point\'s shade. The gold is judged on the gate clock.',
    'bar.fill.steel': 'The paused clock lays a hatch over the steel (the layout\'s "gate clock hatch (paused, light slanted lines)"). As drawn it is no hatch: one flat pale wash '
                      'over its whole box, and the steel is seen at the bar\'s left end alone. Under it the same moment with the hatch left out, so that the steel itself is seen.',
    'icon.arrow': 'On the upright phone the row of the recipe stands at the foot of the scrolling detail in every carried moment of the Armoury and is cut by it. '
                  'Its other screen, the Resume panel, holds it under the pop-up and its dim layer in both moments that have it (discard_prompt, incompatible): not shown.',
    'icon.plus': 'On the upright phone cut by the foot of the scrolling detail, as the arrow is. Both glyphs are drawn with no soft px at their edge (the count under each cut): the slants of the arrow step.',
}
# A row seen again with what lies over it left out: (moment, the word of `--without`, the stills' folder). The tool's trial, NOT a moment of the game.
BARE = {'bar.fill.steel': ('boss_bar/bar_runner_paused', 'hatch', ROOT / 'out/work/code_bare')}
# SEEN BESIDE, not one of the seven: (moment, the element's name, the heading, the words).
BESIDE = [('resume_panel/incompatible', 'Close', 'BESIDE: icon.close',
           'SEEN BESIDE, on the dark box. Not a row by code: the kit\'s kept picture, a dark mark. On the Resume panel\'s pop-up it lies on the dark icon box and reads faintly '
           '(on the Level up screen and the Banish prompt it lies on gold). The three tools have a light copy by code (icon.hold.light and its fellows); the close mark has none.')]
# A glyph's edge, the measure's own: a px lighter than INK_LIGHT (of 255, its lightest channel) is the glyph's ink, one not
# lighter than GROUND_LIGHT is the ground; a px between the two is a soft px of the edge.
INK_LIGHT, GROUND_LIGHT = 200, 90
SHARE_IN = 0.2       # of the filled part's length, left out at each end where its colour is read
ROOM = 18            # px of the still shown about a place
ICON_ROOM = 70       # the same about an icon, so that what it stands between is seen
COL_W = 1770         # sheet px across a window's column: two cuts of a long bar and the room between
BETWEEN = 30
LABEL_W = 760
PAD = 36
GROUND, INK, SOFT, RULE = (22, 20, 18), (236, 230, 218), (166, 160, 150), (70, 64, 58)


def elements(moment, family):
    lay = json.loads((LAYOUTS / f'{moment}_{family}.json').read_text())
    out = []

    def walk(items, ox, oy, parent):
        for e in items:
            b = e.get('box') or [0, 0, parent[2], parent[3]]
            box = [ox + b[0], oy + b[1], b[2], b[3]]
            out.append((e, box, parent))
            walk(e.get('children', []), box[0], box[1], box)
    walk(lay['elements'], 0, 0, None)
    return lay['elements'][0]['box'][2], out


def uses(name):
    """Every moment drawn that holds the row, once a (moment, element's name without what differs by card)."""
    found, seen = [], set()
    for moment in MOMENTS:
        per = {}
        for window, family, *_ in WINDOWS:
            units, els = elements(moment, family)
            hit = next(((e, box, parent) for e, box, parent in els if name in (e.get('part'), e.get('icon')) and (e.get('amount') is None or e['amount'] > 0)), None)
            if hit: per[window] = (units, *hit)
        if len(per) < len(WINDOWS): continue
        what = per[WINDOWS[0][0]][1].get('name', '')
        if what in seen: continue
        seen.add(what)
        found.append((moment, what, per))
    return found


def count(name):
    n, files = 0, 0
    needles = (f'"part": "{name}"', f'"icon": "{name}"')
    for path in LAYOUTS.glob('*/*.json'):
        text = path.read_text()
        c = sum(text.count(k) for k in needles)
        n += c; files += bool(c)
    return n, files


def cuts(still, units, e, box, parent, is_icon, SCALE, LARGE):
    """The cuts of one use in one window: (picture, words)."""
    k = still.size[0] / units
    x0, y0, x1, y1 = box[0] * k, box[1] * k, (box[0] + box[2]) * k, (box[1] + box[3]) * k
    room = ICON_ROOM if is_icon else ROOM
    CUT_W = (COL_W - BETWEEN) // 2 // SCALE
    top, bottom = max(0, round(y0 - room)), min(still.size[1], round(y1 + room))

    def cut(a, b, scale=SCALE, t=top, bt=bottom):
        a, b = max(0, round(a)), min(still.size[0], round(b))
        im = still.crop((a, t, b, bt))
        return im.resize((im.size[0] * scale, im.size[1] * scale), Image.NEAREST)
    amount = e.get('amount')
    out = []
    if amount is None:
        out.append((cut(max(x0 - room, (x0 + x1) / 2 - CUT_W), min(x1 + room, (x0 + x1) / 2 + CUT_W)), f'{round(x1 - x0)} x {round(y1 - y0)} px of the still'))
        if is_icon:
            r = 3
            if is_icon == 'glyph':
                light = np.asarray(still.crop((round(x0), round(y0), round(x1), round(y1)))).max(axis=2)
                ink, soft = int((light > INK_LIGHT).sum()), int(((light > GROUND_LIGHT) & (light <= INK_LIGHT)).sum())
                out[0] = (out[0][0], out[0][1] + f'; {ink} px of ink, {soft} px between ink and ground')
            out.append((cut(x0 - r, x1 + r, LARGE, max(0, round(y0 - r)), min(still.size[1], round(y1 + r))), f'alone, {LARGE} x {LARGE}'))
        return out
    end = x0 + (x1 - x0) * amount
    # The filled part's colour at a third and at two thirds of its height: the median along it (a word over it is the fewer px).
    a = np.asarray(still)
    span = slice(round(x0 + (end - x0) * SHARE_IN), max(round(x0 + (end - x0) * SHARE_IN) + 1, round(end - (end - x0) * SHARE_IN)))
    colours = ['#%02X%02X%02X' % tuple(int(v) for v in np.median(a[round(y0 + (y1 - y0) * t), span], axis=0)) for t in (1 / 3, 2 / 3)]
    said = f'amount {amount:.2f} of {round(x1 - x0)} x {round(y1 - y0)} px; the filled part on the still at a third and at two thirds of its height: {colours[0]} and {colours[1]}'
    if x1 - x0 + 2 * ROOM <= 2 * CUT_W:
        out.append((cut(x0 - ROOM, x1 + ROOM), said + ' (the whole bar)'))
    else:
        out.append((cut(x0 - ROOM, x0 - ROOM + CUT_W), said + ' (its left end)'))
        out.append((cut(end - CUT_W / 2, end + CUT_W / 2), 'about the end of its amount'))
    return out


def sheet(main, head):
    register = json.loads(REGISTER.read_text())['by_code']
    f_title, f_name, f_text, f_small = base.font(62), base.font(46), base.font(30), base.font(27)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    rows = []
    for name in sorted(register, key=lambda n: ('proposal' not in register[n], n)):
        rec = register[name]
        judged = 'NOT JUDGED: the register calls it a proposal' if 'proposal' in rec else 'NO STATUS in the register'
        made = ', '.join(f'{k} {rec[k]}' for k in ('kind', 'top', 'bottom', 'gloss', 'stroke', 'face', 'content', 'line_pt', 'dash_pt', 'gap_pt', 'radius_pt') if k in rec)
        if rec.get('kind') == 'glyph': made = f"kind glyph, box {rec['box']}, {len(rec['strokes'])} stroke(s) of width {rec['strokes'][0]['width']}, ink: {rec['ink']}"
        n, files = count(name)
        us = uses(name)
        if not us: raise SystemExit(f'{name}: no moment drawn holds it')
        print(f'{name}: {judged}; {n} pieces in {files} layouts; shown: ' + '; '.join(f'{m} "{w}"' for m, w, _ in us))
        drawn = []
        for moment, what, per in us:
            cells = []
            for window, _, _, scale, large in WINDOWS:
                units, e, box, parent = per[window]
                path = WORK / moment.split('/')[0] / f"{moment.split('/')[1]}_{window}.png"
                if not path.exists(): raise SystemExit(f'the still {path.relative_to(ROOT)} is not made')
                cells.append(cuts(Image.open(path).convert('RGB'), units, e, box, parent, 'glyph' if rec.get('kind') == 'glyph' else False, scale, large))
            drawn.append((moment, what, cells))
        if name in BARE:
            # IT PROVES BEFORE IT WRITES: the still with the piece left out differs from the game's inside the bar.
            moment, word, folder = BARE[name]
            what, per = next((w, p) for m, w, p in us if m == moment)
            cells = []
            for window, _, _, scale, large in WINDOWS:
                units, e, box, parent = per[window]
                tail = f"{moment.split('/')[0]}/{moment.split('/')[1]}_{window}.png"
                if not (folder / tail).exists(): raise SystemExit(f'the still {(folder / tail).relative_to(ROOT)} is not made')
                game, bare = Image.open(WORK / tail).convert('RGB'), Image.open(folder / tail).convert('RGB')
                k = game.size[0] / units
                place = tuple(round(v * k) for v in (box[0], box[1], box[0] + box[2], box[1] + box[3]))
                differs, _, most = base.differ(game.crop(place), bare.crop(place))
                if not differs: raise SystemExit(f'{name}: {tail} with "{word}" left out is EQUAL to the game\'s inside the bar: no sheet')
                print(f'{name}: {tail}: with "{word}" left out {differs:,} px of the bar differ from the game\'s (the most {most} levels)')
                cell = cuts(bare, units, e, box, parent, False, scale, large)
                cells.append([(cell[0][0], cell[0][1] + f'; {differs:,} px of the bar differ from the game\'s still'), *cell[1:]])
            drawn.append((f'{moment} with "{word}" left out (the tool\'s trial, NOT a moment of the game)', what, cells))
        rows.append((name, judged, made, n, files, drawn))
    for moment, what, heading, words in BESIDE:
        cells = []
        for window, family, _, scale, large in WINDOWS:
            units, els = elements(moment, family)
            e, box, parent = next(hit for hit in els if hit[0].get('name') == what)
            path = WORK / moment.split('/')[0] / f"{moment.split('/')[1]}_{window}.png"
            if not path.exists(): raise SystemExit(f'the still {path.relative_to(ROOT)} is not made')
            cells.append(cuts(Image.open(path).convert('RGB'), units, e, box, parent, True, scale, large))
        rows.append((heading, words, '', 0, 0, [(moment, what, cells)]))

    # The size.
    width = PAD + LABEL_W + len(WINDOWS) * (COL_W + PAD) + PAD
    head_lines = base.wrapped(probe, f'What the game\'s own painter draws today for each (the carried layouts at Text 100, served from the source; main {main}, {head}). '
                              'First the four the register calls a proposal, then the three with no status. Nothing is built and nothing is changed: it is the look that work/OWED.md O1712 owes.', f_text, width - 2 * PAD)
    foot = [f'Stills: node tests/world/kit/stills.mjs --source --windows wide,phoneUpright (the tool\'s own moments of the carried layouts; no ride). No px of a still is smoothed. Not approved; nothing built.',
            base.STATUS]
    foot_lines = [l for words in foot for l in base.wrapped(probe, words, f_small, width - 2 * PAD)]
    LT, LS, TITLE, NAME, SAID = 40, 35, 84, 64, 3      # px a line of the text and of the small; the title's and a name's room; lines under a cut
    y = PAD + TITLE + len(head_lines) * LT + 20 + LT + 20
    places = []
    for name, judged, made, n, files, drawn in rows:
        top = y
        label = [l for words in (judged, made, *([f'{n} pieces in {files} layouts'] if n else []), *([NOTES[name]] if name in NOTES else [])) for l in base.wrapped(probe, words, f_small, LABEL_W - 40)]
        yy = y
        for moment, what, cells in drawn:
            h = max(max(im.size[1] for im, _ in c) for c in cells)
            places.append((yy, moment, what, cells))
            yy += LS + 6 + h + 8 + SAID * LS + 16
        y = max(yy, top + NAME + len(label) * LS + 20) + 16
        places.append((top, name, label, None))
    height = y + len(foot_lines) * LS + PAD

    im = Image.new('RGB', (width, height), GROUND)
    d = ImageDraw.Draw(im)
    d.text((PAD, PAD), 'THE SEVEN ROWS THE KIT DRAWS BY CODE, AS DRAWN IN THE GAME TODAY', font=f_title, fill=INK)
    for i, l in enumerate(head_lines): d.text((PAD, PAD + TITLE + i * LT), l, font=f_text, fill=SOFT)
    hy = PAD + TITLE + len(head_lines) * LT + 20
    for i, (_, _, said, scale, _) in enumerate(WINDOWS):
        d.text((PAD + LABEL_W + i * (COL_W + PAD), hy), f'{said.upper()}, every px of the still {scale} x {scale}', font=f_text, fill=INK)
    for place in places:
        if place[3] is None:
            top, name, label, _ = place
            d.line([(PAD, top - 10), (width - PAD, top - 10)], fill=RULE, width=2)
            d.text((PAD, top), name, font=f_name, fill=INK)
            for i, l in enumerate(label): d.text((PAD, top + NAME + i * LS), l, font=f_small, fill=SOFT)
            continue
        yy, moment, what, cells = place
        for i, cell in enumerate(cells):
            x = PAD + LABEL_W + i * (COL_W + PAD)
            if i == 0: d.text((x, yy), f'{moment}: "{what}"', font=f_small, fill=INK)
            h = max(c[0].size[1] for c in cell)
            room = (COL_W - BETWEEN * (len(cell) - 1)) // len(cell)
            for pic, said in cell:
                im.paste(pic, (x, yy + LS + 6))
                d.rectangle([x - 1, yy + LS + 5, x + pic.size[0], yy + LS + 6 + pic.size[1]], outline=RULE)
                for j, l in enumerate(base.wrapped(d, said, f_small, max(pic.size[0], room if len(cell) == 1 else pic.size[0]))[:SAID]): d.text((x, yy + LS + 6 + h + 8 + j * LS), l, font=f_small, fill=SOFT)
                x += max(pic.size[0], 0) + BETWEEN
    for i, l in enumerate(foot_lines): d.text((PAD, height - PAD - (len(foot_lines) - i) * LS + 6), l, font=f_small, fill=SOFT)
    out = base.PROOF / f'Dusk Knight - the seven rows the kit draws by code as the game draws them today, computer and upright phone, not approved, nothing built, main {main} - {width}x{height}.webp'
    im.save(out, 'WEBP', quality=92, method=6)
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')


if __name__ == '__main__':
    if len(sys.argv) != 3: raise SystemExit(__doc__)
    sheet(sys.argv[1], sys.argv[2])
