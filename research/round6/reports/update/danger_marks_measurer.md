# Round 6 danger marks and arena geometry

STATED. This implements the lead's recommendations in `Danger marks and cues` and the 16 L companion-plate step in `Attack strips` of the approved Round 5 decisions. This does not replace attack cards or change hit geometry, durations, the camera, enemy bodies, or palette settings.

## Plan and paint

- **PROPOSAL: Draw the perimeter inside the footprint.** `GAME-PLAN-settings.md`, §3 `Danger marks in colour`, owns the 6 px dark and 3 px pale edges at 96.4 px/L (2 and 1 pt; 0.0622 and 0.0311 L). Keep card examples such as the 0.22 L Bolt track, and never add paint over a safe wedge, stretch to the crop or make new collision.
- **PROPOSAL: Make position the timer.** In `ENEMIES-behaviours.md`, `Marks, sound and reserved attacks` and `What the warning tells the rider`, the fixed perimeter shows where and a pale advancing front shows when. This preserves LR17 Way A ticks or chevrons and Way B swept fill. A Cone, Bolt, Clamp or Fissure uses the same rule on its existing crescent, tip or seams. Reduce Motion can step through 0%, 50% and 90% then complete at the existing release, without flashing or changing time. No timed strike front on a neutral effect.
- **MEASURED: Match the card instead of the old paint.** Round 5 `FX8-2 - 1786x579.jpg` in front of the Pod looks about 0.21 L deep in the raster comparison; the card requires 0.62 L. `FX8-3 - 1786x579.jpg` under the mouth shows a narrow undersized line; the card specifies 1.90 × 0.65 L. In `FX8-4 - 1786x468.jpg` m3 loses about 60% of the extracted paint, chiefly stripes within the disk. The repaint keeps the stripes and fixed rim throughout actual damage and drains a separate arc, then removes the damage paint at cutoff. See the first-pass report's `What moves` and the new `FX8-4-cutoff-grey.jpg`.
- **PROPOSAL: Separate neutral meanings by silhouette.** In `FX9-3 - 1786x579.jpg`, preserve the four open elbows for Sand Ridges only; Briar Snags is the broken amber root circle after the parent attack, as in AT1-3. `FX9-4 - 1786x579.jpg` has several weak spawn arcs that fade nearly away at m3; use three broader separated arcs with a lip notch. Keep ally aura in separated segments with body pennants. In `FX10-2 - 1786x579.jpg` the fine strokes near the upper rim become five wide inward brackets with no continuous track or damage hatch. The wall can be solid and shaded only in its physical band; keep the picked intact FX10-1 m1 take 2 and never add a danger fill to the wall's inside.
- **PROPOSAL: Split the right-edge cues.** `FX9-6 - 1786x579.jpg` and `FX10-3 - 1786x579.jpg` have small wing and helm shapes against busy floor at the far right. Use a steady neutral silhouette and hollow arrow for source, or a separate filled chevron with progress for a permitted off-screen attack. LR83 keeps both on under Guide arrows; nothing permits off-screen regular attacks. The neutral plate is 72 × 54 px, inset 18 px from the HUD-safe line, and serves as the neutral glyph's dark edge. Use an exact-source wing or helm at build time, not the proxy shape in this proof.
- **PROPOSAL: Case against heavier paint.** Strong rims can cover texture, make a small effect feel bigger, or make a neutral band look urgent. Keep paint inside, leave gaps unpainted, and never give the harmless state the same countdown or filled chevron. Where both strokes cannot fit at the apex, report the coverage shortfall rather than widening the hit zone.

## Research opened in this task

