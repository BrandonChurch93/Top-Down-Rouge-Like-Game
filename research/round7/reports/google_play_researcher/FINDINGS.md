# Google Play: the road for Dusk Knight

Written by google_play_researcher on Tuesday, December 1, 2026, between 10:30 AM and 10:46 AM Mountain Time (sandbox clock).

How to read this file:

- Every fact is STATED from a Google page opened today (read Dec 1, 2026), unless it is marked UNKNOWN, MEASURED or PROPOSAL.
- The code in brackets, for example (A09), is the row in `claims.tsv` that holds the link and the page's own words.
- MEASURED: every quotation in `claims.tsv` (142 of its 144 rows carry one; two UNKNOWN rows have none) and all 140 quoted strings in this file were checked by a script against the saved text of the pages (exact match after removing bold marks and line breaks). None failed. The saved pages are in `pages/`; the check scripts are in `work/`.
- "H/" below stands for `https://support.google.com/googleplay/android-developer/answer/`.
- Two pages would not open and were not used: the Android Developer Console timeline page (`support.google.com/android-developer-console/answer/16650243`) and the web view edge to edge guide (`developer.android.com/develop/ui/views/layout/webapps/webview-edge-to-edge`).

## 1. The ugly parts first

### 1.1 What can stop or delay the release

