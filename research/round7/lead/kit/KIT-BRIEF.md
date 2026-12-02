# Kit brief: Dusk Knight

Written 12:22 PM MT, Wed Dec 2, 2026, by Project Planner (the lead) for the helpers who write the build kit. Everything a kit file needs that is not in the template, the house rules or the plan is decided here. Where this brief and Brandon's words differ, his words win; tell the lead.

Labels: HIS (Brandon's words, in quotation marks, with the date), STATED, MEASURED, UNKNOWN, PROPOSAL (Project Planner's, his to change).

## 1. What a kit is, and the rules of writing one

- The kit is what a new build chat with no memory of the planning builds from. It is `AGENTS.md` at the repo root, the folder `kit/`, `config/showcase.json`, and `references/approved/`.
- The template is `/home/user/workspace/studio-workflow/kit-template/` (commit f3d58b2 of the private repo BrandonChurch93/studio-workflow). Read its `README.md` first, then your files, then `/home/user/workspace/studio-workflow/HOUSE-RULES.md`, `PERPLEXITY-FACTS.md` and `shared/` (`openers.md`, `quality-bar.md`, `status.md`, `closing-blocks.md`).
- Keep the template's own sentences. Fill its slots. Delete a section or a line the template marks for another kind of project, except where section 4 of this brief says the film part applies. Do not restate a shared rule: point to it by file and rule number as the template does. STATED, `PERPLEXITY-FACTS.md`: `A kit should carry only what is specific to the project.`
- No `<FILL` may be left. `rg -n "<FILL" <your out folder>` prints nothing.
- A slot marked `<FILL (Brandon's words, with date): ...>` holds his words, quoted exactly, with the date and the time in Mountain Time as `PLAN.md` gives them. If he has not said it, the slot says so in plain words (`Not stated by Brandon.`) and, where section 3 names a PROPOSAL, gives the PROPOSAL labelled as one. Never fill such a slot with a guess.
- No limit that Brandon did not state. He has stated exactly one for this project: the quality clock, 36 hours. So: no hour box on a phase, no cap on rounds, no cap on QA passes, no cap on takes, no cap on agents. Where the template has a line for such a limit, delete the line, or write `none stated` where the template says to. The working numbers of section 6 are guards against a hang, not limits of his; each is written with the words `working value, PROPOSAL of Project Planner, the Builder may change it and logs why`.
- Quotation marks hold Brandon's words alone. Words of a page or a file stand in code marks. Every quote of his is copied from `PLAN.md` character for character, and is listed in your `QUOTES.tsv` (columns: your file, the quote, the `PLAN.md` line number at commit 5cf695e2). A reading of dictated words goes in square brackets after the quote, as `PLAN.md` does.
- The project's name is Dusk Knight, two words, in every file, the config, the page title and every exported file name (HOUSE-RULES, Project names). The repo's name is not the project's name. The interface kit (`references/kit/`, the painted interface parts) is never called the kit without the word interface: `kit/` alone is the build kit.
- Plain words, short sentences, no exclamation points, no em or en dashes in the text you add. Times in Mountain Time.
- The plan is large and stays where it is. The kit points to it; it does not copy it. A number of the game is never typed into a kit file: name the plan file and the setting.

## 2. Where things are

