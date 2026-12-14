// THE FILM OF THE ASH OF THE CROWD CLEARED AT A BOSS'S WARNING (the lead's order of Dec 6, 2026, 2:14 PM MT:
// "The scene keeps the picture of each cleared body 0.4 s, crumpling and fading to grey ... a film";
// game-plan/ENEMIES-bosses.md l.67), from the dev page (dev/index.html):
//   node src/scenes/level/dev/ash-film.mjs --main <sha> [--window wide] [--seed 1] [--lead 45] [--tail 30] [--slow 6]
// A ride of the real rules on the first level with the game's packs entered (dev.ts, ashRide: the wave's
// clock put before the first fight by the director's own quiet before a boss, the knight kept alive, the dev
// rider riding). A first ride finds the tick the rules say fieldCleared; a second ride of the same seed is
// ridden to --lead ticks before it, and from there every tick is one picture (the tick's own, alpha 1), to
// --tail ticks after the ash's time. THE FILM: all of it once at true speed (60 pictures a second of 60
// ticks), then the ticks about the clearing once more with every picture held --slow pictures long.
// PROVED before the film is written, of the drawn pixels (dev.ts, ashProof): in every picture in which the
// scene keeps an ash whose time has not run out the picture differs with the ashes held aside, and on the
// tick it runs out the picture is the same; and the count of ashes on the clearing's
// tick is the rules' own count of bodies left on the screen. The script fails and writes no film otherwise.
// Stills of four ticks are kept beside the film for the eye. The view is the data's own.
// Out: out/work/scene/ash/ (git ignores out/), with FACTS.json. The pictures are encoded by the machine's
// ffmpeg and deleted. The page is served by the pinned Vite from the source, with no build; the browser is
// the machine's own Chromium through playwright-core, headless.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { ROOT, args, at, config } from '../../../../tools/lib.mjs';
import { lineWord } from './still-asks.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

