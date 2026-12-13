// The stills of A BODY INSIDE A RING'S ZOOM BESIDE THE SAME BODY IN THE FIELD (work/OWED.md l.2964, row O1007: "No still of a body
// inside a ring's zoom: none of the bodies' rides catches one"; "UNKNOWN: how a body reads inside a ring's zoom"; the lead's rule
// said there, of Dec 4, 2026, 1:48 AM MT: "a body's picture is asked at every zoom from 1.00 to 1.25 in a ring; the sheets name the
// zoom beside the window"). From the bodies' dev page (dev/index.html): the real rules of the level named, the seed, the game's own
// painted floor and marks, the page's slow round kept alive (dev.ts, ride 'round'), every body as its own painter lays it from the
// pack the page makes of assets-src/. NOTHING IS LAID BY THE PAGE: the two stills of a window are two ticks of one ride as the game
// draws them, and the page looks for the tick alone (dev.ts, rideToZoomBody).
//   node src/world/bodies/dev/ring-zoom-still.mjs --seed <seed> --level <LA1.1> [--windows wide,ipad] [--within 600] [--nopack]
// Writes, under out/work/bodies/ring-zoom/:
//   ring-<window>.png    the window at a tick of a fight whose ring is locked, the rules' zoom standing still, a painted regular
//                        that is not the fight's own body whole on the ring's floor, well inside the view
//   field-<window>.png   the window at a tick of the same ride before any fight, the zoom standing still, a body of the same part
//   RING-ZOOM.json       what each still holds: its tick, the body, its place in px, the px a L, the zoom, the ring, the file's sum
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
const OUT = 'out/work/bodies/ring-zoom';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
if (typeof a.level !== 'string') { console.error("bodies ring zoom: --level <the level's name, LA<land>.<level>> is asked"); process.exit(1); }
const level = a.level;
const WINDOWS = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'ipad', 'phoneUpright', 'phoneSideways'];
/**
 * PICK (work/OWED.md l.2964: "a ride that asks for it needs the rider held in a fight's ring"; the plan names no rider of a proof):
 * the page's slow round, kept alive (dev.ts, ride 'round'; RunStart.keptAlive). dev.ts l.587 says of it: "on the slow round the Giant Boar
 * Raider of the first quarter is never beaten and the run stands in his ring to its end". The fight then calls its helpers
 * (game-plan/ENEMIES-bosses.md l.627, Warcry Rally: "calls up to 6 of its own regular kind"), and a helper is the body stilled.
 * Undo: another rider here ('meet').
 */
const RIDER = 'round';
/** The page's own bound, in seconds of the rules' clock: how far a ride may go for a still before the window is given up. No number of the game. */
const within = typeof a.within === 'string' ? Number(a.within) : 600;
/**
 * PICK, the page's own (the plan names no moment of a proof's still): the rules' zoom has stood still this many seconds of the
 * rules' clock before a still is taken, so that no still is of the camera's ease. Undo: another length here.
 */
const STEADY_S = 1;

if (!a.nopack) {
  // the page reads its packs from out/work/bodies/pack alone
  const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', 'out/work/bodies/pack', '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
  if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }
}
const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at('out/work/bodies/.vite'),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const windows = {};
let steadyTicks = null;
let failed = false;
try {
  mkdirSync(at(OUT), { recursive: true });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  for (const name of WINDOWS) {
    const { width, height } = cfg.windows[name];
    const row = pageRowOf(name);
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
      return url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:') ? route.continue() : route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`${base}/src/world/bodies/dev/index.html`);
    await page.waitForFunction(() => Boolean(window.bodiesDev), null, { timeout: 120000 });
    await page.evaluate(() => window.bodiesDev.load());
    // the game's own painted floor, marks and painters, once a page and before the ride (dev.ts: floorOn, marksOn, gameOn): the knight,
    // his weapons and a hit's spark are what the game lays, not the scene's stand-ins; what they draw reads the state and changes nothing
    const game = await page.evaluate(() => { window.bodiesDev.floorOn(); window.bodiesDev.marksOn(); return window.bodiesDev.gameOn(); });
    if (!game.painted.rider || !game.painted.spark) { failed = true; console.error(`bodies ring zoom: ${name}: the game's painters of the knight or of a hit's spark do not stand (${JSON.stringify(game)})`); }
    const hz = await page.evaluate(() => window.bodiesDev.setting('sim_step_hz'));
    steadyTicks = STEADY_S * hz;
    const start = () => page.evaluate(([s, r, l, rider]) => { window.bodiesDev.ride(rider); window.bodiesDev.startRun(r, s, true, null, l); window.bodiesDev.paint('on'); }, [seed, row, level, RIDER]);
    // one still: the ride goes on to the first tick that holds what is asked, and the window is drawn at that tick
    const still = async (place, part, key) => {
      const found = await page.evaluate(([w, p, s, of, k]) => window.bodiesDev.rideToZoomBody(w, p, s, of ?? undefined, k ?? undefined), [within, place, steadyTicks, part, key]);
      if (!found) return null;
      const shot = await page.evaluate((id) => { const url = window.bodiesDev.png(0); return { url, at: window.bodiesDev.where(id) }; }, found.id);
      const file = `${OUT}/${place}-${name}.png`;
      const bytes = pngBytes(shot.url);
      writeFileSync(at(file), bytes);
      return { file, sha256: sha(bytes), ...found, at: shot.at };
    };
    // PICK (work/OWED.md l.2964 asks a body inside a ring's zoom and names nothing to set it beside): LIKE FOR LIKE, THE RING FIRST: the
    // body the fight calls is not known before the ride; then the same ride anew for a body of the same part before any fight: the
    // first that stands so AT THE RING'S OWN KEY, the same frame both sides (which tick and which zoom, the record says). The ring's
    // body is one in its walk, never in its arrival (the page's looker, dev.ts rideToZoomBody: a helper is in its arrival, on its
    // mark at the ring's edge, at the tick the fight calls it), and in both places one that stands clear: no weapon's shape and no
    // hazard's on it, not hit in the ride, no entry mark of a call standing (the looker says each: `clear`). Undo: the field's still alone
    // of any part (no `part` handed to the page).
    await start();
    const ring = await still('ring', null, null);
    let field = null;
    if (ring) {
      await start();
      field = await still('field', ring.part, ring.key);
    }
    if (!ring) { failed = true; console.error(`bodies ring zoom: ${name}: no painted regular in its walk stood on a locked ring's floor, well inside the view, within ${within} s`); }
    else if (!field) { failed = true; console.error(`bodies ring zoom: ${name}: no body of ${ring.part} at the key ${ring.key} stood well inside the view before a fight within ${within} s`); }
    else {
      // the body's drawn length in L, as its painter holds it (dev.ts, bodies)
      const drawnL = await page.evaluate((p) => window.bodiesDev.bodies.find((b) => b.part === p).drawnL, ring.part);
      windows[name] = { width, height, capRow: row, drawnL, game, ring, field };
      console.log(`bodies ring zoom: ${name}  ring: tick ${ring.tick}, ${ring.part}, ${ring.pxPerL.toFixed(2)} px a L, zoom ${ring.zoom}; field: tick ${field.tick}, ${field.pxPerL.toFixed(2)} px a L, zoom ${field.zoom}`);
    }
    if (errors.length) { failed = true; console.error(`bodies ring zoom: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/RING-ZOOM.json`), JSON.stringify({ browser: version, drawing, seed, level, rider: RIDER, keptAlive: true, steadyS: STEADY_S, steadyTicks, windows }, null, 2) + '\n');
  console.log(`bodies ring zoom: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
