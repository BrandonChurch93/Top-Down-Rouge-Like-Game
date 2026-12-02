
## 6. The twelve states

Each state is on the pack's page unless said (P2C-184 f). The words are the keys of section 13. What Apple and Google ask stands with its page. The layouts of the states are in `game-plan/SCREENS-menus.md` (LR517).

| State | What the player sees | What the game does | What Apple and Google ask |
|---|---|---|---|
| 1. The price is not yet read | A waiting mark in the price's place. It cannot be pressed | Asks the store for the price strings | Apple: {{PQ:B1-09}}. Google: {{PQ:B4-13}} |
| 2. The store cannot be reached, or returns no product | `Cannot reach the store.` and `TRY AGAIN`. The cards, the pictures and the contents still show, from the game's own pack list. An owned pack still reads `Owned` | Asks the store again on `TRY AGAIN` | Google, of a billing fault: {{PQ:B4-28}}. Apple names a network error among the errors of a purchase ({{P:B2-10}}) and gives no words for the player: UNKNOWN ({{P:B2-11}}) |
| 3. Purchases are not allowed on the phone | `Purchases are turned off on this device.` The price is shown and the button is dimmed | Asks the store whether payments can be made, before it offers the button | Apple: {{PQ:B1-12}}; and {{PQ:B2-12}} |
| 4. Pressed | The button waits while the store's sheet lies over the game | Starts one purchase through `PurchaseService`. Shows no prompt of its own | Apple: {{PQ:B1-10}}. Google: {{PQ:B4-14}} |
| 5. Bought | The page stays and reads `Owned`. One notice: `{pack} added.` The things can be worn at once. No restart and no download | Grants the things. Then it finishes the purchase (Apple) or acknowledges it (Google, within three days) | Apple: {{PQ:B2-03}}. Google: {{PQ:B4-08}}; and the purchase is acknowledged {{PQ:B4-09}} |
| 6. Cancelled | The price again. No message | Nothing | Apple gives a cancel its own result: {{PQ:B2-04}}. Google: {{PQ:B4-27}} |
| 7. Failed | The notice `Purchase not completed.` and the price again. Nothing is said about a charge | Nothing is granted | Apple lists the errors and gives no words for the player: UNKNOWN ({{P:B2-11}}). Google: as in state 2 ({{P:B4-28}}) |
| 8. Waiting for approval (Ask to Buy, a pending payment) | The notice `Waiting for approval. The pack arrives when the purchase is approved.` Where the store's record lets the game read that a purchase waits, the action place reads `Pending` and cannot be pressed | Grants nothing. Listens for changes from launch on. The approval arrives while the game runs or at a later launch, and then the pack is granted with the notice of state 5 | Apple: {{PQ:B2-05}}; {{PQ:B2-06}}; {{PQ:B2-18}}. Google: {{PQ:B4-06}}; {{PQ:B4-07}} |
| 9. Already owned by the account | The page reads `Owned` | Reads what the account owns at launch and at every return to the game, during a run too, with no press | Apple's list of what is owned holds {{PQ:B2-14}}. Google: {{PQ:B4-10}} |
| 10. Refunded or revoked | One notice: `{pack} is no longer owned and was removed.` The pack's things leave. What was worn falls back to the base thing | Takes the pack out of the owned set at the next read | Apple: {{PQ:B2-15}}. Google tells of a refund through a tool for a server ({{P:B4-25}}). With no server it is UNKNOWN whether a refunded pack leaves what Google returns ({{P:B4-26}}) |
| 11. A new phone or a reinstall | As state 9 | As state 9 | Apple: {{PQ:B2-21}}. Google: as state 9, and {{PQ:B4-11}} |
| 12. No network | What the last read showed as owned still reads `Owned`, and its things are there | Keeps the last owned set that was read on the phone, and uses it | UNKNOWN: not on the pages read, for either store (`PACKS-STORE-RULES.md`, the table of states) |

Notes to the table:

