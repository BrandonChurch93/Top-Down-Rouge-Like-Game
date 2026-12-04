// SCENE 45b's measure (scratch only; the door is laid by apply-door.py): the stills of the same state as R93
// laid it and as the solid gives way, and what the giving way costs a picture at each window's cap.
//   node out/work/scene/s45b/measure.mjs [--level LA1.1] [--windows wide,...] [--quick] [--dead 6]
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { openRules } from '../../../../tools/lib/replay-run.mjs';
import { windowStart } from '../../../../tools/lib/judged-ride.mjs';

const a = args();
const cfg = config();
const ALL = Object.keys(cfg.windows).filter((n) => cfg.windows[n] && typeof cfg.windows[n] === 'object');
const names = typeof a.windows === 'string' ? a.windows.split(',') : ALL;
const level = typeof a.level === 'string' ? a.level : 'LA1.1';
const DEAD = typeof a.dead === 'string' ? Number(a.dead) : 6;
const OUT = 'out/work/scene/s45b';
const PAGE = '/src/scenes/level/dev/index.html';

const rules = await openRules();
const rows = {};
try {
  for (const n of names) rows[n] = (await windowStart(rules, cfg, n)).capRow;
} finally {
  await rules.close();
}
const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/scenes/level/dev/index.html'] },
  cacheDir: at('out/work/scene/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const ms = (from) => Number(process.hrtime.bigint() - from) / 1e6;
const mid = (list) => [...list].sort((x, y) => x - y)[Math.floor(list.length / 2)];
const facts = { level, browser: version, drawing, deadTicks: DEAD, windows: {} };
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
try {
  mkdirSync(at(OUT), { recursive: true });
  for (const name of names) {
    const { width, height } = cfg.windows[name];
    const row = rows[name];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + PAGE);
    await page.waitForFunction(() => Boolean(window.sceneDev), null, { timeout: 60000 });
    const world = await page.evaluate((lv) => window.sceneDev.enterWorld(lv), level);
    const w = { width, height, row, world: { shared: world.shared, land: world.land, faults: world.faults }, show: {}, cap: [] };
    // The stills: alive with the knight right north of the Small solid; and the bodies south of two solids dead.
    // alive: a mark alone behind the pillar, a body behind each other solid. knight: the knight right north of
    // the Small solid, no body there. dead: the bodies south of the solids dead.
    for (const [key, knight, dead, noNorth] of [['alive', 0, 0, [4]], ['knight', 1, 0, [1, 4]], ['dead', 0, DEAD, [1, 4]]]) {
      for (const on of [false, true]) {
        const told = await page.evaluate(([r, s, k, d, nn]) => window.sceneDev.loadGiveShow(r, s, k, d, nn), [row, on, knight, dead, noNorth]);
        const bytes = pngBytes(await page.evaluate(() => window.sceneDev.png(0, 'none')));
        const file = `${OUT}/show-${name}-${key}-${on ? 'gives' : 'r93'}.png`;
        writeFileSync(at(file), bytes);
        w.show[`${key}-${on ? 'gives' : 'r93'}`] = { file, sha256: sha(bytes), ...told };
      }
    }
    if (!a.stills) {
      const probe = await page.evaluate((r) => window.sceneDev.loadGiveCap(r, 0, true), row);
      const counts = [0, Math.ceil(probe.openFieldInView), probe.pillarCount];
      w.openFieldInView = probe.openFieldInView;
      for (const n of counts) {
        const pair = {};
        for (const on of [false, true]) {
          const loaded = await page.evaluate(([r, k, s]) => window.sceneDev.loadGiveCap(r, k, s), [row, n, on]);
          const shown = await page.evaluate(() => window.sceneDev.show(0, 'none'));
          const calls = await page.evaluate(() => window.sceneDev.callsOf());
          const bytes = pngBytes(await page.evaluate(() => window.sceneDev.png(0, 'none')));
          const one = { solids: n, gives: on, enemies: loaded.enemies, seenThrough: loaded.seenThrough, afterRider: loaded.afterRider, parts: shown.parts, pictures: shown.pictures, calls: calls.calls, indices: calls.indices, sha256: sha(bytes) };
          if (!a.quick) {
            const N = 200;
            const BOTH = 6;
            await page.evaluate((k) => window.sceneDev.drawOnly(k), 50);
            await page.evaluate((k) => window.sceneDev.drawAndRender(k), 3);
            const runs = { call: [], draw: [], both: [] };
            for (let i = 0; i < 5; i++) {
              let t = process.hrtime.bigint();
              await page.evaluate((k) => window.sceneDev.nothing(k), N);
              runs.call.push(ms(t));
              t = process.hrtime.bigint();
              await page.evaluate((k) => window.sceneDev.drawOnly(k), N);
              runs.draw.push(ms(t));
              if (i < 3) {
                t = process.hrtime.bigint();
                await page.evaluate((k) => window.sceneDev.drawAndRender(k), BOTH);
                runs.both.push(ms(t));
              }
            }
            const call = mid(runs.call);
            one.drawMs = Number(((mid(runs.draw) - call) / N).toFixed(4));
            one.drawAndRenderMs = Number(((mid(runs.both) - call) / BOTH).toFixed(3));
            one.allDrawMs = runs.draw.map((v) => Number(((v - call) / N).toFixed(4)));
            one.allBothMs = runs.both.map((v) => Number(((v - call) / BOTH).toFixed(3)));
          }
          pair[on ? 'gives' : 'r93'] = one;
          w.cap.push(one);
        }
        const b = pair.r93, g = pair.gives;
        console.log(`s45b: ${name} ${width}x${height} row ${row}, ${b.enemies} bodies, ${n} solids: R93 ${b.calls} draw calls, parts ${b.parts}${a.quick ? '' : `, draw() ${b.drawMs} ms, draw and render ${b.drawAndRenderMs} ms`}; the solid gives way (${g.seenThrough} seen through, ${g.afterRider} after the knight) ${g.calls} draw calls, parts ${g.parts}${a.quick ? '' : `, draw() ${g.drawMs} ms, draw and render ${g.drawAndRenderMs} ms`}; stills ${b.sha256 === g.sha256 ? 'THE SAME' : 'differ'}`);
      }
    }
    w.errors = errors;
    if (errors.length) console.log(`s45b: ${name}: page errors: ${errors.join(' | ')}`);
    facts.windows[name] = w;
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS${a.stills ? '-stills' : a.quick ? '-quick' : ''}.json`), JSON.stringify(facts, null, 2) + '\n');
  console.log(`s45b: drawn in ${drawing}, ${version}`);
} finally {
  await browser.close();
  await server.close();
}
