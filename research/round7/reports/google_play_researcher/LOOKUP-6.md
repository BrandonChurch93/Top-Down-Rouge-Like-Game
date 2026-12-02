# Lookup 6: screenshot orientation, what the baselines show, "monetize", and installing a test build

Written by google_play_researcher on Tuesday, December 1, 2026. Pages opened fresh between 1:06 PM and 1:13 PM Mountain Time (sandbox clock). Every page below was read Dec 1, 2026. The saved page texts and the two picture sheets are in `pages6/`.

Labels: STATED (the named page says it), MEASURED (I measured it, and I say on what), UNKNOWN (looked for, not found).

## Short answers

- A. The sentence stands inside the Foldables item only. The phone item on the same page says the opposite kind of thing: portrait, landscape, "or both". A Google blog post of Nov 18, 2026 does stretch "primary supported orientation" to the phone pictures of games. No Google page says what "primary supported orientation" means for a game that plays both ways. UNKNOWN.
- B. Survivor.io shows 20 pictures, all upright. Vampire Survivors shows 23 pictures: 5 upright and 18 sideways. The page does not label which pictures are the phone set, so that part is UNKNOWN; sizes are given below.
- C. Two Google pages point in different directions. For the full address, one Help page names only "paid apps or in-app purchases". For the trader declaration, the trader page names "ad-sponsored apps" as an example of being paid. No Google page settles the case of a free game with one optional rewarded ad. UNKNOWN for the address sentence.

- D. Today, in the United States, the rule does not bind at all: it is live only in Brazil, Indonesia, Singapore and Thailand, and only for installs from seven named stores. So both ways work today. Installing with adb is exempt by Google's own words, with no end date given. Opening a downloaded APK file is free "yet"; the worldwide rollout starts in January 2027 and reaches "all installation sources" over several months, with March 1, 2027 the latest date Google names. The exact date for United States phones is UNKNOWN.

## A. "Screenshots should match your game's primary supported orientation."

### Where it stands

