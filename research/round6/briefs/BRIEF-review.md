# Dusk Knight, Round 5 decisions: shared brief for the review team

Written by Project Planner (the lead, `/root`) on Nov 29, 2026, about 2:05 PM Mountain Time. Read all of it before you start.

## What this is

Dusk Knight is a painted 2D top-down roguelite in the family of Vampire Survivors and Survivor.io: an armoured knight rides a mount, weapons fire on their own, crowds of enemies come in waves, level-up cards, chests, evolutions and fusions. It runs in a browser on a computer, an iPad and a phone (upright and held sideways); app stores later. Eight lands of ten levels each; each land ends in a lord. The owner is Brandon Church. Nothing is built yet: the project is at the stage of reference pictures, and Round 5 of those pictures finished today.

Round 5 (`the plan drawn`) is 216 sheets, 811 tiles, 2,545 pictures, drafts only. Its closing message asks Brandon for nine picks. He asked me: "Please take a look at our rogue light game. There are some decisions that need to be made here. What's your recommendations for them?" (Nov 29, about 1:55 PM MT). Your part is one slice of that; your own task message names it.

## Brandon's bar, in his words (quote only these; never write new words for him)

- Nov 27: "think vampire survivors or Survivor!.io" and "we should take both of those games smash them together take what's best about both and improve upon everything".
- Nov 27: "The graphics should look better, it should have a bunch of levels, enemies should be really nice, spawning should be really good. The weapon should all look really good and actually be useful in game."
- Nov 27: "I'm just firm that we have to get reference photos on the visuals before we approve them and that means the UI, the landscapes, the enemies, the cosmetics, the mounts, the weapons."
- Nov 28, about 5:42 PM MT: "Make sure if you have to make a decision you really think about it. You do research and do what our competitors do. I think I explained the bar last time that I wasn't looking to take the easy way out, but I was looking to build something really awesome that's a great user experience in his great visually."

So a recommendation rests on two things: what the pictures show (looked at, and measured by code where a number settles it), and what the competitors do (from pages you opened, with the address). Where no page says, write UNKNOWN. Do not answer competitor facts from memory.

## The nine picks Round 5 asks of him

1. Ninth mount: MO15-1 White Hart, MO15-2 Moon Hare, MO15-3 Glade Strider, MO15-4 Thorn Beetle, MO15-5 Dusk Unicorn, MO15-6 Gloam Fox, or another.
2. Store: layout B (UI40, built on UI16-2, his lean) or layout A (UI16-1).
3. Main menu: layout B (UI33, built on UI10-3 and UI10-4, a working pick, not his) or layout A (UI10-1, UI10-2).
4. Screens: any of UI19 to UI54 that is not what he wants.
5. Working names of the two new lands and their lords, enemies and bosses: keep or change.
6. New bodies: any to draw again.
7. Danger marks FX8-1 to FX8-6 and harmless cues FX9-1 to FX9-6 and FX10-1 to FX10-3: keep or change.
8. Attack strips AT1 to AT92: do the still strips show enough, or should they move?
9. Lords from behind LB1 to LB8 (drawn because the facing trial EN42 passed): keep or change.

## Where things are (all on this machine)