- The repo: https://github.com/BrandonChurch93/Top-Down-Rouge-Like-Game , branch `main`, PUBLIC (MEASURED Dec 2, 2026). Commit to read: `5cf695e2` (the plan as pushed at 12:10 PM MT, Dec 2, 2026).
- Read any file of the repo with `git -C /tmp/dk_integrate show 5cf695e2:<path>` and search with `git -C /tmp/dk_integrate grep -n <pattern> 5cf695e2 -- <paths>`. A list of every tracked path is `/tmp/dk_tree.txt`. Do not change `/tmp/dk_integrate` in any way: no checkout, add, commit, stash or read-tree there. Do not clone the repo (the disk has 1.4 GB free; the repo is 7.57 GiB).
- The record of Brandon's words and of what is settled: `PLAN.md` (1,200 lines; one section for each of his messages, each with `Settled by these words` and `Readings`; then `## Open, for Brandon` and `## Not decided here`).
- The game plan: `game-plan/README.md` is the door (the plan in brief, the table of files, what is still his to decide, the working picks). A ruling in `game-plan/LEAD-RULINGS.md` (LR1 to LR517, long rows whole in `game-plan/rulings/`) wins over a plan file; his words in `PLAN.md` win over both.
- The store release (stage 2, after the showcase): `game-plan/STORES.md`. What the showcase build must already carry for it: its section 4 (the store seams) and section 5 (the measurement on real phones). The pack pages: `game-plan/PACKS.md`.
- The sound list and the proposed ElevenLabs budget: `game-plan/SOUND.md` (being laid on Dec 2; point to it by path, quote no figure from it).
- The pictures: `references/SHEETS-PLAN.md`, `references/REFERENCE-PLAN.md`, `references/drafts/round-1` to `round-7`, the interface kit `references/kit/` (`KIT-PARTS.md`, `kit_parts.json`, `parts/`).
- The composed screens and their lists: `research/round7/compose/` (`README.md`, `SCHEMA.md`, `list/`, `layouts/`, `gallery/`, `look/<module>/RULES.md`, `STAND-INS.md`, `KNOWN-ITEMS.md` with 138 known items, `KNOWN.tsv`, the compose tool `dk/` with `dk/tests/check_text_real.py`).
- The balance model: `game-plan/model/`.
- Earlier tests, as records: `research/motion-test/` (PixiJS 8.23.0, the look in motion), `research/blender-test/` and `research/blender/AFTER-THE-TEST.md` (closed: the game is painted).
- Your own folder: `/home/user/workspace/dk_decisions/round7/<your task name>/`. Write the kit files under `out/` there with the repo's paths (`out/AGENTS.md`, `out/kit/01-BRIEF.md`, ...). Beside `out/`: `NOTES.md` (every slot you could not fill from his words or this brief, every choice you made yourself and why, every place the template did not fit a game) and `QUOTES.tsv`.

## 3. The slots that are Brandon's

