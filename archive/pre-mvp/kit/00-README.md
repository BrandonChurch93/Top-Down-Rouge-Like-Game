# 00 · Read me first

For the Builder of Dusk Knight, who has no memory of the planning. `AGENTS.md` holds the rules of work; this folder holds the project. Where the kit is silent, make the better call and log it.

The kit is small and the plan is large. The kit says how the work is done and in what order; what the game is stands in the plan, and the kit points there by file and setting. It does not copy the plan.

## Reading order

1. `AGENTS.md`
2. This file
3. `kit/shared/`: `HOUSE-RULES.md`, `quality-bar.md`, `status.md`, `openers.md`, `closing-blocks.md`, `PERPLEXITY-FACTS.md`, copied at Phase 0
4. `kit/01-BRIEF.md`: what is built, what Brandon receives at the end, and for a film how it plays, cuts and sounds
5. `kit/02-SUBJECT.md`: the lands and their levels, the bodies, the rider and his mounts, the arsenal, the screens, and the fixed views each unit is judged on
6. `kit/03-METHOD.md` to `kit/09-QA-GAUNTLET.md`, in number order
7. `kit/PROGRESS.md`: your memory
8. `kit/addenda/`: every change made after the kit was written
9. The plan, to which the kit sends you. First `game-plan/README.md`, the door of the plan: the plan in brief, the table of its files, what is still Brandon's to decide, the working picks. Then `PLAN.md`: the record of his words, one section for each of his messages, then `## Open, for Brandon` and `## Not decided here`. Read both whole before Phase 0. After that, read a plan file when the phase's `Read first` list or a kit file names it; the table of files in `game-plan/README.md` says which file owns which fact.

`kit/10-KICKOFF.md` is for Brandon. You do not act on it.

## Which file wins

The first that covers the topic wins (`studio-workflow` README):

1. What Brandon says in the chat today.
2. `kit/shared/HOUSE-RULES.md`, then the rest of `kit/shared/`. An answer of Partner under `AGENTS.md`, Who decides and who is asked, 3, is a reading of the house rules and stands here, once you have logged it under `Open items` of `kit/PROGRESS.md`.
3. The kit: the newest addendum in `kit/addenda/` first, then the table below. Inside the kit and the plan, a quote of Brandon's with its date beats any other line on its point, and his newest quote beats an older one.
4. For what the game is, the plan, in this order: an answer of Project Planner under `AGENTS.md`, Who decides and who is asked, 2, the newest first, once you have logged it word for word with its time in `kit/PROGRESS.md` under `Open items`; then a ruling in `game-plan/LEAD-RULINGS.md` (the long rows are whole in `game-plan/rulings/`); then the plan file that owns the fact.
5. Anything an assistant came up with.

| Topic | The file that wins |
| --- | --- |
| Any number, id, name or file path of the kit | `config/showcase.json` |
| Rules of work: memory, waits, stops, statuses, git | `AGENTS.md` |
| What the film or experience shows, and in what order | `kit/01-BRIEF.md`; for the showcase film, the film addendum in `kit/addenda/` when it exists |
| What a thing is, what it looks like, what moves | `kit/02-SUBJECT.md`, which points to the plan file that owns it |
| What the game is: its rules, numbers, levels, bodies, cards and words | A quote of Brandon's in `PLAN.md` (line 3 above), then the order of line 4 above: an answer of Project Planner, a ruling, the plan file that owns the fact |
| A setting of the plan that the Builder changed | `pipeline/OVERRIDES.tsv`, one line for each, over the plan's value |
| How a picture should look | The approved picture, then `kit/04-LOOK.md` |
| A point listed as settled in the config | The kit. On that point it beats the approved picture |
| How a part is made | `kit/03-METHOD.md` |
| Whether something passes; the quality clock | `kit/shared/quality-bar.md`, then `kit/07-QUALITY-BAR.md` |
| What happens in which phase | `kit/08-BUILD-ORDER.md` |
| A measurement of this workspace | Your own Phase 0 record |

- Words and an approved picture disagree: the picture wins. An approved picture and a working picture of the same thing disagree in look: the approved one wins. Where two approved pictures show two ways of one thing, the plan says which is built (for the danger marks LR17 and `game-plan/ENEMIES-behaviours.md`), and it is Brandon's to change; neither picture is a fault of the other.
- A kit line and a quote of Brandon's in `PLAN.md` disagree: that is a fault in the kit. Follow his words, log it under `Decisions made by the Builder`, and say it in the next status.
- You never edit the plan to make it agree with anything. See `AGENTS.md`, The planning record.

## Working protocol

1. Check stop condition 1 in `AGENTS.md`.
2. Fetch and merge. Read `kit/PROGRESS.md`, every addendum and `kit/shared/`. Post the opening status.
3. Work the current phase of `kit/08-BUILD-ORDER.md`: re-read its "Read first" files, do its steps, verify its gate with evidence.
4. At a gate: log, commit, push, publish, post the status, and go on without waiting unless `AGENTS.md` says stop.

