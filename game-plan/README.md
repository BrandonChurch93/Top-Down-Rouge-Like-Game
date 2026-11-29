# Dusk Knight: the game plan

Written on Nov 28, 2026, between about 5:20 and 9:11 PM MT, by Project Planner and its helpers, after Brandon's two messages of that evening. His words are whole in `PLAN.md`, under the headings Brandon's words of about 5:20 PM MT, Nov 28, 2026 and Brandon's words of about 5:42 PM MT, Nov 28, 2026. Where a file in this folder says message 37 it means the first of those, and message 38 the second.

Three small corrections followed at about 9:20 PM MT the same evening: the wording of lead ruling LR73, section 18 of `GAME-PLAN-text.md`, and the answers under Questions for the team lead in `SCREENS-menus.md`. No rule, number or name changed.

Whose it is. Everything in this folder is Project Planner's recommendation unless a line gives Brandon's own words in quotation marks with the date. He has not yet read this plan. Nothing here is a limit, a budget or a deadline of his, and anything he says overrides it. No part of the game is built, no build kit is written and no build chat is started.

Labels: STATED (a source or a named file says so), MEASURED (counted or computed by a script, or read off a picture), UNKNOWN (not known), PROPOSAL (Project Planner's). MEASURED never means measured by play: nothing has been played.

## Why it exists

His words of about 5:20 PM MT, Nov 28, 2026:

- "Do you have a plan for the game?"
- "if we don't have a finalized plan in place, I say we take the time right now and go ahead and get that done. Then we can regenerate any of these screens that needs to change so we get finalize views of whatever everything is actually going to look like." [finalize views = finalized views]
- "we have yet to find what all the enemy attacks are going to look like that should definitely be planned for this goes into balancing, the fun level, how difficult the game is, how it scales, also we should figure out how enemies progress." [yet to find = yet to define]
- "especially the animation side on what their attacks are gonna look like that way we can go ahead and have all those defined and our agent isn't just guessing"

His words of about 5:42 PM MT, Nov 28, 2026:

- "Make sure if you have to make a decision you really think about it. You do research and do what our competitors do. I think I explained the bar last time that I wasn't looking to take the easy way out, but I was looking to build something really awesome that's a great user experience in his great visually." [in his great visually = and is great visually]

How that bar is kept here: every decision a player would notice has a decision record that says what Vampire Survivors does, what Survivor.io does, what Dusk Knight does and why, with a link to the page that was opened. Where no opened page says, the record reads UNKNOWN and the decision does not lean on it.

## The plan in brief

The longer version is `GAME-PLAN-systems.md`, under The game on one page.

- A knight on a mount rides through hordes while his weapons fire on their own. The player steers and nothing else.
- 8 lands of 10 levels, 80 levels. Levels 1 to 9 of a land run 10 minutes and level 10 runs 15.
- 18 weapons, each with an evolved form; 12 relics; 6 fusions of two weapons. A rider carries up to 6 weapons and 6 relics; that count is a setting for the play review, because he was torn between 6 and 4, and 6 and 6.
- Each rise of the run level shows three cards. Reroll, Banish, Hold and Skip shape the hand.
- Chests come from elites and middle bosses and pay 1, 3 or 5 items. A chest is where a weapon evolves or two weapons fuse.
- Six mutation lines of three stages change the mount as the rider gathers each element. All of them show at once.
- Every land has 10 regular enemies, 2 named elites, 3 giants, 6 bosses and 1 lord: 22 bodies a land, 176 in all.
- A lord ends each land, gives a new mount and opens the next land. Nine mounts: the horse and one from each lord.
- Gold is the only currency. It buys permanent upgrades, weapons and looks. A defeat keeps a share of the run's gold. There are no ads, energy, daily rewards or second currency.

## What his message asked, and where the answer is

| He asked or said | The answer in brief | Where |
|---|---|---|
| The level shown on the iPad HUD: was it planned | Yes. It is the run level: it rises with experience during a run, each rise opens the cards, and it starts again at 1 on every run. There is no account level | `GAME-PLAN-systems.md`, sections 1 and 5 |
| Is there a plan for the game | There was research and a working plan, but no single finished plan that every screen had been checked against. This folder is that plan | This file |
| Do the screens account for the plan | Every drawn screen was checked against the plan at its true size on a computer, an iPad and a phone, with a verdict and a reason for each, and a list of what to draw again | `SCREENS-run.md`, `SCREENS-menus.md`; section 10 of `references/SHEETS-PLAN.md` |
| The phone's boss bar | It uses all the open space to the right of the weapon slots (lead ruling LR11) | `ENEMIES-bosses.md`, under What the HUD shows; `SCREENS-run.md`, Screen 3 |
| LA7 and LA8, with new enemies and bosses | Both lands are in, with a full roster, elites, giants, bosses and a lord each. Working names: Gloaming Glade and Dawnreach Terrace | `ENEMIES-rosters.md`, `ENEMIES-elites.md`, `boss-cards/LA7-gloaming-glade.md`, `boss-cards/LA8-dawnreach-terrace.md`, `ENEMIES-lords.md` |
| Rename the mutations | Eighteen new names, by what each effect is and where it shows on the animal | `GAME-PLAN-systems.md`, section 7 |
| What the enemy attacks look like, and the animation side | Every attack is a card: its warning, its strike and its recovery as key poses, with times, reach, danger mark and sound | `ENEMIES-behaviours.md`, `ENEMIES-elites.md`, `ENEMIES-bosses.md`, `boss-cards/`, `ENEMIES-lords.md` |
| Balance, difficulty and how the game scales | Named settings with start values, and a model that plays all 80 levels | `BALANCE.md`, sections 1, 5, 9 and 10; `model/` |
| How enemies progress | What each land adds, what changes from level to level, and the harder versions later in a land | `ENEMIES-behaviours.md`, under How enemies progress and What changes from one land to the next |
| The world map, idea A with fog; the Store, leaning to layout B; kit UI17-1; the drake MO14-2 | Carried into every screen that shows them | `SCREENS-menus.md`, `SCREENS-run.md` |

## The files

| File | What it holds |
|---|---|
| `GAME-PLAN-systems.md` | The rules of the game, the list of screens, what is still Brandon's to decide (section 14) and decision records D1 to D57 |
| `GAME-PLAN-exact-rules.md` | The exact order and the edge cases: hands, card tools, chests, found weapons, the end of a level, death and leaving, saving, first launch and Back |
| `GAME-PLAN-text.md` | Every word the player reads |
| `GAME-PLAN-catalogue.md` | Every store item, mount, achievement and Bestiary entry by name |
| `GAME-PLAN-settings.md` | Every player setting with its default, Reduce Motion, the danger-mark colours, keys and buttons |
| `BALANCE.md` | Every number: the knight, enemies, scaling, the spawn director, experience, gold, the difficulty curve, the model's results and its known limits |
| `BALANCE-weapons.md` | Each weapon, evolved form and fusion, rank by rank |
| `BALANCE-build.md` | Relics, statuses, pickups, mutations and their caps |
| `BALANCE-feel.md` | Screen sizes, the camera, body sizes, steering and the field |
| `ENEMIES-rosters.md` | The regular enemies of each land |
| `ENEMIES-behaviours.md` | The twelve behaviours and their attack cards, the land rules and how enemies progress |
| `ENEMIES-elites.md` | The 16 named elites |
| `ENEMIES-bosses.md` | The rules of a boss fight, the six boss roles, the giants, the 48 bosses and which boss stands on which level |
| `boss-cards/` | One file a land: every boss and giant as attack cards |
| `ENEMIES-lords.md` | The eight lords |
| `SCREENS-run.md` | Every screen seen during a run, checked against the plan, with the list to draw again |
| `SCREENS-menus.md` | Every screen outside a run, the same way |
| `LEAD-RULINGS.md` | Project Planner's 94 rulings, LR1 to LR94, made where two files disagreed or a file left a gap. A ruling wins over a file. They are Project Planner's decisions, not Brandon's |
| `SPINE.md`, `BOSS-CARD-FORMAT.md`, `LEAD-NOTES-ROUND2.md` | What the helpers worked from, kept for the record. Where they differ from a ruling or a plan file, the ruling or the file is right |
| `model/` | The balance model, six check scripts and what each printed |

Outside this folder:

- `references/SHEETS-PLAN.md`, section 10: the pictures the plan still needs.
- `prompts/07-round-5-the-plan-drawn.md`: the prompt for that round. Brandon starts it; nothing is drawn until he does.
- `research/round5/`: the reviewers' reports, their scripts and the briefs the helpers were given.

Reading the files:

- Paths. In this file a bare file name, such as `BALANCE.md`, is a file in this folder. A path that starts with another folder, such as `references/SHEETS-PLAN.md`, is from the repo's root.
- Who owns what. Each fact has one owning file, named at the top of `GAME-PLAN-systems.md`. Another file that needs the fact points to the owner.
- Decision record numbers belong to the file that holds them. `GAME-PLAN-systems.md` has D1 to D57, and `BALANCE.md`, `ENEMIES-behaviours.md`, `ENEMIES-bosses.md` and `ENEMIES-lords.md` number their own from D1. A file that cites a record from another file names that file, at the citation or at the head of its table; where it names none and the number is not in its own table, read it as the systems file's. This way of reading is Project Planner's and was not checked citation by citation. Exact rules D1 means item 1 of section D of `GAME-PLAN-exact-rules.md`, not a record.
- Every number is a named setting with a start value, to be judged at a play review. It is not a decision of Brandon's.

## Still Brandon's to decide

The full list is `GAME-PLAN-systems.md`, section 14. What only he can decide:

- The ninth mount. Eight lands need nine mounts: the horse and one from each lord. He picked eight. The plan holds a place for a ninth, given by the lord of land 7, and Round 5 draws six candidates.
- The main menu layout, A or B. B is the working pick.
- The danger marks, once he has seen both ways drawn.
- Whether the knight is the only playable character.
- Whether there is a fifth starting weapon.
- The moving preview of a few attacks: in or out.
- Whether the repo is renamed, the reference chat's title and the title lettering.
- The size of the play view, once Round 5 has drawn the three sizes side by side.

Before a build kit is written: the quality clock, the film's final resolution, the ElevenLabs number or none, the review stops, what is cut, whether the store release is in this project, and the scope of the first build.

## Working picks he can overrule

Made by Project Planner so that the plan is whole. The list with its reasons is `GAME-PLAN-systems.md`, section 14. The ones a player would notice first:

- The four starting weapons: Greatsword, Knight's Lance, Spiked Flail, Longbow.
- Mounts are earned from lords, not sold.
- A defeat keeps 75 percent of the run's gold.
- Three cards in a hand.
- The Revive is bought once and kept, and lands 4 to 8 are tuned for the rider who owns it.
- Eight weapons are found along the way and lent in their level until bought.
- The order of the lands and which lord gives which mount.
- The working names of lands 7 and 8, of their lords, enemies and bosses, and of the eighteen mutation stages.

## What the model says

`model/balance_model.py` plays one rider through a level one second at a time, many times over, and then all 80 levels in order. Its figures are MEASURED by the script from the settings typed into it. They are not measured by play.

- Buying everything in the game costs 229,750 gold. The modelled campaign earns 274,363, which leaves 44,613 spare.
- The modelled rider needs 107 attempts for the 80 levels, about 21.9 hours.
- A first attempt at a lord succeeds 42.8 to 52.2 percent of the time, land by land, and a lord takes 1.9 to 2.6 attempts.
- A cleared 10 minute level gives the expected rider 27 to 34 cards and 4,192 to 5,464 kills, in the four such levels the model prints in detail.
- The first card comes at 11 seconds and the first chest at a median of 2:06.

What the model cannot say: whether the game is fun, whether a mark can be read in time, how a crowd moves, or how a person learns. Those are UNKNOWN until someone plays.

## Known limits

- 15 places where the model's final run sits at the edge of its target or outside it. Each is listed, not tuned away, with the setting that moves it: `BALANCE.md`, section 10, under Known limits.
- The model's dodge shares, its share of each weapon's damage that reaches a boss and its card-picking rule are assumptions typed in by hand: `BALANCE.md`, section 10, under What the model assumes.
- The least sure weapon numbers are listed in `BALANCE-weapons.md`, under Open items, least sure, unknown.
- Lands 7 and 8 have no enemy pictures yet. Their enemies, elites, bosses and lords are written to be drawn in Round 5, and the pictures may change them.
- The screens were checked by measuring the drawn pictures. Whether each screen reads well at its true size is UNKNOWN until Round 5 draws it. On the three drawn HUDs the knight takes about 2.7, 2.7 and 2.5 times more of the screen's width than the recommended view gives him (MEASURED from the pictures: `BALANCE-feel.md`, section 1).
- The ending's words and the names in the credits are not written.
- The files were written by several helpers on three models. They were checked against each other in several review passes (the reports are in `research/round5/`) and the scripts in `model/` pass, but a reader may still find two files that say one thing differently. `LEAD-RULINGS.md` wins, then the owning file.

## How to check it

From the repo's root. The scripts need Python 3. `check_feel.py` also needs Pillow, and `check_settings.py` needs Pillow and NumPy.

```
python3 game-plan/model/check_build.py
python3 game-plan/model/check_catalogue.py
python3 game-plan/model/check_text.py
python3 game-plan/model/check_feel.py
python3 game-plan/model/check_weapons.py
python3 game-plan/model/check_settings.py
python3 research/round5/audit-scripts/count10.py references/SHEETS-PLAN.md
python3 research/round5/audit-scripts/verify_quotes.py game-plan/*.md game-plan/boss-cards/*.md
python3 research/round5/audit-scripts/style_check.py game-plan/*.md
```

- Each check script ends with exit code 0 when its checks pass. What each printed on Nov 28 is saved beside it in `model/`.
- `count10.py` counts the sheets, tiles and pictures of Round 5 from section 10.
- `verify_quotes.py` looks up every string in quotation marks in `PLAN.md`, so that nothing is quoted as Brandon's that he did not say.
- The model itself takes about 4 and a half minutes and prints the same numbers every time, because its seeds are fixed: `cd game-plan/model && python3 balance_model.py > balance_model_output.txt`. MEASURED: run again at about 8:44 PM MT on Nov 28, it took 4 minutes 23 seconds and printed the saved file byte for byte.
