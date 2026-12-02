# Dusk Knight: the pack pages

Written Dec 1, 2026 by store_plan_writer for Project Planner, under the rulings P2C-184 of 4:54 PM MT (row LR516) and P2C-185 of 4:57 PM MT (row LR517), with P2C-187 of 5:16 PM MT, which changed one word of a key and set the price string's place, and with P2C-189 of 5:30 PM MT, which set the Settings row's place, a run in flight, the second tab and which answer of a restore shows when, with P2C-192 of 6:26 PM MT, which gave a tile's kind six keys of its own and set where the restore's answer stands on the list, and with P2C-193 of 11:44 PM MT, which set the first focus on a pack's page and the row of one answer at the larger Text sizes. The rows now run to LR517 (P2C-186 i). It is the pages where a player buys a pack, as a builder needs them. The stores' side of a pack (the products in each console, the agreements, the review notes) is section 13 of `game-plan/STORES.md`. The layouts stand in `game-plan/SCREENS-menus.md`, written by `packs_layout_writer` under row LR517; this file describes no layout. Every page named here was read on Dec 1, 2026. Times are Mountain Time.

Labels used in this file:

- HIS: Brandon's own words, quoted exactly.
- STATED: a page says it. The page is linked by its name. "Read by me" means that this file's writer fetched the page on Dec 1, 2026 between 5:03 PM and 5:11 PM MT and found the words given here on it. Without those words the claim was taken from one of the two research files of the same day, `PACKS-STORE-RULES.md` of `ads_and_purchases_researcher` and `PACKS-COMPETITORS.md` of `menu_practice_reader`, with the page's own words kept in `claims_used.tsv`. "STATED by players, in the reader's words" means a forum page that the reader could not open directly; its words are not vouched for word for word.
- MEASURED: somebody counted or tested it. Who and how is said.
- UNKNOWN: nobody found it. Where it was looked for is said.
- PROPOSAL: decided by Project Planner for Brandon. He can turn any of them.
- Marks: quotation marks hold Brandon's own words and nothing else. A page's own words, a ruling's sentence and a file's own term, given word for word, stand in code marks, with the source named beside them (P2C-174 a).

No pack is designed in this file. What a pack holds, its name, its picture and its price are his.

## 1. His words, what is his and what is Project Planner's

HIS, Dec 1, 2026, about 3:58 PM MT: "Let's go ahead and plan to add in those purchasable pages where users can actually buy packs so they're already built and ready again. We won't be including that in the showcase, but as soon as the showcase is approved, we need those there so we can start creating and adding that content".

