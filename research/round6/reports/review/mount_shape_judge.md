# Decision 1: Ninth mount, 29 Nov 2026 MT

## Verdict

- **PROPOSAL: Keep MO15-1 White Hart as the ninth-mount recommendation**, subject to Brandon's pick. The antler crown and the slim lower profile are the safest silhouette addition; check the pale body and antlers on LA4's sand before final sprite approval.
- **PROPOSAL: Keep MO15-4 Thorn Beetle as first alternate.** If the deer is out, choose the beetle, then make its pincer edges and feet read on LA3 and LA6 without a magical glow.
- **PROPOSAL: Rank the rest MO15-6 Gloam Fox, MO15-2 Moon Hare, MO15-3 Glade Strider, MO15-5 Dusk Unicorn (published take 2).** White Hart first is high confidence for these stills. The middle is moderate to low confidence: I favored a robust, visible species cue and worst-case shape separation before palette; Fox leads on palette alone.
- **PROPOSAL: Do not send the Unicorn back for the exact same horn fault.** Take 2 fixed the near-horizontal horn; it still comes closest to the Destrier in contour. If selected anyway, redraw the equine outline before another contrast pass.

## Evidence

**STATED.** `tdr/game-plan/LEAD-RULINGS.md`, LR72, asks each ninth-mount candidate to read apart from all eight picked mounts as a dark game-size shape and leave room to show mutations on the feet, head, hide and back. `tdr/references/drafts/round-5/README.md`, `Working picks from the round state` and `MO15,` sets Recommended at 96.4 px/L on an upright phone and 80 px/L on computer. These are reference drawings, not approved game sprites.

### Cut-outs and the actual pictures

**MEASURED.** Read all six published tiles, both by-code plates for each, the seven Round 3 JPG sheets and the Round 4 Drake tile. Used clean alpha, not a luminance cut, from the matching clean art; the absent Round 4 and 5 working-tree clean folders were read directly from Git HEAD without modifying the clone. Pillow opens RGBA; OpenCV takes the largest connected alpha component at 128/255 and retains antialiasing within 3 source pixels. This strips neither palest fur nor dark hooves. The mask contact shows all 14 pairs, including the rider, lance, plume and cape. Bounding boxes and source sizes are in `results.txt`.

**MEASURED.** Round 5 filenames use the prefix `Rouge lite Game - Round 5 `. The clean originals are under `references/drafts/round-5/clean/` at HEAD; the tile JPGs and plate JPGs are in the draft directory. For each of the six codes I opened `<code> Game Size - 1050x674.jpg` and `<code> Silhouette Check - 900x730.jpg`; the former is the credited LA7 computer view.

| Code | Tile filename after prefix | Full mask source after prefix | What survives at 91 px |
|---|---|---|---|
| MO15-1 White Hart | `MO15-1 - 1230x901.jpg` | `MO15-1 - Clean - 1515x1038.webp` | **MEASURED:** A branching crown above the lance plus open gaps around the slender legs; tips are fine, but read as more than a spike. The head and white chest stand out on LA7. |
| MO15-2 Moon Hare | `MO15-2 - 1230x901.jpg` | `MO15-2 - Clean - 1515x1038.webp` | **MEASURED:** Two tall ears above the lance, rounded haunch and long hind feet. The overall mass still overlaps the War Wolf in the box-centred comparison. |
| MO15-3 Glade Strider | `MO15-3 - 1230x901.jpg` | `MO15-3 - Clean - 1515x1038.webp` | **MEASURED:** High hooked head and two splayed running feet, not wings out. Cape and body dominate; on LA3 the thin legs are harder to find than the pose suggests. |
| MO15-4 Thorn Beetle | `MO15-4 - 1230x878.jpg` | `MO15-4 - Clean - 1536x1024.webp` | **MEASURED:** Pincers enclose a large empty space well below the lance; the clustered jointed legs remain visible on light floors. The black-brown shell merges locally with mire and ash. |
| MO15-5 Dusk Unicorn | `MO15-5 - 1230x901.jpg` | `MO15-5 take 2 - Clean - 1515x1038.webp` | **MEASURED:** One steep horn above the lance and a curved, tufted tail now read in a still. The main body remains equine and the contour comparison favors Destrier as its nearest neighbour. |
| MO15-6 Gloam Fox | `MO15-6 - 1230x901.jpg` | `MO15-6 - Clean - 1515x1038.webp` | **MEASURED:** Large white-tipped tail and pointed ears are the clearest coloured changes. The cape merges with the tail region in dark fill, leaving a wolf-like body. |

**STATED.** `tdr/references/SHEETS-PLAN.md` §9 `His picks,` `tdr/game-plan/GAME-PLAN-catalogue.md` mount catalogue and the printed Round 5 silhouette cell labels identify the exact revisions. The Round 3 whole sheets print the sheet code, not an individual code over every picture. I checked each species/revision against the printed individual code on the Round 5 comparisons, rather than inferring the revision from an animal name.

