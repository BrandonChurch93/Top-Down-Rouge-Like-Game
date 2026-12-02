# Task of the sound plan writer

You own the plan file. Read `BRIEF.md` in this folder first, then `READER-SHEET.md` (what the readers send you).

## Who sends you what

Nine readers each mail you the path of an `events.tsv`, a `NOTES.md` and a `COUNTS.txt` in their own folders under `/home/user/workspace/dk_decisions/round7/`:

| Task name | Reads | Groups |
|---|---|---|
| `weapon_sound_reader` | `GAME-PLAN-catalogue.md`, `BALANCE-weapons.md` | `W` |
| `rider_sound_reader` | `GAME-PLAN-systems.md`, `GAME-PLAN-exact-rules.md`, `BALANCE-feel.md`, `BALANCE-build.md`, `SPINE.md` | `M`, `X`, `P`, `R` |
| `enemy_sound_reader` | `ENEMIES-rosters.md`, `ENEMIES-behaviours.md`, `ENEMIES-animation.md` | `E` |
| `elite_boss_sound_reader` | `ENEMIES-elites.md`, `ENEMIES-bosses.md` | `L`, `B` |
| `lord_sound_reader` | `ENEMIES-lords.md`, `BOSS-CARD-FORMAT.md`, `boss-cards/` | `D` |
| `land_sound_reader` | the eight lands across the plan | `A`, `S` in a run |
| `run_screen_sound_reader` | `SCREENS-run.md` | `U`, `R` in a run |
| `menu_sound_reader` | `SCREENS-menus.md`, `GAME-PLAN-settings.md`, `GAME-PLAN-text.md` | `U`, `S` outside a run |
| `store_sound_reader` | the store plan's `STORES.md` and `PACKS.md` | `U` |

`sound_practice_researcher` mails you `PRACTICE.md`: the ElevenLabs facts read today from its own pages, what the competitors do, and the craft rules for phone games.

Do not wait idle. Until the sheets come, read the Nov 27 list and write the parts that do not depend on them: the file's frame, the rules, the budget script.

## What you make, in `/home/user/workspace/dk_decisions/round7/sound_plan_writer/`

1. `cues.tsv`: one row for each sound that is made (each take that is generated is counted, a cue with 3 takes says 3). Columns: `id` (the group letter and three digits, for example `U001`), `group`, `name`, `plays_when`, `sounds_like` (the exact text given to the generator), `length_s`, `loop`, `takes`, `tier`, `check` (what a model can test without hearing: length, peak, silence at the ends, the join of a loop), `from_rows` (reader and row numbers), `old_cue`.
2. `coverage.tsv`: one row for every thing in the plan that makes sound (every key the readers list, every name in a `members` cell) with the cue IDs it uses. A thing with no cue is a fault.
3. `rates.json`: the rate facts the budget uses, each with its page and the date it was read, from `PRACTICE.md`.
4. `budget.py` and `BUDGET.txt`: the budget computed from `cues.tsv` and `rates.json`. Nothing in the budget is typed by hand.
5. `counts.py` and `COUNTS.txt`: cues and takes by group and tier; things covered by group.
6. `SOUND.md`: the plan file. The lead lays it at `game-plan/SOUND.md`.
7. `NOTES.md`: what you merged, what you dropped and why, and your questions for the lead, each with your recommendation.

## `SOUND.md`, in this order

1. What this file is, in five lines, and the date. It replaces `research/round2/sound_asset_list.md` as the plan's sound list.
2. His words (from `BRIEF.md`, with dates), house rule 17, and what is still his: the number, and whether the music is generated or supplied.
3. For Brandon, one screen long: how many sounds by group, the proposed number, what it buys, what a lower number cuts, what he is asked.
4. The character of the game's sound, and what the competitors do, with the pages (short; the detail stays in `PRACTICE.md`).
5. How sound is made and played: the source, takes and variation, families, how many sounds play at once and which wins, loudness, music and how it changes (land, boss, lord, death, menu), the settings the plan already has, phones (the silent switch, an ad that plays, the app in the background), and the rule that nothing a player needs is in sound alone. Each rule with its place in the plan, or marked PROPOSAL.
6. The list, one table for each group: ID, name, when it plays, what it sounds like, length, loop or one-shot, takes, tier. Every row a PROPOSAL of Project Planner unless the plan already had it.
7. The music list, track by track.
8. The map: for each part of the plan, what uses which sound. It may point to `coverage.tsv` for the long lists (the lead lays that file beside the plan file's records) and show the families in full.
9. The proposed budget: the rate facts (STATED, with page and date), the arithmetic (MEASURED: computed by `budget.py`), a reserve for second takes and the reason for its size, the music line both ways, one proposed number, and the same number for `must` alone and for `must` and `should`. Say plainly what is UNKNOWN until the first authorized call is measured on his account, and propose that the first paid call is measured and the arithmetic run again before the second.
10. How the credits are spent: the gate and the order below, a ledger for every call, credits used in every status, and when Brandon listens (the build cannot hear).
11. What is cut, if anything, and what is still his.

Write it for Brandon: plain words, short sentences, no jargon without a gloss. He reads section 3 first and may read nothing else, so it must stand alone. Follow the rules of writing in `BRIEF.md`. Put no limit in the file that he did not state: a number of yours is a PROPOSAL and says so.

## Brandon's rules for ElevenLabs credits (STATED: his film-sound skill; copy the sense, cite it as his film-sound skill)

```
Spend zero ElevenLabs credits (not even a test) until the user gives this project a direct numeric budget (for example, "Sound effects cap: 8000").

1. Verify a numeric credit budget the user gave for this project. A cap written in a kit or config counts only if it is stated as the user's own number. A number passed on by Partner in the user's name counts. If 0, missing or unclear, make zero ElevenLabs calls and ask.
2. Keep a per-call ledger in the progress log (call, item, cost, running total), updated before the next call. Never judge budget from the shared account balance.
3. Make one take of every required item before any retake. Never regenerate the same audio repeatedly.
4. Report credits used out of the budget in every status message.
5. If the next call would exceed the cap or quota runs out, stop paid calls, keep the best takes, and report what is missing. Never use an unapproved substitute without asking.

Sound-Effect Order: Generate sound effects in priority order so a cap cuts the least critical items first:
1. One take of every ambient bed.
2. One take of every key event sound.
3. One take of every life or secondary sound.
4. Second takes of failed items only after the full first pass, within the remaining cap.

A model cannot hear. Mark every claim about how a mix sounds as `UNKNOWN` until the user listens, and attach a short audio clip or low-resolution preview video to judge.
```

Also STATED by Brandon (`/home/user/workspace/studio-workflow/PERPLEXITY-FACTS.md`, line 40): `ElevenLabs credits are shared across the whole account. One build used about a month of credits by regenerating audio.` The budget and the procedure must make that impossible here.

## Thinking that is yours to do

- Merge: the same moment listed by two readers is one cue. A sound that can serve several moments without a player noticing is one cue; a sound that carries meaning (a boss warning, hurt, level up, a failed save, a purchase) is never shared with a different meaning.
- Count honestly. The smallest set that gives every moment a fitting sound and never sounds repeated is the right set. Do not pad, and do not thin it to make the number small: he asked for everything a high-quality mobile game has.
- Where the readers disagree with a decision of the lead, weigh it and say what you did.

## Mails

To `/root`, short, when: (a) the frame, the rules and the budget script are ready; (b) the merged draft is ready; (c) you are blocked. Each with paths and counts made by script. The lead and a checker read your files before anything goes to Brandon.
