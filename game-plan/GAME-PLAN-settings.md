# Dusk Knight settings, accessibility and controls (Nov 28, 2026)

This file owns every player-facing setting and its start value, what Reduce Motion changes, the three colour sets for enemy danger marks with measured ground contrast, every key, button, touch gesture and focus rule across all screens, and the portable save export code form (LR77).

Owning joins:
- Rules of the Settings screen, Blood, Language and Save live in `game-plan/GAME-PLAN-systems.md` section 12.
- Touch stick sizes, zones, steering curves, camera motion and shake caps live in `game-plan/BALANCE-feel.md` sections 3, 5 and 8; this file points to those numbers and never repeats or changes them.
- Exact Back routes, focus-loss pause, controller-lost interruption and save export/import validation live in `game-plan/GAME-PLAN-exact-rules.md` sections B5, C6, H6 to H9 and I1 to I7.
- On-screen English wording keys (`menu.settings.<setting_name>.label`, `.choice.<value>`) live in `game-plan/GAME-PLAN-text.md` (LR76).
- Screen layouts and upright-phone label widths (200 CSS px beside toggles, 312 CSS px for full rows at 390 CSS px viewport) live in `game-plan/SCREENS-menus.md` and `game-plan/SCREENS-run.md`.

Every value below is a `PROPOSAL` start value for the play review unless labelled `STATED` (from an opened source or ruling), `MEASURED` (computed by `game-plan/model/check_settings.py`), or `UNKNOWN`.

---

## 1. Every player setting

Settings opens from the small gear on Title (before any fight, LR28), the gear on Main menu, or the Settings button on Pause, and returns to the exact opener with changes already applied (Exact Rules I4). Every setting takes effect immediately without restarting a run. How each kind of setting is drawn (LR239, LR240; touch shapes, in pt; the computer draws at 1.40 times these, LR241): a `flag` is a toggle, its track 60 by 32 (iPad 64 by 34) with a knob of 28 and the word `On` or `Off` (`menu.settings.choice.on`, `menu.settings.choice.off`) set beside the pill, so its state is never told by colour alone, and the whole row, at least 52 high, is its touch rectangle; a number with a step is a slider, its groove 8 high with a knob of 28, its touch rectangle the groove's length by 48 high, and its value shown in numbers at the row's end; a choice among listed values is a stepper (left arrow, value, right arrow), its plate 40 high (iPad 44) and 150 to 220 wide, each arrow's touch rectangle 48 by 48; `Remap keys` is a tapped row that opens its view, and Language shows its value with no control while there is one language.

Where saved:
- Account save: stored in the local profile and included in the portable export code (Exact Rules H8).
- Device local: stored on this device or browser only, never overwritten when importing a save from another device (so importing a desktop save onto a phone does not force desktop frame caps or overwrite phone stick size).

### Master settings table (32 settings, 31 active in the English browser build)

| Group | Name on screen | Setting name | Default | Range or choices | Unit | What it changes | Where saved |
|---|---|---|---|---|---|---|---|
| Sound | Master volume | `audio_master_pct` | 100 | 0 to 100, step 5 | % | Scales all game audio together. | Account save |
| Sound | Music volume | `audio_music_pct` | 80 | 0 to 100, step 5 | % | Scales background music; starts below 100 so boss tells and hits stay clear. | Account save |
| Sound | Effects volume | `audio_sfx_pct` | 100 | 0 to 100, step 5 | % | Scales weapon hits, enemy tells, pickups, chests and menu cues. | Account save |
| Sound | Mute in background | `audio_mute_background` | on | `on`, `off` | flag | Silences all game audio when the tab or app moves to the background. | Device local |
| Display | Health bar under mount | `show_mount_health_bar` | on | `on`, `off` | flag | Shows or hides the thin health bar under the mount during a run (LR10). | Account save |
| Display | Blood | `blood_effects` | on | `on`, `off` | flag | When `off`, replaces Steel blood sprays with dark dust and sparks carrying the same hit signal (Systems D50). | Account save |
| Display | Effect brightness | `vfx_brightness_pct` | 100 | 25 to 100, step 5 | % | Single settings-owned effect brightness value (LR86). Dims player weapon, explosion and mutation layers without dimming enemy danger marks, pickups or the knight; `BALANCE-weapons.md` multiplies weapon rendering by this slider and then by its own `effect_in_mark_alpha`. | Account save |
| Display | Screen shake | `screen_shake_pct` | 100 | 0 to 100, step 10 | % | Linearly scales camera shake caps in `BALANCE-feel.md`; forced to 0 under Reduce Motion. | Account save |
| Display | Flashing | `flashing` | on | `on`, `reduced`, `off` | enum | `reduced` caps luminance pulses and drops bright strike flares; `off` removes all flashes and uses steady outlines. Defaults to `reduced` under Reduce Motion unless set `off`. | Account save |
| Display | Reduce motion | `reduce_motion` | auto | `auto`, `on`, `off` | enum | When `auto`, reads the device OS reduce-motion setting before frame 1 (LR28). Full effect list in Section 2. | Device local |
| Display | Damage numbers | `damage_numbers` | big_hits | `off`, `big_hits`, `all` | enum | `off` hides hit numbers; `big_hits` shows crits, Smite hits, evolved hits and boss hits only; `all` shows every hit. | Account save |
| Display | Guide arrows | `offscreen_arrows` | on | `on`, `off` | flag | Shows or hides informative HUD-safe edge arrows for off-screen chests and elites (`BALANCE-feel.md`; player caption `menu.settings.offscreen_arrows.help`: Arrows at the screen edge to chests and elites. Danger warnings always show.). Attack-entry chevrons, the boss, lord and Runner marker, and the Runner gate marks stay always on and are never hidden by this toggle (LR83). | Account save |
| Display | Text size | `text_size_pct` | 100 | 100, 125, 150 | % | Scales live UI body and card text while preserving 48 x 48 pt touch targets and screen reflow (`SCREENS-menus.md`). What scales is reading text, every word set in mixed case (sentences, names, descriptions, values, row labels, tooltips, lock lines, prompt bodies, captions, teach lines, card text). What does not: a label set in capitals on a control or a bar (buttons, tabs, header titles), the title lettering, and the HUD's numerals and name plate; the layout role carries the flag, not the typeface style. Every badge grows, and its plate with it, whatever case its word is set in; the word is set in the case its text key gives (LR321). | Account save |
| Display | Graphics quality | `graphics_quality` | high | `low`, `medium`, `high` | enum | Scales cosmetic dust, ambient particles and ground decals; danger marks and silhouettes stay full quality at every tier. | Device local |
| Display | Frame cap | `frame_cap` | 60 | `30`, `60`, `120`, `unlimited` | fps | Caps render frame rate while the simulation stays fixed at `sim_step_hz` = 60 (`BALANCE-feel.md`). | Device local |
| Danger marks | Danger mark colour | `danger_mark_palette` | default | `default`, `red_green`, `blue_yellow` | enum | Switches all enemy danger marks, boss rings and danger edge chevrons among the three palettes in Section 3. | Account save |
| Danger marks | Highlight enemy attacks | `highlight_enemy_attacks` | off | `on`, `off` | flag | Widens every danger mark dark outer rim by +1.0 pt above `danger_border_min_pt`, raises `MarkFill` opacity by +10 percentage points (to 35% climbing to 45%), and dims non-danger ground clutter by 20% while a tell is live. | Account save |
| Controls | Touch stick placement | `touch_stick_mode` | floating | `floating`, `fixed` | enum | Virtual stick placement on touch devices; zone and chase numbers in `BALANCE-feel.md`. Hidden on non-touch desktop. | Device local |
| Controls | Touch stick size | `touch_stick_size` | medium | `small`, `medium`, `large` | enum | Virtual stick radius on touch devices; mm/pt/px sizes in `BALANCE-feel.md`. Hidden on non-touch desktop. | Device local |
| Controls | Touch stick dead zone | `touch_stick_deadzone` | 0.14 | 0.05 to 0.30, step 0.01 | ratio | Inner neutral zone as share of touch stick radius (`BALANCE-feel.md`). Hidden on non-touch desktop. | Device local |
| Controls | Touch stick sensitivity | `touch_stick_sensitivity` | 1.0 | 0.6 to 1.6, step 0.1 | mult | Scales drag distance needed to reach full riding speed (`BALANCE-feel.md`). Hidden on non-touch desktop. | Device local |
| Controls | Mouse control | `mouse_control_mode` | off | `off`, `steer`, `face` | enum | Optional desktop mouse mode, mutually exclusive per D4 (`steer` rides toward pointer; `face` aims forward weapons; distances in `BALANCE-feel.md`). Hidden on touch-only phones. | Device local |
| Controls | Hold click to steer | `mouse_steer_hold_required` | off | `on`, `off` | flag | Active only when `mouse_control_mode` is `steer`; requires holding left mouse button to ride instead of following cursor hover (`BALANCE-feel.md`). | Device local |
| Controls | Right-stick facing | `right_stick_facing` | off | `on`, `off` | flag | Lets the controller right stick aim forward weapons during a run; releasing returns facing to riding direction (Systems section 3, D4). | Account save |
| Controls | Controller dead zone | `gamepad_deadzone` | 0.15 | 0.05 to 0.35, step 0.01 | ratio | Radial dead zone on both controller sticks (`BALANCE-feel.md`). | Device local |
| Controls | Controller vibration | `gamepad_vibration` | on | `on`, `off` | flag | Enables controller rumble on hits, boss slams, chest opens and evolutions; inactive when hardware has no haptics. | Account save |
| Controls | Button prompts | `gamepad_prompts` | auto | `auto`, `xbox`, `playstation`, `nintendo` | enum | Chooses on-screen controller glyph labels; `auto` reads the connected pad and falls back to `xbox`. | Device local |
| Controls | Remap keys | `key_bindings` | defaults | Sub-panel (Section 4) | map | Rebinds remappable keyboard actions (`key_remap_enabled` = on in `BALANCE-feel.md`), with Reset to defaults. Hidden on touch-only phones without a keyboard. | Account save |
| Gameplay | Pause on focus loss | `pause_on_focus_loss` | on | `on`, `off` | flag | Pauses live play when the browser window loses focus while still visible; backgrounding always saves and pauses (Exact Rules I6). | Device local |
| Gameplay | Quick chests | `quick_chests` | off | `on`, `off` | flag | Skips the five-moment chest reveal and jumps directly to the chest summary with Collect and Redraw; evolution and fusion choices still show normally. | Account save |
| Gameplay | Card input delay | `card_input_delay_s` | 0.35 | 0.00, 0.20, 0.35, 0.50 | s | Guard delay after a hand opens, rerolls or refills before a card commit is accepted (owned by `BALANCE-feel.md`, mirrored in `BALANCE.md`; Exact Rules B5, LR91). Focus still moves during the guard. | Account save |
| Language | Language | `language` | en | `en` (browser launch) | code | Row is hidden in the English-only browser build and appears only when a build ships two or more languages (LR36, D53). | Account save |

