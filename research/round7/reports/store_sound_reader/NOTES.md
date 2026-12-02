# NOTES of store_sound_reader (group U: the buying flows, the pack pages, the ad at death)

Written Dec 2, 2026 for Project Planner and sound_plan_writer. Labels: MEASURED (a script here ran or counted it), STATED (a file or page says it, named), UNKNOWN, PROPOSAL (mine), HIS (Brandon's words, in double quotes). Words of a file or page stand in code marks. No ElevenLabs call was made and no credit was spent.

## 1. What I read

| File | Bytes (MEASURED, `check.py`) | How |
|---|---|---|
| `lead/sound/BRIEF.md` | 8135 | whole |
| `lead/sound/READER-SHEET.md` | 3384 | whole |
| `store_plan_writer/STORES.md` | 215167 | whole, 946 lines |
| `store_plan_writer/PACKS.md` | 79678 | whole, 449 lines |
| `GAME-PLAN-settings.md` in `/tmp/lead_cite/tree/game-plan/` | 83037 | lines 28 to 31 only (the four sound settings) |
| `GAME-PLAN-systems.md` in the same folder | 122141 | section 13 only (the plan's own sound rules) |
| `sound_asset_list.md` of Nov 27 in `/tmp/dk_integrate/research/round2/` | 44292 | the interface cue IDs U01 to U14 and a search for the word revive |

Skipped: `store_plan_writer/READING.md`, `edits.json` and `work/` (not read); `claims_used.tsv` (searched only); the older `STORES.md` in the trial copy (as told); the pack layouts, which are not yet in the trial copy of `SCREENS-menus.md`; Screen 23 in `SCREENS-run.md` (the run screens' reader's).

Checks kept beside this file: `gen.py` builds `events.tsv` from `rows.txt` and refuses a tab, a line break, a character outside ASCII, a double quote that is not his words, a value outside the sheet's lists, or a one-way share. `check.py` looks up every code-marked span of `events.tsv` and of this file in the files and page copies they came from. `counts.py` makes `COUNTS.txt`. The page copies are in `/tmp/ssr/` and will not outlive this machine; the URLs are in section 3.

## 2. Every rule about sound in my two files

MEASURED (`check.py`): `PACKS.md` does not hold the word sound, audio, music or mute once, so every pack row has `plan_says_sound` no. `STORES.md` holds the word sound 25 times; the rules are these.

| No | Rule | Place | The plan's words |
|---|---|---|---|
| R1 | How the game makes sound, from the showcase build on | `STORES.md` section 4, checklist | `Sound: Web Audio buffers only, a tap to start, and a gate that silences and restores the game's sound round anything that covers the whole screen.` |
| R2 | The proof of R1 | same line | `Proved by: a test that covers the screen and uncovers it, with the sound back.` |
| R3 | The sound returns after the ad, on both phones | `STORES.md` section 11, what is tested | `The sound returns after the ad (S13).` and `the sound gate of section 4 is the cure and is tested on both phones` |
| R4 | The iPhone's silent switch silences the game, and Settings says so | `STORES.md` section 12 (S18); section 16, Save status row | `Sound follows the iPhone's silent switch, as its web view does` and `Sound follows the silent switch.` (the line's words are PROPOSAL of that file, picture first) |
| R5 | A hidden page or app pauses and saves | `STORES.md` section 4; section 8; section 16 row for I6 | `When the page is hidden the game pauses and saves.` and `Pause still opens when the app loses focus` |
| R6 | Sound for the stores is made on a paid plan of the publishing account | `STORES.md` section 7 (S16) | `So every sound that goes to the stores is made on a paid plan of the account that publishes the game, and the ledger of section 4 proves it.` |
| R7 | Whose account and which plan is not known | `STORES.md` section 2; section 15 | `Whose account made the sounds, and on which plan, is UNKNOWN` and `Sound made the wrong way is made twice.` |
| R8 | Every sound is in a ledger | `STORES.md` section 4, checklist | `A ledger names every picture and every sound with its tool, account, plan and date.` |
| R9 | Music has limits of its own | `STORES.md` section 7 | `Music on every plan below Enterprise Music excludes film, TV, radio and Studio Games` and `whether the showcase film may carry the music is UNKNOWN` |
| R10 | Nothing made with a beta service | `STORES.md` section 7 | `content made with beta services cannot be used commercially` |
| R11 | The phone measurement runs with the sound on | `STORES.md` section 5 | `held for the whole 20 minutes, every effect, the sound on` |
| R12 | Sound files count toward the size | `STORES.md` section 4, checklist | `The total size is tracked and stays under 200 MB.` |
| R13 | Version 1.0 has no ad and no purchase, so none of their sounds | `STORES.md` section 10 | `Version 1.0 (S7): the whole game, free, with no ad code and no purchases.` |
| R14 | Packs come with the first pack's version | `STORES.md` section 13 | `` `packs` goes on in the store version that carries the first pack, whichever number it has. `` |
| R15 | No pack sound ever comes unasked | `PACKS.md` section 3 | `Nothing about packs opens unasked anywhere in the game: no notice at launch, no offer after a run, no prompt inside a run` |
| R16 | Pack notices never sound over a run or a pause | `PACKS.md` section 6, notes | `They never stand over a run or over a pause` |
| R17 | The game adds no prompt, so no sound, between the press and the store's answer | `PACKS.md` section 5 | `No prompt of the game's own follows the press.` |
| R18 | A cancel is silent | `PACKS.md` section 6, state 6 | `The price again. No message` |
| R19 | The rise after an ad is the Revive's rise | `STORES.md` section 4, checklist | `The code that raises the knight is one routine that takes its source.` |
| R20 | The ad is the player's choice | `PACKS.md` section 3 | HIS, of ads: "They're a choice" |

Rules outside my two files that my rows lean on (STATED, places given): `GAME-PLAN-settings.md` lines 28 to 31, the keys `audio_master_pct`, `audio_music_pct`, `audio_sfx_pct` and `audio_mute_background`, the last with `Silences all game audio when the tab or app moves to the background.`; `GAME-PLAN-systems.md` section 13, `Nothing a player needs is in sound alone`.

My files give no number for how many sounds play at once, no loudness figure and no rule that a cue must be the same every time. Those are in the plan's section 13 and belong to the other readers.

## 3. What the two stores and the ad services say about sound

All read by me on Dec 2, 2026, between 11:01 and 11:12 AM MT; every quoted sentence was found by `check.py` in a copy of the page. Curly marks and long dashes of the pages are written plain here.

| No | Who | Rule, in the page's words | URL |
|---|---|---|---|
| W1 | Google AdMob, iPhone | `If your app has its own volume controls, such as custom music or sound effect volumes, disclosing app volume to Google Mobile Ads SDK enables video ads to respect app volume settings.` | https://developers.google.com/admob/ios/global-settings |
| W2 | Google AdMob, iPhone | `You should only utilize this API if your app provides a custom mute control to the user, and the user's mute decision is properly reflected in the API.` | same page |
| W3 | Google AdMob, iPhone | `Muting your app reduces video ad eligibility and might reduce your app's ad revenue.` | same page |
| W4 | Google AdMob, iPhone | `Google Mobile Ads SDK automatically manages the audio session category when it plays audio.` Its sample marks the two moments for the app: `Depending on your design, you could resume music here.` | same page |
| W5 | Google AdMob, Android | `Video ads that are ineligible to be shown with muted audio are not returned for ad requests made when the app volume is reported as muted or set to a value of 0.` | https://developers.google.com/admob/android/global-settings |
| W6 | The ad plugin, release v8.2.1 | `Fixes a problem where Web Audio could remain silent after dismissing an interstitial, rewarded, or rewarded interstitial ad, requiring an app restart.` and `Apps should expect web media to pause while these full-screen ads are shown.` | https://github.com/capacitor-community/admob/releases |
| W7 | The ad plugin, prerelease v9.0.0-0 | `The Android SDK no longer provides global mute or volume controls.` and `The plugin methods still resolve, but calls have no effect on playback.` | same page |
| W8 | A maker's report the store plan already cites (STATED by one maker, not a store rule) | Of the sound kind it calls ambient: `the phone's silent switch mutes the game and music from another app keeps playing underneath.` and `iOS keeps the context suspended until a user gesture, and it can suspend it again after a call or a trip to the background.` | https://www.indiecore.net/blog/capacitor-ios-game-lag-html-audio-play/ |
| W9 | Google, core app quality | `App should request audio focus when audio starts playing and abandon audio focus when playback stops.` `App should handle other apps' requests for audio focus.` `If the app is in the background and audio is paused, audio resumes when the app returns to the foreground, or the app must indicate to the user that playback is in a paused state.` | https://developer.android.com/docs/quality-guidelines/core-app-quality |
| W10 | Apple, Human Interface Guidelines, Playing audio | In silent mode people `also want to silence nonessential sounds, such as keyboard clicks, sound effects, game soundtracks, and other audible feedback.` The page gives two kinds for a game, Solo ambient (silences other sound) and Ambient (mixes with it); both answer the silence switch and neither plays in the background. | https://developer.apple.com/design/human-interface-guidelines/playing-audio |
| W11 | Apple, same page | `don't make people stop listening to music from another app if you don't need to.` | same page |
| W12 | Apple, app previews | `By default, app previews play with the sound muted` and `you can include sound effects from your UI or gameplay in your footage.` and, of music among other things, `ensure you have the appropriate licensing rights for your marketing use in all territories.` | https://developer.apple.com/app-store/app-previews/ |
| W13 | Google Play, preview assets | `Your preview video may autoplay inline with muted audio up to 30 seconds` | https://support.google.com/googleplay/android-developer/answer/9866151 |

UNKNOWN, not looked for today: any rule on sound in Apple's App Review Guidelines or in Google Play's ads policy; what sound each store's purchase sheet makes; whether either phone pauses the web view under the purchase sheet; which version of the ad plugin the 1.1 build will use (W6 and W7 differ on what it can do).

What these mean for the list (PROPOSAL): no new sound to make. They set behaviour: the game is silent under the ad (rows 20 and 21); on iPhone the ad can be told the game's Master level, and is told muted only when Master is 0 (W1 to W3); on Android under W7 it cannot be told, which is a line for the store plan's tests, not for the sound list.

## 4. Text meant to be spoken aloud

None. MEASURED (`check.py`): neither file holds voice, spoken, narrat, read aloud or speech. Every text key of the two files is a word on a button, a notice or a line.

## 5. The browser version against the wrapped app, where sound differs

| Matter | Browser (showcase, proof build) | Wrapped app (1.0 on) | Label |
|---|---|---|---|
| First sound | After the first press | After the first press | STATED, R1 |
| Leaving | The page is hidden: pause, save, silence | The phone's pause through the doorway: the same | STATED, R5; row 24 |
| Silent switch | Not a rule of the plan for the browser; the store plan's source says the web view's sound made this way is muted | Follows the switch; Settings says so on iPhone | STATED, R4; row 26 |
| Second tab | A read-only second tab exists; the door and the restore row are dimmed there | `an app has no second tab` | STATED, `STORES.md` section 16; row 5 |
| Ad | None: `In the browser each does nothing or answers no.` | From 1.1 | STATED, `STORES.md` section 4 |
| Purchases | The proof build only, with the test adapter: every state, no store sheet | With the first pack: the store's own sheet | STATED, `PACKS.md` section 2 |
| Haptics | None | The phone's, through the doorway; not a sound | STATED, `STORES.md` section 8 |
| Back on Title | Nothing leaves | On an Android phone the app goes to the background | STATED, `STORES.md` section 16; row 24 |

## 6. Which build needs what (MEASURED, `COUNTS.txt`)

27 rows, all group U. By the first build that needs them: showcase 6, version 1.0 2, version 1.1 6, the version with the first pack 13. Of the 27, 2 ask for a new sound (rows 8 and 11: 2 takes, 1.6 seconds in all), 13 reuse an interface cue of the menu sheet (old U01 to U06), 2 use the sound of row 8, and 10 ask for no sound file at all (a mix behaviour, or a cue of the run sheet).

So the first build needs no new sound from this group; it needs the gate, the first press, the background and return, and the window change (rows 20, 21, 23, 24, 25, 27), which are code and tests. The 13 pack rows are also needed at the showcase stage by the proof build, which `goes to no store` but shows `every state`: HIS, of the pack pages, "already built and ready". PROPOSAL: the two new sounds are therefore made with the first batch, not left for the store versions.

A row with `length_s` 0 has no sound of its own; a behaviour row carries its fade time as its length.

## 7. What makes sound, or might, that I left out, and why

- States 9, 11 and 12 of `PACKS.md` section 6 (already owned, a new phone, no network): the owned set is read with nothing new on screen, so there is nothing to hear.
- The heading `menu.packs.contents`, the price strings, the picture and line of a pack, the list scrolling: no state changes.
- The store's own purchase sheet, the ad itself and the consent form: their sound is the phone's or the ad network's, not the game's. UNKNOWN what they are.
- Death, the opening of the FALLEN prompt, `RISE AGAIN`, `FALL` and the rise itself: the run screens' reader's. My rows 16 and 22 only say what 1.1 changes.
- The gold Store, Main, Settings and their cues, equipping an owned pack thing, the Store's preview: the menu reader's.
- Haptics, keep awake, orientation, the launch screen, the system's edge gestures: no sound. PROPOSAL for the writer: no launch sound is possible before the first press (R1).
- The network switched off before the death, during the prompt or during the ad: no sound of its own; it ends in row 19 or row 21.
- The store cut and the app preview (`STORES.md` section 9): film sound, not a moment of the game. See question 9.
- The Settings words `Saved on this device` and the row `Version`: words only.
- A phone call, an alarm, another app's music: not in my two files; the practice researcher has them.

## 8. Questions for the lead, each with my recommendation

1. Does a pack bought with money get its own sound, apart from a purchase with earned gold (old U13)? Recommendation: yes, one new take (row 8), with no coin in it, used also when a pack arrives later and when purchases are restored (rows 9 and 12).
2. Is a failed purchase or restore the Denied sound (old U05), or a failure sound of its own? Recommendation: the Denied sound (rows 5, 10, 19); the notice carries the difference and state 7 must not alarm. If you want it apart, it is one more take of about 0.3 seconds at tier could.
3. The plain notice (row 11: waiting for approval, a pack removed, nothing to restore). Recommendation: the writer uses the menu sheet's plain notice cue if it has one; otherwise one new take. Never the unlock sound (old U14).
4. Waiting for an ad at death: any sound? Recommendation: none. No sound may draw the player toward the ad (R20).
5. Under the ad the game is silent by R1. How loud is the ad? Recommendation: the store plan adds one test line to section 11: on iPhone the ad follows Master (W1), reported muted only at Master 0 (W3); on Android record what is heard, since W7 says the plugin's prerelease cannot set it. No change to the sound list.
6. Under the store's purchase sheet: UNKNOWN whether the phone silences the game. Recommendation: no sound of the game's own while the sheet is up, and the shell proof writes down what each phone does (row 7).
7. The rise after the ad can be silent if it starts before the sound is back (W6, W8). Recommendation: the rise waits for the gate, 0.3 seconds at most (row 22). Nothing the player needs is lost if it stays silent, since the picture carries it.
8. Pack notices land on the first menu screen after a run (R16), where other cues play. Recommendation: they sound after that screen's own cues, once.
9. Both stores play the preview film muted at first (W12, W13) and Apple asks for marketing rights to any music in it (W12). Recommendation: the writer notes that the preview is a second place the game's music is used, beside the showcase film whose music right is already UNKNOWN (R9), and that the cut must read with no sound.
10. R6 to R8 and R10 bind every row of the whole list, not only mine: paid plan of the publishing account, no beta service, a ledger line for each sound. Recommendation: the writer puts them at the head of the budget as conditions, with R7 as the open question for Brandon, since no credit should be spent before it is answered.
11. Whether the player's own music from another app plays on under the game is not ruled in my files; W8 and W10 say the choice that follows the silent switch also lets it play. Recommendation: leave it to the practice researcher's sheet; I flag it only.
12. `audio_mute_background` set to off: what it does in a wrapped app is UNKNOWN (W10 says neither ambient kind plays in the background). Recommendation: a question for the store plan, not for the sound list.

Against the lead's decisions I have no reason: one source, families, up to 3 takes, three tiers and no spoken words all fit this group.
