# The kit switch: the library's step

Written by the layout library builder at 11:21 AM MT, Dec 1, for `lead/integrate3/SWITCH-STEPS.md` (the tool builder's file; this
is my part of it). Nothing live is changed until the lead names the hour.

## The step

Order: the tool and the loaded `parts/` first (the tool builder's step), then this, then the two module lines below.

- Command: `bash /home/user/workspace/dk_decisions/round7/layout_library_builder/switch_library.sh go`
- It stops and moves nothing if a live file is not the one my copy was cut from, or if the kept copy is there already.
- Way back: `bash .../switch_library.sh back` (puts back the files kept in `/tmp/dk_live_before_s16/`).
- Look first, changing nothing: `bash .../switch_library.sh check`.

Files, md5 before (live, MEASURED by me at 11:21 AM MT, Dec 1) and after (my copy, `/tmp/dkx`):

| file under `/home/user/workspace/dk_compose/` | before | after |
|---|---|---|
| `dk/chrome.py` | 585df062cce06a811db87598c193793e | 7b2df7e8f534391955356ddd329ba5a3 |
| `dk/shapes.py` | 8967365a4d7d0df84595de708c73ecc9 | 4abcc6481d35f94093d5b4c26ab12dfa |
| `dk/tabs2.py` | 643c5ff830a63db4e9526e77f57af886 | f01444ccd0ab262cb0952bee9fe6e8ef |
| `dk/tiles.py` | 65369d89be11f56e5c556053da82a65d | a73323860161d881cc9eb902e8fd306d |
| `dk/widgets.py` | ac8fa11a8aff57258a1a54e0fb85e53a | 5428448684b401d8d90a5e7b506e2f3a |
| `screens/_example_parts.py` | e77684fd2d4702fbb64833c1ad7e0e15 | 94f9ee1f281833aa1e7e1c09d47b5b28 |
| `dk/README.md` | 25d2684a6e615b7a308c2743735ce1c9 | built at the hour with the clock's time at its foot; the script prints it |

If I change the copy before the hour, I write the new md5 here and say so by mail.

Changed at 11:44 AM MT, Dec 1 (P2C-140): `dk/shapes.py` joins the step (the fourth step of `display2` for a head on a plate);
`dk/widgets.py` and `screens/_example_parts.py` have new md5 (the head rule; `w.R(kind='total')` gone, P2C-80 (a)).
The table above is as of this time.

## Step 6 of `SWITCH-STEPS.md`: the library's proof after the move (after the two module lines are in)

1. The count, no browser, about 10 minutes, no slot:
   `cd /home/user/workspace/dk_compose && nice python3 -B /home/user/workspace/dk_decisions/round7/layout_library_builder/count_all.py /tmp/ab_live_s16.json`
   then `python3 .../layout_library_builder/count_cmp.py /tmp/ab_live_s16.json .../layout_library_builder/k8.json`.
   Must show: 3672 layouts, 0 stops, 0 misses, and `changed by module: {}` against the copy's count k8 (every
   layout the same as in my copy). A stop or a changed layout: I name it to the lead; `back` if he says so.
2. The runner's six screens, one picture each, through the slot in one call:
   `upgrades forge_save_a computer`, `store tab_card_frames upright_phone`, `loadout save_a sideways_phone`,
   `pause pause_build upright_phone`, `level_up hand_tools_used_up computer`, `main_menu saved upright_phone`,
   each as `nice python3 make.py <module> --moment <moment> --shape <shape> --text-scale 1 --no-board`.
   Must show: PASS and exit 0 six times (as in my copy, MEASURED by me at 11:00 and 11:19 AM MT).

## Two module lines that must move in with it (the writers', not mine)

Proven in my copy; the diffs are in `layout_library_builder/module_lines/`. Without them the screen stops or misses.

| module | md5 before | what | without it |
|---|---|---|---|
| `screens/level_up.py`, `_tool()` | 807bff6d62ee2e749c3507ee2c8a273a | 6 lines: a dim tool names `w.dead_plate(box.w, box.h)`, a spent one `w.kit_piece('button.tool.spent')`; their two STAND-IN notes go | the runner's fault H: a dim tool's word at 2.94 to 1, asked 3.0 (MEASURED by the runner, DRY-RUN.md) |
| `screens/_codex.py`, lines 123 to 124 | 3328473225c86b79ea2b69d6efd8dd76 | `rows=2` on `w.tabs_h` and `w.tabs` in the upright branch | the three Codex views stop on the upright phone: three tabs in 361 pt do not hold between their rivets in one row (P2C-135 (a)); MEASURED by me, count k6 |

The Level up writer is at work in `level_up.py` (it changed at 10:37 AM MT): the diff is against that file; if it
has moved, the six lines go in by hand after `notes` is built in `_tool()`.

## What does not hold after the step (named, not held for)

