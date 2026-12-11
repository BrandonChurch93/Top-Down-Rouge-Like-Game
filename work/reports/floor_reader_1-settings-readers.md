# The plan's table of settings against the code: who reads the PLAYER'S value

Floor reader 1, Dec 11, 2026, on the lead's order of 10:27 AM MT (his fr1s200). Read by code alone on main
567ee9a466656a93f6da0c69238ac5473a6f54e5; nothing was run and no page was opened for it. Floor reader 7 walks
the same rows by play.

The table read: `game-plan/GAME-PLAN-settings.md` l.26 to l.59, 32 rows (l.28 to l.59).

How a player's value is held (READ): `src/app/store.ts` l.75 lays every row at the data's start value;
a row of the Settings sets it by `setSetting` (`src/app/core.ts` l.1651); a reader asks `store.setting(name)`,
`store.settings()` or one of five named readers (`textSizePct`, `reduceMotionWord`, `quickChests`,
`guideArrows`, `graphicsQuality`). The start value alone is read by `settingNumber`, `settingWord`,
`settingFlag` or `data.number` with the setting's name. So "reads the player's value" below means a line that
asks the store; "start value" means a line that asks the data.

Every line number is READ on main 567ee9a4.
"none found" = see THE CORRECTION below for how it was looked for.

