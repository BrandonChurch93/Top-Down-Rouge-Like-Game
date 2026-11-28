# Picture checks for Brandon's Nov 28 review (round 3 drafts)

Labels: MEASURED = I measured or looked myself (method given). STATED = a file says it (file named). UNKNOWN = not found out.
All measurements use the clean originals in `references/drafts/round-3/clean/` unless said otherwise. Python with Pillow, numpy, OpenCV and scikit-image; no picture was generated.

Sheets made (written by the picture checker, an agent working for Project Planner, on Nov 28, 2026):

- `Top-Down Roguelike - Interface kit check - 1900x2300.jpg`, beside this file (a JPEG copy of the checker's PNG)
- `Top-Down Roguelike - Base and evolved icon pairs - 1220x2154.jpg`, beside this file (a JPEG copy of the checker's PNG)
- `Top-Down Roguelike - App icon small-size check - 2068x10052.png`: 14.5 MB, kept out of the repo for its size; Project Planner sends it on request. The shorter sheet beside this file, `Top-Down Roguelike - App icon at phone sizes - 1520x1500.png`, was made by Project Planner from the same two clean icons.

---

## Check 1. App icon at small sizes

Crop: none needed. The clean UI9 files are 1254 x 1254 and the painting runs edge to edge; only the four corners are flat grey (STATED: README.md, "the flat grey in the four corners is outside the icon"; MEASURED: corner pixel (5,5) is grey #797672, top-centre pixel is dark). I scaled the whole square with Lanczos and applied my own rounded-square mask (radius 22.5 % of the edge, drawn at 4x and reduced), which hides the grey corners.

Subject share and contrast. MEASURED: subject masks made with OpenCV GrabCut seeded by colour rules (UI9-2 subject = knight + horse, the sun and sky as background; UI9-4 subject = helm + plume + cloak + pauldron, the blue-black field as background), checked by eye. Numbers inside the rounded mask. "Lum ratio" = WCAG-style ratio of mean relative luminance subject vs background; "dLab" = distance between mean Lab colours; "edge" = mean Sobel strength of L* on the subject outline.

| Icon | Size | Subject share of icon | Lum ratio subject/background | dLab | Edge strength | Subject box (px) |
|---|---|---|---|---|---|---|
| UI9-2 | 1024 | 30 % | 1.72 | 26 | 172 | 1001 x 640 |
| UI9-2 | 60 | 31 % | 1.60 | 14 | 137 | 53 x 37 |
| UI9-2 | 40 | 31 % | 1.54 | 11 | 124 | 35 x 25 |
| UI9-4 | 1024 | 54 % | 3.09 | 81 | 127 | 893 x 1004 |
| UI9-4 | 60 | 54 % | 2.69 | 76 | 107 | 51 x 58 |
| UI9-4 | 40 | 55 % | 2.48 | 73 | 102 | 35 x 40 |
| UI9-1 | 60 / 40 | about 24 % (mask misses part of the cloak, so low) | 3.5 / 3.4 | 95 / 91 | 132 / 111 | |
| UI9-3 | 60 / 40 | about 13 % (lance only; banner merges with red field) | 4.3 / 4.2 | 110 / 108 | 117 / 117 | |

Part sizes. MEASURED by eye on a 536 px preview, scaled to the target size:

| Part | UI9-2 at 60 / 40 px | UI9-4 at 60 / 40 px |
|---|---|---|
| Helmet | about 5 / 3 px wide | about 29 / 19 px wide |
| Lance shaft | under 1 px thick at both | (not in icon) |
| Plume | about 13 x 4 / 9 x 3 px | about 24 x 22 / 16 x 15 px |
| Horse | about 37 / 25 px long | (not in icon) |

What survives (MEASURED, looking at the 4x nearest-neighbour block of the sheet, light and dark):

- UI9-2 at 60 px: the gold disc, the dark horse shape and a red smear for cloak and pennant read. The rider is a few grey pixels; the helmet, plume and lance cannot be told apart. At 40 px it reads as "something dark running across a sunset"; the lance is gone, the knight is a blob. No letters in either icon.
- UI9-4 at 60 px: helmet with its visor slit and gold trim, the red plume and the red shoulder with the gold sun all read. At 40 px the helmet silhouette, plume and gold sun still read; the visor holes are lost.
- The dark field of UI9-4 merges with a dark home screen (edge only from the cloak and plume); on light ground it is a clean dark tile. UI9-2 keeps a bright tile on both.

Answer: UI9-4 holds up better small (subject 54 % of the icon vs 31 %, subject/background luminance ratio 2.5 vs 1.5 at 40 px, colour distance 73 vs 11). UI9-2's knight is a dark shape on a dark-orange sunset of similar brightness, and the knight is a small part of a wide horse-and-rider shape. Single fix for UI9-2: crop in to about the front half (helm, plume, lance tip and horse head) so the knight fills over half the icon, and lift the rider's steel and plume against the sun (or darken the sky behind him) so the subject is clearly darker or lighter than what is behind it. A second option is to keep UI9-2 for large uses (store page, splash) and use UI9-4 for the small sizes.

---

## Check 2. Interface kit (UI1-1 Kit 1 vs UI1-2 Kit 2)

Colours. MEASURED: median of sampled boxes on the clean files (panel = inside of the large ROUGELITE panel, border = left frame strip, accent = Begin Run button for Kit 1, the wax seal for Kit 2).

| | Kit 1 dark iron + warm gold | Kit 2 weathered slate + crimson seals |
|---|---|---|
| Panel | #251F1B | #342F2E |
| Border | #3F3837 | #484341 |
| Accent | gold #CE821D | crimson seal #761D1B (red button #591313) |
| Heading text | gold #FADF91 | cream #F8E5C5 |
| Body text | cream #FBF2E3 | cream #FCF1D9 |
| Strongly red pixels (hue under 12 or over 345, saturation over 0.5) | 1.44 % (health bar and lance pennant only) | 3.86 % (health bar, pennant, seals, button) |

Text contrast (WCAG formula). MEASURED: text colour = brightest 8 % of pixels in a box round the words (darkest 8 % for dark text), background = median of the dimmer pixels. This takes the cores of the letters, so it is a best case.

| Sample | Kit 1 | Kit 2 |
|---|---|---|
| Choose your fate | 14.7 : 1 | 12.4 : 1 |
| Begin Run (on its button) | 9.7 : 1 (dark on gold) | 12.3 : 1 (cream on red) |
| Armoury | 11.3 : 1 | 11.9 : 1 |
| ROUGELITE | 13.6 : 1 | 11.9 : 1 |
| Damage +15% (card) | 12.1 : 1 | 10.6 : 1 (dark on parchment) |
| Crit +8% | 14.6 : 1 | 13.1 : 1 |
| 1,284 | 15.4 : 1 | 13.2 : 1 |

Both kits pass 4.5 : 1 everywhere on their own panels.

Colour distance to the game's reds. MEASURED: knight crimson = median of strongly red pixels on KN1 clean = #A01316. Danger mark colour = median of the mark pixels on FX3-1 to FX3-5 take 2, cut to each mark's own area = #CD2449. CIEDE2000 (under about 10 = looks like the same colour family; over 30 = clearly different).

| Accent | vs knight crimson #A01316 | vs danger mark #CD2449 |
|---|---|---|
| Kit 1 gold #CE821D | 35.8 | 37.2 |
| Kit 2 seal #761D1B | 8.6 | 18.6 |
| Kit 2 red button #591313 | 14.6 | 23.9 |
| (for scale) knight vs danger mark | 14.0 | |

Over the ground. MEASURED: cut the "Blackwood Weald / Ride into darkness" panel from each kit (board background removed by flood fill), pasted it over the centre crop of LA1 to LA6 clean, and compared the panel's outer 4 px rim with the 4 px of ground just outside it.

| Ground | Ground luminance | Kit 1 edge contrast | Kit 1 dE00 | Kit 2 edge contrast | Kit 2 dE00 |
|---|---|---|---|---|---|
| LA1 | 0.23 | 2.3 : 1 | 29 | 2.6 : 1 | 33 |
| LA2 | 0.08 | 1.0 : 1 | 12 | 1.1 : 1 | 9 |
| LA3 | 0.10 | 1.1 : 1 | 7 | 1.2 : 1 | 10 |
| LA4 | 0.39 | 3.5 : 1 | 39 | 4.1 : 1 | 44 |
| LA5 | 0.37 | 3.8 : 1 | 42 | 4.4 : 1 | 45 |
| LA6 | 0.10 | 1.2 : 1 | 5 | 1.3 : 1 | 6 |

By eye on the sheet (MEASURED, looking): on the bright grounds (LA1, LA4, LA5) both panels stand out clearly, Kit 2's darker stone rim a little more. On the dark grounds (LA2, LA3, LA6) both outer rims melt into the ground; Kit 1 keeps its shape because of the bright gold inner line (gold #CE821D against those grounds is about 2.4 to 2.6 : 1, hand-worked from the sampled hex), while Kit 2's grey frame nearly disappears on the grey LA2 ground and its red seal is the main thing that stands out.

Answer:

- Kit 1 keeps red for the knight and the danger marks: its accent is gold, 36 to 37 away from both reds, and its only red is the health bar and the lance pennant. Kit 2's seal is 8.6 from the knight's crimson, closer than the knight is to the danger mark (14.0), so on screen it would be a third strong red.
- Over bright ground Kit 2's darker rim measures a little better (4.1 to 4.4 : 1 vs 3.5 to 3.8 : 1). Both are fine there. Over dark ground Kit 1 reads better because of its gold inner line.
- Everything else Brandon liked was drawn in Kit 1 (STATED: README.md, "UI2 to UI8 were drawn in Kit 1... If Brandon picks Kit 2 or Kit 3, UI2 to UI8 are redrawn in it").
- My pick for the game's look: Kit 1. If he likes Kit 2's slate texture, a good mix is Kit 1 with Kit 2's chipped slate panel texture and gold (not crimson) seals.

---

## Check 3. Base and evolved weapon icons

Files: WE1 to WE5 Icons; WE-EV1, WE-EV2 take 2, WE-EV3 take 2, WE-EV4, WE-EV5 take 2 Icons; WE-FU1 Icons; WE-FU2 Icons take 2. The WE-EV2 take 2 icon file is byte-identical to take 1 (MEASURED, `cmp`), as README.md states (icon rows carried over). Pairing (STATED: SHEETS-PLAN.md section 4, same order base to evolved; fusion parents STATED in prompts/WE-FU1_t1.txt and WE-FU2_t1.txt).

Method (MEASURED): each icon cut from its transparent sheet by its alpha, trimmed, scaled to fit 256 px. Outline overlap = intersection over union of the two alpha shapes (1 = same outline). Colour distance = Bhattacharyya distance of hue/saturation/brightness histograms (0 = same colours). Change score = half of (1 minus overlap) plus half of colour distance; 0 means identical. "Glow" = share of icon pixels both very saturated and very bright.

Ranked from least changed to most changed:

| Rank | Base -> evolved | Change | Outline overlap | Colour distance | Size | Glow base -> evolved |
|---|---|---|---|---|---|---|
| 1 | Pyre Nova -> Pyre of Kings | 0.23 | 0.68 | 0.14 | x1.14 | 0.56 -> 0.68 |
| 2 | Greatsword -> Crimson Oath | 0.25 | 0.77 | 0.28 | x0.82 | 0.00 -> 0.01 |
| 3 | Fireball -> Hellfire Barrage | 0.28 | 0.60 | 0.16 | x0.88 | 0.58 -> 0.59 |
| 4 | Cinder Hatchets -> Wildfire Volley | 0.29 | 0.72 | 0.29 | x0.91 | 0.12 -> 0.17 |
| 5 | Iron Bulwark -> Aegis of the Last Keep | 0.29 | 0.75 | 0.32 | x1.02 | 0.07 -> 0.01 |
| 6 | Thunder Bell -> Doom Bell | 0.30 | 0.87 | 0.46 | x1.10 | 0.02 -> 0.01 |
| 7 | Saint's Ray -> Eye of Dawn | 0.30 | 0.61 | 0.21 | x1.28 | 0.15 -> 0.21 |
| 8 | Frost Horn -> Horn of the Long Winter | 0.30 | 0.68 | 0.29 | x0.92 | 0.14 -> 0.04 |
| 9 | Censer -> Thurible of Judgement | 0.32 | 0.66 | 0.30 | x1.23 | 0.08 -> 0.14 |
| 10 | Iron Snares -> Maw of the Pit | 0.40 | 0.51 | 0.32 | x0.98 | 0.00 -> 0.01 |
| 11 | Plague Mire -> Drowned Fen | 0.44 | 0.46 | 0.34 | x1.30 | 0.03 -> 0.09 |
| 12 | Storm Falcons -> Storm Eagles | 0.45 | 0.55 | 0.44 | x1.22 | 0.01 -> 0.01 |
| 13 | Rime Glaive -> Winter's Crescent | 0.46 | 0.48 | 0.39 | x1.16 | 0.03 -> 0.01 |
| 14 | Knight's Lance -> Sunderlance | 0.48 | 0.39 | 0.34 | x0.73 | 0.03 -> 0.06 |
| 15 | Blight Curse -> Pestilence | 0.51 | 0.40 | 0.42 | x1.04 | 0.04 -> 0.03 |
| 16 | Spiked Flail -> Morning Star of Ruin | 0.60 | 0.17 | 0.38 | x1.00 | 0.00 -> 0.00 |
| 17 | Rune Stones -> Wyrd Stones | 0.70 | 0.47 | 0.86 | x0.91 | 0.04 -> 0.05 |
| 18 | Longbow -> Bow of the Long Winter | 0.74 | 0.17 | 0.64 | x1.36 | 0.06 -> 0.05 |

Thin, long objects (flail, bow, lance) get low outline overlap from small pose changes, so their scores overstate the change a little. MEASURED by eye on the sheet.

Fusions (change vs each parent; low = looks like that parent):

| Fusion | vs parent A | vs parent B | By eye |
|---|---|---|---|
| Unbroken Charge (Lance + Iron Bulwark) | 0.65 | 0.30 | reads as the shield with a lance laid on it; both parents show |
| Stormward Snares (Thunder Bell + Iron Snares) | 0.54 | 0.35 | the snare with a tiny bell; the bell parent is hard to see |
| Frostfire Maelstrom (Pyre Nova + Frost Horn) | 0.77 | 0.50 | horn with a gold ring; both read |
| The Wild Hunt (Storm Falcons + Longbow) | 0.78 | 0.62 | a plain bow; the falcon carving is too small to read |
| Cathedral of Dawn (Censer + Saint's Ray) | 0.32 | 0.51 | a censer with spokes; looks like a second Censer |
| Comet Flail (Spiked Flail + Fireball) | 0.67 | 0.57 | burning flail; both read |

Barely changed, by number and by eye:

- Greatsword -> Crimson Oath (0.25): same outline and same steel. Only a gold guard and red grip are added, and it is drawn smaller. No glow at all (0.8 % of pixels), no new shape. This is the one Brandon named.
- Pyre Nova -> Pyre of Kings (0.23): the same fire ring, a bit bigger and brighter.
- Fireball -> Hellfire Barrage (0.28): the same comet, stretched, with three small balls added.
- Cinder Hatchets -> Wildfire Volley (0.29): the same axe, a bit more orange.
- Iron Bulwark -> Aegis (0.29): the same shield shape with a new emblem; less glow than the base.
- Thunder Bell -> Doom Bell (0.30): the same bell outline (overlap 0.87), now darker with thin cracks.
- Frost Horn -> Horn of the Long Winter (0.30): the same horn, with less ice glow than the base.
- Censer -> Thurible (0.32) and the fusion Cathedral of Dawn: three near-twins of one censer.

What is missing in the weak ones: the same outline and pose, the same colours, no glow or energy (most evolved icons have no more glow than their base, and some have less), no new parts (second blade, wings, crown, chains), and the same plain frame with no evolved-tier mark. Clear wins already: Rune -> Wyrd Stones (new colour), Longbow -> Bow of the Long Winter (new ice limbs), Spiked Flail -> Morning Star of Ruin (two heads), Plague Mire -> Drowned Fen (new shape).

---

## Check 4. Effects (FX1 and FX2, take 2)

What each shows (STATED: prompts/FX*_t2.txt "THE MOMENT"; confirmed by eye):

| Tile | Shows | Painted effect cover of frame (rough) | Effect brightness / saturation (ground about V 0.57 S 0.69) | Luminance ratio vs ground | Layers seen |
|---|---|---|---|---|---|
| FX1-1 | Steel: greatsword crescent on 3 boar raiders | 0.2 % (crescent is thin grey) | V 0.68 S 0.77 | 1.1 | crescent, 3 tiny sparks |
| FX1-2 | Steel death, blood off | 0.3 % | V 0.62 S 0.66 | 1.0 | a few sparks, faint dust |
| FX1-3 | Fire: lobbed coal bursts into 4 tongues | 0.9 % | V 0.79 S 0.84 | 1.2 | core, tongues, embers |
| FX1-4 | Fire death: hound burning, ash heap | 0.2 % | V 0.80 S 0.74 | 1.4 | one flame tongue, embers |
| FX1-5 | Frost: horn cone of 3 wind ribs | 0.9 % | V 0.70 S 0.42 | 1.7 | ribs, ice facets |
| FX1-6 | Frost death: 2 men in ice shells | 1.4 % | V 0.79 S 0.33 | 2.0 | shells, shards |
| FX2-1 | Storm: 4 forks from the bell | 0.8 % | V 0.75 S 0.44 | 1.4 | bolts, small sparks |
| FX2-2 | Storm death: arcs, scorch outline | 0.4 % | V 0.66 S 0.52 | 1.2 | arcs, outline, thin smoke |
| FX2-3 | Holy: one thin ray through 3 men | 0.2 % (under-counted; ray is very thin) | V 0.63 S 0.72 | 1.1 | ray, tiny bursts |
| FX2-4 | Holy death: cracks, halo, motes | 0.5 % | V 0.56 S 0.74 | 1.3 | halo, motes |
| FX2-5 | Blight: thorn chain between 4 foes | 0.3 % | V 0.54 S 0.71 | 1.2 | thin chain, drips |
| FX2-6 | Blight death: mist, stain | 0.1 % | V 0.81 S 0.69 | 1.5 | stain, faint mist |

Method (MEASURED, rough): an effect pixel is one whose colour is rare in the ground (colour bins taken from the outer band of all 18 FX tiles) and that is saturated or bright, with the knight's crimson removed; then checked on a mask preview. Holy and Blight are under-counted because their colours are close to the ground and to the raiders' armour.

Compared with the weapon in-play pictures he liked (MEASURED, same rule on the cut-out vignettes, counting effect pixels per pixel of the knight's crimson cloth, so knight size cancels out):

- FX attack tiles: 0.2x to 1.3x (Steel 0.2x, Holy 0.3x, Blight 0.7x, Storm 1.1x, Fire 1.2x, Frost 1.3x).
- WE-EV1 to WE-EV5 and WE-FU1 and WE-FU2 vignettes: about 3x to 23x (most 4x to 9x).
- So the effects in the in-play weapon pictures are about 5 to 20 times larger, compared with the knight, than in the FX tiles.

Why the FX tiles read as weak:

1. They were asked to be small (STATED: every FX attack prompt ends "Keep the effect crisp, small and local... nothing fills the picture with glow, smoke or flame", and several ask to "leave air", "no pool", "fade within a second").
2. They cover under 1.5 % of the frame; the knight is a fifth of the picture's height, and the effect is often no bigger than one foe.
3. No brightness lift: effect pixels are only 1.0 to 2.0 times the ground's luminance, and the ground is itself bright and saturated (sunlit green and gold), so the effects do not pop.
4. Few layers: mostly one shape plus a few sparks. No bright core flash, no ground mark (scorch, frost patch, crater) on attacks, no debris, no light thrown on the ground or the foes.
5. Thin lines: crescent, ray, chain and bolts are a few pixels thick and break up at game size.
6. Death beats are quiet by design (no blood), and nothing replaces the missing impact (no flash, pop, or burst of motes at the moment of death).

---

## Check 5. Danger marks (FX3, take 2)

Method (MEASURED): mark pixels = magenta-crimson hue 305 to 350, saturation over 0.35, cut to each mark's own area (purple flowers otherwise get in); line thickness = twice the median distance-to-edge along the line's centre; knight reference height = height of his crimson cloth, plume and horse cloth on FX3-1 and FX3-3 (226 to 234 px, use 230 px). Fill = share of tinted pixels inside the shape and inside vs outside brightness.

| Tile | Mark (STATED: prompt; confirmed by eye) | Made of now | Colour | Line thickness | Inner fill? | Arrow / motion? |
|---|---|---|---|---|---|---|
| FX3-1 | Enemy bolt in flight | small pointed outline with pale sliver and broken tail, 125 x 32 px; separate shadow | #D22449 | about 2 px (under 1 % of knight) | no | no |
| FX3-2 | Charge line | two straight rails with pale inner edge, square glowing cap at the end | #E1274F | about 3 px (about 1 %) | no (tint inside 1 to 7 %, ground shows) | no; the prompt banned an arrowhead |
| FX3-3 | Airdrop ring | thick crimson ring with cream inner keyline and 4 inward ticks, 348 x 222 px | #BC0A49 | about 9 px (about 4 %) | no (inside tint 0.3 %, inside brightness same as outside) | no |
| FX3-4 | Stampede arrow | big hollow arrow outline, pale inner keyline, notched tail, soft pink outer glow | #B6073D | about 7 px (about 3 %) | no (2 %) | static arrow shape, no movement |
| FX3-5 | Boss shockwave | wide ring with sharp outer rim, pale inner line, second broken rim inside, crackle at the impact | #CD2952 | about 6 px (about 2.5 %) | no (3 %) | rings imply outward motion; no sweep |
| FX3-6 | Hit flash and hoof dust | white flash and tan dust; no danger colour by design | n/a | n/a | n/a | n/a |

All five marks are outline only, with no fill. The colour family is consistent (median #CD2449) but sits only CIEDE2000 14 from the knight's crimson #A01316 (Check 2).

Keep:

- The one reserved magenta-crimson colour for every enemy threat, never used by player effects.
- The pale cream inner keyline: it is what makes the marks pop on grass and dirt.
- The ring's four inward ticks (a clear "lands here" target).
- The shockwave's second broken inner rim (already hints at motion).
- The bolt's separate ground shadow, and the hollow centres that keep feet and gems visible.

To add (Brandon's ask):

- A dark outer border (near-black crimson) outside the current line. This also separates the marks from the knight's cloak.
- A light, semi-transparent magenta fill inside, about 20 to 35 % opacity, so the ground still shows.
- Charge line and stampede: a chevron or arrow that travels along the lane.
- Airdrop ring and shockwave: a fill that sweeps round like a clock hand, or grows from the centre, to show the time left.
- Thicker lines for the bolt and charge rails (now 2 to 3 px, under 1.5 % of the knight's height), so they match the ring (about 4 %).
