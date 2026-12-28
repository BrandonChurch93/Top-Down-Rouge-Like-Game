# Addendum 016: the hold under the strip

Dec 3, 2026, 11:26 PM MT. Written by the manager (the chat the kit calls Project Planner: addendum 001, The name).

One topic: where the camera stops at a map wall on the side of the top HUD strip. It reads `game-plan/BALANCE-feel.md`, line 175, together with lines 172 and 176 and with `game-plan/SCREENS-run.md`, line 993. No setting is made. No value of the plan changes and nothing under `game-plan/` changes. Addendum 007 stands whole. The lines and the code named here were read on main bced987f.

## The fact

- The plan keeps the play in the HUD-clear rectangle. `game-plan/BALANCE-feel.md`, line 172, rests the knight `inside the HUD-clear play band`. Line 176 fits a ring `inside the HUD-clear rectangle`. `game-plan/ENEMIES-behaviours.md`, line 29, denies an arrival point under the strip: `including HUD-only space`. `game-plan/SCREENS-run.md`, line 993, says of the boss's bar: `Never covers the knight, lord silhouette or body change, arena floor, any danger mark`.
- One line measures from the window. `game-plan/BALANCE-feel.md`, line 175: `the camera clamps so the outer wall stops at` its setting, 1.5 L, `inside the screen edge`. The same line: `The player always sees the stone parapet clearly and never sees empty void beyond the wall.`
- As built, read by the manager and not run: the hold at a map edge reads the window's edge on all four sides and is applied last, in a ring fight too (`src/sim/rider/index.ts`, `heldAtEdge` and the two lines that call it). The rider's agent wrote that down there as its own PICK, because lines 175 and 176 give no order between the two. The strip the camera knows is one number, the window's `hudTop` times the zoom (the same file). It is the bottom of the boss's block as composed (`src/ui/hud-top.ts`, `hudTopShare`), by the manager's ruling of Dec 2, 2026, 9:16 PM MT.
- MEASURED by the Builder's scene agent, STATED in the Builder's mail to the manager of Dec 3, 2026, 10:36 PM MT: on a sideways phone, level 6 of land 1, seed 20261202, with the Runner's ring locked, `the knight stands above the top strip's lower side on 208 ticks; worst at tick 13,497, 0.75 L (58 px)`. Traced in its mail of 10:42 PM MT: `at the top wall of a walled level the knight stands about 1.9 L under the screen's top, and the sideways phone's strip with a boss plate is taller than that`.
- The manager's arithmetic from the plan's table (`game-plan/BALANCE-feel.md`, lines 57 to 60, share times height), not measured: the top strip at 1.00x is 1.62 L deep on the computer, 1.71 L on the iPad and the sideways phone and 4.24 L on the upright phone. So on an upright phone the knight at the top wall of a walled level is under the top row in no fight at all. An upright phone on the Bridge, 26.50 L of window on the 22.0 L of line 306, stands in the built PICK for a window larger than the map: the window on the map's middle line, the knight at the top parapet about 2.6 L under the window's top.

## The rules

1. At a map edge `the screen edge` of line 175 is the edge of the HUD-clear rectangle. On the side of the top strip that is the strip's lower side: the camera stops when the wall's inner face stands `camera_wall_overscan_L` under the strip's lower side. On the other three sides it is the window's edge, as built.
2. The strip is the camera's one number, in a fight and out of one, at the zoom of the moment. The manager's ruling of Dec 2, 2026, 9:16 PM MT stands: one value for the ease, the lock and the way back, so that nothing jumps when a fight begins or ends.
3. Where the HUD-clear rectangle is larger on an axis than the map and the overscan on both sides, it is the HUD-clear rectangle that stands on the map's middle line on that axis, the same way past both walls. That is the Builder's PICK as built, read on that rectangle.
4. The hold is the last word on the camera at a wall, over the 3.0 L of line 176, as built. At a wall the knight may stand nearer the HUD-clear rectangle's edge than 3.0 L. Nothing comes at him through a wall: `game-plan/BALANCE-feel.md`, line 398, `ordinary spawns remain strictly inside the map walls`; `game-plan/ENEMIES-behaviours.md`, line 246, `stopped at first wall or rider impact`.
5. No ring is placed with the strip in mind. Addendum 007 places a ring; this addendum only shows it.
6. What a window shows past a wall is painted, never void: line 175 above, and `kit/02-SUBJECT.md`, line 21, `never sees empty space past it`. On the strip's side that is the overscan in clear view and the strip's depth above it, under the interface's pieces. A wall is drawn as deep as a window can show past its inner face. The final picture of a wall is a working picture and comes to the manager before it lands.
7. Measures owed to the manager, one line a window of `config/showcase.json`, on a whole ride of level 6 and of level 5 of land 1: the ticks on which any part of the painted knight is above the strip's lower side, in fights and out, 0 wanted; the ticks on which a locked ring that fits has floor under the strip, 0 wanted; how many L lie between the top row's lower side and the strip's at 1.00x.
8. Brandon. These rules are the manager's, made in his place, and his word replaces them. In play they change this: at the top wall of a walled level the knight is no longer hidden behind the top of the interface.

## What is UNKNOWN

- The measures of rule 7. The manager ran nothing.
- What rule 2 costs outside a fight, where the strip is deeper than the row that shows. If the third measure of rule 7 is large in a window, the manager rules the row alone outside a fight, eased as the zoom is.
- Whether a ring that lies inside the walls and fits the HUD-clear rectangle is cut by this hold on any side. By the manager's arithmetic it is not; the Builder's test proves that or breaks it.
- How the rides of the walled levels move. The camera is the sim's, so the rides of levels 3, 5, 6, 8 and 9 change and their tables are made anew; level 1's do not.
