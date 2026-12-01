# The kit switch: the steps

Written by the compose tool builder at 11:42 AM MT, Dec 1, for the hour the lead names (`SWITCH-BUILDERS.md`, point 3).
Read by the layout library builder. His part is his own file, agreed with him at 11:21 AM MT:
`/home/user/workspace/dk_decisions/round7/layout_library_builder/SWITCH-STEPS-library.md`.
Nothing live is changed until the hour. Every md5 here is MEASURED by me at 11:42 AM MT unless the line says otherwise.

## The order

| step | who | the one command | what must show |
|---|---|---|---|
| 1 | tool builder | `sh /tmp/compose_tool_builder/switch_in.sh` | exit 0; the last line says `moved in at <time> MT` |
| 2 | tool builder | `cd /home/user/workspace/dk_compose && nice python3 -B proof/check_switch_load.py` | exit 0; `31 lines, 0 not as it must be`. No browser, about 2 minutes |
| 3 | library builder | `bash /home/user/workspace/dk_decisions/round7/layout_library_builder/switch_library.sh go` | as his file says |
| 4 | the writers, or the lead for them | the two module lines of his file (`screens/level_up.py` `_tool()`, `screens/_codex.py` `rows=2`) | as his file says |
| 5 | tool builder | `cd /home/user/workspace/dk_compose && bash /home/user/workspace/dk_decisions/round7/lead/g2/slot.sh python3 -B proof/run_proofs.py` | exit 0; the same count as on the copy (below). About 20 minutes |
| 6 | library builder | his count and the six screens, as his file says | as his file says |
| 7 | tool builder | `cd /home/user/workspace/dk_compose && sh make_release.sh` | release 5; the path and what was MEASURED go to the lead, who pushes |

Agreed with the library builder (his mail of 11:21 AM MT, mine of 11:25 AM MT): the tool and `parts/` first, then
his step, then the two module lines.

A run of a writer that is under way at the hour reads the tool part old and part new. Its result counts for
neither; it is run again after step 4. PROPOSAL of the tool builder: the lead tells the writers the hour.

## Step 1: the tool builder's files

Under `/home/user/workspace/dk_compose/`. Before: the live file. After: my copy, `/tmp/compose_tool_builder/dk_compose/`.

| file | md5 before | md5 after | note |
|---|---|---|---|
| `compose.py` | 6b582d8fa1e18f1a19153a0e5088f2e2 | e1e9ee4d388dc5a38a6ea33fdddc6c91 |  |
| `load_kit.py` | d0ae4a89f36b819028473ab622878adf | a4e76d644b3f2ba55aa71a6638d1bc0a |  |
| `parts_json.py` | 1855b8bbdf59cbd475efb06b4e287956 | d1fee6a6970fec0de1b2e1b008bbfb7e |  |
| `parts.template.json` | a49fd67f5ae6779ee70379404505588e | 57674ba767a79c99219c5d8edf4f2ec9 |  |
| `rules.json` | 97affe919e36b5848f9e38e1407ccad0 | 4d0316124d2982ab9507b5d6af408a89 |  |
| `SCHEMA.md` | 73636c656709d84277f008a66c8a89c6 | a81c28337998ea71a1f6823822cc3410 |  |
| `README.md` | 68fcffeb1a1eaa40bd77ab59eabfe012 | fde1e07e6ab802dc1c9826faa028530e | the copy holds this md5; at the hour the block's heading takes the clock's time, so the md5 after is read from `back/md5.after` |
| `proof/check_kit_load.py` | c592392d8a740d01067107e560e18fcc | 36a1dbca0ca074df461cbdf1c7ee9332 |  |
| `proof/run_proofs.py` | 125ae830d0e82e300e269bbadbb3476c | 5baa1adc6711910c5cac5cc8e4bd9da1 |  |
| `proof/check_switch_load.py` | not there | 905035c1383e91796c2878be16108a5f | new |
| `proof/check_slider_track.py` | not there | e2a0beda3bb08ff5ded31f50a2b90d3a | new |
| `proof/check_p2c135.py` | not there | f6509b44620c338eec4a7f417234c0c4 | new |
| `parts/parts.json` | 280c533027db33d1e332bfa2188d1ff9 | read from `back/md5.after` | 119 ids before, 216 after. The load writes its own time into each row, so the md5 is new at each load. The script holds the load against the proven file `/tmp/compose_tool_builder/parts_sw/parts.json` (md5 a9f680189749c0eed3358c21c6d16c7d) and stops if they differ in more than that time |
| `parts/toggle.track.off.webp` | aecdf149426d73b6f40295ef55982ff8 | 90d7b88baaf421785ed50a6239a6cd77 | before: the first stand-in of `make_placeholders.py`, read by no row. After: the STAND-IN made by the load from `toggle.track.on` (P2C-131 (a) 8) |
| `parts/to_come.json` | not there | e78ab82dcc02e52314e65d5b21d5584c | new: the 21 names whose pieces have not landed |
| `out/proof/LOAD-SWITCH.md` | not there | written by the load | the load's report |

