# Sound list and budget: brief for the sound team

Written by the lead (Project Planner, `/root`), Dec 2, 2026. Read it whole before you start.

## The project

Dusk Knight is a top-down horde-survival roguelite for phones: a knight on a mount, weapons that fire by themselves, hordes of enemies, level-up cards, chests, bosses and eight lords in eight lands. It is played first in a browser and later released on the Apple and Google stores. It is planned for Brandon Church. He named the competitors that set the baseline: Vampire Survivors and Survivor.io.

## Why this work exists: his words

Quotation marks hold Brandon's words alone, copied whole. Words of a page or a file stand in code marks.

At 10:49 AM MT, Dec 2, 2026 (dictated):

"Yes, there will be an 11 labs budget on this that needs to be detailed in the plan the UI interactions, the actual sound of the game and various other things need to be accounted for enemies, attacks, affects, I mean really pretty much everything that a typical high-quality mobile game would have in it sound wise needs to be accounted for ours as well sorry I didn't make that clear. You need to analyze everything that we have here in the plan and put together a list of all the different sounds that will make and what those sound should sound like and propose a budget."

[11 labs = ElevenLabs; affects = effects]

On Nov 27, 2026, about the same subject:

"You're 11 lab credits is very generous. I'm not opposed to it but we need to have everything documented upfront so we can be sure that we're not wasting credits and getting the actual assets that we need."

"I can use royalty, free music"

His bar, Nov 28, 2026:

"Make sure if you have to make a decision you really think about it. You do research and do what our competitors do. I think I explained the bar last time that I wasn't looking to take the easy way out, but I was looking to build something really awesome that's a great user experience in his great visually."

And Nov 30, 2026: "Remember the easiest fastest option isn't always the best. We really need to think what's going to give the user the funnest best experience and the highest quality."

## What the team makes

One plan file, `game-plan/SOUND.md`, that holds:

1. Every sound the game makes, each with where it plays and what it should sound like.
2. A map that shows every thing in the plan that makes sound (every screen and control, every weapon, every enemy, every boss and lord, every pickup and reward) and which sound it uses, so that nothing is left out.
3. The rules of how sound is made and played (takes, variation, how many at once, loudness, music, settings).
4. A proposed ElevenLabs credit budget with its arithmetic, and the order in which it is spent.

No ElevenLabs call is made by anyone on this team. No credit is spent. House rule 17: `No ElevenLabs credits are spent on a project until Brandon has given that project a direct budget. No budget means no calls, not even tests.`

## Where things are

- The plan, read only: `/tmp/lead_cite/tree/` (`PLAN.md` and `game-plan/`). It is a trial copy of the plan as it is pushed today. Never edit it.
- The store plan's closed copies, read only: `/home/user/workspace/dk_decisions/round7/store_plan_writer/STORES.md` and `PACKS.md`.
- The older sound list, Nov 27, 193 cues, written before the two new lands and the store: `/tmp/dk_integrate/research/round2/sound_asset_list.md`. The research under it: `/tmp/dk_integrate/research/systems/sound_plan_researcher.md`. Reuse what still holds. Its split (144 free-library cues, 49 paid) does not stand: see the lead's decisions below.
- The plan's own line on sound: `game-plan/GAME-PLAN-systems.md`, section 13.
- Your folder: `/home/user/workspace/dk_decisions/round7/<your task name>/`. Write only there.
- The house rules, read only: `/home/user/workspace/studio-workflow/HOUSE-RULES.md` (rules 16 and 17 are about music and sound).

## The lead's decisions (each a PROPOSAL of Project Planner; say so if you have a reason against one)

1. One source. Every sound effect and every ambience bed is generated with ElevenLabs sound effects under the one budget. Reasons: one source gives one character across the game; the builder is a model and cannot hear, so a sound made from a written description is more dependable than a sample picked from a library unheard; the rights are one licence instead of a record for every file. A free-library sound is a fallback only, and only with Brandon's yes.
2. Music is listed track by track (where it plays, mood, tempo, instruments, length, loop) and priced two ways: generated with ElevenLabs inside the budget, or supplied by Brandon at zero credits. The budget shows music as its own line so that he can strike it.
3. Families for the horde. Hundreds of bodies are on screen at once; a sound for every body would be noise. Regular enemies share family sounds (by what the body is made of and how it attacks). Elites' signature attacks, bosses and lords get sounds of their own. Every enemy is still named in the map, with the family sound it uses.
4. Variation. A sound heard many times a second gets up to 3 different takes, and the code also varies pitch and loudness a little on every play. A rare sound gets 1 take.
5. No spoken words unless the plan has them. Grunts, roars and cries are sound effects. If your files hold a line that is meant to be spoken aloud, report it; do not add one.
6. Nothing a player needs is in sound alone (the plan, `GAME-PLAN-systems.md` section 13). Keep it.
7. Three tiers: `must` (the game reads wrong without it, or it is heard all the time), `should` (a high-quality mobile game has it), `could` (polish). The budget covers all three. Credits are spent in the order must, should, could, so a lower number cuts `could` first.
8. The order of spending follows Brandon's film-sound skill: one take of every ambience bed, one take of every key event, one take of every secondary sound, and second takes of failed sounds only after the whole first pass.

## How to write a sound's description (column `sounds_like`)

One or two sentences in plain, concrete words: the source and its material (iron, leather, wood, stone, bone, parchment, coin), the motion, the pitch and brightness, the space (dry and close, or a hall), and how it ends. Then what to leave out, for example `No voice, no music.` No game names in it: a generator does not know them. No brand names. Give the length in its own column, not in the sentence.

The game's character, as far as the plan gives it: a grounded knight in a dark, painted fantasy world at dusk; the interface is made of parchment, iron, wood, wax, chain and red cloth. Sounds are physical and medieval, not electronic. Magic of the six elements is made from natural sources (fire, ice, storm and so on), not from synthesizers.

## Rules of writing, for sheets, notes and mails

- Label every claim: MEASURED (you ran it or counted it by script), STATED (a page or a file says it; name it), UNKNOWN, PROPOSAL (yours), HIS (Brandon's words).
- Quotation marks hold Brandon's words alone. A page's or a file's words stand in code marks.
- ASCII only. No em dash, no en dash. No double quotes except around his words.
- Never write a count without the count in hand: make every count by script and keep the script.
- Times in Mountain Time, read from the clock in the same command: `TZ=America/Boise date '+%-I:%M %p'`. The machine clock is UTC.
- Bound every print (`head -c`, `cut -c`). Never print a whole large file.
- A plan fact needs its place: the file and the heading, key or line.
- A web fact needs its page: the URL, and the date you read it. Fetch the page; do not trust memory.

## Reporting

One short mail to `/root` when your work is done, and the same mail to `/root/sound_plan_writer`: the paths of your files, your counts (by script), and your open questions, each with your recommendation. If you are not done 45 minutes after you start, mail what you have with what is missing, keep going, and mail again when complete. A first complete sheet beats a perfect late one: Brandon is waiting on this today.
