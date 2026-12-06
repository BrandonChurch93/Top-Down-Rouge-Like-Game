// What a cone's parted fill costs a step (the lead's order of Dec 6, 2026, 8:52 AM MT: "the time of a drawn
// step with one such live cone (Vane's Gate Sweep) and with four at once, before and after, on software
// drawing"), from the marks' dev page of a pack (dev/pack.html, the lay `sweep`), served by the pinned Vite
// from the source as the stills are:
//   node src/world/marks/dev/sweep-cost.mjs [--windows wide,phoneUpright] [--small <W>x<H>] [--card V1] [--land LA1] [--rounds 12] [--stone] [--gpu] [--out <file>]
// --small: a window of the measure's own beside the named ones, no window of the game: on software drawing
// the card's work on a whole window is so long (MEASURED Dec 6, 2026: about 230 ms a step at 1920x1080,
// from one step to the next some 30 ms apart) that what a mark makes anew cannot be told in it; the card's
// work falls with the pixels and the making does not.
// For each window, for one cone and for four at once (dev/pack-state.ts, `fans`: four about one apex, each a
// tick further run, so that no two are one made shape), three rides, a picture a tick of the rules:
//   tell     the tell from its first tick to its last, as the game draws the cone today (its reach and its
//            angle stand: what the fill makes is made once);
//   strike   the strike from its first tick to its last, as the rules hold the live fan and the game draws it
//            (the fan's angle grows each tick: its fill is made anew each tick);
//   part     the same ticks, the strike handed as the whole fan with the word and the part crossed beside it.
// Each ride is ridden --rounds times with no new load between its pictures (pack.ts, ride): a step is the
// scene's tick, its draw and the card's, to the end. Said of each: the median, the 95th of 100 and the worst
// of the steps' times in milliseconds, the first round left out, the median of the scene's tick and draw
// alone (the list made and laid: the shapes are made there), and a step's own time by the data's name.
// "Before and after" is two runs of this tool, the tree's src/world/marks/shapes.ts and hole.ts at the one rev and at
// the other: the tool names the file's sha256 so that the two cannot be mixed up. It has NO counter of the
// game's: the game holds none for a step (tools/measure-scene.mjs times a captured frame of the built site).
// Every number here is the measure's own. Software drawing unless --gpu.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch } from '../../../../tools/browser.mjs';

const WHO = 'sweep cost';
const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',').filter(Boolean) : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`${WHO}: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const sizes = names.map((n) => ({ name: n, width: cfg.windows[n].width, height: cfg.windows[n].height }));
if (typeof a.small === 'string') {
  const [w, h] = a.small.split('x').map(Number);
  if (!(w > 0) || !(h > 0)) { console.error(`${WHO}: --small <W>x<H> is asked`); process.exit(1); }
  sizes.push({ name: `small ${a.small} (the measure's own, no window of the game)`, width: w, height: h });
}
const CARD = typeof a.card === 'string' ? a.card : 'V1';
const LAND = typeof a.land === 'string' ? a.land : 'LA1';
const ROUNDS = typeof a.rounds === 'string' ? Number(a.rounds) : 12;
const FANS = [1, 4];
// --stone: every cone is cut by the page's stand-in stone (dev/sweep-lay.ts, STONE): what a CUT cone costs.
const STONE = a.stone === true || a.stone === 'true';
const PAGE = '/src/world/marks/dev/pack.html';
const shapes = createHash('sha256').update(readFileSync(at('src/world/marks/shapes.ts'))).update(readFileSync(at('src/world/marks/hole.ts'))).digest('hex').slice(0, 16);

const of = (times) => {
  const s = [...times].sort((x, y) => x - y);
  const n = s.length;
  return { n, median: n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2, p95: s[Math.max(0, Math.ceil(0.95 * n) - 1)], worst: s[n - 1] };
};
const ms = (v) => v.toFixed(3);

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/marks/dev/pack.html'] },
  cacheDir: at('out/work/marks/.vite-pack'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const rows = [];
try {
  for (const { name, width, height } of sizes) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    // Nothing is asked of another site: a request that is not to this server is refused (as the stills' tool does it).
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
      return route.abort();
    });
    await page.goto(base + PAGE);
    await page.waitForFunction(() => Boolean(window.packDev), null, { timeout: 120000 }).catch(() => { throw new Error(`the pack page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const said = await page.evaluate((c) => window.packDev.sweepCard(c), CARD);
    const step = 1000 / said.hz;
    for (const fans of FANS) {
      const common = { land: LAND, lay: 'sweep', sweep: CARD, pack: 'none', lord: false, fans, ...(STONE ? { stone: true } : {}) };
      const rides = {
        tell: Array.from({ length: said.tell }, (_, k) => ({ ...common, marks: 'tell', share: k / said.tell, word: false })),
        strike: Array.from({ length: said.strike }, (_, t) => ({ ...common, marks: 'live', spent: said.strike > 1 ? t / (said.strike - 1) : 0, word: false })),
        part: Array.from({ length: said.strike }, (_, t) => ({ ...common, marks: 'live', spent: said.strike > 1 ? t / (said.strike - 1) : 0, edge: 'filled', part: true })),
      };
      for (const [ride, asks] of Object.entries(rides)) {
        const rode = await page.evaluate(({ asks, rounds }) => window.packDev.ride(asks, rounds, () => performance.now()), { asks, rounds: ROUNDS });
        const m = of(rode.step.slice(1).flat());
        const l = of(rode.list.slice(1).flat());
        rows.push({ window: name, width, height, card: CARD, name: said.name, fans, ride, pictures: asks.length, rounds: ROUNDS, stepMs: step, ...m, list: l });
        console.log(`${WHO}: ${name} ${width}x${height} ${CARD} x${fans} ${ride}: ${asks.length} pictures a round, ${m.n} steps timed: median ${ms(m.median)} ms, 95th of 100 ${ms(m.p95)} ms, worst ${ms(m.worst)} ms; the scene's tick and draw alone: median ${ms(l.median)} ms, 95th of 100 ${ms(l.p95)} ms (a step of the rules is ${ms(step)} ms)`);
      }
    }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`${WHO}: faults of the world's door: ${faults.join(' | ')}`); }
    if (errors.length) { failed = true; console.error(`${WHO}: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  console.log(`${WHO}: browser ${version}, drawn in ${drawing}; src/world/marks/shapes.ts and hole.ts sha256 ${shapes}`);
  if (typeof a.out === 'string') {
    mkdirSync(dirname(at(a.out)), { recursive: true });
    writeFileSync(at(a.out), JSON.stringify({ browser: version, drawing, shapes, rows }, null, 1) + '\n');
  }
} catch (e) {
  failed = true;
  console.error(`${WHO}: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
