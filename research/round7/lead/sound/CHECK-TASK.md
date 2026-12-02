# Checking the sound list and the proposed budget before they are laid in the plan

Written by the lead (Project Planner, `/root`), Dec 2, 2026. Read it whole before you start. Read `BRIEF.md`, `READER-SHEET.md` and `WRITER-TASK.md` in this folder first: they hold Brandon's words, the rules of writing and what the writer was asked for.

## Why this check exists

Brandon's words of Dec 2, 2026, 10:49 AM MT (dictated): "You need to analyze everything that we have here in the plan and put together a list of all the different sounds that will make and what those sound should sound like and propose a budget." And of Nov 27, 2026: "we need to have everything documented upfront so we can be sure that we're not wasting credits and getting the actual assets that we need."

`/root/sound_plan_writer` merged the sheets of nine readers into one file, `SOUND.md`, with its lists beside it. The plan promises that helpers who did not write it check it before it is laid in the plan. You are one of two such helpers. You did not write it, you take nothing in it on trust, and you make your own scripts: do not run or copy the writer's `budget.py`, `counts.py`, `build.py` or `render.py`.

A fault you miss goes to Brandon as a number he may say yes to, or as a sound that is paid for and does not fit, or as a moment of the game with no sound.

## What you read

All read only. Never edit the plan copy and never edit another helper's files.

- The writer's folder: `/home/user/workspace/dk_decisions/round7/sound_plan_writer/`. Files: `SOUND.md` (about 2,200 lines; read it in pieces, never only the first part of a long line), `cues.tsv` (one row a sound; columns `id`, `group`, `name`, `plays_when`, `sounds_like`, `length_s`, `loop`, `takes`, `tier`, `check`, `from_rows`, `old_cue`), `music.tsv`, `coverage.tsv` (every thing in the plan that makes sound, and the sound it uses), `ORDER.tsv` (the calls in the order they would be made), `BUDGET.txt`, `COUNTS.txt`, `rates.json`, `budget.json`.
- The writer rebuilds while you work (two readers and four card checkers still send corrections). Copy the files you check into your own folder first, under `at-start/`, and write every check as a script that takes the folder to check as its argument, so that it runs again on the last build. When the writer mails you that its last build stands, run everything again on that build.
- The plan copy: `/tmp/lead_cite/tree/` (`PLAN.md`, `STORES.md`, `game-plan/`, `references/`).
- Brandon's words: the quoted passages of `/tmp/lead_cite/tree/PLAN.md` and the files `/home/user/workspace/dk_decisions/round7/lead/integrate3/BRANDON-WORDS-*.md` and `BRANDON-STORES-WORDS.md` in the same folder.
- The researcher's file: `/home/user/workspace/dk_decisions/round7/sound_practice_researcher/PRACTICE.md` (ElevenLabs facts with the words of each page; what other games of the kind do; phones).
- The readers' sheets, only to follow a row to its source: `/home/user/workspace/dk_decisions/round7/<reader>/events.tsv`.

## Checker one: `sound_numbers_checker`

