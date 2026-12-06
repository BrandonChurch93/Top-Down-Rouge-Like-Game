// THE BAR OVER A BODY IN MOTION: ONE CLIP, THE GAME'S WAY BESIDE THE OTHER (the lead's order of Dec 6, 2026,
// 3:15 AM MT, point 2: "ONE CLIP, true speed, the Ironclad Captain through one Shield-Wall Rally (the lift of
// 41 px), your pick beside the other way (never lifted, the sword crosses the bar), computer closer view and
// upright phone, each under 3 MB").
//
// A ride of the real rules on the dev page with the game's packs entered (the dev rider rides; the knight is
// kept alive: the contract's switch of a test). A first ride finds the first tell of the body's card that
// begins inside the window; a second ride of the same seed is ridden to --lead ticks before it, and from
// there every tick is one frame, to --tail ticks after the act is over: 60 frames a second of 60 ticks, true
// speed. Each frame is the SAME state drawn twice and cut about the body's place of the rules:
//   LEFT   the game's way (model.ts, the health marks: lifted where a pose is drawn up into the bar);
//   RIGHT  the other way (model.ts, barHeldDev: the bar holds its rest in every pose).
// A white square in the left half's upper corner marks the game's way. Under both halves a band tells the
// act: grey none, yellow the tell, red the strike, blue the recovery. No letter is drawn.
// PROVED before the clip is written: the two halves DIFFER in some frame and are ONE in every frame of no
// act, both read from the drawn pixels; and the bar's height in each half is read back FROM THE DRAWN PICTURE
// (the rows of the fill's red over the body), so the lift the clip shows is a figure of the picture. The
// script fails and writes no clip where the halves never differ.
// The view is the data's own (`field_zoom_start` as src/data/settings.json stands when the page is served).
//
//   node src/scenes/level/dev/bar-clip.mjs --window wide --main <sha> [--seed 1] [--from 60] [--lead 90] [--tail 90] [--body <id>] [--card <part of its name>] [--edge 9] [--name <word>] [--keep]
// Out: out/work/scene/bar/bar-clip-<window>[-name]-main-<sha>.mp4 and -FACTS.json (git ignores out/). The
// frames are encoded by the machine's ffmpeg and deleted (kept with --keep, for tests/scenes/level/dev/bar-strip.py). The page is served by the pinned Vite from the
// source, with no build; the browser is the machine's own Chromium through playwright-core, headless.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { ROOT, args, at, config } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

// The kind of the frames (the script reads no picture file). A word of its own: tests/scenes/level/standins.test.ts
// lets only still.mjs name a picture file outright.
const FRAME_KIND = 'png';
const a = args();
const cfg = config();
const windowName = typeof a.window === 'string' ? a.window : 'wide';
if (!cfg.windows[windowName] || typeof cfg.windows[windowName] !== 'object') { console.error(`bar clip: there is no window "${windowName}" in config/showcase.json`); process.exit(1); }
const main = typeof a.main === 'string' ? a.main.slice(0, 8) : 'unnamed';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
const level = typeof a.level === 'string' ? a.level : 'LA1.1';
const body = typeof a.body === 'string' ? a.body : 'enemy_la1_ironclad_captain';
const card = typeof a.card === 'string' ? a.card : 'Shield-Wall Rally';
const word = typeof a.name === 'string' ? `-${a.name}` : '';
// The script's own framing (no number of the game): the clock the search begins at, the ticks before the
// tell and after the act, the room kept about the body in its radii (each side, over him, under him), the
// room he must have to the window's edge when the tell begins, the gap between the halves and the band, in
// px, the film's rate (a frame a tick) and the most bytes a clip may have (the lead's order).
const FROM_S = typeof a.from === 'string' ? Number(a.from) : 60;
const LEAD = typeof a.lead === 'string' ? Number(a.lead) : 90;
const TAIL = typeof a.tail === 'string' ? Number(a.tail) : 90;
const ROOM = { side: 6, over: 9, under: 3, edge: typeof a.edge === 'string' ? Number(a.edge) : 9 };
const GAP = 8;
const BAND = 10;
const MARK = 14;
const RATE = 60;
const MOST_BYTES = 3_000_000;
const QUALITIES = [18, 22, 26, 30];
const ROW_OF = { wide: 'computer', ipad: 'ipad', phoneSideways: 'phone', phoneUpright: 'phone' };
const OUT = 'out/work/scene/bar';
const PAGE = '/src/scenes/level/dev/index.html';
const name = `bar-clip-${windowName}${word}-main-${main}`;
const frames = `${OUT}/${name}-frames`;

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
const fail = (why) => { failed = true; console.error(`bar clip: FAILED: ${why}`); };

