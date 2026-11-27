# Top-Down Roguelike - Planning research

Prepared Nov 27, 2026, 12:30 PM MT. Working title taken from the repo name; the project name is still yours to set.

Labels: MEASURED = tested here today. STATED = a source says so; I opened the page myself unless the line says "researcher-reported". UNKNOWN = no reliable source found.

## What you have said so far

Your words, Nov 27, 2026:

- "a top down rogue light game tons of enemies coming at you in different waves getting harder"
- Timed runs, chests, "experience levels that give you cards that you can select new abilities", maxed-out abilities fused together.
- "take both of those games smash them together take what's best about both and improve upon everything"
- "The graphics should look better, it should have a bunch of levels, enemies should be really nice, spawning should be really good. The weapon should all look really good and actually be useful in game."
- "I want to be played in browser, but I'm also not opposed to turning it into a mobile application"
- "This will still be a video showcase at the end where we showcasing the game."
- "I'd want it to be on both android and Apple stores."
- "you're like a night riding on a horse so there's like some mutations that could affect the horse maybe turning it into a different type of animal or shooting out stuff as well"

## Can it go on the app stores from here

Short answer: Android yes, built here. iPhone needs a Mac for the last step. A Unity rewrite is not required to reach either store.

What was tested on a cloud machine today (MEASURED, 4 CPU cores, 7 GB memory, no graphics card):

- A small browser game (PixiJS 8.23.0, 2,000 moving sprites) built in about 10 seconds and ran at about 57 frames per second at 800x600 with software drawing only. This says the toolchain works here. It does not say how a phone will perform.
- The same game was wrapped as an Android app with Capacitor 8.6.3. A debug app file (4.3 MB) built in 1 minute 17 seconds, and a signed store bundle (3.2 MB) built in 44 seconds and passed signature verification.
- Two snags were hit and fixed without special access: the wrapper needs Node 22 or newer, and the Android tools needed this machine's security certificates added by hand.
- The iPhone project files generate here, but the build step fails with "spawn xcodebuild ENOENT". Xcode only runs on a Mac.
- Not tested: running the app on a real phone, uploading to either store, any cloud Mac build service.

What the stores require (STATED):

