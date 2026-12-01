# The stores part of the plan: the research task (Project Planner, 10:30 AM MT, Tue Dec 1, 2026)

## Why

Brandon, Dec 1, 2026, about 10:16 AM MT: "Make sure we include the App Store plan as well. Essentially once the showcase is finished and the video is recorded we're going to pivot and to actually uploading this to the App Store both Google and Apple prefer preferably so we need to know that whole process and it be part of the plan". His later words of the same morning are in `BRANDON-STORES-WORDS.md` beside this file. Read that file first; it is short.

Dusk Knight is a horde-survival game (the baseline is Vampire Survivors and Survivor.io) that is first built as a browser game, the showcase, and filmed. After that it goes to the App Store and to Google Play. The plan needs a part that says the whole road from the finished showcase to the game being public in both stores: what Brandon does himself, what the build does, what it costs, how long each wait is, what can get it refused, and what the showcase build must already do so that the release is not blocked later.

## What is settled (do not reopen; research what follows from it)

- HIS: nobody pays to play. Everything planned so far is free and included.
- HIS: an ad plays only by the player's choice. At death the player may use the Revive (planned: bought once with the game's gold, one a run), watch an ad for an extra try, or fall. Buying a pack never turns ads off.
- HIS: paid packs (looks, and "other cool things") are thought up after V1 is finished and the showcase video is approved. The plan keeps room for them and says what the stores ask the day he starts charging. No pack is designed now.
- HIS: he has no paid developer account with either store and would buy them. Under his own name or under a company: open, asked.
- PROPOSAL of Project Planner, told to him: the showcase and its film carry no ads and no prices; the first store release adds the ad he chose; nothing paid ever sells gold, strength or a shortcut; the game is balanced as if the ad did not exist.

## What the game is, for your reading (MEASURED in the plan, `/tmp/plan_stage1/v0/game-plan/`)

- A game drawn in the browser from painted pictures (2D), ridden top-down; crowds of up to about 300 enemies on screen (`BALANCE.md` crowd caps 150 / 220 / 300). The renderer and the libraries are the build chat's choice and are not in the plan: UNKNOWN.
- The simulation runs at a fixed 60 Hz step; the picture's frame cap is a setting (30, 60, 120, unlimited).
- Four shapes are designed and composed: computer 1920 by 1080 px, upright phone 393 by 852 pt, sideways phone 852 by 393 pt, iPad 1024 by 768 pt. Each part of a layout is pinned to an edge (LR311). Touch, keyboard and controller are all planned; Android's Back has rules (LR28, LR124).
- Saves are local: "one local profile and at most one active run per browser origin and browser profile, or per native app installation" (exact rules H1), with an export code `DK1.<payload>.<check>` (H8). No accounts, no server.
- Sound is planned from ElevenLabs. The art is generated pictures, cut by code.
- App icon exports are already named (Apple 1024 by 1024, Google Play 512 by 512, an Android adaptive icon: `SCREENS-menus.md` lines 418 to 420, LR159).

## Rules for every helper

1. Load the `search` skill first if you have it and follow it for deep research. Work alone; spawn nobody.
2. A store's own page beats everything: developer.apple.com, support.google.com, developer.android.com, play.google.com/console, the ad network's or the tool's own documentation. Other sources only where the store says nothing (what a competitor did; what developers report in practice), and say which kind it is.
3. Nothing from memory. Open the page before you write a price, a date, a size, a count, a version or a rule. Quote the page's own words, short, in quotation marks, with the link. Every claim carries STATED (a page says it; give the link and "read Dec 1, 2026"), MEASURED (you tested it; say how) or UNKNOWN (say what you looked for and where). If two pages disagree, give both.
4. Say what is new or about to change: anything dated within the last twelve months, and every coming deadline with its date.
5. Do not recommend from habit. Where you recommend, say what the competitors do and what the store says, then your reason. Mark it PROPOSAL.
6. Write for a reader who is not an engineer: plain words, short sentences, flat bullets and tables, no dashes used as punctuation, no exclamation marks, no italics. Times in Mountain Time.
7. Write two files in `/home/user/workspace/dk_decisions/round7/<your name>/`:
   - `FINDINGS.md`: the ugly parts first (what can stop or delay the release, what costs money or weeks, what is uncertain), then your sections. End with four short lists: "What Brandon must do himself", "What the showcase build must do now", "What the store build adds later", "Questions only Brandon can answer".
   - `claims.tsv`: one line a claim: id, the claim in one sentence, label, link, the page's own words (short), date read, and what it means for Dusk Knight.
8. Edit no plan file and nothing outside your folder. Read what you need.
9. When done, mail me (`/root`): the two paths, then the ugly parts in at most 200 words. Aim to finish within 45 minutes; if a part will take longer, mail what you have and say what is missing.

## The six scopes

### apple_store_researcher (the App Store)

