# Dusk Knight: what the plan already says, against what the stores need

By store_fit_reader, helper of Project Planner. Read on Tuesday, Dec 1, 2026, from 10:31 AM to about 10:50 AM MT.

## How to read this

- What I read: every `.md` file in `/tmp/plan_stage1/v0/game-plan/` and its `boss-cards/` folder, by search for each need, then the lines the search found. I also read in full: exact rules sections G, H and I, Settings sections 1, 4 and 5, Systems sections 3, 10, 11, 12 and 14, Screen 14 (Defeat) and Screen 23 (Revive prompt). I did not read the enemy, weapon and boss files line by line.
- I read the plan, not the web. Where this file says what a store wants, that is the plan's own older note or a PROPOSAL of mine, and the web helpers must check it.
- Labels. STATED: a plan file says it, with file and line. MEASURED: I searched or counted, and the search is given in `claims.tsv`. UNKNOWN: the plan does not say. PROPOSAL: my suggestion, Brandon's to overturn.
- Every quoted line was checked by a script against its file and line (144 claims, 0 misses). Claim ids (SF01 and so on) point into `claims.tsv`.
- File names below are in `/tmp/plan_stage1/v0/game-plan/` unless they start with `PLAN.md`.

## The ugly parts first

1. The plan forbids what Brandon said on Dec 1. Six places say no ads and no real money, and two rulings rest on it. STATED, `SPINE.md:44`: "The game is free, with one earned currency (gold) and nothing bought with real money. No ads, energy, daily rewards, mail, events or second currency." STATED, `GAME-PLAN-systems.md:749` (D41): "The player is never asked to watch or pay". Until the lead rewords these, any build chat that reads the plan will leave no room for the ad or the packs. (SF01 to SF09)
2. The death flow has no screen for the rider who would want the ad most. STATED, `GAME-PLAN-exact-rules.md:93`: "An unrevived final lethal hit goes to the death moment and Defeat." A rider with no Revive, or with the Revive already used, sees no prompt today. The ad choice changes at least two rules, the save checkpoint, one screen, four strings, one achievement and the balance note. The good news: the prompt has "no picture yet" (`GAME-PLAN-systems.md:561`), so room can be kept now for nothing. (SF150 to SF164)
3. Phone speed is not known, and the fallback costs weeks. STATED, `ENEMIES-behaviours.md:632`: "UNKNOWN: device memory and frame rate at final painted density". STATED, `PLAN.md:97`: "Move to Unity through Claude Code only if tests on real phones show the wrapped game cannot hold up." The plan names no slowest phone, no automatic drop in quality, and starts every device on high. (SF90 to SF99)
4. The screens are four fixed sizes, not ranges. No rule says which layout a window gets. Nothing is planned for a phone narrower than 393 pt, an upright iPad, a folding phone or a split window. The layout files do not exist yet: "No `game-plan/layouts/` folder exists yet" (`LEAD-RULINGS.md:398`). (SF22 to SF34)
5. The store build's own rows do not exist anywhere in the plan: privacy policy, ad consent choices, restore purchases, licences, app version, support. MEASURED by search, 0 hits. (SF110 to SF113)
6. A paid pack has no home. The Store rule says "Do not show cash, rotating offers, advertised bundles, gems or paid short cuts." (`SCREENS-menus.md:485`). On the upright phone the six tabs fill a three by two grid. The export code would let one buyer hand a pack to everyone if packs were written into it. (SF08, SF170 to SF176, SF76)
7. A save lives "per native app installation" with no cloud. Delete the app, lose the save. Brandon accepted that loss for the browser on Nov 27; he has not been asked about a store player, or about a player who paid. (SF70 to SF78)
8. The plan never says the game runs with no network. Nothing in the design needs a server, but no line promises that every picture and sound ships inside the app. (SF85)
9. Rating content: tone "mature", blood on by default, bodies on the Defeat screen, a relic named Gambler's Bones, church words. None is severe, and `SPINE.md:45` says "not a kids' game", but no age in years is named. (SF120 to SF135)
10. Names: `White Hart` "has not had trademark clearance". Whether the name Dusk Knight is free on the two stores is UNKNOWN; I found no check of it in the folder. (SF134)
11. The folder's ruling file is short. MEASURED: `LEAD-RULINGS.md` ends at LR332; plan files cite 137 later rulings up to LR477. I could not read LR394, LR396, LR456, LR457 or LR460 here. (SF190)
12. Money and steps that fall to Brandon, by the plan's own note of Nov 27 (`PLAN.md:99`, not reread on the web by me): "paying Apple's 99 USD per year and Google's one-time 25 USD ... a closed test with 12 testers for 14 days first", and the iPhone build "needs Xcode, which only runs on a Mac". (SF182, SF183)

