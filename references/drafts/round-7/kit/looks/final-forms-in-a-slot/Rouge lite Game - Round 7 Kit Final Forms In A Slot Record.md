# ASK 3 Record — Final Forms In A Slot (LDB-REDRAW-30)

Date: 2026-12-01 15:31 MST (MEASURED via TZ=America/Boise date)
Author: Look Developer B
Order: LDB-REDRAW-30 (Project Planner ASK 3, ruling P2C-166 (d), picks 349-354)
Disk free at hand-in: 4.1G of 25G on / (84% used, MEASURED)

## Final Outputs Delivered

All three PNGs are below the 3,400,000 B attachment cap (MEASURED):

- `Rouge lite Game - Round 7 Kit Final Forms In A Slot Base No Mark - 1179x1826.png` — 2,187,399 B, sha256 `88d86e0b1c0d6ff366bb1d05009836a365acf8b5ca35637cf68dca1456d35ca4` (MEASURED)
- `Rouge lite Game - Round 7 Kit Final Forms In A Slot Take A One Mark - 1179x1826.png` — 2,192,582 B, sha256 `50f828d882c7ca419bff307532b48185aefed723dd76d85dd6eb36bb6bf159fb` (MEASURED)
- `Rouge lite Game - Round 7 Kit Final Forms In A Slot Take B Gold Rim - 1179x1826.png` — 2,195,015 B, sha256 `1f0d55abb006fe2044b30450589f602784f0564639fd6ed92e4bba0ee0a3df1f` (MEASURED)

## Inputs Verified (Files 1-7)

All seven input files matched the order's hashes verbatim (MEASURED):

1. `Rouge lite Game - Round 6 UI58-3_m1 take 2 - Clean - 852x1846.webp` — 379,672 B, sha256 `ebb12c616771f982b339b38e231bf3ecd819bf7f5144110257a9ead1d7e9f661`
2. `Rouge lite Game - Round 6 UI56-1 take 2 - Clean - 852x1846.webp` — 528,522 B, sha256 `7f767df87f0093fa0f0a542d8c080c7f601fdbda7b020fba471b94b672491fa2`
3. `Rouge lite Game - Round 5 UI26-3_m1 - Clean - 852x1846.webp` — 381,146 B, sha256 `1f9af354426b83e48f50c5bb815d61a69660ce5b26cc89003ba60e12f08b486e`
4. `Rouge lite Game - Round 4 WE-EV6-2 - Clean - 1254x1254.png` — 972,875 B, sha256 `153ff869b6adec434ec46425451020053c5aefd3d52a21b2c01742f612a8981c`
5. `Rouge lite Game - Round 4 WE-FU4-3 - Clean - 1254x1254.png` — 1,199,220 B, sha256 `7272d401f39036be64d6a42933a484dba6c49583f80e6a459b6aefda50226bcc`
6. `Rouge lite Game - Round 3 WE1 Icons - Clean - 1672x941.png` — 767,456 B, sha256 `d3edd91204ef9ffc43ff4d520e6173e82d078717b6c80f535bf2e6c6545f5141`
7. `ASK3 kit parts.tar` — 819,200 B, sha256 `644c75b1b985e839731499ff34657116d47f2009d1ac1adb49411a568744bb59`

## Model Calls

- Model calls made: 0 (MEASURED). No image generation or edit calls were made, so there are no raw model outputs to attach.
- Reason: Every painted body needed for Base already existed in Files 1-7 (painted grass field in File 2, dark Level Up panel and iron/gold rails in File 1, dark Pause BUILD 4-row panel and scrollbar in File 3, RGBA weapon icons in Files 4, 5, and 6, painted relic icons in File 3, and RGBA slot, READY frame, and pip assets in File 7). Assembling Base directly from those painted parts guarantees exact weapon identity (C6), exact spelling (C4), zero red heart vial (C5), and zero redraw drift across all three takes. Per pick 351 and the Round 6 rule ("Code lays marks, never bodies"), code laid only the marks for Take A and Take B from the kit's own parts.

## Canvas Scale and Zone Layout (Pick 349)

