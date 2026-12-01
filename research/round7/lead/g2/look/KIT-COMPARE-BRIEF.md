# Brief for the kit comparer (Project Planner, Mon Nov 30, 2026, 9:10 PM MT)

Read `/home/user/workspace/dk_decisions/round7/lead/g2/LOOK.md` first (5 minutes). You do not see the lead's conversation.

## What this is for

Dusk Knight's screens are composed by code from kit pieces (cut-out pictures of plates, frames, buttons, a crest). Brandon approved the look of the painted reference screens. The lead saw (sheet `/tmp/lead_view/look/kit_vs_ref_h.png`, open it) that the kit's pieces are a little plainer than the same things in the painted screens: thinner rims, a flatter gold face, a crest with fatter, paler leaves. The lead needs the full list, piece by piece, so the reference chat can redraw the pieces that fall short. A piece wrongly passed stays plain in the game; a piece wrongly failed costs a redraw. Show the evidence for each.

## The files

- Kit pieces: `/home/user/workspace/dk_compose/parts/parts.json` (114 parts; `file`, `size`, `slice`) and the pictures in `/home/user/workspace/tdr_r6/references/kit/parts/`. Do not change them.
- Painted references: `/home/user/workspace/r6_drafts/references/drafts/round-6/clean/` (pick upright phone pictures, about 852x1846 or 794x1722, highest `take`; 393 pt wide), plus `/home/user/workspace/dk_compose/out/chest/ref/` and `/tmp/ref/` (Round 5 pictures still used).
- The ruler tool: `/home/user/workspace/dk_decisions/round7/lead/g2/look/ruler.py` (read its header).
- How pieces are drawn: a long plate is scaled to its height and its middle stretched (ends kept); a frame with a `slice` is nine-sliced. `dk/widgets.py` and `compose.py` in `/home/user/workspace/dk_compose` show it; you need not run them.

## What to do

For each kind of piece that draws chrome (gold button, iron button, small buttons, danger button, icon box, header plate, header bar, stat plate, row plate, pointed plate, section strips, panel frame, card frames dark, default, gold, evolved, the art well, slot, pill, badges, tabs, toggle, slider, stepper, node, ribbon, tooltip, divider, crest, pips, bars, key caps, scroll bar):

1. Find two or three places where a painted reference draws that thing. Crop each.
2. Draw the kit piece at the same size in pt as the painted one (same height; for a long plate the same width by stretching the middle; for a nine-slice the same box), on a dark ground.
3. Put them side by side at one scale in one sheet per kind (`sheets/<piece>.png`, under 1,000,000 pixels), reference left, kit right, each labelled.
4. Open the sheet. Write what differs: rim thickness as a share of the height (both), the face (flat or textured; mean colour of the face, both, as RGB), darker edge or not, rivet size as a share of the height, corner shape, glow, anything else. One verdict per kind: SAME, REFERENCE RICHER (say in what, and what a redraw must add), or DIFFERENT SHAPE (say how).
5. For REFERENCE RICHER and DIFFERENT SHAPE, write a redraw note the painter could follow: which reference crop is the model, the size in pixels the piece must be drawn at to stay sharp (three times the largest pt height it is drawn at on a phone; the lead's measures so far: hero gold button 86 pt high, other gold buttons 47 to 60, iron 47 to 52, title plate 77, seal 53), what must stay flat so it can be stretched (the middle of a long plate), and where the slices fall.

Also list things the painted screens use that the kit has no piece for at all (an hourglass, a level star, a horse head, a book, a red banner under VICTORY, a round laurel medallion, and whatever else you find), each with a crop.

## What to write, in your own folder only

`/home/user/workspace/dk_decisions/round7/kit_against_references_comparer/`: `COMPARE.md` (one row per kind: verdict, the numbers, the redraw note, the sheet), `MISSING.md`, `sheets/`. Keep it under 80 MB. Do not write in another folder, do not render with the compose tool, start commands with `nice` (4 loaded cores). Label claims MEASURED, STATED or UNKNOWN. Times in Mountain Time from `TZ=America/Boise date`.

Most visible pieces first: gold button, iron button, header plate, panel frame, card frames, crest, tabs, slot, pills and badges. Report at 45 minutes with what is done (message `/root`, under 300 words: the verdict table, the three worst gaps), then finish and report again.