## What is new or about to change

- New on Dec 1: Brandon's words on ads and packs. They are not in any plan file yet.
- Not drawn yet: the Revive prompt in all four shapes (`SCREENS-run.md:1226`, "Still to draw"). Defeat is to be drawn again in four shapes (`SCREENS-run.md:847`).
- Not written yet: the layout files (LR311). The stretch rule can still be put in them.
- Still open in the plan: "whether the store release is in this project" (`README.md:130`).
- The plan's competitor notes on ads are old: Vampire Survivors on phones "ads only as an after-run offer, no pop-ups"; Survivor.io "an ad, coins or gems to revive" (`GAME-PLAN-systems.md:749`, `:715`). Both fit Brandon's choice. Neither was opened today by me.

## 1. Screen sizes

| Need | What the plan says | Gap | When |
|---|---|---|---|
| Rule that stretches the play field | STATED, `BALANCE-feel.md:41`: `view_area_L2 = 324.0 L^2`, the same ground area on every device. Window shape clamped to "[0.42, 2.35]" (`:53`). | None for the play field. An open folding phone and an upright iPad fall inside the clamp. | Showcase now. Already right. |
| Rule that stretches the menus and HUD | STATED, `LEAD-RULINGS.md:398` (LR311): one table "for each of the four shapes", each part pinned to an edge. | Which table a given window gets is not written. No widths between the four are planned. | Showcase now: a browser window is resized too. |
| Smallest size served | STATED, `SCREENS-menus.md:541`: the upright box is "x 16 to 377 or y 60 to 818" of 393 by 852 pt. The camera was checked at "360x780 dp" (`BALANCE-feel.md:66`). | No layout under 393 pt wide. MEASURED: 0 hits for 375 pt or iPhone SE. | Rule now, testing with the store build. |
| Widest size served | STATED: 1920 by 1080 computer; clamp at 2.35 holds the height on ultrawide. | Menus on ultrawide: not said. | Showcase now, small. |
| Tablets | STATED, `LEAD-RULINGS.md:328`: "iPad: design box x 10 to 1014, y 32 to 743 pt of 1024 by 768". | Sideways iPad only. MEASURED: 0 hits for an upright iPad. Android tablets not named. | Brandon's answer first. He plays on iPad. |
| Folding phones, split windows on iPad and Android | MEASURED: 1 hit, the camera clamp ("narrow split-screen windows"). | Not planned. | Store later. |
| Notch, Dynamic Island, home bar | STATED, `LEAD-RULINGS.md:389` (LR302): "The build reads the device's safe-area insets at run time and lays every screen from them; no inset is hard-coded." | The right rule. In a wrapper the page must be set to draw edge to edge or the insets read as zero. UNKNOWN in the plan. | Showcase now for the rule; store later for the wrapper. |
| Android cut outs, gesture bar, rounded corners | STATED, same row: "Material's word on insets: UNKNOWN, no page read." MEASURED: 0 hits for the rest. | Not planned. | Store later. |
| Touch and text floors | STATED, `SCREENS-menus.md:540`: "Each is at least 48 × 48 pt", "Text is at least 11 pt nominal". | None found. | Showcase now. Already right. |
| Crowd size by device | STATED, `BALANCE.md:299` to `:301`: phone 150, iPad 220, computer 300. | Chosen by device name. An Android tablet, a folding phone or a small window has no cap. | Showcase now: PROPOSAL, choose by screen size or measured speed. |

