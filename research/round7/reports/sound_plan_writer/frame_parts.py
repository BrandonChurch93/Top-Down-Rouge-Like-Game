#!/usr/bin/env python3
"""Writes the prose parts of SOUND.frame.md that were marked PENDING. Run once after an edit of
the texts below; render.py then fills the numbers. ASCII only. A part is found by its heading:
everything between the heading and the next heading (or placeholder block) is replaced."""
import os, re
HERE = os.path.dirname(os.path.abspath(__file__))
P = {}

P['## 3. For Brandon'] = r'''
- What you asked for (HIS, Dec 2, 2026): "put together a list of all the different sounds that will make and what those sound should sound like and propose a budget." This file is that list and that proposal. Nothing has been generated and no credit has been spent (MEASURED: zero calls).
- The list (MEASURED by script): {{= n(C['sfx_cues']) }} sounds in {{= n(C['sfx_takes']) }} takes, and {{= C['music_tracks'] }} music tracks. Every screen, control, weapon, enemy, elite, boss, lord, pickup, reward and land of the plan is tied to the sounds it uses: {{= n(C['coverage_all']['things']) }} things, {{= C['coverage_all']['no_cue'] }} with no sound (section 8).{{= enm }}
- Each sound has a plain description, a length, a number of takes and a tier: `must` ({{= n(B['summary']['must']['cues']) }} sounds), `should` or `could`. Credits are spent in that order, so a smaller number cuts `could` first, then `should`.
- The proposed budget is two lines, and you can say yes to one without the other (PROPOSAL; the numbers are yours to set):
  - Line 1, effects and ambience, with a reserve of a quarter for second tries: {{= n(B['summary']['all three tiers']['effects_rounded']) }} credits for everything; {{= n(B['summary']['must and should']['effects_rounded']) }} for `must` and `should`; {{= n(B['summary']['must']['effects_rounded']) }} for `must` alone.
  - Line 2, music: the recommendation is that you supply it, at 0 credits (HIS, Nov 27, 2026: "I can use royalty, free music"), all from one composer or one pack. If it is generated instead: {{= n(B['music_one_take_rounded']) }} credits for one take of every track, {{= n(B['music_two_takes_rounded']) }} for two.
- Where line 1 goes: the bosses and giants are the largest part, {{= n(bg['B']['cues']) }} sounds and {{= n(bg['B']['credits']) }} credits before the reserve, because their 72 cards name {{= n(B['group_b']['items']) }} sounds. A sound is its own where one body alone makes it and shared where many bodies make it. If all {{= n(B['group_b']['items']) }} were their own, those items would cost {{= n(B['group_b']['credits_if_545_own']) }} credits in place of {{= n(B['group_b']['credits_used_by_items']) }} (MEASURED: computed; section 9.2).
- What the numbers rest on: the published rate of {{= F['sfx_credits_per_second_set_length']['value'] }} credits for a second of sound (STATED, [ElevenLabs, pricing](https://elevenlabs.io/pricing), read Dec 2, 2026). The real charge on your account is UNKNOWN. One outside test reports a quarter of that rate; if it holds, line 1 costs near a quarter. The first two paid calls are measured and the arithmetic is run again before the third (section 10.1).
- Before any credit is spent, three things are yours to say: the number (or none); the music, supplied or generated; and whose ElevenLabs account makes the sound, on which plan. STATED (`STORES.md` section 7): the sound must be made on a paid plan of the account that publishes the game, with no beta service, and every sound named in a ledger.
- What no one can tell you yet: how any of it sounds. A model cannot hear. You listen at three stops (section 10.4), the first after one sound from each group, before the rest is spent.
- What the list found missing in the plan, for you to decide (section 11): a warning sound for low health; whether a boss that is not a lord has a death moment of its own; where the player sees the lance couched and the Bulwark's block; the text of the ending and the credits, which sets the length of their music.
'''