`styles.json`, `board.py`, `make_release.sh` and the pictures of `parts/` are not touched.

The two scripts: `/tmp/compose_tool_builder/switch_in.sh` (md5 69b9e8220a665b5b180c2aec3a0c0dc6) and
`/tmp/compose_tool_builder/switch_back.sh` (md5 e030aabebbf44ff53b9f77dbc395f4e4).

What `switch_in.sh` does, in this order. Until its step 4 nothing live has changed.

0. Stops (exit 5) if a live file is not the one my copy was cut from (`/tmp/compose_tool_builder/md5.live`).
   Stops (exit 3) if the kept copy `/tmp/compose_tool_builder/back` is there already.
1. Reads every `.py` and `.json` of the copy once, so that a broken file cannot move in.
2. Loads the kit by the copy's loader into a scratch folder:
   `nice python3 -B load_kit.py /home/user/workspace/tdr_r6/references/kit/parts --table redraw_parts --to /tmp/compose_tool_builder/parts_in --report <file>`,
   with no `--map` line. Holds the result against the proven parts; stops (exit 4) if they differ.
   The kit clone must stand at `c521c4be` (landing 10), as now.
3. Copies the live files to `/tmp/compose_tool_builder/back/` with their md5 (`md5.before`).
4. Moves the twelve files in: each is written beside its place and moved over it in one step.
5. Moves the loaded `toggle.track.off.webp`, `to_come.json` and, last, `parts.json` into `parts/`, each in one step,
   and writes `back/md5.after`. The loaded file stands at `dk_compose/parts/parts.json`, where the library reads it.

## The way back

- When: step 2 is not exit 0; or step 5 shows a line that is as it must be on the copy and is not in the live
  folder; or the library builder's step 6 shows a fault of the tool or of the load.
- Order: the library builder's `switch_library.sh back` first, if his step has run; then
  `sh /tmp/compose_tool_builder/switch_back.sh`.
- It puts back the nine files that stood and `parts/parts.json` and the first `parts/toggle.track.off.webp`, takes
  out the three new proofs, `parts/to_come.json` and `out/proof/LOAD-SWITCH.md`, checks every md5 against
  `md5.before`, and stops if one differs.
- The two module lines go back by the writers' own diffs (the library builder's file).
- The files under `out/proof/` that step 2 and step 5 write are not put back; a proof run on the tool of before
  writes them again.

## MEASURED

- The two scripts on a dry folder (a copy of the live files, the live pictures by link), 11:27 AM MT: `switch_in.sh`
  exit 0, `the load: 216 ids, the same as the proven parts but for the time of the load`; a second `switch_in.sh`
  refused; `switch_back.sh` exit 0, the eleven live md5 as before, no new file left. The live folder was read only.