## 2. Turning the device

- STATED, `GAME-PLAN-exact-rules.md:193`: "On phones start upright when available, support sideways without changing the build, seed, timer, HUD values or card positions by identity."
- STATED, same line: "On an in-run rotation freeze while laying out, discard the old touch and focus position, then show Pause before live combat resumes."
- STATED, same line: "Preserve the independent iPad layout". It does not say whether the iPad turns.
- STATED, `LEAD-RULINGS.md:44`: Brandon "agreed upright by default with sideways available".
- Gap: the same freeze and Pause should serve a resized window and a fold or unfold. Not said. Showcase now.
- Gap: no row to lock the direction. The plan's own note says Vampire Survivors has a "mobile orientation chooser (Portrait default, Landscape available)" (`GAME-PLAN-settings.md:353`). PROPOSAL, store later.
- Note: the boss camera zooms out up to 1.25 sideways and not at all upright (`BALANCE-feel.md:449`). Turning in a boss fight changes what is seen; the Pause covers it.

## 3. Touch, controller, keyboard, Back, background, a killed app

| Need | What the plan says | Gap | When |
|---|---|---|---|
| Android Back | STATED, `GAME-PLAN-exact-rules.md:145`: "Escape, controller B, the visible Back arrow and Android Back use the same route". | At Title: "Stays on Title; no fake browser Quit" (`:149`). On Android, Back at the first screen normally leaves the app. | Store later. |
| iPhone has no Back | STATED, `LEAD-RULINGS.md:181`: "removing it loses no route except on iOS touch". | Known to the plan. Every screen but Main must keep a drawn Back. | Showcase now. |
| Going to the background | STATED, `:193`: "When visibility goes to background, save and pause live play every time". Sound: "Silences all game audio when the tab or app moves to the background" (`GAME-PLAN-settings.md:31`). | None. | Showcase now. Already right. |
| Killed app | STATED, `:121`: "Use durable state, not a promise that a browser close callback will always run." Saved "every few seconds" (`GAME-PLAN-systems.md:598`). | None. | Showcase now. Already right. |
| Touch | STATED, `BALANCE-feel.md:270`: stick in the "lower 40% of screen height"; second finger "ignored for steering while the primary thumb is down" (`:279`). | Sized on one iPhone. The zone on a tablet is not checked. | Store later. |
| Controller | STATED, `GAME-PLAN-systems.md:89`: "through the browser Gamepad API and the app." | Whether it works inside the wrapper: UNKNOWN in the plan. | Store later. |
| Keyboard on a tablet | Rows show by what is attached (LR394, not readable here). | None seen. | Store later, test. |
| Phone vibration | STATED, `GAME-PLAN-settings.md:53`: controller only, "inactive when hardware has no haptics". | No phone vibration row. | Store later, PROPOSAL. |
| Pause on focus loss | STATED, `GAME-PLAN-settings.md:56`: "when the browser window loses focus". | A browser row. Should hide on a phone. | Store later. |
| Silent switch, headphones, the player's own music | MEASURED: 0 hits. | Not planned. | Store later. |

## 4. Saves

