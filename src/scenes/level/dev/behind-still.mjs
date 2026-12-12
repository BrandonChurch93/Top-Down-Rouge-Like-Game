// The stills and the measure of a body of which only a sliver shows behind a standing solid (the mapper's row
// O1264; the lead's sc167 of Dec 10, 2026, 4:45 AM MT, point 5: "Show me a sheet at two or three shares on
// the stone and on the broken pillar before you fix the number"), from the dev page (dev/index.html):
//   node src/scenes/level/dev/behind-still.mjs --shares 0.1,0.2,0.4 [--aside 0,0.5] [--windows wide,phoneUpright] [--frames floor-la1/solid_small_stone,floor-la1/solid_small_pillar] [--level LA1.1]
// The demo state with one Small solid and one Fodder body of land 1 straight behind it, the rounds touching
// or the body set `aside` to the right by so many radii of the solid (dev.ts, loadBehind); the game's packs entered on the page, so the painters of src/world/ answer. It is no
// ride of the rules.
// Per window and solid: the ground alone, the body alone, the solid alone, and the two together at the share
// nothing (the game as built) and at each share asked, each read back whole from the canvas.
// THE MEASURE: the pixels the body paints (the body alone against the ground alone); of those, at each share,
// the pixels in which the picture of the two differs from the solid alone (the body is SEEN there, whole or
// through a solid that gave way) and those in which it is the body alone's (seen WHOLE); the pixels outside
// the body's in which the solid changed; and the share of the body's picture that shows as the scene reckons
// it (dev.ts, loadBehind: `reckoned`), the number the rule is asked with.
// It FAILS where the body or the solid paints nothing, or where the reckoning and the picture part: a share
// under the reckoned one at which the solid changed, or one at or over it at which it did not.
// The cuts (100 percent, about the solid) go to out/work/scene/o1264/ (git ignores it) with FACTS.json.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

