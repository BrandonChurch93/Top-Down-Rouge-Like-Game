# Ads and purchases: findings for Dusk Knight

Helper: ads_and_purchases_researcher. Pages read Dec 1, 2026, between 10:31 AM and 10:46 AM Mountain Time. Written by 10:52 AM.

How to read this file:

- STATED means a page says it. The page's own words are in quotation marks with the link. Every page was opened today.
- MEASURED means I tested it. I say how.
- UNKNOWN means no page I opened says it. I say where I looked.
- PROPOSAL marks my own view. Everything else is what the pages say.
- A code like B12 or N17 points to a line in `claims.tsv` in this folder. That file has 133 lines.
- MEASURED: every quotation in `claims.tsv` was checked by a script against the saved text of the page it came from. All 133 lines passed.
- Where a source is not a store or a maker, I say what kind it is: press, a review site, or a player on Reddit.

## Ugly parts first

### What can stop or delay the release

- U1. Live ads cannot be fully on when the game first goes public. STATED: "Your app must be published" before Google's ad network will review it, "During the review, apps may experience limited ad serving", and "Reviews typically take 2-3 days" ([AdMob app readiness](https://support.google.com/admob/answer/10564477?hl=en)). STATED: "Apps won’t be able to fully serve ads until they’re verified with an app-ads.txt file" ([AdMob app-ads.txt](https://support.google.com/admob/answer/14538460?hl=en)). So in the first days the ad button may have no ad to show. The game must be whole without it.
- U2. The ad needs things Brandon does not have yet. A website he controls (STATED: "Your developer website must be linked in your store listings", [AdMob](https://support.google.com/admob/answer/9363762?hl=en)). A privacy policy page. An AdMob account, where the holder must be an adult (STATED: "developers must be at least 18 years of age", [AdMob](https://support.google.com/admob/answer/2785008?hl=en)), where the country is fixed for good (STATED: "You can’t change this later", [AdMob sign-up](https://support.google.com/admob/answer/7356219?hl=en)), and where checks "in rare cases, can take up to 2 weeks" (same page). The open choice of own name or company must be made before this account is opened.
- U3. The plan today has no place for the ad. MEASURED in the plan files: the revive prompt opens only "if one is owned, else the death moment and the defeat screen" (`GAME-PLAN-systems.md` line 72). An ad choice means the prompt must open for every rider. That is a plan change for the lead, and it touches the Unbroken Oath deed and the tuning of lands 4 to 8. MEASURED: the plan files do not mention ads at all.

### What costs money or weeks

- U4. Small ad income sits unpaid until it reaches $100. STATED: the US dollar row reads "$0|$0 / $10|$10|$100|$10" for tax information, identity and address checks, payment method, payment, and cancellation ([AdMob thresholds](https://support.google.com/admob/answer/2772208?hl=en)). A PIN comes by post to the payment address. Which tax form is asked is UNKNOWN on the pages read.
- U5. Both stores keep about 15% of pack sales at this size. Apple: STATED "reduced commission rate of 15%" under 1 million US dollars, and Brandon must enrol ([Apple](https://developer.apple.com/app-store/small-business-program/)). Google: STATED "the service fee starts at 10% on your first $1M (USD) in annual earnings" ([Android Developers Blog, Jun 24, 2026](https://developer.android.com/blog/posts/expanded-billing-choice-and-lower-fees-on-google-play)) plus "the billing fee is currently set at 5%" ([Google Play](https://support.google.com/googleplay/android-developer/answer/16954621?hl=en)). The Google fee is new since June 30, 2026.
- U6. Ad and purchase code needs upkeep every year. The wrapper for ads is run by volunteers. Capacitor 9.0.0 came out on Nov 30, 2026 and the ad plug-in for it is still a prerelease (N04, N06). Google retires old billing code on fixed dates (K15).

### What is uncertain

- U7. No tracking at all is not fully possible once an ad network is in the game. The game can skip Apple's tracking prompt and send no advertising identifier. But Google's ad code still collects "IP address, crash logs, performance data, device ID, advertising data, and user interactions" ([Google](https://developers.google.com/admob/ios/privacy/data-disclosure)), and that must go on the Apple privacy label and the Google Data safety form. Whether the label must also say tracking is a judgement: Apple counts ad code that combines data across apps as tracking "even if you don’t use the SDK for these purposes" ([Apple](https://developer.apple.com/app-store/user-privacy-and-data-use/)).
- U8. UNKNOWN: no page says in plain words that ads still serve when the tracking prompt is never shown. Google's pages speak of requests "with and without an Identifier for Advertisers (IDFA)" ([AdMob](https://support.google.com/admob/answer/9997589?hl=en)), which implies yes. It needs a test build to prove.
- U9. In Europe, the UK and Switzerland the first ad is slower and may not come. No ad may be asked for before the player answers the consent form (P06). A player who refuses gets limited ads, which fewer advertisers buy (P08). Numbers are UNKNOWN.
- U10. Ad income for a game this size is UNKNOWN. No page read gives a figure. The game should be planned as if the ad earns nothing.
- U11. An ad at death fails in known ways, and the game takes the blame. See section 2.
- U12. Three baseline facts are UNKNOWN: how much gold the Vampire Survivors gold ad gives, the exact words on its ad buttons, and what it shows when no ad can load. Looked on the maker's FAQ, Poncle's help pages, both store pages and three press pages. Someone must look at the game on a phone.
- U13. Age laws in US states are moving. Texas took effect June 4, 2026, Utah May 6, 2026, Louisiana July 1, 2026 (P21, P22). Google says of its age tools "Google Play doesn’t mandate the use of these features" and leaves the duty with the developer (P23). What a game with one chosen ad must do is UNKNOWN. A California law was seen only in a search result and not opened: UNKNOWN.

### One plain fact, without arguing

- Brandon ruled that a pack never turns ads off. Every other game read lets paying remove or skip the ad. Section 1 has the table.

## 1. The baseline: what the other games do

| Game | When the ad is offered | How often | Health given | Does paying remove the ad | Kind of source |
|--|--|--|--|--|--|
| Vampire Survivors | At death, and again after the run for gold | STATED: "revive their character once" | STATED: "partially refill their health"; press says "half health" | Yes, by choice. STATED: "The in-app purchase also lets you disable the bonus Ads mechanics in the main game." | Maker to press, maker's help page, press |
| Survivor.io | At death | Player: "main chapters let you revive once while other gamemodes let you revive 3 times"; a few ad revives a day | Player: "The ad will revive you to 50%", coin or gems 100% | Yes. Player: the $10 monthly card "eliminates all the annoying ads" | Players on Reddit only |
| Archero | At death | Player: "You can only come back to life once per run" | UNKNOWN | UNKNOWN | Player on Reddit; a 2019 design study |
| Magic Survival | At death | UNKNOWN | UNKNOWN | Yes. Player: "I bought the ad removal, which automatically grants the revive." | Players on Reddit |
| Brotato (free) | By choice, for revives and extras | UNKNOWN | UNKNOWN | Yes. Review site: "a $15.99 No Ads purchase" | Review site, Nov 22, 2026 |

Vampire Survivors in detail:

- STATED: "Yes, entirely free. The full game, fully free." and ads "can be ignored and not interacted with should you not want to." ([maker's FAQ](https://press.futurefriendsgames.com/vampire-survivors-mobile-faq))
- STATED: "monetization is minimal and is designed to never interrupt your game, always be optional and in your control through a couple of 'watch ads' buttons" ([Poncle to gamesindustry.biz, Jan 5, 2023](https://www.gamesindustry.biz/vampire-survivors-dev-says-clones-forced-our-hand-on-mobile-port)).
- Health: the maker says "partially". Press says "watch an ad to revive with half health" ([TheGamer, Aug 29, 2023](https://www.thegamer.com/vampire-survivors-biggest-differences-between-mobile-pc/)).
- Gold ad: STATED that it exists ("for extra gold", gamesindustry.biz). The amount is UNKNOWN. One player says "Mobile gives half currency unless you watch an ad" ([Reddit](https://www.reddit.com/r/NintendoSwitchDeals/comments/15ieo8y/eshopus_vampire_survivors_449_10_off_preordernew/)). That is one person and not confirmed.
- No network: the maker says the game is "playable in full offline". A review site says "You need the internet only for the optional ads that grant a revive or extra gold" ([ScoredApps](https://scoredapps.com/games/vampire-survivors/)).
- Packs: STATED "available as a one-off in-app purchase for iOS and Android", bought from a "DLC Store" button ([Poncle help](https://poncle.zendesk.com/hc/en-gb/articles/14803391394705-How-do-I-buy-DLC-on-mobile)).
- Pack prices on the US App Store today: Legacy of the Moonspell $0.99, Tides of the Foscari $1.79, Emergency Meeting $2.49, Operation Guns $2.49, Ode to Castlevania $3.99, Legacy of the Bloodmoon $0.99, Emerald Diorama $0.00 ([App Store](https://apps.apple.com/us/app/vampire-survivors/id6444525702)).
- Pack and ads: the maker's own account says "If you have purchased at least one DLC, you can completely turn off the ads by accessing the Options menu." ([Reddit, poncle_Official](https://www.reddit.com/r/VampireSurvivors/comments/1ukdntn/anyone_else_hate_the_ads_inclusion_on_mobile/)). It is a switch the player chooses, not automatic.

Survivor.io in detail:

- UNKNOWN from the maker. I found no Habby page that states the revive rules. Everything below is from players.
- "You can revive with an ad or a revive coin (or gems). The ad will revive you to 50% the coin (or gems) 100%." ([Reddit](https://www.reddit.com/r/Survivorio/comments/13680ls/anyone_know_how_the_revive_system_works/))
- "Most other levels have a few ad revives every day but only one chance per level. When you run out of ads you can revive with gems or tokens." ([Reddit](https://www.reddit.com/r/Survivorio/comments/148a1z8/how_do_revive_tokens_actually_work/))
- The App Store lists purchases such as Some Gems $0.99, Chapter Pack 1 $1.99 and Month Card 2 $9.99 ([App Store](https://apps.apple.com/us/app/survivor-io/id1528941310)). It sells gems and strength. The Planner's proposal rules that out for Dusk Knight.

## 2. What goes wrong with an ad at death

All of these are player reports or a review site, not makers.

- A dead button. Vampire Survivors: "completely unresponsive" and it "stays on the screen and blocks my movement". An ad blocker on the phone was one cause ([Reddit](https://www.reddit.com/r/VampireSurvivors/comments/1uh2073/bug_in_the_mobile_version/)).
- A grey button and no message. Magic Survival: "No ads play, the button stays gray forever" ([Reddit](https://www.reddit.com/r/magic_survival/comments/mc8xig/unable_to_revive/)).
- The ad will not load. "If you disconnect your internet at any time during a game unfortunately the ads won't work" ([Reddit](https://www.reddit.com/r/magic_survival/comments/192l9i3/of_course_the_ad_wont_load/)).
- The game freezes or the reward is skipped. "Rewarded-ad revives have frozen the game or skipped rewards after several updates" ([ScoredApps](https://scoredapps.com/games/vampire-survivors/)).
- The run comes back broken. "Apparently my kill count and level stopped there?" ([Reddit](https://www.reddit.com/r/VampireSurvivors/comments/10mvmhe/playing_mobile_when_you_die_you_can_watch_an_ad/)).
- Sound is gone after the ad. STATED by the plug-in's own release notes: a fix for "web audio remaining silent after full-screen ads on iOS" ([plug-in releases](https://github.com/capacitor-community/admob/releases)). This hits browser-built games in a wrapper, which is what Dusk Knight would be.
- Long ads with no way out. Brotato reviews: "six describe ads lasting a minute or more or missing a close button; the developer's replies blame a third-party ad network" ([ScoredApps](https://scoredapps.com/games/brotato/)).
- A countdown at death. A 2019 study of Archero says "the player only has five seconds to decide" ([Game Developer](https://www.gamedeveloper.com/design/finding-the-fun-archero-part-3---monetization)). Dusk Knight's prompt already waits for ever, which avoids this.

## 3. Showing a rewarded ad from a browser-built game in a wrapper

Plug-ins:

| Plug-in | Network | Kept up | Note |
|--|--|--|--|
| [@capacitor-community/admob](https://github.com/capacitor-community/admob) | Google AdMob | STATED: "Actively Maintained". MEASURED: npm lists 8.5.1 dated Nov 28, 2026 and 142,520 downloads last week | Free. The usual choice. Has rewarded ads, the consent form and test mode |
| [Capawesome AdMob](https://capawesome.io/blog/announcing-the-capacitor-admob-plugin/) | Google AdMob | Announced Sept 10, 2026 | STATED: "part of Capawesome Insiders, a paid subscription". Price UNKNOWN |
| [capacitor-levelplay-ads](https://github.com/TheDoctor0/capacitor-levelplay-ads) | Unity LevelPlay | MEASURED: npm lists 1.1.1 dated Nov 30, 2026 | One person's work |
| [capacitor-appodeal](https://github.com/itworksfine/capacitor-appodeal) | Appodeal | Not checked | For Capacitor 8 |

- Two sources disagree on the latest version of the community plug-in. The GitHub releases page showed v8.3.0 (Oct 29) marked Latest. The npm registry, read at 10:41 AM Mountain Time, shows 8.5.1 (Nov 28). npm is where a build gets it. Pin the version.
- STATED: the plug-in's closed event "does not indicate whether the user earned a reward". Only the reward event counts.
- Test ads need no live account. STATED test units: iPhone `ca-app-pub-3940256099942544/1712485313`, Android `ca-app-pub-3940256099942544/5224354917` ([Google, iPhone](https://developers.google.com/admob/ios/rewarded), [Google, Android](https://developers.google.com/admob/android/rewarded)).
- STATED: loaded "ads expire after an hour". A long run must reload.

What the network asks before it serves live ads:

- An account held by an adult, with country and payee fixed at sign-up (N14, N15).
- Account checks: "typically takes up to 24 hours, but in rare cases, can take up to 2 weeks" (N16).
- The app public in a supported store, then a review of 2 to 3 days (N17, N18).
- A developer website linked in the store listing, with an app-ads.txt file at its root (N19, N20). On Apple the site goes "in the marketing URL field" (N23).
- Payment: tax details from the first dollar, address check by posted PIN at $10, payout at $100 (N21, N22).

## 4. Rules for a rewarded ad

| Rule | Whose | The page's words |
|--|--|--|
| Only by the player's choice | [AdMob](https://support.google.com/admob/answer/7313578?hl=en) | "must only be served after a user affirmatively and unambiguously opts in" |
| Say the task and the reward first, every time | AdMob | "prior to each instance" |
| No money as a reward | AdMob | "Direct monetary items may not be offered as rewards" |
| Can be skipped or closed | AdMob | "it must be possible to skip or dismiss them" |
| The reward must be given | AdMob | "must deliver the promised reward(s)" |
| Ads fit the app's rating | [Google Play](https://support.google.com/googleplay/android-developer/answer/9857753?hl=en) | "must be appropriate for the content rating of your app" |
| Ads fit the app's rating | [Apple 2.5.18](https://developer.apple.com/app-store/review/guidelines/) | "Ads displayed in an app must be appropriate for the app’s age rating" |
| A reward for watching is allowed | Apple 3.2.2 | "(such as by completing a level or watching an ad)" |
| Chosen ads may run past 15 seconds | Google Play | "may persist more than 15 seconds" |
| Declare ads truthfully | [Google Play](https://support.google.com/googleplay/android-developer/answer/9859455?hl=en) | "can result in the suspension of your app" |
| Children need special ad code | [Google Play Families](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en) | "Families Self-Certified Ads SDKs" |

- Ad content: the build can cap what ads show (G, PG, T or MA). STATED: "Content rating filter settings specified through the SDK override any settings configured using the AdMob UI." ([Google](https://developers.google.com/admob/ios/targeting)). The default is UNKNOWN on the page read.
- Children: do not include under 13 in the Google target audience. Google also warns of ages 13 to 15: "this age group may be considered to include children in some locales" ([Google Play](https://support.google.com/googleplay/android-developer/answer/9867159?hl=en)), and it "may reject your app" if the listing looks made for young children.
- UNKNOWN: the longest a rewarded ad may run before it can be skipped. A Google page on this was seen in a search result but not opened.

## 5. Privacy and consent

| Place | What the rule asks | Source |
|--|--|--|
| EEA, UK, Switzerland | Consent before identifiers are used or personal ads shown, through a Google-certified tool. Google's own free form counts | [Google policy](https://www.google.com/about/company/user-consent-policy/), [AdMob](https://support.google.com/admob/answer/13554116?hl=en): "as of 16 January 2024, a certified CMP integrated with the TCF is required" |
| US states | A setting that limits Google to non-personal ads. No prompt | [AdMob](https://support.google.com/admob/answer/14125907?hl=en): "begin serving non-personalized ads only". The list of states is UNKNOWN |
| iPhone, everywhere | Apple's tracking prompt, only if the game tracks or reads the advertising identifier | [Apple](https://developer.apple.com/app-store/user-privacy-and-data-use/): "in order to track them or access their device’s advertising identifier" |
| Children | Special ad code and rules if children are in the audience | Section 4 |
| Both stores | A privacy policy link, and a truthful data form that covers the ad code | [Apple](https://developer.apple.com/app-store/app-privacy-details/), [Google Play](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en) |

Can every prompt wait until the player first presses the ad button?

- The consent form: yes. STATED: "After loading, the forms present immediately" ([Google](https://developers.google.com/admob/ios/privacy)), so the game chooses the moment by choosing when to load it. The cost: no ad can be made ready for that player before then (P06).
- The silent status check: Google says "You should request an update of the user's consent information at every app launch". That is a network call, not a prompt. The player sees nothing.
- Apple's tracking prompt: it need never appear. Google's own guide says "If you decide to include App Tracking Transparency (ATT) in your app" ([Google](https://developers.google.com/admob/ios/privacy/strategies)). Apple's page on tracking says a game may not reward a player for saying yes, and points to guideline 5.1.2(i) ([Apple](https://developer.apple.com/app-store/user-privacy-and-data-use/)).
- A Privacy choices row in Settings is needed where the consent tool asks for one (P05).

Can the game run with no tracking at all?

- With no ad code, yes. That is the showcase build.
- With the ad, the game can avoid tracking in Apple's sense: no tracking prompt, no advertising identifier. On Android the advertising ID needs a declared permission (P25), which the build can leave out. The US setting can be on for everyone (P10). A stricter flag turns off personal ads and outside ad vendors (P24).
- Even so, non-personal ads "do still use cookies or mobile ad identifiers for frequency capping and aggregated ad reporting" ([AdMob](https://support.google.com/admob/answer/7676680?hl=en)). Only limited ads use no local identifier (P08), and they earn less.
- The ad code always sends the IP address and diagnostics to Google when it asks for an ad (P17, P18). So the honest answer is: no tracking prompt, yes. No data leaving the phone, no.

Store forms the ad brings:

- Apple privacy label: must cover what "third-party partners" collect. Vampire Survivors' label says data "may be used to track you" (B16).
- Google Data safety: IP address, interactions, diagnostics, device identifiers (P18).
- Google Play listing: "Contains ads". Apple listing: "Contains Advertising".

## 6. Packs later

- Product kind: Apple calls it non-consumable, "purchased once and does not expire or decrease with use" ([Apple](https://developer.apple.com/help/app-store-connect/reference/in-app-purchase-types/)). Vampire Survivors sells packs this way.
- Restore: Apple requires a "restore mechanism" ([Apple](https://developer.apple.com/in-app-purchase/)). On Google the same is done with `queryPurchasesAsync` (K14).
- The store's payment system is required on both. Apple: "you must use in-app purchase". Google: "must use Google Play's billing system" ([Google Play](https://support.google.com/googleplay/android-developer/answer/9858738?hl=en)).
- A game with no server: the store remembers. Apple returns "A transaction for each non-consumable Apple In-App Purchase" ([Apple](https://developer.apple.com/documentation/storekit/transaction/currententitlements)). Google recommends a server but does not require one. On Google each purchase "must be done within three days" to acknowledge or it is refunded (K13). Behaviour with no network is UNKNOWN on the pages read.
- A known weak spot: a Vampire Survivors player could not restore packs on a new phone (B22). Purchases follow the store account.
- Commission now: about 15% on each store at this size (U5).
- Changed in the last year about paying outside the store: Google's new fees and wider billing choice from June 30, 2026 in the US, EEA and UK. In the US, Apple's fee on outside links is before the Supreme Court: "Granted Jun 30, 2026" and "Case pending" ([Oyez](https://www.oyez.org/cases/2026/25-1311), not a store page). Apple cut its small business rate to 12% for the China mainland store only (K05).
- Random items: both stores require the odds to be shown before purchase (K07, K12). In Brazil, declaring loot boxes sets the Apple rating to 18+ (K18).
- Usual plug-ins: [RevenueCat for Capacitor](https://github.com/RevenueCat/purchases-capacitor) (MEASURED: npm 15.0.0, Nov 26, 2026, 390,343 downloads last week; uses RevenueCat's service; price terms not read) and [cordova-plugin-purchase](https://github.com/j3k0/cordova-plugin-purchase) (MEASURED: npm 13.20.0, Oct 27, 2026; no outside service).

## 7. Age rating

- Apple: tiers are 4+, 9+, 13+, 16+, 18+. Advertising is a declared item, "Paid promotion of products or services within the app" ([Apple](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions)). It adds the words Contains Advertising. Both baseline games are 13+ and the listed reason is violence.
- Google: "Ads and their associated offers" "must be appropriate for your app's content rating" ([Google Play](https://support.google.com/googleplay/android-developer/answer/9859655?hl=en)). Whether ads or purchases move the rating itself is UNKNOWN. Vampire Survivors is Teen and Survivor.io is Everyone 10+, both with "Contains ads".
- So the ad adds a label on each store. The pages do not show it raising the age tier.

## 8. New in the last twelve months, and coming dates

| Date | What | Source |
|--|--|--|
| Jan 31, 2026 | Apple's new age rating system applies to all apps | [Apple](https://developer.apple.com/news/upcoming-requirements/?id=07242025a) |
| Mar 15, 2026 | Apple small business rate 12% in China mainland only | Apple news feed, K05 |
| May 6, Jun 4, Jul 1, 2026 | Age rules for new Apple accounts in Utah, Texas, Louisiana | P21, P22 |
| Jun 30, 2026 | Google Play fee 10% on the first $1M plus 5% billing fee, in the US, EEA and UK | K09, K10 |
| Oct 16, 2026 | Apple review guidelines updated | [Apple](https://developer.apple.com/app-store/review/guidelines/) |
| Nov 30, 2026 | Capacitor 9.0.0 released | MEASURED on npm, N06 |
| Jan 12, 2027 | Apple: two new age form questions due "for all apps by January 12, 2027" | [Apple release notes](https://developer.apple.com/help/app-store-connect/release-notes) |
| Aug 31, 2027 | Google billing code version 8 retired for new apps and updates | K15 |
| Pending | US Supreme Court, Apple v. Epic, on outside payment links | K08 |

## 9. PROPOSAL: the extra-try rule in full

For each point: what the others do, what the store says, then my reason.

- When it is offered. At death, on the same FALLEN prompt, to any rider, whether or not the Revive is owned. Others: all five games offer it at death. Store: allowed, "watching an ad" (Apple 3.2.2). Reason: one place, one moment, already built.
- How often. Once a run. Others: Vampire Survivors "once"; Survivor.io main chapters "once"; Archero "once per run". Reason: it is the common limit and it keeps the ad from becoming the way to win. No daily limit is needed.
- How much health. 50%, with the same 2.0 s of safety and the same boss rest as the Revive. Others: Vampire Survivors "half health" (press); Survivor.io "50%" (player). MEASURED in the plan: `revive_health` 0.50. Reason: one rise rule, one set of numbers, one code path. That also avoids the frozen counter fault in section 2.
- How it sits beside the Revive. The owned Revive goes first. The ad is offered on a later death in the same run, or on the first death for a rider who owns no Revive. The prompt never shows more than one way to rise plus Fall. Others: Survivor.io shows ad and paid choices together. Reason: nobody watches an ad they did not need, and the prompt keeps the two-button shape the screens already have. A Revive owner can rise twice a run at most; other riders once.
- What the button says. `Watch an ad: rise with 50% health`. Store: AdMob asks for "clear, accurate and conspicuous disclosure" of the task and the reward "prior to each instance". Reason: the rule fixes the words.
- No ad ready, or no network. The button is not shown. In its place one plain line: `No ad is ready right now.` The prompt checks again while it is open and shows the button if an ad arrives. Others: grey or dead buttons with no message, which players hate (section 2). Reason: never a button that does nothing.
- Ad closed early or failed to play. No reward. The player is back on the prompt, the try is not spent, and the button is offered again if an ad is ready. Store: closing must be possible and "must not impede" normal use. Reason: the plug-in's closed event says nothing about the reward (N03).
- When the reward is given. Only on the network's reward signal. The game writes the try as spent to the run save first, then the knight rises. Store: "must deliver the promised reward(s)". Reason: a crash after the ad cannot lose the try, and quitting cannot win a second one.
- How the save remembers it. One true or false value in the run save, beside the Revive charges, saved at the same checkpoint as the revive choice. It resets with each new run. Nothing is kept across runs.
- During the ad. The run is frozen and the game's sound is paused, then restored. Test sound on iPhone after every ad and after every plug-in update (N05).
- Deeds. An ad try counts as a revive for the Unbroken Oath. Reason: the deed is about never falling. This is Brandon's call.
- Balance. As settled in the Planner's proposal: tune as if the ad did not exist.
- Nothing else. No ad for gold in the first store release, though Vampire Survivors has one. No other ad kind, ever. Reason: Google's 15 second rule and Better Ads rule both exempt only ads the player chose.
- Ad content. Cap ads in the build at the game's own rating or lower, never MA.
- Privacy setup. No Apple tracking prompt. No advertising ID on Android. The US non-personal setting on for everyone. Google's own consent form for Europe, the UK and Switzerland, shown when the player first presses the ad button. A Privacy choices row and a Privacy policy row in Settings. Target audience 13 and up. Others: Vampire Survivors accepts a tracking label. Reason: the only ad is one the player asks for, so the game should ask for the least it lawfully can. The cost is lower income and a slower first ad in Europe.

## 10. PROPOSAL: what the showcase build does now so the ad later touches one place

- One small part of the code, call it the extra try, answers two questions: is an extra try on offer, and did the player earn it. In the showcase it always answers no. Nothing else in the game knows about ads.
- The death rule reads "open the prompt if any way to rise is on offer", not "if the Revive is owned".
- The prompt takes its rise button from that answer, so the ad button is a second label for the same slot, not a new screen.
- The rise itself takes a source (Revive or extra try) and runs the same steps for both.
- The run save has the extra-try value from day one, so the save shape does not change later.
- One sound gate that any full-screen interruption can call to pause and restore sound.
- Settings keeps room for three rows that the showcase does not show: Privacy policy, Privacy choices, Restore purchases.
- Real-money packs get their own name in the save, apart from gold purchases. MEASURED: the plan already uses "purchases" for things bought with gold. Pack ownership should come from the store, not from the export code.
- The showcase and the film carry no ad, no ad code, no price and no ad label.

## What Brandon must do himself

- Decide own name or company before any ad account is opened. The ad account's country cannot be changed later.
- Confirm he is 18 or older.
- Get a website address he controls, for the app-ads.txt file and the privacy policy.
- Open the AdMob account well before the store release, with payee name, postal address and tax details. Wait for the posted PIN.
- Enrol in Apple's Small Business Program before packs go on sale.
- Fill in the store forms truthfully at store release: Contains ads, Data safety, Apple privacy label, both age forms, target audience 13 and up.
- Look at Vampire Survivors on a phone and note the three unknowns in U12, if he wants them.

## What the showcase build must do now

- Build the extra try as one part that answers no (section 10).
- Open the revive prompt on "any way to rise", and let the rise take a source.
- Put the extra-try value in the run save.
- Add the sound gate.
- Keep room in Settings for the three rows.
- Keep real-money packs apart from gold purchases in the save.
- Ship no ad, no ad code, no price.

## What the store build adds later

- The ad plug-in, pinned to one version, with test ads first.
- The live ad unit, the app-ads.txt file and the developer website link in both listings.
- Google's consent form for Europe, the UK and Switzerland, and the Privacy choices row.
- The privacy policy page and its row in Settings.
- The ad content cap and the no-tracking settings.
- The button text, the no-ad line and the closed-early path, tested on real phones with the network off, with an ad blocker on, and after an ad on iPhone for sound.
- A plan for the first days when live ads may not serve.
- Later still, for packs: the purchase plug-in, non-consumable products, Restore purchases, and yearly billing code updates.

## Questions only Brandon can answer

- Should a rider who does not own the Revive be offered the ad try? I propose yes.
- Is Revive first, then the ad, right? It means a Revive owner can rise twice in a run.
- Does an ad try break the Unbroken Oath? I propose yes.
- Should there also be an ad for extra gold after a run, as Vampire Survivors has? I propose not in the first store release.
- Should the game make an ad ready when a run starts, which tells Google about every player, or only when the button is pressed, which is slower and fails more often?
- Is the lower income of a setup with no tracking acceptable?
- Is he content with the labels Contains ads and Contains Advertising on the listings?
- How strict should the ad content cap be?
- Own name or company, which country, and which website address?