### Save and About rows in Settings (5 action rows)

| Row | Shown when | Behaviour |
|---|---|---|
| Save status | Always | Read-only status showing storage scope (`Saved on this device`, `Saved in this browser`, `Progress cannot be saved` with `Retry save`, or `Dusk Knight is open in another tab` read-only notice), `account_schema_version`, and the device-scope overwrite notice (Exact Rules H6, H7, I7). |
| Export save code | Always (disabled in read-only duplicate tab) | Generates and copies the portable account code (`export_code_format`, Section 5). Allowed from Title, Main and Pause; exports account progress only, never an active run (Exact Rules H8). |
| Import save code | Title and Main (disabled from Pause with helper note to return to Title or Main first) | Opens paste box, validates strict unpadded base64url canonical round-trip, CRC32C, `account_schema_version`, and keys and catalogue IDs in that order (LR85), then shows Import preview (version, land/clear counts, gold, mounts, weapons, explicit replacement warning) before Confirm or Cancel (Exact Rules H8). |
| Delete save | Title and Main (disabled from Pause) | Opens two-step confirmation; Confirm twice clears local profile, active run and receipts without touching other devices (Exact Rules H8). |
| Credits | Always | Opens the Credits screen. When opened from Settings or Main, Back returns to that caller; during the campaign finale, Back returns to the Ending screen with continuation pending, while Continue/World Map opens the World Map (Exact Rules I4). |

---

## 2. Reduce Motion

`reduce_motion` defaults to `auto` and is evaluated before the first visible frame so the Title screen itself never plays motion for a player whose device asks to reduce it (LR28, Exact Rules I1).

### Devices where `auto` follows the device setting

STATED from [MDN prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion):
- Web browsers (desktop and mobile): reads `@media (prefers-reduced-motion: reduce)` via `window.matchMedia` before frame 1 and updates live if the user changes the OS toggle.
- iOS and iPadOS (browser and native app): Settings > Accessibility > Motion > Reduce Motion.
- Android 9+ (browser and native app): Settings > Accessibility > Remove animations.
- macOS (browser): System Settings > Accessibility > Display (or Motion on macOS 25+) > Reduce motion.
- Windows 10 and 11 (browser): Ease of Access / Accessibility > Show animations / Animation Effects turned off.
- Linux GNOME and KDE (browser): Accessibility > Reduced animation, or KDE Workspace Behavior > Animation speed Instant.

If the player explicitly sets `reduce_motion` to `on` or `off` in Settings, their explicit in-game choice wins over the OS value on that device.

### Exact list of what Reduce Motion changes (PROPOSAL)

