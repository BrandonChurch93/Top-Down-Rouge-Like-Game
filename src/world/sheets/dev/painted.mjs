// The pair of a painted piece: one tick of the real level (level.html: the build's scene on a run of the real
// rules) stilled twice, first with nothing entered (every thing a stand-in), then with the packs entered, so
// that the painters named for them draw through the seam. Nothing else differs between the two pictures.
//   node src/world/sheets/dev/painted.mjs --what "Boar Raider"       the pair at the wide window into out/work/sheets/proof/
//   --packs common,la1     the packs entered (default: those the painted bodies name)
//   --base /assets/        where the packs lie as the page sees them (default: public/assets/, what the game loads)
//   --door                 the app's way in (R8): `install(base)` and the door's `enter` of the run's level, floor and
//                          bodies together; first a base with no pack is tried, and the level must stay on stand-ins
//   --box x,y,x2,y2        the box of the look at 400 percent (default: where the two stills differ most)
//   --seed 20261202 --at 30 --window wide --out <dir>
// The stills of the game's window are PNG; the look at 400 percent beside them is a JPEG of quality 92 made
// by pair.py from the two.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const name = typeof a.window === 'string' ? a.window : 'wide';
if (!cfg.windows[name] || typeof cfg.windows[name] !== 'object') { console.error(`painted: there is no window "${name}" in config/showcase.json`); process.exit(1); }
const { width, height } = cfg.windows[name];
const what = typeof a.what === 'string' ? a.what : 'painted';
// no folder typed: under out/work/ (git leaves it out); the committed proofs are made again only by a typed `--out pipeline/art/proof`
const OUT = typeof a.out === 'string' ? a.out : 'out/work/sheets/proof';
const LEVEL = '/src/world/sheets/dev/level.html';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 20261202;
const second = typeof a.at === 'string' ? Number(a.at) : 30;
const packBase = typeof a.base === 'string' ? a.base : '/assets/';

