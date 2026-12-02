# Menu sound reader: notes

Written by menu_sound_reader on Dec 2, 2026 at 11:15 AM MT, for Project Planner and the sound plan writer. Groups U (interface outside a run) and S (music and stingers outside a run). No ElevenLabs call was made and no credit was spent. Every count here is MEASURED by a script kept in this folder (`make_events.py`, `make_counts.py`); the counts of the sheet are in `COUNTS.txt`.

Files in this folder: `events.tsv` (the sheet), `rows_src.txt` (its source, one block a row), `make_events.py`, `make_counts.py`, `COUNTS.txt`, `NOTES.md`.

## 1. What I read

All under `/tmp/lead_cite/tree/game-plan/`, read only. Sizes MEASURED by `wc -c` and `wc -l`.

| File | Bytes | Lines | Read | Skipped |
|---|---:|---:|---|---|
| `SCREENS-menus.md` | 174093 | 737 | Whole | A few decision-record cells were cut at 2400 characters on screen; searched for sound words in full |
| `GAME-PLAN-settings.md` | 83037 | 375 | Sections 1, 2, 4, 5, 6, 7 whole | Section 3 (danger mark paint, lines 109 to 239): read at its head and searched for sound words only; it is paint, not sound |
| `GAME-PLAN-text.md` | 156981 | 1179 | Sections 1 to 3, 10, 11a to 11e, 17 to 19 whole | Sections 4 to 9 (run screens, the run_screen_sound_reader's) and 12 to 16 (item, relic, mutation, achievement and bestiary text): searched for sound, music, voice and spoken words only |
| `GAME-PLAN-systems.md` | 122141 | not counted | Section 13 only (line 604), for the plan's own sound rule | The rest |

Also read, for the `old_cue` column: `/tmp/dk_integrate/research/round2/sound_asset_list.md` (the Nov 27 list, section `Interface`, lines 256 to 265) and `/tmp/dk_integrate/research/systems/sound_plan_researcher.md` (lines 176 to 178 and 229 to 243). For names only: `GAME-PLAN-catalogue.md` (weapons table at line 15, `Stable` at line 134) and `LEAD-RULINGS.md` (LR247 at line 334, LR308 at line 395).

MEASURED by search: the words `voice` and `spoken` stand nowhere in my three files. The word `music` stands on 5 lines of them: `GAME-PLAN-settings.md` lines 29 and 352, `GAME-PLAN-text.md` line 612, `SCREENS-menus.md` lines 541 and 736. None names a track.

## 2. Every rule about sound in my files

| Rule | Place | The plan's words | Label |
|---|---|---|---|
| Master volume | `GAME-PLAN-settings.md` section 1, master settings table, line 28, `audio_master_pct`; label key `menu.settings.audio_master_pct.label` (`GAME-PLAN-text.md` line 611) | Default 100, `0 to 100, step 5`, `Scales all game audio together.`, `Account save` | STATED |
| Music volume | Same table, line 29, `audio_music_pct`; label key at text line 612 | Default 80, `0 to 100, step 5`, `Scales background music; starts below 100 so boss tells and hits stay clear.`, `Account save` | STATED |
| Effects volume | Same table, line 30, `audio_sfx_pct`; label key at text line 613 | Default 100, `0 to 100, step 5`, `Scales weapon hits, enemy tells, pickups, chests and menu cues.`, `Account save` | STATED |
| Mute in background | Same table, line 31, `audio_mute_background`; label key at text line 614 | Default `on`, `Silences all game audio when the tab or app moves to the background.`, `Device local` | STATED |
| Controller vibration (the only touch-feedback setting) | Same table, line 53, `gamepad_vibration`; label key at text line 639 | Default `on`, `Enables controller rumble on hits, boss slams, chest opens and evolutions; inactive when hardware has no haptics.` Shown while a controller is attached (LR394). `Account save` | STATED |
| The Sound group of Settings | `GAME-PLAN-text.md` 11e, `menu.settings.group_sound` `Sound` (line 605); `SCREENS-menus.md` lines 496 and 541 | Line 496: `Group Sound, Display, Danger Marks, Controls, Gameplay and Save`; the Copy row at line 541 writes `Master volume`, `Music`, `Effects`, `Mute in background` | STATED |
| Settings act at once | `GAME-PLAN-settings.md` section 1, line 18 | `Every setting takes effect immediately without restarting a run.` | STATED |
| Why the sliders are as they are | `GAME-PLAN-settings.md` section 6, row `Audio controls` (line 352) | `Master, Music (default 80%) and Effects sliders (0 to 100%, step 5) plus Mute in background` (on) and `Keeps combat tells clear over music and stops tab audio leaks.` | STATED |
| Wind-up sound of a close strike | `GAME-PLAN-settings.md` section 3, line 111 | `the same painted wind-up keys, the same tell length and the same wind-up sound` | STATED; it belongs to the enemy readers and is passed on here, not rowed |
| Cues with meaning are the same every time and have a picture | `GAME-PLAN-systems.md` section 13 (line 604) | `The cues that carry meaning (boss warning, hurt, a save that failed, Collect) are the same every time and each also has a picture`; `Nothing a player needs is in sound alone` | STATED; row 15 follows it |
| A failed save sounds with its banner | Same place | `the sound and the banner together, on the first screen after it where the banner stands`; `so the sound is never heard without its picture` | STATED; row 15 |
| No ElevenLabs number in the plan | Same place | `No ElevenLabs number is stated here` | STATED |

What the plan does not have, in my three files (UNKNOWN there):

- No setting for touch feedback on a phone (vibration on a tap or a hit). The only setting is `Controller vibration`. Its rumble list (`hits, boss slams, chest opens and evolutions`) has no menu event, so no menu row carries rumble.
- No slider for ambience or for speech. PROPOSAL: the three ambience beds of rows 42 to 44, if kept, sit under `Effects volume`.
- No music track is named anywhere. Only `Music volume` says that background music exists. Every S row is a PROPOSAL.
- Nothing says that Reduce Motion or `Flashing` changes a sound. PROPOSAL: they do not.
- No rule on whether sound may play before the first press on a web page (UNKNOWN; row 52).

## 3. Text meant to be spoken aloud

None. MEASURED: no line in my three files is marked to be voiced, and the words `voice` and `spoken` do not stand in them. What is read out is for a screen reader only and needs no recorded sound:

- `menu.common.back` `BACK` and `menu.common.close` `CLOSE`: `its name on the key legend and for a screen reader` (`GAME-PLAN-text.md` lines 352 and 353).
- A Ready mark of the run HUD that is read out and not drawn (`GAME-PLAN-text.md` line 112; the run_screen_sound_reader's).
- The campaign ending has no prose (`The ending's prose is UNKNOWN.`, LR453, `SCREENS-menus.md` line 710) and the credits have no names (`The names in the credits are UNKNOWN; the panel is empty.`, LR455, line 712). If prose comes, it is text to read, not a line to speak, unless Brandon says so.

I added no spoken line (lead's decision 5).

## 4. One family sound or a screen's own, by kind of control

All PROPOSAL. The reason one sound serves: the kit (UI17-1) has one painted part for each kind of control, used on every screen.

| Kind of control | Answer | Row |
|---|---|---|
| Gold button | One family sound for all screens. The three ways into a run have their own (row 37) | 2, 37 |
| Iron button, small button, icon box, tapped row, tile | One family sound | 3 |
| Tab | One family sound for the Store, Outfitter, Codex, Settings and Remap | 4 |
| Toggle | One family, two sounds (on, off) | 5, 6 |
| Slider | One family sound, pitched by value in code | 7, 8 |
| Stepper | One family; shares the iron press | 9 |
| List and grid | One family; shares the focus tick; `could` | 10 |
| Focus | One family sound | 1 |
| Back, Cancel, X | One family sound | 11, 13 |
| Panel and prompt | One family sound | 12 |
| Lock and dimmed control | One family sound | 14 |
| Buy | One family sound (purse); the Upgrades forge adds its own hammer (row 24), the one screen that earns a sound of its own | 23, 24 |
| Equip | Three sounds by what is equipped: look (row 26), starter weapon (27), mount (28) | 26 to 28 |
| Plinth | One family sound for the Store, Outfitter, Loadout and Stable | 29 |
| World Map | Its own three: land select (34), level seal (36), fog lift (39) | 34, 36, 39 |
| Codex | Its own two: book opens (32, `could`), page turns (33) | 32, 33 |

## 5. Music outside a run (all PROPOSAL; the plan names none)

| Row | Track | Where | Length | Tier | If the budget is short |
|---|---|---|---:|---|---|
| 45 | Title and menus theme | Title, Main, Upgrades, Codex, Stable, Outfitter, Loadout, Settings | 90 s loop | must | Stays |
| 46 | World Map theme | World Map, Land view | 90 s loop | should | Row 45 serves |
| 47 | Store theme | Store | 60 s loop | could | Row 45 serves |
| 48 | Mount won stinger | Mount won | 4 s | should | Silence under row 38 |
| 49 | New land stinger | Map opening | 3 s | could | Row 39 alone |
| 50 | Campaign ending | Ending view | 45 s, once | should | Row 45 serves |
| 51 | Credits | Credits | 75 s loop | could | Row 50 or 45 serves |

Rows 52 to 57 are the starts, changes and stops; they are code and cost no credit. Each track is to be priced two ways by the writer: made by ElevenLabs, or supplied by Brandon at zero credits ("I can use royalty, free music", Nov 27).

## 6. What makes a sound and was left out, and why

- The screens inside a run (HUD, cards, chest, pause, victory, defeat, revive, controller lost): the run_screen_sound_reader's. Settings opened from Pause is the same Settings screen and is covered by my rows.
- The buying flows of the Store and the pack pages: the store_sound_reader's. I kept the shared Buy confirm (row 23), the Refund (row 25) and the Store tabs (row 4) as the menus see them, and say so in each note: one cue each when merged.
- The moment a weapon is revealed, an achievement is granted or a mount is awarded: it happens in a run or at settlement. My rows 30, 31 and 38 cover only what the menus show afterwards.
- A creature's call in the Bestiary, a weapon's sound in the Armoury, a mutation's sound on the Stable's preview rows: the plan asks for none; PROPOSAL silent. If wanted later, they reuse the other readers' sounds at zero credits.
- The `NEW` badge clearing when its thing is focused once; a cleared tick or a newly open seal seen on return to a land; the wallet count on Main after a run; the eight lord flags on the map: no event in my files says they animate (UNKNOWN), so no row.
- Typing or pasting in the import box; the controller disconnecting outside a run (no modal there): silent.
- UI17-1 (the kit swatch) and UI9-4 (the app icon) are pictures, not screens a player uses; they stand in members cells (rows 1 and 45) only so that every screen number is accounted for.
- Old cue U12 `Unequip`: the plan has no unequip; choosing another owned thing equips it at once. Old cues U09 `Pause` and U10 `Resume` are run screens.

## 7. Questions for the lead, each with my recommendation

1. Ambience under the menus. Rows 42 to 44 are three quiet beds (Title and Main, the forge, the stall), group A, tier `could`. They come from painted places on my screens, not from a land. Recommendation: keep row 42 as `could` (it is the first thing a player hears), and drop 43 and 44 unless credits are left at the end.
2. How many music tracks outside a run. Recommendation: one `must` (row 45), two `should` (rows 46 and 50), the rest `could`; and ask Brandon whether he supplies the music, since that takes the largest line out of the credits.
3. Who owns the shared moments. Row 23 (buy) and row 4 (Store tabs) overlap the store_sound_reader; row 37 (ride begins) overlaps the run_screen_sound_reader and old cue R01; row 15 (save failed) can first be heard on a run screen. Recommendation: the writer merges each into one cue and keeps my wording for 15, 23 and 4, theirs for the start of a run.
4. Touch feedback on a phone. The plan has no setting for it and no event list; only `Controller vibration`. Recommendation: no change for sound; the lead notes it as a gap for the store build, outside this list.
5. The label of two sliders. `SCREENS-menus.md` line 541 writes `Music` and `Effects`; the text keys write `Music volume` and `Effects volume` (`GAME-PLAN-text.md` lines 612 and 613). Recommendation: the text keys hold; a plan fix, not a sound matter.
6. Slider sample (row 8). The plan says settings act at once but not that a sound plays when a volume slider is let go. Recommendation: yes, reuse the gold button sound; zero credits.
7. Mount calls on the Mount won view and on equip (rows 28 and 38). My rows name no one animal. Recommendation: if the rider_sound_reader has a call for each of the nine mounts, the code plays it after my sound; no new sound from me.
8. Length of the ending and the credits music. Both depend on prose and names that are UNKNOWN (LR453, LR455). Recommendation: budget 45 s and a 75 s loop now, and correct when the text exists.
