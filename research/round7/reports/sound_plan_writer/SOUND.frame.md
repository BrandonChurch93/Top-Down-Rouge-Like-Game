# Dusk Knight: the sound

## 1. What this file is

- The list of every sound the game makes, where each one plays and what each should sound like. Written by Project Planner on Dec 2, 2026 (Mountain Time).
- The map from every thing in the plan that makes sound (screens and controls, weapons, enemies, elites, bosses, lords, pickups, rewards, lands) to the sound it uses.
- The rules of how sound is made and played, and a proposed ElevenLabs credit budget with its arithmetic and the order in which it is spent.
- It replaces `research/round2/sound_asset_list.md` (Nov 27, 2026, 193 cues) as the plan's sound list. That list was written before lands 7 and 8 and before the store plan.
- No sound has been made. No ElevenLabs call has been made and no credit has been spent (MEASURED: zero calls by the team that wrote this file).

Labels: MEASURED (run or counted by script), STATED (a page or a file says it, and it is named), UNKNOWN, PROPOSAL (Project Planner's), HIS (Brandon's words). Quotation marks hold Brandon's words alone; the words of a page or a file stand in code marks. Every count and every credit figure in this file is written by a script from the lists named below (`cues.tsv`, `coverage.tsv`, `rates.json`, `budget.py`, `counts.py`), not typed by hand.