| Pick | Labelled whole sheet or tile opened | Exact source crop (x0,y0,x1,y1, exclusive end) |
|---|---|---|
| MO1-1 Destrier | `Rouge lite Game - Round 3 MO1 - 1672x941.jpg` | **MEASURED:** Top left, (12,10,570,450); nonzero main-mask bounds (41,27,553,426) on matching clean PNG. |
| MO7-1 Giant Boar | `Rouge lite Game - Round 3 MO7 - 1672x941.jpg` | **MEASURED:** Left, (10,210,555,720); bounds (14,242,534,647). |
| MO4-1 War Wolf | `Rouge lite Game - Round 3 MO4 - 1672x941.jpg` | **MEASURED:** Left, (10,210,553,720); bounds (33,273,544,629). |
| MO2-2 Aurochs | `Rouge lite Game - Round 3 MO2 - 1672x941.jpg` | **MEASURED:** Top centre, (560,10,1135,440); bounds (590,27,1120,428). |
| MO9-3 Sabre Cat | `Rouge lite Game - Round 3 MO9 - 1672x941.jpg` | **MEASURED:** Right spotted cat, (1110,210,1671,720); bounds (1169,259,1661,657). |
| MO5-3 War Bear ivory | `Rouge lite Game - Round 3 MO5 - 1672x941.jpg` | **MEASURED:** Right ivory bear, (1110,210,1671,720); bounds (1130,244,1635,679). |
| MO14-2 Wingless Drake ember red | `Rouge lite Game - Round 4 MO14-2 - 1421x1070.jpg` | **MEASURED:** Full clean `Rouge lite Game - Round 4 MO14-2 - Clean - 1448x1086.png`; bounds (89,85,1356,1001). |
| MO12-3 Gryphon pale grey | `Rouge lite Game - Round 3 MO12 - 1672x941.jpg` | **MEASURED:** Right grey gryphon, (1100,210,1671,720); bounds (1127,253,1648,662). |

### Silhouette: rider and mount together against the roster

**MEASURED.** Reduced each full pair to 91 px high on phone (widths MO15-1 through -6: 128, 132, 120, 134, 113, 130 px) and 76 px high on computer, preserving aspect rather than stretching each to the Destrier's nominal box. Rasterized at 50% coverage, centred the tight bounding boxes, no rotation, no flip. Each phone-size cell gives **1 − IoU / symmetric mean contour distance**, where the first is non-overlap divided by union area, and the second is mean nearest-boundary distance in both directions divided by target height. Higher means more different; a 0.040 contour distance is about 3.6 px at phone height. Bolding marks the lowest 1 − IoU in each row. See CSV for all computer values.

| Candidate | Destrier | Boar | Wolf | Aurochs | Sabre Cat | Ivory Bear | Ember Drake | Grey Gryphon | Nearest: overlap / contour |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| White Hart | .455/.041 | .431/.040 | **.417**/.046 | .473/.046 | .450/.044 | .464/.045 | .478/.040 | .452/.045 | War Wolf / Drake |
| Moon Hare | .397/.037 | .387/.036 | **.341**/.041 | .408/.044 | .443/.045 | .401/.041 | .465/.043 | .426/.050 | War Wolf / Boar |
| Glade Strider | .364/.029 | **.345**/.033 | .476/.051 | .413/.043 | .436/.036 | .415/.035 | .466/.048 | .389/.044 | Boar / Destrier |
| Thorn Beetle | .460/.050 | .366/.035 | .385/.033 | .383/.031 | .389/.037 | **.353**/.032 | .489/.036 | .434/.039 | Bear / Aurochs |
| Dusk Unicorn t2 | **.369**/.026 | .408/.037 | .516/.057 | .441/.044 | .446/.038 | .491/.044 | .454/.045 | .442/.048 | Destrier / Destrier |
| Gloam Fox | .430/.040 | .381/.031 | **.333**/.033 | .420/.039 | .436/.038 | .424/.040 | .503/.043 | .426/.040 | War Wolf / Boar |

**MEASURED.** The 76 px box-centred 1 − IoU nearest matches stay the same, at .411/.341/.341/.356/.368/.339 in candidate order. The robust test used two heights, height- and width-normalization (165/137 px) plus fit within both limits, box centre and pixel centroid, and coverage thresholds .40/.50/.60. Some fits duplicate height conditions; these are sensitivity checks, not independent trials or recognition probabilities. White Hart had the largest minimum 1 − IoU in all 36 settings, and the largest minimum contour distance in 30/36. Beetle had the second-best median minimum 1 − IoU, .406 versus the Hart's .438. Nearest identities move with alignment: Unicorn t2 is nearest Destrier by contour in 36/36, and by overlap in 30/36. Its extra angular cue helps more than its horse body changes. Fox's and Hare's default near-Wolf resemblance is numerical, not a claim that a viewer necessarily mistakes them for a wolf.

