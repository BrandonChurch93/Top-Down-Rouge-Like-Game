# The endgame: bringing the plan to its finished state (read this first, whole)

From Project Planner (`/root`, the lead), 9:49 AM MT, Tue Dec 1, 2026 (clock read). Every helper who gets a closing task reads this file first, then its own task file in this folder. Report to `/root` by message only.

## What finished means

Brandon is away. His words of about 12:30 AM MT, Nov 30, 2026: "Keep working until this project is finished!", and of about 8:35 PM MT, Nov 30: "OK, well just keep working until you're finished and let me know when that is." The project here is the plan, not the game. It is finished when:

1. The plan files in the repo (`game-plan/`, `PLAN.md`, `references/SHEETS-PLAN.md` and the files beside them) say one thing: every ruling since LR332 is written into the files it changes, and `game-plan/LEAD-RULINGS.md` holds one row per ruling, LR333 to LR512.
2. The composed screens are in the repo beside the plan (their modules, their layouts, their lists, a gallery of their pictures), and every screen section of `SCREENS-run.md` and `SCREENS-menus.md` says that the composed layouts govern arrangement.
3. One list says what on the screens is still a STAND-IN and what ends it (a kit piece not yet landed, a look only Brandon can give).
4. The checks pass and the lead has read what the helpers worded themselves.

Nothing waits for what cannot be had today. A piece of the kit that has not landed, or a look that is Brandon's alone, goes into the list of point 3 and the plan closes without it.

## Where things are

- The plan as it stands on main, plus the fourteen integrators' 614 edits: `/tmp/plan_stage1/v0` (READ ONLY; plain files, no git). Every edit list of the endgame is written against v0. The plan on main without them: `/tmp/plan_stage1/base`. Do not write in either.
- The shared checker for an edit list: `python3 /home/user/workspace/dk_decisions/round7/lead/integrate3/check_edits.py <your edits.json>` (checks against v0, changes nothing; exit 0 only if every `old` stands exactly once in its file and no two edits overlap). To see your edits in place: copy v0's file to your own scratch and run with `--root <your copy> --apply`.
- The rulings: `/home/user/workspace/dk_decisions/round7/lead/` (READ ONLY): `g2/RULINGS-G2.md` (G2R-1 to G2R-13a, and both lists of corrections appended), `g2/part2/PART2-RULING.md` with the group files beside it (`hud_boss.md`, `run_panels.md`, `results_lessons.md`, `prompts.md`, `menus_a.md`, `menus_b.md`, `menus_c.md`) and `SHARED.md`, `g2/part2/PART2-CORRECTIONS-1.md` (P2C-1 to P2C-34), `g2/part2/PART2-CORRECTIONS-2.md` (P2C-35 to P2C-122 and on), `integrate2/NEW-SMALL-RULINGS.md` (N1 to N17), `kit-redraw/`, `mail/`.
- The composed screens: `/home/user/workspace/dk_compose/` (`screens/`, `layouts/<screen>/`, `out/<screen>/look/` with `DIFF.md` and `OPEN.md`, `list/`).
- Your folder: `/home/user/workspace/dk_decisions/round7/<your task name>/` (make it if it is not there). Scratch under `/tmp/<your task name>/`; remove it when you have reported. The disk has 1.4 GB free: no clone, no `git worktree`, no new pictures unless your task file asks for them, and a line in `lead/DISK-NOTES.md` for anything large you delete.
- No commit, no push. The lead pushes.

## How a file is named in a row or in a plan line

By its path in the repo, never by a path on this machine:

