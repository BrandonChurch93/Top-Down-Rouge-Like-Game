#!/usr/bin/env python3
"""Writes out/kit/10-KICKOFF.md. The opening prompt is cut out of the brief, section 9, so that it is equal character for character."""
import re, pathlib
here = pathlib.Path(__file__).parent
brief = pathlib.Path('/home/user/workspace/dk_decisions/round7/lead/kit/KIT-BRIEF.md').read_text()
sec9 = brief[brief.index('## 9. The opening prompt'):]
m = re.search(r"```\n(BUILD MODE\n.*?)\n```", sec9, re.S)
opener = m.group(1)
assert opener.startswith('BUILD MODE\nProject: Dusk Knight\n') and opener.count('\n') == 11
REPO = 'https://github.com/BrandonChurch93/Top-Down-Rouge-Like-Game'
assert REPO in opener
# Ruling KIT-15, points I and P: two lines of the brief's prompt change.
OLD_HOST = "Render host: Cloud (the host of the film's final render is asked with the resolution)"
NEW_HOST = "Render host: Cloud (not a choice of host: the host of the film's final render is asked with the resolution)"
assert opener.count(OLD_HOST) == 1
opener = opener.replace(OLD_HOST, NEW_HOST)
lines = opener.split('\n')
assert lines[-1].startswith('Notes: Read AGENTS.md')
lines[-1] = "Notes: Read AGENTS.md, then kit/00-README.md, then the kit in its order. The build chat decides what the kit and the plan settle. It asks Brandon only for what only he can give, and what would change the game comes to him once, through Partner. The route is in AGENTS.md, Who decides and who is asked. The quality clock is split: 18 hours for the game and 18 held back for the finished film (house rule 3; that the game takes the first half is Partner's reading); Brandon may state another split in this chat. No unit gets a critics' number until the comparison sets exist; Partner brings them to Brandon, and until then his eye at the play reviews is the pass. The game's live address is a Vercel project of Brandon's; the build asks him once if it needs his hand. ElevenLabs stays at 0 until Brandon states a number in this chat; he wants a test of the sound first, and the first status asks him for its number; the list of sounds and the proposed budget are game-plan/SOUND.md. The music is supplied by Brandon. The three play reviews are Project Planner's proposal on Brandon's words of Nov 27, 2026; his words of Dec 2, 2026, 2:07 PM MT, name review checks and no number of them; he may change them in this chat."
opener = '\n'.join(lines)

def approve(n):
    return f"""```
BUILD MODE
Project: Dusk Knight
Play review {n} approved
Pull {REPO} and continue from kit/PROGRESS.md.
Anything to change: <your notes, or Nothing>
```"""