- State 5 differs from Vampire Survivors, which restarts the app after a purchase ({{V:V4.1}}). These pages grant at once.
- State 8, a request that is declined. Apple sends the app nothing when Ask to Buy is declined ({{P:B2-07}}), and a request not approved within 24 hours must be made again ({{P:B2-08}}). It follows from the ruling's words that `Pending` shows only while the store's record shows a purchase waiting, and that the price stands again once it no longer does. Whether each store's record shows a declined request is UNKNOWN; the proof of section 11 tries it.
- State 10 on Google is the open point of section 11.
- State 10 on the iPhone is open too. Apple's own list drops a refunded purchase (the table's row 10), but the Capgo plugin's README asks for a server check: {{PQ:B6-28}}. Whether the first plugin shows a refund on an iPhone with no server is tried in the proof in Xcode (sections 11 and 15).
- A run in flight keeps what it began with (P2C-189 c). What is owned is read at every return to the game, during a run too. A thing granted or taken away shows in the menus at once and in a run from the next one.
- The notices of states 8 and 10 stand on the first menu screen after the run. They never stand over a run or over a pause (P2C-189 c).
- No purchase starts inside a run (section 8), so state 5 does not arise there.
- State 12 does not lean on a plugin. The game's own `PurchaseService` keeps the last owned set on the phone.

The fault the baselines share is paid and still shown as not bought. Players report it of both games: of Survivor.io ({{V:S10.1}}; {{V:S10.2}}) and of Vampire Survivors ({{V:V10.1}}; {{V:V10.3}}). States 5, 9 and 11 are the answer, and the fault is tested by name (section 12).

## 7. Restore

- Two controls (P2C-184 g): `RESTORE PURCHASES` at the foot of the list, and the row `RESTORE PURCHASES` in Settings (S22). The Settings row stands in capitals as its neighbours do, which changes one value of P2C-184 (l) (P2C-187 a). Both are drawn only with `packs` on. The Settings row is the Settings writer's, under row LR508.
- It runs only on the player's press. Apple, of the restore call: {{PQ:B2-20}}.
- Its three answers are `Purchases restored.`, `Nothing to restore.` and `Could not restore. Try again.` On the packs' list the answer stands as a line in the foot's row beside the button, and it stays until the list is left or the button is pressed again. In Settings it stands in the tooltip over the row (P2C-189 b; P2C-192 g). At Text size 125% and 150% the answer `Could not restore. Try again.` takes a row of its own over the button on the packs' list; at 100% the line beside the button stands (P2C-193 l).
- Which answer when (P2C-189 g): `Purchases restored.` when the read returns one pack or more as owned, `Nothing to restore.` when it returns none, `Could not restore. Try again.` when the read fails.
- The Settings row's place (P2C-189 b). It stands in the Save group after `DELETE SAVE` and before `CREDITS`. This changes S22 for this one row, which had placed it after `CREDITS`. It acts, and it belongs with what a player does about the game's records.
- The Settings row's answer stands in the tooltip over the button, as `Save code copied.` does over `EXPORT SAVE CODE`. That is the notice on this screen.
- While a restore runs, the row is dimmed and takes no second press.
- When Settings is opened from Pause, the row is dimmed with `IMPORT SAVE CODE` and `DELETE SAVE`. The one reason line stands under the last of the dimmed rows, which is now this one. Nothing a restore brings changes the run in flight, and a store's sign-in over a paused run serves nobody.
- In the read-only second tab the row is dimmed with the others that act.
- A restore is never needed for states 9 and 11. They read by themselves.
- With Family Sharing on, a family member may have to press restore to get a shared pack ({{P:B3-13}}).
- What Apple asks. Guideline 3.1.1 says {{PQ:B1-04}}. Apple's own page on In-App Purchase says must for the same thing: `Your app must also include a restore mechanism for any restorable Apple In‑App Purchases, per App Review Guideline 3.1.1` ({{P:B1-05}}; found on the page by `store_plan_checker` at 5:28 PM MT). Where the control must stand for a thing bought once is UNKNOWN ({{P:B1-15}}, and the other pages its row names).
- What Google asks is UNKNOWN: no page read asks for a restore control ({{P:B4-12}}, and the other pages its row names).
- The baselines. Vampire Survivors has `Restore Purchases` in its Options ({{V:V5.1}}), and one iPhone capture shows it at the foot of its pack list too ({{V:V5.2}}). After a restore it restarts ({{V:V5.3}}); these pages do not. No restore control was found in Survivor.io: UNKNOWN ({{V:S5.1}}). Dead Cells keeps restore inside its own list of packs ({{V:X1}}).

