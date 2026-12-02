# Release 6 scratch: what draws (12:21 AM MT, Dec 2, 2026, the tool builder)

Scratch only: `/tmp/compose_tool_builder/r6/`. Nothing of it is in the live tool. `SCHEMA.md`, `README.md`, `rules.json`, `parts.template.json`, `load_kit.py` are not touched.

## Where it lies
- `dkb/compose.py`, `dkb/lay.py`: the changed tool (all else in `dkb/` links to the live tool; `dkb/layouts`, `dkb/out` are scratch folders).
- `parts8/parts.json`: the live 243 ids, two rows changed, two new (245). The four pictures are read from `kit/` here (cut from main at 10fbe750; the clone's working tree does not hold them). md5 of each equals Project Planner's of 11:07 PM MT, Dec 1 (MEASURED by me with md5sum).
- Looks (WebP): `look_panel_largest.webp`, `look_panel_least.webp`, `look_small.webp` (the lays alone, 1 to 1), `look_panel_page_largest.webp`, `look_panel_pages.webp`, `look_floor_caps_pages.webp` (cut from the pages).
- Lays: `lays/` (single calls), `lays/run/` (five layouts walked, one run id each).

## The rows (draft takes, "status": "not judged")
| id | row | PROPOSAL of |
|---|---|---|
| `panel.gold` | frame, size 1283 by 861, slice 141 on each side, `slice_pt` 38, run [1001, 579], `middle` own, `"rails": "stretch"` | insets, 38 pt, plain stretch: Project Planner (11:07 PM MT, Dec 1). The key name `rails`: the tool builder |
| `slot.hud.final` | piece, fixed, size 440 by 440, `"lay": "tool"` | the key `lay`: the tool builder (so that lay.py can give its lay) |
| `bar.boss.dread.floor` | kind `stretch`, size 1909 by 38 | the id and the kind name: the tool builder, for the library builder to agree |
| `cap.trigger.wide` | plate, size 1405 by 462, caps [232, 232], run 941 | ends of 232 px: Project Planner. The id: the tool builder, for the library builder to agree |

## What the tool does with them (PROPOSAL, all of it)
- `"rails": "stretch"` on a frame: each rail is resampled whole to its length, once. Nothing is cut, mirrored or repeated. A frame without the key is laid as before.
- kind `stretch`: the whole picture is resampled once to its box (`Kit.whole()`). Never tiled. `amount` clips it as it clips a piece.
- `"lay": "tool"` on a piece: the tool resamples the picture to the size it is drawn at and hands that raster to the page; the page lays it as before (whole, centred). A piece without the key is drawn as before.
- `lay.py`: serves the stretched rails, kind `stretch` and a piece with `"lay": "tool"`, each with the replay. Each file it writes now carries `pixel_format` beside its SHA-256 and size; the source carries its file format, stored mode and whether it has a colour profile. New: `lay.py --layout <file> --out <folder> [--text-scale 1.5] [--run <id>]` builds the page as compose.py does (no browser), lays every call of `Kit.plate()`, `Kit.frame()`, `Kit.whole()` once, binds each lay to the run id, the layout (its SHA-256), the elements that asked it and the recipe (SHA-256 of compose.py, lay.py, parts.json, the rules file), and writes `<layout name>.run.json` with the list. With no `--run` the id is worked out from the layout and the recipe. The old command line is unchanged; `--layout`, `--element`, `--run` may be added to it.

## MEASURED (by the tool builder, on the scratch, with the commands named)
- `lay.py` single calls, 10 lays: exit 0 each, each "the same to the pixel".
  - `panel.gold` 343 by 340.5 pt at 3 px a pt: 1029 by 1022 px, corners 114 px, middle stretched 0.99 across and 1.70 down.
  - `panel.gold` 796 by 221.5 px (computer): 796 by 222 px, corners 38 px, middle stretched 2.67 across, 0.94 down.
  - `panel.gold` 306 by 103 pt at 3 px a pt: 918 by 309 px, corners 114 px, middle 0.85 across, 0.17 down (81 px high).
  - `cap.trigger.wide`, narrowest in px, 57 by 35.5 px on the computer (`loadout/focus_ride_out_computer`, "turn cap LT"): 57 by 36 px, ends 18 px each, run 21 px, laid the way "shorter than the run" (its two ends faded into each other). Narrowest by shape: 46.5 by 29 pt on the iPad, 93 by 58 px.
  - `bar.boss.dread.floor`: 526 by 38 px on the computer (box 526.5 wide: Chromium resamples the half px), 472 by 48 px on the upright phone: the picture is 38 px high, so factor 1.26 there (a note, not a miss).
  - `slot.hud.final`: 72 px (computer HUD) up to 250 px (83.5 pt on the phones): under its 440 px everywhere.
- Pages, one priority slot call each for `draw.sh` and `draw2.sh`, every exit 0, every page PASS: `abandon_confirm abandon` upright phone 150%; `main_menu second_tab` computer and sideways phone; `main_menu saved` upright phone 150%, sideways phone, computer; `boss_bar bar_dread` computer and upright phone with the floor rect swapped for the part (scratch copy); `loadout focus_ride_out` computer and `remap_keys controller_caps` iPad with `key.wide` under LT and RT swapped for `cap.trigger.wide` (scratch copies); `hud hud_longest_values` computer and `pause pause_final_scrolled` upright phone 150% (slot). Logs: `draw.log`, `draw2.log`.
- `lay.py --layout` on five of those layouts: exit 0 each, 46 lays, every one the same to the pixel; the walked lay of `panel.gold` has the same RGBA SHA-256 as the single call.
- Scan of the 1,362 live layout files (`scan.py`): `panel.gold` is used 65 times in 59 layouts of 5 modules, 12 of them in the state `disabled` (drawn grey). The least heights 221.5 px (computer) and 103 pt (sideways phone) are all of the greyed card (`main_menu second_tab`, `packs_second_tab`, `save_notices other_tab_read_only`). The least height of a card that is not greyed: 476.5 px on the computer, 191 pt on the sideways phone, 121 pt on the upright phone ("saved run plate").

## What I saw on the looks (my eye, not a judgement)
- At 103 pt on the sideways phone the middle's light lies as a band across the card (lay sheet `look_panel_least.webp`).
- In the page at the largest lay the lower row of build slots lies over the two lower rivets; on the sideways phone the picture well touches the left rivets. No check of the tool sees that; all pages PASS.
- On the computer the band is 38 px and the rivets are small beside the phones' (the same pt on all shapes).

## Not done
- `SCHEMA.md` and `README.md` lines for the three keys and the lay.py mode (told first, as the rule says).
- The six proofs and `check_lay` on the scratch tool with the live parts (that a layout that passed keeps its result).
- `load_kit.py`, `parts_json.py`, `parts.template.json` do not know the new keys: the four rows are written by hand in the scratch `parts.json`.
- `dk/widgets.py` `cap()` still names `key.wide` (the library builder's file).
- `screens/boss_bar.py` still lays the coded floor (the boss writer's file).

## The scratch tool with the LIVE parts (MEASURED by the compose tool builder, 12:31 AM MT, Dec 2)

- `cmp_lay.py` (no browser): live `lay.py` beside scratch `lay.py`, live `parts/parts.json` (md5 c16bba823d4435c44a3fb046298f8582), the 84 cases of `check_lay.py --quick`: exit 0 and 0 on all 84; every lay file byte for byte the same; every `.lay.json` the same as JSON once `pixel_format`, `run` and the tool's own hashes are left out. Log `cmp_lay.log`.
- `live_parts_proofs.sh`, one priority slot call, scratch `compose.py` (md5 0e55809f3ed1a13168e564d5c982bfcf) in `dkc/` (as `dkb/`, its `parts` the live folder): `check_window` 17 lines, `check_p2c147` 24, `check_p2c170` 5, `check_break` 16, `check_run_walk` 36, `check_kg6 --quick` 4, each exit 0 and 0 not as it must be; `check_lay --quick` exit 0, RESULT PASS. Log `lp.log`.
- Not MEASURED: the 1,362 live layouts drawn again by the scratch tool (no load on the queue for that).

## The scratch closed for the lead's word (MEASURED by the compose tool builder, 1:24 AM MT, Dec 2)

- Files of `dkb/` that differ from live: `compose.py` f2875d6daa8ee691ccc4aa634e2572b5, `lay.py` f36acc62c51cf693c5dbe32d67efd3aa, `load_kit.py` 7465184766cc2c2b536ffb337d4a2699, `parts_json.py` d094f26d650b64103d54d719cd2bb814, `parts.template.json` c0e7554d169cd7f094b2b746f9a22332, `rules.json` f63baa0174641fa36d22ab18be06c710 (one note), `SCHEMA.md`, `README.md`, new `proof/check_r6.py`.
- Since 12:31 AM: `"longest_key"` (the lead, 12:54 AM), `"at_edge"` (the library builder, 1:03 AM; its PROPOSAL), `sentence_even` handed to `broken` (the text tools builder, 1:09 AM).
- `proof/check_r6.py` 1:23 AM: exit 0, 8 lines. Release 5's seven proofs with the live parts, one priority slot call 1:16 to 1:21 AM: each exit 0. `cmp_lay.py` ended 1:09 AM: 84 the same (on `compose.py` f0c552ad, before the `sentence_even` line).
- The ten lays laid again, 1:23 AM: 0 with another RGBA SHA-256 or file SHA-256. Fault of mine: `lay_guard.tsv` of 12:52 AM named the file's SHA-256 as the RGBA one; it is written again with both.
- Not done: nothing is live; the rows point at `kit/` here, not at the repo.

## The cutter's points 1 and 3, and a fault (1:49 AM MT, Dec 2, clock read)

- `dkb/dk` and `dkc/dk` were links to the live `dk/` folder: an open door. From 1:13:57 to 1:36:04 AM the live `dk/measure.py` and `dk/strings.py` were the text tools builder's 1:09 AM scratch pair. STATED by Project Planner, 1:52 AM: the layout library builder wrote them (a copy onto two links in a test folder); Project Planner put the frozen pair back; my links were a second open door of the same kind. The links are gone; the scratch holds copies. The proofs of 1:16 to 1:21 AM and `check_r6` of 1:23 AM ran on that pair and are run again below.
- `dkb/lay.py` is now b0bf27e425fc0aad9a032b437ec19665 (before these edits: `lay.py.before_cases`, f36acc62c51cf693c5dbe32d67efd3aa). New keys of a record: `made_from`, `support`, `cases`. New arguments: `--k-record`, `--k-as`, `--layout-as`, `--layout-is`; `--layout` with a size now builds the page to find the cases.
- `lays2/`: the ten records again (rasters not kept twice: they are those of `lays/`, byte for byte), `FIELDS.md` (the table of point 3), six scratch layouts the cases of the cap, the floor and the slot are read from, `FILES.tsv` (sizes and SHA-256). `lays/` is as it was.
- MEASURED: release 5's seven proofs, one priority slot call 1:43 to 1:48 AM, on the frozen `dk/` pair: each exit 0. `check_r6.py` 1:49 AM: exit 0, 8 lines. `cmp_lay.py` ended 1:42 AM: 84 the same. `lay_guard.py` 1:40 AM: 0 with another SHA-256. `lays2.py` 1:39 AM: 10 records, 0 not as they must be.
- `hand_rows.py` (33a829ba5d0437ce736cf2ccb88217bc): puts the four hand rows into a `parts.json`, pointed at the repo tree; stops on a missing picture, another md5 or size. MEASURED on a copy at 1:31 AM: 243 ids to 245, no other row changes.
- Not done: the cutter's points 2 and 4 (after release 6 is live, Project Planner 1:29 AM).


## 2:14 AM MT, Dec 2: a control is drawn at the size of its box (round 3's fault of the tool)

- Scratch `dkb/compose.py` 37b3f33ca06d3771f7cd50ff10cfd200 (before: f2875d6daa8ee691ccc4aa634e2572b5, kept as `compose.py.before_ctl`). `dkb/lay.py` cd95ce620a126574a1780d1ecc5bc826 (before: b0bf27e425fc0aad9a032b437ec19665, kept as `lay.py.before_round_pt`): the cases' rounded edges go to whole points. Nothing live.
- The cure and what was MEASURED: `dkb/README.md`, the block "Release 6: a control is drawn at the size of its box wherever its box starts".
- MEASURED, frozen `dk/` pair (measure 64503392d612485a23d2bbcc0597b5da, strings dbf82da97d761dd492c014a149199c05), live parts: the 19 pictures, one priority slot call ended 2:08 AM: exit 0, 19 PASS (`ctl18.log`). `ctl_count.py` ended 2:11 AM: 3,841 layouts built, 44 pictures moved in 19 layouts (`ctl_count.json`, `ctl_moved.tsv`). `lay_guard.py` 2:11 AM: 0 with another SHA-256. `check_r6.py` 2:12 AM: exit 0.
- Not done: the proofs beside the text tools' round 4 pair and stamp 24's scratch; the ten records made again with the mended rounding.

## Release 6 as it stands in scratch for the lead's word (MEASURED by the compose tool builder, written 3:54 AM MT, Dec 2, clock read)
- Files (md5): `compose.py` 81d9ebdc95243f123d00176288e94449; `lay.py` cd95ce620a126574a1780d1ecc5bc826; `load_kit.py` 7465184766cc2c2b536ffb337d4a2699; `parts_json.py` d094f26d650b64103d54d719cd2bb814; `parts.template.json` c0e7554d169cd7f094b2b746f9a22332; `rules.json` f63baa0174641fa36d22ab18be06c710; `SCHEMA.md` 8a24fad87a020f4a014d94d234aa7833; `proof/check_r6.py` 9ee795b39bcae5b5f8926d763df014ea; `proof/check_lay.py` ea58d6d2733e8df29e2f0203f5a44f05; `proof/check_break.py` aab795d8c98e4bd894749362f40269d7; `README.md` (its md5 is in the mail: it changes with each note). Parts by `hand_rows.py` 33a829ba5d0437ce736cf2ccb88217bc then `rows2.py` f63e76f76c5ea03a45077221f76501f1; scratch `parts.json` f1ad6a3845725ec0cebce1603b1cbf5f (246 ids; the live md5 will differ: the rows hold the load time).
- `compose.py` moved from 37b3f33c at 3:36 AM MT: the word joiner (README, the block of 3:05 AM). 23 of round 3's 3,841 pages differ before and after (land_view 22, boss_bar 1); drawn after: 23 PASS, 0 MISS.
- Proofs: the table at the end of `README.md`. Not passing in scratch: `check_lay --quick`, 3 of 84, all `plaque.land`, the scratch placement of the picture; to be run again live.
- The ten records made again (`lays3/`, 3:47 AM MT, `lay.py` cd95ce62, `compose.py` 81d9ebdc): 10 records, 0 not as they must be; `FILES.tsv` 19 files; against fd26dcc9: 0 rasters with another RGBA SHA-256; fields that differ: `cases` 32, `run` 40, `tool` 30, `made_from` 14. The four `panel.gold` layouts were read from main (`git show`): the machine's `farm/r2` layouts are gone.
- Left out: the lint and the rivets' reach (not one key); `hyphen_whole` (no key without the lead's word); the `cut_off` half point (UNKNOWN); the cutter's points 2 and 4; `bar.fill.steel` has colours by PROPOSAL, the kit holds no steel fill piece; no layout binds it yet.

## The cutter's points 2 and 4, in scratch only (5:17 AM MT, Dec 2, 2026, clock read)

- Nothing live changed. `lays4/`: 30 files, 2.4 MB; `lays4/FILES.tsv` lists 29 with bytes and SHA-256; `lays4/POINTS-2-4.md` is the note.
- Scratch `lay.py` 9af7567b502671e82ca07fb3445b0358 (`dkb/lay.py`, `dkd/lay.py`); live stays cd95ce620a126574a1780d1ecc5bc826 until the lead's word.
- MEASURED, no browser: `lays4.py` 8 records, 0 not as they must be; `p4_replay.py` RESULT PASS on the two third-way records; `lay_guard.py` 10 lays, 0 with another RGBA SHA-256;
  `cmp_lay4.py` 84 calls, 84 the same less the six added keys.
- To load on the word: `dkd/lay.py` into live, a line in `README.md`, `make_release.sh`; the release rule mail first.