"falls back" = the start value stands only until the player's is
handed (said so by the code's own note at that line).

| Plan | Setting | The line of src that reads the PLAYER'S value | Where the start value is read | Reading |
|---|---|---|---|---|
| l.28 | `audio_master_pct` | `src/app/sound-door.ts` l.78 (by `LEVEL_SETTINGS` l.21; its reader handed at `src/app/game.ts` l.330) | `src/sound/engine.ts` l.78 (`planLevels`), falls back at `sound-door.ts` l.79 | READ |
| l.29 | `audio_music_pct` | `src/app/sound-door.ts` l.78 (the same) | `src/sound/engine.ts` l.80, falls back | READ |
| l.30 | `audio_sfx_pct` | `src/app/sound-door.ts` l.78 (the same) | `src/sound/engine.ts` l.79, falls back | READ |
| l.31 | `audio_mute_background` | `src/app/sound-door.ts` l.96 | none found | READ |
| l.32 | `show_mount_health_bar` | `src/app/display-doors.ts` l.55, told at `src/app/game.ts` l.378 | `src/scenes/level/mount-bar.ts` l.58, falls back (`model.ts` l.954, l.1617) | READ |
| l.33 | `blood_effects` | `src/app/display-doors.ts` l.54, told at `game.ts` l.378 | `src/world/effects/said.ts` l.26, falls back | READ |
| l.34 | `vfx_brightness_pct` | `src/app/display-doors.ts` l.53, told at `game.ts` l.378 | `src/world/effects/said.ts` l.26, falls back | READ |
| l.35 | `screen_shake_pct` | `src/app/display-doors.ts` l.52, told at `game.ts` l.378 | `src/scenes/level/kinds.ts` l.2910, l.2911, falls back | READ |
| l.36 | `flashing` | `src/app/core.ts` l.1646 (`flashingWord`), told to the scene at `game.ts` l.369; the chest's show at `core.ts` l.1939 | `src/world/marks/numbers.ts` l.191, falls back; `kinds.ts` l.2771 names the word `on` by it | READ |
| l.37 | `reduce_motion` | `src/app/core.ts` l.681 (`optionsNow`), given to the run at l.1061 and at each change at l.2287 | the rules' own default where a run gave none (`src/sim/contract/state.ts` l.17) | READ |
| l.38 | `damage_numbers` | `src/app/display-doors.ts` l.51, told at `game.ts` l.378 | `src/scenes/level/kinds.ts` l.2585, falls back (`model.ts` l.1073, l.1586) | READ |
| l.39 | `offscreen_arrows` | `src/app/game.ts` l.371 (to the scene) and l.1085 (`store.guideArrows`) | none found | READ |
| l.40 | `text_size_pct` | `src/app/core.ts` l.849 (`store.textSizePct`, and thirteen lines more of `core.ts` and `game.ts`) | none found | READ |
| l.41 | `graphics_quality` | `src/app/game.ts` l.366 (`store.graphicsQuality`, to the scene by `world.ts` l.648) | `src/world/floors/index.ts` l.46 and `src/world/effects/said.ts` l.26, fall back | READ |
| l.42 | `frame_cap` | `src/app/game.ts` l.2067 | `src/scenes/test/plan.ts` l.59 (by l.40), used by `src/capture/frame-interface.ts` l.141 and l.153: the test scene and the capture's measure, not the game's loop by their folders (not traced further) | READ |
| l.43 | `danger_mark_palette` | `src/app/display-doors.ts` l.64, told at `game.ts` l.378; `src/app/core.ts` l.702 | `src/world/marks/numbers.ts` l.205, falls back (and l.219 to l.221, the start painted for a handed word that has no row) | READ |
| l.44 | `highlight_enemy_attacks` | `src/app/display-doors.ts` l.65, told at `game.ts` l.378 | `src/world/marks/numbers.ts` l.204, falls back | READ |
| l.45 | `touch_stick_mode` | `src/app/inputs/touch.ts` l.79 (its reader handed at `game.ts` l.443); `game.ts` l.1438 | `src/app/inputs/touch.ts` l.26 (`atStart`), the default of l.50 and l.66; no caller of src leaves it standing (the one caller, `game.ts` l.443 by `touch.ts` l.192 to l.193, hands the store's reader; l.95 hands on its own) | READ |
| l.46 | `touch_stick_size` | `src/app/inputs/touch.ts` l.72 | `touch.ts` l.26 (the same default) and `src/app/open.ts` l.20, a default no caller of src uses | READ |
| l.47 | `touch_stick_deadzone` | `src/app/inputs/touch.ts` l.174 | `touch.ts` l.26 (the same default) | READ |
| l.48 | `touch_stick_sensitivity` | `src/app/inputs/touch.ts` l.51 and l.164 | `touch.ts` l.26 (the same default) | READ |
| l.49 | `mouse_control_mode` | `src/app/game.ts` l.1566 (steer) and l.1597 (face) | none found | READ |
| l.50 | `mouse_steer_hold_required` | `src/app/game.ts` l.1567 | none found | READ |
| l.51 | `right_stick_facing` | `src/app/game.ts` l.1598 | none found | READ |
| l.52 | `gamepad_deadzone` | **NONE** | `src/app/inputs/gamepad.ts` l.283 (`settingNumber`), used at l.306 and l.316: the one reader | **NONE**: floor reader 7's FAULT 48 |
| l.53 | `gamepad_vibration` | **NONE** | no line of src outside `src/data` names it, and src holds no rumble at all (the one buzz of src is the phone's doorway, `src/app/doorways/phone.ts` l.37) | **NONE**: row O2917, floor reader 7's |
| l.54 | `gamepad_prompts` | `src/app/core.ts` l.592 | none found | READ |
| l.55 | `key_bindings` | `src/app/core.ts` l.565 and l.569 (`keptKeys`, `src/app/keys-kept.ts` l.66: read from the save, not the store) | none found | READ |
| l.56 | `pause_on_focus_loss` | `src/app/core.ts` l.2608 (`focusLost`) | `src/sim/loop/accumulator.ts` l.29 and `src/sim/loop/sim.ts` l.239: see NOTE 1 | READ, with a second reader of the start value |
| l.57 | `quick_chests` | `src/app/core.ts` l.682 (`optionsNow`), given to the run at l.1061 and at each change at l.2287 | the rules' own default where a run gave none (`src/sim/chests/index.ts` l.255) | READ |
| l.58 | `card_input_delay_s` | **NONE** | seven lines, each the data's: `src/sim/cards/index.ts` l.38, `src/sim/chests/index.ts` l.128, `src/sim/rider/index.ts` l.1893, `src/app/chest-show/data.ts` l.37, `src/app/hand-moment/data.ts` l.18, `src/app/game.ts` l.2280, `src/scenes/level/kinds.ts` l.1466 (the last by its own note, meant) | **NONE**: floor reader 7's FAULT 46 |
| l.59 | `language` | no player's value can stand: one choice, so `src/ui/settings-rows.ts` l.44 to l.45 reads the row as kind `other` and the store refuses a set (`store.ts`, `set`) | none | NOT A FAULT BY THIS READING: the row is hidden in the one-language build (the plan's own l.59) |

## Counts

32 rows. A line of src reads the player's value: 28. NONE: 3 (`gamepad_deadzone`, `gamepad_vibration`,
`card_input_delay_s`). No player's value can stand: 1 (`language`).

The three NONE are all floor reader 7's finds (FAULT 48, row O2917, FAULT 46). This reading found no fourth.

## Notes

NOTE 1, `pause_on_focus_loss`, READ and not run. The app asks the player's switch before it presses
`focusLost` (`core.ts` l.2608), so with the switch off no Pause is taken. But whether a long frame is a STALL at
all is asked of the data's start value (`accumulator.ts` l.29, l.56): with the player's switch off a frame
longer than the stall length still comes back as stalled with no tick, and the app then runs one tick for it
(`core.ts` l.2958 to l.2960) where a frame that is no stall is cut to the longest frame and steps its ticks.
Whether a player could feel that is UNKNOWN; no line of the plan I read says what a long frame does with the
switch off. It is not counted as a NONE.

NOTE 2, what "falls back" does not prove. That a door hands the player's value on is read at the door; that
every painter behind the door then uses it and not its fallback was read at the lines named and no further.
Floor reader 7's walk by play is the proof of that half.

## The correction, Dec 11

The first laying of this record (765f616d) said of "none found" that it was one `git grep`, MEASURED. That
sentence was written BEFORE the grep was made. The grep was made after the first laying was pushed (10:33 AM MT, clock read) and before 10:37 AM (clock
read), and it found what
the reading had missed:

- `src/app/inputs/touch.ts` l.26 is a reader of the start value of all four rows of the touch stick. It is the
  default of `chaseRadii` (l.50) and of the stick's maker (l.66), and no caller of src leaves it standing. The
  first laying said "none found" for three of the four.
- `frame_cap`'s start value is read by the test scene and the capture's measure. The first laying said "none
  found".

The counts do not move: 28, 3, 1.

How "none found" stands now (MEASURED): (1) every call of `settingNumber`, `settingWord` and `settingFlag` in
the `.ts` files of src outside `src/data` was listed by one `git grep`, 626 lines, 259 names in quotes; of the
32 rows it names fifteen in quotes, and every one of their 23 calls stands in the table. The six lines that ask by `data.number` or `data.on` with a row's name in quotes (four of `card_input_delay_s`, two of `pause_on_focus_loss`) stand in it too. (2) For the rows still marked
"none found" (`audio_mute_background`, `offscreen_arrows`, `text_size_pct`, `mouse_control_mode`,
`mouse_steer_hold_required`, `right_stick_facing`, `gamepad_prompts`, `key_bindings`) every line of those `.ts`
files that holds the name, or the constant that holds the name, was read: none asks the data for its value.
NOT looked for: a name built from parts at run time, and any file of src that is not `.ts`.

NOT DONE: no test written, none run; no page opened. Floor reader 7 answered at 10:34 AM that a red test stands
on a head of his for each of the three NONE (rows O3151, O3146, O2917), so none is written here.

A second correction: the laying before this one (de1dd064) headed this part "of 10:40 AM" and gave the grep the
minutes "10:36 to 10:40 AM"; no clock was read for either, and the clock read 10:37 AM after its push. The two
minutes above are read ones.
