# Pack pages: the research task (two readers, one part each)

Written by Project Planner at 4:06 PM MT, Tue Dec 1, 2026 (clock read). Times are Mountain Time.

## Why

HIS, Dec 1, 2026, about 3:58 PM MT (message 54, whole in `research/round7/lead/integrate3/BRANDON-WORDS-DEC1-PACK-PAGES.md`): "Let's go ahead and plan to add in those purchasable pages where users can actually buy packs so they're already built and ready again. We won't be including that in the showcase, but as soon as the showcase is approved, we need those there so we can start creating and adding that content"

So the pages where a player buys a pack are now planned and built with the game, and left out of the showcase. No pack is designed: its content, name and price wait for his brainstorm (HIS, Dec 1, 2026, about 10:29 AM MT: "after V one is finished and the showcase video has been approved in the Slack channel"). I rule the pages after your reports. His bar, HIS, Nov 28, 2026: "You do research and do what our competitors do." The competitors he named are Vampire Survivors and Survivor.io. HIS, Dec 1, 2026, about 10:25 AM MT: "I don't want people to have to pay to play the game".

What the plan already holds (do not redo it): `research/round7/reports/store_plan_writer/STORES.md` (on this machine `/home/user/workspace/dk_decisions/round7/store_plan_writer/STORES.md`), section 13 and its table; the shell is Capacitor 9; a pack bought once and kept is Apple's Non-Consumable; English, the United States and Canada first; no server of ours; the game's own Store sells looks for gold on six tabs with `BUY (coin) 400` on a gold plate.

## Rules for both parts

- No fact from memory. Every claim carries MEASURED, STATED or UNKNOWN. STATED names the page by its name as a link and gives the page's own words. UNKNOWN says where you looked.
- Quotation marks hold Brandon's own words and nothing else (P2C-174). A page's own words, word for word, stand in code marks with the page named beside them.
- Open the page. A search excerpt alone is said to be one (`a search excerpt, the page not opened`).
- Say which version of the game a page describes (phone or computer) and its date where the page gives one. A computer-only fact is marked so.
- Times in Mountain Time from a clock read. No long dashes.
- Your files: a report in Markdown and `claims.tsv` (columns: id, claim, label, page name, url, the page's words, read on). Put them in your own folder under `packs/`.
- Pictures (part A): save at most 12, under 400 KB each where you can, in `packs/pics/`, each with its source page in a list. Only pictures of the phone versions unless you say otherwise.
- Do not render and do not use the compose tool. The machine is full of renders: read pages, write files.
- Mail me (`/root`) one report when done, ugly parts first: what you could not find. First report by 40 minutes after you start, with what stands then; a second one may follow.

## Part A, the competitors' pages (menu_practice_reader)

For Vampire Survivors on iPhone and Android, then for Survivor.io, answer each point or say UNKNOWN:

1. The door: where in the menus a player reaches what is sold for real money (the control's word, where it stands, what it looks like).
2. The list: what each pack or offer shows before it is opened (picture, name, price, a mark for owned, the order).
3. A pack's own page or panel: what it shows (what is inside and how many of each kind, the words, the price, the button's word, whether the price stands on the button).
4. The steps of a purchase as the player sees them, and what the game says and shows after (the message, where the bought things are then found).
5. `Restore purchases`: where the control stands, its word, what it says after.
6. Things from packs the player does not own: are they shown elsewhere in the game (character or weapon lists, a collection, the stage list), and how are they marked.
7. How a new pack is announced inside the game (a mark on a door, a banner, a prompt), and whether anything opens unasked. For Survivor.io: every offer that opens unasked (at launch, after a run), timers, first-purchase offers, and what players and reviewers say of them, in their words.
8. Bundles, sales and free packs, and how a free pack is shown.
9. What each store page lists as in-app purchases (names and prices as listed on the App Store page; the range on Google Play).
10. Faults players report about buying or getting packs back (restore fails, paid and not given, a purchase left waiting), with the page.
11. Vampire Survivors only: its PowerUps screen has a control that gives gold back (the plan's Upgrades screen has `Refund`). Is that word used beside real-money packs on phones, and does anybody report mistaking it for money back?

Where both games leave a point UNKNOWN, read one or two more games of the kind that sell packs on phones without pay-to-play (your choice; say why), for that point only.

End with: what the two games share, where they part, and which of the two a game with HIS words above stands nearer to. No recommendation on what a pack holds.

## Part B, what the stores ask of these pages and how they are built (ads_and_purchases_researcher)

1. Apple, the page's exact words with its number: purchases inside the app (3.1.1), the restore mechanism, purchases complete and visible to the reviewer (2.1), and the sentence on hidden, dormant or undocumented features. Find the number the page gives that sentence today: LR513 cites it, and a reader today gave me 2.5.19 where I remember 2.3.1. Then, from Apple's Human Interface Guidelines page on in-app purchase: what a purchase page must or should show (the price, the system's own sheet, where the restore control stands, names and descriptions), in the page's words.
2. Apple, the states a player can meet and what the app must do in each: the purchase succeeds; the player cancels; it fails; Ask to Buy leaves it waiting; payments are not allowed on the device; a refund takes the purchase away; the app is put on a new phone. Name the StoreKit 2 call for each where a page gives it (the price string the app must show, the list of what is owned, the stream of changes, the restore call).
3. Apple, App Store Connect: is the first in-app purchase sent with a new app version (the page's words); what each product needs (reference name, product id, display name and description with their limits, a review picture, notes); whether later products need a new app version; Family Sharing for a Non-Consumable.
4. Google Play: the name of the kind of product for a thing bought once and kept (section 13 has it UNKNOWN); where the price string comes from; pending purchases (what the code must do and what the player must be told); the three days to acknowledge; when the app must ask what the account owns; whether Google asks for a restore control; the payments policy's words on showing price and terms; a product's fields and limits; whether a new product needs a new build; how purchases are tested (licence testers, tracks); refunds.
5. Before any account: can the pages be built and tried with no developer account at all? Apple's StoreKit testing in Xcode with a local configuration file (what it needs), Google's side (what it needs), and whether RevenueCat has a test store that works with neither (what it is, since when, whether its Capacitor plugin supports it).
6. The plugin, for Capacitor 9, packs that are bought once and kept, no server of ours: RevenueCat's Capacitor plugin, cordova-plugin-purchase, and any other that is kept up (name it). For each: the Capacitor versions it supports today, StoreKit 2 or not, the Play Billing Library version, pending and Ask to Buy, restore, how it knows offline what is owned, its price, what data it sends and what that puts on Apple's privacy label and Google's Data safety form, who keeps it up and how lately. Then your recommendation with what would turn it.
7. Law and policy that shape the page itself, only with a page's words and only what applies to a game with no bought currency and no random items: the United States and Canada first; the EEA and the UK marked as later.
8. Good practice with its source (Apple, Google, a usability source): the price on the button or beside it; whether a prompt of the game's own stands before the system's sheet; what must be seen before buying; the owned state; the words for a failed and a waiting purchase.

End with a table: each state of a purchase, what Apple asks, what Google asks, what the plugin you recommend gives.