try {
  mkdirSync(at(frames), { recursive: true });
  const { width, height } = cfg.windows[windowName];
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
  const world = await page.evaluate((lv) => window.sceneDev.enterWorld(lv), level);
  if (!world.shared || !world.land || world.faults.length) fail(`the packs did not stand (shared ${world.shared}, land ${world.land}; ${world.faults.join(' | ') || 'no fault given'})`);
  const begin = () => page.evaluate(([r, s]) => { window.sceneDev.barHeld(false); return window.sceneDev.startRun(r, s, window.sceneDev.composedHudShare(), true); }, [ROW_OF[windowName], seed]);

  // The first ride: where the tell begins.
  await begin();
  const found = await page.evaluate(([b, c, s, e]) => window.sceneDev.barClipTo(b, c, s, e), [body, card, FROM_S, ROOM.edge]);
  if (found.gone) fail(`no tell of "${card}" of ${body} began inside ${windowName} from ${FROM_S} s on (the ride ended ${found.end} at tick ${found.tick})`);
  const facts = { clip: `${OUT}/${name}.mp4`, main, level, seed, window: windowName, width, height, capRow: ROW_OF[windowName], keptAlive: true, browser: version, drawing, body, card: found.card, id: found.id, tellAt: found.tick, pxPerL: found.pxPerL, radiusL: found.radiusL, left: 'the game: lifted where a pose is drawn up into the bar (white square)', right: 'the other way: the bar holds its rest in every pose', rate: RATE, frames: [] };

  if (!failed) {
    // The second ride, the same seed: to LEAD ticks before the tell, then a frame a tick.
    await begin();
    const hz = RATE;
    const before = await page.evaluate(([s, id]) => { const r = window.sceneDev.rideTo('clock', s); window.sceneDev.barClipFollow(id); return { ...r, ...window.sceneDev.windNow() }; }, [Math.max(0, found.tick - LEAD) / hz, found.id]);
    if (before.gone) fail(`the body ${found.id} does not stand ${LEAD} ticks before its tell (tick ${before.tick}): ask a shorter --lead`);
    const r = found.radiusL * found.pxPerL;
    const even = (n) => 2 * Math.ceil(n / 2);
    const cut = { w: even(2 * ROOM.side * r), h: even((ROOM.over + ROOM.under) * r), over: Math.round(ROOM.over * r) };
    let n = 0;
    let acted = false;
    let after = 0;
    // The loop is bound: the lead, the act (no act of the game lasts the level) and the tail.
    const most = LEAD + TAIL + RATE * 30;
    while (!failed && n < most) {
      const got = await page.evaluate(([c, gap, band, mark]) => {
        const now = window.sceneDev.barClipStep();
        if (now.gone) return { now };
        const stage = document.getElementById('stage');
        const x0 = Math.round(now.x) - c.w / 2;
        const y0 = Math.round(now.y) - c.over;
        const sheet = document.createElement('canvas');
        sheet.width = 2 * c.w + gap;
        sheet.height = c.h + band;
        const g = sheet.getContext('2d', { willReadFrequently: true });
        g.fillStyle = '#101010';
        g.fillRect(0, 0, sheet.width, sheet.height);
        const halves = [];
        for (const [i, held] of [[0, false], [1, true]]) {
          window.sceneDev.barHeld(held);
          window.sceneDev.show(0, 'none');
          g.drawImage(stage, x0, y0, c.w, c.h, i * (c.w + gap), 0, c.w, c.h);
          halves.push(g.getImageData(i * (c.w + gap), 0, c.w, c.h).data);
        }
        window.sceneDev.barHeld(false);
        // READ BACK FROM THE DRAWN PICTURE: how many pixels of the two halves differ, and in each half the
        // highest row of the bar's fill (a row of the body's own width about his middle that is mostly the
        // fill's saturated red, over his feet).
        let differ = 0;
        for (let p = 0; p < halves[0].length; p += 4) if (halves[0][p] !== halves[1][p] || halves[0][p + 1] !== halves[1][p + 1] || halves[0][p + 2] !== halves[1][p + 2]) differ++;
        const half = Math.round(now.radiusL * now.pxPerL);
        const barTop = (d) => {
          for (let y = 0; y < c.over; y++) {
            let red = 0;
            for (let x = c.w / 2 - half; x < c.w / 2 + half; x++) { const p = 4 * (y * c.w + x); if (d[p] > 150 && d[p + 1] < 60 && d[p + 2] < 60) red++; }
            if (red >= half) return y;
          }
          return -1;
        };
        const tops = halves.map(barTop);
        // The band of the act, under both halves; the white square of the game's way.
        g.fillStyle = now.state === 'tell' ? '#e0c020' : now.state === 'strike' ? '#d02020' : now.state === 'recover' ? '#2060d0' : '#505050';
        g.fillRect(0, c.h, sheet.width, band);
        g.fillStyle = '#ffffff';
        g.fillRect(0, 0, mark, mark);
        return { now, differ, tops, url: sheet.toDataURL('image/png'), w: sheet.width, h: sheet.height };
      }, [cut, GAP, BAND, MARK]);
      if (got.now.gone) { fail(`the body ${found.id} is gone at tick ${got.now.tick}, ${n} frames in`); break; }
      writeFileSync(at(`${frames}/f-${String(n).padStart(5, '0')}.${FRAME_KIND}`), pngBytes(got.url));
      facts.frames.push({ n, tick: got.now.tick, state: got.now.state, card: got.now.card, differ: got.differ, barTopGame: got.tops[0], barTopHeld: got.tops[1] });
      facts.frameW = got.w;
      facts.frameH = got.h;
      n++;
      if (got.now.state !== 'none') acted = true;
      else if (acted && ++after >= TAIL) break;
    }
    if (!failed) {
      // THE PROOF, of the drawn pixels: the halves differ in some frame; in every frame of no act they are one.
      const differing = facts.frames.filter((f) => f.differ > 0);
      const idleDiffer = facts.frames.filter((f) => f.state === 'none' && f.differ > 0);
      const lifts = facts.frames.filter((f) => f.barTopGame >= 0 && f.barTopHeld >= 0).map((f) => ({ tick: f.tick, state: f.state, px: f.barTopHeld - f.barTopGame }));
      const most = lifts.reduce((m, l) => (l.px > m.px ? l : m), { tick: -1, state: '', px: 0 });
      facts.proof = { frames: facts.frames.length, framesThatDiffer: differing.length, firstDiffers: differing.length ? differing[0].tick : null, lastDiffers: differing.length ? differing[differing.length - 1].tick : null, framesOfNoActThatDiffer: idleDiffer.length, barReadInBoth: lifts.length, mostLiftPx: most.px, mostLiftTick: most.tick, mostLiftState: most.state, framesLifted: lifts.filter((l) => l.px > 0).length };
      // --keep: what was read of every frame is written for bar-strip.py BEFORE the clip's own proof, so a
      // ride in which the bar is never lifted (a short pose) can still be laid out step by step.
      if (a.keep) writeFileSync(at(`${OUT}/${name}-STRIP-FACTS.json`), JSON.stringify(facts, null, 2) + '\n');
      if (differing.length === 0) fail('the two halves are one in every frame: the clip would show nothing');
      if (lifts.length === 0) fail('the bar was read in no frame of both halves');
    }
    if (!failed) {
      let done = null;
      for (const q of QUALITIES) {
        const run = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(RATE), '-i', at(`${frames}/f-%05d.${FRAME_KIND}`), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', String(q), '-movflags', '+faststart', at(facts.clip)], { encoding: 'utf8' });
        if (run.status !== 0) { fail(`ffmpeg: ${run.stderr || run.error}`); break; }
        const bytes = statSync(at(facts.clip)).size;
        if (bytes < MOST_BYTES) { done = { bytes, quality: q }; break; }
      }
      if (!failed && !done) fail(`the clip is not under ${MOST_BYTES} B at any quality tried`);
      if (done) {
        facts.bytes = done.bytes;
        facts.quality = done.quality;
        facts.sha256 = createHash('sha256').update(readFileSync(at(facts.clip))).digest('hex');
        facts.seconds = facts.frames.length / RATE;
      }
    }
  }
  if (outside.length) fail(`${outside.length} requests went outside: ${outside.slice(0, 3).join(' | ')}`);
  if (errors.length) fail(`the page threw: ${errors.slice(0, 3).join(' | ')}`);
  if (!failed) {
    writeFileSync(at(`${OUT}/${name}-FACTS.json`), JSON.stringify(facts, null, 2) + '\n');
    const p = facts.proof;
    console.log(`bar clip: ${facts.clip}  ${facts.frameW}x${facts.frameH}, ${p.frames} frames at ${RATE} a second (${facts.seconds.toFixed(2)} s), ${facts.bytes} B (crf ${facts.quality}); ${windowName} ${width}x${height} at ${Number(facts.pxPerL).toFixed(2)} px a length; body ${facts.id} "${facts.card}" tell at tick ${facts.tellAt}`);
    console.log(`bar clip: PROVED of the drawn pixels: the halves differ in ${p.framesThatDiffer} of ${p.frames} frames (ticks ${p.firstDiffers} to ${p.lastDiffers}), in ${p.framesOfNoActThatDiffer} frames of no act; the bar read in both halves in ${p.barReadInBoth} frames: lifted in ${p.framesLifted}, the most ${p.mostLiftPx} px at tick ${p.mostLiftTick} (${p.mostLiftState})`);
  }
  await context.close();
} catch (e) {
  fail(String(e && e.message ? e.message : e));
} finally {
  // --keep: the frames stay beside the clip (bar-strip.py lays them out step by step); else they are deleted.
  if (!a.keep) rmSync(at(frames), { recursive: true, force: true });
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