P['## 4. The character of the game\'s sound, and what the competitors do'] = r'''
### 4.1 The character

PROPOSAL (Project Planner): a grounded knight in a dark painted fantasy at dusk. Every sound is physical and medieval: parchment, iron, wood, wax, chain, red cloth, leather, stone, bone. Nothing is electronic. Magic sounds like the natural thing it is drawn from: fire, storm, ice, rot, a struck bell or bowl for the holy line. A description in this file names the source and its material, the motion, the pitch and brightness, the space, how it ends, and what to leave out; it names no game and no brand.

Rules every description follows:

1. PROPOSAL: no spoken words anywhere. MEASURED: the readers found no line of speech in the plan; the voices that the cards name (bark, chant, whisper, war cry, cackle) are wordless.
2. PROPOSAL: each sound must still read with everything under 400 Hz removed, and in mono. STATED: `Mobile speakers tend to drop off at around 800Hz` as a rule of thumb ([Oliver Smith Sound](https://www.oliversmithsound.com/blog/how-to-make-your-mobile-game-sound-better), read Dec 2, 2026). So weight comes from the low middle and a sharp start (iron, wood, bone), and a low rumble carries an upper layer (a crack, a rattle) that a phone speaker keeps.
3. PROPOSAL: nothing bright and steady. A bright sound that repeats tires the ear on a phone; one review of Survivor.io names `the beeping of landmines three times every second` (STATED, [Hardcore iOS](https://hardcoreios.com/super-ninja-survivor-io-review/), read Dec 2, 2026).
4. STATED (`ENEMIES-bosses.md`, `### The 3 second warning`, line 59): `The horn is the boss cue; no attack uses it.` PROPOSAL: the warning is the low, long war horn of the land. Every other horn in the game (the Rallying Horn pickup, the Frost Horn weapon and its evolved form, the War Banner's rally, the Warlord's blasts, the other horn items of the cards) is short, higher and small, so that it cannot be taken for the warning. The one exception is the Dread form's warning, which is the land's horn itself with a second horn under it.

### 4.2 What the competitors do

All STATED, from the pages named, read Dec 2, 2026 by the practice researcher (`PRACTICE.md` part 2 has the words of each page).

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
'''

P['### 5.2 Takes and variation'] = r'''
- PROPOSAL (Project Planner): a sound heard many times a second has up to 5 takes; the fourth and fifth are bought in tier `should`. A sound heard about once a second has up to 3. A rare sound has 1. MEASURED: {{= tk(1) }} sounds have 1 take, {{= tk(2) }} have 2, {{= tk(3) }} have 3, {{= tk(5) }} have 5.
- STATED: the published advice is 3 to 5 takes of a frequent sound (`record or generate three to five versions of a frequent sound and pick a different one each time, never the same one twice in a row`, [Marrable, game audio basics](https://comfyengine.org/blog/game-audio-basics/), read Dec 2, 2026), and Brotato ships 3 to 5 for each weapon (section 4.2). UNKNOWN: any study that compares 3 takes with 5.
- A take is a different recording of the same sound, and every take is kept. A second try of a failed sound is not a take; it comes from the reserve (section 10).
- PROPOSAL, done in code at no credit: the same take never plays twice in a row; hits, shots and footfalls play at a random rate between 0.94 and 1.06 (STATED range, the same page) and within about 2 dB of loudness; pickups that chain step up in pitch and reset after a pause; a family sound is pitched down for a larger body and up for a smaller one.
- PROPOSAL: a sound that carries meaning has one take and no change of pitch or loudness (5.9).
- A row with more than 5 takes in the list is a set of different surfaces under one name, not a sound heard more often; its name says so.
'''

