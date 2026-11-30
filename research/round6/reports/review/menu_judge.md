# Main menu, layout A or layout B: menu_judge report

Nov 29, 2026, about 2:40 PM MT. Slice: decision 3. Pictures opened: Round 5 `UI33-1` to `UI33-4`; Round 4 `UI10-1` to `UI10-4`. Comparison picture: `planning-workspace/menu_judge/compare_phone_targets.jpg` (1600 x 979).

## Verdict

- Main menu: keep layout B (UI33), not A. PROPOSAL, resting on MEASURED sizes and STATED plan routes below. Under A, Stable and Codex have no door on the menu at all; they sit inside the UI16-1 Store directory, which the plan retires if Store B (his lean) wins.
- B, upright phone row: keep three small buttons, but fix their height when the picture is fitted to a real phone. Drawn: 104 to 117 x 45 to 50 pt (MEASURED); after fitting the drawn 0.401 shape to a real 390 x 844 pt phone, they shrink to about 39 to 43 pt tall, under Apple's 44 pt and Material's 48 dp. Change: hold them at 48 pt or more on the real phone (PROPOSAL).
- B, sideways phone row (UI33-4): change. The small buttons are about 94 to 97 x 30 pt (MEASURED), under 44 pt. Make them 44 pt or more tall.
- Lock tips under Stable and Codex (moment 3, all shapes): change. About 9 pt on the upright phone and about 10 pt sideways (MEASURED), under Apple's 11 pt minimum. Use 11 pt or more, or put the reason inside the button as a second line.
- BACK button top left on the main menu (all 16 pictures): change. On the phone it is 88 x 35 pt and sits 18 pt from the top edge, in the status-bar band (MEASURED). The plan does say Back returns to Title, but on touch I would drop the drawn button and keep Escape, B or the system back (PROPOSAL).
- Resume card (moment 1): keep its contents (land, level, saved time, 12-slot ranked build strip). Change: make the whole card one target and draw the build slots without button frames, so they don't look like 12 separate buttons (PROPOSAL).
- `Run abandoned. 266 gold kept.` (moment 2): change. It is drawn in the same plaque as a button. Show it as plain text that fades (PROPOSAL).
- Phone row icons: change. The wide and sideways rows show a coin, horse head and book. The upright phone shows only the coin on Store (MEASURED). Use the same three icons everywhere (PROPOSAL).
- After the ending (moment 4, `View victory`) and the no-save state (moment 3, Level Select gets the gold glow): keep in both layouts.

## Evidence

Method. I measured the button edges on enlarged crops with a 10-picture-pixel grid (±1 px). Conversion: device picture width equals a 390 pt wide phone. The pictures and their scales:

- `UI10-2` and `UI10-4` are 941 x 1764 with a 92 px label band, so the device picture is 941 x 1672 and 1 px = 0.4145 pt.
- In `UI33-3`, each phone picture is 173 px wide, so 1 px = 2.254 pt.
- In `UI33-4`, each sideways picture is 488 px wide and equals 844 pt, so 1 px = 1.73 pt.

Shape caveat (MEASURED, and STATED in Round 5 README UI33 notes): UI33-3 is drawn at ratio 0.401, so at 390 pt wide it is 972 pt tall. A real 390 x 844 pt phone is 0.462. Fitting it means about 13% vertical squeeze. UI10 is 0.563 (693 pt tall), so it has more height to spare on a real phone.

### Rouge lite Game - Round 4 UI10-2 - 941x1764.jpg (layout A, upright)

MEASURED:

- Resume 810 x 218 px (336 x 90 pt).
- Level Select 810 x 157 px (336 x 65 pt).
- Upgrades 810 x 120 px (336 x 50 pt).
- Store 810 x 125 px (336 x 52 pt), with an inset NEW.
- Free below Store: 109 px (45 pt). A fifth full button (about 52 pt plus a 10 pt gap) does not fit without shrinking the art or the buttons.

Every target passes 44 pt and 48 dp. Only four doors: no Stable, no Codex.

### Rouge lite Game - Round 4 UI10-4 - 941x1764.jpg (layout B, upright)

MEASURED:

- Resume 800 x 228 px (332 x 95 pt).
- Level Select 804 x 170 px (333 x 70 pt).
- Upgrades 127 px tall (53 pt).
- Small row: Store 283 x 115 px (117 x 48 pt), Stable and Codex 265 x 115 px (110 x 48 pt), gaps about 22 px (9 pt).
- The row's bottom edge is at 96% of screen height.

All targets pass 44 pt. They meet 48 dp exactly, and the gaps meet Material's 8 dp.

### Rouge lite Game - Round 5 UI33-3 - 1964x662.jpg (layout B, upright, four moments)

MEASURED, moment 1:

