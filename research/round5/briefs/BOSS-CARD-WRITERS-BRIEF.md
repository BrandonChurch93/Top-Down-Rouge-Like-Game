# Brief for the boss and giant body-card writers

Kept for the record: this brief as Project Planner sent it to the helpers on Nov 28, 2026, with paths changed to this repo's. It is not an instruction for a build, and where a later ruling in `game-plan/LEAD-RULINGS.md` differs, the ruling is right.

Written by Project Planner (the team lead), Nov 28, 2026, about 6:25 PM Mountain Time.

## The job in one paragraph

Dusk Knight is a top-down roguelite in the family of Vampire Survivors and Survivor.io: a knight on a mount, crowds of enemies, timed levels, and boss fights inside a ring. It is being planned, not built. The owner, Brandon Church, said the enemy attacks and their animation have not been defined and must be, so the build agent is not guessing. A first draft gave the 48 bosses six shared role kits, so a hydra and a crossbow captain had the same poses. You write the body cards that fix this: how each body in your lands does each attack, pose by pose, and one signature per boss that changes how the rider fights it.

## Read first, in this order

All paths are from the repo's root.

1. `game-plan/SPINE.md`: the shared decisions. Do not contradict it.
2. `PLAN.md`, under the headings Brandon's words of about 5:20 PM MT, Nov 28, 2026 and Brandon's words of about 5:42 PM MT, Nov 28, 2026: his words. Quote him only from `PLAN.md`, exactly, with the date.
3. `game-plan/LEAD-RULINGS.md`: all of it. Rulings LR1 to LR4, LR29 to LR34, LR39 and LR44 bind your cards.
4. `game-plan/BOSS-CARD-FORMAT.md`: the format. It is binding.
5. `game-plan/ENEMIES-bosses.md`: the fight rules, the six role kits (they own the numbers), the giants, and for each land its six bosses, three giants, arena wall and helpers. the boss designer owns this file and is changing it now for the new rulings. Do not edit it. Take names from it exactly.
6. `game-plan/ENEMIES-behaviours.md`: the regular attack cards and the giant rows. Giants inherit from these.
7. `game-plan/ENEMIES-rosters.md`: your lands' regular enemies, so helpers and the land's look are right.
8. `research/round5/DECISIONS-bosses-rosters.md`: the audit that found the gap, with the table headed Weakest five.
9. The pictures. Round 3 pictures of lands 1 to 6 are in `references/drafts/round-3/`; the two new lands are `references/drafts/round-4/Rouge lite Game - Round 4 LA7 - 1672x1033.jpg` and `references/drafts/round-4/Rouge lite Game - Round 4 LA8 - 1672x1033.jpg`. Look at the drawn picture before you describe a drawn body, and write what you see as MEASURED. A body with no picture is written as to be drawn, fully enough that a painter could draw it from your card alone.

## What to write

- One file per land, named as the format says, in `game-plan/boss-cards/`.
- Six boss cards in role order, then three giant cards, then the table of pictures the land still needs, then decision records.
- Do not restate which level a boss is on. Write: stronger form (levels as the bosses file's table sets).

## The bar

- His words, Nov 28, 2026: "I wasn't looking to take the easy way out, but I was looking to build something really awesome that's a great user experience in his great visually." So: no pose list copied from one body to another. A second boss of the same role in another land must do the same kit attack in a way that only its body could.
- Every pose is something a painter can draw and a player can read at phone size: say what the body, the weapon and the eyes do. The tell must be readable from the silhouette alone, with the mark as the second signal.
- Every signature passes the test in the format. If the one in the bosses file fails it, rewrite it and say so in your report.
- Research before you decide. Where a card makes a choice the kit did not, look at how the two games (and Halls of Torment, Hades or Brotato where they are the better example) show that kind of attack, and cite only pages you opened in this job. If you cannot source it, mark it UNKNOWN. Record the choice as a decision record: what Vampire Survivors does, what Survivor.io does, what Dusk Knight does, why it is better for the player.
- Fair play: no damage without a mark for its full warning time; no instant kills; tells never shorten; gaps the rider can reach (LR29).
- Style: plain words; short sentences; flat bullets and tables; no em or en dashes; no exclamation marks; no italics; no emojis; quotation marks only for Brandon's exact words with the date.

## Working with the others

- the boss designer writes `LA1-borderland-keep.md` as the model. When it exists, read it and match its depth. Do not wait for it to start.
- If a body cannot do a kit attack as the kit states it (a number, a mark shape), write the change in the Overrides column with the setting name and the new value, and tell the boss designer by message so the kit and the card stay in step.
- The other writers: the lands 2 and 3 card writer (LA2, LA3), the land 4 card writer (LA4), the lands 5 and 6 card writer (LA5, LA6), the lands 7 and 8 card writer (LA7, LA8). No two bosses in the game may share a signature: if yours is close to something another land is likely to have, ask that writer.
- Do not edit any file but your own. Do not touch the rest of the repo (read only).

## Before you report

From the repo's root, run on each of your files:

```
python3 research/round5/audit-scripts/style_check.py game-plan/boss-cards/<file>
python3 research/round5/audit-scripts/verify_quotes.py game-plan/boss-cards/<file>
```

Fix what they find. Then send Project Planner one message (your final answer is not seen otherwise): the files, the count of cards, every override, every signature you rewrote and why, the pictures needed, and what is UNKNOWN.
