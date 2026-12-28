# Fox Plunder-Rider, LA1.7 at 07:00

Use the loaded cart and gold crown from EN10-3 take 2 on the stronger runner only. Keep the existing eight-key boar ride, rider, spill and gameplay; move the cart through three tell poses, a sweep and three recovery poses on the existing R4 clock. The cut and source hash are in assets-src/body-la1-fox-plunder-rider/RECIPE.md. No new art generation or changes to the source plate.

[Painter study](fox.png): ordinary and stronger gallop, another gallop key; three R4 tells; strike and first two recoveries; final recovery, Knife Flick and opening. Reproduce with `node work/reports/p4-fox-16886/proof.mjs`. This invokes the real Fox painter and packer cut in memory, at 98.534446 px/L with nearest sampling over a flat field. It is not a gameplay screenshot. No shadow, arena or damage overlays are requested by this study.

Three new tests failed before the change. Four new tests now pass including the first-loop extra tell hold. The five focused Fox suites passed 47 of 48 checks before pack assembly. The only failure is the unchanged on-disk pack check for cart-1, crown-1 and their two edges. The reach test passes after stripping alpha the pack clears. Y16890 owns the combined pack and shared tables. An ordinary LA1.7 run on the joined build remains unverified here.
