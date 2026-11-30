# Next kit batch

STATED scope: the unpainted pictures from the request, checked against M:155–184 and M:309. Source shorthand: M = `game/references/kit/KIT-PARTS.md`; J = `game/references/kit/kit_parts.json`; D = `r6/kit/R32-DELTA.md`; F = `r6/kit/FIRST-PARTS-DIGEST.md`. A colon gives the source line. No paint is ordered here.

## Kit pictures

STATED row values are the asks, not measured art. Canvas and piece sizes are in px; fill is the table's share of canvas. M = magenta `#FF00FF` and G = green `#00FF00` in the Key column; no key means edge to edge (M:316–320,329; J:9–13).

STATED centre and check codes (the checks are numbered as in M:349–362; check 13 is an attempt rule, not a pixel test):
- **Fixed**: no separate centre or grain field; painted whole, scaled whole. Checks 1–3, 6, 7, 13; the whole piece is the delivery, not a check 8 slice set (M:472–475,485–497; F:20–25).
- **Own**: own painted run, cropped; own grain. Checks 1–8, 11, 13 (M:428,474,478–479).
- **W1**: way 1, own painted run and grain mirrored at the centre. Checks 1–9, 11, 13 (M:429,439–443).
- **W2 iron**: way 2, face cropped from `floor.iron` (K04), matched to the piece's own tone; painted caps and rim lines kept. Checks 1–8, 11, 13, plus the separate way 2 proof (M:384,430,444–445).
- **W3 iron / W3 gold**: way 3, own cross-section with `floor.iron` (K04) or `fill.goldleaf` (K28) grain mixed in. Checks 1–8, 10, 11, 13; the field choice is STATED as a proposal where the ruling does not name it (M:431,435,446–453). For scroll track and thumb, check the ends of the upright run, not arrow caps (M:90,359,452–453).
- **W4**: way 4, no painted centre; hollow, with the piece's own painted edge grain mirrored and repeated. Checks 1–8, 11, 13; the separate mirror test is M:385, not the way 1 test at M:357. Any named floor goes behind the border, not into its painted edge grain (M:432,455–469).
- **Field**: crop from the painted whole field; own grain, no caps or join. The floor-style cutter uses 2, 4–7, 13; 4 and 5 are the cutter's evenness and far-apart crop tests, not a plain-run or cap-mirror test (M:339,349–362,524; D:120–125; F:12–13).

STATED a/b/c are Yes or No for the whole sheet if any part qualifies. (a) A run needs the join check, including a border at its corner/rail join (M:359); (b) way 1 or way 4 mirrors the laid run or edge (M:429,432); (c) Yes names a prior picture used by the assembly, even if already passed. For W4, a named floor is counted as a backing; where no particular backing is named, the exact field is UNKNOWN and isn't counted as a new paint prerequisite. MEASURED in the pilot: all scored starting joins on run pieces failed; some joins were UNKNOWN, not fails, and some diagnostic alternatives passed. K04 and K05 passed the pilot cutter; way 2 was not proved by its comparison, and way 4 showed a repeat (F:10–26,33–42,78–82; D:75–90). No way 3 look is proved here (M:411,531; D:127–128).

