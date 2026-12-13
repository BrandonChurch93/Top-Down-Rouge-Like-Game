// Every key of one act of a painted body, through the app's door, as one strip: the run of the real rules on
// the level page (tell.html: `install`, the door's `enter`, the scene's own painters), a committed replay ridden
// to one act of a card, and from its first tick on ONE LOOK A TICK. The first picture in which the body's own
// painter lays a key not laid before is kept and cut about the body; the strip (strip.py, a proof sheet: JPEG
// of quality 92) lays the cuts in the order they were drawn, each with its key and its tick.
//   node src/world/sheets/dev/strip.mjs --look enemy_la1_siege_breaker_ogre --what "Siege-Breaker Ogre" \
//     --replay judged/la1-1-none-seed-20261203-wide.json --teller boss --card B1 --clips charge
//   --clips charge       the keys looked for: every key of the body's part in the pack whose clip's name begins so
//   --act 0              which of the card's acts on the ride (0 the first)
//   --ticks 900          the most ticks ridden after the act's first before it gives up
//   --radii 5 --times 2  the cut: a square of this many of the body's radii a side, drawn this many times larger
//   --window wide --base /assets/ --out out/work/sheets/proof
// Exit 0 only when EVERY such key of the pack was laid by the body's painter on the ride and no checkpoint of
// the file was missed; the keys never laid are named. It reads no clock and no random number of its own.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const name = typeof a.window === 'string' ? a.window : 'wide';
if (!cfg.windows[name] || typeof cfg.windows[name] !== 'object') { console.error(`strip: there is no window "${name}" in config/showcase.json`); process.exit(1); }
const { width, height } = cfg.windows[name];
const need = (k) => { if (typeof a[k] !== 'string') { console.error(`strip: --${k} is needed`); process.exit(1); } return a[k]; };
const look = need('look'), what = typeof a.what === 'string' ? a.what : look, teller = need('teller'), card = need('card'), clips = need('clips');
const num = (v, d) => (typeof v === 'string' ? Number(v) : d);
const nth = num(a.act, 0), most = num(a.ticks, 900), radii = num(a.radii, 5), times = num(a.times, 2);
const replay = { path: need('replay') };
replay.text = readFileSync(at(replay.path));
const file = JSON.parse(replay.text.toString('utf8'));
// no folder typed: under out/work/ (git leaves it out); the committed proofs are made again only by a typed `--out pipeline/art/proof`
const OUT = typeof a.out === 'string' ? a.out : 'out/work/sheets/proof';
const packBase = typeof a.base === 'string' ? a.base : '/assets/';
const PAGE = '/src/world/sheets/dev/tell.html';
const ALPHA = 0.5;
const WORK = 'out/work/sheets/strip';

