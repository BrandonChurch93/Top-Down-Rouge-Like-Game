# LA1.1 after normal installation · live wide view

The installed scene reported **zero scene stand-ins** on all 59 sampled animation frames. The knight in armour and red cape and the horse beneath him are visible at 00:05. The ordinary first Level Up showed Knight’s Lance, Blight Curse and Troll’s Heart. Enter returned to the HUD.

![Live play above, first earned choice below](live.webp)

## What the counts mean

- Before Ride, the title had no level, held menus and reported the rider among the available fallbacks. After installation, 43 HUD samples and 16 Level Up samples all had a painted world, no pending land entry and no world faults. No scene ID remained, including `level.rider`. The register’s single rider fallback is not a live drawing in this sample.
- The live read was `game.standIns().scene`, not a second installation. In `src/scenes/level/view.ts:2395`, the view takes the level in hand and filters the scene list by `standInIdsLeft`. That function takes the keys of `standInsWhy` in `src/scenes/level/table.ts:1946–1962`: cases lacking a painter, not a count of every drawing on the screen. This checks that result through the game’s public view, not by importing a fresh map.
- The separate `screens` list reported **ui.marks** in every sample and no other ID. `src/app/screen-stand-ins.ts:52` always lists two code-drawn controller cap marks, even for keyboard input. This is not a failed load or evidence those caps were visible.
- All 16 choice samples had an active hand light, 12 had an enabled card. At drawn count 137 all three card controls were enabled and rays, sparks and pip were on. At 146 the HUD was back. No page errors, console errors or outside requests were recorded. This is a short observation, not a complete ride, performance test or look approval.

## Reproduce

Source `37a1e829a30921dc32e29d8b8cb338063781eb3e`, tree `8f6c89a91b4c6cb84ee4cb85b79f520a588d7033`. Node 22.22.0, Linux x64, sandboxed Chromium 156.0.8078.48 with SwiftShader. Run `npm ci` and `npm run build` with the tracked test fixtures present. TypeScript and the production build passed. The build contained 1,133 files, 190,920,554 bytes including six replays; `tools/lib/dist-sum.mjs` SHA-256 `e31bf336e4daa2bf5f6c0c35780d50a19b705f0c7bdc412d158d40c4e2a05352`.

1. Use `serveDist()` and `launch()` from `tools/browser.mjs`, then `openLivePage(browser, site.url, 'wide', {script: () => performance.setResourceTimingBufferSize(5000)})` from `tools/lib/game-page.mjs`. Use a fresh 1920 × 1080 context at DPR 1, no query flags or replay. Check the title and `game.world()` as in `tests/app/page-check.mjs`.
2. Press Enter when Ride is enabled. Once the HUD is in LA1.1 with `painted && !entering`, sample `game.world()`, `game.standIns()`, `game.screen()`, and on Level Up `game.handShow().lights` and `game.controls()` on animation frames. Leave the character where the ride starts. Capture the HUD after tick 65 and the hand after at least four samples with an enabled card. Press Enter and stop after the HUD returns. Counts vary with rendering speed.
3. Sum `encodedBodySize` across same-origin navigation and resource entries through the return: 462 entries, 71,128,111 bytes, no HTTP status of 400 or above. This is the local host’s observed load, not the full site size or a deployed transfer estimate.

The sheet contains the two full-window screenshots scaled to 800 × 450 and stacked with ImageMagick `-resize 800x450 -append -quality 86`. Its WebP SHA-256 is `6cb5924384fcf9c533be5598e2f608b20dd94cd0f0df1de44632a0fd49bdf4eb`.