- **STATED: Vampire Survivors.** The Ender is described as using highlighted red lines and different shot layouts as health drops; I could not verify a separate colour-independent progress front for that attack ([PCGamesN](https://www.pcgamesn.com/vampire-survivors/ender-boss), [Vampire Survivors Wiki](https://vampire.survivors.wiki/w/The_Ender)).
- **STATED: Survivor.io.** The Corpsehound's charge uses an aimed warning line, and the UFO boss stops before showing a red line and dashing along it. That stop and the locked direction give information beyond hue, but a keyed countdown independent of colour was not verified ([Chapter 20 guide](https://mturbogamer.com/2026/08/survivor-io-level-20-guide/), [Chapter 200 guide](https://mturbogamer.com/2026/08/survivor-io-chapter-200-guide/)).
- **STATED: Halls of Torment.** One boss raises its weapon and pauses before a cast; another uses warning circles before ground effects. Timing in the body and location on the ground can be separate ([TheGamer's Haunted Caverns guide](https://www.thegamer.com/halls-of-torment-haunted-caverns-level-guide/), [Gamepressure's Lord of Pain guide](https://www.gamepressure.com/newsroom/halls-of-torment-how-to-beat-lord-of-pain-first-final-boss-explai/zc5acc)).
- **STATED: Brotato.** The enemy design breakdown describes fixed-aim wind-ups and a pause before a dash. The separate X for an enemy's birth is a useful distinction from damaging motion ([Game Design Lab](https://teemo.dev/game-design/brotato/systems/enemy-behaviour-and-attacks/), [Brotato enemy and wave guide](https://gameplay.tips/guides/brotato-ultimate-guide-to-enemies-and-waves.html)).
- **STATED: Contrast and redundancy.** Xbox shows a white directional arrow with a black outline and gives 3:1 for large graphical elements and 4.5:1 for standard ones ([Xbox Accessibility Guideline 102](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102)). Both accessibility guides say colour should not be the only way to get essential information ([Xbox Accessibility Guideline 103](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103), [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/ensure-no-essential-information-is-conveyed-by-a-fixed-colour-alone/)). UNKNOWN: none of the four games' sources verified one uniform moving pale timing front. The proposal uses the existing LR17 language rather than attributing it to a competitor.

## Phone proof and reproducibility

- **MEASURED: Floor choice.** Read the central 60% by width and height of each clean historical floor, then take median linear sRGB luminance. LA1 to LA8: 0.23095, 0.06812, 0.08652, 0.38862, 0.39593, 0.08962, 0.12240, 0.36774. Thus LA2 is the darkest of these chosen crops, not a claim about all places on a live floor. Exact reference paths are in `floor-luminance.json`.
- **MEASURED: Screen test.** The script paints constructed footprints at 96.4 px/L on a 1179 × 2556 portrait image, before sending a central strip to the JPEG contact plates (393 logical pt wide per state). For every visible dark sample take the stronger contrast ratio against the local clean floor of that pixel and the nearest rendered pale paint within 12 px; an unpaired sample gets only the dark reading. Require p10 ≥3:1 in colour and luminance grey, ≥95% paired and zero outside ink. The small glyphs instead use the minimum actual face-to-plate ratio ≥4.5:1 in each mode. Colour and grey have separate JPGs; `contrast.csv` keeps every mark, state and floor.
- **MEASURED: Prototype result.** All 234 cases pass the edge or HUD check, with no out-of-mask paint at native size. The weakest floor outline is the FX9-4 spawn circle at 3.13:1 in grey; ground-pair availability is at least 99.91%. The weakest HUD result rounds to 8.88:1 in grey. The stored motion mask is nonempty in all danger samples, but a curved Bolt can have just 24 visible progress pixels before downsampling and the off-screen chevron just 13. These counts do not prove riders see or order those states.
- **MEASURED: Shape and cutoff tests.** `geometry-checks.json` counts separate components and nearest clear gap and compares masks. Clamp is 78 × 60 px and Fissure 184 × 64 px including the raster boundary; both within 1 px of their rounded card sizes. Sand Ridges yields four corners with a 12 px gap, spawn yields three arcs with a 13.21 px nearest gap, and reset yields five separate brackets. The FX8-4 step leaves the fixed stripe and rim masks identical while arc coverage is 760 → 380 → 78 → 0 fixture px, with all active masks empty on the first safe key.
- **MEASURED: Portable input check.** A 190 × 65 source mask at 1.90 L on LA2 produced two 1179 × 2556 images, p10 3.28 colour and 3.26 grey, 100% paired and no overflow. A 190 × 5 thin mask at the same width had no pale pair, p10 about 2.11 and exit 1. Both are synthetic controls, not shipped assets.
- **UNKNOWN: What this does not prove.** Ground and glyph contours are measured here; these plates are reconstructed drawings on the real clean floors, not exact collision masks, installed game textures or clips. A contrast pass is not a first-glance recognition result, and the proxy ring does not prove 3D wall rise or body and pickup layering. Crowd sorting, actual speed of recognition, player occlusion, accessibility palette performance in engine and portrait safe-area placement under real HUD all need play tests.

Run from any folder with the installed Pillow, NumPy and OpenCV:
```sh
python3 mark_paint.py proof --repo /path/to/tdr --out /path/to/marks
python3 mark_paint.py paint footprint.png floor.jpg --width-L 1.90 --out /path/to/one
python3 arena_mark_plates.py --repo /path/to/tdr --out /path/to/marks/arena
```

MEASURED. Worst ratios across the three floors and three states for each mark (p10 for floor, minimum face-to-plate for HUD). Ratios report different contrast checks and are not a score for timing or recognition.

| Mark | Colour | Grey | Cases passing |
|---|---:|---:|---:|
| FX6-1 | 3.27 | 3.26 | 9/9 |
| FX6-2 | 3.35 | 3.34 | 9/9 |
| FX6-3 | 3.35 | 3.34 | 9/9 |
| FX6-4 | 3.29 | 3.29 | 9/9 |
| FX6-5 | 3.29 | 3.29 | 9/9 |
| FX6-6 | 3.60 | 3.61 | 9/9 |
| FX6-7 | 3.60 | 3.61 | 9/9 |
| FX6-8 | 3.33 | 3.34 | 9/9 |
| FX6-9 | 3.33 | 3.34 | 9/9 |
| FX8-1 | 3.23 | 3.24 | 9/9 |
| FX8-2 | 3.27 | 3.26 | 9/9 |
| FX8-3 | 3.28 | 3.29 | 9/9 |
| FX8-4 | 3.39 | 3.39 | 9/9 |
| FX8-5 | 3.31 | 3.31 | 9/9 |
| FX8-6 | 3.50 | 3.50 | 9/9 |
| FX9-1 | 3.17 | 3.18 | 9/9 |
| FX9-2 | 3.16 | 3.18 | 9/9 |
| FX9-3 | 3.21 | 3.20 | 9/9 |
| FX9-4 | 3.14 | 3.13 | 9/9 |
| FX9-5 | 3.17 | 3.18 | 9/9 |
| FX9-6 (HUD) | 12.91 | 12.93 | 9/9 |
| FX10-1 | 3.18 | 3.18 | 9/9 |
| FX10-2 | 3.16 | 3.15 | 9/9 |
| FX10-3 (HUD) | 12.91 | 12.93 | 9/9 |
| FX9-3 Briar Snags | 3.28 | 3.28 | 9/9 |
| FX9-6 attack entry (HUD) | 8.89 | 8.88 | 9/9 |

## Arena geometry and handoff

- **PROPOSAL: Keep body poses separate.** The code draws companion plates for AT57-1; AT61-1/-3; AT62-1/-2/-3; AT63-1; AT67-1/-2/-3/-4; AT68-1/-2/-3; AT69-1. AT61-2 fits its local close view. AT63-2/-3 and AT69-2/-3 are phase changes with no danger mark in `SHEETS-PLAN.md`; no attack geometry is invented there.
- **MEASURED: Correct the footprint, not the pose.** In AT61-3 m3 only a right crescent lights, while A3 gives two full inward rings. AT63-1 m1-m3 show stubby arrows; A7's full funnels start at the 8 L rim. AT68-2 jumps from small first sectors under the lord to a second beat without showing the fully harmless handover; R6 fixes the origin to floor inlay, a 1.5 L refuge and a handover of at least 2 s. A5 → A4 and R8 → R7 show carry-over only under that named follow-up on their own plan cards. AT63-1 body rework and AT62-2 cape correction are separate from these overlay entries.
- **MEASURED: Fixed scale.** 15 plates with a nominal 1542.4 px diameter at 96.4 px/L, 1544 px inclusive raster diameter in every mask, and 1179 px portrait guide. The code clips at the circular mask and checks rim raster width. Layouts are examples of the card dimensions, not validated longest rider routes or permission to short-cut LR29. `arena-geometry.json` lists timings, layer counts, rim measurements and overlap for every plate.
- **PROPOSAL: Case against companion plates.** Combined footprints can falsely look simultaneous if pasted back over each close pose. Keep the beat labels, read the card sequence and retain the portrait crop line; prove release, travel and the actual rider route in motion rather than inferring them from this overview.
- **STATED: Handoff scope.** 41 by-code entries and no generator requests; 5 rulings and 4 gap dispositions. Only the two owned plan sections and the existing Reduce Motion row are patched. No setting key, text key, or catalogue row was added or changed.
