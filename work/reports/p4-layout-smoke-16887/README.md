# Layout packing · Chromium smoke check

No ordinary-play blocker observed. **29 matched pairs, 65,773,944 pixels compared, zero different.** Settings was slower in this sample. This is a local software-rendered check, not a device performance verdict.

## Pins

Both Vite production builds used Node 26.15.1, `npm ci --ignore-scripts --no-audit --no-fund` and `npm run build`. The later merge of main into the evidence branch is not a tested revision.

| Build | Pin | Files | Bytes |
|---|---|---:|---:|
| Stock | `1ac669f1e848b70f1469d8f3e23cd1042a5eeeaf` | 1,133 | 190,935,963 |
| Packed | `963b543612d1d53adce3ae5391ba4025bbf65652` | 1,133 | 130,192,037 |

The packed build saved 60,743,926 bytes. The two completed turn comparisons each recorded 124 layout resource entries on the driven path: 15,180,437 vs 3,072,983 encoded body bytes. These are observations from Resource Timing, not the total page download.

## Method

Use `tools/browser.mjs` (`serveDist` for each build, `launch` with system Chromium 156.0.8078.159, SwiftShader) and `tools/lib/game-page.mjs`. Use fresh contexts in one browser. Pair order: stock first for 1 and 3, packed first for 2 and 4.

- Live: `openLivePage(browser, site.url, 'wide')`, click the enabled Settings control at its centre, wait for Settings with enabled controls, Escape to Title. Pair 4 also clicked Ride, waited for LA1.1 to advance past tick 10, paused with Escape and resumed to a later tick. Returning from Settings focuses Settings, not Ride: an exploratory Enter press did not start the run. The explicit Ride click worked on both.
- Driven: `openGamePage` with wide 1920×1080. Use the actual `window.showcase` interface: Title, `loadReplay('la1-1-death-revive')`, `toTick(60)` and `toTick(240)` (Pause). For pairs 3 and 4 use `setWindow('phoneUpright')`, await `renderGame()` for the layout fetch, then `advance(18)` through the game's 200 ms rest. Set text to 125 via `setTextSize`; repeat the turn for `phoneSideways` and `wide`, restoring 100 on return. Confirm the actual family, dimensions and text. Earlier turn probes in pairs 1 and 2 still showed computer layouts and are excluded from the turn evidence.
- Load `la1-1-none-seed-0` in that page, step to 1,018 (Level Up), 1,039 (pick taken), and in pair 1 to 22,528 (chest). No layout was forced by opening a screen or replacing a module.
- At each sample await two draws then capture `gamePng()`, decode via `pipeline/art/lib/png.mjs`, compare all four channels, and hash raw RGBA. Check the screen, moment, family, text, dimensions, step, world tick and run hash match too. [Receipt](receipt.json) records shared hashes, counts and timing pairs [stock, packed]. It includes the canonical distribution hashes from `tools/lib/dist-sum.mjs`.

## Timing and requests

Live median context-open to Title ready: 1,001 vs 949 ms. Click to enabled Settings: 677 vs 760.5 ms (stock 590–747, packed 744–819, four observations each). The candidate's 83.5 ms median increase merits watching; these wall times include input, rendering and scheduling, not just unpacking. First driven draw medians were 691 vs 665 ms for the ride, 187 vs 177 for Pause and 156.5 vs 142 for Level Up. Chest was 132 vs 137 ms once. Timed draws exclude replay stepping and PNG extraction; turn times include the extra draw and rest steps and are not comparable to a single draw.

No page or console errors, outside requests or layout failures were observed. Some live land image requests reported `net::ERR_ABORTED` on both builds, not solely at teardown. In pair 4 the canceled base sheets completed on Ride; remaining canceled sheet numbers (stock 7; packed 7, 8, 10, 21, 25) belong to LA1.2 groups, not LA1.1, per `public/assets/la1/pack.json` and `pipeline/art/LEVELS.tsv`. Live navigation and resume succeeded. This check does not certify later levels, real phone performance or a continuous manual clear.
