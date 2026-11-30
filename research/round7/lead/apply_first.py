#!/usr/bin/env python3
"""Writes rulings LR222 to LR230 and what follows from them into the plan files. Run once from the repo root."""
import sys, shutil, re
from pathlib import Path
sys.path.insert(0, '/home/user/workspace/dk_decisions/round7/lead')
from rulings_222_230 import R
R = {n: [n, t, r, w] for n, t, r, w in R}

def sub(text, old, new, count=1, where=''):
    assert text.count(old) == count, f'{where}: found {text.count(old)} of {old[:70]!r}'
    return text.replace(old, new)

# ---------- changes to the ruling texts written earlier ----------
r = R['LR222']
r[2] = sub(r[2], "KN1-1 at 96.4 px per L on the LA1 floor in the default palette, with the coded rider edge of LR113 on, standing on each danger mark type twice (the mark's rim through his ground anchor, and wholly inside the mark). It passes when the contour measure of LR113, taken with the mark's own colours as the ground behind him, reads at least 3.0 to 1 at its 10th percentile, and three blind readers shown the plate at game size each say correctly whether his ground anchor is inside, on or outside the mark.",
 "the knight's rig at 96.4 px per L in the default palette, with the coded rider edge and shadow of LR113 on, standing on each danger mark type twice (the mark's rim through his ground anchor, and wholly inside the mark), on the three floors the mark sheets use (LA1, LA2, LA8): once on the Destrier (KN1-1) and once on the Ember Wingless Drake (MO14-2), the reddest rig Brandon picked. It passes when the contour measure of LR113 (`mount_proof.py`), run with the mark laid on the floor under him, reads at least 3.0 to 1 at its 10th percentile, and three blind readers shown the plate at game size each say correctly whether his ground anchor is inside, on or outside the mark.", where='LR222a')
r[3] = sub(r[3], "Competitors: Survivor.io marks boss danger in red on the ground (STATED, a players' guide, search excerpt); the colours of its hero and of Vampire Survivors' heroes are UNKNOWN, no picture opened;",
 "Competitors: Survivor.io marks boss danger in red on the ground and draws a red hoop at its hero's feet beside the boss's red ring (MEASURED, [App Store](https://apps.apple.com/us/app/survivor-io/id1528941310) screenshot opened by Project Planner; what the hoop marks is UNKNOWN); how either competitor colours its heroes across all outfits is UNKNOWN;", where='LR222b')

r = R['LR225']
r[2] = sub(r[2], "the plate prints the space found.", "the plate prints the space found. The measure is `research/round6/tools/six_place.py` with the hand-set windows of `six_windows.json` beside it.", where='LR225a')
r[3] = sub(r[3], "STATED: `mount_proof.py` had no six-place check (its last line said to complete it separately).",
 "STATED: `mount_proof.py` had no six-place check (its last line said to complete it separately). MEASURED by Project Planner, running `six_place.py` from the repo root on Nov 30, 2026: MO15-1 11 pass, 3 tie, 0 fail of 14 lines; MO16-1 14 pass; the Destrier 14 pass; the War Wolf 13 pass, 1 tie; and `mount_proof.py check-shape` now prints `TIE` for MO16-1 and `PASS` for MO15-1.", where='LR225b')

r = R['LR226']
r[2] = sub(r[2], "each with its other lines still to tick; AT171-1_m1a, AT172-1_m2a and AT173-1_m2a still need their lane laid by code.",
 "each with its other lines still to tick. AT171-1_m1a still needs its lane laid by code; AT172-1_m2a and AT173-1_m2a have theirs (their third takes in the ninth landing, laid by code). On AT172-1_m2a the lane stands where the reference chat laid it, from the body as drawn in that moment and at the card's numbers; the entry's words `along m2's second lane` give way, because the card measures a lane from the body (LR95).", where='LR226a')

r = R['LR229']
r[2] = sub(r[2], "`stag_coat.py` (LR224, done), `mount_proof.py` (LR225, done), `veteran_check.py` (it scales each cut-out to its own long side and counts only the largest single added piece, so it fails a picture made by code to the entry's own sizes; being corrected, with the four veteran passes run again), and any other the second pass names.",
 "`stag_coat.py` (corrected, LR224), `mount_proof.py` (corrected, with `six_place.py` added, LR225), `veteran_check.py` (it scales each cut-out to its own long side and counts only the largest single added piece, so it fails a picture made by code to the entry's own sizes; it is corrected in the second pass and the veteran entries are scored again then), and any other the second pass names.", where='LR229a')