| Effect or screen element | Normal (`reduce_motion` inactive) | With Reduce Motion active |
|---|---|---|
| Screen shake (`screen_shake_pct`) | Linearly scaled up to `camera_shake_max_L` = 0.28 L and `camera_shake_max_deg` = 1.2 deg (`BALANCE-feel.md`). | Forced to `0` (zero camera translation and zero roll). Slider shows `0 (Reduce Motion)` while active. |
| Flashes (`flashing`) | Follows player setting (`on` by default): 0.05 s local warm-white hit pulse, strike rim flares, boss warning edge vignette pulse (up to 1/s). | Defaults `flashing` to `reduced` (if player had `on`; keeps `off` if player chose `off`). Removes bright rim flares and vignette pulses; replaces them with steady outline highlights. |
| Pause on a hit and hit flinch | No global horde freeze (`ENEMIES-behaviours.md`); rider hit plays `rider_hit_recoil_L` = 0.18 L sprite jolt over `0.12 s`; enemies play 0.05 s `HitFlash` and recoil. | Zero hit-stop frames; rider hit recoil becomes a steady 0.15 s outline tint with `0.00 L` sprite jolt; enemy `HitFlash` becomes a gentle 0.05 s opacity tint with no bright pulse. |
| Chest reveal | Five-moment animated reveal with spin, glow rise and item fanfare (`SCREENS-run.md`). | Replaces animated spin and zoom with a calm open-chest frame and a 0.20 s opacity fade straight into the chest summary (same clarity as `quick_chests`; evolution and fusion choices still show normally). |
| Title and Main Menu motion | Slow drifting sunset clouds, floating embers, swaying grass and fluttering cape/banner. | Still painted scene; clouds, embers, grass and banner/cape hold on a calm static keyframe. |
| Card spark and evolution/fusion loop | Animated `UI14-3` spark loop, card entrance slide and hover tilt (`SCREENS-run.md`). | Steady golden glow border and crisp 0.15 s opacity fade; zero flying sparks, slide-ins or card tilt. |
| Camera easing out for a boss ring | 1.5 s smooth zoom-out ease (`boss_camera_ease_s` = 1.5 s) plus `camera_lead_s` = 0.25 s velocity lead (`BALANCE-feel.md`). | Replaces zoom swoop with a 0.20 s opacity cross-fade (or single step cut) to the framed ring view; sets `camera_lead_s` = 0.0 s so camera never drifts ahead of movement. |
| Mount horizontal turn (`facing_flip_s`) | 0.10 s horizontal squash-flip (`BALANCE-feel.md`). | 0.00 s crisp instant mirror flip. |
| Danger mark interior motion | Fixed footprint with moving Way A chevrons/ticks or Way B advancing fill (LR17). | Keeps the same directional progress and endpoint. Holds edge contrast steady with zero strobing; a steady positional step at 0%, 50% and 90% of the authored tell can replace smooth travel, with the endpoint reached at the same release event. See Section 3. |
| Plinth rotation in Store and Outfitter | Smooth 90 deg/s continuous turn on drag or stick hold. | Crisp 45 deg angle snaps on button press, arrow tap or drag threshold; zero continuous spin inertia. |

---

## 3. Danger marks in colour

### Non-colour rule (STATED and mandatory)

Per `ENEMIES-behaviours.md`, LR17, [Game Accessibility Guidelines Basic](https://gameaccessibilityguidelines.com/basic/) and [Xbox Accessibility Guideline 103](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/103), no enemy danger mark ever relies on colour alone:
- Every damaging tell uses a fixed, unbroken FX6 or FX8 footprint, a dark outer edge and a pale inner edge painted inward, and a translucent `MarkFill` (25% climbing to 35% at release). A shape's safe wedge, walls, holes and clipping still come from the card. The edge never extends the hit boundary or moves with the timer.
- The two edges do not substitute for a pre-hit pose. A steady pale progress front moves along the attack's already-authored path: the existing Way A tick/chevron or the leading edge of the Way B sweep, or the existing tip, crescent or seams. Position says how far the tell has progressed, not where the rider is already taking damage. It starts at the card's origin or notch and reaches the card's endpoint at release. Non-damaging cues have no strike front, danger wash, release flash or filling countdown, and no closed outline, apex or flat fill (LR290); their geometry stays in place and any card-specific motion (such as child arrival, grains, a rising wall or gems) is local cosmetic motion, not a sweep to a hit.
- Non-damaging cues keep dual edges on their individual segments, with a neutral graphite `#30343C` outer and off-white `#DEDFDD` inner; they never close into a filled, continuous danger rim. A solid physical band or wall is not a tell: it may be continuous, with the dark/light edges attached only to the material and no fill in the playable centre. No player weapon, body, prop, mutation, harmless cue or ordinary HUD panel uses the active danger colour. For the knight's own rig and the mount he rides, the measure of that is the plate of point (e) below, not the body test (LR222).
- Body test, the one measure for `no body uses the danger colour` (MEASURED by `research/round6/tools/danger_check.py <cut-out>`, PIL and numpy only): on a clean cut-out of one body (a sheet of several bodies is cut to one first, as `PATH@x0,y0,x1,y1`) with the ground transparent (body = alpha over 127; an opaque picture is cut from its flat ground by RGB distance over 22 from its corner median), a body pixel is in the window if its CIELAB dE76 is under 20 (strictly less) from the default core stroke `#CD2449` or fill `#E63962`. A body passes at no more than 0.10% of its body pixels in the window. Passed Round 5 lords score 0.00% to 0.04%. The alternate palettes are not a body test: their bright motion colours (`#A6E9FF`, `#FFD6C2`) sit on ice and sand bodies by design, and the non-colour rule above carries the mark.
- Body test, point (a): A part that the body's card names as a danger source it holds or throws (for example the palm orb on EN24-2) is not counted, and it must be there: give its box to the script (`--exclude x0,y0,x1,y1`, in the cut-out's own pixels), and a reviewer ticks that the part is present. A tougher form, veteran or stronger form keeps that part where the plain form has it. Apart from that part, it is measured the same way as any body, on its own pixels, not relative to its plain form.
- Body test, point (b): The remedy is by code: the script's `--recolour <out.png>` moves every counted pixel in the window out of it (lightness kept, colour pushed straight away from the nearer danger colour to dE76 21, alpha kept) and re-measures. No picture is drawn again for this fault alone.
- Body test, point (c): A body Brandon has already passed as drawn (EN1 to EN27; `PLAN.md`, Nov 28, about 12:50 PM MT) is not redrawn for it. It is measured when the build cuts its sprites, and recoloured by the same script if it is over the line. Both the measure and the recolour are run on the sprite at its final cut size: a pass at full size does not carry to game size (MEASURED: EN1-1 reads 0.000% at full size after the recolour and 0.48% at 96 px; LR222).
- Body test, point (d), a body passed in from an earlier round (LR222): where a plate, strip or screen carries a body drawn in an earlier round and passed in unchanged (its entry's Keep line names it), that body's pixels are not the new picture's to pass or fail. The test runs on the picture's new parts, with the passed-in body left out by its own alpha mask, or by a box where no mask exists; the tile's note names the body and gives its share from its own clean cut-out. The body is measured once, on its own cut-out, under (c) or (e), and not again on each picture. No picture is faulted, drawn again or recoloured for a passed-in body's pixels.
- Body test, point (e), the knight (LR222): the body test is for bodies that can hurt the knight. His own rig (KN1: cape, plume, lance and horse cloth, in any outfit or dye) and the mount he rides are not measured by it and are not recoloured. In its place one plate is made by code: the knight's rig at 96.4 px per L in the default palette, with the coded rider edge and shadow on, standing on each danger mark type twice (the mark's rim through his ground anchor, and wholly inside the mark), on the LA1, LA2 and LA8 floors, once on the Destrier (KN1-1) and once on the Ember Wingless Drake (MO14-2). It passes when the rider's contour measure (`BALANCE-feel.md`, `Mounted rider edge and contact shadow`), run with the mark laid on the floor under him, reads at least 3.0 to 1 at its 10th percentile, and three blind readers shown the plate at game size each say correctly whether his ground anchor is inside, on or outside the mark. If the plate fails, the colour of the cape is a question for Brandon, put to him with two capes side by side; it is not changed by code. PROPOSAL of Project Planner.

