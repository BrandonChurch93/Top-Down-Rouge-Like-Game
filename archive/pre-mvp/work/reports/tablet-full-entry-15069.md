# One hand from the first rising face through rest

On the native 1024 × 768 touch tablet at DPR 2, Text 100, full motion, the first Lance was still showing the ornate Holy face on the final locked frame. The rack was right, but the deal underneath it was not. At rest the player got a different shape, title position, tools and copy.

The fixed dense entrance now tries the existing fitted hand before the rack-only fallback. Measure fully risen, lit geometry on a copy of the entrance moment: omitting the moment lets the lesson layout switch while the gate is advancing but the deal is still locked. Bind the displayed hand with the real moment, including the stagger, cubic rise, heading and tool fade. Require the live HUD replacement to succeed. Keep the first cue alone during the full deal, both at this idle rest, and no idle input receipt from the new path. Reduced motion retains its separate two-cue entrance. Existing fixed-window, zero-inset, density, idle and lesson checks bound the change.

## Submitted scenes

The new test earns the hand on the touch route and inspects every submission E0–47 and R0–2 at the graphics boundary, not browser pixels. It compares each visible face to rest (art, type, rows, pips, one New on the rim), the actual rise to the motion shares, the title and tools to their destinations, and XP and all 12 slots to combat. A separate run presses on E47 and releases at rest without a choice. The deal advances no simulation tick, writes no pick and gives no early lesson credit.

- Before: E46 and E47 Lance box in device pixels (48, 627, 632, 570), title y 301.552, reroll y 1235. G641/E47 still said Holy; G642/R0 said Weapon/EVO.
- After: the Lance already has the resting Weapon/EVO presentation at E24 while rising. E46, E47 and R0 share box (38, 601, 648, 528), title y 102 and reroll y 1298.876. The third card finishes at y 601.313 → 601.039 → 601; tool opacity advances 4/9 → 5/9 → 1.

## Checks

Trial 034c7fb0691f2ef2e9781662a6224065367d5a12, T5768, Node 20.20.2. Stock single-worker Vitest with file parallelism and filesystem module cache disabled, default, JSON and as-marked reporters. Each group ran once; exact file and assertion names checked. No marked, skipped, todo or timed-out cases.

- Red 2ebd7492a99123a409c16b0b9ea0579039d785fb: tablet-full-entry-15069, exit 1 in 13.713 s, presentation comparison failed and locked press passed. JSON SHA-256 0e2714b3de16856427a3a7d29f80269bc338333ee56937e75a7cbffcd16afb14.
- Green: plan-values --check passed (336 bytes); tsc --noEmit --singleThreaded passed with both streams empty. Same test file 2/2 passed in 14.250 s, JSON SHA-256 425d78e704fbacc00df6fd0843d9387b9b606aedc0ec13d040bf75dd1ecafada.
- Controls 42/42 passed in 133.979 s. Tablet mixed-replace-11995, flight-14937, calm-opening-14958, dense-entrance-11948, native-dense-11840, locked-entry-10643, entrance-11033, entrance-12784, refit-lessons-11763, entry-10345, bay-cue-11306 and entrance-heading-13453 (PC). JSON SHA-256 27dc2d6b6d355ac63a4a9c730154ba9c50d7d58a0cc1c026fe4fa782ec8dab34.

Only the presentation binder, regression and this note change. No data or replays moved. No input, clock, simulation, kit or existing test changes.