| Picture | Canvas; key; fill (source) | Each piece: asked size, centre/check code (source) | (a) Join | (b) Mirror | (c) Prior picture |
|---|---|---|---|---|---|
| K02 | 1672×941; M; 48% (M:161; J:69–81) | divider:divider 1080×180, W3 gold; centre diamond cut separately, no laid run of its own (size UNKNOWN; M:36,446); header.plate:plate 1576×180, Own (M:474); tooltip:plate 760×320, W4 over iron; tooltip:pointer 200×180, Fixed (M:97,456,475) | Yes | Yes | Yes: K28 grain; K04 backing (M:45,47,97,446) |
| K03 | 1672×941; M; 48% (M:162; J:84–97) | section.strip:iron and :gold 1576×182 each, W1 (M:439–440); node.badge:badge 230×230, bar.boss.notch:notch 180×340, timer.flourish:flourish 340×200, all Fixed (M:485,487,514); clock flourish mirrored as a whole at the other side of the clock, not at a run join (M:80) | Yes | Yes | No |
| K06 | 1672×941; M; 66% (M:165; J:124–134) | panel.parchment.frame:frame 720×720, W4 over parchment; card.frame.default:frame 720×720, W4, parchment specified for the level-up use (M:46,117–118,455,459); backing at other uses UNKNOWN | Yes | Yes | Yes: K05 backing for the named uses (M:46,117–118) |
| K07 | 1672×941; M; 66% (M:166; J:137–147) | card.frame.dark:frame and card.frame.gold:frame 720×720 each, W4 (M:119–120,460–461); dark uses iron behind; exact gold-frame backing UNKNOWN | Yes | Yes | Yes: K04 backing for dark cards/tiles (M:45,119) |
| K08 | 1672×941; M; 58% (M:167; J:150–164) | slot:slot 400×400 and well.art:well 580×580, Fixed (M:506–507); bar.boss.track:track 600×180, scroll:track 180×540, bar.xp.track:track 650×180, W3 iron; scroll:thumb 180×540, W3 gold (M:447–448,452–453) | Yes | No | Yes: K04 and K28 grain (M:447–448,452–453) |
| K09 | 1672×941; M; 57% (M:168; J:167–179) | plate.stat:plate 1576×180, chip:unselected and :selected 1260×220 each, Own; bubble.count:bubble 230×230, Fixed (M:483–484,505,508) | Yes | No | No |
| K14 | 1536×1024; M; 68% (M:170; J:195–207) | button.small.iron:normal and button.small.gold:normal 1440×240 each, Own; button.iconbox:normal 290×290, Fixed; field.text:field 900×320, W4 over iron (M:91,457,478–480) | Yes | Yes | Yes: K04 backing (M:91) |
| K17 | 1536×1024; M; 54% (M:172; J:225–238) | bar.boss.dread:band 630×210, W3 iron; bar.boss.twin:divider 230×290, Fixed; bar.escape.track:track 600×180, W3 gold; plate.row:row 1200×340, W4 over iron; key.wide:cap 720×190, Own (M:124,449–450,469,486,523) | Yes | Yes | Yes: K04 grain/backing; K28 grain (M:124,449–450) |
| K18 | 1672×941; M; 63% (M:173; J:241–255) | knob.round:knob 180×180, toggle.track:off and :on 390×204 each, path.dash:travelled 240×180, all Fixed; stepper.plate:plate 1576×236, Own; ribbon.caption:ribbon 1300×300, W4 over iron (M:110,458,496–499,515) | Yes | Yes | Yes: K04 backing (M:110) |
| K19 | 1672×941; G; 46% (M:174; J:258–268) | ribbon.red:ribbon 1576×202 and banner.danger:banner 1576×255, both W1 (M:442–443) | Yes | Yes | No |
| K20 | 1536×1024; G; 39% (M:175; J:271–281) | card.frame.evolved:frame 720×720, W4, exact backing UNKNOWN; seal:seal 320×320, Fixed (M:121,462,473) | Yes | Yes | No named prerequisite |
| K21 | 1672×941; M; 66% (M:176; J:284–294) | card.frame.cosmetic:frame_1 and :frame_2 720×720 each, W4, exact backing UNKNOWN (M:132,463–464) | Yes | Yes | No named prerequisite |
| K22 | 1672×941; M; 66% (M:177; J:297–307) | card.frame.cosmetic:frame_3 and :frame_4 720×720 each, W4, exact backing UNKNOWN (M:132,465–466) | Yes | Yes | No named prerequisite |
| K23 | 1672×941; M; 66% (M:178; J:310–320) | card.frame.cosmetic:frame_5 and :frame_6 720×720 each, W4, exact backing UNKNOWN (M:132,467–468) | Yes | Yes | No named prerequisite |
| K24 | 1672×941; G; 63% (M:179; J:323–336) | node:cleared, :current, :open, :locked 340×340 each; panel.crest:crest 1400×380; all Fixed (M:472,510–513) | No | No | No |
| K26 | 1672×941; M; 54% (M:180; J:339–355) | cap.round:cap 300×300; cap.bumper:cap 440×250; cap.trigger:cap 320×380; cap.small:cap 320×220; cap.stick:cap and cap.dpad:cap 320×320 each; key.square:cap 300×300; frame.ready:frame 400×400; all Fixed (M:504,516–522) | No | No | No |
| K28 | 1536×1024; no key; 100% (M:181; J:358–367) | fill.goldleaf:field 1536×1024, Field (M:47,524) | No | No | No |
| K29 | 1672×941; M; 52% (M:182; J:370–382) | bar.groove.track:track 540×180, W3 iron; plaque.land:plaque 1576×268, Own; bar.health.track:track 1090×180, W1; plate.pointed:plate 600×180, W2 iron (M:441,445,451,503) | Yes | Yes | Yes: K04 grain and face (M:445,451) |
| K30 | 1536×1024; M; 57% (M:183; J:385–402) | badge:iron and :gold 1340×180 each and pill.dark:pill 1130×190, Own; pips:diamond_filled, :diamond_empty, :star_filled, :star_empty, :dot_filled, :dot_empty 180×180 each, Fixed (M:488–493,500–502) | Yes | No | No |
| K31 | 1024×1536; M; 68% (M:184; J:405–416) | ring.medallion:ring 900×900, Fixed; header.bar:bar 680×390, W2 iron (M:444,509) | Yes | No | Yes: K04 face (M:444) |

