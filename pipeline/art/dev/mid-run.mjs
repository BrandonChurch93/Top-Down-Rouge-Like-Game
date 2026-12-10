// The cost of loading a group of the shared pack in mid-run (the lead's ruling of Dec 9, 2026, 3:42 PM MT: "all
// groups stay held at load as today until the load in mid-run is measured"). On the BUILT page, in one judged
// window, a stored ride is loaded, the world's door is waited for, the ride is taken to a step and stands there.
// Then, for each group named and as often as asked: its files are kept as bytes (`keep`), its sheets are let go
// (`depart`), it is asked for again (`add`, decoded from the kept bytes: nothing goes over the net) and its
// sheets are sent to the card by the page's own call and told `carded`. Timed: the keeping, the decode (from the
// asking to the sheets standing, with the longest picture of the page's clock meanwhile), the sending (with the
// context's finish and one pixel read back before and after, which waits for the card) and the picture after.
// A still before and one after are kept: they are to be equal.
//
// THE TREE HOLDS NO WAY TO LET A GROUP OF THE SHARED PACK GO, so this runs on a SCRATCH build alone, with two
// hooks typed in, built, and taken out again (never committed):
//   at the end of src/world/index.ts:
//     (globalThis as unknown as { __door: unknown }).__door = {
//       groups: () => Object.keys(standing.get(SHARED)?.loaded.json.groups ?? {}),
//       has: (g: string) => standing.get(SHARED)?.loaded.has(g) ?? false,
//       keep: (g: string) => standing.get(SHARED)!.loaded.keep(g),
//       go: (g: string) => { const here = standing.get(SHARED); if (here) depart(SHARED, here, g); },
//       come: (g: string) => { const here = standing.get(SHARED)!; return here.loaded.add(g).then((s) => { if (s) arrive(here, g); return s; }); },
//       of: (g: string) => standing.get(SHARED)?.loaded.of(g) ?? [],
//       carded: (t: Texture) => standing.get(SHARED)?.loaded.carded(t),
//     };
//   in src/app/world.ts, the first line of `sendEach` after its guard:
//     (globalThis as unknown as { __toCard: unknown }).__toCard = this.toCard;
// The build is made by hand first (`env -u NODE_ENV node node_modules/vite/bin/vite.js build --outDir <dir>`,
// dist linked to it): this command builds nothing.
// A builder's probe: its figures are STATED until a test holds them. Software drawing: what a real card takes
// to be sent a sheet is not in them.
//
//   node pipeline/art/dev/mid-run.mjs <window> <step> <times> <out dir> <group> [<group> ...]
//   e.g. wide 22000 5 out/work/mid-run/wide fx-mire fx-horn fx-curse
import { mkdirSync, writeFileSync } from 'node:fs';
import { config } from '../../../tools/lib.mjs';
import { launch, serveDist } from '../../../tools/browser.mjs';
import { call, openGamePage, windowsAsked, keepStill } from '../../../tools/lib/game-page.mjs';
import { readReplay } from '../../../tools/lib/replay-run.mjs';

const RIDE = 'replays/la1-5-all-seed-0.json';
const [, , win, step, reps, out, ...groups] = process.argv;
if (groups.length === 0) { console.error('Usage: node pipeline/art/dev/mid-run.mjs <window> <step> <times> <out dir> <group> [<group> ...]'); process.exit(1); }
mkdirSync(out, { recursive: true });
const first = readReplay(RIDE);
const site = await serveDist(); const launched = await launch({ gpu: false });
const [window] = windowsAsked([win], config());
const o = await openGamePage(launched.browser, site.url, window, { needs: ['loadReplay', 'toTick'] });
await call(o.page, 'loadReplay', first.replay);
await o.page.waitForFunction(() => !window.game.world().entering, null, { timeout: 60000 });
await call(o.page, 'toTick', Number(step));
await o.page.waitForFunction(() => !window.game.world().entering, null, { timeout: 60000 });
await keepStill(o.page, `${out}/before.png`, { interface: false });
if (!(await o.page.evaluate(() => typeof window.__door === 'object' && typeof window.__toCard === 'function'))) { console.error('mid-run: this build holds no hooks (see the head of this file): nothing measured'); await o.close(); await launched.browser?.close?.(); process.exit(1); }
const got = await o.page.evaluate(async ({ groups, reps }) => {
  const d = window.__door, toCard = window.__toCard;
  const cv = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
  const gl = cv.getContext('webgl2') ?? cv.getContext('webgl');
  const one = new Uint8Array(4);
  const settle = () => { gl.finish(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one); };
  const raf = () => new Promise((r) => requestAnimationFrame(() => r(performance.now())));
  const ord = []; let last = await raf(); for (let i = 0; i < 30; i++) { const t = await raf(); ord.push(+(t - last).toFixed(1)); last = t; }
  const rows = [];
  for (const g of groups) for (let k = 0; k < reps; k++) {
    let t = performance.now(); await d.keep(g); const keepMs = performance.now() - t;
    d.go(g); const gone = !d.has(g);
    await raf(); await raf();
    let longest = 0, lastT = performance.now(), on = true;
    const loop = () => { const n = performance.now(); longest = Math.max(longest, n - lastT); lastT = n; if (on) requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    t = performance.now(); const stood = await d.come(g); const decodeMs = performance.now() - t; on = false;
    const sheets = d.of(g);
    settle(); t = performance.now(); for (const s of sheets) toCard(s); settle(); const cardMs = performance.now() - t;
    for (const s of sheets) d.carded(s);
    const t2 = await raf(); const t3 = await raf();
    rows.push({ g, k, gone, stood, n: sheets.length, w: sheets[0]?.source.width, h: sheets[0]?.source.height, keepMs: +keepMs.toFixed(1), decodeMs: +decodeMs.toFixed(1), longestPictureInDecode: +longest.toFixed(1), cardMs: +cardMs.toFixed(1), pictureAfter: +(t3 - t2).toFixed(1) });
  }
  return { gl: gl.constructor.name, toCard: typeof toCard, groups: d.groups().length, ord, rows };
}, { groups, reps: Number(reps) });
await keepStill(o.page, `${out}/after.png`, { interface: false });
writeFileSync(`${out}/mid.json`, JSON.stringify({ win, step, ...got }, null, 1));
const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
console.log(win, 'step', step, got.gl, 'toCard', got.toCard, 'groups', got.groups, 'ordinary picture ms: middle', med(got.ord), 'most', Math.max(...got.ord));
for (const g of groups) { const r = got.rows.filter((x) => x.g === g); console.log(g, `${r[0].w}x${r[0].h}`, 'gone', r.every((x) => x.gone), 'stood', r.every((x) => x.stood), 'keep', r.map((x) => x.keepMs).join(' '), '| decode', r.map((x) => x.decodeMs).join(' '), '| longest picture in decode', r.map((x) => x.longestPictureInDecode).join(' '), '| card', r.map((x) => x.cardMs).join(' '), '| picture after', r.map((x) => x.pictureAfter).join(' ')); }
await o.close(); await launched.browser?.close?.(); process.exit(0);
