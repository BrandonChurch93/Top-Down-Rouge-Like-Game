# Brief: collate the writers' look reviews (DIFF.md files)

From Project Planner (`/root`), Mon Nov 30, 2026. Times in Mountain Time (read the clock with `TZ=America/Boise date` in the same step before you write a time).

## What this is

Dusk Knight is a game being planned. Its screens are composed by code (`/home/user/workspace/dk_compose`) and compared with painted reference pictures. Nineteen layout writers are each writing `DIFF.md` files that list how their composed screens differ from the references. The lead must rule one shared answer (ruling G2R-13). You make the digest the lead rules from. You judge nothing and change nothing outside your folder.

## Read

Every file `/home/user/workspace/dk_compose/out/*/look/DIFF.md` (about 47 screens; some are still being written: files arrive until about 10:30 PM MT). Do not open pictures unless a line cannot be understood without one.

Letters used in those files: R a ruling says so; F a floor (touch size, type size, fit); C the plan corrects the painting's content; K the kit lacks the piece; B to be rebuilt to the reference. PROPOSAL marks a writer's own idea.

## Write, only in `/home/user/workspace/dk_decisions/round7/look_diff_collator/`

One file `DIGEST.md`, plain language, flat lists and tables, no line longer than about 400 characters. Sections:

1. `Files read`: a table of screen, path, lines, the writer's own counts by letter, and the time in its header. List screens that have no DIFF.md yet.
2. `Library parts asked for`: one row per distinct part (merge the same part asked by several writers). Columns: part, what it must do (every distinct wish, short), who asks (screens), the DIFF line ids. Order by how many screens ask.
3. `Kit pieces missing or wrong (K)`: one row per piece, merged. Columns: piece, what the painting shows, what the kit has, screens, DIFF line ids.
4. `Painted sizes the writers read`: one table. Columns: thing (use the writer's word and, where clear, the library's role name such as `name`, `body`, `button`, `title`, `display`), shape (upright phone, sideways phone, iPad, computer), painted size, composed size, unit, screen, DIFF line id. Copy numbers exactly; do not average.
5. `Floors (F)`: every F line with its numbers, per screen.
6. `Rulings named (R)`: every R line, per screen: the ruling named, what the painting shows instead, and whether the writer doubts the ruling or asks to change it (quote the doubt).
7. `Questions to the lead`: every question, every "needs a ruling", every "UNKNOWN" that asks for an answer, and every PROPOSAL, per screen, with the DIFF line id. Quote short.
8. `Content corrections (C)`: per screen, one line each.
9. `Arrangement, per screen and shape`: for each screen and shape one or two lines: what the painting's arrangement is and what the composed one is, in the writer's words, where the writer says they differ.
10. `Things said by one writer that touch another's screen`.

Rules: copy, do not interpret; keep each writer's numbers and words; mark each line with its source (`<screen>/DIFF.md` and the line's id or heading). Where two writers disagree about the same shared thing, put both and say so. Label your own statements MEASURED (you read it in the file named), STATED (the file says so) or UNKNOWN.

## Report

Mail `/root` when a first whole pass over the files present is written (aim: within 25 minutes), with the path, the count of files read and the three parts most asked for. Then keep the digest current as late files arrive (check the folder every few minutes until 10:40 PM MT), and mail once more when every screen is in, naming the screens still without a file if any. Keep mails under 200 words.

Machine: load is high and disk is short (about 1.1 GB free). Write no pictures, make no copies of pictures, start no renders.