### Paint dimensions and checks

PROPOSAL. At upright-phone 96.4 device px/L (1.00×, 3× display), apply the screen-space widths inward from the authored silhouette of the mark as laid on the screen (true shape, no squash: the ground is flat to the screen, LR230). The widths are screen widths, the same all round the mark; on a picture at another scale they scale with its px per L only (LR278). Standard dark outer edge is at least 6 px (2.0 pt; 0.0622 L is only 6 px turned back into L at 96.4 px/L), already `danger_border_min_pt`; on other shapes it is the row `Danger mark dark outer border` of `BALANCE-feel.md` (0.06 L or 2.0 pt, whichever is wider: 4.8 px on computer); solid pale inner edge immediately inside it is 3 px (1.0 pt, 0.0311 L); the near side of the pale line is not separated by the palette core. By palette column: the dark outer edge is `Dark outer rim`, the pale inner edge and the pale progress front are `Bright interior motion`, the wash is `Translucent fill`, and `Core stroke` is kept only for a card's inside markings (ticks, stripes), as `research/round6/tools/mark_paint.py` paints them (`#240812`, `#FF9EB5`, `#E63962`, `#CD2449` on `default`). Give the moving progress front a 3 px (1.0 pt, 0.0311 L) steady pale stroke wherever it fits. On other shapes the pale edge and the front are half the dark edge's width and never under 1.0 pt (PROPOSAL of Project Planner). Where a bright floor hides a progress front, back it with up to 3 px (1.0 pt, 0.0311 L) of dark paint on either side, inside the existing inner edge. Preserve dark/light layers under the player and pickups where visible; occlusion is not permission to fill disjoint shapes or draw across a safe gap.

PROPOSAL. The 0.22 L Bolt track is about 21.2 px across (the ground is flat to the screen, so nothing is foreshortened; LR230). Do not widen the hitbox, add outside glow or enlarge the warning to fit. For a locally pinched section, protect the 6 px dark edge and place the pale cue at the nearest wider in-mask section or as a clipped single inner stripe; do not invent a second edge over empty space. With Highlight enemy attacks, the dark target is 9 px (3.0 pt, 0.0934 L) and the pale stripe remains 3 px where both fit. Crop only after painting; a crop edge is not a new border. A dark-only clipped edge that fails the paired-edge test is a review failure, not a pass by definition.

PROPOSAL. On a 1179 × 2556 plate at 96.4 px/L, compare clean floor and marked floor before downsampling in colour and luminance greyscale. Against the local clean floor underneath each visible dark-stroke pixel, take the stronger ratio of the rendered dark sample and its nearest rendered pale sample within 12 px (4.0 pt, 0.1245 L). Require a 10th-percentile ratio of at least 3:1 on LA1, LA8 and the land with the lowest central-floor median luminance (Round 6 proof: LA2), at least 95% paired samples, and no paint outside the mark. Sample unpaired dark pixels as dark alone, not missing data. This is a screen for large gameplay outlines, not an accessibility certification or a human recognition result. For small HUD glyphs require at least 4.5:1 against the opaque backplate, and in a separate blind portrait greyscale pass correctly sort harmless versus damaging cues and order early/mid/late warns with sound off.

### Neutral cues and the HUD-safe edge

- PROPOSAL. `FX9-3` keeps the four open Sand Ridges corner brackets (1.50 × 0.45 L from its card) on LA4. It does not name Briar Snags: the LA2 slow patch uses a separate, irregular broken neutral root circle, 0.90 L diameter, with desaturated amber roots. Both can affect movement, neither costs health. `FX9-4` spawn uses exactly three broad, separated arcs with a hollow arrival notch around the 0.70 L spawn circle; `FX9-5` ally aura uses separated segments plus an on-body ally pennant. Leave at least 12 px (4.0 pt, 0.1245 L) between adjacent marks that must read as separate. Where the footprint permits, give a neutral stroke at least 18 px (6.0 pt, 0.1867 L) across so both dark sides can frame a pale centre. Do not add a centre fill or close a gap to meet this target.
- PROPOSAL. `FX10-2` is a short sector with five broad separated inward-facing brackets, no diagonal hatch or continuous track; the empty sector stays undamaged. `FX9-1` and `FX10-1` retain the wall mass and timing; once the wall breaks the gems appear only after danger marks clear.
- STATED/PROPOSAL (LR83). An announced attack which starts off-screen uses a **filled** directional danger chevron with a pale inner edge, no boss/lord glyph, and the same short non-colour progress on it as the announced tell. The neutral boss/lord/Runner source family uses a **hollow** direction arrow and a stable silhouette on the HUD-safe edge (the wing/source shape from `FX9-6`, helm from `FX10-3`); no timing sweep. Both families stay on regardless of Guide arrows; only chest and elite information arrows can be hidden. Place either on a small solid neutral backing, 72 × 54 px (24 × 18 pt, 0.747 × 0.560 L-equivalent at 1.00×), inset 18 px (6 pt, 0.187 L-equivalent) from the safe edge. The neutral HUD glyph uses the backing as the shared dark edge so its light face and hollow opening remain distinct; keep at least 12 px (4 pt, 0.1245 L-equivalent) clear across the centre of that opening. No such exception for the danger chevron. If two markers would overlap, keep the danger chevron visible and move the neutral marker along the same edge; never merge the shapes.
- PROPOSAL. Codes after the split (LR162, LR163): `FX9-3` is the Sand Ridges brackets only and `FX9-6` is the neutral source arrow and wing shape only. The Briar Snags root circle and the filled danger attack-entry chevron take their own picture codes in Round 6 (`references/SHEETS-PLAN.md`, section 11: the two mark sheets that follow `FX9-3` and `FX9-6` as new subjects). The inward brackets of the Winter Sovereign's F3 have no picture code; `AT58-3` takes its card's brackets. Where section 10 of `references/SHEETS-PLAN.md` says form of `FX9-3` (`AT1-3`, `AT21-1`, `AT21-2`), neutral broken bracket (`FX9-3`) on `AT58-3`, or edge marker (`FX9-6`) on `AT2-2`, `AT13-1` and `AT16-4`, that is the Round 5 record: Briar Snags takes the root circle, `AT58-3` takes its card's brackets, and the three off-screen attacks take the danger chevron.

### Three danger-mark colour sets

The passed default danger colour on the Round 3 FX3 and Round 4 FX6 sheets is magenta crimson `#CD2449` (STATED in `references/drafts/round-4/README.md` line 255). Two further colour sets (`PROPOSAL`) serve red-green colour vision deficiency (deuteranopia and protanopia, where reds and greens collapse toward brown-olive) and blue-yellow colour vision deficiency (tritanopia, where blues and yellows collapse toward teal-grey):

