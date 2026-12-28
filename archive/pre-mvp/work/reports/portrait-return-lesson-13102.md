# Upright return hand: Charges at Text 100

Trial 38c7945d, 26 December 2026. The second hand owed the tools lesson, but the standard third card overlapped its filed plate by 46 pt. The compact alternative rejected every animated hand, including rest. The app correctly did not credit a missing lesson.

## Change

In `src/ui/binders/first-hand-lesson.ts`, keep the native compact rows and two-line plate when the full-size offer and caption checks pass. For the ordinary live 393 × 852 upright touch return at 1× with zero insets, use the first lesson's upper gutter and measured tag clearance instead of putting the plate in the steering zone. Check collisions again after moving the group. The existing gear presenter centres the same homes through entrance and rest. Detail, choice and tool modes retain their own paths. No scheduling, credit, input, timer or gear edits.

## Evidence

The unchanged `tests/app/portrait-return-lesson-13080.test.ts` uses the app's pointer listeners and render submissions, not a browser or physical device. Ride, Lance at G652/T619, then the steering stroke earned Censer, Iron Bulwark and Longbow Mutation at G1041/T1008. Before the change the sole failure was line 246: no visible Charges at G1062–1074 or on release at G1100, all T1008.

After the change all 48 entrance steps, 13 settled submissions and the return from reading Censer showed the lesson. The resting plate [35, 227, 323, 50.5] contains the 16 pt text [59, 235.65, 275, 38.4]. It clears the first tags by 6 pt. The header-to-plate and last-card-to-tools gaps are both 46.5 pt. Drawn and hit boxes agree for the three cards and four tools. Only the two intentional picks registered. UI and save gained Charges only on close, G1101/T1009.

Plan and full single-threaded no-emit TypeScript passed before and after. Focused stock: one failure then one pass. Separate original stock group: first-hand-lesson-windows 103, portrait-entrance-12720 2, portrait-return-labels-13064 1 and portrait-return-gear-13066 1, all passed. The initial count missed one static case; native membership reconciles to 54 top-level, one table and 48 clauses in the lesson file. No skipped, todo or marked failures. No pixel, flight or separate H2 tool-hold verification is claimed.