- STATED, `GAME-PLAN-exact-rules.md:119`: one profile "per native app installation. Never combine browser and app saves automatically."
- What that implies: delete the app and the save is gone. A new phone starts empty unless the player carried the export code. Browser progress never arrives in the app by itself.
- STATED, `GAME-PLAN-systems.md:599`: "Phone and tablet app: saved on the device. Browser: saved in the browser, with an export code."
- STATED, `:600`, his words of Nov 27: "It's OK if they lose their same data the whole point is you checked out the game now you can download it on your mobile device if you'd like". He spoke of the browser.
- STATED, `:601`: "No accounts or cloud save at launch (PROPOSAL, D52)."
- STATED, `GAME-PLAN-exact-rules.md:131`: "Do not require a sign-in or storage permission to start." Good for the stores' privacy forms. The code holds "not secrets or device identifiers" (`:133`).
- STATED, `GAME-PLAN-settings.md:338`: the code holds gold, unlocks, cosmetics and "once-paid receipts". These are run payouts, not store purchases.
- Gap: where the save sits inside the app, whether the phone's own backup carries it, and what clearing storage does. MEASURED: 0 hits on the subject. Store later.
- Gap: paid packs and the code. If a pack were written into the code, the code could be passed around. PROPOSAL: packs stay out of the code and come back from the store's own record. Store later, but the save format should be told now.
- Gap: import refuses "an item this version does not know" (`GAME-PLAN-text.md:360`). Pack items need a rule so codes move between builds.

## 5. Working with no network

- STATED, `GAME-PLAN-exact-rules.md:139`: "Do not demand a tutorial tap, storage permission or sign-in".
- MEASURED: no file says the game runs with no network, from first start or ever. One hit, "no offline simulation" (`:125`), is about the run clock.
- MEASURED: no server, analytics, leaderboard or message service is named.
- Gap: one line in the plan. PROPOSAL: every picture, sound and word ships inside the game; nothing is fetched at start. Showcase now.
- Later: the ad needs the network. The prompt needs a state for no network and for an ad that fails. An ad consent form at first start would break the line quoted above; PROPOSAL, ask only when the first ad is offered.

## 6. Speed

| Number | Where | Words |
|---|---|---|
| Game steps 60 a second | `GAME-PLAN-settings.md:42` | "Caps render frame rate while the simulation stays fixed at `sim_step_hz` = 60" |
| Frame cap 60 by default; 30, 60, 120, no limit | `GAME-PLAN-settings.md:42` | same row |
| Longest frame counted 0.10 s | `BALANCE-feel.md:412` | `sim_max_frame_dt_s` |
| Enemies on a phone 150, in an event 220 | `BALANCE.md:299` | the row Phone, 150, 220 |
| iPad 220 and 300; computer 300 and 450 | `BALANCE.md:300`, `:301` | same table |
| Quality low, medium, high; starts high | `GAME-PLAN-settings.md:41` | "Scales cosmetic dust, ambient particles and ground decals" |
| One named test | `ENEMIES-animation.md:106` | a preview at 60 on the upright phone "among 200 bodies" |

- STATED, `LEAD-RULINGS.md:226`: "what may be dropped is UNKNOWN until the build is measured".
- STATED, `BALANCE-feel.md:413`: the same timing at 30, 60, 120 and 144 frames "is a design goal".
- Gap: no slowest phone named, no automatic step down, nothing on heat or battery. MEASURED: 0 hits on the subject.
- Showcase now: measure on two real phones early. Store later: name the oldest phone and system served.

## 7. Words

- Languages. STATED, `LEAD-RULINGS.md:62`: "Which other languages ship is decided with the store release." The Language row is hidden until a build ships two (`GAME-PLAN-settings.md:59`). The plan's note: Survivor.io lists "5 languages on the US App Store listing" (`GAME-PLAN-systems.md:761`).
- Words that name a key, a mouse, a tab or a browser:

