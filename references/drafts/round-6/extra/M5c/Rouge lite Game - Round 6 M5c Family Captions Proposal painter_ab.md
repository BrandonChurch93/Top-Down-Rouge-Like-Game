# Danger-mark family tiles: who gets the mark in the game (proposal)

painter_ab, from root's 3:36 PM mail, item 2b. Clock read 3:46:44 PM MT. This is a PROPOSAL; nothing under rr6-deploy/ was changed.

The rows are in FAMILY-CAPTIONS-proposal.tsv. The script is family_captions.py; it applies the change to a copy in /dev/shm and asserts that no other tile or field moves.

- MEASURED: no family tile shows a body. painter_ef's MW-CLASS and the landed MW-WHO-by-tile.tsv both say "no body (FX family fixture)" for FX11-1 to 9 and FX12-1 to 6.
- The line therefore goes on the 10 family tiles whose family a regular's card uses: cone, box, lane and bolt line.
- STATED: the regular cards behind each family come from game/game-plan/ENEMIES-behaviours.md lines 47, 48 and 53, and from FX12-1's own change text ("the 0.75 L, 55-degree Hook example").
- Who keeps a mark and who does not is STATED from RULING-MARKS-WHO MW1 and MW7.

Tiles: FX11-1 (bolt line), FX11-2 to FX11-5 (lanes), FX12-1 (cone), FX12-2 (box), FX12-3 (fissure lane), and FX12-5 and FX12-6 (bolt lines).

Left out, with the reason:

- FX11-6 and FX11-7 (airdrop ring), FX11-8 and FX11-9 (shockwave) and FX12-4 (striped patch): root's list names cone, lane, box and bolt line only. UNKNOWN whether a regular uses them.
- FX13, FX14 and FX15 are harmless cues (MW1.5).

The change on each tile, before and after:

- Before: `"captionExtra": null`. The last face line is the "Recommended by Project Planner ..." label.
- After: `captionExtra` holds the line, and the same text is a new last face line of kind "label", so it shows on the tile face.

Each line is a short family note followed by the same sentence:

"In the game this mark is shown for elites, giants, bosses and lords; a regular gets it only for Ram, Crow Sweep, Dive, Erupt, Lit Fuse, the Fairy-ring Raise and the lands' own ground effects (RULING-MARKS-WHO MW1, MW7). Shown on a bare floor until a version on an elite or a giant exists."

When an elite or giant version lands, the second sentence is taken out.
