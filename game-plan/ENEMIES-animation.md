# Enemy animation: how a clip is built from a card

Written Nov 29, 2026 for Project Planner by the telegraph practice judge, one of its helpers; the helper's report is `research/round6/reports/update/telegraph_practice_judge.md`. It extends LR39, LR79 and LR80 (`LEAD-RULINGS.md`) and `ENEMIES-behaviours.md`, `## The animation set`; it replaces none of them, except that section 3 gives some classes fewer moving parts than LR39, where LR168 narrows LR39's layers for that class. Labels: STATED (a file or page says so), PROPOSAL (this file's own rule, with its reason), UNKNOWN.

## 1. Who decides

1. The attack card (`ENEMIES-behaviours.md`, `ENEMIES-elites.md`, `ENEMIES-bosses.md`, `ENEMIES-lords.md`, `boss-cards/`): its tell, strike and recovery seconds, its holds, its key poses and its mark. Where a card and this file differ, the card wins and this file gives way without a ruling.
2. Rulings LR39, LR79 and LR80 (`LEAD-RULINGS.md`), then the frame-count table of `ENEMIES-behaviours.md`, `## The animation set`.
3. This file: how the keys are placed in time, which parts move, the easing, the holds, the snap and how the mark is tied to the body.
4. The attack strips (`AT1` to `AT92`, Round 5): pose references only. A strip shows what a key looks like, never when it plays. Where a strip's moment and its card disagree (for example AT1-4 shows one strike key where its card lists four), the card wins.

## 2. Research behind it

- Three phases, Anticipation, Attack and Recovery; the attack is instant, only a few frames, so the player can tell exactly when it lands; anticipation time is reaction time (a rule of thumb of 0.25 s) plus the player's answer plus a buffer; a recovery may be the enemy `holding its final attack position for a bit longer` ([GDKeys, Anatomy of an Attack](https://gdkeys.com/keys-to-combat-design-1-anatomy-of-an-attack/)).
- `Before the attack, we need a small delay ... 'Okay, here I come'`; the most common telegraph is animation, the `long wind-up` ([Mike Stout, Game Developer](https://www.gamedeveloper.com/design/enemy-attacks-and-telegraphing)).
- Pose to pose: `Dead Cells' animations are designed, like 2D animations, on key frames`; in-between frames are added `before or after the key frames. Never in-between`; `our attacking animations are essentially pose-to-pose animations, and we utilize VFX to give a sense of movement, impact and strength`; timing is changed by moving keys ([Thomas Vasseur, Game Developer](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-)).
- Brotato's charger `plays a wind-up animation during which it stands still`; `the direction is fixed when the wind-up starts`; the dash is a flat speed bonus for a set time (0.5 to 1 s); wind-ups are read `from posture and animation`, not colour ([Game Design Lab, Brotato enemies](https://teemo.dev/game-design/brotato/systems/enemy-behaviour-and-attacks/), [Game Design Lab, Brotato game feel](https://teemo.dev/game-design/brotato/systems/game-feel-and-juice/)).
- Vampire Survivors: enemy animation is `deliberately shallow`; most enemies `float, slide, or bob`; this keeps `several hundred moving objects` readable; no frame counts are given ([Game Design Lab, VS visual style](https://teemo.dev/game-design/vampire-survivors/systems/visual-style-and-art-direction/)). How it builds an attack tell: UNKNOWN.
- Survivor.io: how it builds an attack tell or its key timing: UNKNOWN (no opened page says). Its boss warnings are a red line before a charge and red ground areas (pages cited in `ENEMIES-behaviours.md`, D5 and D13).
- Effects run anticipation, main stage, dissipation; the main stage lands on the frame of contact; to add weight, `lengthen the anticipation or the hit stop, not the gap`; `Never blink the alpha` ([gdad.wiki, VFX shape and timing](https://gdad.wiki/wiki/game-art/vfx-shape-and-timing)).
- Named curves are the CSS easing keywords with their cubic Bezier values ([MDN, easing-function](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/easing-function)).

## 3. Layers by body class

Every class: the painted body key, a code shadow, the mark (laid on the screen at true shape, LR230), and the effect parts (hit spark, dust, flash, leading weapon trail) on their own layers (STATED `ENEMIES-behaviours.md`, `## The animation set`). Parts the build moves between keys are weapon, arms, cloak, head, wings (STATED LR39). The list below says which of those each class has (PROPOSAL; reason: a 0.55 L Fodder body is about 53 px long on the phone at 96.4 px per L, too small for five moving parts to read, and Vampire Survivors keeps crowd bodies shallow, above). Where this list gives a class fewer moving parts than LR39, LR168 narrows LR39 for that class (PROPOSAL of Project Planner, to be judged in the moving preview); a part the card names as striking is always its own layer.

| Class | Painted on its own layer | Driven by code |
|---|---|---|
| Regular (Fodder, Light, Medium) | Body key; the striking part (weapon, claw, shell lip) where the card names one | Shadow, squash (`enemy_squash_height_share` 8%), facing tilt (`enemy_facing_tilt_deg` 8 degrees, STATED `ENEMIES-behaviours.md`, `## The animation set`), mark, effects |
| Heavy regular | As regular, plus a shield or shell layer where the card names one | As regular |
| Flier | As its regular, plus wings as their own layer (STATED LR39) | As regular; the shadow stays on the floor under the body |
| Elite | As its regular, plus head or crest, and cloak or cape where the body has one | As regular, plus the elite rim (LR70) and, from Level 6, the veteran ring (LR202) |
| Giant | As the regular it grows from; no new parts unless its card names them | As regular, scaled |
| Boss | Weapon and carried things (club, crossbow, block, banner) (STATED `ENEMIES-bosses.md`, the animation lines of section 1), arms, cloak, head, wings where present | As regular |
| Lord | As boss, plus `loose weapons, beams, haze and floor marks as separate parts` (STATED `ENEMIES-lords.md`, `## What is to be drawn`), and each phase part the card names (mantle, face guard) | As boss; facing per LR39 |
| The knight's mount | Body and legs as painted gallop keys; mane and tail; the rider's upper body, lance and cape (PROPOSAL; mutations change the mane and tail, for example MU7 in `GAME-PLAN-systems.md`, mutation table, so they need their own layer) | Squash flip (`facing_flip_s` 0.10 s, `BALANCE-feel.md`, setting table), hit recoil (`rider_hit_recoil_L` 0.18 L over `rider_hit_recoil_s` 0.12 s) |

A part not on this list for its class is painted into the body key, not moved.

## 4. Building a clip from the card's times

Let the card give tell T, strike S and recovery R in seconds. All key times below are measured from the start of the phase.

Tell (wind-up):

- Number of keys n = max(3, ceil(T / 0.35)) (STATED LR39). The card's own count wins if larger; if a card lists fewer, LR39's count holds and the card is listed as a fault.
- The last key, the wound-up pose the rider reads the strike from, is reached at 0.8 T and held to T (PROPOSAL; GDKeys' reaction time of 0.25 s and Brotato's still wind-up. On the 0.70 s Hook tell the hold is 0.14 s; on a 1.6 s tell it is 0.32 s, so the hold has small motion, section 5).
- The other keys are spaced evenly from 0 to 0.8 T: key k (k = 1 to n) is reached at 0.8 T x (k - 1) / (n - 1).
- Between keys each moving layer travels with `ease-in-out`, cubic-bezier(0.42, 0, 0.58, 1), and the travel into the last key uses `ease-out`, cubic-bezier(0, 0, 0.58, 1), so the body settles into the loaded pose (PROPOSAL; Dead Cells' pose-to-pose rule).
- A body with no moving layer changes from one key to the next by a cut on the key's time (PROPOSAL; the same rule as the snap); the code squash and tilt carry the motion between.
- A boss's first-loop extra 0.2 s is added to the hold on the last key, with no extra key (STATED LR79).

The snap:

- The change from the last tell key to the first strike key S1 is a cut on the frame the tell ends: `steps(1, start)`, no in-between (PROPOSAL; GDKeys: the attack is only a few frames; gdad.wiki: the main stage lands on contact). S1 is the onset unless the card names a delayed impact (STATED `ENEMIES-behaviours.md`, `How to read the cards`).

Strike:

- Strike keys split S evenly unless the card gives a hold (STATED `How to read the cards`). Between strike keys each layer moves with `ease-out`, so the motion is fastest just after the cut. The weapon trail and cloak follow the weapon one display frame late (PROPOSAL).

Recovery:

- At least three recovery keys, evenly spaced unless the card says otherwise, holding the opening silhouette with motion (STATED `How to read the cards`). Layers move with `ease-in-out`. The last recovery key eases into the idle or move clip with `ease-in-out` over the last key's share; cooldown starts at the end of recovery unless the card says otherwise (STATED).
- No recovery key may move back toward the last tell pose: a recovery that looks like a second wind-up is a fault (PROPOSAL; seen in AT1-1 moment 6, Round 5 decisions report, `Attack strips`).

Play rate is painted keys over named phase seconds, not tied to display frames; on a missed display frame show the current phase pose and skip no gameplay check (STATED `## The animation set`). Freeze and Root follow LR80.

## 5. Small motion in a hold

- No painted picture stands still longer than 0.25 s (STATED LR39). Test: in any 0.25 s window of a clip, at least one moving layer of the body shifts by 1 device px or more at upright-phone game size (PROPOSAL; checkable by frame difference).
- What moves in a hold: breath on the body layer (a vertical offset, `ease-in-out`, back and forth), cloth or cape, glow. The amplitude stays under the squash limit `enemy_squash_height_share` 8% (STATED `## The animation set`) and must not move the hurt shape or the mark (STATED: the outline of a warning is never stretched to fit the art).
- In the last tell hold the small motion builds, never settles: the loaded part (weapon, jaw, arm) may tremble, it does not drift back (PROPOSAL).

## 6. The mark and the body share one clock

- Where the card gives a ground mark, the mark appears on tell frame 1 with its full footprint, origin, facing and endpoint locked (STATED `ENEMIES-behaviours.md`, `Lock and resolve`). The body's W1 shows on the same frame. A regular's close strike and a regular's shot before release have no ground mark; their wind-up keys carry the warning (LR467 (1); LR467 (2)).
- The mark's progress p runs from 0 to 1 over T, linearly in time, so the rider can judge the time left from how far it has run (PROPOSAL; a timer that eases is harder to extrapolate). Way A or Way B per the warning table (STATED `ENEMIES-behaviours.md`, `What the warning tells the rider`). p reaches 1 at T. Except on a boss's first loop (next line but one), that is the frame of the snap.
- `MarkFill` starts at 25% and climbs to 35% at release (STATED `GAME-PLAN-settings.md` section 3, `Non-colour rule`); the climb is linear with p (PROPOSAL).
- On a boss's first loop the extra 0.2 s hold (LR79) holds the mark at p = 1 for the same 0.2 s: the mark and the body never disagree (PROPOSAL).
- On a still (a strip moment or a plate) the mark shows its progress for the moment's time: fill = t / T. Wind-up key k of n stands at 0.8 x (k - 1) / (n - 1), so the first key shows the whole outline, empty; the last tell moment is drawn at the end of its hold and shows 100%, captioned `held to release`. A fill within 5 points of this stands (LR275, PROPOSAL).
- The outline holds from tell frame 1 to the end of its own strike and clears on that frame; in a chain each mark clears at the end of its own strike. On a strip `live` means the mark whose strike is running; a mark still in its tell shows its fill; a mark whose strike has ended is not drawn (LR279, PROPOSAL).
- The mark's edges and colour sets are owned by `GAME-PLAN-settings.md` section 3 and `ENEMIES-behaviours.md`, `Show the area first`; this file sets only the clock.

## 7. At impact

- Strike frame 1 gives one small rim accent or release flash, not a second warning (STATED `Lock and resolve`).
- Hit feedback: no global horde freeze; enemies play a 0.05 s `HitFlash` and recoil; the rider's hit recoil is `rider_hit_recoil_L` over `rider_hit_recoil_s` (STATED `GAME-PLAN-settings.md`, `## 2. Reduce Motion`, row `Pause on a hit and hit flinch`; `BALANCE-feel.md` owns the numbers). A boss's death plays 0.12 s of hitstop (STATED `ENEMIES-bosses.md`, section 1, deaths). Camera shake is `BALANCE-feel.md`'s. This file sets no second number for any of them.
- Spent marks fade as the danger passes (STATED `Lock and resolve`).

## 8. A travelling strike

- The leading body or object is the hurt shape, never the whole lane at once (STATED `Lock and resolve`). It moves along the locked path at the card's speed, constant from the first strike frame to the end of its travel (PROPOSAL; Brotato's charge is a flat speed bonus for a fixed time). It eases only in recovery (the brake or skid keys).
- The part of the lane behind the leading body is cleared as it passes, the part ahead stays (PROPOSAL; drawn so in AT1-2, `references/drafts/round-5/README.md`, AT1 working pick). The card's maximum travel and wall clipping stand (STATED).
- A shot keeps flying through its shooter's recovery (STATED LR80 for frozen shooters; drawn so in AT4, `references/drafts/round-5/README.md`, AT4 working pick).

## 9. A crowd of two hundred

- The plan allows no regular to drop keys, layers or small motion in a crowd. STATED only: on a missed display frame the current phase pose shows and no gameplay check is skipped. What a crowd of 200 may drop is UNKNOWN until the build is measured; no rule is set here. The tell keys, the snap and the mark are never dropped, because the fairness of the attack rests on them (PROPOSAL; the same reason LR83 keeps danger warnings on).

## 10. Reduce Motion

`GAME-PLAN-settings.md` section 2 owns what Reduce Motion changes (hit flinch, flashes, squash flip, mark motion). Body keys, holds and the snap still play: they are the tell, not decoration (PROPOSAL).

## 11. What the moving preview must show to judge this file

The AT1 pilot preview (Round 5 decisions report, `Attack strips`, step 2) passes this file when each line can be ticked from an exported per-frame timeline at 60 fps on the upright phone (1179 by 2556, 96.4 px per L), once alone and once among 200 bodies with gems and weapon effects, plus one grey copy and one Reduce Motion copy:

1. Tell keys at the times of section 4, within one frame.
2. In every 0.25 s window a moving layer shifts by 1 device px or more.
3. The snap is one frame, on the frame the tell ends; on a boss's first loop that is 0.2 s after mark progress reaches 1, otherwise it is the frame mark progress reaches 1.
4. With `highlight_enemy_attacks` off, mark progress is linear in time (error under 2% of the footprint) and `MarkFill` is 25% at frame 1 and 35% at release; with it on, 35% and 45%. The Reduce Motion copy is not held to linear: its front steps as `GAME-PLAN-settings.md` section 2 says.
5. Strike frame 1 shows the rim accent once; `HitFlash` lasts 0.05 s; no global freeze.
6. A travelling body keeps its speed within 5% from strike frame 1 to the end of travel; the lane behind it is cleared.
7. No recovery key moves back toward the last tell pose.
8. With every fourth frame skipped, damage frames are unchanged.

Lines 3, 4 and 6 speak of the mark and the lane. They are ticked on clips whose card gives a ground mark. A clip of a regular's close strike, or of a regular's shot before release, carries none (LR467 (1); LR473); on such a clip line 3 is the frame the tell ends, and line 4, the rim accent of line 5 and the lane of line 6 do not apply.