## Three lists

- **STATED from the table, none of (a), (b), (c):** K24, K26, K28 (M:179–181,472,504,510–513,516–524).
- **STATED from the table, K28 is the only still-unpainted prerequisite:** K02, K08, K17 (M:446–453; F:12). These still have join tests; K02 and K17 still have the border-mirror question. If “only” also excludes those open tests, this list is empty.
- **STATED from the table, the rest:** K03, K06, K07, K09, K14, K18, K19, K20, K21, K22, K23, K29, K30, K31 (M:162,165–170,173–178,182–184,439–469,478–508). No future check result is known.

## Icon pictures

STATED M:271,275–288,292,312 and J:28–34,418–605 give the classes and totals, not filled-in sheet rosters. UNKNOWN: exact sheet allocations, icon sheet canvas, key, fill, requested per-icon paint sizes other than the Haunch cell minimum, the ten named upgrades and the medal names in the allowed sources (M:281,283,288,316–322,416; J:476–489,599–604). The labels below are names for this proposal, not official picture numbers. STATED for all the new sheets below: centre none, no separate grain field, (a) No, (b) No, (c) No new metal-field picture; their reference/content dependencies are in the table (M:271,279–288). STATED use checks 1–3 where the sheet is keyed, 6 for no writing and 13 for attempt history; the key and the new-icon cutter's exact gates are UNKNOWN here. The run/cap checks are not applicable; the reuse rule in check 14 is specifically for cuts from passed sheets, not a license to redraw sound cuts (M:349–362).

| Proposed sheet | Proposed contents (STATED inventory) | New or cut; dependency | Section 6 prompt lines |
|---|---|---|---|
| Small A | Steel, Fire, Frost, Storm, Holy, Blight; coin and coin stack; first four upgrade icons (M:279–281; J:451–489) | STATED new; consult Stable element looks and the Upgrades table for the names; coin pilot cut is rough, not approved source art (M:279–281) | 340, 341 |
| Small B | Remaining six upgrade icons; Revive, hourglass, skull, level star, hits taken, Critical chance (M:281; J:476–489) | STATED new; depends on Upgrades table and stat looks in UI72 and UI62 (M:281) | 340, 341 |
| Small C | Chest luck; Bleed, Burn, Chill, Shock, Rot; left arrow, X, gear, pause, info, resume (M:281–284; J:487–502,519–524) | STATED new; stat reference plus status hue/shape rules; button shapes are new, not cuts from rough pilot (M:281–284,340) | 340, 341 |
| Small D | Restart, quit door, stats, reroll, hold, banish, skip, redraw, refund, turn left, turn right, step left (M:284; J:525–536) | STATED new; reuse reroll and redraw as the corresponding stat icons; no separate stat art (M:281,284,290) | 340, 341 |
| Small E | Step right, retry; padlock, tick, cross, warning, plus, arrow, lord crown, boss skull, found mark, chain link (M:284–285; J:537–556) | STATED new; step right also serves the opening-row mark; padlock follows its stated UI rule (M:284–285) | 340, 341 |
| Small F | Guide arrow, gate, star, chest mark, controller lost; Sound, Display, Danger Marks, Controls, Gameplay, Save, Level select (M:285–286; J:557–576) | STATED new; use the run-mark rules and UI menu group references (M:285–286) | 340, 341 |
| Small G | Upgrades, Store, Stable, Codex, Outfitter; mouse, mouse held, finger press, WASD cluster, arrow cluster, left stick (M:286–287; J:577–597) | STATED new; UI69-2/UI68-3 menu looks and active-input rule; Outfitter is the armour stand (M:286–287) | 340, 341 |
| Medals A | First six achievement medals by order still to be supplied; names UNKNOWN (M:271,288; J:599–604) | STATED new; depends on medal roster and the UI79-1_m1 context, not a passed cut-out (M:288) | 340, 341 |
| Medals B | Remaining three achievement medals; names UNKNOWN (M:271,288; J:599–604) | STATED new; same dependency (M:288) | 340, 341 |
| Haunch | Roast Haunch alone; cell at least 512 px (M:283,338; J:505–512) | STATED new pickup and Heal art from one drawing; PA4 as look reference is PROPOSAL, never cut or reuse the withdrawn red vial (M:283,338) | 338, 341 |