1. Every number. With a script of your own, from `cues.tsv`, `music.tsv`, `coverage.tsv` and `ORDER.tsv` alone, compute every count and every credit figure that `SOUND.md` prints in sections 3, 4.3, 5.1 to 5.3, 7, 9 and 10 (and the head lines of 6 and 8), and that `BUDGET.txt` and `COUNTS.txt` print. The rule of the budget: a sound shorter than 0.5 s is generated at 0.5 s; the length of a take is counted up to the next whole second; 40 credits a second; every take is one call; the fourth and later takes of a `must` sound are bought in tier `should`; reserve one quarter; the total rounded up to the next 500; music at 1,000 credits a minute. Write `numbers.tsv`: where the number stands (file, section or line), the number printed, your number, `agree` or `differ`. A number in the text that you cannot compute from the lists is listed as `no source`.
2. `ORDER.tsv`. One line a call; the calls equal the takes; no sound twice in the same take; the running total is right on every line; the order is first takes of `must`, then `should`, then `could`, then the further takes, ambience first inside a stage; a cap at any line cuts `could` before `should` before `must`.
3. The lists agree with the text. Every sound of `cues.tsv` stands once in section 6 with the same length, takes and tier; every sound named in section 8 and in `coverage.tsv` exists in `cues.tsv`; no sound of `cues.tsv` is used by nothing.
4. His words. Every passage in quotation marks in `SOUND.md`: does it stand word for word inside a quoted passage of `PLAN.md` or of the words files? Are there quotation marks around words that are not his? Is each date and time beside his words the one the words files give?
5. The rate facts and the rules of ElevenLabs. Fetch every ElevenLabs page that sections 5.1, 9 and 10 cite, today, and check each sentence in code marks against the page: `agree`, `differ` (give the page's words) or `could not read`. The same for the plan figures of 9.5. Do the same for the pages cited for phones in 5.8 and for loudness in 5.5 where they open.
6. The plan's own words. Every place where `SOUND.md` gives words of a plan file in code marks with a file and a line or a section: do the words stand there in the plan copy?
7. The descriptions, by script, all of them: no description longer than 450 characters; none names a game, a film, a brand or a living maker; none asks for spoken words or for music inside a sound effect; every length is at least 0.1 s and at most 30 s; every loop is marked as a loop and is at least 4 s long; every sound that carries meaning under section 5.9 has one take. List what breaks a rule.

## Checker two: `sound_coverage_checker`

1. The plan against the list, from the plan's side. Do not start from `coverage.tsv`. Make your own list of everything in the plan that a player would expect to hear, by reading the plan's catalogues: every weapon with its evolved and fused form, every mutation and relic (`game-plan/GAME-PLAN-systems.md` and the files it names); the knight and every mount; every entry of the eight rosters and every behaviour (`ENEMIES-rosters.md`, `ENEMIES-behaviours.md`); the sixteen elites; the 72 boss and giant cards, by their attacks, entries and deaths (`ENEMIES-bosses.md`, `boss-cards/`); the eight lords and every attack card (`ENEMIES-lords.md` or the file the plan names); pickups, chests, the level-up hand, evolutions, rerolls, revives; every screen and every control of `SCREENS-run.md` and `SCREENS-menus.md`; the world map; the store, the pack pages and the ad for another try (`STORES.md`, `game-plan/PACKS.md`); saves and notices; the settings; each land's place, weather, hazards and land rule. Use tables by script where the plan has tables, and read where it has prose. Then, for each thing, find it in `coverage.tsv`: a sound, a rule of play, a reason for no sound, or nothing. Write `plan_side.tsv`: the thing, the plan file and line, what you found, the sound's ID. A thing with nothing is a fault.
2. What a high-quality mobile game of this kind has. His words: "pretty much everything that a typical high-quality mobile game would have in it sound wise needs to be accounted for ours as well". Make a list of the kinds of sound such a game has (interface: press, back, tab, toggle, slider, denied, confirm, purchase done and failed, reward claimed, currency counted; the run: movement, each attack, hits, critical hits if the plan has them, statuses, hurt, low health, shield, heal, death, revive, pickups, magnet, level up, card pick, reroll, chest, evolution, elite arrival, boss warning, boss death, wave or timer marks, victory, defeat, pause and resume; the world: ambience, weather, hazards; music: menu, each land, boss, lord, victory, defeat, ending; meta: unlocks, achievements, codex entries, cosmetics equipped, map travel and fog lifting, daily or milestone rewards if the plan has them). Rest it on `PRACTICE.md` part 2 and on what you can read today of the competitors Brandon named as the baseline, Vampire Survivors and Survivor.io; label every claim. For each kind: the plan has the event and the list has the sound; the plan has the event and the list has no sound (a fault); or the plan has no such event (a gap for Brandon, not a fault of the list). Write `kinds.tsv`.
3. The descriptions, read, not by script: all the sounds a player hears in the first five minutes of a run in land 1, all sounds of section 5.9, and a sample of at least 20 of every group, the same sample each time you run (take every n-th row). For each: can a generator make it from these words alone (the source and its material, the motion, pitch and brightness, the space, how it ends, what to leave out)? Does it fit the character of section 4.1 (physical, medieval, nothing electronic, no spoken words)? Does it keep the horn rule, the drum rule and the bell order of 4.1? Does its length fit the moment that `plays_when` names (a press of 0.1 to 0.3 s; a tell as long as the plan's tell time; a bed long enough not to be heard repeating)? Is a loop steady, with no single event in it that would be heard coming round? Write `read.tsv` with a verdict for each: `ok`, `reword` with your words, `length`, `tier`, `wrong moment`.
4. The tiers of what a player needs. Every sound of the first five minutes of a run, every warning, hurt, the level-up hand, the chest, every press of a button: is it `must`? Is anything `must` that a player would never miss? List them; the lead rules.
5. The rules of section 5 against the plan: for each rule marked STATED, the words stand in the plan file named; for each PROPOSAL, name any place where it goes against a line of the plan (for example a setting that the plan does not have, or a sound with no picture against section 13 of `GAME-PLAN-systems.md`).

## What you write

In your own folder, `/home/user/workspace/dk_decisions/round7/<your task name>/`, and nowhere else: the `.tsv` files named above (tab separated, UTF-8, one header row, no tab and no line break inside a cell), your scripts, and `CHECK.md`: what you checked, the counts, and every fault in order of weight, each with the place, the words as they stand, and the words or number you hold to be right. Label every claim MEASURED, STATED (name the file and line, or the page and the day), UNKNOWN or PROPOSAL.

## Rules

- No ElevenLabs call, by anyone. No credit is spent. House rule 17. Reading a public page is not a call.
- Quotation marks hold Brandon's words alone; a page's or a file's words stand in code marks. ASCII only in mails, no em dash, no en dash, no double quotes in mails.
- Never write a count without the count in hand: make it by script. A figure you cannot show is withdrawn in writing.
- Times in Mountain Time, read from the clock in the same command: `TZ=America/Boise date '+%-I:%M %p'`. The machine clock is UTC.
- Bound every print. Never print a whole large file. Write files by script or with the file tool.
- You are a checker: change nothing of the writer's. Send the writer what you find.

## Reporting

- As soon as you have a fault that changes a number, a tier or a sound, mail it to `/root/sound_plan_writer` (the place, what stands, what is right), so that it is mended while you go on. Do not wait for the end.
- When your first pass is whole, mail `/root`: the path of `CHECK.md`, the counts, the faults that are the lead's to rule, and what you could not check and why. Then wait for the writer's word that its last build stands, run again, and mail `/root` the second result with what is still open.
