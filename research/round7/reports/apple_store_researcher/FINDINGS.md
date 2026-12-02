# Apple App Store: what it takes to release Dusk Knight

Read on Tuesday, December 1, 2026, between 10:30 AM and 10:50 AM Mountain Time.

How to read this file:

- Every fact comes from a page opened today. Apple's own pages come first. Competitor facts come from the competitors' own App Store pages and from Apple's public search data.
- STATED means a page says it. The page's words are in quotation marks, with the link.
- MEASURED means I tested it today. The bullet says how.
- UNKNOWN means I looked and the page does not say. The bullet says where I looked.
- PROPOSAL marks a recommendation. It says what competitors do, what Apple says, and my reason.
- The code in brackets, such as (J04), is the line in `claims.tsv` that holds the full quote. There are 175 lines. Every quote was checked by a script against the saved copy of its page. All 175 passed.
- Saved copies of the pages are in `raw2/` in this folder.

## Ugly parts first

These can stop or delay the release, cost money or weeks, or are not known.

### 1. A browser game inside a wrapper is the kind of app Apple refuses

- Guideline 4.2 says: "Your app should include features, content, and UI that elevate it beyond a repackaged website." STATED, [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/). (G01)
- Apple's review page says: "Websites served in an iOS app, web content that is not formatted for iOS, and limited web interactions do not make a quality app." STATED, [App Review](https://developer.apple.com/distribute/app-review/). (G02)
- Guideline 2.5.2 says: "Apps should be self-contained in their bundles". STATED, same guidelines page. (G03)
- What this means: the store build must carry the whole game inside the app. It must not load the game from a website. It must run with the network off. It must fill the screen and feel like an app. Changes after approval go through a store update, not through swapped web files.
- This is the largest single risk of refusal.

### 2. April 2027 is a cliff, and our four fixed layouts do not clear it

