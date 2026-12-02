# Window rule: which layout a real window gets, and how the interface scales

By window_rule_researcher for Project Planner. Work began 11:12 AM Mountain Time, Tuesday December 1, 2026; this file was written at 11:37 AM Mountain Time (both read from the clock with `TZ=America/Boise date`).

Labels: MEASURED (by me, the method is given), STATED (a page says so, with the link and the words), UNKNOWN. A PROPOSAL is mine and is not a finding. Every claim is one line in `claims.tsv`. The table is made by `windows.py` (run `python3 windows.py`), which writes `windows_table.tsv` (every window against every rule) and `windows_summary.md` (the tables to read).

How pages were read: the platform and engine pages (Android, Apple, Unity, Godot, Phaser, MDN, Use Your Loaf) were saved whole and their quotes were checked against the saved text by a script. The game press, wiki, forum, share and device size pages were read as search excerpts or fetch summaries, not as whole pages; `claims.tsv` says which is which. No archived copy was used.

## The ugly parts first

1. Every baseline I could measure scales its controls with the window. None keeps point sizes fixed. That is against LR302 (2), "never to scaling a control". The competitors do the opposite of that sentence.
2. The four reference layouts sit exactly on the floors (12 pt text, 48 pt touch). So any window smaller than the reference either breaks a floor (if the layout scales down) or does not fit (if sizes stay fixed). There is no third outcome without redrawing. Android phones 360 wide (9.19% plus 3.03% of mobile screens by StatCounter, November 2026) land at scale 0.91: text 10.9 pt, touch 43.6 pt.
3. The plan has no layout for an upright tablet, a near-square fold or a narrow iPad window, while Google Play requires Tier 3 for games from August 2027 (resizing, rotation, 50/50 split) and Apple requires the iOS 27 SDK from April 2027, under which an iPad window is freely resizable.
4. The safe box of a window that is not a reference window is my assumption. The plan states four boxes and no rule to derive others.
5. Still UNKNOWN: what Survivor.io does on a tablet or a fold; whether each screen's gaps can absorb a narrow window; any maker's own words on a scaling rule.
6. `dk_compose/rules.json` says `text_min` 11 for touch shapes where the plan says 12.

## 1. The practice, baseline by baseline

All measures are mine, made December 1, 2026 on the full size store pictures with PIL (Python): I found the edges of one interface part by colour and brightness in pixel rows and columns, then divided its size by the picture's width, height, or the square root of its area. A part that keeps the same share across pictures of different shapes scales with that dimension. Store pictures are the maker's own captures of the game; they are not point sizes on a device, so no pt value is claimed.