What these words change (P2C-184 a). The stores ruling said in point 7 of S2 that packs are planned `not so that it is built` (the ruling's words, as P2C-184 (a) gives them), and P2C-142 (g) left the pages for later. Now the pages and the machinery of a purchase are planned and built with the game. S7 stands: version 1.0 takes no money.

His other words that bind these pages:

- When a pack's content is thought up. HIS, Dec 1, 2026, about 10:29 AM MT: "after V one is finished and the showcase video has been approved in the Slack channel".
- Nobody pays to play. HIS, Dec 1, 2026, about 10:25 AM MT: "I don't want people to have to pay to play the game".
- Said of ads, and read by Project Planner as the rule for packs too (P2C-184 c). HIS, Dec 1, 2026, about 10:29 AM MT: "They're a choice".
- Pictures first. HIS, Nov 27, 2026: "I'm just firm that we have to get reference photos on the visuals before we approve them and that means the UI, the landscapes, the enemies, the cosmetics, the mounts, the weapons."

He gave no date, no price and no count for packs. None is put in his mouth here.

| What | Whose |
|---|---|
| The pages where a pack is bought are planned now, so that they are "already built and ready" | HIS |
| The pages are not in the showcase | HIS: "We won't be including that in the showcase" |
| The pages are needed once the showcase is approved, so that content can be made and added | HIS: "as soon as the showcase is approved, we need those there so we can start creating and adding that content" |
| Nobody pays to play | HIS |
| What a pack holds, its name, its picture and its price | His, at his brainstorm. Nothing of it is decided here |
| Family Sharing for a pack, the prices, the lawyer's answer on the words | His alone, at the first pack (section 15) |
| The word on the door, `PACKS` | His word for the thing. Its place on a door is PROPOSAL (P2C-184 c) |
| How "already built and ready" is met: one build setting, off in the showcase, and the pages proven on a test adapter | PROPOSAL of Project Planner (P2C-184 b) |
| The door's place and plain look, the list and its order, a page for each pack, the price alone on the button, the twelve states and their words, restore in two places | PROPOSAL (P2C-184 c to g and l, P2C-185) |
| The order of the purchase plugins | PROPOSAL, decided against the researcher's recommendation (section 11) |
| Version 1.0 without purchases, the pages going on with the first pack | PROPOSAL (S7, P2C-184 n) |
| Nothing inside the game makes a new pack known | PROPOSAL (P2C-184 c and n) |

## 2. What is built, and when it is switched on

One build setting, `packs` (P2C-184 b). It is read when a build is made. It is never read from the network, from the save or from anything a player, a date or a server can change.

| Build | `packs` | What it holds |
|---|---|---|
| The showcase build | off | No door, no Settings row, no purchase code |
| Every store version before the first pack | off | The same. Version 1.0 takes no money (S7) |
| The proof build (section 12). It goes to no store | on, with the test adapter and the sample list | The pages, their words and every state. No plugin |
| The store version that carries the first pack, whichever number it has | on, with the store adapter | The pages, the plugin of section 11 and the pack list |

What a build with the setting off must not contain:

- The door. Main draws its three `dock` doors as in the showcase.
- The Settings row `RESTORE PURCHASES`.
- The purchase code: the pack pages (module `packs`), the test adapter, the store adapter, the purchase plugin, the pack list and the sample list. Why: Apple's guideline 2.5.19 says {{PQ:B1-01}}.
- What stays in every build is the seam alone: `PurchaseService` with the adapter that answers that no store is there (section 10). The doorway of `STORES.md` section 4 already holds it. A seam that answers no is not a feature (`STORES.md` section 4, the paragraph on seams).

The test that proves the showcase build holds no purchase code, `packs_off_build_holds_no_purchase_code`. The name is this file's; a builder may rename it and must keep what it proves.

- It makes the build with `packs` off, by the showcase's own build settings.
- It reads the build's own list of the modules that went in. The test fails if the list names the module `packs`, the test adapter, the store adapter, the pack list, the sample list or a purchase plugin.
- It searches every file of the build's output, and the list of installed packages, for the plugins' names `@capgo/native-purchases` and `@revenuecat/purchases-capacitor`, for every product id of the pack list and for the sample packs' names. The test fails on one hit.
- It searches the code for the places where `packs` is read. The test fails if the setting is read anywhere but the build's own settings.
- It runs the build. Main shows three `dock` doors, `STORE`, `STABLE` and `CODEX`. Settings shows no `RESTORE PURCHASES` row. `PurchaseService` answers that no store is there. The game contacts no address.
- Words are not code. Where the twenty-three strings of section 13 are kept is the text tools builder's; this test does not search for them.

What "already built and ready" (HIS) means here (P2C-184 b). The pages, their words and every state of section 6 exist in the code. A proof build with the setting on, the test adapter and the sample packs shows each state on the four shapes. Adding a pack later is an entry in the pack list, its pictures and one product in each store's console, with no change to the pages (section 14).

When each part is done:

| When | What | Who | What it needs first |
|---|---|---|---|
| Showcase stage, before the pages are built | The pictures: the list, a pack's page and Main with four doors, on the four shapes, with sample packs marked SAMPLE; and the door's icon in three takes (P2C-184 m, P2C-185 e) | The reference chat makes them. Brandon sees them | nothing |
| Showcase stage | The layouts: the list, a pack's page and their states on the four shapes at the three Text sizes (row LR517); Main with four doors (LR500); the Settings row (LR508) | `packs_layout_writer`, the Title writer, the Settings writer | the pictures |
| Showcase stage, with the game | The pages, their words, every state, `PurchaseService`, the adapter that answers no, the test adapter, the sample list, the proof build and the tests of section 12 | Showcase chat | the layouts |
| Stage 2, once the shell runs on his Mac (`STORES.md` section 3) | The store adapter, and the plugin's proof on an iPhone in Xcode with a local StoreKit file (section 11) | Store chat writes it. Brandon runs it on his Mac | a Mac with Xcode. No paid developer account and nothing set up in App Store Connect. What account Xcode itself asks to put a build on his phone is UNKNOWN ({{P:B5-07}}); `STORES.md` section 8 speaks of it |
| Stage 2, after the Google Play developer account exists | Google's side of the proof (section 11) | Store chat writes it. Brandon runs it | the account, its payments profile and a build with the billing code published on a track |
| The store version that carries the first pack | The setting goes on | Store chat builds it. Brandon makes the signed builds and uploads them | his brainstorm; the pack's pictures seen by him; the products in both consoles (`STORES.md` section 13) |

The four shapes are the plan's own: Computer, iPad, upright phone and sideways phone (`game-plan/SCREENS-menus.md`).

## 3. The door

- One fixed door, on Main, worded `PACKS` (P2C-184 c). Both baselines keep one fixed door on the home screen. Vampire Survivors has a button on its main menu that opens its DLC Store ({{V:V1.1}}). Survivor.io has the `Shop` tab ({{V:S1.1}}, in a capture).
- It is not a tab of the Store and not a row in it. The Store sells for gold that is earned, and a page that takes money stands apart from it. MEASURED by Project Planner in the composed pictures (P2C-184 c): the Store's six tabs fill their rows on the upright and the sideways phone.
- It is the fourth `dock` door, after `STORE`, `STABLE` and `CODEX`, which keep their places. It has the same plate and weight as they have. It is never gold and never the first focus.
- It wears no `NEW` mark and no other mark. `NEW` is earned and is not a sale tag (`game-plan/SCREENS-menus.md`).
- Nothing about packs opens unasked anywhere in the game: no notice at launch, no offer after a run, no prompt inside a run, no timer, no badge of value, no struck price. HIS, Dec 1, 2026, about 10:29 AM MT, of ads: "They're a choice". The makers of Vampire Survivors say of their phone game {{VQ:V7.2}}. Survivor.io does the opposite: event notices open at each launch ({{V:S7.1}}).
- Its icon is a new kit piece, `icon.packs` (P2C-185 e). The reference chat is asked for three takes, each shown on the door's dark plate beside the coin, the horse and the book. It shows no coin and no chest, which are the Store's, and no gem, since the game sells none. The takes go to Brandon with a working pick. Until one lands, the stand-in is the sealed letter, `icon.settings_tile.letter`, and it is listed with the stand-ins (P2C-189 a).
- How Main holds four doors on each shape is the Title writer's, under row LR500, in `game-plan/SCREENS-menus.md`.
- In the read-only second tab the door is shown disabled, as the other doors that buy are (P2C-189 d, row LR410).
- With `packs` off the door is not drawn and Main is as in the showcase.

## 4. The list

The page is titled `PACKS` (P2C-184 d). Its layout is in `game-plan/SCREENS-menus.md` (LR517).

- The header is the Store's header bar with Back and the title. The wallet is not drawn on the pack pages, since gold buys nothing there.
- One card for each pack. A card holds the pack's picture, its name, its one line, and in one place either the store's own price string or `Owned` with the tick.
- The newest pack is first. An owned pack stays in its place.
- The picture is one painting to a pack, 16 by 9, at 2560 by 1440 px or more, with no word and no number painted in it (P2C-185 a). It is always shown whole, never cropped and never stretched. The pack's name stands on the card's own ground, never on the painting.
- The price is the store's string and never a number of the game's. It is shown as the store gives it: whole, on one line, never cut and never rewritten (P2C-187 b). The price's place on a card is counted for 14 characters, and its numbers are LR517's. A string that asks more than the place is still shown whole; how the card gives it room is LR517's to show. Apple, of `displayPrice`: {{PQ:B2-13}}. Google's policy: {{PQ:B4-14}}. On Google the string comes from the store too: {{PQ:B4-04}}.
- A card opens the pack's page. It never starts a purchase. Of Vampire Survivors the page read says only this of entering its DLC Store: {{VQ:V3.1}}. Whether that game has a confirm step of its own is UNKNOWN ({{V:V3.3}}); one capture shows the phone's own alert over the list with no panel of the game between ({{V:V3.2}}). One player there says a free pack was taken by an accidental tap (`PACKS-COMPETITORS.md` section 8, in the reader's words). P2C-184 (e) does not lean on this.
- At the list's foot stands `RESTORE PURCHASES` (section 7).

What differs from Vampire Survivors, said as such:

| Point | Vampire Survivors on a phone | These pages | Why |
|---|---|---|---|
| The order of the list | The oldest pack on top, in three captures; one capture at a launch shows the new pack above an older one ({{V:V2.3}}) | The newest first (P2C-185 d) | Nothing else in the game makes a new pack known (section 3). The top of the list is the one place a returning player meets it without scrolling. The order is a field of the pack list, so it is turned without code |
| The wallet | Its gold counter stands in the pack list's header (MEASURED by Project Planner in the captures, P2C-185 f; the reader read the same, {{V:V2.1}}) | No wallet (P2C-184 d) | Gold buys nothing on these pages |
| A page for each pack | None found. A row holds the picture, the name and the price, and nothing says what is inside ({{V:V3.1}}) | A page for each pack with what is inside (section 5) | The player sees what a pack gives before the store's sheet opens |
| After a purchase | The app restarts to load the pack ({{V:V4.1}}, {{V:V4.2}}) | No restart and no download (section 6, state 5) | The restart stands in Vampire Survivors players' fault reports (P2C-184 f) |

What is the same as in both baselines: the bought state is shown in place, where the price was. Vampire Survivors shows `DLC Owned` with a green tick ({{V:V2.2}}, in a capture). Survivor.io shows a green tick or the word `Bought` ({{V:S2.2}}, in a capture).

## 5. A pack's page

Its layout is in `game-plan/SCREENS-menus.md` (LR517). What it holds (P2C-184 e):

- The pack's picture, its name and its one line.
- Under `IN THIS PACK`, every thing the pack gives, as a tile with its name and its kind. A tile names its thing's kind in the singular, by six keys of its own: `WEAPON`, `ARMOUR`, `DYE`, `BANNER`, `CARD FRAME`, `HORSE CLOTH`. This changes P2C-184 (l) (P2C-192 h).
- The thing in focus is shown by the Store's own preview, where its kind has one.
- One action, in the action place: a gold `main` button that carries the price string alone. The string stands whole, on one line, never cut and never rewritten, and it stands alone on the button (P2C-187 b). It spans on the upright phone as `BUY` does in the Store.
- With keys or a controller the first focus on a pack's page stands on the pack's frame, never on a price button, so that a press meant for the page before buys nothing (P2C-193 l).
- No prompt of the game's own follows the press. The press opens the store's own sheet. Apple: {{PQ:B1-10}}.
- Owned: the action place reads `Owned` with the tick.

Two habits of this page are taken from Survivor.io, and Vampire Survivors shows neither (P2C-184 e):

- What is inside is shown before the purchase. A Survivor.io pack card shows four pictures of the contents, each with a count ({{V:S3.1}}, in a capture).
- The price stands on a button of the game's own. On one Survivor.io offer the button holds the price alone ({{V:S3.3}}, in a capture).

What is not taken from Survivor.io: its value badge, its struck price and its countdowns ({{V:S3.1}}, {{V:S7.3}}). Section 3 forbids them.

UNKNOWN: whether either store asks for the price on the button itself. Both ask for the price to be shown; neither says on the button ({{P:B8-02}} and Google's payments policy). UNKNOWN: a usability study on the price on the button or on a prompt before the store's sheet ({{P:B8-01}}, where one search returned none).