P['### 5.3 Families for the horde'] = r'''
- PROPOSAL (Project Planner): regular enemies share sounds in families, by what the body is made of (struck, and falls) and by how it moves or attacks. An enemy is named in the map of section 8 with the family sounds it uses; none has a sound of its own unless the plan names one.
- STATED for the reason: Vampire Survivors is reported to keep regular enemies silent on death, and 20 Minutes Till Dawn is faulted for a kill sound on every enemy (section 4.2).
- PROPOSAL: the whole field falling at a warning is one massed sound, not one for each body.
- PROPOSAL: elites share an arrival, a hit, a death and a reward sound; each elite's signature attack has its own tell and strike.
- PROPOSAL for bosses and giants (ruling of Project Planner, Dec 2): a sound is its own where only that body makes it (its voice, its signature attack, its own prop) and shared where many bodies make it (a bow release, a falling whistle, steps on one land's floor), with pitch and loudness varied in code. The floor for every card: the tell of its signature, the hit of its signature and its death are its own and `must`.
- MEASURED: of the {{= n(B['group_b']['items']) }} sounds the 72 cards name, {{= n(B['group_b']['own_items']) }} have a sound of their own and {{= n(B['group_b']['shared_items']) }} share a family sound; {{= B['group_b']['items_no_cue'] }} have none. The two readings side by side are in section 9.2.
- PROPOSAL for lords: each of the 8 lords has its own entrance and death, and each of its attack cards its own tell; one strike sound for each element stands in until a strike's own sound is made.
- PROPOSAL: the bells of lands 3 and 8 (two elites and five bosses ring one) are set in an order of size and pitch at the first listening stop, so that no two can be confused. The order is UNKNOWN until they are heard.
'''

P['### 5.4 How many sounds play at once, and which wins'] = r'''
Starting values, to be tuned on a real phone at the second play review. The kind of rule is STATED by the pages named; the numbers are a PROPOSAL of the practice researcher (`PRACTICE.md` part 3.2), taken up by Project Planner.

- STATED: on a phone `We consider the risk zone to be in the range of 20 to 30 simultaneous voices.` ([Audiokinetic blog](https://www.audiokinetic.com/en/blog/mobile-audio-challenges-and-solutions/), read Dec 2, 2026). STATED: `Cap it at two or three and drop the rest, or let a new one cut off the oldest.` ([Marrable, game audio basics](https://comfyengine.org/blog/game-audio-basics/), read Dec 2, 2026).
- PROPOSAL: at most 16 effect voices beside the music and one ambience bed.
- PROPOSAL: of the same sound at once, at most 3 for a weapon, 2 for an enemy family, 1 for an interface sound. A new play replaces the oldest.
- PROPOSAL for every hit and status row: at most 3 voices for a hit row; one play for an attack inside 0.05 s however many bodies it strikes; a status sound only when the status takes hold; no sound for a tick of damage.
- PROPOSAL: the gem tick is held to about ten a second, and a flood of gems is one sound. About three mount effects sound at once. The hurt sound always wins.
- PROPOSAL, 7 groups of priority, highest first: 1 warnings and hurt; 2 rewards (chest, level up, evolution); 3 the knight's weapons; 4 elites, bosses and lords; 5 regular enemy families; 6 pickups; 7 ambience. A lower group never takes a voice from a higher one.
- UNKNOWN: how many voices a phone browser carries before it stutters. No page gave a number; it is measured on the target phones.
'''

P['### 5.5 Loudness'] = r'''
- PROPOSAL: the whole mix aims at -16 to -18 LUFS over a full run, measured on a recording of real play, with the true peak not above -1 dB. STATED for the aim: `Follow the Sony (-18 LUFS) and Google Developers (-16 LUFS) recommendations for the mix level.` ([Audiokinetic blog](https://www.audiokinetic.com/en/blog/mobile-audio-challenges-and-solutions/), read Dec 2, 2026); the peak `should not be higher than -1 dB` ([Tim Reichert](https://tim-reichert.com/your-game-is-too-loud/), read Dec 2, 2026).
- PROPOSAL: each file is delivered at an even level and the balance is made in code by group. A limiter on the master holds the peak when the horde is thick.
- PROPOSAL: ambience follows the Effects slider and sits low in the mix. There is no fourth slider.
- PROPOSAL: one mix for speaker and headphones in the first build.
- UNKNOWN until Brandon listens: every level named here. A model can measure loudness and peaks; it cannot hear a mix.
'''

