# Round 6: lord backs, by lord_backs_judge

Six entries (2 edit, 3 draw again, 1 by code), 5 pictures, 2 rulings, one patch to `game-plan/ENEMIES-lords.md` (a Targeting-area bullet and a paragraph under `## What is to be drawn`). No gaps (the LB and EN42 gaps are lord_backs_measurer's package).

## Entries

- LB1-3 edit. The phase III `haft break` cannot be seen: the haft enters the rear gauntlet at about x 590, y 445 of the 1100 px clean original and no wood shows past it (MEASURED by looking). The plan names the break (STATED, ENEMIES-lords.md, phase table and Vane fight order `snaps the haft butt`). Show the butt past the rear fist, broken.
- LB2-2 draw again. Upright where the front is low: height/width 1.02 against EN59-1's 0.69 (MEASURED, measure.py figure mask); blade above the shoulder against beside the foot (MEASURED by looking). The plan's phase II is `rooted low mantle` (STATED).
- LB2-3 draw again. Height/width 0.96 against EN59-2's 0.68; antlers rise above the shoulders and the blade is at mid-height, where EN59-2's skull sits below the shoulder top and the blade is near the floor (MEASURED). Plan: `shorn shoulder and buried crown` (STATED).
- LB6-3 edit. The lance tip is the topmost pixel of the figure (y 0.00 of its height); in EN63-2 it is the lowest (y 1.00) (MEASURED on the masks). Plan: `lit low grille`, open recovery `a low lance` (STATED). Lower the lance arm only.
- LB8-1 draw again. Plain outline overlap with EN41-1 0.79 (MEASURED, iou.py), spear on screen right as in the front, wings layered behind the body as in the front. A one-handed item must change screen side when a figure turns (MEASURED geometry, task 1).
- LB7-2 by code. The Round 5 tile already shows take 2 (mirror screen left); record take 2's clean file as LB7-2 (MEASURED by looking at both takes and the tile).
- The draw-again tests name the height share line that lord_backs_measurer writes into `## What is to be drawn`; I set no second number. The overlap cap of 0.65 for LB8-1 is PROPOSAL from the data: LB3, the strongest set, measures 0.45 to 0.64.
- Edit or draw again: LB1-3 and LB6-3 change one named part each, so edit. LB2-2, LB2-3 and LB8-1 change the outline (stance, wing layering, spear side), so draw again.

## Held and kept

- LB5 (Winter Sovereign) is held: its staff changes hands between front and back, and it is redrawn only if back views survive the playable test. No entry.
- LB3, LB4 and LB7 keep (LB7-2 as take 2).

## The rule for the build

- What the plan says now (STATED): Targeting samples `the rider's ground point, travel line and the lord's facing when a tell starts`, marks never track after lock (ENEMIES-lords.md, Targeting). The animation set mirrors a right-facing three-quarter body, locks the mirror through wind-up and strike, and places the release by the locked attack vector (ENEMIES-behaviours.md, The animation set). LR39 plans front and back key poses, with a fallback to one facing plus a turning weapon layer.
- What it does not say: what a lord shows when the rider is behind it at tell start. Ruling LR188 (PROPOSAL): it plays the front facing mirrored to the rider's side, cutting from a back view on the first wind-up key; the weapon follows the locked vector; back views serve march and the neutral hold only. Facing for A1's rear cone and A6's opposite cone is the locked bearing.
- Reopen test, LR189 (PROPOSAL numbers): hit rate by rider half at lock over 200 tells each (reopen at 10 points worse up-screen), and a blind 12-clip direction test with marks hidden (reopen at 20 points worse up-screen).

## Waits for his pick

- LB7-2 and LB7-3 follow EN35-2 and EN35-3, which glade_bodies_reviewer sends back (split veil and high one-sided train in II, bare dark-glass face and low train in III). Their backs are not redrawn now; after the front pick and the playable facing result, the backs reconcile to the new high and low train.
- The front EN6-3 also shows a clean, unbroken haft butt (MEASURED by looking at the Round 3 EN6 take 2 sheet). Fixing the front is not in my package: for the lead.

## Pages opened in this task

- [Game Design Lab, Vampire Survivors enemy design](https://teemo.dev/game-design/vampire-survivors/systems/enemy-opponent-design/): ranged enemies `add a facing check`. Nothing on drawing facings.
- [Simple Game Guide, Survivor.io chapter 1](https://simplegameguide.com/how-to-beat-chapter-1-survivor-io/): `run the opposite way it's facing`; `red lines coming your way`.
- [Boss Fight Atlas, Telegraph](https://polyakovin.github.io/boss-fight-atlas/en/mechanics/telegraph/): a telegraph shows `which way it goes`; `at least two channels`.
- [Vampire Survivors Wiki, Animated enemy sprites](https://vampire.survivors.wiki/w/Category:Animated_enemy_sprites): a file list; says nothing on facing.

## The case against

- Front-facing attacks with the rider up-screen may read as a lord striking backwards, which the animation set warns against (`do not make an enemy appear to shoot sideways`). The floor mark and the turning weapon carry the direction until the test says otherwise.
- LB2-2 and LB2-3 may have been upright because the turn changes the width, not the stance (LB2-1's phase I also differs, 0.59 against 1.04, and was kept). The blade height and crown position are measured apart from width for that reason.
- The cut at tell start from a back view is a jump; it lands on a new key pose anyway, so it adds no drawing.

## UNKNOWN

- How Vampire Survivors and Survivor.io draw any attack aimed up-screen.
- Any published number for the reopen thresholds.
- Whether the LB1-3 break should also be drawn on EN6-3 at the same time (for the lead).