- Apple charges 99 USD per membership year ([Apple Developer Program](https://developer.apple.com/programs/enroll/)).
- Google charges a one-time 25 USD registration fee ([Google Play Console help](https://support.google.com/googleplay/answer/6112435)).
- New personal Google accounts must run a closed test with at least 12 testers opted in continuously for at least 14 days before the app can go public ([Google Play testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en)).
- iPhone builds need macOS and Xcode 26 or newer; Android needs API 24 or newer ([Capacitor environment setup](https://capacitorjs.com/docs/getting-started/environment-setup)).
- Apple's review guideline 4.2 says an app must "elevate it beyond a repackaged website", and 2.5.2 says apps must be self-contained in their bundle ([App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)). A full game shipped inside the app meets the second; the first is a judgment Apple makes at review.

Things only you can do: pay both fees, verify your identity, recruit the 12 testers, answer the age-rating and privacy forms, hold the signing keys, press submit, and run the iPhone build on your MacBook.

Known risks of the wrapped-web route on iPhone (STATED, researcher-reported, not rechecked by me): the in-app web view is capped near 60 frames per second and has a fixed memory budget ([WebKit bug 294338](https://www2.webkit.org/show_bug.cgi?id=294338), [Apple developer forum](https://developer.apple.com/forums/thread/133449)).

Evidence against my recommendation, so you can weigh it: Vampire Survivors itself started on a browser framework (Phaser) and moved to Unity from version 1.6, after its developer said he wanted an "industry-standard" engine "to improve its overall performance" ([Wikipedia](https://en.wikipedia.org/wiki/Vampire_Survivors)). That game moved engines after it was a hit, not before.

My recommendation (opinion, not a rule):

- Build the browser game with web technology, with the game logic kept separate from the drawing, the way Halation was built.
- Wrap it for Android from the cloud once it plays well, which also starts the 14-day tester clock.
- Test on real phones before deciding anything about Unity. Move to Unity through Claude Code only if real-phone testing shows the wrapped version cannot hold up. Unity in the cloud is UNKNOWN: nothing was tested, and it would be a rewrite, not a port.
- Treat the store release as its own stage after the browser game and the showcase film, not part of the first build.

## How the two games are built

| | Vampire Survivors | Survivor.io |
|---|---|---|
| Run length | 30:00, 20:00 or 15:00 depending on the stage ([VS wiki, Stages](https://vampire.survivors.wiki/w/Stages)) | 8-minute square maps and 15-minute open or vertical maps (researcher-reported, [Phasecast video](https://www.youtube.com/watch?v=CLXNNX_Vkys)) |
| Boss timing | Minute-by-minute waves with scheduled bosses (researcher-reported, [VS wiki, Enemies](https://vampire.survivors.wiki/w/Enemies)) | 15-minute maps: bosses at 5, 10, 15 and elites at 2, 9, 11, 12, 13. 8-minute maps: bosses at 2, 4, 6, 7, 8 and elites at 1, 3, 5, 6, 7 (researcher-reported, [Phasecast video](https://www.youtube.com/watch?v=CLXNNX_Vkys)) |
| Cards on level up | 3 choices, 4 with Luck (researcher-reported, [VS wiki, Level up](https://vampire.survivors.wiki/w/Level_up)) | 3 choices (researcher-reported, [skill guide](https://onechilledgamer.com/survivor-io-skill-guide/)) |
| Slots | 6 weapons and 6 passives (researcher-reported, [VS wiki, Weapons](https://vampire.survivors.wiki/w/Weapons)) | 6 active, including the equipped weapon, and 6 passive (researcher-reported, [skill guide](https://onechilledgamer.com/survivor-io-skill-guide/)) |
| Evolving | Maxed weapon plus its linked passive, then a boss chest (researcher-reported, [VS wiki, Evolution](https://vampire.survivors.wiki/w/Evolution)) | Five-star active plus the linked passive, then pick the evolution (researcher-reported, [skill guide](https://onechilledgamer.com/survivor-io-skill-guide/)) |
| Fusing two weapons | "Unions" merge two maxed weapons and free a slot (researcher-reported, [VS wiki, Evolution](https://vampire.survivors.wiki/w/Evolution)) | Drone A plus Drone B becomes Destroyer and frees a slot (researcher-reported, [Apple editorial](https://apps.apple.com/us/mac/story/id1641743438)) |
| Chests | Boss chests trigger evolutions | Boss chests grant 1, 3 or 5 random upgrades (researcher-reported, [skill guide](https://onechilledgamer.com/survivor-io-skill-guide/)) |
| Between runs | Gold buys permanent PowerUps | Gear merging, character shards, an energy gate and paid crates (researcher-reported, [Naavik](https://naavik.co/deep-dives/survivorio-archeros-footsteps/)) |

What reviewers say (STATED, researcher-reported; no source ranks these by how common they are):

- Vampire Survivors is praised for one-stick simplicity, the power snowball, weapon combinations and the number of unlocks. It is criticised for basic art and maps, enemies and bosses that behave alike, slow stretches, late-run frame drops, and losing track of things when the screen is crowded ([IGN review](https://www.ign.com/articles/vampire-survivors-1-review), [Nintendo Life review](https://www.nintendolife.com/reviews/switch-eshop/vampire-survivors)).
- Survivor.io is praised for one-thumb play, a clear interface, short polished sessions and clear boss warnings. It is criticised for repetition, the gear grind and paid pulls, the energy limit on back-to-back runs, and very small enemies and projectiles ([MiniReview](https://minireview.io/arcade/survivor-io), [Naavik](https://naavik.co/deep-dives/survivorio-archeros-footsteps/)).

## Levels and landscapes

The two games count "levels" very differently.

- Survivor.io is at Chapters 356 to 360 as of its Nov 12, 2026 update (STATED, [Google Play listing](https://play.google.com/store/apps/details?id=com.dxx.firenow&hl=en_US)). That is four years of updates. In October 2022, two months after launch, it had 50 chapters (researcher-reported, [chapter video](https://www.youtube.com/watch?v=jVI_Kioywi0)).
- Those 50 chapters used only three map shapes: 23 open, 10 square and 17 vertical (researcher-reported, same video). How many visually different backgrounds the game has is UNKNOWN; no source counts them.
- Vampire Survivors lists 81 stages today, 34 primary and 47 exclusive to Adventure mode (STATED, [VS wiki, Stages](https://vampire.survivors.wiki/w/Stages)). The page's own base-game and DLC numbers do not add up to 34, so treat the split as approximate.
- At its 1.0 release in October 2022 it had 12 stages, of which 5 were the full-length normal stages: forest, library, factory, tower and chapel (researcher-reported, counted from the [VS wiki version history](https://vampire.survivors.wiki/w/Version_history)). It opened in early access with one.

Other finished games in the genre, for scale:

| Game at full release | Environments | Regular enemies | Bosses | Characters |
|---|---|---|---|---|
| Halls of Torment ([press release](https://www.gamedeveloper.com/press-release/halls-of-torment-releases-today-on-steam)) | 6 stages | 70+ | 35+ | 11 |
| Deep Rock Galactic: Survivor (researcher-reported, [launch coverage](https://expertgamereviews.com/deep-rock-galactic-survivor-10-release-september/)) | 5 biomes | UNKNOWN at 1.0; 20 types at early access | UNKNOWN | 4 classes |
| 20 Minutes Till Dawn (researcher-reported, [version history](https://20minutestilldawn.wiki.gg/wiki/Versions)) | 3 arenas | UNKNOWN | UNKNOWN | 12 |
| Brotato (researcher-reported, [maps list](https://brotato.app/maps/)) | 1 arena, 20 waves | UNKNOWN | UNKNOWN | 40+ |

What this means for your "100 levels, maybe 10 landscapes" example:

- No finished game in this list shipped more than 6 distinct environments. The mobile game reaches hundreds of levels by reusing a small set and changing the enemy mix, the map shape, the run length and the bosses.
- 100 levels on 10 landscapes is 10 levels per landscape. 100 levels on 6 landscapes is about 17 per landscape, which is closer to how Survivor.io stretches its art.
- Each landscape you add also adds its own ground art, props, enemy set and boss to the reference round and to the build.

My answer to your question (opinion): fewer than 10 landscapes is enough for the game to feel complete; 6 to 8 already puts it at or above every benchmark above. The level count can be 100 either way, because levels are mostly tuning, not new art. The numbers are yours to pick.

## Enemy pool

- Vampire Survivors: 12 enemies in its first build (October 2021), 104 Bestiary entries reported by a player at 1.0 (not official), 392 today across all DLC (researcher-reported, [VS wiki version history](https://vampire.survivors.wiki/w/Version_history), [VS wiki, Enemies](https://vampire.survivors.wiki/w/Enemies)).
- One Vampire Survivors stage, Mad Forest, lists 16 named regular enemies and 9 named bosses across its 30 minutes (researcher-reported, [VS wiki, Mad Forest](https://vampire.survivors.wiki/w/Mad_Forest)).
- Survivor.io Chapter 1 lists 8 regular enemies, counting colour variants such as pink and green bugs, and 3 bosses (researcher-reported, [Survivor.io wiki, Chapter 1](https://survivorio.fandom.com/wiki/Chapter_1_-_Wild_Streets)). The total across the whole game is UNKNOWN.
- Halls of Torment: 70+ monsters and 35+ bosses over 6 stages, which is roughly 12 monsters and 6 bosses per stage ([press release](https://www.gamedeveloper.com/press-release/halls-of-torment-releases-today-on-steam)).
- Both games lean on variants. IGN notes that many Vampire Survivors bosses are larger, tougher versions of regular enemies ([IGN review](https://www.ign.com/articles/vampire-survivors-1-review)).

The arithmetic, using 8 to 12 regular enemies and 3 to 6 bosses or elites per landscape as the benchmark range:

| Landscapes | Regular enemies | Bosses and elites |
|---|---|---|
| 6 | 48 to 72 | 18 to 36 |
| 8 | 64 to 96 | 24 to 48 |
| 10 | 80 to 120 | 30 to 60 |

These are counts of designs to draw references for, before colour and size variants.

## Weapon pool

- Vampire Survivors had 16 weapons, 12 passives and 5 evolutions in its first build (researcher-reported, [VS wiki version history](https://vampire.survivors.wiki/w/Version_history)), and 22 weapons at its Steam early access launch (researcher-reported, [poncle's Steam announcement](https://steamcommunity.com/games/1794680/announcements/detail/3131696199131643255)).
- Its base game now has about 50 weapons with 31 evolutions and 3 unions (researcher-reported, [weapons reference](https://teemo.dev/game-design/vampire-survivors/systems/weapons-and-evolutions-reference/)). Two guides disagree on the exact totals, so treat this as approximate.
- Survivor.io has 9 equippable starting weapons in a 2026 guide (researcher-reported, [weapons tier list](https://mturbogamer.com/2026/07/survivor-io-weapons-tier-list/)). Its total of in-run skills and evolutions is UNKNOWN.
- Halls of Torment shipped 74 abilities and ability upgrades ([press release](https://www.gamedeveloper.com/press-release/halls-of-torment-releases-today-on-steam)).

## Characters and the mounted knight

- Vampire Survivors had 5 characters in its first build (researcher-reported, [VS wiki version history](https://vampire.survivors.wiki/w/Version_history)) and 7 at its Steam early access launch (researcher-reported, [poncle's Steam announcement](https://steamcommunity.com/games/1794680/announcements/detail/3131696199131643255)). It has 56 base-game characters now (researcher-reported, [VS wiki, Characters](https://vampire.survivors.wiki/w/Characters)).
- Survivor.io appears to have launched with one survivor; picking between several arrived in version 1.8 in December 2022 (researcher-reported, [update history](https://survivorio.fandom.com/wiki/Update_History)).
- So one character at the start has precedent in the game you named.

On the horse:

- Survivor.io already has mounts. They unlock after Main Chapter 80, are collected with Mount Shards, and include the Doomsteed, described as "Once a legendary steed, reborn through E-Cell mutation into something far more formidable" (STATED, [Habby's announcement](https://www.facebook.com/SurvivorHabby/posts/-all-new-mount-system-survivors-ride-incoming-hello-survivors-the-hq-just-got-a-/957642010298834/)). The Nov 12, 2026 update added another, Ruinous Warskitter ([Google Play listing](https://play.google.com/store/apps/details?id=com.dxx.firenow&hl=en_US)).
- Those mounts are equipped before a run and upgraded between runs. A mount that changes form during a run through the player's own choices was not found in either game (UNKNOWN whether any game does it).
- A game called King Alone describes itself as a "mounted Survivors-like" where you "kite endless hordes on the horseback" in 15-minute runs; Steam lists it as not yet available ([Steam page](https://store.steampowered.com/app/4851120/King_Alone/)). No mutating mount is described.
- Vampire Survivors has a horse as a playable character, not as something you ride (researcher-reported, [VS wiki, Horse](https://vampire.survivors.wiki/w/Horse)).

So riding a horse and a mutated horse both exist already. A mount that mutates in front of you during the run, by your card picks, was not found.

## What the plan still needs from you

Needed before the reference round:

- The project's name. It becomes the chat title.
- How many levels and how many landscapes.
- How many weapons, if you have a number in mind.
- Whether the mount mutates during a run from card picks, between runs as an unlock, or both; and whether the knight is the only character.
- Whether you have a look in mind, or want the reference round to offer directions first as it did for the weapons.

Needed before the build, and can wait until the references are picked:

- Quality clock: 12, 24 or 36 hours.
- Final resolution for the showcase film.
- Sound plan and the ElevenLabs budget, or none.
- Review stops.
- What is cut.
- Whether the store release is in this project or a later one.

## Added 12:42 PM MT

- A browser game on itch.io, Chimera Protocol, is a Vampire Survivors-style game in which grafts "visibly reshape your body" during a run (STATED, [itch.io page](https://drangoht.itch.io/chimera-protocol)). That is the player's body, not a mount. A mount that mutates during the run is still not something this research found.
- Brandon's answer to the counts proposed after this research is recorded in `PLAN.md`.