// The kind of the pictures (the script reads no picture file). A word of its own: tests/scenes/level/standins.test.ts
// lets only still.mjs name a picture file outright.
const FRAME_KIND = 'png';
// The film's pictures are kept on the disk as JPEG at this quality until they are encoded (a tenth of the room of
// the other kind: the disk is small); the stills for the eye are the canvas's own, unpacked.
const FILM_KIND = 'jpeg';
const FILM_QUALITY = 0.95;
const a = args();
const cfg = config();
const windowName = typeof a.window === 'string' ? a.window : 'wide';
if (!cfg.windows[windowName] || typeof cfg.windows[windowName] !== 'object') { console.error(`ash film: there is no window "${windowName}" in config/showcase.json`); process.exit(1); }
const main = typeof a.main === 'string' ? a.main.slice(0, 8) : 'unnamed';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
// The script's own framing (no number of the game): the ticks before the clearing and after the ash, how many
// pictures long a picture is held in the slow part and how many ticks about the ash it holds, the film's rate
// (a picture a tick), the most steps of a ride, the most bytes of a film (the lead's order), the qualities tried.
const LEAD = typeof a.lead === 'string' ? Number(a.lead) : 45;
const TAIL = typeof a.tail === 'string' ? Number(a.tail) : 30;
const SLOW = typeof a.slow === 'string' ? Number(a.slow) : 6;
const ABOUT = 6;
// The most steps a film may stand on held ticks (a screen that halts the field).
const HELD = 600;
const RATE = 60;
const MOST = 40000;
const MOST_BYTES = 3_000_000;
const QUALITIES = [20, 24, 28, 32, 36];
const ROW_OF = { wide: 'computer', ipad: 'ipad', phoneSideways: 'phone', phoneUpright: 'phone' };
const OUT = 'out/work/scene/ash';
const PAGE = '/src/scenes/level/dev/index.html';
const head = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim().slice(0, 8);
const branch = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();
// The line's name as a word of a file's name (still-asks.mjs, lineWord).
const line = lineWord(branch);
const frames = `${OUT}/frames-${windowName}`;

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
const fail = (why) => { failed = true; console.error(`ash film: FAILED: ${why}`); };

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
  const ride = (to) => page.evaluate(([r, s, t, m]) => window.sceneDev.ashRide(r, s, window.sceneDev.composedHudShare(), t, m), [ROW_OF[windowName], seed, to, MOST]);

  // The first ride: the tick of the clearing. The level is the data's; its packs are entered after it is known.
  const found = await ride(-1);
  if (!found.found) fail(`no clearing was reached (${found.end}, ${found.steps} steps, tick ${found.tick})`);
  else {
    const world = await page.evaluate((lv) => window.sceneDev.enterWorld(lv), found.level);
    if (!world.shared || !world.land || world.faults.length) fail(`the packs did not stand (shared ${world.shared}, land ${world.land}; ${world.faults.join(' | ') || 'no fault given'})`);
    const at0 = found.clearedAt;
    // How many ticks of the world an ash is kept, counted on the ride itself (a screen that halts the field holds the
    // clock, and the ash with it: a step is not always a tick).
    const ashTicks = found.ashes > 0 ? await page.evaluate(([t, m]) => { let n = 0; let now = window.sceneDev.ashNow(); while (now.ashes > 0 && n < m) { now = window.sceneDev.ashStep(); n++; } return now.tick - t; }, [at0, MOST]) : 0;
    if (found.ashes !== found.left) fail(`on the clearing's tick the scene keeps ${found.ashes} ashes and the rules left ${found.left} bodies on the screen`);
    if (found.left <= 0) fail('the rules left no body on the screen: there is nothing to film');
    // The second ride, the same seed: to LEAD ticks before the clearing, then a picture a tick.
    const second = await ride(Math.max(0, at0 - LEAD));
    const facts = { main, branch, head, level: found.level, seed, window: windowName, width, height, capRow: ROW_OF[windowName], keptAlive: true, browser: version, drawing, clearedAt: at0, left: found.left, removed: found.removed, ashTicks, zoom: found.zoom, pxPerL: found.pxPerL, lead: LEAD, tail: TAIL, slow: SLOW, frames: [], stills: [] };
    const last = at0 + ashTicks + TAIL;
    const keep = new Set([at0 - 1, at0 + Math.floor(ashTicks / 4), at0 + Math.floor(ashTicks / 2), at0 + ashTicks - 2]);
    let now = second;
    let n = 0;
    while (!failed && now.tick < last && n < HELD + LEAD + ashTicks + TAIL) {
      const got = await page.evaluate(([kind, q, stills]) => { const now = window.sceneDev.ashStep(); const proof = window.sceneDev.ashProof(); const url = stills.includes(now.tick) ? window.sceneDev.png(1, 'none') : ''; window.sceneDev.show(1, 'none'); return { now, url, film: document.getElementById('stage').toDataURL(`image/${kind}`, q), proof }; }, [FILM_KIND, FILM_QUALITY, [...keep]]);
      now = got.now;
      writeFileSync(at(`${frames}/f-${String(n).padStart(5, '0')}.${FILM_KIND}`), Buffer.from(got.film.slice(got.film.indexOf(',') + 1), 'base64'));
      facts.frames.push({ n, tick: now.tick, ashes: now.ashes, enemies: now.enemies, differ: got.proof.differ, stage: now.stage });
      if (got.url !== '') {
        const bytes = pngBytes(got.url);
        const still = `${OUT}/Dusk Knight - the cleared crowd's ash at a boss's warning - ${found.level} tick ${now.tick} (${now.tick - at0} of the ash) ${windowName} - main ${main} ${line} ${head} - ${width}x${height}.${FRAME_KIND}`;
        writeFileSync(at(still), bytes);
        facts.stills.push({ file: still, tick: now.tick, ashes: now.ashes, sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length });
      }
      n++;
    }
    if (!failed) {
      // THE PROOF, of the drawn pixels.
      // A picture is the tick's own (alpha 1): on the last tick an ash is kept its share has run out, and it is
      // in the picture no more. So every kept tick but the last must differ, and the last must be the same.
      const withAsh = facts.frames.filter((f) => f.ashes > 0 && f.tick < at0 + ashTicks - 1);
      const same = withAsh.filter((f) => f.differ <= 0);
      const spent = facts.frames.filter((f) => f.ashes > 0 && f.tick >= at0 + ashTicks - 1 && f.differ !== 0);
      if (spent.length > 0) fail(`an ash whose time has run out is still in the picture (ticks ${spent.map((f) => f.tick).join(', ')})`);
      const heard = facts.frames.find((f) => f.tick === at0);
      facts.proof = { frames: facts.frames.length, heldOnTheClearingTick: facts.frames.filter((f) => f.tick === at0).length, framesWithAsh: withAsh.length, framesWithAshThatDiffer: withAsh.length - same.length, fewestPixels: withAsh.reduce((m, f) => Math.min(m, f.differ), Infinity), mostPixels: withAsh.reduce((m, f) => Math.max(m, f.differ), 0), ashesOnTheTick: heard ? heard.ashes : -1 };
      if (withAsh.length === 0) fail('no picture of the film holds an ash');
      if (same.length > 0) fail(`in ${same.length} pictures with an ash kept the picture is the same with the ashes held aside (ticks ${same.map((f) => f.tick).join(', ')})`);
      if (!heard || heard.ashes !== found.left) fail(`the second ride keeps ${heard ? heard.ashes : 'no'} ashes on tick ${at0}, the rules left ${found.left}`);
    }
    if (!failed) {
      // The film's pictures in their order: all once, then the ticks about the ash held SLOW pictures each.
      const order = facts.frames.map((f) => f.n);
      // A tick the clock stood on is held once in the slow part (its last picture), not once a step.
      const lastOf = new Map(facts.frames.map((f) => [f.tick, f.n]));
      for (const [tick, at1] of lastOf) if (tick >= at0 - ABOUT && tick <= at0 + ashTicks + ABOUT) for (let i = 0; i < SLOW; i++) order.push(at1);
      // The order is a list for the encoder (its concat reader): each picture and how long it stands; no picture is copied.
      const list = `${frames}/order.txt`;
      writeFileSync(at(list), order.map((from) => `file 'f-${String(from).padStart(5, '0')}.${FILM_KIND}'\nduration ${1 / RATE}\n`).join(''));
      facts.clip = `${OUT}/Dusk Knight - the cleared crowd's ash at a boss's warning - ${found.level} tick ${at0} ${windowName} - main ${main} ${line} ${head} - ${width}x${height}.mp4`;
      let done = null;
      for (const q of QUALITIES) {
        const run = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', at(list), '-vf', `fps=${RATE}`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', String(q), '-movflags', '+faststart', at(facts.clip)], { encoding: 'utf8' });
        if (run.status !== 0) { fail(`ffmpeg: ${run.stderr || run.error}`); break; }
        const bytes = statSync(at(facts.clip)).size;
        if (bytes < MOST_BYTES) { done = { bytes, quality: q }; break; }
      }
      if (!failed && !done) { fail(`the film is not under ${MOST_BYTES} B at any quality tried`); rmSync(at(facts.clip), { force: true }); }
      if (done) {
        facts.bytes = done.bytes;
        facts.quality = done.quality;
        facts.sha256 = createHash('sha256').update(readFileSync(at(facts.clip))).digest('hex');
        facts.pictures = order.length;
        facts.seconds = order.length / RATE;
      }
    }
    if (outside.length) fail(`${outside.length} requests went outside: ${outside.slice(0, 3).join(' | ')}`);
    if (errors.length) fail(`the page threw: ${errors.slice(0, 3).join(' | ')}`);
    if (!failed) {
      writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify(facts, null, 2) + '\n');
      const p = facts.proof;
      console.log(`ash film: ${facts.clip}  ${width}x${height}, ${facts.pictures} pictures at ${RATE} a second (${facts.seconds.toFixed(2)} s: ${p.frames} at true speed, then ticks ${at0 - ABOUT} to ${at0 + ashTicks + ABOUT} held ${SLOW} each), ${facts.bytes} B (crf ${facts.quality}); ${found.level} seed ${seed}, zoom ${found.zoom}`);
      console.log(`ash film: the clearing at tick ${at0}: ${found.removed} bodies taken off, ${found.left} left on the screen, ${p.ashesOnTheTick} ashes kept, ${ashTicks} ticks; the clock stood on that tick for ${p.heldOnTheClearingTick} pictures`);
      console.log(`ash film: PROVED of the drawn pixels: ${p.framesWithAshThatDiffer} of ${p.framesWithAsh} pictures with an ash differ with the ashes held aside (${p.fewestPixels} to ${p.mostPixels} pixels)`);
      for (const s of facts.stills) console.log(`ash film: still ${s.file}  tick ${s.tick}, ${s.ashes} ashes, ${s.bytes} B`);
    }
  }
  await context.close();
} catch (e) {
  fail(String(e && e.message ? e.message : e));
} finally {
  rmSync(at(frames), { recursive: true, force: true });
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
