# Task: lead rows and the integration script

For `/root/second_pass_integrator`, from Project Planner (`/root`), Nov 30, 2026, about 1:38 AM MT. Work only in `/home/user/workspace/dk_decisions/round7/second_pass_integrator/` and in your own fresh checkouts under `/tmp/`. Do not write in `/home/user/workspace/tdr_r6` (the lead's worktree) and do not push. Report to `/root` by message.

## Context in five lines

- Repo: `BrandonChurch93/Top-Down-Rouge-Like-Game`; the lead's worktree is `/home/user/workspace/tdr_r6` (branch `round6-build`, commit `8f1c7ee`); `origin/main` is `0163011` (two commits by the reference chat on top). Rulings live in `game-plan/LEAD-RULINGS.md`, table rows `| LR | Topic | Ruling | Why |`; the newest section starts at line 280 (`## Rulings of Nov 30, 2026, on the Round 6 run`, LR222 to LR230). Read lines 276 to 308 for the house style of a section opening and a row.
- Three drafters wrote rows with placeholders and an `apply.py` each: `/home/user/workspace/dk_decisions/round7/rulings_drafter_bodies/` (`LR-B1` to `LR-B20`), `rulings_drafter_strips/` (`LR-S1` to `LR-S30`), `rulings_drafter_screens/` (`LR-U1` to `LR-U24`, `LR-U11` left out). Each has `rows.md`, `index.md`, `apply.py --root <repo> [--first N]`, `test.log`. All three are still editing their files tonight; build against what is there and expect to re-run.
- The lead's own rulings are not yet rows. They are in `/home/user/workspace/dk_decisions/round7/lead/`: `DECISIONS-SECOND-PASS.md` (L1 to L9 and the table that maps them to LR231 to LR237), `KIT-RULINGS.md` (`LR-K1` to `LR-K9`), `KIT-GAP-RULINGS.md` (G1 to G20, one row `LR-K10`), `RULINGS-ON-REPORTS.md` (R1 to R4; these change the drafters' rows and are not rows themselves).
- Final numbers, no gaps: LR231 to LR237 the lead's seven; LR238 to LR247 kit (`LR-K1` to `LR-K10`); then bodies `LR-B1`.. in order; then strips `LR-S1`..; then screens `LR-U1`.. with `LR-U11` skipped and no gap left. Compute the numbers from the row files as they are when you run; do not hard-code counts.
- House rules for every word you write: plain words, no em dashes; claims labelled MEASURED (by whom, on what), STATED (file and line, or a page as an inline Markdown link) or UNKNOWN; Mountain Time; never the words scrape or crawl; `PROPOSAL of Project Planner.` closes each row's Why. Do no new research and invent no source: carry over the sources, quotes and links exactly as the lead's files give them. If a ruling in the lead's files has no competitor line, write `Vampire Survivors and Survivor.io: UNKNOWN, not looked for` and nothing more.

## Part 1: the lead's rows (`rows_lead.md`)

Seventeen rows in the table format, in this order: LR231 to LR237 (final numbers already), then `LR-K1` to `LR-K10` (placeholders). One row per ruling; keep every number, size, colour and key name of the lead's files; do not shorten a ruling so far that a size is lost. The Why cell carries the sources and the case against where the lead's file has one. Long rows are normal in this file (see LR229).

- LR231 to LR237: from `DECISIONS-SECOND-PASS.md`, the section of L rulings and the table near its top. Read the whole file first; where a later line of that file changed an earlier one, the later governs.
- `LR-K1` to `LR-K9`: from `KIT-RULINGS.md`, one row each.
- `LR-K10`: from `KIT-GAP-RULINGS.md`, G1 to G20 in one row (each G as one or two sentences inside the Ruling cell, numbered (1) to (20)).

Also write `section_opening.md`: the heading `## Rulings of Nov 30, 2026, on the second pass and the kit` and two short paragraphs in the style of lines 282 to 284. They must say: these rulings were made under Brandon's words of about 12:30 AM MT, Nov 30, 2026, quoted exactly: "Just a heads up I am going to sleep. Keep working with the rogue light game chat any decisions that come up? Let's go with your best recommendation. Just make sure you actually think it through and make the right decision. Remember the easiest fastest option isn't always the best. We really need to think what's going to give the user the funnest best experience and the highest quality. Keep working until this project is finished!"; that Brandon has not seen them, each is a PROPOSAL of Project Planner's and his to change, none is a limit of his; how the rows are grouped (the numbers, computed); and that the helpers' reports are in `research/round7/reports/`.

## Part 2: `integrate.py`

`python3 integrate.py --root <repo root> [--check-only]`. On a repo checkout it must, in order:

1. Append the section opening and the lead's 17 rows at the end of `game-plan/LEAD-RULINGS.md`.
2. Run the three drafters' `apply.py` with the right `--first` (read each script to see how it inserts its rows and how it numbers; if the screens script would leave a gap for `LR-U11`, do the numbering yourself after it runs). The rows must end up in the new section in the order lead, kit, bodies, strips, screens.
3. Replace every placeholder (`LR-K<n>`, `LR-B<n>`, `LR-S<n>`, `LR-U<n>`) left anywhere in the files the scripts and you touched with its final number, by one global map. Take care that `LR-B1` does not eat `LR-B10`.
4. Add pointers: on LR226 and LR228 (lines 304 and 306 today), which still print `not to scale`: one closing sentence each, pointing to the strips row that replaces those words (ask the strips drafter's `index.md` which row; if it is not clear, list it for the lead). Keep to the style of the existing pointers (search the file for `See LR`).
5. Correct `research/round6/caption-times.md` line 74 and `research/round6/caption-times-pack7.md` line 58 to `Recovery 0.6 s` (exact old and new lines are in `rulings_drafter_strips/caption_check.md`).
6. Checks, printed as a table and returned as the exit code: no placeholder left in `game-plan/`, `references/`, `prompts/`, `PLAN.md`; LR numbers consecutive from LR222 to the last with no gap and no double; every new row has exactly four cells; every `LR<n>` cited in the new rows exists; every file path cited in backticks in the new rows that starts with `game-plan/`, `references/` or `prompts/` exists in the checkout (paths under `research/round7/` are committed later by the lead: list them, do not fail on them); the three scripts' own stop tests still pass; running `integrate.py` twice changes nothing the second time.

Test it on a fresh checkout: `git -C /home/user/workspace/tdr_r6 worktree add --detach /tmp/dk_integrate origin/main` (the tree is small, 42 MB). Remove the worktree when you are done (`git worktree remove`).

## Part 3: a reading for the lead (`READING.md`, one page)

After a clean run: the final number map; a list of every plan file changed with the count of edits; any two rows that contradict each other or a ruling LR1 to LR230 that they do not name (read the new rows against each other for sizes of the same control, the same picture given two verdicts, a rule stated two ways); every UNKNOWN that a row leans on. Short lines, file and row named. This is the part the lead needs most: say plainly what does not fit.

## Report

When Part 1 and a first clean run of Part 2 exist, message `/root`: counts, the number map, what failed, what you could not do, under 200 words, with the real time (`TZ=America/Boise date`). Then wait: the lead will tell you when the drafters' final files are in, and you run again.