| # | What | Google's words | Cost in time |
|--|--|--|--|
| 1 | A new personal account cannot publish until 12 people have tested for 14 days in a row. (A09, A10, A30) | "must run a closed test for their app with a minimum of 12 testers who have been opted in continuously for at least 14 days" ([H/14151465](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en)) | 14 days, plus the time to find 12 people with Android phones |
| 2 | Then production access is asked for and reviewed. (A11, A12) | "Review usually takes seven days or less, but can occasionally take longer." Refused for "fewer than 12 opted-in testers or insufficient tester engagement during the testing period" (same page) | About 7 days more; a refusal restarts the test |
| 3 | The closed test cannot start until the whole app setup is done. (A30, D04) | "You can start a closed test after completing your app setup." | Listing, privacy policy, rating, Data safety and the other forms come before day 1 |
| 4 | An organization account needs a D-U-N-S number first. (A06) | "This process can take up to 30 days. You can't create an organization developer account without a valid D-U-N-S number." ([H/13628312](https://support.google.com/googleplay/android-developer/answer/13628312?hl=en)) | Up to 30 days, after the company exists |
| 5 | The account type cannot be changed afterwards. (A25, A23, A33) | "This selection determines the verifications you're required to complete, and cannot be changed later." ([H/14177239](https://support.google.com/googleplay/android-developer/answer/14177239?hl=en)) | A wrong choice means a second account |
| 6 | Reviews on a new account can be slow. (T04) | "review times of up to seven days or longer in exceptional cases" ([H/9859751](https://support.google.com/googleplay/android-developer/answer/9859751?hl=en)) | About a week for each first review |
| 7 | A personal account must prove a real Android phone. (A15) | "verify that they have access to a real Android mobile device using the Play Console mobile app" ([H/14316361](https://support.google.com/googleplay/android-developer/answer/14316361?hl=en)) | Brandon needs an Android phone running Android 10 or newer |

My own sum for a personal account, counted from a finished store build: setup, then 14 days, then about 7 days, then the first production review of up to 7 days. That is about four to five weeks if nothing is refused. Google gives no total itself.

### 1.2 What is new in the last twelve months, and coming dates

| Date | What changes | Source |
|--|--|--|
| Now (since Aug 31, 2026) | A new app must target Android 16 (API level 36). This switches on edge to edge drawing and the new Back gesture, with no opt out for edge to edge. (B07, B12, B13) | [H/11926878](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en), [Android 16 changes](https://developer.android.com/about/versions/16/behavior-changes-16) |
| Now (new accounts) | Trader status must be declared at account creation. Google lists income from ads as one sign of being a trader; the developer decides and answers for it (corrected 1:13 PM Mountain Time, see LOOKUP-6.md part C). If a personal account declares trader, the phone number and address are then shown in public. (A16, A17, A18) | [H/17594752](https://support.google.com/googleplay/android-developer/answer/17594752?hl=en) |
| January 2027 | Android developer verification starts its worldwide roll out. Play developers are registered through the Console. (A21, A22, A32) | [Android Developers Blog, Nov 19, 2026](https://developer.android.com/blog/posts/android-developer-verification-2027) |
| February 1, 2027 | Updates that do not support 16 KB memory pages are refused (only matters if the build holds native code). (B09, B10) | [16 KB page sizes](https://developer.android.com/guide/practices/page-sizes) |
| February 1, 2027 | Existing accounts must have declared trader status. (A16) | H/17594752 |
| March 1, 2027 | Trader contact details are shown to users everywhere. (A19) | H/17594752 |
| April 2027 | Games must upload at least 3 foldable screenshots when publishing or updating the listing. (L06, L17) | [Android Developers Blog, Nov 18, 2026](https://developer.android.com/blog/posts/elevating-game-quality-foldables-large-screens-google-play) |
| August 2027 | Games must meet "Tier 3 (Ready)" of the large screen and foldables guidelines to publish or update. (B16 to B19, B23, B24) | Same blog post; [Tier 3 guide](https://developer.android.com/games/large-screen/tier-3) |
| August 2027 | New and updated apps must target Android 17 (API level 37). (B08) | [Android Developers Blog, Nov 18, 2026](https://developer.android.com/blog/posts/google-play-adaptive-quality-standards) |
| September 30, 2027 | The new fee table reaches the rest of the world. (M07) | [H/16954621](https://support.google.com/googleplay/android-developer/answer/16954621?hl=en) |

The August 2027 large screen rule is the one with real build cost. Tier 3 asks that:

- A landscape only game also rotates to portrait on an unfolded foldable. "For landscape-only games, support rotating to portrait on unfolded foldable inner screens" (B17).
- The game fills square and near square screens (1:1, 10:9, 4:3) and 16:10 without black bars added by the system (B17, B18).
- A fold, a rotation or a window resize does not restart the run or shift the touch targets: "without crashes, ANRs, level restarts, visual artifacts, or touch mapping offsets" (B19).
- The game works in a 50/50 split screen (B24).

Dusk Knight already has portrait, landscape and a 4:3 layout. That is an advantage. What is missing is a square layout and a live resize in the middle of a run.

### 1.3 What costs money

- 25 US dollars once for the account. "There is a US$25 one-time registration fee" (A01). Prepaid cards are refused (A02).
- An Android phone for the device check, if Brandon does not own one (A15).
- A company, if Brandon chooses an organization account. The D-U-N-S number itself is "a completely free process" (A07). The cost of forming a company is outside Google's pages.
- Later, on anything sold: in the US today the first 1 million dollars a year is charged "10% + 5% billing fee" when Google Play Billing is used (M07). The showcase build and a free release pay nothing here.
- The fee is lost if the account sits unused: an account "created more than a year ago" that "has never submitted an app for review" is closed, "and the registration fee will not be refunded" (A20).

### 1.4 What is uncertain

- UNKNOWN: no page says in so many words that an organization account is free of the 12 tester rule. Every statement of the rule names personal accounts only, and the get started page lists the step as "(Personal accounts only)" (A14). Looked in H/14151465, H/6112435 and H/9845334.
- Two Google pages disagree on Google Play Games on PC. The app creation page says "If your game is free, it appears on both Google Play and Google Play Games on PC by default" (L09). The PC guide says "ensure that you opt in ... otherwise, your submission will fail" (L10). Check the Console setting on day one.
- Two Google pages disagree on size. Console help says the base module limit is 500MB (B02). The developer guide says "a compressed download size restriction of 200 MB for apps published with app bundles" (B03). Staying under 200MB satisfies both.
- UNKNOWN: the target API help pages do not yet list the API 37 date. It comes only from the November 18, 2026 blog post (B08, B22).
- UNKNOWN: the exact content rating questions. They are shown only inside the Console (D09).
- UNKNOWN: the memory limits that Android 17 enforces, in numbers. The release post says only that the system "will enforce strict app memory limits based on a device's total RAM, abruptly terminating offending processes" (B20). This matters for a web view game with 300 enemies on cheap phones.
- UNKNOWN: whether Google charges anything on ad income. The fee pages speak only of sales of digital goods and none mentions ads (M07).
- The games exception to the large screen orientation rule is named two ways: by the manifest flag (B14) and by the Play category (B15). Set both.
- US rules on billing are under a court order and still moving (M08).

## 2. The account

### Personal against organization

| | Personal | Organization |
|--|--|--|
| Who it is for, in Google's words (A08) | "student, hobbyist, or amateur developer" | "commercial, industrial, professional, or governmental activities" |
| Can earn money | Yes | Yes |
| Needs | Legal name, legal address, contact email and phone, developer email, ID check, device check | D-U-N-S number, organization name, address, phone and website, a contact person, an official document, website check (A06, A24) |
| Shown in public (A04, A29) | "your legal name, your country (based on your legal address), and your developer email address"; "If you monetize on Google Play, Google displays your full address." | "your legal name, D-U-N-S number, legal address, developer email address, and developer phone number" |
| As a trader (A18) | "you must provide a contact phone number to be displayed on Google Play. Be aware that your address will also be publicly displayed." | Company details are shown |
| 12 testers for 14 days | Yes (A09) | Not stated for this type (A14) |
| Device check | Yes (A15) | Not stated for this type |
| Can be changed later | No (A25) | No (A25) |

- The public developer name "can be different from your legal name" and can be changed, but the legal name is still shown (A05).
- Google may ask for "a valid government ID and a credit card, both issued under your legal name"; if they fail, "Google does not refund your registration fee" (A03).
- The holder must be "at least 18 years of age" (A26).

What competitors do: both baseline games publish as companies. The Vampire Survivors listing shows "PONCLE LIMITED" (C01). The Survivor.io listing shows "HABBY PTE. LTD." (C03).

PROPOSAL: open an organization account if Brandon is willing to form a company first. Reasons, in order: (1) the store lists income from ads as a sign of being a trader (the developer decides; see LOOKUP-6.md part C), and a personal trader's home address and phone become public worldwide from March 1, 2027; (2) both baselines publish as companies; (3) the 12 tester rule is written only for personal accounts; (4) the type cannot be changed later. The price is the company itself and up to 30 days for the D-U-N-S number. If Brandon will not form a company, a personal account works, with the home address public and the four to five week test road.

### The closed test of 12 (personal accounts)

- The rule: 12 testers, opted in on the day of applying and "continuously for the preceding 14 days" (A30).
- Until then Production and Pre-registration "remain disabled"; open testing comes only after production access (A10).
- Applying: on the Dashboard, answer "questions about your testing, your app, and its production readiness" (A31).
- What gets it refused: too few testers or "insufficient tester engagement" (A12).
- What Google suggests: "Reach out to friends, family, colleagues, or classmates" (A13).
- A person in the internal test "is no longer eligible to receive an open or closed test" (T03). The 12 must not be internal testers at the same time.

### Trader status (new)

- New accounts declare "immediately upon account creation" (A16).
- "ad-sponsored apps" and in-app purchases are named as examples of seeking profit, in a list of signs the developer "may consider" (A17). Google does not rule on it: the developer decides. See LOOKUP-6.md part C.
- A trader must "provide the link to the terms of service for each of your apps"; a false non trader claim "may result in global removal" (A27).

### Android developer verification

- Live since September 30, 2026 in Brazil, Indonesia, Singapore and Thailand. "global rollout will begin in January 2027" (A21).
- "You will automatically be registered if you distribute your app through Google Play." (A32) Check the package shows as registered in the Console (A22).
- Older pages say limited distribution accounts allow 20 devices. The November 19, 2026 post says the limit went "from 20 to 50 authorized devices" (A28). Not a route to a public release.

## 3. Money later

Nothing here is needed for the showcase build or for a free release without packs.

What must exist before anything is sold:

- A merchant account. "To monetize apps on Google Play, you must create a merchant account" (M01, M02, M11).
- Tax details. "US-based merchants must submit the US Internal Revenue Service (IRS) W-9 form." (M03)
- The link is permanent. "You can link a Play Console and payments profile only once. After they're linked, they can't be unlinked or changed." (A23)
- A build that uses Play Billing Library "version 8 or later" (M12).
- The product created and active in the Console, with the app targeted to the buyer's country (M14).

The fee as it stands today ([H/112622](https://support.google.com/googleplay/android-developer/answer/112622?hl=en), [H/16954621](https://support.google.com/googleplay/android-developer/answer/16954621?hl=en)):

| Where | Since | First 1 million US dollars a year | Above that, one off purchases, new installs |
|--|--|--|--|
| EEA, UK, US | June 30, 2026 | 10% + 5% billing fee | 20% + 5% billing fee |
| Australia, Japan | September 30, 2026 | 10% + 5% billing fee | 20% + 5% billing fee |
| Korea, Turkey, South Africa | December 31, 2026 | Same table from that date | Same |
| Rest of the world | September 30, 2027 | Until then: 15% | Until then: 30% |

- The billing fee "applies when a user completes a purchase ... using Google Play Billing".
- The 15% rate in the rest of the world is for "Developers enrolled in the 15% service fee tier". Enrolment is a step in the Console.
- In the US, under a court order, "Google will not require the use of Google Play Billing" (M08).
- The Level Up programme lowers the standard rate but is voluntary and "open to developer account groups that have generated at least $1M (USD) of earnings over the last 12 months" (M10). Out of reach for now.

Policy on what is sold:

- Payments policy: digital goods in the game "must use Google Play's billing system" unless a listed exception applies (M04).
- Items won at random: must "clearly disclose the odds of receiving those items in advance of, and in close and timely proximity to, that purchase" (M05).
- Brazil forbids "loot boxes in games aimed at children and adolescents or likely to be accessed by them" (M06).

PROPOSAL: when packs are designed, keep their contents fixed and never random. The store requires odds for random items and Brazil bans them for young players; Vampire Survivors sells fixed DLC packs (C06 shows the maker calling them "paid DLC").

## 4. The build

| Topic | Rule | Meaning for Dusk Knight |
|--|--|--|
| File type (B01) | "new apps are required to publish with the Android App Bundle" | The store build makes an .aab file |
| Signing (B04) | Google keeps the real key. The upload key: "If compromised or lost, Google can reset it for you." | Losing the upload key is recoverable |
| Package name (B05, B06) | "unique and permanent ... can't be deleted or re-used"; "you should never change the application ID" | For ever. Choose it with the account decision |
| Size (B02, B03) | 500MB base module, 4GB total; a warning to users on mobile data "above 200MB" | Stay under 200MB |
| Target API today (B07) | "must target Android 16 (API level 36) or higher" | Required for the first upload |
| Next step (B08) | "required to target API level 37 (Android 17)" from August 2027 | Any update after that date |
| 16 KB pages (B09, B10) | Required for apps targeting Android 15 or higher; bites when the app "uses any NDK libraries, either directly or indirectly through an SDK" | Check the ad network's code and any wrapper for native libraries |
| 64-bit (B11) | Java or Kotlin only code already complies | Same check |
| Edge to edge (B12) | At API 36 the app "can't opt-out of going edge-to-edge" | Draw behind the bars; keep controls inside the safe area |
| Back gesture (B13, B21) | At API 36 "`onBackPressed` is not called and `KeyEvent.KEYCODE_BACK` is not dispatched anymore"; a temporary opt out exists | The shell must catch Back with the new callback and pass it to the game |
| Orientation and resize locks (B14, B15) | Ignored on screens 600dp and wider at API 36. Exceptions: "Games (based on the `android:appCategory` flag)" and screens "smaller than `sw600dp`". At API 37: "Games (based on app category in Google Play) remain exempt." | Yes, games are exempt. Mark the app as a game in the manifest and in the Console |
| Large screens for games (B16 to B19, B23, B24) | Tier 3 required from August 2027 | See part 1.2 |
| Memory (B20) | Android 17 ends processes that exceed limits | Measure memory on a low RAM phone |

The games exemption and the August 2027 Tier 3 rule pull in opposite directions. The exemption lets a game lock its orientation at the system level. Tier 3 then requires, as a store rule, that the game itself handles rotation and square screens. Plan for Tier 3.

## 5. The listing

| Item | Rule | Source |
|--|--|--|
| App name | 30 characters | L01 |
| Short description | "80 character limit" | L01 |
| Full description | 4,000 characters | L01 |
| Icon | "512px x 512px", "32-bit PNG", "Max file size: 1024KB"; Google adds the rounded corners and the shadow | L02 |
| Feature graphic | Required. "JPEG or 24-bit PNG (no alpha)", "1024px by 500px" | L03 |
| Phone screenshots | 2 to 8; each side 320 to 3,840 pixels; long side at most 2.3 times the short side | L04 |
| For the large recommendation formats | "at least three 16:9 landscape screenshots (minimum 1920x1080px) or three 9:16 portrait screenshots (minimum 1080x1920px)", showing real play | L05 |
| Tablet and Chromebook screenshots | Minimum 4; 1,080 to 7,680 pixels; 16:9 or 9:16 | L16 |
| Foldable screenshots | 3 to 8; one at 1:1, one at 4:3 or 3:4, one at 16:10 or 10:16; required from April 2027 | L06, L17 |
| Tags | "maximum of five tags" | L12 |
| Words to avoid in name and icon | Emojis, all capitals for effect, ranking and price words | L14 |

Links: [H/9866151](https://support.google.com/googleplay/android-developer/answer/9866151?hl=en), [H/9859152](https://support.google.com/googleplay/android-developer/answer/9859152?hl=en), [H/9898842](https://support.google.com/googleplay/android-developer/answer/9898842?hl=en), [icon specification](https://developer.android.com/distribute/google-play/resources/icon-design-specifications).

Fit with the four layouts:

- 1920x1080 gives the three featuring screenshots directly.
- 393x852 is allowed as a phone screenshot (852 divided by 393 is 2.17, under 2.3) but is too small to count for featuring. Capture portrait shots at 1080x1920 or larger.
- 1024x768 is 4:3. It suits the foldable 4:3 slot (minimum side 960). It does not suit the tablet slot, which asks for 16:9 at 1,080 pixels or more.

The preview video, and whether the filmed showcase can serve:

- It is one YouTube link (L07).
- Requirements: "Disable ads for your video", "public or unlisted", "Do not use an age-restricted video", embeddable (L07).
- Music matters: "If your video uses copyrighted content, turning off monetization for your video may not be enough to prevent ads."
- Highly recommended, not required: play "within the first 10 seconds"; "Aim for at least 80% of the video to be representative of the user experience"; "only the first 30 seconds autoplays" (L08).
- "Your game requires a preview video to be shown in certain parts of Google Play." (L15)

Answer: yes, the filmed showcase could serve, if it is on YouTube with no ads and no music claim. A showcase that opens with cinematic shots goes against Google's advice. PROPOSAL: make a store cut of the showcase that opens on play and holds its best 30 seconds first. Survivor.io carries a trailer on its listing (C04).

Two more listing facts:

- A free game may appear on Google Play Games on PC by default (L09, L10 disagree). It can be removed in Release > Advanced settings > Form factors (L11).
- US listings are given to third party US Android stores unless Brandon opts out in the Console (M09).

## 6. The declarations, one by one

| Declaration | Rule | Answer for Dusk Knight |
|--|--|--|
| Privacy policy (D01, D02, D03, D11) | "You must link to a privacy policy on your store listing and within your app, even if your app doesn't access personal or sensitive user data". A public web page, no PDF, no country block. It must name the developer or the app | Needed before the closed test, with a link inside the game |
| Ads (D10) | "You must declare whether your app contains ads." The listing then shows "Contains ads" | No while there is no ad code. Yes in the release that adds the ad |
| App access (D18) | Only if parts are locked behind a sign in | Nothing is locked |
| Content rating (D15, D16, D09) | A questionnaire in the Console. "Unrated apps also may be removed from Google Play." | Expect Everyone 10+ or Teen. UNKNOWN until answered |
| Target audience (D12, D13, D14) | See below | PROPOSAL: 13 and over only |
| Data safety (D04, D05, D06) | Required for closed, open and production tracks. Internal testing only is exempt. Data collected by an ad network's code must be declared | Without ads: collects nothing. With ads: see below |
| Advertising ID (D17) | Apps targeting Android 13 or above that use it need the `AD_ID` permission; Google's ads code adds it by itself | No without ad code. Yes with it |
| Trader status and terms of service (A16, A27) | See part 2 | Likely trader (ads are a named sign; Brandon decides). If trader, a terms of service page is needed |

Target audience, and what follows if any age under 13 is ticked:

- The Families policy applies, with "the requirement to use only Families Self-Certified Ads SDKs to serve ads to children and users of unknown age" (D12).
- A mixed audience needs "a neutral age screen".
- For children, "rewarded or opt-in ads, that are not closeable after 5 seconds" are forbidden (P07).
- Reviews can be extended "up to 7 days or longer".
- Ages 13 to 15 "may be considered to include children in some locales" (D13).
- Art that looks aimed at children "may impact Google Play's assessment of your declared target audience" (D14).

What competitors do: Vampire Survivors is rated Teen for "Blood, Violence" (C02). Survivor.io is rated Everyone 10+ for "Fantasy Violence, Mild Blood" (C03). Neither targets children.

PROPOSAL: tick 13 and over only (13 to 15, 16 to 17, 18 and over). Reason: both baselines sit at 10+ or Teen, and the Families rules would forbid a normal rewarded video.

What an ad network's code adds to Data safety. Google's own ads code, by [its disclosure page](https://developers.google.com/admob/android/privacy/play-data-disclosure), collects and shares automatically "for advertising, analytics, and fraud prevention":

- IP address, "which may be used to estimate the general location of a device".
- "User product interactions", such as app launch, taps and video views.
- "Diagnostic information", such as crash logs.
- "Android advertising (ad) ID, app set ID".

Vampire Survivors declares "Personal info, App info and performance, and Device or other IDs" (C05).

US state age laws: "Google Play doesn't mandate the use of these features." (D08) Whether Texas, Utah or Louisiana law puts duties on Dusk Knight is a legal question, not a Console step.

## 7. The policies that touch this game

| Policy | Google's words | Meaning |
|--|--|--|
| Ads: unexpected ads (P01) | "Ads that appear during game play at the beginning of a level or during the beginning of a content segment are not allowed." | Never show an ad the player did not ask for |
| Ads: rewarded ads (P02) | "When users explicitly express that they want to engage with an ad, there is no concern with unexpectedness and this policy does not apply." | The death screen offer is the allowed pattern |
| Ad network rule: disclosure (P03) | "clear, accurate and conspicuous disclosure of the action(s) required and reward(s) offered prior to each instance" | The button says what the ad gives |
| Ad network rule: consent (P04) | "must only be served after a user affirmatively and unambiguously opts in"; "it must be possible to skip or dismiss them" | Never start the ad by itself |
| Ad network rule: reward (P05) | "must deliver the promised reward(s)"; the examples include "game character extra life" | Always grant the revive after a finished ad |
| Ads and rating (P06) | Ads "must be appropriate for the content rating" | Cap the ad content rating in the ad network's settings |
| Families (P07, D12) | See part 6 | Avoided by not targeting children |
| Payments (M04) | "must use Google Play's billing system" | For packs later |
| Items won at random (M05) | "must clearly disclose the odds" | Keep packs fixed |
| Web views (P08) | No apps whose main purpose is to "provide a webview of a website without permission from the website owner or administrator" | Allowed, since the game is Brandon's own. Ship it as a game with its files inside |
| Code from outside the store (P10, P11) | "may not download executable code (such as dex, JAR, .so files) from a source other than Google Play. This restriction does not apply to ... JavaScript in a webview or browser"; code loaded at run time "must not allow potential violations" | A web built game is allowed. Shipping all code in the bundle is the safe reading |
| Impersonation (P12) | No "App titles and icons that are so similar to those of existing products or services that users may be misled." | Name and icon must be clear of existing games |
| Others' rights (P16) | "Developers may be required to provide evidence of their rights to use copyrighted content." | Keep licences for music, fonts and art |
| Minimum quality (P09) | "We don't allow apps that crash, have no purpose, or offer a poor user experience." | Test on real low and mid range Android phones |
| Violence (P13) | "Apps that depict fictional violence in the context of a game ... are generally allowed." | Fine. Keep gore out |
| AI content (P14) | Covers content "created by generative AI models based on user prompts" | Art made before release is not what this describes |

Links: [Ads](https://support.google.com/googleplay/android-developer/answer/9857753?hl=en), [Better Ads](https://support.google.com/googleplay/android-developer/answer/12271244?hl=en), [rewarded ads rules](https://support.google.com/admob/answer/7313578?hl=en), [Families](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en), [Payments](https://support.google.com/googleplay/android-developer/answer/9858738?hl=en), [Spam and web views](https://support.google.com/googleplay/android-developer/answer/9899034?hl=en), [Device and Network Abuse](https://support.google.com/googleplay/android-developer/answer/9888379?hl=en), [Impersonation](https://support.google.com/googleplay/android-developer/answer/9888374?hl=en), [Minimum Functionality](https://support.google.com/googleplay/android-developer/answer/9898783?hl=en), [Inappropriate Content](https://support.google.com/googleplay/android-developer/answer/9878810?hl=en). The latest policy announcement is dated October 29, 2026 (P15); its new items do not touch this game.

PROPOSAL: pack every game file inside the bundle and update only through the store. The store allows JavaScript in a web view, but it forbids a web view of a website as the main purpose and holds the developer answerable for code loaded at run time. A packed game also plays with no connection, which both baselines advertise with the "Offline" tag on their listings.

## 8. Testing, review and release

| Track | Who | Rules |
|--|--|--|
| Internal (T01, T02, T03) | "up to 100 testers" | Can start "before completing app setup". Builds arrive "within minutes". May skip policy review. Exempt from Data safety. Internal testers do not count towards the 12 |
| Closed (A30, T09) | Invited testers | Needs app setup complete and all declarations. This is where the 12 for 14 days are counted |
| Open (A10) | Anyone | On a new personal account, only after production access |
| Production | Everyone | On a new personal account, only after the test and the application |

- Pre-launch report: made by itself on upload. Google installs the build on devices in its lab and crawls it "for several minutes" (T07). A game drawn in one canvas gives the crawler little to tap, so expect it to cover start up, crashes and load time only.
- Pre-review checks: "You must fix critical issues before you can proceed with publication." (T08)
- Review time by Google's words: "up to seven days or longer in exceptional cases" for certain accounts (T04). Google gives no fixed promise for a new account.
- Staged roll out: "can only be used for app updates, not when publishing an app for the first time" (T05).
- Countries: chosen per track. Matching is by "where the user's Google Play account is registered, not their physical location" (T06).
- Korea asks for an extra certificate only for 19+ games (M13).

PROPOSAL: release first in a short list of countries, then widen. The store does not allow a staged percentage on a first release, so a small country list is the only brake it offers.

## 9. Play Games Services and Google Play Games on PC

Play Games Services:

- Needed: UNKNOWN as a rule. No page read says it is required to publish; it appears only as a Level Up requirement (G07).
- What it would add: achievements, leaderboards and a player profile. It "does not serve as a primary system for inventory management or game-state preservation" (G01).
- The richer features "are restricted to titles enrolled in the Level Up program" (G02), which is closed to small accounts for now (M10).
- Level Up would ask for "minimum of 10 achievements", cloud save, PC distribution and full play by controller, keyboard and mouse (G03).

Google Play Games on PC:

- Needed: no. It may be on by default for a free game (L09, L10).
- What it would add: the game shown to Windows players. Survivor.io is listed as "Android, Windows" (C04).
- The bar: "The game is playable on PCs with a mouse and keyboard." (G04) Dusk Knight already plans keyboard play.
- Ads on PC: "contact your ad network to confirm that they support Google Play Games on PC" (G05).
- Full certification asks for "cross-device and cross-platform progress sync" (G06). Not possible with local saves only.

PROPOSAL: leave Play Games Services out of V1, and decide the PC switch on purpose after one test on a Windows PC. Reason: the store does not require either, the programme that rewards them is closed to small accounts, and one baseline is on PC while the other listing does not show it.

## 10. What Brandon must do himself

- Decide personal or organization before paying. It cannot be changed (A25).
- If organization: form the company, then get the D-U-N-S number (up to 30 days), a company website, email and phone.
- Have a Google account, a credit or debit card and a government ID in the same legal name.
- If personal: have a real Android phone (Android 10 or newer) for the device check, and find at least 12 testers with Android phones. More than 12 is safer.
- Declare trader status, and accept what becomes public.
- Publish a privacy policy page and a terms of service page.
- Answer the content rating questionnaire, target audience, Data safety, ads and advertising ID forms in the Console.
- Choose the package name. It is for ever.
- Put the store cut of the video on YouTube: public or unlisted, no ads, no music claim.
- Choose the third party US stores setting and the Google Play Games on PC setting.
- Keep the upload key and its password somewhere safe.
- Later, for packs: merchant account, bank account, W-9.

## 11. What the showcase build must do now

These cost little now and a great deal later.

- Keep every control inside a safe area that can be set from outside the game. The store build will feed it the real window insets (B12, B23).
- Handle a live resize and rotation in the middle of a run without restarting or losing touch accuracy (B19).
- Route Back through one function that the Android shell can call (B13).
- Keep the whole game loadable from local files with no connection (P08, P11).
- Keep total size well under 200MB (B02, B03).
- Keep memory steady with 300 enemies; measure it (B20, P09).
- Keep blood mild, to stay near Everyone 10+ or Teen (D16, C02, C03).
- Keep the death screen offer honest: a clear label, a clear yes, and a way to decline (P03, P04).
- Capture screenshots at 1920x1080 and 1080x1920, showing real play (L05).

## 12. What the store build adds later

- An Android shell that produces an app bundle, targets API level 36, declares the game category and is resizable (B01, B07, B14, B18).
- Edge to edge drawing with real insets, and the new Back callback (B12, B13).
- A square (1:1) layout and split screen support, for the August 2027 Tier 3 rule (B16, B17, B24).
- Foldable screenshots at 1:1, 4:3 and 16:10, required from April 2027 (L06).
- A privacy policy link and a terms link inside the game (D11, A27).
- The adaptive launcher icon, apart from the 512x512 Play icon (L02).
- When ads are added: the ad network's code, the `AD_ID` permission, a check for native libraries (16 KB and 64-bit), and updated Ads, Data safety and advertising ID forms (B09, B10, D05, D17).
- When packs are added: Play Billing Library 8 or later (M12).
- API level 37 for any update after August 2027 (B08).

## 13. Questions only Brandon can answer

1. Personal or organization? Is forming a company acceptable, given that a personal trader's home address and phone are shown in public?
2. Does he own an Android phone? If not, will he buy or borrow one?
3. Can he name 12 or more people with Android phones who will keep the game installed and play it for 14 days?
4. What package name, and under which domain?
5. Has the name Dusk Knight been checked against existing games and trade marks?
6. Which countries first?
7. Should the game appear on Windows through Google Play Games on PC?
8. Should the listing be shared with third party US Android stores?
9. Is a store cut of the showcase film acceptable, opening on play, with music that carries no claim on YouTube?
10. Will he take legal advice on US state age laws before a wide US release?
