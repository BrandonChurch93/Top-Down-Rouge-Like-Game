// The stills of the map walls on their dev page (walls.ts): a run of the real rules started at the first
// land's first Walled Courtyard, ridden by the page's own rider (no committed replay) toward the legal
// ground's upper left corner, the camera laid by the page where addendum 016, rule 1 holds it.
//   node tests/world/floors/dev/walls-still.mjs --windows wide,phoneUpright
//   --in 3.2,2.4     how far inside the corner the rider's goal lies, in L (x, y)     --near 0.3
//   --seconds 40     the most seconds of the rules' clock the ride may take           --seed 20261202
//   --own-view     the page lays no camera: the picture is the run's own view at the tick the ride ended, as
//                  the rules of the tree hold it (the wall drawn in the real level); ...-own-... is not in the name
//   --lower          the lower wall (the greater y): the rider's goal `--in` inside the lower corner, or with
//                    --gate under the lower wall's middle; with --own-view alone; the files ...-lower-...
//   --side           a side wall's middle, where its gate stands (BALANCE-feel.md l.307): the rider's goal `--in`'s
//                    x inside the left wall (with --corner right: the right wall) at half the ground's height;
//                    with --own-view alone; the files ...-side-... and ...-right-side-...
//   --bridge         the first land's first Bridge in the Courtyard's place (the plan's table of the map shapes):
//                    the rider goes `--along` L along the way (default 0) and to `--in`'s y inside the upper wall
//                    (with --lower: the lower wall); with --own-view alone; the files ...-bridge-...
//   --deck           with --bridge: the page hands the ground's item the legal ground (the state's own bounds), as
//                    the scene will under the floors' ask, so the game's painter lays the Bridge's deck (look.ts,
//                    DECK); the files ...-deck-...; without it the same ride shows the field's floor
//   --wait <s>       after the ride the knight stands for so many seconds of the rules' clock (what falls lies where it fell)
//   --walk <n>       n stills of the place at n ticks one after the other, `...-walk-0` to `...-walk-<n-1>` (the knight
//                    stands, the rules alone move what moves), and beside each `...-walk-<k>-bare`, that tick without the
//                    rules' bodies (the scene's camera and shake are the tick's own in both);
//                    --walk-from <tick>: the first of them is that tick's (the knight stands on until then)
//                    --walk-then <tick>,<m>: after the walk the knight stands on until that tick and m ticks more are
//                    kept the same way, `...-then-<k>` and `...-then-<k>-bare`
//   --probe <s>      no still: after the ride and the wait the knight stands for so many seconds more and the rules' bodies
//                    inside the view are printed every sixth tick (to find the tick at which a body walks over a place)
//   --things         one more still, `...-with-things`: stand-in gems (--tiers, in rows --rows L from the view's middle) and
//                    pickups (--kinds) laid into a copy of the state the scene is shown, drawn by the game's painters
//   --no-walls       the stand-ins and the door alone (before a working picture exists)
//   --corner right   the upper right corner (else the upper left); its stills are named ...-right-...
//   --gate           the upper wall's middle, where the Courtyard's gate stands (game-plan/BALANCE-feel.md
//                    l.307): the rider's goal `--in`'s y under the middle, the view's middle on it; ...-gate-...
// EVERY PICTURE IS DRAWN AT THE WHOLE TICK (ALPHA, 1): the scene draws its camera between the view of the
// tick before and the view of this one (src/scenes/level/model.ts, cameraAt; the scene's answer of Dec 4,
// 2026, 2:33 AM MT), so a picture drawn between two ticks stands between the ride's view and the held one.
// THIS RUNS ONLY ON A TREE THAT HOLDS SCENE 32 (the scene's names of a map wall): a scratch merge that is
// never pushed. It packs assets-src/ into out/work/floors/assets/ (never public/assets/). SINCE BUILD-47
// THE WORKING WALLS ARE A PART OF THE LAND'S PACK (assets-src/walls-la1/part.json) and the game's own
// painter draws them through the door: two stills a window, the stand-ins and `in the game`. (Before it
// they were packed apart from part.dev.json into out/work/floors/assets-walls/; that way stays for an old tree.) The stills go to out/work/floors/walls/
// (git ignores it), with FACTS.json. For each window three stills at one tick: the level on its stand-ins;
// through the door (the floor and the pillars painted, the walls the scene's stand-in); with the working walls.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const ALL = Object.keys(cfg.windows).filter((n) => cfg.windows[n] && typeof cfg.windows[n] === 'object');
const names = typeof a.windows === 'string' ? a.windows.split(',') : ALL;
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`walls still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const seed = typeof a.seed === 'string' ? Number(a.seed) : cfg.seed ?? 1;
const inside = typeof a.in === 'string' ? a.in.split(',').map(Number) : [3.2, 2.4];
const near = typeof a.near === 'string' ? Number(a.near) : 0.3;
const seconds = typeof a.seconds === 'string' ? Number(a.seconds) : 40;
const PACK_OUT = 'out/work/floors/assets';
const WALLS_SRC = 'out/work/floors/walls-src';
const WALLS_OUT = 'out/work/floors/assets-walls';
const WALLS_PART = 'assets-src/walls-la1';
const OUT = typeof a.out === 'string' ? a.out : 'out/work/floors/walls';
const PAGE = '/tests/world/floors/dev/walls.html';
const right = a.corner === 'right';
const gate = Boolean(a.gate);
const lower = Boolean(a.lower);
if (lower && !a['own-view']) { console.error('walls still: --lower is ridden with --own-view (the page lays its camera at an upper corner alone)'); process.exit(1); }
const side = Boolean(a.side);
if (side && (!a['own-view'] || gate || lower)) { console.error('walls still: --side is ridden with --own-view, without --gate and --lower'); process.exit(1); }
const bridge = Boolean(a.bridge);
const along = typeof a.along === 'string' ? Number(a.along) : 0;
if (bridge && (!a['own-view'] || gate || side || right)) { console.error('walls still: --bridge is ridden with --own-view, without --gate, --side and --corner'); process.exit(1); }
const deck = Boolean(a.deck);
const wait = typeof a.wait === 'string' ? Number(a.wait) : 0;
const thingsAsked = Boolean(a.things);
// THE SIXTEENTH SHEET'S THREE (stand-ins of the dev page and of this script; nothing of the game is changed):
//   --feet           the walls' feet under everything listed after the ground (R116 on a tree that holds R99 alone);
//   --earth <share>  the deck's worn earth under its paving multiplied by this grey (a share of white, 0 to 1);
//   --quiet          the deck's paving from assets-src/floor-la1/quiet.py (the joints and the faces quieter);
//   --packed         the packs under out/ are those an earlier run of this script made on this tree: none is made
//                    anew (so that two runs may stand side by side; a first run without it comes before).
const packed = Boolean(a.packed);
//   --field          the ground's item is handed to the game's painter WITHOUT its bounds: the field's floor on a
//                    Bridge, as it was laid before R106 (since R106 the scene hands the bounds itself: the deck shows).
const fieldAsked = Boolean(a.field);
if (fieldAsked && Boolean(a.deck)) { console.error('walls still: --field is ridden without --deck'); process.exit(1); }
const feet = Boolean(a.feet);
const earth = typeof a.earth === 'string' ? Number(a.earth) : null;
const quiet = Boolean(a.quiet);
if ((earth !== null || quiet) && !Boolean(a.deck)) { console.error('walls still: --earth and --quiet are ridden with --deck'); process.exit(1); }
if (earth !== null && !(earth >= 0 && earth <= 1)) { console.error('walls still: --earth is a share of white, 0 to 1'); process.exit(1); }
const QUIET_SRC = 'out/work/floors/quiet-src';
const QUIET_PIECES = 'out/work/floors/quiet-pieces';
const QUIET_OUT = 'out/work/floors/assets-quiet';
const FLOOR_PART = 'floor-la1';
if (deck && !bridge) { console.error('walls still: --deck is ridden with --bridge'); process.exit(1); }
const where = (bridge ? 'bridge-' : '') + (deck ? 'deck-' : '') + (lower ? 'lower-' : '') + (gate ? 'gate-' : right ? 'right-' : '') + (side ? 'side-' : '');
/** Where between the tick before and this tick a picture is drawn: at this tick, whole. A share, no number of the game. */
const ALPHA = 1;
const withWalls = !a['no-walls'] && existsSync(at(`${WALLS_PART}/part.dev.json`));
/** Since BUILD-47 the walls' part is a part of the land's own pack (part.json): the door draws them, and the page packs nothing of its own. */
const inGame = existsSync(at(`${WALLS_PART}/part.json`));

function pack(extra) {
  const r = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), ...extra], { cwd: ROOT, encoding: 'utf8' });
  process.stdout.write(r.stdout.split('\n').slice(-2).join('\n'));
  if (r.status !== 0) { process.stderr.write(r.stdout + r.stderr); process.exit(1); }
}
if (!packed) pack(['--out', PACK_OUT]);
if (quiet && !packed) {
  // The quiet paving: assets-src/ as it is but for the six pieces quiet.py writes, laid under out/ by links and packed
  // by the game's own packer into a folder of out/. The same frames under the same names: the game is not changed.
  const made = spawnSync('python3', [at(`assets-src/${FLOOR_PART}/quiet.py`), at(QUIET_PIECES)], { cwd: ROOT, encoding: 'utf8' });
  process.stdout.write(made.stdout);
  if (made.status !== 0) { process.stderr.write(made.stderr); process.exit(1); }
  rmSync(at(QUIET_SRC), { recursive: true, force: true });
  mkdirSync(at(`${QUIET_SRC}/${FLOOR_PART}`), { recursive: true });
  for (const n of readdirSync(at('assets-src'))) if (n !== FLOOR_PART) symlinkSync(at(`assets-src/${n}`), at(`${QUIET_SRC}/${n}`));
  const mended = new Set(readdirSync(at(QUIET_PIECES)).filter((n) => n.endsWith('.png')));
  for (const n of readdirSync(at(`assets-src/${FLOOR_PART}`))) symlinkSync(mended.has(n) ? at(`${QUIET_PIECES}/${n}`) : at(`assets-src/${FLOOR_PART}/${n}`), at(`${QUIET_SRC}/${FLOOR_PART}/${n}`));
  pack(['--src', QUIET_SRC, '--out', QUIET_OUT]);
}
//   --offer <folder>  an offer for a sheet (assets-src/walls-la1/offer_gate.py): assets-src/ as it is but for the walls'
//                    files found in <folder> (a folder under out/), laid under out/ by links and packed by the game's
//                    own packer into <folder>-pack. The same frames under the same names: the game is not changed.
const offer = typeof a.offer === 'string' ? a.offer.replace(/\/$/, '') : null;
if (offer !== null && quiet) { console.error('walls still: --offer is not ridden with --quiet'); process.exit(1); }
if (offer !== null) {
  if (!offer.startsWith('out/') || !existsSync(at(`${offer}/offer.json`))) { console.error('walls still: --offer names a folder under out/ that offer_gate.py wrote'); process.exit(1); }
  // The part the offer speaks of: the walls' (an offer.json that names none) or the one its offer.json names
  // (`part`: assets-src/floor-la1/offer_paving.py names the floor's).
  const named = JSON.parse(readFileSync(at(`${offer}/offer.json`), 'utf8')).part;
  const OFFER_PART = typeof named === 'string' ? `assets-src/${named}` : WALLS_PART;
  if (!existsSync(at(`${OFFER_PART}/part.json`))) { console.error(`walls still: --offer: there is no part ${OFFER_PART}`); process.exit(1); }
  const SRC = `${offer}-src`;
  rmSync(at(SRC), { recursive: true, force: true });
  mkdirSync(at(`${SRC}/${OFFER_PART.split('/')[1]}`), { recursive: true });
  for (const n of readdirSync(at('assets-src'))) if (`assets-src/${n}` !== OFFER_PART) symlinkSync(at(`assets-src/${n}`), at(`${SRC}/${n}`));
  const offered = new Set(readdirSync(at(offer)).filter((n) => n.endsWith('.png') || n === 'part.json'));
  for (const n of readdirSync(at(OFFER_PART))) symlinkSync(offered.has(n) ? at(`${offer}/${n}`) : at(`${OFFER_PART}/${n}`), at(`${SRC}/${OFFER_PART.split('/')[1]}/${n}`));
  rmSync(at(`${offer}-pack`), { recursive: true, force: true });
  pack(['--src', SRC, '--out', `${offer}-pack`]);
}
const SHOWN_PACK = offer !== null ? `${offer}-pack` : quiet ? QUIET_OUT : PACK_OUT;
/** By window: the patches of worn earth the page darkened at the first picture (--earth), read from the page after it was drawn. */
const earthPatches = {};
let wallsPack = null;
if (withWalls) {
  // The working manifest is a part.json in everything but its name: copied under out/ with the files it names.
  const manifest = JSON.parse(readFileSync(at(`${WALLS_PART}/part.dev.json`), 'utf8'));
  wallsPack = manifest.pack;
  rmSync(at(WALLS_SRC), { recursive: true, force: true });
  mkdirSync(at(`${WALLS_SRC}/${manifest.part}`), { recursive: true });
  cpSync(at(WALLS_PART), at(`${WALLS_SRC}/${manifest.part}`), { recursive: true, filter: (src) => !/\/(proof|prompts|__pycache__)(\/|$)/.test(src) });
  writeFileSync(at(`${WALLS_SRC}/${manifest.part}/part.json`), JSON.stringify(manifest, null, 2));
  rmSync(at(WALLS_OUT), { recursive: true, force: true });
  pack(['--src', WALLS_SRC, '--out', WALLS_OUT]);
}

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['tests/world/floors/dev/walls.html'] },
  cacheDir: at('out/work/floors/.vite-walls'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const facts = [];
try {
  mkdirSync(at(OUT), { recursive: true });
  for (const name of names) {
    const { width, height } = cfg.windows[name];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const outside = [], errors = [];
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
    await page.waitForFunction(() => Boolean(window.wallsDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the walls page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const started = await page.evaluate(([s, br]) => window.wallsDev.startRun('computer', s, br), [seed, bridge]);
    const got = bridge ? await page.evaluate(([x, y, n, sec, lo]) => window.wallsDev.rideAlong(x, y, n, sec, lo), [along, inside[1], near, seconds, lower]) : await page.evaluate(([x, y, n, sec, r, lo]) => window.wallsDev.rideToCorner(x, y, n, sec, r, lo), [gate ? (started.bounds.x1 - started.bounds.x0) / 2 : inside[0], side ? (started.bounds.y1 - started.bounds.y0) / 2 : inside[1], near, seconds, right && !gate, lower]);
    if (got.end !== 'reached') { failed = true; console.error(`walls still: ${name}: the rider did not reach his place (${got.end})`); }
    const stood = wait > 0 ? await page.evaluate(([w]) => window.wallsDev.stand(w), [wait]) : null;
    if (stood !== null) { got.tick = stood.tick; got.clockS = stood.clockS; got.enemies = stood.enemies; }
    if (typeof a.probe === 'string') {
      for (let i = 0; i < Number(a.probe) * 10; i++) {
        const now = await page.evaluate(() => window.wallsDev.ticks(6));
        const shook = await page.evaluate(() => window.wallsDev.shakeNow());
        const seenNow = now.bodies.filter((q) => Math.abs(q.x - now.view.x) < now.view.w / 2 && Math.abs(q.y - now.view.y) < now.view.h / 2);
        console.log(`walls still: probe: ${name}: tick ${now.tick}, view ${now.view.x.toFixed(2)}, ${now.view.y.toFixed(2)}, knight ${now.rider.x.toFixed(2)}, ${now.rider.y.toFixed(2)}, bodies ${now.bodies.length}, the shake's most ${shook.amplitudeL.toFixed(4)} L, in view:${seenNow.map((q) => ` ${q.id} ${q.body.replace('enemy_la1_', '')} (${(q.x - now.view.x).toFixed(2)}, ${(q.y - now.view.y).toFixed(2)})`).join('')}`);
      }
      await context.close();
      continue;
    }
    const held = a['own-view'] ? null : await page.evaluate(([r, g]) => window.wallsDev.hold(true, r, g), [right && !gate, gate]);
    const view = await page.evaluate(() => window.wallsDev.viewNow());
    const shots = [];
    shots.push(['stand-ins', await page.evaluate(([al]) => ({ counts: window.wallsDev.show(al), url: window.wallsDev.png(al) }), [ALPHA])]);
    // The scene's own shake of each picture as it was drawn (its move in L, its roll): a sheet that sets a still at
    // true size says whether the still is drawn under a shake (a hit rolls the whole picture about its centre).
    const shakes = { 'stand-ins': await page.evaluate(() => window.wallsDev.shake()) };
    errors.length = 0;
    const door = await page.evaluate(([b]) => window.wallsDev.world(b), [`/${SHOWN_PACK}/`]);
    if (!door.ready || !door.stood || !door.ground || door.wall !== inGame || door.faults.length) { failed = true; console.error(`walls still: ${name}: the door: ${JSON.stringify(door)}`); }
    if (deck) {
      const laid = await page.evaluate(() => window.wallsDev.deck());
      if (!laid.ground) { failed = true; console.error(`walls still: ${name}: no painter of the ground stands for the deck`); }
    }
    if (fieldAsked) {
      const laid = await page.evaluate(() => window.wallsDev.deck(false));
      if (!laid.ground) { failed = true; console.error(`walls still: ${name}: no painter of the ground stands for the field's floor`); }
    }
    if (feet) await page.evaluate(() => window.wallsDev.wallOrder('under'));
    if (earth !== null) {
      const grey = Math.round(earth * 255);
      await page.evaluate(([c]) => window.wallsDev.deckEarth(c), [(grey << 16) | (grey << 8) | grey]);
    }
    shots.push([inGame ? 'in the game' : 'through the door', await page.evaluate(([al]) => ({ counts: window.wallsDev.show(al), url: window.wallsDev.png(al) }), [ALPHA])]);
    shakes[inGame ? 'in the game' : 'through the door'] = await page.evaluate(() => window.wallsDev.shake());
    if (earth !== null) {
      earthPatches[name] = await page.evaluate(() => window.wallsDev.earthNow());
      if (!(earthPatches[name] > 0)) { failed = true; console.error(`walls still: ${name}: --earth darkened no patch of the deck's worn earth`); }
    }
    if (inGame) {
      // R80: every wall the game's painter was handed carried the legal ground, or the scene's fill is not on this tree.
      const last = shots[shots.length - 1][1].counts;
      // A view that reaches no line of the ground is owed no wall: that is said, and is no fault.
      const b = started.bounds;
      const reach = (lo, hi, c, half) => (typeof lo === 'number' && c - half < lo) || (typeof hi === 'number' && c + half > hi);
      const owed = reach(b.x0, b.x1, view.x, view.w / 2) || reach(b.y0, b.y1, view.y, view.h / 2);
      if (!owed && !(last.walls > 0)) console.log(`walls still: ${name}: this view reaches no line of the ground, so no wall is handed to the game's painter (no fault)`);
      else if (!(last.walls > 0) || last.carried !== last.walls) { failed = true; console.error(`walls still: ${name}: of ${last.walls} walls handed to the game's painter ${last.carried} carried the legal ground (R80)`); }
    }
    // --things: stand-in gems (every tier named, in rows) and pickups laid into a COPY of the state the scene is
    // shown, at places told from the view; the still with them beside the still without is how a sheet reads them back.
    let things = null;
    if (thingsAsked) {
      const now = await page.evaluate(() => window.wallsDev.thingsNow());
      const tiers = String(a.tiers ?? '0,1,2').split(',').map(Number);
      const kinds = String(a.kinds ?? 'food,horn,keg,phial').split(',');
      const rows = String(a.rows ?? '-3.6,-2.2,2.4,3.8').split(',').map(Number);
      const step = Math.min(1.5, (view.w - 2) / (tiers.length * 2));
      const gems = rows.flatMap((dy, r) => tiers.flatMap((tier, i) => [-1, 1].map((side) => ({ x: view.x + side * (1.2 + (i + (r % 2) * 0.5) * step), y: view.y + dy, tier }))));
      const pickups = kinds.map((kind, i) => ({ x: view.x + (i - (kinds.length - 1) / 2) * 2 * step, y: view.y + (rows[rows.length - 1] ?? 0) + 1.4, kind }));
      const count = await page.evaluate(([l]) => window.wallsDev.things(l), [{ gems, pickups }]);
      shots.push(['with things', await page.evaluate(([al]) => ({ counts: window.wallsDev.show(al), url: window.wallsDev.png(al) }), [ALPHA])]);
      await page.evaluate(() => window.wallsDev.things(false));
      things = { laid: { gems, pickups, count }, rules: now };
    }
    // --bodies <ids>: stand-in bodies (the data's ids, by commas) laid into a COPY of the state the scene is shown,
    // at --bodies-at (`dx,dy;dx,dy` in L from the view's middle), drawn by the game's painter of bodies; one more
    // still, `...-with-bodies`. The rules' own bodies at that picture are written beside them.
    let standIns = null;
    if (typeof a.bodies === 'string') {
      const ids = a.bodies.split(',');
      const places = String(a['bodies-at'] ?? ids.map((_, i) => `${(i - (ids.length - 1) / 2) * 3},2.5`).join(';')).split(';').map((q) => q.split(',').map(Number));
      if (places.length !== ids.length || places.some((q) => q.length !== 2 || q.some((v) => !Number.isFinite(v)))) throw new Error('--bodies-at names one place `dx,dy` for each body of --bodies');
      const laid = ids.map((body, i) => ({ body, x: view.x + places[i][0], y: view.y + places[i][1] }));
      const rules = (await page.evaluate(() => window.wallsDev.thingsNow())).bodies;
      const count = await page.evaluate(([l]) => window.wallsDev.bodies(l), [laid]);
      shots.push(['with bodies', await page.evaluate(([al]) => ({ counts: window.wallsDev.show(al), url: window.wallsDev.png(al) }), [ALPHA])]);
      await page.evaluate(() => window.wallsDev.bodies(false));
      standIns = { laid, count, rules };
    }
    // --walk <n>: n stills of this place at n ticks one after the other (the first is this tick's), the knight
    // standing, the rules alone moving what moves; beside each one still of that tick WITHOUT the rules' bodies (a
    // copy of the state that holds no enemy), against which a sheet reads a walking body back from the drawn picture.
    let walk = null;
    if (typeof a.walk === 'string') {
      const n = Number(a.walk);
      if (!Number.isInteger(n) || n < 2) throw new Error('--walk names how many ticks, two or more');
      walk = { ticks: [] };
      // --walk-from <tick>: the knight stands on until the rules' clock holds that tick, and the first still is its
      const from = typeof a['walk-from'] === 'string' ? Number(a['walk-from']) : got.tick;
      if (!Number.isInteger(from) || from < got.tick) throw new Error(`--walk-from names a tick at or after this one (${got.tick})`);
      // n ticks one after the other from the tick `first` on, the rules' clock holding `at` now: each tick's still
      // and its bare still, under the kinds `<word> <k>` and `<word> <k> bare`
      const stills = async (word, first, count, at) => {
        const rows = [];
        for (let k = 0; k < count; k++) {
          const now = await page.evaluate(([t]) => window.wallsDev.ticks(t), [k === 0 ? first - at : 1]);
          if (now.tick !== first + k) throw new Error(`--walk: the rules' clock holds tick ${now.tick}, not ${first + k} (the run is over, or a choice holds the clock?)`);
          const kind = `${word} ${k}`;
          shots.push([kind, await page.evaluate(([al]) => ({ counts: window.wallsDev.show(al), url: window.wallsDev.png(al) }), [ALPHA])]);
          const shake = await page.evaluate(() => window.wallsDev.shake());
          // the same tick WITHOUT the rules' bodies: the scene is drawn a copy of the state that holds no enemy and
          // is not shown the tick again, so its camera and its shake are this tick's in both pictures
          const held = await page.evaluate(() => window.wallsDev.bare(true));
          shots.push([`${kind} bare`, await page.evaluate(([al]) => ({ counts: window.wallsDev.show(al), url: window.wallsDev.png(al) }), [ALPHA])]);
          const shakeBare = await page.evaluate(() => window.wallsDev.shake());
          await page.evaluate(() => window.wallsDev.bare(false));
          rows.push({ kind, ...now, shake, bare: { kind: `${kind} bare`, bodiesOfTheRulesLeftOut: held, shake: shakeBare } });
        }
        return rows;
      };
      walk.ticks = await stills('walk', from, n, got.tick);
      // --walk-then <tick>,<m>: after the walk the knight stands on until that tick, and m ticks more are kept the
      // same way under `then <k>` and `then <k> bare` (a sheet's second reading at another moment of the same ride)
      if (typeof a['walk-then'] === 'string') {
        const [t2, m] = a['walk-then'].split(',').map(Number);
        if (!Number.isInteger(t2) || !Number.isInteger(m) || m < 2 || t2 < from + n) throw new Error('--walk-then names a tick after the walk and how many ticks, two or more: <tick>,<m>');
        walk.then = await stills('then', t2, m, from + n - 1);
      }
    }
    let walls = null;
    if (withWalls) {
      walls = await page.evaluate(([b, p]) => window.wallsDev.walls(b, p), [`/${WALLS_OUT}/`, wallsPack]);
      if (!walls.stood || !walls.wall) { failed = true; console.error(`walls still: ${name}: the working walls: ${JSON.stringify(walls)}`); }
      shots.push(['working walls', await page.evaluate(([al]) => ({ counts: window.wallsDev.show(al), url: window.wallsDev.png(al) }), [ALPHA])]);
      // R80: every wall the painter was handed carried the legal ground, or the scene's fill is not on this tree.
      const last = shots[shots.length - 1][1].counts;
      if (!(last.walls > 0) || last.carried !== last.walls) { failed = true; console.error(`walls still: ${name}: of ${last.walls} walls handed to the painter ${last.carried} carried the legal ground (R80: the scene's fill is not on this tree?)`); }
    }
    const gates = await page.evaluate(() => window.wallsDev.gatesListed());
    console.log(`walls still: ${name}: gates of the rules in the scene's list at this picture: ${gates.length}${gates.map((g) => ` (${g.x.toFixed(2)}, ${g.y.toFixed(2)})`).join('')}`);
    for (const [kind, shot] of shots) {
      const bytes = pngBytes(shot.url);
      const file = `${OUT}/walls-${name}-${where}${kind.replace(/ /g, '-')}.png`;
      writeFileSync(at(file), bytes);
      facts.push({ file, window: name, width, height, seed, level: started.level, bounds: started.bounds, deck, things, standInBodies: standIns, walk, gates, tick: got.tick, clockS: got.clockS, bodies: got.enemies, rider: { x: got.x, y: got.y }, view, held, alpha: ALPHA, shake: shakes[kind] ?? null, corner: bridge ? `the Bridge's ${lower ? 'lower' : 'upper'} wall, ${along} L along` : side ? `the ${right ? 'right' : 'left'} wall's middle` : gate ? `the ${lower ? 'lower' : 'upper'} wall's middle` : `${lower ? 'lower' : 'upper'} ${right ? 'right' : 'left'}`, walls: shot.counts.walls, carried: shot.counts.carried, kind, parts: shot.counts.parts, pictures: shot.counts.pictures, standIns: shot.counts.standIns, standInIds: shot.counts.standInIds, sha256: createHash('sha256').update(bytes).digest('hex') });
      console.log(`walls still: ${file}  ${width}x${height}  ${started.level}, seed ${seed}, tick ${got.tick} (${Number(got.clockS).toFixed(2)} s), rider at ${got.x.toFixed(2)}, ${got.y.toFixed(2)}, bodies ${got.enemies}; ${kind}: parts ${shot.counts.parts}, pictures ${shot.counts.pictures}, stand-ins ${shot.counts.standIns}`);
    }
    console.log(`walls still: ${name}: laid by the page (STATED until read from the still): ${JSON.stringify(held)}`);
    if (errors.length) { failed = true; console.error(`walls still: errors of the page at ${name}: ${errors.join(' | ')}`); }
    console.log(`walls still: ${name}: requests to another site: ${outside.length}`);
    if (outside.length) failed = true;
    await context.close();
  }
  const tree = spawnSync('git', ['-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ made: `node tests/world/floors/dev/walls-still.mjs --windows ${names.join(',')} --in ${inside.join(',')} --near ${near} --seconds ${seconds} --seed ${seed}${right ? ' --corner right' : ''}${gate ? ' --gate' : ''}${lower ? ' --lower' : ''}${side ? ' --side' : ''}${bridge ? ` --bridge --along ${along}` : ''}${deck ? ' --deck' : ''}${a['own-view'] ? ' --own-view' : ''}${wait ? ` --wait ${wait}` : ''}${thingsAsked ? ' --things' : ''}${typeof a.bodies === 'string' ? ` --bodies ${a.bodies}${typeof a['bodies-at'] === 'string' ? ` --bodies-at ${a['bodies-at']}` : ''}` : ''}${feet ? ' --feet' : ''}${earth !== null ? ` --earth ${earth}` : ''}${quiet ? ' --quiet' : ''}${offer !== null ? ` --offer ${offer}` : ''}${packed ? ' --packed' : ''}${fieldAsked ? ' --field' : ''}${typeof a.walk === 'string' ? ` --walk ${a.walk}${typeof a['walk-from'] === 'string' ? ` --walk-from ${a['walk-from']}` : ''}${typeof a['walk-then'] === 'string' ? ` --walk-then ${a['walk-then']}` : ''}` : ''}`, field: fieldAsked, feet, earth, quiet, offer, earthPatches, tree, browser: version, drawing, stills: facts }, null, 2));
  console.log(`walls still: ${version}, ${drawing}; the tree ${tree}`);
} catch (e) {
  failed = true;
  console.error(`walls still: ${e.message}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