- Joining: individual against organization (what each needs, the D-U-N-S number, the name shown as seller), the fee, how long Apple says the checks take, what he needs to own (an Apple Account, a Mac, an iPhone or iPad).
- Agreements, tax and bank forms: what a free game with ads needs, and what must be signed before anything is sold (the paid apps agreement, the Small Business Program).
- Building and signing: is a Mac with Xcode required, which Xcode and SDK versions Apple accepts for uploads today and the next dated minimum; certificates, identifiers and profiles in plain words; Xcode Cloud or other ways if no Mac is at hand.
- App Store Connect, field by field for a free game: the name's rules and whether it must be unique, subtitle, categories, the age rating questions as they stand now, export compliance (encryption), the privacy policy link, the privacy labels, the privacy manifest and the list of required-reason APIs and SDKs, App Tracking Transparency, the EU trader declaration (Digital Services Act) and what it shows in public for a person against a company, accessibility labels if they exist.
- TestFlight: inside and outside testers, limits, the beta review.
- App Review Guidelines that touch this game, each with its number and words: a game that is a web page inside an app (minimum functionality, web wrappers, WebKit, code that is downloaded), copies and crowded kinds (spam, copycats), names and others' marks, ads (what is allowed for an ad a player chooses; children), purchases later (which kind of product a pack is, restoring purchases, items won at random and their odds), violence, privacy, a game that must work without a network for the reviewer.
- Pictures for the listing: screenshot sizes and counts required today for iPhone and iPad, the preview video's rules (lengths, sizes, what footage is allowed), the icon's rules, and whether the game's filmed showcase could serve as a preview.
- iPad and other devices: orientation and window rules on iPadOS as they stand now, and how to keep an iPhone and iPad app off the Mac and Vision Pro if wanted.
- Price, countries, phased release, how long review takes by Apple's own words, what happens on a refusal.
- Game Center: is it needed (no, unless a page says so), what it would add.

### google_play_researcher (Google Play)

