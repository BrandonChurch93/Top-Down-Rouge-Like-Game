# The lead's decisions so far, and the second pass (Nov 30, 2026, about 12:25 AM MT)

Read `/home/user/workspace/dk_decisions/round7/BRIEF.md` first. This file tells you what Project Planner (the lead, `/root`) has decided since, so that what you draft agrees with it. Everything here is the lead's PROPOSAL; Brandon chose none of it.

Round 6 state: ninth landing, commit fe0717e, 717 of 842 entries, 163 pictures shown with a fault (README copy: `/tmp/r6_README_9.md`; the worktree `/home/user/workspace/tdr_r6` is at fe0717e plus the lead's uncommitted edits: do not edit it). Helpers' notes and data: `/home/user/workspace/dk_decisions/round7/<name>/` (`notes.md`, `faults.jsonl`, `gaps.jsonl`, `picks.jsonl`, `inventory.jsonl`).

## The seven answers (being written into `game-plan/LEAD-RULINGS.md` as LR222 to LR228)

- LR222 Danger colour. A body passed in unchanged from an earlier round is left out of a new picture's danger-colour test by its alpha mask, named on the tile, measured once on its own cut-out. The knight's rig and the mount he rides are not measured or recoloured (hero's colour; Brandon, Nov 28, 2026: "my favorite is KN1-1"); one by-code plate proves the knight and each mark both read when he stands on it. LR184(c): measure and recolour at the sprite's final cut size.
- LR223 Touch sizes. The 48 pt floor is the touch rectangle. Drawn sizes: primary button 56 pt high (52 on the sideways phone), secondary 52, tab 52, tappable row 52, Pause 48 x 48, gap 8, smallest text 11, button label 15. Kept pictures in Round 6: Keep followed, size written, no fault. The sideways-phone screens are the computer layout shrunk (26 of 29 gold controls under 48 pt) and are laid out again for 393 pt of height in the second pass.
- LR224 Stag coat. The tool was wrong (white fur only) and is fixed; the reference fawn coat is EN95-1 as drawn (hide median Lab about 68, 20, 48); within 6 dE00; same coat at most 5 (drawn again) or 3 (edit).
- LR225 White Hart. Outline 0.3995 against 0.400 is a tie (0.395 to 0.405, judged by eye); no further take; Brandon picks the take. The six-place check as written could not be met by any mount and is replaced (largest box that fits; within one pixel is a tie; Blight by bare coat area; Holy may overlap the mount's own body by a third).
- LR226 Old marks on a painted floor. Cover first; all or nothing; removal mask = old footprint widened 8 px less the body's matte, running under the shadow; outside the mask equal to Round 5; drawn moments take a place test (25 px blur, masked, 9 of 255; over it is LR95 class 3, listed, not a fault) and are never joined into an old floor.
- LR227 Screen-edge signs on a plate (FX13-6, FX14-3, FX15-2): the plate test of LR163 only.
- LR228 The Change wins over a general Keep line. Ways in order: overlay; remove by code (LR226); an edit joined inside the mask; on a strip only, pose reference plus plate. An edit that moves or resizes the same control on more than one picture of a tile is drawn again, one first, the others anchored.

## Method for the second pass (the lead's decisions; draft to these)

M1. Paint and geometry are split. The generator paints the look of a thing. Code sets everything that is a number: scale, anchors, the ground line, tone, counts, strings and chains between tagged anchors, rigid props, marks, text, control sizes, crops. Code may composite parts of two takes of the same body when a reviewer ticks the join at game size and at 200%. Code never synthesises body paint.
M2. Every test is proved before it is used: run on the Round 5 picture (must give the old fault) and on a by-code dummy of the stated change (must pass). Every test line carries a written tolerance; a reading inside it is a tie, judged by three blind readers at game size.
M3. No stronger form, tougher form or veteran is tested against a plain form that has not itself passed. An inherited fault is charged once, on the picture it came from.
M4. A picture that failed twice is never sent the same way a third time. Its next attempt is a different way (other pass-ins, by-code step, compositing, or composing by code), named in its entry.
M5. Strips. A body is drawn on a picture that already carries the card-size marks (laid by code first); marks are laid again by code after; place is tested in L against those marks (0.25 to 0.5 L by the card's own precision); the blind sort is run as its entry says.
M6. Harmless cues (LR162). Never a flat filled floor shape, a closed loop, an apex or a glow. Read blind on a scene crop by three readers.
M7. Screens are composed by code from painted kit parts on a layout given in pt, with every word set in a real typeface; a pilot is running (`screen_compose_pilot`). The typeface is Brandon's pick from a board; work goes on under a working pick.
M8. Ground view (pending one look by Brandon at a flat and a tilted run screen side by side): the ground is flat to the screen, 1 L = 96.4 px across and up on the upright phone; what lies on the ground is true shape; what stands is painted three-quarter. The land paintings are look references, not floors.
M9. After the faults: completeness against the approved plan (what the plan names that has no picture), from `undrawn_inventory_a` and `undrawn_inventory_b`. No new ideas.

## If you are asked to draft rulings

Write `/home/user/workspace/dk_decisions/round7/<your task name>/rulings.md`. One block per ruling:

```
### <short topic>
RULING: <the rule in plain words, exact numbers, exact tile or file names; no "should", say what is>
WHY: <evidence, each claim labelled MEASURED (by whom, where), STATED (file and line, or page address) or UNKNOWN; the case against in one sentence>
CHANGES: <each file and line that must change, with the exact old words and the exact new words; each Round 6 picture whose verdict changes; each picture that goes back and the way>
SURE: high | medium | low
```

Rules for a ruling: it must hold for the whole game; it may not invent a limit for Brandon; where the plan's own card or table already answers, the card wins and the entry is corrected; where it is a design choice, say what Vampire Survivors and Survivor.io do if you can open a page that shows it (give the address), else UNKNOWN. Prefer the smallest ruling that settles the point. Do not edit the worktree; give edits as exact old and new words. Then send `/root` one message under 300 words: how many rulings, the three you are least sure of, anything only Brandon can decide, and the path.