| Palette (`danger_mark_palette`) | Audience | Dark outer rim | Core stroke | Translucent fill (25% to 35%) | Bright interior motion | Internal contrast: Core vs Rim (MEASURED) | Internal contrast: Motion vs Rim (MEASURED) |
|---|---|---|---|---|---|---|---|
| `default` (Magenta Crimson) | Default (passed FX3 / FX6 art) | `#240812` | `#CD2449` | `#E63962` | `#FF9EB5` | 3.53:1 | 9.66:1 |
| `red_green` (Cobalt and Ice) | Red-green colour blind (deuteranopia, protanopia) | `#0A1633` | `#1A75FF` | `#2E86FF` | `#A6E9FF` | 4.28:1 | 13.37:1 |
| `blue_yellow` (Vermilion and Cream) | Blue-yellow colour blind (tritanopia) | `#260904` | `#E03A14` | `#F05024` | `#FFD6C2` | 4.26:1 | 13.93:1 |

### Measured contrast against the eight land medians (scope and limits)

Computed by `game-plan/model/check_settings.py` (saved in `game-plan/model/check_settings_output.txt`) by sampling the median RGB of the central 60% of each axis (36% of image area) of LA1 to LA6 (`references/drafts/round-3/`) and LA7 to LA8 (`references/drafts/round-4/clean/`), then computing WCAG 2.1 relative luminance contrast ratios against each palette's dark outer rim, core stroke and bright moving interior.

Scope and limits (LR90):
- The table below measures contrast against those eight land RGB medians (`MEASURED`), not every pixel or every possible rendered ground.
- Why the compound two-tone mark matters (`MEASURED`): a mid-tone core stroke alone (`#CD2449`, `#1A75FF` or `#E03A14`) scores only 1.12:1 to 2.26:1 against the eight medians. Pairing the dark outer backing rim with the bright interior motion gives an 8-median worst-case best-edge contrast of `3.15:1` on `default`, `4.58:1` on `red_green` and `4.56:1` on `blue_yellow`.
- Theoretical mathematical floor across any uniform floor luminance (0.0 to 1.0), if both opaque layers (outer rim and bright motion) remain adjacent (`MEASURED` as the square root of Motion vs Rim): `3.109:1` on `default` (`3.108:1` from the rounded 9.66:1 ratio), `3.657:1` on `red_green`, and `3.733:1` on `blue_yellow`. All three clear the [XAG 102](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/102) 3:1 floor for large visual elements in opaque arithmetic.
- Rendered legibility in-engine, including translucent `MarkFill` alpha compositing, ground texture variation, overdraw and weapon layering, is `UNKNOWN` until drawn and verified in the running build (LR90).

| Land (central 60% per axis, 36% of area) | Median ground hex (Lum) | Default Rim / Motion / Best | Red-Green Rim / Motion / Best | Blue-Yellow Rim / Motion / Best |
|---|---|---|---|---|
| LA1 Borderland Keep | `#95842F` (0.231) | 5.02 / 1.92 / **5.02:1** | 4.78 / 2.80 / **4.78:1** | 5.00 / 2.78 / **5.00:1** |
| LA2 Blackwood Weald | `#484A49` (0.068) | 2.10 / 4.60 / **4.60:1** | 2.00 / 6.69 / **6.69:1** | 2.09 / 6.66 / **6.66:1** |
| LA3 Blighted Mire | `#5D523B` (0.087) | 2.45 / 3.95 / **3.95:1** | 2.33 / 5.75 / **5.75:1** | 2.44 / 5.72 / **5.72:1** |
| LA4 Scorched Wastes | `#DD9960` (0.390) | 7.87 / 1.23 / **7.87:1** | 7.49 / 1.79 / **7.49:1** | 7.83 / 1.78 / **7.83:1** |
| LA5 Frostpeak Pass | `#9CAAC1` (0.397) | 7.99 / 1.21 / **7.99:1** | 7.60 / 1.76 / **7.60:1** | 7.95 / 1.75 / **7.95:1** |
| LA6 Ashen Citadel | `#61514E` (0.090) | 2.50 / 3.87 / **3.87:1** | 2.38 / 5.62 / **5.62:1** | 2.49 / 5.60 / **5.60:1** |
| LA7 Gloaming Glade | `#376C53` (0.122) | 3.07 / 3.15 / **3.15:1** | 2.92 / 4.58 / **4.58:1** | 3.06 / 4.56 / **4.56:1** |
| LA8 Highdawn Terrace | `#9BA4B3` (0.368) | 7.47 / 1.29 / **7.47:1** | 7.11 / 1.88 / **7.11:1** | 7.44 / 1.87 / **7.44:1** |
| Worst-case across 8 land medians | 8 sampled medians | **3.15:1** (PASS) | **4.58:1** (PASS) | **4.56:1** (PASS) |
| Theoretical opaque floor (any luminance) | Uniform 0.0 to 1.0 | **3.109:1** (PASS) | **3.657:1** (PASS) | **3.733:1** (PASS) |

---

## 4. Keys, buttons, touch and focus

### Touch controls

All touch stick placement, sizing, zone, dead zone, sensitivity and analog response numbers are owned by `game-plan/BALANCE-feel.md` sections 5 and 8 (`touch_stick_mode`, `touch_stick_size`, `touch_stick_deadzone`, `touch_stick_sensitivity`, `touch_stick_zone_pct`, `steer_min_speed_ratio`, `steer_full_tilt`, `steer_analog_curve`).

Touch gestures across menus and runs:
- Tap any button, card, tab, level stop or row to activate (minimum 48 x 48 pt touch target per `SCREENS-menus.md` A1 and LR125).
- Drag vertically to scroll long lists (Upgrades, Store grids, Codex, Settings).
- Drag horizontally on the preview plinth in Store, Outfitter, Loadout or Stable to turn the mount, or tap the two curved gold arrows beside the plinth to step 45 deg per tap.
- Tap the Pause button (top right of HUD) to pause; Android system Back gesture maps to the shared Back route (LR28, Exact Rules I4).

### Controller glyph labels (`gamepad_prompts`)

On-screen prompts always display the active device family's short label (keys in `GAME-PLAN-text.md`):

| Logical action | Keyboard default | Xbox (`xbox`) | PlayStation (`playstation`) | Nintendo (`nintendo`) |
|---|---|---|---|---|
| Confirm | `Enter` / `Space` | `A` | `Cross` | `B` (south face) |
| Back | `Esc` | `B` | `Circle` | `A` (east face) |
| Secondary action (Reroll / Redraw) | `R` | `X` | `Square` | `Y` (west face) |
| Tertiary action (Banish) | `B` | `Y` | `Triangle` | `X` (north face) |
| Previous tab / Hold | `Q` / `H` | `LB` | `L1` | `L` |
| Next tab / Skip | `E` / `S` | `RB` | `R1` | `R` |
| Turn plinth left / Page up | `[` | `LT` | `L2` | `ZL` |
| Turn plinth right / Page down | `]` | `RT` | `R2` | `ZR` |
| Pause / Menu | `Esc` or `P` | `Menu` | `Options` | `+` |

Note on Nintendo layout: physical south face button confirms and east face button goes back when `gamepad_prompts = nintendo` (matching standard Nintendo navigation while keeping the same logical Confirm/Back roles). Below, Xbox labels (`A`, `B`, `X`, `Y`, `LB`, `RB`, `LT`, `RT`, `Menu`) stand for the logical controller buttons.

### Bindings for every screen (20 action rows across all run and menu screens)