- Repo clone, READ ONLY: `the repo`. Do not edit, commit, push, pull, reset, check out or change it in any way. `git show` and `git log` are fine.
- Round 5 pictures: `references/drafts/round-5/` (1,661 JPEG files at top level).
- A tile: `Rouge lite Game - Round 5 <TILE> - <W>x<H>.jpg`, for example `Rouge lite Game - Round 5 MO15-1 - 1230x901.jpg`. Find one with `ls | rg ' MO15-1 '`.
- A whole sheet: `Rouge lite Game - Round 5 <SHEET> Sheet - <W>x<H>.jpg` (small; use it to get your bearings, then open the tiles).
- By-code plates beside a tile: `<TILE> Game Size`, `<TILE> Silhouette Check`, `<TILE> Strip Tests`.
- Six `Group <n> ... Contact Sheet` files.
- Clean originals without the stamped band: `clean/Rouge lite Game - Round 5 <PIC> - Clean - <W>x<H>.webp`. The words sent to the picture maker: `prompts/<PIC>_t<N>.txt`.
- `README.md` (3,264 lines): every tile's entry, its test, its review and any fault. Sections start at lines 41 Screens, 460 The two new lands, 699 The attacks, 1588 Bosses and giants, 2219 The lords, 2604 Lords from behind, 2671 Harder versions. Search it with `rg -n '<TILE>' README.md`.
- Round 4 pictures: `references/drafts/round-4/` (for example `Rouge lite Game - Round 4 UI10-1 - 1672x1033.jpg`, `UI16-1`, `UI16-2`, `UI17-1`, `MO14-2`, `FX6-1` to `FX6-9`, `LA7`, `LA8`). Round 3 pictures: `.../round-3/` (whole sheets such as `Rouge lite Game - Round 3 MO1 - 1672x941.jpg`, `LA1` to `LA6`, `KN1`, `EN1` and on, each with a `Game Size` plate).
- The plan (Project Planner's, Nov 28): `game-plan/` (`README.md`, `SPINE.md`, `LEAD-RULINGS.md` with rulings LR1 to LR94, `SCREENS-run.md`, `SCREENS-menus.md`, `GAME-PLAN-text.md`, `GAME-PLAN-catalogue.md`, `ENEMIES-rosters.md`, `ENEMIES-behaviours.md`, `ENEMIES-elites.md`, `ENEMIES-bosses.md`, `ENEMIES-lords.md`, `BALANCE*.md`, `boss-cards/`). The sheet list and each sheet's test: `references/SHEETS-PLAN.md`, section 10, from line 569. Brandon's own words are quoted, dated, in `PLAN.md` and in the plan files; quote him only from there or from this brief.
- The reference chat's list of working picks and plan gaps: `planning-workspace/refchat_dl/picks-and-gaps.md`.

## Facts of record you may need

- His eight picked mounts: Destrier MO1-1, Giant Boar MO7-1, War Wolf MO4-1, Aurochs MO2-2, Sabre Cat MO9-3, War Bear in ivory MO5-3, Wingless Drake in ember red MO14-2, Gryphon in pale grey MO12-3.
- His picks of Nov 28: interface kit UI17-1; lands LA7 and LA8; world map idea A with fog; Store `leaning B`.
- View size, his pick of Nov 29: Recommended, 324 square L; 80.0 px per L on the computer, 96.4 on the upright phone. The knight on the Destrier is about 137 by 76 px on the computer and 165 by 91 px on the phones.
- Working picks that are Project Planner's, not his: main menu layout B (LR15); Store layout B (his lean); one crimson seal as the level badge, top left (LR57); on the upright phone the boss bar uses all the open space beside the slots (LR11).
- Danger colour and marks: `FX6-1` to `FX6-9` (Round 4) are the first set; Round 5 adds `FX8`, `FX9`, `FX10`.

## Rules for your work

- Look at the pictures themselves. Open the tiles, not only the sheets. For numbers (contrast, overlap, size, colour distance) use Python: PIL, numpy, OpenCV and scikit-image are installed. Install nothing. The disk has about 3 GB free: keep what you make under 50 MB.
- Write only inside your own folder `planning-workspace/<your task name>/` and your report `planning-workspace/reports/<your task name>.md`.
- Label every claim: MEASURED (you measured or counted it; say how), STATED (a page or a file says so; give the address, or the path and heading), UNKNOWN, PROPOSAL (your own judgment).
- For the web: open the page before you rely on it and give its address beside the claim. Prefer the games' own wikis, store pages, developer talks and write-ups, and recognised guidelines (Game Accessibility Guidelines, Xbox Accessibility Guidelines, Apple and Material touch guidance). Do not use the words scrape or crawl.
- Argue against yourself: for each recommendation give the strongest reason it could be wrong.
- Judge as a player on a phone would see it, and at game size, not at poster size.
- No emojis. Plain words. Times in Mountain Time.

## What to hand back

1. A report at `planning-workspace/reports/<your task name>.md`, at most about 250 lines:
- `## Verdict`: at most 12 lines; one line per item you were given: keep, change (say what) or draw again (say why), each with its label.
- `## Evidence`: per picture, the file name you opened, what you saw or measured, and the reason.
- `## Competitors and guidelines`: what each opened page says, with its address.
- `## Against my own verdict`: the strongest counter-argument.
- `## Unknown`: what you could not check.
- Any comparison picture you made: JPEG, at most 1600 px wide, in your folder, listed by path.
2. Then send the lead (`/root`) one message of at most 15 lines: your verdicts and the report's path.

Time: you have 30 minutes. If you are not done by then, send what you have, say what is left, and stop.
