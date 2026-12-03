// The cost of the painted floor, MEASURED in the headless browser (the lead's order of Dec 3, 2026, 2:37,
// 4:06 and 4:34 AM MT): the time of one whole picture of the level (the scene's draw, the renderer's render,
// and the wait until the drawing is done) at the same tick of the same run, in the window named, with the
// stand-in ground, with the painted floor as it is (the base in its one layer, the wear and the decals over
// it), and with the base alone. The base in two layers was measured at 28023f5d and is on record in the report.
//   node tests/world/floors/dev/floor-time.mjs [--window phoneUpright] [--at 30] [--n 120] [--rounds 3] [--gpu]
// A cloud machine draws in software (tools/browser.mjs): the numbers tell one layout from the other on this
// machine and say nothing of a phone, which is UNKNOWN until one is measured. Written to
// out/work/floors/time/TIME.json (git ignores it).
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const name = typeof a.window === 'string' ? a.window : 'phoneUpright';
if (!cfg.windows[name] || typeof cfg.windows[name] !== 'object') { console.error(`floor time: there is no window "${name}" in config/showcase.json`); process.exit(1); }
const seed = typeof a.seed === 'string' ? Number(a.seed) : cfg.seed ?? 1;
const second = typeof a.at === 'string' ? Number(a.at) : 30;
const n = typeof a.n === 'string' ? Number(a.n) : 120;
const rounds = typeof a.rounds === 'string' ? Number(a.rounds) : 3;
const PACK_OUT = 'out/work/floors/assets';
const OUT = 'out/work/floors/time';
const PAGE = '/tests/world/floors/dev/floor.html';

const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--out', PACK_OUT], { cwd: ROOT, encoding: 'utf8' });
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['tests/world/floors/dev/floor.html'] },
  cacheDir: at('out/work/floors/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const middle = (list) => { const s = [...list].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const at95 = (list) => { const s = [...list].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * 0.95))]; };
let failed = false;
try {
  mkdirSync(at(OUT), { recursive: true });
  const { width, height } = cfg.windows[name];
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
  await page.goto(base + PAGE);
  await page.waitForFunction(() => Boolean(window.sceneDev) && Boolean(window.floorDev), null, { timeout: 60000 });
  await page.evaluate(([s]) => window.sceneDev.startRun('computer', s), [seed]);
  const got = await page.evaluate(([s]) => window.sceneDev.rideTo('clock', s), [second]);
  if (got.end !== 'reached') { failed = true; console.error(`floor time: second ${second} was not reached (${got.end})`); }
  // The three ways, turn about, `rounds` times over, so that a warm-up or a drift of the machine falls on all alike.
  const ways = [['the stand-in ground', false, 0], ['the painted floor as it is: the base in one layer, the wear and the decals over it', true, 0], ['the painted floor, the base alone', true, 1]];
  const times = ways.map(() => []);
  const counts = ways.map(() => null);
  for (let r = 0; r < rounds + 1; r++) {
    for (let w = 0; w < ways.length; w++) {
      const [, on, layers] = ways[w];
      const res = await page.evaluate(async ([floorOn, only, assets, count]) => {
        if (floorOn) { await window.floorDev.on(assets); window.floorDev.layers(only); } else window.floorDev.off();
        const c = window.sceneDev.show(0.5, 'none');
        return { counts: c, ms: window.floorDev.time(count) };
      }, [on, layers, `/${PACK_OUT}/`, n]);
      counts[w] = res.counts;
      if (r > 0) times[w].push(...res.ms);   // the first round warms the machine and is not counted
    }
  }
  await page.evaluate(() => { window.floorDev.layers(0); window.floorDev.off(); });
  const rows = ways.map(([label], w) => ({ way: label, pictures_timed: times[w].length, middle_ms: Number(middle(times[w]).toFixed(2)), at_95_of_100_ms: Number(at95(times[w]).toFixed(2)), parts: counts[w].parts, pictures: counts[w].pictures }));
  const facts = { made_by: 'tests/world/floors/dev/floor-time.mjs', browser: version, drawing, window: name, width, height, seed, clockS: got.clockS, bodies: got.enemies, each_round: n, rounds, rows,
    note: 'One whole picture: the scene\'s draw, the renderer\'s render, the wait until the drawing is done. This machine draws in software; a phone is UNKNOWN.' };
  writeFileSync(at(`${OUT}/TIME.json`), JSON.stringify(facts, null, 2) + '\n');
  console.log(`floor time: ${name} ${width}x${height}, seed ${seed}, ${Number(got.clockS).toFixed(2)} s of the clock, bodies ${got.enemies}; ${version}, ${drawing}`);
  for (const row of rows) console.log(`floor time: ${row.way}: middle ${row.middle_ms} ms, 95 of 100 under ${row.at_95_of_100_ms} ms (${row.pictures_timed} pictures; parts ${row.parts}, of them pictures ${row.pictures})`);
  if (errors.length) { failed = true; console.error(`floor time: errors of the page: ${errors.join(' | ')}`); }
  await context.close();
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