P['### 5.6 Music and how it changes'] = r'''
- PROPOSAL: one track plays at a time: the land's track in a level, the boss track from ring lock to the boss's death, the lord track in a lord fight, the home track in the menus. The changes are made in code (a fade out, a fade in) and cost no credit.
- STATED (`ENEMIES-bosses.md`, `### The 3 second warning`, line 59): `What the rider hears: one war horn of the land, low and long, then two drum beats at 1.0 s and 2.0 s.` PROPOSAL: the horn and the drum are sound effects, the same every time in a land; no music track holds a horn, so the warning is never doubled.
- PROPOSAL: before a lord there is no horn. The two drum beats sound, then the lord's own entrance sound alone, with no music under it.
- PROPOSAL: the music drops 6 dB under a warning and the level-up hand, and further under the chest. STATED for the starting value: the default of a common tool is -6 dB with one second to recover ([Audiokinetic, auto-ducking](https://www.audiokinetic.com/library/edge/?source=Help&id=auto_ducking_tab), read Dec 2, 2026).
- PROPOSAL: Victory and Defeat are one sound each: the screen's sound and the stinger are the same sound, listed once in group S.
- STATED (`GAME-PLAN-settings.md`, the settings table): music starts at 80 of 100 `so boss tells and hits stay clear`.
'''

P['### 5.8 Phones'] = r'''
Rules for the build, each a PROPOSAL of Project Planner on the STATED page named. `PRACTICE.md` part 3.4 and 3.5 hold the words of each page.

1. The silent switch of an iPhone is obeyed. STATED (Apple): people who silence a phone `also want to silence nonessential sounds, such as keyboard clicks, sound effects, game soundtracks` ([Apple, Playing audio](https://developer.apple.com/design/human-interface-guidelines/playing-audio), read Dec 2, 2026). All game sound, music included, goes through the audio engine; no audio element is used, because an element keeps playing when the switch is on silent ([WebKit bug 237322](https://bugs.webkit.org/show_bug.cgi?id=237322), read Dec 2, 2026).
2. Every file is an MP3. STATED: ElevenLabs delivers a loop as MP3 only (`PRACTICE.md` part 1.2), and MP3 plays in every browser ([MDN, audio codecs](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs), read Dec 2, 2026).
3. Every sound is decoded into memory before the first fight and played from there. A loop is looped in memory, between two loop points that a build script measures and writes beside the file, so that it repeats with no gap. Only the playing music track is held decoded.
4. No sound before the first tap. STATED: the audio engine starts `suspended` until a touch ([Chrome, autoplay](https://developer.chrome.com/blog/autoplay/), read Dec 2, 2026). The Title has a control to press before any fight (STATED, `GAME-PLAN-systems.md` section 2, point 1).
5. In the background the game is silent. STATED (`GAME-PLAN-settings.md`): `audio_mute_background`, default on. When the app is hidden or a call comes, the run pauses and the audio engine is suspended; sound returns when the player taps to go on.
6. Under a full-screen ad or the store's purchase sheet the game makes no sound. The game's sound fades and the engine is suspended before the ad shows, and resumes when it closes. STATED: `be sure to pause any audio output being produced by your app` ([Google, AdMob](https://developers.google.com/admob/ios/interstitial), read Dec 2, 2026). The rise sound after an ad waits for the gate, 0.3 s at most. No sound plays while an ad is awaited.
7. The player's own music keeps playing beside the game on iPhone, since the game's sound stays of the `ambient` kind (STATED, the same Apple page). On Android this is UNKNOWN and is tried on a phone.

Tests on real phones (PROPOSAL):

1. The silent switch: on silent, no game sound and no music.
2. A loop of each kind (a bed, a music track) heard through three turns: no gap at the join.
3. A call and a return from the background: silence, then sound again after the tap.
4. The ad's loudness: on iPhone the ad follows Master volume; on Android what happens is recorded.
5. The thick of a late level: no stutter, no dropped warning, with the limits of 5.4.

Outside this list: the touch feedback of the phone (vibration). The plan has no setting and no list of events for it on a phone; `gamepad_vibration` is for a controller (5.7). It is not a sound and has no row here.
'''

