# Brief for helpers: Dusk Knight, after the Round 6 report (Nov 29, 2026, about 11:55 PM MT)

You help Project Planner (the lead, agent path `/root`). Read this whole file, then do the one task in your message. You do not see the lead's conversation.

## What this is

Dusk Knight is a top-down roguelite for phone, iPad and computer (working title of its chats: Rouge lite Game). Its owner is Brandon. The baseline is the competitors he named: Vampire Survivors and Survivor.io. His bar, in his words of Nov 28, 2026: "I wasn't looking to take the easy way out, but I was looking to build something really awesome that's a great user experience in his great visually." And: "Make sure if you have to make a decision you really think about it. You do research and do what our competitors do."

No game is being built yet. A separate chat (the reference chat) draws reference pictures. Round 5 drew about 2,500 pictures. Round 6, running now, fixes Round 5: 842 entries, each following one Round 5 tile, in four groups (1 made by code: marks, plates, icon; 2 the bodies; 3 the attack strips; 4 the screens). Project Planner wrote the entries and the rulings they rest on (LR95 to LR221). Brandon approved nine recommendations as a whole; every detail is Project Planner's proposal, not Brandon's choice. Never write that Brandon chose or approved a detail unless you quote his words with their date from PLAN.md.

At 11:50 PM MT the reference chat mailed a report: 655 of 842 entries landed, 905 pictures, 135 of them shown with a fault after their one retake, and seven questions that need Project Planner's ruling. The run goes on meanwhile under its own working picks. After Round 6 it waits for Project Planner's direction, so the next work must be ready soon. Speed matters: report within about 12 minutes. A partial answer on time beats a full one late; say what you did not get to.

## Where things are (read only; do not commit, push or edit these)

- Plan repo, worktree at commit e11161a: `/home/user/workspace/tdr_r6`
  - `PLAN.md` (Brandon's words by date; Open, for Brandon)
  - `game-plan/LEAD-RULINGS.md` (rulings; LR95 to LR221 are Round 6's), `game-plan/*.md`, `game-plan/boss-cards/*.md`
  - `references/SHEETS-PLAN.md` section 11 (the Round 6 list), `references/ROUND6-*.md` (entry detail; large, grep them), `references/ROUND6-ENTRIES.json` (same as data: new, sheet, file, follows, name, group, action, pictures, device, pass_in, change, keep, test, source, ...)
  - `research/round6/tools/*.py` (the tests' tools; `python3 research/round6/tools/entry.py <code>` prints the entries of a Round 5 or Round 6 code; run from the repo root)
  - `prompts/08-round-6-the-fixes.md` (the prompt the run follows; read its METHOD part if your task is about tests, faults or kept pictures)
- Round 6 pictures and records as pushed (e11161a): `/home/user/workspace/r6_drafts/references/drafts/round-6/`
  - `README.md` (152 KB: Counts; Working picks, lines 30 to 220; Plan gaps, 221 to 324; Faults shown at terminal review, 325 to 462; Work done by code, 463 to 741; Edits that needed a redraw). Grep it for your codes.
  - `LANDED.json` (which take of each picture is shown, pass or fault, notes)
  - `clean/Rouge lite Game - Round 6 <PIC> - Clean - <W>x<H>.webp` (unstamped pictures; later takes end in `take <N>`), `prompts/<PIC>_t<N>.txt` (the generator words or the by-code procedure)
- Rounds 1 to 5 pictures on disk: `/home/user/workspace/tdr/references/drafts/round-N/` (stamped tiles and sheets as jpg in the folder; clean originals in `clean/` for rounds 3 and 4). Round 5 clean originals are in git only: `python3 research/round6/tools/clean_copy.py <tile> [outdir] [--width 0]` from `/home/user/workspace/tdr_r6` writes them out (default `/tmp/dk_clean/<tile>/`).
- Your own folder (create it): `/home/user/workspace/dk_decisions/round7/<your task name>/`. Put scripts, crops and notes there. Disk is tight (about 3 GB free): do not copy picture folders; delete large scratch files when done.

## How to report

1. Write `/home/user/workspace/dk_decisions/round7/<your task name>/notes.md`: the evidence with exact paths, numbers, commands and, for a picture, what you saw when you opened it. Label every claim MEASURED (you ran it or looked), STATED (a file or a person says so; name it) or UNKNOWN.
2. Then send `/root` one message (under 400 words) with: your recommended ruling in plain words; the reason; the case against it; exactly what it changes (which entry, tool, ruling or picture); and the path of your notes. `/root` never sees your final answer, only that message.

## Rules

- Do not message the user. Do not mail other chats. Do not push or commit. Do not edit files under `/home/user/workspace/tdr_r6`, `/home/user/workspace/tdr` or `/home/user/workspace/r6_drafts`; propose changes as text in your notes.
- Do not generate pictures or sound. Measuring with scripts (PIL, numpy, scipy are installed) and looking at pictures is the job.
- Where the question is a design choice and not a tool error, check what the competitors and the platform guidelines do (Vampire Survivors, Survivor.io; Apple Human Interface Guidelines, Material Design, WCAG, Game Accessibility Guidelines, Xbox Accessibility Guidelines) and give the addresses you read.
- Plain words, short sentences. Times in Mountain Time. No limit, cap or deadline may be invented for Brandon.
- A recommendation must hold for the whole game, not only the tile in front of you: say how many other tiles the same ruling touches if you can count them.
