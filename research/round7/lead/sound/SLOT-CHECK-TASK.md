# Checking the boss and giant sound rows against the whole cards

Written by the lead (Project Planner, `/root`), Dec 2, 2026. Read it whole before you start. Read `BRIEF.md` and `READER-SHEET.md` in this folder first: they hold Brandon's words, the rules of writing, the columns of a reader's sheet and how a sound's description is written.

## Why this check exists

`/root/elite_boss_sound_reader` made the sheet of every sound of the 16 elites and the 72 bosses and giants:

`/home/user/workspace/dk_decisions/round7/elite_boss_sound_reader/events.tsv` (16 columns, one header row; `NOTES.md` and `COUNTS.txt` beside it).

For group `B` (bosses and giants) it read the `Sounds needed` line and the `Signature` line of each of the 72 cards by script. It did not read the pose tables. So three cells of each group B row are its PROPOSAL from the cue's name alone:

- `when`: the moment the sound belongs to (which attack, and which part of it: the tell, the release or travel, the landing or hit, the recovery; or the entry, the rest, the opening, the flinch, the death).
- `sounds_like`: what the sound is made of.
- `length_s`: how long it is.

A sound placed on the wrong moment is wired to the wrong moment in the game, and a credit is spent on a sound that does not fit. Brandon's words of Nov 27, 2026: "we need to have everything documented upfront so we can be sure that we're not wasting credits and getting the actual assets that we need."

You read the cards of your lands whole and check every group B row of those cards.

## What you read

All read only. Never edit the plan copy and never edit another helper's files.

- Your card files, whole, every line: `/tmp/lead_cite/tree/game-plan/boss-cards/LA<n>-<name>.md`. Nine cards in each file. The lines are long; read them in pieces (`sed -n 'A,Bp' file | cut -c1-2000`, then the next 2000 characters of a long line), never only the first part of a line.
- The format of a card: `/tmp/lead_cite/tree/game-plan/BOSS-CARD-FORMAT.md`.
- The kit cards that the attack tables point to by code (B1, M1, Bo1, S1, W1, R1, G1 and so on): `/tmp/lead_cite/tree/game-plan/ENEMIES-bosses.md`. Each kit card has a `Tell` line with `Sound:` words, the times of the tell, the wind-up, the strike and the recovery, and what the strike is. Section 1 of that file has the shared frame of a fight (warning, ring, entry, rests, opening, flinch, death). Line 99: `The player never has to read the HUD to know which attack is coming; the marks and sounds say it.`
- The rows to check: every row of `events.tsv` with group `B` whose `event` cell starts with the name of one of your cards, and the family rows (the `members` cell not blank) that name an item of one of your cards. Copy the sheet into your folder first as `events.at-start.tsv` and work from the copy: the reader rebuilds its sheet while you work, and row numbers change. Name a row by its `event` cell, never by its number.

## What you check, card by card

For each row of the card:

1. `when`. Find the item in the card: the pose table (Tell poses, Strike poses, Recovery poses), the `Entry`, `Rest`, `Opening pose`, `Flinch` and `Death` lines, the `Signature`, `Sees`, `Happens` and key pose lines, the stronger form line. Is the row on the right moment? If the card shows the sound's source at another moment, the verdict is `move` and you name the right moment with the card's words and line.
2. `sounds_like`. Is it true to the card: the body, the prop, its material and size, what moves? A wooden club written as iron, a small animal written as huge, a voice where the card has a prop: the verdict is `reword`, and you write the corrected description in the form `BRIEF.md` gives (source and material, motion, pitch and brightness, space, how it ends, then what to leave out). No game names and no made-up names in a description.
3. `length_s`. Does it fit the time the card or its kit card gives for that moment (a tell of 1.2 s, a strike of 0.2 s)? If it is off by more than a third, the verdict is `length` and you give the card's figure and where it stands.
4. If all three hold, the verdict is `ok`.

Then, for the card as a whole, look for gaps: a moment that a player would expect to hear and that no row covers. An attack of the card with no tell sound at all (own or family). A signature moment that the card shows and no row has. No death row. For each, one row with the verdict `gap`, the card's words and line, and your proposed `sounds_like` and `length_s`. Do not invent a game event the card does not have.

Do not judge the tiers, the number of takes or the families: the lead has ruled on those. Do not check the elites (group `L`) or the 22 shared rows of the fight frame.

## What you write

In your own folder, `/home/user/workspace/dk_decisions/round7/<your task name>/`, and nowhere else:

- `slots.tsv`: tab separated, UTF-8, one header row, no tab and no line break inside a cell. Columns: `event` (the reader's `event` cell exactly, or `GAP: ` and the card's name), `card_file`, `card_line` (the line or lines you rest on), `verdict` (`ok`, `move`, `reword`, `length`, `gap`; two verdicts joined with `+` where both hold), `right_when`, `right_sounds_like`, `right_length_s`, `reason` (short; the card's words in code marks). One row for every reader row you checked, the `ok` ones too, so that the count shows that every row was looked at.
- `COUNTS.txt` and the script that made it: cards read; reader rows checked for each card; verdicts by kind; reader rows of your cards that are missing from `slots.tsv` (must be 0).
- Write files by script or with the file tool, not by long shell lines.

## Rules

- No ElevenLabs call, by anyone. No credit is spent. House rule 17.
- Label every claim MEASURED, STATED (name the file and line), UNKNOWN or PROPOSAL. Quotation marks hold Brandon's words alone; a file's words stand in code marks. ASCII only, no em dash, no en dash, no double quotes except around his words.
- Never write a count without the count in hand: make it by script.
- Times in Mountain Time, read from the clock in the same command: `TZ=America/Boise date '+%-I:%M %p'`. The machine clock is UTC.
- Bound every print. Never print a whole large file.
- Describe sounds in craft words (strike, blow, fall, breaks apart). Keep descriptions of harm plain and short.

## Reporting

When a land is done, mail `/root/elite_boss_sound_reader` the path of `slots.tsv` and the counts for that land, so that it can apply them while you read the next. When both lands are done, one short mail to `/root/elite_boss_sound_reader` and the same to `/root`: the paths, the counts by script, and the three findings that matter most. If you are not done 25 minutes after you start, mail what you have (whole cards only), keep going, and mail again when complete. Brandon is waiting on this today.
