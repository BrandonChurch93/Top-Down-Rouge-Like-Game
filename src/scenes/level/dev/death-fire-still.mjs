// The stills of the knight's death inside his own Fireball's blast (the mapper's row O1831: "a fire's picture
// lies across the horse's legs and across the white shape of the felling hit"), from the dev page
// (dev/index.html):
//   node src/scenes/level/dev/death-fire-still.mjs [--window wide] [--seed 1] [--ages 0,1,2,3,4,5,6,7] [--main <sha>]
// The ride is the real rules' on the first level (dev.ts, deathFireRide): the knight carries the Fireball
// beside his starter from the first tick, a seeded state, the stick is never touched, and he is not kept
// alive; seed after seed until he is felled with a blast about his own place. The packs are loaded (the
// land's and the shared one), so the painters of src/world/ answer.
// Per age (the steps after the felling step, the world standing: the first eight pictures of the death
// moment where none is given), two pictures of the SAME state, each read back from the canvas about the
// knight: the RED CONTROL, the blast listed over the knight as before the Fireball's circle stood in the list
// of the shapes under him (the list changed on the page alone), and as the scene lists it now, under him.
// The script counts the pixels that differ between the two and says the box they lie in. It FAILS where no
// ride was found, where no painter answers the blast, or where the control and the picture of now differ at
// no age: a sheet of two states that are the same picture is not written.
// The sheet: one row an age, the control on the left, now on the right; no word is laid on it.
// The stills go to out/work/scene/death-fire/ (git ignores it) with FACTS.json. They are working pictures:
// this script judges no look.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { FIRE_MOST, FIRE_SEED, FIRE_SEEDS, lineWord } from './still-asks.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