- "Starting April 2027" uploads "must be built with the iOS & iPadOS 27 SDK or later, and target iOS 15 or later". STATED, [Submitting](https://developer.apple.com/app-store/submitting/). The page gives the month. It does not give the day. (B02)
- With those tools an app can no longer refuse to be resized: "UIRequiresFullScreen no longer opts your app out of resizing on either platform". STATED, [Apple technical note TN3192](https://developer.apple.com/documentation/technotes/tn3192-migrating-your-app-from-the-deprecated-uirequiresfullscreen-key). (P01)
- Locking the direction is not promised either: "The system does not guarantee that the `prefersInterfaceOrientationLocked` preference will be honored." STATED, same note. (P02)
- A folding iPhone now exists. "iPhone Duo will be available to customers starting October 23, 2026." STATED, [Apple news, Oct 6, 2026](https://developer.apple.com/news/?id=kkphp5qo). (D01)
- "Starting April 2027, any apps or games submitted will need to include screenshots for iPhone Duo." STATED, same news item. (D02)
- The Duo's inner screen is close to square. Its screenshot size is "2007 × 2853". STATED, [Screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/screenshot-specifications). (D04)
- Apple asks apps to "dynamically resize and adjust its layouts" as the phone opens and closes. STATED, [iPhone Duo](https://developer.apple.com/iphone-duo/). (D05)
- What this means: our four layouts are fixed shapes. From April 2027 the game will be shown in iPad windows of many sizes and on a near square folding screen. The game must re-fit itself to any window while running. If the store release slips past April 2027, this work is required, not optional.
- A release before April 2027 can still be built with Xcode 26 and avoids the new rules for a while. Updates sent after that date must follow them.

### 3. Publishing under his own name puts personal details on public pages

- A person's legal name is the seller name: "your personal legal name will be listed as the seller on the App Store." STATED, [Program enrollment help](https://developer.apple.com/help/account/membership/program-enrollment/). (J04)
- A game with ads or purchases points toward being a "trader" in the European Union. One factor Apple lists: "if your app includes In-App Purchases, or if it's a paid or ad-sponsored app". STATED, [Digital Services Act trader requirements](https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements). (L20)
- A person who is a trader must give, "for display on your App Store product pages", an "Address or P.O. Box", a "Phone number" and an "Email address". STATED, same page. (L22)
- I looked at a real case today. Soul Knight is sold under a personal name. Its German store page shows that person's name, a street address, a phone number and an email, under the words "has identified itself as a trader for this app". STATED, [Soul Knight on the German App Store](https://apps.apple.com/de/app/soul-knight/id1184159988?l=en-GB). (L24)
- A company shows its company name, D-U-N-S number, address, phone and email instead. STATED, [Vampire Survivors on the German App Store](https://apps.apple.com/de/app/vampire-survivors/id6444525702?l=en-GB). (L25)
- Skipping the trader question is not a way out: "Apps without trader status will be removed from the App Store in the European Union (EU) until trader status is provided and verified". STATED, [Upcoming requirements](https://developer.apple.com/news/upcoming-requirements/). (L19)
- A trader must also upload proof: "You’ll need to provide a current document that verifies your business name and address." STATED, same trader page. How long Apple takes to verify it is UNKNOWN. (L26)
- A P.O. box is allowed for display, with an extra document. A separate phone number and email can be used. These soften the problem. They do not hide his name.

### 4. A studio name on the store needs a real company, and that takes weeks

- "If you are a sole proprietor/single-person business, you must join as an individual and your legal name will appear as the seller." STATED, [Program enrollment help](https://developer.apple.com/help/account/membership/program-enrollment/). (J05)
- "We do not accept DBAs, fictitious business names, trade names, or branches". STATED, [Enroll](https://developer.apple.com/programs/enroll/). (J06)
- The business "must be recognized as a legal entity (such as a corporation, limited partnership, or limited liability company)". STATED, [D-U-N-S Number](https://developer.apple.com/support/D-U-N-S/). (J07)
- The company then needs a free D-U-N-S number: "allow up to 5 business days to receive your number from D&B", then "allow up to 2 business days for Apple to receive your information". STATED, same page. (J08)
- It also needs a working website on its own domain and an email on that domain. STATED, [Enroll](https://developer.apple.com/programs/enroll/). (J09)
- A company can pay only after Apple "verifies the enrollment information and sends an email with next steps". STATED. How many days that takes is UNKNOWN. I looked on the enroll page, the enrollment help page and the identity verification page. (J10, J12)
- The cost and time to form the company itself is not an Apple matter and is UNKNOWN here. It depends on the state.
- One relief: a personal account can later be changed. Apple says to contact them to "convert your individual account to an organization account". STATED. How long that takes is UNKNOWN. (J17)

### 5. A Mac is needed, and it must be a fairly recent one

- Today "Apps uploaded to App Store Connect must be built with Xcode 26 or later". STATED, [Upcoming requirements](https://developer.apple.com/news/upcoming-requirements/). (B01)
- Xcode 27 needs "macOS Tahoe 26.6 or later". STATED, [Xcode support table](https://developer.apple.com/support/xcode/). (B04)
- Apple lists the Macs that can run it. The oldest laptops on the list are the 2019 16 inch MacBook Pro and the 2020 models such as "MacBook Air (M1, 2020)". STATED, [Apple Support, published Sept 14, 2026](https://support.apple.com/en-us/122867). (B05)
- Apple's cloud build service still starts on a Mac: "Use Xcode to initially configure your project or workspace to use Xcode Cloud." STATED, [Xcode Cloud setup](https://developer.apple.com/documentation/xcode/configuring-your-first-xcode-cloud-workflow). (B07)
- A way to build and sign with no Mac at all is UNKNOWN on Apple's pages. None of the pages I read describes one. Rented cloud Macs and wrapper build services exist outside Apple. The wrapper researcher covers those. (B08)
- Whether Brandon owns a Mac that can run macOS Tahoe is a question only he can answer.

### 6. The ad changes many answers at once

Adding the ad later is allowed. It is not a small switch. It changes all of these:

- The privacy label. Answers must cover "the practices of third-party partners whose code you integrate into your app". STATED, [App privacy details](https://developer.apple.com/app-store/app-privacy-details/). Competitors with ads show "Data Used to Track You" on their pages. STATED, [Vampire Survivors](https://apps.apple.com/us/app/vampire-survivors/id6444525702) and [Brotato](https://apps.apple.com/us/app/brotato/id6445884925). (L29, L31)
- The tracking prompt. "you need to receive the user’s permission through the App Tracking Transparency (ATT) framework in order to track them or access their device’s advertising identifier". STATED, [User privacy and data use](https://developer.apple.com/app-store/user-privacy-and-data-use/). (L32)
- The reward may not depend on saying yes to tracking. Apple's answer to that question is "No, per the App Review Guidelines: 5.1.2(i)." STATED, same page. (L33)
- The age questions. Advertising is a declared item, and the store page then shows "Contains Advertising". STATED. (R03, R06)
- The trader question in the EU. See ugly part 3.
- Ad rules. "Apps that contain ads must also include the ability for users to report any inappropriate or age-inappropriate ads." STATED, guideline 2.5.18. (G16)
- State age laws. In some regions "you must check the age of the people using your app. For questions about your compliance obligations, consult your legal counsel." STATED, [Age assurance](https://developer.apple.com/support/age-assurance/). What a free 13+ game with ads must do is UNKNOWN. Apple does not say. (R10, R11)
- The ad cannot hide inside the showcase build and be switched on later. Guideline 2.5.19, new on October 16, 2026, says: "Don’t include any hidden, dormant, or undocumented features". STATED. (G06, N01)

### 7. A crowded kind of game and a crowded name

- Guideline 4.1: "Don’t simply copy the latest popular app on the App Store, or make some minor changes to another app’s name or UI". STATED. (G08)
- Guideline 4.3(b): "Don’t submit apps that are indistinguishable from what's already widely available. Opportunistically creating variants of existing app categories or popular apps degrades App Store discovery". STATED. (G10)
- Apple "closes accounts that repeatedly submit copycat apps". STATED, [App Review help on guideline 4.1](https://developer.apple.com/help/app-review/guideline-reference/4-1-prevent-copycat-rejection). (G09)
- I asked Apple's public search for "dusk knight" today. MEASURED: 18 results on the US store, none named exactly Dusk Knight. The nearest names are Soul Knight, Shadow Knight, Dusk WarZ and Dusk of Dragons: Survivors. (L03)
- That is a good sign and not proof. "You can use an app name for one app per localization." STATED, [Add a new app](https://developer.apple.com/help/app-store-connect/create-an-app-record/add-a-new-app). Whether the name is free is UNKNOWN until Brandon has an account and creates the app record. (L02, L04)
- A trademark check on "Dusk Knight" is outside what Apple's pages can answer. UNKNOWN here.

### 8. The filmed showcase cannot be the store preview video

- "previews may only use video screen captures of the app itself". STATED, guideline 2.3.4. (S08)
- iPhone previews must be "886 x 1920" or 1920 x 886, 15 to 30 seconds, at most 30 frames a second. STATED, [App preview specifications](https://developer.apple.com/help/app-store-connect/reference/app-preview-specifications). (S07, S09)
- The showcase film is a wide computer picture at 60 frames a second. A preview would be a new, short, plain capture from an iPhone build. A preview is optional.
- The icon, screenshots and preview must "adhere to a 4+ age rating even if your app is rated higher". STATED, guideline 2.3.8. No blood or frightening pictures there. (S06)
- The film may have a second life in the new optional header video. See the pictures section.

### 9. Smaller things that still cost time or money

- 99 US dollars every year. "The Apple Developer Program is 99 USD per membership year." STATED. If it lapses, "your apps will no longer be available for download". STATED, [Program renewal](https://developer.apple.com/support/renewal/). (J01, J02)
- Two public web pages are required before the first submission: a privacy policy, and a support page that "must lead to actual contact information". STATED. Neither exists in the plan yet. (L08, L09)
- The privacy policy must also be linked "within the app in an easily accessible manner". STATED, guideline 5.1.1(i). (L10)
- China mainland: "games must secure an approval number". Vietnam: games must "be licensed". STATED. Leave both unticked at first. (L16, L17)
- The likely age rating is 13+, not lower. See the age rating section.
- Heat and battery. "Apps should not rapidly drain battery, generate excessive heat". STATED, guideline 2.4.2. 300 enemies in a web view must be measured on a real iPhone. (G26)
- Leaving iPad out does not keep the game off iPads: "Adding or removing iPad as a supported destination in Xcode won't change that app's availability on iPad." STATED. The iPad layout is needed for the store build. (P04)

### 10. What I could not find out

- How long Apple takes to verify an organization, or a person who needs extra identity checks. (J12)
- How long TestFlight beta review takes. (T05)
- The exact day in April 2027. (B02)
- Whether ad income needs any Apple agreement or form. Apple's page names only paid apps and In-App Purchases. (M04)
- What the state age laws require of this game. (R11)
- Whether the reviewer tests with the network off. (G27)
- Apple's page of best practices for store artwork failed to load twice today. (X01)
- Two Apple pages disagree on price points: "up to 800 price points by default" on one and "900 price points" on the other. STATED, both. Matters only when packs are priced. (M09)

## What is new or about to change

Dated within the last twelve months, or still to come. All STATED on the linked pages.

| Date | What changed | Link | Claim |
|---|---|---|---|
| Jan 31, 2026 | New age rating answers were due. Ratings are now 4+, 9+, 13+, 16+, 18+ | [Upcoming requirements](https://developer.apple.com/news/upcoming-requirements/) | N02 |
| Feb 24, 2026 | Age rules for Brazil, Australia, Singapore, Utah, Louisiana announced | [Apple news](https://developer.apple.com/news/?id=f5zj08ey) | N04 |
| Apr 28, 2026 | Uploads must be built with Xcode 26 or later | [Upcoming requirements](https://developer.apple.com/news/upcoming-requirements/) | B01 |
| Jun 4, 2026 | Texas age rules in effect | [Apple news](https://developer.apple.com/news/?id=sg176nne) | N03 |
| Sep 9, 2026 | Apps must target iOS 13 or later | [Upcoming requirements](https://developer.apple.com/news/upcoming-requirements/) | B03 |
| Oct 5, 2026 | New optional store artwork: header image and video, search image | [Apple news](https://developer.apple.com/news/?id=ljpl7kyn) | S13 |
| Oct 13, 2026 | Developer license agreement revised | [Apple news](https://developer.apple.com/news/?id=17mwd36z) | M10 |
| Oct 16, 2026 | App Review Guidelines revised. New rule 2.5.19 on hidden features | [Apple news](https://developer.apple.com/news/?id=92th7e5i) | G29, N01 |
| Oct 23, 2026 | iPhone Duo, a folding iPhone, on sale | [Apple news](https://developer.apple.com/news/?id=kkphp5qo) | D01 |
| Nov 16, 2026 | Two new age rating questions added | [Apple news](https://developer.apple.com/news/?id=yxkh08us) | R08 |
| Nov 18, 2026 | Tax and price updates | [Apple news](https://developer.apple.com/news/?id=4o5ie73a) | N05 |
| Jan 12, 2027 (coming) | Every app must have answered the new age questions | [Apple news](https://developer.apple.com/news/?id=yxkh08us) | R08 |
| April 2027 (coming, day not given) | Uploads must use the iOS 27 tools. iPhone Duo screenshots required. Resizing can no longer be refused | [Submitting](https://developer.apple.com/app-store/submitting/) | B02, D02, P01 |

## Joining

| Question | Join as a person | Join as a company |
|---|---|---|
| Name shown as seller | His legal name (J04) | The company's legal name |
| What is needed first | Apple Account with two step sign in, adult age (J03) | A registered company, a D-U-N-S number, a website and email on its own domain (J07, J08, J09) |
| Fee | 99 USD a year (J01) | 99 USD a year (J01) |
| When he can pay | "at the time of enrollment" (J10) | After Apple verifies and emails (J10) |
| Time Apple states | Contact Apple if nothing "within 24 hours of your purchase" (J11) | D-U-N-S: up to 5 plus 2 business days. Apple's own check: UNKNOWN (J08, J12) |
| Shown in the EU if a trader | His name, an address or P.O. box, phone, email (L22, L24) | Company name, D-U-N-S number and its address, phone, email (L23, L25) |
| Can change later | Yes, by contacting Apple (J17) | Not applicable |

More facts:

- He must enter his legal name. "P.O. boxes are not accepted" for the enrollment address. STATED, [Identity verification](https://developer.apple.com/support/identity-verification/). (J14)
- "In some cases, you may be asked for your government identification number or an image of your photo ID." STATED, same page. (J13)
- "you must use your own credit card to complete your purchase", or enrollment is delayed. STATED. (J15)
- "Enrollment in the Apple Developer Program is available through the Apple Developer app\* and on the web." STATED. An iPhone is not needed just to join. (J16)
- The fee waiver requires that the applicant "Not be an individual, sole proprietor, or single-person business". STATED, [Fee waivers](https://developer.apple.com/help/account/membership/fee-waivers/). (J18)
- A person account "can give up to 50 additional users access to your content in App Store Connect." STATED. Helpers can be added. (J20)
- Without paying, Xcode can still install a build on his own device, but "you’ll be required to reprovision your apps to a device periodically". STATED, [Developer account overview](https://developer.apple.com/support/compare-memberships/). The page does not say how often. (J19)

What he must own:

- An Apple Account with two step sign in. STATED. (J03)
- Access to a Mac that runs macOS Tahoe. STATED by the Xcode table. (B04, B05)
- An iPhone and an iPad to test on. Apple says "App Review evaluates apps the way your users will use them: installed on real devices", and guideline 2.1 says to test "on-device". STATED, [Test on compatible devices](https://developer.apple.com/help/app-review/before-submitting-for-review/test-compatible-devices). Apple does not say he must own them. Outside testers with their own devices also count.

What competitors do. Of eight games checked in Apple's search data today, seven are sold by companies (Poncle Limited, HABBY PTE. LTD., QI YU SG. PTE. LTD. and one more). One, Soul Knight, is sold under a personal name. MEASURED and STATED. (J21)

PROPOSAL, for Brandon to decide. If he is content to have his own name as seller and to show a P.O. box, a separate phone number and a separate email in the EU, joining as a person is faster and cheaper, and he can convert later. If he wants a studio name on the store, or does not want his own name public, the company must exist before joining. Competitors mostly use companies. Apple allows both.

## Agreements, tax and bank forms

- For a free game: "you can distribute free apps on the App Store under the Apple Developer Program License Agreement." STATED, [Sign and update agreements](https://developer.apple.com/help/app-store-connect/manage-agreements/sign-and-update-agreements). No bank or tax forms for Apple. (M01)
- Before selling anything: "To sell your apps on the App Store or offer In-App Purchases, the Account Holder must sign the Paid Apps Agreement." STATED, same page. (M01)
- Then tax: "In order to submit tax forms, you first need to sign the Paid Apps Agreement." A US developer is "prompted to complete a W-9 form." STATED, [Provide tax information](https://developer.apple.com/help/app-store-connect/manage-tax-information/provide-tax-information). (M02)
- Then bank: "You must submit all required tax forms needed for your paid contract in order for us to process banking information." STATED, [Enter banking information](https://developer.apple.com/help/app-store-connect/manage-banking-information/enter-banking-information). (M03)
- Ad income: UNKNOWN on Apple's side. The ad network pays, with its own forms. (M04)
- One catch: every EU trader must "provide payment account details, if you haven’t already entered them in App Store Connect." STATED. The ad release may need bank details even while free. (M05)
- Small Business Program: "reduced commission rate of 15% on paid apps and Apple In-App Purchases". "developers new to the App Store, can qualify". STATED, [Small Business Program](https://developer.apple.com/app-store/small-business-program/). It must be applied for. (M06, M07)

## Building and signing

- A Mac with Xcode is required in practice. See ugly part 5. (B01, B04, B05, B08)
- Upload tools are all Apple's: "you can upload a build using Xcode, Swift Playground, altool, or Transporter". STATED, [Upload builds](https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds). (B06)
- Xcode Cloud: "Apple Developer Program membership includes 25 compute hours" a month. More costs from "US$49.99/month". STATED, [Xcode Cloud](https://developer.apple.com/xcode-cloud/). (B07, B09)

The signing pieces in plain words:

- The identifier, called a bundle ID, is the game's permanent name inside Apple's systems. "You can’t change this property after you upload a build." STATED. Choose it once, with care. (B11)
- A development certificate proves a test build came from this team, so it can run on test devices.
- A distribution certificate proves a store build came from this team. "Distribution certificates belong to the team", and only the Account Holder or an Admin can create one. STATED, [Certificates overview](https://developer.apple.com/help/account/certificates/certificates-overview). Brandon is the Account Holder. (B10)
- A profile ties together the identifier, the certificate and the list of test devices. Xcode can create and renew all of these once Brandon signs in.

Things the build must contain:

- A launch screen, or an upload made with the iOS 27 tools is refused with error "ITMS-90870". STATED, [Apple technical note TN3208](https://developer.apple.com/documentation/technotes/tn3208-preparing-your-apps-launch-screen-to-meet-app-store-requirements). (B12)
- A privacy manifest. For listed kits, "You must include the privacy manifest for any SDK listed below". The list includes Capacitor, Cordova, Flutter and UnityFramework. STATED, [Third-party SDK requirements](https://developer.apple.com/support/third-party-SDK-requirements/). (B14)
- Declared reasons for certain system functions. "fingerprinting is not allowed." STATED. Which reasons apply depends on the wrapper and the ad kit. (B15)
- An answer on encryption. Using only the system's own HTTPS "is exempt from export documentation upload requirements". STATED, [Encryption export regulations](https://developer.apple.com/documentation/security/complying-with-encryption-export-regulations). A yearly self report to the US government may still apply. (B16, B17)
- Size: the table allows 4 GB uncompressed. Competitors range from about 0.3 GB to 1.8 GB. STATED and MEASURED. (B13)

## App Store Connect, field by field, for a free game

| Field | Rule | Label and claim |
|---|---|---|
| Name | "at least two characters and no more than 30 characters". One app per name per language | STATED (L01, L02) |
| Subtitle | "can’t be longer than 30 characters" | STATED (L05) |
| Category | Main and second category. A game may "choose up to two Games subcategories" | STATED (L12) |
| Keywords | 100 bytes. "Names of other apps or companies aren't allowed." | STATED (L06) |
| Description | "Limited to 4000 characters." | STATED (L07) |
| Support web address | "must lead to actual contact information" | STATED (L08) |
| Privacy policy web address | "Required for iOS and macOS apps." | STATED (L09) |
| Copyright | Required. "The name of the person or entity that owns the exclusive rights" | STATED (L11) |
| Age rating | Questionnaire. See next section | STATED |
| Privacy answers | Required for every new app | STATED (L29) |
| Encryption | One answer, or one setting in the build | STATED (B16) |
| EU trader status | Must be declared, "Even if you don’t distribute apps in the EU" | STATED (L18) |
| Accessibility labels | "voluntary to start". Later "you’ll be required" to give them. No date | STATED (L27) |
| Notes for the reviewer | "up to 4000 bytes" | STATED (L14) |
| Release | Manual, automatic, or "Automatic, no earlier than" a date | STATED (L15) |
| Price | Free. Without the Paid Apps Agreement "you can only offer your app for free" | STATED (M08) |
| Countries | 175 storefronts. All, or chosen ones | STATED (V07) |
| Mac and Vision Pro | Both on unless unticked | STATED (P05, P06) |

Privacy answers:

- The showcase build as designed (local saves, no accounts, no server) can choose "No, we do not collect data from this app". STATED, [Manage app privacy](https://developer.apple.com/help/app-store-connect/manage-app-information/manage-app-privacy). (L30)
- The ad release cannot. See ugly part 6.
- A web game in a wrapper gets no exemption: "If you are using a webview for app functionality, it should be treated the same way as native functionality in your app". STATED. (L34)

Accessibility labels:

- To claim one, "users must be able to complete all of the common tasks of your app using that feature". STATED. (L28)
- The four competitor pages I opened all read "The developer has not yet indicated which accessibility features this app supports." STATED.
- PROPOSAL: claim none at the first release unless tested. Competitors claim none. Apple makes it voluntary for now. A game drawn on one canvas is unlikely to pass a screen reader test, and a false claim is worse than none.

Categories:

- Competitors: Vampire Survivors is Games with Casual and Action. Brotato is Games with Action and Casual. 20 Minutes Till Dawn and Halls of Torment add Role Playing. MEASURED from Apple's public search data. (L13)
- PROPOSAL: Games, with Action and Role Playing. Competitors of this kind use Action first. Apple says the main category should be the one that best describes the app.

## Age rating

- The questionnaire asks about violence, weapons, horror, advertising, web access, chance and more. Ratings are 4+, 9+, 13+, 16+ and 18+.
- 13+ includes "Frequent cartoon or fantasy violence". STATED, [Age ratings reference](https://developer.apple.com/help/app-store-connect/reference/age-ratings-values-and-definitions). (R01)
- Weapons include "guns, swords, or knives". STATED, same page. (R02)
- Advertising is "Paid promotion of products or services within the app." STATED. (R03)
- "Users can navigate to any webpage within the app or freely browse the web" is the item that gives 16+. STATED. The wrapper must not open a free browser. (R04)
- Loot boxes are "Virtual containers that provide players with randomized virtual items for purchase". They raise the rating in some countries, to 18+ in Brazil. STATED. (R05)
- "Made for Kids" can never be undone once approved: "this selection cannot be changed". STATED. Do not tick it. (R09)

What competitors show today, on their own store pages. STATED. (R06)

| Game | Rating | Declared |
|---|---|---|
| [Vampire Survivors](https://apps.apple.com/us/app/vampire-survivors/id6444525702) | 13+ | Frequent cartoon or fantasy violence. Infrequent horror, weapons. Advertising |
| [20 Minutes Till Dawn](https://apps.apple.com/us/app/20-minutes-till-dawn/id1635123906) | 13+ | Frequent cartoon or fantasy violence, horror. Advertising |
| [Brotato](https://apps.apple.com/us/app/brotato/id6445884925) | 9+ | Infrequent cartoon or fantasy violence, weapons. Advertising |
| [Soul Knight](https://apps.apple.com/us/app/soul-knight/id1184159988) | 9+ | Infrequent cartoon or fantasy violence. Loot boxes, advertising, chat |

- PROPOSAL: answer honestly as frequent fantasy violence and frequent weapons, and expect 13+. The closest competitor does the same. Apple's definitions put a knight fighting hundreds of enemies there. A lower answer risks a correction by the reviewer.
- A small trap: Apple's older public search data still shows "12+" for games whose store page shows 13+. MEASURED. Trust the store page. (R07)

## TestFlight

- Inside testers: "up to 100 members of your development team". No review. STATED, [TestFlight](https://developer.apple.com/testflight/). (T01)
- Outside testers: "up to 10,000 external testers", by email or public link. STATED. (T02)
- "A review is required only for the first build". STATED, [TestFlight overview](https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview). How long it takes is UNKNOWN. (T03, T05)
- "You can test a build for up to 90 days." STATED. (T04)
- TestFlight needs the paid membership.

## App Review Guidelines that touch this game

All from the [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/), last revised October 16, 2026, unless another link is given. All STATED.

A web page inside an app:

- 4.2: "elevate it beyond a repackaged website". (G01)
- 2.5.2: "Apps should be self-contained in their bundles". No downloaded code that changes features. (G03)
- 2.5.6: "Apps that browse the web must use the appropriate WebKit framework and WebKit JavaScript." The game runs on Safari's engine on iPhone. (G04)
- 4.2.3: a first launch download must "disclose the size of the download and prompt users before doing so". Ship the art inside the app. (G05)
- 4.7 covers HTML5 games "not embedded in the binary". That is the opposite of our case and does not help us. (G30)
- 2.5.19: "Don’t include any hidden, dormant, or undocumented features". (G06)
- 2.3.1: new features "must be described with specificity in the Notes for Review". (G07)

Copycats, names and marks:

- 4.1: see ugly part 7. (G08, G09)
- 4.1(c): "You cannot use another developer’s icon, brand, or product name in your app’s icon or name". (G11)
- 4.3(b): see ugly part 7. (G10)
- 5.2.1: "Apps should be submitted by the person or legal entity that owns or has licensed the intellectual property". The account owner must hold the rights to the generated art and the ElevenLabs sound. Keep the license proof. (G12)
- 2.3.7: "Choose a unique app name". No prices in the listing. (G13)
- 2.3.10: "don’t include names, icons, or imagery of other mobile platforms or alternative app marketplaces in your app or metadata". No Android words or pictures in the iPhone build or listing. (G14)

Ads:

- 3.2.2: apps may reward users for actions "such as by completing a level or watching an ad". The player chosen Revive ad fits this. (G15)
- 2.5.18: ads must suit the age rating, show close or skip buttons, and the app must offer a way "to report any inappropriate or age-inappropriate ads". (G16)
- 5.1.4: "Apps not in the Kids Category cannot include any terms" that suggest children are the main audience. (G17)
- 5.1.2: "You must receive explicit permission from users via the App Tracking Transparency APIs to track their activity". (G24)

Purchases, for later:

- 3.1.1: to unlock content "you must use in-app purchase". (G18)
- 3.1.1: "you should make sure you have a restore mechanism for any restorable in-app purchases". With local saves and no accounts, Apple's record is the only proof a player owns a pack. (G19)
- 3.1.1: random paid items "must disclose the odds of receiving each type of item to customers prior to purchase". (G20)
- The product kind for a pack is Non-Consumable: "A product that is purchased once and does not expire or decrease with use." STATED, [In-App Purchase types](https://developer.apple.com/help/app-store-connect/reference/in-app-purchase-types). (G21)
- 2.1(b): purchases must be "complete, up-to-date, visible to the reviewer and functional". (G22)
- What competitors do: Vampire Survivors sells content packs at 0.99 to 3.99 USD. Brotato also sells "No ads" at 15.99 USD, and 20 Minutes Till Dawn sells "Ad-Free Forever" at 11.99 USD. STATED on their store pages. Our settled rule (a pack never turns ads off) differs from those two. Apple has no rule either way.

Violence:

- 1.1.2 forbids "Realistic portrayals of people or animals being killed, maimed, tortured, or abused", and enemies that stand for a real group. Painted fantasy monsters are fine. (G23)

Completeness and the reviewer:

- 2.1: "placeholder text, empty websites, and other temporary content should be scrubbed before submission". Apple says "over 40% of unresolved issues are related to guideline 2.1". (G25)
- 2.4.2: heat and battery. (G26)
- Reviewers ask for the "concept and business model", the audience, the devices tested and the outside services used. STATED, [Provide information for a complete review](https://developer.apple.com/help/app-review/before-submitting-for-review/complete-review). (G28)
- Offline: no rule found. UNKNOWN. The game has no server, so say in the notes that it works with the network off. (G27)

## Listing pictures

Screenshots. STATED, [Screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/screenshot-specifications).

- "You must include at least one screenshot and can upload up to 10 screenshots per device size". Competitors upload 5 to 10. (S01)
- iPhone: one of the listed sizes is "1179 x 2556". Our upright phone layout, 393 x 852 points, is exactly that at three times. Sideways, 2556 x 1179, is also listed. (S02)
- The same page states the iPhone requirement two ways. One line asks for "At least one screenshot for iPhone with Dynamic Island (medium display)." Another says the older large size is "Required if app runs on iPhone and screenshots for iPhone with Dynamic Island (large display) aren't provided". Both are on the page. App Store Connect will show which it enforces.
- iPad: "At least one screenshot for iPad 13-inch display", at "2064 x 2752" or 2048 x 2732, either direction. This is the same 4 to 3 shape as our iPad layout but larger. The capture must be made at 1366 x 1024 points, not 1024 x 768. (S03)
- iPhone Duo: required from April 2027. (D02, D03, D04)
- "Images can’t include alpha channels or transparencies". (S04)
- Guideline 2.3.3: "Screenshots should show the app in use, and not merely the title art, login page, or splash screen." (S05)

Preview video. Optional.

- "up to three app previews" per device size, 15 to 30 seconds. STATED. (S07)
- Only "video screen captures of the app itself". STATED. (S08)
- "Show more gameplay than cutscenes". STATED, [App previews](https://developer.apple.com/app-store/app-previews/). (S10)
- So the filmed showcase cannot serve as the preview. See ugly part 8.

New optional artwork, since October 5, 2026.

- "Creative assets include product page header, search results, and in-app event cards." STATED, [Creative assets specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/creative-assets-specifications). (S13)
- Sizes on that page: a universal image at 16 to 9 (5244 x 2950 pixels), a header image or video at 21 to 9 (3840 x 1646 pixels), video 5 to 30 seconds at 30 or 60 frames a second.
- Guideline 2.3.14 lets these show "your app’s content and functionality or overarching brand". STATED. This is where painted key art, or a short cut of the showcase film, might be usable. Whether Apple welcomes film style footage there is UNKNOWN, because the best practices page failed to load. (S14, X01)

Icon.

- "1024x1024 px", square. The system rounds the corners. STATED, [Human Interface Guidelines, app icons](https://developer.apple.com/design/human-interface-guidelines/app-icons). The planned Apple export is the right size. Do not round the corners ourselves. (S11)
- Apple now offers layered icons with "Default, dark, clear light, clear dark, tinted light, tinted dark" versions. STATED. A later polish. (S12)
- The icon must suit ages 4 and up. (S06)

## iPad and other devices

- Resizing and direction on iPad: see ugly part 2. (P01, P02)
- Guideline 2.4.1: "iPhone apps should run on iPad whenever possible". STATED. (P03)
- iPad cannot be excluded in practice. (P04)
- Mac: "deselect “Make this app available” to opt out of offering your app on the Mac App Store". STATED, [Mac availability](https://developer.apple.com/help/app-store-connect/manage-your-apps-availability/manage-availability-of-iphone-and-ipad-apps-on-macs-with-apple-silicon). (P05)
- Vision Pro: apps are offered there "unless you edit their availability", by unticking "Make this app available on Apple Vision Pro". STATED, [Vision Pro availability](https://developer.apple.com/help/app-store-connect/manage-your-apps-availability/manage-availability-of-iphone-and-ipad-apps-on-apple-vision-pro). (P06)
- What competitors do: Vampire Survivors lists iPhone and iPad only. Soul Knight is also on Mac and Apple Vision. All eight competitors ship one app for iPhone and iPad together. STATED and MEASURED. (P07, P08)
- PROPOSAL: untick both Mac and Vision Pro at the first release. The closest competitor does. Apple allows it with one box each. Neither device has been designed for or tested, and an untested version draws bad reviews.

## Price, countries, release and review

- Price: free. (M08)
- Countries: 175 storefronts. PROPOSAL: all except China mainland and Vietnam, which need game licenses. (V07, L16, L17)
- Phased release is for updates only: "your version update will be released over a 7-day period". STATED. The first release goes to everyone at once. The update that adds the ad can roll out in steps. (V06)
- Review time: Apple aims at "50% of submissions in less than 24 hours and 90% in less than 48 hours". STATED, [App Review](https://developer.apple.com/distribute/app-review/). (V01)
- On refusal Apple names the rule. "You can correspond with App Review to resolve the issues before resubmitting the build". STATED. (V02)
- "Resubmitting with unresolved issues delays review and results in the same outcome." STATED. (V03)
- "Only submit one appeal per rejected or removed app." STATED. (V04)
- A faster review exists for "matters of genuine urgency". STATED. (V05)
- Upkeep: an app not updated in three years with very few downloads is "asked to submit an update within 90 days". "apps that crash on launch will be removed immediately". STATED, [App Store Improvements](https://developer.apple.com/help/app-review/safe-and-trusted-store/app-store-improvements). (V08, V09)

## Game Center

- It is something the developer adds. No page says it is required. UNKNOWN as a requirement, since nothing states one. (K02)
- What it adds: leaderboards, achievements, and visibility. "Games with Game Center enabled appear in more places across Apple devices". STATED, [Game Center](https://developer.apple.com/game-center/). (K01)
- What competitors do: six of eight have it on. MEASURED. (K03)
- PROPOSAL: leave it out of the first store release and add achievements later. Competitors mostly have it, and Apple rewards it with visibility, but it needs native code in the wrapper and it is not required. It is a good candidate for the second or third update.

## What Brandon must do himself

- Decide: his own name, or a company. If a company, form it first, then get the D-U-N-S number, a website and an email on its domain.
- Create or confirm an Apple Account with two step sign in, in his legal name.
- Enroll and pay 99 USD with his own card. Keep photo ID at hand.
- Accept the license agreement. He is the Account Holder and only he can.
- Answer the EU trader question, and if a trader, supply the address or P.O. box, phone, email and proof document.
- Provide a public privacy policy page and a public support page with contact details.
- Create the app record early to hold the name "Dusk Knight".
- Sign in to Xcode on the build Mac once, or add a helper as a user, so signing can be set up.
- Later, before packs: sign the Paid Apps Agreement, fill in the W-9, enter bank details, and apply for the Small Business Program.
- Keep the yearly renewal paid.

## What the showcase build must do now

- Keep the whole game in local files that run with the network off. No code or art fetched from a server at run time.
- Re-fit the screen to any window size and shape while running, not only the four fixed layouts. Include a near square shape for the folding iPhone.
- Keep saves local and collect nothing, so the first privacy answer can be "no data collected".
- Carry no hidden ad or shop code.
- Keep links from opening a free browser inside the game.
- Keep the icon as a square 1024 x 1024 picture with no rounded corners and no transparency.
- Keep blood and frightening images out of anything that may become an icon, screenshot or preview.
- Measure heat and frame rate with 300 enemies in Safari on a real iPhone and iPad.

## What the store build adds later

- A wrapper that uses Apple's own web view, with the game files inside the app. (The wrapper researcher chooses which.)
- A launch screen, a privacy manifest, the encryption answer, and the bundle ID.
- A privacy policy link and a support link inside the game.
- Screenshots: iPhone at 1179 x 2556, iPad at 2064 x 2752 or 2048 x 2732, and iPhone Duo sizes from April 2027.
- TestFlight builds for inside testers, then one beta review for outside testers.
- Review notes that explain the game, the business model, the devices tested and that it works offline.
- In its own update, the ad: the ad kit and its privacy manifest, new privacy answers, the tracking prompt if the kit tracks, a close button and a report control, updated age answers, the trader status, and a plain description in the review notes.
- In a later update, the packs: Non-Consumable purchases, a Restore Purchases button, no paid random items, and the Paid Apps Agreement in place first.
- Optional later: Game Center achievements, accessibility labels, a layered icon, a preview video, the new header artwork.

## Questions only Brandon can answer

- Does he want his own legal name shown as the seller, or a studio name? A studio name needs a registered company.
- If he joins as himself, is he willing to show an address or P.O. box, a phone number and an email on EU store pages once the ad is in?
- Does he own a Mac, and which model and year? It must run macOS Tahoe.
- Does he own an iPhone and an iPad to test on, and which ones?
- Does he want the game in every country at first, or the United States first?
- Is the first store release wanted before April 2027? If so, the folding iPhone pictures are not yet required, though the game must still work on that phone.
- Who will host the privacy policy and support pages, and under what web address?
- Does he hold written license terms for the generated art and the ElevenLabs sound that allow selling a game made with them?
- Has anyone checked "Dusk Knight" against registered trademarks?
- Does he want a lawyer to look at the state age laws and the EU trader question before the ad release? Apple says to ask one.
