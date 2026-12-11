// The builder's own look at the Muster Line's row where it hurts (muster-band.ts; the lead's rulings of Dec 6,
// 2026, 3:14 and 3:19 PM MT), from the dev page (dev/index.html):
//   node src/scenes/level/dev/muster-still.mjs --main SHA [--window wide] [--level LA1.1] [--bare] [--guards] [--box]
// --box lays the live row as the contract's box (dev.ts, loadMuster, `asBox`; the mapper's row O2045).
// --guards lays land 1's three guards on each side by hand (Hazard.figures; row-figures.ts) and adds THEIR
// proof, read back from the drawn picture: the pixels that differ with the figures held aside.
// The row is laid by hand on the demo state (dev.ts, loadMuster): it is NO ride of the rules and no still of
// the game, and the band is the scene's STAND-IN, never shown as art. The game's packs are entered (the
// marks' painter paints the marks and the band as it paints every strike of a lane); --bare enters none (the
// scene's own stand-in marks). Per stop: the whole at 100 percent and the bands cut out larger, and THE PROOF,
// read back from the drawn picture: the pixels that differ with the row's hazards under another name (their
// marks listed, no band). The stills go to out/work/scene/muster/ (git ignores it) with FACTS.json.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { lineWord } from './still-asks.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

// The kind of the stills, kept as a word of its own (tests/scenes/level/standins.test.ts lets only still.mjs name a picture file outright).
const STILL_KIND = 'png';
const a = args();
const cfg = config();
const name = typeof a.window === 'string' ? a.window : 'wide';
if (!cfg.windows[name] || typeof cfg.windows[name] !== 'object') { console.error(`muster still: there is no window "${name}" in config/showcase.json`); process.exit(1); }
const level = typeof a.level === 'string' ? a.level : 'LA1.1';
const bare = Boolean(a.bare);
const guards = Boolean(a.guards);
const box = Boolean(a.box);
// The script's own framing: the share of the march at each still (under 0 the tell), how many times larger the cut is, its room about the bands in their half depths.
const STOPS = [['tell', -1], ['live-third', 1 / 3], ['live-two-thirds', 2 / 3]];
const TIMES = 2;
const ROOM = 3;
const OUT = 'out/work/scene/muster';
const PAGE = '/src/scenes/level/dev/index.html';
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
const facts = [];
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
  if (!bare) {
    const world = await page.evaluate((lv) => window.sceneDev.enterWorld(lv), level);
    if (!world.shared || world.faults.length) throw new Error(`the packs did not stand (shared ${world.shared}, land ${world.land}; ${world.faults.join(' | ') || 'no fault given'})`);
  }
  for (const [label, share] of STOPS) {
    const shot = await page.evaluate(([s, times, room, withGuards, asBox]) => {
      const got = window.sceneDev.loadMuster('computer', s, withGuards, asBox);
      const whole = window.sceneDev.png(0, 'none');
      const proof = window.sceneDev.musterProof();
      const guardsProof = withGuards ? window.sceneDev.guardsProof() : null;
      const stage = document.getElementById('stage');
      const pad = got.halfPx * room;
      const x0 = Math.max(0, Math.floor(got.x0 - pad)), x1 = Math.min(stage.width, Math.ceil(got.x1 + pad));
      const y0 = Math.max(0, Math.floor(got.y0 - pad)), y1 = Math.min(stage.height, Math.ceil(got.y1 + pad));
      const cut = document.createElement('canvas');
      cut.width = Math.max(1, (x1 - x0) * times); cut.height = Math.max(1, (y1 - y0) * times);
      const c = cut.getContext('2d');
      c.imageSmoothingEnabled = false;
      window.sceneDev.show(0, 'none');
      c.drawImage(stage, x0, y0, x1 - x0, y1 - y0, 0, 0, cut.width, cut.height);
      return { got, whole, proof, guardsProof, cut: cut.toDataURL('image/png'), box: [x0, y0, x1, y1] };
    }, [share, TIMES, ROOM, guards, box]);
    if (guards) {
      console.log(`muster still: ${label}: the guards: ${shot.guardsProof.figures} figures in the state; ${shot.guardsProof.differ} pixels differ with them held aside, in x ${shot.guardsProof.x0} to ${shot.guardsProof.x1}, y ${shot.guardsProof.y0} to ${shot.guardsProof.y1}`);
      if (shot.guardsProof.differ <= 0) { failed = true; console.error(`muster still: ${label}: the picture is the same with the guards held aside (${shot.guardsProof.differ}): no guard is drawn`); }
    }
    const live = share >= 0;
    if (live && shot.proof.differ <= 0) { failed = true; console.error(`muster still: ${label}: the picture is the same with the band held aside (${shot.proof.differ}): no band is drawn`); }
    if (!live && shot.proof.differ !== -1) { failed = true; console.error(`muster still: ${label}: a band is listed in the tell (${shot.proof.differ})`); }
    for (const [url, percent, w, h] of [[shot.whole, 100, width, height], [shot.cut, TIMES * 100, (shot.box[2] - shot.box[0]) * TIMES, (shot.box[3] - shot.box[1]) * TIMES]]) {
      const bytes = pngBytes(url);
      const file = `${OUT}/Dusk Knight - STAND-IN, not art - the Muster Line's row laid by hand${box ? ' as a box' : ''}, ${label}${guards ? ', with land 1\'s guards' : ''}${bare ? ', no pack' : ''} - ${name}${percent === 100 ? '' : ` cut at ${percent} percent`} - main ${main} ${line} ${head} - ${w}x${h}.${STILL_KIND}`;
      writeFileSync(at(file), bytes);
      facts.push({ file, sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length, window: name, width: w, height: h, percent, cutBox: percent === 100 ? null : shot.box, proof: shot.proof, guards, box, guardsProof: shot.guardsProof, level, bare, ...shot.got, drawing, browser: version, errors: [...errors], outside: [...outside] });
      console.log(`muster still: ${file}  ${w}x${h} at ${percent} percent, ${bytes.length} B; ${shot.got.phase}, share ${share}; ${shot.proof.differ} pixels differ with the band held aside, in x ${shot.proof.x0} to ${shot.proof.x1}, y ${shot.proof.y0} to ${shot.proof.y1}`);
    }
  }
  if (errors.length || outside.length) { failed = true; console.error(`muster still: ${name}: errors ${errors.join(' | ') || 'none'}; outside ${outside.join(' ') || 'none'}`); }
  await context.close();
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify(facts, null, 2) + '\n');
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