- Small row 46 to 50 x 22 px (104 to 113 x 50 pt).
- BACK 39 x 15.6 px (88 x 35 pt), top at 8 px (18 pt).
- Gear about 17 px (38 pt).
- Resume card about 120 px of 431 (28% of screen height, about 270 pt). It holds the thumbnail, `RESUME`, `Borderland Keep / Level 4 / Saved time 04:30` (line pitch about 9 px, 20 pt) and 12 build slots of about 21 px (47 pt) each with rank pips.

MEASURED, moment 3:

- Small row about 20 px tall (45 pt). Stable and Codex are greyed with padlocks.
- Tips `Trigger your first mutation` and `Defeat your first boss` are about 4 px glyph height, about 9 pt type.

After the fit to 844 pt: the moment 1 row is about 43 pt and the moment 3 row about 39 pt. This is the one place B can fail the guidelines.

Moment 2: no Resume. The banner plaque, then Level Select in gold glow with `Longest survived 04:30`. Moment 4: the `View victory` pill above Level Select. Both read clearly. The NEW badge on Store seen in UI10-4 is gone in all four moments (MEASURED by eye).

### Rouge lite Game - Round 5 UI33-4 - 1964x456.jpg (sideways phone)

MEASURED: Store, Stable and Codex are 54 to 56 x 17.4 px (94 to 97 x 30 pt), each with an icon. They sit 13 px (23 pt) above the bottom edge. The moment 3 tips are about 5.6 px glyph height (about 10 pt type). All three buttons fail 44 pt.

### Rouge lite Game - Round 5 UI33-1 and UI33-2 (computer, iPad)

Viewed whole tiles, not measured. The left column holds Resume, Level Select, Upgrades and the icon row, with the rider to the right. BACK sits top left in all four moments. On a computer, mouse and controller make the small row a non-issue.

### Where Stable and Codex live under layout A

STATED in `game-plan/SCREENS-menus.md`, Main menu, UI10-2 row `Fourth full-width action`: `Stable and Codex were intentionally inside the directory`. The directory is UI16-1, under the heading `UI16-1: layout A, Store directory`: Outfitter, Stable, Codex and Achievements cards. So under A, Stable is two taps away (Store, then Stable), and so is Codex.

STATED in the same file, row `Top tab row` of the B Store: `no Stable or Codex doors in Store`. STATED in the brief: Store B is his lean. So menu A plus Store B leaves no door to Stable or Codex.

STATED in SCREENS-menus.md, UI8-1 notes: `Mounts are earned only under the current plan`. A Stable behind a door called Store suggests mounts are bought.

STATED in the same file, the UI10-3 and Routes rows: Codex and Stable `stay visible and locked before their named gates`. Under A, the locks would be one screen deep.

## Competitors and guidelines