Every screen in `SCREENS-run.md` and `SCREENS-menus.md` is operable by touch alone, keyboard alone, mouse alone (with `mouse_control_mode = steer` enabled before the ride), or controller alone ([XAG 107](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/107), [XAG 112](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/112)).

Mouse-alone route before the ride (LR90): because `mouse_control_mode` defaults to `off` (D4), a mouse-only player enables steering entirely by click before starting a run. Click the Settings gear on Title or Main menu, click `Controls`, click `Mouse control` to `steer` (and optionally toggle `Hold click to steer`), then click Back and Ride or Start. Every menu, overlay, card hand and chest screen is already operable by click alone.

| Screen group | Action | Touch | Keyboard and Mouse | Controller (Xbox labels) |
|---|---|---|---|---|
| Run HUD (live play) | Move | Virtual stick in lower 40% (`BALANCE-feel.md`) | `W`, `A`, `S`, `D` or Arrow keys; optional `Mouse` in `steer` mode | Left Stick (analog) or D-pad (8-way digital) |
| Run HUD (live play) | Optional forward-weapon facing | Not used (facing follows riding direction) | `Mouse` pointer when `mouse_control_mode = face` | Right Stick when `right_stick_facing = on` |
| Run HUD (live play) | Pause | Tap Pause button (top right); Android Back | `Esc` or `P` | `Menu` or `B` |
| Level-up cards | Move focus / pick card | Tap card | `Left`/`Right` (wide) or `Up`/`Down` (phone), `Tab`/`Shift+Tab`, `Enter`/`Space`, click; quick-pick `1`, `2`, `3` (visible slots only, Exact Rules B5) | D-pad or Left Stick (neutral-reset) + `A` |
| Level-up cards | Reroll | Tap `Reroll` | `R` (or focus button + `Enter`/`Space`) | `X` (or focus button + `A`) |
| Level-up cards | Banish | Tap `Banish`, then confirm target | `B` (or focus button + `Enter`/`Space`; keyboard `B` only, Exact Rules C6) | `Y` (or focus button + `A`; controller `B` does nothing) |
| Level-up cards | Hold | Tap `Hold`, then pick card | `H` (or focus button + `Enter`/`Space`) | `LB` (or focus button + `A`) |
| Level-up cards | Skip | Tap `Skip` (shows live XP gain) | `S` (or focus button + `Enter`/`Space`) | `RB` (or focus button + `A`) |
| Level-up cards | Back | Disabled (does nothing, LR28) | `Esc` does nothing (Exact Rules C6) | `B` does nothing (LR28) |
| Chest opening and Evolution/Fusion | Skip reveal / Collect / Choose | Tap anywhere during reveal to skip; tap `Collect`, `Redraw`, or choice card | `Space`/`Enter`/click skips reveal; Arrows/`Tab` + `Enter`/`Space` picks or collects; `R` triggers `Redraw` | `A` skips reveal or confirms; D-pad navigates; `X` triggers `Redraw`; `B` does nothing (LR28) |
| Pause and Leave/Restart confirm | Navigate, switch `BUILD`/`STATS`, confirm, resume | Tap tabs or buttons; Android Back cancels/resumes | Arrows/`Tab` navigate; `Q`/`E` switch `BUILD`/`STATS`; `Enter`/`Space` confirms; `Esc`/`P` resumes or cancels confirm (LR59) | D-pad navigates; `LB`/`RB` switch `BUILD`/`STATS`; `A` confirms; `B`/`Menu` resumes or cancels |
| Revive prompt | Choose `Rise again` or `Fall` | Tap button | Arrows/`Tab` + `Enter`/`Space` or click; `Esc` does nothing (LR28) | D-pad + `A`; `B` does nothing (LR28) |
| Victory, Defeat, Mount reveal, Ending, Credits | Navigate, Continue, Retry, Upgrades | Tap button | Arrows/`Tab` + `Enter`/`Space` or click; `Esc` returns on Credits (Exact Rules I4) | D-pad + `A`; `B` returns on Credits (Exact Rules I4) |
| Title and Main menu (Layout B) | Navigate, Ride, Resume, open Settings | Tap action or gear icon; no Back arrow is drawn on Main on touch shapes, Android Back still returns to Title (LR124) | Arrows/`Tab` + `Enter`/`Space`; `G` opens Settings; `Esc` closes Resume/Abandon detail, else returns Main to Title | D-pad + `A`; `Menu` opens Settings; `B` closes open detail, else returns Main to Title |
| World Map (Realm and Land) | Move stops, inspect, Start, Back | Tap land/level stop, `START`, or Back arrow | Arrows/`WASD` move stops; `Enter`/`Space` opens or starts; `Esc` returns to Realm then Main | D-pad/Left Stick move stops; `A` opens or starts; `B` goes back |
| Upgrades (Forge) | Navigate 10 rows + 3 singles + Refund | Scroll and tap | Arrows/`Tab` + `Enter`/`Space`; `Esc` returns to opener (Main, Victory or Defeat) | D-pad + `A`; `B` returns to opener |
| Store (Layout B), Outfitter, Loadout, Stable | Change tab (Store 6 tabs; Outfitter 5 tabs) | Tap tab | `Q` (previous tab), `E` (next tab), or click tab | `LB` (previous tab), `RB` (next tab) |
| Store, Outfitter, Loadout, Stable | Turn the plinth | Drag plinth horizontally, or tap the two curved gold arrows (45 deg per tap) | `[` and `]` (or `J` and `L`) step 45 deg left/right; hold turns at 90 deg/s (snaps 45 deg under Reduce Motion); mouse drag rotates | Right Stick horizontal turns smoothly (90 deg/s, dead zone `gamepad_deadzone`); `LT` and `RT` step 45 deg left/right (single-press digital alternative, XAG 107) |
| Codex (Armoury, Bestiary, Achievements) | Switch tab, scroll, inspect detail, Back | Tap tab, swipe list, tap entry, tap Back | `Q`/`E` switch tab; Arrows/`PageUp`/`PageDown` scroll; `Enter`/`Space` opens detail; `Esc` closes detail first then returns Main | `LB`/`RB` switch tab; D-pad/Right Stick/`LT`/`RT` scroll; `A` opens detail; `B` closes detail first then returns Main |
| Settings and Save modals | Switch category, adjust slider, toggle, Back | Tap a group's tab, drag a slider or tap its groove, tap a toggle's row, tap a stepper's arrow, tap the Back arrow (LR240, LR244, LR242) | Arrows/`Q`/`E` switch category; `Left`/`Right` adjust sliders in single-press steps; `Enter`/`Space` toggles; `Esc` returns to opener or cancels modal | `LB`/`RB` or D-pad switch category; D-pad `Left`/`Right` adjust sliders; `A` toggles; `B` returns to opener or cancels modal |

### Remappable vs fixed bindings (owned by this file, LR83)

`GAME-PLAN-settings.md` owns the allowlist of rebindable keys and buttons and the fixed safety bindings that keep a player from locking themselves out; `BALANCE-feel.md` mirrors this list and does not define a separate remap contract (LR83).

Remappable keyboard actions (`key_bindings`, with primary and secondary key slots and a `Reset to defaults` button): Move Up, Move Down, Move Left, Move Right, Pause, Reroll, Banish, Hold, Skip, Quick-pick 1, Quick-pick 2, Quick-pick 3, Previous Tab, Next Tab, Turn Plinth Left, Turn Plinth Right, Open Settings.

