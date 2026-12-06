# Pyre Nova, the ring of flame: the sheet of the plan's words and the draft

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

Written Dec 6, 2026, 1:33 AM MT (the machine's clock). No take was made for this folder and it holds no picture of its own: the draft lays two pieces the pack already keeps (`assets-src/fx-trail/pieces/trail.png`, `assets-src/fx-fireball/pieces/embers.png`; their own RECIPE.md and their rows of ASSETS.md stand).

## What is here

- `sheet.py`: makes the sheet under `proof/` and `proof/pyre-sheet-measures.json`. It reads the plan's words by file and line and dies if a line does not hold the words quoted; it reads the ring's numbers by name from `src/data/settings.json`; it PROVES every still shown differs from its twin with nothing laid and every two stills of a row differ pixel for pixel; it MEASURES on each drawn still where the paint lies (a circle fitted to the strong pixels, against the knight's ground point and the rule's band). It never writes over a sheet that stands.
- `faults/sheet.txt`: my own list of faults and my pick, written after the rows were looked at (`DK_LOOK=1` writes the rows alone to /tmp).
- The draft itself: `src/world/effects/dev/pyre.ts` (`pyreBand`, `pyreEmbers`), named by the dev page alone (`dev.ts`: `pyreAs`, the words `pyre<rank or E>g<step>[e|r]` of `flashHere`). NOTHING OF IT IS IN THE GAME.

## How the stills were made (agent/world-effects, the main it holds 054cb0ea; at most two still jobs at once)

```
K="900:pyre1g0,900:pyre1g5,900:pyre1g11,900:pyre1g19,900:pyre1g27,900:pyre1g31,900:pyre1g35,900:pyre1g19e,900:pyre1g19r,900:pyre1g35r,900:pyreEg33,900:pyreEg35"
node src/world/effects/dev/still.mjs --windows wide --level 1.5 --zoom 0.75 --out out/work/pyre_w --keys "$K" --after 0 --pyre band
node src/world/effects/dev/still.mjs --windows phoneUpright --level 1.5 --zoom 0.75 --out out/work/pyre_p --keys "$K" --after 0 --pyre band
... the same two with --bare into out/work/pyre_w1 and out/work/pyre_p1 (the twins with nothing laid)
DK_MAIN=054cb0ea python3 -u assets-src/fx-pyre/sheet.py
```

`--level 1.5`: the page's own rider on land 1's level 5 (the first hand of that level offers the weapon; the lead, 12:26 AM), not a stored ride. `--zoom 0.75`: the closer view, a row of `field_zoom_start_choices`. A word `pyre1g19` lays the ring of rank 1 on step 20 of its growth, with the radii of the rules' own `bandAt` (`src/sim/weapons/pyre_nova.ts`), into a copy of the list of shapes; the state of the rules is not written.

## The three makes (the picks of `PYRE_WORDS`; shares and counts of the look, none a number of the game)

1. FIRST (`out/work/pyre_w1`, `pyre_p1`): 24 chords, each 1.14 sides long as paint and as light, the Fireball's blast at the birth, the ring paling from 0.55 of its growth to 0.3 of its strength. SET ASIDE: the blast hides the knight; a bead of light on every joint; a pale flat ring at the end.
2. SECOND (`pyre_w2`, `pyre_p2`): 32 chords, the paint 1.06 sides long and the light one side, no blast, each chord paling at its own time. SET ASIDE: a chord that pales alone shows its two straight ends.
3. THIRD (`pyre_w`, `pyre_p`; the two rows of the windows on the sheet): the chords thin together from 0.7 of the growth, to half their strength and to 0.4 of their width. MY PICK, with the cures the fault list names.

A mishap, said: the first stills of all showed no ring. The scene reads the list of shapes anew at every draw, and the page kept its laid shapes only for the Censer; `dev.ts` now keeps them for the ring too. And one tsc ran beside two still jobs (1:18 AM); those stills were thrown away and made again.