## 8. Pack things elsewhere in the game

- Not owned: a pack's things are seen on the pack pages only (P2C-184 h). They are not in the Store, the Outfitter, the Loadout, the Stable or the Codex. They are never met inside a run. Dead Cells' prompt at a door inside a run was read by a player as a surprise charge ({{V:X2}}).
- Owned: each thing stands with its kind, after the base things. A pack granted while a run is in flight shows in the menus at once and in a run from the next one (P2C-189 c).
- No count, total, achievement or lock of the base game counts a pack thing or asks for one. The base game is whole without them. HIS, Dec 1, 2026, about 10:25 AM MT: "I don't want people to have to pay to play the game".
- The Store never sells a pack thing for gold.
- Vampire Survivors does the same on the first point: characters of packs the player does not own are not shown in its character list ({{V:V6.1}}).

## 9. Saves

- What is owned is never in the save and never in the export code (P2C-184 i, S17). It is read from the store, and its last reading is kept on the phone (state 12).
- A save may name a pack thing as worn. Where the pack is not owned, the base thing is worn and the save keeps the choice.
- So a save carried to another phone, or to the other store, brings no pack with it. Vampire Survivors' purchases do not cross between the stores either: {{VQ:V10.5}}.

## 10. The seam

One service of the game's own, `PurchaseService` (P2C-184 j). It answers six things:

- whether the store is there;
- the price strings;
- what is owned;
- buy;
- restore;
- a listener for changes.

Three adapters stand behind it:

| Adapter | When | What it does |
|---|---|---|
| none | `packs` off | Answers that no store is there. It is the only one in the showcase build and in every store version before the first pack |
| test | `packs` on, in the browser, for the proof build and the tests | Plays scripted outcomes for every state of section 6. It loads the sample list |
| store | `packs` on, in the store build | The plugin of section 11 |

The pack list is one file. For each pack it holds these fields:

| Field | What it is | Its limit | Where the limit comes from |
|---|---|---|---|
| id | The pack's own id in the game | none set by the ruling | P2C-184 (j) |
| Apple's product id | The id of the product in App Store Connect | Letters, numbers, hyphens, periods and underscores, up to 100 characters. It cannot be edited afterwards | {{P:B3-04}}; {{P:B3-10}} |
| Google's product id | The id of the product in Play Console | It starts with a number or a lowercase letter and holds numbers, lowercase letters, underscores and periods. It cannot be changed or used again | {{MP:g_pid}}; {{P:B4-15}} |
| name | The pack's name. It is also the name typed into both consoles | 2 to 25 characters | Apple's display name is 2 to 30 characters ({{P:B3-05}}). Google allows 55 and advises 25 ({{P:B4-16}}) |
| line | The pack's one line. It is also the description typed into both consoles | 45 characters at most | Apple's description ({{P:B3-06}}). Google allows 200 ({{P:B4-17}}) |
| picture | One painting | 16 by 9, at 2560 by 1440 px or more, with no word and no number in it | P2C-185 (a) |
| what it gives | Catalogue ids | none set by the ruling | P2C-184 (j) |
| order | The pack's place in the list | The newest first (section 4). It is turned in this file, without code | P2C-185 (d) |

- One id that fits both stores uses lowercase letters, numbers, underscores and periods only, since those are the characters both stores take. Whether the two ids are the same string is the builder's choice.
- A catalogue entry names its pack (`GAME-PLAN-catalogue.md`).
- A pack is bought once and kept. On Apple it is a Non-Consumable. On Google it is a one-time product of the non-consumable kind: {{PQ:B4-02}}. Google's older name for a one-time product is in-app product ({{P:B4-03}}).
- A thing that is used up or bought twice needs another kind of page and is not planned.
- No free pack is planned. A free thing comes with an update and asks no step. Vampire Survivors lists its free packs beside the paid ones, with `FREE` in the price's place ({{V:V8.1}}, in a capture), and its players report the tap doing nothing for a day or more at both free launches ({{V:V8.2}}).