Rebinding rules (PROPOSAL, following [XAG 107](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/107) and [XAG 112](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/112)):
- Rebinding shows a clear prompt (`Press any key, or Esc to cancel`) so mouse or keyboard users can always exit capture mode.
- Assigning a key already used in the same screen context swaps the two bindings and highlights the swap rather than leaving an action unbound.
- Every on-screen prompt, tooltip and teaching caption updates immediately to show the bound key.
- Fixed safety bindings: `Esc` always cancels key-capture mode and backs out of non-locked modals; `Enter` always confirms inside the remap dialog; controller `A` Confirm and `B` Back stay fixed in menus (platform-level OS remapping still works).

### Focus order and focus rules

Following [XAG 112](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/112), [XAG 113](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/113) and Exact Rules I4 to I7:
- Focus order: top-to-bottom, left-to-right matching visual layout. On tabbed screens (Settings, Store, Outfitter, Codex, Pause), focus starts on the active tab or category rail, moves right/down into the content list or grid, then into the primary action bar (Buy/Equip/Confirm), and finally Back.
- Looping: linear lists (Settings rows, Pause buttons, Upgrades rows, Main Menu buttons) loop from last to first; 2D grids (Store items, Bestiary portraits, World Map stops) clamp at outer edges or step to the adjacent action column.
- Modal trapping and safe defaults: opening any modal (Buy confirm, Refund confirm, Leave confirm, Import preview, Delete save confirm, Banish confirm) moves focus into the modal and traps focus inside until closed. Destructive modals (`End the run`, `Abandon`, `Delete save`, `Banish carried item`) default focus to `Cancel`; reward screens default focus to card 1 (Level-up) or `Collect` (Chest). Closing a modal restores focus to the exact button or grid tile that opened it.
- Visible focus ring: every focused control shows a high-contrast warm-gold outer border (`>= 3:1` against the dark iron panel) plus a subtle scale or font-weight shift, never colour alone. Focus never moves to an off-screen or hidden element, and non-blocking banners (`Progress cannot be saved`, `Found weapon`, teaching captions) never steal focus (Exact Rules I7).
- Neutral reset: menu analog sticks and mouse wheels must return to neutral after a screen transition before scrolling, and card hands enforce `card_input_delay_s` plus key release before committing (Exact Rules B5).

### Controller lost (`SCREENS-run.md`, Exact Rules I5)

- During a live run or an in-run overlay (Level-up cards, Chest, Evolution/Fusion, Pause, Revive prompt), disconnecting the active controller immediately freezes play and displays the `Controller lost` overlay.
- Reconnecting the controller alone does not unpause play.
- Any fresh press from keyboard, mouse, touch, or a connected controller (including tapping `Resume`) dismisses the overlay, consumes that press, flushes held steering, and restores the exact prior screen (live combat requires returning steering to neutral before fresh movement; open card/chest/pause overlays return intact with no accidental pick or Collect).
- On out-of-run menus (Title, Main, Map, Store, Upgrades, Codex, Settings), disconnecting a controller shows no blocking modal; focus stays visible and keyboard, mouse or touch takes over seamlessly.

---

## 5. Portable save export code and schema versions (H8, H9, LR85)

Agreed with the run rules writer (`game-plan/GAME-PLAN-exact-rules.md` H8 and H9):
- Setting: `export_code_format` = `DK1.<payload>.<check>` (`PROPOSAL`).
- First-build schema versions (`PROPOSAL`, LR85): `account_schema_version` = `1` and `run_schema_version` = `1` (`run_schema_version` applies to local saved runs only and is never written into the portable export code).
- Prefix: `DK1` (portable container format version 1 for Dusk Knight).
- `<payload>`: strict unpadded base64url (RFC 4648 section 5, alphabet `A-Z`, `a-z`, `0-9`, `-`, `_`, no `=` padding, payload length mod 4 is not 1) of UTF-8 JSON holding the portable account schema. The decoder must re-encode the decoded bytes as unpadded base64url and confirm the result equals `<payload>` letter for letter, rejecting any code whose unused trailing bits were edited (for example `DK1.eyJ4IjoxfR.bda3d084` beside `DK1.eyJ4IjoxfQ.bda3d084`, LR85).
- `<check>`: 8-character lowercase hexadecimal CRC32C (Castagnoli polynomial `0x1EDC6F41`) computed over the original UTF-8 JSON bytes before base64url encoding, left-padded with zeros to 8 digits.
- Exact validation order before Import preview opens (LR85): (1) container format (`DK1.<payload>.<check>`), strict unpadded base64url alphabet, length and canonical re-encode match, plus 8-digit lowercase CRC32C check; (2) UTF-8 JSON object parse and `account_schema_version` check; (3) required keys, value types and known catalogue IDs (lands, levels, weapons, mounts, cosmetics, settings); (4) only after all checks pass, show the Import preview.
- Version policy for `account_schema_version` = `1` (LR85, Exact Rules H9): on a higher version (`> 1`), refuse the import cleanly without touching local data and show an unsupported-newer-version notice asking the player to update the game. On a lower version (`< 1`) or non-integer in build 1, refuse as invalid before preview; in future builds (`current > 1`), older valid integer versions `>= 1` run through sequential migrators (`v -> v+1`) before key and ID validation, while anything `< 1` is still refused.
- Version policy for `run_schema_version` = `1` (LR85, Exact Rules H9): on a higher version (`> 1`), refuse to load the saved run cleanly without modifying account progress and show an unsupported-newer-version notice. On a lower version (`< 1`) or non-integer in build 1, treat the saved run as corrupt and clear/refuse it safely without touching account data; in future builds (`current > 1`), older valid integer versions `>= 1` migrate forward or settle safely per Exact Rules H9.
- Contents included in portable export: `account_schema_version`, gold balance, unlocked lands/levels/weapons/mounts/cosmetics, equipped look, best records (longest survived, cleared flags, best lord health bar, Bestiary kills, achievement progress), permanent upgrade ranks and single purchases, once-paid receipts, portable Account save settings (Section 1), and any pending earned presentation. Never includes an active run, device identifiers or secrets (Exact Rules H8).
- Validation and self-test (`MEASURED` in `game-plan/model/check_settings.py`): standard CRC32C vector `123456789` evaluates to `0xe3069283` (PASS); sample account JSON round-trips cleanly in 229 characters; the audit non-canonical pair (`DK1.eyJ4IjoxfR.bda3d084` vs `DK1.eyJ4IjoxfQ.bda3d084`), an edited payload character, an edited check value, uppercase hex, padded base64url, wrong `account_schema_version` (`0`, `2`, string `'1'`), wrong `run_schema_version` (`0`, `2`), unknown land ID (`LA99`) and unknown setting key (`effect_brightness_pct`) are all rejected before Import preview.
- Import preview, atomic replacement, Cancel safety and Pause restrictions follow `game-plan/GAME-PLAN-exact-rules.md` H8 and H9.

---

## 6. Competitor options and accessibility guidelines (Decision records)

Every competitor and guideline claim below is `STATED` from pages opened directly during this pass, or marked `UNKNOWN` where not verified on those pages.

