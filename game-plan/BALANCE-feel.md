# Dusk Knight: Camera, Feel, Bodies and World Numbers

This file sets the start values for screen scale in knight-lengths (`L`), device fairness, camera behaviour, hit and body circles, steering across every input method, field layout, and the fixed simulation clock. Every number here is checked by `game-plan/model/check_feel.py` (saved output in `game-plan/model/check_feel_output.txt`) and aligned with `BALANCE.md`, `BALANCE-build.md`, `BALANCE-weapons.md`, `ENEMIES-behaviours.md`, `ENEMIES-bosses.md`, and `GAME-PLAN-systems.md`.

Fixed spine values carried in unchanged: knight `100` health, base riding speed `4.0 L/s`, damage classes `5 / 10 / 20 / 35`, enemy level 1 health classes `8 / 20 / 45 / 110 / 650 / 2,200 / 20,000`, `6` weapon and `6` relic slots, `5` ranks, and `pickup_reach_L = 1.5 L`.

Labels used throughout: `MEASURED` means verified programmatically by `game-plan/model/check_feel.py` (including on-disk image dimensions read by Pillow and arithmetic checks against parsed Section 8 settings); `STATED` means verified from an opened web source, a plan file, or a manual eye-read landmark on a named file and crop box; `PROPOSAL` means a recommended start value open to playtest tuning; `UNKNOWN` means not published by an external game or not yet proven in a rendered build.

### How to verify (`LR90`)

Run `python3 game-plan/model/check_feel.py > game-plan/model/check_feel_output.txt`. What the script reads from files: it parses the Section 8 settings table directly from `game-plan/BALANCE-feel.md` (`25` numeric keys plus flags) and opens all five passed art files on disk with Pillow to assert their exact pixel dimensions and declared play-art crop boxes. What is typed in by hand inside the script: the manual eye-read horse rump-to-muzzle pixel spans (`190 / 188 / 195 / 105 / 125 px`), the reference device screen specs and HUD shares, the authored enemy attack cards (`ENEMIES-behaviours.md`, `ENEMIES-bosses.md`, `ENEMIES-lords.md`), the pinned Walled Courtyard pillar coordinates, and the sample timing table. What the script does not test: rendered combat frames, optical legibility at `30 cm` on physical phones, runtime camera smoothing feel, crowd avoidance, swept projectile anti-tunnelling, or multi-FPS runtime soak behaviour (all `UNKNOWN` until built and tested in the live engine). The script tracks every checked assertion (Markdown sync, image dimensions, boss ring fit, `tell_s >= dodge_need_from_rest`, Walled Courtyard and Bridge clearances, and whole-millisecond integer tick bounds) and exits with non-zero status (`1`) if any checked row fails.

---

## 1. The screen in L

### What the passed pictures actually draw (disk size MEASURED by Pillow; horse span STATED by eye)

Full file dimensions and play-art crop boxes below are checked directly on disk by Pillow in `game-plan/model/check_feel.py` (`MEASURED`). The horse body length (`1 L` = rump to muzzle, excluding trailing cape and extending lance tip) and full sprite span on each named crop are manual eye-read measurements (`STATED`, not automated segmentation):

| Picture (exact file path on disk) | Disk size (px, MEASURED) | Play-art crop `(L, T, R, B)` | Crop size (px) | Horse body `1 L` (px, STATED) | Full sprite W x H (px, STATED) | Visible view (L) | Visible area (L^2) |
|---|---|---|---|---|---|---|---|
| `UI2-1` Computer 16:9 (`references/drafts/round-3/Rouge lite Game - Round 3 UI2-1 - 1672x1054.jpg`) | 1672 x 1054 | `(0, 113, 1672, 1054)` | 1672 x 941 | 190 | 325 x 180 (`1.71 x 0.95 L`) | 8.80 x 4.95 | 43.6 |
| `UI18-1` iPad 4:3 (`references/drafts/round-4/Rouge lite Game - Round 4 UI18-1 - 1448x1178.jpg`) | 1448 x 1178 | `(0, 92, 1448, 1178)` | 1448 x 1086 | 188 | 326 x 184 (`1.73 x 0.98 L`) | 7.70 x 5.78 | 44.5 |
| `UI18-2` Upright phone 9:16 (`references/drafts/round-4/Rouge lite Game - Round 4 UI18-2 - 941x1764.jpg`) | 941 x 1764 | `(0, 92, 941, 1764)` | 941 x 1672 | 195 | 330 x 194 (`1.69 x 0.99 L`) | 4.83 x 8.57 | 41.4 |
| `KN1 Game Size` 16:9 (`references/drafts/round-3/Rouge lite Game - Round 3 KN1 Game Size - 1280x720.jpg`) | 1280 x 720 | `(0, 0, 1280, 720)` | 1280 x 720 | 105 | 185 x 125 (`1.76 x 1.19 L`) | 12.19 x 6.86 | 83.6 |
| `Motion Test 04 ACE2` 16:9 (`research/motion-test/results/Rougelite-Game - Motion Test 04 - ACE2 - Still - 1280x720.png`) | 1280 x 720 | `(0, 0, 1280, 720)` | 1280 x 720 | 125 | 216 x 128 (`1.73 x 1.02 L`) | 10.24 x 5.76 | 59.0 |

Notice two things from the crops above. First, after trimming the top HUD frame (`113 px` on `UI2-1`, `92 px` on `UI18-1` and `UI18-2`), the three HUD layout sheets were drawn at nearly identical equal-area zoom (`41.4` to `44.5 L^2`) as close-up hero mockups so armor detail and HUD spacing read at a glance, not at live combat zoom. At `8.80 x 4.95 L`, a `12.0 L` boss ring or a `5.0 L` Bolt lane could not fit on screen at all, and an enemy sprinting at `4.4 L/s` would cross from the top edge to a centred knight in `0.56 s`. Second, even `KN1 Game Size` (`12.19 x 6.86 L`) is still too tight vertically for a `12.0 L` boss ring or a `5.0 L` Pyre Nova weapon radius.

### What the two reference games show