| Key | Words | Where | Trouble on a phone |
|---|---|---|---|
| `run.ctrl.lost_body` | "Connect it again, or carry on with keys, mouse or touch. The run waits until you press a button." | `GAME-PLAN-text.md:269` | Names keys and a mouse. Needs a touch wording. |
| `menu.save.other_tab` | "Dusk Knight is open in another tab" | `GAME-PLAN-text.md:371` | An app has no tabs. Must never show. |
| `menu.settings.save_browser` | "Saved in this browser" | `GAME-PLAN-settings.md:65` | The app must show "Saved on this device". MEASURED: this key and `menu.settings.save_version` are not in the text file. |
| `menu.settings.key_bindings.prompt` | "Press any key, or Esc to cancel" | `GAME-PLAN-text.md:621` | Safe if the row shows only with a keyboard. |
| `menu.settings.mouse_steer_hold_required.label` | "Hold click to steer" | `GAME-PLAN-text.md:614` | Must hide with no mouse. |
| `run.teach.first_chest_collect` | "Press Collect to take it." | `GAME-PLAN-text.md:108` | Press reads oddly on touch. Small. |
| `menu.save.import_newer` | "Update the game to use it." | `GAME-PLAN-text.md:359` | Fits a store build. |

- When: the first three for the showcase, since a phone's browser shows them too.

## 8. Settings rows a store build needs

| Row | In the plan | When |
|---|---|---|
| Save status, Export, Import, Delete, Credits | Yes. STATED, `GAME-PLAN-settings.md:61`: "Save and About rows in Settings (5 action rows)". | Showcase now. |
| Version number of the app | No. Only "`account_schema_version` as `Save version {version}`" (`:65`), which is the save format. | PROPOSAL: add now, it is one line. |
| Privacy policy | No. MEASURED: 0 hits. | Store later. Needs a web page Brandon owns. |
| Ad consent or privacy choices | No. | Store later, with the ad. |
| Restore purchases | No. | Store later, with the first pack. |
| Licences | No. The fonts are under the "SIL Open Font License" by the plan's note (`LEAD-RULINGS.md:319`, LR232). No row shows the notices. | Store later. PROPOSAL: inside Credits. |
| Credits | A title over an empty panel. STATED, `LEAD-RULINGS.md:160`: "the names in the credits; they are Brandon's." | Brandon. |
| Support contact | No. | Store later. |

## 9. Content for the age rating

- Tone. STATED, `GAME-PLAN-systems.md:59`: "Tone is mature. Deaths show by element; blood is a short fading spray, never pools." STATED, `SPINE.md:45`: "The tone is mature medieval fantasy, not a kids' game."
- Blood. On by default with an off switch (`GAME-PLAN-settings.md:33`). STATED, `ENEMIES-behaviours.md:63`: "not cut body parts", "no pools, stains or limbs". His words, Nov 27 (`ENEMIES-behaviours.md:8`): "For the blood, I'm all for blood, but we don't have to have it there, especially if that changes the rating because of Gore as long as the deaths look cool they don't have to be super gory".
- Violence. The whole game: a mounted knight kills crowds of creatures and armed men. Bosses and lords.
- Bodies. The Defeat background shows "fallen knight, fallen horse, dropped sword, Castellan Vane's fallen banner, and dead enemies" (`SCREENS-run.md:822`). The plan parks it: "revisit the fallen horse and enemy bodies only if platform age-rating questionnaires require a softer rating tier at store submission" (`:1339`).
- Fear. MEASURED by word count across the folder: skull 80, corpse 32, skeleton or skeletal 16, undead 8, wraith, ghost and lich under 5 each, demon 0. The word zombie appears 82 times, but in notes on Survivor.io and their links, and not once in `ENEMIES-rosters.md`. I did not sort the other words between Dusk Knight and competitor notes. No horror scene found by search.
- Religion. Fantasy church words: Holy, Saint's Ray, Censer, Reliquary, "Cathedral of Dawn", a halo (`GAME-PLAN-systems.md:226`). One Bestiary line: "Sun-bleached priests who forgot the names of their gods" (`ENEMIES-rosters.md:440`). No real faith named in game text that I found.
- Alcohol, tobacco, drugs. MEASURED: 0 hits. Kegs are powder kegs with fuses.
- Gambling like things. Chests hold "1, 3 or 5 items" by chance (`GAME-PLAN-systems.md:284`). Rerolls "use charges" (`GAME-PLAN-text.md:106`). A relic is named Gambler's Bones (`:896`). Nothing is staked and nothing costs money: "No random buys" (`GAME-PLAN-systems.md:505`). PROPOSAL: never let money or an ad buy a chest, a reroll or a redraw, so this stays a clean answer.
- Children. The word means enemy young ("splits into 2 Fodder children", `BALANCE.md:192`). No human child in the game.
- Hate symbols. One name was already dropped: "Sun-Wheel is also the name of a hate symbol" (`LEAD-RULINGS.md:167`).
- UNKNOWN in the plan: which answers move the rating, and whether an off switch counts. The web helpers must read the forms.
- When: nothing for the showcase. The blood default and the Defeat background are store questions, already his.