const git = (...c) => spawnSync('git', c, { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error', appType: 'mpa',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/sheets/dev/tell.html'] },
  cacheDir: at('out/work/sheets/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
try {
  mkdirSync(at(OUT), { recursive: true });
  mkdirSync(at(WORK), { recursive: true });
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const outside = [], errors = [];
  const page = await context.newPage();
  page.setDefaultTimeout(0);
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    outside.push(url);
    return route.abort();
  });
  page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(base + PAGE);
  await page.waitForFunction(() => Boolean(window.sheetsLevel) && Boolean(window.sheetsTell), null, { timeout: 60000 }).catch(() => { throw new Error(`the page did not start: ${errors.join(' | ') || 'no error was given'}`); });
  await page.evaluate(([f]) => window.sheetsLevel.startReplay(f), [file]);
  const door = await page.evaluate(([b]) => window.sheetsLevel.world(b), [packBase]);
  if (!door.ready || !door.stood || door.faults.length) throw new Error(`the door did not stand: ${JSON.stringify(door)}`);
  const watch = await page.evaluate(([l, f, g]) => window.sheetsTell.watch(l, f, g), [look, [teller], [door.level.split('.')[0], door.pack.toUpperCase()]]);
  if (!watch.forms.length || watch.ground === null) throw new Error(`nothing to watch: ${JSON.stringify(watch)}`);
  const hz = await page.evaluate(() => window.sheetsTell.hz());

  // the keys asked for: the pack's own list, of the part the body's first key is of (read after the first look)
  const pack = JSON.parse(readFileSync(at(`public${packBase}${door.pack}/pack.json`), 'utf8'));
  const own = (k) => !/\/(edge|rim|flash|head|nohead)-/.test(k) && !/shadow/.test(k);
  const clipOf = (k) => (k.split('/').pop() ?? '').replace(/-\d+$/, '');

  const acts = (await page.evaluate(([f, tf]) => window.sheetsLevel.actsIn(f, tf, 'tell'), [file, teller])).filter((x) => String(x.card).includes(card));
  if (nth >= acts.length) throw new Error(`--card "${card}" --act ${nth}: the ride holds ${acts.length} such acts`);
  const act = acts[nth];
  console.log(`strip: ${replay.path}: ${acts.length} acts "tell" of form ${teller}, card "${card}"; act ${nth} is body ${act.id} (${act.body}), ticks ${act.since} to ${act.until}`);

  const kept = [], laid = [];
  let asked = null, part = '', last = '';
  for (let tick = act.since; tick <= act.since + most; tick++) {
    const went = await page.evaluate(([sec]) => window.sheetsLevel.rideTo(sec), [tick / hz]);
    if (went.end !== 'reached') { console.log(`strip: the ride ended at tick ${went.tick} (${went.end})`); break; }
    const got = await page.evaluate(([al]) => window.sheetsTell.look(al), [ALPHA]);
    const b = got.bodies.find((x) => x.id === act.id);
    if (!b) { console.log(`strip: the body ${act.id} is in no picture from tick ${went.tick} on`); break; }
    const key = await page.evaluate(([x]) => window.sheetsTell.ownFrame(x), [b]);
    if (key === '') continue;
    if (asked === null) {
      part = key.split('/')[0];
      asked = Object.keys(pack.frames).filter((k) => k.startsWith(`${part}/`) && own(k) && clipOf(k).startsWith(clips)).sort();
      if (!asked.length) throw new Error(`the pack "${door.pack}" holds no key of ${part} whose clip begins "${clips}"`);
    }
    if (key !== last) { laid.push({ tick: went.tick, key: key.split('/')[1], state: b.state, card: b.card }); last = key; }
    if (!asked.includes(key) || kept.some((k) => k.key === key)) { if (kept.length === asked.length) break; continue; }
    const bytes = pngBytes(await page.evaluate(([al]) => window.sheetsLevel.png(al), [ALPHA]));
    const still = `${WORK}/${key.replace('/', '--')}-tick-${went.tick}.png`;
    writeFileSync(at(still), bytes);
    kept.push({ key, tick: went.tick, state: b.state, card: b.card, share: b.share, px: b.px, py: b.py, rPx: b.rPx, facing: b.facing, frames: b.frames, still, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') });
    console.log(`strip: tick ${went.tick}: ${key} (state ${b.state}, card "${b.card ?? ''}"), the body at (${Math.round(b.px)}, ${Math.round(b.py)}), radius ${b.rPx.toFixed(1)} px`);
  }
  const held = await page.evaluate(() => window.sheetsLevel.held());
  const never = (asked ?? []).filter((k) => !kept.some((x) => x.key === k));
  if (!kept.length) throw new Error('no key was laid');
  const slug = `${what.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${clips}-strip`;
  const facts = {
    made: `node src/world/sheets/dev/strip.mjs --look ${look} --what "${what}" --replay ${replay.path} --teller ${teller} --card "${card}" --clips ${clips}${nth ? ` --act ${nth}` : ''}${typeof a.radii === 'string' ? ` --radii ${radii}` : ''}${typeof a.times === 'string' ? ` --times ${times}` : ''}${name !== 'wide' ? ` --window ${name}` : ''}`,
    tree: git('rev-parse', 'HEAD^{tree}'), head: git('rev-parse', 'HEAD'), browser: version, drawing, window: name, width, height,
    seed: file.seed, ride: { path: replay.path, sha256: createHash('sha256').update(replay.text).digest('hex'), steps: file.steps, checkpoints: held },
    door, act, part, asked, never, radii, times, laid, kept, outside: outside.length, errors,
  };
  const factsPath = `${OUT}/${slug}.json`;
  writeFileSync(at(factsPath), `${JSON.stringify(facts, null, 2)}\n`);
  const sheet = spawnSync('python3', [at('src/world/sheets/dev/strip.py'), at(factsPath), at(OUT), what], { cwd: ROOT, encoding: 'utf8' });
  process.stdout.write(sheet.stdout);
  if (sheet.status !== 0) throw new Error(`strip.py: ${sheet.stderr}`);
  console.log(`strip: ${kept.length} of the ${asked.length} keys of ${part} whose clip begins "${clips}" were laid by the body's own painter, ticks ${kept[0].tick} to ${kept[kept.length - 1].tick}; the keys in the order laid: ${laid.map((l) => `${l.key}@${l.tick}`).join(' ')}`);
  console.log(`strip: checkpoints: ${held === null ? 'none' : `${held.equal} of the ${held.passed} passed are the file's (the file holds ${held.of})`}`);
  if (never.length || errors.length || outside.length || (held !== null && held.equal !== held.passed)) { failed = true; console.error(`strip: FAULT never laid: ${never.join(', ') || 'none'}; ${errors.join(' | ')}`); }
} catch (e) {
  failed = true;
  console.error(`strip: ${e.message}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
