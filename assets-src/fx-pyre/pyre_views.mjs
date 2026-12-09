// The stills of one ride at many steps, in ONE page of the GAME (the built site, as `npm run view` opens it:
// tools/views.mjs, writeWindow; window.showcase.loadReplay, toTick, gamePng). The page steps one way only, so
// a ride's stills cost one stepping of the ride. The picture is the game's own: the build of the working
// tree, no dev page, no stand-in.
//
//   node assets-src/fx-pyre/pyre_views.mjs --replay out/work/pyre/rides/<ride>.json --window wide --steps 19,22,28,51 --out out/work/pyre/stills/<name> [--palette red_green]
//
// Writes <out>/s<step>.png a step and <out>/views.json: each still's step, world tick, screen, size, sha256
// and how the page's state was held against the ride (a checkpoint met, or the rules played headless to the
// step, hash against hash). Exit 1 when a still is not written.
import { mkdirSync } from 'node:fs';
import { relative } from 'node:path';
import { args, at, mt, readJson, writeJson } from '../../tools/lib.mjs';
import { ensureBuilt, launch, record, serveDist } from '../../tools/browser.mjs';
import { windowsAsked } from '../../tools/lib/game-page.mjs';
import { openRules, readReplay } from '../../tools/lib/replay-run.mjs';
import { headlessHashes, writeWindow } from '../../tools/views.mjs';

const a = args();
if (typeof a.replay !== 'string' || typeof a.steps !== 'string' || typeof a.out !== 'string') { console.error('pyre views: --replay <file> --steps a,b,c --out <dir> [--window wide]'); process.exit(1); }
const windowName = typeof a.window === 'string' ? a.window : 'wide';
// --palette <word>: the player's setting danger_mark_palette set as a player's own choice sets it (the store's
// setSetting, the door tests/app/page-check.mjs uses; src/app/display-doors.ts hands it to the scene at the next
// drawing), as soon as the page is ready and before the ride is loaded. The proof that it took is read from
// the DRAWN still (the mark's colour), never from the setting.
const palette = typeof a.palette === 'string' ? a.palette : null;
const withPalette = (browser, word) => new Proxy(browser, {
  get(target, key) {
    if (key !== 'newContext') { const v = target[key]; return typeof v === 'function' ? v.bind(target) : v; }
    return async (...rest) => {
      const context = await target.newContext(...rest);
      await context.addInitScript((w) => {
        const wait = setInterval(() => {
          const g = window.game, s = window.showcase;
          if (!g || !g.core || !g.core.store || !s || !s.ready) return;
          clearInterval(wait);
          s.ready.then(() => g.core.store.setSetting('danger_mark_palette', w));
        }, 1);
      }, word);
      return context;
    };
  },
});
const steps = [...new Set(a.steps.split(',').map(Number))].sort((p, q) => p - q);
const cfg = readJson('config/showcase.json');
const rules = await openRules();
let code = 1;
try {
  let found = readReplay(a.replay);
  found = { path: relative(at('.'), found.path), replay: found.replay };
  rules.sim.refuseReplay(found.replay, rules.data);
  const hz = rules.data.stepHz;
  const built = ensureBuilt();
  const site = await serveDist();
  const launched = await launch({ gpu: false });
  let results = [];
  try {
    const [window] = windowsAsked([windowName], cfg);
    const jobs = steps.map((step) => ({
      replay: found, anyWindow: false, diagnostic: 'none', flashing: 'on', flashingMust: false, interface: true, file: `s${step}.png`,
      entry: { name: `s${step}`, kind: 'still', view: { tick: step, clock: 'step', window: window.name } },
    }));
    mkdirSync(at(a.out), { recursive: true });
    results = await writeWindow(palette === null ? launched.browser : withPalette(launched.browser, palette), site.url, window, jobs, hz, hz, a.out, false, headlessHashes(rules));
  } finally {
    await launched.browser.close();
    await site.close();
  }
  const faults = results.filter((r) => r.fault);
  for (const r of faults) console.error(`pyre views: FAIL ${r.name}: ${r.fault}`);
  writeJson(`${a.out}/views.json`, record({ made: mt(), replay: found.path, window: windowName, ...(palette === null ? {} : { paletteAsked: palette }), builtNow: built, browser: launched.version, drawing: launched.drawing, stills: results }));
  console.log(`pyre views: ${results.length - faults.length} of ${results.length} stills of ${found.path} in ${windowName}, to ${a.out}`);
  code = faults.length === 0 && results.length === steps.length ? 0 : 1;
} finally {
  await rules.close();
}
process.exit(code);