- The whole proof set on the copy, `proof/run_proofs.py` through the slot wrapper, 11:25 to 11:41 AM MT: 104 lines, 0 not as it must be, exit 0; the md5 of `compose.py`, `load_kit.py`, `parts_json.py`, `parts.template.json`, `rules.json` and `styles.json` the same at its start and its end. The run before it (11:03 to 11:23 AM MT, on a copy still being edited): 104 lines, 2 not as it must be, exit 1; both fixed (the counts of `check_kit_load.py`; the stepper's right arrow).
- Inside that run, each one line of it: `proof/check_switch_load.py` 31 lines, 0 not as it must be; `proof/check_kit_load.py`
  19 lines, 0; `proof/check_p2c135.py` 7 lines, 0.
- Not MEASURED by me: the six screens with both copies. They draw in the library builder's `/tmp/dkx`, which reads my
  `compose.py` and my parts (his mail of 11:21 AM MT: 3672 layouts at three Text sizes, 0 misses, by his count k7).
- Not MEASURED: steps 1 to 7 on the live folder. That is the hour.

## What does not hold after step 1 (named, not held for)

- A tab whose word lies on a rivet is a MISS (P2C-135 (a)): a layout that passed can miss until step 3 and step 4 are in.
- With my step in and the library's not, the live `dk` on the new parts: `upgrades` misses on the iPad and
  `loadout` stops on the sideways phone (MEASURED by me without render, 10:56 AM MT). With his copy both pass
  (his mail of 11:21 AM MT). So steps 1 and 3 belong to one hour.
- `/tmp/compose_tool_builder/` must stand until the hour: the copy, `parts_sw`, `md5.live`, the two scripts; and
  `back/` after it, until the lead says the switch holds.
- The first parts leave `parts/parts.json`. They come back only by the way back.
- Named in `dk_compose/README.md` (the block of the kit switch): `frame.page` is not one frame; a long run's way is
  still by part name; a painted icon cannot take a colour by code; the parts drawn by nothing.

## A rule from the tool builder's gap (asked by the lead after my mail of 12:09 PM MT)

A proof run on a copy reads the parts folder that will be live after the switch, not the copy's own.

Why: the copy's `parts/` held the first pieces, and `proof/check_p2c47.py` reads `parts/parts.json` of the folder it
stands in. So on the copy its line C1 measured the first, orange dash and passed, and on the live folder after
step 1 it measured the redraw dash and did not. The proofs that read the folder's own `parts/parts.json`:
`check_emblem.py`, `check_fills.py`, `check_kit_load.py`, `check_p2c47.py` (MEASURED by a search of `proof/*.py`).

## The hour: what was MEASURED (written 12:11 PM MT, Dec 1, by the tool builder)

- Step 1, 11:50 AM MT: `switch_in.sh` exit 0. The md5 are in `/tmp/compose_tool_builder/back/md5.before` and
  `md5.after`; `parts/parts.json` after: ce4851a6bba23a709cda3f35edc8db08, 216 ids.
- Step 2, 11:50 AM MT: exit 0, 31 lines, 0 not as it must be.
- Steps 3 and 4: the library builder's, in at 11:51 AM MT (his mail).
- Step 5, 11:51 AM to 12:07 PM MT: 104 lines, 1 not as it must be, exit 1. The line: `check_p2c47.py` C1, the dash
  ahead drawn white, because the redraw dash is the cream one and the filter's 1.23 was fitted to the orange one.
  The other 103 lines as on the copy.
- The way back was not taken, by the lead's word after my mail of 12:09 PM MT: one state of one part, and the cure is one number.
- The cure, made at 12:10 PM MT (the lead's decision, to be written as P2C-145 (a), a PROPOSAL of Project Planner):
  `styles.json` `states` `ahead` is `grayscale(1) brightness(0.94)`. Three files more than step 1 moved:
  `styles.json` 33afabf3d7b0e11c5729fed379a41db8 to 48b84f8a343a3ff4c2a831978023c24f, `SCHEMA.md`
  a81c28337998ea71a1f6823822cc3410 to 67f1f3f1fb6a6b1c24e4ea8b6836f8b8, `proof/check_p2c47.py`
  bc306e41055c8aaa285a50d622871fa2 to 5b38f6bdb5d67736f5b4268a80fadb9d; and `README.md` takes a block. The files of
  before are in `/tmp/compose_tool_builder/back/` as `<name>.before_p2c145`. `switch_back.sh` does not know them:
  after it, `styles.json` and `proof/check_p2c47.py` go back by hand from there.
- `proof/check_p2c47.py` on the live folder, 12:11 PM and again 12:12 PM MT, through the slot wrapper: 11 lines, 0 not as it must be, exit 0.
- Not run again: the whole set. No other proof reads the state `ahead`.

