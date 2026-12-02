# How Dusk Knight gets into both stores

Helper: store_route_researcher. For: Project Planner (the lead).
All pages were opened on Tuesday, December 1, 2026, between 10:31 AM and 10:50 AM Mountain Time.

How to read this file:

- STATED means a page says it. The link is beside it and the page's own words are in quotation marks. Every STATED line was read Dec 1, 2026.
- MEASURED means I checked it myself today and I say how.
- UNKNOWN means no page I opened says it. I say where I looked.
- PROPOSAL means it is my suggestion, not a fact.
- A code like SR41 points to the same claim in `claims.tsv`, which holds 101 claims with link, quoted words, date and meaning.
- I checked every quoted line by machine against the saved copy of its page. All matched. One quote was not checked this way: the player comment about Survivor.io (SR36) comes from a search result excerpt, not a full page read.

## Ugly parts first

### What can stop or delay the release

- The game we measure ourselves against tried a web built version on phones and left it. Luca Galante on the first phone version of Vampire Survivors, which was built on web technology: "the mobile version was absolutely unplayable" ([archived interview](https://web.archive.org/web/20230603070426/https:/games.barclays/resource-hub/games/industry-insights/how-vampire-survivors-became-a-hit-when-creator-poncle-was-ready-to-give-up/), STATED, SR30). Poncle rebuilt the game on a new engine. Survivor.io is reported to be Unity. I found no web built game with hundreds of enemies in either store (UNKNOWN, SR40). A wrapped browser game with 300 enemies is unproven on phones. It must be measured on real phones before anyone commits to it.
- iPhone caps the game loop at 60 pictures a second inside every wrapper. WebKit has an open request titled "Allow WKWebView to Support 120Hz" ([WebKit bug 294338](https://bugs.webkit.org/show_bug.cgi?id=294338), STATED, SR41). In Low Power Mode it drops to 30, and a WebKit engineer says that is intended: "rAF was throttled to 30fps when low power mode is on" ([WebKit bug 215745](https://bugs.webkit.org/show_bug.cgi?id=215745), STATED, SR44). The plan's 120 and unlimited frame settings cannot be honoured on iPhone.
- iPhone ends the web view's graphics process when picture memory grows. One developer measured the cut at about 300 MB: "So the limit is about 300 MB" ([developer report](https://andersonmancini.dev/blog/endurance-racing-iphone-gpu-memory), STATED, SR67). Another: "iOS kills WKWebView's GPU process whenever it decides memory is tight" ([developer report](https://raxxo.shop/blogs/lab/shipping-a-three-js-game-to-the-ios-app-store), STATED, SR39). A game made of many painted pictures is exactly the kind that hits this. Apple publishes no number (UNKNOWN).
- Apple can reject a thin shell. Rule 4.2 wants an app to "elevate it beyond a repackaged website" ([App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/), STATED, SR23). Rule 2.5.2: "Apps should be self-contained in their bundles" (STATED, SR24). The game must ship whole inside the app and must not be loaded from a server.
- Heat. Apple rule 2.4.2: "Apps should not rapidly drain battery, generate excessive heat" (STATED, SR25). A developer of a web view game on iPhone wrote: "Game runs in 60 fps on device but burns it up" ([Apple developer forum, 2019](https://developer.apple.com/forums/thread/125684), STATED, SR71). No vendor gives numbers. It must be measured.

### What costs money or weeks

- A Mac is required for the iPhone build on every route. "To build iOS apps, you will need macOS" ([Capacitor](https://capacitorjs.com/docs/getting-started/environment-setup), STATED, SR05). Capacitor 9 also needs Xcode 27 or later (STATED, SR02).
- The fallback is an engine port, and it is expensive. Poncle "discarded a fully working, first version of the new engine" before the second attempt shipped ([Poncle on Steam](https://steamcommunity.com/games/1794680/announcements/detail/3678929205875258039), STATED, SR32).
- The wrapper is a moving target that must be kept current every year. Google Play: "New apps and app updates must target Android 16 (API level 36) or higher" since August 31, 2026 ([Android Developers](https://developer.android.com/google/play/requirements/target-sdk), STATED, SR28). Apple: "Apps uploaded to App Store Connect must be built with Xcode 26 or later" since April 28, 2026 ([Apple](https://developer.apple.com/news/upcoming-requirements/), STATED, SR29).
- Saves need native storage work. Web storage inside the app can be wiped by the phone (see Saves below).

### What is uncertain

- Capacitor 9 is one day old. "Capacitor 9 has hit general availability" is dated November 30, 2026 ([Ionic blog](https://ionic.io/blog/capacitor-9-now-generally-available), STATED, SR01). The plugins for ads, purchases and keep awake are still on version 8 (MEASURED on the npm registry today, SR08).
- Game controllers inside a web view. Apple: "your WKWebView needs to be the firstResponder" ([WebKit bug 269292](https://bugs.webkit.org/show_bug.cgi?id=269292), STATED, SR48). On Android two reference sites disagree about support (SR51). One developer's test shows an Xbox controller working and a cheap pad not.
- Whether the fast script compiler is on inside the iPhone web view. Apple says only that separate processes enable "fast execution" (UNKNOWN in plain words, SR52).
- Whether Safari's 7 day storage wipe applies to an app's own pages (UNKNOWN, SR74).
- Sound on iPhone follows the silent switch for Web Audio: "HTML5 Audio continues to be played in silent mode, but Webaudio is muted" ([WebKit bug 251532](https://bugs.webkit.org/show_bug.cgi?id=251532), STATED, SR54).
- Survivor.io's engine has no statement from its maker (UNKNOWN, SR36).

## The ways there are

| Way | What it is | Stores | Kept up (MEASURED on npm today unless marked) | What it needs | Work | Verdict |
|---|---|---|---|---|---|---|
| Capacitor | A ready made app shell. The whole game sits inside the app and is shown in the phone's own web view. Plugins give native features. | Both | 9.0.0, Nov 30, 2026. Version 8 is kept up until "May 30, 2027" (STATED, SR06) | Mac, Xcode 27, Android Studio, Node 24. Lowest: "iOS 16+" and "API 26+ (Android 8 or later)" (STATED, SR02, SR03) | Small. Days for the shell, then weeks for ads, saves and testing. | PROPOSAL: use this |
| Cordova | The older twin of Capacitor. Same idea, older plugin shelf. | Both | cordova-ios 8.2.0, Nov 9, 2026. cordova-android 15.1.0, Jul 22, 2026 (SR14) | Mac and Xcode for iPhone (STATED, SR97) | Same as Capacitor | Second choice. No gain over Capacitor. |
| Trusted Web Activity (Bubblewrap, PWABuilder) | An Android app that opens our public website in the player's browser with no browser bar. | Google Play only | Bubblewrap 1.28.1, Dec 1, 2026. PWABuilder command line 0.0.17, Jun 3, 2024 (SR18) | A public website for the game | Smallest | Rejected. Android only. "rendered by the user's browser" (STATED, SR16). "The host app doesn't have direct access to web content" (STATED, SR17), so no native saves and no native ad kit. |
| PWABuilder for iPhone | A generated Xcode shell around a website. | App Store | "This repository was archived by the owner on Sep 11, 2025" (STATED, SR19) | Mac | Small | Rejected. Abandoned. |
| Tauri mobile | A newer shell with a Rust core. Uses the same system web view. | Both | 2.13.0, Nov 28, 2026. Version 3 is in alpha (SR22) | Mac, Xcode, Android Studio, Rust. "minimum supported Android version for Tauri apps is Android 7.0" (STATED, SR20). Lowest iPhone version: UNKNOWN | Medium | Not now. Same speed as Capacitor. I found no ad or purchase plugins for it. |
| Hand written web view | Our own tiny app around Apple's WKWebView and Android's WebView. | Both | No version. It is ours to keep up. | Mac, Xcode, Android Studio, Swift and Kotlin skill | Medium to large. We would rebuild what Capacitor already does. Cost in weeks: UNKNOWN, no page gives one. | Not now. Keep as an escape if Capacitor blocks something. |
| Port to a game engine | Rebuild the game in an engine such as the one Poncle moved to. | Both | Not applicable | A new code base | Very large. Poncle needed two attempts (SR32). | The fallback if the measurement fails. |

What the stores say about wrapped web games:

- Apple allows them when the app is more than a website and is self contained (SR23, SR24).
- Google Play bans only "a webview of a website without permission from the website owner" ([Play policy](https://support.google.com/googleplay/android-developer/answer/9899034), STATED, SR26). It names "JavaScript in a webview or browser" as allowed code ([Play policy](https://support.google.com/googleplay/android-developer/answer/9888379), STATED, SR27).
- Capacitor's own guide: "We generally recommend building with a game engine" on top of it ([Capacitor games guide](https://capacitorjs.com/docs/guides/games), STATED, SR12).

## What the two baseline games are built with

| Game | On phones | Source | Label |
|---|---|---|---|
| Vampire Survivors | First built with web technology (Phaser). The phone version on web technology was "absolutely unplayable". Rebuilt on a new engine. | Luca Galante, archived interview (SR30) | STATED |
| Vampire Survivors | "The build wasn’t running very well on platforms different to PC." | [Xbox Wire, April 13, 2023](https://news.xbox.com/en-us/2023/04/13/vampire-survivors-dlc-2-launch/), Poncle's tech director (SR33) | STATED |
| Vampire Survivors | Phones got the game on December 8, 2022 "using the same, as yet un-named new engine". | [Windows Central](https://www.windowscentral.com/gaming/vampire-survivors-was-rebuilt-just-to-run-well-on-xbox-consoles), a news site (SR98) | STATED, secondary |
| Vampire Survivors | Computers followed in August 2023: "the Steam version is fully moving to a new engine". | [Poncle on Steam](https://steamcommunity.com/games/1794680/announcements/detail/3678929205875258039) (SR31) | STATED |
| Vampire Survivors | Engine name: "Unity (version 1.6 onwards)". Poncle's own posts do not name it. | [Fan wiki](https://vampire.survivors.wiki/w/Vampire_Survivors) (SR35) | STATED, fan source |
| Survivor.io | Unity, by player reports only: "It's unity. You can unpack the APK and see that." No statement from Habby found. | [Player forum](https://www.reddit.com/r/Survivorio/comments/1eacznl/which_engine_does_it_use/) (SR36) | UNKNOWN officially |

Plain reading: neither baseline runs on web technology on phones today. Doing what the competitors do at this crowd size means a native engine. Our route is what smaller web built games do.

## Action games built with web tools in the stores today

| Game | Built with | What the maker reports | Source |
|---|---|---|---|
| Fuel Field (roguelite, 2026, both stores) | Phaser 3 and Capacitor | "The process itself was surprisingly smooth" | [Phaser news](https://phaser.io/news/2026/07/fuel-field-phaser-roguelite-interview) (SR37) |
| A Three.js game on the App Store (2026) | Three.js and Capacitor | "It runs in a WKWebView through Capacitor, it makes zero network calls". Also the silent graphics process kill. | [Developer report, Sep 1, 2026](https://raxxo.shop/blogs/lab/shipping-a-three-js-game-to-the-ios-app-store) (SR38, SR39) |
| ASMR Logo Craft Block (2026, Google Play) | React and Capacitor 8 | Sound calls froze the game "335 ms". "A WKWebView that runs out of memory does not raise a JavaScript error". | [Developer reports, Nov 2026](https://www.indiecore.net/blog/capacitor-ios-game-lag-html-audio-play/) and [second post](https://www.indiecore.net/blog/wkwebview-crash-out-of-memory-images/) (SR56, SR68) |

None of these draws hundreds of enemies. They prove the stores accept the route. They do not prove our crowd size.

## The web view as a game machine

| Topic | iPhone (WKWebView) | Android (System WebView) | Label |
|---|---|---|---|
| WebGL 2 | From iOS 15 | From Chrome 58 | STATED, MDN data file (SR47) |
| WebGPU | From iOS 26 only: "WebKit for Safari 26.0 adds support for WebGPU" ([WebKit](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/)) | Chrome 121 on "Android 12 and greater powered by Qualcomm and ARM GPUs" ([Chrome](https://developer.chrome.com/blog/new-in-webgpu-121)). In the web view: two reference sites disagree. | STATED (SR45, SR46) |
| Fast script compiler | Not stated in plain words by Apple | Not looked up on a Google page | UNKNOWN (SR52) |
| Above 60 pictures a second | No. Capped at 60. A plugin author who tried: "No known workaround exists in iOS 26" ([plugin page](https://github.com/anthonyjuarezsolis/capacitor-high-refresh-rate)) | The same plugin page says Android can ask for the screen's top rate through a public setting. Not confirmed on a Google page. | STATED for iPhone (SR41 to SR43). UNKNOWN for Android. |
| Low Power Mode | 30 pictures a second, by design (SR44) | UNKNOWN. No page read. | STATED for iPhone |
| Memory | Web process ended at "ActiveHard 2048 MB" on an iPhone 17 Pro ([Apple forum](https://developer.apple.com/forums/thread/823061)). Graphics process ended near 300 MB (SR67). | The system can end the web view's drawing process: "Renderer is killed because the system ran out of memory." ([Android Developers](https://developer.android.com/develop/ui/views/layout/webapps/managing-webview)) Numbers: UNKNOWN. | STATED. iPhone numbers are developer reports (SR66, SR67, SR100) |
| Canvas and texture size | Canvas limit of 16,777,216 pixels, from a 2022 third party page (SR69) | A survey of real devices shows a largest texture of at least 4096 on all of them (SR70) | STATED, third party |
| Sound start | Capacitor lifts the touch to play rule (MEASURED in its source, SR49) | Same (MEASURED in its source, SR50) | MEASURED |
| Silent switch | Mutes Web Audio (SR54). The web setting that changes it has "Limited availability" (SR55). | No silent switch rule found | STATED |
| Sound after return from background | Web Audio is reported muted in the background. A WebKit engineer in the same bug: "We need to do more work for the background case." (SR54). Behaviour on return: must be measured. | UNKNOWN | UNKNOWN |
| Touch delay | The old 350 millisecond delay is removed on pages with a mobile viewport (SR65) | UNKNOWN. No page read. | STATED for iPhone |
| Game controllers | Works when the web view has focus. Capacitor sets that focus (SR48, SR49). | Sources disagree. One test: Xbox pad "Every button pressed reached the page at its W3C standard index" ([developer test](https://github.com/openzigs/onyourleft/issues/1819)) (SR51) | STATED, must be measured |
| Notch and bars | "Use `viewport-fit=cover` to fill the whole screen." plus safe area values ([WebKit](https://webkit.org/blog/7929/designing-websites-for-iphone-x/)) (SR60) | Edge to edge is forced: "app can't opt-out of going edge-to-edge" ([Android 16](https://developer.android.com/about/versions/16/behavior-changes-16)) (SR57). Web views older than 140 give wrong safe area values (SR58). | STATED |
| Orientation lock | Web pages cannot lock it on either system (MDN data file). The plugin can. iPad needs full screen mode (SR62). | The plugin works on phones. On large screens with Android 16 it "has no effect" (SR62). | STATED |
| How the engine updates | With iOS itself | "WebView has been an updatable system component" ([Chromium docs](https://chromium.googlesource.com/chromium/src/+/HEAD/android_webview/docs/webview-providers.md)). It can be old on phones without updates. Capacitor's own floor is "Chrome version 60 or later" (SR04, SR63). | STATED |
| Heat and battery | Reports of very high energy use (SR71). No numbers. | The same report says light use on Android. No numbers. | UNKNOWN in numbers |
| Lockdown Mode | "Certain complex web technologies are blocked" ([Apple](https://support.apple.com/en-us/105120)) (SR53) | Not applicable | STATED |

## Saves inside a wrapper

- Can the system clear web view storage? Yes. Capacitor: "the OS will reclaim local storage from Web Views if a device is running low on space" ([Capacitor storage guide](https://capacitorjs.com/docs/guides/storage), STATED, SR72). WebKit: stored data can go "when the system is under storage pressure" ([WebKit storage policy](https://webkit.org/blog/14403/updates-to-storage-policy/), STATED, SR73).
- Does Safari's 7 day wipe apply inside our own app? UNKNOWN (SR74). Do not depend on the answer.
- What the wrapper offers that is not cleared this way:

| Store | What it is | Lasts until | Source |
|---|---|---|---|
| Preferences plugin | Small values in the phone's own settings store | "Stored data is cleared if the app is uninstalled." | [Capacitor](https://capacitorjs.com/docs/apis/preferences) (SR75) |
| Filesystem plugin, Data folder | Files in the app's private folder | "Files will be deleted when the application is uninstalled." | [Capacitor](https://capacitorjs.com/docs/apis/filesystem) (SR76) |
| Filesystem plugin, Cache folder | Do not use for saves. The system may empty it. | Any time | Same page (SR76) |

- The web address of the game changes between browser, iPhone and Android (SR99). Web storage is tied to that address. So the browser save and the app save are separate, which fits the plan's H1 rule of one profile per origin or per app installation. The export code (H8) is the bridge between them.
- Uninstalling the app deletes native saves too. The export code is the only rescue. Cloud backup was not researched.
- iPhone paperwork: the Preferences plugin needs a privacy manifest entry (SR77).

## The parts the game needs, with Capacitor

Versions MEASURED on the npm registry today (SR07, SR08).

| Need | Part | Who makes it | Latest | On Capacitor 9 yet | Note |
|---|---|---|---|---|---|
| Back button and app state | @capacitor/app | Official | 9.0.2, Nov 30, 2026 | Yes | Back, pause, resume, predictive back (SR78, SR79) |
| Haptics | @capacitor/haptics | Official | 9.0.0, Nov 30, 2026 | Yes | Quiet on devices with no motor (SR80). The web vibrate call does not exist on iPhone. |
| Storage | @capacitor/preferences and @capacitor/filesystem | Official | 9.0.2 and 9.0.0, Nov 30, 2026 | Yes | See Saves |
| Splash screen | @capacitor/splash-screen | Official | 9.0.2, Nov 30, 2026 | Yes | Android 12 and later always show their own splash first (SR81) |
| Status bar and system bars | SystemBars inside @capacitor/core | Official | 9.0.0, Nov 30, 2026 | Yes | The older Status Bar options "no longer have any effect" on Android 16 (SR82) |
| Orientation | @capacitor/screen-orientation | Official | 9.0.2, Nov 30, 2026 | Yes | Phones only (SR62) |
| Keep awake | @capacitor-community/keep-awake | Community | 8.0.1, Apr 16, 2026 | Not released for 9 | The web Screen Wake Lock call is an alternative. MDN data lists iPhone from 18.4 (SR83). |
| Rewarded ads with consent | @capacitor-community/admob | Community | 8.5.1, Nov 28, 2026 | Prerelease 9.0.0-0 only | Covers rewarded ads, Google's consent screen and Apple's tracking prompt (SR09, SR84) |
| Purchases, for later | @revenuecat/purchases-capacitor | Vendor | 15.0.0, Nov 26, 2026 | Not stated. Peer range allows it. | (SR85) |
| Purchases, for later | capacitor-plugin-cdv-purchase | Open project | 13.20.0, Oct 27, 2026 | No. Peer range stops at 8. | (SR86) |
| Controllers | None official | | | | Uses the web Gamepad interface (SR87) |

## App size

- Google Play counts "compressed download size". The base part may be 500 MB, each asset pack 1.5 GB, 4 GB in total at install ([Play Console Help](https://support.google.com/googleplay/android-developer/answer/9859372), STATED, SR88).
- Above 200 MB on Play, "users on a mobile data connection will see a non-blocking dialog" (STATED, SR89).
- Apple's ceiling is 4 GB uncompressed ([App Store Connect Help](https://developer.apple.com/help/app-store-connect/reference/app-uploads/maximum-build-file-sizes), STATED, SR90).
- Apple's 200 MB mobile data prompt: UNKNOWN on Apple's own pages. Only news sites give the figure (SR91).
- If pictures are downloaded after install, Apple wants the size disclosed (SR95), and Google offers Play Asset Delivery with "install-time, fast-follow, and on-demand" modes (SR92).
- What it means for a game of many painted pictures: the store ceilings are not the problem. The limits that bite are the 200 MB mobile data prompts and the roughly 300 MB picture memory on iPhone. PROPOSAL: keep the whole download under 200 MB, ship every picture inside the app, and hold each sprite sheet at 4096 by 4096 or smaller.

## What is new or about to change

| Date | What | Source |
|---|---|---|
| Sep 11, 2025 | PWABuilder's iPhone project archived | SR19 |
| Dec 8, 2025 | Capacitor 8 released | SR06 |
| Apr 28, 2026 | Apple requires Xcode 26 builds | SR29 |
| Aug 31, 2026 | Google Play requires target Android 16 (API 36) for new apps. This forces edge to edge and frees rotation on large screens. | SR28, SR57, SR61 |
| Oct 16, 2026 | Apple's review guidelines page: "Last Updated: October 16, 2026" | SR101 |
| Nov 30, 2026 | Capacitor 9 released. Needs Xcode 27, Node 24, iOS 16, Android 8. Names a folding iPhone, "the iPhone Duo". | SR01, SR02, SR93, SR96 |
| Dec 2, 2026 (tomorrow) | "CocoaPods trunk is expected to go read-only" | SR10 |
| Feb 2027 | "Google Play will require code optimization for larger apps" (Capacitor's words. Google's page not opened.) | SR11 |
| May 30, 2027 | Capacitor 8 maintenance ends | SR06 |
| Spring 2027 | Apple's next Xcode rule. Date UNKNOWN. | SR29 |

## Recommendation (PROPOSAL)

Use Capacitor, with the whole game inside the app and no network needed. Decide nothing final until the measurement below passes.

What competitors do:

- At our crowd size they do not use this route on phones. Poncle left web technology. Survivor.io is reported Unity.
- Smaller web built action games do use Capacitor and pass review in both stores in 2026 (SR37, SR38).

What the stores say:

- Both allow it when the game is bundled and behaves like an app (SR23, SR24, SR26, SR27).

My reasons:

- It is the only route that reaches both stores, keeps one code base with the showcase, and has kept up parts for every need on the list.
- Trusted Web Activity fails on iPhone, saves and ads. Cordova and Tauri add nothing. An engine port throws away the showcase code.
- Which version: PROPOSAL Capacitor 9, using official parts only for the measurement. Version 8 ends May 30, 2027, which may fall before the store release. Add the ad and purchase plugins only after they publish a release for 9.
- Do not use live update services or the 120 Hz plugin (SR94, SR43).

### The first measurement that proves or sinks it

Build one empty Capacitor shell around the densest scene. No ads, no store account.

| What | Detail |
|---|---|
| Devices, at least three | The oldest and weakest iPhone on iOS 16 that Brandon can get. The cheapest Android phone on Android 8 to 10 that he can get. One current phone of either kind. If possible also one Android tablet or foldable. Exact models are Brandon's call. I name none because I opened no device list today. |
| Scene | The enemy cap for that device's tier (150, 220 or 300) with every effect, damage numbers and sound running, for 20 minutes without pause. |
| Numbers to record | Time per picture: the share of pictures slower than 16.7 milliseconds and the worst single picture. Missed simulation steps. Memory of the web process and the graphics process. Heat: the phone's own thermal reading and whether the screen dims. Battery percent lost. Whether the web view was ended and restarted. |
| Side checks, a few minutes each | Low Power Mode on iPhone. Silent switch. Leave and return with sound. A Bluetooth controller. Save, force close, reopen. Fill the phone's storage and reopen. An Android phone with an old web view. Rotate and resize on a tablet. |
| Pass line (PROPOSAL, for Brandon and the build chat to set) | On the weakest device at its tier cap: at least 95 of every 100 pictures within 16.7 milliseconds, no process kill in 20 minutes, no heat warning. |

A cheaper first signal: open the same scene in Safari on the iPhone and Chrome on the Android phone. They use the same engines. A failure there sinks the route early. A pass there still needs the shell test, because the web view may differ (SR52).

### The fallback if it sinks

1. Lower the crowd and effects on phones only. The plan already has caps of 150, 220 and 300.
2. Raise the lowest supported phones.
3. If the weakest target still fails at 150 enemies, port the phone version to a game engine, as Poncle did. This is months of work and a second code base (SR32).

## What Brandon must do himself

- Provide a Mac that runs Xcode 27, or say that none is available.
- Provide the test phones, or name the ones he owns.
- Hold the phone for the 20 minute run and judge the heat by hand.
- Answer the questions at the end.

## What the showcase build must do now

So that wrapping later is a small step:

- Ship every file with the game and load it by relative path. No outside servers, no downloads at run time. The game must run from any web address (SR99).
- Put all saving behind one doorway that waits for an answer, so the store build can swap in native storage without touching the game.
- Put Back, pause and resume, haptics, keep awake, orientation, ads and purchases behind one doorway with do nothing versions for the browser.
- Keep the 60 Hz simulation separate from drawing. It must play right at 30, 60 and 120 pictures a second. Hide frame settings a device cannot honour.
- Use WebGL 2 as the base. Do not depend on WebGPU.
- Handle a lost graphics context: notice it, reload pictures, carry on (SR39).
- Keep sprite sheets at 4096 by 4096 or smaller. Load pictures per zone and release them. Keep a written budget for picture memory.
- Play all sound through Web Audio buffers, never through audio elements (SR56). Keep a tap to start step. Resume sound on return from background.
- Lay out with viewport-fit=cover and the standard env(safe-area-inset) values (SR59, SR60). React to any resize or rotation during a run (SR61).
- Read touch through touch or pointer events with a device width viewport (SR65).
- Read controllers through the standard Gamepad mapping.
- Pause and save when the page is hidden.
- Track the total size of the build. Target under 200 MB.

## What the store build adds later

- The Capacitor shell for iPhone and Android, with icons and splash screens.
- Native saves through Preferences and Filesystem, plus the iPhone privacy manifest (SR75 to SR77).
- Android Back and predictive back through the App plugin (SR78, SR79).
- Haptics, keep awake, system bars and phone orientation through plugins.
- Rewarded ads with the consent screen through the AdMob plugin (SR84). Purchases later (SR85, SR86).
- A lowest web view version and a plain "please update" screen below it (SR64).
- The yearly upkeep: new Xcode, new Android target level, new Capacitor version.
- The device tests above, repeated before each release.

## Questions only Brandon can answer

1. Do you have a Mac that can run Xcode 27?
2. Which phones do you own or can borrow? An older iPhone and a cheap Android phone matter most.
3. iPhone can only show 60 pictures a second in the app, and 30 in Low Power Mode. Is it fine to hide the 120 and unlimited settings on iPhone?
4. Should game sound go silent when the iPhone's silent switch is on?
5. Is iOS 16 and Android 8 an acceptable lowest line?
6. If weak phones fail the test, which do you prefer: fewer enemies on phones, dropping weak phones, or paying for an engine port?
7. Is a download under 200 MB a limit you accept for the painted pictures?
8. On Android tablets and foldables the game must rotate freely. Is that acceptable?

## What is missing from this research

- Developer account prices and steps. Not in my scope and not opened.
- Apple's own words on the mobile data download prompt and on the fast script compiler in WKWebView.
- Google's own page for the February 2027 code optimization rule.
- Android behaviour for Low Power, touch delay and sound after background. No page read.
- Tauri's lowest iPhone version.
- Any real measurement of Dusk Knight. Nothing here was run on a phone.
