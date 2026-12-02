# Dusk Knight: the sound

## 1. What this file is

- The list of every sound the game makes, where each one plays and what each should sound like. Written by Project Planner on Dec 2, 2026 (Mountain Time).
- The map from every thing in the plan that makes sound (screens and controls, weapons, enemies, elites, bosses, lords, pickups, rewards, lands) to the sound it uses.
- The rules of how sound is made and played, and a proposed ElevenLabs credit budget with its arithmetic and the order in which it is spent.
- It replaces `research/round2/sound_asset_list.md` (Nov 27, 2026, 193 cues) as the plan's sound list. That list was written before lands 7 and 8 and before the store plan.
- No sound has been made. No ElevenLabs call has been made and no credit has been spent (MEASURED: zero calls by the team that wrote this file).

Labels: MEASURED (run or counted by script), STATED (a page or a file says it, and it is named), UNKNOWN, PROPOSAL (Project Planner's), HIS (Brandon's words). Quotation marks hold Brandon's words alone; the words of a page or a file stand in code marks. Every count and every credit figure in this file is written by a script from the lists beside it (`cues.tsv`, `coverage.tsv`, `rates.json`, `budget.py`, `counts.py`), not typed by hand.

Words used here. A cue is one named sound. A take is one generated recording of a cue; a cue heard very often has up to three different takes so that it does not sound repeated. A one-shot plays once; a loop is made to repeat without a gap. A bed is the quiet loop of a place (its wind, its water). A stinger is a short musical phrase that marks a moment. A tier says how much a sound is needed: `must`, `should` or `could`.

## 2. His words, the house rule, and what is still his

HIS, Dec 2, 2026, 10:49 AM MT (dictated): "Yes, there will be an 11 labs budget on this that needs to be detailed in the plan the UI interactions, the actual sound of the game and various other things need to be accounted for enemies, attacks, affects, I mean really pretty much everything that a typical high-quality mobile game would have in it sound wise needs to be accounted for ours as well sorry I didn't make that clear. You need to analyze everything that we have here in the plan and put together a list of all the different sounds that will make and what those sound should sound like and propose a budget." [11 labs = ElevenLabs; affects = effects]

HIS, Nov 27, 2026: "You're 11 lab credits is very generous. I'm not opposed to it but we need to have everything documented upfront so we can be sure that we're not wasting credits and getting the actual assets that we need."

HIS, Nov 27, 2026, on music: "I can use royalty, free music"

HIS, Nov 30, 2026, on the bar: "Remember the easiest fastest option isn't always the best. We really need to think what's going to give the user the funnest best experience and the highest quality."

House rule 17 (STATED, `studio-workflow/HOUSE-RULES.md`): `No ElevenLabs credits are spent on a project until Brandon has given that project a direct budget. No budget means no calls, not even tests. Stay inside the budget, do not regenerate the same audio over and over, and report credits used.`

The plan's own line on what is needed before the build kit is written (STATED, `PLAN.md`): `The ElevenLabs credit budget as a number, after he has read the documented sound list, or none.` This file is that list.

Still his:

1. The number. Section 9 proposes one and shows the arithmetic. Until he states a number for this game, nothing is generated.
2. The music: generated with ElevenLabs inside the budget, or supplied by him at zero credits (section 7).
3. Whose ElevenLabs account makes the sounds and on which plan (STATED as open, `STORES.md` section 15, point 2). A sound made on the Free plan may not ship in a store game (section 5.1).

## 3. For Brandon

PENDING

## 4. The character of the game's sound, and what the competitors do

PENDING

## 5. How sound is made and played

Each rule gives its place in the plan, or is marked PROPOSAL.

### 5.1 The source

