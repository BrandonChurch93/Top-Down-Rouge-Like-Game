// The stills of the Walled Courtyard's pillars in the real level (work/SAMPLE-MAP.md 3.2, P10), from their dev
// page (courtyard.ts): a run of the real rules started at the first land's first Walled Courtyard, ridden by
// the page's own rider (no committed replay), the packs entered through the app's door.
//   node tests/world/floors/dev/courtyard-still.mjs --windows wide,phoneUpright
//   --toward 0,1     the pillars the rider rides toward the middle of (their ids; default: the first two)
//   --share 0.5      how much of that way he rides before he holds still
//   --seconds 20     the most seconds of the rules' clock the ride may take      --seed 20261202
//   --crowd          the still of a pillar against a crowd: the way of courtyard-crowd.json, whole (toward the
//                    pillar, then a ring by it until the crowd stands about it; the test ../courtyard.test.ts
//                    rides the same way with no browser). Its stills are named ...-crowd-...; with them the
//                    same state drawn in parts (...-crowd-part-bare, -pillars, -higher, -lower: the bare
//                    field, the pillars with no body, the bodies higher on the screen than the pillar's
//                    foot, those lower), from which proof_crowd.py measures what lies over the pillar.
//   --crowd closer   the same still where the data starts the field at a CLOSER view than the whole window:
//                    the run is started at the data's own start (not at the page's bed) and rides the way of
//                    courtyard-crowd-closer.json, a low window by the ring that way names for it. Its stills
//                    are named ...-crowd-closer-...; it fails where the data's start is the whole window.
//   --before         with --crowd: the same state drawn twice more with THE GROUND AS IT LAY BEFORE the paving
//                    kept off the pillars' feet (courtyard.ts, pngBefore): the whole (...-before-whole) and the
//                    bare field (...-before-bare), for the sheet of assets-src/floor-la1/proof_slabs.py. One
//                    ride for the stills of both lays; the whole is drawn once more after them to the byte.
//   --view data      without --crowd: the run is started at the data's own start of the field (the closer view);
//                    absent, at the page's bed, the whole window by name. The stills' names say -at-data.
//   --dense          THE BASE LAID DENSER, a dry look (courtyard.ts, pngDense): the same state drawn four times
//                    more: the bare field as the game lays it (...-today-bare), the whole and the bare field
//                    with the base tile laid at TILE_L times the data's start of the view (...-dense-whole,
//                    -dense-bare), for the sheet of assets-src/floor-la1/proof_dense.py; then the whole once
//                    more, which must be the still to the byte.
//   --tufts          THE TUFTS NOT ALL ALIKE, an offer (courtyard.ts, pngTufts and TUFTS_OFFER): the same state
//                    drawn three times more: the bare field as the game lays it (...-today-bare), the whole and the
//                    bare field with the offer's row of small stones and flowers (...-tufts-whole, -tufts-bare), for
//                    the sheet of assets-src/floor-la1/proof_tufts.py; then the whole once more, which must be the
//                    still to the byte. FACTS names the tufts of each lay in the still's box.
//                    With --offer <folder> whose offer.json names `more` (assets-src/floor-la1/offer_tufts.py):
//                    MORE PICTURES OF TUFTS, the game's row with those pictures at its end (courtyard.ts, MORE).
//   --offer <folder> AN OFFER FOR A SHEET (assets-src/floor-la1/offer_base.py): assets-src/ as it is
//                    but for the files of the offer's part found in <folder> (a folder under out/: its PNGs, and its
//                    part.json where it brings frames more), laid under out/ by links and packed by the game's own
//                    packer into <folder>-pack; the door is entered with that pack. No file of the game is changed.
//                    FACTS names the offer.
//   --packed         the packs as the run before left them under out/ (the game's files' and the offer's): nothing
//                    is packed again; for one sheet's further windows and views on the one tree.
//   --packed game    the pack of the game's files as the run before left it; the offer's is packed anew.
//   --shadow a,b     THE PILLARS' SHADOW AT OTHER WIDTHS, an offer (courtyard.ts, pngShadow): the same state drawn
//                    once more for each width named (a share of the body's width, where the game's is look.ts,
//                    SOLID_SHADOW.wide), the game's own painter with the shadow's sides alone changed
//                    (...-shadow-<width>), for the sheet of assets-src/floor-la1/proof_shadow.py; then the whole
//                    once more, which must be the still to the byte. FACTS names each shadow laid.
//                    `solids` for a width: every other solid's (look.ts, SOLID_SHADOW.wide), the pillar's own
//                    until the lead's ruling of Dec 7, 2026; `0`: no shadow laid.
//   --beside 1.2     the knight rides toward the FIRST pillar of --toward until he stands that many L from its
//                    middle (in place of --share): his shadow and the pillar's in one picture. The names say -beside.
//   --on-shadow who  A BODY ON THE PILLAR'S SHADOW (courtyard-ride.ts, onShadow; the way of courtyard-on-shadow.json):
//                    `foe`: after the ride, the crowd's closer ring by the first pillar of --toward until a foe's
//                    feet stand on the shadow's oval and the knight's do not; `knight`: in place of the ride, the
//                    knight's own way onto the shadow from beside the pillar. FACTS names who stands on it
//                    (onShadow), read from the state the still is drawn from. The names say -<who>-on-shadow.
//   --mark [share]   A DANGER MARK ACROSS THE PILLAR'S SHADOW (courtyard-ride.ts, rideToMark; the way of
//                    courtyard-mark.json): after the ride, the crowd's wide ring by the first pillar of --toward
//                    until an enemy's hazard in its tell is in the field, then the way's own close ring until
//                    such a mark, `share` of its tell run (default the way's), lies on the shadow and beside it.
//                    Then the one state in four drawings (courtyard.ts, pngMark): the whole (...-mark-whole), no
//                    mark listed (-mark-bare), and both with no pillar's shadow laid (-mark-whole-no-shadow,
//                    -mark-bare-no-shadow), for the measure of assets-src/floor-la1/proof_pillar_cut.py; then the
//                    whole once more, which must be the first to the byte. FACTS names the mark of the rules.
//   --paving         THE PAVING'S OWN PX, for the proof of assets-src/floor-la1/proof_lots.py (courtyard.ts,
//                    pngNoSlabs): the same state drawn as the bare field (-bare) and as the bare field with the
//                    paving's slabs left out, its worn earth kept (-earth): the px in which the two differ are the
//                    slabs' own, as drawn. Then the whole once more, which must be the still to the byte.
//   --motion 6       THE GROUND WHILE THE VIEW MOVES (courtyard-ride.ts, rideOn; the lead's word of Dec 9, 2026,
//                    4:37 PM MT): after the still, the knight rides ON toward the same pillars, and after EACH step
//                    of the rules the state is drawn through the same door as the bare field (-motion-<k>-bare: no
//                    enemy, no solid; the knight stays), as many steps as named. FACTS names each step's tick, the
//                    knight's place and the view, from which assets-src/floor-la1/proof_motion.py reads how far the
//                    ground moved between two stills. Nothing is drawn again after them: the run has moved on.
// It packs assets-src/ into out/work/floors/assets/ first (never public/assets/). The stills go to
// out/work/floors/courtyard/ (git ignores it), with FACTS.json: each file's sha256 and what it holds. For each
// window: the level on its stand-ins (no pack), then through the door.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const ALL = Object.keys(cfg.windows).filter((n) => cfg.windows[n] && typeof cfg.windows[n] === 'object');
const names = typeof a.windows === 'string' ? a.windows.split(',') : ALL;
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`courtyard still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const seed = typeof a.seed === 'string' ? Number(a.seed) : cfg.seed ?? 1;
const toward = typeof a.toward === 'string' ? a.toward.split(',').map(Number) : [0, 1];
const share = typeof a.share === 'string' ? Number(a.share) : 0.5;
const seconds = typeof a.seconds === 'string' ? Number(a.seconds) : 20;
/** The way of the crowd's still, where --crowd asks for it (courtyard-crowd.json; with `--crowd closer`, courtyard-crowd-closer.json). */
const CLOSER = a.crowd === 'closer';
const wayAll = a.crowd ? JSON.parse(readFileSync(at(`tests/world/floors/dev/courtyard-crowd${CLOSER ? '-closer' : ''}.json`), 'utf8')) : null;
/** The stills' word for the crowd's kind in a file's name. */
const CROWD = CLOSER ? '-crowd-closer' : '-crowd';
/** The stills' word for the start of the field asked by --view. */
const BESIDE = typeof a.beside === 'string' ? Number(a.beside) : null;
/** --mark: the way to a danger mark across the pillar's shadow (the rider's way; no number of the game). */
const markWay = a.mark ? JSON.parse(readFileSync(at('tests/world/floors/dev/courtyard-mark.json'), 'utf8')) : null;
const MARK = a.mark ? (typeof a.mark === 'string' ? Number(a.mark) : markWay.tell) : null;
/** --on-shadow foe|knight: a body on the pillar's shadow (the way of courtyard-on-shadow.json; the rider's way, no number of the game). */
const ON = typeof a['on-shadow'] === 'string' ? a['on-shadow'] : null;
if (ON !== null && ON !== 'foe' && ON !== 'knight') { console.error(`courtyard still: --on-shadow is foe or knight, not "${ON}"`); process.exit(1); }
const onWay = ON !== null ? JSON.parse(readFileSync(at('tests/world/floors/dev/courtyard-on-shadow.json'), 'utf8')) : null;
const AT = (!a.crowd && typeof a.view === 'string' ? `-at-${a.view}` : '') + (BESIDE !== null ? '-beside' : '') + (ON !== null ? `-${ON}-on-shadow` : '');
/** --mark: the wide ring before it is the crowd's closer way's, for the window. */
const markFirst = MARK !== null || ON === 'foe' ? JSON.parse(readFileSync(at('tests/world/floors/dev/courtyard-crowd-closer.json'), 'utf8')) : null;
/** --motion N: stills at N steps of the rules one after the other while the knight rides on (the tool's own count; no number of the game). */
const MOTION = typeof a.motion === 'string' ? Number(a.motion) : 0;
if (!Number.isInteger(MOTION) || MOTION < 0) { console.error(`courtyard still: --motion is a whole count of steps, not "${a.motion}"`); process.exit(1); }
const PACK_OUT = 'out/work/floors/assets';
const OUT = typeof a.out === 'string' ? a.out : 'out/work/floors/courtyard';
const PAGE = '/tests/world/floors/dev/courtyard.html';
/** The parts the crowd's still is drawn in besides the whole (courtyard-ride.ts, PARTS). */
const PARTS = ['bare', 'pillars', 'higher', 'lower'];

/** --packed: the packs as the run before left them under out/ (the offer's too): nothing is packed again. For a second window or view of ONE sheet on ONE tree; FACTS says so. */
const KEPT = Boolean(a.packed);
/** --packed game: the pack of the game's files is kept, the offer's is packed anew (a second offer on the one tree). */
const KEPT_OFFER = KEPT && a.packed !== 'game';
if (KEPT && !existsSync(at(PACK_OUT))) { console.error(`courtyard still: --packed, but there is no ${PACK_OUT}`); process.exit(1); }
if (!KEPT) {
  const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--out', PACK_OUT], { cwd: ROOT, encoding: 'utf8' });
  process.stdout.write(packed.stdout.split('\n').slice(-2).join('\n'));
  if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }
}
const offer = typeof a.offer === 'string' ? a.offer.replace(/\/$/, '') : null;
let offered = null;
if (offer !== null) {
  if (!offer.startsWith('out/') || !existsSync(at(`${offer}/offer.json`))) { console.error('courtyard still: --offer names a folder under out/ that an offer script wrote (offer.json)'); process.exit(1); }
  offered = JSON.parse(readFileSync(at(`${offer}/offer.json`), 'utf8'));
  const part = offered.part;
  if (typeof part !== 'string' || !existsSync(at(`assets-src/${part}/part.json`))) { console.error(`courtyard still: --offer: there is no part assets-src/${part}`); process.exit(1); }
  const SRC = `${offer}-src`;
  if (KEPT_OFFER && !existsSync(at(`${offer}-pack`))) { console.error(`courtyard still: --packed, but there is no ${offer}-pack`); process.exit(1); }
  if (!KEPT_OFFER) {
  rmSync(at(SRC), { recursive: true, force: true });
  mkdirSync(at(`${SRC}/${part}`), { recursive: true });
  for (const n of readdirSync(at('assets-src'))) if (n !== part) symlinkSync(at(`assets-src/${n}`), at(`${SRC}/${n}`));
  const files = new Set(readdirSync(at(offer)).filter((n) => n.endsWith('.png') || n === 'part.json'));
  for (const n of new Set([...readdirSync(at(`assets-src/${part}`)), ...files])) symlinkSync(files.has(n) ? at(`${offer}/${n}`) : at(`assets-src/${part}/${n}`), at(`${SRC}/${part}/${n}`));
  rmSync(at(`${offer}-pack`), { recursive: true, force: true });
  const r = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', SRC, '--out', `${offer}-pack`], { cwd: ROOT, encoding: 'utf8' });
  process.stdout.write(r.stdout.split('\n').slice(-2).join('\n'));
  if (r.status !== 0) { process.stderr.write(r.stdout + r.stderr); process.exit(1); }
  }
  const files = new Set(readdirSync(at(offer)).filter((n) => n.endsWith('.png') || n === 'part.json'));
  offered = { folder: offer, pack: `${offer}-pack`, files: [...files].sort(), ...offered };
}
/** The pack the door is entered with: the game's own files, or the offer's. */
const SHOWN_PACK = offer !== null ? `${offer}-pack` : PACK_OUT;

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['tests/world/floors/dev/courtyard.html'] },
  cacheDir: at('out/work/floors/.vite-courtyard'),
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
    await page.waitForFunction(() => Boolean(window.courtyardDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the courtyard page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const started = await page.evaluate(([s, v]) => window.courtyardDev.startRun('computer', s, v), [seed, CLOSER || a.view === 'data' ? 'data' : 'one']);
    if (CLOSER && !started.closer) { failed = true; console.error(`courtyard still: ${name}: --crowd closer, but the data starts the field at the whole window (view ${started.view.zoom})`); }
    // The way as this window rides it: the ring the way names for the window where it names one (courtyard-ride.ts, wayIn).
    const way = wayAll && wayAll.rings && wayAll.rings[name] ? { ...wayAll, ring: wayAll.rings[name] } : wayAll;
    let got, crowd = null;
    if (way) {
      const rode = await page.evaluate(([w]) => window.courtyardDev.rideToCrowd(w), [way]);
      got = rode.round;
      crowd = rode.crowd;
      if (rode.to.end !== 'reached') { failed = true; console.error(`courtyard still: ${name}: the rider did not reach his place (${rode.to.end})`); }
      if (got.end !== 'stopped') { failed = true; console.error(`courtyard still: ${name}: no crowd stood about pillar ${way.pillar} within ${way.capS} s (${got.end} at tick ${got.tick})`); }
    } else if (ON === 'knight') {
      got = { end: 'reached' };
    } else {
      got = BESIDE !== null ? await page.evaluate(([id, l, sec]) => window.courtyardDev.rideBeside(id, l, sec), [toward[0], BESIDE, seconds])
        : await page.evaluate(([ids, sh, sec]) => window.courtyardDev.rideToward(ids, sh, sec), [toward, share, seconds]);
      if (got.end !== 'reached') { failed = true; console.error(`courtyard still: ${name}: the rider did not reach his place (${got.end})`); }
    }
    let marked = null;
    if (MARK !== null) {
      const first = markFirst.rings && markFirst.rings[name] ? markFirst.rings[name] : markFirst.ring;
      marked = await page.evaluate(([id, f, r, cap, sh]) => window.courtyardDev.rideToMark(id, f, r, cap, sh), [toward[0], first, markWay.ring, markWay.capS, MARK]);
      got = marked.round;
      if (marked.mark === null) { failed = true; console.error(`courtyard still: ${name}: no mark lay across the shadow of pillar ${toward[0]} within ${markWay.capS} s (${got.end} at tick ${got.tick})`); }
      else console.log(`courtyard still: ${name}: the mark "${marked.mark.attack}" (${marked.mark.kind}) lies across the shadow of pillar ${toward[0]} at tick ${marked.mark.tick}, ${(marked.mark.tellShare * 100).toFixed(0)} percent of its tell, on the ${marked.mark.side < 0 ? 'left' : 'right'}`);
    }
    // A body on the pillar's shadow: the foe's ride on the crowd's closer ring, or the knight's own way onto it.
    let stood = null;
    if (ON !== null) {
      const ring = markFirst && markFirst.rings && markFirst.rings[name] ? markFirst.rings[name] : markFirst ? markFirst.ring : null;
      const rode = ON === 'foe'
        ? await page.evaluate(([id, r, cap, inner]) => window.courtyardDev.rideToFoeOnShadow(id, r, cap, inner), [toward[0], ring, onWay.capS, onWay.inner])
        : await page.evaluate(([id, side, off, near, sec, inner]) => window.courtyardDev.rideOntoShadow(id, side, off, near, sec, inner), [toward[0], onWay.side, onWay.offL, onWay.nearL, onWay.seconds, onWay.inner]);
      got = rode.round;
      stood = rode.on;
      const ok = stood.whole && (ON === 'foe' ? stood.foes.length > 0 && !stood.knight : stood.knight);
      if (!ok) { failed = true; console.error(`courtyard still: ${name}: no ${ON} stood on the shadow of pillar ${toward[0]} (${got.end} at tick ${got.tick})`); }
      else console.log(`courtyard still: ${name}: ${ON === 'foe' ? `${stood.foes.length} foe(s) stand` : 'the knight stands'} on the shadow of pillar ${toward[0]} at tick ${got.tick} (${got.end}), ${(ON === 'foe' ? Math.min(...stood.foes.map((f) => f.at)) : stood.knightAt).toFixed(3)} of the oval's half sides from its middle`);
    }
    const before = await page.evaluate(() => ({ counts: window.courtyardDev.show(0.5), url: window.courtyardDev.png(0.5) }));
    errors.length = 0;
    const door = await page.evaluate(([b]) => window.courtyardDev.world(b), [`/${SHOWN_PACK}/`]);
    const after = await page.evaluate(() => ({ counts: window.courtyardDev.show(0.5), url: window.courtyardDev.png(0.5), pillars: window.courtyardDev.pillars() }));
    if (!door.ready || !door.stood || !door.ground || !door.pillar || door.faults.length) { failed = true; console.error(`courtyard still: ${name}: the door: ${JSON.stringify(door)}`); }
    if (before.counts.pictures || !after.counts.pictures) { failed = true; console.error(`courtyard still: ${name}: pictures before ${before.counts.pictures}, after ${after.counts.pictures}`); }
    for (const [kind, shot] of [['stand-ins', before], ['through the door', after]]) {
      const bytes = pngBytes(shot.url);
      const file = `${OUT}/courtyard-${name}${way ? CROWD : AT}-${kind.replace(/ /g, '-')}.png`;
      writeFileSync(at(file), bytes);
      facts.push({ file, window: name, width, height, seed, level: started.level, tick: got.tick, clockS: got.clockS, bodies: got.enemies, rider: { x: got.x, y: got.y }, view: got.view, crowd, onShadow: stood, kind, parts: shot.counts.parts, pictures: shot.counts.pictures, standIns: shot.counts.standInIds, door: kind === 'stand-ins' ? null : door, pillars: kind === 'stand-ins' ? null : after.pillars, sha256: createHash('sha256').update(bytes).digest('hex') });
      console.log(`courtyard still: ${file}  ${width}x${height}  ${started.level}, seed ${seed}, tick ${got.tick} (${Number(got.clockS).toFixed(2)} s), rider at ${got.x.toFixed(2)}, ${got.y.toFixed(2)}, bodies ${got.enemies}; ${kind}: parts ${shot.counts.parts}, of them pictures ${shot.counts.pictures}, stand-ins ${shot.counts.standInIds.join(' ')}${crowd ? `; about pillar ${crowd.pillar} within ${way.reachL} L: ${crowd.within} bodies (${crowd.left} left, ${crowd.right} right, ${crowd.over} lower on the screen, ${crowd.under} higher; the nearest ${crowd.nearestL.toFixed(2)} L), in view ${crowd.inView}` : ''}`);
    }
    // The crowd's still in parts (courtyard-ride.ts, partOf), for the sheet's measure on the drawn pictures:
    // the same state, the same alpha, through the same door; then the whole once more, which must be the
    // still to the byte (a part's drawing left nothing behind in the scene).
    if (way) {
      for (const part of PARTS) {
        const url = await page.evaluate(([p, id]) => window.courtyardDev.pngOf(0.5, p, id), [part, way.pillar]);
        const bytes = pngBytes(url);
        const file = `${OUT}/courtyard-${name}${CROWD}-part-${part}.png`;
        writeFileSync(at(file), bytes);
        facts.push({ file, window: name, width, height, seed, level: started.level, tick: got.tick, clockS: got.clockS, view: got.view, kind: `part: ${part}`, pillar: way.pillar, sha256: createHash('sha256').update(bytes).digest('hex') });
        console.log(`courtyard still: ${file}  ${width}x${height}  the part "${part}" of tick ${got.tick}`);
      }
      if (a.before) {
        for (const part of ['whole', 'bare']) {
          const bytes = pngBytes(await page.evaluate(([p, id]) => window.courtyardDev.pngBefore(0.5, p, id), [part, way.pillar]));
          const file = `${OUT}/courtyard-${name}${CROWD}-before-${part}.png`;
          writeFileSync(at(file), bytes);
          facts.push({ file, window: name, width, height, seed, level: started.level, tick: got.tick, clockS: got.clockS, view: got.view, kind: `the ground as it lay before: ${part}`, pillar: way.pillar, sha256: createHash('sha256').update(bytes).digest('hex') });
          console.log(`courtyard still: ${file}  ${width}x${height}  the ground as it lay before, "${part}", of tick ${got.tick}`);
        }
      }
      const again = createHash('sha256').update(pngBytes(await page.evaluate(() => window.courtyardDev.png(0.5)))).digest('hex');
      const whole = createHash('sha256').update(pngBytes(after.url)).digest('hex');
      if (again !== whole) { failed = true; console.error(`courtyard still: ${name}: the whole drawn again after its parts is not the still (${again} against ${whole})`); }
      else console.log(`courtyard still: ${name}: the whole drawn again after its parts is the still to the byte`);
    }
    // The base laid denser, a dry look: the same state, the same alpha, through the same door.
    if (a.dense) {
      const id = way ? way.pillar : toward[0];
      const tile = await page.evaluate(() => window.courtyardDev.tileL());
      for (const [word, call, part] of [['today-bare', 'pngOf', 'bare'], ['dense-whole', 'pngDense', 'whole'], ['dense-bare', 'pngDense', 'bare']]) {
        const bytes = pngBytes(await page.evaluate(([c, p, i]) => window.courtyardDev[c](0.5, p, i), [call, part, id]));
        const file = `${OUT}/courtyard-${name}${way ? CROWD : AT}-${word}.png`;
        writeFileSync(at(file), bytes);
        facts.push({ file, window: name, width, height, seed, level: started.level, tick: got.tick, clockS: got.clockS, rider: { x: got.x, y: got.y }, view: got.view, zoom: started.view.zoom, tileL: tile, kind: `the base, a dry look: ${word}`, sha256: createHash('sha256').update(bytes).digest('hex') });
        console.log(`courtyard still: ${file}  ${width}x${height}  "${word}" of tick ${got.tick}; the tile ${tile.today} L today, ${tile.dense} L laid denser`);
      }
      const again = createHash('sha256').update(pngBytes(await page.evaluate(() => window.courtyardDev.png(0.5)))).digest('hex');
      const whole = createHash('sha256').update(pngBytes(after.url)).digest('hex');
      if (again !== whole) { failed = true; console.error(`courtyard still: ${name}: the whole drawn again after the denser lay is not the still (${again} against ${whole})`); }
      else console.log(`courtyard still: ${name}: the whole drawn again after the denser lay is the still to the byte`);
    }
    // The tufts not all alike, an offer: the same state, the same alpha, through the same door.
    if (a.tufts) {
      const id = way ? way.pillar : toward[0];
      for (const [word, call, part] of [['today-bare', 'pngOf', 'bare'], ['tufts-whole', 'pngTufts', 'whole'], ['tufts-bare', 'pngTufts', 'bare']]) {
        const drawn = await page.evaluate(([c, p, i, m]) => (c === 'pngTufts' ? window.courtyardDev[c](0.5, p, i, m) : window.courtyardDev[c](0.5, p, i)), [call, part, id, offered?.more ?? []]);
        const bytes = pngBytes(typeof drawn === 'string' ? drawn : drawn.url);
        const file = `${OUT}/courtyard-${name}${way ? CROWD : AT}-${word}.png`;
        writeFileSync(at(file), bytes);
        const lays = typeof drawn === 'string' ? {} : { tufts: { today: drawn.today, offer: drawn.offer, others: drawn.others, rows: drawn.rows } };
        facts.push({ file, window: name, width, height, seed, level: started.level, tick: got.tick, clockS: got.clockS, rider: { x: got.x, y: got.y }, view: got.view, zoom: started.view.zoom, kind: `the tufts, an offer: ${word}`, ...lays, sha256: createHash('sha256').update(bytes).digest('hex') });
        console.log(`courtyard still: ${file}  ${width}x${height}  "${word}" of tick ${got.tick}${typeof drawn === 'string' ? '' : `; ${drawn.today.length} tufts as the game lays them, ${drawn.offer.length} by the offer, ${drawn.others} other pictures of the ground`}`);
      }
      const again = createHash('sha256').update(pngBytes(await page.evaluate(() => window.courtyardDev.png(0.5)))).digest('hex');
      const whole = createHash('sha256').update(pngBytes(after.url)).digest('hex');
      if (again !== whole) { failed = true; console.error(`courtyard still: ${name}: the whole drawn again after the offer's lay is not the still (${again} against ${whole})`); }
      else console.log(`courtyard still: ${name}: the whole drawn again after the offer's lay is the still to the byte`);
    }
    // The pillars' shadow at other widths, an offer: the same state, the same alpha, through the same door.
    if (typeof a.shadow === 'string') {
      const id = toward[0];
      const whole = createHash('sha256').update(pngBytes(after.url)).digest('hex');
      const solidsWide = await page.evaluate(() => window.courtyardDev.solidsShadow());
      for (const word of a.shadow.split(',')) {
        const wide = word === 'solids' ? solidsWide : Number(word);
        const drawn = await page.evaluate(([i, w]) => window.courtyardDev.pngShadow(0.5, 'whole', i, w), [id, wide]);
        const bytes = pngBytes(drawn.url);
        const file = `${OUT}/courtyard-${name}${AT}-shadow-${word === 'solids' ? 'solids' : String(wide).replace('.', '_')}.png`;
        writeFileSync(at(file), bytes);
        facts.push({ file, window: name, width, height, seed, level: started.level, tick: got.tick, clockS: got.clockS, bodies: got.enemies, rider: { x: got.x, y: got.y }, view: got.view, zoom: started.view.zoom, kind: `the pillars' shadow, an offer: ${wide}`, shadow: { today: drawn.today, wide: drawn.wide, laid: drawn.laid }, pillars: after.pillars, sha256: createHash('sha256').update(bytes).digest('hex') });
        console.log(`courtyard still: ${file}  ${width}x${height}  the pillars' shadow ${wide} of the body's width (the game's ${drawn.today}), ${drawn.laid.length} laid, of tick ${got.tick}`);
      }
      const again = createHash('sha256').update(pngBytes(await page.evaluate(() => window.courtyardDev.png(0.5)))).digest('hex');
      if (again !== whole) { failed = true; console.error(`courtyard still: ${name}: the whole drawn again after the shadow's offer is not the still (${again} against ${whole})`); }
      else console.log(`courtyard still: ${name}: the whole drawn again after the shadow's offer is the still to the byte`);
    }
    // A body on the pillar's shadow: the one state in three parts (courtyard-ride.ts, partOf: the whole, no enemy,
    // no enemy and no solid), each with the shadow as the game lays it and with none laid (courtyard.ts, pngShadow),
    // for the measure of assets-src/floor-la1/proof_pillar_cut.py: which px of the shadow a body covers, and that
    // they are not darkened. Then the whole once more, which must be the still to the byte.
    if (ON !== null && stood !== null) {
      const whole = createHash('sha256').update(pngBytes(after.url)).digest('hex');
      const today = await page.evaluate(() => window.courtyardDev.shadowWide());
      for (const part of ['whole', 'pillars', 'bare']) {
        for (const [word, wide] of [['shadow', today], ['no-shadow', 0]]) {
          const drawn = await page.evaluate(([p, id, w]) => window.courtyardDev.pngShadow(0.5, p, id, w), [part, toward[0], wide]);
          const bytes = pngBytes(drawn.url);
          const file = `${OUT}/courtyard-${name}${AT}-part-${part}-${word}.png`;
          writeFileSync(at(file), bytes);
          const sha = createHash('sha256').update(bytes).digest('hex');
          if (part === 'whole' && word === 'shadow' && sha !== whole) { failed = true; console.error(`courtyard still: ${name}: the whole drawn with the game's shadow is not the still`); }
          facts.push({ file, window: name, width, height, seed, level: started.level, tick: got.tick, clockS: got.clockS, bodies: got.enemies, rider: { x: got.x, y: got.y }, view: got.view, zoom: started.view.zoom, kind: `a body on the shadow: the part "${part}", ${word === 'shadow' ? 'the shadow as the game lays it' : 'no pillar\'s shadow laid'}`, onShadow: stood, shadow: { today: drawn.today, wide: drawn.wide, laid: drawn.laid }, pillars: after.pillars, sha256: sha });
          console.log(`courtyard still: ${file}  ${width}x${height}  the part "${part}", ${word}, of tick ${got.tick}`);
        }
      }
      const again = createHash('sha256').update(pngBytes(await page.evaluate(() => window.courtyardDev.png(0.5)))).digest('hex');
      if (again !== whole) { failed = true; console.error(`courtyard still: ${name}: the whole drawn again after the parts is not the still (${again} against ${whole})`); }
      else console.log(`courtyard still: ${name}: the whole drawn again after the parts is the still to the byte`);
    }
    // A danger mark across the pillar's shadow: the one state in four drawings, through the same door.
    if (marked !== null && marked.mark !== null) {
      const whole = createHash('sha256').update(pngBytes(after.url)).digest('hex');
      const drawn = await page.evaluate(() => window.courtyardDev.pngMark(0.5));
      for (const [word, key, kind] of [['whole', 'whole', 'the whole, as the game draws it'], ['bare', 'bare', 'no mark listed'], ['whole-no-shadow', 'wholeNoShadow', 'the whole with no pillar\'s shadow laid'], ['bare-no-shadow', 'bareNoShadow', 'no mark listed and no pillar\'s shadow laid']]) {
        const bytes = pngBytes(drawn[key]);
        const file = `${OUT}/courtyard-${name}${AT}-mark-${word}.png`;
        writeFileSync(at(file), bytes);
        facts.push({ file, window: name, width, height, seed, level: started.level, tick: got.tick, clockS: got.clockS, bodies: got.enemies, rider: { x: got.x, y: got.y }, view: got.view, zoom: started.view.zoom, kind: `the mark on the shadow: ${kind}`, mark: marked.mark, halfL: marked.halfL, shadow: { today: drawn.today, laid: drawn.laid }, pillar: toward[0], pillars: after.pillars, sha256: createHash('sha256').update(bytes).digest('hex') });
        console.log(`courtyard still: ${file}  ${width}x${height}  ${kind}, of tick ${got.tick}`);
      }
      if (createHash('sha256').update(pngBytes(drawn.whole)).digest('hex') !== whole) { failed = true; console.error(`courtyard still: ${name}: the whole drawn by the mark's four is not the still`); }
      const again = createHash('sha256').update(pngBytes(await page.evaluate(() => window.courtyardDev.png(0.5)))).digest('hex');
      if (again !== whole) { failed = true; console.error(`courtyard still: ${name}: the whole drawn again after the mark's four is not the still (${again} against ${whole})`); }
      else console.log(`courtyard still: ${name}: the whole drawn again after the mark's four is the still to the byte`);
    }
    // The paving's own px: the same state, the same alpha, through the same door, as the bare field with and without the slabs.
    if (a.paving) {
      const id = toward[0];
      const whole = createHash('sha256').update(pngBytes(after.url)).digest('hex');
      for (const part of ['bare', 'earth']) {
        const got2 = part === 'bare' ? { url: await page.evaluate((i) => window.courtyardDev.pngOf(0.5, 'bare', i), id), groups: 0, pieces: 0 } : await page.evaluate((i) => window.courtyardDev.pngNoSlabs(0.5, 'bare', i), id);
        const bytes = pngBytes(got2.url);
        const file = `${OUT}/courtyard-${name}${AT}-paving-${part}.png`;
        writeFileSync(at(file), bytes);
        facts.push({ file, window: name, width, height, seed, level: started.level, tick: got.tick, clockS: got.clockS, rider: { x: got.x, y: got.y }, view: got.view, zoom: started.view.zoom, kind: part === 'bare' ? 'the bare field as the game lays it' : 'the bare field with the paving\'s slabs left out', left_out: { groups: got2.groups, pieces: got2.pieces }, sha256: createHash('sha256').update(bytes).digest('hex') });
        console.log(`courtyard still: ${file}  ${width}x${height}  the bare field${part === 'earth' ? ` with the paving's slabs left out (${got2.groups} whole groups, ${got2.pieces} pieces)` : ''}, of tick ${got.tick}`);
      }
      const again = createHash('sha256').update(pngBytes(await page.evaluate(() => window.courtyardDev.png(0.5)))).digest('hex');
      if (again !== whole) { failed = true; console.error(`courtyard still: ${name}: the whole drawn again after the paving's own px is not the still (${again} against ${whole})`); }
      else console.log(`courtyard still: ${name}: the whole drawn again after the paving's own px is the still to the byte`);
    }
    // The ground while the view moves: the knight rides on, and each step of the rules is drawn through the same door.
    if (MOTION > 0) {
      let last = got;
      const tile = await page.evaluate(() => window.courtyardDev.tileL());
      for (let k = 1; k <= MOTION; k++) {
        const step = await page.evaluate(([ids]) => window.courtyardDev.rideOn(ids, 1), [toward]);
        if (step.end !== 'steps' || step.tick !== last.tick + 1) { failed = true; console.error(`courtyard still: ${name}: the ride on made no single step (${step.end}, tick ${last.tick} to ${step.tick})`); break; }
        // The bare field alone (no enemy, no solid; the knight stays): the ground is what is asked of, and the disk is short.
        for (const part of ['bare']) {
          const bytes = pngBytes(await page.evaluate(([p, id]) => window.courtyardDev.pngOf(0.5, p, id), [part, toward[0]]));
          const file = `${OUT}/courtyard-${name}${AT}-motion-${k}-${part}.png`;
          writeFileSync(at(file), bytes);
          facts.push({ file, window: name, width, height, seed, level: started.level, tick: step.tick, clockS: step.clockS, bodies: step.enemies, rider: { x: step.x, y: step.y }, view: step.view, zoom: started.view.zoom, tileL: tile, kind: `the ground while the view moves: step ${k} of ${MOTION}, the bare field`, step: k, sha256: createHash('sha256').update(bytes).digest('hex') });
        }
        console.log(`courtyard still: ${name}: step ${k} of ${MOTION}, tick ${step.tick}: the knight at ${step.x.toFixed(4)}, ${step.y.toFixed(4)}; the view at ${step.view.x.toFixed(4)}, ${step.view.y.toFixed(4)} (moved ${(step.view.x - last.view.x).toFixed(4)}, ${(step.view.y - last.view.y).toFixed(4)} L)`);
        last = step;
      }
    }
    console.log(`courtyard still: ${name}: pillars of the plan ${after.pillars.length}, of them in the field's window ${after.pillars.filter((p) => p.inField).length}; the door ${JSON.stringify(door)}`);
    if (errors.length) { failed = true; console.error(`courtyard still: errors of the page at ${name}: ${errors.join(' | ')}`); }
    console.log(`courtyard still: ${name}: requests to another site: ${outside.length}`);
    if (outside.length) failed = true;
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ made: `node tests/world/floors/dev/courtyard-still.mjs --windows ${names.join(',')} ${wayAll ? (CLOSER ? '--crowd closer' : '--crowd') : `--toward ${toward.join(',')} ${BESIDE !== null ? `--beside ${BESIDE}` : `--share ${share}`} --seconds ${seconds}${typeof a.view === 'string' && !a.paving ? ` --view ${a.view}` : ''}${MARK !== null ? ` --mark ${MARK}` : ''}${ON !== null ? ` --on-shadow ${ON}` : ''}${typeof a.shadow === 'string' ? ` --shadow ${a.shadow}` : ''}`}${a.paving ? `${typeof a.view === 'string' ? ` --view ${a.view}` : ''} --paving` : ''}${MOTION > 0 ? ` --motion ${MOTION}` : ''}${offer !== null ? ` --offer ${offer}` : ''}${KEPT ? ' --packed' : ''}`, way: wayAll, offer: offered, packed: KEPT ? 'the packs of the run before' : 'packed by this run', browser: version, drawing, seed, stills: facts }, null, 2) + '\n');
  console.log(`courtyard still: ${version}, ${drawing}`);
} catch (e) {
  failed = true;
  console.error(`courtyard still: ${e.message}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