const server = await createServer({
  // appType 'mpa': a path that is not there is answered 404, as a plain host of files answers it. Vite's default
  // answers such a path with the root index.html, whose script (src/app/main.ts) this server cannot transform:
  // `virtual:showcase-config` is made by the project's own config, which is not read here (configFile: false).
  configFile: false, root: ROOT, logLevel: 'error', appType: 'mpa',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/sheets/dev/level.html'] },
  cacheDir: at('out/work/sheets/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
try {
  mkdirSync(at(OUT), { recursive: true });
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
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
  await page.goto(base + LEVEL);
  await page.waitForFunction(() => Boolean(window.sheetsLevel), null, { timeout: 60000 }).catch(() => { throw new Error(`the level page did not start: ${errors.join(' | ') || 'no error was given'}`); });
  await page.evaluate(([s]) => window.sheetsLevel.startRun('computer', s), [seed]);
  const got = await page.evaluate(([sec]) => window.sheetsLevel.rideTo(sec), [second]);
  const before = await page.evaluate(() => ({ counts: window.sheetsLevel.show(0.5), bodies: window.sheetsLevel.bodies(), url: window.sheetsLevel.png(0.5) }));
  const stood = {};
  let door = null;
  if (a.door) {
    // no pack on disk: the door answers false, names the fault, and the level stays on its stand-ins
    const none = await page.evaluate(async () => ({ ...(await window.sheetsLevel.world('/no-such-assets/')), counts: window.sheetsLevel.show(0.5) }));
    if (none.stood || none.ready || none.ground || none.counts.pictures || !none.faults.length) throw new Error(`with no pack on disk the door did not keep the stand-ins: ${JSON.stringify(none)}`);
    errors.length = 0;
    const got2 = await page.evaluate(([b]) => window.sheetsLevel.world(b), [packBase]);
    door = { noPack: { stood: none.stood, ready: none.ready, pictures: none.counts.pictures, parts: none.counts.parts, standIns: none.counts.standIns, faults: none.faults }, ...got2 };
    stood.common = got2.ready; stood[got2.pack] = got2.stood;
    if (!got2.ground) throw new Error('the door stood and no painter answers for the ground');
  } else {
    await page.evaluate(() => window.sheetsLevel.bodiesOnly());
    const packs = typeof a.packs === 'string' ? a.packs.split(',') : before.bodies.packs.includes('common') ? before.bodies.packs : ['common', ...before.bodies.packs];
    for (const p of packs) stood[p] = await page.evaluate(([b, n]) => window.sheetsLevel.enter(b, n), [packBase, p]);
  }
  const after = await page.evaluate(() => ({ counts: window.sheetsLevel.show(0.5), bodies: window.sheetsLevel.bodies(), url: window.sheetsLevel.png(0.5) }));
  const files = {};
  for (const [kind, shot] of [['stand-in', before], ['painted', after]]) {
    const bytes = pngBytes(shot.url);
    const file = `${OUT}/Dusk Knight - ${what} ${kind}, seed ${seed} tick ${got.tick} - ${width}x${height}.png`;
    writeFileSync(at(file), bytes);
    files[kind] = { file, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') };
  }
  if (door) {
    // the level's end: the door's leave, and the stand-ins show again
    const left = await page.evaluate(() => { const still = window.sheetsLevel.worldLeave(); return { still, counts: window.sheetsLevel.show(0.5) }; });
    door.left = { entered: left.still, pictures: left.counts.pictures, parts: left.counts.parts };
    if (left.still) throw new Error(`after the door's leave the land's pack still stands: ${JSON.stringify(left)}`);
    // The door keeps the shared pack for the page's life (the effects of every land lie in it): what is still a
    // picture after the leave is of that pack. With it let go too, no picture is left: the level is drawn as
    // with no pack on disk, on its stand-ins and on what code alone paints with no pack (the marks on the ground).
    const bare = await page.evaluate(() => { const still = window.sheetsLevel.leaveShared(); return { still, counts: window.sheetsLevel.show(0.5) }; });
    door.bare = { entered: bare.still, pictures: bare.counts.pictures, parts: bare.counts.parts };
    if (bare.still || bare.counts.pictures || bare.counts.parts !== door.noPack.parts) throw new Error(`with the land's and the shared pack let go the level is not drawn as with no pack on disk (${door.noPack.parts} parts): ${JSON.stringify(bare)}`);
    console.log(`painted: the door: no pack ${JSON.stringify(door.noPack)}; ${door.level} is pack ${door.pack}; left: ${JSON.stringify(door.left)}; the shared pack let go too: ${JSON.stringify(door.bare)}`);
  }
  const painted = Object.entries(after.bodies.looks).filter(([, l]) => l.painted);
  const facts = { made: `node src/world/sheets/dev/painted.mjs --what "${what}"${a.door ? ' --door' : ''}${typeof a.box === 'string' ? ` --box ${a.box}` : ''}`, browser: version, drawing, window: name, width, height, seed, tick: got.tick, door, clockS: got.clockS, end: got.end, packs: stood, base: packBase, named: after.bodies.named, before: { ...before.counts, looks: before.bodies.looks }, after: { ...after.counts, looks: after.bodies.looks }, files, outside: outside.length, errors };
  writeFileSync(at(`${OUT}/${what.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-pair.json`), JSON.stringify(facts, null, 2) + '\n');
  console.log(`painted: ${width}x${height}, seed ${seed}, tick ${got.tick} (${Number(got.clockS).toFixed(2)} s, ${got.end}), bodies ${got.enemies}`);
  console.log(`painted: stand-in: parts ${before.counts.parts}, pictures ${before.counts.pictures}  ${files['stand-in'].file}  ${files['stand-in'].bytes} bytes`);
  console.log(`painted: packs ${JSON.stringify(stood)}; painters named ${after.bodies.named}; looks ${JSON.stringify(after.bodies.looks)}`);
  console.log(`painted: painted:  parts ${after.counts.parts}, pictures ${after.counts.pictures}  ${files.painted.file}  ${files.painted.bytes} bytes`);
  if (got.end !== 'reached' || before.counts.pictures || !after.counts.pictures || !painted.length || Object.values(stood).some((v) => !v) || errors.length || outside.length) { failed = true; console.error(`painted: FAULT ${errors.join(' | ')}`); }
  await context.close();
  if (!failed) {
    const sheet = spawnSync('python3', [at('src/world/sheets/dev/pair.py'), at(files['stand-in'].file), at(files.painted.file), at(OUT), what, ...(typeof a.box === 'string' ? [a.box] : [])], { encoding: 'utf8' });
    process.stdout.write(sheet.stdout);
    if (sheet.status !== 0) { failed = true; process.stderr.write(sheet.stderr); }
  }
} catch (e) {
  failed = true;
  console.error(`painted: ${e.message}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
