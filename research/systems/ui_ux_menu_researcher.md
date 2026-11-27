# Menus, user experience and interface

Research for Top-Down Roguelike (working title). Written Nov 27, 2026 by the menu and interface research peer, for Project Planner.

Labels used on every claim:

- MEASURED: I tested or counted it myself.
- STATED: a named source says it. Wikis, guides, reviews and forum posts are STATED, and forum posts are one player's view.
- UNKNOWN: not found or not checked.

Section 1 is what the research found. Section 2 is proposals for this game, each marked PROPOSAL. Nothing in Section 2 is Brandon's decision. Section 3 is the questions only Brandon can answer.

I read PLAN.md, the planning research file, the round 2 reference README and the motion test README first. Facts already in the planning research (3 cards on level up in both games, 6 weapon and 6 passive slots, how evolutions work, Survivor.io's energy limit and small enemies) are not repeated here except where a new detail matters.

---

## Section 1: What the research found

### 1.1 Main menu and the road to a run

| Game | What the main menu holds | Steps from menu to playing |
|---|---|---|
| Vampire Survivors | Start, Quick Start, Adventures, Bestiary, Collection, Power Up (between-run shop), Unlocks, Secrets, Options, Credits, Quit, and a DLC store on mobile. Several are hidden until earned: Quick Start after the five main stages, the Bestiary after finding a relic in a stage (STATED, [VS wiki, Main menu](https://vampire.survivors.wiki/w/Main_menu)). | Start opens character select. Quick Start drops you into a random stage with a random character (STATED, same page). |
| Deep Rock Galactic: Survivor | A player counted nine screens from Play to the run: mission type, subtype, hazard, stage, class, subclass, hazard again, loading and confirm. The developer replied that the one-choice-per-screen approach had become overloaded as content grew (STATED, [r/DRGSurvivor UI post](https://www.reddit.com/r/DRGSurvivor/comments/1nmuor3/big_post_this_game_is_incredible_but_it_suffers/)). | Nine, per that post. The poster asked for any section within three clicks. |
| Halls of Torment | A camp hub with places that open as you progress: the Shrine of Blessings after 300 gold collected in total, and the Wellkeeper and Item Stash after a rescue in the second stage (STATED, [IGN Halls of Torment guide](https://www.ign.com/wikis/halls-of-torment/Beginner's_Guide)). | UNKNOWN exact count. |
| Survivor.io | Event notice pop-ups appeared on the first lobby visit each time, before a run could start (STATED, measured by [Dumb Game Lab](https://dumbgamelab.com/ref/en/survivor-io/)). Players describe the menus and sub-menus as daunting ([2024 Survivor.io review](https://numberoneappgames.weebly.com/blog/2024-survivorio-review)) and the game as "WAY too complicated" with gear systems "tangled in five dimensions" ([r/Survivorio post](https://www.reddit.com/r/Survivorio/comments/1nwkgjq/unpopular_opinion_this_game_has_become_way_too/)). | UNKNOWN exact count. |

What the pattern says: unlocking menus one by one keeps the first screen small (Vampire Survivors, Halls of Torment). One choice per screen is clean at first but grows into a long chain (Deep Rock Galactic: Survivor). Shop-heavy lobbies with pop-ups are the most criticised (Survivor.io).

### 1.2 The in-run display

| Element | What the games do |
|---|---|
| Health | Halls of Torment shows an HP bar in its display (STATED, [IGN guide](https://www.ign.com/wikis/halls-of-torment/Beginner's_Guide)). Brotato has an option for a health bar drawn on the character, and an option to hide boss health bars (STATED, [Game Design Lab, Brotato UX](https://teemo.dev/game-design/brotato/systems/ux-ui-and-accessibility/)). |
| Experience | Halls of Torment shows level and an XP bar; gems come in colours by value (STATED, [IGN guide](https://www.ign.com/wikis/halls-of-torment/Beginner's_Guide)). |
| Timer | Halls of Torment counts down the time left until the final boss (STATED, same page). |
| Kills and gold | Halls of Torment shows enemies slain and gold for the run; gold is kept even if you quit the run (STATED, same page). Deep Rock Galactic: Survivor shows gold, its second currency, a minimap and a progress bar toward milestones (STATED, [Steam starter guide](https://steamcommunity.com/sharedfiles/filedetails/?id=3160856545)). |
| Weapon and passive icons | Halls of Torment shows owned abilities; hovering one with the mouse reads its description mid-run (STATED, [IGN guide](https://www.ign.com/wikis/halls-of-torment/Beginner's_Guide)). |
| Off-screen arrows | Vampire Survivors adds them only after you find a relic, the Milky Way Map: a "Show Guides" toggle puts arrows on screen that point to nearby items with the item's icon (STATED, [Rogue Ranker guide](https://rogueranker.com/milky-way-map-vampire-survivors/)). |
| Pause access | Vampire Survivors has a clickable pause button top right, which players say helps when many level-ups arrive at once (STATED, [r/VampireSurvivors thread](https://www.reddit.com/r/VampireSurvivors/comments/y4y305/what_are_these_two_bars_at_the_top_right_corner/)). |
| Readability | Deep Rock Galactic: Survivor is praised for a clear, easy-to-read display ([Gert Lush Gaming](https://gertlushgaming.co.uk/deep-rock-galactic-survivor-review-verdict/)), yet a Steam reviewer calls the text "microscopic" on Steam Deck and says that even with effects visibility at 0 there is "a lot of visual garbage" ([DRG: Survivor Steam reviews](https://steamcommunity.com/app/2321470/reviews/)). |

Brotato keeps all analysis out of the wave. During a wave nothing on screen is clickable, and the full stats, per-weapon damage in the last wave and the elite schedule live in the pause menu, one press away (STATED, [Game Design Lab, Brotato UX](https://teemo.dev/game-design/brotato/systems/ux-ui-and-accessibility/)).

### 1.3 Clutter: the most common complaint

- Vampire Survivors players ask for an option to hide or lessen effects because they "can't see the level at all" and miss pickups ([r/VampireSurvivors request](https://www.reddit.com/r/VampireSurvivors/comments/1h6jj7t/dear_devs_please_give_us_an_option_to_hidelessen/)). Another player died catching on walls they could not see through weapon flashes and fell back on a fan-made mod ([VS Steam discussion](https://steamcommunity.com/app/1794680/discussions/0/4631482569784862581/)). STATED.
- Players pick builds with fewer weapons just to cut clutter and lag ([r/VampireSurvivors thread](https://www.reddit.com/r/VampireSurvivors/comments/1pjpcxe/best_build_for_the_least_screen_clutter/)). STATED.
- A Brotato player asked for an epilepsy warning after big explosions kept flashing white. The reply pointed to the Explosion Opacity and Projectile Opacity sliders ([r/brotato thread](https://www.reddit.com/r/brotato/comments/1al4dgu/there_really_should_be_epilepsy_warning_for/)). STATED.
- A Survivor.io player wrote that they "get overwhelmed by the huge effects and flashing effects" ([AppWolf review digest](https://appwolf.io/apps/survivor-io)). STATED.
- Death Must Die is listed with "some ui and visual clutter issues" ([Gameaton](https://www.gameaton.com/game/death-must-die)), and players complain the inventory comparison does not show which item is equipped ([Death Must Die Steam thread](https://steamcommunity.com/app/2334730/discussions/0/572666202100429457/)). Its UI is also called clean ([feedback thread](https://steamcommunity.com/app/2334730/discussions/0/3954784199576552299/?ctp=2)). STATED.

### 1.4 The level-up card screen

| Game | Cards | Reroll, skip, banish, hold | Notes |
|---|---|---|---|
| Vampire Survivors | 3, sometimes 4 with Luck. Never the same item twice in one offer (STATED, [VS wiki, Level up](https://vampire.survivors.wiki/w/Level_up)). | Reroll, Skip and Banish are each bought in the between-run shop, 2 uses per rank, up to 10 each. Banish removes an item for the rest of the run. A further upgrade, Preserve, gives a chance to keep the use (STATED, [VS wiki, PowerUps](https://vampire.survivors.wiki/w/PowerUps)). | When nothing is left to upgrade, cards offer gold or a healing chicken (STATED, [VS wiki, Level up](https://vampire.survivors.wiki/w/Level_up)). Players question what Skip is for ([r/VampireSurvivors](https://www.reddit.com/r/VampireSurvivors/comments/1ctg1u3/whats_the_point_of_skip/)). |
| Survivor.io | 3 (STATED, [BlueStacks skills guide](https://www.bluestacks.com/blog/game-guides/survivor-io/sio-skills-evolution-guide-en.html)). | Some modes allow one refresh per choice (STATED, [PocketGameplay video](https://www.youtube.com/watch?v=wvEBmEYGBGE)). Other refresh rules UNKNOWN. | Measured first level-up came 8 to 17 seconds into a run (STATED, [Dumb Game Lab](https://dumbgamelab.com/ref/en/survivor-io/)). |
| Halls of Torment | 4 traits per level-up. New attacks come separately, from a Scroll of Mastery offering 3 (STATED, [IGN guide](https://www.ign.com/wikis/halls-of-torment/Beginner's_Guide)). | Potions: reroll (Strong Wine), banish a trait and all its follow-ups (Oblivion), hold a card until taken (Memories), apply a pick twice, reroll abilities, reroll a chest. One of each unlocked type per run, more with bottles (STATED, [Halls of Torment wiki, Potion](https://hot.fandom.com/wiki/Potion)). | You cannot see your current traits from the level-up screen, so a guide advises pausing first (STATED, [IGN guide](https://www.ign.com/wikis/halls-of-torment/Beginner's_Guide)). |
| Brotato | 4 stat upgrades (STATED, [Brotato wiki, Upgrades](https://brotato.wiki.spellsandguns.com/Upgrades)). | Reroll costs materials and rises with each reroll ([Bloxodes Brotato guide](https://bloxodes.com/wiki/brotato/upgrades)). Shop items can be locked for free and kept between waves at their price ([Brotato wiki, Shop](https://brotato.wiki.spellsandguns.com/Shop)). One-button lock and ban were added later (STATED, [Game Design Lab](https://teemo.dev/game-design/brotato/systems/ux-ui-and-accessibility/)). | Level 5 is guaranteed uncommon; levels 10, 15 and 20 rare ([Brotato fandom, Upgrades](https://brotato.fandom.com/wiki/Upgrades)). |
| Death Must Die | 3 blessings, all from one god per level-up. Only 3 gods per run; after that the others stop appearing (STATED, [Celxius guide](https://celxiusgaming.com/death-must-die/), [Games Fuze](https://gamesfuze.com/guides/death-must-die-complete-gods-goddesses-skills-guide/)). | UNKNOWN. | A reviewer says the game does not explain what half its systems do ([Infus3d](https://www.infus3d.net/tech-gaming/death-must-die-short-review)). |
| Deep Rock Galactic: Survivor | 3, with rarities from common to legendary (STATED, [Fantasy Warden guide](https://fantasywarden.com/games/deep-rock-galactic-survivor-beginners-guide)). Overclock choices at weapon levels 6, 12 and 18 ([DRG wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Level-up_improvements)). | Reroll costs 15 gold; a player estimates about 600 gold per run ([Steam thread](https://steamcommunity.com/app/2321470/discussions/0/7004880749908295002/)). | A player asked that all three cards share one rarity roll ([Steam thread](https://steamcommunity.com/app/2321470/discussions/0/6292161380820475318/)). |

### 1.5 Chests

- Vampire Survivors chests give 1, 3 or 5 items plus gold. The first six chests in a save always come in the order 1, 1, 3, 1, 1, 5 and their animations cannot be skipped. After that, small chests can be skipped, and 5-item chests after milestones such as 500 chests in total. A late unlock, Quick Treasures, removes the chest screen (STATED, [VS wiki, Treasure Chest](https://vampire.survivors.wiki/w/Treasure_Chest)).
- Each chest size has its own jingle (STATED, same page).
- Halls of Torment's Hallucinogenic Elixir rerolls the items in a chest (STATED, [Halls of Torment wiki, Potion](https://hot.fandom.com/wiki/Potion)).

The fixed early order is a designed first-run lesson: the third chest shows the 3-item reward and the sixth the 5-item one. Waiting hundreds of chests to skip the big one is long.

### 1.6 Pause, results, shop and collection

- Vampire Survivors' results screen shows stage, time, gold, level, kills, and per weapon its level, damage, time held and damage per second, with the top weapon in yellow. On mobile portrait it is two pages. On mobile there is a button to watch an ad for bonus gold (STATED, [VS wiki, Results](https://vampire.survivors.wiki/w/Results)).
- Vampire Survivors' Collection lists every item you have used at least once ([VS wiki, Collection](https://vampire.survivors.wiki/w/Collection)). Its Bestiary shows how many unique enemies you have defeated against the total, with stats per enemy ([VS wiki, Bestiary](https://vampire.survivors.wiki/w/Bestiary)). STATED.
- Its between-run shop, Power Up, sells permanent stat ranks, for example Might at 200 gold for +5% damage per rank, up to 5 ranks ([VS wiki, PowerUps](https://vampire.survivors.wiki/w/PowerUps)). Halls of Torment's Shrine of Blessings can be fully refunded (STATED, [IGN guide](https://www.ign.com/wikis/halls-of-torment/Beginner's_Guide)).
- Deep Rock Galactic: Survivor's upgrade screen silently took resources on each click, and the developer agreed it needs work (STATED, [r/DRGSurvivor UI post](https://www.reddit.com/r/DRGSurvivor/comments/1nmuor3/big_post_this_game_is_incredible_but_it_suffers/)).
- Players with many items cannot see the bottom of Vampire Survivors' stat list in the pause menu (STATED, [r/VampireSurvivors](https://www.reddit.com/r/VampireSurvivors/comments/1gtk7yq/heres_how_dumb_i_am_i_didnt_realize_that_you_can/)).

### 1.7 Settings and accessibility in these games

Vampire Survivors options (STATED, [VS wiki, Options](https://vampire.survivors.wiki/w/Options)): sound and music sliders, damage numbers on or off, flashing effects on or off (it removes the white hit flash on enemies, per [r/VampireSurvivors](https://www.reddit.com/r/VampireSurvivors/comments/uzvve6/what_does_flashing_vfx_option_in_menu_do/)), disable blood, weapon screen shake, pixel font, stage progress display, touch stick type, four phone orientations with portrait as default, and data backup and restore. Deleting the save is hidden behind six clicks on the Account tab.

Brotato options (STATED, [Game Design Lab, Brotato UX](https://teemo.dev/game-design/brotato/systems/ux-ui-and-accessibility/)): font size up to 125%, projectile opacity and explosion opacity sliders, explosion flashes off, no screen darkening when hit, highlight enemy projectiles, hide boss bars, health bar on the character, retry a failed wave, sliders for enemy health, damage and speed, a mouse-only mode and optional manual aim. No key rebinding ever shipped. A Steam guide also lists screen shake, visual effects and damage display ([Brotato Steam guide](https://steamcommunity.com/sharedfiles/filedetails/?id=2893137871)).

Deep Rock Galactic: Survivor players tell each other to turn off screen shake to stop headaches ([DRG: Survivor Steam thread](https://steamcommunity.com/app/2321470/discussions/0/591782690120932788/)). Halls of Torment on PlayStation lists volume controls, basic subtitles, pausing at any time and "Manual Level Ups" ([PlayStation Store](https://store.playstation.com/en-us/concept/10013883)). STATED.

General guidance (STATED):

- The [Game Accessibility Guidelines, Basic](https://gameaccessibilityguidelines.com/basic/) include: large, well spaced touch controls; adjustable sensitivity; remappable controls; no essential information by colour alone; separate volumes for effects, speech and music; avoid flickering; let the game start without many layers of menus; readable default text; save all settings.
- [Xbox Accessibility Guideline 117](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/117) says to avoid camera shake or let players turn it off, and gives Halo Infinite's 0 to 100% sliders for screen shake and full-screen effects as an example.
- Web content should not flash more than three times in any one second, or must stay under the flash size and brightness thresholds ([W3C, Understanding SC 2.3.1](https://www.w3.org/TR/UNDERSTANDING-WCAG/seizure-does-not-violate.html)).
- About 1 in 12 men have a colour vision deficiency ([National Eye Institute](https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/color-blindness)), mostly red-green ([MedlinePlus](https://medlineplus.gov/genetics/condition/color-vision-deficiency/)).
- Browsers report the device's reduce-motion setting through `prefers-reduced-motion` ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion)).

### 1.8 Phones: thumbs, orientation and safe areas

- Survivor.io is played in portrait with one thumb. The joystick appears wherever the thumb lands ([Tyrbo overview](https://www.tyrbo.ai/make-a-game-like-survivor-io)). Bullet Haven gives its touch controls 9 out of 10 and calls them "the gold standard for mobile bullet heaven controls", with adjustable sensitivity ([Bullet Haven review](https://bullethaven.com/mobile-reviews/survivor-io)). STATED.
- Vampire Survivors on phones defaults to portrait and also offers landscape both ways ([VS wiki, Options](https://vampire.survivors.wiki/w/Options)). Its floating stick appears where you touch ([r/VampireSurvivors](https://www.reddit.com/r/VampireSurvivors/comments/skbx8t/if_youre_constantly_fighting_with_the_mouse/)). STATED.
- Brotato's phone version supports both portrait and landscape ([MiniReview, Brotato Premium](https://minireview.io/arcade/brotato-premium)). One review says some find its stick too coarse for tight dodges ([ScoredApps](https://scoredapps.com/games/brotato/)). STATED.
- Halls of Torment's phone version drew complaints: no screen rotation, so the hand covered the speaker, and a second on-screen stick that sometimes misread input ([r/hallsoftorment mobile review](https://www.reddit.com/r/hallsoftorment/comments/1g0z5nx/mobile_review_after_4_hours_samsung_s24_ultra/)). A Play Store reviewer says touch controls "really don't cut it" for its ground attacks and fast enemies ([Google Play, Halls of Torment Premium](https://play.google.com/store/apps/details?id=com.halls.of.torment.paid.gp&hl=en_US)). STATED.
- Touch targets: Apple's default control size on iPhone is 44x44 points ([Apple HIG, Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)). Android asks for at least 48x48 dp with 8 dp between targets ([Android Accessibility Help](https://support.google.com/accessibility/android/answer/7101858?hl=en)). STATED.
- Safe areas (the parts of the screen clear of the notch, rounded corners and home bar): a web page must add `viewport-fit=cover` to its viewport tag, then pad edge content with `env(safe-area-inset-*)`. Without it the insets are 0 ([web.dev, Screen configurations](https://web.dev/learn/design/screen-configurations/), [css.dev, env()](https://css.dev/functions/env)). STATED.
- Safari on iPhone does not support the Fullscreen API for anything but video, so a browser game there cannot hide the browser bars by script ([web.dev, Fullscreen](https://web.dev/articles/fullscreen), [freeCodeCamp](https://www.freecodecamp.org/news/fullscreen-api-javascript-wake-lock)). STATED.

### 1.9 Keyboard, mouse and controller in a browser

- Brotato defaults to WASD and mouse, adds IJKL and a mouse-only mode, and lets you switch off controller movement to fix stick drift (STATED, [Game Design Lab](https://teemo.dev/game-design/brotato/systems/ux-ui-and-accessibility/)).
- Vampire Survivors' mouse control acts like a virtual stick with limited range, which confuses players until they turn on the visible stick (STATED, [r/VampireSurvivors](https://www.reddit.com/r/VampireSurvivors/comments/skbx8t/if_youre_constantly_fighting_with_the_mouse/)).
- Browsers read controllers through the Gamepad API ([MDN, Gamepad API](https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API)). STATED.
- Death Must Die players report menu actions that take many presses on a controller ([Steam feedback thread](https://steamcommunity.com/app/2334730/discussions/0/684113723162445577/)). STATED.

### 1.10 Saving

- Safari deletes all script-written storage of a website (IndexedDB, LocalStorage and others) after 7 days of Safari use without interaction with that site. Home screen web apps are exempt (STATED, [WebKit, Tracking Prevention](https://webkit.org/tracking-prevention/)).
- Inside a Capacitor app (the wrapper the planner tested), LocalStorage must be treated as temporary because the phone may reclaim it when low on space; the same concern applies to IndexedDB on iOS. Capacitor recommends its native Preferences store or SQLite (STATED, [Capacitor storage guide](https://capacitorjs.com/docs/guides/storage)).
- Vampire Survivors offers backup restore on mobile and data recovery on PC ([VS wiki, Options](https://vampire.survivors.wiki/w/Options)). Halls of Torment mobile saves do not carry over to Steam ([Halls of Torment mobile FAQ page](https://hallsoftorment.com/mobile/)). A Halls of Torment Play Store reviewer notes Android closes apps in the background ([Google Play](https://play.google.com/store/apps/details?id=com.halls.of.torment.paid.gp&hl=en_US)). STATED.

### 1.11 Energy, ads and pop-ups

| Game | What players meet |
|---|---|
| Survivor.io | Energy maximum 60, refill 1 per 10 minutes, 5 per run, 5 more for an ad three times a day (STATED, measured by [Dumb Game Lab](https://dumbgamelab.com/ref/en/survivor-io/)). Reviews call the energy limit an aggressive restriction and the ad prompts aggressive ([Bullet Haven](https://bullethaven.com/mobile-reviews/survivor-io)). Player reviews mention ads that would not close, ads for things not in the game, and "extremely add heavy", while others report almost no ads ([AppWolf digest](https://appwolf.io/apps/survivor-io)). |
| Vampire Survivors (phone) | Free; ads appear only after runs as an offer for a revive or gold and can be ignored; "There are no pop-ups" (STATED, [publisher's mobile FAQ](https://press.futurefriendsgames.com/vampire-survivors-mobile-faq)). Buying one DLC turns ads off ([Google Play listing](https://play.google.com/store/apps/details?id=com.poncle.vampiresurvivors)). A review notes no energy system or timer ([Balumy](https://balumy.com/vampire-survivors-mobile-review/)). |
| Halls of Torment (phone) | Two products: a free app with ads and purchases, and a 4.99 USD premium app (STATED, [Halls of Torment mobile page](https://hallsoftorment.com/mobile/)). |

UNKNOWN: whether Brandon plans to charge, show ads or neither. Nothing in PLAN.md says.

---

## Section 2: Proposals for this game

Every item here is a PROPOSAL from the research peer, not Brandon's decision. Names in the menus below are working labels.

### 2.1 Principles behind every proposal

1. PROPOSAL: Three taps or fewer from the title to riding. Reason: Deep Rock Galactic: Survivor's nine-screen chain is its loudest interface complaint, and the accessibility guidelines ask that a game start without many layers of menus (1.1, 1.7).
2. PROPOSAL: Nothing clickable during combat except Pause; all reading goes to the card screen and pause screen. Reason: Brotato does this and is praised for it; the knight is steered with one thumb on phones (1.2, 1.8).
3. PROPOSAL: The battlefield always wins over effects. Every effect type gets its own opacity slider, and the player's own effects draw under enemy attacks and pickups. Reason: clutter is the single most repeated complaint across Vampire Survivors, Brotato, Survivor.io and Deep Rock Galactic: Survivor (1.3).
4. PROPOSAL: No energy, no forced ads, no pop-ups before a run, whatever the money model. Reason: these are Survivor.io's most cited faults, and Vampire Survivors' ignorable after-run offer is accepted by reviewers (1.11). The money model itself is a question for Brandon (Section 3).
5. PROPOSAL: Plain words for labels, medieval look for frames. A label says "Upgrades", and the medieval flavour lives in the art (parchment, iron, wax seals, heraldry) and a small subtitle. Reason: the guidelines ask for simple clear language (1.7), and Death Must Die and Deep Rock Galactic: Survivor are criticised for not explaining their systems (1.4, 1.6).

### 2.2 Screen map

PROPOSAL. Screens marked (later) open only once earned, the way Vampire Survivors and Halls of Torment reveal theirs (1.1).

```
Title ("Press to ride")
  |
  v
Main menu (war camp at dusk; the knight and horse stand in the scene)
  |-- Ride ............> Landscape and level select ---> Loadout ---> RUN
  |-- Upgrades (later)   (one screen: 6 landscapes,       (knight or other
  |-- Stable (later)      10 levels each, best time,       rider, mount form,
  |-- Codex (later)       stars, boss portrait)            "Ride" button)
  |-- Deeds (later)
  |-- Settings
  |-- Credits
  |-- Quit (desktop browser and wrapped app only)

RUN
  |-- Level-up cards (pauses the run) --> back to RUN
  |-- Chest (pauses the run) ---------> back to RUN
  |-- Fusion or evolution reveal -----> back to RUN
  |-- Pause --> Build summary tab / Settings / Restart / Leave run (confirm)
  |-- Revive offer (only if a revive is owned) --> RUN or Results
  v
Results --> Next level / Retry / Upgrades / Main menu
```

| Screen | What it holds | Reason |
|---|---|---|
| Title | Logo, "Press to ride", a quiet background scene, a small "Resume run" if a run was saved. | Vampire Survivors opens with a press-to-start prompt (1.1). The resume button covers phones closing the app (1.10). |
| Main menu | Ride is the largest button and starts selected. Others sit in a column. New screens unlock with a short one-line notice. | Keeps the first screen to three or four buttons (1.1). |
| Landscape and level select | All 60 levels on one screen: 6 landscape tabs with 10 level seals each. Selecting a seal shows the boss, run length and rewards. "Ride" is on this screen. | Collapses Deep Rock Galactic: Survivor's mission, stage and hazard screens into one (1.1). |
| Loadout | Only appears once there is a choice (a second rider or a mount form). Otherwise Ride goes straight from level select to the run. | Same reason. |
| Upgrades | The between-run shop. Each upgrade shows cost, current and next value, and a full refund button. Purchases make a sound and a visible change. | Vampire Survivors and Halls of Torment both have such a shop; refunds come from Halls of Torment; the silent-purchase complaint is from Deep Rock Galactic: Survivor (1.6). |
| Stable | Mount mutations seen so far and how each was reached. | Mount mutations are open in PLAN.md, so this screen waits on Brandon's answer. |
| Codex | Three tabs: Armoury (18 weapons, 18 evolved forms, 6 fusions, 12 passives, with recipes once found), Bestiary (enemies with count found against total), Deeds. Undiscovered items show as dark silhouettes. | Vampire Survivors' Collection and Bestiary (1.6). The recipe list gives the 6 fusions a home where players can learn them. |
| Deeds | Achievements, each with its reward and progress bar. | Vampire Survivors' Unlocks screen (1.1). |
| Pause | Two tabs: Build (each weapon and passive with level, one-line effect, damage this run, and evolution or fusion requirement) and Stats (full list, scrollable). Buttons: Resume, Settings, Restart, Leave run. | Brotato puts analysis here (1.2). The scroll fixes Vampire Survivors' cut-off stat list (1.6). |
| Results | Page 1: outcome, time, level, kills, gold, new unlocks. Page 2: per-weapon damage and damage per second, the top weapon marked. Buttons: Next level, Retry, Upgrades, Main menu. | Vampire Survivors' results layout (1.6). Next level saves a trip through menus. |

MEASURED (counted from the map above): title to riding is 3 taps for a returning player (Press to ride, Ride, Ride on the level screen) and 1 tap on the very first run (Section 2.7).

### 2.3 In-run display

PROPOSAL, for both layouts:

- XP bar across the full top edge, gold, with the level number at its right end.
- Timer at top centre under the XP bar, in large numerals. Brandon asked for timed runs.
- Health: a thin bar under the horse, always visible, plus the full bar top left. Reason: Brotato offers a bar on the character (1.2), and eyes stay on the knight.
- Kills and gold small, top right, next to Pause.
- 6 weapon and 6 passive icons, small, in two rows top left under health. Each shows level pips. A gold rim marks a weapon ready to evolve or fuse.
- Boss bar: wide, top centre under the timer, with the boss's name, only while a boss lives. A warning banner and sound 3 seconds before a boss arrives. Reason: Survivor.io's boss warnings are praised (planning research file).
- Off-screen arrows at the screen edge, on by default, for bosses, elites, chests and the level exit. Each arrow carries the target's icon. Reason: Vampire Survivors hides this behind a relic; making it standard is a cheap improvement (1.2).
- Damage numbers: default "Big hits only" (crits and hits over a set share of the enemy's health). Options: Off, Big hits only, All. Reason: Vampire Survivors and Brotato both offer an off switch, and too many numbers add to the clutter players complain about (1.3, 1.7).
- Pickup magnet: a faint ring around the horse while a magnet effect is active, no ring otherwise.
- No minimap by default. A minimap is an option. Reason: one Death Must Die reviewer describes "keeping one eye glued to the minimap" (1.4, [Infus3d](https://www.infus3d.net/tech-gaming/death-must-die-short-review)).

Browser window, landscape (16:9):

```
+--------------------------------------------------------------------+
|[==================== XP bar, full width ====================] Lv 14|
| HP [########----]          12:41            Kills 3,210  Gold 412 [||]
| W [][][][][][]        [=== BOSS: The Fen Warden ===]               |
| P [][][][][][]                                                     |
|                                                                    |
|  <(chest)                  knight on horse                         |
|                            [health under horse]          (boss)>   |
|                                                                    |
|                                                                    |
|                                                                    |
+--------------------------------------------------------------------+
```

Phone, portrait (the recommended default, see Section 3):

```
+-------------------------------+
| (safe area: notch)            |
|[======== XP bar ========] 14  |
| HP [#####--]   12:41    [||]  |
| W [][][][][][]  K 3,210 G 412 |
| P [][][][][][]                |
|  [== BOSS: The Fen Warden ==] |
|                               |
|        knight on horse        |
|                               |
|-------------------------------|
|  lower 40%: thumb zone,       |
|  floating stick appears where |
|  the thumb lands; no HUD here |
| (safe area: home bar)         |
+-------------------------------+
```

Phone rules (PROPOSAL):

- All edge content sits inside the safe area using `viewport-fit=cover` and `env(safe-area-inset-*)` (1.8).
- The camera keeps the knight slightly above centre in portrait so more of the field shows above the thumb.
- The Pause target is at least 44x44 points, 48x48 dp on Android, with 8 dp clear around it (1.8).
- Landscape on phones: icon rows move to the left edge, kills and gold to the right edge, and the stick works on either half.
- Losing focus pauses the run (phone call, app switch, browser tab hidden).

### 2.4 Level-up card rules

PROPOSAL:

| Rule | Proposal | Reason and evidence |
|---|---|---|
| Cards offered | 3 at start. A fourth card from a passive or a between-run upgrade. | Vampire Survivors, Survivor.io, Death Must Die and Deep Rock Galactic: Survivor offer 3; Vampire Survivors adds a fourth through Luck (1.4). Halls of Torment and Brotato offer 4, so 4 is a known reward, not a default. |
| Slots | 6 weapons and 6 passives. | Both named games use this (PLAN.md). Brandon's 18 weapons and 12 passives fill them with room for choice. |
| No duplicates | Never the same item twice in one offer. | Vampire Survivors rule (1.4). |
| What a card shows | Icon, name, "New" or level pips from current to next, one line of plain effect with the number change, and a seal when this pick completes an evolution or fusion recipe. A small strip above the cards shows the current 12 slots. | Halls of Torment players must pause to see their build before levelling (1.4); the strip fixes that. |
| Reroll | Each run starts with 2 rerolls; more from passives, chests and upgrades. | Vampire Survivors and Halls of Torment both treat rerolls as limited charges (1.4). |
| Banish | Each run starts with 1 banish; it removes the item and all its levels for the run, then lets you still pick a card. | Halls of Torment's banish removes follow-ups too; Vampire Survivors added "keep choosing after banish" in an update (1.4). |
| Hold | 1 hold per run: a held card returns at the next level-up until taken. | Halls of Torment's Potion of Memories and Brotato's lock (1.4). |
| Skip | Always available, gives a small amount of gold. | Players do not see the point of Vampire Survivors' Skip as a bought charge (1.4); free and always present costs nothing. |
| Full build | When all slots are maxed, cards offer health, gold or a reroll charge. | Vampire Survivors' gold or chicken fallback (1.4). |
| Several level-ups at once | Show "1 of 3" and chain the screens without returning to combat between them. | Vampire Survivors players lean on its pause button when level-ups pile up (1.2). |
| Accidental picks | Cards ignore input for about 0.3 seconds after the screen opens, and the stick does nothing on this screen. | Reasoning, not evidence: with a floating stick, a thumb still on the glass at the moment the screen opens could tap a card. UNKNOWN how other games handle this. |
| Rarity | One rarity roll per level-up, shown by frame and a shape mark, not colour alone. | A Deep Rock Galactic: Survivor player asked for one shared roll (1.4); colour-only information fails about 1 in 12 men (1.7). |
| Controls | Keys 1 to 4 or click on desktop, D-pad and A on controller, tap on phone. R reroll, B banish, H hold, S skip. | Brotato's later one-button lock and ban were added after players asked (1.4). |

### 2.5 Chests and big moments

PROPOSAL:

- Chests give 1, 3 or 5 items. The first chest of the first run is scripted to give 3 and to show the evolution seal if one is ready. Reason: Vampire Survivors scripts its early chests as a lesson (1.5).
- After the very first chest, every chest animation skips with one tap or key. A "Quick chests" setting skips the screen entirely. Reason: Vampire Survivors locks skipping behind hundreds of chests, which is long for a phone session (1.5).
- An evolution or fusion gets its own short reveal (about 2 seconds, skippable): the weapon's base and evolved art side by side, the name in a banner. Reason: Brandon wants weapons to "look really good"; 42 weapon looks are planned (PLAN.md).
- Each chest size has its own sound, as in Vampire Survivors (1.5). Royalty-free music is fine per Brandon; chest sounds are effects.

### 2.6 Settings list

PROPOSAL. Every setting saves at once and is remembered, as the guidelines ask (1.7). The first launch reads the device's reduce-motion setting and starts with reduced shake and flashing if it is on (1.7).

| Group | Setting | Default |
|---|---|---|
| Sound | Master, Music, Effects, Voice (if any), each 0 to 100 | 80, 70, 80, 80 |
| Sound | Mute when the game is in the background | On |
| Display | Screen shake, 0 to 100% | 50% |
| Display | Flashing effects: On, Reduced, Off (hit flashes and explosion flashes kept under 3 per second in all modes) | Reduced |
| Display | Damage numbers: Off, Big hits only, All | Big hits only |
| Display | My weapon effects opacity, 20 to 100% | 100% |
| Display | Explosion opacity, 0 to 100% | 100% |
| Display | Highlight enemy attacks (outline on enemy projectiles and ground warnings) | On |
| Display | Blood: Full, Reduced, Off | Reduced (see Section 3) |
| Display | Off-screen arrows | On |
| Display | Minimap | Off |
| Display | Text size: 100, 125, 150% | 100% |
| Display | Colour-blind help: Off, Red-green, Blue-yellow (changes gem, rarity and danger colours, and adds shapes) | Off |
| Display | Graphics quality: Low, Medium, High, Auto; frame rate cap 30, 60, uncapped | Auto, 60 |
| Controls | Touch stick: Floating, Fixed | Floating |
| Controls | Stick size, dead zone and sensitivity sliders | Medium |
| Controls | Show stick | On |
| Controls | Keyboard remapping (WASD and arrows by default) | WASD |
| Controls | Mouse steering: Off, Hold to steer | Off |
| Controls | Controller: vibration on or off, stick dead zone | On |
| Gameplay | Pause when focus is lost | On |
| Gameplay | Quick chests | Off |
| Gameplay | Card input delay: 0, 0.3, 0.6 seconds | 0.3 |
| Gameplay | Game speed: 75, 100% | 100% |
| Language | Interface language | Device language if supported |
| Save | Export save, Import save, Delete save (two confirmations) | none |

Reasons, by row group: shake slider from Xbox guideline 117 and Deep Rock Galactic: Survivor headaches; flashing, damage numbers and blood toggles from Vampire Survivors; opacity sliders, enemy highlight, text size from Brotato; colour help from the guidelines and the 1 in 12 figure; stick options from Survivor.io's adjustable sensitivity and Vampire Survivors' stick types; remapping because Brotato never shipped it; game speed from the guidelines (1.7 to 1.9).

### 2.7 First-run experience

PROPOSAL, in a mature medieval tone (spare words, no cartoon mascot, no exclamation-filled tutorial pop-ups):

1. Title screen, one prompt. Tapping it starts Level 1 directly. No menu, no account, no pop-ups. Reason: guidelines and the Survivor.io lobby complaint (1.1, 1.7).
2. A one-line caption over the scene: "Hold to ride" on phones, "WASD or stick to ride" on desktop. It fades once the knight has moved for 2 seconds.
3. The first level-up comes about 10 to 15 seconds in. Survivor.io's measured first level-up was 8 to 17 seconds (1.4). The card screen has one caption: "Choose one. Your weapons strike on their own."
4. Around the second minute, an elite drops the first chest, scripted to give 3 items (2.5).
5. The first level is short, with a small boss and a warning banner, so the first run likely ends in a win or a near miss.
6. Results page with a single highlight: the gold earned and one arrow to "Upgrades", which unlocks now.
7. Main menu appears for the first time, with Ride, Upgrades and Settings only. The Codex opens after the first boss kill, the Stable after the first mount mutation, Deeds after the first deed.

Captions use a serif with clear shapes on dark parchment, sentence case, no slang.

### 2.8 Saving

PROPOSAL:

- In the browser: save to IndexedDB and ask for persistent storage; show an "Export save" code in Settings. Reason: Safari wipes site storage after 7 days without use (1.10). Brandon is the one to decide whether accounts or cloud save are wanted; UNKNOWN for now.
- In the phone app: use Capacitor Preferences or SQLite rather than LocalStorage (1.10).
- Save the run itself at each level-up, chest and when the app goes to the background, so a closed app resumes from the title's "Resume run". Reason: Android closes background apps (1.10).

### 2.9 Mature medieval style for the interface

PROPOSAL, fitting the crimson knight look in references and the motion test:

- Frames in dark iron and worn parchment; buttons as wax seals or iron plates; heraldic crimson as the accent colour that matches the knight.
- Card frames by rarity: iron, silver, gold, crimson, each with a different corner mark so shape carries the rarity too.
- Level select as a war map with wax seals for levels, burned when cleared.
- Restrained motion in menus: a candle flicker and banner sway that stop when reduce-motion is on (1.7).
- Death screen: "Fallen" in a plain serif, no skull jokes, no bright colours.

---

## Section 3: Questions only Brandon can answer

1. On phones, should the game be held upright only, or upright with a sideways option? Recommendation: upright by default with sideways available. Reason: Survivor.io's upright one-thumb play is called the gold standard, Vampire Survivors defaults upright and offers sideways, and Halls of Torment was criticised for not rotating (1.8). This is already an open item in PLAN.md.
2. Money: one price with no ads, or free with optional after-run ads only? Recommendation: either works, as long as there is no energy limit and no forced ads or pop-ups. Reason: those are Survivor.io's most cited faults (1.11).
3. Blood and death effects: restrained by default with a setting for full, or full by default with a setting to reduce? Recommendation: restrained by default (dark marks and fading bodies), full available. Reason: Brandon wants a mature game that kids are welcome to play, and Vampire Survivors shows a blood toggle is normal (1.7).
4. Menu words: plain labels ("Upgrades", "Codex") with medieval styling, or medieval names ("The Armoury", "The Chronicle")? Recommendation: plain labels with a small medieval subtitle. Reason: clarity complaints in Death Must Die and Deep Rock Galactic: Survivor (1.4, 1.6) and the guidelines' call for simple language (1.7).
