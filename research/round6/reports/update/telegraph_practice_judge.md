# telegraph_practice_judge, Round 6 report

Nov 29, 2026, Mountain Time. Package: the animation rule (step 1 of `Attack strips`), extending LR39.

## What I decided and why

- New file `game-plan/ENEMIES-animation.md` (111 lines) and one pointer line under `## The animation set` in `ENEMIES-behaviours.md`. Nothing else changed.
- Authority: card, then LR39/LR79/LR80 and the frame table, then this rule, then strips as pose reference. PROPOSAL: strips already disagree with cards (AT1-4).
- Clip build: LR39 key count; last wind-up key reached at 0.8 T and held; one-frame cut to S1 on the tell's last frame; named CSS curves per phase. PROPOSAL, from GDKeys (instant strike, 0.25 s reaction rule of thumb), Dead Cells (pose to pose, keys moved to change timing) and Brotato (still wind-up).
- Mark clock: linear progress 0 to 1 over the tell, reaching 1 on the snap frame; MarkFill 25% to 35% (STATED `Show the area first`) tied to it. PROPOSAL.
- Impact, Reduce Motion and mark edges: pointers only to `GAME-PLAN-settings.md` section 2 and 3, `BALANCE-feel.md`, `ENEMIES-bosses.md` (boss death hitstop 0.12 s). No second number set.
- Travelling strike: constant speed, lane behind cleared (as AT1-2 working pick), shots fly on (LR80, AT4 working pick).
- Crowd of 200: UNKNOWN; the plan allows nothing to be dropped.
- Layers by class: table in section 3 (PROPOSAL where not STATED).

## Measured

- Fodder body size on phone: 0.55 L x 96.4 px per L = about 53 px (arithmetic from the plan's numbers).
- Hold length on a 0.70 s tell (Hook, `ENEMIES-behaviours.md`, `#### Hook, Swarmer`): 0.2 x 0.70 = 0.14 s; on 1.6 s: 0.32 s (arithmetic).
- Nothing about motion was measured; there is no moving preview yet. The checklist in section 11 says how it will be.

## Pages opened in this task

- https://www.gamedeveloper.com/design/enemy-attacks-and-telegraphing
- https://gdkeys.com/keys-to-combat-design-1-anatomy-of-an-attack/
- https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-
- https://teemo.dev/game-design/brotato/systems/enemy-behaviour-and-attacks/
- https://teemo.dev/game-design/brotato/systems/game-feel-and-juice/
- https://teemo.dev/game-design/vampire-survivors/systems/visual-style-and-art-direction/
- https://vampire.survivors.wiki/w/Poltergeist
- https://gdad.wiki/wiki/game-art/vfx-shape-and-timing
- https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/easing-function

## Case against

- The 0.8 T hold point is mine, not any game's; on short tells it leaves 0.14 s of hold, which may read as no hold. The preview may move it.
- A linear mark clock could look mechanical next to eased bodies; easing it would make time left harder to read, so I kept linear.
- Two moving parts for regulars may be too few for big Heavy bodies; the card can name more.

## Sent

- The preview checklist to /root/strips_pilot_judge (10 points); section 11 of the file holds the same list in 8 lines.

## UNKNOWN

- How Vampire Survivors and Survivor.io build an attack tell or time its keys: no opened page says.
- What a crowd of 200 may drop: until the build is measured.
- Small-motion amplitude beyond the 1 px per 0.25 s test and the 8% squash ceiling.