P['## 7. The music list'] = r'''
- PROPOSAL, the recommendation: Brandon supplies the music at 0 credits, all of it from one composer or one pack, so that the eight lands sound like one game (HIS, Nov 27, 2026: "I can use royalty, free music"). Generated music stays a priced line that he can switch on (section 9.4). The two sources are not mixed.
- STATED for the caution: Brotato shipped on six stock tracks and then paid for five composed ones so that streamers got no claims (section 4.2).
- The list below is the same for both routes. A supplied track is used at its own length. The lengths in the table are for the generated line only (PROPOSAL): 120 seconds for each land track and the lord track, 90 for the boss track and the home track. Reasons: a level runs up to 15:00; 120 seconds is above the longest Survivor.io track measured (102 seconds); and a lord fight runs 132.3 to 179.8 seconds (STATED, `ENEMIES-lords.md`, Fight tempo, lines 763 to 778), so the lord track comes round at most once.
- Tiers (PROPOSAL): `must` is the eight land tracks, the boss track, the lord track and the home track, {{= B['music_by_tier']['must']['tracks'] }} tracks and {{= n(B['music_by_tier']['must']['seconds']) }} seconds. `should` adds {{= B['music_by_tier']['should']['tracks'] }} tracks, `could` {{= B['music_by_tier']['could']['tracks'] }}.
- The ending (45 seconds) and the credits (75 seconds) are placeholders of length, to be corrected when their text exists (UNKNOWN today).
- No track holds a horn, a spoken word or a choir with words (5.6).
- Beside the music question, for the store film (STATED, read by the store sound reader, `store_sound_reader/NOTES.md` rows W12 and W13): both stores play the preview film muted by default (`By default, app previews play with the sound muted`, [Apple, app previews](https://developer.apple.com/app-store/app-previews/); `Your preview video may autoplay inline with muted audio up to 30 seconds`, [Google Play, preview assets](https://support.google.com/googleplay/android-developer/answer/9866151)), and Apple asks for marketing rights to its music: `ensure you have the appropriate licensing rights for your marketing use in all territories.`
- The stingers (short musical marks: Victory, Defeat, a land cleared, a mount won) are sound effects of group S in section 6.12 and are in line 1 of the budget, not in the music line.
'''

P['### 9.3 The reserve for second tries'] = r'''
- PROPOSAL: {{= int(B['reserve_share'] * 100) }} of every 100 credits of sound effects are held back on top, for second tries of sounds that fail.
- Why a quarter: no failure rate has been measured on this project (UNKNOWN). A failed take is paid: `Credits are charged per generation and not per download` (STATED, [ElevenLabs, pricing](https://elevenlabs.io/pricing), read Dec 2, 2026) and `All sales are final` (STATED, [ElevenLabs, Terms of Use](https://elevenlabs.io/terms-of-use), read Dec 2, 2026). The animal voices of the nine mounts and the wordless voices of the bosses are the sounds most likely to fail (UNKNOWN until heard).
- The share is corrected from the first batch Brandon hears. The reserve is spent last, one second try a sound at most, and only on a sound he has rejected (section 10). A voice that fails twice goes to a free library only with his yes.
'''

P['### 9.4 The music line, both ways'] = r'''
MEASURED (computed by `budget.py` at {{= n(F['music_credits_per_minute']['value']) }} credits a minute, a PROPOSAL on the STATED pages; ElevenLabs states `about 900 per minute`, [ElevenLabs, music terms](https://elevenlabs.io/music-terms), read Dec 2, 2026):

| Tier | Tracks | Seconds | Credits if generated, one take |
|---|---:|---:|---:|
| must | {{= B['music_by_tier']['must']['tracks'] }} | {{= n(B['music_by_tier']['must']['seconds']) }} | {{= n(B['music_by_tier']['must']['credits']) }} |
| should | {{= B['music_by_tier']['should']['tracks'] }} | {{= n(B['music_by_tier']['should']['seconds']) }} | {{= n(B['music_by_tier']['should']['credits']) }} |
| could | {{= B['music_by_tier']['could']['tracks'] }} | {{= n(B['music_by_tier']['could']['seconds']) }} | {{= n(B['music_by_tier']['could']['credits']) }} |
| all | {{= B['music_tracks'] }} | {{= n(B['music_seconds']) }} | {{= n(B['music_credits']) }} |

- Supplied by Brandon (the recommendation): 0 credits.
- Generated, one take of every track: {{= n(B['music_one_take_rounded']) }} credits. Two takes of every track: {{= n(B['music_two_takes_rounded']) }} credits. Music has no share held back: the second take is the reserve, priced whole.

Two limits on generated music that are not credits (both STATED, [ElevenLabs, music terms](https://elevenlabs.io/music-terms), read Dec 2, 2026):

1. Music minutes a month, by plan; a take thrown away counts. The tracks are {{= s(B['music_minutes']) }} minutes in one take and {{= s(2 * B['music_minutes']) }} in two. Starter allows {{= R['music_monthly_generation_minutes']['Starter'] }} minutes a month, Creator {{= R['music_monthly_generation_minutes']['Creator'] }}, Pro {{= R['music_monthly_generation_minutes']['Pro'] }}.
2. The licence. Generated music may stay in an Indie Game: one that has earned under 500,000 dollars since release, from a publisher under 1,000,000 dollars a year. The music plans from Free to Pro are for individual use only (`STORES.md` section 7).
'''