### Colour: six candidates across all eight floors

**STATED.** Landscape names are from `tdr/game-plan/SPINE.md`, land table. The opened images were `Rouge lite Game - Round 3 LA1 - 1672x941.jpg` through `LA6 - 1672x941.jpg`, and `Rouge lite Game - Round 4 LA7 - 1672x1033.jpg` and `LA8 - 1672x1033.jpg`; their matching clean floor files have the same prefixes and ` - Clean - 1672x941.png` suffix. Round 5 README, PR9 notes, describes about 24 L across the land plate; that is the scale assumption for these samples.

**MEASURED.** Each 91 px phone cut-out was placed over nine positions on each clean floor: x = 34/50/66% and y = 38/52/66%, resized to 96.4 px/L. The grid shows the central case at actual pixel size in the JPEG. For each matched sprite/underlying floor pixel, I compared linear sRGB relative luminance ratio `(lighter + .05)/(darker + .05)` and CIEDE2000 colour difference (ΔE00). The statistic includes visible mount fur/feathers/shell/limbs/head and its natural silhouette cues, not rider, cape, lance, saddlecloth or semi-transparent pixels; the hand-selected sampling regions are yellow in the audit. Each entry is the median of the nine per-patch medians, **luminance ratio / ΔE00**. Separate near-edge figures, 76 px computer and fixed-width checks are in the CSV.

| Candidate | LA1 Keep | LA2 Weald | LA3 Mire | LA4 Wastes | LA5 Frostpeak | LA6 Citadel | LA7 Glade | LA8 Terrace |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| White Hart | 2.06/26.5 | 3.29/36.5 | 3.27/32.6 | 1.67/19.5 | 1.71/24.5 | 2.84/29.3 | 2.56/37.3 | 1.68/22.7 |
| Moon Hare | 1.89/27.7 | 1.91/21.8 | 1.95/19.2 | 2.19/26.7 | 2.30/29.1 | 1.96/17.5 | 1.89/33.2 | 2.12/27.2 |
| Glade Strider | 2.63/30.2 | 1.52/20.5 | 1.61/14.5 | 4.31/41.4 | 4.61/47.7 | 1.68/17.0 | 1.89/33.1 | 4.23/44.5 |
| Thorn Beetle | 3.13/35.3 | 1.59/20.1 | 1.68/15.6 | 5.05/46.2 | 5.26/49.4 | 1.80/16.3 | 2.08/34.5 | 4.93/46.6 |
| Dusk Unicorn t2 | 2.35/38.3 | 1.62/18.1 | 1.64/21.5 | 3.75/45.2 | 3.70/39.4 | 1.66/15.8 | 1.88/31.4 | 3.49/37.4 |
| Gloam Fox | 2.12/28.7 | 2.09/30.2 | 2.22/24.4 | 2.29/24.5 | 2.29/38.6 | 2.15/25.0 | 2.15/39.8 | 2.18/35.4 |

**MEASURED.** No candidate sinks wholesale in the sampled positions: the fraction of mount pixels below both 1.35:1 and ΔE00 18 never reaches 50% in any of the 432 phone-height pair/position samples. These cutoffs are relative flags for this art comparison, not an accessibility standard. Partial washout in the worst lands (median patch fractions, largest first):

- **White Hart:** LA4 sand, 28%; LA8, 13%. The bright body is not a problem on LA7 (0% rounded); on LA4 some beige details lose separation. LA5's pale floor is a luminance caution, but cool colour still separates it in sampled patches (4% joint weak).
- **Thorn Beetle:** LA3, 27%, and LA6, 23%. The lower legs and dark shell lose local detail; the open pincer shape remains a useful cue, especially on LA4/LA5/LA8.
- **Gloam Fox:** LA4, 21%, is the weakest pairing; LA3, 14%. White tail and black feet retain different parts of the read. Best colour-only fallback: lowest average joint-weak area across all patches, 7.5%, and all eight floor-median luminance ratios above 2:1.
- **Moon Hare:** LA3 and LA6, both 21%; LA2 and LA4, both 19%. No severe washout; the taupe body does not buy as much separation as the ear shape does.
- **Glade Strider:** LA3, 32%, and LA6, 27%; worst isolated LA3 patch, 37%. The skinny lower feet are the first to get lost against those textures.
- **Dusk Unicorn t2:** LA6, 29%, and LA2, 28%. The blue-purple horse body and dark legs are more at risk on those floors than on pale paving or snow.

### What the Round 5 Unicorn review actually applies to

**STATED.** Round 5 `README.md` line 671, `MO15,` explicitly calls the Destrier-like silhouette and nearly horizontal merging horn a **take 1** fault, asking for the next horn to angle upward and for a more distinct tail/feet. The plates and main tile above are the published assets.

