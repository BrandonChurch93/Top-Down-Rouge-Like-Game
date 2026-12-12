// THE BRIGAND CROSSBOWMAN'S TELL AS THE GAME DRAWS IT TODAY (the mapper's row O1551; the lead's KP14 of Dec 10, 2026,
// 1:08 AM MT). A SCRATCH DRIVER, the sibling of assets-src/rider/whose.mjs: it opens the rider's own proof page
// (src/world/rider/dev/level.html) in each of the picks' windows, PLAYS THE STORED RIDE AS IT IS STORED, and steps on
// until the game itself lays the last key of his wind-up (the plan's W3: game-plan/ENEMIES-behaviours.md l.246, `W3
// holds the straight aiming silhouette, sight glint at the origin`) whole on the picture (`toLaid`: the key is named
// by the pack, no tick is typed). On that step it cuts him out of the game's own picture and asks the page what the
// scene laid inside the cut (`laid`). tell-now.py sets the cuts side by side and tells what lies at his sight's place.
//   node assets-src/body-la1-brigand-crossbowman/tell-now.mjs [--base /public/assets/] [--part <a part's folder>]
// Into out/work/crossbowman/tell-now/ (scratch, never committed): the cuts and laid.json.
// `--part` (Dec 11, 2026, for the tougher form): the picks (tell-now.json) and the measured points (release.json) are
// read from assets-src/<that folder>/, and the scratch goes into out/work/crossbowman/tell-now-<that folder>/.
// Without it the part is the regular's and every path is as it was.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config } from '../../tools/lib.mjs';
import { launch, pngBytes } from '../../tools/browser.mjs';

const a = args();
const packBase = typeof a.base === 'string' ? a.base : '/public/assets/';
const REGULAR = 'body-la1-brigand-crossbowman';
const part = typeof a.part === 'string' ? a.part : REGULAR;
const pick = JSON.parse(readFileSync(at(`assets-src/${part}/tell-now.json`), 'utf8'));
const OUT = part === REGULAR ? 'out/work/crossbowman/tell-now' : `out/work/crossbowman/tell-now-${part}`;
// `replay` of the picks is one stored ride or a list of them (Dec 11, 2026, for the tougher form: no one stored ride
// shows him whole in every window). A window takes the first ride of the list in which the hold is found; a ride
// played through without one is told in the window's `ridesWithoutSuchAHold`, and a window with none stops the driver.
const rides = [].concat(pick.replay);
// O3359 of work/OWED.md: a ride is held by its bytes as well as by its name (the rides are stored anew at a round's
// cut, some under the name they had). Read here, before a step is played, and handed on in laid.json for the record.
const ridesHeld = rides.map((file) => ({ file, sha256: createHash('sha256').update(readFileSync(at(file))).digest('hex') }));
const release = JSON.parse(readFileSync(at(`assets-src/${part}/release.json`), 'utf8'));
const releaseKey = `${release.part}/${release.release_key}`;