STATED outside these new sheets: cut the 18 base weapons from WE1–WE5 and the 12 relics from PA1/PA2; run M:351,362 and repaint only failed cuts with that passed sheet handed in. The number of failed cuts is UNKNOWN. The 18 evolved and 6 fused cut-outs stand without new pictures (M:275–278,292,312; J:420–449).

## Proposed paint order

PROPOSAL: K28 → K24 → K26 → K09 → K30 → K03 → K08 → K02 → K17 → K14 → K18 → K19 → K06 → K07 → K20 → K21 → K22 → K23 → K31 → K29; cut the passed icons first, then Small A–G, Medals A–B and Haunch, subject to their source references. Why: get the missing grain and clean whole pieces first, then use K09 to prove a join, K03 to prove a middle mirror and K08 to prove a short cross-section run before repeating those methods. Before K02, resolve the border repeat; before K31, resolve the way 2 proof. Having a passed floor is not proof of either lay (M:359,384–385,428–435; F:78–82).

PROPOSAL for each kit picture, Section 6 prompt source lines only at right. On mixed sheets use each prompt only on its applicable piece; pair wording follows the actual states rather than giving every pair the iron/gold colours (M:319,336). Use the cutter checks in the table, not these prompt lines, for acceptance.

| Picture | Section 6 lines |
|---|---|
| K02 | 326–335, 337, 341 |
| K03 | 326–336, 341 |
| K06 | 326–335, 341 |
| K07 | 326–335, 341 |
| K08 | 326–335, 337, 341 |
| K09 | 326–336, 341 |
| K14 | 326–335, 341 |
| K17 | 326–335, 337, 341 |
| K18 | 326–336, 341 |
| K19 | 326–335, 341 |
| K20 | 326–335, 341 |
| K21 | 326–335, 341 |
| K22 | 326–335, 341 |
| K23 | 326–335, 341 |
| K24 | 326–330, 332, 334–336, 341 |
| K26 | 326–330, 332, 334–335, 341 |
| K28 | 326, 328, 339, 341 |
| K29 | 326–335, 337, 341 |
| K30 | 326–336, 341 |
| K31 | 326–335, 337, 341 |

## Differences and limits

- **MEASURED, written table vs JSON:** No difference found in the requested kit-sheet canvases, keys, fills, listed piece IDs or paint sizes; M:161–184 against J:69–416, excluding the pilot rows. The JSON's decimal fill ratios are rendered as percentages in the written table. Icon totals and reuse counts agree (M:12,271,275–278,312; J:28–34,420–449).
- **STATED, detail present on only one side:** M:307–322 and 324–385 give the running order, prompt language and cutter gates. J:55–417 gives sheet records, not those instructions, and J:418–605 is a class inventory, not an icon-picture roster. M:277–278 has the same listed initial reuse as J:436–449; neither says the cuts already passed. No extra icon paint sheet inferred for a failed cut.
- **STATED, ordering ambiguity:** M:310 puts the rest in number order, then M:311 singles out K28 afterward; J:358 lists K28 between K26 and K29 and does not specify a paint sequence. M:446,450,453 names K28 as grain for earlier-numbered pieces. The proposal is not a ruling that changes that order.
- **STATED vs MEASURED, way 4:** M:432,455–469 and J:816,1159,2459,2751,3002,3075,3136,3189,3398,3559 describe it as “proved on the pilot's panel.” F:79–82 records peaks, mirrored grain and a floor fold; M:385 says visible repeats go to way 3. Both readings stand; no row has been silently switched to way 3. UNKNOWN: the fallback grain for a particular border unless later specified.
- **STATED vs MEASURED, checks:** M:353,357–359 orders corner matching, a way 1 middle join, way 3 row/edge checks and the phone join. D:123,127–129,137–141 says the pilot cutter did not validate painted corners or run the way 1/3 checks, and its original phone-join process differed. F:10–26,33–42 gives the later readings and alternatives; check applicability is not a pass.
