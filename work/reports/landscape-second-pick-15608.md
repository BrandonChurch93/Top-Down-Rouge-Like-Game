# Second landscape pick

At 852 × 393, DPR 3, Touch, text 100%, Flashing On and full motion, steer to each earned hand, lift, then pick Lance and Longbow. Only the tools lesson remains on the second offer. The cards stay in columns above two rows of six slots. The tools fade in place. Each visible card has one New badge and one star with its own fading halo: three through C8, one from C9 through C23.

The original artwork fades in place. A bright copy moves on all 16 submissions from C8 through C23, starting on the original and ending exactly where the first combat HUD draws it. Lance lands at (144, 183) in W2 and Longbow at (234, 183) in W3, both 72 × 72 backing pixels. The gate and field clocks hold at 1301/1279 and 1852/1808 respectively during choice. Each return advances the field once, records one pick and grants one weapon.

## Decisions and evidence

The native phone check excluded returning hands from the density calculation. It tested the second pick at density one and fell back to strips. Keep the submitted density for both hands without bypassing the single-deal, lesson or window checks. No gameplay, input, settings, data or stored rides changed.

- 15608 failed first: six then two New badges, a changed rack on all 24 second-hand frames and no C23 copy despite the correct grant. The same test passed after the fix.
- Old 15447 on the fix: four passed, three failed on second-hand UVs. The old check assigned full opacity to depth marks even as the stars faded. Compare the mesh to submitted stars and their individual opacity as on hand one. On the original product this caught zero stars instead of three in all three affected cases; four passed. On the fix all seven passed.
- Unchanged 15330, 13243, 13151, 13459, 13419, 14886 and 13228: ten passed. These are submission checks, not browser or painted-look approval.

## Verification limits

Plan values and baseline TYPE passed. TYPE with the new tests exited 1: the flashing getter returns a string (TS2345). Narrowing the already checked On value changed no emitted JavaScript in the Vite comparison. The targeted test passed again. The subsequent TYPE wrapper was interrupted (130) after a memory check during compilation, not an admission failure. No compiler exit receipt was captured. Final TYPE remains unverified.