| Slot | Value | Whose |
|---|---|---|
| Project name | Dusk Knight | HIS, Nov 28, 2026, between about 4:05 and 4:08 PM MT (`PLAN.md`, `## Name`; the three messages; the third is "Dusk Knight") |
| Kind | A game that also gets a showcase film. Write it as `game (also gets a showcase film)` | HIS, Nov 27, 2026 (`PLAN.md`, `## Where it runs and what Brandon receives`): "I want to be played in browser, but I'm also not opposed to turning it into a mobile application"; "This will still be a video showcase at the end where we showcasing the game."; "I'd want it to be on both android and Apple stores." |
| Repo and branch | The address above, `main` | The repo he gave |
| Quality clock | 36 hours | HIS, Dec 2, 2026, 10:48 AM MT: "We can go for 36 hours on the quality clock. And yes, I've given you my go on the kid days ago and starting this afternoon sounds fine" [kid = kit]. `quality.hours` 36; `CLOCK.json` `hours` 36, `pickedOn` `2026-12-02` |
| Final resolution | `Ask before final render` | Not stated by Brandon. House rule 8 asks it before the final render |
| Render host | Not stated by Brandon. Asked with the resolution, before the final render (house rules 8 and 9) | |
| ElevenLabs budget | No number stated. So 0: no call, not even a test (house rule 17), until he states one | HIS, Dec 2, 2026, 10:49 AM MT: "Yes, there will be an 11 labs budget on this that needs to be detailed in the plan" [11 labs = ElevenLabs] (the whole message is in `PLAN.md`, the section of 10:48 AM and 10:49 AM MT, Dec 2, 2026). The list and the proposed budget are `game-plan/SOUND.md`; the number is his to state and arrives as an addendum |
| Music | No file yet | HIS, Nov 27, 2026: "I can use royalty, free music" (find the section in `PLAN.md` and quote it from there). Supplied music is cleared (house rule 16) |
| Review stops | He has named none. Ground, HIS, Nov 27, 2026: "They'll probably need to be multiple review steps on this one where I actually played the game in the web browser and figure out what feels fun and what doesn't but the model itself should be able to do a lot of this testing also" (find it in `PLAN.md`). PROPOSAL of Project Planner, sent to him Dec 2, 2026, about 10:58 AM MT, not answered when the kit was written: three play reviews, section 5 below | PROPOSAL on his words |
| What is cut | He has named nothing | `PLAN.md`, `## Open, for Brandon` |
| What the first build holds | Reading of Project Planner, which he is asked to confirm: the whole game the plan describes. HIS, Dec 1, 2026, about 10:21 AM MT: "I think pretty much all the content we've come up with up to this point should probably be free and included." | PROPOSAL on his words |
| The bar | HIS, Nov 27, 2026, about 7:20 PM MT: "What I want to convey you as I'm not trying to cheap out on this game I actually wanna make a really good quality user experience if we can come up with something better than what our competitors did. I'm totally open to that but they're the baseline I don't wanna look at something and be like huh? Let's just do this to make it easier and simpler of a build." Also his first words under `## What is built` ("The graphics should look better, ...") and his words of about 5:42 PM MT, Nov 28, and of about 12:30 AM MT, Nov 30 (read both sections and quote what bears on the bar) | HIS |
| The look | Painted. HIS, Nov 27, 2026, about 10:15 PM MT: "Let's just go with the painted game. I think that's totally fine!" The look in motion he approved is read as ACE2 (`PLAN.md`, the end of the section of about 7:20 PM MT, Nov 27) | HIS, with a reading |
| Reference pictures first | HIS, Nov 27, 2026, about 7:20 PM MT: "I'm just firm that we have to get reference photos on the visuals before we approve them and that means the UI, the landscapes, the enemies, the cosmetics, the mounts, the weapons." | HIS |
| Multi-agent | STATED, `shared/openers.md`: `Mode line: every chat runs in Multi-agent.` He has stated no cap on agents, so the kit sets none. (Partner relayed more words of his on Nov 27; they are in the lead's record and not in `PLAN.md`, so the kit does not quote them.) | STATED |
| Stores | Stage 2, after the showcase and its film; not built in this build, but its seams and the pack pages are (section 4) | HIS, Dec 1, 2026 (`PLAN.md`, the five sections of that day) |

The pictures he approved are section 7.

## 4. What is built and what he receives (PROPOSAL where not his words)

What it is, in plain words: a painted top-down roguelite for the browser. A knight on a mount rides through hordes while his weapons fire on their own; the player steers. 8 lands of 10 levels. The plan in brief is `game-plan/README.md`, `## The plan in brief`; the kit points there.

Brandon receives at the end:

1. The game, playable in a browser at a public address that opens signed out (`live` mode). Portfolio button text for a game: `Play it` (HOUSE-RULES, Portfolio Live link).
2. The showcase film of the game, at the resolution he answers before the final render, named by house rules 12 to 15: `Dusk Knight - With Prompt - <Resolution>` and `Dusk Knight - Without Prompt - <Resolution>`.
3. The film's public review page, made new at the end from `review/` in the repo, opened signed out before it is reported.
4. The portfolio package: `Dusk Knight - Portfolio Looping Video - <Resolution>`, `Dusk Knight - Portfolio Screenshot - <Resolution>`, description, tags and the review page address, sent to the chat that keeps the portfolio with a copy to Partner.
5. For stage 2, built in this build and not shown in the showcase: the store seams (`game-plan/STORES.md` section 4), the pack pages switched off in the showcase and proven in a proof build that is not the showcase build (`game-plan/PACKS.md`; HIS, Dec 1, 2026, about 3:58 PM MT: "Let's go ahead and plan to add in those purchasable pages where users can actually buy packs so they're already built and ready again. We won't be including that in the showcase, but as soon as the showcase is approved, we need those there so we can start creating and adding that content"), the measurement page for real phones (`STORES.md` section 5), and, on the day the film is recorded, captures of real play at the stores' sizes (`STORES.md` section 9).

The film is not planned yet. He has given no track, no length, no cut list and no prompt text. So:

- Every film slot of the template (opening, shot by shot, timing, camera, the card, formats, the prompt opening) is filled with one plain statement: not stated by Brandon; settled with him by Project Planner in a film addendum (`kit/addenda/`) before Phase 6 records anything. The addendum carries at least the fields of the `SHOWCASE FILM` opener of `shared/openers.md` (cuts, prompt opener text, music file, final resolution, ElevenLabs budget) and the film's plan. The film is made in the same chat as the game; the chat's title changes with its stage as HOUSE-RULES says. Do not invent a length, a frame rate, a shot count or a hook time. Fold the film-only subsections of a file into one short section that says this, so that no slot is left and nothing is made up.
- What the build does for the film from the start, because it cannot be added late: the rules of the game run in a fixed step from seeded streams, with every input logged, so that a run can be played again exactly (`game-plan/BALANCE-feel.md`, `sim_step_hz` 60, LR86), and `capture` mode draws any frame of such a replay alone, with the interface, at the film's rate. Every film frame is computed from the game itself; nothing is a screen recording or the work of a video model.
- Skills the film uses when its time comes: `film-finish` (before any full render or delivery), `beat-sync` (when his track is supplied), `film-sound` (before any generated or mixed audio), `synthetic-query-typing` (the prompt opening of the With Prompt cut).

Not in this project (each from his words or the plan; quote and cite): no Blender route (closed Nov 27); no ads, energy, daily rewards or second currency in the showcase (`game-plan/README.md`); no purchase and no ad code in the showcase; the store release itself; the content of any pack (HIS, Dec 1: packs are brainstormed after version one is finished and the film approved); a port to a game engine (his decision, `PLAN.md`, `## The road to the stores`).

## 5. The phases, the units and the play reviews (PROPOSAL)

The template's seven phases are kept. Their content for this game:

| Phase | Name | What it builds | Brandon receives | Review stop |
|---|---|---|---|---|
| 0 | Ground truth | The template's steps. Also: the approved pictures checked by hash and shown; the clone made sparse (section 6); the stack pinned and measured with a crowd as heavy as the densest scene the plan allows (`game-plan/STORES.md` section 5; `game-plan/BALANCE.md`, the caps by device); the host of the live address chosen and proven signed out; the plan's numbers read into data by script, with the balance model's fixtures (`game-plan/model/`) as the first tests | The first status with the approved contact sheet, the test scene's still and the live address | no |
| 1 | The first playable run | One level of Borderland Keep end to end on stand-in art, with the real rules: steering, the weapons firing on their own, the spawn director, experience and the hand of three cards with Reroll, Banish, Hold and Skip, a chest, a boss, the results and gold; on the wide screen, the iPad and the upright phone; keyboard, touch and controller; automated riders that play it headless and print their numbers beside the model's | The live address, screenshots, and play review 1 | Play review 1. The build keeps working |
| 2 | Engine and blockout | The whole game end to end on stand-ins: every level, body, attack card, boss, lord, weapon, evolved form, fusion, relic, status, pickup, mutation and mount as data from the plan; every screen from the composed lists; saves, settings, lessons, Codex, Store, Upgrades; the store seams; the pack pages, switched off; every sound event firing with no file behind it. Real at blockout: the rules, the numbers, the timing, the layouts and the words. Every part registered as `stand-in` | The live address with stand-ins; the judged list | no |
| 3 | The look sample (quality team) | Borderland Keep, level 1, finished: the knight and the horse, the floor, the bodies of that level, the starting weapons and their effects, the marks, the HUD and the screens a first run meets. Why this unit: it holds what every land shares | The sample beside its approved pictures, a short clip, the live address | no |
| 4 | The remaining units (build team) | Land 1 whole first, then lands 2 to 8, the rider, the arsenal and the screens, in parallel by folder owner | Each unit's screenshots beside its pictures as it lands. When land 1 is whole, with its art, effects and sound: play review 2 | Play review 2. The build keeps working |
| 5 | The whole product | One whole game, no stand-in path left; sound finished as far as his budget and his music allow; the automated riders through all 80 levels beside the model; one visitor pass on wide screen, phone and tablet; the shipped size fits the host; the measurement on his phones asked for. Then the build freezes | The live address; play review 3 | Play review 3. Only the film waits |
| 6 | Quality finish and delivery | The template's steps. The film is recorded only after play review 3 is approved and the film addendum exists. The store-size captures on the same day | The films, the review page, the portfolio files, the addresses | no |

The three play reviews, as proposed to him (PROPOSAL of Project Planner, Dec 2, 2026, about 10:58 AM MT; not answered; his to accept or change; ground: his words of Nov 27 in section 3):

1. The first playable run, on stand-in art (end of Phase 1). He plays it in the browser and says what feels fun and what does not. The build does not wait.
2. The first finished land, with its art, effects and sound (in Phase 4). The build does not wait.
3. The whole game, before the showcase film is recorded (end of Phase 5). Only the film waits for his answer; everything else carries on.

A play review is delivered as the `REVIEW` block of `kit/shared/closing-blocks.md` with the live address and screenshots. At reviews 1 and 2 the block's last line says that the build keeps working. The approval lines the Builder looks for, exactly: `Play review 1 approved`, `Play review 2 approved`, `Play review 3 approved`. `Review` in `kit/PROGRESS.md` holds one state for each of the three. His notes at a review are logged in his words as severe faults (quality-bar rule 43) and worked.

The units (config `units`; each gets its own quality rounds, four fixed stills and one fixed clip):

| Id | What it covers | Built in | Pictures |
|---|---|---|---|
| `sample` | Borderland Keep, level 1, as above | Phase 3 | approved keys of section 7 that it shows |
| `land-1` to `land-8` | Each land whole: its floor and props, 10 regular enemies, 2 named elites, 3 giants, 6 bosses, its lord, its 10 levels. Names: Borderland Keep, Blackwood Weald, Blighted Mire, Scorched Wastes, Frostpeak Pass, Ashen Citadel, Gloaming Glade, Highdawn Terrace | Phase 4 | lands 1 to 6: approved (section 7); lands 7 and 8: working pictures |
| `rider` | The knight, the nine mounts, the six mutation lines of three stages, the armour looks and dyes | Phase 4 | approved and working |
| `arsenal` | The 18 weapons, their evolved forms, the 6 fusions, the 12 relics, pickups, statuses and every effect | Phase 4 | approved and working |
| `screens-run` | HUD, Level up, Chest, Evolve, Boss, Lessons, Pause, Results | Phase 4 | approved and working; the composed layouts |
| `screens-menus` | Title and Main, World map, Land view, Loadout, Stable, Upgrades, Store, Codex, Settings, Saves, Ending | Phase 4 | approved and working; the composed layouts |
| `game` | The whole game in use: where the method says `whole film` | Phase 5 | all |
| `film` | The showcase film | Phase 6 | set by the film addendum |

The pack pages are not a unit: they are not in the showcase. They are checked by the tests of `game-plan/PACKS.md` and by the interface review (R8) in the proof build.

### 5a. The fixed views of each unit

Each unit is judged on four fixed stills and one fixed clip. Copy the lines of this table as they stand into `kit/02-SUBJECT.md` and `kit/07-QUALITY-BAR.md`, so that the two agree word for word. All of it is a PROPOSAL of Project Planner. The Builder sets the seed, the level, the second and the window of every view in the phase that first builds the unit, writes them under the unit in `config/showcase.json`, commits the replay they come from, and does not move them after the unit's first round. Windows: the wide screen 1920x1080, the iPad 2048x1536, the upright phone 1179x2556, the sideways phone 2556x1179 (`game-plan/SCREENS-run.md`; the window rule LR515). No length in seconds is given for a clip, because Brandon stated none: the Builder picks it and logs it.

| Unit | Still 1 | Still 2 | Still 3 | Still 4 | Clip |
|---|---|---|---|---|---|
| `sample` | upright phone: level 1 of Borderland Keep with its crowd at its densest | wide screen: the level's last boss with its marks on the ground | iPad: the Level up hand over the field | upright phone: a chest opening | the opening of the level from a committed replay |
| `land-1` to `land-8` | upright phone: one of the land's levels with its crowd at its densest | wide screen: a boss fight of the land with its marks on the ground | iPad: the land's lord in a later phase | upright phone: a named elite, a chest dropping | a stretch of a committed replay of one of the land's middle levels |
| `rider` | wide screen: the knight on the first horse at a gallop in a crowd | iPad: the Stable with a mount shown | upright phone: a mutation at its third stage in play | wide screen: the drake in play in another land | a ride in which a mutation rises through its stages |
| `arsenal` | wide screen: several evolved weapons firing in a crowd | upright phone: a fusion firing | iPad: pickups and statuses in view | upright phone: one weapon at its first level against a few enemies | one weapon from its first level to its evolved form across a replay |
| `screens-run` | wide screen: the HUD in a boss fight | upright phone: Level up | iPad: Chest | sideways phone: Results | a chest opening into an evolution |
| `screens-menus` | wide screen: Main | upright phone: World map | iPad: Loadout | sideways phone: Store | from Main through the World map and the Land view into a level |
| `game` | upright phone: the first screen a new visitor sees | the first Level up of a new save | wide screen: the first boss | iPad: the Results of the first run | the first minutes of a new save from a committed replay |
| `film` | set by the film addendum | | | | |

## 6. How it is built (PROPOSAL; inner workings are the Builder's choice, logged)

Stack, as the working path that the planning measured, for the Builder to confirm in Phase 0 with its own numbers and to change with a logged reason if a measurement says so:

- TypeScript, Vite, PixiJS 8 on WebGL 2 (WebGPU where it starts), a test runner, a headless browser driver on the workspace's own browser, `ffmpeg`. MEASURED, Nov 27, 2026, by Project Planner on a cloud machine (`research/Top-Down Roguelike - Planning research.md`): PixiJS 8.23.0, 2,000 moving sprites, about 57 frames a second at 800x600 with software drawing; this says the toolchain works, not how a phone performs. The motion test he approved the look of was PixiJS 8.23.0 (`research/motion-test/README.md`). Phone performance is UNKNOWN until `game-plan/STORES.md` section 5 is run on his phones.
- The rules of the game are plain TypeScript with no drawing and no browser call (`src/sim/`): fixed step (`sim_step_hz`), seeded streams by name, every input logged. The same code runs headless for the automated riders and for the film's replays. STATED, `PLAN.md`, `## The road to the stores`: `Build the browser game with web technology, with the game logic kept separate from the drawing.`
- The numbers, cards, levels and words are data made from the plan by scripts under `pipeline/`, never typed by hand, each with the plan file and line it came from; a test fails when the plan and the data differ.
- The screens are drawn from the composed lists (`research/round7/compose/list/`, `layouts/`, `SCHEMA.md`) with the painted interface kit parts and the window rule (LR515); every word a player reads is set by code from `game-plan/GAME-PLAN-text.md` in the real typefaces (the working pick of the plan: every word is Vollkorn, Bold or Medium by its use, with Noto Sans only for a character Vollkorn lacks; LR232 as amended by LR487, point 6; `PLAN.md`, `## Open, for Brandon`, the typeface; still Brandon's to choose). No picture's painted lettering ships.
- Nothing is loaded from another site at run time; the game works from its own files (the store shell needs it; `STORES.md` section 4).
- Not used: a port to another engine; a video model for any shipped frame; anything under a GPL or AGPL licence in what ships.

Folders (the template's names, with three added; say in `AGENTS.md`, Supporting agents, that the owners differ from quality-bar rule 47 in this way):

```
config/showcase.json   every number, id, name and path the kit sets
src/core/              renderer, seeded random, time, post            (quality team: look settings)
src/sim/               the rules: fixed step, seeded, headless        (build team)
src/data/              numbers, cards, levels, words, made by pipeline/ from game-plan/ (build team)
src/world/<group>/     how things look: floors, bodies, effects, marks, light (quality team)
src/scenes/<unit>/     what a unit stages: a land's levels, the fixed test views (build team)
src/ui/  src/app/      screens from the composed lists, state, saves, the doorways for a phone and for saving (build team)
src/film/  src/capture/  replays, the film's timeline, the frame interface (build team)
bots/                  the automated riders and their runs            (build team)
pipeline/              build-time scripts: plan to data, atlases, sound ledger
assets-src/<part>/     sources and recipes of built art               (quality team)
public/                what ships
audio/  cut/           music, sound, the film's music map and cut list (build team)
tools/  references/  deliver/  out/  review/  kit/shared/   as the template
```

How the painted art is made (for `kit/03-METHOD.md`; the plan owns the detail):

- Every body, floor, weapon, effect and screen part is painted, from the approved pictures and the working pictures of its sheet, by image generation with those pictures passed in as references. A part's sheet and tile ids are in `references/SHEETS-PLAN.md` and the round folders.
- How a body moves: `game-plan/ENEMIES-animation.md` (painted key poses, pose to pose, the layers by body class, what code drives), the attack cards for the times, the attack strips `AT1` to `AT92` as pose references only.
- The interface: the painted interface kit parts (`references/kit/`), sliced as LR479 says; what is still a stand-in on the screens is `research/round7/compose/STAND-INS.md`; the 138 known items are cured while a screen is built (`KNOWN-ITEMS.md`).
- A thing the plan names that has no picture is drawn first as a reference and shown to Brandon in a status before it is built into the game (his words on reference pictures, section 3); the skill is `reference-derby`. The build does not wait for his answer; his answer is logged when it comes.
- Named fallbacks are the writer's to propose from the plan (for example: a body whose layered parts do not hold is shipped as whole painted keys with squash and tilt by code, which the plan already allows for small bodies).

Working numbers (each a guard against a hang, written with the words `working value, PROPOSAL of Project Planner, the Builder may change it and logs why`; none is a limit of Brandon's):

| Slot | Working value |
|---|---|
| Tries for something repeated that the kit does not cover; the fallback chain's try limit; fix attempts on a machine check; retries of a failing tool call | 3 |
| Overrun factor of a long job | 2 |
| An agent's time limit before it returns what it has | 90 minutes |
| A build agent's push of work and looks to its own branch | at least every 30 minutes |
| Status rhythm | no longer than 90 minutes apart while work runs, no closer than 20, plus one at every finished unit, round end and phase gate |
| Agents at once | no cap (section 3, Multi-agent); the Builder records in Phase 0 how many the workspace runs well |
| Render processes on one machine | measured in Phase 0 |
| Largest committed file | under 50 MB. STATED, `PERPLEXITY-FACTS.md`: GitHub warns above 50 MiB and blocks above 100 MiB |
| Takes of a generated picture or sound, tuning looks, study sources, rounds, QA passes, gauntlet passes | none stated: no cap. A loop ends by quality-bar rules 16 and 17, by the quality clock, or, for sound, by his ElevenLabs budget |

Carried measurements (for `AGENTS.md`, The workspace; each with its date and label):

- MEASURED, Dec 2, 2026, by Project Planner: the repo holds 52,277 tracked files at commit 5cf695e2 and about 7.6 GiB (references about 5.4, research about 2.2). A full checkout does not fit beside the work on a cloud machine of 25 GB. Clone with `git clone --filter=blob:none --sparse` and check out only the folders a task needs; give every agent the same instruction. A reviewer agent gets files, never the repo.
- MEASURED, Dec 2, 2026: the repo is public, has no site of its own and no deploy status on its commits. No host is linked. The host of the live address is the Builder's to choose and prove in Phase 0 (a static site that opens signed out); if the host needs Brandon's hand, that is one question to him and one line to Partner (house rules 22 and 23) and never holds the build.
- MEASURED, Nov 27, 2026: the PixiJS numbers above. MEASURED, Nov 27, 2026: a small browser game was wrapped with Capacitor 8.6.3 and a signed store bundle built on a cloud machine (`PLAN.md`, `## The road to the stores`); a record for stage 2 only.
- STATED, `PERPLEXITY-FACTS.md`: cloud machines have no graphics card; a model cannot hear a mix; GitHub sign-in can drop, so `kit/shared/` carries a copy of the shared rules from the start.
- The reference chat still lands interface kit parts in this repo on `main` (`references/kit/`, `references/drafts/round-7/`). So fetch and merge before every push, and never edit `references/`.
- The Builder does not edit the planning record: `PLAN.md`, `game-plan/`, `references/`, `research/`, `prompts/`. One narrowing (ruling KIT-2): the Builder adds its own working pictures as new files under `references/working/` and `references/items/` only (the template's folders, never critic targets), each with its recipe beside it, and never changes, moves or removes a file the planning laid anywhere under `references/`. `references/approved/` and `MANIFEST.sha256` change only by an addendum from Project Planner after Brandon approves a picture in the build chat; the Builder logs his words and the date in `kit/PROGRESS.md` and asks for the addendum. A fault or a gap it finds in the plan is decided, logged under `Decisions made by the Builder`, and built; the plan's own rule is that every number is a setting with a start value, judged at a play review (`game-plan/README.md`, Reading the files).

Capabilities the kit depends on (stop condition 4): a browser with WebGL 2 on the build machine; image generation that takes pictures as input; a headless browser that can draw a frame on request; a push to the repo.

Sound in the kit:

- The budget line everywhere: as section 3. Config key `sound.elevenLabsCredits`, value 0, with a note that only Brandon's stated number changes it.
- The game's sound is planned whole in `game-plan/SOUND.md`: every sound, what it should sound like, the order of spending, the gate. From Phase 2 on every sound event fires in code and is counted, with no file behind it until a file exists. The ledger is under `Sound` in `kit/PROGRESS.md`. The skill `film-sound` is loaded before any generated or mixed audio.
- Music: his to supply; none yet. The Builder asks once, in a status, which files he will supply, and carries on.
- Sound never holds a gate. A model cannot hear: lengths, loudness and peaks are measured, the feel is UNKNOWN until he listens.

The quality scale: quality-bar rule 28 puts the comparison pictures in `anchors/` of `studio-workflow`. MEASURED, Dec 2, 2026: that repo at commit f3d58b2 has no `anchors/` folder. So `kit/07-QUALITY-BAR.md` says what is missing, has the Builder ask Partner for the sets in one line at Phase 0, and until they arrive uses rule 35 and Brandon's eye as rule 37 says. The project's own bar is his words (section 3) and the approved pictures. The two games he named, Vampire Survivors and Survivor.io, are the baseline in his words; pictures of them are study references only, never shipped and never committed.

## 7. The approved pictures

`references/approved/` is filled by the lead from the list a helper compiles (`approved_set_compiler`). The rule, so that every file agrees:

- Approved: a picture his words name by its id as his pick or favourite, or a group of pictures his words say look good, great or right, each with the quote and the date from `PLAN.md`. Examples of what the list will hold: the knight KN1-1; the mounts he picked on Nov 28 and the drake MO14-2; the enemies EN1 to EN27 and the lands LA1 to LA6 of Round 3; LA7 and LA8; the HUD UI2-1; the Level up screen UI3-1; the interface kit UI17-1; the world map UI12-1; the app icon UI9-4; the effects and mutations of Round 4. The exact list is `/home/user/workspace/dk_decisions/round7/approved_set_compiler/APPROVED.tsv` when that helper has finished; until then write `keys` as the lead's list and name no file.
- Working: every picture of Rounds 5, 6 and 7 (the plan drawn, the fixes, the composed screens, the interface kit painted again) and everything of Rounds 1 to 4 that he did not name. They were drawn from his picks, under his words of Nov 29 and Nov 30 that the lead's recommendations stand, and he has not seen them one by one. They are what a part is built from, they are shown to him in statuses and at the play reviews, and they are not critic targets until he approves them (template, `06-ASSETS.md`). Where a working picture and an approved picture of the same thing differ in look, the approved one wins.
- Settled differences are his alone. From his words (quote each with its date from `PLAN.md`): the title word painted on some pictures is the old placeholder and the game's title is DUSK KNIGHT, set by code; on the phone the boss's health bar is centred in the open space or uses all of it; the main menu changes he listed on Nov 28; the danger marks filled as he described; which attacks get a mark on the ground (Nov 30, about 2:15 PM MT); Achievements, not Deeds.
- Rejected directions, in his words with dates: the Blender knight; the Round 3 effects ("lackluster"); the Round 3 world map; mutations that all sit at the feet; the two first names; the menu he asked to regenerate; LA9 not taken.

## 8. Who writes what

| Helper | Files |
|---|---|
| `kit_rules_writer` | `AGENTS.md`, `kit/00-README.md`, `kit/10-KICKOFF.md`, `kit/PROGRESS.md`, `kit/CLOCK.json`, `kit/addenda/README.md`, `config/showcase.json` |
| `kit_subject_writer` | `kit/01-BRIEF.md`, `kit/02-SUBJECT.md` |
| `kit_look_writer` | `kit/04-LOOK.md`, `kit/06-ASSETS.md` |
| `kit_method_writer` | `kit/03-METHOD.md`, `kit/05-ARCHITECTURE.md` |
| `kit_order_writer` | `kit/07-QUALITY-BAR.md`, `kit/08-BUILD-ORDER.md`, `kit/09-QA-GAUNTLET.md` |
| `kit_checker` | checks every file when it lands; writes no kit file |
| `approved_set_compiler` | the list of approved pictures, the manifest, the contact sheet |

Shared words, so that the files agree: the unit ids and the phase names of section 5; the folder names of section 6; the config file `config/showcase.json` with at least `name`, `slug` (`dusk-knight`), `seed`, `repo` (`url`, `branch`, `maxFileMb`), `units`, `keys`, `export` (`files`), `quality` (`aim` 9, `minimum` 7, `hours` 36), `sound` (`elevenLabsCredits` 0), `film` (every value null until the film addendum), `formats`, `settled`; the helper commands of the template's `05-ARCHITECTURE.md` with these added: `data` (plan to data, with its test), `bots` (the automated riders), `replay` (play a logged run again and prove it equal), `probe` (the measurement page for real phones), `packs` (the proof build with the pack pages on). The opening prompt and the limits table of `kit/10-KICKOFF.md` use the values of section 3 exactly.

When you finish: mail the lead (`/root`) with the paths of your files, the count of slots you filled, the count left that you could not fill and why, and the choices you made. Mail early if a slot cannot be filled from this brief; do not guess and do not wait. Another helper then checks every file against the template, the house rules and `PLAN.md`.

## 9. The opening prompt (for `kit/10-KICKOFF.md`, as it stands)

```
BUILD MODE
Project: Dusk Knight
Mode: Multi-agent
Repo: https://github.com/BrandonChurch93/Top-Down-Rouge-Like-Game (branch main)
Kit path: AGENTS.md and kit/
Final resolution: Ask before final render
Render host: Cloud (the host of the film's final render is asked with the resolution)
Music file: None
ElevenLabs budget: 0 (no calls)
Quality clock: 36 hours
Review stops: Play review 1, the first playable run. Play review 2, the first finished land. Play review 3, the whole game, before the showcase film is recorded. The build keeps working at 1 and 2. Only the film waits at 3.
Notes: Read AGENTS.md, then kit/00-README.md, then the kit in its order. ElevenLabs stays at 0 until Brandon states a number in this chat; the list of sounds and the proposed budget are game-plan/SOUND.md. The three play reviews are Project Planner's proposal on Brandon's words of Nov 27, 2026; he may change them in this chat.
```

For the other slots of `kit/10-KICKOFF.md`:

- What was approved and when: his go on the kit ("And yes, I've given you my go on the kid days ago and starting this afternoon sounds fine" [kid = kit], Dec 2, 2026, 10:48 AM MT), the picks of section 7, the quality clock of 36 hours. What the build makes: section 4. Where it stops for him: nowhere for plays 1 and 2; the film waits at play review 3.
- Before you start: GitHub connected in Computer. Attach: nothing (the pictures are in the repo).
- What you will see, in order: one line for each phase of section 5 with what he receives.
- The review stop: the three play reviews, what each shows and what to check (does it feel fun; what does not; anything that looks wrong), the prompts for notes and the three approval lines.
- Anything the template's kickoff says about a film: the film addendum of section 4.
