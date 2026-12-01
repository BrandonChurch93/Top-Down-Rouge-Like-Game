# Dusk Knight: ruling on the stores part of the plan (the road to the App Store and Google Play). S1 to S24

Project Planner (lead). Started 11:35 AM MT, Tue Dec 1, 2026 (clock read). PROPOSAL of the lead throughout, under Brandon's words of about 12:30 AM MT, Nov 30, 2026: "any decisions that come up? Let's go with your best recommendation. Just make sure you actually think it through and make the right decision. Remember the easiest fastest option isn't always the best. We really need to think what's going to give the user the funnest best experience and the highest quality." His words of Dec 1, 2026 on the stores and on money are verbatim in `lead/integrate3/BRANDON-STORES-WORDS.md`. Rules on the six research files of this morning, read by me: `dk_decisions/round7/<name>/FINDINGS.md` and `claims.tsv` of `apple_store_researcher`, `google_play_researcher`, `store_route_researcher`, `ads_and_purchases_researcher`, `rights_and_name_researcher` and `store_fit_reader`. Labels: HIS, MEASURED, STATED (a page says it; read Dec 1, 2026), UNKNOWN, PROPOSAL. Row LR513. I am not a lawyer; where a part needs one it is said.

## A. What is his and is not ruled here

- HIS, Dec 1, 2026, about 10:16 AM MT: "Make sure we include the App Store plan as well. Essentially once the showcase is finished and the video is recorded we're going to pivot and to actually uploading this to the App Store both Google and Apple prefer preferably so we need to know that whole process and it be part of the plan".
- HIS, about 10:21 and 10:25 AM: nobody pays to play; "pretty much all the content we've come up with up to this point should probably be free and included"; ads are a choice at death for "an extra try"; purchasable cosmetic content or packs are fine; the paid content "needs to be Crazy stuff! That we can plan later".
- HIS, about 10:29 AM: buying a pack does not turn ads off ("ads just don't ever randomly happen. They're a choice"); at death "You get the choice to potentially use an item to continue the run if that's planned and I know Survivor io has that or you could watch an ad"; packs are thought up "after V one is finished and the showcase video has been approved in the Slack channel".
- HIS, about 10:21 AM: he has no paid developer account and would buy one.

## B. The road

**S1. The store release is a second stage of this plan, after the showcase.** Stage 1 is the showcase (V1): the browser game and its film, as planned. Stage 2 is the stores: the same game on the App Store and on Google Play. `PLAN.md` lines 90 to 101 and `README.md` line 130, which put a store release outside the plan, change. The new file `game-plan/STORES.md` carries stage 2 whole.

**S2. The order of the road.** Each step names who acts.

1. Before more is spent on the name and the sound (Brandon): the question to his employer (S15) and the sound rights (S16). Neither stops the showcase build.
2. During the showcase build (the build chat): the store seams of S6, and the early measurement on real phones of S4.
3. After the film is approved (Brandon): own name or company (S14); if a company, its registration, its D-U-N-S number, a web address with an email at it, the privacy policy page and the support page; then the two developer accounts.
4. The store build (a build chat; Brandon signs and uploads): the shell of S3, icon, launch screen, the phone doorways, the listings, test builds on TestFlight and in Google Play's closed test.
5. Version 1.0 (S7): the whole game, free, no ad code, no purchases.
6. Version 1.1 (S7): the extra try by an ad (S9 to S13), after the ad network has approved the published app.
7. Packs: thought up with him after V1 is finished and the film is approved in the Slack channel (HIS). Nothing of a pack is designed before that. What the stores ask on the day he starts charging is written in `STORES.md` so that it is known, not so that it is built.

## C. The route onto phones