// The kind of the stills, kept as a word of its own (tests/scenes/level/standins.test.ts lets only still.mjs name a picture file outright).
const STILL_KIND = 'png';
const a = args();
const cfg = config();
const judged = Object.keys(cfg.windows).filter((n) => cfg.windows[n] && typeof cfg.windows[n] === 'object' && 'width' in cfg.windows[n]);
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'phoneUpright'];
for (const n of names) if (!judged.includes(n)) { console.error(`behind still: there is no window "${n}" in config/showcase.json: the windows are ${judged.join(', ')}`); process.exit(1); }
const frames = typeof a.frames === 'string' ? a.frames.split(',') : ['floor-la1/solid_small_stone', 'floor-la1/solid_small_pillar'];
const asked = typeof a.shares === 'string' || typeof a.shares === 'number' ? String(a.shares).split(',').map(Number) : [];
if (asked.length === 0 || asked.some((n) => !(n > 0 && n < 1))) { console.error('behind still: name the shares to show, each over 0 and under 1: --shares 0.1,0.2'); process.exit(1); }
const shares = [0, ...asked];
const asides = typeof a.aside === 'string' || typeof a.aside === 'number' ? String(a.aside).split(',').map(Number) : [0];
if (asides.some((n) => !Number.isFinite(n))) { console.error('behind still: --aside takes numbers, in radii of the solid: --aside 0,0.5'); process.exit(1); }
const level = typeof a.level === 'string' ? a.level : 'LA1.1';
// The script's own framing: the room about the solid in L, beside it, above its anchor and below it.
const ROOM = { beside: 2, above: 3.5, below: 1 };
const ROW = 'computer';
const OUT = 'out/work/scene/o1264';
const PAGE = '/src/scenes/level/dev/index.html';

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
const fail = (why) => { failed = true; console.error(`behind still: FAILED: ${why}`); };
const facts = { level, browser: version, drawing, shares, windows: [] };
try {
  mkdirSync(at(OUT), { recursive: true });
  for (const name of names) {
    const { width, height } = cfg.windows[name];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const outside = [];
    const errors = [];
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
    const world = await page.evaluate((lv) => window.sceneDev.enterWorld(lv), level);
    if (!world.shared || !world.land || world.faults.length) fail(`${name}: the packs did not stand (shared ${world.shared}, land ${world.land}; ${world.faults.join(' | ') || 'no fault given'})`);
    const row = { window: name, width, height, solids: [] };
    for (const frame of frames) for (const aside of asides) {
      const shot = await page.evaluate(([r, f, list, room, off]) => {
        const stage = document.querySelector('canvas');
        const W = stage.width, H = stage.height;
        const plain = document.createElement('canvas');
        plain.width = W; plain.height = H;
        const pc = plain.getContext('2d', { willReadFrequently: true });
        const read = (share, parts) => {
          const got = window.sceneDev.loadBehind(r, f, share, parts, off);
          window.sceneDev.show(0, 'none');
          pc.clearRect(0, 0, W, H);
          pc.drawImage(stage, 0, 0);
          return { got, data: pc.getImageData(0, 0, W, H).data };
        };
        const cutOf = (got) => {
          const bx0 = Math.max(0, Math.floor(got.x - room.beside * got.pxPerL)), bx1 = Math.min(W, Math.ceil(got.x + room.beside * got.pxPerL));
          const by0 = Math.max(0, Math.floor(got.y - room.above * got.pxPerL)), by1 = Math.min(H, Math.ceil(got.y + room.below * got.pxPerL));
          const cut = document.createElement('canvas');
          cut.width = bx1 - bx0; cut.height = by1 - by0;
          cut.getContext('2d').drawImage(stage, bx0, by0, cut.width, cut.height, 0, 0, cut.width, cut.height);
          return { url: cut.toDataURL('image/png'), box: [bx0, by0, bx1, by1] };
        };
        const differs = (p, q, i) => p[i] !== q[i] || p[i + 1] !== q[i + 1] || p[i + 2] !== q[i + 2];
        const none = read(0, 'none');
        const body = read(0, 'body');
        const bodyCut = cutOf(body.got);
        const solid = read(0, 'solid');
        const solidCut = cutOf(solid.got);
        let bodyPx = 0, solidPx = 0, top = Infinity, foot = -Infinity;
        for (let i = 0; i < none.data.length; i += 4) {
          if (differs(none.data, body.data, i)) {
            bodyPx++;
            const y = Math.floor(i / 4 / W);
            if (y < top) top = y;
            if (y > foot) foot = y;
          }
          if (differs(none.data, solid.data, i)) solidPx++;
        }
        const at = [];
        for (const share of list) {
          const both = read(share, 'both');
          const cut = cutOf(both.got);
          let seen = 0, whole = 0, solidChanged = 0, rows = new Set();
          for (let i = 0; i < none.data.length; i += 4) {
            const inBody = differs(none.data, body.data, i);
            const changed = differs(solid.data, both.data, i);
            if (inBody && changed) { seen++; rows.add(Math.floor(i / 4 / W)); }
            if (inBody && !differs(body.data, both.data, i)) whole++;
            if (!inBody && changed) solidChanged++;
          }
          at.push({ share, reckoned: both.got.reckoned, gives: both.got.gives, seen, seenRows: rows.size, whole, solidChanged, url: cut.url, box: cut.box, pxPerL: both.got.pxPerL, body: both.got.body });
        }
        return { bodyPx, bodyRows: bodyPx ? foot - top + 1 : 0, solidPx, bodyUrl: bodyCut.url, solidUrl: solidCut.url, at };
      }, [ROW, frame, shares, ROOM, aside]);
      const short = `${frame.split('/').pop()}-aside-${aside}`;
      const solid = { frame, aside, bodyPx: shot.bodyPx, bodyRows: shot.bodyRows, solidPx: shot.solidPx, reckoned: shot.at[0].reckoned, pxPerL: shot.at[0].pxPerL, body: shot.at[0].body, cutBox: shot.at[0].box, files: {}, shares: [] };
      if (!(shot.bodyPx > 0)) fail(`${name}, ${frame}: the body paints no pixel`);
      if (!(shot.solidPx > 0)) fail(`${name}, ${frame}: the solid paints no pixel`);
      const put = (key, url) => {
        const bytes = pngBytes(url);
        const file = `${OUT}/${name}-${short}-${key}-100.${STILL_KIND}`;
        writeFileSync(at(file), bytes);
        solid.files[key] = { file, sha256: createHash('sha256').update(bytes).digest('hex') };
      };
      put('body', shot.bodyUrl);
      put('solid', shot.solidUrl);
      for (const s of shot.at) {
        put(`share-${s.share}`, s.url);
        solid.shares.push({ share: s.share, gives: s.gives, seen: s.seen, seenRows: s.seenRows, whole: s.whole, solidChanged: s.solidChanged });
        console.log(`behind still: ${name}, ${short}, share ${s.share}: reckoned ${s.reckoned.toFixed(4)}; gives way ${s.gives}; the body paints ${shot.bodyPx} px in ${shot.bodyRows} rows, seen in ${s.seen} (${s.seenRows} rows), whole in ${s.whole}; the solid changed in ${s.solidChanged} px outside the body's`);
        // A solid that gives way is thinned over its foot: the picture and the reckoning say the same.
        if (s.gives !== (s.solidChanged > 0 || s.seen > shot.at[0].seen)) fail(`${name}, ${frame}, share ${s.share}: the reckoning says the solid ${s.gives ? 'gives way' : 'stands whole'} and the picture says not`);
      }
      row.solids.push(solid);
    }
    if (errors.length || outside.length) fail(`${name}: errors ${errors.join(' | ') || 'none'}; outside ${outside.join(' ') || 'none'}`);
    facts.windows.push(row);
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify(facts, null, 2) + '\n');
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