- PROPOSAL (Project Planner): every sound effect and every ambience bed is generated with ElevenLabs sound effects, under the one budget. One source gives the game one character. The builder is a model and cannot hear, so a sound made from a written description is more dependable than a sample picked unheard from a library. The rights are one licence, not a record for every file. A free-library sound is a fallback only, and only with Brandon's yes.
- STATED: sounds made on any paid ElevenLabs plan may be used in commercial projects with no royalty, and the page names video games; sounds made on the Free plan may not; the licence for what was made during a paid plan lasts after the plan ends (`STORES.md` section 7, Sound (S16); [ElevenLabs, Sound Effects](https://elevenlabs.io/sound-effects) and [ElevenLabs, Terms of Use](https://elevenlabs.io/terms-of-use), read Dec 2, 2026).
- STATED: `A ledger names every picture and every sound with its tool, account, plan and date.` (`STORES.md` section 4, Rights). Section 10 of this file is that ledger for sound.
- PROPOSAL: every call is made by a script through the ElevenLabs API, one sound a request, with the length set, the loop switch set for loops, and the model named as `eleven_text_to_sound_v3`. STATED: the older model is still the API's default and is removed on March 1, 2027 ([ElevenLabs, sound effects capability page](https://elevenlabs.io/docs/overview/capabilities/sound-effects), read Dec 2, 2026).
- STATED: a generated sound is at most 30 seconds long and, by the API page, at least 0.5 seconds; a description is at most 450 characters in the web app; there is no field for what to leave out, so each description ends with what to leave out ([ElevenLabs, API page](https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert) and [ElevenLabs, product guide](https://elevenlabs.io/docs/eleven-creative/playground/sound-effects), read Dec 2, 2026). MEASURED: the longest description in the list is 0 characters and the longest sound effect is 0 seconds.
- PROPOSAL: a cue shorter than 0.5 seconds is generated at 0.5 seconds and trimmed on the machine, which costs nothing.

### 5.2 Takes and variation

PENDING

### 5.3 Families for the horde

PENDING

### 5.4 How many sounds play at once, and which wins

PENDING

### 5.5 Loudness

PENDING

### 5.6 Music and how it changes

PENDING

### 5.7 The settings the plan already has

STATED (`GAME-PLAN-settings.md`, the settings table, group Sound, and group Controls for the last row):

| Setting | Key | Default | Range | What it does (the plan's words) |
|---|---|---|---|---|
| Master volume | `audio_master_pct` | 100 | 0 to 100, step 5 | `Scales all game audio together.` |
| Music volume | `audio_music_pct` | 80 | 0 to 100, step 5 | `Scales background music; starts below 100 so boss tells and hits stay clear.` |
| Effects volume | `audio_sfx_pct` | 100 | 0 to 100, step 5 | `Scales weapon hits, enemy tells, pickups, chests and menu cues.` |
| Mute in background | `audio_mute_background` | on | on, off | `Silences all game audio when the tab or app moves to the background.` |
| Controller vibration | `gamepad_vibration` | on | on, off | `Enables controller rumble on hits, boss slams, chest opens and evolutions; inactive when hardware has no haptics.` |

- STATED: Settings opens from the Title's gear, `so sound, flashing and controls can be set before any fight` (`GAME-PLAN-systems.md` section 2, point 1).
- PROPOSAL: this file adds no setting. Ambience beds follow Effects volume. Stingers follow Music volume.

### 5.8 Phones

PENDING

### 5.9 Nothing a player needs is in sound alone

- STATED (`GAME-PLAN-systems.md` section 13): `The cues that carry meaning (boss warning, hurt, a save that failed, Collect) are the same every time and each also has a picture: a banner, an outline pulse, the save banner, the summary. Nothing a player needs is in sound alone, and with flashing Off no cue is a bright flash.`
- STATED (the same place): a save that fails while the ride is live gives its sound and its banner together on the first screen after it where the banner stands, `so the sound is never heard without its picture`.
- PROPOSAL: `the same every time` is kept by giving every cue that carries meaning one take and no change of pitch or loudness in code. In the list these are the cues with one take in the groups of warnings, hurt, rewards and saves.
- PROPOSAL: the game is fully playable with the sound off. Every sound in this file doubles something that is drawn.

## 6. The list

Every row is a PROPOSAL of Project Planner unless the plan already had it; where the plan's own words name a sound, the place is in `cues.tsv` (column `from_rows`) and `coverage.tsv` (column `plan_ref`). The column of what it sounds like is the exact text given to the generator. The check a model can make on each file without hearing it is in `cues.tsv` (column `check`).

MEASURED: 0 sounds, 0 takes; 0 loops and 0 one-shots.

### 6.1 Knight and mount (M)

No sound in this group.

### 6.2 Weapons (W)

No sound in this group.

### 6.3 Mutations, relics and other effects on the rider (X)

No sound in this group.

### 6.4 Regular enemies (E)

No sound in this group.

### 6.5 Elites (L)

No sound in this group.

### 6.6 Bosses and giants (B)

No sound in this group.

### 6.7 Lords (D)

No sound in this group.

### 6.8 Pickups (P)

No sound in this group.

### 6.9 Interface (U)

No sound in this group.

### 6.10 Cards, chests, rewards and milestones (R)

No sound in this group.

### 6.11 Ambience of a place (A)

No sound in this group.

### 6.12 Stingers (S)

No sound in this group.

## 7. The music list

PENDING

No track is listed yet.

## 8. The map: what uses which sound

The whole map is `coverage.tsv`, laid beside this file's records: one row for every thing in the plan that makes sound, with where the plan has it and the IDs of the sounds it uses. MEASURED: 0 things (0 events and 0 named members of families); 0 with no sound; 0 left out on purpose, listed in section 11.

The families in full, so that every name can be found:

No family is listed yet.

## 9. The proposed budget

No number in this section is a charge measured on Brandon's account. The rates are what ElevenLabs publishes (STATED); the totals are arithmetic on those rates and on the list in section 6 (MEASURED: computed by `budget.py` from `cues.tsv` and `rates.json`; the full print is `BUDGET.txt`). The number itself is a PROPOSAL of Project Planner, and it is Brandon's to set.

### 9.1 The rate facts

| Fact | Value | Label | Page | Read | The page's words |
|---|---:|---|---|---|---|
| sfx_credits_per_second_set_length | 40 | STATED | https://elevenlabs.io/pricing | 2026-12-02 | `Sound Effects use 200 per generation or 40 per second with manual duration.` |
| sfx_credits_per_generation_auto_length | 200 | STATED | https://elevenlabs.io/pricing | 2026-12-02 | `Sound Effects use 200 per generation or 40 per second with manual duration.` |
| sfx_reported_api_credits_per_second | 10 | STATED report, not official, not Brandon's account | https://ranthis.com/guides/elevenlabs-sound-effects | 2026-12-02 | `Fixed length: 10 credits per second. 1 second cost 10 credits, 5 seconds 50, 10 seconds 100.` |
| music_credits_per_minute | 1000 | PROPOSAL on STATED pages | https://elevenlabs.io/pricing | 2026-12-02 | `Eleven Music uses about 900 per minute, and the exact cost varies by plan and is shown before you generate.` |

- STATED: the web app makes four sounds for one click; the API returns one sound for one request ([ElevenLabs, product guide](https://elevenlabs.io/docs/eleven-creative/playground/sound-effects) and [ElevenLabs, API page](https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert), read Dec 2, 2026). UNKNOWN from the official pages: whether the published 40 and 200 are the price of the web app's four sounds together or of one API sound.
- STATED: ElevenLabs' own pages disagree. Its API price page lists sound effects at `$0.12` for a minute, which works out to about 10 to 12 credits a second, a quarter of the 40 on its pricing page ([ElevenLabs, API pricing](https://elevenlabs.io/pricing/api), read Dec 2, 2026; MEASURED by the researcher's script, `PRACTICE.md` section 1.1). One outside test of the API on another account was charged 10 credits a second ([Ran This](https://ranthis.com/guides/elevenlabs-sound-effects), read Dec 2, 2026). The budget uses 40, the highest figure stated anywhere, so that it is a ceiling.
- STATED: a take that is thrown away costs the same as one that is kept, and no page promises credits back for a bad result ([ElevenLabs, pricing](https://elevenlabs.io/pricing) and [ElevenLabs, Terms of Use](https://elevenlabs.io/terms-of-use), read Dec 2, 2026).
- STATED: credits are shared by every ElevenLabs product on the account, so this budget is a share of the same balance his films use ([ElevenLabs, pricing](https://elevenlabs.io/pricing), read Dec 2, 2026; `studio-workflow/PERPLEXITY-FACTS.md`, Sound).

### 9.2 The arithmetic for the sound effects

- One take costs its length in seconds times 40 credits. Every take is one paid call.
- PROPOSAL: the length is counted up to the next whole second. How a part of a second is charged is UNKNOWN on every official page, and most of the game's sounds are shorter than a second, so this is where a budget could be wrong. Counted this way it is a ceiling under any rounding.
- MEASURED: 0 sounds and 0 takes; 0 seconds of sound are generated, counted as 0 seconds. One take of every sound is 0 credits; the second and third takes of the sounds heard most often are 0 more; together 0 credits before the reserve.

| Group | Sounds | Takes | Seconds generated | Credits |
|---|---:|---:|---:|---:|
| All sound effects, before the reserve | 0 | 0 | 0 | 0 |

### 9.3 The reserve for second tries

PENDING

### 9.4 The music line, both ways

PENDING

### 9.5 The totals and the proposed number

| What is made | Sounds | Takes | Sound effects | Reserve | Together | Rounded up | Music tracks | Music with its reserve, if generated | Everything, rounded up |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| must | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| must and should | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| all three tiers | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

Rounded up means to the next 500 credits, so that the number is easy to say and to check (PROPOSAL).

PROPOSAL, one number: 0 credits for the sound effects of all three tiers, with the reserve. The same for `must` alone is 0, and for `must` and `should` 0. If the music is generated too, the number is 0.

For scale only (STATED: credits a month on each plan, [ElevenLabs, pricing](https://elevenlabs.io/pricing), read Dec 2, 2026; Brandon's own plan is UNKNOWN; MEASURED: the shares):

| Plan | Credits a month | The proposed number for sound effects as a share of one month | With the music generated too |
|---|---:|---:|---:|
| Starter | 30,000 | 0% | 0% |
| Creator | 121,000 | 0% | 0% |
| Pro | 600,000 | 0% | 0% |
| Scale | 1,800,000 | 0% | 0% |

### 9.6 What the same list costs if the real charge is lower

Beside the budget, not the budget (MEASURED: computed; before the reserve):

| What is made | The budget rule | No rounding of the second | The reported API rate |
|---|---:|---:|---:|
| must | 0 | 0 | 0 |
| must and should | 0 | 0 | 0 |
| all three tiers | 0 | 0 | 0 |

The last column is the one outside test named in 9.1. It is shown so that the size of what is UNKNOWN can be seen: the real spend may be near a quarter of the proposed number. Credits that are not needed stay unspent.

### 9.7 What is UNKNOWN until the first authorized call is measured

1. His plan. It decides whether the sounds may ship (any paid plan), which file formats the API gives, and how many minutes of music can be generated in a month.
2. The real charge for a second of sound on his account, by the API, with the newest model: 40 as published, about 10 as reported, or another number.
3. How a part of a second is charged, and whether half a second is the shortest sound the API takes.
4. Whether a loop costs more (one report: no), and whether a call that fails or returns near silence is charged (one report: an error cost nothing, a silent clip was charged).
5. The real charge for a minute of music on his plan.
6. How any sound sounds. A model cannot hear.

PROPOSAL: the first two paid calls are measured, and the arithmetic of this section is run again with the measured rate before the third call (section 10.1, point 3). One measured call proves that plan, that model and that length only.

## 10. How the credits are spent

The gate and the order are Brandon's own rules for ElevenLabs credits (STATED: his film-sound skill, sections `ElevenLabs Budget Gate` and `Sound-Effect Order`; house rule 17). What is added to them here is a PROPOSAL of Project Planner. STATED by Brandon (`studio-workflow/PERPLEXITY-FACTS.md`, Sound): `ElevenLabs credits are shared across the whole account. One build used about a month of credits by regenerating audio.` The steps below are built so that this cannot happen here.

### 10.1 The gate

1. No call before his number. Until Brandon states a number of credits for this game, no call is made, not even a test (house rule 17). His number, his words and the date are written in one file, and the generating script refuses to run without it.
2. A key for this game alone, with the cap inside ElevenLabs. PROPOSAL: one API key is made for Dusk Knight, allowed to reach sound effects only (and music only if he keeps the music line), with its own credit limit set to his number. STATED: `Requests that incur charges will fail after reaching this monthly limit.` ([ElevenLabs, API keys](https://elevenlabs.io/docs/api-reference/service-accounts/api-keys/update), read Dec 2, 2026). So the cap holds even if a script is wrong. The limit is on the key and does not cover the web app, so nothing for this game is generated in the web app.
3. The first two calls are measured. They are two sounds the game needs anyway: one `must` sound of one second and one ambience bed. The charge of each is read from the reply itself (STATED: the header `character-cost`, [ElevenLabs, API page](https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert), read Dec 2, 2026) and from the account's used credits before and after. Then `rates.json` is corrected, `budget.py` is run again, and the new arithmetic goes to Brandon before the third call. If the real charge is lower than the published one, the credits not needed stay unspent; they are not spent on anything else without his word.
4. A fixed list. The script generates from `ORDER.tsv` only: one line, one call. A sound that is not on the list cannot be generated.

### 10.2 The order

MEASURED (computed by `budget.py`; the whole list call by call, with a running total, is `ORDER.tsv`):

| Step | Calls | Credits | Running total |
|---|---:|---:|---:|

- His order (STATED, film-sound skill): one take of every ambience bed, one take of every key event, one take of every secondary sound, second takes of failed items only after the whole first pass. PROPOSAL for how it meets the three tiers: the `must` sounds are the key events and the `should` and `could` sounds are the secondary ones; inside each step the ambience beds come first.
- After every sound has its first take, the sounds heard most often get their second and third takes. These are different takes that are all kept, not second tries.
- A second try of a failed sound comes last, from the reserve, and only after Brandon has listened (10.4).
- A cap below the proposed number stops the list where the running total meets it, so `could` is cut first, then `should`.

### 10.3 The rules while spending

1. One call at a time, and no automatic retry. A call that fails is written to the ledger and the script moves to the next sound.
2. No sound is generated twice in the first pass. STATED: `Credits are charged per generation and not per download` ([ElevenLabs, pricing](https://elevenlabs.io/pricing), read Dec 2, 2026): a take that is thrown away costs the same as one that is kept.
3. A ceiling for every sound: its takes in the list and at most one second try. A third try of the same sound needs Brandon's word.
4. Free fixes first. A sound that is too long, too quiet, has silence at its ends, or a loop whose join can be heard in the numbers is trimmed, levelled, faded or re-joined on the machine at no cost before any second try is considered.
5. A second try changes the description. The same words are never sent twice: there is no way to ask for the same sound again and get a better one (STATED: the API has no seed, [ElevenLabs, API page](https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert), read Dec 2, 2026).
6. The ledger has one line for every call, written before the next call: the number of the call, the date and time in Mountain Time, the cue and the take, the exact description, the settings (model, length, loop, how closely the words are followed), the credits the reply reported, the running total, the cap, the file's name and fingerprint, the result of the machine check, and Brandon's decision once he has listened. The account, the plan and the tool are on every line, as `STORES.md` section 4 asks. The budget is never judged from the account's balance, which his films share (STATED, film-sound skill, rule 2).
7. Every status message says the credits used out of the cap (house rule 17).
8. If the next call would pass the cap, paid calls stop, the best takes are kept, and what is missing is reported. Nothing takes a missing sound's place without asking (STATED, film-sound skill, rule 5).

### 10.4 When Brandon listens

A model cannot hear. Every claim about how a sound or a mix sounds is UNKNOWN until Brandon has listened (STATED, film-sound skill and `studio-workflow/PERPLEXITY-FACTS.md`). What a model can check is in `cues.tsv`, column `check`: the length, the loudest peak, silence at the ends, clipping, and the join of a loop. A sound that passes those checks is not yet accepted.

PROPOSAL, three listening stops:

1. The character check, after the first sounds: one sound from each group. He hears whether the game's sound has the right character before the rest is spent. If it does not, the descriptions are changed first; nothing is generated again yet.
2. After the first take of every `must` sound: he hears them on a page of the browser build where every sound plays by its ID, and in play.
3. After the whole first pass: he marks each sound keep, fix on the machine, or reject with a word why. Only a rejected sound with no usable other take gets a second try.

Each stop is a short page of clips sorted by group and labelled by ID, with the loops played three times through so that the join can be heard.

## 11. What is cut, and what is still his

PENDING

Nothing the readers listed is left out.