r = R['LR230']
r[3] = sub(r[3], "Competitors: Vampire Survivors has a flat floor and a flat round aura (STATED, a page opened by the helper); Archero, on the upright phone, has square floor tiles with characters seen at about 30 degrees (STATED, a developer's reading of screenshots); Survivor.io is top-down and upright only, the shape of its ground marks not yet confirmed from a picture (UNKNOWN; being checked); Hades is tilted 2 to 1 on a wide screen, moves at one speed on the screen in every direction and uses 2 to 1 hit ovals (STATED, players' measurements).",
 "Competitors, MEASURED by the helper on store screenshots (the ruler crops opened by Project Planner): on the [App Store](https://apps.apple.com/us/app/survivor-io/id1528941310) pictures of Survivor.io the paving tiles are about 74 by 72 px, square, the crosswalk bars are upright rectangles, and the large red ring round the boss is 610.5 by 601.3 px, a circle; on the [Steam](https://store.steampowered.com/app/1794680/Vampire_Survivors/) pictures of Vampire Survivors the floor pattern repeats at 56 by 56 px, square, and the Garlic ring round the hero is about 153 by 151 px, a circle. In both, bodies stand upright on a floor seen from straight above. One round effect was measured in each game. Survivor.io also draws one small hoop at its hero's feet squashed (123 by 28 px): a marker on a body, not a hurt area laid on the ground. Archero, on the upright phone, has square floor tiles with characters seen at about 30 degrees (STATED, a developer's reading of screenshots). Hades is tilted 2 to 1 on a wide screen, moves at one speed on the screen in every direction and uses 2 to 1 hit ovals (STATED, players' measurements).", where='LR230a')

for n, row in R.items():
    for cell in row:
        assert '|' not in cell, f'{n}: a pipe in a cell breaks the table'
        assert '\n' not in cell

# ---------- game-plan/LEAD-RULINGS.md ----------
p = Path('game-plan/LEAD-RULINGS.md'); s = p.read_text()
s = sub(s, "# Lead rulings (Project Planner), Nov 28 and 29, 2026", "# Lead rulings (Project Planner), Nov 28 to 30, 2026", where='title')
assert s.endswith('\n')

def point(s, n, note):
    """Put a pointer at the start of the ruling cell of row LRn (third cell)."""
    lines = s.split('\n'); hit = [i for i, l in enumerate(lines) if l.startswith(f'| {n} | ')]
    assert len(hit) == 1, (n, hit)
    cells = lines[hit[0]].split(' | ')
    assert cells[0] == f'| {n}', cells[0]
    cells[2] = note + ' ' + cells[2]
    lines[hit[0]] = ' | '.join(cells)
    return '\n'.join(lines)

s = point(s, 'LR104', "(Added to on Nov 30, 2026 by LR228 and LR229: the Change wins over a general Keep line; the ways in order; an edit across several pictures of a tile is drawn again; no third try the same way.)")
s = point(s, 'LR112', "(Amended on Nov 30, 2026 by LR225: how a place is measured, the sizes of Steel, Blight and Holy, the outline tie, and what keeps MO15-1. Where the words below and LR225 differ, LR225 is right.)")
s = point(s, 'LR115', "(Amended on Nov 30, 2026 by LR224: the tool is corrected, and the fawn coat is the hide of EN95-1 as drawn, Lab about 68, 20, 48, within 6 dE00. The four pass lines stand.)")
s = point(s, 'LR116', "(Read with LR224 of Nov 30, 2026: EN131-3 is this tougher stag, tested as at least 15 dE00 from the fawn and within 6 of the colour below; its floor contrast is a watch item.)")
s = point(s, 'LR125', "(Added to on Nov 30, 2026 by LR223: the touch floor is the touch rectangle, and controls are drawn at the sizes of LR223.)")
s = point(s, 'LR141', "(Added to on Nov 30, 2026 by LR223: drawn sizes, and the sideways phone laid out again for 393 pt of height.)")
s = point(s, 'LR160', "(Read with LR230 of Nov 30, 2026: `projected` means laid on the screen at true shape; no squash is applied.)")
s = point(s, 'LR163', "(Read with LR227 of Nov 30, 2026: a sign on a plate is judged by this plate test alone, not by the paired edge of LR160.)")
s = point(s, 'LR184', "(Added to on Nov 30, 2026 by LR222: clause (d), a body passed in from an earlier round; clause (e), the knight and the mount he rides; and in (c), the measure and the recolour are run at the sprite's final cut size.)")