- STATED by [Add preview assets to showcase your app (Play Console Help)](https://support.google.com/googleplay/android-developer/answer/9866151?hl=en). The page has a section named "Screenshots". Inside it is a list of device types under the line "To upload screenshots for different device types, under Graphics scroll to your device-specific section:". The sentence is in the item named "Foldables", in the fourth line under it, the one for games:
  "For games, include at least one unfolded wide inner screen screenshot in 4:3 (landscape) or 3:4 (portrait) and at least one folded outer screen screenshot in 16:10 (landscape) or 10:16 (portrait), between 960 px and 3,840 px. Screenshots should match your game's primary supported orientation."
- The sentence is not under the headings "Content guidelines", "Requirements" or "Highly recommended" of the Screenshots section. It sits in the upload list, before those headings.

### Which pictures it governs

- Foldable set: yes. STATED, same page, as quoted above. The word is "should".
- Phone set, on the Help page: the sentence is not there. STATED, same page, item "Phones": "Include 9:16 portrait screenshots, 16:9 landscape screenshots, or both to show how your app adapts across orientations." This line says "your app" and makes no separate rule for games.
- Tablet and Chromebook sets, on the Help page: the sentence is not there. STATED, same page, item "Large screens": "Use a 16:9 aspect ratio for landscape and a 9:16 aspect ratio for portrait".
- Featuring rule for games, same page, under "Highly recommended": "For games you must provide at least three 16:9 landscape screenshots (minimum 1920x1080px) or three 9:16 portrait screenshots (minimum 1080x1920px)." It says "or", and names no primary orientation.

### A second Google page says more than the Help page

- STATED by [Elevating games: New large screens and foldables quality standards on Google Play (Android Developers Blog, 18 Nov 2026)](https://developer.android.com/blog/posts/elevating-game-quality-foldables-large-screens-google-play), under the heading "Publishing foldable screenshots on Play Store listings":
  - "Beginning in April 2027, you will be required to provide at least 3 foldable screenshots, in addition to the standard 1 phone screenshot, in your games primary orientation."
  - "Standard phones: Games must continue to provide screenshots of their primary supported orientation, for an aspect ratio of 16:9 (landscape) or 9:16 (portrait)."
  - For foldables with a 4:3 inner display: "Screenshots should be in your game's primary supported orientation."
- So the two pages disagree on the phone set. The Help page says "or both" for phones. The blog says games "must continue to provide screenshots of their primary supported orientation" for standard phones. Neither page names the tablet sets in this rule.

### What "primary supported orientation" means for a game that plays both ways

- UNKNOWN. I looked for a definition in the Help page above, the blog above, and these four pages. None defines it and none speaks of a game that supports both.
  - [Large screen quality guidelines for games (Android Developers)](https://developer.android.com/games/large-screen/build-large-screen-games) defines a nearby term only: "Layout orientation: the orientation the game uses to lay out its UI and position the camera."
  - [Tier 3: Large screen ready (Android Developers)](https://developer.android.com/games/large-screen/tier-3) speaks of games that support landscape, games that support portrait, "landscape-only games" and "portrait-only games". It does not use the word primary.
  - [Support large screen resizability (Android Developers)](https://developer.android.com/games/develop/multiplatform/support-large-screen-resizability) uses the word once, for Google Play Games on PC, without defining it: "You need to support at least 16:9 aspect ratio if your primary orientation is landscape and 9:16 aspect ratio if your game is portrait mode."
  - [Capture app screenshots for Google Play (Android Developers)](https://developer.android.com/google/play/requirements/screenshots-android-cli) does not use the phrase.

### May one set mix upright and sideways pictures

- Phone set: STATED yes, by the Help page, in the words "or both" quoted above. The blog sentence for games pulls the other way (see above).
- STATED by [Best practices for your store listing (Play Console Help)](https://support.google.com/googleplay/android-developer/answer/13393723?hl=en), under "Screenshots": "Reach a broader potential user base by including screenshots on all of the supported device platforms, in multiple orientations." This does not say whether "multiple orientations" means inside one set.
- STATED by [Capture app screenshots for Google Play (Android Developers)](https://developer.android.com/google/play/requirements/screenshots-android-cli): its table gives the Phone section as "Portrait or landscape" and the Tablet section as "Landscape or portrait", and its phone example saves one portrait and one landscape picture into the same phone folder.
- Foldable set for games: UNKNOWN. No page says a game may mix. The Help page allows, as an option, "up to 5 additional foldable screenshots using 4:3, 3:4, 16:10, 10:16, 1:1, 16:9, or 9:16 aspect ratios", and then the "should match" sentence applies.
- Tablet sets: UNKNOWN. No page says either way.

## B. What the two baselines show on Google Play today

How I measured (MEASURED, all of B):

- I opened each listing page fresh and read the page's own code. I counted the pictures the page marks as "Screenshot image", in the order the page lists them.
- For each picture I took the size the page's own data gives, then downloaded the picture at reduced size (longest side 256 px) and read its width and height. The two agreed for all 43 pictures.
- I put the small pictures on two sheets and looked at them: `pages6/vs_sheet.jpg` and `pages6/sio_sheet.jpg`.
- Limit: the web page gives one flat row of pictures with no label saying "phone" or "tablet". The page has two buttons, "Phone" and "Tablet", with Phone pressed. There is no browser on this computer, so I could not press Tablet. Asking as a phone, a tablet and a Chromebook returned the same row each time. So which pictures are the phone set is UNKNOWN from here. I give the sizes; the reader can see which shapes are phone shapes.

### Survivor.io

Page: [Survivor.io on Google Play](https://play.google.com/store/apps/details?id=com.dxx.firenow&hl=en_US&gl=US)

| Place in the row | Count | Size (wide by high) | Shape | Upright or sideways |
|---|---|---|---|---|
| 1 | 1 | 720 by 1280 | 9:16 | upright |
| 2 to 8 | 7 | 1242 by 2208 | 9:16 | upright |
| 9 to 14 | 6 | 2048 by 2732 | 3:4 | upright |
| 15 to 20 | 6 | 2048 by 2732 | 3:4 | upright (the same six pictures again) |

- Total: 20 pictures shown, 14 different. Upright: 20. Sideways: 0.
- The 9:16 pictures are a phone shape. The 3:4 pictures are a tablet shape, shown twice. My reading, not stated by the page: phone set of 8, then the same 6 pictures in two tablet sets.

### Vampire Survivors

Page: [Vampire Survivors on Google Play](https://play.google.com/store/apps/details?id=com.poncle.vampiresurvivors&hl=en_US&gl=US)

| Place in the row | Count | Size (wide by high) | Shape | Upright or sideways | What they are |
|---|---|---|---|---|---|
| 1 to 5 | 5 | 1080 by 1920 | 9:16 | upright | game pictures with big captions |
| 6 to 10 | 5 | 2304 by 1440 (two are 2304 by 1437) | 16:10 | sideways | the same five scenes and captions, redone sideways |
| 11 to 15 | 5 | same as 6 to 10 | 16:10 | sideways | the same five pictures again |
| 16 to 23 | 8 | 1920 by 1080 | 16:9 | sideways | plain game pictures, no captions |

- Total: 23 pictures shown, 18 different. Upright: 5. Sideways: 18 (13 different).
- So this listing carries both upright and sideways pictures. Each run of same-size pictures is all one way; I saw no run that mixes.
- STATED by the Help page in part A: "You can add up to 8 screenshots for each supported device type." The 5 upright and the 8 sideways 16:9 pictures make 13, so they cannot be one set. Which of the two is the phone set is UNKNOWN from here. The 16:10 pictures are a tablet shape, shown twice.

## C. Does a free game with only an optional rewarded ad count as "monetizing"

### The address sentence

- STATED by [Required information to create a Play Console developer account (Play Console Help)](https://support.google.com/googleplay/android-developer/answer/13628312?hl=en), in the part on personal accounts: "If you monetize on Google Play, Google displays your full address." The page does not say what "monetize" covers. The same page uses the word twice more, both about selling: "To monetize apps on Google Play, you must create a merchant account." and "Developers who monetize on Google Play using the Google Play billing system must verify their payment method".
- STATED by [View and manage your developer account information (Play Console Help)](https://support.google.com/googleplay/android-developer/answer/13634081?hl=en), under "Legal address": "To comply with consumer protection laws, merchant accounts (developer accounts with apps that monetize via paid apps or in-app purchases) must show their full address on Google Play." This names paid apps and in-app purchases. It does not name ads.
- UNKNOWN: no Google page says in plain words that an account whose only income is ads does or does not get its full address shown under this sentence.
- Not Google's word, what developers report. On Google's own help forum, volunteer experts (marked "Not a Google employee") give both answers:
  - [Forum thread, Oct 2, 2026: free app with ads only](https://support.google.com/googleplay/android-developer/thread/471006867/): "It should only show the full address and details if your app is paid or if you have in-app purchases or subscriptions. However, it would also show when you answered Yes to the question asking if you plan to monetize the app".
  - [Forum thread, Jan 27, 2025: clarification when making a developer account](https://support.google.com/googleplay/android-developer/thread/320905941/clarification-when-making-a-developer-account?hl=en): "Please note that Advertising will be counted as monetisation too".

### The trader declaration

- STATED by [Trader status declaration (Play Console Help)](https://support.google.com/googleplay/android-developer/answer/17594752?hl=en), under "How to determine if you're a trader": "Profit-seeking motive: you receive or intend to receive remuneration for your apps (for example, paid apps, in-app purchases, ad-sponsored apps) on a regular or commercial basis." So Google names ad-sponsored apps as an example of being paid.
- The same page limits this. It calls the list a "non-exhaustive list of criteria" that "you may consider", and says: "Google cannot evaluate your business activities or provide legal determinations of your trader status." It also says: "If you are acting outside of these purposes (such as a personal hobby or other non-commercial activity), you are unlikely to be a trader."
- STATED, same page, the way out for a seller outside Europe: "If you don't distribute apps in the European Economic Area or the United Kingdom, you can declare as a non-trader."
- STATED, same page, what a personal trader shows: "If you use a personal developer account, you must provide a contact phone number to be displayed on Google Play. Be aware that your address will also be publicly displayed." And, in the list headed "Starting March 1, 2027, users everywhere will see:": "Your contact details will be shown. Notably, if you have an individual account and are a trader, a phone number and address will now be displayed."
- UNKNOWN: no Google page says whether one optional rewarded ad in a free game, with no purchase, is "on a regular or commercial basis". The page leaves that judgment to the developer.

### What this changes in my earlier findings

- In FINDINGS.md I wrote that a game with ads is a trader. I corrected that wording at 1:13 PM Mountain Time in four places in FINDINGS.md and in row A17 of claims.tsv. Nothing else in those two files changed. The page's own words are softer: ad-sponsored apps are an example in a list the developer "may consider". The correct statement is: Google lists ad income as a sign of being a trader; the developer decides and is responsible.
- The address can become public by two separate roads: the "monetize" sentence (paid apps or in-app purchases are named; ads are not named) and the trader declaration (ads are named as an example; address and phone shown for a personal trader, worldwide from March 1, 2027).

## D. Developer verification: can Brandon put his own test build on his own phone

The case asked: a phone in the United States; an APK he built himself; signed with his own test key; package name registered nowhere; no developer account of any kind.

### Where and since when the rule binds

- STATED by [Android developer verification (Android Developers guide, last updated 2026-11-30)](https://developer.android.com/developer-verification/guides), under "Where changes are in effect": "Starting September 30, 2026, these new developer verification protections go live for users in Brazil, Indonesia, Singapore, and Thailand." And: "To support the introduction of the developer verification in these four countries, the system verifies app installations from the following app stores:" followed by seven stores, Google Play among them. And: "Following this initial phase with our partners, we will expand these protections globally for all apps on certified Android devices in 2027."
- The United States is not one of the four countries. So today, Dec 1, 2026, the rule does not bind on a United States phone, by either way of installing.
- STATED by [Expanding Android developer verification in 2027 (Android Developers Blog, 19 Nov 2026)](https://developer.android.com/blog/posts/android-developer-verification-2027): "Our global rollout will begin in January 2027 in partnership with seven app distributors (Google Play, Galaxy Store, Honor, Oppo, Xiaomi, Transsion, and Vivo). User protections will continue to gradually expand to all countries to cover all installation sources on certified Android devices over several months."
- STATED by [Resources for app distributors (Android Developers guide, last updated 2026-11-19)](https://developer.android.com/developer-verification/guides/distributor-resources), under "Timeline": "User protections will continue to gradually expand to all countries to cover all installation sources on certified Android devices, and will be in effect for other stores by March 2027." Further down: "Android developer verification user protections will be in effect on March 1, 2027."
- UNKNOWN: the day the rule starts to bind on United States phones for an APK file opened directly. No page gives a date by country. The pages give a window: from January 2027, "over several months", with March 1, 2027 named as the date it is in effect for other stores.
- Which phones: STATED by [Frequently asked questions (Android developer verification)](https://developer.android.com/developer-verification/guides/faq): "It will apply to all certified Android devices running Android 8 (API level 26) or higher. These updates are delivered through Google Play services". An ordinary phone bought in a shop with Google Play on it is the kind meant; I did not check Brandon's phone model.
- One page I could not open, again: the Android Developer Console Help page "Android developer verification timeline" (`support.google.com/android-developer-console/answer/16650243`). It failed to load twice today. I used nothing from it.

### (1) From a computer with adb install

- Today: allowed. The rule does not bind in the United States (above).
- After the rule arrives: still allowed. Installing by adb is exempt. STATED four times:
  - [Frequently asked questions (Android developer verification)](https://developer.android.com/developer-verification/guides/faq): "Will Android Debug Bridge (ADB) install work without registration?" Answer: "As a developer, you are free to install apps without verification with ADB. This is designed to support developers' need to develop, test apps that are not intended or not yet ready to distribute to the wider consumer population." (Last updated September 3, 2025.)
  - Same page: "If I want to modify or hack some apk and install it on my own device, do I have to verify?" Answer: "Apps installed using ADB won't require verification." (Last updated September 11, 2025.)
  - Same page: "Are ADB installs impacted by the 24-hour waiting period for advanced flow?" Answer: "No, there are no changes to how ADB works. You will be able to install applications using ADB as usual. The waiting period does not apply to ADB installs." (Last updated March 23, 2026.)
  - [Understanding Android developer verification (Android Developer Console Help)](https://support.google.com/android-developer-console/answer/16561738?hl=en): "Developers and power users can still use Android Debug Bridge (ADB) to build, test, and install modified or unverified apps on their own devices, which remains the standard method for development work."
- The guide page says the same in its table of choices: "ADB workflow and experience stays the same."
- The pages do not use the words "test key" or "debug key". Their words are wider: apps installed with adb "won't require verification". So the key and the unregistered package name do not matter for adb. No end date for this exemption is given on any page I read.
- What adb itself needs, STATED by [Android Debug Bridge (adb) (Android Developers)](https://developer.android.com/tools/adb), under "Enable adb debugging on your device": "To use adb with a device connected over USB, you must enable USB debugging in the device system settings, under Developer options." This is an older rule and has nothing to do with verification. The command on that page is "adb install path_to_apk".

### (2) Downloading the APK file to the phone and opening it

- Today: allowed, as far as developer verification goes. STATED by the [Frequently asked questions](https://developer.android.com/developer-verification/guides/faq) page: "The September 30, 2026 deadline only applies to the specific participating stores. If you distribute your app through other stores, or if users sideload your app directly, these new verification requirements won't apply to your app yet." (Last updated July 15, 2026.) And that is in the four countries; the United States is not among them at all.
- The older Android step still applies. STATED by [Publish your app (Android Developers)](https://developer.android.com/studio/publish), under "User opt-in for unknown apps and sources": "Android blocks such installs until the user opts into allowing the installation of apps from other sources." On Android 8.0 and higher, "users must navigate to the Install unknown apps system settings screen to enable app installations from a particular source."
- After the rule arrives in the United States (date UNKNOWN, see above): an unregistered app opened as a file will be blocked unless the phone has the advanced flow switched on. STATED by [Learn about Android developer verification (Android Help)](https://support.google.com/android/answer/17065026?hl=en): "If you try to install an app from an unverified developer, you'll get a notification and you won't be able to install the app. However, you can choose to bypass this block by completing a one-time advanced flow in your settings."
- The advanced flow has a wait. STATED by the Frequently asked questions page: "There is a one-time, one-day wait", and afterwards the user may allow such apps "for 7 days or indefinitely". Also: "Unregistered apps can only be installed or updated when the advanced flow is enabled or by using ADB so if the advanced flow is disabled updates to unregistered apps will fail."
- A third road exists but it is an account, so it is outside the case asked. STATED by the Frequently asked questions page: "we offer a limited distribution account", which "lets you share apps with up to 50 specific devices for testing and personal use at no cost and without ID verification." (Last updated November 30, 2026.)

### What this means for the test build

- Today and for the rest of 2026, both ways work on a United States phone without any account.
- adb is the way that Google says stays open after the rule spreads. It needs a computer, a cable or the same network, and USB debugging switched on.
- Opening an APK file is the way that will change, some time between January 2027 and about March 1, 2027 for the United States (exact day UNKNOWN). If Brandon wants that way to keep working without an account, the advanced flow must be switched on in the phone one day ahead.
- PROPOSAL: plan on adb as the standing way to put test builds on Brandon's phone, because it is the only way all of Google's pages call unchanged; keep the APK file way as a convenience that works today. Reason: the store's own pages, quoted above.