// The kind of the stills, kept as a word of its own (tests/scenes/level/standins.test.ts lets only still.mjs name a picture file outright).
const STILL_KIND = 'png';
const a = args();
const cfg = config();
const name = typeof a.window === 'string' ? a.window : 'wide';
if (!cfg.windows[name] || typeof cfg.windows[name] !== 'object') { console.error(`death fire still: there is no window "${name}" in config/showcase.json`); process.exit(1); }
const seed = typeof a.seed === 'string' ? Number(a.seed) : FIRE_SEED;
// The script's own framing: the ages in steps after the felling step, how many times larger a cut is, the
// room about the knight in the blast's reach, the least half side of a cut in the knight's radii.
const AGES = typeof a.ages === 'string' ? a.ages.split(',').map(Number) : [0, 1, 2, 3, 4, 5, 6, 7];
const TIMES = 2;
const ROOM = 1.1;
const LEAST = 5;
const ROW = 'computer';
const OUT = 'out/work/scene/death-fire';
const PAGE = '/src/scenes/level/dev/index.html';
const plan = JSON.parse(readFileSync(at('src/scenes/test/plan-values.json'), 'utf8'));
// The main the tree stands on is named by hand (--main): a clone that fetches no branch name holds a stale origin/main.
const main = typeof a.main === 'string' ? a.main : 'unnamed';
const head = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim().slice(0, 8);
const branch = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();
// The line's name as a word of a file's name (still-asks.mjs, lineWord).
const line = lineWord(branch);

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/scenes/level/dev/index.html'] },
  cacheDir: at('out/work/scene/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const fail = (why) => { failed = true; console.error(`death fire still: FAILED: ${why}`); };
try {
  mkdirSync(at(OUT), { recursive: true });
  const { width, height } = cfg.windows[name];
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const outside = [];
  const errors = [];
  // Nothing is asked of another site: a request that is not to this server is refused and counted.
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    outside.push(url);
    return route.abort();
  });
  page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(base + PAGE);
  await page.waitForFunction(() => Boolean(window.sceneDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the dev page did not start: ${errors.join(' | ') || 'no error was given'}`); });
  const share = await page.evaluate(() => window.sceneDev.composedHudShare());
  // The level is the first Ride's (a ride of no step names it); its packs are loaded before the ride that is drawn.
  const named = await page.evaluate(([r, s, h]) => window.sceneDev.deathFireRide(r, s, 1, 0, h), [ROW, seed, share]);
  const world = await page.evaluate((lv) => window.sceneDev.enterWorld(lv), named.level);
  if (!world.shared || world.faults.length) throw new Error(`the packs did not stand (shared ${world.shared}, land ${world.land}; ${world.faults.join(' | ') || 'no fault given'})`);
  const got = await page.evaluate(([r, s, n, m, h, d]) => { const out = window.sceneDev.deathFireRide(r, s, n, m, h); window.sceneDev.pointScale(d); return out; }, [ROW, seed, FIRE_SEEDS, FIRE_MOST, share, plan.windows[name].deviceScale]);
  const facts = { window: name, width, height, browser: version, drawing, main, line: branch, head, ride: got, ages: [] };
  if (!got.found) fail(`${name}: no ride was found on which the knight is felled with a blast of his Fireball about his place (seeds ${seed} to ${got.seed}, the last: ${got.end}, ${got.steps} steps, ${got.blasts} blasts)`);
  else if (!got.painted) fail(`${name}: no painter of the world answers the Fireball's blast`);
  else {
    console.log(`death fire still: ${name}: seed ${got.seed} (${got.tried} tried), felled at step ${got.steps}, tick ${got.tick}, ${got.blasts} blasts about him; he carried ${got.weapons}`);
    const shots = [];
    let before = 0;
    for (const age of AGES) {
      const shot = await page.evaluate(([on, times, room, least, GOT]) => {
        const stage = document.querySelector('canvas');
        const now = window.sceneDev.deathFireOn(on);
        const data = {};
        const cuts = {};
        let box = null;
        // The two pictures of the same state, each read back from the canvas about the knight.
        for (const [mode, under] of [['control', false], ['now', true]]) {
          window.sceneDev.deathFireUnder(under);
          window.sceneDev.show(0, 'none');
          const pad = Math.max(GOT.reachPx * room, GOT.riderPx * least);
          const bx0 = Math.max(0, Math.floor(GOT.x - pad)), bx1 = Math.min(stage.width, Math.ceil(GOT.x + pad));
          const by0 = Math.max(0, Math.floor(GOT.y - pad)), by1 = Math.min(stage.height, Math.ceil(GOT.y + pad));
          const plain = document.createElement('canvas');
          plain.width = bx1 - bx0; plain.height = by1 - by0;
          const pc = plain.getContext('2d');
          pc.drawImage(stage, bx0, by0, plain.width, plain.height, 0, 0, plain.width, plain.height);
          data[mode] = pc.getImageData(0, 0, plain.width, plain.height).data;
          const cut = document.createElement('canvas');
          cut.width = plain.width * times; cut.height = plain.height * times;
          const c = cut.getContext('2d');
          c.imageSmoothingEnabled = false;
          c.drawImage(plain, 0, 0, cut.width, cut.height);
          cuts[mode] = cut;
          box = [bx0, by0, bx1, by1];
        }
        window.sceneDev.deathFireUnder(true);
        const w = box[2] - box[0];
        // The pixels in which the two pictures differ, the most a channel differs by, and the box they lie in (px of the canvas).
        let count = 0, most = 0, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        const p = data.control, q = data.now;
        for (let i = 0; i < p.length; i += 4) {
          const d = Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2]));
          if (d === 0) continue;
          count++;
          if (d > most) most = d;
          const x = (i / 4) % w, y = Math.floor(i / 4 / w);
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
        const differ = { count, most, box: count ? [box[0] + x0, box[1] + y0, box[0] + x1 + 1, box[1] + y1 + 1] : null };
        const GAP = 6;
        const pair = document.createElement('canvas');
        pair.width = cuts.control.width * 2 + GAP; pair.height = cuts.control.height;
        const s = pair.getContext('2d');
        s.fillStyle = '#101014'; s.fillRect(0, 0, pair.width, pair.height);
        s.drawImage(cuts.control, 0, 0); s.drawImage(cuts.now, cuts.control.width + GAP, 0);
        return { now, box, differ, pair: pair.toDataURL('image/png'), w: pair.width, h: pair.height };
      }, [age - before, TIMES, ROOM, LEAST, got]);
      before = age;
      shots.push({ age, shot });
      facts.ages.push({ age, tick: shot.now.tick, gateTick: shot.now.gateTick, blasts: shot.now.blasts, cutBox: shot.box, percent: TIMES * 100, controlAgainstNow: shot.differ });
      console.log(`death fire still: ${name}, ${age} steps after the felling step: ${shot.now.blasts} blasts about him in the rules' list; control against now ${shot.differ.count} px differ, most ${shot.differ.most}${shot.differ.box ? `, in ${shot.differ.box.join(', ')}` : ''}`);
    }
    const most = shots.reduce((m, s) => Math.max(m, s.shot.differ.count), 0);
    if (most === 0) fail(`${name}: the control and the picture of now differ in no pixel at any age: no sheet is written`);
    else {
      // The sheet: one row an age, in the order asked; the control on the left, now on the right.
      const url = await page.evaluate(async ([pairs, gap]) => {
        const imgs = [];
        for (const u of pairs) { const im = new Image(); im.src = u; await im.decode(); imgs.push(im); }
        const sheet = document.createElement('canvas');
        sheet.width = imgs[0].width; sheet.height = imgs.reduce((h, im) => h + im.height, 0) + gap * (imgs.length - 1);
        const s = sheet.getContext('2d');
        s.fillStyle = '#101014'; s.fillRect(0, 0, sheet.width, sheet.height);
        let y = 0;
        for (const im of imgs) { s.drawImage(im, 0, y); y += im.height + gap; }
        return { url: sheet.toDataURL('image/png'), w: sheet.width, h: sheet.height };
      }, [shots.map((s) => s.shot.pair), 6]);
      const bytes = pngBytes(url.url);
      const file = `${OUT}/Dusk Knight - the knight felled in his Fireball's blast, ${AGES.length} pictures, the blast over him left, under him right - ${got.level} tick ${got.tick} seed ${got.seed} ${name} at ${TIMES * 100} percent - main ${main} ${line} ${head} - ${url.w}x${url.h}.${STILL_KIND}`;
      writeFileSync(at(file), bytes);
      facts.sheet = { file, sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length, width: url.w, height: url.h, ages: AGES };
      console.log(`death fire still: ${file}  ${bytes.length} B`);
    }
  }
  if (errors.length || outside.length) fail(`${name}: errors ${errors.join(' | ') || 'none'}; outside ${outside.join(' ') || 'none'}`);
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify(facts, null, 2) + '\n');
  await context.close();
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