## 10. App icon, listing pictures, the film

- Icon. His pick: "UI9-4 is my pick for the icon" (`SCREENS-menus.md:417`). Exports are listed: Apple "1024x1024 opaque sRGB PNG" (`:418`), Google Play "512x512 32-bit sRGB PNG at or under 1024 KB" (`:419`), an Android adaptive icon "when wrapped as an Android app" (`:420`). One corner edit of the master is still owed.
- Logo. PROPOSAL in the plan: "a separate logo is made for the store page" (`GAME-PLAN-systems.md:626`).
- Listing pictures, feature graphic, preview video. MEASURED: nothing planned.
- Four shapes against 16:9 and 9:16. MEASURED by arithmetic: the computer shape is 16:9 (1920 by 1080, 1.778). The upright phone is 1179 by 2556, "width/height 0.461" (`SCREENS-menus.md:540`); 9:16 is 0.5625. No shape is 9:16. A 9:16 film or picture is a crop or a frame around the upright phone, not a straight capture. The iPad is 4:3.
- The film. The folder says only "the film's final resolution" is open (`README.md:130`). His words, `PLAN.md:47`: "This will still be a video showcase at the end where we showcasing the game."
- When: icon master edit now (the browser needs it too). Listing pictures with the store build.

## 11. The death flow, and what an added watch an ad choice would touch

How it works today:

- With a Revive charge left, a lethal hit freezes the fight and shows the prompt. With none, it goes straight to the death moment and Defeat.
- The prompt reads `FALLEN`, "Rise with {pct}% health. Revives left this run: {n}", `Rise again`, `Fall`.
- It waits for ever. Back does nothing. Nothing is chosen by default.

What an ad choice would touch, by file and line:

| What | Where | Words today | What would change |
|---|---|---|---|
| Rule G1 | `GAME-PLAN-exact-rules.md:93` | "An unrevived final lethal hit goes to the death moment and Defeat. If a charge remains, freeze instead and show Rise again or Fall" | The prompt must also show with no charge, when an ad try is left. |
| Rule G1 | same line | "Back never chooses Fall." | Back must never start an ad either. |
| Rule G2 | `GAME-PLAN-exact-rules.md:95` | "Rise again spends a `revive_charges` use and restores `revive_health` of maximum." | An ad rise needs its own counter and its own health share. |
| Rule G2 | same line | "Fall or another lethal hit without a charge leads to Defeat." | The line where the ad enters. |
| Checkpoint H2 | `GAME-PLAN-exact-rules.md:121` | "revive prompt or choice" | Save the ad state, so a kill mid ad pays once and loses nothing. |
| Resume H4 | `GAME-PLAN-exact-rules.md:125` | "If the save is at a Revive decision, present it first" | Same for the ad decision. |
| Back table | `GAME-PLAN-exact-rules.md:168` | "Does nothing; neither Rise nor Fall is defaulted by Back" | Add the ad button to this row. |
| Systems | `GAME-PLAN-systems.md:112` to `:115` | "Without a revive, or on Fall: a short death moment ... then the defeat screen." | Reword. |
| Screen list | `GAME-PLAN-systems.md:561` | The row reads: Revive prompt; Rise again or Fall; shown on "Death with revive owned"; "no picture yet" | Shown on any death with a choice left. |
| Screen 23 | `SCREENS-run.md:1077` to `:1105` | Two buttons side by side on computer, iPad and sideways phone; stacked on the upright phone. | Room for a third. Tightest on the sideways phone (safe box y 12 to 369 pt, `SCREENS-menus.md:542`). |
| Frozen field | `LEAD-RULINGS.md:210` | "leave the frozen rider and nearby world marks uncovered" | A taller prompt must still clear the rider. |
| Strings | `GAME-PLAN-text.md:264` to `:267` | Four keys under `run.revive.` | New keys: the ad button, no network, ad failed, a subline with no Revive. |
| Controls table | `GAME-PLAN-settings.md:287` | "Choose `Rise again` or `Fall`" | Third choice; focus order. |
| Pause stats | `GAME-PLAN-text.md:250` | "Revives left" | Must not count an ad try. |
| Achievement | `GAME-PLAN-catalogue.md:168` | "zero Revive uses in that run" | Rule needed: does an ad try break the Unbroken Oath. |
| Balance | `GAME-PLAN-systems.md:112` | "Lands 4 to 8 are tuned for the rider who owns it" | An ad try on top is a third life. The model must leave it out. |
| Price | `BALANCE.md:117` | "15,000, once" | A free ad life each run may make the bought Revive feel pointless. |
| Defeat | `SCREENS-run.md:831`, `GAME-PLAN-text.md:293` | "Already in your purse" | Gold is banked on Defeat. The ad must come before, on the prompt. |

