# Opening pictures • Y16852

Working look, not approved. Base 1ac669f1; no data, stored ride, simulation or control changes. The owner table is the only parts input changed; the integrator regenerates the register.

## Decision and scope

- Title 99: KIT 164 and LR246 (3) keep the chosen lettering painted. The four files were shipped, but the game still set the name in type. At the Title only, replace the matching word with its own family's cut at the register's `in_word_box` offset from that layout's word. Keep the original when the row is absent. Do not guess placement in the smaller Main or save panels or replace the Ending's different words. The binder still changes only the divider.
- Title 100 and Settings 170: already painted by `src/app/game.ts:1829` and `src/app/title-art.ts`. A menu-opened panel uses the family painting under the dim layer; a paused ride retains its field.
- Title 103: the catalogue illustration is not a game step. The normal Ride action waits on the Title, then the live run supplies its own screen (`src/app/core.ts:1608–1615,2367–2373,4122–4126`). The new four-family test checks both sides of the level load, including a live teaching overlay rather than requiring the bare HUD.
- Settings 173: `src/ui/compose.ts:967–971,1982,2061` lays the upright painted thumb over its fallback face. The track stays drawn by code by entry 3.17.

## Checks

Red on unchanged production: `tests/app/title-art.test.ts:86` received no lettering piece for first_ride_cannot_save_computer.json instead of art.title.lettering.computer. The green test covers the 84 Title files with a logo, the 12 starting files without one, the missing-cut fallback and the other screens' unchanged words. Earlier sparse runs lacked judged replays, art inputs and Pillow; restored the tracked inputs and used a private Pillow environment without changing dependencies. The initial route test incorrectly treated the config note as a window and expected bare HUD; the corrected test uses the four reference families and the live-screen contract.

Plan check and full TypeScript passed. Focused Vitest: 92 passed, 10 files, no skips.

```sh
node tools/plan-values.mjs --check
node_modules/.bin/tsc --noEmit --singleThreaded
node node_modules/vitest/vitest.mjs run tests/app/{title-entry-16852,title-art,menu-landscape,core,tablet-title-settings-12123}.test.ts tests/ui/{scroll-thumb,paint-title,binders/title}.test.ts tests/lands/look/title-rider-px.test.ts tests/world/kit/ui_kit.lettering.test.ts --maxWorkers=2
```

## Working sheet

[Native-size sheet](p3-opening-16852.png). Normal Vite page, no capture flags or fixed layouts. Use `tools/browser.mjs` launch (sandboxed Chromium 156.0.8078.159); open a fresh context per `src/data/ui/rules.json` shape using its pt viewport, touch setting and px_per_pt device scale. Wait for enabled Ride, showcase ready, network idle, fonts and two frames. Take a device-pixel PNG. For the lower left click Settings then Display and wait for settings/group_display to settle. Each Title fetched its own painting and lettering and the shared rider with HTTP 200.

Use `tools/lib/png.mjs` decodePng, blank, paste and encodePng without rescaling. On a 5687 × 2731 dark sheet (RGBA 20,17,23,255), place computer at (0,277), Display at (0,1373), iPad at (2190,0), sideways phone at (1936,1552) and upright phone at (4508,87). The sheet is a local working check, not a look verdict or a deployment.
