# Run screens: notes of the sound reader (groups U and R)

Reader: `/root/run_screen_sound_reader`, for Project Planner. Started 11:01 AM MT, Dec 2, 2026. No ElevenLabs call was made and no credit was spent (house rule 17). Nothing in the plan copy was edited.

Files in this folder: `events.tsv` (the rows), `build_events.py` (writes it), `COUNTS.txt` and `make_counts.py` (the counts), `check_quotes.py` (checks every string in code marks against the plan copy), `NOTES.md` and `make_notes.py` with `NOTES.src.md` (this file; the byte sizes are filled in by script).

## 1. What I read

| File | Size in bytes (MEASURED) | How much |
|---|---|---|
| `/home/user/workspace/dk_decisions/round7/lead/sound/BRIEF.md` | @@SIZE /home/user/workspace/dk_decisions/round7/lead/sound/BRIEF.md@@ | Whole |
| `/home/user/workspace/dk_decisions/round7/lead/sound/READER-SHEET.md` | @@SIZE /home/user/workspace/dk_decisions/round7/lead/sound/READER-SHEET.md@@ | Whole |
| `game-plan/SCREENS-run.md` | @@SIZE /tmp/lead_cite/tree/game-plan/SCREENS-run.md@@ | Whole, all 1,466 lines, in parts; a script confirmed that no line was cut by my print limits |
| `game-plan/GAME-PLAN-systems.md` | @@SIZE /tmp/lead_cite/tree/game-plan/GAME-PLAN-systems.md@@ | Section 13 alone (lines 604 to 610). The rest skipped |
| `game-plan/STORES.md` | @@SIZE /tmp/lead_cite/tree/game-plan/STORES.md@@ | Section 11, lines 585 to 640, the Screen 23 row of section 16, and line 165 of section 4; searched for sound words. The rest skipped (the store is the store reader's) |
| `game-plan/LEAD-RULINGS.md` | @@SIZE /tmp/lead_cite/tree/game-plan/LEAD-RULINGS.md@@ | Six rows only, each cut at 1,500 characters: LR335, LR349, LR352, LR357, LR364, LR365 |
| `game-plan/GAME-PLAN-settings.md` | @@SIZE /tmp/lead_cite/tree/game-plan/GAME-PLAN-settings.md@@ | Searched for sound words; read lines 28 to 31 and 53 |
| `game-plan/GAME-PLAN-exact-rules.md` | @@SIZE /tmp/lead_cite/tree/game-plan/GAME-PLAN-exact-rules.md@@ | Searched; read line 85 in part |
| `game-plan/GAME-PLAN-text.md` | @@SIZE /tmp/lead_cite/tree/game-plan/GAME-PLAN-text.md@@ | Searched for two keys (lines 161 and 188) |
| `game-plan/BALANCE-feel.md` | @@SIZE /tmp/lead_cite/tree/game-plan/BALANCE-feel.md@@ | Searched for sound words only |
| `/tmp/dk_integrate/research/round2/sound_asset_list.md` (the Nov 27 list) | @@SIZE /tmp/dk_integrate/research/round2/sound_asset_list.md@@ | Its cue tables, for the `old_cue` column; long cells were cut at 260 to 420 characters |

Skipped: every other file of the plan copy, `SCREENS-menus.md` among them (the menu reader's), the enemy and balance files, `PLAN.md`, the sound researcher's report.

## 2. Every sound rule in my files

MEASURED by search (sound, audio, rattle, chime, music, voice, hear, silent, mute, volume, spoken, sting and their forms): `game-plan/SCREENS-run.md` has one sound word in its 1,466 lines, `rattle` on line 1014. The word `cue` elsewhere in the file means the visible `Skip` cue or a picture.

| Place | The plan's words | What it rules |
|---|---|---|
| `SCREENS-run.md` line 1014, Screen 19, LA4 Sand Ridges | `inward-graining animation and soft rattle` | STATED. The only sound in the file. Row 17, which is not in my groups |
| `GAME-PLAN-systems.md` section 13, line 607 | `Each weapon, evolution, mutation stage, chest moment and boss warning needs its own sound; the list covers them.` | STATED. Rows 18, 32 to 36, 38 to 40 and 42 to 46 carry it as `yes` |
| `GAME-PLAN-systems.md` section 13, line 608 | `The cues that carry meaning (boss warning, hurt, a save that failed, Collect) are the same every time and each also has a picture` | STATED. Rows 18, 41 and 59: one take, never varied |
| `GAME-PLAN-systems.md` section 13, line 608 | `Nothing a player needs is in sound alone, and with flashing Off no cue is a bright flash.` | STATED. Every row of mine has a picture on its screen |
| `GAME-PLAN-systems.md` section 13, line 608 | `so the sound is never heard without its picture` | STATED (LR408). The save-failed sound waits for the banner; row 59 |
| `GAME-PLAN-settings.md` line 30, `audio_sfx_pct` | `Scales weapon hits, enemy tells, pickups, chests and menu cues.` | STATED. All my rows sit under the effects volume |
| `GAME-PLAN-settings.md` line 29, `audio_music_pct` | `starts below 100 so boss tells and hits stay clear` | STATED. Music is the music reader's |
| `GAME-PLAN-settings.md` line 31, `audio_mute_background` | `Silences all game audio when the tab or app moves to the background.` | STATED. Bears on the Pause shown after a return (LR364) and on the ad |
| `STORES.md` section 4, line 165 | `a gate that silences and restores the game's sound round anything that covers the whole screen` | STATED. Covers the ad of the extra try (row 51) |
| `GAME-PLAN-settings.md` line 53, `gamepad_vibration` | `Enables controller rumble on hits, boss slams, chest opens and evolutions` | STATED. Rumble, not sound; it falls on the same moments as rows 33, 43 and 46 |

Rules of `SCREENS-run.md` that are not about sound but bind it (each STATED there):

- Screen 17, line 943: the vignette pulses `at most once per second (no rapid strobe)`. No sound may tick faster than that pulse.
- Screen 18, line 985: under Reduce Motion the `camera stays still with no flash, pulse, shake, or zoom`. PROPOSAL: the sounds stay as they are, since a sound is not motion, and a sound must never be timed to a pulse that may not be drawn.
- Rule PN (line 89): a passing notice `never takes focus and never stops the clock`, one at a time. Its sound is quiet and never queues up.
- `card_input_delay_s` (0.35 s) and `overlay_safety_s` (0.4 s): presses inside them do nothing. PROPOSAL: they make no sound either.
- `GAME-PLAN-exact-rules.md` line 85: `Reduce motion substitutes a still settlement cue for the same award`. Here `cue` is a picture. Row 52.

## 3. Text meant to be spoken aloud

None found (MEASURED by reading the whole file and by search). Every text in `SCREENS-run.md` is text on the screen, with its key in `GAME-PLAN-text.md`. One place could be misread: `run.hud.ready` `is read out for a screen reader` (line 275, LR492). That is a label for the device's own reader, not a recorded voice, so no row and no voice budget. I added no spoken line.

## 4. The answer per kind of control (all PROPOSAL)

| Kind | One family sound for all run screens? | Rows |
|---|---|---|
| Button | Two family sounds: the plain iron button (row 2) and the gold primary button (row 3). Four presses need their own: `COLLECT` (row 41, STATED the same every time), `RESUME` (row 12), `RISE AGAIN` (row 49), and the confirm of a costly choice, `END THE RUN` and `RESTART` (row 10). `FALL` uses the plain press | 2, 3, 10, 12, 41, 49 |
| Card | One sound for every card on every card screen (row 27), apart from the button family. The hand opening (row 26) is one sound for all hands | 26, 27 |
| Tool plate | `Reroll` and `Redraw` share row 28; `Banish` has row 30; `Hold` (row 29) and `Skip` of a hand (row 31) are optional | 28 to 31 |
| Tab | One family sound (row 8). The run has two tabs, `BUILD` and `STATS` | 8 |
| Toggle | None inside a run. MEASURED: the word `toggle` occurs once in the file, about a setting. Settings is the menu reader's | none |
| Back | One family sound with Cancel (row 4); silent where the plan says Back does nothing | 4 |
| Focus ring | One family sound (row 1), controller and keys only | 1 |
| Dimmed control | One family sound (row 5) | 5 |
| Prompt | One family sound for the small iron prompts (row 6). Pause (row 11) and the Fallen prompt (row 48) have their own | 6, 11, 48 |

## 5. What makes sound and I left out, and why

- The knight's fall after `FALL` (`after the death moment`, Screen 23): the knight reader's (old cue M16).
- Hurt and any low-health warning: `SCREENS-run.md` names no low-health warning at all (UNKNOWN there). The Nov 27 list has M15. The knight reader's.
- Pickups filling the XP bar and the gold counter, and the chest falling in the field: the pickup reader's (old P01 to P12). My row 14 says the HUD adds nothing to them.
- The boss's own arrival, attacks and death, the lord's 3.0 s death, elite arrival: the boss, lord and elite readers'. I hold the banner, the ring lock and the bar (rows 18 to 25).
- The ground marks of the seven land rules of Screen 19: land content. I hold their caption (row 16) and pass on LA4's stated rattle (row 17).
- A mount stage won at `COLLECT` or by Evolution: the mutation reader's (old M17).
- Music under Pause, Victory, Defeat and the boss warning: the music reader's (group S). My rows 18, 25, 53 and 56 are effects, with no tune.
- Screens 25 and 26: reference sheets for art scale with no control and no event. They stand in the members cell of row 14 so that the screen numbers are covered.
- The checkpoint save every 10 s and on Pause: silent by design; only its failure sounds (row 59).
- Arrival on the screens outside a run (Loadout, World Map, Upgrades, Main Menu, Settings, the `Mount won` reveal, the ending, Credits): the menu reader's. I hold the press that leaves the run.
- The boss bar leaving and the ring opening when a boss that is not a lord dies: I found no line for it in `SCREENS-run.md` (UNKNOWN there), so no row.
- The ad itself: not our sound. HIS, Dec 1, 2026, in `STORES.md` section 11: "ads are completely optional if they die they don't have to watch it." The ad way reuses rows 2, 5 and 49 (row 51).

## 6. Where my rows may meet another reader's

Row 17 (lands), row 18 (boss reader B02, music), row 20 (regular enemies), row 21 (old B03), row 22 (lords, old B15), row 25 (lords, old B18, music), row 52 (pickups, old P04), rows 53 and 56 (music), row 58 (old R01, whoever holds the start of a run), row 59 (menus, rule BN). The writer keeps one of each.

## 7. Against a decision of the lead

None against decisions 1 to 8. One remark on decision 4 (up to three takes for a frequent sound): on my screens only the item lock (row 35, three takes) and the card pick (row 27, two takes) need more than one. Every interface sound should be one take, and the four cues of section 13 must be one take, because the plan says they `are the same every time`.

## 8. Questions for the lead, each with my recommendation

1. Lengths. UNKNOWN to me: the shortest clip the service will make. My shortest rows ask for 0.5 s and are trimmed in code to about 0.1 to 0.3 s. Recommendation: the sound researcher's figure decides; if the floor is higher, the lengths of the 0.5 s rows rise to it and the count of rows does not change.
2. Do the gold lines of Victory and Defeat count up? The file states the lines, not a count (UNKNOWN). The chest states `the gold counts up`. Recommendation: yes, and with the chest's loop and end (rows 36 and 37), so it costs no new sound.
3. HUD counters (XP bar, gold, kills, clock): recommendation silent (row 14); the pickup and hurt sounds already mark those moments.
4. The five-item chest. The Nov 27 text of R08 says `No jackpot rhythm, coin shower`; Screen 8 shows `raining coins`. Recommendation: follow the picture (row 39) and still ask for no rhythm.
5. Quick Chests (LR357) opens on the summary. Recommendation: play the lid sound (row 33) with the summary sound (row 40), so a chest is never silent; no new sound.
6. `Skip` of a show. Recommendation: the plain press (row 2), and the running show sounds fade over about 0.1 s. This is a rule for the build, not a sound.
7. Who holds the boss warning (row 18)? Recommendation: one row in the final list, one sound for all five kinds, in group B, with my row folded into it.
8. Victory and Defeat (rows 53 and 56): I set both to must; the Nov 27 list had should and could. Recommendation: must, as the two ends of every run. If the music reader gives each a stinger, keep my rows as the short sound without a tune and let the lead choose one or both.
9. The ad way (store 1.1): recommendation no new sound (row 51). The silence round the ad is already in the plan: `STORES.md` section 4, line 165, asks for `a gate that silences and restores the game's sound round anything that covers the whole screen` (STATED). Section 11 (lines 585 to 640) has no sound word of its own (MEASURED by search), so nothing is owed there.
10. The Pause shown after a return from the background (LR364): recommendation no Pause sound there.
11. The other six land rules of Screen 19 state no sound and LA4 does. Recommendation: the reader of lands decides whether each gets one; I did not add any.

## 9. How the rows were checked

MEASURED by `check_quotes.py`: every string in code marks in `events.tsv` and in this file stands in the plan copy, the Nov 27 list or the lead's two files; names of files and paths are not checked (result in `COUNTS.txt`, last lines). MEASURED by `make_counts.py`: 16 columns in every row, no tab or line break inside a cell, ASCII only, no double quote in `events.tsv`, and all of Screens 1 to 26 named in an event or a members cell. PROPOSAL: each `old_cue` is the nearest cue of the Nov 27 list by my reading of its name, not a stated match; 27 rows have one and 32 have none (MEASURED). UNKNOWN: whether any of these sounds is right to the ear. I cannot hear; the `sounds_like` cells are PROPOSAL for Brandon to judge.
