# Notes of rider_sound_reader

Written Dec 2, 2026, Mountain Time, for Project Planner (the lead) and sound_plan_writer. My groups: M (knight and mount), X (mutations, relics and other effects on the rider), P (pickups), R (cards, chests, rewards and milestones). Saving is here too, as group U, because the lead's mail gave it to me.

Labels: STATED (a plan file or a named source says it), MEASURED (made by a script here, or read off a file), UNKNOWN, PROPOSAL (mine, for the lead to accept or change), HIS (Brandon's own words). Words in code marks are a file's words. Quotation marks hold Brandon's words alone.

The files beside this one:

- `events.tsv`: the sheet. MEASURED by `counts.py`: 105 rows.
- `COUNTS.txt` and `counts.py`: every count.
- `build_events.py`, `rows_a.py`, `rows_b.py`: the script that makes `events.tsv`. Every line number in `plan_ref` is looked up in the plan copy by the script when it runs, so a number is MEASURED, not typed.
- `check_events.py`: checks 16 columns, the allowed values, and that words in code marks are in the files read. MEASURED at the last run: `rows 105 problems 0`.
- `sizes.sh` and `SIZES.txt`: the sizes below.

## 1. What I read

MEASURED by `sizes.sh` (bytes, lines). All five are under `/tmp/lead_cite/tree/game-plan/`.

| File | Bytes | Lines | How much |
|---|---|---|---|
| `GAME-PLAN-systems.md` | 122141 | 766 | Whole |
| `GAME-PLAN-exact-rules.md` | 84916 | 276 | Whole |
| `BALANCE-feel.md` | 102618 | 570 | Whole |
| `BALANCE-build.md` | 54737 | 223 | Whole |
| `SPINE.md` | 21757 | 189 | Whole |

Also read: `BRIEF.md` (8135 bytes) and `READER-SHEET.md` (3384 bytes), whole.

Read in part only, and said so wherever used:

- `BALANCE.md` (174165 bytes): not my file. I looked up five values by search only: `victory_settle_s` 1.2 (line 1060), `revive_health` and `revive_safety_s` 0.50 and 2.0 (line 1021), `revive_boss_rest_s` 2.0 (line 1051), `revive_push_radius_l` and `revive_push_distance_l` 3.0 and 2.0 (line 1052), `overlay_safety_s` 0.4 (line 1059).
- The Nov 27 list `/tmp/dk_integrate/research/round2/sound_asset_list.md` (44292 bytes): the tables of cues (lines 45 to 147) and the lookup tables for knight and mount, pickups, interface, and cards, chests and milestones. Used only for the `old_cue` column. Not read: its findings on browsers, budget choices, spending procedure and free-library records.
- A mail from land_sound_reader (11:16 AM) with the floor of each land. I did not check it against the plan; it is used only in the note of row 11 and in question 2.

Skipped: nothing inside the five files. I did not look at any picture, and I did not read the PR sheets (props), `STORES.md`, the screens files or the enemies files.

A limit to say plainly: the first four files were read early in this job and I worked on from my own reading notes; every quote and line number in the sheet was then checked again against the files by script.

## 2. Every sound rule in my files

STATED, each with its place and the plan's words.

| Place | The plan's words |
|---|---|
| `GAME-PLAN-systems.md` section 13, line 606 | `The sound list is research/round2/sound_asset_list.md (D56).` |
| Same, line 607 | `Each weapon, evolution, mutation stage, chest moment and boss warning needs its own sound; the list covers them.` |
| Same, line 608 | `The cues that carry meaning (boss warning, hurt, a save that failed, Collect) are the same every time and each also has a picture: a banner, an outline pulse, the save banner, the summary.` |
| Same, line 608 | `Nothing a player needs is in sound alone, and with flashing Off no cue is a bright flash.` |
| Same, line 608 | `A save that fails while the ride is live gives its cue, the sound and the banner together, on the first screen after it where the banner stands (LR408: the banner is not drawn over live play), so the sound is never heard without its picture` |
| Same, line 609 | `No ElevenLabs number is stated here; Brandon has set none.` |
| Same file, decision record D56, line 765 | `meaning cues repeatable and shown too` and `no needed signal is sound alone` |
| Same file, section 2, line 63 | `so sound, flashing and controls can be set before any fight` |
| Same file, section 12, line 586 | `Groups: Sound, Display, Danger marks, Controls, Gameplay, Save, and Language when it applies.` |
| `GAME-PLAN-exact-rules.md` I1, line 141 | `Do not demand a tutorial tap, storage permission or sign-in before the player can set sound, flashing and controls.` |
| Same file, I6, line 195 | `Settings governs background audio.` |
| Same file, F4, line 85 | `Reduce motion substitutes a still settlement cue for the same award.` (a cue of any kind, not named as sound) |
| `BALANCE-feel.md` section 2, line 123 | `the wind-up's first key and its sound for a regular's close strike or shot, which has no ground mark` (the warning must show on frame 1 of the tell; this is the enemy reader's ground) |
| Same file, section 8, line 530 | `Enables controller rumble on hits, chests, and boss slams` (rumble, not sound, but it lands on the same frames) |
| `SPINE.md` The attack card, line 130 | `Tell: which danger mark, how long, and the sound cue in a few words.` (every attack card carries a sound cue; the enemy and boss readers' ground) |

What follows from these for my rows (PROPOSAL where I draw the line):

- Three of the four meaning cues are in my rows: hurt (row 12), a save that failed (row 102), Collect (row 83). STATED: they are `the same every time`. So each has one take and no pitch change by code. This is a reason against applying the lead's decision 4 (up to 3 takes for a frequent sound) to them: hurt is frequent, yet the plan fixes it.
- Mutation stages and chest moments need their own sound (line 607). I gave each of the 18 mutation stages its own effect row (rows 33 to 50) and each of the four chest moments its own row (rows 79 to 83, moment 3 being two rows).
- `BALANCE-build.md` and `SPINE.md` hold no rule on sound beyond the attack card line. MEASURED by search for sound, audio, music, mute, volume, voice, spoken, rumble, vibration and hit pause in all five files.

## 3. Text meant to be spoken aloud

STATED: none. No line in my five files is written to be said by a voice. The words `Rise again`, `Fall`, `Hold to ride`, `Progress cannot be saved` and the card and button names are text on the screen.

PROPOSAL, in line with the lead's decision 5: the knight's only voice is the breath knocked out of him in the hurt cue (row 12), with no word. The nine mount voices (rows 18 to 26) are animal sounds. No row here adds a spoken word.

## 4. Feel a sound must match in time

MEASURED from `BALANCE-feel.md` (the simulation runs at 60 ticks a second, section 7).

| What | Value | Place | Which rows |
|---|---|---|---|
| Hit recoil of the knight's picture | 0.18 L over 0.12 s (8 ticks) | section 4, line 252; section 7, line 423 | 12, 13 |
| Camera punch on a rider hit | 0.14 L, dying over 0.22 s (14 ticks) | section 3, line 177; section 7, line 424 | 12, 13, 41, 43 |
| Camera shake on boss slams and crushes | 0.20 to 0.28 L, ceiling 0.28 L and 1.2 degrees | section 3, line 177 | 13 |
| Shake under Reduce motion or with the slider at 0 | none | section 3, line 177 | the sound stays |
| No further hit after a hit | 0.50 s (0.75 s against a lord) | section 4, line 251 | 12: at most two a second |
| A hit moves the knight in the world | 0.00 L, never | section 4, line 252 | 12 |
| Push to speed, and stop | 0.08 s and 0.06 s | section 5, line 262 | 4, 5 |
| Facing flip | 0.10 s (6 ticks) | section 5, line 263 | 7 |
| Card input opens | 0.35 s after the hand shows (21 ticks) | section 7, line 425 | 68 |
| Safe after a hand or chest closes | `overlay_safety_s` (0.4 s in `BALANCE.md`) | `GAME-PLAN-systems.md` line 107 | 70, 83 |
| Pickups fly in from, and count at | 1.5 L and 0.40 L | section 4 and section 8, lines 484 to 486 | 54 to 59 |
| Final fly-in | `victory_settle_s` (1.2 s in `BALANCE.md`) | `GAME-PLAN-exact-rules.md` F4, line 85 | 94 |
| Controller rumble | on hits, chests and boss slams | section 8, line 530 | 12, 13, 79 |

UNKNOWN, and so open in the rows: the length of the death moment; the lengths of the chest spin, of each lock and of the evolution reveal; whether a mutation glow plays on the card screen or back in play.

STATED by absence: the plan has no hit pause (no freeze of a few frames on a hit). MEASURED: no match for hit pause, hitstop or freeze frame in the five files. So no sound here is cut to one. The fight does freeze whole at a level-up, a chest and the revive prompt; rows 14, 68 and 79 mark those.

## 5. What makes sound that I left out, and why

- A warning for low health. The lead's mail asks for it, but STATED: my five files have no such event. MEASURED: one match for low health in the five, `GAME-PLAN-exact-rules.md` J7 (line 213), and it is a boss's health in a test case, not a warning to the rider. The plan shows health as a bar with numbers and a thin bar under the mount. A row would be an invented event, so there is none. See question 3.
- Health that comes back a little at a time (the Healing upgrade, Troll's Heart, the Censer's evolution): steady and small; a sound would never stop.
- Burn, Bleed and Rot ticking on enemies from the mutations: many a second; left to the hit and death sounds.
- The statuses as such (Bleed, Burn, Chill, Shock, Smite, Rot, push and root): they come from weapons, so they are weapon_sound_reader's. I kept one, Freeze (row 51), because two of my rows cause it.
- A gem or coin starting to fly in, a gem joining another at the cap, the off-screen arrow to a chest, a pickup lying on the ground: silent on purpose; only the taking sounds.
- The safety windows starting and ending (after a hit, after a hand, after Rise again): shown, not heard.
- A checkpoint save every `run_checkpoint_s`: it must not be heard.
- The card badges (NEW, EVOLVE READY, MUTATION, FOUND): the three cards arrive with one cue (row 68).
- The first-run captions (`Hold to ride` and the rest): text that fades.
- Screens and buttons around my events: the revive prompt's buttons, Leave, Save and leave, End the run, export and import of a save, Controller lost, the Stable, the Codex, Settings. Screens reader's ground. I kept four save rows (102 to 105) because saving was given to me.
- The boss warning, the ring closing, boss and elite sounds, enemy deaths, the shove a boss card may name: other readers'.
- Weapons, each evolution's and fusion's sound in play, the Iron Bulwark block: weapon_sound_reader's.
- Music and stingers for run start, Victory, Defeat, the ending and the credits: the music reader's. Rows 95 and 96 are sound effects and say so.
- The ad and the offer for the extra try in store build 1.1: `STORES.md`, not my file. Row 16 only says the rise itself shares row 15.
- The ring wall stopping the mount: land_sound_reader says by mail that it has rowed this by land.

## 6. Rows from other readers' ground

MEASURED by `counts.py`: 7 rows say in their note that another reader may hold the same event: 51 (Freeze), 52 (critical hit), 66 (a prop breaks), 93 (a boss ring breaks into gems), 101 (fog lifts on the map), 104 (storage notices), 105 (save deleted). The writer should keep one of each pair.

## 7. Questions for the lead, each with my recommendation

1. Do the nine mounts each need their own voice and their own step? PROPOSAL: steps shared by foot type, voices not shared. Three running loops: hoofed (Destrier, Giant Boar, Aurochs, White Hart), pawed (War Wolf, Sabre Cat, War Bear), clawed (Wingless Drake, Gryphon), with code lowering the pitch for the heavy bodies (rows 1 to 3). One short voice for each of the nine (rows 18 to 26), heard at the death rear, at the Mount won reveal and in the Stable. Reason: the mounts are the reward for beating a lord, and a boar that whinnies would spoil it; nine one-second clips are cheap. The step is under everything all run long and can be shared without loss.
2. Should the floor of each land be heard under the steps? land_sound_reader proposes six step families by surface (hard stone, soft earth, wet, sand, snow, wood). Mine are by foot type. The two cross: three foot types times six surfaces is 18 loops. PROPOSAL: keep my three loops as the step, and add the surface as one thin layer under it (row 11, tier could, six loops by land_sound_reader's families), made last. The lead should say which of us holds that row.
3. Low health. STATED: not in my files. The Nov 27 list had M15, a low-health onset. PROPOSAL: do not add it to the sound list until the plan has the event and its picture, since the plan's rule is that nothing a player needs is in sound alone. If the lead adds it: one soft cue when health first falls under a set share, with a pulse on the health bar, tier should, not a loop.
4. How to read `needs its own sound` for mutation stages. PROPOSAL as rowed: each of the 18 stages has its own effect row (33 to 50), and the moment a stage shows has one cue for each element line (rows 27 to 32, six family rows) played deeper at each stage. If the lead reads the plan as an own reveal for each stage, rows 27 to 32 become 18. If credits are short, the stage 2 and 3 rows of Fire and Frost can share the stage 1 cue (their notes say how).
5. Meaning cues and takes. STATED: hurt, a save that failed and Collect are `the same every time`. PROPOSAL: one take each and no pitch change, as rowed; the lead's decision 4 should carry that exception. For a heavy hit I add a low layer under the hurt cue (row 13) and leave the cue itself alone.
6. Victory and Defeat: sound effect, stinger, or both? Rows 95 and 96 are short sound effects. PROPOSAL: the writer checks them against the music reader's rows and keeps one voice for each screen, or sets the stinger to start as the effect ends.
7. Gems, the most played sound. PROPOSAL: row 54 with three takes, pitch stepped by code, held to about ten a second, and one flood cue (row 56) in its place when many land together. The limit is a setting for the build; it costs no extra credits.
8. Mutation effects when all six lines are held. Up to six timed cues and a fire loop can sound in the same second on top of weapons. PROPOSAL: the build gives mount effects one shared voice group with a ceiling of about three at once, and the hurt cue always wins. No effect on the budget; it is a line for the plan.
9. Animal voices from one source. UNKNOWN: whether ElevenLabs gives a good boar, stag or gryphon; only a listen can tell. PROPOSAL: keep the lead's decision 1; if a voice fails twice, that one row goes to the free-library fallback with Brandon's yes.
10. Lengths the plan does not give (the death moment, the chest spin, the evolution reveal). PROPOSAL: my lengths stand as start values, and the spin is a loop so it fits any length. Row 11 is one row that stands for six loops; the writer should count it so.