text = f"""# 10 · Kickoff

For Brandon. The Builder does not act on this file.

You gave your go on the kit on Dec 2, 2026, at 10:48 AM MT: "And yes, I've given you my go on the kid days ago and starting this afternoon sounds fine" [kid = kit]. Approved with it: the pictures you picked, which `kit/06-ASSETS.md` lists with your words, and the quality clock of 36 hours.

The build makes the game at a public address that opens signed out (a Vercel project of yours), the showcase film of it, the film's public review page and the portfolio package. It also makes what the store release needs later: the store seams, the pack pages switched off, the measurement page for real phones, the captures at the stores' sizes.

It does not stop for you at play reviews 1 and 2: it keeps working while you play. At play review 3 only the film waits for your answer. If a `QUALITY CHECK` or a blocker comes, it asks for your answer (for a `QUALITY CHECK`, the section below). Your words of Dec 2, 2026, 2:07 PM MT: "once we start building I'm going to be hands off. You're going to be in charge of making in the moment decisions unless something really impactful comes up that's gonna change the application. The builder will build everything starting to finish only stopping for the review checks that need my eyes." (message 5 in `research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt`). The review checks that need your eyes are read as the three play reviews (the reading of Partner and of Project Planner). What that means for you is under Steering while it runs, below.

## Before you start

1. Check that GitHub is connected in Computer.
2. Attach: nothing. The pictures are in the repo.

## Start the build

Paste this (the `BUILD MODE` opener from `kit/shared/openers.md`). The title of the build chat is `Dusk Knight (Building)`.

```
{opener}
```

These lines of it are not your words, and each is yours to change by writing in the chat:

- `Review stops`: the three play reviews are a PROPOSAL of Project Planner, put to you on Dec 2, 2026, about 10:58 AM MT. Your words of Dec 2, 2026, 2:07 PM MT, name review checks and no number of them. The three stay a PROPOSAL that you may change in the chat.
- `ElevenLabs budget`: you have stated no number, so it is 0 and no call is made. You want a test first. Your words of Dec 2, 2026, 2:00 PM MT: "Of course I'd want to do a test first with a few tokens to get out some of the side effects to make sure they sound good before I approve the whole budget" [tokens = credits; side effects = sound effects] (message 2 in `research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt`). The test is the first batch of `game-plan/SOUND.md` (28 calls, 2,560 credits at the published rate; the first number proposed for it is 3,000 credits, a PROPOSAL of Project Planner). The first status puts the list and the proposed budget to you plainly, as what you approve and what Project Planner recommends (`game-plan/SOUND.md`, sections 3 and 9.5), and asks for the number of the test.
- `Final resolution` and `Render host`: you have stated neither. Both are asked before the film's final render. `Cloud` is not a choice of host.
- `Quality clock`: the 36 hours are your words. The split is not: 18 hours for the game and 18 held back for the finished film. House rule 3 says `Half of the quality hours are held back for the finished film.` That the game takes the first half and the film the second is Partner's reading of Dec 2, 2026. You may state another split in the chat.
- `Notes`, the comparison sets: no unit gets a critics' number until the comparison sets exist. They are yours to choose (`kit/shared/quality-bar.md`, rule 28). Partner brings you a proposed set on Dec 3, 2026. Until then every unit reads `not scored: no comparison sets`, and your eye at the play reviews is the pass.
- `Notes`, the live address: the game's live address is a Vercel project of yours (your words to Partner of Dec 2, 2026, 1:23 PM MT, are in `AGENTS.md`, The live address). The build asks you once, with the exact steps, if it needs your hand: connecting Vercel, importing the repo as a project, a token. It holds nothing meanwhile. Until your Vercel address exists, the build may publish a private working copy of the game, private to your organization, so that you can play at the play reviews. Its address comes to you in the status only and stands in nothing delivered. It is taken down when your Vercel address exists. This is Partner's reading of your words of 1:23 PM MT (`research/round7/lead/mail/p196/PARTNER-KIT-CHECK-2.answer.txt`, point 6), and you may say no.
- `Music file`: it is `None` because no file of yours was in the repo when this page was written. The music is supplied by you; none is generated. Before the build chat exists, give your files to Project Planner in its chat. After the build starts, give them to the build chat. No addendum is needed for a music file.

## What you will see, in order

1. A first status with your approved pictures attached. It asks you for the number of the sound test and tells you which places of the game still have no music file of yours. You give the files in the build chat.
2. Phase 0, Ground truth: in that first status, the six contact sheets of the approved pictures, a still of the test scene and the live address.
3. Phase 1, The first playable run: the live address, screenshots, and play review 1. The build keeps working.
4. Phase 2, Engine and blockout: the live address with the whole game on stand-ins, and the judged list.
5. Phase 3, The look sample: the sample beside its approved pictures, a short clip, the live address.
6. Phase 4, The remaining units: each unit's screenshots beside its pictures as it lands. When the first land is whole, with its art, effects and sound: play review 2. The build keeps working.
7. Phase 5, The whole product: the live address, and play review 3. Only the film waits.
8. Phase 6, Quality finish and delivery: the films, the review page, the portfolio files, the addresses.
9. `BUILD COMPLETE`, with every delivered file listed.

Between these, a status comes at every finished unit, round end and phase gate. Until your Vercel address exists, a status gives the address of the private working copy with screenshots while one is up; with none up, it carries screenshots and a short clip and says why. A play review is still delivered: with the working copy's address, so that you can play, or, if the build cannot publish one, with screenshots and a short clip and the word that you can play when an address exists.

## Steering while it runs

- Write in this chat in plain words; the Builder applies it and carries on.
- For anything bigger, or to differ from an approved picture on purpose, ask Project Planner for an addendum.
- When you say the work looks good, the picture is final (`kit/shared/HOUSE-RULES.md`, rule 3c).
- You are hands off while it runs. The Builder decides what the kit and the plan settle, and logs it. A question about the game that the plan leaves open goes to Project Planner. A question about a house rule, an account, the host or a spend goes to Partner. Neither stops the build and neither is put to you in the chat. Only a thing that would change the game itself comes to you, once, with a recommendation, through Partner.
- Some things you are still asked for in a status, because only you can give them. An account action of yours. The number of ElevenLabs credits. Your music files. The approval of a play review. The final resolution and the render host. The choices of the film. A run of the measurement page on your own phones, asked once and holding nothing. Your approval of a picture drawn in the build. Such a picture is shown to you; the build does not wait; your approval makes it the target. Your answer to a quality check, if the quality hours run out below 7 (house rule 3). An open choice of yours that the plan records and the kit names, like the ground view in the first status: it is shown once with the pick the build goes on with, and it holds nothing. You are asked for nothing else. This route is Partner's ruling of Dec 2, 2026, 2:14 PM MT, on a proposal of Project Planner; your word replaces it.

## The review stop

There are three play reviews. At each you get a `REVIEW` message with the live address and screenshots, and you play the game in your browser, on your phone if you like. The message also gives you save codes that open what that review covers: at the least a new save and a save with everything of that review open, with one line each saying what it opens. You type a code into the game's own import. At play review 1 the game is one level and a new save opens all of it, so there may be no code yet; the message then says so in one line. The game has no hidden menu.

- Play review 1 shows the first playable run: one level, end to end, on stand-in art, with the real rules.
- Play review 2 shows the first finished land, with its art, effects and sound. It comes with the sound that exists then; it does not wait for sound.
- Play review 3 shows the whole game, before the showcase film is recorded.

What to check at each: does it feel fun; what does not; anything that looks wrong. The build keeps working at 1 and 2 whether you answer or not. At 3 everything but the film carries on; the film is recorded only after your approval line and the film addendum.

For changes, as often as you like:

```
BUILD MODE
Project: Dusk Knight
Review notes.
Pull {REPO} and continue from kit/PROGRESS.md.
What to change: <your notes>
```

When it is right, send the one that fits. After play review 1:

{approve(1)}

After play review 2:

{approve(2)}

After play review 3:

{approve(3)}

## The film

The film is not planned yet: you have given no track, no length, no cut list and no prompt text. Project Planner settles it with you in a film addendum in `kit/addenda/` before the build records anything. The addendum carries at least the fields of the `SHOWCASE FILM` opener of `kit/shared/openers.md` (the cuts, the prompt opener text, the music file, the final resolution, the ElevenLabs budget) and the film's plan. The film is made in this same chat, after the game.

## The limits you have

| What | Value | Config key |
| --- | --- | --- |
| Quality hours | 36: 18 for the game, 18 held back for the finished film | `quality.hours`, `quality.gameHours`, `quality.filmHours` |
| Quality aim and minimum | 9 and 7 [HOUSE-RULES.md rule 3] | `quality.aim`, `quality.minimum` |
| ElevenLabs credits | 0, until you state a number | `sound.elevenLabsCredits` |

The build work has no hour cap [HOUSE-RULES.md rule 3].

The quality clock is the only limit you have stated. The kit sets no cap on rounds, QA passes, takes or agents. The numbers under `working` in the config are guards against a hang, each a working value, PROPOSAL of Project Planner, the Builder may change it and logs why. No gate passes and no unit counts as done because tries ran out: when a guard trips, the thing is logged as failed or open and shows in the next status.

## If you get a QUALITY CHECK

Reply `Keep working on quality` with hours (no number adds 12 [HOUSE-RULES.md rule 3]), or `Good, move on`. See `kit/shared/quality-bar.md`, rules 18 to 27. The game's check comes when the game's 18 hours are used, not at 36. The film has its own 18 hours; none of them is used before `Play review 3 approved` and the film addendum, and they are not spent on the game without your word. Hours you add go to the work your answer was about (a reading of Project Planner).

## If a task ends early

After `BUILD COMPLETE`, send nothing. After a review or approval prompt, resend it word for word. Otherwise send:

```
BUILD MODE
Project: Dusk Knight
Pull {REPO} and continue from kit/PROGRESS.md. Read AGENTS.md and kit/addenda/ first. Same rules.
```

## To ask for a status at any time

```
Post a status now as kit/shared/status.md says, with the live address and the newest screenshots attached. Once the film is in work, attach its newest preview too. Do not stop working.
```

## After BUILD COMPLETE

- The game stays at its live address, a Vercel project of yours; the portfolio button for it reads `Play it`. The repo stays public until the build says its machines no longer need it (`kit/shared/HOUSE-RULES.md`, Repos). The store release is stage 2: it is planned in `game-plan/STORES.md` and is new work, started with Project Planner.
- Mac render prompt: none yet. You have not stated the render host; it is asked with the final resolution. If you answer MacBook Pro, the Builder writes the prompt then (`kit/shared/HOUSE-RULES.md`, rules 9 and 10). (the showcase film)
- Portfolio package: see `kit/shared/HOUSE-RULES.md`, Portfolio Live link.

## If you want more polish after it completes

```
BUILD MODE
Project: Dusk Knight
Extension.
Pull {REPO}. Run one extension as kit/shared/closing-blocks.md says.
What to change: <your notes>
```

## Things only you decide

Each is open: you have not stated it. None holds the build.

- The ElevenLabs number. Your words, Dec 2, 2026, 10:49 AM MT: "Yes, there will be an 11 labs budget on this that needs to be detailed in the plan" [11 labs = ElevenLabs]. The list and the proposed budget are `game-plan/SOUND.md`. Until you state a number, no call is made. You want a test first (your words of Dec 2, 2026, 2:00 PM MT, above); the first status asks you for its number.
- The music files. Your words, Nov 27, 2026, about 4:07 PM MT: "I can use royalty, free music". Your words, Dec 2, 2026, 2:03 PM MT: "I'll be supplying royalty, free music that is completely allowed for this product" (message 3 in `research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt`). No music is generated and no credit goes to music. You pick the tracks yourself; Partner sent you the list of the places and of what each should sound like on Dec 2, 2026, at 2:30 PM MT: the Music Plan, version 2, a PROPOSAL of Partner and Project Planner. Its copy is `game-plan/sound/MUSIC-PLAN.md`. Before the build chat exists, give the files to Project Planner in its chat; it lays them in the repo and names them for the Builder. After the build starts, give them to the build chat. How the build takes each file in is `kit/06-ASSETS.md`, Music and sounds. The places are the rows of `game-plan/SOUND.md`, section 7. The first status tells you which places still have no file of yours, from that list, and asks for them once. A place with no file is silent or falls back as the rule of `kit/06-ASSETS.md`, Music and sounds, says, the status says which, and music never holds a gate.
- The review stops. Your words, Nov 27, 2026, about 4:43 PM MT: "They'll probably need to be multiple review steps on this one where I actually played the game in the web browser and figure out what feels fun and what doesn't but the model itself should be able to do a lot of this testing also". Your words of Dec 2, 2026, 2:07 PM MT, name review checks and no number of them. PROPOSAL of Project Planner: the three play reviews above.
- The final resolution of the film and the render host. Asked before the final render.
- What is cut. You have named nothing, so nothing is cut.
- What the first build holds. Your words, Dec 1, 2026, about 10:21 AM MT: "I think pretty much all the content we've come up with up to this point should probably be free and included." PROPOSAL of Project Planner, a working reading: the whole game the plan describes. The build goes on with it. You may say otherwise.
- The film: its track, length, cuts and prompt text, in the film addendum.
- What `PLAN.md` lists under `## Open, for Brandon` and `game-plan/README.md` under `## Still Brandon's to decide`. The build works from the working picks until you say otherwise.
- The split of the quality clock. House rule 3 holds half of the hours back for the finished film. That the game takes the first 18 hours and the film the second 18 is Partner's reading of Dec 2, 2026.
- The comparison sets of the quality scale (`kit/shared/quality-bar.md`, rule 28). Partner brings you a proposed set on Dec 3, 2026. The build gets them by an addendum once you have picked.
"""
(here / 'out/kit/10-KICKOFF.md').write_text(text)
print('written', len(text))