The sample list (P2C-185 b). Three sample packs, for the proof build and the pictures only. They stand in a list of their own that only the test adapter loads. No store build carries them. They are made of things the game already has, and they design no pack.

| Sample | Its line | What it gives | Price string | Owned | What it tries |
|---|---|---|---|---|---|
| `Sample Pack A` | `Sample only. Not a real pack.` | Six things, one of each kind the Store sells | `$0.00` | no | The plain case |
| `Sample Pack B` | `Sample only. Not a real pack.` | Two things | none shown | yes | The owned case |
| `Sample pack of 25 letters` | `Sample line at the longest a line may be: 45.` | Twelve things, two of each kind | `Rp 249.000,00` | no | The longest name, the longest line, a long price and a list that scrolls |

- Each sample's picture is an existing painting of the game with the word SAMPLE across it. It is the one case where a word lies on a pack's picture.
- The price's place on a card is counted with room for 14 characters, one over the sample `Rp 249.000,00`, which has 13 (P2C-187 b).

## 11. The plugin

The plugin is decided in stage 2 by a proof (P2C-184 k). The order below is Project Planner's and goes against the researcher's recommendation. Both sets of reasons are shown.

The order:

- First: the plugin that talks to the two stores directly, with no third party between. Today that is `@capgo/native-purchases`. It is the only one of the three that names Capacitor 9 ({{MP:npm_capgo}}; first MEASURED by `ads_and_purchases_researcher` on npm).
- The stand-in: RevenueCat's plugin, `@revenuecat/purchases-capacitor`, if the first does not pass the states of section 6 on an iPhone in Xcode with a local StoreKit file.
- The seam of section 10 makes the change one adapter.

Project Planner's reasons for this order (P2C-184 k):

- A pack is bought once and kept, so the stores' own records are the whole truth of it.
- Nothing about a purchase leaves the phone to a third party, so neither store's privacy form gains a line for purchases. With RevenueCat it would: {{PQ:B6-15}}, and for Google's form {{PQ:B6-16}}.
- Adding a pack stays two consoles and one file. A service between adds a third console for every pack, keys, and a service account of Google's. This is the ruling's own reason; no row of the research file holds it.
- A purchase does not wait on a third party's server. Of RevenueCat on Android, while its servers are down: {{PQ:B6-11}}.

The researcher's recommendation was the other order, RevenueCat first and the Capgo plugin as the stand-in (`PACKS-STORE-RULES.md` section 6). The researcher's reasons:

- It is the only one whose pages can be tried on both phones before any store account exists: {{PQ:B5-09}}.
- It uses StoreKit 2 and Play Billing Library 9.1.0 ({{P:B6-05}}; {{P:B6-06}}).
- It keeps what is owned on the phone: {{PQ:B6-10}}.
- It acknowledges on Google by itself: {{PQ:B6-35}}.
- It costs nothing below a line of income: {{PQ:B6-14}}.
- It has the most downloads from npm of the three in the week of Nov 24 to 30, 2026: 390,343 ({{MP:dl_rc}}), against 138,520 for the Capgo plugin ({{MP:dl_capgo}}) and 64,925 for `cordova-plugin-purchase` ({{MP:dl_cdv}}).
- What the researcher counts against the Capgo plugin: it is one day old on Capacitor 9, its iPhone floor is iOS 16 ({{MP:capgo_swift}}), its makers say {{PQ:B6-27}}, and its README sends refunds on iPhone to a server: {{PQ:B6-28}}.

What speaks for RevenueCat stays true (P2C-184 k): it is the most used, and it acknowledges on Google by itself.

The researcher's table, with what is UNKNOWN:

| | RevenueCat `@revenuecat/purchases-capacitor` | `cordova-plugin-purchase` | Capgo `@capgo/native-purchases` |
|---|---|---|---|
| Capacitor today | 8.0.0 and up declared; 9 not named ({{MP:npm_rc}}; {{MP:rc_swift}}) | 6, 7 and 8; not 9 ({{MP:npm_cdv}}) | 9, since Dec 1, 2026 ({{MP:npm_capgo}}) |
| StoreKit 2 | Yes, by default ({{P:B6-05}}) | StoreKit 1 unless a second plugin is added ({{P:B6-19}}) | Yes ({{P:B6-43}}) |
| Play Billing Library | 9.1.0 ({{P:B6-06}}) | 9.0.0 ({{P:B6-18}}) | 9.1.0 ({{MP:capgo_gradle}}) |
| Pending and Ask to Buy | An error with advice for the player ({{P:B6-08}}) | UNKNOWN ({{MP:cdv_pending}}) | Named codes on Android ({{P:B6-29}}) |
| Restore | A call for the button and a silent call ({{P:B6-12}}) | Yes ({{P:B6-45}}) | Yes ({{P:B6-41}}) |
| Owned when offline | Kept on the phone ({{P:B6-10}}) | By checking receipts with a server ({{P:B6-20}}) | UNKNOWN ({{P:B6-46}}) |
| Price | Free up to a line of income ({{P:B6-14}}) | Free, MIT licence ({{P:B6-42}}) | Free, MPL-2.0 licence ({{MP:npm_capgo}}) |
| Data and the stores' privacy forms | Purchase history goes to RevenueCat; a line on both forms ({{P:B6-15}}; {{P:B6-16}}) | UNKNOWN ({{MP:cdv_privacy}}) | UNKNOWN ({{P:B6-31}}) |
| Newest release | 15.0.0 on Nov 26, 2026 ({{MP:npm_rc}}) | 13.20.0 on Oct 27, 2026 ({{P:B6-42}}) | 9.0.0 on Dec 1, 2026 ({{MP:npm_capgo}}) |
| Downloads from npm, week of Nov 24 to 30, 2026 | 390,343 ({{MP:dl_rc}}) | 64,925 ({{MP:dl_cdv}}) | 138,520 ({{MP:dl_capgo}}) |

The shell's own floor is iOS 16 (`STORES.md` section 12), so the Capgo plugin's floor of iOS 16 raises nothing.

