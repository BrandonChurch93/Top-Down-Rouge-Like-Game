// The stills and the measure of a map wall's foot under the danger marks (kit/REQUESTS.md R116; the lead's
// order of Dec 4, 2026, 8:22 PM MT), from the dev page (dev/index.html):
//   node src/scenes/level/dev/wall-foot-still.mjs [--windows wide,phoneUpright] [--stills wide,phoneUpright] [--level LA1.1]
// The demo state with a legal ground of the Courtyard's size laid on it by hand and, at its upper wall's foot,
// a ring that strikes and a lane in its tell (dev.ts, loadWallFoot); the game's packs entered on the page, so
// the painters of src/world/ answer. It is no ride of the rules.
// Per window six pictures of the same state, each read back whole from the canvas:
//   bare (the foot painted by nothing: the picture before R116), without and with the marks;
//   now (the game as built: the foot right after the ground), without and with the marks;
//   over (the RED CONTROL: the foot laid with the wall above, after the marks), without and with the marks.
// THE MEASURE: where the foot paints (bare against now, no marks) and a mark paints (bare, without against
// with), in how many of those pixels the mark is seen with the foot (now, without against with) and in how
// many under the control; and in how many pixels now and the control differ.
// It FAILS where the foot's painter is not named, where the foot or a mark paints nothing, where no pixel is
// both's, where now and the control are one picture, or where before and now are: a sheet of two states that
// are the same picture is not written.
// The stills (100 percent, the cut about the marks; before, the control, now) go to out/work/scene/r116/
// (git ignores it) with FACTS.json.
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
const names = typeof a.windows === 'string' ? a.windows.split(',') : judged;
for (const n of names) if (!judged.includes(n)) { console.error(`wall-foot still: there is no window "${n}" in config/showcase.json: the windows are ${judged.join(', ')}`); process.exit(1); }
const stills = typeof a.stills === 'string' ? a.stills.split(',') : ['wide', 'phoneUpright'];
const level = typeof a.level === 'string' ? a.level : 'LA1.1';
// The script's own framing: the room about the marks in L, above the face and beside and below them.
const ROOM = { above: 1.5, about: 0.75 };
const ROW = 'computer';
const OUT = 'out/work/scene/r116';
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
const fail = (why) => { failed = true; console.error(`wall-foot still: FAILED: ${why}`); };
const facts = { level, browser: version, drawing, windows: [] };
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
    const shot = await page.evaluate(([r, room, wantStill]) => {
      const stage = document.querySelector('canvas');
      const W = stage.width, H = stage.height;
      const plain = document.createElement('canvas');
      plain.width = W; plain.height = H;
      const pc = plain.getContext('2d', { willReadFrequently: true });
      const data = {};
      const cuts = {};
      let got = null;
      let box = null;
      for (const mode of ['bare', 'now', 'over']) {
        for (const marks of [false, true]) {
          got = window.sceneDev.loadWallFoot(r, mode, marks);
          window.sceneDev.show(0, 'none');
          pc.clearRect(0, 0, W, H);
          pc.drawImage(stage, 0, 0);
          data[mode + (marks ? 'Marks' : '')] = pc.getImageData(0, 0, W, H).data;
          if (marks && wantStill) {
            const pad = room.about * got.pxPerL;
            const bx0 = Math.max(0, Math.floor(got.ringX - got.ringPx - pad)), bx1 = Math.min(W, Math.ceil(got.laneX1 + pad));
            const by0 = Math.max(0, Math.floor(got.faceY - room.above * got.pxPerL)), by1 = Math.min(H, Math.ceil(Math.max(got.ringY + got.ringPx, got.laneY + got.laneHalfPx) + pad));
            box = [bx0, by0, bx1, by1];
            const cut = document.createElement('canvas');
            cut.width = bx1 - bx0; cut.height = by1 - by0;
            cut.getContext('2d').drawImage(stage, bx0, by0, cut.width, cut.height, 0, 0, cut.width, cut.height);
            cuts[mode] = cut;
          }
        }
      }
      // Leave the page as the game names its painters.
      window.sceneDev.loadWallFoot(r, 'now', false);
      const differs = (p, q, i) => p[i] !== q[i] || p[i + 1] !== q[i + 1] || p[i + 2] !== q[i + 2];
      const count = (p, q) => {
        let n = 0, most = 0, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (let i = 0; i < p.length; i += 4) {
          const d = Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2]));
          if (d === 0) continue;
          n++;
          if (d > most) most = d;
          const x = (i / 4) % W, y = Math.floor(i / 4 / W);
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
        return { count: n, most, box: n ? [x0, y0, x1 + 1, y1 + 1] : null };
      };
      // Where the foot paints and a mark paints, and in how many of those pixels the mark is seen.
      let both = 0, seenNow = 0, seenOver = 0, belowFace = 0;
      const face = Math.round(got.faceY);
      for (let i = 0; i < data.bare.length; i += 4) {
        if (!differs(data.bare, data.now, i) || !differs(data.bare, data.bareMarks, i)) continue;
        both++;
        if (Math.floor(i / 4 / W) >= face) belowFace++;
        if (differs(data.now, data.nowMarks, i)) seenNow++;
        if (differs(data.over, data.overMarks, i)) seenOver++;
      }
      const measures = {
        foot: count(data.bare, data.now), mark: count(data.bare, data.bareMarks), both, bothBelowFace: belowFace, seenNow, seenOver,
        nowAgainstControl: count(data.nowMarks, data.overMarks), beforeAgainstNow: count(data.bareMarks, data.nowMarks),
        footUnderAgainstFootOver: count(data.now, data.over),
      };
      let sheet = null;
      const urls = {};
      if (wantStill) {
        // The sheet: before (bare), the red control (over), now; one under the other where a cut is wider than
        // high, else side by side. No word is laid on it (the page names no typeface): the report says the order.
        const GAP = 6;
        const one = cuts.bare;
        const down = one.width > one.height;
        const s = document.createElement('canvas');
        s.width = down ? one.width : one.width * 3 + GAP * 2; s.height = down ? one.height * 3 + GAP * 2 : one.height;
        const c = s.getContext('2d');
        c.fillStyle = '#101014'; c.fillRect(0, 0, s.width, s.height);
        ['bare', 'over', 'now'].forEach((mode, i) => { c.drawImage(cuts[mode], down ? 0 : i * (one.width + GAP), down ? i * (one.height + GAP) : 0); });
        sheet = s.toDataURL('image/png');
        for (const mode of Object.keys(cuts)) urls[mode] = cuts[mode].toDataURL('image/png');
      }
      return { got, box, measures, urls, sheet };
    }, [ROW, ROOM, stills.includes(name)]);
    const m = shot.measures;
    const row = { window: name, width, height, ...shot.got, cutBox: shot.box, measures: m, files: {} };
    console.log(`wall-foot still: ${name}: the foot paints ${m.foot.count} px, the marks ${m.mark.count} px, both ${m.both} px (${m.bothBelowFace} on the ground's side of the face); the mark is seen in ${m.seenNow} of them now, in ${m.seenOver} under the control; now against the control ${m.nowAgainstControl.count} px differ, most ${m.nowAgainstControl.most} of 255, box ${JSON.stringify(m.nowAgainstControl.box)}; before against now ${m.beforeAgainstNow.count} px; foot under against foot over, no marks, ${m.footUnderAgainstFootOver.count} px`);
    let good = true;
    const need = (ok, why) => { if (!ok) { good = false; fail(`${name}: ${why}`); } };
    need(shot.got.footNamed, 'the game names no painter for the foot that is not the wall\'s');
    need(shot.got.hazards === 2, `the state holds ${shot.got.hazards} marks, not the two laid`);
    need(m.foot.count > 0, 'the foot paints no pixel');
    need(m.mark.count > 0, 'the marks paint no pixel');
    need(m.both > 0, 'no pixel is painted by the foot and by a mark: the marks do not stand at the foot');
    need(m.nowAgainstControl.count > 0, 'now and the red control are one picture');
    need(m.beforeAgainstNow.count > 0, 'before and now are one picture');
    need(m.seenNow > m.seenOver, `the mark is seen in no more pixels of the foot now (${m.seenNow}) than under the control (${m.seenOver})`);
    if (stills.includes(name) && good) {
      for (const mode of Object.keys(shot.urls)) {
        const bytes = pngBytes(shot.urls[mode]);
        const file = `${OUT}/${name}-${mode}-100.${STILL_KIND}`;
        writeFileSync(at(file), bytes);
        row.files[mode] = { file, sha256: createHash('sha256').update(bytes).digest('hex') };
      }
      const bytes = pngBytes(shot.sheet);
      const file = `${OUT}/${name}-PAIR.${STILL_KIND}`;
      writeFileSync(at(file), bytes);
      row.sheet = { file, sha256: createHash('sha256').update(bytes).digest('hex') };
      console.log(`wall-foot still: ${file}`);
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