## Vocabulary

| Word | Meaning |
| --- | --- |
| Scene | One part of a film. In a game or app, one screen, level or character (`kit/shared/quality-bar.md`) |
| Unit | A piece that gets its own quality rounds. The list is `units` in the config: `sample`, `land-1` to `land-8`, `rider`, `arsenal`, `screens-run`, `screens-menus`, `game`, `film` |
| Part | One thing that can be built on its own, listed in `parts/PARTS.json` with the units that use it. Its state is `stand-in`, `built` or `fallback` |
| Stand-in | A placeholder part. Never shipped |
| Fallback | A simpler finished technique for a part. `kit/03-METHOD.md` |
| Key | One approved picture, listed in `keys` in the config |
| Round | One pass of build, checks, scoring and fixes on one unit |
| Open item | Something still wrong when its loop ended. Logged and reported, never called a pass |
| Build kit | `AGENTS.md`, the folder `kit/`, `config/showcase.json` and `references/approved/`. `kit/` alone always means the build kit |
| Interface kit | The painted interface parts in `references/kit/` (`KIT-PARTS.md`, `kit_parts.json`, `parts/`). Never called the kit without the word interface |
| Land | One of the game's worlds, with its floor and props, its bodies, its lord and its levels. `PLAN.md` also says landscape. The names are under `units` in the config; the lands are in `game-plan/README.md`, `## The plan in brief` |
| Level | One run on a land. Not the run level, which is the rider's level inside one run and starts again on every run (`game-plan/GAME-PLAN-systems.md`, sections 1 and 5) |
| Body | One kind of enemy: a regular enemy, a named elite, a giant, a boss or a lord. The count for a land is in `game-plan/README.md`, `## The plan in brief` |
| Card | Two things, told apart by their first word. An attack card is one attack of a body: its warning, its strike and its recovery as key poses, with times, reach, danger mark and sound (`game-plan/ENEMIES-behaviours.md`, `game-plan/boss-cards/`). A Level up card is one of the hand shown at each rise of the run level (`game-plan/GAME-PLAN-systems.md`) |
| Approved picture | A picture that Brandon's words name by its id as his pick or favourite, or one of a group that his words say look good, great or right. It is a key. `kit/06-ASSETS.md` gives each with its quote and date |
| Working picture | Every other picture in `references/` and `research/`. It is what a part is built from and is shown to him in statuses and at the play reviews. It is not a critic target until he approves it. A picture you draw yourself is one too: a new file in `references/working/`, or `references/items/` for an item sheet (`AGENTS.md`, The planning record) |
| Stand-in on a screen | A piece of a composed screen that is not yet painted. The list is `research/round7/compose/STAND-INS.md` |
| Known item | A fault that the last drawing of a composed screen still shows and the layouts do not cure. It is cured while the screen is built, from the cure in words: `research/round7/compose/KNOWN-ITEMS.md` and `KNOWN.tsv` |
| Play review | One of the three times Brandon plays the game in the browser and says what feels fun and what does not. `AGENTS.md`, stop condition 3; `reviews.stops` in the config |
| L | The plan's unit of length. `1 L` is the length of the knight's horse from rump to muzzle. Defined in `game-plan/BALANCE-feel.md`, section 1, The screen in L; see also the row `knight_ride_speed_L_s` in `game-plan/BALANCE.md`. The plan gives its distances and speeds in L |
| The sim | The rules of the game as plain code with no drawing, in `src/sim/`: a fixed step (the setting `sim_step_hz`, `game-plan/BALANCE-feel.md`), seeded streams, every input logged. The same code runs in the browser, headless for the automated riders, and for the film's replays |
| Setting | A named number of the plan with a start value, judged at a play review (`game-plan/README.md`, Reading the files). A number of the game is never typed by hand: it is read from the plan into `src/data/` by `npm run data` |
| Override | One line of `pipeline/OVERRIDES.tsv`: a setting of the plan that the Builder changed, with the reason. `AGENTS.md`, The planning record |
| Ruling | A numbered decision of Project Planner on the plan, `LR1` and up, in `game-plan/LEAD-RULINGS.md`. It wins over a plan file; his words win over it |
| Automated riders | Scripts in `bots/` that play the sim headless and print their numbers beside the balance model's (`game-plan/model/`) |
| Proof build | The build with the pack pages on, made by `npm run packs`. It is not the showcase build (`game-plan/PACKS.md`) |
| Showcase | The game as it is shown at the live address and in the film: no purchase code, no ad code, the pack pages off |
| Stage 2 | The store release, after the showcase and its film. Not built here; what this build carries for it is in `AGENTS.md`, deliverable 5 |
