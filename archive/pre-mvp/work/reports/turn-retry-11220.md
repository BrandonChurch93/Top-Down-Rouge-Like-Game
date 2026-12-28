# A late layout must not turn the phone back

052 · Y11220 / Y11222 · base bf9ca6bafb427ef5b99af9e746859e2687c1e4b1

Player effect: turn upright while a layout is missing, then turn back while it retries. Pause should stay sideways once the second turn settles. Without that second turn the upright layout must still recover.

Cause: after a failed request the core fits the old family to the upright window. During the next resize, window() still names that upright window. When its file arrives, tendForms used to submit that old window again, replacing the newer destination and restarting its rest.

Pick (O1392, LR515(h)): expose Core.windowPending() as relay !== null, including zero steps left while files are still coming. In game.ts tendForms only, defer a held-family requeue before recording keptFor or resetting input if a window is pending. Keep loading files and accepting new resizes. No change to the rest, retry clock, data set or stored rides. No stored ride regenerated.

MEASURED Dec 26 2026 UTC, Node 20.20.2, Vitest 5.1.2, serial stock. tests/app/viewport/turn-retry-11220.test.ts uses the clock page and real forms, core and resize listener in a Node event host. Fail one upright Settings file request, hold its real retry, and observe Pause at 393×852 with sideways family. At gate 30 turn back to 852×393 before releasing the retry (125% text). The old layout stands 12 steps (200 ms). At gate 43 and 15 frames later:

- Before (10:28:50, 11.158 s): 1 failed, 1 passed. Core and canvas wrongly 393×852 upright.
- After (10:30:36, 11.098 s): both passed. Core and canvas 852×393 sideways. With no second turn (100% text), both runs recover upright 393×852. Pause remains, freeze lifted.
- tests/app/forms.test.ts (10:30:49, 8.267 s): 16 passed. No skips, todos or marked failures in either selection.

Scope: non-GPU backing and logical layout, not pixels or device timing. No other production change or existing test edit in this piece.
