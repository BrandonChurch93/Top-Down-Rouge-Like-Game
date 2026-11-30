# typeface_judge: notes (Nov 30, 2026, Mountain Time)

Folder: `/home/user/workspace/dk_decisions/round7/typeface_judge/`. Plan worktree read at commit fe0717e. Nothing in the repo was edited. No picture generator was used; every board is drawn by PIL.

Labels: MEASURED (I ran it or looked), STATED (a file or page says so), UNKNOWN.

## Recommendation in one paragraph

Pair 1: **Vollkorn Bold** for headings, button labels, card titles and HUD numbers, with **Noto Sans Regular** for small text and card text. Runner-up: pair 4, Noto Serif Bold + Noto Sans. Both are SIL Open Font License 1.1. This is a look decision, so it is a proposal for Brandon with the boards, not a ruling.

## Boards (all opened and checked: nothing clipped, overlapping or unreadable)

- `typeface_board_1.png` Vollkorn Bold + Noto Sans (2059 x 1744)
- `typeface_board_2.png` Alegreya Bold + Alegreya Sans Medium
- `typeface_board_3.png` Merriweather ExtraBold + Merriweather Sans
- `typeface_board_4.png` Noto Serif Bold + Noto Sans
- `typeface_overview.png` all four side by side with the painted original (5696 x 1704, 3 px per pt)
- `typeface_overview_true_size.png` the overview at one third (1 px per pt, the size on a phone held at arm's length on a 1x screen)

Each board: the upright phone, 393 pt wide at 3 px per pt, with real strings from `GAME-PLAN-text.md` at the sizes its rooms give: `LEVEL UP` 24 pt (`run.card.title`), `WORLD MAP` 28 pt (`menu.map.title`), `RIDE` 22 pt on a 293 x 48 pt gold plate (`menu.title.ride`), `CONFIRM` and `Retry save` 16 pt on 132 x 48 pt iron plates, two 11 pt body strings (`run.teach.first_boss`, `run.card.help_banish`), a card (title 16 pt, `card.weapon.greatsword.desc` at 13 pt on two lines, `Damage +15%` and `Evolve Ready` at 11 pt), and HUD numbers (`Level 8` 12 pt, `12:47` 14 pt, `1,250` 12 pt, `120 / 150` 11 pt, three stacked clocks to show fixed-width digits). The painted lettering of UI17-1 is beside them.

Backings: cut from the clean UI17-1 (`git show HEAD:references/drafts/round-4/clean/Rouge lite Game - Round 4 UI17-1 - Clean - 1671x941.png`, saved as `crops/UI17-1_clean.png`). The painted words were removed by code: the plate's own blank columns mirrored over the lettering, dark interiors filled from an empty slot's texture. The gold plate shows a faint band where it was stretched; that is my cut, not the typeface. Scripts: `boards.py`, `faces.py`.

MEASURED by looking: pair 2 (Alegreya) reads clearly smaller than the others at the same point size. Pair 3 is the heaviest and widest. Pairs 1 and 4 sit closest to the painted lettering; pair 1's headings have the painted letters' curved, pen-like ends, pair 4's are plainer.

## 1. The painted lettering (MEASURED, UI17-1 and UI3-1)

Opened: `/home/user/workspace/tdr/references/drafts/round-4/Rouge lite Game - Round 4 UI17-1 - 1671x1033.jpg` and `/home/user/workspace/tdr/references/drafts/round-3/clean/Rouge lite Game - Round 3 UI3-1 - Clean - 1672x941.png`.

- The kit already uses **two** faces, not one serif. `GAME-PLAN-text.md` line 27 says "a serif face like the kit's"; the kit's small lines are a sans.
- Headings, button labels, card titles, HUD numbers: a bold serif with bracketed serifs and medium stroke contrast, in gold with a dark edge (dark brown on the gold plate, off-white on the iron plate). Mixed case everywhere (`Begin Run`, `Armoury`, `Greatsword`, `Whetstone`, `Blackwood Weald`, `Level 12`); capitals only for the screen title (`ROUGELITE`, `LEVEL UP`). Digits are lining (full height), not old-style.
- Small lines (`Choose your fate`, `Ride into darkness.`, `Damage +15%`, `Crit +8%`, `Pierce +2`): an upright humanist sans, regular weight, off-white, wide and open.
- `SCREENS-run.md` lines 105, 165, 215 (STATED): run clock `07:42` "in large white serif numerals".

Measures (`measure_painted.py`, output `painted_measures.json`, masks in `crops/masks_board.png`). Width = ink width / letters / capital height. Stroke = capital height / thick stroke.

| Painted line | Kind | Width | Capital height / stroke | Thick / thin |
|---|---|---|---|---|
| ROUGELITE | serif capitals | 0.939 | 4.00 | 2.0 |
| Begin Run | serif | 0.781 | 4.44 | 1.1 |
| Blackwood Weald | serif | 0.860 | 4.10 | 1.7 |
| Greatsword | serif | 0.756 | 4.57 | 1.75 |
| Whetstone | serif | 0.778 | 4.83 | 1.5 |
| Level 12 | serif | 0.658 | 4.60 | 1.7 |
| 1,284 | serif digits | 0.657 | 4.67 | 1.7 |
| Choose your fate | sans | 0.731 | 6.00 | 1.25 |
| Ride into darkness. | sans | 0.815 | 4.60 | 1.25 |
| Damage +15% | sans | 0.884 | 5.50 | 1.33 |

Limits: the painted strokes carry a soft edge, so stroke numbers lean heavy by about a pixel. `Armoury` and `120 / 150` masks were not clean and are left out.

## 2. What the plan needs (STATED in the files; counts MEASURED by `kfit.py`)

- 708 keyed strings with a room. Sizes used: 11 pt (139 strings), 12 (55), 13 (101), 14 (59), 15 (73), 16 (228), 17 (4), 22 (30), 24 (5), 28 (14). 125 strings are in capitals.
- Characters: plain ASCII letters, digits, `#%'()+,-./:;?` and one bullet `•` (3 uses). No accents, no dashes (banned by the file's rules). So **Latin only at launch**.
- Language: `GAME-PLAN-settings.md` line 59, `language` = `en` only; the row is hidden in the English browser build (LR36). The text file is written translation-ready (line 13). Vampire Survivors lists 13 languages (settings file line 285, STATED there). So the face should cover Latin with accents now and have Cyrillic and Greek for later. Chinese, Japanese and Korean need a second font in any case.
- Text size 100/125/150% (settings). Labels may wrap, not shrink (text file line 30).
- LR125: smallest text 11 pt, "cap height about 23 px on a 1179 px phone picture". 23 px / 33 px = 0.70 of the size. **A face whose capitals are shorter than 0.70 of its size fails this test at 11 pt as written.** See the table below.
- HUD: `Level {run_level}` 79/12/1, `{hp} / {max_hp}` 120/11/1, `{clock}` 51/14/1, `{gold}` 70/12/1, `{kills}` 61/12/1. The clock and gold change every second, so digits must be fixed-width or the number jitters.
- The length model: k = 0.52 mixed case, 0.66 capitals (text file line 27; `game-plan/model/check_text.py`).

## 3. What comparable games ship (STATED on the pages opened)

- Hades: a display serif for headings and names with a humanist sans for all small text, all open-licence fonts. Screen headings Spectral SC, names Caesar Dressing, dialogue, menus and HUD text Alegreya Sans ([Simple But How](https://www.simplebuthow.com/fonts-in/hades/hades-2020/); the font folder list is quoted on [Graphic Design Stack Exchange](https://graphicdesign.stackexchange.com/questions/163095/what-fonts-are-used-in-the-video-game-hades)). Hades II moved its body text to Lato, another sans ([Simple But How](https://www.simplebuthow.com/fonts-in/hades/hades-ii-2025/)).
- Darkest Dungeon: Dwarven Axe (paid display face) for titles; a plain sans (Ubuntu, per players) for descriptions ([Steam discussion](https://steamcommunity.com/app/262060/discussions/0/612823460268981859/), [Reddit](https://www.reddit.com/r/darkestdungeon/comments/ddl797/anybody_knows_what_font_this_game_uses/)).
- Diablo: Exocet (paid) for display; item and body text in a separate plainer face ([Barnbrook](https://barnbrook.net/work/diablo/), [bestfontgenerator guide](https://bestfontgenerator.com/guides/diablo-font/)). Diablo Immortal's exact text face: UNKNOWN.
- Halls of Torment: a fantasy serif for headings, a plain readable sans for everything else, per one review ([DJMMT review](https://djmmtgamechangerdoc.wordpress.com/2025/11/04/halls-of-torment-review-8-10/)).
- Vampire Survivors: a pixel font with a Pixel Font switch in Options that turns on a plainer readable face ([VS Wiki Options](https://vampire.survivors.wiki/w/Options)). Not a model for a painted game, but it shows the baseline treats readability as a setting.
- Survivor.io, Death Must Die: UNKNOWN (no page found in the time).
- Apple: iOS default 17 pt, minimum 11 pt, "for both custom and system fonts"; avoid light weights; a thin custom font should be set larger ([Apple typography](https://developer.apple.com/design/human-interface-guidelines/typography)).
- Material: the smallest style in its scale is Label Small ([Material type scale](https://m3.material.io/styles/typography/type-scale-tokens)); the page as fetched gave no number, so its size is UNKNOWN here (LR125 already cites Material).

Pattern: a serif with character for headings, a sturdy sans for small text and long lines. The painted kit already does this.

## 4. Shortlist, licences and where each file came from

All files: `https://raw.githubusercontent.com/google/fonts/main/ofl/<family>/<file>` (the Google Fonts GitHub repository), fetched Nov 30, 2026. Each `OFL.txt` is saved beside the font as `fonts/<Family>-OFL.txt`. First 12 characters of each file's SHA-256 are in `fonts/SHA256.txt`. All are SIL Open Font License 1.1 (MEASURED: read the first lines of each OFL.txt), which allows shipping inside a commercial game; the licence text must ship with the game, and the font may not be sold by itself. Lora, Merriweather, Source and Lato carry a Reserved Font Name: a modified file must be renamed (my reading, not checked with a lawyer: subsetting to WOFF2 for the web may count as a change; Vollkorn, Noto and Alegreya declare no reserved name in the OFL.txt lines I read).

| Face | File in `fonts/` | Repo folder | Weights | Fixed-width digits | Covers |
|---|---|---|---|---|---|
| Vollkorn | `Vollkorn-wght.ttf` | `ofl/vollkorn` | 400 to 900 (variable) | yes, with `lnum` + `tnum` switched on (default digits are old-style) | Latin, Cyrillic, Greek, Vietnamese |
| Noto Sans | `NotoSans-var.ttf` | `ofl/notosans` | 100 to 900 | yes, by default | Latin, Cyrillic, Greek, Vietnamese (no arrows) |
| Noto Serif | `NotoSerif-var.ttf` | `ofl/notoserif` | 100 to 900 | yes, by default | same |
| Alegreya | `Alegreya-wght.ttf` | `ofl/alegreya` | 400 to 900 | with `lnum` + `tnum` | Latin, Cyrillic, Greek, Vietnamese |
| Alegreya Sans | `AlegreyaSans-Regular/Medium/Bold.ttf` | `ofl/alegreyasans` | static | with `lnum` + `tnum` | same |
| Merriweather | `Merriweather-var.ttf` | `ofl/merriweather` | 300 to 900 | with `tnum` | same |
| Merriweather Sans | `MerriweatherSans-wght.ttf` | `ofl/merriweathersans` | 300 to 800 | with `tnum` | Latin, Greek, Vietnamese; no Cyrillic |

Also downloaded and measured, not shortlisted: Source Serif 4, Source Sans 3, Lora, Crimson Pro, Gelasio, Cinzel, Open Sans, Lato, Spectral Bold.

## 5. Measures of the candidates (MEASURED)

Likeness to the painted lettering (`measure_cands.py`, `candidate_measures.json`): the same strings set in each face, the same two measures, as a ratio to the painted (1.00 = same; stroke above 1 = lighter than painted). Distance = the two gaps added.

| Heading face | Width | Stroke | Distance |
|---|---|---|---|
| Vollkorn 700 | 1.022 | 0.984 | 0.038 |
| Merriweather 900 | 0.985 | 0.979 | 0.036 |
| Merriweather 800 | 0.978 | 1.027 | 0.049 |
| Noto Serif 700 | 1.023 | 1.029 | 0.052 |
| Cinzel 800 (capitals only) | 1.050 | 0.985 | 0.065 |
| Source Serif 4 700 | 1.012 | 0.906 | 0.106 |
| Alegreya 700 | 0.940 | 1.070 | 0.130 |
| Lora 700 | 1.051 | 1.081 | 0.132 |

| Small-text face | Width | Stroke | Distance |
|---|---|---|---|
| Merriweather Sans 400 | 0.863 | 1.135 | 0.272 |
| Noto Sans 400 | 0.892 | 1.353 | 0.462 |
| Lato 400 | 0.837 | 1.302 | 0.465 |
| Source Sans 3 400 | 0.852 | 1.346 | 0.494 |
| Alegreya Sans 400 | 0.814 | 1.377 | 0.563 |
| Open Sans 400 | 0.882 | 1.458 | 0.576 |

Every sans is narrower and lighter than the painted sans; Noto Sans is the widest of them. The painted sans strokes are fattened by the paint's soft edge, so the stroke gap overstates.

Real letter width k (average advance / size over all 708 filled strings, `kfit.py`, `k_measures.json`), capital height at 11 pt on a 1179 px phone (LR125 asks about 23 px), and strings over their room when wrapped by real widths:

| Face | k mixed (plan 0.52) | k capitals (plan 0.66) | Capitals at 11 pt | Over room, full width | Over room, 0.95 width |
|---|---|---|---|---|---|
| Vollkorn 700 | 0.469 | 0.632 | 22.3 px | 0 | 1 |
| Noto Serif 700 | 0.508 | 0.665 | 23.6 px | 1 | 4 |
| Merriweather 800 | between 0.485 and 0.494 (measured at 700 and 900) | between 0.660 and 0.670 | 24.5 px | 0 | 5 |
| Alegreya 700 | 0.412 | 0.586 | 21.0 px | 0 | 0 |
| Noto Sans 400 | 0.471 | 0.602 | 23.6 px | 0 | 0 |
| Merriweather Sans 400 | 0.470 | 0.618 | 24.5 px | 1 | 1 |
| Alegreya Sans 500 | 0.387 | 0.524 | 21.2 px | 0 | 0 |
| Source Sans 3 400 | 0.415 | 0.534 | 21.8 px | 0 | 0 |
| Lora 700 | 0.540 | 0.668 | 23.1 px | 3 | 8 |
| Cinzel 700 | 0.562 | 0.677 | 23.1 px | 6 | 15 |

The strings named: `menu.codex.damage` (`DAMAGE Hit and Run`, 150/14/1) is the one tight string for a bold serif (Vollkorn at 0.95 width, Noto Serif and Merriweather 900 at full width). `menu.land.boss_time` (`15:00`, 44/16/1) is over with Merriweather Sans. `run.hud.ready` (`READY`, 40/11/1), `menu.codex.tab_achievements`, `menu.codex.health` go over at 0.95 width with Noto Serif and Merriweather.

With the pair rule (heading face for capitals and for 16 pt and up, small-text face for the rest), **all four pairs fit all 708 strings at full room width** (MEASURED). So the plan's k model (0.52, 0.66) stays a safe first gate for pairs 1 to 4: every shortlisted face is at or under it, except Noto Serif capitals at 0.665.

Not tested: Text size 125% and 150% (the plan lets labels wrap); the 72 rank card bodies and the Bestiary entries (`check_text.py` parts 5 and 6); names in the catalogue file.

## 6. Recommendation

**Pick: Vollkorn Bold (700) + Noto Sans Regular (400; SemiBold 600 for emphasis).**

- Closest to the painted kit by measure among the heading faces (distance 0.038, tied with Merriweather 900) and by eye (the same curved stroke ends as the painted `Greatsword` and `Armoury`).
- Noto Sans at 11 pt gives capitals 23.6 px, so it passes LR125's test as written; it is the widest, most open of the sans faces tried, and its digits are fixed-width by default.
- Both cover Latin with accents, Cyrillic, Greek and Vietnamese; Noto has matching fonts for other scripts later.
- All 708 strings fit at real widths; the k model need not change.
- Open Font License, no reserved name on either.

**Runner-up: Noto Serif Bold + Noto Sans (pair 4).** One superfamily, both faces pass the 23 px test at 11 pt, digits fixed-width by default in both, distance 0.052. Plainer in look: closer to a document than to the painted kit.

**The case against the pick.**
- Vollkorn's capitals are 0.676 of its size: at 11 pt they measure 22.3 px, under LR125's "about 23". Three HUD keys are at 11 pt in the number face (`run.hud.health`, `run.hud.ready`, `run.hud.levelups_waiting`). Fix: never set Vollkorn under 12 pt (24.3 px; `9,999 / 9,999` still fits 120 pt), or set those three in Noto Sans SemiBold.
- Vollkorn's default digits are old-style and uneven in width. The build must switch on lining and tabular digits everywhere (CSS `font-variant-numeric: lining-nums tabular-nums`); one missed place shows wobbling digits. Pair 4 does not have this risk.
- Two families by different designers; a purist would take a superfamily (pairs 2 to 4).
- No font reproduces the painted lettering exactly: the painted letters were drawn by the generator. Brandon may prefer more fantasy in the title; Cinzel 800 matches the painted capitals (0.065) but has no lowercase, no fixed-width digits, and 6 strings would not fit, so it could only ever be a title-only third face.
- The pilot helper started with Cinzel + Lora: Lora 700 is wider than the model (k 0.540) and 3 strings go over their room.

## 7. What it changes in the plan (proposed text, nothing edited)

1. `GAME-PLAN-text.md` line 27: replace "a serif face like the kit's (UI17-1); the shipped font may differ" with the two named faces, their measured k (Vollkorn 700: 0.469 mixed, 0.632 capitals; Noto Sans 400: 0.471, 0.602) and the rule for which strings take which face. k = 0.52 and 0.66 can stay as the gate.
2. A new ruling: two faces; heading face for screen titles, button labels, card titles and HUD numbers; small-text face for everything else; lining fixed-width digits everywhere; heading face never under 12 pt.
3. LR125 text floor: say whether the test is the font size set by code (11 pt) or the measured capital height (23 px). With screens composed by code, the size is known and the first is exact.
4. Font files and both licence texts go into the build; the Credits screen names the two faces.
5. No string needs rewording.

## Not done

- Survivor.io and Death Must Die faces not found.
- Text size 125% and 150% fits not run.
- No sideways phone or iPad board.
- Italic, and a face for damage numbers over the play view, not looked at.