What is UNKNOWN (P2C-184 k, with the researcher's rows):

- No plugin is proven on Capacitor 9. Capacitor 9 came out on Nov 30, 2026 ({{MP:npm_core}}). Nobody on this plan has built any of the three on it ({{P:B6-32}}).
- Google's side cannot be tried before a developer account exists. Google's page asks for the developer account, a payments profile and a published build first ({{P:B5-08}}); the build is published {{PQ:B4-22}}.
- Whether a refunded pack leaves what Google returns when there is no server ({{P:B4-26}}, and the other pages its row names). The only words found are the Capgo plugin's makers', not Google's: {{PQ:B6-22}}.
- Whether the first plugin shows a refunded pack as no longer owned on an iPhone with no server. Apple's own list drops it (state 10); the plugin's README says a server is needed (above). The proof in Xcode tries it.
- How the Capgo plugin knows offline what is owned ({{P:B6-46}}). State 12 does not lean on it.
- What the Capgo plugin puts on Apple's privacy label and Google's Data safety form ({{P:B6-31}}).
- Whether RevenueCat's test store can show a waiting purchase ({{P:B5-16}}), and whether RevenueCat's plugin shows a pack as owned on a new phone with no press ({{P:B6-47}}).

The proof, in order:

1. On his Mac, in Xcode, with a local StoreKit file. Apple: {{PQ:B5-01}}. The products are typed into the file by hand ({{P:B5-02}}), and the file is chosen in the scheme ({{P:B5-03}}). Apple: {{PQ:B5-04}}.
2. Every state of section 6 is opened on an iPhone, with the store adapter and the first plugin. Ask to Buy can be tried from the same file ({{P:B5-05}}), and a refund too ({{P:B5-06}}).
3. If a state fails and cannot be mended in the adapter, the store adapter is written for RevenueCat's plugin and steps 1 and 2 are run again.
4. Google's side comes after the Google Play developer account exists. A licence tester can then run a build that was never uploaded ({{P:B4-20}}), and pays with a test method ({{P:B4-32}}). A pack is tried there by checking that it cannot be bought twice ({{P:B4-24}}).
5. What the proof showed is written into this section, with each UNKNOWN above either filled or left.

## 12. The proof build and the tests

The proof build is the game with `packs` on, the test adapter and the sample list. It runs in the browser. It goes to no store. It shows each state of section 6 on the four shapes (P2C-184 b).

The tests, by name. The names are this file's; a builder may rename a test and must keep what it proves. Every test of a page runs on the four shapes: Computer, iPad, upright phone and sideways phone.

| Test | What it proves |
|---|---|
| `packs_off_build_holds_no_purchase_code` | Section 2: a build with `packs` off holds no door, no Settings row and no purchase code |
| `packs_door_is_plain` | Section 3: the door is the fourth `dock` door, is not gold, never has the first focus and wears no mark |
| `packs_nothing_opens_unasked` | Section 3: at launch, after a run and inside a run nothing about packs opens without a press on the door |
| `packs_card_opens_page_only` | Section 4: a press on a card opens the pack's page and starts no purchase |
| `packs_price_is_the_stores_string` | Sections 4 and 5: the price shown is the string the adapter returned, unchanged, and `$0.00` and `Rp 249.000,00` show whole |
| `packs_page_first_focus_is_the_frame` | Section 5: with keys or a controller the first focus on a pack's page stands on the pack's frame and never on a price button; a press carried over from the page before starts no purchase |
| `packs_state_01_price_not_read` | State 1 |
| `packs_state_02_store_unreachable` | State 2, with the cards, pictures and contents still shown and an owned pack still `Owned` |
| `packs_state_03_purchases_off` | State 3 |
| `packs_state_04_pressed` | State 4: one purchase is started, and no prompt of the game's own is shown |
| `packs_state_05_bought` | State 5: granted, then finished or acknowledged; `{pack} added.`; the things can be worn with no restart |
| `packs_state_06_cancelled` | State 6: the price again and no message |
| `packs_state_07_failed` | State 7: `Purchase not completed.` and nothing granted |
| `packs_state_08_waiting` | State 8: nothing granted while it waits; granted with the notice of state 5 when the approval comes, while the game runs and at a later launch |
| `packs_state_09_already_owned` | State 9: `Owned` at launch and at every return to the game, with no press |
| `packs_state_10_refunded` | State 10: the pack and its things leave, what was worn falls back, one notice |
| `packs_state_11_new_phone` | State 11: with an empty phone and an account that owns a pack, the page reads `Owned` with no press |
| `packs_state_12_no_network` | State 12: with no network the last owned set holds |
| `packs_run_in_flight_keeps_its_owned_set` | P2C-189 (c), both ways. First: a pack becomes owned while a run is in flight. The run goes on with what it began with, no notice stands over the run or over a pause, the menus show the pack at once after the run, the notice stands on the first menu screen after the run, and the next run has the pack's things. Second: a pack is taken away while a run is in flight. The run keeps what it began with to its end, the notice of state 10 stands on the first menu screen after the run, and the next run wears the base thing |
| `packs_paid_is_never_shown_as_not_bought` | The fault the baselines share. The adapter records a purchase as paid, and the game is closed before the grant. At the next launch, with no press, the pack reads `Owned` and its things are there. The price button is never shown for a pack the store's record holds as owned |
| `packs_restore_only_on_press` | Section 7: the restore call is made only by a press on one of the two controls |
| `packs_restore_three_answers` | Section 7: each of the three answers shows in its case, at the list's foot and in the tooltip over the Settings row |
| `packs_controls_dimmed_where_ruled` | Sections 3 and 7: the Settings row is dimmed while a restore runs and takes no second press; it is dimmed when Settings is opened from Pause and in the read-only second tab; the door is disabled in the read-only second tab |
| `packs_things_only_on_pack_pages_until_owned` | Section 8: a thing of a pack that is not owned shows nowhere but on the pack pages, and the Store never sells it |
| `packs_base_counts_ignore_pack_things` | Section 8: no count, total, achievement or lock of the base game changes with a pack owned or not |
| `packs_owned_is_not_in_the_save` | Section 9: neither the save nor the export code holds what is owned |
| `packs_worn_thing_falls_back` | Section 9: a save that names a pack thing as worn wears the base thing where the pack is not owned, and keeps the choice |
| `packs_list_file_limits` | Section 10: the build fails on a name outside 2 to 25 characters, a line over 45 characters, a product id outside a store's characters or a catalogue id that does not exist |
| `packs_sample_list_only_with_test_adapter` | Section 10: no build with the store adapter holds the sample list |

In stage 2 the same twelve states are opened by hand on an iPhone with the store adapter (section 11), and then on Google's side.

## 13. The words, and the lawyer's question

The twenty-three keys (P2C-184 l, with one value changed by P2C-187 a and six keys added by P2C-192 h). They are entered in `GAME-PLAN-text.md` by the text tools builder; this file names them and does not write them there. There the twenty-one `menu.packs.` keys follow the Store's rows, `menu.main.packs` stands with Main's keys and `menu.settings.restore` with the Settings' (P2C-187 c, corrected by P2C-189 f: one `menu.settings.` key, and the restore's three answers are `menu.packs.` keys). `{pack}` is the pack's name from the pack list.