| On this machine | In the repo |
|---|---|
| `/home/user/workspace/dk_decisions/round7/lead/<file>` | `research/round7/lead/<file>` |
| `/home/user/workspace/dk_decisions/round7/<helper>/<file>` | `research/round7/reports/<helper>/<file>` |
| `/home/user/workspace/dk_compose/screens/<module>.py` | `research/round7/compose/screens/<module>.py` |
| `/home/user/workspace/dk_compose/layouts/<screen>/<moment>_<shape>.json` | `research/round7/compose/layouts/<screen>/<moment>_<shape>.json` |
| `/home/user/workspace/dk_compose/list/<file>` | `research/round7/compose/list/<file>` |
| `/home/user/workspace/dk_compose/out/<screen>/look/DIFF.md`, `OPEN.md` | `research/round7/compose/look/<screen>/DIFF.md`, `OPEN.md` |
| a screen's closing rules (see CLOSE-TASK.md) | `research/round7/compose/look/<screen>/RULES.md` |
| the pictures of a screen | `research/round7/compose/gallery/<screen>/` (made by the lead's gallery helper from the 100% pictures) |
| the one list of stand-ins | `research/round7/compose/STAND-INS.md` |
| the compose tool and its library | `research/round7/compose/` (`README.md`, `dk/widgets.py`, `rules.json`, `load_kit.py`) |
| a plan file | as the old rows do: `game-plan/SCREENS-run.md` line 892 (line numbers of v0) |

## The numbers of the new rows (fixed; cite these)

LR333 to LR477 are as the table in `integrate2/COMMON.md` (lines 45 to 71) gives them. The rows after them:

| Row | Ruling | Written by |
|---|---|---|
| LR478 to LR486 | G2R-3 to G2R-11, one row each (G2R-n is LR(475+n)) | `run_rows_writer` |
| LR487 | G2R-13 Part 1 (sections A to J, with its four lists of corrections folded in; section H holds what was to be G2R-12) | `board_rows_writer` |
| LR488 | G2R-13a | `board_rows_writer` |
| LR489 | G2R-13 Part 2's shared answers: `g2/part2/SHARED.md`, and the P2C rulings on parts and rules that several screens share (a notice plate, the padlock on a tile, a foot bar's height, a prompt too tall for its shape, a button's word across the Text sizes, a row of chips that scrolls sideways, and the others the map gives it) | `menu_rows_writer` |
| LR490 | N1 to N17 (`integrate2/NEW-SMALL-RULINGS.md`) | `run_rows_writer` |
| LR491 | The kit painted again: the order (`kit-redraw/KIT-REDRAW-ORDER.md`), the lead's additions and lists, the lead's answers to the reference chat's mails of Dec 1 (`mail/TO-REF-CHAT-*`), the landings, and the P2C rulings on kit pieces (P2C-41, P2C-53, P2C-63, P2C-77, P2C-96, P2C-122 (g)) | `marks_kit_rows_writer` |
| LR492 | HUD (`hud`) | `hud_layout_writer` |
| LR493 | Level up (`level_up`, `banish_confirm`) | `level_up_layout_writer` |
| LR494 | Chest (`chest`) | `chest_layout_writer` |
| LR495 | Evolve (`evolve_fuse_choice`, `evolution`, `fusion`) | `evolve_layout_writer` |
| LR496 | Boss (`boss_bar`, `boss_warning`) | `boss_layout_writer` |
| LR497 | Lessons (`found_banner`, `teach_captions`, `land_rules`) | `lessons_layout_writer` |
| LR498 | Pause (`pause`, `leave_prompt`, `end_run_confirm`, `restart_confirm`, `controller_lost`) | `pause_layout_writer` |
| LR499 | Results (`victory`, `defeat`, `revive_prompt`, `post_revive`) | `results_layout_writer` |
| LR500 | Title (`title`, `main_menu`, `resume_panel`, `abandon_confirm`) | `title_layout_writer` |
| LR501 | World map (`world_map`) | `world_map_layout_writer` |
| LR502 | Land view (`land_view`) | `land_view_layout_writer` |
| LR503 | Loadout (`loadout`, `outfitter`) | `loadout_layout_writer` |
| LR504 | Stable (`stable`, `mount_won`) | `stable_layout_writer` |
| LR505 | Upgrades (`upgrades`, `refund_confirm`) | `upgrades_layout_writer` |
| LR506 | Store (`store`, `buy_confirm`) | `store_layout_writer` |
| LR507 | Codex (`codex_achievements`, `codex_armoury`, `codex_bestiary`) | `codex_layout_writer` |
| LR508 | Settings (`settings`) | `settings_layout_writer` |
| LR509 | Saves (`delete_save`, `import_save`, `save_notices`, `remap_keys`) | `saves_layout_writer` |
| LR510 | Ending (`campaign_ending`, `credits`, `app_icon`) | `ending_layout_writer` |
| LR511 | The compose tool's releases and the library's stamps (P2C-42, P2C-47, P2C-55, P2C-67, P2C-93, P2C-99, P2C-103, P2C-108, and the stamp halves of P2C-96 and P2C-122) | `part8_rows_writer` |
| LR512 | The words: keys the writers asked for, a key's longest value, the case of the words on buttons and tabs, the glue of a line's last two words and the no-break space (P2C-24, P2C-43, P2C-61, P2C-88, P2C-94, P2C-114, P2C-117) | `part8_rows_writer` |

Which P2C ruling belongs to which row: `integrate3/P2C-MAP.tsv` (123 lines; the column `row` writes the ruling whole, a row under `also` says in one sentence what the ruling means for its screens and names the first row). The map is the lead's and may be wrong in a line: say so and go by what the ruling's head says.

The screens beside each writer are from the lead's memory. If a screen of yours is missing or one is not yours, say so in your first line to the lead and go on with the screens you built.

## Later rulings that changed earlier ones (the later governs)

Each P2C ruling's head says what it amends or withdraws; that head governs, and this list is only the lead's index to it. Search the two corrections files for "amends", "Amends", "withdraw" and "changes" before you write that a ruling holds.

- By P2C-65: `SCREENS-menus.md` line 502 and P2-48. By P2C-69: P2-21 and P2C-60 (d). By P2C-71: P2C-67 (h). By P2C-74 (a): P2C-70 (e). By P2C-76: P2C-56 (f), LR157 and `SCREENS-run.md` line 874. By P2C-79 (a): P2-31.
- By P2C-81: P2-45, `title 3`, `title 12` and M2 (LR379). By P2C-82: `settings 6`. By P2C-84: P7 and Q4, and Screen 10's fusion card. By P2C-85: P2C-65 (e) and (h), `GAME-PLAN-settings.md` line 234. By P2C-88: `title 9` and `GAME-PLAN-text.md` line 30. By P2C-89: P2C-69 (a), (c), (e).
- By P2C-90: P2C-85 (c). By P2C-91: P2C-81 (a) and (d). By P2C-93 (c): P2C-87 (d). By P2C-95: P2C-45 (h), (j), (k). By P2C-96: P2C-66 (e), answers 2 and 8, P2C-93 (b). By P2C-97 (d): W1's first head. By P2C-98: R8. By P2C-99 (a): P2C-96 (e)'s inset.
- By P2C-100: P2-16 and P2C-86 (b). By P2C-101 (e): the line on button capitals. By P2C-102: P2C-70 (a) and (c), P2C-44's 0.48. By P2C-104: 22 (a)'s third place. By P2C-105: P2C-100 (e) and (d). By P2C-106: UI12-2's `3:30` and `7:00`, and the key `menu.land.event_found` (deleted). By P2C-109: point 16 at 125% and 150%.
- By P2C-110: P2C-88 (g) and G2R-13 point 15. By P2C-111: P2C-81 (a), (b), (e), M33's draft, rule DR with a banner, correction 15. By P2C-112: P2C-105 (b), P2C-100 (e)'s 1004, P2C-106 (b). By P2C-113: P2C-45 (m) and the fourth list's 25 (e). By P2C-114 and P2C-117: G2R-13 point 41 (P2C-61 (f) and (g)); P2C-117 amends P2C-114 (b).
- By P2C-115: P2C-49 (b) and (c). By P2C-116: P2C-97 (d) and W1. By P2C-118: G2R-13a point 4 (the Upgrades' list on the computer). By P2C-120: P2C-116 (b)'s second condition. By P2C-121: P2C-118 (a), LR-K4 (1) for rows of one line, rule DR for REFUND. By P2C-122: the lead's 8:15 AM line on the plinth.
- Plan rows changed by the rulings on the composed screens: D7, R23, the spelling `Judgement` (seven places), SHARED N2 and S4.

## Rules for everything written in the endgame

- Never invent a number, a name, a reason, a source or a link, and do no research. What you write stands in a ruling, in a file the ruling names, or in what you measured yourself (then it is MEASURED by you, with the time).
- Brandon's words are quoted exactly with their date and never reworded. A decision of the lead's is a `PROPOSAL of Project Planner`; nothing the lead ruled is a limit of Brandon's.
- Labels as the source has them: MEASURED (by whom), STATED (where), UNKNOWN. Do not turn a STATED into a MEASURED.
- Plain words. No em dashes. Never the words scrape or crawl. Times in Mountain Time, and never a time you have not read from the clock (`TZ=America/Boise date`) or from a file.
- Sources: every link a ruling gives is carried over exactly, as a Markdown link whose words are the source's name.
- Where two rulings pull apart and no head says which governs, do not choose: write it for the lead with your recommendation, and go on.
- Reports under 200 words, ugly parts first, the real time in them. No progress notes.

## Added 11:37 AM MT, Tue Dec 1, 2026 (clock read): rows LR513 and LR514, and the stores part

- Point 1 of "What finished means" now reads LR333 to LR514.
- LR513: the stores (`integrate3/RULING-STORES.md`, S1 to S24, on Brandon's words of Dec 1, 2026 in `integrate3/BRANDON-STORES-WORDS.md`). Written by `run_rows_writer`. The new plan file `game-plan/STORES.md` and the edits `ST-001` on are written by `store_plan_writer` (`reports/store_plan_writer/`), and read by a checker who opens every link.
- LR514: P2C-132, rows longer than 12,000 characters stand as files `game-plan/rulings/LR<n>.md` (LR487, LR489, LR490, LR491, LR511, LR512, and LR513 if it is long). Written by the assembler.
- Later rulings, each in `integrate3/rulings_out/` and on the map: P2C-123 to P2C-140. P2C-140 (b) adds a fourth step, 0.72 of `display2`, for a head on a plate of its own.
- Still to come when this was written: the window rule (which layout a window of any size takes and how the interface scales; the researcher's file is `reports/window_rule_researcher/FINDINGS.md`), with the next free P2C number.

## Appended 3:40 PM MT, Tue Dec 1, 2026 (clock read)

- The store plan is closed. The copy the assembler lays, named by the checker's CHECK7 (3:39 PM MT): `store_plan_writer/STORES.md` md5 deae2dbcf9271e7a2cc390ad0f29387c, 856 lines; `edits.json` md5 07d62ecc10af6338a3cbcfa9d70b6f53 (check exit 0); `claims_used.tsv` md5 78d2999a08970115a54e2fa35816f585. MEASURED by the checker: against the copy before, only marks and line 255 differ; 11 strings in quotation marks, all his.
- Rulings since P2C-171: P2C-172 (a light's reach, 3:11 PM), P2C-173 (a floor, not a cap, 3:24 PM), P2C-174 (quotation marks are his alone, 3:25 PM), P2C-175 (the Upgrades' three single purchases wear the landed pieces, 3:32 PM), P2C-176 (two-backtick spans, short found strings, Google's two sentences, 3:36 PM), P2C-177 (LR515's eight points, 3:37 PM), P2C-178 (LR491's ten points, 3:38 PM). Next free id: P2C-179.
- To the reference chat at 3:35 PM MT: Ask 1 withdrawn, two pointers corrected (`mail/TO-REF-CHAT-335-ask1-withdrawn-two-corrections.md`).
- For the final run: `lead/integrate3/NOT-HIS.tsv` (P2C-176 (d)) is written by me from the trial's list of short found strings.
- Still to save: the reference chat's Mail 13 under `mail/in/` (P2C-178 (g)).