- Final canvas dimensions: 1179 x 1826 px (MEASURED), matching the upright phone width of 1179 px at 3 px to the pt (STATED in game-plan/SCREENS-run.md via pick 349).
- Scale relative to the 852 px painted screens (Files 1-3): 1179 / 852 = 1.383803x (MEASURED).
- Zone 1 (y = 0 to 226): HUD two slot rows over clean painted grass and cobble field from File 2 (UI56-1 take 2, y = 1085..1234). HUD slot size is 73 x 73 px (24 pt at 3 px/pt, MEASURED), gap 8 px horizontally and 12 px vertically, left margin 28 px.
- Divider 1 (y = 226 to 240): 14 px solid dark charcoal separator RGB(12, 10, 9).
- Zone 2 (y = 240 to 666): Level Up hand's 2x6 build strip in its dark riveted iron-and-gold panel from File 1 (UI58-3_m1 take 2). Slot size is 136 x 136 px, gap 16 px horizontally and 18 px vertically. No cards of the hand and no header or counter appear.
- Divider 2 (y = 666 to 680): 14 px solid dark charcoal separator RGB(12, 10, 9).
- Zone 3 (y = 680 to 1826): Pause BUILD list, 4 weapon rows in its dark riveted iron-and-gold panel with right-side vertical gold scrollbar and 4 painted bevelled steel row boxes from File 3 (UI26-3_m1). Row icon slot size is 178 x 178 px.

## Measured Colors (Pick 352)