| Key | Words | Where |
|---|---|---|
| `menu.main.packs` | `PACKS` | The door on Main |
| `menu.packs.title` | `PACKS` | The list's title |
| `menu.packs.contents` | `IN THIS PACK` | A pack's page |
| `menu.packs.kind_weapon` | `WEAPON` | A tile on a pack's page |
| `menu.packs.kind_armour` | `ARMOUR` | A tile on a pack's page |
| `menu.packs.kind_dye` | `DYE` | A tile on a pack's page |
| `menu.packs.kind_banner` | `BANNER` | A tile on a pack's page |
| `menu.packs.kind_card_frame` | `CARD FRAME` | A tile on a pack's page |
| `menu.packs.kind_horse_cloth` | `HORSE CLOTH` | A tile on a pack's page |
| `menu.packs.owned` | `Owned` | The price's place and the action place |
| `menu.packs.pending` | `Pending` | The action place, state 8 |
| `menu.packs.unreachable` | `Cannot reach the store.` | State 2 |
| `menu.packs.try_again` | `TRY AGAIN` | State 2 |
| `menu.packs.payments_off` | `Purchases are turned off on this device.` | State 3 |
| `menu.packs.failed` | `Purchase not completed.` | State 7 |
| `menu.packs.waiting` | `Waiting for approval. The pack arrives when the purchase is approved.` | State 8 |
| `menu.packs.added` | `{pack} added.` | State 5 |
| `menu.packs.removed` | `{pack} is no longer owned and was removed.` | State 10 |
| `menu.packs.restore` | `RESTORE PURCHASES` | The list's foot |
| `menu.settings.restore` | `RESTORE PURCHASES` | The Settings row (in capitals by P2C-187 a) |
| `menu.packs.restored` | `Purchases restored.` | Restore |
| `menu.packs.restore_none` | `Nothing to restore.` | Restore |
| `menu.packs.restore_failed` | `Could not restore. Try again.` | Restore |

- The price button carries the price alone. Neither `BUY` nor `PURCHASE` stands on a button of the pack pages.
- A tile names its thing's kind in the singular, by the six `menu.packs.kind_` keys of the table. This changes P2C-184 (l), which gave the Store's own words for its kinds (P2C-192 h).
- The Store's `BUY` and the Upgrades' `Refund` speak of gold and stay as they are. That settles the two points P2C-142 (g) left open. In Vampire Survivors the word Refund belongs to its PowerUps screen and gives gold back ({{V:V11.1}}), and it does not appear on its pack list in any capture ({{V:V11.3}}).

The lawyer's question. California's AB 2426 limits the words buy and purchase for a digital good unless the buyer is told that it is a licence. The bill's page names, beside those two words, {{PQ:B7-01}}. It names games among digital goods: {{PQ:B7-02}}. It leaves out {{PQ:B7-03}}. Whether a pack falls under it is a lawyer's question, and it joins the list of S24 (`STORES.md` section 15). The day the law took force is not on the page; the page says {{PQ:B7-08}}. Other law was not read: the EEA and the UK were not looked at, and one search found no United States federal rule written for a game's purchase page ({{P:B7-06}}).

## 14. How a pack is added later

No page changes when a pack is added (P2C-184 b). The steps:

