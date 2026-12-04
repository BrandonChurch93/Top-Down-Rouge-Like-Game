#!/usr/bin/env python3
"""The sheets of the rev that pairs the scene's rev 9 and WEAPONS 12 (the lead's order of Dec 3, 2026,
2:35 PM and 2:40 PM MT): the swing as the scene lists it, the revive's floor and burst, the revive under
Reduce Motion, the Censer as smoke, the tells of the Lance. Each at 100 and at 400 percent of the wide
window, the tree and the ride said on it.

The stills are made first, on a never-pushed scratch that holds this branch, the scene's rev 9 (dc5147cc,
agent/scene-29) and WEAPONS 12 (27f3970b, agent/weapons), with B = node src/world/effects/dev/still.mjs --windows wide:
    $B --tick <a strike's first tick> --more <its ticks> --out out/work/trio/swing
    $B --tick 9046 --more 9047,9049,9052,9055,9059,9064 --reviveas level --out out/work/trio/revive
    $B --tick 9046 --more 9047,9049,9052,9055,9059,9064 --reviveas level --reduce --out out/work/trio/revive-reduce
    $B --tick 9070 --more 9086,9102 --out out/work/trio/censer
    $B --four 9064 --out out/work/trio/four
    $B --tick 911 --more 913,915,916,917,918,920,922 --out out/work/trio/tell
Then: python3 assets-src/fx-rings/pair_proof.py <the folder out/work/trio> "<the tree, in words>" [swing ticks x y]
It cuts the stills and sets them side by side; nothing is repainted. PNGs into the parts' proof/ folders.
"""
import json, os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import redraw_proof as R  # noqa: E402
from redraw_proof import about, big, row  # noqa: E402

OUT = os.path.abspath(sys.argv[1])
TREE = sys.argv[2]
RIDE = "the dev page's own rider on the real rules, seed 20261202, the wide window 1920x1080, 80 px a L (NOT a committed replay)"
ASSETS = os.path.abspath(os.path.join(HERE, '..'))


def still(folder, tick, mode='painted'):
    return Image.open(os.path.join(OUT, folder, f'level-wide-t{tick}-{mode}.png')).convert('RGB')


def facts(folder):
    out = {}
    for name in sorted(os.listdir(os.path.join(OUT, folder))):
        if name.startswith('FACTS') and name.endswith('.json'):
            for r in json.load(open(os.path.join(OUT, folder, name))).get('stills', []):
                if isinstance(r, dict):
                    out[(r['tick'], r['mode'])] = r
    return out


