# Task: which layout a window gets, and how the interface scales (research, then a recommended rule)

From Project Planner (`/root`, the lead), 11:12 AM MT, Tue Dec 1, 2026 (clock read). You are `window_rule_researcher`. Report to `/root` by message only, under 200 words, ugly parts first, with the real time (`TZ=America/Boise date`). Your folder: `/home/user/workspace/dk_decisions/round7/window_rule_researcher/`. Write `FINDINGS.md` and `claims.tsv` there (one claim a line: claim, label, source link or file, the words quoted, date read). No commit, no push. Scratch under `/tmp/window_rule_researcher/`, removed when you report. The disk is small: no clones, no large downloads.

## Why this is asked

Dusk Knight is a top-down roguelite in the family of Vampire Survivors and Survivor.io (Brandon's baselines; his words of Nov 27, 2026: the competitors are the baseline; of Nov 28, 2026: "You do research and do what our competitors do."). It is built with web technology, plays in a browser first, and is then released on the App Store and Google Play in a native shell. The plan holds every screen as a layout for exactly four reference shapes:

| Shape | Reference size | Device px per pt | Safe box in pt (LR302) |
|---|---|---|---|
| `upright_phone` | 393 by 852 pt | 3 | x 16 to 377, y 60 to 818 |
| `sideways_phone` | 852 by 393 pt | 3 | x 59 to 793, y 12 to 369 |
| `ipad` | 1024 by 768 pt (sideways only) | 2 | x 10 to 1014, y 32 to 743 |
| `computer` | 1920 by 1080 px | 1 | none |

What the plan already rules (do not research again; STATED in the plan files under `/tmp/dk_integrate/game-plan/`, read only):
- The play field on any window: equal visible area, 324 L squared, the aspect clamped to 0.42 and 2.35 (`BALANCE-feel.md` lines 41 to 70). This is the field, not the interface.
- Each part of a layout is pinned to an edge of its screen (LR311 in `LEAD-RULINGS.md`). LR302 (2): the build reads the safe-area insets at run time; "Room that a larger phone gives goes to the play field and to flexible gaps, never to scaling a control."
- Floors: a touch control's rectangle at least 48 by 48 pt and 8 pt from the next; the smallest text 12 pt on the two phones, 16 pt on the iPad, 26 px on the computer; a setting `Text size` of 100%, 125% and 150%.
- The compose tool's numbers per shape: `/home/user/workspace/dk_compose/rules.json` (read only).

What the plan does NOT rule, and you are to find the practice for and recommend:
1. Which of the four layouts a given window gets (by its width, height, aspect, pointer kind, platform?).
2. What happens at sizes that are none of the four: a phone narrower than 393 pt (many Android phones are 360 dp wide; older iPhones 375 pt), a phone larger than the reference, an upright iPad or Android tablet, an iPad in a narrow multitasking window, a folding phone's near-square inner screen and its narrow cover screen, a computer window smaller than 1920 by 1080 (1366 by 768 laptops, a small browser window), a 4K monitor at 100% scaling, a high-density laptop (CSS px times 2), ultrawide and 4:3 monitors, a browser on a phone with its bars showing and hiding, a window being resized or rotated during a run.
3. Whether the interface scales as a whole, by how much, and with what least and most; or whether it keeps its pt sizes and only the gaps move; or a mix by kind of part.

## What to find (read the pages yourself; quote them; label every claim MEASURED, STATED or UNKNOWN)

A. The two baselines and three or four more of the genre on phones and computers (for instance Brotato, 20 Minutes Till Dawn, Magic Survival, HoloCure, Halls of Torment, Deep Rock Galactic: Survivor; your pick, say why):
- Their store pictures for the phone and for the tablet (App Store shows iPhone and iPad sets apart; Google Play shows phone and tablet sets): is the tablet's screen the phone's layout scaled up, or a layout of its own? MEASURE it: on one comparable screen of each (a level-up or a main menu), the share of the screen's width and height that a button, a card and the smallest text take on the phone and on the tablet. Say which pictures (link each), their px sizes, and your numbers.
- Upright, sideways or both, on phones and on tablets. What they do on a folding phone or in split screen, if any page says (patch notes, support pages, reviews). On the computer: windowed, resizable, fixed aspect with bars or a field that widens; an interface-scale setting if one exists (many PC games have "UI scale": say which of these do, with its range).
- What the makers say about how the interface scales (developer blogs, patch notes, postmortems). UNKNOWN where no page says.

B. What the engines the genre uses do by default, since a team's practice follows its engine: Unity's Canvas Scaler (Scale With Screen Size, reference resolution, match width or height; the manual's own advice), Godot's stretch modes (canvas_items, aspect expand), Phaser's Scale Manager (FIT, ENVELOP, RESIZE; this game is likely Phaser or plain canvas and DOM), and the web's own (CSS px, `devicePixelRatio`, `visualViewport`, `dvh` units, `env(safe-area-inset-*)`). Quote the manuals.

C. What the platforms require or advise, with dates:
- Android: window size classes (the dp breakpoints for width and height), the large screen app quality tiers and what Google Play asks of games and when (the Google Play researcher of this project read that large-screen Tier 3 and three foldable screenshots come in 2027; find the page and quote what it asks of a game: resizable, both orientations, no letterboxing?), what Android 16 (API 36) and 17 (API 37) do to an app that locks orientation or refuses resizing on a screen 600 dp or wider, and whether games are exempt (`android:appCategory`, or another flag).
- Apple: iPadOS windowing (an app's window can be resized freely; `UIRequiresFullScreen` and its end; the Apple researcher of this project read that from April 2027 resizing cannot be refused: find the page and quote it), what the smallest iPad window is in pt, whether an iPhone app may be upright only or must rotate, what the folding iPhone (named "iPhone Duo" on Apple's page of 2026, if you find it) asks, the Human Interface Guidelines' words on layout for games.
- Type and touch floors on each platform as the pages state them (Apple 11 pt and 44 pt; Material 48 dp), only if a page gives a number this brief does not have.

D. Arithmetic on real sizes. Build one table (a small script; keep it in your folder) of at least 30 real windows in pt or dp or CSS px, with their safe insets where a page states them: the smallest and largest iPhones that iOS 16 runs and the current ones, upright and sideways; the common Android phones (360 by 800, 384 by 854, 393 by 873, 412 by 915 dp and what else your sources show as common: cite a source of screen-size share); three folding phones, cover and inner, both ways; iPads from the mini to the 13 inch, both ways, and the iPad multitasking widths; Android tablets; computers (1280 by 720, 1366 by 768, 1440 by 900, 1536 by 864, 1920 by 1080, 2560 by 1440, 3440 by 1440, 3840 by 2160, 1024 by 768) and a phone browser with its bars. For each window and for each candidate rule below, compute which layout it gets, the scale, the smallest text in pt (from 12, 12, 16, 26) and the smallest touch side in pt (from 48), the free room or the overflow in each axis, and mark every window where a floor breaks or a layout does not fit.

Candidate rules to compute (add a better one if the practice you find points to it):
- R1, the engines' usual: each layout family has a reference box (its safe box or its full size: compute both); scale s = min(window safe width / reference width, window safe height / reference height); the layout box is scaled by s and the room left over goes to the pinned gaps and the field. Variants: s free; s capped at 1 from above on phones (LR302 (2) as it stands); s with a floor (below it the screen scrolls or a "window too small" plate shows: say what the baselines do).
- R2: pt sizes never scale; only gaps move; a window smaller than the reference is not supported.
- R3: R1 on the computer and the iPad family, R2 with a narrow-phone exception on phones.
- The choice of family: by the short side and the aspect of the window (give the thresholds your arithmetic supports: for instance short side under 600 pt is a phone, upright if height exceeds width), by pointer kind (touch or mouse), or by platform. Say what picks the `ipad` layout for an upright tablet, a near-square folding screen and a narrow iPad window (the plan has no upright tablet layout: is the upright phone's layout scaled up the practice of the baselines on an upright iPad? MEASURE it on their iPad pictures).

## What to hand back

`FINDINGS.md`: (1) the practice, baseline by baseline, with the measures; (2) the engines; (3) the platforms' rules with dates; (4) the table's summary and where each candidate breaks; (5) your recommended rule in numbers a builder can follow without asking (family thresholds, the scale formula, its least and most, what a window under the least does, what happens on resize and rotation during a run), marked PROPOSAL, with the case against it; (6) what you could not find (UNKNOWN). Plain words, no em dashes, never the words scrape or crawl, times in Mountain Time read from the clock, every link as a Markdown link whose words are the source's name. Never invent a number, a name, a quote or a link; an archived copy counts only if you say it is one.