intro = """
## Rulings of Nov 30, 2026, on the Round 6 run

The reference chat reported on Round 6 on Nov 29, 2026, at 11:50 PM MT, and asked seven questions. Its ninth landing (commit `fe0717e`, 11:57 PM MT) holds 717 of 842 entries (STATED, its commit message) and shows 1,041 pictures, 878 as passes and 163 with a fault written on them (MEASURED by Project Planner from `references/drafts/round-6/LANDED.json`). LR222 to LR228 answer the seven questions. LR229 and LR230 are what the faults themselves showed: helpers of Project Planner opened and diagnosed each of the 135 pictures that stood as faults at the eighth landing, and more than half of those faults were faults of the tests and the entries, which Project Planner wrote.

Brandon has not seen these rulings. Every one is a PROPOSAL of Project Planner's and his to change; none is a limit of his. Where one of them and an earlier ruling differ, the later one says so and is right, and the earlier row carries a pointer to it. The helpers' reports are in `research/round7/reports/`, one folder for each helper.

| Numbers | What they cover |
|---|---|
| LR222 | The danger colour on a body passed in from an earlier round, and on the knight |
| LR223 | Touch sizes: the touch rectangle, the sizes a control is drawn at, the sideways phone |
| LR224 | Land 2 stag coats: the tool, the reference coat, its tolerance |
| LR225 | The White Hart's second take: the outline tie, the six places, the pick |
| LR226 | Old marks on a painted floor |
| LR227 | Screen-edge signs on a plate |
| LR228 | Change against Keep; an edit across several pictures |
| LR229 | Tests: proved before use, tolerances, ties, nothing charged twice, no third try the same way |
| LR230 | The ground view (working rule; one look by Brandon is open) |

| No. | Point | Ruling | Why |
|---|---|---|---|
"""
rows = ''.join(f'| {n} | {R[n][1]} | {R[n][2]} | {R[n][3]} |\n' for n in ['LR222','LR223','LR224','LR225','LR226','LR227','LR228','LR229','LR230'])
s = s + intro + rows
p.write_text(s)

# ---------- game-plan/GAME-PLAN-settings.md ----------
p = Path('game-plan/GAME-PLAN-settings.md'); s = p.read_text()
s = sub(s, "No player weapon, body, prop, mutation, harmless cue or ordinary HUD panel uses the active danger colour.",
 "No player weapon, body, prop, mutation, harmless cue or ordinary HUD panel uses the active danger colour. For the knight's own rig and the mount he rides, the measure of that is the plate of point (e) below, not the body test (LR222).", where='settings113')
s = sub(s, "It is measured when the build cuts its sprites, and recoloured by the same script if it is over the line.\n",
 "It is measured when the build cuts its sprites, and recoloured by the same script if it is over the line. Both the measure and the recolour are run on the sprite at its final cut size: a pass at full size does not carry to game size (MEASURED: EN1-1 reads 0.000% at full size after the recolour and 0.48% at 96 px; LR222).\n"
 "- Body test, point (d), a body passed in from an earlier round (LR222): where a plate, strip or screen carries a body drawn in an earlier round and passed in unchanged (its entry's Keep line names it), that body's pixels are not the new picture's to pass or fail. The test runs on the picture's new parts, with the passed-in body left out by its own alpha mask, or by a box where no mask exists; the tile's note names the body and gives its share from its own clean cut-out. The body is measured once, on its own cut-out, under (c) or (e), and not again on each picture. No picture is faulted, drawn again or recoloured for a passed-in body's pixels.\n"
 "- Body test, point (e), the knight (LR222): the body test is for bodies that can hurt the knight. His own rig (KN1: cape, plume, lance and horse cloth, in any outfit or dye) and the mount he rides are not measured by it and are not recoloured. In its place one plate is made by code: the knight's rig at 96.4 px per L in the default palette, with the coded rider edge and shadow on, standing on each danger mark type twice (the mark's rim through his ground anchor, and wholly inside the mark), on the LA1, LA2 and LA8 floors, once on the Destrier (KN1-1) and once on the Ember Wingless Drake (MO14-2). It passes when the rider's contour measure (`BALANCE-feel.md`, `Mounted rider edge and contact shadow`), run with the mark laid on the floor under him, reads at least 3.0 to 1 at its 10th percentile, and three blind readers shown the plate at game size each say correctly whether his ground anchor is inside, on or outside the mark. If the plate fails, the colour of the cape is a question for Brandon, put to him with two capes side by side; it is not changed by code. PROPOSAL of Project Planner.\n", where='settings(c)')