1. Brandon decides what the pack holds, its name, its picture and its price, at his brainstorm. HIS, Dec 1, 2026, about 10:29 AM MT: "after V one is finished and the showcase video has been approved in the Slack channel".
2. The pack's picture and the pictures of its things are made and shown to him before they are built (HIS, Nov 27, 2026, section 1).
3. In the game: the things are added to the catalogue, each entry naming its pack. One entry is added to the pack list, with the fields of section 10. `packs_list_file_limits` passes.
4. In the game: the proof build is run with the new entry, and the tests of section 12 pass.
5. In App Store Connect: one In-App Purchase of the Non-Consumable type is made. Its product id is the one in the pack list. Its display name is the pack's name and its description is the pack's line. It gets its price, its picture for review and its notes for review (`STORES.md` section 13). Family Sharing is his to choose and cannot be turned off once on.
6. In Play Console: one one-time product of the non-consumable kind is made. Its product id is the one in the pack list. Its title is the pack's name and its description is the pack's line. It gets its price and is activated (`STORES.md` section 13).
7. A new version of the game is built with the pack inside it, since every file of the game ships in the app (`STORES.md` section 4). The first pack's version is the one where `packs` goes on.
8. The purchase is tried on each store before the version is sent: on Apple in the sandbox, on Google as a licence tester (`STORES.md` section 13).
9. The version goes to review on both stores. On Apple the first In-App Purchase goes with it: {{PQ:B3-02}}. The notes for review name the pack and say where the reviewer finds it.

What Apple allows for later packs: {{PQ:B3-01}}. A later pack still needs a new version of the game, because its things ship inside the app (step 7). Whether a later product on Google needs a new build by Google's own rule is UNKNOWN ({{P:B4-19}}, and the other pages its row names).

## 15. What stays open, and whose it is

For Brandon's list (P2C-184 n). The same four stand in `STORES.md` section 15.

| What | Whose | Where it stands now |
|---|---|---|
| The order of the plugins: the direct one first, RevenueCat as the stand-in | Decided for him by Project Planner; his to turn | Section 11 |
| Version 1.0 without purchases, the pages going on with the first pack | Decided for him (S7); his to turn | Section 2 |
| Nothing inside the game makes a new pack known | Decided for him; his to turn | Section 3 |
| At the first pack: Family Sharing for a pack; the prices; the lawyer's answer on the words | His alone | `STORES.md` section 13; section 13 of this file |

On Family Sharing, Apple: {{PQ:B3-12}}. It lets a buyer share with up to five more family members ({{P:B3-11}}).

What others write (P2C-184 o, P2C-185 c). This file names these and does not write them:

| What | Who | Row |
|---|---|---|
| The layouts of the list, a pack's page and their states, on the four shapes at the three Text sizes | `packs_layout_writer` | LR517 |
| Main with four doors (P2C-189 a) | The Title writer | LR500 |
| The note on the read-only second tab | `run_rows_writer` | LR410 |
| The Settings row `RESTORE PURCHASES`, in its place after `DELETE SAVE` (P2C-189 b) | The Settings writer | LR508 |
| The twenty-three keys in `GAME-PLAN-text.md` | The text tools builder | LR516 |
| The pictures and the door's icon `icon.packs` | The reference chat | LR516, LR517 |
| The ruling itself as a row, and what of LR513 it changes | `run_rows_writer` | LR516 |

Every UNKNOWN left in this file:

- Whether any of the three plugins runs on Capacitor 9 (section 11).
- Whether a refunded pack leaves what Google returns when there is no server; whether the first plugin shows a refund on an iPhone with no server (sections 6 and 11).
- Whether each store's record shows a declined request (section 6, state 8).
- What either store asks of the game when there is no network (section 6, state 12).
- How the Capgo plugin knows offline what is owned, and what it puts on the stores' privacy forms (section 11).
- Where Apple wants the restore control for a thing bought once; whether Google asks for one (section 7).
- What words Apple wants on a failed purchase (section 6).
- Whether the price must stand on the button itself; a usability study on it (section 5).
- Whether a later product on Google needs a new build by Google's rule (section 14).
- Whether a pack falls under California's AB 2426; the day that law took force; the law of the EEA and the UK (section 13).
- Where the twenty-three strings are kept in a build with `packs` off (section 2). It is the text tools builder's.