- Apple, [Accessibility HIG](https://developer.apple.com/design/human-interface-guidelines/accessibility): iOS and iPadOS default control size 44 x 44 pt, minimum 28 x 28 pt. Custom type: default 17 pt, minimum 11 pt.
- Material 3, [Touch targets](https://m3.material.io/foundations/designing/structure): touch targets `at least 48 x 48dp`, and targets `separated by 8dp of space or more`.
- Hoober, [Design for Fingers, Touch, and People, Part 1](https://www.uxmatters.com/mt/archives/2017/03/design-for-fingers-touch-and-people-part-1.php): people tap the centre most accurately. Centre targets can be `as small as 7 millimeters` and corner targets `must be about 12 millimeters`. He recommends secondary actions along the top and bottom edges, says the familiar thumb-sweep chart is incorrect, and found 75% of users touch with one thumb.
- My conversion assumes 390 pt is about 71 mm (5.5 pt per mm). On that basis 7 mm is about 39 pt and 12 mm about 66 pt.
- B's corner buttons (Store, Codex) are 19 to 21 mm wide but 8 to 9 mm tall: above the centre size, below the corner size in height. A's Store is 9.5 mm tall, so it is also under 12 mm, though it spans the centre. PROPOSAL: this is why B's row should not shrink below 48 pt.
- Vampire Survivors, [Main menu wiki](https://vampire.survivors.wiki/w/Main_menu).
- STATED: Start, Quick Start, Online, Adventures, Credits, Bestiary, Collection, Power Up, Unlocks, Secrets, plus a mobile-only DLC Store and a top bar with account, Quit and Options. Bestiary, Adventures, Quick Start and Secrets each open behind a named unlock.
- MEASURED on the [new-player PC picture](https://vampire.survivors.wiki/images/Main_menu_-_basic.png): six body buttons. Start is the biggest at 232 x 65 px, centred, with arrows. Collection and Unlocks are smaller (about 150 x 55) and flank Power Up in one row; credits is smallest. Locked entries are absent, not shown as locks.
- MEASURED on the [full mobile picture](https://vampire.survivors.wiki/images/Main_menu_-_full.jpg): ten body buttons. The DLC Store sits centre, above Start. A bottom row of six smaller buttons runs credits, Bestiary, Collection, Power Up (green and larger), Unlocks, Secrets. New entries joined that row as they opened.
- Survivor.io, [Talk Android guide](https://www.talkandroid.com/24372-survivor-io-ultimate-game-guide-with-tips-2023/): STATED, five bottom icons, left to right Shop, Equipment, Battle (home), Stages, Evolve. Battle start sits centre under the chapter art. Lesser entries (Mission Center, Clan, Friends, Bag, Events) are a side column of icons. [Dumb Game Lab](https://dumbgamelab.com/ref/en/survivor-io/): STATED, a fresh account shows five bottom tabs with three locked, and the Shop is locked until 6 minutes survived. So locks are visible. Biggest button: UNKNOWN by size, though the centre Battle start is the main action.
- Archero, a [Reddit comment](https://www.reddit.com/r/Archero/comments/e6i0j9/full_talent_path/) (weak source): STATED, five home tabs: Shop (left), Gear/Hero, Chapter Selection (middle), Talents, Events. Biggest button: UNKNOWN.
- HoloCure, [Holo House wiki](https://holocure.fandom.com/wiki/Holo_House): STATED, Holo House `simply displays as`????`below the Play button` before unlocking. That is a visible but masked lock under the main action. Button count: UNKNOWN.
- Brotato, [Progress wiki](https://brotato.wiki.spellsandguns.com/Progress): STATED, `press 'Return to Main Menu'. Then press 'Resume'`, so the main menu carries a Resume. [Steam announcements](https://steamcommunity.com/app/1942280/announcements/): STATED, `The Codex gathers the Progress menu and information about Items, Weapons and Enemies`. Button count and sizes: UNKNOWN.
- Halls of Torment, [TheGamer tips](https://www.thegamer.com/halls-of-torment-beginner-tips-tricks/): STATED, `After your first run, the Shrine of Blessings will appear at the campsite`. The hub is a walkable camp that reveals entries as they open, not a button list.

The pattern across these: one big centred play action, the shop as its own door (VS DLC Store above Start, Survivor.io and Archero Shop leftmost tab), and lesser entries in a row of smaller buttons or a tab bar that grows. None of the opened pages files a collection or mount screen inside the shop. This matches B. A's `Store holds Stable and Codex` has no precedent on any page I opened (UNKNOWN beyond them).

## How each layout behaves as the game opens up

- Early save with locks (moment 3). B shows Stable and Codex as greyed padlock buttons with the reason underneath, which is what the plan asks for and what Survivor.io does. A hides both inside the Store, so the player never sees the gate on the menu. PROPOSAL: B.
- First menu with no saved run. STATED: the first launch skips the menu (Title, Ride, Keep Level 1). The first menu a player sees is moment 3. Both layouts then promote Level Select to the top. B keeps Store, Stable and Codex at the same place in every moment (MEASURED: the row is in the same position in moments 1 to 4), so muscle memory holds.
- A new entry later. B's row can take a fourth button at about 85 pt wide each: (390 − 24 margins − 24 gaps) / 4 (MEASURED arithmetic), still above 48 pt. A has 45 pt free below Store on UI10-2 (MEASURED), so a fifth full-width button does not fit without cutting the art. B grows as Vampire Survivors' bottom row did.

## Against my own verdict

The strongest case for A: on the phone every one of A's targets is a full-width 336 x 50 pt or larger bar, and B's real-phone row may drop to about 39 to 43 pt. Fewer doors also means fewer choices for a new player, and Vampire Survivors' new-player menu hides locked entries rather than showing them. If the build cannot keep B's row at 48 pt on an 844 pt phone, A is the safer tap layout. The answer to that is to size B's row, not to bury Stable and Codex. Second risk: B puts Store at the same weight as Stable and Codex, so a player looking to spend may see it less. The coin icon and NEW badge are the counter, and the NEW badge was dropped in Round 5 and should come back.

## Unknown

- The real-phone row height depends on how the build fits the 0.401 drawing to 0.462; my 39 to 43 pt is the plain vertical squeeze.
- The type sizes for the lock tips are estimated from about 4 to 6 px glyph heights at low picture resolution (±1 px, about ±2 pt). No clean originals exist in round-5 (`clean/` is absent).
- Top safe-area inset on current iPhones: not checked on an opened page.
- Button counts and sizes for Brotato, HoloCure, Halls of Torment and Archero, and the current Survivor.io tab names.
- UI33-1 and UI33-2 were viewed, not measured.