const server = await createServer({
  configFile: false, root: at('.'), logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/rider/dev/level.html'] },
  cacheDir: at('out/work/rider/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
try {
  rmSync(at(OUT), { recursive: true, force: true });
  mkdirSync(at(OUT), { recursive: true });
  const windows = [];
  for (const name of pick.windows) {
    const w = config().windows[name];
    if (!w) throw new Error(`no window ${name} in config/showcase.json`);
    const without = [];
    let took = false;
    for (const rideName of rides) {
    const file = JSON.parse(readFileSync(at(rideName), 'utf8'));
    const context = await browser.newContext({ viewport: { width: w.width, height: w.height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    await page.route('**/*', (route) => (/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(route.request().url()) ? route.continue() : route.abort()));
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`${base}/src/world/rider/dev/level.html`);
    await page.waitForFunction(() => Boolean(window.riderLevel), null, { timeout: 120000 });
    const loaded = await page.evaluate((f) => window.riderLevel.load(f), file);
    const world = await page.evaluate((b) => window.riderLevel.world(b), packBase);
    if (!world.ready || !world.stood) throw new Error(`the world did not stand: ${JSON.stringify(world)}`);
    await page.evaluate((s) => window.riderLevel.stepTo(s), pick.from);
    // THE FIRST HOLD OF THAT KEY THAT COMES TO HIS SHOT: a hold after which the game lays his release key (release.json
    // of this folder, `release_key`) at the same place of the ground. A hold that ends otherwise (he is slain in it,
    // or leaves the picture) is told in `passed` and the ride is stepped on to the next.
    const passed = [];
    let found = null, steps = [];
    for (;;) {
      found = await page.evaluate(([key, limit, edge]) => window.riderLevel.toLaid(key, limit, edge), [pick.key, pick.limit, pick.edgePx]);
      if (!found.found) break;
      // every step on which the game lays that key for that foe: a cut round the point his key is laid at, in L from
      // the rider (the page's `cut` and `laid` take it so), and what the scene laid inside it
      steps = [];
      let now = found, last = found;
      while (now.found && steps.length < pick.mostSteps) {
        const dx = (now.at.ox - now.rider.x) / now.rider.pxPerL, dy = (now.at.oy - now.rider.y) / now.rider.pxPerL;
        const box = [dx + pick.boxL[0], dy + pick.boxL[1], dx + pick.boxL[2], dy + pick.boxL[3]];
        const laid = await page.evaluate((b) => window.riderLevel.laid(0, b), box);
        const got = await page.evaluate((b) => window.riderLevel.cut(0, b), box);
        const near = await page.evaluate(() => window.riderLevel.near(40));
        const png = `${name}-${now.step}.png`;
        writeFileSync(at(`${OUT}/${png}`), pngBytes(got.url));
        steps.push({ step: now.step, tick: near.tick, png, key: now.at, rider: now.rider, cut: { x: got.x, y: got.y, w: got.w, h: got.h, pxPerL: got.pxPerL }, laid, crossbowmenByTheRules: near.foes.filter((f) => f.body.includes('brigand_crossbowman')).length });
        await page.evaluate((s) => window.riderLevel.stepTo(s), now.step + 1);
        last = now;
        // the same picture on the next step: the one of that name laid nearest the place of the ground this one is laid at
        now = await page.evaluate(([key, edge, by]) => window.riderLevel.toLaid(key, 0, edge, by), [pick.key, pick.edgePx, { x: now.at.gx, y: now.at.gy, within: pick.sameL }]);
      }
      const shot = await page.evaluate(([key, edge, by]) => window.riderLevel.toLaid(key, 0, edge, by), [releaseKey, pick.edgePx, { x: last.at.gx, y: last.at.gy, within: pick.sameL }]);
      if (shot.found) break;
      for (const s of steps) rmSync(at(`${OUT}/${s.png}`), { force: true });
      passed.push({ from: steps[0].step, to: steps[steps.length - 1].step, foe: found.at.foe?.id ?? null, why: `no ${releaseKey} laid at his place on the step after` });
    }
    if (!found.found) {
      without.push({ replay: rideName, level: loaded.level, stepsPlayed: found.step, holdsPassedOverThatDidNotComeToHisShot: passed });
      console.log(`${name}: no ${pick.key} whole on the picture that came to his shot in ${rideName} (played to step ${found.step}; ${passed.length} holds passed over)`);
      if (errors.length) throw new Error(`the page said: ${errors.join(' | ')}`);
      await context.close();
      continue;
    }
    const standIns = (await page.evaluate(() => window.riderLevel.show(0))).standIns;
    windows.push({ window: name, name: w.name, width: w.width, height: w.height, replay: rideName, ridesWithoutSuchAHold: without, level: loaded.level, field: loaded.field, sameData: loaded.sameData, foe: found.at.foe, standIns, passed, releaseKey, steps });
    console.log(`${name}: ${pick.key} laid on steps ${steps[0].step} to ${steps[steps.length - 1].step} (${steps.length})${found.at.mirrored ? ', mirrored' : ''}; nearest foe by the rules ${steps.map((s) => s.key.foe?.id).join(' ')}; ${steps.map((s) => s.laid.length).join(' ')} laid in the cut${passed.length ? `; passed over, a hold that did not come to his shot: ${passed.map((p) => `${p.from} to ${p.to}`).join(', ')}` : ''}`);
    if (errors.length) throw new Error(`the page said: ${errors.join(' | ')}`);
    await context.close();
    took = true;
    break;
    }
    if (!took) throw new Error(`${name}: the game laid no ${pick.key} whole on the picture that came to his shot within ${pick.limit} steps after ${pick.from} in any ride of the picks (${JSON.stringify(without)})`);
  }
  writeFileSync(at(`${OUT}/laid.json`), `${JSON.stringify({ note: 'MADE BY assets-src/body-la1-brigand-crossbowman/tell-now.mjs: scratch, never committed.', browser: version, drawing, replay: rides.length === 1 ? rides[0] : rides, rides: ridesHeld, base: packBase, key: pick.key, windows }, null, 1)}\n`);
} catch (e) {
  console.error(String(e?.stack ?? e));
  failed = true;
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