- Cured by P2C-140 (b), built: the Evolve or fuse choice on the iPad at 150% (5 moments stopped in count k7). Count
  k8 (MEASURED by me, whole tree, three Text sizes): 3672 layouts, 0 stops, 0 misses. The rule changes 15 layouts and
  no other: `evolve_fuse_choice`, iPad, its five moments at the three Text sizes; the head is 31.5 pt on one line
  (on the first parts, live: 33 pt on one line; in my copy before the rule: 44 pt on two lines at 100% and 125%,
  stopped at 150%). List: `layout_library_builder/HEADS-P2C-140.tsv`.
- Store, iPad, 150%: the NEW tag does not fit (97 pt in 84); the first badge stands.
- Upgrades on the computer: ten rows are not whole in view (card and bank ask 763 px of 752; the writer's count).

## What moves, by screen

No call changes its meaning. What a call draws changes; where a box moves it is said.

- Every screen with tabs (Store, Outfitter, Remap keys, Pause, Settings, the three Codex views): a tab's word stands between the rivets
  (`tabs2.tab_inset`: 17.5, 17.5, 21.5 pt, 25 px a side); a word may step down the ladder or take two lines where
  it did not. The selected tab keeps its rivets.
- Every screen with a crest or a header seal: built from the sprig, its mirror and the seal with its star, in the
  unchanged box.
- Every screen with a NEW badge: the gold `tag.new`, wider (58, 58, 70 pt, 107 px against 46, 46, 55, 85 at 100%).
  Store, iPad, 150%: the first badge stands (97 pt in 84), with a STAND-IN note.
- Every card with tags: kind on `pill.dark.plain`, element on `pill.pale`, state on the dark pill with gold
  letters on the phones and on the iron badge on the iPad and computer (`ribbon.card` has not landed).
- Every list of rows: `plate.row` of landing 7; the selected row's rim and glow by code (STAND-IN).
- Every picture tile: the redrawn well; chosen and locked tiles draw their own pieces.
- Every row that scrolls sideways: the window is wider than the lane by the lit glow (10) at a side with no fade.
- Level up: the two lines above. Chest: Redraw (0) takes the spent plate through `w.button`; the parchment strip
  is `strip.parchment`; no line of the writer's.
- The library's example (`_example_parts`, results): the total is drawn as the Results lays it (a rule, the gold
  block, the note); it no longer names `run.result.total` (P2C-80 (a)). `w.R(kind='total')` stops; no screen used it.
- Upgrades: all ten stat icons draw from the kit. `ICON_NOTE` (`upgrades.py` line 237) still says STAND-IN on
  them: the writer's line to drop.
- Victory: `victory.py` line 676 names `ribbon.red`; `pennant.victory` is loaded (P2C-130): the writer's line.
- World map: `world_map.py` line 79 keeps `plate.row` for the tall plaque: the writer's to look at again.
- Mount won: `mount_won.py` line 32 keeps `header.plate` for the name's plate: the writer's (P2C-131 names
  `plate.name`).
- Lessons: `plate.lesson` is named by the library; the mouse has not landed.
- HUD (`dk/hud.py` is not mine): `slot.hud` has not landed; the first slot stands.

Not landed, so their stand-ins stay: `ribbon.card`, `slot.hud`, `plate.boss_name`, the lessons' mouse (STATED:
`/tmp/compose_tool_builder/parts_sw/to_come.json`). `frame.page` (its corners and rails) and `panel.parchment.ornament` were drawn by no widget at the switch; since
Dec 1, 12:17 PM MT they are (`w.page_frame`, `w.panel(parchment=True)`; `dk/README.md` section 0b, the seventeenth
stamp; `SWITCH-PARTS.tsv` lines 38, 88, 89). The frame is on Mount won and the Ending once their writers lay the call.

## What happened (Dec 1, MEASURED by me)

- 11:51 AM MT: step 3, `switch_library.sh go`, exit 0. Step 4: both modules stood at the "before" md5; the two
  diffs laid by patch.
- 11:51 AM to 12:00 PM: the count on the live folder: 3672 layouts, 0 stops, 0 misses, 0 warnings; against
  `k8.json` no layout differs.
- 12:10 to 12:12 PM: the six screens through the slot on the live folder: PASS and exit 0, six of six.
- 12:17 PM: the seventeenth stamp moved in (`dk/shapes.py`, `dk/widgets.py`, `dk/chrome.py`,
  `screens/_example_parts.py`, `dk/README.md`); the files of before are in `/tmp/dk_live_before_s17/`. The count
  in my copy before the move (`k9`): 3684 layouts, 0 stops, 0 misses, 0 warnings; against `k8.json` only
  `upgrades` (108), `buy_confirm` (24 of 84), `refund_confirm` (24) and `_example_parts` (12 new) differ.