P['## 11. What is cut, and what is still his'] = r'''
### 11.1 What has no sound, on purpose

- No spoken words (section 4.1).
- No sound for a tick of damage, for the counters of the HUD, or under an ad (5.4, 5.8).
- No touch feedback of the phone in this list (5.8).
- The rows of the readers that were left out, each with its reason (MEASURED from `coverage.tsv`):

{{LEFT_OUT}}

### 11.2 What the plan does not yet say (gaps found while the list was made)

Each is UNKNOWN in the plan today and is his to decide; the PROPOSAL beside it is what the list does until he does.

1. A warning sound for low health. The plan has none and the list has no row. PROPOSAL of the rider reader, held ready: one soft sound when health first falls under a set share, with a pulse on the health bar, tier `should`, not a loop. It waits for the plan to have the event and its picture.
2. The death of a boss that is not a lord: the plan gives it no bar and no ring of its own. The list gives every boss card its own death sound and one shared layer under it.
3. Where the player sees the lance couched and ready, and the Bulwark's block and recharge: no run screen shows them (MEASURED by the run reader's search of `SCREENS-run.md`). Their sounds are in group W; a sound with no picture breaks 5.9 until the picture exists.
4. The text of the ending and of the credits: the lengths of their music are placeholders (section 7).
5. The horn: line 59 of `ENEMIES-bosses.md` keeps the horn for the warning, yet the Warlord kit and four card items are horns. The list keeps them and makes them short and high (section 4.1, rule 4).
6. One horn for each land (the list: eight, all `must`) or one horn for the game. The plan's words are `one war horn of the land`.

### 11.3 Still his

1. The number for line 1, effects and ambience; or none.
2. The music: supplied or generated; if generated, one take or two.
3. Whose ElevenLabs account and which plan.
4. Whether a free sound library may stand in for an animal voice that fails twice.
5. The six gaps of 11.2.
'''


def main():
    p = os.path.join(HERE, 'SOUND.frame.md')
    t = open(p, encoding='utf-8').read()
    for head, body in P.items():
        i = t.find('\n' + head + '\n')
        if i < 0:
            raise SystemExit('heading not found: ' + head)
        j = i + len(head) + 2
        # the part ends at the next heading or at the next placeholder block on its own line
        m = re.search(r'\n(#{2,3} |\{\{(TABLE|MUSIC_TABLE|LEFT_OUT)[^}]*\}\}\n)', t[j:])
        if head.startswith('## 11'):
            k = len(t)
        elif head.startswith('## 4'):
            m = re.search(r'\n## 5\. ', t[j:])
            k = j + m.start()
        else:
            k = j + m.start() if m else len(t)
        t = t[:j] + '\n' + body.strip('\n') + '\n' + t[k:]
    t = t.replace('a cue heard very often has up to three different takes', 'a cue heard very often has up to five different takes')
    open(p, 'w', encoding='utf-8').write(t)
    print('frame parts written: %d' % len(P))


if __name__ == '__main__':
    main()