Vampire Survivors (STATED): on desktop, the game targets a `16:10` aspect ratio and pillarboxes wider screens ([PCGamingWiki](https://www.pcgamingwiki.com/wiki/Vampire_Survivors)); on mobile it supports Portrait, Portrait Inverse, Landscape Left, and Landscape Right orientations ([Vampire Survivors Wiki Options](https://vampire.survivors.wiki/w/Options)), and Patch 1.10 fixed camera zoom scaling on displays narrower than `16:10` in both portrait and landscape ([Vampire Survivors Wiki Patch 1.10](https://vampire.survivors.wiki/w/Updates/Patch_1.10:_Laborratory)). Its exact viewport span in player-body lengths is `UNKNOWN` (not published on those pages).

Survivor.io (STATED): portrait (upright) phone only, with the camera sitting close above the hero so enemies remain large enough to read in crowds ([Tyrbo](https://www.tyrbo.ai/make-a-game-like-survivor-io)). Its exact viewport span in hero lengths is `UNKNOWN`.

The ground view of both (MEASURED on store screenshots on Nov 30, 2026; `research/round7/reports/ground_view_judge/notes.md`, section `Competitors by picture`): on the [Steam](https://store.steampowered.com/app/1794680/Vampire_Survivors/) pictures of Vampire Survivors the floor pattern repeats at 56 by 56 px and the Garlic ring round the hero is about 153 by 151 px; on the [App Store](https://apps.apple.com/us/app/survivor-io/id1528941310) pictures of Survivor.io the paving tiles are about 74 by 72 px and the large red ring round the boss is 610.5 by 601.3 px. Both draw the floor from straight above and a round ground effect as a circle, with bodies standing upright. One round effect was measured in each game.

### Dusk Knight zoom rule and start values (PROPOSAL, MEASURED in check_feel.py)

Dusk Knight uses an **equal visible area** zoom rule: `view_area_L2 = 324.0 L^2`. For any screen or window of aspect ratio `ar = width / height`, the visible play area is:

- `visible_width_L = sqrt(view_area_L2 * ar)`
- `visible_height_L = sqrt(view_area_L2 / ar)`

Why fix visible area instead of height, width, or diagonal:

- Fixing height (`13.5 L` tall) would shrink an upright phone (`9:19.5`) down to `6.2 L` wide, cutting off horizontal warning time to `0.6 s` and leaving no room to sidestep a `2.0 L` Stampede lane.
- Fixing width (`24.0 L` wide) would make an upright phone `52 L` tall and shrink the knight to `49 px` wide (`16 pt`), destroying the painted figures required by D4.
- Fixing diagonal (`27.5 L`) gives a wide `19.5:9` phone `24%` less area than a `4:3` iPad and changes visible crowd density between devices.
- Fixing visible area (`324 L^2`) keeps visible crowd density identical on every device (so `BALANCE.md`'s caps of `150 / 220 / 300` translate directly to `0.46 / 0.68 / 0.93` enemies per `L^2`), gives upright phone players `12.23 L` across (fitting the entire `12.0 L` playable floor of a `6 L` boss ring at `1.00x` zoom with big `165 x 91 px` knight art), and keeps every cross-screen attack fair on all four shapes.

To prevent extreme ultrawide monitors or narrow split-screen windows from breaking the short axis, aspect ratio is clamped to `[view_min_aspect, view_max_aspect] = [0.42, 2.35]` (beyond `2.35`, height holds steady at `11.74 L` and extra width opens naturally with no letterboxing; below `0.42`, width holds steady at `11.67 L` and extra height opens).

| Device shape (reference size) | Aspect | Visible W x H (L) | Top HUD share | Clear H (L) | Scale (px / L) | Scale (pt / L) | Physical size (mm / L) | Knight full sprite (px) |
|---|---|---|---|---|---|---|---|---|
| Computer 16:9 (`1920x1080` @1x, 24 in) | 1.778 | 24.00 x 13.50 | 12% | 11.88 | 80.0 | 80.0 | 22.09 | 137 x 76 |
| iPad 4:3 (`2048x1536` @2x, `1024x768` pt) | 1.333 | 20.78 x 15.59 | 11% | 13.87 | 98.5 | 49.3 | 9.48 | 169 x 93 |
| Upright phone 9:19.5 (`1179x2556` @3x, `393x852` pt) | 0.462 | 12.23 x 26.50 | 16% | 22.26 | 96.4 | 32.1 | 5.33 | 165 x 91 |
| Sideways phone 19.5:9 (`2556x1179` @3x, `852x393` pt) | 2.168 | 26.50 x 12.23 | 14% | 10.51 | 96.4 | 32.1 | 5.33 | 165 x 91 |

The view is flat to the screen: these L are ground L in both directions, across and up, and a round area on the ground is a circle on the screen (LR230, a working rule of Project Planner's of Nov 30, 2026; Brandon's look at one flat and one tilted run screen is open, `PLAN.md`, Open).

Sanity checks verified in `check_feel_output.txt` on other common screens:

- Small Android upright phone (`1080x2340` @3x, `360x780` dp, 422 ppi): `12.23 x 26.50 L`, `88.3 px/L` (`29.4 pt/L`, `5.32 mm/L`).
- Computer 720p browser window (`1280x720` @1x): `24.00 x 13.50 L`, `53.3 px/L`.
- Ultrawide 21:9 monitor (`2560x1080` @1x): `27.83 x 11.74 L`, `92.0 px/L` (clamped height, zero black bars).

Cross-file anchor: the shortest viewport side across all four reference shapes is **`12.23 L`** (used by `BALANCE-build.md` for its `0.48x` local radius cap of `5.87 L`, and by `BALANCE-weapons.md` for its `10.0 x 10.0 L` Rune Stones virtual bounce box and `5.0 L` Pyre Nova ring, both of which sit cleanly inside every device's playfield).

### View choice for Brandon and what changes in the model (`225`, `324`, or `400 L^2`)

Because the passed HUD pictures (`UI2-1`, `UI18-1`, `UI18-2`) give the knight a much larger share of the screen's width than the recommended `324 L^2` play view (`2.73x` on Computer: `8.80 L` drawn vs `24.00 L` planned; `2.70x` on iPad: `7.70 L` drawn vs `20.78 L` planned; `2.53x` on Upright phone: `4.83 L` drawn vs `12.23 L` planned), `SCREENS-run.md` specifies a future true-size render check across all four pixel sizes above (`1920x1080`, `2048x1536`, `1179x2556`, `2556x1179`) plus one combat scene rendered at three defensible equal-area views on Computer (`1920x1080`) and Upright phone (`1179x2556`) so Brandon can pick visually. The rows below are arithmetic targets for those future renders (`MEASURED` arithmetic in `check_feel_output.txt` section 9; no combat scene has been rendered yet, so final visual feel is `UNKNOWN` until rendered). The right column lists **required zoom** to fit a `12.8 L` outer `6 L` boss ring vs **applied zoom** under the current caps (`1.25x` landscape/iPad, `1.00x` upright phone):

| View choice (`view_area_L2`) | Computer `1920x1080` (L, px/L, knight px) | Upright phone `1179x2556` (L, px/L, knight px) | Density at `150/220/300` caps (per L^2) | Centred Sprint / Swoop (upright, sideways) | 6 L boss ring: required -> applied zoom (PC / iPad / upright / sideways) |
|---|---|---|---|---|---|
| Option A: Close (`225 L^2`) | `20.00 x 11.25 L`, `96.0 px/L`, `164 x 91 px` | `10.19 x 22.09 L`, `115.7 px/L`, `198 x 110 px` | `0.67 / 0.98 / 1.33` (+44%) | `1.16 / 1.71 s`, `1.00 / 1.64 s` | `1.29->1.25x` / `1.11->1.11x` / `1.26->1.00x` / `1.46->1.25x` |
| Option B: Recommended (`324 L^2`) | `24.00 x 13.50 L`, `80.0 px/L`, `137 x 76 px` | `12.23 x 26.50 L`, `96.4 px/L`, `165 x 91 px` | `0.46 / 0.68 / 0.93` (base) | `1.39 / 1.81 s`, `1.19 / 1.73 s` | `1.08->1.08x` / `1.00->1.00x` / `1.05->1.00x` / `1.22->1.22x` |
| Option C: Wide (`400 L^2`) | `26.67 x 15.00 L`, `72.0 px/L`, `123 x 68 px` | `13.58 x 29.45 L`, `86.8 px/L`, `149 x 82 px` | `0.38 / 0.55 / 0.75` (-19%) | `1.54 / 1.88 s`, `1.33 / 1.78 s` | `1.00->1.00x` / `1.00->1.00x` / `1.00->1.00x` / `1.10->1.10x` |

What changes in the model if Brandon picks Option A (`225 L^2`) instead of `324 L^2`:

- **Crowd caps (`BALANCE.md`)**: exact rounded same-density caps for `225 L^2` are `104 / 153 / 208`; `105 / 155 / 210` are rounded suggestions to hold roughly the same `0.46 / 0.68 / 0.93` enemies per `L^2` crowd readability without wall-to-wall clutter.
- **Boss zoom cap and Sideways outcome (`BALANCE-feel.md`)**: raising `boss_camera_max_zoom_out` on landscape from `1.25` to `1.35` fits a `6 L` ring on Computer (`1.29x` required) and iPad (`1.11x` required), while **Sideways phone** (`8.76 L` HUD-clear height, needing `1.46x` to fit `12.8 L`) still clips vertically at `1.35x` (`11.83 L < 12.0 L` floor) and falls back to clamped ring-follow (`camera_ring_follow_weight = 0.65`) plus always-on boss/lane chevrons (alternatively, raising the Sideways cap to `1.46x` fits the `6 L` ring in full at `136 x 75 px` knight size, matching Option B sideways `6 L` boss size). On upright phone (`10.19 L` wide, `1.26x` required vs `1.00x` cap), `6 L` boss rings no longer fit floor-to-floor at `1.00x` and rely more heavily on always-on edge markers.
- **Weapon and build caps (`BALANCE-build.md`, `BALANCE-weapons.md`)**: shortest side shrinks from `12.23 L` to `10.19 L`, tightening the `0.48x` local weapon radius cap from `5.87 L` to `4.89 L`. Shrinking the Rune Stones virtual bounce box from `10.0 x 10.0 L` to `8.5 x 8.5 L` is a `PROPOSAL` driven by Sideways phone's `8.76 L` HUD-clear height under Option A (rather than upright phone's `10.19 L` width).
- **Warning times**: centred edge-to-centre travel shrinks `17%` (unmarked Sprint enemies cross sideways phone in `1.00 s` and upright phone in `1.16 s`; all telegraphed attacks still pass `tell_s >= dodge_need_from_rest`).
- **Fixed rules unchanged**: all enemy health, damage, `4.0 L/s` riding speed, body/hurt radii, tell durations, `bridge_width_L = 22.0 L`, and `courtyard_size_L = 36.0 L` stay untouched.

What changes in the model if Brandon picks Option C (`400 L^2`) instead of `324 L^2`:

- **Boss zoom (`BALANCE-feel.md`)**: the full `12.8 L` outer `6 L` boss ring fits Computer, iPad, and Upright phone at `1.00x` with zero camera zoom-out (Sideways phone needs only `1.10x`).
- **Crowd caps (`BALANCE.md`)**: visible density drops `19%`; exact rounded same-density caps are `185 / 272 / 370`, so caps may stay at `150 / 220 / 300` for roomier kiting or rise to rounded suggestions `185 / 270 / 370` where mobile frame rate allows.
- **Build cap (`BALANCE-build.md`)**: shortest side grows to `13.58 L`, opening the `0.48x` local radius cap from `5.87 L` to `6.52 L` (Rune Stones `10.0 x 10.0 L` box stays unchanged).
- **Geometric size watch**: sprites shrink `10%` (`47.7 px / 15.9 pt` Fodder on upright iPhone 15, `38.2 px / 12.7 pt` at sideways phone `1.25x` boss cap); screen-space point floors (`danger_border_min_pt = 2.0 pt`, `status_icon_min_pt = 14.0 pt`) remain essential, and optical legibility must still be checked on rendered hardware (`UNKNOWN` until rendered).

---

## 2. Fairness across shapes

### Centred full-speed warning scenario (NOT worst-case; MEASURED arithmetic in check_feel.py)

An upright phone sees `6.11 L` to each side and `11.13 L` above/below (HUD-clear), whereas a computer sees `12.00 L` to each side and `5.94 L` vertically, and a sideways phone sees `13.25 L` horizontally and `5.26 L` vertically. The tighter axis is therefore the **side** on an upright phone (`6.11 L`) and the **top/bottom** on a sideways phone (`5.26 L`) or computer (`5.94 L`).

Regular enemies (`ENEMIES-behaviours.md`) cannot start a Bolt, Ram, Dive, or Erupt tell while off screen (and must wait `arrival_grace_s = 0.40 s` after entering view). Only bosses, lords, and authored cross-screen events (Stampede, Crow Sweep) can originate off screen, and every off-screen attack MUST paint an always-on HUD-safe attack-entry chevron plus its lane/line danger mark for the full tell duration.

Scope limit (`LR90`): the table below models a **centred full-speed scenario** (`4.0 L/s` rider at HUD-clear centre, zero camera lead, zero crowd slowdown, zero wall pinning), NOT an absolute worst case. Distance used is `min(shortest_half_axis, max_travel_L)` whenever an attack has a finite travel cap (`3.2 L` Regular Ram, `4.8 L` Giant Ram, `5.0 L` Skirmisher Bolt and Lord Vane Last Gate). Because an enemy or boss can also attack at point-blank range or while the camera is leading away (`-1.00 L` rear sightline), `check_feel.py` verifies the tighter zero-distance condition **`tell_s >= dodge_need_from_rest`**, where `dodge_need_from_rest = (lane_width / 2 + rider_hurt_radius_L 0.32 + clearance_pad 0.15) / 4.0 + 0.30 s margin + rider_accel_s 0.08 s`. The ride out this measures ends at the painted edge of the mark, the card's shape grown by `mark_paint_outset_L` (`0.32 + 0.15 = 0.47 L`, Knight circles below), so floor shown clear is floor the game counts as clear (LR333 point 4).

| Attack / speed class (max travel cap) | Speed (L/s) | Tell (s) | Need from rest (s) | Computer 16:9 (5.94 L) | iPad 4:3 (6.94 L) | Upright phone (6.11 L) | Sideways phone (5.26 L) | Cue rule (`LR83`) |
|---|---|---|---|---|---|---|---|---|
| Gait: Slow / Walk / Run / Sprint | 1.8 / 2.4 / 3.2 / 4.4 | 0.00 | n/a | 3.30 / 2.48 / 1.86 / 1.35 s | 3.85 / 2.89 / 2.17 / 1.58 s | 3.40 / 2.55 / 1.91 / 1.39 s | 2.92 / 2.19 / 1.64 / 1.19 s | Ordinary walk-in |
| Regular Ram (`3.2 L` cap, on-screen) | 5.82 | 0.90 | 0.59 | 1.45 s (tell PASS) | 1.45 s (tell PASS) | 1.45 s (tell PASS) | 1.45 s (tell PASS) | On-screen start only |
| Giant Ram (`4.8 L` cap, on-screen) | 6.86 | 1.00 | 0.73 | 1.70 s (tell PASS) | 1.70 s (tell PASS) | 1.70 s (tell PASS) | 1.70 s (tell PASS) | On-screen start only |
| Event Stampede (`2.0 L` lane) | 4.40 | 1.50 | 0.75 | 2.85 s (tell PASS) | 3.08 s (tell PASS) | 2.89 s (tell PASS) | 2.69 s (tell PASS) | Always-on chevron |
| Crow Sweep (`1.4 L` lane) | 6.96 | 1.50 | 0.67 | 2.35 s (tell PASS) | 2.50 s (tell PASS) | 2.38 s (tell PASS) | 2.26 s (tell PASS) | Always-on chevron |
| Skirmisher Single Bolt (`5.0 L` cap) | 7.69 | 0.75 | 0.52 | 1.40 s (tell PASS) | 1.40 s (tell PASS) | 1.40 s (tell PASS) | 1.40 s (tell PASS) | On-screen start only |
| Breaker Charge (`1.6 L` lane) | 8.00 | 1.10 | 0.70 | 1.84 s (tell PASS) | 1.97 s (tell PASS) | 1.86 s (tell PASS) | 1.76 s (tell PASS) | Always-on chevron |
| Skylord Swoop (`1.8 L` lane) | 10.00 | 1.20 | 0.72 | 1.79 s (tell PASS) | 1.89 s (tell PASS) | 1.81 s (tell PASS) | 1.73 s (tell PASS) | Always-on chevron |
| Lord Vane Last Gate (`5.0 L` cap) | 10.00 | 1.45 | 0.68 | 1.95 s (tell PASS) | 1.95 s (tell PASS) | 1.95 s (tell PASS) | 1.95 s (tell PASS) | Always-on chevron |
| Marksman Fan Volley (`40 L/s` bolt) | 40.00 | 0.90 | 0.53 | 1.05 s (tell PASS) | 1.07 s (tell PASS) | 1.05 s (tell PASS) | 1.03 s (tell PASS) | Always-on chevron |
| Marksman Bolt Wall (`30 L/s` bolt) | 30.00 | 1.20 | 0.53 | 1.40 s (tell PASS) | 1.43 s (tell PASS) | 1.40 s (tell PASS) | 1.38 s (tell PASS) | Always-on chevron |

Every telegraphed attack above passes `tell_s >= dodge_need_from_rest` even at zero travel distance (smallest spare tell margin is `+0.23 s` on Skirmisher Single Bolt `0.75 s` vs `0.52 s` needed from rest, provided the warning appears on frame 1 of the tell: the wind-up's first key and its sound for a regular's close strike or shot, which has no ground mark (LR467 (2)), and the ground danger mark with the always-on entry chevron where LR467 (1) gives a mark; no tell time, margin or result in this table moves (LR467 (3))). Under crowd slowdown (`rider_small_crowd_floor = 0.75`, `3.0 L/s`) or Heavy flank slide (`2.2 L/s`), dodge time grows and actual in-play survival must still be playtested (`UNKNOWN` until playtested).

Off-screen edge markers split (`LR83`; `GAME-PLAN-settings.md` owns this split, mirrored here):

- **Always on (never hidden by `offscreen_arrows`)**: pulsing danger-coloured attack-entry chevrons at the HUD-safe edge where any off-screen telegraphed lane enters the screen (Stampede, Crow Sweep, Breaker Charge, Skylord Swoop, Marksman Volley/Wall, Lord strikes), paired with the lane's full ground danger mark; the boss-icon edge marker showing where an active Boss, Lord, or Runner lies when outside the HUD-safe rectangle; and both Runner exit gate edge marks during a `9 L` Runner fight (agreed with `ENEMIES-bosses.md`).
- **Optional arrows controlled by `offscreen_arrows` (default `on`)**: low-priority gold/white edge arrows for dropped chests and off-screen Elites only (dimmer than threat chevrons so threats always win visual hierarchy). Turning `offscreen_arrows = off` hides only these optional arrows and never hides attack-entry chevrons, boss/lord/Runner markers, or Runner gate marks.

### Boss, Lord, and Runner rings across shapes (PROPOSAL, MEASURED)

Each ring has an inner playable diameter (`2 * radius`) plus a `0.40 L` outer stake/wall band on each side (`outer = 2 * radius + 0.80 L`): standard boss ring `6 L` (`12.0 L` floor / `12.8 L` outer), lord ring `8 L` (`16.0 L` floor / `16.8 L` outer), Runner ring `9 L` (`18.0 L` floor / `18.8 L` outer).

Camera rule for arena fights (agreed with `ENEMIES-bosses.md` section 1):

- `boss_camera_fit = on` eases the camera out over `boss_camera_ease_s = 1.5 s` during the `3.0 s` boss warning only on devices where the ring does not already fit, capped at `boss_camera_max_zoom_out = 1.25` on computer, iPad, and sideways phone.
- On an **upright phone**, `boss_camera_phone_portrait_max_zoom_out = 1.00`: the camera never zooms out (preserving large figures per D4), follows the knight normally inside the ring, and uses HUD-safe edge markers for anything beyond the side edges. At `12.23 L` width, the entire `12.0 L` playable floor of a `6 L` boss ring already fits side-to-side at `1.00x`.

| Device shape | Ring | Outer span (L) | Zoom applied | Clear view after zoom (L) | Full outer fits? | Scale (px/L) | Knight sprite (px) | Edge markers |
|---|---|---|---|---|---|---|---|---|
| Computer 16:9 | Boss 6 L | 12.8 | 1.08x | 25.86 x 12.80 | Yes | 74.2 | 127 x 70 | No (ring in view) |
| Computer 16:9 | Lord 8 L / Runner 9 L | 16.8 / 18.8 | 1.25x (cap) | 30.00 x 14.85 | No | 64.0 | 110 x 61 | Yes (boss / gates / lanes) |
| iPad 4:3 | Boss 6 L | 12.8 | 1.00x | 20.78 x 13.87 | Yes | 98.5 | 169 x 93 | No |
| iPad 4:3 | Lord 8 L | 16.8 | 1.21x | 25.17 x 16.80 | Yes | 81.4 | 139 x 77 | No |
| iPad 4:3 | Runner 9 L | 18.8 | 1.25x (cap) | 25.98 x 17.34 | No | 78.8 | 135 x 75 | Yes (Runner / gates) |
| Upright phone | Boss 6 L | 12.8 | 1.00x | 12.23 x 22.26 | Floor fits (12.0 L) | 96.4 | 165 x 91 | Yes (when off-centre) |
| Upright phone | Lord 8 L / Runner 9 L | 16.8 / 18.8 | 1.00x | 12.23 x 22.26 | No | 96.4 | 165 x 91 | Yes (boss / gates / lanes) |
| Sideways phone | Boss 6 L | 12.8 | 1.22x | 32.27 x 12.80 | Yes | 79.2 | 136 x 75 | No |
| Sideways phone | Lord 8 L / Runner 9 L | 16.8 / 18.8 | 1.25x (cap) | 33.13 x 13.14 | No | 77.2 | 132 x 73 | Yes (boss / gates / lanes) |

### Smallest geometric sizes on upright and sideways phones (legibility UNKNOWN until rendered)

Screen-space point floors (`danger_border_min_pt = 2.0 pt`, `status_icon_min_pt = 14.0 pt`, `hud_status_chip_pt = 16.0 pt`) set the **geometric size targets** below. Optical legibility at phone viewing distance (`~30 cm`) is a physical-device review goal (`UNKNOWN` until real combat scenes are rendered and inspected on device under `LR90`).

| Element | World size | Upright phone 1.00x (iPhone 15 @3x) | Android upright 1.00x (1080p @3x) | Sideways phone 1.25x boss cap | Computer 16:9 1.00x |
|---|---|---|---|---|---|
| Fodder enemy / regular wind-up pose | 0.55 L | 53.0 px (`17.7 pt`, 2.93 mm) | 48.6 px (`16.2 pt`, 2.92 mm) | 42.4 px (`14.1 pt`, 2.34 mm) | 44.0 px (`44.0 pt`) |
| Light regular drawn height (`1x`) | 0.70 L | 67.5 px (`22.5 pt`, 3.73 mm) | 61.8 px (`20.6 pt`, 3.72 mm) | 54.0 px (`18.0 pt`, 2.98 mm) | 56.0 px (`56.0 pt`) |
| Knight hurt circle diameter | 0.64 L | 61.7 px (`20.6 pt`, 3.41 mm) | 56.5 px (`18.8 pt`, 3.40 mm) | 49.4 px (`16.5 pt`, 2.73 mm) | 51.2 px (`51.2 pt`) |
| Danger mark dark outer border | 0.06 L (min `2.0 pt`) | 6.0 px (`2.0 pt`, 0.33 mm) | 6.0 px (`2.0 pt`, 0.36 mm) | 6.0 px (`2.0 pt`, 0.33 mm) | 4.8 px (`4.8 pt`) |
| Overhead enemy status icon | 0.40 L (min `14.0 pt`) | 42.0 px (`14.0 pt`, 2.32 mm) | 42.0 px (`14.0 pt`, 2.53 mm) | 42.0 px (`14.0 pt`, 2.32 mm) | 32.0 px (`32.0 pt`) |
| HUD status / buff chip | Fixed `16.0 pt` | 48.0 px (`16.0 pt`, 2.65 mm) | 48.0 px (`16.0 pt`, 2.89 mm) | 48.0 px (`16.0 pt`, 2.65 mm) | 16.0 px (`16.0 pt`) |

At the tightest mobile zoom (`1.25x` boss cap on a sideways phone), the geometric target for the smallest enemy wind-up pose is `42.4 px` (`14.1 pt`), danger borders hold `6 px` (`2.0 pt`), and overhead status icons hold `42 px` (`14.0 pt`); final clarity against painted ground tiles remains a rendered-build review gate.

---

## 3. The camera

All settings below are `PROPOSAL` start values grounded in `Motion Test 04` (`src/game.js`) and `GAME-PLAN-systems.md` section 12.

- **Rest screen position**: horizontally centred (`camera_rest_x = 0.50`) on every shape. Vertically, on landscape and iPad shapes the knight rests at `camera_rest_y_landscape = 0.54` (`54%` down from the top edge, centring the knight cleanly inside the HUD-clear play band below the 11% to 14% top HUD). On an upright phone the knight rests at `camera_rest_y_portrait = 0.47` (`47%` down from the top, shifting `0.80 L` upward so the knight sits midway between the `16%` top HUD strip and the lower-40% thumb zone).
- **Velocity lead**: the camera looks ahead along the knight's velocity by `camera_lead_s = 0.25 s`, capped at `camera_lead_max_L = 1.20 L`. At base speed (`4.0 L/s`), lead is `1.00 L` (verified in `check_feel.py`: leaves `5.11 L` visible behind on an upright phone, `11.00 L` on computer); at max build speed (`4.8 L/s`), lead reaches the `1.20 L` cap (still leaving `4.91 L` behind on upright phone). Lead drops to `0.0 L` inside a fitted boss ring or when Reduce motion is active.
- **Catch-up speed**: exponential smoothing `1 - exp(-camera_catchup_rate * dt)` with `camera_catchup_rate = 5.5` per second (`90%` settled in `0.42 s`, faster than `Motion Test 04`'s `3.2` so sharp direction reversals never let the knight crowd an edge).
- **At a map edge** (Walled Courtyard and Bridge): the camera clamps so the outer wall stops at `camera_wall_overscan_L = 1.5 L` inside the screen edge. The player always sees the stone parapet clearly and never sees empty void beyond the wall.
- **At a boss, lord, or Runner ring**: when `boss_camera_fit = on` eases out over `boss_camera_ease_s = 1.5 s`, if the full outer ring fits inside the HUD-clear rectangle (for example `6 L` on computer/iPad/sideways phone, or `8 L` lord on iPad at `1.21x`), the camera locks onto the ring centre. On an **upright phone** (`boss_camera_phone_portrait_max_zoom_out = 1.00`), the camera stays at `1.00x` and uses normal knight follow (`1.00` knight weight, no ring-centre pull) with HUD-safe edge markers for off-screen bosses, lords, lanes, and Runner exit gates. On **computer, iPad, or sideways phone** when a ring exceeds `boss_camera_max_zoom_out = 1.25`, the camera clamps the fitting axis so the ring stays framed and uses a weighted blend (`camera_ring_follow_weight = 0.65` knight position, `0.35` ring centre, never letting the knight get closer than `3.0 L` to the edge) on the narrower axis, paired with HUD-safe edge markers.
- **Screen shake** (`GAME-PLAN-systems.md` section 12): player slider `screen_shake_pct = 100` (range `0` to `100`, linear scale). Hard ceiling at `100%`: `camera_shake_max_L = 0.28 L` translation, `camera_shake_max_deg = 1.2 deg` roll, exponential decay `camera_shake_decay_s = 0.22 s`, trauma clamped at `1.0` so stacked weapon procs never blur danger marks. Light weapon hits apply `0.03 to 0.05 L`; rider hit applies `0.14 L`; boss slams and crushes apply `0.20 to 0.28 L`.
- **Reduce motion** (read automatically from device OS setting on frame 1, overrideable in Settings): sets `screen_shake_pct = 0`, sets `camera_lead_s = 0.0`, replaces zoom swoops with a gentle opacity cross-fade or step cut, defaults `flashing = reduced`, disables mount squash-flip animation (uses a crisp instant mirror flip), and keeps danger-mark fills steady without pulsing strobes.

---

## 4. Bodies

### Knight circles and pickups

(Read with LR333 of Nov 30, 2026: one ground plane. Every circle of every body is centred on that body's ground pivot, the middle of its contact shadow; for the rider that is the hurt circle (`0.32 L`) and the body circle (`0.36 L`) alike. The words `sits tightly inside the horse's chest` in this line describe the circle's size, not its place (LR333 point 1, `PROPOSAL` of Project Planner).) Read by eye on the `UI2-1` play-art crop (`STATED`, horse torso core `122 x 105 px` = `0.64 x 0.55 L` at `190 px/L`), the rider's hurt circle sits tightly inside the horse's chest and rider's waist while forgiving hooves, muzzle, tail, and lance tip.

- `rider_hurt_radius_L = 0.32 L` (`STATED` in `ENEMIES-behaviours.md`): used for all enemy damage hits, projectiles, danger marks, and ordinary enemy body-touch checks.
- `mark_paint_outset_L = 0.47 L` (derived; `PROPOSAL` of Project Planner, LR333 point 3): `rider_hurt_radius_L + ClearancePad` = `0.32 + 0.15 = 0.47 L` (`45.3 px` at `96.4 px` per L). Every floor mark that can hurt the rider is painted as the card's shape grown outward by `mark_paint_outset_L` on every side, as a true offset (round corners). The dark outer edge and the pale inner edge are painted inward from that outline, as `GAME-PLAN-settings.md` (Danger marks in colour) says. Holes and safe wedges shrink by the same amount. Clipping at walls is done after growing.
- Why that number (LR333 point 4, `PROPOSAL` of Project Planner): a hit can then land only with the rider's ground pivot at least `0.15 L` (`14.5 px`) inside the painted edge, deeper than the `12 px` at which every ladder answer said hurt (the ladder sheet read for LR333). The painted edge is also exactly the line the way-out check and the dodge check already use, so floor shown clear is floor the game counts as clear. `ClearancePad` may not be set below `0.125 L` (`12 px`, the ladder's figure); a check line in `check_feel.py` says so.
- `rider_body_radius_L = 0.36 L` (`PROPOSAL`, agreed with the behaviours designer): used for solid wall, prop, Sand Ridge, and soft crowd push-through collision. Verified against `way_out_clear_L = 1.16 L` (LR458, the least width between two solids) and `ClearancePad = 0.15 L`: `2 * (0.36 + 0.15) = 1.02 L < 1.16 L`, leaving clean corridor clearance.
- `pickup_reach_L = 1.5 L` (`STATED` in `BALANCE.md`): magnet radius at which XP gems and gold coins start flying toward the mount.
- `pickup_collect_radius_L = 0.40 L` (`PROPOSAL`, synced with `BALANCE-build.md`): touch/absorb radius for pulled XP/coins and direct floor pickups (food, chests, magnet orb, bomb).
- `pickup_pull_speed_L_s = 10.0 L/s` (`PROPOSAL`, accelerating to `16.0 L/s` after `0.25 s` of flight): always overtakes a `4.8 L/s` max-speed knight so magnetized gems never orbit behind him.

### The shot in flight (PROPOSAL of Project Planner, start values; LR333 point 7, LR474 (8))

Shots in flight are drawn lifted above their ground shadow by `shot_flight_height_L`, start value `0.38 L` (LR333 point 7). A drawn shot then meets the drawn body when the ground circles meet. The shadow marks the ground point. One look for every enemy missile that can hurt while it flies (Single Bolt, Fan Shot, Acid Glob, the Cantor's bolt, Shatter Shards, boss and lord bolts), LR474 (8):

- **Shadow** (LR474 (8) point 1): on the centre of the collision disk, as wide as the disk and half as tall (`shot_shadow_w_share = 1.0`, `shot_shadow_h_share = 0.5`: 0.22 by 0.11 L for a bolt, 0.18 by 0.09 L for a shard). Colour the plan's contact-shadow colour `#101112`, strength `shot_shadow_alpha = 0.45`, soft edge `shot_shadow_feather_L = 0.02 L`. Side to side, the shadow is what can hit.
- **Two lines round the painted missile, laid by code, never painted** (LR474 (8) point 2): outside, a dark rim `shot_rim_dark_L = 0.031 L` (3 px at 96.4 px per L; never under 2 px on any device) in the palette's rim colour; just inside it, a bright line `shot_rim_bright_L = 0.021 L` (2 px) in the palette's bright colour. Both lie outside the missile's own outline and both follow `danger_mark_palette`. The painted missile itself carries no danger colour. With `highlight_enemy_attacks` on, the dark rim doubles to `0.062 L`, as a mark's does.
- **Tail** (LR474 (8) point 3): `shot_tail_len_L = 0.45 L` behind the missile, in the palette's core colour, strength `shot_tail_alpha = 0.60` at the missile falling to nothing, as wide as the missile at its start and a third of that at its end, no rim. Nothing in the shot pulses or flashes.
- **The hit is never bigger than the picture** (LR474 (8) point 4): with the collision disk lifted to the flight height, every point of it lies within `shot_fit_tolerance_L = 0.04 L` of a drawn pixel of the shot (missile or lines). The disk sits under the middle of the missile, and a painted missile is at most `shot_body_max_len_L = 0.50 L` long, so its tip leads the disk by `0.14 L` at most.
- **Leaving the weapon** (LR474 (8) point 5): the shot appears at the painted muzzle of the S1 key, over the weapon's ground point, and its height eases to the flight height within its first `shot_settle_L = 0.50 L` of travel. A shot born on the floor (a shard) starts at height 0 and rises the same way. At the end of its travel the picture may outlive the disk by a fade of `0.10 s`; the disk never outlives the picture.
- **Order of drawing** (LR474 (8) point 6): the shadow is drawn with the other contact shadows, over floor and ground marks. The missile, its lines and its tail are drawn above every body and every weapon effect, under the HUD only. It is not sorted behind a body or a prop: a shot that can hurt is never hidden.
- **The player's own effects give way** (LR474 (8) point 7): within `shot_clear_radius_L = 0.45 L` of the drawn missile, the weapons listed for `effect_in_mark_alpha` (`BALANCE-weapons.md`) draw at that share (`0.40`), as they do inside a mark. `vfx_brightness_pct` and `graphics_quality` never dim or thin a shot.
- **An elite's, giant's, boss's or lord's shot** (LR474 (8) point 8): wears the same look and keeps its line; the line still fades from the tail of the projectile as it travels, as the card says.
- Whether a shot is seen in flight on a phone is `UNKNOWN` until the first build (LR467 (9) point 3).

### Mounted rider edge and contact shadow

**PROPOSAL, approved direction from the Nov 29 Round 5 recommendations; sizes below are new start values.** Give every ridden mount and knight the same non-emissive, neutral outline and soft ground shadow, composited in code on all eight lands before the combat render. Keep the alpha cut-out clean; neither layer changes collision, armour colours, mutations, danger marks or enemy cues. Render floor, contact shadow, mounted rig with outline, then the separate gameplay visuals in their existing draw order. Keep the shadow on the rider's ground pivot, not the lowest animated hoof; the body root is the one used by the rider circles. Do not cast shadow or outline from cape/mutation effects independently.

- **Dark edge:** neutral sRGB `#141516`, nominal `0.0207 L` across (2 px at 96.4 px/L), one strip `0.0104 L` inside the 50%-alpha contour and no more than `0.0104 L` outside. Leave original narrow gaps between antlers, lance and legs open: do not fill background bracketed by foreground within two pixels of clearance at the reference scale (orthogonal or diagonal). Feather for subpixels at other render scales; these are world sizes, not new device zoom values.
- **Dark or mixed floors:** (Read with LR323 of Nov 30, 2026: the rider wears the dark edge and the ivory companion together on every land, one treatment; the choice by land in this line, the companion for LA1/2/3/6/7 and the dark edge alone for LA4/5/8, no longer stands, and the step of the `Pass number` bullet below, `If a floor or lighting preset fails, test the companion`, falls with it.) keep the dark edge and add one non-glowing neutral ivory companion `#E7E6E1`, `0.0104 L` (1 px) just inward of the dark edge. If a fine tip has no room for the inner companion, move it to the already allowed outer strip there; retain dark inside and do not grow the outside envelope. Start with the companion for LA1/2/3/6/7, and dark only for LA4/5/8. Choose this per authored floor/lighting preset after measurement, never switch on individual pixels of the live floor as the rider moves. Use a steady edge with Reduce Motion.
- **Contact shadow:** neutral sRGB `#101112`, ellipse `0.75 L × 0.24 L` (72 × 23 px at 96.4 px/L), opacity up to 35%, feathering to zero over `0.052 L` on the short axis (5 px); centre on the body ground pivot. Shadows are for grounding, not substitutes for outline contrast.
- **Pass number:** at 91 px full rig height, on each of nine representative floor patches, the 10th-percentile contour contrast must be at least `3.0:1` in linear sRGB luminance. From each original contour pixel, find the best actual rendered ink within 2 px and compare that ink to its nearest visible, unpainted floor pixel after shadow. For the before value use the same search on original visible art instead of ink. Check the outline in grey and without adding glow; it must not close reserved narrow gaps. Use `research/round6/tools/mount_proof.py` for the proof procedure. If a floor or lighting preset fails, test the companion; if that still fails, adjust the local floor value or offer an accessible contrast mode, then check again, not a larger dangerous-looking outline.
- **Basis:** [Xbox Accessibility Guideline 102](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/102) describes outlining characters and strong default or configurable contrast on all their backgrounds. Its 3:1 value for large visual elements is the starting point for the contour proof, not a claim of accessibility conformance; it recommends 4.5:1 for important standard-size elements. The size, colour and sampling choices above are this game's proposals. Exact rider treatments for [Vampire Survivors](https://poncle.games/vampire-survivors) and [Survivor.io](https://www.habby.com/game/detail/survivor) are UNKNOWN from their official overviews.

### Enemy body edge and contact shadow (PROPOSAL)

(Read with LR323 of Nov 30, 2026: every enemy, giant, boss and lord wears the dark edge and the ivory companion, `#E7E6E1`, 0.0104 L wide, just inward, together at run time on every land, whether or not a patch reads under `3.0:1`; the steps of this paragraph, the edge only where a patch fails and the companion only where the edge fails, no longer stand. The measure stays the judge at 3.0 to 1 and no body is drawn again for outline.) At 96.4 px/L, test each enemy, giant, boss and lord's painted body on its own land floor at its drawn length (table below), using the same nine-patch, worst-patch contour p10 measure as for the rider. If any patch is under `3.0:1`, apply the same neutral dark edge (2 px / 0.0207 L, no more than 1 px outside) and soft contact shadow (0.75 L × 0.24 L, up to 35%, 0.052 L feather) in code; anchor the shadow on the enemy body-circle ground pivot. Leave existing narrow gaps open, keep danger marks and phase tells separate, and never apply it to an attack or warning layer. Set it per body and land preset, not per pixel while moving. For a single multi-phase body, retain it throughout the encounter if any phase fails, so it never pops on at the phase gate. Do not draw the body again for this contrast fix alone. If the dark edge still fails on a dark or mixed floor, try the rider's light companion within the same outside envelope and retest; if that fails, adjust the playable floor's value or use an accessible contrast preset and verify it.

The Dawn Archon keeps the dark-veined white marble and pale stone wings in `ENEMIES-lords.md`; the floor test meets the Land 8 roster's no-white-on-white rule without changing those materials. **MEASURED:** on LA8, EN41's phases I/II/III went from worst-patch p10 `3.42/4.28/2.79:1` to `5.81/5.86/5.55:1`. Use the treatment in all three phases. Three pale-component controls from LA8 and LA5 also pass with treatment (treated minimum `3.94:1`); reproduction and plates are in `research/round6/tools/enemy_edge_proof.py` and `research/round6/enemy_edge/`. This is a game-size static art test; live lighting, attack poses and phase transition playback still need checking.

### Enemy body and hurt circles per class (PROPOSAL, agreed with the behaviours designer and the boss designer)

Every enemy uses two circles (both centred on the unit's ground shadow, similar in structure to Brotato's tiered circle hierarchy, `STATED` at [Game Design Lab Brotato Spatial Model](https://teemo.dev/game-design/brotato/systems/world-arena-and-units-reference/)):

- **Body radius**: feet, terrain/prop collision, crowd separation, and enemy-touch damage check against `rider_hurt_radius_L` (`0.32 L`). Matches `ENEMIES-behaviours.md`'s `0.24 L` base scaled by size tier (`1x / 1.4x / 1.8x / 2.5x / 3.0x`), with Fodder stepped cleanly to `0.20 L`.
- **Hurt radius**: target circle hit by the player's weapons (`~1.2x` body radius so weapons feel generous against painted torsos; `0.80 L` on Giant and Boss to match the `1.6 L` torso width in `ENEMIES-bosses.md` section 1).

| Enemy class | Size tier | Drawn length (L) | Body radius (L) | Hurt radius (L) | Notes |
|---|---|---|---|---|---|
| Fodder | 0.8x | 0.55 | 0.20 | 0.24 | Small swarmers (rats, bats, cultists); yields easily |
| Light | 1.0x | 0.70 | 0.24 | 0.28 | Standard skirmishers and scouts; matches base enemy body radius in `ENEMIES-behaviours.md` |
| Medium | 1.0x | 0.78 | 0.24 | 0.30 | Raiders, spearmen, shield grunts (`UI2-1` Boar Raider `0.66 x 0.76 L`) |
| Heavy | 1.4x | 1.05 | 0.34 | 0.40 | Brutes, armored knights; slows mount on flank push |
| Elite | 1.8x | 1.35 | 0.43 | 0.50 | Chest-bearing champions; resists small-crowd push |
| Giant | 2.5x | 1.85 | 0.60 | 0.80 | Boss-size heavy foes (`ENEMIES-bosses.md` `1.6 L` width) |
| Boss | 2.5x | 1.85 | 0.60 | 0.80 | Lane/cone/line origins and Wall Stun clip use `0.80 L` front edge; feet use `0.60 L`; `boss_leading_edge_L = 1.0 L` |
| Lord | 3.0x | 2.20 | 0.72 | 0.90 | Land 10 lords (`UI2-1` Castellan Vane shoulders `1.05 L`, stance `1.26 L`, height `1.68 L`, full halberd/cape `2.58 L`) |

A regular's row is chosen by its roster Size, not by its health class: a `Size: 1.4x` regular uses the Heavy row whatever its health class; among `Size: 1x` regulars the health class picks Fodder, Light or Medium (LR200).

### Crowd separation, mount push-through, and hit recoil (PROPOSAL, agreed with the behaviours designer)

- **Enemy-to-enemy separation**: soft repulsion keeps enemy centres at least `enemy_sep_factor = 0.90` times `(body_rA + body_rB)` apart, capped at `enemy_sep_push_L_s = 3.0 L/s`. Separation never moves an anchored danger mark or strike origin, and never pushes an enemy through a solid wall or prop.
- **Small enemy yield (Fodder, Light, Medium)**: when the mount rides into small enemies, they yield sideways out of the knight's path. Each simultaneous small-body overlap multiplies knight speed by `rider_small_crowd_mult = 0.92`, floored at `rider_small_crowd_floor = 0.75` (`3.0 L/s` minimum at base speed). A horde of small foes can create tense friction, never pin the rider.
- **Heavy and Elite blocking**: Heavy (`1.4x`) and Elite (`1.8x`) enemies resist sideways push; pushing directly against one slides the knight smoothly around its circular flank at `rider_heavy_block_mult = 0.55` (`2.2 L/s` minimum), never `0.0x` and never trapping the mount. Giant, Boss, and Lord bodies are solid-slide (tangent slide at full tangent speed, zero hard pin).
- **Hit-grace phasing**: during post-hit grace (`safety_after_hit_s = 0.50 s`, or `lord_hit_grace_s = 0.75 s`), the knight phases freely through enemy bodies so he can always escape a surround. Hit-grace phasing skips enemy bodies only, never terrain walls, solid props, or Sand Ridges.
- **Knock on hit (`LR69`)**: `rider_hit_push_L = 0.00 L` forced world displacement (locked by `LR69`: no hit moves the knight), paired with a crisp visual flinch offset `rider_hit_recoil_L = 0.18 L` over `rider_hit_recoil_s = 0.12 s` away from the attacker (plus the `0.14 L` camera punch and outline pulse). Why zero world displacement: Vampire Survivors applies no knockback push to the player on hit so dense crowds never ping-pong the player into an attack lane, and `ENEMIES-behaviours.md` explicitly forbids forced rider pushes on multiple enemy cards so safe-route math always holds. The rider keeps `100%` steering control on every frame of a hit.

---

## 5. Steering

### Speed control, acceleration, and turn feel

- **Full speed**: `4.0 L/s` fixed (`4.4 L/s` Sprint, up to `4.8 L/s` with build speed bonuses per `BALANCE-build.md`).
- **Analog tilt vs all-or-nothing**: on touch stick and gamepad, stick tilt scales speed smoothly from `steer_min_speed_ratio = 0.25` (`1.0 L/s`) just outside the dead zone up to `1.00` (`4.0 L/s`) at `steer_full_tilt = 0.85` of stick radius, using a mild precision curve `steer_analog_curve = 1.2`. Players get crisp micro-stepping inside boss rings while still hitting full gallop effortlessly. On keyboard (`WASD` / Arrows), movement is digital `1.00` speed in 8 directions. Reference comparison: Vampire Survivors moves at constant speed with no acceleration curve on PC keyboard/stick and uses a virtual joystick on mobile (`STATED` at [Game Design Lab VS Controls](https://teemo.dev/game-design/vampire-survivors/systems/player-controls-and-interaction-model/)); Survivor.io uses a one-thumb floating virtual joystick with adjustable sensitivity (`STATED` at [BulletHaven](https://bullethaven.com/mobile-reviews/survivor-io)), while whether tilt scales speed is `UNKNOWN`.
- **Acceleration and stop time**: `rider_accel_s = 0.08 s` (`5` fixed ticks under `LR86` integer tick rounding) to reach full speed from rest and `rider_stop_s = 0.06 s` (`4` fixed ticks) to halt. Much snappier than `Motion Test 04` (`~0.46 s`), removing floaty slide while keeping hooves grounded.
- **Turn rate and art facing**: heading changes are **instant** (`rider_turn_instant = on`, reacting on the very next `1/60 s` tick so dodging never loses reaction time to a turning circle). Visual inspection of passed art sheets `KN1` through `KN4` and `MO1` (`STATED`) shows **1 gameplay 3/4 side-right gallop facing** (mirrored horizontally for left travel; `KN` sheets also carry a front turnaround for menu/portrait use). Visual facing flips left/right only when horizontal input exceeds `facing_flip_deadzone = 0.15` (preventing jitter when riding straight up or down) and blends with a brisk horizontal squash-flip over `facing_flip_s = 0.10 s` (`6` ticks, disabled under Reduce motion).

### Touch stick, keyboard, controller, and optional mouse

Touch stick size and zone (measured in `check_feel.py` on iPhone 15/16 `393x852 pt`, `1179x2556 px @3x`, `460 ppi`):

- `touch_stick_mode = floating` (options: `floating`, `fixed`).
- `touch_stick_zone_pct = 40` (lower `40%` of screen height per `GAME-PLAN-systems.md` section 3; once anchored inside the lower `40%`, the thumb may drag anywhere without losing steering, and in `floating` mode the anchor softly chases the thumb if dragged beyond `1.35x` radius so sudden reversals trigger immediately).
- `touch_stick_size = medium`: radius `12.0 mm` (`24.0 mm` diameter), equal to `72.4 pt` (`217.3 px`) radius and `144.9 pt` (`434.6 px`) diameter on iPhone 15/16. `small` (`0.8x`) = `9.6 mm` radius (`58.0 pt / 173.9 px`); `large` (`1.2x`) = `14.4 mm` radius (`86.9 pt / 260.8 px`).
- `touch_stick_deadzone = 0.14` of stick radius (`1.68 mm`, `10.1 pt`, `30.4 px` at `medium`).
- `touch_stick_sensitivity = 1.0` (range `0.6` to `1.6`; divides the stick distance needed to reach `steer_full_tilt`).
- Look of the stick, ring (LR245, PROPOSAL): drawn by code, nothing painted. A pale cream line 3 pt wide at about 65% with a dark line 1 pt wide outside it at about 35%, the inside black at 10%; diameters 116, 145 and 174 pt for `small`, `medium` and `large`.
- Look of the stick, knob (LR245, PROPOSAL): a dark iron disc at about 75% with a pale cream rim 2 pt wide, 40% of the ring's diameter (46, 58 and 70 pt). No red (the danger colour is reserved) and no gold. How strong it is and how it moves is a `build check`.

Other touch, keyboard, controller, and optional mouse rules:

- **Second finger on touch**: ignored for steering while the primary thumb is down (prevents accidental palm or off-hand hijacks), except tapping the top-right Pause button always pauses immediately. Lifting the primary thumb stops movement cleanly rather than snapping to a resting second finger until a new touch lands in the lower `40%`.
- **Keyboard diagonals and rebinding (`LR83`)**: 8-way input is always normalized to unit length (`0.7071, 0.7071`), so diagonal riding is `4.00 L/s`, never `5.66 L/s`. When opposite keys (such as `A` and `D`) are held simultaneously, **last-key-pressed wins** (`keyboard_socd_mode = last_input`) for crisp dodging. `GAME-PLAN-settings.md` section 4 owns the rebinding allowlist and fixed safety bindings; mirrored here, `key_remap_enabled = on` covers the 17 remappable keyboard actions (`key_bindings`: Move Up, Move Down, Move Left, Move Right, Pause, Reroll, Banish, Hold, Skip, Quick-pick 1, Quick-pick 2, Quick-pick 3, Previous Tab, Next Tab, Turn Plinth Left, Turn Plinth Right, Open Settings, each with primary and secondary slots plus Reset to defaults), while safety bindings stay fixed (`Esc` always cancels key-capture mode and backs out of non-locked modals, `Enter` always confirms inside the remap dialog, and controller `A` Confirm and `B` Back stay fixed in menus; D51). Every menu is navigable by arrows, Tab, or D-pad.
- **Controller**: radial scaled dead zone `gamepad_deadzone = 0.15` (outer saturation `0.92`) on both sticks; `right_stick_facing = off` by default (matching `GAME-PLAN-systems.md` section 3 and D4; when enabled in Settings, the right stick independently aims Facing weapons while the left stick steers, while in menus the right stick turns the plinth); `gamepad_vibration = on`; `gamepad_prompts = auto` (`auto`, `xbox`, `playstation`, `nintendo`).
- **Optional mouse control** (mutually exclusive per D4, one at a time): `mouse_control_mode = off` (options: `off`, `steer`, `face`). In `steer` mode, the knight rides toward the pointer when the cursor is beyond `mouse_steer_deadzone_L = 0.50 L` from the mount, reaching full speed at `mouse_steer_full_L = 1.50 L` (holding left-click is optional, toggleable via `mouse_steer_hold_required = off`). In `face` mode, keyboard or stick steers while the pointer sets Facing-weapon aim.

### Section 12 settings defaults covered here

Every steering, camera, and motion-related entry from `GAME-PLAN-systems.md` section 12 is given a concrete `snake_case` name and start value in the master table in section 8 (including `screen_shake_pct`, `flashing`, `offscreen_arrows`, `frame_cap`, `touch_stick_mode`, `touch_stick_size`, `touch_stick_deadzone`, `touch_stick_sensitivity`, `mouse_control_mode`, `right_stick_facing`, `gamepad_deadzone`, `gamepad_vibration`, `gamepad_prompts`, `pause_on_focus_loss`, `card_input_delay_s`, and `reduce_motion`).

---

## 6. The field

### Endless vs bounded map (conflict found and resolved; reported to lead)

A cross-file audit found four places referencing map boundaries:

- `GAME-PLAN-systems.md` section 9 (`### How the ten levels differ`) defines **three map shapes** across every land's 10 levels: **Open Field** (levels 1, 2, 4, 7, 10: endless in every direction), **Walled Courtyard** (levels 3, 6, 9: closed square with pillars and no exit), and **Bridge** (levels 5, 8: endless along its length, walled on both sides, never narrower than the boss ring plus a margin, pointing to a bridge width setting).
- `GAME-PLAN-systems.md` section 3 (`### Pickups`) mentions endless maps when explaining XP gem merging.
- `ENEMIES-bosses.md` (`### The arena ring`, `### The pattern of a fight`, `### Shared rules for every attack`), `ENEMIES-lords.md` (`### Fight, space and warnings`), and LR29 mention map walls or solid edges for boss ring placement and boss wall bounces.
- `ENEMIES-behaviours.md` (`### Plunderer`) and `BALANCE.md` (section 4, the Plunderer row) state a Plunderer escapes after `20 s` by leaving view or reaching a visible world exit.

Locked resolution (`LR71`): all three shapes from section 9 coexist with zero contradiction:

- **Open Field** (levels 1, 2, 4, 7, 10): seamless endless tiling in X and Y. Note that every land's level 10 Lord fight is an Open Field, so a Lord's `8 L` ring never collides with a map wall.
- **Walled Courtyard** (levels 3, 6, 9): closed square of clear interior width `courtyard_size_L = 36.0 L` (`1,296 L^2`, `4x` the visible screen area, `9.0 s` to ride wall-to-wall at `4.0 L/s`), with interior walls at `x = +/- 18.0 L` and `y = +/- 18.0 L` around player start `(0, 0)`. Verified in `check_feel.py`: fits `6 L` boss (`23.2 L` spare) and `9 L` Runner (`17.2 L` spare) rings with full room for `boss_arena_slide_keep_inside_L = 2.0 L`.
- **Pinned Walled Courtyard pillar layout (`LR91`)**: every Walled Courtyard level places exactly `courtyard_pillar_count = 8` pillars using the named **`Small solid`** size class (`prop_small_radius_L = 0.55 L`, diameter `1.10 L`; collider flags `blocks_ground_bodies = true`, `blocks_flyers = false`, `blocks_shots_and_marks = false`), arranged symmetrically in two diagonal rings measured in `L` from centre `(0, 0)`: inner 4 at `(-7.5, +7.5)`, `(+7.5, +7.5)`, `(+7.5, -7.5)`, `(-7.5, -7.5)` and outer 4 at `(-12.5, +12.5)`, `(+12.5, +12.5)`, `(+12.5, -12.5)`, `(-12.5, -12.5)`. Verified programmatically by `check_feel.py`: nearest pillar edge to player start `(0, 0)` is `10.06 L` (`>= prop_start_clear_L = 5.0 L`); nearest pillar edge to any of the four `2.0 L` perimeter gates (`G1` to `G4`) is `11.80 L` (`>= prop_min_gap_L = 3.5 L`, leaving `13.9 L` clear axial lanes to all four gates); minimum pairwise pillar-to-pillar gap is `5.97 L` (`>= 3.5 L`); minimum pillar-to-wall gap is `4.95 L` (`>= 3.5 L`); and every corridor around every pillar (`>= 4.95 L`) exceeds `boss_safe_gap_L (2.10 L) + 2 * (rider_body_radius_L 0.36 L + 0.15 L) = 3.12 L` (LR458, LR471 (10) point 6), guaranteeing LR29 safe way-out clearance on every side.
- **Bridge** (levels 5, 8): endless along X, walled top and bottom at clear interior width `bridge_width_L = 22.0 L`. Verified in `check_feel.py`: fits a `6 L` boss ring (`12.8 L` outer, `9.2 L` spare), an `8 L` lord ring (`16.8 L` outer, `5.2 L` spare), and a `9 L` Runner ring (`18.8 L` outer, `3.2 L` spare, satisfying LR29 so no boss ring can ever fail placement on a Bridge).
- **Authored NPC escape gates (`LR71`)**: Walled Courtyard and Bridge place permanent NPC-only barred perimeter gates (`escape_gate_width_L = 2.0 L`, distinct from temporary Runner ring gates; solid to the knight and ordinary enemies, passable only by an escaping Plunderer once its chase timer ends). Walled Courtyard places `courtyard_escape_gate_count = 4` gates centred on its four walls (IDs `G1` North at `(0, +18)`, `G2` East at `(+18, 0)`, `G3` South at `(0, -18)`, `G4` West at `(-18, 0)`); Bridge places side-wall gates every `bridge_escape_gate_spacing_L = 24.0 L` along both parapets, staggered `12.0 L` between top and bottom walls so a reachable gate away from the knight always lies nearby. Every gate keeps at least `prop_min_gap_L = 3.5 L` clear of interior pillars and props.
- XP gem merging (`GAME-PLAN-systems.md` section 3, `### Pickups`) runs on all three map shapes.

### Props, blocked ground, and pathing (STATED visual inspection of PR1 through PR6 and LA1)

Visual inspection of the six land prop sheets (`PR1` through `PR6`) and ground layout sheet (`LA1`) identifies four footprint classes, placed sparsely around open central lanes:

| Prop class | Drawn examples (`PR1` to `PR6`) | Collision shape | Start size (L) | Flyers pass over? |
|---|---|---|---|---|
| Small solid | Pillars, tilted banners, rune stones, obelisks, tree stumps | Circle | `prop_small_radius_L = 0.55` | Yes |
| Medium solid | Broken towers, shrines, gnarled trees, statues, boulders, braziers | Circle | `prop_medium_radius_L = 1.00` | Yes |
| Long solid | Ruined walls, fallen logs, sandstone arches, slate crags, spiked battlements | Capsule | `2.60 L` long x `1.00 L` deep | Yes (all interior props allow flyers over) |
| Ground decal | Cracks, puddles, bog patches, snow drifts, lava fissures (bottom-right tile) | None | `0.00` (walkable) | Yes |

Prop placement rules (`PROPOSAL`):

- Density: `prop_density_per_100L2 = 0.70` solid props per `100 L^2` on Open Field (`~2.3` solid props visible at once), `0.40` per `100 L^2` on Bridge (placed near rails so the central lane stays wide), and the pinned `courtyard_pillar_count = 8` `Small solid` pillars at `(+-7.5, +-7.5)` and `(+-12.5, +-12.5)` on Walled Courtyard (`LR91`).
- Minimum clear gap between any two solid props (or between any solid prop and a map wall): `prop_min_gap_L = 3.5 L` (more than `boss_safe_gap_L = 2.1 L` with the rider's body and pad on each side, `3.12 L`, and wider than a Giant's `1.20 L` body), guaranteeing no dead-end pockets and ensuring no `2.1 L` safe gap is ever blocked on both sides (LR458, LR471 (10) point 7).
- Clear start radius: `prop_start_clear_L = 5.0 L` around the knight's spawn point contains zero solid props.
- Boss ring interaction (`LR71`): pillars and solid props stay in place when a boss ring forms. Every interior prop (Small, Medium, and Long) uses the same collider flags (`blocks_ground_bodies = true`, `blocks_flyers = false`, `blocks_shots_and_marks = false`): they stop ground bodies only (the knight, ground enemies, and bosses) and never block shots, danger marks, player weapons, or flyers. A Breaker boss whose charge hits a pillar is stunned just as on the ring wall, and boss way-out checks treat pillars as solid so an attack's only safe gap never hides behind one.

Pathing round props:

- **Knight**: smooth circle-vs-shape tangent sliding (`rider_body_radius_L = 0.36 L`). Riding diagonally into a pillar or wall preserves the full tangential velocity component so the mount glides past without snagging.
- **Ground enemies**: lightweight local avoidance (tangent slide plus two forward feeler rays at `1.2 L` ahead, steering toward the clearer side). No heavy grid pathfinder is needed because `prop_min_gap_L = 3.5 L` forbids concave traps.
- **Flyers** (Crows, Bats, Skylord): glide cleanly over all interior props (Small, Medium, and Long); blocked only by outer map walls on Walled Courtyard and Bridge and by active arena rings.

### Round 5 prop and cue footprints in L (PR7 to PR21)

STATED: the attack card owns gameplay geometry. This table translates it into art placement and supplies missing reference sizes; it is not a new set of collider, hitbox or attack settings. For the source column, LA1 to LA8 mean the matching files in `game-plan/boss-cards/`; `kit` means `game-plan/ENEMIES-bosses.md`, section 2, at the named attack. `Body` means a visual-only scale derived from the drawn length in section 4 or the owner's explicit body scale, not its hurt radius. Body-free scenery uses the mounted knight (1.00 L) as its scale owner; the Footprint Class table above still owns any collision. A body's auxiliary mark, such as a glint, does not inherit its collision.

PROPOSAL: sizes are world ground axes unless marked `art` (the painted sprite's long axis × across, as drawn; the ground is flat to the screen, LR230). `D` is diameter; radii are doubled, and dimensions are per component, not the width of its tray of samples. The ground callout is the named gameplay edge or anchor, not the farthest fleck of paint. Keep upright body art at its authored aspect ratio and treat art dimensions as a target envelope, not a reason to stretch it. Draw petals, dust, smoke and similar spill outside the sized ground core only if they read as harmless. See [Riot Games, Clarity in League](https://www.leagueoflegends.com/en-us/news/dev/clarity-in-league/) for aligning effects with hitboxes and making visual emphasis match gameplay importance. Exact comparable scenery and cue sizes in Vampire Survivors and Survivor.io: UNKNOWN.

| Tile | Prop or cue | Footprint / registered size (L) | Basis and owner |
|---|---|---|---|
| PR7-1 | Spiral-carved standing stone | 0.85 × 0.53 art for the scenery cut-out | PROPOSAL body: 0.85 knight long; retain Round 5 README's SC7 nominal length. STATED card: LA7 `Briar Boggart (Breaker)` / Standing Stone sets 1.50 across for the separate PR18-1 boss obstacle, not this scenery cut-out. |
| PR7-2 | Glowing toadstool cluster | 0.45 × 0.35 art | PROPOSAL body: 0.45 knight long; retain the Round 5 README's SC7 nominal length; keep below the size of the mobile Sapper. |
| PR7-3 | Vine arch | 1.00 clear opening; 1.30 × 1.20 art envelope | STATED card: LA7 `Lantern Courtier (Marksman)` / Follow Her Through gives 0.50 mouth radius; PROPOSAL body/kit silhouette: scenery arch art frames that opening but is not a portal. No collider; the knight enters by coming within 0.50 L of its centre (the card's mouth radius). (LR471 (10) point 10) |
| PR7-4 | Lily pool edge | 2.00 × 1.20 | PROPOSAL body: two knight lengths along the edge; LA7 floor reference, not an attack shape. |
| PR7-5 | Silver-barked root | 2.00 × 0.90 | PROPOSAL body: two knight lengths on the root's long axis; LA7 floor reference. |
| PR7-6 | Bluebell and moss decals | 0.50 × 0.45 art | PROPOSAL body: half a knight long; retain the Round 5 README's SC7 nominal decal length. |
| PR8-1 | Colonnade column | 3.00 × 1.00 art; measure shaft base to capital | PROPOSAL body: three knight lengths in art on LA8; small-solid collision remains in Footprint Class above. |
| PR8-2 | Balustrade over cloud | 3.00 × 0.90 artwork for one panel, measured post-base to post-base along the slab and across it, excluding cloud fringe | PROPOSAL body: three knight lengths for a terrace boundary module; use LA8 arena placement, never this silhouette as the arena-wall hitbox. |
| PR8-3 | Gold-leaved birch | 2.50 × 2.10 art; planter base 1.00 D visual | PROPOSAL body: two and a half knight lengths tall in art and one knight length across the planter top; LA8 floor reference. |
| PR8-4 | Azure pool edge | 4.00 × 1.50, outer stone rim | PROPOSAL body: four knight lengths for one full pool module; LA8 floor reference, not a playable crossing change. |
| PR8-5 | Broken marble block | 1.00 × 0.70 for the fallen drum core; no added reach for loose chips | STATED card: LA8 `Gold-Seam Titan (Breaker)` / Loose Drum; same drum material and scale for scenery, no attack behavior. |
| PR8-6 | Gold inlay decals | arc radius 3.50 with 0.05 stroke; 0.25 D star motif; 0.50 × 0.30 constellation | STATED card: LA8 `The arena floor` opening, Dawn Compass radius; PROPOSAL body: 1/20 knight stroke, 1/4 knight star and half-knight constellation. Split the three samples; scenery gold does not brighten like the Compass. |
| PR10-2 | Rolling keg, three roll keys | three keys of one full turn at 0, 120 and 240 degrees about the drum's axle; the first key's pale stave marks 0 degrees; all three registered on the same axle centre | STATED card: LA1 `Powder-Badger (Bombardier)` / Fuse Roll, the rolling keg's own 3-step roll layer; LR206. Reference spacing only, not a runtime speed or repeat. |
| PR10-5 | Standard and its target bar | 2.78 × 0.95 art; separate 0.80 × 0.10 bar below the skull | PROPOSAL body: 1.5 × boss body length for the standard and about half a body for the crossbar and target bar; LA1 `Skull-Banner Warchief (Warlord)` / Strike the Standard. STATED card: 3.00 L is guard share range, not standard size. |
| PR11-1 | Ogre shuffle dust | 0.92 × 0.42 art per step | PROPOSAL body: half a 1.85 L body long; LA1 `Siege-Breaker Ogre (Breaker)` / Wrong Foot. The 30-degree shuffle is not a dust size. |
| PR11-2 | Badger hoof-dust puffs | 1.00 × 0.55 art for the group under the rider | PROPOSAL body: rider's 1.00 L length, not the Badger's footprint; LA1 `Powder-Badger (Bombardier)` / Hold Still. No area effect. |
| PR11-3 | Badger sputtering fuse and smoke | 0.30 × 0.10 art for fuse; up to 0.30 L above its tip for smoke | PROPOSAL body: about one-sixth of 1.85 L for local effects; LA1 `Powder-Badger (Bombardier)` / Hold Still. The fuse sputter is not a blast. |
| PR11-4 | Quarrelmaster crank-spin glint | 0.28 × 0.28 art | PROPOSAL body: 15% of 1.85 L; LA1 `Brigand Quarrelmaster (Marksman)` / Crank Wind. Register to crank, not the 2.50 L approach trigger. |
| PR11-5 | Gargoyle block crack glint | 1.00 D footprint for block; 0.60 × 0.08 art envelope for the crack on near face | STATED kit: S2 Block Drop block size; PROPOSAL prop-derived: crack outer length = 60% of its host block, width measures glow envelope, not the Landing ring; LA1 `Battlement Gargoyle (Skylord)` / Stone on Stone. |
| PR13-2 | Split reserve icons | 0.35 × 0.35 art per icon; 0.12 gap on comparison pair (0.82 × 0.35 together) | PROPOSAL body: one-third of Bramble Pod's Heavy 1.05 L (roster §18 gives 1.4x); LA2 `Pictures still needed`, Black thorn hedge and shared marks. Glyph pair, not child count or an extra rule in Split. |
| PR15-1 | Two bronze sun-mirrors | 1.00 × 0.30 each, centres 3.50 either side of arena centre; preserve height in art | STATED card: LA4 `Jackal Sun-Archer (Marksman)` / Sun-Mirror Flank. Width and depth of base/face axes, not whole two-view cut-out. |
| PR15-2 | Linked Outrider pennant and tether | tether spans actual standard-to-pennant endpoints (nominal 4.00 straight centre-to-centre at arrival); 0.07 ribbon width; 0.30 × 0.22 pennant art | STATED card: LA4 `Sand-Khan of the Jackals (Warlord)` / Outrider Fork, entry 4.00 L to each side; PROPOSAL body: pennant and ribbon fractions of Light Jackal Raider 0.70 L (roster §38). Never freeze nominal length after bodies move. |
| PR15-3 | Ignited Cinder Husk | 0.55 D art for curled Skitterer; 2.00 D for its separate Landing warning | PROPOSAL body: roughly 80% of the 1x Skitterer's 0.70 L standing envelope (roster §37); STATED card: LA4 `Cinder Dung-Roller (Bombardier)` / Chain Blast, warning radius 1.00 (not a shell size). |
| PR15-4 | Neutral burrow-dig swirl | 3.00 D | STATED card: LA4 `Gold-Thief on a Sand Strider (Runner)` / Sand-Plunge Collapse, 1.50 radius. Form (LR291): a loose spiral of flying sand with no ring edge and no dark eye, its outer arm reaching 1.50 L from the Strider. |
| PR15-5 | Streaming tan sand downdraft cone | 4.00 radial reach, 60 degrees; end chord 4.00 across | STATED card: LA4 `Great Roc (Skylord)` / Buck the Downdraft; MEASURED arithmetic: 2 × 4.00 × sin(30°) = 4.00. The preceding 3.00 L Shockwave is separate. Form (LR291): streaming sand streaks, open at both sides, no outline and no point at the Roc. |
| PR16-1 | Ettin blind-side segments | 1.50 to 3.50 radial, 2.00 radial thickness, 120 degrees; outer endpoint chord 6.06 across | STATED card: LA5 `Avalanche Ettin (Breaker)` / Two-Head Quarrel; MEASURED arithmetic: 2 × 3.50 × sin(60°) = 6.06. |
| PR16-2 | Wall-rebound shard Bolt lines | 2.30 × 0.18 per line, registered at wall impact, 35 degrees off incoming line into the ring as the card shows | STATED card: LA5 `Frostbow Draugr (Marksman)` / Wall-Shatter Ricochet. Measure each arm separately, not the V as one line. |
| PR16-4 | Mortarman frost lock shards | 1.85 D art around mortar's feet | PROPOSAL body: one boss body long around the mortar; LA5 `Icebound Mortarman (Bombardier)` / Ice-Spike Box-In. STATED card: 3.00 L radius is the cluster inclusion test, not the flash around its feet. |
| PR16-5 | Sled-Robber broken trace-release ring | 1.85 D neutral outline at harness; wisp outside is decoration | PROPOSAL body: one boss body long; LA5 `Draugr Sled-Robber (Runner)` / Cut Loose gives no release-ring radius. |
| PR17-2 | M2 heat-band wedge and jammed groove | 20-degree wedge from first shot origin to ring wall (centred demo: 6.00 radial reach, 2.08 chord); 0.93 × 0.19 art on the arbalest for groove | STATED card: LA6 `Ruin Arbalester (Marksman)` / Slag-Fused Groove and kit M2 wall endpoint; MEASURED arithmetic for reference chord: 2 × 6.00 × sin(10°) = 2.08. PROPOSAL body: half body long on gear. Do not use the Slag Fan's 4.50 L burst distance for M2 or tint the wedge danger. Form (LR291): heat shimmer and scorch flecks on the basalt, no orange fill and no bright edge; the jammed groove stays. |
| PR17-3 | Crossfire pale-gold broken foot rim | 1.85 D for each covered Warden, centred on stance | PROPOSAL body: one boss body long; LA6 `Twin Forge-Wardens (Bombardier)` / Crossfire. Ignore 4.00 L separation and individual blast radii for this neutral foot cue. |
| PR17-4 | Cracked molten slab with smoke vent | 1.00 × 1.00 solid slab; 0.30 × 0.30 vent origin; smoke drawn above it is not a footprint | STATED card: LA6 `Ember Wyrm (Skylord)` / Shatter the Hot Slab, slab across 1.00 L; PROPOSAL: square slab and 0.30 vent core inside it. Keep the shard lines and the 4.00 L hover check separate. |
| PR17-5 | Marshal banner aura and ember rift | **Primary plate: 6.00 D aura**. Separate 1.80 D rift detail in the same plate at identical world scale | STATED card: LA6 `Marshal of Ruin (Warlord)` / Empty the Banner gives 3.00 and 0.90 **radii**. PROPOSAL: choose 3.00 L radius as main asset anchor because the aura is the larger encounter-wide spacing cue. Crop the rift as its own asset rather than scaling the tray or making the aura dangerous. Form (LR291): separated segments with the neutral ally pennant (LR162), never one closed ring, no glow on the floor and no hot core line; warm amber while any guard stands inside, ash grey and flickering when none does; both states are drawn side by side. |
| PR17-6 | Cooling molten-gold puddles | 1.20 D each puddle/slag state; final coin is the ordinary coin art (0.28 D placeholder on plate only) | STATED card: LA6 `Ashen Tithe-Rider (Runner)` / Molten Trail and Greed Turn and kit R1 radius 0.60; PROPOSAL body: 15% of boss size as coin placeholder until ordinary coin art has its visual size. For timing, live Graze is the striped mark, cooled slag/coin are neutral; the tray is not five simultaneous damage areas. |
| PR18-4 | Harmless dust cloud haze | 3.20 D ground coverage; fade outside softly, all marks on top | STATED card: LA7 `Death's-Head Moth (Skylord)` / Lost in the Dust fills its S2 ring; kit S2 Block Drop radius 1.60 L. No solid block. |
| PR18-5 | Stilt silk arch | 1.20 span between the feet; 0.55 art rise above baseline | STATED card: LA7 `Hollow Herald (Warlord)` / Between the Stilts, gap 1.20 L. PROPOSAL body: art rise about 30% of boss length. No danger or collider. |
| PR19-2 | Burr patch | 1.20 D per ring after Landing; five in play, one on plate | STATED card: LA7 `Hob Horse-Thief (Runner)` / Burr Spill inherits kit R1 Caltrop Spill radius 0.60 L. Burr art is material inside the shared striped danger mark. |
| PR19-3 | Blackthorn patch | 1.40 D per ring after Landing; four in play, one on plate | STATED card: LA7 `Lantern Courtier (Marksman)` / Fall Back inherits kit M3 radius 0.70 L. Blackthorn is material in the shared stripes, not a solid bush or a separate hurtbox. |
| PR19-4 | Horse-Thief stretched shadow | 3.00 long × 1.00 max across; last 1.00 L is the head | STATED card: LA7 `Hob Horse-Thief (Runner)` / Pin the Shadow gives 3.00 straight stretch and last 1.00 as disc; 1.00 D derived from disc along that axis. The glints are neutral and the centre is the pin test. Form (LR291): a soft cast shadow, plum-charcoal, no solid black; the last 1.00 L is the shadow of the Hob's own head and ears, a tone darker than the stretch, with three to five separated silver glints on its edge that never join into a rim. |
| PR20-1 | Dawn Compass floor inlay | 7.00 D on ring centreline; each star centred on that line | STATED card: LA8 `The arena floor` opening, radius 3.50 L and four compass stars. PROPOSAL: 0.05 line and 0.25 D stars, same visual sizes as PR8-6. Do not use the wider bodied arena wall as the inlay. |
| PR20-2 | Loose drum and its neutral roll line | 1.00 × 0.70 drum; roll line 4.00 long on the reference picture × 0.08 visual stroke, at a right angle to the axle | STATED card: LA8 `Gold-Seam Titan (Breaker)` / Loose Drum; LR208. 4.00 is an example, not a cap on travel. |
| PR20-3 | Four-gap Quake band | 0.60 radial thickness, travelling from 1.00 to 6.00, clipped at the ring wall; four 40-degree gaps centred on the compass points; a gap counts from 3.07 L from its feet (LR471 (9) point 5) | STATED card: LA8 `Gold-Seam Titan (Breaker)` / Quake Stomp overrides the gaps; kit B3 Quake Stomp gives wave thickness, travel and wall clipping. Tell shows the full swept path; only the travelling band hurts. |
| PR20-4 | Compass bearing glints on the halo | 1.85 D art-envelope for whole halo; 0.22 × 0.22 art per glint; eight bearings 45 degrees apart | PROPOSAL body: 1 boss length across halo, 12% for glint; STATED card: LA8 `Arbiter of Rays (Marksman)` / Fixed Angles gives eight bearings. 0.45 L rider tolerance does not size the halo. |
| PR20-6 | Watch hand line | 12.00 long × 0.08 visual stroke; measure axis between ring contacts, not end glow | STATED card: LA8 `Seraph of the Long Watch (Skylord)` / Keep the Head, wall-to-wall diameter; STATED kit: `The arena ring` section 1, 6.00 radius. PROPOSAL body: stroke about 4% of boss body. Do not inherit PR9-2's drawn scale. Form (LR291): one inlaid hand through the centre, wall to wall, no orb and no end glow. |
| PR21-2 | Guard square posts and shield gap | 3.00 × 3.00 on square axes; six 0.25 D visual post glyphs, absent on open side | STATED card: LA8 `Hierarch of the Host (Warlord)` / Break the Square. PROPOSAL body: glyphs a quarter of a Heavy body; their size does not choose a guard type or size a shield. |
| PR21-3 | Astrolabe alignment | 3.60 × 0.74 art envelope for the standard, including roughly 0.74 D ring head | STATED card: LA8 `Hierarch of the Host (Warlord)` / picture and Break the Square, about 3.60 standard height; PROPOSAL body: 40% of boss length for ring head. The head tracks its existing pivot. |
| PR21-4 | Rail network and junction glint | 13.00 outer D and 6.00 inner D; spokes 3.50 each; single glint runs that branch (3.50 on spoke or 10.21 / 4.71 along the outer / inner quarter-circle); 0.08 visual stroke | STATED card: LA8 `Treasury Chariot (Runner)` / Rails, radii 6.50 and 3.00; MEASURED arithmetic from the radial difference and quarter-circumferences; PROPOSAL body: stroke about 4% of boss length. Card keeps its existing pillar exceptions. |
| PR21-5 | Gilt nail patch | 1.20 D per ring after Landing | STATED card: LA8 `Treasury Chariot (Runner)` / Nail Spill inherits kit R1 Caltrop Spill radius 0.60 L. 2.20 L would imply unsafe floor the attack does not cover. Preserve transparent stripe gaps. |
| PR21-6 | Arbiter's gold spark patch | 1.40 D per ring after Landing | STATED card: LA8 `Arbiter of Rays (Marksman)` / Fall Back inherits kit M3 radius 0.70 L. The 1.40 L between centres is separate from the 1.40 L diameter. Preserve transparent stripe gaps. |

PROPOSAL plate test (reference, not runtime): one labelled board per listed sheet at the recommended upright phone's 96.4 px/L, built from separate untouched 1179 × 2556 floor views at 1:1 pixels. Anchor to the body's ground pivot before compositing. Use straight-axis pixel distances for an art envelope, true screen distances at 96.4 px/L with no squash for radii, widths and angles of world cues (the ground is flat to the screen, LR230), and alpha only to isolate the sprite, never to set a whole gallery's scale. Draw a registration guide and record each target and actual measurement in L; pass on the registered dimensions within 2 screen pixels (about 0.021 L at native scale) and on angles within 1 degree. For aspect-preserving art envelopes fit the primary axis and record remaining widths as fits or overflows. Do not reshape an existing sprite to hide a mismatch: log it for review and, where applicable, place a separate code-made plan guide next to it. If a full cue cannot fit, clip at the viewport and show panned views plus full scale calibration marks, not a shrunken cue. Hide registration guides for one upright-phone no-zoom blind review: ask the reviewer to point to each item and match its name, then sort the cues into neutral/harmless or danger in greyscale. Every item must be found, named and sorted correctly; log any miss. In the original RGBA layer check that no reserved danger palette colour is used on the neutral/prop pixels (`GAME-PLAN-settings.md`, section 3), and for stripe variants use the shared stripe mask so the ground shows through its gaps. Exact checker results and on-floor reads are UNKNOWN until those plates are made.

### Spawning, arrival grace, left-far-behind enemies, and exact definition of off screen

Owned canonically by `BALANCE-feel.md` under `LR71` and `LR91` (pointed to by `ENEMIES-behaviours.md` and `BALANCE.md`):

- **Spawn band**: enemies spawn past the visible screen edge at `spawn_ring_margin_L = 0.75 L`, subject to a **sprite-edge guarantee**: an enemy's spawn centre sits at `max(spawn_ring_margin_L, sprite_half_width_L + 0.15 L)` past the screen edge so neither its hitbox nor its painted silhouette ever pops into view on the spawn frame. On Walled Courtyard and Bridge, ordinary spawns remain strictly inside the map walls at legally off-camera locations (never inside solid props and never through solid Plunderer escape gates), always preserving the sprite-edge guarantee; if a spawn arc has no legally off-camera spot inside the walls on a given tick, that spawn shifts to another open off-camera arc or defers.
- **Arrival grace (`LR91`)**: `arrival_grace_s = 0.40 s` (`24` fixed ticks at `60 Hz`), owned here as the canonical setting for regular-enemy arrival grace in `ENEMIES-behaviours.md`: after an ordinary enemy crosses onto the visible screen, it must wait at least `arrival_grace_s = 0.40 s` before starting a telegraphed attack tell.
- **Left-far-behind enemies**: `despawn_far_margin_L = 4.00 L` beyond the visible screen edge continuously for `despawn_far_delay_s = 4.00 s` (the single far-recycle rule across the plan). When triggered on a non-attacking ordinary enemy, it is silently removed with no rewards and replaced ahead by the normal wave director. Exceptions: active off-screen cued attackers are never cancelled; Bosses and Lords are never removed; chest-bearing Elites are never culled, instead resetting cleanly to the spawn edge while preserving current health and attack cooldown.

Exact definition of off screen:

- **Logical off screen** (used for spawning, far despawn, regular attack start gating, and LR33 boss-warning field clearing): an entity's full bounding box lies outside the current logical camera rectangle (`visible_width_L x visible_height_L`, including the area beneath the top HUD strip so nothing vanishes visibly behind semi-transparent UI). Under `LR33`, `LR62`, and `GAME-PLAN-exact-rules.md` F2, when a boss warning clears ordinary enemies outside the new ring, logically off-screen ones are removed silently with no loot and no kill count, while on-screen ones visibly scatter or fade out and leave their ordinary XP gems and carried coins on the ground where they fell (with no kill count, no on-kill effects, and no automatic fly-in).
- **HUD-safe edge-marker boundary** (used for off-screen arrows and threat chevrons): an inner rectangle inset `0.50 L` from left, right, and bottom edges and `0.30 L` below the bottom of the top HUD strip. Any tracked boss, Runner, Runner exit gate, off-screen cued attack lane, chest, or elite whose centre lies outside this HUD-safe rectangle pins its marker cleanly along that border.

---

## 7. The clock of the simulation

- **Fixed simulation step and tick quantization (`LR86`)**: `sim_step_hz = 60` (`sim_step_s = 1 / 60 s`, `16.6667 ms` per tick). Not every authored timing in the plan is a `0.05 s` step (feel timings, weapon chain jumps, Freeze durations, and `LR64` lord rest intervals use finer steps). Under `LR86`, any authored length of `T` seconds lasts `ceil(T_ms * 60 / 1000)` ticks computed in whole thousandths of a second (`T_ms` integer milliseconds, i.e. `(T_ms * 60 + 999) // 1000`), so a timer is never shorter than written and exact `0.05 s` (`50 ms`) steps always equal `3` ticks and never `4` from a floating-point slip. Every timer counts ticks independently from the tick it starts (zero cross-timer fractional carry; matches `BALANCE-build.md` first-tick-at-or-after expiry).
- **Slow-frame handling and swept-collision build requirement (`LR86`)**: the game loop runs a standard fixed-timestep accumulator (`STATED` at [Andre Leite, Taming Time in Game Engines](https://andreleite.com/posts/2025/game-loop/fixed-timestep-game-loop/)). Incoming frame delta is clamped to `sim_max_frame_dt_s = 0.10 s` (`sim_max_steps_per_frame = 6` ticks maximum per render frame) so a garbage-collection pause or browser hiccup does not trigger a spiral of death. Any single frame stall longer than `0.50 s` (or tab/app backgrounding) triggers `pause_on_focus_loss = on`. Clamping delta time alone does not prevent fast projectiles from tunnelling through the knight: at `60 Hz`, a `40.0 L/s` Marksman Fan Volley moves `0.667 L` per tick (wider than `rider_hurt_radius_L = 0.32 L`). Preventing tunnelling is a **build requirement** that MUST be implemented with swept segment-vs-circle collision checks on fast projectiles and charges and verified by an automated swept-collision test in the build (`UNKNOWN` until built and tested).
- **Frame-rate independence (design goal)**: every cooldown, tell, projectile step, status tick, wave clock, and collision runs strictly inside the `60 Hz` fixed step, while rendering interpolates visual positions between `prev_state` and `curr_state` using `alpha = accumulator / sim_step_s` (adding at most `16.7 ms` of visual latency to smooth `120 Hz` ProMotion displays and `144 Hz` monitors). Achieving identical timings, dodge windows, and DPS across `30`, `60`, `120`, and `144 fps` is a **design goal** to be verified by an automated multi-FPS soak test in the build (`UNKNOWN` until tested in the live engine). Default `frame_cap = 60` (`30`, `60`, `120`, `unlimited`).

Tick counts computed in whole milliseconds by `check_feel.py` (`ticks = ceil(T_ms * 60 / 1000)`):

| Authored timing | Whole ms (`T_ms`) | Exact ticks at `60 Hz` | Effective duration (s) | Rounding delta (ms) |
|---|---|---|---|---|
| `0.05 s` tell step | 50 | 3 | 0.0500 | +0.00 |
| `rider_stop_s` (`0.06 s`) | 60 | 4 | 0.0667 | +6.67 |
| `rider_accel_s` / weapon chain jump (`0.08 s`) | 80 | 5 | 0.0833 | +3.33 |
| `facing_flip_s` (`0.10 s`) | 100 | 6 | 0.1000 | +0.00 |
| `rider_hit_recoil_s` (`0.12 s`) | 120 | 8 | 0.1333 | +13.33 |
| `camera_shake_decay_s` (`0.22 s`) | 220 | 14 | 0.2333 | +13.33 |
| `card_input_delay_s` (`0.35 s`) | 350 | 21 | 0.3500 | +0.00 |
| Freeze elite / big (`0.375 s`) | 375 | 23 | 0.3833 | +8.33 |
| `arrival_grace_s` (`0.40 s`) | 400 | 24 | 0.4000 | +0.00 |
| `LR64` Lord Land 8 rest (`0.586 s`) | 586 | 36 | 0.6000 | +14.00 |
| `LR64` Lord Land 7 rest (`0.621 s`) | 621 | 38 | 0.6333 | +12.33 |
| `LR64` Lord Land 6 rest (`0.657 s`) | 657 | 40 | 0.6667 | +9.67 |
| `LR64` Lord Land 5 rest (`0.693 s`) | 693 | 42 | 0.7000 | +7.00 |
| `LR64` Lord Land 4 rest (`0.729 s`) | 729 | 44 | 0.7333 | +4.33 |
| `LR64` Lord Land 3 rest (`0.764 s`) | 764 | 46 | 0.7667 | +2.67 |

---

## 8. Every setting in this file

All settings below are `PROPOSAL` start values unless marked `STATED` (existing in `BALANCE.md` or `ENEMIES-behaviours.md`).

| Setting | Start value | Unit | What it changes | Differs by shape? |
|---|---|---|---|---|
| `view_area_L2` | 324.0 | L^2 | Total visible playfield area on every screen | No (sets W and H per aspect) |
| `view_min_aspect` | 0.42 | ratio | Narrowest aspect using equal area before width holds | Rare narrow windows only |
| `view_max_aspect` | 2.35 | ratio | Widest aspect using equal area before height holds | Ultrawide monitors only |
| `boss_camera_fit` | on | flag | Eases camera out on boss warning when ring does not fit | No (effective zoom differs) |
| `boss_camera_ease_s` | 1.5 | s | Time to ease camera zoom during boss warning | No |
| `boss_camera_max_zoom_out` | 1.25 | mult | Max boss zoom-out on computer, iPad, sideways phone | Landscape and iPad only |
| `boss_camera_phone_portrait_max_zoom_out` | 1.00 | mult | Max boss zoom-out on upright phone (keeps figures large) | Upright phone only |
| `danger_border_min_pt` | 2.0 | pt | Minimum screen-space thickness of danger mark border | Floors on phones |
| `status_icon_min_pt` | 14.0 | pt | Minimum screen-space size of overhead enemy status icon | Floors on phones |
| `hud_status_chip_pt` | 16.0 | pt | Fixed screen-space size of HUD status chips | No (scales by DPR) |
| `offscreen_arrows` | on | flag | Hides or shows optional arrows (chests, elites) only; attack-entry chevrons, boss/lord/Runner markers, and Runner gate marks stay always on (`GAME-PLAN-settings.md` owns split, `LR83`) | Same rule (triggers more on narrow shapes) |
| `camera_rest_x` | 0.50 | screen share | Horizontal resting position of knight on screen | No |
| `camera_rest_y_landscape` | 0.54 | screen share | Vertical resting position of knight on computer, iPad, sideways phone | Landscape and iPad |
| `camera_rest_y_portrait` | 0.47 | screen share | Vertical resting position of knight on upright phone (clears HUD and thumb) | Upright phone only |
| `camera_lead_s` | 0.25 | s | Seconds of velocity lead ahead of the mount (0 under Reduce motion) | No |
| `camera_lead_max_L` | 1.20 | L | Maximum camera lead distance ahead of the mount | No |
| `camera_catchup_rate` | 5.5 | 1/s | Exponential camera follow catch-up rate | No |
| `camera_wall_overscan_L` | 1.5 | L | Visual parapet margin shown inside map wall clamp | No |
| `camera_ring_follow_weight` | 0.65 | ratio | Knight weight vs ring-centre weight when ring exceeds zoom cap | Active when ring exceeds view |
| `screen_shake_pct` | 100 | % | Player setting scaling screen shake (0 to 100; 0 under Reduce motion) | No |
| `camera_shake_max_L` | 0.28 | L | Hard cap on linear camera shake offset at 100% | No |
| `camera_shake_max_deg` | 1.2 | deg | Hard cap on rotational camera shake tilt at 100% | No |
| `camera_shake_decay_s` | 0.22 | s | Exponential decay time of camera shake | No |
| `flashing` | on | enum | Screen flash comfort (`on`, `reduced`, `off`; `reduced` under Reduce motion) | No |
| `reduce_motion` | auto | flag | Reads OS Reduce Motion on frame 1; disables shake, lead, swoops, squash-flip | No |
| `rider_hurt_radius_L` | 0.32 | L | Knight damage and enemy-touch circle (`STATED` in behaviours) | No |
| `rider_body_radius_L` | 0.36 | L | Knight wall, prop, and soft crowd collision circle | No |
| `mark_paint_outset_L` | 0.47 | L | Derived, `rider_hurt_radius_L` + `ClearancePad`: every floor mark that can hurt the rider is painted as the card's shape grown outward by this (LR333 point 3) | No |
| `shot_flight_height_L` | 0.38 | L | Height at which a shot in flight is drawn above its ground shadow (LR333 point 7) | No |
| `shot_shadow_w_share` | 1.0 | ratio | Width of a shot's ground shadow as a share of its collision disk (LR474 (8) point 1) | No |
| `shot_shadow_h_share` | 0.5 | ratio | Height of a shot's ground shadow as a share of its collision disk (LR474 (8) point 1) | No |
| `shot_shadow_alpha` | 0.45 | ratio | Strength of a shot's ground shadow, colour `#101112` (LR474 (8) point 1) | No |
| `shot_shadow_feather_L` | 0.02 | L | Soft edge of a shot's ground shadow (LR474 (8) point 1) | No |
| `shot_rim_dark_L` | 0.031 | L | Dark rim laid by code round a painted missile, never under 2 px; doubles to 0.062 L with `highlight_enemy_attacks` on (LR474 (8) point 2) | No |
| `shot_rim_bright_L` | 0.021 | L | Bright line laid by code just inside the dark rim (LR474 (8) point 2) | No |
| `shot_tail_len_L` | 0.45 | L | Length of the tail behind a missile (LR474 (8) point 3) | No |
| `shot_tail_alpha` | 0.60 | ratio | Strength of the tail at the missile, falling to nothing (LR474 (8) point 3) | No |
| `shot_fit_tolerance_L` | 0.04 | L | Every point of the lifted collision disk lies within this of a drawn pixel of the shot (LR474 (8) point 4) | No |
| `shot_body_max_len_L` | 0.50 | L | Longest painted missile (LR474 (8) point 4) | No |
| `shot_settle_L` | 0.50 | L | Travel within which a shot's height eases to the flight height (LR474 (8) point 5) | No |
| `shot_clear_radius_L` | 0.45 | L | Round a drawn missile the listed weapons draw at `effect_in_mark_alpha` (LR474 (8) point 7) | No |
| `pickup_reach_L` | 1.5 | L | Magnet pull radius for XP and gold (`STATED` in `BALANCE.md`) | No |
| `pickup_collect_radius_L` | 0.40 | L | Touch/absorb radius for pickups (`BALANCE-build.md` join) | No |
| `pickup_pull_speed_L_s` | 10.0 | L/s | Initial fly-in speed of magnetized pickups (ramps to 16.0 L/s) | No |
| `enemy_fodder_body_radius_L` | 0.20 | L | Fodder feet/separation/touch radius | No |
| `enemy_fodder_hurt_radius_L` | 0.24 | L | Fodder weapon hit radius | No |
| `enemy_light_body_radius_L` | 0.24 | L | Light feet/separation/touch radius (`STATED` base in behaviours) | No |
| `enemy_light_hurt_radius_L` | 0.28 | L | Light weapon hit radius | No |
| `enemy_medium_body_radius_L` | 0.24 | L | Medium feet/separation/touch radius | No |
| `enemy_medium_hurt_radius_L` | 0.30 | L | Medium weapon hit radius | No |
| `enemy_heavy_body_radius_L` | 0.34 | L | Heavy (1.4x) feet/separation/touch radius | No |
| `enemy_heavy_hurt_radius_L` | 0.40 | L | Heavy (1.4x) weapon hit radius | No |
| `enemy_elite_body_radius_L` | 0.43 | L | Elite (1.8x) feet/separation/touch radius | No |
| `enemy_elite_hurt_radius_L` | 0.50 | L | Elite (1.8x) weapon hit radius | No |
| `enemy_giant_body_radius_L` | 0.60 | L | Giant (2.5x) feet/separation/touch radius | No |
| `enemy_giant_hurt_radius_L` | 0.80 | L | Giant (2.5x) weapon hit radius and front-edge attack origin | No |
| `enemy_boss_body_radius_L` | 0.60 | L | Boss (2.5x) feet/separation/touch radius | No |
| `enemy_boss_hurt_radius_L` | 0.80 | L | Boss (2.5x) weapon hit radius, attack origin, and Wall Stun clip | No |
| `enemy_lord_body_radius_L` | 0.72 | L | Lord (3.0x) feet/separation/touch radius | No |
| `enemy_lord_hurt_radius_L` | 0.90 | L | Lord (3.0x) weapon hit radius | No |
| `boss_leading_edge_L` | 1.0 | L | Depth of travelling boss leading-edge hurt band (`STATED` in bosses) | No |
| `lord_moving_head_depth_L` | 0.7 | L | Depth, front to back, of a lord's moving front or head where its card gives none (`STATED` in lords, Targeting) | No |
| `enemy_sep_factor` | 0.90 | ratio | Soft enemy-to-enemy minimum spacing as share of `rA + rB` | No |
| `enemy_sep_push_L_s` | 3.0 | L/s | Max sideways separation speed between overlapping enemies | No |
| `rider_small_crowd_mult` | 0.92 | mult | Knight speed factor per simultaneous small-enemy overlap | No |
| `rider_small_crowd_floor` | 0.75 | mult | Lowest speed multiplier when pushing through small enemies | No |
| `rider_heavy_block_mult` | 0.55 | mult | Knight speed multiplier when sliding past Heavy or Elite flanks | No |
| `rider_hit_push_L` | 0.00 | L | Forced world displacement on rider hit (zero preserves safe routes) | No |
| `rider_hit_recoil_L` | 0.18 | L | Visual sprite flinch offset on rider hit | No |
| `rider_hit_recoil_s` | 0.12 | s | Duration of visual sprite flinch on rider hit | No |
| `steer_min_speed_ratio` | 0.25 | ratio | Minimum riding speed ratio just past analog dead zone | Touch and gamepad only |
| `steer_full_tilt` | 0.85 | ratio | Stick deflection share that reaches 100% riding speed | Touch and gamepad only |
| `steer_analog_curve` | 1.2 | exponent | Response curve exponent for analog precision near centre | Touch and gamepad only |
| `rider_accel_s` | 0.08 | s | Time to reach full riding speed from rest | No |
| `rider_stop_s` | 0.06 | s | Time to come to a stop after releasing input | No |
| `rider_turn_instant` | on | flag | Steering vector turns immediately on next fixed tick | No |
| `facing_flip_deadzone` | 0.15 | ratio | Horizontal input needed to flip 3/4 sprite left or right | No |
| `facing_flip_s` | 0.10 | s | Visual horizontal squash-flip time (0 under Reduce motion) | No |
| `touch_stick_mode` | floating | enum | Virtual stick placement (`floating` or `fixed`) | Phone and iPad only |
| `touch_stick_size` | medium | enum | Stick radius: `small` 9.6 mm, `medium` 12.0 mm, `large` 14.4 mm | Phone and iPad only |
| `touch_stick_deadzone` | 0.14 | ratio | Inner dead zone as share of touch stick radius | Phone and iPad only |
| `touch_stick_sensitivity` | 1.0 | mult | Scales touch drag needed to hit full speed (0.6 to 1.6) | Phone and iPad only |
| `touch_stick_zone_pct` | 40 | % | Lower screen share where floating touch stick may anchor | Phone and iPad only |
| `keyboard_socd_mode` | last_input | enum | Opposite-key resolution on keyboard (`last_input` wins) | Computer only |
| `key_remap_enabled` | on | flag | Mirrors `GAME-PLAN-settings.md` section 4 (`key_bindings`: 17 remappable keyboard actions; `Esc`, `Enter`, controller `A`/`B` fixed, `LR83`) | Computer only |
| `gamepad_deadzone` | 0.15 | ratio | Radial dead zone on left and right controller sticks | Gamepad only |
| `right_stick_facing` | off | flag | Optional right-stick aim for Facing weapons (off by default per D4) | Gamepad only |
| `gamepad_vibration` | on | flag | Enables controller rumble on hits, chests, and boss slams | Gamepad only |
| `gamepad_prompts` | auto | enum | Button icon family (`auto`, `xbox`, `playstation`, `nintendo`) | Gamepad only |
| `mouse_control_mode` | off | enum | Optional mouse mode (`off`, `steer`, `face`; one at a time per D4) | Computer only |
| `mouse_steer_deadzone_L` | 0.50 | L | Cursor distance from mount where mouse steering starts | Computer only |
| `mouse_steer_full_L` | 1.50 | L | Cursor distance from mount where mouse steering hits 100% | Computer only |
| `mouse_steer_hold_required` | off | flag | Whether mouse steering requires holding left mouse button | Computer only |
| `pause_on_focus_loss` | on | flag | Automatically pauses run on tab switch, app background, or stall | No |
| `card_input_delay_s` | 0.35 | s | Guard delay before level-up card buttons accept input (owned here under `LR91`; `BALANCE.md` mirrors, `GAME-PLAN-settings.md` points here) | No |
| `courtyard_size_L` | 36.0 | L | Clear interior width and height of Walled Courtyard levels (3, 6, 9) | No |
| `courtyard_pillar_count` | 8 | count | Pinned `Small solid` (`0.55 L`) pillar count on Walled Courtyard at `(+-7.5, +-7.5)` and `(+-12.5, +-12.5)` (`LR91`) | No |
| `bridge_width_L` | 22.0 | L | Clear interior width between walls on Bridge levels (5, 8; fits 9 L ring) | No |
| `escape_gate_width_L` | 2.0 | L | Width of NPC-only barred perimeter escape gates on Courtyard and Bridge (`LR71`) | No |
| `courtyard_escape_gate_count` | 4 | count | Authored NPC-only escape gates on Walled Courtyard (one per wall, `G1` to `G4`) | No |
| `bridge_escape_gate_spacing_L` | 24.0 | L | Spacing between NPC-only side-wall escape gates along Bridge (staggered 12 L top/bottom) | No |
| `prop_small_radius_L` | 0.55 | L | Solid collision radius for small props (pillars, banners, stumps) | No |
| `prop_medium_radius_L` | 1.00 | L | Solid collision radius for medium props (trees, boulders, shrines) | No |
| `prop_density_per_100L2` | 0.70 | count | Target solid props per 100 L^2 on Open Field (0.40 on Bridge) | No |
| `prop_min_gap_L` | 3.5 | L | Minimum clear riding gap between any two solid props or walls (`LR71`) | No |
| `prop_start_clear_L` | 5.0 | L | Solid-prop-free radius around player spawn | No |
| `spawn_ring_margin_L` | 0.75 | L | Min spawn distance past screen edge (owned here under `LR71`) | No |
| `arrival_grace_s` | 0.40 | s | Minimum on-screen time before a regular enemy may start a telegraphed attack (owned here under `LR91`) | No |
| `despawn_far_margin_L` | 4.00 | L | Distance past screen edge triggering far removal (owned here under `LR71`) | No |
| `despawn_far_delay_s` | 4.00 | s | Continuous time beyond `despawn_far_margin_L` before removal (`LR71`) | No |
| `sim_step_hz` | 60 | Hz | Fixed simulation clock rate (`1/60 s`; `LR86` integer ms rule `ceil(T_ms * 60 / 1000)`) | No |
| `sim_max_frame_dt_s` | 0.10 | s | Maximum frame delta fed to accumulator (caps at 6 ticks/frame) | No |
| `frame_cap` | 60 | fps | Player display frame rate cap (`30`, `60`, `120`, `unlimited`; mirrored from `GAME-PLAN-settings.md`) | No |

---

## Decision records

| Topic | Vampire Survivors | Survivor.io | Dusk Knight | Why |
|---|---|---|---|---|
| Screen zoom rule | Targets `16:10` aspect ratio on PC with pillarboxing ([PCGamingWiki](https://www.pcgamingwiki.com/wiki/Vampire_Survivors)); mobile scales portrait/landscape (`UNKNOWN` exact L count; [Patch 1.10](https://vampire.survivors.wiki/w/Updates/Patch_1.10:_Laborratory)) | Portrait only; close camera for readable crowds (`UNKNOWN` exact L count; [Tyrbo](https://www.tyrbo.ai/make-a-game-like-survivor-io)) | Equal visible area `view_area_L2 = 324 L^2` (clamped aspect `0.42` to `2.35`) | Keeps enemy density identical on all four shapes while giving upright phone `12.23 L` width and big `165x91 px` knight sprites |
| Boss ring framing | No fixed boss-ring camera zoom (bosses fight in open/stage camera; `STATED` at [Game Design Lab VS World](https://teemo.dev/game-design/vampire-survivors/systems/level-world-encounter-design/)) | Bounded boss box fits inside portrait width (`UNKNOWN` exact zoom rule) | `boss_camera_fit = on` up to `1.25x` on landscape/iPad; `1.00x` with edge markers on upright phone | Fits `6 L` boss ring completely on computer/iPad/sideways phone while keeping D4 large figures on upright phone |
| Camera centering and lead | Fixed player-centred camera ([Game Design Lab VS Controls](https://teemo.dev/game-design/vampire-survivors/systems/player-controls-and-interaction-model/)) | Camera centred near hero in portrait ([Tyrbo](https://www.tyrbo.ai/make-a-game-like-survivor-io)) | Slight vertical offset (`0.54` landscape, `0.47` upright phone) plus `0.25 s` velocity lead capped at `1.20 L` (disabled in boss fit / Reduce motion) | Clears the top HUD and upright phone thumb zone and grants `+1.0 L` forward sightline without starving rear warning |
| Body and hurt circles | Fixed circle player collision ([Game Design Lab VS Controls](https://teemo.dev/game-design/vampire-survivors/systems/player-controls-and-interaction-model/)); exact enemy radii `UNKNOWN` | `UNKNOWN` | Tiered body (`0.20` to `0.72 L`) and larger weapon hurt (`0.24` to `0.90 L`) circles; knight `0.32 L` hurt / `0.36 L` body (peer precedent: Brotato tiered circles at [Game Design Lab Brotato](https://teemo.dev/game-design/brotato/systems/world-arena-and-units-reference/)) | Keeps feet/corridor collision tight against `1.16 L` clear routes (LR458) while letting player weapons land generously on painted torsos |
| Rider hit knockback | No player position knockback on hit; brief invulnerability grace only (`UNKNOWN` exact frame count) | `UNKNOWN` | `0.00 L` forced world push plus `0.18 L` / `0.12 s` visual flinch; full steering kept | Prevents dense crowds from shoving the rider into a boss lane or breaking `ENEMIES-behaviours.md` no-knock guarantees |
| Steering speed and turn | Instant fixed speed with no accel curve on PC; virtual stick (`Legacy`/`Default`) on mobile ([Game Design Lab VS Controls](https://teemo.dev/game-design/vampire-survivors/systems/player-controls-and-interaction-model/); [VS Wiki Options](https://vampire.survivors.wiki/w/Options)) | One-thumb floating virtual joystick with adjustable sensitivity ([BulletHaven](https://bullethaven.com/mobile-reviews/survivor-io); [Tyrbo](https://www.tyrbo.ai/make-a-game-like-survivor-io)); analog speed scaling `UNKNOWN` | Analog speed scaling on touch/gamepad (`0.25` to `1.00` by `85%` tilt), normalized 8-way on keyboard, instant turning, `0.08 s` accel / `0.06 s` stop | Combines micro-dodge precision inside boss rings with zero drift and instant directional responsiveness |
| Map shapes | Mix of open wrapping maps, horizontal/vertical corridors, and small bounded boss arena ([Game Design Lab VS World](https://teemo.dev/game-design/vampire-survivors/systems/level-world-encounter-design/)) | Open city stages ([Tyrbo](https://www.tyrbo.ai/make-a-game-like-survivor-io)); exact corridor/square sizes `UNKNOWN` | Three shapes per `GAME-PLAN-systems.md` section 9: Open Field (endless), Walled Courtyard (`36.0 L` square), Bridge (`22.0 L` wide endless corridor) | Gives visual and tactical variety across every 10-level land while guaranteeing every boss and `9 L` Runner ring fits cleanly |
| Simulation clock | `60 FPS` and `120+ FPS` listed ([PCGamingWiki](https://www.pcgamingwiki.com/wiki/Vampire_Survivors)); exact fixed tick `UNKNOWN` | `UNKNOWN` | Fixed `60 Hz` (`1/60 s`) accumulator clamped at `0.10 s` with `LR86` integer-ms tick rule `ceil(T_ms * 60 / 1000)` and render interpolation ([Andre Leite Fixed Timestep](https://andreleite.com/posts/2025/game-loop/fixed-timestep-game-loop/)) | Never shortens any authored timing, keeps `0.05 s` steps exact (`3` ticks), and sets frame-rate independence plus swept collision as testable build goals |
