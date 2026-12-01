# Part 2 answer drafters: the brief

Written 10:56 PM MT, Mon Nov 30, 2026, by the lead (Project Planner). Seven drafters, one family each.

## What this is

- Dusk Knight is a top-down roguelite for phone, iPad and computer. The baseline is the competitors, Vampire Survivors and Survivor.io.
- Its screens were painted as reference pictures (Round 6). The same screens are now composed by code from kit parts, by 19 layout writers. The composed screens read poorer than the paintings, so the lead ruled G2R-13 Part 1: a composed screen is built to its painted reference.
- The writers then sent 195 open questions, each with its own proposal. Part 2 answers them. You draft the answers for one family; the lead reads every row and rules.

Brandon's words, which bind every answer (Nov 28 and Nov 30, 2026): "Make sure if you have to make a decision you really think about it. You do research and do what our competitors do." "Remember the easiest fastest option isn't always the best. We really need to think what's going to give the user the funnest best experience and the highest quality."

## Read first, in full

1. `/home/user/workspace/dk_decisions/round7/lead/g2/RULINGS-G2.md` from the line that starts `## G2R-13, Part 1` to the end: Part 1 (points 1 to 48), both corrections lists (1 to 16) and G2R-13a. Tables 7 and 13 there are as they stand now.
2. `/home/user/workspace/dk_decisions/round7/lead/g2/part2/SHARED.md`: the lead's answers to the topics more than one writer asked (S1 to S11, N1 to N11) and to the topics the lead keeps for itself (the Level up's upright model, the upright HUD). It lands by about 11:35 PM MT. Start without it on the questions that do not touch those topics; a question that belongs to a group takes the group's answer once it lands (write `SHARED S4` and the answer's line).
3. Your family's lines of `/home/user/workspace/dk_decisions/round7/look_diff_collator/OPEN-QUESTIONS.md` (ranges below). The collator cut some quotes short (`[cut]`): read the writer's own file for those, `/home/user/workspace/dk_compose/out/<screen>/look/OPEN.md`, and its `DIFF.md` where the question points to a row.

## What to check an answer against

- The rulings: `/tmp/lead_view/LR.md` (the LR rows in one file; search it, do not read it whole), `/home/user/workspace/dk_decisions/round7/lead/RULINGS-3.md` to `RULINGS-7.md`, `KIT-RULINGS.md`. M-rulings M1 to M80 are LR378 to LR457; R1 to R44 are LR334 to LR377.
- The plan's text, read only: `/tmp/lead_int2/base/game-plan/` (`SCREENS-run.md`, `SCREENS-menus.md`, `GAME-PLAN-text.md` and the rest). Never edit it.
- The paintings: `/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI<n>-<k>_m<m>[ take t] - Clean - <WxH>.webp`. `-3` upright phone, `-4` sideways phone, `-2` iPad, `-1` computer. Open the painting (a crop, under about 1.1 million pixels a picture) wherever the answer turns on what is painted; do not take the writer's reading on trust where it decides the answer.
- The measurers' tables: `/home/user/workspace/dk_decisions/round7/look_measurer_upright_menus/`, `look_measurer_upright_run/`, `look_measurer_wide_phone_ipad/`, `look_measurer_computer/` (`SUMMARY.md`, `MEASURES.md`).
- Shapes in pt: upright phone 393 by 852 (box x 16 to 377, y 60 to 818), sideways phone 852 by 393 (x 59 to 793, y 12 to 369), iPad 1024 by 768 (x 10 to 1014, y 32 to 743), computer 1920 by 1080 px.

## How to judge

- Part 1 points 1 to 5 are the standard. The target is the painting's design at Text size 100%. A difference stands only under R (a ruling says otherwise: name it), F (a floor), C (the plan corrects the painting), K (the kit lacks the piece: STAND-IN). Everything else is B: built to the painting.
- A writer's proposal that departs from the painting falls unless a letter carries it. A proposal that follows the painting and breaks no ruling stands.
- The cells moved after most writers wrote (corrections 1 to 16, G2R-13a). Check every number a proposal quotes against the tables as they stand, and correct it in your answer.
- Where paintings disagree between shapes or moments, take one design. Say which and why it is the better one for the player, not the cheaper one to build.
- A control does not change its place between the moments of one screen or between two hands of the Level up; a thing that may be left out is left out by shape and text size, not by what happens to be on the screen.
- Where the answer is a design choice that neither the painting nor the plan settles, look at what the competitors do. Cite the page you read (its address), or write UNKNOWN. Nothing about a competitor from memory.
- Never propose smaller type than the table, and never a touch target under 48 pt.

## What to write

One file: `/home/user/workspace/dk_decisions/round7/lead/g2/part2/<your family name>.md`. First line: your name and the time (read the clock first: `TZ=America/Boise date`). Then one block per question, in the collator's order:

```
### <screen> <question number as the collator has it>
- Asked: one line.
- Writer's proposal: one line.
- Answer: AS PROPOSED, or CHANGED: what is built instead, or SHARED <group>, or LEAD.
- Letter and basis: R, F, C, K or B, with the point, row or painting it rests on. Write MEASURED only for what you opened or counted yourself, and say what you opened; STATED for what a file says; UNKNOWN for the rest.
- For LEAD only: the two or three ways it can go, what each costs the player, and the one you would take.
```

Keep every block short: the lead reads all of them. Use LEAD sparingly, for real judgement calls: a new rule, a conflict between two rulings, or a place where the painting is the worse design.

## Rules of the house

- You write only your one file. No edits elsewhere, no git, no mail to writers or builders. Run light (`nice`); the disk is short, so write no pictures you do not need and delete your scratch.
- Labels MEASURED, STATED, UNKNOWN on claims. Times in Mountain Time, read from the clock.
- When done, send the lead (`/root`) one message: the file's path, the counts (AS PROPOSED, CHANGED, SHARED, LEAD), and the LEAD items in one line each.
- Time: a first message at 11:40 PM MT with what is done, the whole family by 12:10 AM MT. If the family cannot be done well by then, say so at 11:40; a careful half is worth more than a hasty whole.

## Families (lines of OPEN-QUESTIONS.md)

| drafter | family | lines | questions |
| --- | --- | --- | --- |
| `run_panels` | level_up, evolution, evolve_fuse_choice, fusion, chest | 355 to 473 | 30 |
| `prompts` | pause and every prompt, save_notices | 474 to 632 | 35 |
| `results_lessons` | victory, defeat, campaign_ending, mount_won; found_banner, teach_captions, land_rules; app_icon, kit_swatch | 633 to 703 and 1090 to 1141 | 25 |
| `menus_a` | title, main_menu, settings, remap_keys, credits | 704 to 806 | 27 |
| `menus_b` | world_map, land_view, loadout, outfitter | 807 to 914 | 31 |
| `menus_c` | store, stable, upgrades, the three Codex views | 915 to 1022 | 29 |
| `hud_boss` | hud, boss_bar, boss_warning | 1023 to 1089 | 18 |