| Topic | Vampire Survivors | Survivor.io | Accessibility Guidelines (GAG and XAG) | Dusk Knight choice (`PROPOSAL`) and why |
|---|---|---|---|---|
| Audio controls | Separate Sounds and Music sliders, plus Classic Sound Effects toggle ([VS Wiki Options](https://vampire.survivors.wiki/w/Options)). Background mute `UNKNOWN`. | Sound and music toggles in Settings; separate SFX toggle reported in community threads; exact slider range `UNKNOWN` ([Dumb Game Lab](https://dumbgamelab.com/ref/en/survivor-io/)). | Separate volume controls or mutes for effects, speech and music ([GAG Basic](https://gameaccessibilityguidelines.com/basic/), [GAG Intermediate](https://gameaccessibilityguidelines.com/intermediate/)). | Master, Music (default 80%) and Effects sliders (0 to 100%, step 5) plus Mute in background (`on`). Keeps combat tells clear over music and stops tab audio leaks. |
| Visual clutter, shake and flashing | Flashing VFX toggle, Weapons ScreenShake toggle, Disable blood toggle, Damage Numbers toggle, Pixel Font, V-Sync and FPS Cap ([VS Wiki Options](https://vampire.survivors.wiki/w/Options)). | Reduced VFX toggle (dims player skills), Show Joystick toggle, Vibration toggle and Graphics quality noted in update coverage; exact defaults `UNKNOWN` ([Dumb Game Lab](https://dumbgamelab.com/ref/en/survivor-io/)). | Avoid flickering and repetitive patterns ([GAG Basic](https://gameaccessibilityguidelines.com/basic/)); avoid >3 flashes/s over 20% screen or saturated red flashes ([XAG 118](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/118)); let players scale or disable screen shake and animated backgrounds ([XAG 117](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/117)). | `screen_shake_pct` (0 to 100), `flashing` (`on`/`reduced`/`off`), `vfx_brightness_pct` (25 to 100%), `blood_effects` (`on`/`off`), `damage_numbers` (`off`/`big_hits`/`all`), and frame-1 OS `reduce_motion` (`auto`). Protects photosensitive and motion-sensitive players without hiding enemy tells. |
| Danger marks and colour blindness | No dedicated danger-mark colour-blind palette documented on the Options page ([VS Wiki Options](https://vampire.survivors.wiki/w/Options)). | Colour-blind options `UNKNOWN` from opened pages. | Never convey critical information by colour alone; pair with shape/pattern/icon and let players pick colours ([GAG Basic](https://gameaccessibilityguidelines.com/basic/), [XAG 103](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/103)); meet 3:1 contrast for large elements and 4.5:1 for standard elements ([XAG 102](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/102)). | Three measured palettes (`default`, `red_green`, `blue_yellow`) plus `highlight_enemy_attacks`, always paired with unbroken FX6 shapes and Way A/B interior motion. All three clear 3:1 against the 8 sampled land medians (`3.15:1` to `7.99:1`) and in opaque arithmetic over any uniform floor (`3.109:1` to `3.733:1`, `MEASURED`); rendered in-engine legibility is `UNKNOWN` until drawn (LR90). |
| Touch, keyboard, mouse and controller controls | Touch screen control stick with `Legacy` and `Default` joystick types; mobile orientation chooser (Portrait default, Landscape available); controller assignment and shoulder-button scrolling ([VS Wiki Options](https://vampire.survivors.wiki/w/Options)). Full key remapping `UNKNOWN`. | Virtual joystick with Show Joystick toggle; controller support on native mobile `UNKNOWN` from opened pages. | Allow full control remapping, single-press digital alternatives for analog inputs, both portrait and landscape support, and full menu navigation by keyboard or controller ([GAG Basic](https://gameaccessibilityguidelines.com/basic/), [XAG 107](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/107), [XAG 112](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/112), [XAG 113](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/113)). | Touch stick settings owned by `BALANCE-feel.md`, remappable keyboard keys, mutually exclusive mouse steer/face, optional right-stick facing (off by default), `LT`/`RT` digital 45 deg plinth steps alongside Right Stick, logical focus order and `Controller lost` pause. |
| Text size and Language | 13 languages listed in Account/Favorites; Pixel Font toggle; numeric text scaling `UNKNOWN` ([VS Wiki Options](https://vampire.survivors.wiki/w/Options)). | Language options exist in mobile builds; exact count and text scaling `UNKNOWN` from opened pages. | Readable default font and resizable UI/text ([GAG Basic](https://gameaccessibilityguidelines.com/basic/), [GAG Intermediate](https://gameaccessibilityguidelines.com/intermediate/)). | `text_size_pct` (100, 125, 150%) with live reflow; built for localization from day 1, with `language` row hidden in the English-only browser launch (LR36). |
| Save transfer and deletion | Delete Save hidden behind 7 taps on Account plus confirmations; Restore Backup / Data Recovery; cross-platform Poncle Account ([VS Wiki Options](https://vampire.survivors.wiki/w/Options)). | Account restore via platform store; local export code `UNKNOWN`. | Clear confirmation for destructive actions; remember all settings ([GAG Basic](https://gameaccessibilityguidelines.com/basic/)). | Visible two-step Delete save (disabled mid-run), plus `DK1.<payload>.<check>` portable export code with CRC32C and replacement preview (Exact Rules H8). No account wall required to play or transfer. |

---

## 7. How to verify (LR90)

Run `python3 game-plan/model/check_settings.py` from the repo's root (saved output in `game-plan/model/check_settings_output.txt`). The script exits with status `1` if any checked row, contrast floor, export fixture or count fails.

What the script reads from files:
- Eight passed land pictures: LA1 to LA6 from `references/drafts/round-3/` and LA7 to LA8 from `git HEAD` `references/drafts/round-4/clean/`, cropped to the central 60% of each axis (36% of image area) to compute median RGB, median relative luminance and linear-luminance p15 and p85.
- `game-plan/GAME-PLAN-settings.md` directly, parsing the Markdown tables to verify the counts (32 settings, 31 active in the English browser build, 6 setting groups, 5 Save and About action rows, 20 binding rows), the 12 palette hex values, and the 229-character sample export code length.

What is typed into the script by hand:
- The three danger-mark palette hex dictionaries (`default`, `red_green`, `blue_yellow`), the `LANDS` paths and 60%-per-axis crop bounds, `CURRENT_ACCOUNT_SCHEMA_VERSION = 1` and `CURRENT_RUN_SCHEMA_VERSION = 1`, the known land IDs (`LA1` to `LA8`) and portable Account save setting keys for the reference decoder, the standard CRC32C check vector (`123456789` -> `0xe3069283`), and the positive and negative export-code fixtures (including the audit pair `DK1.eyJ4IjoxfQ.bda3d084` vs `DK1.eyJ4IjoxfR.bda3d084`, edited payload, edited checksum, wrong schema versions and unknown IDs).

What the script does not test (`UNKNOWN` until the build runs):
- Rendered in-engine legibility of translucent `MarkFill` alpha compositing, ground texture variation, overdraw or weapon layering.
- Live UI text reflow at 125% and 150%, OS `prefers-reduced-motion` hookup, atomic save replacement or Cancel UI flow, or runtime input and focus behaviour.