def save(part, what, rows):
    sheet = Image.new('RGB', (R.W, sum(r.height for r in rows)), R.BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    folder = os.path.join(ASSETS, part, 'proof')
    os.makedirs(folder, exist_ok=True)
    for old in os.listdir(folder):
        if old.startswith(f'Dusk Knight - {what} - '):
            os.remove(os.path.join(folder, old))
    path = os.path.join(folder, f'Dusk Knight - {what} - {sheet.width}x{sheet.height}.png')
    sheet.save(path, optimize=True)
    print(path, os.path.getsize(path))


def head(title):
    return [row(title, size=30), row(f'THE TREE: {TREE}. THE RIDE: {RIDE}.', size=22)]


def revive():
    f = facts('revive')
    e = [x for x in f[(9046, 'painted')]['recent'] if x['type'] == 'level'][-1]
    cx, cy = e['px'], e['py'] - 60
    ticks = [9047, 9049, 9052, 9055, 9059, 9064]
    said = ', '.join(f'+{t - e["tick"]}' for t in ticks)
    rows = head('THE REVIVE: the dashes on the floor UNDER every body (the look reviveFloor), the burst and the motes OVER the knight (the look revive). A WORKING PICTURE.')
    rows.append(row('A STAND-IN RIDE, THE LEVEL\'S EVENT PAINTED BY THE REVIVE\'S PAINTER: no ride of the page revives the knight, so the scene is handed a revived event in the place of each level earned (dev.ts, reviveAtLevel); the scene of rev 9 then lists its own two items, reviveFloor after the weapons\' ground shapes and revive over the knight, and each is painted by its own painter. The place and the moment are a level\'s; the two pictures and their order are the revive\'s own.', size=22))
    rows.append(row(f'100 percent, 360x330 px about the knight; ticks {said} after the event (tick {e["tick"]}). {f[(9052, "painted")]["bodies"]} bodies in the run.', [about(still('revive', t), cx, cy, 360, 330) for t in ticks], size=22))
    rows.append(row('400 percent, 190x190 px about the knight, ticks +4, +7, +14: a dash that a body or a gem stands on is under it; the knight\'s horse stands on the dashes behind it.', [big(about(still('revive', t), cx, cy + 30, 190, 190), 4) for t in (9049, 9052, 9059)], size=22))
    rows.append(row('WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md, no number until the comparison sets exist): the dashes read as eight gold strokes, not yet as a broken circle of light; the burst is faint against pale ground; the Censer\'s pale puffs lie in the same place and blur the dashes; a level\'s moment, not a revive\'s: the knight is not seen to rise here.', size=22))
    save('fx-rings', 'The revive floor dashes under the bodies and the burst over the knight a stand-in ride wide 100 and 400 percent', rows)

    rows = head('REDUCE MOTION AND THE RISE (the lead\'s point 4): above, as the game plays it; below, under Reduce Motion. A WORKING PICTURE.')
    rows.append(row('WHAT IT DOES under Reduce Motion (rings.ts, REDUCE_MOTION, the bit of WorldFlags.reduceMotion): the motes do not rise or travel (each stands where it is born), the things taken are laid at their whole size from the first tick, the chest\'s glint does not turn; every light still fades by the same ticks. The burst over the knight never grew and never travelled, with it or without (it is laid at one size and fades), so it is the same size both ways: that is what the knight\'s painter saw. A STAND-IN RIDE, THE LEVEL\'S EVENT PAINTED BY THE REVIVE\'S PAINTER. The bit is laid by the dev page on a copy of each ring item (dev.ts, reduceRings): the scene of rev 9 sets it on the rider\'s item only, and is asked to set it on the rings.', size=22))
    rows.append(row(f'Reduce Motion OFF, 100 percent, ticks {said}.', [about(still('revive', t), cx, cy, 360, 330) for t in ticks], size=22))
    rows.append(row(f'Reduce Motion ON, 100 percent, the same ticks.', [about(still('revive-reduce', t), cx, cy, 360, 330) for t in ticks], size=22))
    rows.append(row('400 percent, 140x190 px, ticks +7 and +14: OFF, OFF, ON, ON. The star at the foot is a gem taken: under Reduce Motion it is laid at its whole size from the first tick.', [big(about(still(d, t), cx, cy + 30, 140, 190), 4) for d in ('revive', 'revive-reduce') for t in (9052, 9059)], size=22))
    rows.append(row('WHAT A FRESH EYE WOULD FAULT: under Reduce Motion the motes are a still cluster that only fades; whether the burst should be smaller or absent under Reduce Motion is not said by the plan (game-plan/GAME-PLAN-settings.md l.91 to l.106 names no weapon light).', size=22))
    save('fx-rings', 'Reduce Motion and the rise the revive lights off and on a stand-in ride wide 100 and 400 percent', rows)


def censer():
    # the ticks of the stills: the measure's four first, then three of the level (CENSER_TICKS=9064,9070,9086,9102 when not given)
    T4, *TS = [int(v) for v in os.environ.get('CENSER_TICKS', '9064,9070,9086,9102').split(',')]
    four = json.load(open(os.path.join(OUT, 'four', f'four-wide-t{T4}.json')))
    kx, ky = four['rider']
    lvl = Image.open(os.path.join(OUT, 'four', f'four-wide-t{T4}-level.png')).convert('RGB')
    white = Image.open(os.path.join(OUT, 'four', f'four-wide-t{T4}-white-with.png')).convert('RGB')
    rows = head('THE CENSER AS SMOKE (the lead\'s order: "paint the Censer as smoke, no closed ring line, no picture that adds light"). A WORKING PICTURE.')
    rows.append(row('ONE picture (fx-censer/wisps: the smoke of the generated original without its golden rim, parted into five puffs, made to cover and made pale, CUT BY SCRIPT, no new take), laid ONCE, as paint, at 0.96 of weapon_ground_alpha_max (open.ts, CENSER.under: a pixel of whole alpha laid at the cap itself read one 8-bit step over it at some places); nothing laid as added light. It turns by the tick of the rules. '
                    f'MEASURED by the dev page (bare floor only, measure.ts), tick {four["tick"]}: the greatest opacity on one place {four["mean"]:.3f} at pixel {four["meanAt"][0]},{four["meanAt"][1]}; {four["over"]} of {four["floor"]} floor pixels over the cap {four["cap"]}.', size=22))
    rows.append(row(f'100 percent, 420x360 px about the knight, tick {four["tick"]}: the level; the same on a flat white floor (the measure\'s picture); then ticks {", ".join(str(t) for t in TS)} of the level (the knight moved: each cut about the middle of the window).', [about(lvl, kx, ky - 30, 420, 360), about(white, kx, ky - 30, 420, 360)] + [about(still('censer', t), 960, 590, 420, 360) for t in TS], size=22))
    rows.append(row(f'400 percent, 280x230 px, tick {four["tick"]}: the level, and the flat white floor.', [big(about(lvl, kx, ky - 20, 280, 230), 4), big(about(white, kx, ky - 20, 280, 230), 4)], size=22))
    rows.append(row('WHAT A FRESH EYE WOULD FAULT: faint: at the cap pale smoke on pale ground is hard to find, and the reach of the weapon is not read from it at a glance; five puffs with gaps may read as a broken ring; one picture turning, the same curls all the time; the blight line\'s puff still lays the OLD picture (the rim, added light): not in this order, named.', size=22))
    save('fx-censer', 'The Censer as smoke one picture laid once as paint no ring line no added light wide 100 and 400 percent', rows)


def tell():
    f = facts('tell')
    cx, cy = 976, 541
    rows = head('THE TELLS OF WEAPONS 12 (the Lance\'s lane, the Bulwark\'s circle): MY PICK: NOT AT ALL. A shape whose state is `tell` is not painted; the picture begins on the first tick of the blow.')
    rows.append(row('WHY: the plan gives the wind-up a time and no picture (game-plan/BALANCE-weapons.md l.125, l.133), and a shape on the floor before a blow is the language of danger (game-plan/LEAD-RULINGS.md l.377, LR290 (1)). Before this rev weapons.ts took every shape of the weapon whatever its phase, so the thrust would have been painted along the lane 6 ticks early. TO UNDO: the wrapper `notTell` on the two lines of weapons.ts. The Bulwark: no ride of the page carries one; held by tests/world/effects/weapons.test.ts alone.', size=22))
    rows.append(row('The Lance\'s jab, ticks 911 to 916 are its tell (MEASURED on this ride: the shape begins as `tell` at 911 and as `live` at 917). 100 percent, 310x300 px about the knight: tick 911 WITH THE SCENE\'S STAND-INS (the thin outline is the lane the rules list), then painted: 911, 913, 916 (nothing of the Lance), 917, 918, 920 (the thrust).',
                    [about(still('tell', 911, 'standin'), cx - 60, cy, 310, 300)] + [about(still('tell', t), cx - 60, cy, 310, 300) for t in (911, 913, 916, 917, 918, 920)], size=22))
    rows.append(row('400 percent, 280x150 px: tick 916, the last of the tell (nothing); tick 917, the first of the blow.', [big(about(still('tell', t), cx - 70, cy + 10, 280, 150), 4) for t in (916, 917)], size=22))
    rows.append(row('WHAT A FRESH EYE WOULD FAULT: the thrust comes with no warning for the player (it is his own weapon, and the plan asks none); the light at the knight on tick 911 is another event\'s burst, not the Lance; the thrust\'s light lies along the rules\' lane, from the knight\'s place on the floor, lower than the painted lance on his picture. NOT DONE: the two new looks of WEAPONS 12, mutation_storm (the leap\'s line) and mutation_holy as a circle on each body struck, have no painter yet: the scene\'s stand-in shows.', size=22))
    save('fx-lance', 'The tells of the Lance and the Bulwark are not painted the thrust begins with the blow wide 100 and 400 percent', rows)


def swing(ticks, cx, cy, note):
    rows = head('THE SWING OF A REGULAR HOOK (R72), now listed by the scene (the item kind `swing` of rev 9, one for each living regular body that strikes), painted UNDER the knight. A WORKING PICTURE.')
    rows.append(row('The line of installEffects() names the kind `swing` for every look and form; the dev page lays no stand-in swing any more (dev.ts, swings: off when the scene\'s ITEM_KINDS holds `swing`). ' + note, size=22))
    rows.append(row(f'100 percent, 300x260 px about the striking body, ticks {", ".join(str(t) for t in ticks)}.', [about(still('swing', t), cx, cy, 300, 260) for t in ticks[:7]], size=22))
    mid = ticks[len(ticks) // 2 - 1: len(ticks) // 2 + 2]
    rows.append(row(f'400 percent, 180x150 px, ticks {", ".join(str(t) for t in mid)}.', [big(about(still('swing', t), cx, cy, 180, 150), 4) for t in mid], size=22))
    rows.append(row('WHAT A FRESH EYE WOULD FAULT: the scene of rev 9 still paints the Hook\'s hit shape as a danger mark (the pink line and the wash round the body), so the swing is read inside a mark and second to it; a pale arc of one tone on every regular body, not yet the weapon of each kind; at the game\'s size it is a few pixels and may be lost in a crowd; the body\'s own picture does not move with it.', size=22))
    save('fx-greatsword', 'R72 the swing of a regular Hook listed by the scene of rev 9 under the knight wide 100 and 400 percent', rows)


if __name__ == '__main__':
    which = sys.argv[3].split(',') if len(sys.argv) > 3 else ['revive', 'censer', 'tell']
    if 'revive' in which: revive()
    if 'censer' in which: censer()
    if 'tell' in which: tell()
    if 'swing' in which:
        swing([int(t) for t in sys.argv[4].split(',')], int(sys.argv[5]), int(sys.argv[6]), sys.argv[7] if len(sys.argv) > 7 else '')
