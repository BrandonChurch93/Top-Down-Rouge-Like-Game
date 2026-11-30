# Dusk Knight - Moving preview of the four pilot strips: the spec

Written Nov 29, 2026 for Project Planner by the strips pilot judge, one of its helpers; edited by Project Planner the same evening to name the Round 6 codes and files. The helper's report is `research/round6/reports/update/strips_pilot_judge.md`.

Status: PROPOSAL of Project Planner, part of recommendation 8 (attack strips), which Brandon approved as a whole on Nov 29, 2026 at about 3:48 PM MT. He chose no detail of it. It is written so that the reference chat can make the preview without guessing: every number is from the card named, or is labelled. Where this file and a card differ, the card holds; where this file and `game-plan/ENEMIES-animation.md` differ, that file holds (LR165).

## What it is not

- Not a build of the game, not Unity and not approved art. It is a check of the animation rule (`game-plan/ENEMIES-animation.md`; LR39, LR165 to LR169) on the four pilot strips of `AT1`.
- The bodies are the Round 6 moments of `AT93-1` to `AT93-4` once they have passed the reference chat's check. Until then the Round 5 moments are used and the caption says `before fixes`.
- It makes no sound. Brandon has stated no ElevenLabs budget for this project.

## Clips

| Clip | Card (plan file, heading) | Times and reach | Floor | Crowd for that minute |
|---|---|---|---|---|
| `AT1-1` Hook, Boar Raider | `game-plan/ENEMIES-behaviours.md`, `#### Hook, Swarmer` | Tell 0.70 s, Cone; strike 0.10 s; recovery 0.32 s; reach 0.75 L, 55 degrees | LA1 floor crop | 15 Swarmers: `alive_min_start` at 0:00 (STATED: `game-plan/BALANCE.md`) |
| `AT1-2` Breaker Charge, Siege-Breaker Ogre | `game-plan/ENEMIES-bosses.md`, `**Card B1: Breaker Charge** (Breaker)` | Tell 1.1 s, lane 1.6 L by 8 L; run 1.0 s at 8 L/s; recovery 0.7 s | LA1 floor crop | No wave: the waves stop spawning at the boss warning (STATED: `game-plan/ENEMIES-bosses.md`, `### The 3 second warning`). How many helpers is UNKNOWN; PROPOSAL none |
| `AT1-3` Briar Snags, Briar Thrall | `game-plan/ENEMIES-behaviours.md`, `#### Briar Snags, LA2 Swarmer, Skirmisher and Splitter` | The Hook's times, then the harmless root circle (`FX15-1`, LR162) | LA2 floor crop | The lesson's minute is UNKNOWN. PROPOSAL, minute 2: 15 + 115 x 2 / 10 = 38 alive (STATED rule: `alive_min_start` 15 to `alive_min_end` 130, evenly over 10 minutes, `game-plan/BALANCE.md`) |
| `AT1-4` V2 Gate Thrust, Castellan Vane | `game-plan/ENEMIES-lords.md`, `### V2. Gate Thrust, Castellan Vane` | Tell 1.05 s, Charge lane 1.0 L by 3.5 L; strike 0.30 s in four keys of 0.075 s (LR210); plain recovery 0.92 s | LA1 courtyard (LR101) | As `AT1-2` |

Each clip is made in five copies: alone; in the crowd above; in a stress crowd of 200 bodies with gems and weapon effects (at or under the phone's cap during an event, 220, `game-plan/BALANCE.md`, `### On-screen caps`); a grey copy; and a Reduce Motion copy. One more run skips every fourth frame.

The clips of `AT1-2` and `AT1-4` show a loop after the first: the tell is the card's own time, without the 0.2 s that LR79 adds to a boss's first loop (PROPOSAL of Project Planner), and line 3 of `game-plan/ENEMIES-animation.md`, section 11, is ticked on its `otherwise` clause.

## Screen

- The upright phone, 1179 by 2556 px, shown scaled to fit the viewer's screen with the scale written in a corner. 60 frames a second.
- The floor at 96.4 px per L (MEASURED by the reference chat, Round 5 README). The body is scaled so that its height in L matches its size class: Fodder 0.55, Heavy 1.05, elite 1.35, boss 1.85, lord 2.20 (STATED: `game-plan/BALANCE-feel.md`, section 4).
- Camera, zoom and floor hold still for the whole clip.

## By code

- The floor crop, its scale and the camera.
- Every danger mark and the harmless root circle, drawn from the card's numbers (shape, reach, width, length, angle) in the Round 6 paint (LR160 to LR162). With `highlight_enemy_attacks` off, mark progress is linear in the tell's time and `MarkFill` is 25% at the first frame and 35% at release (STATED: `game-plan/GAME-PLAN-settings.md`; `game-plan/ENEMIES-animation.md`, section 11). Progress reaches 1.0 on the frame the tell ends, and the rim accent plays once there.
- The crowd: the same cut-outs moved on simple paths, with gems and weapon effects as flat sprites.
- All timing and travel (`AT1-2` at a constant 8 L/s), `HitFlash` 0.05 s, the captions and the timeline export.

## Cut from pictures

- One cut-out for each body key, from the strip's clean moments (`python3 research/round6/tools/clean_copy.py AT1-1`, and so on), with the background removed. The Round 5 moments are whole bodies.
- Parts. LR212 names five: weapon with hands, arms, cloak, head, wings. None of the four pilot bodies has wings, so each pilot key is cut into at most four parts where the picture allows: the weapon with the hands holding it; the arms; the cloak or mantle (Vane only); the head. Torso and legs stay one piece. Parts are cut on the joint line by a hand mask and pinned at the joint. Between keys each part eases in and out from one key's position and angle to the next. Where a part cannot be cut clean, the key cross-fades over 2 frames as one cut-out and the caption says `one piece`.
- The case against, kept in view: parts cut from painted moments can tear at the joints and look worse than the build would. The cross-fade fallback keeps the check honest.

## What it must show

The eight lines of `game-plan/ENEMIES-animation.md`, section 11, each ticked from the export. In short:

- Tell keys at the times of that file's section 4, within one frame.
- No painted layer still for more than 0.25 s.
- The snap from the last tell key to the first strike key is a cut, on the frame the tell ends.
- At impact: `HitFlash` 0.05 s, no freeze of the whole screen, no second warning at the strike.
- Recovery keys evenly spaced, and none moves back toward the last tell pose. Moment 6 of `AT1-1` is the named case.
- In the run with skipped frames, the pose of the current phase shows and the damage frames are unchanged.

## Export

For each clip, a CSV of frame, phase, key shown, mark progress from 0 to 1, and the offset of each layer.

## Controls

Replay; half speed; one frame forward and back; pause; and a switch for each copy (alone, crowd, stress, grey, Reduce Motion, skipped frames).

## Under each clip

The card's name and plan heading; the tell, strike and recovery times in seconds; the key now shown and its time; and `before fixes` or `after fixes`.

## The one question for Brandon after watching

Watching these four, can he tell when each attack will hit and where to ride, without reading the captions.

## The six family previews

After the pilot, by the same method (LR213): charge, `AT2-3`; standing cone with a reverse cone, `AT3-1` with `AT18-4`; chained travel, `AT8-4`; moving ring, `AT10-2`; follow-on at the end, `AT22-5`; fake that turns real, `AT28-5`. Each uses the Round 6 moments of its strip where Round 6 changes them. A body with wings gets them as a part of their own (LR212). They do not wait for Brandon's answer on the pilot.