| Game | What was measured | Result | Reading |
|---|---|---|---|
| Vampire Survivors | Pause glyph height over the square root of the picture area, five pictures: 1242x2208, 1284x2778, 1080x1920, 2732x2048, 2304x1440 | 3.38%, 3.44%, 3.47%, 3.30%, 3.29% | MEASURED. The run HUD scales with the window, upright and sideways alike |
| Vampire Survivors | XP bar height over the square root of area | 1.74% to 1.96% | MEASURED. Same |
| Vampire Survivors | Stage Selection START button width over picture width | 41.5% on three upright shapes; 16.7% and 16.6% on the two wide ones | MEASURED. Menus scale with width inside one family; upright and sideways are two layouts |
| Deep Rock Galactic: Survivor | Level box and pause glyph height over picture height, [phone picture](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/34/ad/97/34ad9780-7754-47ec-29af-d9b7a83ad0ae/DRGS_mobile_screenshot2_en_iOS_1242x2688_portrait.png/3000x3000bb.jpg) 1242x2688 against [iPad picture](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/6b/2a/62/6b2a62a5-05ab-b3a8-72bf-5690593a4f91/DRGS_mobile_screenshot2_en_iOS_2048x2732_portrait.png/3000x3000bb.jpg) 2048x2732 | 3.94% against 3.92%; 3.27% against 3.29% | MEASURED. The iPad gets the upright phone layout, scaled by height, pinned to the edges, with the extra width left free |
| Brotato | HP bar width and height over picture height, [phone picture](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/0e/de/70/0ede702d-bede-9f4d-f1c5-ee8f22d589b6/ff7c67fa-745a-4721-8359-d3a3342d2b34_2208x1242_1.png/3000x3000bb.jpg) 2208x1242 against [iPad picture](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/e8/d9/c2/e8d9c2cc-6b29-cb1e-1087-11be32fe0801/55be2ad1-9ce1-42b8-a229-1e15ee9bfc6b_2732x2048_1.png/3000x3000bb.jpg) 2732x2048 | 27.78% against 27.83%; 2.82% against 2.83% | MEASURED. Scales with height |
| Halls of Torment | Joystick knob over picture height, 2688x1242 phone against 2732x2048 iPad (pictures on the [Halls of Torment App Store page](https://apps.apple.com/us/app/halls-of-torment/id6511236288); their links are rows `hot_` in `store_pictures.tsv`) | 7.73% against 7.71% of height (3.57% against 5.78% of width); knob centre 11.9% against 11.7% of height from the bottom | MEASURED. Scales with height |
| 20 Minutes Till Dawn | Where the game sits in the [iPad picture](https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/27/18/58/271858ed-1f12-a723-dc52-d258ea61bb44/87adf166-e084-4452-a263-7cd81d9f1c77_ffd3e804671b4d6e79f81ad3c61211b9.png/3000x3000bb.jpg) 2732x2048 | Rows 287 to 1826: a 2732x1539 picture (16:9) with black bars above and below | MEASURED. Letterboxed on iPad |
| Survivor.io | Store pictures | Upright marketing art, not captures | UNKNOWN for tablet and fold. The store text says "Clear the map with one-hand controls!" (STATED) |

What the makers and the press say (STATED; all read as search excerpts):

- Vampire Survivors has both orientations as a setting. [Vampire Survivors Wiki, Options](https://vampire.survivors.wiki/w/Options): "Orientation: Portrait (default), Portrait Inverse, Landscape Left, Landscape Right ... Apply Orientation". [Vampire Survivors mobile FAQ](https://press.futurefriendsgames.com/vampire-survivors-mobile-faq): "The game starts in portrait, but you can swap to landscape from the Options menu."
- It cannot be changed during a run. [TouchArcade review](https://toucharcade.com/2022/12/09/vampire-survivors-mobile-review-controller-cloud-save-sync-dlc-unlock-iphone-ipad-pro/): "This cannot be done while on a run though".
- Sideways on a long phone it did not fill the screen in 2022. [Android Police](https://www.androidpolice.com/vampire-survivors-is-out-now-for-free/): "any screen that isn't 16:9 (i.e., most phones) will have black bars (pillarboxing) on either side of the game during gameplay". On PC, [PCGamingWiki, Vampire Survivors](https://www.pcgamingwiki.com/wiki/Vampire_Survivors): "16:10 aspect ratio only; this results in pillarboxing at resolutions wider than 16:10. Pixel perfect."
- On iPad, a player on [the App Store page](https://apps.apple.com/us/app/vampire-survivors/id6444525702): "It even goes into landscape automatically on my iPad".
- Deep Rock Galactic: Survivor had to fix rotation. Its release notes for 1.2.18 (read from the iTunes lookup API for app 6742194903): "Fixed an issue where the game wouldn't properly return to the main menu after finishing a dive or changing the screen orientation". On PC a player writes in a [Steam discussion](https://steamcommunity.com/app/2321470/discussions/0/600776571073081689/): "there is sadly no UI scaling option".
- Brotato on PC is built on one base size. The mod readme [KANA-MultiRes](https://github.com/BrotatoMods/KANA-MultiRes): "Keeps the default 1080p 16:9 resolution".
- Halls of Torment on PC: [PCGamingWiki, Halls of Torment](https://www.pcgamingwiki.com/wiki/Halls_of_Torment): "The game contains black bars when played at ultrawide resolutions." A [DJMMT review](https://djmmtgamechangerdoc.wordpress.com/2025/11/04/halls-of-torment-review-8-10/): "The game dynamically adjusts its size based on the window size you stretch it to, and it does so in real time." On mobile the publisher answered a Galaxy Fold aspect complaint in a [Reddit thread](https://www.reddit.com/r/hallsoftorment/comments/1gw4joy/here_comes_a_major_update_of_halls_of_torment/): "We've made multiple adjustments, and it should be fixed now."

The practice in one paragraph: each game draws one layout per orientation at one base size and scales the whole interface with the window (by height in Deep Rock Galactic: Survivor, Brotato and Halls of Torment; by the square root of area in the Vampire Survivors HUD; by width in its menus). Parts stay pinned to the edges. A tablet gets the phone layout of the same orientation, larger. None has a separate tablet layout that I could see. Only Vampire Survivors offers both orientations, and it will not switch during a run. Where a game does not adapt to a shape it shows black bars (20 Minutes Till Dawn on iPad, Vampire Survivors beyond 16:10, Halls of Torment on ultrawide). No measured game keeps sizes fixed in points.

## 2. The engines

All STATED, pages read whole on December 1, 2026.

- [Unity Canvas Scaler](https://docs.unity3d.com/Packages/com.unity.ugui@2.0/manual/script-CanvasScaler.html): the mode Scale With Screen Size "Makes UI elements bigger the bigger the screen is." Its Expand mode: "the size of the canvas will never be smaller than the reference". [Unity, Designing UI for multiple resolutions](https://docs.unity3d.com/Packages/com.unity.ugui@2.0/manual/HOWTO-UIMultiResolution.html) on the Match setting at 0.5: "choose a scale factor that's in between the two."
- [Godot, Multiple resolutions](https://docs.godotengine.org/en/stable/tutorials/rendering/multiple_resolutions.html): "Set the stretch mode to canvas_items. Set the stretch aspect to expand." Also: "To better support tablets and foldable phones (which frequently feature displays with aspect ratios close to 4:3), consider using a base resolution that has a 3:4 aspect ratio"; "to provide a user-accessible scaling option, using Stretch Scale is recommended"; "You can define a minimum window size by setting get_window().min_size".
- [Phaser Scale Manager](https://docs.phaser.io/phaser/concepts/scale-manager): the FIT mode is "adjusted to fit inside the given target area, while keeping the aspect ratio"; it also has RESIZE and EXPAND modes, least and most sizes, and a resize event.
- The web: [MDN, pointer media feature](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/pointer): coarse is "a pointing device of limited accuracy, such as a finger on a touchscreen", fine is "an accurate pointing device, such as a mouse." [MDN, length](https://developer.mozilla.org/en-US/docs/Web/CSS/length): dynamic viewport units "can cause the content to resize while a user is scrolling". Safe insets come from [MDN, env()](https://developer.mozilla.org/en-US/docs/Web/CSS/env); the visible part of a page from the [MDN, Visual Viewport API](https://developer.mozilla.org/en-US/docs/Web/API/Visual_Viewport_API); pixel density from [MDN, devicePixelRatio](https://developer.mozilla.org/en-US/docs/Web/API/Window/devicePixelRatio).

Reading: all three engines ship "one base size, scale to fit, expand into spare room, anchor parts to edges" as the standard answer, which is rule R1 with the plan's LR311. Vampire Survivors used Phaser before version 1.6 and Unity after, per [Wikipedia, Vampire Survivors](https://en.wikipedia.org/wiki/Vampire_Survivors) (search excerpt). Which engine Dusk Knight uses is UNKNOWN to me.

## 3. The platforms' rules, with dates

Android (STATED, pages read whole):

- [Android, Use window size classes](https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes): Compact is "width < 600dp" (99.96% of phones upright), Medium "600dp ≤ width < 840dp", Expanded "840dp ≤ width < 1200dp" (97.22% of tablets sideways); Compact height is "height < 480dp" (99.78% of phones sideways). The classes are of the window, not the device.
- [Android, Tier 3 large screen ready](https://developer.android.com/games/large-screen/tier-3): "For portrait-only games, support rotating to landscape on both unfolded foldables and tablets (rendering full screen on 1:1 and 10:9 inner screens, and cleanly pillarboxing on 4:3 and 16:10 displays)". Under Don't: "Stretch or compress the game viewport, characters, or UI elements". Changes must pass "without crashes, ANRs, level restarts, visual artifacts, or touch mapping offsets". The game must be "fully functional and playable in multi-window split-screen mode, including when running in a 50/50 split-screen window."
- [Android Developers Blog, Elevating game quality](https://developer.android.com/blog/posts/elevating-game-quality-foldables-large-screens-google-play): "Beginning August 2027, Google Play will require games to meet at minimum the baseline, Tier 3 (Ready)". "Beginning in April 2027" a listing needs "at least 3 foldable screenshots". Tier 2 asks for "proportional HUD scaling".
- [Android, large screen resizability for games](https://developer.android.com/games/develop/multiplatform/support-large-screen-resizability): "Test your game in various multi-window mode configurations (2/3, 1/2, 1/3 window size) and verify no gameplay or UI elements become cut off or inaccessible." Otherwise "the platform letterboxes your game in compatibility mode". For Play Games on PC: "You need to support at least 16:9 aspect ratio if your primary orientation is landscape and 9:16 aspect ratio if your game is portrait mode."
- [Android 16 behavior changes](https://developer.android.com/about/versions/16/behavior-changes-16) and [Android 17, restrictions ignored](https://developer.android.com/about/versions/17/changes/ff-restrictions-ignored): orientation and resize limits are ignored on windows from 600dp smallest width; games are exempt by the `android:appCategory` flag (my summary of the pages, not their words).
- [Android, adaptive app quality guidelines](https://developer.android.com/docs/quality-guidelines/adaptive-app-quality) names a test device "Foldable with 1:1 inner display (802x802 dp)".

Apple (STATED, pages read whole unless said):

- [Apple, Submitting](https://developer.apple.com/app-store/submitting/): "Starting April 2027, apps and games uploaded to App Store Connect need to meet the following minimum requirements." and "iOS and iPadOS apps must be built with the iOS & iPadOS 27 SDK or later".
- [Apple TN3192](https://developer.apple.com/documentation/technotes/tn3192-migrating-your-app-from-the-deprecated-uirequiresfullscreen-key): "Starting in iOS 27 and iPadOS 27, UIRequiresFullScreen no longer opts your app out of resizing". A scene may state a "preferred minimum size" with `UISceneSizeRestrictions`; the page's example is "a preferred minimum width of 500 points". It points to `isInteractivelyResizing` for work that should wait until a drag ends.
- [Apple, Managing your Metal app window in iPadOS](https://developer.apple.com/documentation/metal/managing-your-metal-app-window-in-ipados) (search excerpt): "On iPadOS 26 and later, people can always resize your app's scenes if they have enabled multitasking."
- [Apple, iPhone Duo, prepare](https://developer.apple.com/iphone-duo/prepare/): "Don't choose a layout by idiom" and "Base layout choices on size classes or available space instead." Also: "On the inner display, your app should look like a natural extension of its iPad layout."
- [Apple HIG, Designing for games](https://developer.apple.com/design/human-interface-guidelines/designing-for-games): "Avoid fixed layouts as much as possible"; text least 11 pt; buttons 44x44 pt by default and 28x28 pt at the least. [Apple, Adapting your game interface for smaller screens](https://developer.apple.com/documentation/metal/adapting-your-game-interface-for-smaller-screens): "Avoid using fixed-size UI elements".
- A [Unity forum post on iPadOS 27](https://discussions.unity.com/t/info-ipados-27-sdk-27-adaptability-changes-iphone-duo-updates/1737980) (search excerpt): with SDK 27 "App window is freely resizable, app rotates only to allowed orientations ... if iPad orientation differs from allowed app orientations, the app is rendered on its side or upside down".

Computer (STATED, search excerpt): [Steamworks, Steam Deck Compatibility Review](https://partner.steamgames.com/doc/steamhardware/compat): "the smallest on-screen font character should never fall below 9 pixels in height at 1280x800 ... we recommend aiming for 12px".

Reading: both phone platforms now say the same two things. Choose the layout from the window, not from the device. A game window will be resized, split and turned whether the game asks for it or not, with hard dates in April and August 2027.

## 4. The table: 80 real windows against the candidate rules

Sources of the sizes and insets are named in each row of `windows_summary.md` (among them [screens.guide](https://screens.guide/), [Use Your Loaf, iPhone 16 screen sizes](https://useyourloaf.com/blog/iphone-16-screen-sizes/), [Use Your Loaf, iPhone 17 screen sizes](https://useyourloaf.com/blog/iphone-17-screen-sizes/), [windowinsets.info, Galaxy Z Fold7](https://windowinsets.info/galaxy-z-fold7), [Folio Launcher](https://foliolauncher.com/screens/), [StatCounter mobile](https://gs.statcounter.com/screen-resolution-stats/mobile/worldwide/2026), [StatCounter desktop](https://gs.statcounter.com/screen-resolution-stats/desktop/)). The split window rows are shares I computed from a device size, not sizes a page states. Where no page states the insets the row says "none" and they count as 0.

My assumption for the safe box of any window (the plan states only the four reference boxes): each edge keeps the larger of the system inset and the family's own margin. Upright: top max(inset + 1, 16), bottom max(inset, 16), sides max(inset, 16). Sideways: top max(inset, 12), bottom max(inset, 24), sides max(inset, 16). iPad: top max(inset, 32), bottom max(inset, 25), sides max(inset, 10). Computer: none. These give back the plan's four boxes exactly.

Counts (a window is clean when no floor breaks and the layout fits):

| Rule | Text under floor | Touch under 48 | Under Apple's 11 pt text or 44 pt button | Does not fit | Under the proposed least | Clean |
|---|---|---|---|---|---|---|
| R1, fit to the safe box, scale free | 37 | 23 | 13 | 0 | 0 | 43 of 80 |
| R1, fit to the full window, scale free | 43 | 31 | 14 | 35 | 0 | 27 of 80 |
| R1, safe box, capped at 1 on phones | 42 | 23 | 13 | 0 | 0 | 38 of 80 |
| R1, safe box, with a least and a most, smaller window refused | 37 | 23 | 13 | 10 | 10 | 43 of 80 |
| R2, fixed sizes, only gaps move | 12 | 0 | 0 | 31 | 0 | 38 of 80 |
| R3, R1 on computer and iPad, R2 on phones with 8 pt side margins allowed | 20 | 0 | 0 | 20 | 0 | 41 of 80 |
| R4, the PROPOSAL below | 37 | 23 | 13 | 0 | 10 | 43 of 80 |
| R4 with phones capped at 1 (the LR302 reading) | 37 | 23 | 13 | 0 | 10 | 43 of 80 |

Where each candidate breaks (all MEASURED by the script):

- R1 fit to the full window: in 35 windows the scaled layout lands under the window's own system insets, because insets do not scale with the window (an iPhone 17 Pro has a 62 pt top inset on a window 2% larger than the reference). The safe box must be the thing that is fitted. This variant is out.
- R1 fit to the safe box, free: nothing is ever cut off, but every window under the reference breaks a floor: 23 touch windows have text under 12 pt and touch under 48 pt, 13 of them under Apple's 11 pt text least or its 44 pt default button. Worst real phones: iPhone SE 0.83 (text 10.0 pt, touch 39.9 pt), iPhone Duo cover 0.83 upright and 0.79 sideways, Android 360x800 0.91 (10.9 pt, 43.6 pt), iPhone 13 mini 0.95, iPhone 16e 0.99. A phone in a 50/50 split (412x457) gets 0.56 (6.7 pt text). 8 of 13 computer windows are under 1920x1080 and so under 26 px text (1366x768: 18.5 px; Steam Deck: 17.3 px).
- R1 capped at 1 on phones: the same breaks, plus an upright tablet now gets phone sizes (12 pt text on an upright iPad Pro 13, with 639 pt of width and 565 pt of height left empty). Worse than free.
- R1 with a least, smaller windows refused: 10 windows are refused, among them the iPhone SE, the iPhone Duo cover, a phone browser with its bars shown, and the 50/50 phone split that Tier 3 requires.
- R2 fixed sizes: no floor ever breaks on a window that fits, but 31 windows do not fit, including every Android 360 wide (33 pt short in width), 384 wide (9 pt short), iPhone 16e (3 pt short), iPhone SE (18 by 128 pt short) and every computer window under 1920x1080. On large windows it wastes the room: an upright iPad Pro 13 shows 12 pt text.
- R3 mixed: allowing 8 pt side margins saves only the 384 wide phones and the upright iPhone 16e. 360 wide is still 17 pt short. 20 windows do not fit.
- Family by device ("an iPad always gets `ipad`"): of the 12 windows where this differs from choosing by shape, 11 break. An upright iPad mini in the `ipad` layout scales to 0.72 (touch 34.6 pt) with 563 pt of height empty; the same window in the upright phone layout scales to 1.42. An iPad Pro 13 third window gets 0.44.
- Family by size class (`ipad` from 840 wide and 600 high): all 5 windows where it differs break, because fold inner screens and the iPad mini are smaller than 1024x768: Pixel Fold inner 0.82 (touch 39.3 pt), iPhone Duo inner sideways 0.85, Pixel 9 Pro Fold inner turned 0.86, Galaxy Z Fold8 inner 0.91, iPad mini sideways 0.97. In the sideways phone layout the same five windows scale to 1.10 to 1.50 and break nothing.
- Family by nearest aspect or by best fit: these pick the same family as the shape rule on plain phones and tablets and differ on near-squares only; see the first table in `windows_summary.md`.

The one finding that matters most: because the references sit on the floors, "scale to fit" and "never under the floor" cannot both hold on any window smaller than the reference. One of three things has to give: the floors (measured at the reference and allowed to scale), the references (redrawn with room over the floors), or the small windows (refused).

## 5. PROPOSAL: the rule in numbers

This is mine, not a finding. It follows what the baselines do.

**Which layout (family). Decide from the window, never from the device name.**

1. The build has no touch (desktop build; on the web, the primary pointer is `fine`): `computer`.
2. Touch, width ≥ height, and the safe box is at least 1004 pt wide and 711 pt high (so the `ipad` layout fits at scale 1 or more; with plain iPad insets that is a window of 1024x768 pt or larger): `ipad`.
3. Touch, width ≥ height, otherwise: `sideways_phone`.
4. Touch, width < height: `upright_phone`.

So an upright tablet, a narrow iPad window and a tall fold get the upright phone layout scaled up (as Deep Rock Galactic: Survivor does on iPad); a wide fold, a square and an iPad mini held sideways get the sideways phone layout scaled up; an exact square (802x802) counts as sideways.

**The safe box.** Window minus, on each edge, the larger of the system inset read at run time and the family margin (the numbers in part 4).

**The scale.** One number for the whole interface:

`s = min(safe width / box width, safe height / box height)`

with boxes 361 x 758 (upright), 734 x 357 (sideways), 1004 x 711 (ipad), and for the computer the whole window over 1920 x 1080 px. Every size in the layout (text, controls, gaps, margins of the layout itself) is multiplied by s. Parts stay pinned to their edge (LR311). Room left over in the longer axis goes to the play field and to the gaps between pinned groups, never to stretching a part. The Text size setting (100%, 125%, 150%) multiplies text after s. Do not snap s to steps.

**Least and most.**

| Family | Least | Most | What the least means |
|---|---|---|---|
| upright_phone, sideways_phone | 0.90 | 2.00 | text 10.8 pt, touch 43.2 pt drawn |
| ipad | 1.00 (by the family rule) | 2.00 | text 16 pt, touch 48 pt |
| computer | 0.50 (a 960 x 540 px window) | none | text 13 px, above the Steam Deck's 12 px advice |

**Floors.** The floors (12, 12, 16 pt, 26 px, 48 pt, 8 pt apart) are checked on the reference window and scale with s. As a guard, the touch area of a control (not its drawing) stays at least 48 pt on a side wherever 8 pt between areas still holds.

**A window under the least.** The same formula keeps running. Nothing is cut off and nothing is refused; sizes are simply not promised. On the computer build set the window's minimum size to 960 x 540 px. On iPad ask for a preferred minimum of 400 x 820 pt (scale 1.01 in the upright layout by my margin model). Known windows under the least: iPhone SE (0.83, 0.87), iPhone Duo cover (0.83, 0.79), an iPhone with Larger Text zoom (0.80), Android 360x780 sideways with bars shown (0.87), a phone browser with its bars shown (0.83 to 0.88), a phone in 50/50 split (0.56), a computer at 800x600 (0.42).

**Resize and rotation during a run.** On every change of window size: read the insets again, choose the family again, compute s again, lay out again. No restart, no lost run (Tier 3: no "level restarts"). During a drag, wait until the drag ends. If the family changed, pause the run and show the pause screen in the new layout; if only s changed, do not pause. The play field keeps its 324 L squared visible area under the plan's own rule. The baselines are weaker here: Vampire Survivors will not turn during a run, and Deep Rock Galactic: Survivor shipped a rotation bug.

**The case against it.**

- It breaks the plan's floors on every window under the reference: 23 of 67 touch windows, down to 10.8 pt text and 43.2 pt touch at the least, under Apple's 11 pt text least and its 44 pt default button. The 48 pt touch area guard is unproven because I did not check any screen for slack.
- It contradicts LR302 (2) as written. On a larger phone it scales controls up (Pro Max 1.13: 54 pt touch).
- Ten windows are under the least and get no promise, among them the iPhone SE class, the iPhone Duo cover and the 50/50 split that Tier 3 names.
- A tablet window in the upright layout can show text under the 16 pt iPad floor (iPad 9.7 upright 15.7 pt; iPad Pro 13 half window 15.5 pt; a 500 wide iPad window 12.1 pt). The 16 pt floor is tied to a device, the proposal to a window.
- Upright tablets and squares leave much of one axis to the field and gaps: 186 to 442 pt of width on upright tablets and tall folds, 209 to 392 pt of height on wide folds and squares. The reference layouts were not drawn with that much spare room in mind.
- Apple says the Duo inner display should feel like the iPad layout; here it gets the sideways phone layout (1.16) because the `ipad` layout would fall to 0.85.
- The computer rule lets text fall to 13 px. The plan's 26 px holds only at 1920x1080 and above.
- The safe box model is my assumption.

**Two ways out, for the lead to rule on.**

- Keep LR302 (2): use the same rule with the most set to 1.00 on a window whose short side is under 600 pt. The table shows the same breaks as the proposal (they are all under 1), and larger phones give their room to the field. This is the smallest change to the plan. It is not what the competitors do.
- Keep the floors honest: redraw the two phone references so their smallest text is 14 pt and smallest touch side 54 pt (the floors divided by 0.90, rounded up). Then the floors hold on every window down to the least, including 360 wide Android. This costs layout room on the reference phone and is the only option here in which no supported window breaks a floor.

## 6. What I could not find (UNKNOWN)

- What Survivor.io does on an iPad, an Android tablet or a fold. Its store pictures are marketing art.
- Any maker's own words on a scaling rule. Everything in part 1 is measured from pictures or said by press and players.
- A computer interface scale setting in Vampire Survivors, 20 Minutes Till Dawn or HoloCure. None was found. Deep Rock Galactic: Survivor has none, by a player's words only.
- Point sizes of the baselines' controls on a real device. Store pictures give shares, not points.
- The smallest window iPadOS allows, in points. Apple gives only examples (500 and 640 wide).
- Real split window sizes on iPad and Android. The table's split rows are computed shares.
- Apple's own point sizes for the iPhone Duo. Apple publishes pixels (1398 x 2034 and 2007 x 2853); pages disagree on the inner display in points (626 x 890 against 669 x 951). The table uses the simulator figures from screens.guide.
- Whether an upright-only iPhone game stays allowed under the iOS 27 SDK.
- Android insets for the StatCounter sizes (taken as 0) and in immersive mode; insets of the iPhone 8 Plus, 13 mini and 11 (taken as 0).
- Whether each screen's gaps can absorb a narrow window, and whether 48 pt touch areas stay 8 pt apart at scale 0.90. No screen was checked.
- Which engine Dusk Knight is built in, and so which of the engine modes applies.
- What a computer "px" is on a scaled display (physical or CSS). The proposal assumes the window's drawable pixels.
- Whether the game's art needs whole-number scales. Vampire Survivors on PC is "Pixel perfect"; the proposal does not snap.
- The share of each window. StatCounter and the other share figures were read as excerpts and count screens, not game windows.