Open rulings this needs (all PROPOSAL, his to decide): how many ad tries a run (one); whether the ad try comes only after the owned Revive is spent; how much health it gives; whether it breaks the Unbroken Oath (yes).

## 12. The Store screen and the save file: where a paid pack would sit

- Today. STATED, `GAME-PLAN-systems.md:495`: "Six tabs, in this order: Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth". "All prices are gold." (`GAME-PLAN-catalogue.md:9`). "Use one wallet, earned gold only." (`SCREENS-menus.md:539`).
- The upright phone: "The six tabs are three columns by two rows, each 115 × 52", Buy pinned at "x 16, y 746, width 361, height 56" (`SCREENS-menus.md:541`). A seventh tab does not fit this grid.
- Rules a pack would break as written: "Do not show cash ... or paid short cuts." (`SCREENS-menus.md:485`); LR5 "The game has no real money, so there is nothing to tell apart" (`LEAD-RULINGS.md:31`); LR61 on refunds (`:87`); "No interface skins, kill effects, trails or pets." (`GAME-PLAN-systems.md:507`).
- Rules a pack must keep: "No cosmetic changes stats" (`GAME-PLAN-catalogue.md:9`); prestige sets "earned by achievement only and never sold" (`GAME-PLAN-systems.md:498`); "No random buys" (`:505`).
- Where it could sit (PROPOSAL, two ways): a separate Packs entry outside the gold Store, as the plan's own note says Vampire Survivors does ("separate from real-money mobile DLC Store", `SCREENS-menus.md:703`); or rows inside the six tabs with a different price plate. The first keeps the gold Store as drawn.
- What would change in the save: a new field for what the store says the player owns, kept out of the export code; a price type in the catalogue; pack item IDs known to every build and shown locked where not owned; a step up of the save version (`GAME-PLAN-exact-rules.md:135` already plans version steps).
- When: nothing is built for the showcase. Two things are cheap to keep now: the catalogue's price field can name its currency, and the save can keep a named empty place for store ownership.

## 13. Every platform, store, app or wrapper the plan names