**MEASURED.** Opened the retained clean `Rouge lite Game - Round 5 MO15-5 - Clean - 1536x1024.webp` and `Rouge lite Game - Round 5 MO15-5 take 2 - Clean - 1515x1038.webp` alongside `MO15-5 Game Size - 1050x674.jpg` (LA7) and `MO15-5 Silhouette Check - 900x730.jpg`. The published plate's candidate silhouette matched t2 at .925 IoU versus .692 for t1 when re-centred at 91 px. The coloured game-size plate also shows t2's upright horn and tufted tail. Despite the README's 91 px working test, the six published silhouette cells are roughly fixed-width (~135 to 136 px) and measure 97, 95, 104, 92, 110 and 96 px high after thresholding. The 91/76 px comparisons above are independent.

**MEASURED.** Agree with the original warning: on take 1 the shallow horn adds no clear projection above the shaft at phone size; Destrier vs t1 yields 1 − IoU .323 and contour .0250. Disagree if the same fault is attributed unchanged to the published take: t2's horn crosses the shaft in the projection but extends 19 px above the local lance at 91 px and 17 px at 76 px, measured vertically in the horn-tip column. At 91 px the retake lifts 1 − IoU from .323 to .369. The contour distance only changes from .0250 to .0255, about 2.3 px either way. So the horn no longer visually disappears into the lance, but the broad same-horse risk remains.

### Comparison files

- `planning-workspace/mount_shape_judge/mount_masks.jpg` (1512 px wide): all 14 checked pairs, coloured on a matte and in dark fill below.
- `planning-workspace/mount_shape_judge/mounts_8_floors_phone.jpg` (1590 px wide): 6 × 8 phone-sized candidate/floor check.
- `planning-workspace/mount_shape_judge/unicorn_take_check.jpg` (770 px wide): both takes and Destrier at 91 px, plus the native published plate cell.
- `planning-workspace/mount_shape_judge/body_sampling_audit.jpg` (870 px wide): sampled mount areas.
- Reproducibility in the same directory: `measure.py`, `shape_metrics.csv`, `floor_metrics.csv` and `results.txt`.

## Competitors and guidelines

- **STATED: Habby.** Its official [Survivor.io overview](https://www.habby.com/game/detail/survivor) advertises facing 1,000+ monsters at once. **PROPOSAL:** A clean empty-floor result is a screen, not a decision to skip a crowded build test.
- **STATED: poncle.** The official [Vampire Survivors overview](https://poncle.games/vampire-survivors) calls it a minimalistic time-survival roguelite. Neither official overview provides a mounted silhouette test or measured player/floor contrast, so I did not use them to rank the six.
- **STATED: Xbox Accessibility Guideline 102.** [Contrast](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/102) asks teams to consider key gameplay visuals against the background and describes character outlines or battlefield-background dimming as ways to improve separation. **PROPOSAL:** For the first playable test, add an optional thin directional light/dark keyline and compare on LA4 and LA7 under combat clutter; do not claim that these art measurements demonstrate accessibility conformance.

## Against my own verdict

- **STATED:** LR72 explicitly says the Great Stag was not picked and allows the White Hart only as the traditional fae deer exception. **MEASURED:** The Hart is an identifiable deer even at 91 px. Its pose/crown is nonetheless distinct from Round 3's lower-left Great Stag (same MO1 sheet, main bounds (27,503,554,871); 1 − IoU .462 and contour .044 versus the new Hart). **PROPOSAL:** If the earlier pass was about the species, no number fixes that preference. Swap in the Beetle rather than pushing a second deer.
- **PROPOSAL:** The strongest alternative case is Fox if floor legibility matters more than LR72's all-dark separation, or Beetle if a six-legged body and a wide pincer are more distinctive in motion than stationary antlers. For the Fox the wolf-like mass is still a genuine silhouette liability; for the Beetle the LA3/LA6 dark-detail loss is real.
- **PROPOSAL:** The Hare's ears arguably work better as a recognition cue than any generic contour metric marginally favoring Fox, while the Strider's biped gait may outperform its static score. The Unicorn retake could also be recognizable in a real sprint. Confidence in the order after the top pick is lower than confidence in the top pick.

## Unknown

- **UNKNOWN:** Player recognition rate, exact shipping sprite scales for every mount, other facing directions, motion and occlusion, real phone display/zoom, and how the six stacked mutation lines change the final silhouette. The sampled shape distances are not percentage points of recognition. LR72's mutation-layout requirement still needs its own production proof.
- **UNKNOWN:** Contrast on untested props, extreme lighting, high-contrast display settings, accessibility under colour-vision deficiency, and gameplay-density footage. The floor grid is not a claim of a pass under all lighting and clutter.