s = sub(s, "apply the screen-space widths inward from the authored silhouette after projecting the mark.",
 "apply the screen-space widths inward from the authored silhouette of the mark as laid on the screen (true shape, no squash: the ground is flat to the screen, LR230).", where='settings121')
s = sub(s, "is about 21.2 px across before foreshortening.", "is about 21.2 px across (the ground is flat to the screen, so nothing is foreshortened; LR230).", where='settings123')
p.write_text(s)

# ---------- game-plan/GAME-PLAN-systems.md, section 7 ----------
p = Path('game-plan/GAME-PLAN-systems.md'); s = p.read_text()
s = sub(s, "Shares apply before raster rounding: round minimum pixel sizes up.",
 "Shares apply before raster rounding: round each size to the nearest pixel. Measure the largest box of the asked shape that fits, at any angle, in bare coat (for a part that sits on the animal) or in clear air (for a lane); the measure is `research/round6/tools/six_place.py`. A result within one pixel of the asked size on either side is a tie and is judged by eye. The plate must print the space found, not the box drawn (LR225, Nov 30, 2026).", where='sys-intro')
s = sub(s, "One clear patch at each, at least `0.15 B × 0.09 B`;", "One clear patch at each, at least `0.14 B × 0.09 B`;", where='sys-steel')
s = sub(s, "| Blight | A single exposed mid-to-lower barrel/flank patch at least `0.20 B × 0.12 B`, not on tack, wings or rider. The whole existing coat may change, but at least this patch must remain visible after Steel and Holy are layered; avoid Storm's ridge and tail. |",
 "| Blight | Bare coat between the cloth hem and the knees and hocks, not on tack, wings or rider: at least `0.06 B²` in total, with one piece at least `0.12 B × 0.08 B`. Blight is a change of the coat itself, so it is tested by how much coat shows. The whole existing coat may change, but this much must stay visible after Steel and Holy are layered; avoid Storm's ridge and tail. |", where='sys-blight')
s = sub(s, "| Holy | Leading shoulder socket and air above/outboard of it. Keep a `0.12 B × 0.10 B` near-side shoulder root and a clear `0.18 B × 0.10 B` halo pocket, on the mount side of rider, distinct from Frost and not drawn on rider, cloak or lance. Allow one wing to project to each side; an occluded far root is tagged on the mount, never on the rider. On the Gryphon use its own two folded wings, not a second pair. |",
 "| Holy | Leading shoulder socket and a halo place near it. Keep a `0.12 B × 0.10 B` near-side shoulder root in bare coat. Keep a halo place of `0.15 B × 0.09 B` in front of the rider, above or below the lance shaft. Holy is light drawn on top: up to a third of the halo place may lie over the mount's own neck, mane, crest or antler. None of it may lie on the rider, cape, lance tip or Frost's brow place. Allow one wing to project to each side; an occluded far root is tagged on the mount, never on the rider. On the Gryphon use its own two folded wings, not a second pair. |", where='sys-holy')