1. Kit seal crimson (measured from File 1 UI58-3 wax seal, x = 370..485, y = 185..295, red-dominant pixels R > 85, R-G > 55, R-B > 60):
   - Seal median RGB: (134, 23, 12) (MEASURED)
   - Seal p75 RGB: (178, 40, 28) (MEASURED)
   - Cross-check on File 3 UI26-3 wax seal: median RGB (134, 25, 20), p75 RGB (188, 50, 39) (MEASURED)
   - Take A rendered crimson pip body medians (alpha > 200, mapped along the seal's shadow-to-highlight crimson ramp so faceted bevels read crisply on dark slots): Zone 1 star RGB(169, 26, 20), Zone 2 diamond RGB(207, 46, 36), Zone 3 4-point concave diamond RGB(188, 36, 27) (MEASURED).

2. Gold rail of card.frame.evolved take 5 (measured from File 7 `card.frame.evolved.frame_t5.webp`, straight top and bottom gold rails x = 500..1550, y in top 55 px and bottom 55 px, excluding crimson band):
   - Gold rail median RGB: (249, 192, 65) (MEASURED)
   - Take B rendered gold slot rim median RGB (rim band 1.5..6.2 px from outer contour of `slot.hud.slot.png`, luma > 50): (246, 188, 62) (MEASURED).

## How Each Mark Was Laid (Picks 351-352)

- Base (No Mark): Both final forms (Sunderlance, Comet Flail) sit in the ordinary `slot.hud.slot.png` brushed-steel slot with 0 pips in all three zones.
- Take A (One Mark): Laid by code from the kit's own pip parts. Each zone uses its own pip shape (Zone 1: `pips.star_filled.png` at 12x12 px; Zone 2: `redraw.pips.diamond.filled.png` at 20x21 px; Zone 3: 4-pointed concave diamond extracted from File 3 `UI26-3_m1` row 1 at 44x38 px), recolored by luminance ramp to the kit seal crimson above, and placed as one single pip centered at the bottom of the slot in Zones 1 and 2 and in the first-pip position to the left of Evolved / Fused in Zone 3. The same mark is used for both evolved (Sunderlance) and fused (Comet Flail).
- Take B (Gold Rim): Laid by code from `slot.hud.slot.png`. Using a padded outer-contour distance map (`dist_edge <= 8.5 px` with smooth inner transition from 6.7 to 8.5 px), ONLY the brushed-steel rim pixels of `slot.hud.slot.png` were luminance-mapped to the `card.frame.evolved.frame_t5.webp` gold rail palette, leaving the rim's exact shape, bevel width, clipped corners, and dark interior 100% unchanged and adding no corner star and no pips.

## Six Final-Form Boxes and Outside-Box Pixel Difference Proof (Pick 351, C3)

Canvas coordinates are `(x0, y0, x1, y1)` with exclusive upper bounds (Python slice convention `y0:y1, x0:x1`, MEASURED):

1. Zone 1 Sunderlance: `(109, 34, 182, 107)`
2. Zone 1 Comet Flail: `(190, 34, 263, 107)`
3. Zone 2 Sunderlance: `(293, 308, 429, 444)`
4. Zone 2 Comet Flail: `(445, 308, 581, 444)`
5. Zone 3 Sunderlance: `(163, 1044, 461, 1222)` — strict non-overlapping sub-boxes: slot `(163, 1044, 341, 1222)` and pip place `(417, 1120, 461, 1158)`
6. Zone 3 Comet Flail: `(163, 1294, 461, 1472)` — strict non-overlapping sub-boxes: slot `(163, 1294, 341, 1472)` and pip place `(417, 1371, 461, 1409)`

Pixel difference counts outside the 6 boxes (MEASURED across all 1,179 x 1,826 = 2,152,854 pixels):

- Take A vs Base outside the 6 boxes: `0` pixels (also `0` outside the strict Zone 3 slot+pip sub-boxes, proving 0 text pixels differ).
- Take B vs Base outside the 6 boxes: `0` pixels (also `0` outside the strict Zone 3 slot+pip sub-boxes, proving 0 text pixels differ).
- Take A vs Take B outside the 6 boxes: `0` pixels.

Pixel difference counts inside each box (MEASURED):

- Take A vs Base: Z1 Sunderlance 101, Z1 Comet Flail 101, Z2 Sunderlance 272, Z2 Comet Flail 272, Z3 Sunderlance 1085, Z3 Comet Flail 1086.
- Take B vs Base: Z1 Sunderlance 1333, Z1 Comet Flail 1333, Z2 Sunderlance 3442, Z2 Comet Flail 3442, Z3 Sunderlance 5289, Z3 Comet Flail 5292.

## Checks C1-C6 (Pick 354)

- C1 (each zone holds the 6 items of pick 350 in order, Greatsword in READY frame): PASS (MEASURED by visual inspection of full canvases and zoomed crops of all 3 zones; Greatsword rank 5 READY, Sunderlance, Comet Flail, Longbow rank 2; Relics Whetstone rank 1, Gilded Spurs rank 2; empty slots untouched; Zone 3 lists the 4 weapons in exact order).
- C2 (final forms carry 0 pips in Base and Take B, and exactly 1 crimson mark in Take A): PASS (MEASURED by visual inspection and per-box pixel counts).
- C3 (difference count outside the 6 boxes is 0): PASS (MEASURED: 0 for Take A vs Base, 0 for Take B vs Base, 0 for Take A vs Take B).
- C4 (every word in Zone 3 spelt right, letter by letter): PASS (MEASURED by visual inspection of rendered images: "Greatsword", "Rank 5", "Evolves with Whetstone", "Sunderlance", "Evolved", "Comet Flail", "Fused", "Longbow", "Rank 2", "Evolves with Fletching"; no third line on Sunderlance or Comet Flail; no other screen words added).
- C5 (no red heart vial anywhere, G21): PASS (MEASURED by visual inspection of all three zones).
- C6 (evolved and fused icons are the icons of Files 4 and 5, not redrawn): PASS (MEASURED: pixel-extracted directly from Files 4 and 5 RGBA canvases).

## Working Picks Where Brief Was Silent

- Zone 3 `Evolved` and `Fused` horizontal alignment: placed at the exact `Rank 1` x-coordinate (matching File 3's Whetstone row after 1 pip width plus gap) in Base, Take A, and Take B so the words never shift between takes and outside-box diff stays 0.
- Zone 3 typeface: used Linux Libertine O (Bold gold-gradient for weapon names, Semibold cream for Rank N / Evolved / Fused, Regular cream for Evolves with...) to match File 3's classical serif typography.
- Zone 2 and Zone 3 outer margins: replaced narrow outer margins outside the iron panel frames with dimmed clean grass from File 2 so no enemy silhouettes from Files 1 or 3 appear along the edges.
- Zone separators: used thin 14 px solid dark charcoal bars RGB(12, 10, 9) between zones with no extra headings so only painted screen zones appear (per pick 349).

## Faults Logged and Drafts Kept (Pick 354)

1. Initial icon extraction preview (`r7/LDB_REDRAW_30/inspect/icons_in_slots_preview.png`): rectangular crops caught a small tip of Knight's Lance pommel in Greatsword and thin horizontal row-border strips below Whetstone and Gilded Spurs. Fixed by connected-component masking and tighter interior crops; verified clean in `r7/LDB_REDRAW_30/inspect/parts_comparison_qa.png`.
2. Draft 1 (`r7/LDB_REDRAW_30/takes_archive/draft1_1179x1862/`): Zone 2 dark panel fill sampled `y=394..408` of File 1 which clipped the top silver rim of old slots; Zone 3 Row 4 interior range was offset ~25 px low, exposing the top of old "Whetstone" text; bottom of grass crop clipped a 3 px tip of a blue crystal. Fixed by measuring exact pixel bounds of all 4 row steel frames in File 3, sampling spotless dark charcoal texture from File 3, and cropping grass 14 px higher (`y=1085..1234`).
3. Draft 2 (`r7/LDB_REDRAW_30/takes_archive/draft2_1179x1826/`): `distance_transform_edt` on `slot.hud.slot.png` without 1-pixel exterior padding measured distance only from the 4 chamfered corners where alpha is 0, leaving the 4 straight edges of Take B's rim steel-grey. Fixed by 1-pixel False padding before `distance_transform_edt`; verified continuous 4-sided gold rim across all 3 zones in v3 (delivered finals).