| Name | Where | Words |
|---|---|---|
| The stores, in general | `GAME-PLAN-systems.md:17` | "for the browser first, then the phone and tablet stores" |
| Native app | `GAME-PLAN-exact-rules.md:119` | "per native app installation" |
| App for controllers | `GAME-PLAN-systems.md:89` | "through the browser Gamepad API and the app" |
| iOS, iPadOS, Android 9 | `GAME-PLAN-settings.md:81`, `:82` | "Android 9+ (browser and native app)" |
| Apple icon | `SCREENS-menus.md:418` | iOS, iPadOS, macOS, visionOS |
| Google Play listing icon | `SCREENS-menus.md:419` | "512x512" |
| Android wrapped app | `SCREENS-menus.md:420` | "when wrapped as an Android app" |
| Web manifest | `SCREENS-menus.md:421` | "manifest.webmanifest" |
| 120 Hz iPhone and iPad screens | `BALANCE-feel.md:413` | "120 Hz ProMotion displays" |
| Capacitor | `PLAN.md:95` | "wrapped with Capacitor 8.6.3 and a signed store bundle built on a cloud machine" |
| Xcode | `PLAN.md:96` | "the build needs Xcode, which only runs on a Mac" |
| Unity | `PLAN.md:97` | the fallback |

- MEASURED: inside the game-plan folder no wrapper, engine or renderer is named. The road to the stores lives only in `PLAN.md` lines 90 to 101, "Proposed by Project Planner ... He has not confirmed it."

## 14. Limits of this reading

- `LEAD-RULINGS.md` here ends at LR332. Later rulings are cited but not present.
- `RULINGS-G2.md`: no plan file sends the reader to it. I searched it for the store needs and found nothing on them. I did not read its 440 KB in full.
- Enemy, weapon and boss files were searched, not read line by line. A stray word there could be missed.
- I opened no web page. Every line about what a store asks is the plan's older note or a PROPOSAL.

## What Brandon must do himself

- Say whether the store release is in this project (`README.md:130` still lists it open).
- Pay for and hold the developer accounts, prove his identity, answer the store forms, hold the signing keys, run the iPhone build on his Mac (`PLAN.md:96`, `:99`; old note).
- Answer the rating and audience forms, and state the age the game is for.
- Give the credits' names, and a privacy policy page under a name he owns.
- Decide the name questions: Dusk Knight on the two stores, White Hart.

## What the showcase build must do now

All PROPOSAL.

- Carry no ad and no price, but draw the revive prompt with room for a third choice, and let it be shown on a death with no charge.
- Write the rule for which layout a window gets, and let gaps shrink below 393 pt wide.
- Read safe areas from the device (LR302, already ruled) and treat a resize like a turn: freeze, lay out, Pause.
- Ship every picture, sound and word inside the game. No fetch at start.
- Keep saving, pausing and Back behind one small layer each, so a wrapper can replace them.
- Reword or guard the strings that name keys, a mouse, a tab or a browser.
- Show an app version in Settings.
- Pick the enemy cap by screen or measured speed, not by device name, and measure on two real phones early.

## What the store build adds later

- The ad choice on the prompt, its strings, its saved state, its no network state.
- Settings rows: Privacy policy, Privacy choices, Restore purchases (with the first pack), Licences, Support.
- Android Back leaving the app at Title; Android cut outs and gesture bar; edge to edge in the wrapper.
- A save place inside the app that the system does not clear; a word on backups.
- Layouts or locks for the upright iPad, folding phones and split windows.
- Listing pictures, a feature graphic, a preview video, the store logo, the icon exports.
- Languages, if more than English.
- Phone vibration and a direction lock, if wanted.
- A home for packs outside the gold Store, and store ownership kept out of the export code.

## Questions only Brandon can answer

1. Does the ad try come only after the bought Revive is used, or is it offered to everyone at every death. And does it give the same 50% health.
2. Does an ad try break the Unbroken Oath.
3. Is a lost save acceptable for a store player as it is for a browser player. And for a player who paid for a pack.
4. iPad: sideways only, or upright too.
5. What age is the game for, in years.
6. If the rating forms punish blood, is the default off, or is the higher rating fine.
7. Which languages at the first store release.
8. May a paid pack hold things the plan now rules out: interface skins, kill effects, trails, pets.
9. Is the name Dusk Knight to be checked on both stores before more is drawn with it.