Where the files are. This file is `game-plan/SOUND.md`. The lists and scripts it is made from are in `game-plan/sound/`, and a bare name of one of them in this text is read against that folder. The lists: `cues.tsv` (every sound, the rows of the music too), `music.tsv` (the tracks and the stingers), `coverage.tsv` (the map of section 8), `SETS.tsv` (the takes of the two sets of surfaces), `group_b_items.tsv` and `giant_cards.tsv` (the items of the boss and giant cards, for the figures of group B), `rates.json` (the prices and the proposals the arithmetic uses), `src/first_batch.txt` (the first batch of 10.4) and `src/things.txt` (the things the writer put on the map). `MUSIC-PLAN.md` is the Music Plan as Brandon got it on Dec 2, 2026, at 2:30 PM MT (version 2, by Partner with Project Planner, the document `Dusk Knight - Music Plan` in Partner's chat; STATED by Partner to Project Planner), copied word for word; it is a PROPOSAL and no script reads it; where it and this file differ in wording, section 7 of this file says what the build does, and his own picks stand above both. The scripts: `budget.py`, `counts.py` and `cut.py`, with `lib.py` that they share; they read nothing outside that folder and make no call. What the scripts write: `BUDGET.txt`, `ORDER.tsv`, `SECOND-CUT.tsv`, `budget.json`, `COUNTS.txt` and `counts.json`. The sheets of the helpers that this file cites are in `research/round7/reports/`, each in the folder of its helper; the folder is named with the file the first time the file is cited. The record of how this list was built is in `research/round7/reports/sound_plan_writer/`. The words and the line numbers of the plan in this file were checked against the plan at commit 5cf695e2.

Words used here. A cue is one named sound. A take is one generated recording of a cue; a cue heard very often has up to five different takes so that it does not sound repeated (two rows that are sets of surfaces under one name have six and seven, section 5.2). A one-shot plays once; a loop is made to repeat without a gap. A bed is the quiet loop of a place (its wind, its water). A stinger is a short musical phrase that marks a moment; it stands with the music (section 7). A tier says how much a sound is needed: `must`, `should` or `could`.

## 2. His words, the house rule, and what is still his

HIS, Dec 2, 2026, 10:49 AM MT (dictated): "Yes, there will be an 11 labs budget on this that needs to be detailed in the plan the UI interactions, the actual sound of the game and various other things need to be accounted for enemies, attacks, affects, I mean really pretty much everything that a typical high-quality mobile game would have in it sound wise needs to be accounted for ours as well sorry I didn't make that clear. You need to analyze everything that we have here in the plan and put together a list of all the different sounds that will make and what those sound should sound like and propose a budget." [11 labs = ElevenLabs; affects = effects] HIS, Dec 2, 2026, 2:00 PM MT (dictated; `research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt`, message 2, its last sentence; the pushed plan does not hold his words of that afternoon, that file keeps them): "Of course I'd want to do a test first with a few tokens to get out some of the side effects to make sure they sound good before I approve the whole budget" [the reading of Project Planner: tokens = ElevenLabs credits; side effects = sound effects; he states no number]

HIS, Nov 27, 2026: "You're 11 lab credits is very generous. I'm not opposed to it but we need to have everything documented upfront so we can be sure that we're not wasting credits and getting the actual assets that we need."

HIS, Nov 27, 2026, on music: "I can use royalty, free music" HIS, Dec 2, 2026, 2:03 PM MT (`research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt`, message 3): "I'll be supplying royalty, free music that is completely allowed for this product" HIS, Dec 2, 2026, 2:07 PM MT (the same file, message 5, its second paragraph): "Again, the music will be supplied by me probably before we start the chat. I'll go through the royalty, free music and pick out some tracks. Go ahead and brainstorm. How many different tracks we should have and what the vibes of those track should be. Feel free to research other games get inspiration." [the reading of Project Planner: the music of the game is supplied by him; none is generated]

HIS, Nov 30, 2026, on the bar: "Remember the easiest fastest option isn’t always the best. We really need to think what’s going to give the user the funnest best experience and the highest quality."

House rule 17 (STATED, `studio-workflow/HOUSE-RULES.md`): `No ElevenLabs credits are spent on a project until Brandon has given that project a direct budget. No budget means no calls, not even tests. Stay inside the budget, do not regenerate the same audio over and over, and report credits used.`

The plan's own line under `Needed before the build kit is written:` (STATED, `PLAN.md` at commit 5cf695e2): `The ElevenLabs credit budget as a number.` and `The number is his to state after he has read it; until then no credit is spent, not even for a test.` This file is that list and that proposal.

Still his:

1. The number. Section 9 proposes one and shows the arithmetic. Until he states a number for this game, nothing is generated. First the number for the test he asked for (the first batch; the first number proposed for it is {{= n(B['first_batch']['number']) }} credits, a PROPOSAL of Project Planner), then, after he has listened, the number for the rest.
2. The picks of the music tracks (section 7). The source of the music is no longer open: decided by him on Dec 2, 2026: supplied, 0 credits, no music is generated.
3. Whose ElevenLabs account makes the sounds and on which plan (STATED as open, `STORES.md` section 15, point 2). A sound made on the Free plan may not ship in a store game (section 5.1).

## 3. For Brandon

- What you asked for (HIS, Dec 2, 2026): "put together a list of all the different sounds that will make and what those sound should sound like and propose a budget." This file is that list and that proposal. Nothing has been generated and no credit has been spent (MEASURED: zero calls).
- The list (MEASURED by script): {{= n(C['sfx_cues']) }} sounds in {{= n(C['sfx_takes']) }} takes, and {{= C['music_tracks'] }} music tracks with {{= C['stingers'] }} stingers (short musical marks, on the music line). Every screen, control, weapon, enemy, elite, boss, lord, pickup, reward and land of the plan is tied to the sounds it uses: {{= n(C['coverage_all']['things']) }} things; {{= n(C['coverage_all']['things'] - C['coverage_all']['by_rule'] - C['coverage_all']['left_out'] - C['coverage_all']['no_cue']) }} use a sound, {{= C['coverage_all']['by_rule'] }} are answered by a rule of play with no sound file, {{= C['coverage_all']['left_out'] }} are left out on purpose and {{= C['coverage_all']['no_cue'] }} have no answer (section 8).{{= enm }}
- Each sound has a plain description, a length, a number of takes and a tier: `must` ({{= n(B['summary']['must']['cues']) }} sounds), `should` or `could`. A smaller number cuts `could` first, then `should`: the list is cut to the tiers the number pays for before the first call (section 10.2).
- The proposed budget is two lines. Line 1 is a PROPOSAL and its number is yours to set; line 2 is decided by you.
- Line 1, effects and ambience, with a reserve of a quarter for second tries: {{= n(B['summary']['all three tiers']['effects_rounded']) }} credits for everything; {{= n(B['summary']['must and should']['effects_rounded']) }} for `must` and `should`; {{= n(B['summary']['must']['effects_rounded']) }} for `must` alone.
- Line 2, music: decided by you on Dec 2, 2026: supplied, 0 credits, no music is generated (HIS, Dec 2, 2026, 2:03 PM MT: "I'll be supplying royalty, free music that is completely allowed for this product"; section 2). You pick the tracks; the list that was put to you is in section 7. For the record only, the line you did not choose: {{= n(B['music_one_take_rounded']) }} credits for one take of every track, {{= n(B['music_two_takes_rounded']) }} for two (9.4). The {{= C['stingers'] }} stingers come with your tracks or are cut from them on the build machine at no credit.
- The test first (HIS, Dec 2, 2026, 2:00 PM MT; section 2): the first batch is the test you asked for; the first number proposed for it is {{= n(B['first_batch']['number']) }} credits; nothing more is made until you have listened and state the next number. A first number for the first batch alone (PROPOSAL of Project Planner; yours to take or leave): {{= n(B['first_batch']['number']) }} credits pays for the {{= B['first_batch']['calls'] }} calls of the first minute of play ({{= n(B['first_batch']['credits']) }} credits, MEASURED: computed) and nothing else. The first batch is a stage of its own, the listening gate. With it you hear the character, and the real charge is measured, before you set the number for the rest. It costs you one more decision later. If you say one number for the whole list, the first batch is still the first thing made and the stop after it still holds.
- The list of Nov 27 beside this one. STATED (`research/round2/sound_asset_list.md`, `## Source split`, line 31, and the totals table, lines 154 to 158): that list had 193 cue IDs, of which 49 were paid candidates to be generated (67.0 seconds) and 144 were `free-library cues or local recipes` (line 31); its totals with a reserve of one fifth were 3,216 credits at the set-length rate and 11,760 at 200 a call. This list generates every sound, {{= n(C['sfx_cues']) }} of them, because one source gives the game one character, a model cannot pick a library sample by ear, and the rights are then one licence (5.1). That is why the number is larger. The tiers are there so that a smaller number can be said: `must` is what the game cannot be played without, `should` is what makes it feel finished, `could` is polish.
- Where line 1 goes: the bosses and giants are the largest part, {{= n(bg['B']['cues']) }} sounds and {{= n(bg['B']['credits']) }} credits before the reserve, because their 72 cards name {{= n(B['group_b']['items']) }} sounds. A sound is its own where one body alone makes it and shared where many bodies make it. If all {{= n(B['group_b']['items']) }} were their own, those items would cost {{= n(B['group_b']['credits_if_545_own']) }} credits in place of {{= n(B['group_b']['credits_used_by_items']) }} (MEASURED: computed; section 9.2).
- What the numbers rest on: the published rate of {{= F['sfx_credits_per_second_set_length']['value'] }} credits for a second of sound (STATED, [ElevenLabs, pricing](https://elevenlabs.io/pricing), read Dec 2, 2026). The real charge on your account is UNKNOWN. One outside test reports a quarter of that rate; if it holds, line 1 costs near a quarter. The first two paid calls are measured and the arithmetic is run again before the third (section 10.1).
- Before any credit is spent, two things are yours to say: the number (or none), first for the test; and whose ElevenLabs account makes the sound, on which plan. The music is decided: you supply it, and none is generated. STATED (`STORES.md` section 7): the sound must be made on a paid plan of the account that publishes the game, with no beta service, and every sound named in a ledger.
- What no one can tell you yet: how any of it sounds. A model cannot hear. The first batch is the first minute of play in land 1: {{= B['first_batch']['calls'] }} calls, {{= n(B['first_batch']['credits']) }} credits (MEASURED: computed). Nothing else is generated until you have said that the character is right. You are not asked to mark every sound: you play, and name what sounds wrong; a page lets you hear any sound by its ID; a sound you do not name is kept, and only a sound you reject gets a second try (section 10.4).
- {{= chk }}
- What the list found missing in the plan, for you to decide (section 11): a warning sound for low health; whether a boss that is not a lord has a death moment of its own; where the player sees the lance couched and the Bulwark's block; the text of the ending and the credits, which sets the length of their music.

## 4. The character of the game's sound, and what the competitors do

### 4.1 The character

PROPOSAL (Project Planner): a grounded knight in a dark painted fantasy at dusk. Every sound is physical and medieval: parchment, iron, wood, wax, chain, red cloth, leather, stone, bone. Nothing is electronic. Magic sounds like the natural thing it is drawn from: fire, storm, ice, rot, a struck bell or bowl for the holy line. A description in this file names the source and its material, the motion, the pitch and brightness, the space, how it ends, and what to leave out; it names no game and no brand.

Rules every description follows:

1. PROPOSAL: no spoken words anywhere. MEASURED: the readers found no line of speech in the plan; the voices that the cards name (bark, chant, whisper, war cry, cackle) are wordless.
2. PROPOSAL: each sound must still read with everything under 400 Hz removed, and in mono. STATED: `Mobile speakers tend to drop off at around 800Hz` as a rule of thumb ([Oliver Smith Sound](https://www.oliversmithsound.com/blog/how-to-make-your-mobile-game-sound-better), read Dec 2, 2026). So weight comes from the low middle and a sharp start (iron, wood, bone), and a low rumble carries an upper layer (a crack, a rattle) that a phone speaker keeps.
3. PROPOSAL: nothing bright and steady. A bright sound that repeats tires the ear on a phone; one review of Survivor.io names `the beeping of landmines three times every second` (STATED, [Hardcore iOS](https://hardcoreios.com/super-ninja-survivor-io-review/), read Dec 2, 2026).
4. The horn rule. STATED (`ENEMIES-bosses.md`, `### The 3 second warning`, line 59): `The horn is the boss cue; no attack uses it.` STATED (`ENEMIES-behaviours.md`, line 38): `None reuses the distinctive boss arrival horn`. STATED (`ENEMIES-bosses.md`, line 490, the Warlord's tell): `Sound: three short horn blasts.` STATED (`ENEMIES-behaviours.md`, lines 415 and 426, the regulars' Rally): `low horn`. PROPOSAL, a reading of Project Planner that joins line 59 and line 490: the war horn of the land is the largest and lowest horn of the game, one steady note of about 2.5 s with a slow swell, followed by the two drum beats, and it is the boss warning's alone. Every other horn is a small horn and differs from it in length and shape first, since that is what a phone's speaker keeps (rule 2): a note of under one second, or several short notes, or a note that wavers or rises (the Herald's), with a breath or a rough start where the plan gives one. Its pitch is above the war horn's note; it is low for a hand horn where the plan says `low horn`. No description but the eight war horns says war horn, long and low together. This holds for the Warlord's blasts, the Sand-Khan's entry, the Herald's two calls, the Rally and Marching Rally of the regular enemies, the Rallying Horn pickup and the Frost Horn weapon. One layer, the second horn of a Dread form (`could`), is made to sit under the war horn in the warning and never plays alone. The horn of a Warlord whose body carries no horn (PROPOSAL of Project Planner; UNKNOWN on the card who blows it, and the picture has no horn in his hands): it is the muster horn of the guards he calls, heard from beyond the ring, three short blasts inside the 1.0 s tell on a small rough horn above the war horn's note, with no breath close to the ear.
5. The drum rule (PROPOSAL of Project Planner): the warning drum is one very large low drum in two slow beats. A drum of an attack is smaller, higher and fast.
6. The bells (PROPOSAL; the order is tried at the first listening stop). Land 3 and land 8 each have several bodies that ring a bell; land 6 has one, its lord, and land 7 has three. Inside a land the bells differ in size and pitch, and the lands differ in kind: every bell of land 3 is wet, dull and choked; every bell of land 8 is clear and rings in open air; the bell of land 6 is black iron inside a furnace hall, dull, with a hot rumble; every bell of land 7 is tiny and thin, a jingle, a shiver or a few small notes, never a toll. The knight's own bells play in every land: they are bronze, dry and close, and each is cut short or damped by the hand. No other sound of the list is a bell, and no music track or stinger holds one: the elite arrival is a mailed fist on a shield boss, and the music of land 8 holds no bell (PROPOSAL of the writer after the coverage checker's reading, 12:10 PM).

| Land | Body | Its bell | Size and pitch |
|---|---|---|---|
| 3 | Coven Mire-Witch (elite) | a ship's bell heard under water | middle, the highest of the three, wavering |
| 3 | Drowned Bell-Captain (boss) | two squat bronze shore bells on posts, one on each bank | large, a low toll in the open with a hum (STATED, the card, line 140: `A low toll`; line 122: `Two fixed shore bells are squat markers, not worn by the boss`) |
| 3 | Drowned Colossus (boss) | a great bronze bell, choked | largest, lowest, a boom |
| 6 | The Ashen Monarch (lord) | a huge soot-black iron furnace bell; in one tell a small iron bell before it | largest of the game in iron, a dull heavy clang with a hot rumbling tail; the small one high and dull |
| 7 | Giant Redcap Cutthroat (boss) | small crude bells on its belt and cap (STATED, the card's sound `belt_bells_rattle`) | tiny, dull, uneven jingles |
| 7 | Armillary Countess (elite) | four small silver bell notes in two pairs | small, clear, dry |
| 7 | The Gloaming Queen (lord) | several tiny bells on a wire | tiniest, thin and a little sour, a shiver |
| 8 | Arbiter of Rays (boss) | a handful of very small bells and a click | smallest, highest |
| 8 | Chime Caller (elite) | a chime staff, a struck bar | high, pure, thin |
| 8 | Seraph of the Long Watch (boss) | a clear silver-toned bell | middle, the only long ring |
| 8 | Judicator of the Gate (elite) | a dark iron bell | large, low, flat and short |
| 8 | Hierarch of the Host (boss) | a very large bronze bell | largest, lowest, always damped |
| all | the menu's new-thing sound and the sound of a weapon that can evolve | a small bronze hand bell, struck with wood or a wrapped mallet | small, soft and warm, damped at once |
| all | Thunder Bell (weapon) | a bronze hand bell struck hard | small, bright, cracked, cut off |
| all | Doom Bell (the evolved weapon) | a large dark bronze bell | large, low and rough, damped |
| all | an evolution, and the flash of Radiant Glory | one large bronze bell in a hall | large and warm, the only bell that swells |

### 4.2 What the competitors do

All STATED, from the pages named, read Dec 2, 2026 by the practice researcher (`sound_practice_researcher/PRACTICE.md` part 2 has the words of each page).

| Game | Music | At a boss | At a chest | Effects | The horde |
|---|---|---|---|---|---|
| Vampire Survivors | 55 tracks in the base game, one for each stage ([its wiki](https://vampire.survivors.wiki/w/Music)) | named boss tracks exist | a jingle in three lengths, for 1, 3 and 5 items; the stage music stops for it | count UNKNOWN | regular enemies are reported silent on death; bosses have a death cry (a third party page, basis not given) |
| Halls of Torment | 17 tracks: 6 stage tracks of 5:56 to 8:05, 1 camp, 9 for one character ([its wiki](https://hot.fandom.com/wiki/Soundtrack)) | one shared track, 1:41 | UNKNOWN | UNKNOWN | UNKNOWN |
| Survivor.io | 16 entries in a fan upload: 10 mission tracks of 62 to 102 seconds, 2 boss tracks ([the upload](https://www.youtube.com/watch?v=kFonwQTDKoQ); lengths MEASURED from its timestamps) | two boss tracks | UNKNOWN | UNKNOWN | UNKNOWN |
| Brotato | 11 tracks: 6 licensed stock tracks and 5 composed so that streamers get no claims ([a count of the game's files](https://teemo.dev/game-design/brotato/systems/content-inventory-and-unused-data/)) | UNKNOWN | UNKNOWN | 168 effect files; weapons have `usually three to five variants played at random` | limits `Not publicly documented` |
| 20 Minutes Till Dawn | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | a review calls the kill sound on every enemy a `cacophony` ([Way Too Many Games](https://waytoomany.games/2023/12/30/review-20-minutes-till-dawn-switch/)) |

- STATED: the maker of Vampire Survivors on the chest: `I put a lot of work into making a super rewarding and over-the-top treasure chest animation that matches a catchy little sound.` ([Android Police](https://www.androidpolice.com/vampire-survivors-developer-interview/), read Dec 2, 2026). Players and press name three sounds of that game: the gem, the chest and the level-up.
- UNKNOWN for every one of these games: a published limit on how many copies of a sound play at once, and a published range of pitch variation.

What this file takes from the record (PROPOSAL):

1. One music loop for each land, one shared boss track, one lord track, one home track (the pattern of Halls of Torment and Survivor.io).
2. The chest is the reward sound of the game: three peaks, for one, three and five items (group R), and the music drops under it.
3. Regular enemies do not each get a death sound. They share sounds by what the body is made of, under a strict limit (5.3, 5.4).
4. A sound heard many times a second is short, soft and varied, or it is limited.
5. Gems step up in pitch in code as they chain, from the same takes, which costs no credit.

### 4.3 The size of the list beside other games

- MEASURED: this list holds {{= n(C['sfx_cues']) }} sounds, {{= n(C['sfx_takes']) }} files once the takes are counted. Without the bosses, giants and lords it is {{= n(C['sfx_cues'] - bg['B']['cues'] - bg['D']['cues']) }} sounds.
- STATED: one shipped game of the kind, Brotato, holds 168 effect files ([a count of the game's files](https://teemo.dev/game-design/brotato/systems/content-inventory-and-unused-data/), read Dec 2, 2026).
- STATED: general advice puts `A full-length action or RPG indie game` at 400 to 800 files `once you account for variations` ([Free Game Design Tools](https://freegamedesigntools.com/sfx-prompt-builder/), read Dec 2, 2026; an advice page that names no evidence).
- Why this list is larger (MEASURED): the plan has 72 boss and giant cards that name {{= n(B['group_b']['items']) }} sounds between them, and 8 lords with 55 attack cards (MEASURED by the lord reader's script). Groups B and D are {{= n(bg['B']['cues'] + bg['D']['cues']) }} of the {{= n(C['sfx_cues']) }} sounds. The tiers are how the list is cut to a smaller size: `must` alone is {{= n(B['summary']['must']['cues']) }} sounds.

## 5. How sound is made and played

Each rule gives its place in the plan, or is marked PROPOSAL.

### 5.1 The source

- PROPOSAL (Project Planner): every sound effect and every ambience bed is generated with ElevenLabs sound effects, under the one budget. One source gives the game one character. The builder is a model and cannot hear, so a sound made from a written description is more dependable than a sample picked unheard from a library. The rights are one licence, not a record for every file. A free-library sound is a fallback only, and only with Brandon's yes.
- STATED: sounds made on any paid ElevenLabs plan may be used in commercial projects with no royalty, and the page names video games; sounds made on the Free plan may not; the licence for what was made during a paid plan lasts after the plan ends (`STORES.md` section 7, Sound (S16); [ElevenLabs, Sound Effects](https://elevenlabs.io/sound-effects) and [ElevenLabs, Terms of Use](https://elevenlabs.io/terms-of-use), read Dec 2, 2026).
- STATED: `A ledger names every picture and every sound with its tool, account, plan and date.` (`STORES.md` section 4, Rights). Section 10 of this file is that ledger for sound.
- PROPOSAL: every call is made by a script through the ElevenLabs API, one sound a request, with the length set, the loop switch set for loops, and the model named as `eleven_text_to_sound_v3`. STATED: the older model is still the API's default and is removed on March 1, 2027 ([ElevenLabs, sound effects capability page](https://elevenlabs.io/docs/overview/capabilities/sound-effects), read Dec 2, 2026).
- STATED: a generated sound is at most 30 seconds long and, by the API page, at least 0.5 seconds; a description is at most 450 characters in the web app; there is no field for what to leave out, so each description ends with what to leave out ([ElevenLabs, API page](https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert) and [ElevenLabs, product guide](https://elevenlabs.io/docs/eleven-creative/playground/sound-effects), read Dec 2, 2026). MEASURED: the longest description in the list is {{= max(len(c['sounds_like']) for c in cues if c['id'] not in music) if cues else 0 }} characters and the longest sound effect is {{= s(max([float(c['length_s']) for c in cues if c['id'] not in music] or [0])) }} seconds.
- PROPOSAL: a cue shorter than 0.5 seconds is generated at 0.5 seconds and trimmed on the machine, which costs nothing.

### 5.2 Takes and variation

- PROPOSAL (Project Planner): a sound heard many times a second has up to 5 takes; the fourth and fifth are bought in tier `should`. A row that is a set of surfaces (the rows of `SETS.tsv`: B001, seven walls; M010, six grounds) is bought whole in the tier of its row. Each take is the only take of its surface, so it is a first take and not a further take. The rule that the fourth and later takes of a `must` sound are bought in `should` does not reach it (rulings of Project Planner, Dec 2, 12:52 PM and 1:07 PM): the seven walls of B001 are bought in `must` and the six grounds of M010 in `could`. A sound heard about once a second has up to 3. A rare sound has 1. The two rows with more takes are the two sets (below). MEASURED among the {{= n(C['sfx_cues']) }} sound effects (the {{= len(music) }} rows of the music list, {{= C['music_tracks'] }} tracks and {{= C['stingers'] }} stingers, one take each, are rows of `cues.tsv` too and are not counted here): {{= '; '.join('%s with %d %s' % (n(tk(k)), k, 'take' if k == 1 else 'takes') for k in [1, 2, 3, 4, 5, 6, 7, 8] if tk(k)) }}.
- STATED: the published advice is 3 to 5 takes of a frequent sound (`record or generate three to five versions of a frequent sound and pick a different one each time, never the same one twice in a row`, [Marrable, game audio basics](https://comfyengine.org/blog/game-audio-basics/), read Dec 2, 2026), and Brotato ships 3 to 5 for each weapon (section 4.2). UNKNOWN: any study that compares 3 takes with 5.
- A take is a different recording of the same sound, and every take is kept. A second try of a failed sound is not a take; it comes from the reserve (section 10).
- PROPOSAL, done in code at no credit: the same take never plays twice in a row; hits, shots and footfalls play at a random rate between 0.94 and 1.06 (STATED range, the same page) and within about 2 dB of loudness; pickups that chain step up in pitch and reset after a pause; a family sound is pitched down for a larger body and up for a smaller one.
- PROPOSAL: a sound that carries meaning has one take and no change of pitch or loudness (5.9).
- A row with more than 5 takes in the list is a set of different surfaces under one name, not a sound heard more often; its name says so. MEASURED: {{= len([c for c in cues if c['id'] not in music and int(c['takes']) > 5]) }} such: {{= '; '.join(c['id'] + ', ' + c['takes'] + ' takes, ' + c['name'] for c in cues if c['id'] not in music and int(c['takes']) > 5) }}. PROPOSAL of the writer: a set is sent once a take, each take with its own words, which name its surface; the words of every take stand in `SETS.tsv` (MEASURED: {{= len(open('SETS.tsv').read().strip().split(chr(10))) - 1 }} lines).
- PROPOSAL of Project Planner (Dec 2, 2026; `research/round7/lead/sound/CHECK-TASK.md`, point 7: `every loop is marked as a loop and is at least 4 s long`): every loop is generated at {{= R['proposals']['loop_min_s'] }} s or longer, so that it is not heard as a rhythm; a loop that plays for a shorter time is cut by code, and a single step that code repeats is a one-shot. A loop holds no single event that comes round (a creak, a pop, a spark tick). MEASURED: {{= len([c for c in cues if c['id'] not in music and c['loop'] == 'loop']) }} loops among the effects, the shortest {{= s(min(float(c['length_s']) for c in cues if c['id'] not in music and c['loop'] == 'loop')) }} s.
- No length in the list is under 0.1 s. A sound shorter than the generator's shortest length (0.5 s, section 5.1) is generated at that length and trimmed.

### 5.3 Families for the horde

- PROPOSAL (Project Planner): regular enemies share sounds in families, by what the body is made of (struck, and falls) and by how it moves or attacks. An enemy is named in the map of section 8 with the family sounds it uses; none has a sound of its own unless the plan names one.
- STATED for the reason: Vampire Survivors is reported to keep regular enemies silent on death, and 20 Minutes Till Dawn is faulted for a kill sound on every enemy (section 4.2).
- PROPOSAL: the whole field falling at a warning is one massed sound, not one for each body.
- PROPOSAL: elites share an arrival, a hit, a death and a reward sound; each elite's signature attack has its own tell and strike.
- PROPOSAL for bosses and giants (ruling of Project Planner, Dec 2): a sound is its own where only that body makes it (its voice, its signature attack, its own prop) and shared where many bodies make it (a bow release, a falling whistle, steps on one land's floor), with pitch and loudness varied in code. The floor for every card: the tell of its signature, the hit of its signature and its death are its own and `must`.
- MEASURED: of the {{= n(B['group_b']['items']) }} sounds the 72 cards name, {{= n(B['group_b']['own_items']) }} have a sound of their own and {{= n(B['group_b']['shared_items']) }} share a family sound; {{= B['group_b']['items_no_cue'] }} have none. The two readings side by side are in section 9.2.
- PROPOSAL (rulings of Project Planner, Dec 2), the entry of a boss or giant. The elite and boss reader read each of the {{= sum(len(v) for v in rep['entry_classes'].values()) }} Entry lines and classed it (MEASURED, its `build_report.json`, key `entry_classes`): {{= len(rep['entry_classes']['wall']) }} come through the ring wall, {{= len(rep['entry_classes']['above']) }} from above, {{= len(rep['entry_classes']['ground']) }} out of the ground, {{= len(rep['entry_classes']['own']) }} in a way of their own. Through the wall: one shared sound of {{= [c for c in cues if c['id'] == 'B001'][0]['takes'] }} takes (B001), one for each wall outside land 4, each take with its wall named (`SETS.tsv`); the land 4 cards have a family sound of their own. From above: one sound. Out of the ground: one sound, and a second for land 3, where the ground is mud and water. A body that steps in over the ring, or through a thing it grew, plays no shared sound; two such bodies whose cards draw no prop at entry have a short entry sound of their own (Hollow Sentinel, Giant Snow Stalker). A prop that a card's Entry line draws sounds at entry, with its key pose, whether or not the same sound is a tell later; no new cue is made for it. STATED for the reason (`ENEMIES-bosses.md`, line 99): `the marks and sounds say it`; at entry there is no mark.
- PROPOSAL (ruling of Project Planner, Dec 2), the death of a boss or giant: every card has its own death sound of 1.0 s. STATED (`ENEMIES-bosses.md`, line 231): `the 1.0 s fall and fade`. The tail that rings on belongs to the one shared layer under every boss death ({{= ', '.join(c['id'] + ', ' + c['length_s'] + ' s' for c in cues if c['name'].startswith('boss dies')) }}), not to the card's own sound.
- PROPOSAL (ruling of Project Planner, Dec 2), the flinch: three shared sounds by what the body is made of are the sound of every flinch. A sound that a card's Flinch pose names is laid over the shared sound where the prop is already an item of the card, and has a row of its own (`should`, 0.3 s, 2 takes) where it is not. It does not play on every flinch: the build sets the shortest gap between two plays and tunes it at the play stop.
- PROPOSAL (ruling of Project Planner, Dec 2): an attack that a card inherits from its kit sounds as the kit says where the card names no sound for it, with one family row for the kit. The burrowers' travel loop, and the wind-up and the strike of their Erupt, are each made in four takes by ground from one recipe.
- PROPOSAL (ruling of Project Planner, 12:08 PM): the strike of a boss attack that has no strike sound of its own takes the shared strike sound of its kind of blow. MEASURED by the reader (`build_report.json`, key `strikes`): of the 192 attacks of the 48 boss cards, {{= rep['strikes']['attack rows with no strike row before'] }} had no strike sound; {{= rep['strikes']['kind rows added'] }} shared strike rows were added (`should`, 2 takes each), which serve {{= rep['strikes']['served by a kind row'] }} of them; {{= rep['strikes']['served by the B1 or S1 strike (B4, S4)'] }} play the strike of the same card's first attack once for each lane; {{= rep['strikes']['helper calls (W1, W4, S3)'] }} only call helpers and have no strike sound (a rule of play, section 8). The words of the strike rows are the reader's: the kit names no strike sound.
- PROPOSAL for lords: each of the 8 lords has its own entrance and death, and each of its attack cards its own tell; one strike sound for each element stands in until a strike's own sound is made.
- PROPOSAL: the bells of lands 3 and 8 follow the order of size and pitch in section 4.1, rule 6. Whether the order holds by ear is UNKNOWN until the first listening stop.
- PROPOSAL (ruling of Project Planner, Dec 2): the elite form of a regular enemy's move plays the regular's sound one fixed step lower, set once here: a playback rate of 0.89, about two semitones down (the number is a PROPOSAL of the writer). MEASURED: 15 of the 17 elite and giant cards of the behaviours file do this and 2 add a short sound of their own.

### 5.4 How many sounds play at once, and which wins

Starting values, to be tuned on a real phone at the second play review. The kind of rule is STATED by the pages named; the numbers are a PROPOSAL of the practice researcher (`PRACTICE.md` part 3.2), taken up by Project Planner.

- STATED: on a phone `We consider the risk zone to be in the range of 20 to 30 simultaneous voices.` ([Audiokinetic blog](https://www.audiokinetic.com/en/blog/mobile-audio-challenges-and-solutions/), read Dec 2, 2026). STATED: `Cap it at two or three and drop the rest, or let a new one cut off the oldest.` ([Marrable, game audio basics](https://comfyengine.org/blog/game-audio-basics/), read Dec 2, 2026).
- PROPOSAL: at most 16 effect voices beside the music and one ambience bed.
- PROPOSAL: of the same sound at once, at most 3 for a weapon, 2 for an enemy family, 1 for an interface sound. A new play replaces the oldest.
- PROPOSAL for every hit and status row: at most 3 voices for a hit row; one play for an attack inside 0.05 s however many bodies it strikes; a status sound only when the status takes hold; no sound for a tick of damage.
- PROPOSAL (ruling of Project Planner, Dec 2): a tell sound whose attack is cleared fades out in about 80 ms and is not cut. STATED (`ENEMIES-bosses.md`, line 228): `A flinch never moves the body and never restarts, retargets or delays a tell, a strike or a recovery.` So a flinch sound never cuts or restarts a tell sound.
- PROPOSAL (ruling of Project Planner, Dec 2, 12:40 PM), the tell rule: a tell sound starts on the first frame of its tell, or on the pose its row names. It need not fill the tell, and it is never longer than its tell; the picture carries the rest, and the strike sound lands on the strike. Where a body makes one unbroken sound from its tell into its strike, the row is one file as long as the two together, and the strike has no second sound. It starts on the first frame of the tell and is never longer than the two together. There are four such rows, and each says so in its own moment: B142, B185, B409, B589 (PROPOSAL; rulings of Project Planner, Dec 2, 12:58 PM and 1:22 PM; found by the coverage checker). If the attack is cleared before the strike, the fade rule of this section holds. For B142, B409 and B589 the check of the row says where the hardest point of the sound falls (the peak of the whine, the flare, the wing blow): at the end of the tell, 0.9 s, within 0.05 s; a take that misses is moved by trimming or padding its head on the machine, at no credit. B185 is one scream with no point to place. The reason: a cue at the start gives the player the longest time to act. MEASURED: {{= C['tell_marks'] }} rows whose sound is much shorter than its tell say in their own moment that the rest of the tell is silent on purpose.
- PROPOSAL: the escape bar's tick is played by the bar's clock, one tick a step.
- PROPOSAL: the gem tick is held to about ten a second, and a flood of gems is one sound. About three mount effects sound at once. The hurt sound always wins.
- PROPOSAL, 7 groups of priority, highest first: 1 warnings and hurt; 2 rewards (chest, level up, evolution); 3 the knight's weapons; 4 elites, bosses and lords; 5 regular enemy families; 6 pickups; 7 ambience. A lower group never takes a voice from a higher one.
- UNKNOWN: how many voices a phone browser carries before it stutters. No page gave a number; it is measured on the target phones.

### 5.5 Loudness

- PROPOSAL: the whole mix aims at -16 to -18 LUFS over a full run, measured on a recording of real play, with the true peak not above -1 dB. STATED for the aim: `Follow the Sony (-18 LUFS) and Google Developers (-16 LUFS) recommendations for the mix level.` ([Audiokinetic blog](https://www.audiokinetic.com/en/blog/mobile-audio-challenges-and-solutions/), read Dec 2, 2026); the peak `should not not be higher than -1 dB` (the page's own letters, a slip of the page; [Tim Reichert](https://tim-reichert.com/your-game-is-too-loud/), read Dec 2, 2026).
- PROPOSAL: each file is delivered at an even level and the balance is made in code by group. A limiter on the master holds the peak when the horde is thick.
- PROPOSAL: ambience follows the Effects slider and sits low in the mix. There is no fourth slider.
- PROPOSAL: one mix for speaker and headphones in the first build.
- UNKNOWN until Brandon listens: every level named here. A model can measure loudness and peaks; it cannot hear a mix.

### 5.6 Music and how it changes

- PROPOSAL: one track plays at a time: the land's track in a level, the boss track from ring lock to the boss's death, the lord track in a lord fight, the home track in the menus. The changes are made in code (a fade out, a fade in) and cost no credit.
- STATED (`ENEMIES-bosses.md`, `### The 3 second warning`, line 59): `What the rider hears: one war horn of the land, low and long, then two drum beats at 1.0 s and 2.0 s.` PROPOSAL: the horn and the drum are sound effects, the same every time in a land; no music track holds a horn, so the warning is never doubled.
- PROPOSAL: before a lord there is no horn. The two drum beats sound, then the lord's own entrance sound alone, with no music under it.
- PROPOSAL: the music drops 6 dB under a warning and the level-up hand, and further under the chest. STATED for the starting value: the default of a common tool is -6 dB with one second to recover ([Audiokinetic, auto-ducking](https://www.audiokinetic.com/library/edge/?source=Help&id=auto_ducking_tab), read Dec 2, 2026).
- PROPOSAL of Partner (Dec 2, 2026), taken by Project Planner; the plan was silent: while the Pause panel is open the music turns down and stays on. The drop is 6 dB, the value under the level-up hand, and the value is tried at the first listening stop (10.4). The map already holds the rule of play (`coverage.tsv`, the row `Music change: Pause, and the app in the background`): `Code lowers and dulls the music on Pause`. The dulling is a PROPOSAL of the land reader and is tried at the same stop.
- PROPOSAL: Victory and Defeat are one stinger each: the screen's sound and the stinger are the same piece, listed once, with the music (section 7). After the stinger the screen's own piece plays and keeps playing while the screen is up, S024 on Victory and S026 on Defeat (section 7); he was told so (the Music Plan: `The win and loss pieces keep playing while the screen is up`).
- PROPOSAL of Project Planner (Dec 2, 12:40 PM): the {{= C['stingers'] }} stingers ({{= ', '.join(B['stingers']['ids']) }}) are music, not effects, and stand on the music line (sections 7 and 9.4). Their source is the source of the music: supplied with his tracks, or cut on the build machine from the head or the end of a track at no credit. The third way, generated with the music, fell away when he decided to supply the music (Dec 2, 2026). The reason: a stinger is a piece of music and has to be in the key and the instruments of the track around it; an effect made apart from the music cannot promise that. Every moment of a stinger keeps a sound effect of its own (the table in section 7), so a player with Music at 0 still hears the moment.
- PROPOSAL of Project Planner (Dec 2, 12:40 PM): the wordless voices of the lord of land 8 (D142, D149, D156, D160) are many voices on one held note, not a chord; where a row steps up it is the same note, higher. The pillars of D076 are one low sustained tone. The build tunes these voice sounds to the key of the lord track on the machine (a shift of pitch, no credit).
- STATED (`GAME-PLAN-settings.md`, the settings table): music starts at 80 of 100 `so boss tells and hits stay clear`.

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
- PROPOSAL (ruling of Project Planner, Dec 2, 12:40 PM): this file adds no setting. The ambience beds, the eight war horns (S009 to S016) and the warning drum (S017) follow Effects volume. The reason: a player with Music at 0 and Effects on must still hear the boss warning, which is a sound effect (5.6) and a cue that carries meaning (5.9). The looping tracks and the {{= C['stingers'] }} stingers ({{= ', '.join(B['stingers']['ids']) }}) follow Music volume; the moment of each stinger keeps a sound on Effects volume (the table in section 7). STATED (`PRACTICE.md`, line 207, a player of a game of this kind): `Background music off, sound effects on.`

### 5.8 Phones

Rules for the build, each a PROPOSAL of Project Planner on the STATED page named. `PRACTICE.md` part 3.4 and 3.5 hold the words of each page.

1. The silent switch of an iPhone is obeyed. STATED (Apple): people who silence a phone `also want to silence nonessential sounds, such as keyboard clicks, sound effects, game soundtracks` ([Apple, Playing audio](https://developer.apple.com/design/human-interface-guidelines/playing-audio), read Dec 2, 2026). All game sound, music included, goes through the audio engine; no audio element is used, because an element keeps playing when the switch is on silent ([WebKit bug 237322](https://bugs.webkit.org/show_bug.cgi?id=237322), read Dec 2, 2026).
2. Every file is an MP3. STATED: ElevenLabs delivers a loop as MP3 only (`PRACTICE.md` part 1.2), and MP3 plays in every browser ([MDN, audio codecs](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs), read Dec 2, 2026). PROPOSAL of Project Planner (Dec 2, 2026): a supplied music track is kept in the repo as it came; the file the game loads is an MP3 copy that a build script makes from it (he was told, in the Music Plan's words: `The Builder makes the small web copies.`).
3. Every sound is decoded into memory before the first fight and played from there. A loop is looped in memory, between two loop points that a build script measures and writes beside the file, so that it repeats with no gap. Only the playing music track is held decoded. PROPOSAL of Project Planner (Dec 2, 2026): a supplied track is used at its own length (section 7) and can be long. The Music Plan asks for `2 minutes at least for a land, longer is better`, and the stage tracks of Halls of Torment run 5:56 to 8:05 (STATED, section 4.2). MEASURED: computed: held decoded, a stereo track of 7 minutes at 44,100 samples a second in 32-bit samples is 420 x 44,100 x 2 x 4 = {{= n(420 * 44100 * 2 * 4) }} bytes, about {{= n(round(420 * 44100 * 2 * 4 / 1000000)) }} MB. So how a long track is held on a phone (whole, at a lower rate, in mono, or in parts) is the Builder's to decide and to measure on a phone; UNKNOWN today. And the boss track must be ready at ring lock: the warning before a boss gives 3.0 s (5.6).
4. No sound before the first tap. STATED: the audio engine starts `suspended` until a touch ([Chrome, autoplay](https://developer.chrome.com/blog/autoplay/), read Dec 2, 2026). The Title has a control to press before any fight (STATED, `GAME-PLAN-systems.md` section 2, point 1).
5. In the background the game is silent. STATED (`GAME-PLAN-settings.md`): `audio_mute_background`, default on. When the app is hidden or a call comes, the run pauses and the audio engine is suspended; sound returns when the player taps to go on.
6. Under a full-screen ad the game makes no sound. The game's sound fades and the engine is suspended before the ad shows, and resumes when it closes. STATED: `be sure to pause any audio output being produced by your app` ([Google, AdMob](https://developers.google.com/admob/ios/interstitial), read Dec 2, 2026). The rise sound after an ad waits for the gate, 0.3 s at most. No sound plays while an ad is awaited. STATED (`STORES.md`, line 176): the gate `silences and restores the game's sound round anything that covers the whole screen`. Under the store's purchase sheet the game adds no sound of its own: the menu's music and air carry on unchanged; if the phone takes the sound away they fade out in about 0.2 seconds and come back the same way when the sheet is gone (ruling of Project Planner, Dec 2, 1:33 PM; these are the words of the rule row of the map, STO:7). UNKNOWN: whether a store's purchase sheet takes the game's sound on an iPhone or on an Android phone. No page was read on it. It is measured on a device with the store build, where the packs are on; the showcase build holds no purchase code. A state of a pack's page that the game reads with no press, and the store's own sign-in sheet, have no sound either: a state of a page is read, not announced, and the store's sheets are the phone's (ruling of Project Planner, Dec 2, 1:22 PM; 11.2, point 16).
7. The player's own music keeps playing beside the game on iPhone, since the game's sound stays of the `ambient` kind (STATED, the same Apple page). On Android this is UNKNOWN and is tried on a phone.

Tests on real phones (PROPOSAL):

1. The silent switch: on silent, no game sound and no music.
2. A loop of each kind (a bed, a music track) heard through three turns: no gap at the join.
3. A call and a return from the background: silence, then sound again after the tap.
4. The ad's loudness: on iPhone the ad follows Master volume; on Android what happens is recorded.
5. The thick of a late level: no stutter, no dropped warning, with the limits of 5.4.

Outside this list: the touch feedback of the phone (vibration). The plan has no setting and no list of events for it on a phone; `gamepad_vibration` is for a controller (5.7). It is not a sound and has no row here.

### 5.9 Nothing a player needs is in sound alone

- STATED (`GAME-PLAN-systems.md` section 13): `The cues that carry meaning (boss warning, hurt, a save that failed, Collect) are the same every time and each also has a picture: a banner, an outline pulse, the save banner, the summary. Nothing a player needs is in sound alone, and with flashing Off no cue is a bright flash.`
- STATED (the same place): a save that fails while the ride is live gives its sound and its banner together on the first screen after it where the banner stands, `so the sound is never heard without its picture`.
- PROPOSAL: `the same every time` is kept by giving every cue that carries meaning one take and no change of pitch or loudness in code. In the list these are the cues with one take in the groups of warnings, hurt, rewards and saves. A purchase is among them: the sound of money spent has one take (PROPOSAL of the writer after the numbers checker's reading, 12:05 PM; his to overrule).
- PROPOSAL: the game is fully playable with the sound off. Every sound in this file doubles something that is drawn.

## 6. The list

Every row is a PROPOSAL of Project Planner unless the plan already had it; where the plan's own words name a sound, the place is in `cues.tsv` (column `from_rows`) and `coverage.tsv` (column `plan_ref`). The column of what it sounds like is the exact text given to the generator. The check a model can make on each file without hearing it is in `cues.tsv` (column `check`).

MEASURED: {{= C['sfx_cues'] }} sounds, {{= C['sfx_takes'] }} takes; {{= C['loops'] }} loops and {{= C['one_shots'] }} one-shots.

### 6.1 Knight and mount (M)

{{TABLE:M}}

### 6.2 Weapons (W)

{{TABLE:W}}

### 6.3 Mutations, relics and other effects on the rider (X)

{{TABLE:X}}

### 6.4 Regular enemies (E)

{{TABLE:E}}

### 6.5 Elites (L)

{{TABLE:L}}

### 6.6 Bosses and giants (B)

{{TABLE:B}}

### 6.7 Lords (D)

{{TABLE:D}}

### 6.8 Pickups (P)

{{TABLE:P}}

### 6.9 Interface (U)

{{TABLE:U}}

### 6.10 Cards, chests, rewards and milestones (R)

{{TABLE:R}}

### 6.11 Ambience of a place (A)

{{TABLE:A}}

### 6.12 The boss warning: war horns and drum (S)

The music tracks and the stingers carry S numbers too; they are music and stand in section 7.

{{TABLE:S}}

## 7. The music list

- Decided by him on Dec 2, 2026: supplied, 0 credits, no music is generated (HIS, Dec 2, 2026, 2:03 PM MT: "I'll be supplying royalty, free music that is completely allowed for this product"; section 2). PROPOSAL: all of it from one composer or one pack, so that the eight lands sound like one game. The generated line is kept in 9.4 as a record of what he did not choose. The two sources are not mixed.
- Which tracks: he picks them himself (HIS, Dec 2, 2026, 2:07 PM MT: "I'll go through the royalty, free music and pick out some tracks."; section 2). PROPOSAL: a list was put to him on Dec 2, 2026 by Partner with Project Planner (the Music Plan; it went to him on Dec 2, 2026, at 2:30 PM MT as version 2, the document `Dusk Knight - Music Plan` in Partner's chat (STATED by Partner to Project Planner), and the copy is `MUSIC-PLAN.md`): 13 places, which are this file's {{= B['music_by_tier']['must']['tracks'] }} `must` tracks with the Victory screen (S024) and the Defeat screen (S026), and six extras in this order: the Dawn Archon (S021), a second track for each land from level 6 (not in this list and no row is added; what the build does with one is said below), the ending (S032), the credits (S033), the World Map (S028), the Store (S029). The first six to find: home, land 1, boss, lord, Victory, Defeat.
- PROPOSAL of Partner with Project Planner (the Music Plan, `How to hand them over`): before the build chat exists he gives the files to Project Planner, who lays them in the repo and names them in `sound.musicFiles` of the config; from the start of the build chat on he gives them to the build chat, and the Builder takes each in by the kit's rule (`kit/06-ASSETS.md`, `Music and sounds`) and names it in `sound.musicFiles`. No addendum is needed for a music file. This list keeps its {{= C['music_tracks'] }} rows; the tiers of the table are for the generated line and are not changed.
- The places of the Music Plan and the rows of this list, so that a file he names by its place finds its row (MEASURED: `MUSIC-PLAN.md`, its table `The 13 tracks` and its list of extras, read against `cues.tsv` by the writer's script):

| Place in the Music Plan | Its name there | Row here |
|---|---|---|
| 1 | `Menu` | S027 |
| 2 | `Borderland Keep` | S001 |
| 3 | `Boss` | S018 |
| 4 | `Lord` | S020 |
| 5 | `Win` | S024 |
| 6 | `Loss` | S026 |
| 7 | `Blackwood Weald` | S002 |
| 8 | `Blighted Mire` | S003 |
| 9 | `Scorched Wastes` | S004 |
| 10 | `Frostpeak Pass` | S005 |
| 11 | `Ashen Citadel` | S006 |
| 12 | `Gloaming Glade` | S007 |
| 13 | `Highdawn Terrace` | S008 |
| extra 1 | `A track of its own for the Dawn Archon` | S021 |
| extra 2 | `A second track for each land that takes over from level 6` | no row; plays in levels 6 to 10 of its land if he supplies it (below) |
| extra 3 | `The ending of the campaign` | S032 |
| extra 4 | `The credits` | S033 |
| extra 5 | `The world map` | S028 |
| extra 6 | `The store` | S029 |

He was told to name each file by its place; the document's example: `Dusk Knight - Music - Land 1 Borderland Keep`.

- What plays where he supplies no file (PROPOSAL of Project Planner): the World Map, the Store and the credits play the home track (S027 already says `every menu that has no track of its own`); the Dawn Archon's fight plays the lord track (S020); the ending plays the Victory piece (S024) once. A place of the 13 with no file yet is silent, the status says which, and music never holds a gate.
- PROPOSAL of Project Planner (Dec 2, 2026), following the Music Plan (`A second track for each land that takes over from level 6, when the veteran elites arrive`): if he supplies a second track for a land, it plays in levels 6 to 10 of that land and the land's first track plays in levels 1 to 5; the boss track and the lord track play as before. STATED for the level: the tougher tier of every regular and the veteran trim of every named elite start on level 6 of a land (`ENEMIES-rosters.md`, line 23, the bullet `Tougher tier from level 6`: `Every regular enemy gains a tougher tier starting on level 6 of its land`; `ENEMIES-elites.md`, line 24, the bullet `Level 6 veteran trim`: `Starting on Level 6 of each land, named elites appear in veteran trim`, and the 16 lines `Veteran trim from Level 6` under it). The file is named in `sound.musicFiles` under the land's row with the words second track. A land with one track plays it in all ten levels.
- What he was told to look for, so that the Builder knows what to expect of a supplied file (PROPOSAL, the Music Plan): instrumental only; no horn call (5.6); no tolling bell and no chime tune (4.1, point 6); it starts at once; it holds its energy; it can repeat; 2 minutes at least for a land and longer is better; Victory and Defeat as a calm piece of 1 minute or more, or a shorter one that can repeat; it leaves room for the sound effects; one composer or one pack where he can; the best file he can get (WAV where the site offers it, else the highest quality MP3); the separate layers of a track (stems) where a site offers them. PROPOSAL of Project Planner: nothing in this plan uses the layers; if he supplies them they are kept with the original and logged.
- The list below names the places of the music. A supplied track is used at its own length. STATED (`MUSIC-PLAN.md`, the table `The 13 tracks`): what he was asked for is longer than the generated line: `2 minutes or more, loops` for the menu, `2 to 3 minutes, loops` for the boss and `3 minutes or more` for the lord, so a supplied lord track of that length plays through once. The lengths in the table are for the generated line only, a record now (PROPOSAL): 120 seconds for each land track and the lord track, 90 for the boss track and the home track. Reasons: a level runs up to 15:00; 120 seconds is above the longest Survivor.io track measured (102 seconds); and a lord fight runs 132.3 to 179.8 seconds (STATED, `ENEMIES-lords.md`, Fight tempo, lines 763 to 778), so the lord track comes round at most once.
- Tiers (PROPOSAL): `must` is the eight land tracks, the boss track, the lord track and the home track, {{= B['music_by_tier']['must']['tracks'] }} tracks and {{= n(B['music_by_tier']['must']['seconds']) }} seconds. `should` adds {{= B['music_by_tier']['should']['tracks'] }} tracks, `could` {{= B['music_by_tier']['could']['tracks'] }}.
- The ending (45 seconds) and the credits (75 seconds) are placeholders of length, to be corrected when their text exists (UNKNOWN today).
- What this list asks of every track (PROPOSAL): no horn, no spoken word and no singing, with or without words (5.6; the Music Plan: `No singing, with or without words.`). What he supplies is used as it is (`kit/06-ASSETS.md`, `Music and sounds`).
- Beside the music, for the store film (STATED, read by the store sound reader, `store_sound_reader/NOTES.md` rows W12 and W13): both stores play the preview film muted by default (`By default, app previews play with the sound muted`, [Apple, app previews](https://developer.apple.com/app-store/app-previews/); `Your preview video may autoplay inline with muted audio up to 30 seconds`, [Google Play, preview assets](https://support.google.com/googleplay/android-developer/answer/9866151)). So the store film has to read with the sound off (PROPOSAL of Project Planner).
- The stingers (short musical marks: a boss beaten, a land cleared, Victory, Defeat, a mount won, a new land) stand here with the music and not in line 1 of the budget (PROPOSAL of Project Planner, Dec 2; the reason is in 5.6). They are supplied with his tracks or cut on the build machine from the head or the end of a track (5.6); the third way, generated, fell away with the generated music (9.4). They follow Music volume. The last column of their table names the sound effect that plays at the same moment on Effects volume.

{{MUSIC_TABLE}}

The stingers (MEASURED: {{= C['stingers'] }} rows; the IDs are the ones they had as effects):

{{STINGER_TABLE}}

## 8. The map: what uses which sound

The whole map is `coverage.tsv`: one row for every thing in the plan that makes sound, with where the plan has it and the IDs of the sounds it uses. MEASURED: {{= n(C['coverage_all']['things']) }} things ({{= n(C['coverage_all']['events']) }} events and {{= n(C['coverage_all']['members']) }} named members of families); {{= n(C['coverage_all']['things'] - C['coverage_all']['by_rule'] - C['coverage_all']['left_out'] - C['coverage_all']['no_cue']) }} use a sound, {{= C['coverage_all']['by_rule'] }} are answered by a rule of play with no sound file, {{= C['coverage_all']['left_out'] }} are left out on purpose and {{= C['coverage_all']['no_cue'] }} have no answer. The things left out are in section 11.1.

The families in full, so that every name can be found:

{{FAMILIES}}

## 9. The proposed budget

No number in this section is a charge measured on Brandon's account. The rates are what ElevenLabs publishes (STATED); the totals are arithmetic on those rates and on the list in section 6 (MEASURED: computed by `budget.py` from `cues.tsv` and `rates.json`; the full print is `BUDGET.txt`). The number itself is a PROPOSAL of Project Planner, and it is Brandon's to set.

### 9.1 The rate facts

{{RATE_FACTS}}

- STATED: the web app makes four sounds for one click; the API returns one sound for one request ([ElevenLabs, product guide](https://elevenlabs.io/docs/eleven-creative/playground/sound-effects) and [ElevenLabs, API page](https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert), read Dec 2, 2026). UNKNOWN from the official pages: whether the published 40 and 200 are the price of the web app's four sounds together or of one API sound.
- STATED: ElevenLabs' own pages disagree. Its API price page lists sound effects at `$0.12` for a minute, which works out to about 10 to 12 credits a second, a quarter of the 40 on its pricing page ([ElevenLabs, API pricing](https://elevenlabs.io/pricing/api), read Dec 2, 2026; MEASURED by the researcher's script, `PRACTICE.md` section 1.1). One outside test of the API on another account was charged 10 credits a second ([Ran This](https://ranthis.com/guides/elevenlabs-sound-effects), read Dec 2, 2026). The budget uses 40, the highest figure stated anywhere, so that it is a ceiling.
- STATED: a take that is thrown away costs the same as one that is kept, and no page promises credits back for a bad result ([ElevenLabs, pricing](https://elevenlabs.io/pricing) and [ElevenLabs, Terms of Use](https://elevenlabs.io/terms-of-use), read Dec 2, 2026).
- STATED: credits are shared by every ElevenLabs product on the account, so this budget is a share of the same balance his films use ([ElevenLabs, pricing](https://elevenlabs.io/pricing), read Dec 2, 2026; `studio-workflow/PERPLEXITY-FACTS.md`, Sound).

### 9.2 The arithmetic for the sound effects

- One take costs its length in seconds times {{= F['sfx_credits_per_second_set_length']['value'] }} credits. Every take is one paid call.
- PROPOSAL: the length is counted up to the next whole second. How a part of a second is charged is UNKNOWN on every official page, and most of the game's sounds are shorter than a second, so this is where a budget could be wrong. Counted this way it is a ceiling under any rounding.
- MEASURED: {{= B['sfx_cues'] }} sounds and {{= B['sfx_takes'] }} takes; {{= s(B['sfx_seconds_all_takes']) }} seconds of sound are generated, counted as {{= s(B['sfx_billed_seconds_all_takes']) }} seconds. One take of every sound is {{= n(B['sfx_first_takes']) }} credits; the further takes of the sounds heard most often (the second up to take {{= B['max_takes'] }}, and the takes of the two sets of surfaces after their first) are {{= n(B['sfx_more_takes']) }} more; together {{= n(B['sfx_all']) }} credits before the reserve.

{{BUDGET_BY_GROUP}}

Group B beside its other reading (MEASURED: computed by `budget.py` on the sheet of the elite and boss reader; the rule is a PROPOSAL of Project Planner, section 5.3). The 72 boss and giant cards name {{= n(B['group_b']['items']) }} items on their `Sounds needed` lines.

| Reading | Sounds | Takes | Credits before the reserve |
|---|---:|---:|---:|
| The card items under the rule: its own where one body makes it, shared where many do | {{= n(B['group_b']['cues_used_by_items']) }} | {{= n(B['group_b']['takes_used_by_items']) }} | {{= n(B['group_b']['credits_used_by_items']) }} |
| The same {{= n(B['group_b']['items']) }} items if each had a sound of its own | {{= n(B['group_b']['items']) }} | {{= n(B['group_b']['takes_if_545_own']) }} | {{= n(B['group_b']['credits_if_545_own']) }} |
| All of group B: the card items, the deaths the cards leave out, and the fight frame | {{= n(B['group_b']['group_cues']) }} | {{= n(B['group_b']['group_takes']) }} | {{= n(B['group_b']['group_credits']) }} |

Same rate, same lengths and same takes in every line.

### 9.3 The reserve for second tries

- PROPOSAL: {{= int(B['reserve_share'] * 100) }} of every 100 credits of sound effects are held back on top, for second tries of sounds that fail.
- Why a quarter: no failure rate has been measured on this project (UNKNOWN). A failed take is paid: `Credits are charged per generation and not per download` (STATED, [ElevenLabs, pricing](https://elevenlabs.io/pricing), read Dec 2, 2026) and `All sales are final` (STATED, [ElevenLabs, Terms of Use](https://elevenlabs.io/terms-of-use), read Dec 2, 2026). The animal voices of the nine mounts and the wordless voices of the bosses are the sounds most likely to fail (UNKNOWN until heard).
- A row that is a set of surfaces (B001, M010; `SETS.tsv`) is bought whole in the tier of its row, since each take is another sound and not a variation (ruling of Project Planner, Dec 2, 12:52 PM). So the figures of 9.5 count all seven takes of B001 in `must`; for every other `must` sound, takes 4 and up are bought in `should` (5.2).
- The share is corrected from the first batch Brandon hears. The reserve is spent last, one second try a sound at most, and only on a sound he has rejected (section 10). A voice that fails twice goes to a free library only with his yes.

### 9.4 The music line, both ways

A record of the line he did not choose: the music is decided by him on Dec 2, 2026: supplied, 0 credits, no music is generated, and the arithmetic below is kept so that the choice can be read. MEASURED (computed by `budget.py` at {{= n(F['music_credits_per_minute']['value']) }} credits a minute, a PROPOSAL on the STATED pages; ElevenLabs states `about 900 per minute`, [ElevenLabs, pricing](https://elevenlabs.io/pricing), read Dec 2, 2026):

| Tier | Tracks | Seconds | Credits if generated, one take |
|---|---:|---:|---:|
| must | {{= B['music_by_tier']['must']['tracks'] }} | {{= n(B['music_by_tier']['must']['seconds']) }} | {{= n(B['music_by_tier']['must']['credits']) }} |
| should | {{= B['music_by_tier']['should']['tracks'] }} | {{= n(B['music_by_tier']['should']['seconds']) }} | {{= n(B['music_by_tier']['should']['credits']) }} |
| could | {{= B['music_by_tier']['could']['tracks'] }} | {{= n(B['music_by_tier']['could']['seconds']) }} | {{= n(B['music_by_tier']['could']['credits']) }} |
| all | {{= B['music_tracks'] }} | {{= n(B['music_seconds']) }} | {{= n(B['music_credits']) }} |

- Supplied by Brandon (decided by him on Dec 2, 2026): 0 credits. No music is generated.
- Not chosen, a record: generated, one take of every track: {{= n(B['music_one_take_rounded']) }} credits. Two takes of every track: {{= n(B['music_two_takes_rounded']) }} credits. Music has no share held back: the second take is the reserve, priced whole.
- The {{= C['stingers'] }} stingers ({{= ', '.join(B['stingers']['ids']) }}): {{= s(B['stingers']['seconds']) }} seconds together. Supplied with his tracks, or cut from them on the build machine: 0 credits. The third way fell away with the generated music, and its figures are a record: generated with the music at the same rate, one take each: {{= n(B['stingers']['credits']) }} credits; two takes each: {{= n(2 * B['stingers']['credits']) }} (MEASURED: computed by `budget.py`; not in the track figures above). As sound effects they stood in line 1 at {{= n(B['stingers']['sfx_credits_were']) }} credits before the reserve; line 1 no longer holds them. STATED: a generated piece of music `Must be between 3000ms and 600000ms` ([ElevenLabs, compose music](https://elevenlabs.io/docs/api-reference/music/compose), read Dec 2, 2026), so a stinger under 3 seconds ({{= ', '.join(B['stingers']['short']) or 'none' }}) is generated at 3 seconds and cut, and is priced so here ({{= s(B['stingers']['gen_seconds']) }} seconds generated).

Two limits on generated music that are not credits, part of the same record (both STATED, [ElevenLabs, music terms](https://elevenlabs.io/music-terms), read Dec 2, 2026):

1. Music minutes a month, by plan; a take thrown away counts. The tracks are {{= s(B['music_minutes']) }} minutes in one take and {{= s(2 * B['music_minutes']) }} in two. Starter allows {{= R['music_monthly_generation_minutes']['Starter'] }} minutes a month, Creator {{= R['music_monthly_generation_minutes']['Creator'] }}, Pro {{= R['music_monthly_generation_minutes']['Pro'] }}.
2. The licence. Generated music may stay in an Indie Game: one that has earned under 500,000 dollars since release, from a publisher under 1,000,000 dollars a year. The music plans from Free to Pro are for individual use only (`STORES.md` section 7).

### 9.5 The totals and the proposed number

{{BUDGET_TOTALS}}

The calls of `must` ({{= n(B['summary']['must']['takes']) }}) are fewer than the takes of the `must` rows ({{= n(C['by_tier']['must']['takes']) }}): takes 4 and 5 of a `must` sound with five takes are bought in `should` (5.2).

The first thing to drop if the number must be smaller than the list (named and priced, not applied; a PROPOSAL of the elite and boss reader): a giant uses the family sounds of the regular enemy it is made from, lower in code, and keeps its own sound only for its giant-only move, and a Dread form adds one sound only. MEASURED (computed by `budget.py`): {{= n(B['group_b']['second_cut']['cues']) }} sounds, {{= n(B['group_b']['second_cut']['takes']) }} takes, {{= n(B['group_b']['second_cut']['credits']) }} credits before the reserve.

The list of Nov 27 beside this one. STATED (`research/round2/sound_asset_list.md`, `## Source split`, line 31, and the totals table, lines 154 to 158): that list had 193 cue IDs, of which 49 were paid candidates to be generated (67.0 seconds) and 144 were `free-library cues or local recipes` (line 31); its totals with a reserve of one fifth were 3,216 credits at the set-length rate and 11,760 at 200 a call. This list generates every sound, {{= n(C['sfx_cues']) }} of them, because one source gives the game one character, a model cannot pick a library sample by ear, and the rights are then one licence (5.1). That is why the number is larger. The tiers are there so that a smaller number can be said: `must` is what the game cannot be played without, `should` is what makes it feel finished, `could` is polish.

Rounded up means to the next {{= n(B['round_up_to']) }} credits, so that the number is easy to say and to check (PROPOSAL).

PROPOSAL, one number: {{= n(B['summary']['all three tiers']['effects_rounded']) }} credits for the sound effects of all three tiers, with the reserve. The same for `must` alone is {{= n(B['summary']['must']['effects_rounded']) }}, and for `must` and `should` {{= n(B['summary']['must and should']['effects_rounded']) }}. The music is supplied and adds 0 (decided by him on Dec 2, 2026). For the record, had it been generated too, the number would have been {{= 'UNKNOWN' if B['summary']['all three tiers']['all_rounded'] is None else n(B['summary']['all three tiers']['all_rounded']) }}.

A first number for the first batch alone (PROPOSAL of Project Planner; his to take or leave): {{= n(B['first_batch']['number']) }} credits pays for the {{= B['first_batch']['calls'] }} calls of the first minute of play ({{= n(B['first_batch']['credits']) }} credits, MEASURED: computed) and nothing else. The first batch is a stage of its own, the listening gate. Under a number that pays for `must` only, {{= B['first_batch']['scopes'][0]['batch_calls_outside'] }} of its calls are `should` sounds ({{= n(B['first_batch']['scopes'][0]['batch_credits_outside']) }} credits, MEASURED: computed) and come out of the reserve. With it Brandon hears the character, and the real charge is measured, before he sets the number for the rest. It costs him one more decision later. If he says one number for the whole list, the first batch is still the first thing made and the stop after it still holds.

For scale only (STATED: the price and the credits a month of each plan, [ElevenLabs, pricing](https://elevenlabs.io/pricing), read Dec 2, 2026; Brandon's own plan is UNKNOWN; MEASURED: the shares):

{{PLAN_SHARE}}

### 9.6 What the same list costs if the real charge is lower

Beside the budget, not the budget (MEASURED: computed; before the reserve):

{{BUDGET_BESIDE}}

The last column is the one outside test named in 9.1. It is shown so that the size of what is UNKNOWN can be seen: the real spend may be near a quarter of the proposed number. Credits that are not needed stay unspent.

### 9.7 What is UNKNOWN until the first authorized call is measured

1. His plan. It decides whether the sounds may ship (any paid plan), which file formats the API gives, and how many minutes of music could be generated in a month (a record now: no music is generated).
2. The real charge for a second of sound on his account, by the API, with the newest model: 40 as published, about 10 as reported, or another number.
3. How a part of a second is charged, and whether half a second is the shortest sound the API takes.
4. Whether a loop costs more (one report: no), and whether a call that fails or returns near silence is charged (one report: an error cost nothing, a silent clip was charged).
5. The real charge for a minute of music on his plan. It is no longer needed: no music is generated (decided by him on Dec 2, 2026).
6. How any sound sounds. A model cannot hear.

PROPOSAL: the first two paid calls are measured, and the arithmetic of this section is run again with the measured rate before the third call (section 10.1, point 3). One measured call proves that plan, that model and that length only.

## 10. How the credits are spent

The gate and the order are Brandon's own rules for ElevenLabs credits (STATED: his film-sound skill, sections `ElevenLabs Budget Gate` and `Sound-Effect Order`; house rule 17). What is added to them here is a PROPOSAL of Project Planner. STATED by Brandon (`studio-workflow/PERPLEXITY-FACTS.md`, Sound): `ElevenLabs credits are shared across the whole account. One build used about a month of credits by regenerating audio.` The steps below are built so that this cannot happen here.

### 10.1 The gate

1. No call before his number. Until Brandon states a number of credits for this game, no call is made, not even a test (house rule 17). His number, his words and the date are written in one file, and the generating script refuses to run without it. The first batch is the test he asked for (HIS, Dec 2, 2026, 2:00 PM MT; section 2); the first number proposed for it is {{= n(B['first_batch']['number']) }} credits (PROPOSAL of Project Planner); nothing more is made until he has listened and states the next number.
2. A key for this game alone, with the cap inside ElevenLabs. PROPOSAL: one API key is made for Dusk Knight, allowed to reach sound effects only (not music: none is generated, decided by him on Dec 2, 2026), with its own credit limit set to his number. STATED: `Requests that incur charges will fail after reaching this monthly limit.` ([ElevenLabs, API keys](https://elevenlabs.io/docs/api-reference/service-accounts/api-keys/update), read Dec 2, 2026). So the cap holds even if a script is wrong. By the page's words the limit is a monthly one: it starts again each month, so for a buy that runs over a month's end the script's own running total (below) is the cap for the whole, and the key's limit is set anew. The limit is on the key and does not cover the web app, so nothing for this game is generated in the web app.
3. The first two calls are measured. They are two sounds the game needs anyway: one `must` sound of one second and one ambience bed. The charge of each is read from the reply itself (STATED: the header `character-cost`, [ElevenLabs, API page](https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert), read Dec 2, 2026) and from the account's used credits before and after. Then `rates.json` is corrected, `budget.py` is run again, and the new arithmetic goes to Brandon before the third call. If the real charge is lower than the published one, the credits not needed stay unspent; they are not spent on anything else without his word.
4. A fixed list. The script generates from `ORDER.tsv` only: one line, one call. A sound that is not on the list cannot be generated.

### 10.2 The order

A stated number is spent like this (ruling of Project Planner, Dec 2, 12:40 PM): the list is first cut to the tiers the number pays for, and inside that cut every sound gets its first take before any sound gets a further take. The reason: further takes are bought after Brandon has heard first takes.

MEASURED (computed by `budget.py`; the whole list call by call, with a running total, is `ORDER.tsv`):

{{ORDER_STAGES}}

- His order (STATED, film-sound skill): one take of every ambience bed, one take of every key event, one take of every secondary sound, second takes of failed items only after the whole first pass. PROPOSAL for how it meets the three tiers: the `must` sounds are the key events and the `should` and `could` sounds are the secondary ones; inside each step the ambience beds come first.
- A set of surfaces (the rows of `SETS.tsv`: B001, seven walls; M010, six grounds) is bought whole in the tier of its row. Each take is the only take of its surface, so it is a first take and not a further take: every take of a set is bought in the stage of the first takes of its tier, straight after its first one (ruling of Project Planner, Dec 2, 1:07 PM, on a PROPOSAL of the numbers checker). 
- After every sound has its first take, the sounds heard most often get their further takes, the second first. These are different takes that are all kept, not second tries.
- A second try of a failed sound comes last, from the reserve, and only after Brandon has listened (10.4).
- The first batch stands before all of it (10.4), as a stage of its own, the listening gate. It is the first minute of play, so {{= B['first_batch']['by_tier']['should'] }} of its {{= B['first_batch']['calls'] }} calls are `should` sounds that a player hears in that minute.
- A number below the whole list is not spent by running down this order until it is used up. PROPOSAL: the list is first cut to the tiers that the number pays for (9.5), `could` first and then `should`, and that shorter list is spent in the same order with its own reserve. `ORDER.tsv` has the tier on every line, so the list is cut by a filter and not by hand. The reason: STATED (film-sound skill, `Sound-Effect Order`): `Generate sound effects in priority order so a cap cuts the least critical items first`; a further take of a `must` sound that plays many times a minute is needed more than a first take of a `should` sound. The skill's step 4, `Second takes of failed items only after the full first pass, within the remaining cap.`, speaks of a take that failed; a planned further take is an item of its tier. MEASURED (computed by `budget.py`, `BUDGET.txt` part 9): {{= '; '.join('a number for %s buys %s calls, %s credits, and a reserve of %s' % (x['name'], n(x['calls']), n(x['credits']), n(x['reserve'])) for x in B['first_batch']['scopes']) }}. The first batch is made whole under any number that pays for a tier whole: under a number for `must` alone its {{= B['first_batch']['scopes'][0]['batch_calls_outside'] }} calls of tier `should` ({{= n(B['first_batch']['scopes'][0]['batch_credits_outside']) }} credits) come out of the reserve.
- A number between two tiers (ruling of Project Planner, Dec 2, 12:40 PM): what is left after the whole tiers buys first takes of the next tier, in the order of the list, with their reserve at the same share of a quarter (9.3). A number that pays for no tier whole buys the first batch first, out of the number itself ({{= B['first_batch']['calls'] }} calls, {{= n(B['first_batch']['credits']) }} credits), and what is left buys first takes of `must` in the order of the list, with their reserve of a quarter; a number under the credits of the first batch buys nothing, `cut.py` says so in its sentence and the generating script makes no call; where a tier is paid whole the calls of the first batch outside the tiers paid whole come out of the reserve (PROPOSAL of Project Planner, ruling of Dec 2, 1:51 PM). A set of surfaces is never bought in part: where the number runs out inside a set, the cut falls before the set's first take. The generating script computes the cut from the stated number and prints it before the first call; `cut.py` is that arithmetic and makes no call. MEASURED (computed by `cut.py` on `ORDER.tsv`), an example only and not a proposed number: {{= B['cut_example']['words'] }}. The example does not move by the rule for sets, since no set stands in `should`.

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

PROPOSAL, three listening stops, tied to the three review stops of the build (a PROPOSAL of Project Planner that Brandon has not yet answered: the first playable run on stand-in art; the first finished land with its art, effects and sound; the whole game before the film is recorded):

1. The first minute of play. The first batch is every sound a player hears in the first minute of a run in land 1 (the gallop, the Greatsword and its hit, the land 1 bodies struck and falling, the gem, the level up and the hand, the hurt sound, the land's bed, its war horn and the drum, the buttons of the Title and of the pause) and one sound from each group that has none among them. MEASURED (computed by `budget.py`; the calls are marked in `ORDER.tsv` as the first batch): {{= B['first_batch']['calls'] }} calls, {{= n(B['first_batch']['credits']) }} credits. He hears them on a page and in the first playable run. Nothing else is generated until he has said that the character is right; if it is not, the descriptions are changed first.
2. The first finished land: every `must` sound, and all the sounds of land 1.
3. The whole game before the film: the whole first pass.

He is not asked to mark every sound. He plays, and names what sounds wrong. The page lets him hear any sound by its ID, with the loops played three times through so that the join can be heard. A sound he does not name is kept. Only a sound he rejects gets a second try.

## 11. What is cut, and what is still his

### 11.1 What has no sound, on purpose

- No spoken words (section 4.1).
- No sound for a tick of damage, for the counters of the HUD, or under an ad (5.4, 5.8).
- No touch feedback of the phone in this list (5.8).
- No strike sound for two regular enemies: the Night Owlkin (entry 20) and the Gloam Hound (entry 74). STATED (`ENEMIES-rosters.md`, lines 213 and 727): their strike is `silent`. Their wind-up sounds still play.
- The rows of the readers that were left out, each with its reason (MEASURED from `coverage.tsv`: {{= C['coverage_all']['left_out'] }} things are left out, the {{= len([r for r in cov if r['note'].startswith('left out') and r['kind'] == 'event']) }} events of this table and the {{= len([r for r in cov if r['note'].startswith('left out') and r['kind'] != 'event']) }} named members that stand under them):

{{LEFT_OUT}}

### 11.2 What the plan does not yet say (gaps found while the list was made)

Each is UNKNOWN in the plan today and is his to decide; the PROPOSAL beside it is what the list does until he does.

1. A warning sound for low health. The plan has none and the list has no row. PROPOSAL of the rider reader, held ready: one soft sound when health first falls under a set share, with a pulse on the health bar, tier `should`, not a loop. It waits for the plan to have the event and its picture.
2. The death of a boss that is not a lord: the plan gives it no bar and no ring of its own. The list gives every boss card its own death sound and one shared layer under it.
3. Where the player sees the lance couched and ready, and the Bulwark's block and recharge: no run screen shows them (MEASURED by the run reader's search of `SCREENS-run.md`). Their sounds are in group W; a sound with no picture breaks 5.9 until the picture exists. The block (W026, `must`) and the shield ready again (W027, `should`) keep their tiers (ruling of Project Planner, Dec 2, 12:40 PM): this is a gap of the plan, not of the list; the picture of the block and of the ready shield is not in the plan, and Project Planner carries it to Brandon.
4. The text of the ending and of the credits: the lengths of their music are placeholders (section 7).
5. The horn: line 59 of `ENEMIES-bosses.md` keeps the horn for the warning, yet line 490 gives the Warlord three short horn blasts, and four card items are horns. The list reads the two lines together (section 4.1, rule 4): the low, long war horn is the warning's alone, and a horn that a body carries is small, high and short.
6. One horn for each land (the list: eight of one recipe, all `must`, one take each) or one horn for the game. The plan's words are `one war horn of the land`.
7. Touch feedback on a phone. STATED: the plan names `haptics` among what the phone's one doorway does (`rulings/LR513.md`, line 103; `STORES.md`, lines 171 and 359), and `vibration` among the settings seen in another game (`GAME-PLAN-systems.md`, line 777, row D49). Its own setting, `gamepad_vibration`, is the controller's (`GAME-PLAN-settings.md`, line 53). MEASURED by a search of the plan for the words haptic and vibrat: no setting and no list of events for touch feedback on a phone. It is not a sound and has no row here (5.8).
8. The labels of the two sliders. STATED: `SCREENS-menus.md` line 541 has `Music` and `Effects`; the text keys have `Music volume` and `Effects volume` (`GAME-PLAN-text.md`, lines 642 and 643; `GAME-PLAN-settings.md`, lines 29 and 30). The text keys hold; this file uses them.
9. The file `boss-cards/LA8-dawnreach-terrace.md` carries an older name of the land that the plan calls Highdawn Terrace. MEASURED: 5 files of the plan at commit 5cf695e2 (`PLAN.md`, `README.md` and the folder `game-plan/`) point to that file name, so the name is the plan's to change, not this list's.
10. The 24 regular enemies of lands 7 and 8 are not drawn yet (`PROPOSAL, to be drawn` in `ENEMIES-rosters.md`). Their families are checked again when they are drawn.
11. Known limits of the boss and giant rows (STATED by the elite and boss reader, `elite_boss_sound_reader/NOTES.md`, section 10, point 8; none holds the list). (a) STATED (`ENEMIES-bosses.md`, line 524 and line 455): the row of guards of W4 does hurt along the row, and the band of S3 gives a Graze, so W4 and S3 are more than calls for helpers; as ruled they have no strike sound, and what is heard is the W4 tell and the S3 shriek. MEASURED by the reader: 9 of the 15 helper-call attacks are W4 or S3. (b) The kit attack M3 stands in two shared strike rows (leap and spill), 3 attacks. (c) The match of a strike to its row is by the words of the moment and by kit code, not by a read of every card: UNKNOWN whether a card's own Strike pose asks for a sound unlike its kind's. The 24 giants are outside the measured 192 attacks. (d) The words of the shared strike rows are the reader's; no checker has read the strike rows, the entry classes, the flinch reads or the kit tell rows. (e) A length that is not from a checker's row, a death or a kit time is the reader's estimate.
12. A tell sound that is shorter than its tell: closed by the tell rule of 5.4 (ruling of Project Planner, Dec 2, 12:40 PM). MEASURED by the coverage checker (12:10 PM, `sound_coverage_checker/flags.tsv`): 12 tell sounds are under 0.6 of the tell time their own moment gives. MEASURED: {{= C['tell_marks'] }} of them say in their own moment that the sound marks the start of the tell, or the pose named, and that the rest of the tell is silent on purpose; the other one (B308) fills its tell in three plays. The lengths stay the readers' lengths.
13. Moments of boss attacks that no reader row names. MEASURED by the coverage checker (12:31 PM, fault 21): {{= C['writer_things'] }} moments of boss attacks had no row on the readers' sheets: the S4 tell of the Crag Wyvern Matriarch and of the Ember Wyrm, the S4 strike of the Bloodfen Mosquito Queen and the S3 strike of the Great Roc. PROPOSAL of the writer: each is on the map (`coverage.tsv`, note `added by the writer, no new sound`; the lines are in `src/things.txt`) and uses a sound its body already has: the S1 tell or the S1 dive, once for each lane, as the kit says for S4 (STATED, `ENEMIES-bosses.md`, line 465: `as S1, twice`), and for the Great Roc the scream of the S3 tell, which is longer than the tell and so sounds over the start of the band. No sound is added and no credit. For the Great Roc, ruled by Project Planner, Dec 2: it stands under the exception of 5.4. B185 stays at its length (1.2 s on a tell of 0.9 s) as one of the four rows that are one file for the tell and the strike. The card puts the scream pose at the start of the band (STATED, `boss-cards/LA4-scorched-wastes.md`, line 124: `piercing scream pose as the 3 L shockwave band starts`), so the scream starts on the tell, carries over the start of the band, and is the sound of the strike as well. The card names no other sound for the band (its `Sounds needed`, line 134); none is added and no credit. The takeoff sound B183 follows when the band has finished.
14. Kinds of sound that a game of this sort often has and the plan has no event for (STATED by the coverage checker, `research/round7/reports/sound_coverage_checker/CHECK.md`, section 4; Project Planner puts them to Brandon). No sound is added for any of them and no credit. Low health: point 1 above. A mark on the clock or the wave: STATED by the coverage checker: the plan parks the clock at a boss and marks no other minute. Weather: STATED by the coverage checker: the plan has none. Daily or milestone rewards: STATED (`GAME-PLAN-systems.md`, line 57): `No ads, energy, daily rewards, mail, events or second currency`. The plan rules this one out. Touch feedback on a phone: point 7 above; it is not a sound.
15. A pack thing that is heard in a run (a gap of the plan, for Brandon; no row and no figure). PROPOSAL (ruling of Project Planner, Dec 2, 1:22 PM, on a PROPOSAL of the coverage checker): a pack thing that is heard in a run, the kind `WEAPON` first, brings its own rows of this list when the pack is designed, and they are paid from a number he states then. STATED: `PACKS.md`, section 14, `How a pack is added later`, names no step for sound (MEASURED by the coverage checker: the words sound and audio stand on 0 lines of that file). No pack is designed, so no row is added here.
16. What the plan as pushed holds that the readers' sheets do not name (the coverage checker, 1:18 PM; ruling of Project Planner, Dec 2, 1:22 PM). MEASURED by the coverage checker: nothing of it asks for a new row of the list. MEASURED from `coverage.tsv` (the lines are in `src/things.txt`): {{= C['writer_things_plan'] }} members are on the map with a sound that stands: `Skip` dimmed on a hand of supplies (U017); the scroll of the list of pack cards and of the tiles of a pack's page (U008); an owned pack thing worn in the Outfitter and chosen in the Loadout (U024, U025); and `Skip` landing on the card at rest on the reveal of an evolution and of a fusion (R025; STATED, `SCREENS-run.md`, lines 633 and 677, LR495: `lands on the card at rest (Moment 4)`). One rule of play stands on the map for {{= C['writer_things_plan_rule'] - 1 }} silent things of `PACKS.md` (section 6, states 2, 9, 10, 11 and 12, and the store's own sign-in sheet of section 7): the game makes no sound for them, since a state of a page is read, not announced, and the store's sheets are the phone's. In the Stable a horse cloth is stepped to, the stepper is on the map (U010), and no kind of pack thing is a mount (ruling of Project Planner, Dec 2, 1:32 PM; STATED, `PACKS.md`, line 128, the six kinds; `GAME-PLAN-systems.md`, line 400). No sound is added and no credit.

### 11.3 Still his

1. The number for the test (the first batch; the first number proposed for it is {{= n(B['first_batch']['number']) }} credits), and after he has listened the number for the rest of line 1, effects and ambience; or none.
2. The picks of the music tracks (section 7). The source of the music is no longer here: decided by him on Dec 2, 2026: supplied, 0 credits, no music is generated. The stingers come with his tracks or are cut from them.
3. Whose ElevenLabs account and which plan.
4. Whether a free sound library may stand in for an animal voice that fails twice.
5. The gaps of 11.2.