**S3. The route is a shell round the browser game: Capacitor, the whole game inside the app, playable with no network.** The version is the newest one for which every plugin the game needs has a full release. STATED: Capacitor 9.0 came out Nov 30, 2026 and asks for Xcode 27, iOS 16 or later and Android 8 or later; version 8 is kept up until May 30, 2027 ([Ionic](https://ionic.io/blog/capacitor-9-now-generally-available)); today the ad plugin and the purchase plugin are still on 8 (`store_route_researcher/FINDINGS.md`). So the store build starts on the version that holds all of them on its day, and that is written down then, not now.

Why this route and what it risks, said plainly:

- Neither baseline runs web technology on phones. STATED, Luca Galante on the first phone version of Vampire Survivors, which was the web game: "the mobile version was absolutely unplayable" ([Barclays Games, archived](https://web.archive.org/web/20230603070426/https:/games.barclays/resource-hub/games/industry-insights/how-vampire-survivors-became-a-hit-when-creator-poncle-was-ready-to-give-up/)); the game was then rebuilt in another engine ([Poncle on Steam](https://steamcommunity.com/games/1794680/announcements/detail/3678929205875258039)).
- The showcase is a browser game by Brandon's own way of building, so the shell reuses all of it, and one roguelite of this kind built with a web engine and Capacitor is in the stores ([Phaser, Fuel Field](https://phaser.io/news/2026/07/fuel-field-phaser-roguelite-interview)). Capacitor's own guide covers games ([Capacitor](https://capacitorjs.com/docs/guides/games)).
- The limits of the iPhone's web view are known and the plan answers each. STATED: 60 pictures a second at most ([WebKit bug 294338](https://bugs.webkit.org/show_bug.cgi?id=294338)), 30 in Low Power Mode ([WebKit bug 215745](https://bugs.webkit.org/show_bug.cgi?id=215745)); the graphics process is ended near 300 MB of picture memory by one developer's report ([Anderson Mancini](https://andersonmancini.dev/blog/endurance-racing-iphone-gpu-memory)); Web Audio is silenced by the silent switch ([WebKit bug 251532](https://bugs.webkit.org/show_bug.cgi?id=251532)); web storage can be cleared by the system, native storage is not ([Capacitor](https://capacitorjs.com/docs/guides/storage)).
- So the route is not taken on trust. It is measured first (S4), and it has a way out (S5).

**S4. The measurement comes early in the showcase build, on real phones, before the route is relied on.** Nothing of Dusk Knight has run on a phone: UNKNOWN until this is done.

- What runs: the densest scene the plan allows on a phone, playing by itself for 20 minutes: the phone crowd cap of 150 (`BALANCE.md`), every effect, the sound on. At its end a results screen that Brandon can photograph: pictures shown, the share shown within 16.7 ms of the one before, the slowest second, picture memory at its peak, whether the graphics context was lost.
- Where: Safari on an iPhone and Chrome on an Android phone as soon as the scene exists; again inside the shell at the start of the store build.
- The pass line, on the weakest phone tested: 95 of every 100 pictures within 16.7 ms; the page never reloaded or ended by the system; no heat warning and no dimming by the phone in the 20 minutes.
- Which phones: UNKNOWN until Brandon says which he owns. PROPOSAL: one iPhone about five years old and one cheap Android phone with 4 GB of memory are the two that tell the most; a new phone proves little.

**S5. If the measurement fails, in this order.** One: lower the phone's effects and its crowd, by the measured speed of the device, not by its name (the crowd caps of `BALANCE.md` lines 299 to 301 name devices; they change with the window rule's ruling). Two: raise the lowest phones the stores offer the game to. Three: a port to a game engine, which is what both baselines did. Three is a new project in cost and time and is Brandon's decision, with the measurement in hand.

## D. What the showcase build must already do

**S6. The store seams.** Each is cheap now and costly later. None adds a store feature to the showcase.

- Files: every file ships with the game and is loaded by a relative path. No outside server at run time. Total size is tracked, under 200 MB.
- One doorway for saving, which waits for an answer, so the store build puts native storage behind it.
- One doorway for the phone: Back, pause and resume, haptics, keep awake, orientation, open a link, the extra try, purchases. In the browser each does nothing or answers no.
- The simulation is apart from the drawing and plays right at 30, 60 and 120 pictures a second.
- WebGL 2 is the base. A lost graphics context is noticed and survived: the pictures load again and the run goes on.
- Sprite sheets are 4096 px a side at most, loaded per land and released. A written ledger of picture memory, with a danger line at about 300 MB.
- Sound: Web Audio buffers only; a tap to start; a gate that silences and restores the game's sound round anything that covers the whole screen.
- Layout: `viewport-fit=cover`; the safe areas can be set from outside; any resize or turn during a run is handled (the window rule).
- Input: pointer events; the standard Gamepad mapping.
- When the page is hidden the game pauses and saves.
- Rights: the licence files stand beside the fonts (Vollkorn and Noto Sans are under the Open Font License, STATED by `rights_and_name_researcher`); a ledger names every picture and every sound with its tool, account, plan and date.
- The icon exists at 1024 px square with no transparency.
- When the film is recorded, captures of real play are also taken at the stores' sizes (S21).
- Words: the strings that name keys, a mouse, a tab or a browser get wordings for touch and for an app (`run.ctrl.lost_body`, `menu.save.other_tab`, `menu.settings.save_browser`).
- The run save carries `extra_try_used` from day one (S9), and the code that raises the knight is one routine that takes its source.

## E. Releases

**S7. Version 1.0 is the whole game, free, with no ad code and no purchases. Version 1.1 adds the extra try by an ad.** This changes what I told Brandon at about 10:29 AM ("The first store release adds the optional ad"). He is told.

- MEASURED by me on [AdMob's app readiness page](https://support.google.com/admob/answer/10564477?hl=en), Dec 1: the ad network reviews an app only when "Your app must be published", listed in a supported store and linked to its listing; "During the review, apps may experience limited ad serving. Reviews typically take 2-3 days". So an ad button in version 1.0 would often have no ad behind it in the game's first days, which is when first opinions are written.
- STATED: Apple's guideline 2.5.19, new on Oct 16, 2026: "Don’t include any hidden, dormant, or undocumented features" ([App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)). So the ad cannot sit switched off in 1.0 and be turned on from afar.
- A 1.0 with no ad code collects nothing, shows no consent form, carries no "Contains ads" label and gives the first review, the hardest one, the least to refuse.
- UNKNOWN: AdMob's page does not say whether its review can finish before any ad code is in the published app. If it cannot, 1.1 goes out while serving is limited, in phases, which harms nobody: the button of S11 shows only what is true.
- 1.1 is an update released in phases on both stores.

**S8. Language and countries.** English only at 1.0. Version 1.0 opens first in the United States and Canada for at least seven days, then everywhere the stores sell, except where a game needs a licence of its own. STATED: Apple, China mainland: "games must secure an approval number"; Vietnam: games must "be licensed" (`apple_store_researcher`, L16, L17). Why the short list first: neither store lets a first release go out to a share of players (STATED: Apple's phased release is for updates; Google's staged share is not offered on a first release: `google_play_researcher`), so a short list of countries is the only brake there is, and the faults of a first week come from phones nobody on the team owns. Google Play Games on PC and other Android stores: not at 1.0.

## F. The extra try (version 1.1)

**S9. Once a run, the same rise as the Revive.** `extra_try_used` is in the run save, false when the Ride starts, true the moment the reward is written. The rise is the Revive's own: `revive_health` 0.50, the 2.0 s of safety, the boss's rest (Screen 23). Baseline, STATED: Vampire Survivors on phones gives one revive a run for an ad, at half health ([TheGamer](https://www.thegamer.com/vampire-survivors-biggest-differences-between-mobile-pc/), [the game's FAQ](https://press.futurefriendsgames.com/vampire-survivors-mobile-faq)); Survivor.io revives at 50% for an ad ([players' thread](https://www.reddit.com/r/Survivorio/comments/13680ls/anyone_know_how_the_revive_system_works/)).

**S10. Who is offered it and what the prompt shows.** Every rider, whether or not the Revive is bought (HIS: an ad "if you die to get like an extra try").

- The FALLEN prompt opens when any way to rise is on offer: a Revive charge is left, or the ad is on offer. The ad is on offer when the build carries it, `extra_try_used` is false and the phone reports a network. With nothing on offer no prompt opens and the knight falls, as today.
- Both ways are shown together when both are on offer (HIS: "the choice to potentially use an item to continue the run ... or you could watch an ad"; Survivor.io shows both). Order: `Rise again`, the ad button, `Fall`. So a rider who owns the Revive can rise twice in a run, once by each.
- The ad button is iron, never gold, with a small mark that says it is an ad. `Rise again` alone is gold. Why: HIS, "ads are completely optional if they die they don't have to watch it"; the game does not push the press.
- Where the ad is the only way to rise, no control holds the focus as the prompt opens and the input guard of the card hands applies, so a press meant for the fight starts nothing. Back does nothing, as today.

**S11. The buttons are fixed as the prompt opens; the game says only what is true.** A button never appears while the prompt is open. The ad button may turn into the line `No ad is ready right now.`, and only in answer to a press. After a press: the consent form where the law asks for one (the European Economic Area, the United Kingdom, Switzerland; it can be cancelled), then a short waiting state, then the ad. The reward is given only on the network's own reward signal and is written to the run save before the knight rises. An ad closed early or failed: back on the prompt, nothing spent.

**S12. The game makes no contact with the ad network until the player has pressed the ad button once on that device.** From then on one ad is kept ready during a run. Why: a player who never chooses an ad is never known to the ad network, which is the plain meaning of his "They're a choice". The cost: the first press waits a few seconds longer. No tracking prompt and no advertising identifier: ads are not personalised (income per ad is lower; by how much is UNKNOWN). Ad content is capped at the game's own age rating. The game is never marked as made for children; its audience is 13 and up (S20).

**S13. What the ad does not touch.** A rise by an ad counts as a use for the Unbroken Oath (`GAME-PLAN-catalogue.md` line 168). Pause's `Revives left` counts bought charges only. The game is balanced as if the ad did not exist. There is no ad for gold after a run: the baseline has one, his words name the extra try only, and it is his to add. Known fault to test for, STATED: sound lost after an ad on the plugin's own fault list ([the plugin's releases](https://github.com/capacitor-community/admob/releases)); the sound gate of S6 is the cure and is tested on both phones.

## G. Accounts, company and rights

**S14. Own name or a registered company is Brandon's decision. My recommendation is a registered company.** The facts, STATED:

- Google Play, a personal account: a closed test with 12 testers for 14 days before the game may go public ([Google](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en)); the account's type cannot be changed later ([Google](https://support.google.com/googleplay/android-developer/answer/14177239?hl=en)); a game that earns from ads makes him a trader, whose address and phone are shown in public, worldwide from March 1, 2027 ([Google](https://support.google.com/googleplay/android-developer/answer/17594752?hl=en)). The fee is US$25 once. UNKNOWN: no page says in so many words that a company account is free of the 12 tester rule; every statement of the rule names personal accounts.
- Apple, as a person: the store shows his legal name as the seller, and in the European Union his trader details ([Apple](https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements)). A company needs a legal entity, a D-U-N-S number, a website and an email at its own web address; 99 USD a year either way ([Apple](https://developer.apple.com/programs/enroll/)). An Apple account of a person can be converted to a company's later.
- So a company costs a registration and some days, and keeps his home address and phone off two stores. The registration's cost in Idaho is read from the state's own page by the plan's writer.

**S15. The first question is to his employer, and it is his to ask.** MEASURED by `rights_and_name_researcher`: the pictures are made in a work seat of the organisation "Perplexity AI". STATED: "Customer (i) retains all ownership rights in Input and (ii) owns all Output" ([Enterprise Terms](https://www.perplexity.ai/hub/legal/enterprise-terms-of-service)); the Customer is the organisation. STATED: Apple's guideline 5.2.1: apps "should be submitted by the person or legal entity that owns or has licensed the intellectual property". UNKNOWN: his employer's rule on side projects. Until he has an answer in writing, nothing of stage 2 is bought. It does not stop the showcase.

**S16. Sound rights and the name.**

- STATED: "Content created outside of a paid subscription (before or after) cannot be used commercially" ([ElevenLabs](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform)); music has limits of its own by plan and by the size of the account's holder ([Music Terms](https://elevenlabs.io/music-terms)). So every sound that goes to the stores is made on a paid plan of the account that publishes the game, and the ledger of S6 proves it. Whose account and which plan: UNKNOWN, his to say. This is said now because sound made the wrong way for the showcase would be made twice.
- STATED: pictures made from prompts alone may carry no copyright ([US Copyright Office](https://www.copyright.gov/newsnet/2025/1060.html)). The name, the code, the text and the layouts carry the protection.
- The name: MEASURED by the researcher, no game titled Dusk Knight on Steam, the App Store, Google Play or itch.io and no US trademark record; duskknight.com is not registered; the holder of the mark DUSK is publishing "Dungeons of DUSK" ([Steam](https://store.steampowered.com/app/4176460/Dungeons_of_DUSK/)), nearer in kind than before. Whether to file a trademark (US$350 a class, STATED by the researcher) and whether to ask a lawyer are his.

## H. Saves and the phone's own behaviour

**S17. Saves.** In the app the save lives in native storage through the doorway of S6. The export code stays. No cloud save at launch. Whether the phone's own backup carries the save to a new phone is read from Apple's and Android's pages by the plan's writer and the save is put where it is carried, if the pages allow. When packs exist they are restored from the store's own record, never from the export code.

**S18. The phone's own behaviour.**

- Android's Back on the Title hands to the system, as Android apps do (`GAME-PLAN-exact-rules.md` line 149 says it stays on Title).
- On the iPhone the settings for 120 and for unlimited pictures a second are hidden: the web view cannot honour them (S3).
- Sound follows the iPhone's silent switch, as its web view does, and Settings says so in one line.
- Phones play upright and sideways, as designed. Tablets and folding phones turn and resize freely, by the window rule (the next ruling). STATED: Apple from April 2027 and Android from August 2027 no longer let a game refuse a resize (`apple_store_researcher`, `google_play_researcher`).

**S19. The lowest phones.** iOS 16 and Android 8 are the shell's floor (S3), not a promise. The measurement of S4 sets the real floor.

## I. The listings

**S20. Age.** The audience is 13 and up; the game is never declared as made for children. The rating is what each store's questions give; 13+ is expected (STATED: Vampire Survivors is 13+ on the App Store). The listing's pictures hold to what a 4+ page may show.

**S21. Pictures and film for the listings.** Captures of real play at the stores' sizes are taken when the film is recorded (STATED: iPhone 1179 by 2556 px, iPad 2064 by 2752 or 2048 by 2732 px: `apple_store_researcher`; Google asks for three pictures of a folding phone from April 2027: [Android Developers](https://developer.android.com/blog/posts/elevating-game-quality-foldables-large-screens-google-play)). Apple's preview must be captures of the app itself, so the film is not a preview as it stands and a store cut is made from play footage. Google takes a YouTube link.

**S22. Privacy and the Settings rows.** A privacy policy page and a support page exist before the first test build (STATED: Google asks for the policy "even if your app doesn't access personal or sensitive user data"). Version 1.0 declares that it collects nothing. Version 1.1 declares what the ad network collects. Settings gains rows after Credits: `Version`, `Licences`, `Privacy policy`, `Support`; from 1.1 `Privacy choices` and `Report an ad` (Apple's guideline 2.5.18); `Restore purchases` with the first pack.

## J. What changes in the plan

**S23. Edits and pictures.**

- The plan's words that say the game is a browser game only, that a store release is outside the plan, that name keys or a browser on a phone, or that fix the fall with no second way to rise, are edited by the plan's writer with ids `ST-001` on (the list is `store_fit_reader/FINDINGS.md`; lines of `/tmp/plan_stage1/v0/game-plan/`): `SPINE.md` 44; `GAME-PLAN-systems.md` 17, 57, 72, 112 to 115, 561, 749; `README.md` 42, 130; `SCREENS-menus.md` 485; `GAME-PLAN-exact-rules.md` 93, 95, 121, 125, 149, 168; `SCREENS-run.md` 1077 to 1105, 1226; `GAME-PLAN-text.md` 250, 264 to 267, 269, 371; `GAME-PLAN-settings.md` 61 to 71, 287; `GAME-PLAN-catalogue.md` 168; `BALANCE.md` 117; `PLAN.md` 90 to 101; rows LR5 and LR61 take notes.
- The showcase's screens do not change: Screen 23 in the showcase is as painted, with the seam behind it answering no.
- Under Brandon's rule of Nov 27, 2026 ("we have to get reference photos on the visuals before we approve them and that means the UI"), these store pictures are made and shown to him before stage 2 builds them: the FALLEN prompt with the ad way on the four shapes, in its three states (both ways, the ad alone, the line); the Settings rows of S22; the launch screen; the listing set.

## K. For Brandon

**S24. Told and asked.**

- Told, as decisions made for him that he can turn: S3 to S5 (the route and its measurement), S7 (the ad moves to version 1.1), S8, S10 (iron ad button, both ways shown), S12 (no contact with the ad network before the first press; ads not personalised), S13 (no ad for gold).
- Asked, his alone: own name or a registered company (S14); the question to his employer (S15); whose ElevenLabs account and which plan (S16); whether to file a trademark and whether a lawyer looks at the age laws and the trader question; a Mac that runs macOS Tahoe 26.6 and Xcode 27, or none; which phones he owns, an Android phone among them or none; which Slack channel approves the film.


## Corrections 1 (P2C-142, 11:57 AM MT, Dec 1, 2026)

P2C-142 (11:57 AM). Corrections to the stores ruling S1 to S24 (row LR513; the run rows writer's nine points in `run_rows_writer/close/READING.md`, section LR513, and the store plan writer's early note of 11:41 AM MT; read by me against `apple_store_researcher/FINDINGS.md` lines 64, 80, 81 and 134, `ads_and_purchases_researcher/FINDINGS.md` lines 37, 48 and 197, `google_play_researcher/FINDINGS.md` line 245, and S18, S20 and S24 of `lead/integrate3/RULING-STORES.md`). PROPOSAL of Project Planner.
- (a) S1's words were wrong. `PLAN.md` line 101 and `game-plan/README.md` line 130 do not put a store release outside the plan; they leave it open (`PLAN.md` line 101: "Whether the store release belongs to this project or to a later one is open."). HIS, Dec 1, 2026 (message 49) settles it: "Make sure we include the App Store plan as well." S1 reads: the two lines, which leave open whether a store release belongs to this project, are settled by his words; the store release is stage 2 of this plan. `PLAN.md` stands at the top of the repo, not in `game-plan/`; where S23 names lines it names each file by its own path.
- (b) Why a seam is not a hidden or dormant feature (S6, S7). In version 1.0 nothing that a player, a date or a server can do makes an ad or a purchase appear: the build holds no ad code and no purchase code, it reads no remote switch of any kind, the ad button is not drawn, and the one implementation behind the doorway answers "not on offer". The extra try by an ad arrives only in a new build, version 1.1, which both stores review and whose notes for review name it. `extra_try_used` is a field of the run save, not a feature. PROPOSAL: the notes for review of 1.0 say in one sentence that the game holds no ads and no purchases. The store checker reads Apple's guideline on the page itself, with its number (the ruling says 2.5.19, by the Apple researcher).
- (c) S24's Mac. The ground is STATED on Apple's Xcode support table as the Apple researcher read it (line 64): Xcode 27 needs "macOS Tahoe 26.6 or later". S3 names it beside Xcode 27.
- (d) S24's age laws. STATED by the researchers: laws in force in Texas (June 4, 2026), Utah (May 6, 2026) and Louisiana (July 1, 2026) (ads researcher, line 37); Apple: "For questions about your compliance obligations, consult your legal counsel." (Apple researcher, line 80); Google: "Google Play doesn't mandate the use of these features." (Google researcher, line 245). What they ask of a free game for 13 and up, with or without one chosen ad, is UNKNOWN, and I do not judge it: I am not a lawyer. The first countries are the United States and Canada (S8), so the question stands before version 1.0 is sent, not only before 1.1. S24's question to Brandon reads so: whether a lawyer looks at the age laws before the first store build is sent.
- (e) S10's "Survivor.io shows both" carries its labels: STATED by players only (ads researcher, line 48: an ad revives to 50%, coins or gems to 100%; line 197: "Survivor.io shows ad and paid choices together"); and HIS, Dec 1, 2026 (message 52): "It's like when you die. You get the choice to potentially use an item to continue the run if that's planned and I know Survivor io has that or you could watch an ad". Nobody on this plan MEASURED it on the game itself.
- (f) Times. The proposal that message 52 answers was sent between message 51 (about 10:25 AM MT) and message 52 (about 10:29 AM MT); no clock read of it was kept. `lead/integrate3/BRANDON-STORES-WORDS.md` says "between about 10:25 and 10:29 AM MT" in both places. The Why of LR513 opens "started 11:35 AM MT".
- (g) What the ruling leaves unruled on purpose: what Refund on the Upgrades screen does once packs exist, and whether `BUY` stays the Store's word once real money is in the game. HIS, Dec 1, 2026 (message 52): packs are thought up "after V one is finished and the showcase video has been approved in the Slack channel". Both go on a list in `game-plan/STORES.md`, "For the pack brainstorm". What holds until then: nothing in versions 1.0 and 1.1 takes real money (S7), so `BUY` and Refund speak of gold only, and the notes on LR5 and LR61 say that and no more.
- (h) The store plan writer's early note is taken. The iPhone's store pictures are captured at 1290 x 2796 px (the 6.9 inch size, the one Apple's page requires where no other is given), each a real run on a 430 x 932 pt window laid by the window rule (P2C-141), not a scaled picture; 1179 x 2556 px stays the layout's own size. D-U-N-S: the plan counts 30 business days (Dun and Bradstreet's own page) and names Apple's "up to 5 business days" beside it. Idaho: STATED by the state's page as the writer read it (US$100 online, 3 to 5 days, a registered agent with a street address in Idaho); whether a company is formed stays Brandon's (S14). Google's words on resizing (a resize may not end the run; turning freely is not demanded) go to the window rule.
- (i) "The window rule (the next ruling)" of S5 and S18 is P2C-141 and takes row LR515.