- The account: personal against organization (what each needs, what is shown in public for each, the D-U-N-S number), identity checks, the device check, the fee; the closed test of 12 testers for 14 days for new personal accounts (the exact rule, how production access is asked for, what gets it refused, what Google suggests, whether an organization account is free of it); Android's developer verification programme and its dates.
- Money later: the payments profile, the service fee as it stands now, what must exist before anything is sold.
- The build: the app bundle, Play App Signing and the upload key, the package name (is it for ever), size limits, the target API level required today for a new app and the next dated step, the 16 KB page size rule, 64-bit, edge-to-edge and the large-screen orientation and resize rules for apps that target the newest Android (and whether games are exempt), the predictive Back gesture.
- The listing: name, short and full description limits, icon, feature graphic, phone and tablet screenshots (sizes, counts, what a game needs to be eligible for featuring), the promo video's rules (and whether the filmed showcase could serve).
- The declarations, one by one: privacy policy, ads, app access, content rating (the IARC questions), target audience (and what follows if any age under 13 is ticked), Data safety (what an ad network's code adds), the advertising ID.
- The policies that touch this game, each with its name and words: ads a player chooses (rewarded ads) and what is forbidden, families, payments (digital goods), items won at random, an app that is a web view of a web page, code loaded from outside the store, impersonation and others' marks, minimum quality, violence.
- Testing tracks (internal, closed, open), the pre-launch report, review times by Google's own words for a new account, staged rollout, countries.
- Play Games Services and Google Play Games on PC: needed or not, what each would add.

### store_route_researcher (how a browser game gets into both stores)

- The ways there are, each with what it is, which store it reaches and what it costs in work: Capacitor, Cordova, a Trusted Web Activity (Bubblewrap, PWABuilder), Tauri mobile, a web view written by hand, and a port to a game engine. For each: is it kept up (latest version and date), what it needs (Xcode, Android Studio, lowest iOS and Android it serves), and what either store says about it.
- What the two baseline games are built with on phones and what that says (Poncle's own words about moving Vampire Survivors off its web engine, and when; Survivor.io's engine). Two or three action games built with web tools that are in the stores today, and what their makers report.
- The web view as a game machine, on iOS (WKWebView) and Android (System WebView), from the vendors' pages or measured reports: WebGL 2 and WebGPU support by version, whether the fast script compiler runs, frame rates above 60, memory and canvas and texture limits, sound (starting sound on a touch, the silent switch, coming back from the background), touch delay, game controllers, the notch and system bars (safe areas, edge-to-edge), how the Android web view is updated and how old it can be, heat and battery.
- Saves inside a wrapper: can the system clear a web view's storage, and what the wrapper offers that cannot be cleared.
- With Capacitor (or your recommended way), the parts this game needs and whether each exists and is kept up: back button and app state, haptics, storage, splash screen, status bar, orientation, keep awake, rewarded ads with consent, purchases for later, controller support.
- App size: what the stores say about download sizes, and what that means for a game made of many painted pictures.
- Your recommendation (PROPOSAL) with reasons, the first measurement that would prove or sink it (which devices, which scene, which numbers), and the fallback if it sinks. Then what the showcase build must do now so that wrapping it later is a small step.

### ads_and_purchases_researcher (the ad a player chooses, and packs later)

- The baseline, exactly, with the makers' own pages where they exist: how the ad for a revive works in Vampire Survivors on phones (when it is offered, how often in a run, how much health, what the button says, what happens with no network, the second ad for gold and how much), what its packs cost and how they are sold, and whether owning a pack changes the ads. The same for Survivor.io (revive by ad against revive by coin or gems, how much health each, limits). Two or three other well-liked games of the kind if they add something. Brandon ruled that a pack never turns ads off; say plainly what the others do, without arguing.
- What players and reviewers say goes wrong with an ad at death (no ad ready, a dead button, a reward not given), from reports.
- Showing a rewarded ad from a browser-built game inside a wrapper: the ad networks that offer it and their plug-ins (AdMob and others), whether each is kept up, test ads, what the network asks before it serves ads to a new app (an account, age, a site with app-ads.txt, the app being public), payment thresholds, tax forms.
- Rules for rewarded ads: the network's own policy and both stores' (what must be said before the ad, what must never be rewarded, closing the ad, ad content ratings and how to keep ads fit for the game's age rating, children).
- Privacy and consent, by region, from the sources: Europe, the UK and Switzerland (the consent rule and the certified consent tools), the US states, children; on iPhones the tracking permission and what happens without it; what must be declared on Apple's privacy labels and Google's Data safety form when the ad code is in the app; the privacy policy page. Then the least intrusive lawful setup for a game whose only ad is one the player asks for: can every prompt wait until the player first presses the ad button, and can the game run with no tracking at all.
- Packs, for later: what each store requires to sell a pack (the product kind, restoring purchases, the store's own payment system, the commission and the small-business rates as they stand now, any change in the last year about paying outside the store), what a game with no server needs to remember a purchase, the usual plug-ins, and the rule for items won at random.
- What ads and purchases do to the age rating on each store.
- Then, as PROPOSALS for the plan: the rule of the extra try in full (when offered, how often, how much health, what if no ad is ready or the ad is closed early, how it sits beside the Revive, how the save remembers it), and what the showcase build must do now so that adding it later touches one place.

### rights_and_name_researcher (may he sell what was generated, and the name)

- ElevenLabs: commercial use of generated sound effects, music and voices, by plan, in the company's own terms as they stand now; what a free plan forbids; attribution; anything about games or apps.
- Generated pictures: the terms that govern commercial use of pictures made through Perplexity (its terms of service and any page on generated media) and through the picture models it uses, as far as the pages say; what both stores ask about generated content, if anything; what the US Copyright Office says about protecting generated art, in two or three sentences, for the risk of copies.
- Fonts: what a licence must allow to ship a font inside an app (the Open Font Licence in short), so the plan can check the typeface it picks.
- Open-source code: what a store app must show (licence notices) and where games usually put it.
- The name Dusk Knight: search the App Store, Google Play and Steam for games of that name or close to it; search the US trademark register (and the EU's if you can) for the words in the classes of games; read `/home/user/workspace` for an earlier name check (search for "Name check") and say what has changed since. Say what each store's own rules on names and marks are in one line each (the other two researchers have the detail).
- A privacy policy and a support address: what both stores require of them and the cheapest sound way to host them.

### store_fit_reader (what our plan already says, against what the stores need)

You read the plan, not the web: `/tmp/plan_stage1/v0/game-plan/` (every file), and `/home/user/workspace/dk_decisions/round7/lead/g2/RULINGS-G2.md` where the plan sends you. For each need below give: what the plan says (file and line, quoted short), the gap, and whether it is for the showcase build now or for the store build later.
- Screen sizes: the four shapes against real devices (small and tall phones, tablets in both directions, folding phones, resized windows on iPad and Android): what rule stretches a layout, what the smallest and the widest served sizes are, what is said about notches, the Dynamic Island, the home bar and rounded corners.
- Turning the device: which shapes turn, and what the plan says happens mid-run.
- Touch, controller, keyboard, Android's Back, pausing when the app goes to the background, the saved run when the app is killed.
- Saves: where they live, the export code, what "per native app installation" already implies.
- Working with no network, from first start.
- Speed: every number the plan sets for frame rate, crowd size and effects on a phone, and what it says of slow devices.
- Words: languages, and any word that names a keyboard key or a browser on a touch device.
- Settings rows a store build needs and whether they exist: privacy policy, licences and credits, restoring purchases, ad consent choices, the version number.
- Content for the age rating: blood, violence, fear, religion, alcohol, gambling-like things (chests, rerolls), anything said about children.
- The app icon, the listing's pictures (our four shapes against 16:9 and 9:16), the filmed showcase.
- The death flow as written (Revive, the revive prompt, Defeat): the exact rules and screens an added choice "watch an ad" would touch, by file and line.
- The Store screen and the save file: where a paid pack would later sit, and what would have to change.
- Anything in the plan that names a platform, a store, an app or a wrapper.
