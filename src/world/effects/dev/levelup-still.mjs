// STILLS AND FILMS OF THE LEVEL UP MOMENT'S PAINT, from the dev page ./levelup.html (./levelup.ts). Not of the game.
//
//   node src/world/effects/dev/levelup-still.mjs --window wide|phoneUpright --page <folder of standins.py> --shares <shares.json> --out <folder> --asks <file.json>
//
// The asks' file: { "stills": [ { "file": "a.png", "step": 17, "reduce": false, "flashing": "on", "paint": true | false | ["ring"], "words": true, "rest": false } ],
//                   "films":  [ { "file": "a.mp4", "reduce": false, "flashing": "on", "crf": 20, "parts": [ { "from": 0, "to": 90, "times": 1 }, { "from": 0, "to": 90, "times": 4 } ] } ] }
// A film's pictures are drawn step by step and given straight to ffmpeg (no picture of it lies on the disk): 60 a second; a part with `times` 4
// shows each step four pictures long, a quarter of the speed. What each still's frame told and what each part held is written to <out>/facts.json.
// Every request that leaves this machine is refused. No clock is read by the page; a step is drawn when it is asked for.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const name = String(a.window ?? 'wide');
const own = cfg.windows[name];
if (!own) throw new Error(`no window ${name}`);
const PAGE = '/src/world/effects/dev/levelup.html';
const OUT = String(a.out);
mkdirSync(at(OUT), { recursive: true });
const asks = JSON.parse(readFileSync(at(String(a.asks)), 'utf8'));

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/effects/dev/levelup.html'] },
  cacheDir: at(`${OUT}/.vite`),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
try {
  const context = await browser.newContext({ viewport: { width: own.width, height: own.height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const outside = [], errors = [];
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    outside.push(url);
    return route.abort();
  });
  page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(base + PAGE);
  await page.waitForFunction(() => Boolean(window.levelUpDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the page did not start: ${errors.join(' | ') || 'no error was given'}`); });
  const loaded = await page.evaluate(([dir, shares]) => window.levelUpDev.load(dir, shares), [`/${a.page}/${name}`, `/${a.shares}`]);
  if (loaded.window.width !== own.width || loaded.window.height !== own.height) throw new Error('the page\'s folder is not of this window');
  const draw = (ask) => page.evaluate((q) => window.levelUpDev.draw(q), ask);
  const facts = { window: name, width: own.width, height: own.height, browser: version, drawing, rows: loaded.rows, paint: await page.evaluate(() => window.levelUpDev.picks()), stills: [], films: [] };
  for (const s of asks.stills ?? []) {
    const { file, ...ask } = s;
    const got = await draw(ask);
    const bytes = pngBytes(got.url);
    writeFileSync(at(`${OUT}/${file}`), bytes);
    facts.stills.push({ file, ask, sha256: createHash('sha256').update(bytes).digest('hex'), frame: got.frame, held: got.held });
  }
  // The film's coder takes even sides alone: a window of an odd side (the upright phone, 1179 wide) gets one black column or row more, at the right or the foot, said in the facts.
  const even = (n) => n + (n % 2);
  for (const f of asks.films ?? []) {
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '60', '-c:v', 'png', '-i', '-',
      '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2:0:0:black,scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p',
      '-c:v', 'libx264', '-crf', String(f.crf ?? 20), '-preset', 'slow', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
      '-movflags', '+faststart', at(`${OUT}/${f.file}`)], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((ok) => ff.on('close', ok));
    let pictures = 0;
    for (const part of f.parts) {
      for (let step = part.from; step <= part.to; step++) {
        const got = await draw({ step, reduce: f.reduce, flashing: f.flashing, paint: f.paint ?? true });
        const bytes = pngBytes(got.url);
        for (let k = 0; k < part.times; k++) { if (!ff.stdin.write(bytes)) await new Promise((ok) => ff.stdin.once('drain', ok)); pictures++; }
      }
    }
    ff.stdin.end();
    const code = await done;
    if (code !== 0) throw new Error(`ffmpeg left with ${code} on ${f.file}`);
    const bytes = readFileSync(at(`${OUT}/${f.file}`));
    facts.films.push({ ...f, width: even(own.width), height: even(own.height), padded: [even(own.width) - own.width, even(own.height) - own.height], pictures, seconds: pictures / 60, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') });
    console.log(`level up film: ${OUT}/${f.file}  ${pictures} pictures  ${bytes.length} B`);
  }
  facts.outside = outside; facts.errors = errors;
  writeFileSync(at(`${OUT}/${a.facts ?? 'facts.json'}`), JSON.stringify(facts, null, 1) + '\n');
  console.log(`level up stills: ${OUT}  ${facts.stills.length} stills, ${facts.films.length} films, ${errors.length} errors of the page, ${outside.length} requests refused  (${version}, ${drawing})`);
  if (errors.length) { console.error(errors.join('\n')); failed = true; }
} catch (e) {
  console.error(String(e.stack ?? e));
  failed = true;
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