s = sub(s, "Run `research/round6/tools/mount_proof.py check-shape` on the clean alpha cut-out and tick the six separate, ruler-checked zones. Failure of one test is failure of this take, not approval to add another generator call.",
 "Run `research/round6/tools/mount_proof.py check-shape` on the clean alpha cut-out (a score from `0.395` up to `0.405` is a tie with the line, judged by eye at game size) and `research/round6/tools/six_place.py` (the largest box that fits; within one pixel is a tie). A clear miss of one test is failure of this take, not approval to add another generator call. MEASURED on Nov 30, 2026 (LR225): the second take `MO16-1` reads `0.3995` against the War Wolf at 76 px, a tie, and by eye neither take is taken for the War Wolf; under the words above `MO15-1` scores 11 pass and 3 tie of 14 lines and `MO16-1` 14 pass. As first written, Blight `0.20 B × 0.12 B` and the Holy pocket `0.18 B × 0.10 B` were met by none of `MO15-1`, `MO16-1`, `MO1-1` and `MO4-1`. Which take is the White Hart's picture is Brandon's pick; until he picks, `MO15-1` stays. The six mounts not yet measured are measured before any mutation picture is ordered on them.", where='sys-gate')
p.write_text(s)

# ---------- references/SHEETS-PLAN.md, section 11 ----------
p = Path('references/SHEETS-PLAN.md'); s = p.read_text()
s = sub(s, "A change to a picture's shape, size or framing is always drawn again, never edited.\n",
 "A change to a picture's shape, size or framing is always drawn again, never edited. An edit that moves, resizes or aligns the same control on more than one picture of a tile is drawn again: one picture is drawn first and the others are anchored to it (LR228). Where an entry's Change names a thing to remove or replace, the Change wins over a general Keep line; the ways of removing it, in order, are in LR228, and a picture that has failed twice by one way is not sent that way again (LR229).\n", where='sheets11')
p.write_text(s)

# ---------- game-plan/BALANCE-feel.md ----------
p = Path('game-plan/BALANCE-feel.md'); s = p.read_text()
s = sub(s, "(projected sprite long axis × across at the game camera angle)", "(the painted sprite's long axis × across, as drawn; the ground is flat to the screen, LR230)", where='feel316')
s = sub(s, "Anchor to the floor projection before compositing. Use straight-axis pixel distances for an art envelope, inverse ground projection for radii, widths and angles of world cues, and alpha only",
 "Anchor to the body's ground pivot before compositing. Use straight-axis pixel distances for an art envelope, true screen distances at 96.4 px/L with no squash for radii, widths and angles of world cues (the ground is flat to the screen, LR230), and alpha only", where='feel370')
old = "| Sideways phone 19.5:9 (`2556x1179` @3x, `852x393` pt) | 2.168 | 26.50 x 12.23 | 14% | 10.51 | 96.4 | 32.1 | 5.33 | 165 x 91 |\n"
s = sub(s, old, old + "\nThe view is flat to the screen: these L are ground L in both directions, across and up, and a round area on the ground is a circle on the screen (LR230, a working rule of Project Planner's of Nov 30, 2026; Brandon's look at one flat and one tilted run screen is open, `PLAN.md`, Open).\n", where='feel-table')
old = "Its exact viewport span in hero lengths is `UNKNOWN`.\n"
s = sub(s, old, old + "\nThe ground view of both (MEASURED on store screenshots on Nov 30, 2026; `research/round7/reports/ground_view_judge/notes.md`, section `Competitors by picture`): on the [Steam](https://store.steampowered.com/app/1794680/Vampire_Survivors/) pictures of Vampire Survivors the floor pattern repeats at 56 by 56 px and the Garlic ring round the hero is about 153 by 151 px; on the [App Store](https://apps.apple.com/us/app/survivor-io/id1528941310) pictures of Survivor.io the paving tiles are about 74 by 72 px and the large red ring round the boss is 610.5 by 601.3 px. Both draw the floor from straight above and a round ground effect as a circle, with bodies standing upright. One round effect was measured in each game.\n", where='feel-games')
p.write_text(s)

# ---------- game-plan/ENEMIES-animation.md ----------
p = Path('game-plan/ENEMIES-animation.md'); s = p.read_text()
s = sub(s, "the painted body key, a code shadow, the projected mark, and the effect parts", "the painted body key, a code shadow, the mark (laid on the screen at true shape, LR230), and the effect parts", where='anim25')
p.write_text(s)
print('plan files written')
