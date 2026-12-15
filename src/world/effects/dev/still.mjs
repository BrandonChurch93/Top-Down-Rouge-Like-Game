// The stills, the strips and the clip of the effects, from their dev page (dev/index.html).
//   node src/world/effects/dev/still.mjs --strips          the strips alone: a death with blood on and with blood off,
//                                                          a hit and a guarded hit, moment by moment, at the wide
//                                                          window's pixels a L, at 100 and at 400 percent
//   node src/world/effects/dev/still.mjs --tick 3600       the real level (a run of the real rules ridden by the page's
//                                                          own rider) at that tick in the four windows: with the
//                                                          effects' painters and with the scene's stand-ins
//   node src/world/effects/dev/still.mjs --swing           the Greatsword's cut on a flat ground at the wide window's pixels a L:
//                                                          the data's sector, cut 1, cut 2 and the evolved round cut, moment by moment
//   node src/world/effects/dev/still.mjs --open            the six weapons a run opens on the data's shapes, the same way
//   node src/world/effects/dev/still.mjs --starters        the Lance's thrust, the Flail's ball and the Longbow's arrow on the
//                                                          data's shapes on a flat ground, at the wide window's pixels a L
//   node src/world/effects/dev/still.mjs --rings           the field's small lights (a gem, a pickup, a chest, a heal, a level,
//                                                          a revive), a row a look, moment by moment, bright and half bright
//   --find 600,7200      rides from the first tick to the second and says the ticks with the most deaths in the view
//   --windows wide,ipad  only the windows named      --seed 20261202      --blood off      --brightness 50      --quality low
//   --replay replays/la1-1-none-seed-0.json   the run of that committed replay in place of the page's own rider;
//                        the rules refuse a file of another data set by name, and so does this
//   --field own|wide     the window whose field the rules play in. Default own: each window plays its own run, as
//                        the game does there (the field of view is a rule: another window, another run), so a tick
//                        is found for each window. A named window: one run in every window asked, drawn larger or
//                        smaller than the game draws it there (the scene fills the canvas with the rules' view)
//   --times 1.2055       the window drawn that many times its size, at the nearest size of exactly its own shape: a ride
//                        of one window seen at another window's pixels a length unit (the sizes are said in the facts)
//   --floor 300,43500,150   a search: the light of the floor about the knight and the Censer's smoke listed, every step ticks
//   --clip 5             also the frames of that many seconds at the wide window from the tick (out/work/effects/clip/)
//   --out out/work/x     another folder under out/
// The packs are made of assets-src/ by the sheets' packer into <out>/assets/ (never committed). The page is
// served by the pinned Vite from the source, with no build: nothing here is in dist/. The browser is the
// machine's own Chromium through playwright-core, headless. FACTS.json: each file's sha256 and what it holds.
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const ALL = Object.keys(cfg.windows).filter((n) => cfg.windows[n] && typeof cfg.windows[n] === 'object');
const names = typeof a.windows === 'string' ? a.windows.split(',') : ALL;
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`effects still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const replay = typeof a.replay === 'string' ? JSON.parse(readFileSync(at(a.replay), 'utf8')) : null;
const seed = replay ? replay.seed : typeof a.seed === 'string' ? Number(a.seed) : 20261202;
const tick = typeof a.tick === 'string' ? Number(a.tick) : 0;
/** By window: whether a replay is ridden as it was recorded (dev.ts, startReplay). */
const rideAs = {};
/** The weapons the page's own rider takes where a hand offers one, the first named first (another ride than without: the still says so). */
const want = typeof a.want === 'string' ? a.want.split(',') : [];
const pulseAt = typeof a.pulse === 'string' ? Number(a.pulse) : 0;
const flash = typeof a.flash === 'string' ? a.flash.split(',') : [];
const stun = typeof a.stun === 'string' ? Number(a.stun) : 0;
/** --weave 13000: from that tick the page's rider weaves across his own way (dev.ts, weave): another ride from then on, said in the facts. */
const weaveAt = typeof a.weave === 'string' ? Number(a.weave) : -1;
/** --veer 1100,90,4: from that tick the page's rider rides straight legs, each turned so many degrees from the leg before, a new leg every so many stamps of the fire line's trail (dev.ts, veer): another ride from then on, said in the facts. */
const veer = typeof a.veer === 'string' ? a.veer.split(',').map(Number) : null;
if (veer && (veer.length !== 3 || veer.some((n) => !Number.isFinite(n)))) throw new Error('--veer wants a tick, the degrees of a turn and the stamps of a leg: --veer 1100,90,4');
/** --halt 1500: from that tick the page's rider stands still (dev.ts, halt): another ride from then on, said in the facts. */
const haltAt = typeof a.halt === 'string' ? Number(a.halt) : -1;
/** --meet 900: from that tick the page's rider rides at the bodies nearest him (dev.ts, meet): another ride from then on, said in the facts. */
const meetAt = typeof a.meet === 'string' ? Number(a.meet) : -1;
/**
 * --stepson 2,4,8: after the still of --tick, the same run played on by so many STEPS of the rules in all (dev.ts, rideOn), a painted still at each: a step is a
 * tick of the gate, and while a hand of cards is open the world's tick stands and the scene's own count runs on, so what the scene lists for that stand alone
 * (the ring of a level earned) is seen. It takes the place of --more; each still's facts say `stepsOn` and the world's tick reached.
 */
const stepsOn = typeof a.stepson === 'string' ? a.stepson.split(',').map(Number).filter((n) => n > 0).sort((x, y) => x - y) : [];
const more = stepsOn.length ? stepsOn : typeof a.more === 'string' ? a.more.split(',').map(Number).filter((t) => t > tick).sort((x, y) => x - y) : [];
const clipS = typeof a.clip === 'string' ? Number(a.clip) : 0;
const blood = a.blood !== 'off';
const brightness = typeof a.brightness === 'string' ? Number(a.brightness) : 100;
const quality = typeof a.quality === 'string' ? a.quality : 'high';
const OUT = typeof a.out === 'string' ? a.out : 'out/work/effects';
const PAGE = '/src/world/effects/dev/index.html';
/** The window whose field the rules play in, for every window asked: one run in the four windows. `--field own`: each window's own. */
const field = typeof a.field !== 'string' || a.field === 'own' ? null : cfg.windows[a.field];
if (typeof a.field === 'string' && a.field !== 'own' && (!field || typeof field !== 'object')) { console.error(`effects still: there is no window "${a.field}" in config/showcase.json`); process.exit(1); }
/**
 * --caprow computer | ipad | phone | window: the cap row the page's own rider is started on (dev.ts, startRun, which refuses a word that is
 * no row). Left out: computer, the row every still before this word was ridden on. `window`: the row the window rule gives the window whose
 * field the rules play in (src/core/window.ts, capRow: LR515, point (i); dev.ts, capRowOf), read as the plan lays that window (planWindow),
 * so that a still of a phone's window is a still of the ride a phone is given. A replay rides its file's own row and reads no word of this.
 * The other calls of startRun in this file are not turned by this word: they stay on the computer's row, as built.
 * PICK (PLAN.md lays no word of a dev tool's own words; decided inside this piece by the lead's rule 24): left out, the row is the computer's,
 * so that no script written before the word makes other stills than it made. Undone: the word after the colon in the line below.
 * PICK (src/core/window.ts l.30 gives a window its row and names no window for a still whose field is another window's; the lead's rule 24):
 * with --field, `window` is the row of the field's window, the one whose rules play. Undone: `name` alone handed to planWindow, further down.
 */
const capRowWord = typeof a.caprow === 'string' ? a.caprow : 'computer';
/** A judged window as the plan lays it (src/scenes/test/plan-values.json, windows), in the window rule's own words (src/core/window.ts, WindowSpec): device pixels, the device scale, touch or none. */
const planWindow = (name) => { const w = JSON.parse(readFileSync(at('src/scenes/test/plan-values.json'), 'utf8')).windows[name]; if (!w || typeof w !== 'object' || !(w.widthPx > 0) || !(w.heightPx > 0) || !(w.deviceScale > 0) || typeof w.touch !== 'boolean') throw new Error(`--caprow window: the plan lays no window "${name}" with its size, its device scale and its touch (src/scenes/test/plan-values.json, windows)`); return { width: w.widthPx, height: w.heightPx, deviceScale: w.deviceScale, touch: w.touch }; };
/** The ground of the strips: the page's own flat colour (the median of FX7-1's grass, as the bodies' strips have it). */
const GROUND = typeof a.ground === 'string' ? parseInt(a.ground, 16) : 0x626e24;
/**
 * The moments of a strip, as shares of the effect's life: the page's own choice of what to show.
 * --moments 0.6,0.6333,...: a sheet's own moments in their place (a strip tick by tick: the sheet's script makes
 * the shares of the settings, assets-src/fx-steel/spray_fall_sheet.py `ticks`); the facts say the shares in force.
 */
const SHARES = typeof a.moments === 'string' ? a.moments.split(',').map(Number) : [0, 0.1, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95];
if (SHARES.length === 0 || SHARES.some((t) => !(t >= 0 && t < 1))) throw new Error(`--moments: shares of a life, each from 0 to under 1: ${a.moments}`);

// --packed <folder>: the art is not packed again; a pack made before by the same call of pipeline/art/pack.mjs from the same assets-src is copied in (a still's tool: many stills of one tree)
if (typeof a.packed === 'string') {
  mkdirSync(at(OUT), { recursive: true });
  cpSync(a.packed, at(`${OUT}/assets`), { recursive: true });
  console.log(`effects still: the pack of ${a.packed}, not packed again`);
  // --scratchpieces <folder>:<pack>:<part>: A SCRATCH OF THE PAGE'S OWN, in no pack of the game (a sheet before a build: the pieces of a working take are shown on a real
  // fight without a part.json, so the packer of the game never sees them). Each piece named in <folder>/index.json (`pieces`: name, file, size, root_share) is copied
  // beside the COPIED pack of this run and listed in its pack.json as a sheet of its own and a frame `<part>/<name>`, by the pack's own px a L (the piece's own px, never
  // drawn larger than its file by a painter that lays it smaller), its anchor the piece's `root_share`. Only the copy under --out is written; public/assets is never touched.
  if (typeof a.scratchpieces === 'string') {
    // more than one folder: <folder>:<pack>:<part>,<folder>:<pack>:<part>
    for (const one of a.scratchpieces.split(',')) {
      const [folder, pack, part] = one.split(':');
      const index = JSON.parse(readFileSync(at(`${folder}/index.json`), 'utf8'));
      const file = at(`${OUT}/assets/${pack}/pack.json`);
      const json = JSON.parse(readFileSync(file, 'utf8'));
      for (const piece of index.pieces) {
        const from = `${folder}/${piece.file.split('/').pop()}`;
        const bytes = readFileSync(at(from));
        const name = `scratch-${part}-${piece.name}.png`;
        writeFileSync(at(`${OUT}/assets/${pack}/${name}`), bytes);
        json.sheets.push({ file: name, width: piece.size[0], height: piece.size[1], bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') });
        // a piece that says its own `wL` and `hL` (assets-src/fx-steel/puff_scratch.mjs: a frame as the pack's own script cuts it, sharper than the pack's px a L) keeps them
        json.frames[`${part}/${piece.name}`] = { sheet: json.sheets.length - 1, x: 0, y: 0, w: piece.size[0], h: piece.size[1], wL: piece.wL ?? piece.size[0] / json.pxPerL, hL: piece.hL ?? piece.size[1] / json.pxPerL, ax: piece.root_share[0], ay: piece.root_share[1], from: [from] };
      }
      writeFileSync(file, JSON.stringify(json));
      console.log(`effects still: ${index.pieces.length} scratch pieces of ${folder} listed in the copied pack ${pack} as ${part}/<name> (in no pack of the game)`);
    }
  }
} else {
  const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', `${OUT}/assets`, '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
  process.stdout.write(packed.stdout);
  if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }
}

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/effects/dev/index.html'] },
  cacheDir: at(`${OUT}/.vite`),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const facts = [];
const save = (file, url) => { const bytes = pngBytes(url); writeFileSync(at(file), bytes); return createHash('sha256').update(bytes).digest('hex'); };

async function open(name) {
  // --times r: the window drawn r times its size, at the nearest size of exactly its own shape (so a replay made in
  // it is still ridden as recorded): a ride of the wide window seen at another window's pixels a length unit
  const own = cfg.windows[name];
  const part = (x, y) => (y === 0 ? x : part(y, x % y));
  const unit = part(own.width, own.height);
  const steps = typeof a.times === 'string' ? Math.max(1, Math.round(unit * Number(a.times))) : unit;
  const width = (own.width / unit) * steps, height = (own.height / unit) * steps;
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
  await page.goto(base + PAGE);
  await page.waitForFunction(() => Boolean(window.effectsDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the effects page did not start: ${errors.join(' | ') || 'no error was given'}`); });
  if (replay) {
    const started = await page.evaluate(([f, asp]) => { try { return { asRecorded: window.effectsDev.startReplay(f, asp ?? undefined).asRecorded }; } catch (e) { return { refused: `${e.name}: ${e.message}` }; } }, [replay, field ? field.width / field.height : null]);
    if (started.refused) throw new Error(`the replay ${a.replay} is not played: ${started.refused}`);
    // the ride as it was recorded (the file's own start and view), or the file's inputs in another field: said in the facts
    rideAs[name] = started.asRecorded ? 'as recorded: the file\'s own start and view (this window is the one it was made in)' : 'NOT as recorded: the file\'s inputs in this window\'s own field without a HUD strip (dev.ts, startReplay)';
  } else {
    await page.evaluate(([w]) => window.effectsDev.want(w), [want]);
    await page.evaluate(([t]) => window.effectsDev.weave(t), [weaveAt]);
    if (veer) await page.evaluate(([t, d, n]) => window.effectsDev.veer(t, d, n), veer);
    await page.evaluate(([t]) => window.effectsDev.halt(t), [haltAt]);
    await page.evaluate(([t]) => window.effectsDev.meet(t), [meetAt]);
    // --level 1.4: the page's own rider on land 1's level 4, kept alive by the contract's test switch (dev.ts, startRun): not a ride of a stored replay
    const lvl = typeof a.level === 'string' ? a.level.split('.').map(Number) : null;
    // --zoom 0.75: the ride starts at that row of `field_zoom_start_choices` (RunStart.fieldZoomStart): the closer view
    const zoom = typeof a.zoom === 'string' ? Number(a.zoom) : null;
    // --starter rime_glaive: the ride begins with that weapon in the place of the first ride's (dev.ts, startRun)
    const starter = typeof a.starter === 'string' ? a.starter : null;
    // --caprow: the row of this ride is the word's; for `window`, the row the page says for the window whose field the rules play in (--field, or this window)
    const row = capRowWord === 'window' ? await page.evaluate(([w]) => window.effectsDev.capRowOf(w), [planWindow(typeof a.field === 'string' && a.field !== 'own' ? a.field : name)]) : capRowWord;
    await page.evaluate(([r, s, f, l, z, st]) => window.effectsDev.startRun(r, s, f ?? undefined, l ? { land: l[0], level: l[1] } : undefined, z ?? undefined, st ?? undefined), [row, seed, field ? field.width / field.height : null, lvl, zoom, starter]);
    if (lvl) rideAs[name] = `NOT a stored ride: the page's own rider on level ${a.level}, seed ${seed}, cap row ${row}${capRowWord === 'window' ? ' by the window rule (dev.ts, capRowOf)' : ''}, kept alive by the contract's test switch keptAlive (dev.ts, startRun)${zoom ? `, the field's zoom at the start ${zoom}` : ''}${starter ? `, begun with the weapon ${starter} in the place of the first ride's starter` : ''}${meetAt >= 0 ? `, from tick ${meetAt} steered at the bodies nearest him (dev.ts, meet)` : ''}`;
  }
  const loaded = await page.evaluate(([b]) => window.effectsDev.load(b), [`/${OUT}/assets/`]);
  if (!loaded.effects) { failed = true; console.error(`effects still: ${name}: the effects' painters do not stand (${JSON.stringify(loaded)})`); }
  return { context, page, outside, errors, width, height, loaded };
}

/** The ways of a blow shown, as shares of a turn, and the share of the death they are shown at: the page's own choice. */
const WAYS = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875];
const WAY_AT = 0.3;
try {
  mkdirSync(at(OUT), { recursive: true });
  if (a.strips) {
    const w = await open('wide');
    const px = cfg.windows.wide.width / (await w.page.evaluate(() => window.effectsDev.startRun('computer', 1).w));
    const rows = {
      'death-blood-on': { blood: true, moments: SHARES.map((t) => ({ what: 'death', t, id: 7, body: true })) },
      'death-blood-off': { blood: false, moments: SHARES.map((t) => ({ what: 'death', t, id: 7, body: true })) },
      'death-alone-blood-on': { blood: true, moments: SHARES.map((t, i) => ({ what: 'death', t, id: 11 + (i % 2) })) },
      'death-alone-blood-off': { blood: false, moments: SHARES.map((t, i) => ({ what: 'death', t, id: 11 + (i % 2) })) },
      hit: { blood: true, moments: SHARES.map((t) => ({ what: 'hit', t, id: 3, body: true })) },
      guard: { blood: true, moments: SHARES.map((t) => ({ what: 'guard', t, id: 3, body: true })) },
      'hit-half-bright': { blood: true, brightness: 50, moments: SHARES.map((t) => ({ what: 'hit', t, id: 3, body: true })) },
      // R15: one moment of a death, the blow from eight ways (the dark dot: where the knight stands)
      'death-ways-blood-on': { blood: true, moments: WAYS.map((way) => ({ what: 'death', t: WAY_AT, id: 7, body: true, way })) },
      'death-ways-blood-off': { blood: false, moments: WAYS.map((way) => ({ what: 'death', t: WAY_AT, id: 7, body: true, way })) },
      'hit-ways': { blood: true, moments: WAYS.map((way) => ({ what: 'hit', t: WAY_AT, id: 3, body: true, way })) },
      // R16: a body of stone with blood on; an elite's death; the blow that kills a giant (its spray comes after its keys)
      'death-stone-blood-on': { blood: true, moments: SHARES.map((t) => ({ what: 'death', t, id: 7, way: 0, look: 'enemy_la1_gargoyle_hound' })) },
      'death-elite-blood-on': { blood: true, moments: SHARES.map((t) => ({ what: 'death', t, id: 7, way: 0, form: 'elite', radius: 'enemy_elite_body_radius_L' })) },
      'death-giant-blow': { blood: true, moments: SHARES.map((t) => ({ what: 'death', t, id: 7, way: 0, form: 'giant', look: 'enemy_la1_giant_boar_raider', radius: 'enemy_giant_body_radius_L' })) },
      'giant-spray-blood-on': { blood: true, moments: SHARES.map((t) => ({ what: 'big', t, id: 5 })) },
      'giant-spray-blood-off': { blood: false, moments: SHARES.map((t) => ({ what: 'big', t, id: 5 })) },
      'giant-spray-facing-left': { blood: true, moments: SHARES.map((t) => ({ what: 'big', t, id: 5, facing: -1 })) },
    };
    // --giant <folder>: a checkout of the giants' part (assets-src/body-la1-giant-boar-raider of agent/world-giants,
    // not of this branch): its last death key lies under the spray, by its own part.json
    let under = null;
    if (typeof a.giant === 'string') {
      const part = JSON.parse(readFileSync(`${a.giant}/part.json`, 'utf8'));
      const keys = part.frames.filter((f) => /^death-\d+$/.test(f.name));
      const last = keys[keys.length - 1];
      under = { url: `data:image/png;base64,${readFileSync(`${a.giant}/${last.file}`).toString('base64')}`, pxPerL: part.size.px / part.size.L, ax: part.anchor[0], ay: part.anchor[1], key: `${part.part}/${last.name}` };
    }
    // --bigwords '<json>' --bigname <word>: A SHEET'S OFFER, nothing of it in the game: the strips of a big body's spray laid by the game's own painter under
    // these words in place of steel.ts BIG's (dev.ts, bigAs); the strips' files carry the word, the facts the words in force
    const bigSaid = typeof a.bigwords === 'string' ? await w.page.evaluate((words) => window.effectsDev.bigAs(words), JSON.parse(a.bigwords)) : null;
    const bigName = bigSaid ? `-${typeof a.bigname === 'string' ? a.bigname : 'offer'}` : '';
    for (const [name, r] of Object.entries(rows)) {
      if (typeof a.only === 'string' && !name.startsWith(a.only)) continue;
      await w.page.evaluate(([b, p]) => window.effectsDev.set(b, p), [r.blood, r.brightness ?? 100]);
      const big = r.moments.some((m) => m.what === 'big');
      const label = big ? `${name}${bigName}` : name;
      for (const zoom of [1, 4]) {
        const s = await w.page.evaluate(([m, p, z, g, u]) => window.effectsDev.strip(m, p, z, g, u ?? undefined), [r.moments, px, zoom, GROUND, big ? under : null]);
        const file = `${OUT}/strip-${label}-${zoom}x.png`;
        facts.push({ file, strip: label, width: s.width, height: s.height, pxPerL: px, zoom, shares: SHARES, blood: r.blood, brightnessPct: r.brightness ?? 100, ...(big && under ? { under: under.key, riseL: s.riseL } : {}), ...(big && bigSaid ? { bigWords: bigSaid, by: 'the dev page: a sheet\'s offer, the game\'s own painter under other words (dev.ts, bigAs)' } : {}), laid: s.laid, sha256: save(file, s.url) });
        console.log(`effects still: ${file}  ${s.width}x${s.height}  ${px.toFixed(2)} px a L, ${zoom}x`);
      }
    }
    if (w.errors.length) { failed = true; console.error(`effects still: errors of the page: ${w.errors.join(' | ')}`); }
    if (w.outside.length) failed = true;
    await w.context.close();
  }
  if (a.swing) {
    const w = await open('wide');
    const px = cfg.windows.wide.width / (await w.page.evaluate(() => window.effectsDev.startRun('computer', 1).w));
    /** The moments of a cut, as shares of its life: the page's own choice of what to show. */
    const LIFE = [0, 0.15, 0.3, 0.45, 0.6, 0.8, 1];
    const rows = {
      'cut-1-rank-1-shape': LIFE.map((t) => ({ cut: 1, rank: 0, t, shape: true })),
      'cut-1-rank-1-bodies': LIFE.map((t) => ({ cut: 1, rank: 0, t, bodies: true })),
      'cut-2-rank-1-bodies': LIFE.map((t) => ({ cut: 2, rank: 0, t, bodies: true })),
      'cut-1-rank-5-shape': LIFE.map((t) => ({ cut: 1, rank: 4, t, shape: true })),
      'cut-3-evolved-shape': LIFE.map((t) => ({ cut: 3, rank: -1, t, shape: true })),
      'cut-3-evolved-bodies': LIFE.map((t) => ({ cut: 3, rank: -1, t, bodies: true })),
    };
    for (const [label, moments] of Object.entries(rows)) {
      const s = await w.page.evaluate(([m, p, g]) => window.effectsDev.swing(m, p, g), [moments, px, GROUND]);
      const file = `${OUT}/swing-${label}.png`;
      facts.push({ file, swing: label, width: s.width, height: s.height, pxPerL: px, shares: LIFE, laid: s.laid, sectors: s.sectors, sha256: save(file, s.url) });
      console.log(`effects still: ${file}  ${s.width}x${s.height}  ${px.toFixed(2)} px a L; ${s.laid.map((l) => l.filter((n) => n.startsWith('fx-greatsword')).join('+') || 'nothing').join(', ')}`);
    }
    if (w.errors.length) { failed = true; console.error(`effects still: errors of the page: ${w.errors.join(' | ')}`); }
    if (w.outside.length) failed = true;
    await w.context.close();
  }
  if (a.starters) {
    const w = await open('wide');
    const px = cfg.windows.wide.width / (await w.page.evaluate(() => window.effectsDev.startRun('computer', 1).w));
    /** The moments of a thrust, as shares of its life, and the places of a ball and of an arrow, as shares of a turn: the page's own choice of what to show. */
    const LIFE = [0, 0.1, 0.2, 0.35, 0.55, 0.75, 0.95];
    const TURNS = [0, 0.125, 0.25, 0.4, 0.5, 0.7, 0.875];
    const rows = {
      'lance-jab-rank-1-shape': LIFE.map((t) => ({ what: 'lance', reach: 'jab', rank: 0, t, shape: true })),
      'lance-jab-rank-1-bodies': LIFE.map((t) => ({ what: 'lance', reach: 'jab', rank: 0, t, bodies: true })),
      'lance-jab-rank-1-facing-left': LIFE.map((t) => ({ what: 'lance', reach: 'jab', rank: 0, t, bodies: true, facing: -1 })),
      'lance-couch-rank-1-shape': LIFE.filter((_, i) => i % 2 === 0).map((t) => ({ what: 'lance', reach: 'couch', rank: 0, t, shape: true, bodies: true })),
      'lance-couch-evolved': [0.2, 0.75].map((t) => ({ what: 'lance', reach: 'evolved', rank: -1, t, shape: true })),
      'flail-rank-1-shape': TURNS.map((turn) => ({ what: 'flail', rank: 0, turn, shape: true })),
      'flail-rank-1-bodies': TURNS.map((turn) => ({ what: 'flail', rank: 0, turn, bodies: true })),
      'flail-evolved-shape': TURNS.filter((_, i) => i % 2 === 0).map((turn) => ({ what: 'flail', rank: -1, turn, shape: true })),
      'arrow-shape': TURNS.map((turn) => ({ what: 'arrow', rank: 0, turn, shape: true })),
      'arrow-bodies': TURNS.map((turn) => ({ what: 'arrow', rank: 0, turn, bodies: true })),
      'sunder-shape': LIFE.map((t) => ({ what: 'sunder', rank: -1, t, shape: true })),
      'sunder-bodies': LIFE.map((t) => ({ what: 'sunder', rank: -1, t, bodies: true })),
    };
    for (const [label, moments] of Object.entries(rows)) {
      // at the game's size only: the proof's script enlarges a strip pixel by pixel (a figure drawn at four
      // times the pixels would show more than the game does)
      const s = await w.page.evaluate(([m, p, g]) => window.effectsDev.starters(m, p, g), [moments, px, GROUND]);
      const file = `${OUT}/starters-${label}.png`;
      facts.push({ file, starters: label, width: s.width, height: s.height, pxPerL: px, moments, laid: s.laid, shapes: s.shapes, sha256: save(file, s.url) });
      console.log(`effects still: ${file}  ${s.width}x${s.height}  ${px.toFixed(2)} px a L`);
    }
    if (w.errors.length) { failed = true; console.error(`effects still: errors of the page: ${w.errors.join(' | ')}`); }
    if (w.outside.length) failed = true;
    await w.context.close();
  }
  if (a.open) {
    const w = await open('wide');
    const px = cfg.windows.wide.width / (await w.page.evaluate(() => window.effectsDev.startRun('computer', 1).w));
    /** The moments of a life, as shares of it: the page's own choice of what to show. */
    const LIFE = [0, 0.1, 0.2, 0.35, 0.55, 0.75, 0.95];
    const SOME = LIFE.filter((_, i) => i % 2 === 0);
    /** The Bulwark's front as shares of its radius beside the shares of its life: the rules grow it; the page shows it small, half and whole. */
    const FRONT = [0.15, 0.3, 0.5, 0.75, 1, 1, 1];
    const rows = {
      'ball-rank-1': LIFE.map((t) => ({ what: 'ball', rank: 0, t, shape: true, bodies: true })),
      'blast-rank-1-shape': LIFE.map((t) => ({ what: 'blast', rank: 0, t, shape: true })),
      'blast-rank-1-bodies': LIFE.map((t) => ({ what: 'blast', rank: 0, t, bodies: true })),
      'blast-evolved': SOME.map((t) => ({ what: 'blast', rank: -1, t, shape: true })),
      'horn-rank-1-shape': LIFE.map((t) => ({ what: 'horn', rank: 0, t, shape: true })),
      'horn-rank-1-bodies': LIFE.map((t) => ({ what: 'horn', rank: 0, t, bodies: true })),
      'horn-evolved': SOME.map((t) => ({ what: 'horn', rank: -1, t, shape: true, bodies: true })),
      'bulwark-rank-1-shape': LIFE.map((t, i) => ({ what: 'bulwark', rank: 0, t, front: FRONT[i], shape: true })),
      'bulwark-rank-1-bodies': LIFE.map((t, i) => ({ what: 'bulwark', rank: 0, t, front: FRONT[i], bodies: true })),
      'bulwark-evolved': SOME.map((t, i) => ({ what: 'bulwark', rank: -1, t, front: FRONT[i * 2], shape: true, bodies: true })),
      'bell-shape': LIFE.map((t) => ({ what: 'bell', rank: 0, t, shape: true })),
      'bell-bodies': LIFE.map((t) => ({ what: 'bell', rank: 0, t, bodies: true })),
      'censer-rank-1-shape': LIFE.map((t, i) => ({ what: 'censer', rank: 0, t, now: i * 20, shape: true })),
      'censer-rank-1-bodies': LIFE.map((t, i) => ({ what: 'censer', rank: 0, t, now: i * 20, bodies: true })),
      'censer-evolved': SOME.map((t, i) => ({ what: 'censer', rank: -1, t, now: i * 40, shape: true, bodies: true })),
      'curse-shape': [0.1, 0.3, 0.6, 0.9, 1.3, 1.7, 2.1].map((t) => ({ what: 'curse', rank: 0, t, gap: 0.55, shape: true, bodies: true })),
      'curse-bodies': [0.1, 0.3, 0.6, 0.9, 1.3, 1.7, 2.1].map((t) => ({ what: 'curse', rank: 0, t, gap: 0.55, bodies: true })),
    };
    for (const [label, moments] of Object.entries(rows)) {
      // at the game's size only: the proof's script enlarges a strip pixel by pixel
      const s = await w.page.evaluate(([m, p, g]) => window.effectsDev.open(m, p, g), [moments, px, GROUND]);
      const file = `${OUT}/open-${label}.png`;
      facts.push({ file, open: label, width: s.width, height: s.height, pxPerL: px, moments, laid: s.laid, shapes: s.shapes, sha256: save(file, s.url) });
      console.log(`effects still: ${file}  ${s.width}x${s.height}  ${px.toFixed(2)} px a L`);
    }
    if (w.errors.length) { failed = true; console.error(`effects still: errors of the page: ${w.errors.join(' | ')}`); }
    if (w.outside.length) failed = true;
    await w.context.close();
  }
  if (typeof a.shotscan === 'string') {
    // --shotscan 600,9000 [--level 1.6]: a SEARCH, no picture: rides the first window's run and says, shooter by shooter (the body of the data that loosed
    // each missile, dev.ts watchShots), the ticks its missiles first stood live; <out>/shotscan-<window>.json holds every one. For a strip of a shot by --keys.
    const [from, to] = a.shotscan.split(',').map(Number);
    const w = await open(names[0]);
    let got = null;
    for (let t = from; t <= to; t += 600) got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [Math.min(t, to)]);
    if (!got || got.tick < to) got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [to]);
    const begun = await w.page.evaluate(() => window.effectsDev.shotsBegun());
    const by = new Map();
    for (const b of begun) { const k = `${b.body || 'no shooter'} r ${b.r}`; by.set(k, [...(by.get(k) ?? []), b.tick]); }
    console.log(`effects still: the ride stands at tick ${got.tick} (${got.end}), ${got.enemies} bodies`);
    for (const [k, ticks] of by) console.log(`effects still: ${k}: ${ticks.length} missiles, first live at ${[...new Set(ticks)].slice(0, 12).join(' ')}, last ${[...new Set(ticks)].slice(-6).join(' ')}`);
    writeFileSync(at(`${OUT}/shotscan-${names[0]}.json`), JSON.stringify({ window: names[0], seed, level: typeof a.level === 'string' ? a.level : null, rideAs: rideAs[names[0]] ?? null, from, to, end: got.end, tick: got.tick, begun }, null, 1) + '\n');
    await w.context.close();
  }
  if (typeof a.shapes === 'string') {
    // --shapes 600,15000: rides the wide window's run and says, weapon by weapon, the ticks its shapes began at
    const [from, to] = a.shapes.split(',').map(Number);
    const w = await open(names[0]);
    for (let t = from; t <= to; t += 600) await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [t]);
    const got = await w.page.evaluate(() => window.effectsDev.shapes());
    console.log(`effects still: carried at the end: ${got.build.map((b) => `${b.weapon} ${b.form} rank ${b.rank}`).join(', ')}`);
    console.log(`effects still: the mount's stages at the end: ${Object.entries(got.mutation).map(([k, v]) => `${k} ${v}`).join(', ')}`);
    const sharp = [...got.turns].sort((x, y) => y.deg - x.deg).slice(0, 16);
    console.log(`effects still: the trail's sharpest turns (tick deg length): ${sharp.map((t) => `${t.tick} ${t.deg} ${t.wayL}`).join('; ')}`);
    const by = new Map();
    for (const b of got.begun) { const k = `${b.weapon} ${b.form} ${b.kind} ${b.phase}`; by.set(k, [...(by.get(k) ?? []), b.tick]); }
    for (const [k, ticks] of by) console.log(`effects still: ${k}: ${ticks.length} begun, first ${ticks.slice(0, 4).join(' ')}, last ${ticks.slice(-6).join(' ')}`);
    // every shape begun, whole (the lines above say only the first and the last of each): a tick is found for each window from it
    writeFileSync(at(`${OUT}/shapescan-${names[0]}.json`), JSON.stringify({ window: names[0], seed, from, to, build: got.build, begun: got.begun }, null, 1) + '\n');
    await w.context.close();
  } else if (a.rings) {
    // a chest's ring is larger by the scene's own share: read of its stand-in style, typed nowhere here
    const style = readFileSync(at('src/scenes/level/standin-style.ts'), 'utf8');
    const ratio = Number(/export const RATIO = \{[\s\S]*?\n  chest: ([0-9.]+),/.exec(style)?.[1]);
    if (!(ratio > 0)) throw new Error('effects still: RATIO.chest was not found in src/scenes/level/standin-style.ts');
    const looks = ['gem', 'pickup', 'chest', 'heal', 'level', 'revive'];
    // one sheet a window asked (--windows; the wide one alone where none is named), at that window's pixels a L
    for (const name of typeof a.windows === 'string' ? names : ['wide']) {
      const w = await open(name);
      const v = await w.page.evaluate(() => window.effectsDev.startRun('computer', 1));
      const px = Math.max(w.width / v.w, w.height / v.h);
      for (const b of name === 'wide' ? [100, 50] : [100]) {
        await w.page.evaluate(([p]) => window.effectsDev.set(true, p), [b]);
        const s = await w.page.evaluate(([l, m, p, g, r]) => window.effectsDev.rings(l, m, p, g, r), [looks, SHARES, px, GROUND, ratio]);
        const file = `${OUT}/rings-${name}${b === 100 ? '' : `-b${b}`}.png`;
        facts.push({ file, rings: looks, window: name, width: s.width, height: s.height, pxPerL: px, shares: SHARES, brightnessPct: b, chestRatio: ratio, sizes: s.sizes, laid: s.laid, sha256: save(file, s.url) });
        console.log(`effects still: ${file}  ${s.width}x${s.height}  ${px.toFixed(2)} px a L`);
      }
      if (w.errors.length) { failed = true; console.error(`effects still: errors of the page at ${name}: ${w.errors.join(' | ')}`); }
      if (w.outside.length) failed = true;
      await w.context.close();
    }
  }
  if (typeof a.count === 'string') {
    // --count status,600,13800,60: rides the first window's run and says, every 60 ticks, the things of the kind in the window by look (dev.ts, listed)
    const [kind, from, to, step] = a.count.split(',');
    const w = await open(names[0]);
    let last = { end: 'reached', tick: Number(from) };
    for (let t = Number(from); t <= Number(to) && last.end === 'reached'; t += Number(step)) {
      const got = await w.page.evaluate(([x, k]) => { const g = window.effectsDev.rideToTick(x); window.effectsDev.show(0); return { g, n: window.effectsDev.listed(k) }; }, [t, kind]);
      last = got.g;
      if (Object.keys(got.n).length) console.log(`effects still: ${kind} at tick ${got.g.tick}: ${Object.entries(got.n).map(([l, n]) => `${l} ${n}`).join(', ')}`);
    }
    console.log(`effects still: ridden to tick ${last.tick} (${last.end})`);
    await w.context.close();
  }
  if (typeof a.strikes === 'string') {
    // --strikes 600,13800[,1.2]: rides the first window's run and says how many regular Hooks strike at once and which begin near the knight (dev.ts, strikeScan)
    const [from, to, nearL] = a.strikes.split(',').map(Number);
    const w = await open(names[0]);
    await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [from]);
    const got = await w.page.evaluate(([x, n]) => window.effectsDev.strikeScan(x, n), [to, nearL || 1]);
    console.log(`effects still: ${names[0]}: ticks ${got.from} to ${got.to} (${got.end}): ${got.began} regular Hooks began their strike; the most in strike at one tick ${got.most} (first at tick ${got.mostAt}); the most in tell or strike at one tick ${got.mostBusy} (first at tick ${got.mostBusyAt}); ${got.near.length} began in the window within ${nearL || 1} L of the knight`);
    for (const n of got.near.slice(0, 60)) console.log(`effects still:   tick ${n.tick} to ${n.until}: body ${n.id}, ${n.awayL.toFixed(2)} L away, aim ${n.aimDeg.toFixed(0)} deg, at (${n.x}, ${n.y})`);
    writeFileSync(at(`${OUT}/strikes-${names[0]}.json`), JSON.stringify(got, null, 1));
    await w.context.close();
  }
  if (typeof a.hook === 'string') {
    // --hook 2085,2094: every tick of the range ridden in each window, a still WITH the swing of R72 laid by the page after the body's own painter (dev.ts, swings) and one WITHOUT
    // --looks 1:e6dccb:0.8,2.2:ffffff:1:over: also a still with each other try of the picks (depth:tone:alpha, and `over`: laid after the knight, another order than the agreed one), named try-1, try-2
    // --crowd 20,0.75: after the last tick, the 20 regular Boar Raiders of the window nearest the knight are SHOWN as striking, that share of the strike spent (dev.ts, strikeHere): not of a ride
    const [from, to] = a.hook.split(',').map(Number);
    const crowd = typeof a.crowd === 'string' ? a.crowd.split(',').map(Number) : null;
    const looks = typeof a.looks === 'string' ? a.looks.split(',').map((l) => { const [deep, tint, body, over] = l.split(':'); return { deep: Number(deep), tint: parseInt(tint, 16), body: Number(body), over: over === 'over' }; }) : [];
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      // --bare: the scene is shown a copy of the state without the hit shapes of the regulars' Hooks, which main still paints as danger marks (dev.ts, bareHooks)
      await w.page.evaluate(([on]) => window.effectsDev.bareHooks(on), [a.bare === true || a.bare === 'true']);
      const got0 = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [from - 1]);
      const shoot = async (label, more) => {
        const modes = [['with', true, null], ['without', false, null], ...looks.map((l, i) => [`try-${i + 1}`, true, l])];
        for (const [mode, on, look] of modes) {
          const shot = await w.page.evaluate(([o, l]) => { const stood = window.effectsDev.swings(o, l ?? undefined, l ? l.over : false); const counts = window.effectsDev.show(0); return { url: window.effectsDev.png(0), counts, stood, strikes: window.effectsDev.strikes(), inView: window.effectsDev.bodies().length }; }, [on, look]);
          if (!shot.stood) { failed = true; console.error(`effects still: ${name}: no painter of the regular Boar Raider stands`); }
          const file = `${OUT}/hook-${name}-${label}-${mode}.png`;
          facts.push({ file, window: name, width: w.width, height: w.height, seed, tick: shot.strikes.tick, pxPerL: got0.pxPerL, halt: haltAt, bare: a.bare === true || a.bare === 'true', mode: on ? 'the swing of R72 laid by the dev page after the body' : 'the swing not laid', ...(look ? { look } : {}), strikes: shot.strikes, bodiesInView: shot.inView, ...more, sha256: save(file, shot.url) });
          console.log(`effects still: ${file}  tick ${shot.strikes.tick}: ${shot.strikes.hooks} Hooks in strike, ${shot.strikes.inWindow.length} in the window; bodies in view ${shot.inView}; pictures ${shot.counts.pictures}`);
        }
        await w.page.evaluate(() => window.effectsDev.swings(false));
      };
      for (let t = from; t <= to; t++) {
        const got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [t]);
        if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${t} was not reached (${got.end})`); break; }
        await shoot(`t${t}`, {});
      }
      if (crowd) {
        const ids = await w.page.evaluate(([n, sh]) => window.effectsDev.strikeHere(n, sh), crowd);
        await shoot(`crowd${crowd[0]}`, { crowd: { asked: crowd[0], shown: ids.length, share: crowd[1], ids, by: 'the dev page, in a copy of the state: not of a ride (the rules cap the Hooks in progress)' } });
        await w.page.evaluate(() => window.effectsDev.strikeHere(0));
      }
      if (w.errors.length) { failed = true; console.error(`effects still: errors of the page at ${name}: ${w.errors.join(' | ')}`); }
      await w.context.close();
    }
  }
  if (typeof a.read === 'string') {
    // --read 600,13800,30: rides the wide window's run and writes, every 30 ticks, what the ground effects' painters lay (dev.ts, groundLaid) into <out>/ground.json
    const [from, to, step] = a.read.split(',').map(Number);
    const w = await open(names[0]);
    const samples = [];
    let last = { end: 'reached', tick: from };
    for (let t = from; t <= to && last.end === 'reached'; t += step) {
      const got = await w.page.evaluate(([x]) => { const g = window.effectsDev.rideToTick(x); window.effectsDev.show(0); return { g, laid: window.effectsDev.groundLaid() }; }, [t]);
      last = got.g;
      if (got.g.end === 'reached') samples.push(got.laid);
    }
    const got = await w.page.evaluate(() => window.effectsDev.shapes());
    const file = `${OUT}/ground.json`;
    writeFileSync(at(file), JSON.stringify({ seed, want, from, to, step, endedAt: last.tick, end: last.end, build: got.build, mutation: got.mutation, samples }));
    console.log(`effects still: ${file}: ${samples.length} pictures read, one every ${step} ticks, to tick ${last.tick} (${last.end}); carried: ${got.build.map((b) => `${b.weapon} ${b.form} ${b.rank}`).join(', ')}; the mount: ${Object.entries(got.mutation).map(([k, v]) => `${k} ${v}`).join(', ')}`);
    await w.context.close();
  }
  if (typeof a.find === 'string') {
    const [from, to] = a.find.split(',').map(Number);
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([t]) => window.effectsDev.rideToTick(t), [from]);
      await w.page.evaluate(() => window.effectsDev.deaths());
      /** The ticks of the hits a guard halved, in the view (O234: a still with a guarded hit in view). */
      const guards = [];
      const kills = [];
      /** The ticks of the field's small lights in the view, by look (--rings' pieces in the real level). */
      const lights = {};
      let last = { end: 'reached', tick: from, hz: 0 };
      // --findstep 30: how many ticks are ridden between two readings of the list (default 600). A death's place is said as a point of the
      // window as it stood when the list was read, so with a long step a death said to be in the view may have lain outside it on its own tick.
      const STEP = typeof a.findstep === 'string' && Number(a.findstep) > 0 ? Number(a.findstep) : 600;
      for (let t = from + STEP; t <= to && last.end === 'reached'; t += STEP) {
        const got = await w.page.evaluate(([x]) => { const g = window.effectsDev.rideToTick(x); return { g, d: window.effectsDev.deaths() }; }, [t]);
        last = got.g;
        // a place of the window as it was when the list was asked: near enough for a search (the still says what it shows)
        for (const d of got.d) if (d.type === 'kill' && d.inView) kills.push(d.tick);
        for (const d of got.d) if (d.type === 'hit' && d.guarded && d.inView) guards.push(d.tick);
        for (const d of got.d) if (d.type !== 'kill' && d.type !== 'hit' && d.inView) (lights[d.type] ??= []).push(d.tick);
      }
      // the tick with the most deaths in the `--young` ticks before it (the search's own window, default 12)
      const young = typeof a.young === 'string' ? Number(a.young) : 12, lifeTicks = young * 2;
      const best = [];
      for (let t = from; t <= last.tick; t++) {
        const n = kills.filter((k) => k < t && k >= t - young).length;
        if (n > 0) best.push({ tick: t, n });
      }
      best.sort((x, y) => y.n - x.n || x.tick - y.tick);
      const said = [];
      for (const b of best) { if (said.every((o) => Math.abs(o.tick - b.tick) > lifeTicks)) said.push(b); if (said.length === 6) break; }
      const rideEnd = await w.page.evaluate(() => window.effectsDev.rideEnd());
      if (replay) console.log(`effects still: ${name}: the ride ${rideAs[name]}; the run's end here: ${JSON.stringify(rideEnd)}; the file's own end: ${JSON.stringify(replay.end ?? null)}`);
      console.log(`effects still: ${name}: ridden to tick ${last.tick} (${last.end}), ${kills.length} deaths about the view; the ticks with the most young deaths: ${said.map((b) => `${b.tick} (${b.n})`).join(', ')}`);
      {
        const by = {};
        for (const t of guards) by[t] = (by[t] ?? 0) + 1;
        const most = Object.entries(by).sort((x, y) => y[1] - x[1] || Number(x[0]) - Number(y[0])).slice(0, 10);
        console.log(`effects still: ${name}: guarded hits about the view: ${guards.length}; the ticks with the most: ${most.map(([t, n]) => `${t} (${n})`).join(', ')}; the first: ${guards.slice(0, 10).join(', ')}`);
      }
      for (const [look, ticks] of Object.entries(lights)) console.log(`effects still: ${name}: ${look}: ${ticks.length} in the view; the first: ${ticks.slice(0, 12).join(', ')}${look === 'gem' ? `; the last: ${ticks.slice(-6).join(', ')}` : ''}`);
      // the Smite's hits: every tick with its count, into a file (the rays' sheet picks its ticks there)
      for (const kind of ['smite', 'bigHit']) {
        if (!lights[kind]) continue;
        const by = {};
        for (const t of lights[kind]) by[t] = (by[t] ?? 0) + 1;
        writeFileSync(`${OUT}/${kind}-${name}.json`, JSON.stringify({ from, to: last.tick, seed, ...(replay ? { replay: a.replay, rideAs: rideAs[name], rideEnd, fileEnd: replay.end ?? null } : {}), hits: lights[kind].length, byTick: by }));
        const most = Object.entries(by).sort((x, y) => y[1] - x[1] || Number(x[0]) - Number(y[0])).slice(0, 8);
        console.log(`effects still: ${name}: ${kind}: the ticks with the most: ${most.map(([t, n]) => `${t} (${n})`).join(', ')}`);
      }
      await w.context.close();
    }
  }
  // --ground 300,11700,30: a MEASURE (BUILD-33 11 (b)): the greatest opacity the knight's ground shapes lay together on
  // one place of the floor, at every `step` ticks of the ride, by window (dev.ts, groundSum); the four pictures of the
  // strongest tick and the ride's samples go into <out>/
  if (typeof a.ground === 'string') {
    const [from, to, step] = a.ground.split(',').map(Number);
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      const samples = [];
      let ended = null;
      for (let t = from; t <= to; t += step) {
        const got = await w.page.evaluate(([at]) => window.effectsDev.rideToTick(at), [t]);
        if (got.end !== 'reached') { ended = { tick: got.tick, end: got.end }; break; }
        const sum = await w.page.evaluate(() => window.effectsDev.groundSum());
        if (Object.keys(sum.listed).length) samples.push({ ...sum, bodies: got.enemies });
      }
      const best = [...samples].sort((x, y) => y.mean - x.mean || x.tick - y.tick);
      const shapes = await w.page.evaluate(() => window.effectsDev.shapes());
      writeFileSync(`${OUT}/ground-${name}.json`, JSON.stringify({ window: name, width: w.width, height: w.height, seed, want, replay: typeof a.replay === 'string' ? a.replay : null, from, to, step, ended, build: shapes.build, mutation: shapes.mutation, sampled: samples.length, best: best.slice(0, 12), samples: samples.map((s) => [s.tick, Math.round(s.mean * 1000) / 1000, Math.round(s.most * 1000) / 1000, s.over, s.listed]) }));
      const b = best[0];
      console.log(`effects still: ${name}: ground: ${samples.length} samples with a ground shape listed${ended ? `, the ride ended at tick ${ended.tick} (${ended.end})` : ''}; the greatest: ${b ? `tick ${b.tick}: ${b.mean.toFixed(3)} by the mean of the channels at pixel ${b.meanAt.join(',')} (the strongest channel ${b.most.toFixed(3)} at ${b.mostAt.join(',')}), the cap ${b.cap}, ${b.over} of ${b.floor} floor pixels over the cap, listed ${JSON.stringify(b.listed)}, the knight at ${b.rider.join(',')}, ${b.pxPerL.toFixed(2)} px a L` : 'none'}`);
      await w.context.close();
    }
  }
  // --floor 300,43500,150: a SEARCH, not a picture: at every `step` ticks of the ride, by window: the median light of the
  // drawn picture in a square of six length units about the knight (the floor there, with what lies on it), whether a
  // Censer's smoke is listed and at what radius, and the bodies; into <out>/floor-<window>.json. For a sheet that wants
  // the darkest and the palest floor a ride reaches with its Censer; the still says what it shows.
  if (typeof a.rotfind === 'string') {
    // --rotfind 600,24000[,6]: rides the window's run and, every few ticks, reads the floor about each death of those ticks that lies well inside
    // the window (the median brightness of the still in a square about its place): where a still of the rot at a death is best taken on a pale and on a dark floor
    const [from, to, step = 6] = a.rotfind.split(',').map(Number);
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      await w.page.evaluate(([t]) => window.effectsDev.rideToTick(t), [from]);
      await w.page.evaluate(() => window.effectsDev.deaths());
      const found = [];
      let last = null;
      for (let t = from + step; t <= to; t += step) {
        const got = await w.page.evaluate(([x]) => {
          const g = window.effectsDev.rideToTick(x);
          const d = window.effectsDev.deaths().filter((k) => k.type === 'kill');
          if (!d.length || g.end !== 'reached') return { g, d: [] };
          window.effectsDev.show(0);
          const c = document.querySelector('canvas');
          const pad = document.createElement('canvas');
          pad.width = c.width; pad.height = c.height;
          const ctx = pad.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(c, 0, 0);
          const half = Math.round(g.pxPerL * 1.5);
          const out = [];
          for (const k of d) {
            if (k.px < 2 * half || k.px >= c.width - 2 * half || k.py < 2 * half || k.py >= c.height - 2 * half) continue;
            const px = ctx.getImageData(k.px - half, k.py - half, 2 * half, 2 * half).data;
            const hist = new Uint32Array(256);
            for (let i = 0; i < px.length; i += 4) hist[Math.round(0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2])]++;
            let n = 0, median = 0;
            for (; median < 256; median++) { n += hist[median]; if (n * 2 >= px.length / 4) break; }
            out.push({ ...k, floor: median });
          }
          return { g, d: out };
        }, [t]);
        last = got.g;
        for (const d of got.d) found.push({ at: t, ...d });
        if (got.g.end !== 'reached') break;
      }
      const file = `${OUT}/rotfind-${name}.json`;
      writeFileSync(at(file), JSON.stringify({ seed, replay: typeof a.replay === 'string' ? a.replay : null, from, to, step, endedAt: last, found }, null, 1));
      const by = [...found].sort((x, y) => x.floor - y.floor);
      console.log(`effects still: ${file}: ${found.length} deaths well inside the window; the darkest floors: ${by.slice(0, 6).map((d) => `${d.tick} ${d.body} ${d.form} (${d.floor})`).join(', ')}; the palest: ${by.slice(-6).map((d) => `${d.tick} ${d.body} ${d.form} (${d.floor})`).join(', ')}`);
      await w.context.close();
    }
  }
  if (typeof a.rotcount === 'string') {
    // --rotcount 0,43500[,30]: a COUNT, not a picture: rides the window's run and writes every death of it (the rules' kill events as the page saw them:
    // the tick, the body, whether its place lay in the window on the tick the page read it), into <out>/rotcount-<window>.json. For the measure of how
    // many splashes of the rot a crowd of the stored ride would lay at once, were every death of it a rotted one (no ride of the page's own rider carries the line; a ride with the Spiked Flail as starter does, assets-src/fx-rot/RECIPE.md).
    const [from, to, step = 30] = a.rotcount.split(',').map(Number);
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      await w.page.evaluate(([t]) => window.effectsDev.rideToTick(t), [from]);
      await w.page.evaluate(() => window.effectsDev.deaths());
      const kills = [];
      let last = null;
      for (let t = from + step; t <= to; t += step) {
        const got = await w.page.evaluate(([x]) => ({ g: window.effectsDev.rideToTick(x), d: window.effectsDev.deaths().filter((k) => k.type === 'kill') }), [t]);
        last = got.g;
        for (const d of got.d) kills.push([d.tick, d.inView ? 1 : 0, d.body ?? '', d.form ?? '']);
        if (got.g.end !== 'reached') break;
      }
      const file = `${OUT}/rotcount-${name}.json`;
      writeFileSync(at(file), JSON.stringify({ seed, replay: typeof a.replay === 'string' ? a.replay : null, from, to, step, endedAt: last, kills }));
      console.log(`effects still: ${file}: ${kills.length} deaths from tick ${from} to ${last ? last.tick : to}`);
      await w.context.close();
    }
  }
  if (typeof a.floor === 'string') {
    const [from, to, step] = a.floor.split(',').map(Number);
    // --crowd 3: each sample says too who stands about the knight within that many L of his middle, the view's zoom as the state holds it and
    // the danger marks under him (dev.ts, crowdNow; ./crowd.ts; the knight painter's row kp131): the search for a still of him in a crowd
    const crowdBy = typeof a.crowd === 'string' ? Number(a.crowd) : null;
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      const samples = [];
      let ended = null;
      for (let t = from; t <= to; t += step) {
        const got = await w.page.evaluate(([at]) => window.effectsDev.rideToTick(at), [t]);
        if (got.end !== 'reached') { ended = { tick: got.tick, end: got.end }; break; }
        const seen = await w.page.evaluate(([half, reach]) => {
          window.effectsDev.show(0);
          const c = document.querySelector('canvas');
          const pad = document.createElement('canvas');
          pad.width = c.width; pad.height = c.height;
          const g = pad.getContext('2d', { willReadFrequently: true });
          g.drawImage(c, 0, 0);
          const k = window.effectsDev.placesOf('rider')[0];
          const smoke = window.effectsDev.shapesListed().filter((x) => x.look === 'censer');
          if (!k) return null;
          const x0 = Math.max(0, Math.round(k.px - half)), y0 = Math.max(0, Math.round(k.py - half));
          const x1 = Math.min(c.width, Math.round(k.px + half)), y1 = Math.min(c.height, Math.round(k.py + half));
          const d = g.getImageData(x0, y0, x1 - x0, y1 - y0).data;
          const hist = new Uint32Array(256);
          let r = 0, gr = 0, b = 0;
          const n = d.length / 4;
          for (let i = 0; i < d.length; i += 4) { hist[Math.round(0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2])]++; r += d[i]; gr += d[i + 1]; b += d[i + 2]; }
          let acc = 0, median = 0;
          for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc * 2 >= n) { median = v; break; } }
          return { median, mean: [Math.round(r / n), Math.round(gr / n), Math.round(b / n)], knight: [Math.round(k.px), Math.round(k.py)], censerL: smoke.length ? smoke[0].sizeL : 0, ...(reach ? { crowd: window.effectsDev.crowdNow(reach) } : {}) };
        }, [3 * got.pxPerL, crowdBy]);
        if (seen) samples.push({ tick: got.tick, bodies: got.enemies, ...seen });
      }
      const withSmoke = samples.filter((x) => x.censerL > 0).sort((x, y) => x.median - y.median || x.tick - y.tick);
      writeFileSync(`${OUT}/floor-${name}.json`, JSON.stringify({ window: name, width: w.width, height: w.height, seed, replay: typeof a.replay === 'string' ? a.replay : null, rideAs: rideAs[name] ?? null, from, to, step, ended, sampled: samples.length, withCenser: withSmoke.length, samples }));
      const say = (x) => `tick ${x.tick} (median light ${x.median} of 255, mean colour ${x.mean.join(' ')}, Censer ${x.censerL} L, ${x.bodies} bodies)`;
      console.log(`effects still: ${name}: floor: ${samples.length} samples${ended ? `, the ride ended at tick ${ended.tick} (${ended.end})` : ''}, ${withSmoke.length} with a Censer's smoke listed${withSmoke.length ? `, the first at tick ${Math.min(...withSmoke.map((x) => x.tick))}; the darkest: ${withSmoke.slice(0, 6).map(say).join('; ')}; the palest: ${withSmoke.slice(-4).reverse().map(say).join('; ')}` : ''}`);
      if (crowdBy) {
        // the steps a still of the knight in a crowd may be taken on: a foe in every quarter within the reach and none over him; by the floor's light
        const inCrowd = samples.filter((x) => x.crowd && x.crowd.everySide && x.crowd.over === 0).sort((x, y) => x.median - y.median || x.tick - y.tick);
        const sayCrowd = (x) => `tick ${x.tick} (median light ${x.median}, view zoom ${x.crowd.viewZoom}, ${x.crowd.within} within ${crowdBy} L, quarters ${x.crowd.quarters.join(' ')}${x.crowd.inMark ? `, inMark yes, the marks whose shape holds his ground point: ${x.crowd.marksUnder.join(' ') || 'none'}` : ''})`;
        const inMarks = inCrowd.filter((x) => x.crowd.inMark);
        console.log(`effects still: ${name}: crowd: ${inCrowd.length} of ${samples.length} samples with a foe in every quarter within ${crowdBy} L and none over him; the darkest: ${inCrowd.slice(0, 6).map(sayCrowd).join('; ')}; the palest: ${inCrowd.slice(-6).reverse().map(sayCrowd).join('; ')}; of them inside a danger mark BY THE SCENE'S OWN inMark at his ground point (in-mark.ts: a mark's paint with its outset, a thinning warning, or near a missile) ${inMarks.length}: ${inMarks.slice(0, 8).map(sayCrowd).join('; ')}`);
      }
      await w.context.close();
    }
  }
  // THE CHAIN OF THE CENSER HAULED BACK, A SHEET'S STILLS (dev.ts, chainView; ../haulchain.ts; the keeper's row O2857): --chain 900[,..] makes two stills of
  // each tick: `bare` (this main) and `chain` (the sheet's chains, each laid by the game's painter on a stand-in shot). --chainat dx,dy moves them all (in L).
  // The chains: four ways from one root (a censer at each end), and one short, as a chain nearly hauled in. Nothing of it is listed by the game yet.
  if (typeof a.chain === 'string') {
    const save = (file, url) => { writeFileSync(`${OUT}/${file}`, Buffer.from(url.split(',')[1], 'base64')); return file; };
    const ticks = a.chain.split(',').map(Number).sort((x, y) => x - y);
    const off = typeof a.chainat === 'string' ? a.chainat.split(',').map(Number) : [0, 0];
    const by = 'the dev page: stand-in shots shown to the scene in a copy of the state, each laid as one chain by the GAME\'s painter (src/world/effects/haulchain.ts; dev.ts, chainView), with the game\'s rolling keg at its end where said; not of a ride, the scene lists no chain yet';
    const chains = [
      { tag: 'right', dx: 5.5, dy: -1.6, dx2: -1, dy2: -1.6, censer: true },
      { tag: 'down-right', dx: 4.2, dy: 2.6, dx2: -1, dy2: -0.4, censer: true },
      { tag: 'down', dx: -2.4, dy: 3.1, dx2: -2.4, dy2: -1, censer: true },
      { tag: 'left-up', dx: -6.2, dy: -2.9, dx2: -3.2, dy2: -1.2, censer: true },
      { tag: 'short', dx: -4.6, dy: 1.6, dx2: -5.6, dy2: 1.6, censer: true },
      { tag: 'no-censer', dx: 5.5, dy: -3, dx2: 1, dy2: -3, censer: false },
    ].map((t) => ({ ...t, dx: t.dx + off[0], dy: t.dy + off[1], dx2: t.dx2 + off[0], dy2: t.dy2 + off[1] }));
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      const facts = [];
      for (const t of ticks) {
        const got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [t]);
        if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${t} was not reached (${got.end})`); break; }
        const base = { window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, tick: got.tick, step: got.step, pxPerL: got.pxPerL, mode: by };
        const shoot = async (what, opts) => {
          const shot = await w.page.evaluate(([o]) => { const laid = window.effectsDev.chainView(o); const counts = window.effectsDev.show(1); return { laid, url: window.effectsDev.png(1), unpainted: counts.unpainted, knight: window.effectsDev.riderNow() }; }, [opts]);
          const file = save(`chain-${name}-t${t}-${what}.png`, shot.url);
          facts.push({ ...base, file, what, tags: opts ? chains.map((c) => c.tag) : [], laid: shot.laid, unpainted: shot.unpainted, knight: shot.knight });
          console.log(`effects still: ${file}`);
        };
        await shoot('bare', null);
        await shoot('chain', { chains });
        await w.page.evaluate(() => window.effectsDev.chainView(null));
      }
      writeFileSync(`${OUT}/chain-${name}.json`, JSON.stringify(facts));
      await w.context.close();
    }
  }
  // THE HART'S PALE ARROW AT THE INSIDE END OF BRAMBLE CUTOFF, A SHEET'S STILLS (dev.ts, arrowView; ../cutoff.ts; kit/REQUESTS.md R45): --arrow 300 makes of the
  // tick three whole stills: `bare` (this main), `disc` (the stand-in discs alone, by the game's neutral cue) and `arrow` (the discs and, at each, the arrow laid by
  // the game's painter on a stand-in shot, whole and at rest). --arrowlife: beside them, of ONE arrow, a cut of EVERY step of its life, once as the game moves it and
  // once under Reduce Motion, the cut of its disc alone, and one whole still at a step named, which the sheet holds the cut of that step against.
  // --arrowat dx,dy moves them all (in L). Nothing of it is listed by the scene of this main.
  if (typeof a.arrow === 'string') {
    const save = (file, url) => { writeFileSync(`${OUT}/${file}`, Buffer.from(url.split(',')[1], 'base64')); return file; };
    const ticks = a.arrow.split(',').map(Number).sort((x, y) => x - y);
    const off = typeof a.arrowat === 'string' ? a.arrowat.split(',').map(Number) : [0, 0];
    const by = 'the dev page: stand-in shots shown to the scene in a copy of the state, each laid as one arrow by the GAME\'s painter (src/world/effects/cutoff.ts; dev.ts, arrowView) beside a stand-in disc laid by the game\'s neutral cue; not of a ride, the scene of this main lists no arrow';
    // the ways: the gap far enough for a whole arrow (four ways), a gap so near that the arrow is cut short of it, and a gap too near for an arrow (nothing laid)
    // the places are the sheet's own, in L from the middle of the window, kept inside the narrowest and the lowest of the four windows so that no arrow is cut by a window's edge,
    // and above the arena's lower wall, where the view of Land 2 level 5 stands at the tick of the sheet: a disc on a wall is cut by it, as every mark is
    const ways = [
      { tag: 'right', dx: -3.4, dy: -3.4, dx2: 0.5, dy2: -3.4 },
      { tag: 'down-left', dx: 3.3, dy: -3.6, dx2: 1.3, dy2: -1.6 },
      { tag: 'up', dx: -3.3, dy: 2.1, dx2: -3.3, dy2: -1.3 },
      { tag: 'left-up', dx: 3.4, dy: 2, dx2: 0.2, dy2: 0.8 },
      { tag: 'near', dx: -0.9, dy: -1.9, dx2: 0.6, dy2: -1.9 },
      { tag: 'too-near', dx: -1.4, dy: 0.3, dx2: -0.5, dy2: 0.3 },
    ].map((t) => ({ ...t, dx: t.dx + off[0], dy: t.dy + off[1], dx2: t.dx2 + off[0], dy2: t.dy2 + off[1], t: 0.5 }));
    const one = { tag: 'life', dx: -2 + off[0], dy: -1.9 + off[1], dx2: 2.5 + off[0], dy2: -0.7 + off[1] };
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      const facts = [];
      for (const t of ticks) {
        const got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [t]);
        if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${t} was not reached (${got.end})`); break; }
        const base = { window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, tick: got.tick, step: got.step, pxPerL: got.pxPerL, mode: by };
        const shoot = async (file, what, opts, cut, more = {}) => {
          const shot = await w.page.evaluate(([o, c]) => {
            const laid = window.effectsDev.arrowView(o);
            const url = c ? window.effectsDev.pngCut(1, c[0], c[1], c[2], c[3]) : window.effectsDev.png(1);
            return { laid, seen: window.effectsDev.arrowSeen(), url };
          }, [opts, cut]);
          save(file, shot.url);
          facts.push({ ...base, file, what, cut: cut ?? null, laid: shot.laid, seen: shot.seen, ...more });
          return shot;
        };
        await shoot(`arrow-${name}-t${t}-bare.png`, 'bare', null, null);
        await shoot(`arrow-${name}-t${t}-disc.png`, 'disc', { arrow: false, disc: true, arrows: ways }, null, { tags: ways.map((c) => c.tag) });
        const whole = await shoot(`arrow-${name}-t${t}-arrow.png`, 'arrow', { arrow: true, disc: true, arrows: ways }, null, { tags: ways.map((c) => c.tag) });
        console.log(`effects still: ${name}: tick ${t}: bare, disc, arrow (${whole.seen.filter((x) => x.laid).length} of ${ways.length} arrows laid)`);
        if (a.arrowlife) {
          const life = whole.laid.lifeTicks, R = whole.laid.radiusL * got.pxPerL, looks = whole.laid.looks;
          // the cut: the disc and the arrow's whole reach with the sheet's own room about them, in whole px of the still
          const probe = await w.page.evaluate(([o]) => { const laid = window.effectsDev.arrowView(o); window.effectsDev.show(1); return laid; }, [{ arrow: false, disc: true, arrows: [{ ...one, t: 0 }] }]);
          const [ex, ey] = probe.arrows[0].endPx, [gx, gy] = probe.arrows[0].gapPx;
          const far = Math.hypot(gx - ex, gy - ey), ux = (gx - ex) / far, uy = (gy - ey) / far;
          const reach = R * (1 + looks.off + looks.long + looks.nudge + 0.6);
          const xs = [ex - R * 1.5, ex + R * 1.5, ex + ux * reach - R * 0.9, ex + ux * reach + R * 0.9], ys = [ey - R * 1.5, ey + R * 1.5, ey + uy * reach - R * 0.9, ey + uy * reach + R * 0.9];
          const x0 = Math.max(0, Math.floor(Math.min(...xs))), y0 = Math.max(0, Math.floor(Math.min(...ys)));
          const cut = [x0, y0, Math.min(w.width, Math.ceil(Math.max(...xs))) - x0, Math.min(w.height, Math.ceil(Math.max(...ys))) - y0];
          await shoot(`arrowlife-${name}-t${t}-bare.png`, 'life-bare', null, cut);
          await shoot(`arrowlife-${name}-t${t}-disc.png`, 'life-disc', { arrow: false, disc: true, arrows: [{ ...one, t: 0 }] }, cut);
          for (const still of [false, true]) {
            for (let s = 0; s < life; s++) {
              await shoot(`arrowlife-${name}-t${t}-${still ? 'still' : 'moves'}-s${String(s).padStart(3, '0')}.png`, still ? 'life-still' : 'life-moves', { arrow: true, disc: true, arrows: [{ ...one, t: s / life, still }] }, cut, { s, life });
            }
          }
          // one whole still of a step named: the sheet proves the cut of that step equal to the whole picture's own px
          const held = Math.floor(life / 2) + Math.floor(life / (looks.beats * 2));
          await shoot(`arrowlife-${name}-t${t}-whole-s${String(held).padStart(3, '0')}.png`, 'life-whole', { arrow: true, disc: true, arrows: [{ ...one, t: held / life, still: false }] }, null, { s: held, life });
          console.log(`effects still: ${name}: tick ${t}: the life of one arrow, ${life} steps twice, the cut ${cut.join(' ')}`);
        }
        await w.page.evaluate(() => window.effectsDev.arrowView(null));
      }
      writeFileSync(`${OUT}/arrow-${name}.json`, JSON.stringify(facts));
      await w.context.close();
    }
  }
  // THE KEGS' SHEET 3, THE VIEW AND THE FUSE (the lead's two doubts of Dec 5, 8:51 AM MT; dev.ts, kegsView; dev/kegs.ts, kegView): --kegsview 3000[,..]
  // makes three stills of each tick: `bare` (this main), `view` (the sheet's things) and `alone` (each thing's own picture and nothing else of
  // it: what a size and a place are measured on). --kegsat dx,dy moves them all (in L). Nothing of it in the game.
  if (typeof a.kegsview === 'string') {
    const save = (file, url) => { writeFileSync(`${OUT}/${file}`, Buffer.from(url.split(',')[1], 'base64')); return file; };
    const ticks = a.kegsview.split(',').map(Number).sort((x, y) => x - y);
    const off = typeof a.kegsat === 'string' ? a.kegsat.split(',').map(Number) : [0, 0];
    const by = 'the dev page: stand-in shots shown to the scene in a copy of the state, each laid as one thing of the sheet by the draft painter of dev/kegs.ts (dev.ts, kegsView); the Badger is ONE key of the giants painter\'s part of agent/world-giants ad61b493 laid as a picture (no body of the rules), the crate and the food barrel are the frames of land 1\'s pack laid as pictures (no prop of the rules); nothing of it in the game';
    const B = 'body-la1-powder-badger', top = -2.2, air = 1.3, lidUp = Math.PI - (120.58 - 90) * Math.PI / 180;
    const things = [
      { tag: 'badger-lob', what: 'frame', frame: `${B}/lob-tell-3`, dx: -4.75, dy: top },
      { tag: 'A-air', what: 'keg', frame: 'roll-3', dx: -3.7, dy: top, lift: air, turn: 0, fuse: 'top' },
      { tag: 'crate', what: 'frame', frame: 'props-la1/crate', dx: -2.65, dy: top },
      { tag: 'food-barrel', what: 'frame', frame: 'props-la1/food_barrel', dx: -1.4, dy: top },
      { tag: 'A-ground', what: 'keg', frame: 'roll-3', dx: -0.5, dy: top, lift: 0, turn: 0, fuse: 'top' },
      { tag: 'B-ground', what: 'keg', frame: 'roll-1', dx: 0.3, dy: top, lift: 0, turn: 0, fuse: 'bung' },
      { tag: 'C-ground', what: 'keg', frame: 'tumble', dx: 1.15, dy: top, lift: 0, turn: lidUp, fuse: 'bung' },
      { tag: 'A-air-turned', what: 'keg', frame: 'roll-3', dx: 2.3, dy: top, lift: air, turn: 0.6, fuse: 'top' },
      { tag: 'B-air', what: 'keg', frame: 'roll-1', dx: 3.3, dy: top, lift: air, turn: 0, fuse: 'bung' },
      { tag: 'draft2-air', what: 'keg', frame: 'tumble', dx: 4.3, dy: top, lift: air, turn: 0, fuse: 'bung' },
      { tag: 'badger-roll', what: 'frame', frame: `${B}/roll-tell-2`, dx: -4.4, dy: 3.2 },
      { tag: 'crate-2', what: 'frame', frame: 'props-la1/crate', dx: -2.6, dy: 3.2 },
      ...['roll-3', 'roll-1', 'roll-2', 'tumble'].flatMap((frame, r) => [['right', 0], ['left', Math.PI], ['up', -Math.PI / 2], ['down', Math.PI / 2]].map(([h, way], c) => ({ tag: `lying-${frame}-${h}`, what: 'lying', frame, dx: 1.9 + 1.1 * c, dy: 0.5 + 1.0 * r, way }))),
    ].map((t) => ({ ...t, dx: t.dx + off[0], dy: t.dy + off[1] }));
    // SHEET 4, THE VIEWS OF TAKE 2 (the lead's word of Dec 5, 9:10 AM MT): --kegsset 4 lays the take's standing keg in A's
    // places (A itself kept once, as the fallback it is), the rolling keg beside his keg at the roll, and the rolling keg at
    // the four headings in its three frames and at two headings between (30 and 45 degrees on from each).
    const D = Math.PI / 180;
    const heads = [['right', 0], ['left', Math.PI], ['up', -Math.PI / 2], ['down', Math.PI / 2]];
    const things4 = [
      { tag: 'badger-lob', what: 'frame', frame: `${B}/lob-tell-3`, dx: -4.75, dy: top },
      { tag: 'N-air', what: 'stand', frame: 'stand-1', dx: -3.7, dy: top, lift: air, turn: 0, fuse: 'top' },
      { tag: 'crate', what: 'frame', frame: 'props-la1/crate', dx: -2.65, dy: top },
      { tag: 'food-barrel', what: 'frame', frame: 'props-la1/food_barrel', dx: -1.4, dy: top },
      { tag: 'N-ground', what: 'stand', frame: 'stand-1', dx: -0.5, dy: top, lift: 0, turn: 0, fuse: 'top' },
      { tag: 'N2-ground', what: 'stand', frame: 'stand-2', dx: 0.3, dy: top, lift: 0, turn: 0, fuse: 'top' },
      { tag: 'A-ground', what: 'keg', frame: 'roll-3', dx: 1.15, dy: top, lift: 0, turn: 0, fuse: 'top' },
      { tag: 'N-air-turned', what: 'stand', frame: 'stand-1', dx: 2.3, dy: top, lift: air, turn: 0.6, fuse: 'top' },
      { tag: 'N2-air-turned', what: 'stand', frame: 'stand-2', dx: 3.3, dy: top, lift: air, turn: -0.6, fuse: 'top' },
      { tag: 'N-ground-unlit', what: 'stand', frame: 'stand-1', dx: 4.3, dy: top, lift: 0, turn: 0, fuse: 'none' },
      { tag: 'badger-roll', what: 'frame', frame: `${B}/roll-tell-2`, dx: -4.4, dy: 3.2 },
      { tag: 'by-him-right', what: 'rolling', dx: -2.95, dy: 3.2, way: 0, step: 0 },
      { tag: 'by-him-down', what: 'rolling', dx: -2.3, dy: 3.2, way: Math.PI / 2, step: 0 },
      { tag: 'crate-2', what: 'frame', frame: 'props-la1/crate', dx: -1.4, dy: 3.2 },
      ...[0, 1, 2].flatMap((step) => heads.map(([h, way], c) => ({ tag: `rolling-${h}-${step + 1}`, what: 'rolling', dx: 1.9 + 1.1 * c, dy: 0.45 + 0.8 * step, way, step }))),
      ...[30, 45].flatMap((deg, r) => heads.map(([h, way], c) => ({ tag: `rolling-${h}-and-${deg}`, what: 'rolling', dx: 1.9 + 1.1 * c, dy: 0.45 + 0.8 * (3 + r), way: way + deg * D, step: 0 }))),
    ].map((t) => ({ ...t, dx: t.dx + off[0], dy: t.dy + off[1] }));
    if (a.kegsset === '4') things.splice(0, things.length, ...things4);
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      const facts = [];
      for (const t of ticks) {
        const got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [t]);
        if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${t} was not reached (${got.end})`); break; }
        const base = { window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, tick: got.tick, step: got.step, pxPerL: got.pxPerL, mode: by };
        const shoot = async (what, opts) => {
          const shot = await w.page.evaluate(([o]) => { const laid = window.effectsDev.kegsView(o); const counts = window.effectsDev.show(1); return { laid, url: window.effectsDev.png(1), unpainted: counts.unpainted, knight: window.effectsDev.riderNow() }; }, [opts]);
          const file = save(`kegsview-${name}-t${t}-${what}.png`, shot.url);
          facts.push({ ...base, file, what, laid: shot.laid, unpainted: shot.unpainted, knight: shot.knight });
          console.log(`effects still: ${file}`);
        };
        await shoot('bare', null);
        await shoot('view', { things });
        await shoot('alone', { things, alone: true });
        await w.page.evaluate(() => window.effectsDev.kegsView(null));
      }
      writeFileSync(`${OUT}/kegsview-${name}.json`, JSON.stringify(facts));
      await w.context.close();
    }
  }
  // --banner 17394,20780 --sets rally:circle:mine:warm,march:octagon:mine:warm --shares 0.1,0.2,0.33,0.8 --at 2.2,-0.6 --mark circle,0.5,0.8,0.6 --pulse 2,5,9:
  // THE BANNER'S AURA, A SHEET'S STILLS, NOTHING OF THEM IN THE GAME (dev.ts, bannerHere, pennantsHere; dev/banner.ts). At each tick, one ride a window:
  // the picture with nothing laid (<...>-bare.png) and with the stand-in danger mark alone (<...>-mark.png); for each set (card:skin:painter:bone) and each share of
  // the tell the stand-in outline under that mark (<...>-<card>-<skin>-<painter>-<bone>-s<share>.png); the pennant over the bodies the rule would link (<...>-pennant.png);
  // and the pulse on those links so many ticks on, the ride ridden on (<...>-pulse-a<n>.png beside <...>-pulse-a<n>-bare.png). Every still at the END of its tick. <out>/ban-<window>.json says each.
  if (typeof a.banner === 'string') {
    const CARDS = { rally: 'Rally, War Banner', march: 'Marching Rally, elite War Banner' };
    const ticks = a.banner.split(',').map(Number).sort((x, y) => x - y);
    const sets = (typeof a.sets === 'string' ? a.sets : 'rally:circle:mine:warm').split(',').map((x) => { const [card, skin, as, bone] = x.split(':'); return { card, skin, as: as ?? 'mine', bone: bone ?? 'warm' }; });
    const shares = (typeof a.shares === 'string' ? a.shares : '0.8').split(',').map(Number);
    const [dx, dy] = (typeof a.at === 'string' ? a.at : '0,0').split(',').map(Number);
    const mark = typeof a.mark === 'string' ? a.mark.split(',') : null;
    const pulse = typeof a.pulse === 'string' ? a.pulse.split(',').map(Number).sort((x, y) => x - y) : [];
    const by = 'the dev page: a stand-in of the Banner\'s outline and a stand-in danger mark in a copy of the state, the sheet\'s painters of dev/banner.ts; not of a ride, nothing of it in the game';
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      const facts = [];
      const save = (file, url) => { writeFileSync(`${OUT}/${file}`, Buffer.from(url.split(',')[1], 'base64')); return file; };
      for (const t of ticks) {
        const got = await w.page.evaluate(([at]) => window.effectsDev.rideToTick(at), [t]);
        if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${t} was not reached (${got.end})`); break; }
        const base = { window: name, width: w.width, height: w.height, seed, replay: typeof a.replay === 'string' ? a.replay : null, tick: got.tick, step: got.step, pxPerL: got.pxPerL, share: 1, mode: by };
        const knight = await w.page.evaluate(() => window.effectsDev.riderNow());
        const seenMarks = await w.page.evaluate(() => window.effectsDev.marksSeen().map((m) => m.kind));
        facts.push({ ...base, file: save(`ban-${name}-t${t}-bare.png`, await w.page.evaluate(() => { window.effectsDev.bannerShown(false); window.effectsDev.markShown(false); window.effectsDev.pennantsShown(false); return window.effectsDev.png(1); })), what: 'bare', knight, marksSeen: seenMarks });
        let laidMark = null;
        if (mark) {
          laidMark = await w.page.evaluate(([k, x, y, s]) => window.effectsDev.markHere(k, x, y, s), [mark[0], Number(mark[1]), Number(mark[2]), Number(mark[3])]);
          facts.push({ ...base, file: save(`ban-${name}-t${t}-mark.png`, await w.page.evaluate(() => window.effectsDev.png(1))), what: 'mark', mark: laidMark });
          // the scene's own answer to `sink.markOver` at every pixel of that picture (dev.ts, markOverMask): the place alone, and a box of
          // --maskhalf pixels each way: for the measure of whose a gap beside the mark is
          facts.push({ ...base, file: save(`ban-${name}-t${t}-markover-h0.png`, await w.page.evaluate(() => window.effectsDev.markOverMask(0))), what: 'markOver', halfPx: 0 });
          if (typeof a.maskhalf === 'string') for (const hp of a.maskhalf.split(',').map(Number)) facts.push({ ...base, file: save(`ban-${name}-t${t}-markover-h${hp}.png`, await w.page.evaluate(([h]) => window.effectsDev.markOverMask(h), [hp])), what: 'markOver', halfPx: hp });
        }
        let links = null;
        for (const set of sets) {
          for (const sh of shares) {
            const shot = await w.page.evaluate(([card, skin, x, y, s, as, bone]) => { const laid = window.effectsDev.bannerHere(card, skin, x, y, s, as, bone); window.effectsDev.asksSeen(); const counts = window.effectsDev.show(1); return { laid, asks: window.effectsDev.asksSeen(), url: window.effectsDev.png(1), listed: window.effectsDev.listed('warning'), unpainted: counts.unpainted }; }, [CARDS[set.card], set.skin, dx, dy, sh, set.as, set.bone]);
            if (set.card === 'march' || links === null) links = shot.laid;
            const file = save(`ban-${name}-t${t}-${set.card}-${set.skin}-${set.as}-${set.bone}-s${Math.round(sh * 100)}.png`, shot.url);
            facts.push({ ...base, file, what: 'aura', set, laid: shot.laid, mark: laidMark, warningsListed: shot.listed, asks: shot.asks });
            console.log(`effects still: ${file}  r ${shot.laid.rPx} px about ${shot.laid.bearer.px},${shot.laid.bearer.py} (${shot.laid.bearer.body}), unfolded ${shot.laid.unfolded}, ${shot.laid.links.length} bodies the rule would link`);
          }
        }
        if (links && (a.pennant === true || a.pennant === 'true' || pulse.length)) {
          const ids = links.links.map((l) => l.id);
          const shot = await w.page.evaluate(([list]) => { window.effectsDev.bannerShown(false); window.effectsDev.markShown(false); window.effectsDev.show(1); const over = window.effectsDev.pennantsHere(list, -1); return { over, url: window.effectsDev.png(1) }; }, [ids]);
          facts.push({ ...base, file: save(`ban-${name}-t${t}-pennant.png`, shot.url), what: 'pennant', over: shot.over, card: links.card, pulseTicks: links.pulseTicks });
          console.log(`effects still: ban-${name}-t${t}-pennant.png  over ${shot.over.length} bodies`);
          // --gamepennant: THE GAME'S OWN PENNANT (../status.ts, rallyPennant) through the page's stand-in of its seam (dev.ts, pennantsAs): at rest,
          // then with every second body of the list SHOWN frozen (dev.ts, iceHere: the row as the game lays it, the ice and then the pennant), each
          // with its bare twin, then the refresh's pulse at three shares of its time on the same row.
          if (a.gamepennant === true || a.gamepennant === 'true') {
            const g = await w.page.evaluate(([list]) => {
              const d = window.effectsDev;
              const out = { by: d.pennantsAs('game'), over: d.pennantsHere(list, -1), stills: {} };
              out.stills.rest = d.png(1);
              out.frozen = d.iceHere(list.filter((_, i) => i % 2 === 0));
              out.stills.frozen = d.png(1);
              for (const sh of [0.1, 0.5, 0.9]) { d.pennantsHere(list, sh); out.stills[`frozen-pulse-s${Math.round(sh * 100)}`] = d.png(1); }
              d.pennantsShown(false);
              out.stills['frozen-bare'] = d.png(1);
              d.iceHere([]);
              d.pennantsAs('sheet');
              return out;
            }, [ids]);
            for (const [what, url] of Object.entries(g.stills)) {
              const file = save(`ban-${name}-t${t}-gamepennant-${what}.png`, url);
              facts.push({ ...base, file, what: `game pennant, ${what}`, by: g.by, over: g.over, frozen: g.frozen, pulseTicks: links.pulseTicks });
              console.log(`effects still: ${file}  over ${g.over.length} bodies, ${g.frozen.length} of them shown frozen`);
            }
          }
          // --pennantcure <name>=<word>:<n>,<word>:<n>/<name>=...: A SHEET'S CURE OF THE PENNANTS IN A KNOT, NOTHING OF IT IN THE GAME: the game's
          // pennant at rest over the same bodies under other words of ../status.ts PENNANT (dev.ts, pennantsCured), a still a cure, the words in the facts.
          if (typeof a.pennantcure === 'string') {
            for (const part of a.pennantcure.split('/').filter(Boolean)) {
              const cut = part.indexOf('=');
              const cure = part.slice(0, cut), words = Object.fromEntries(part.slice(cut + 1).split(',').map((kv) => { const [k, v] = kv.split(':'); return [k, Number(v)]; }));
              const c = await w.page.evaluate(([list, wd]) => {
                const d = window.effectsDev;
                d.pennantsAs('game');
                const inForce = d.pennantsCured(wd);
                const over = d.pennantsHere(list, -1);
                const url = d.png(1);
                d.pennantsCured(null); d.pennantsShown(false); d.pennantsAs('sheet');
                return { inForce, over, url };
              }, [ids, words]);
              const file = save(`ban-${name}-t${t}-pennantcure-${cure}.png`, c.url);
              facts.push({ ...base, file, what: `game pennant under a cure's words, ${cure}`, cure, words, inForce: c.inForce, over: c.over });
              console.log(`effects still: ${file}  over ${c.over.length} bodies`);
            }
          }
          for (const after of pulse) {
            const on = await w.page.evaluate(([at]) => window.effectsDev.rideToTick(at), [t + after]);
            if (on.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${t + after} was not reached (${on.end})`); break; }
            const two = await w.page.evaluate(([list, share]) => { window.effectsDev.pennantsShown(false); const bareUrl = window.effectsDev.png(1); const over = window.effectsDev.pennantsHere(list, share, 'cloth'); const url = window.effectsDev.png(1); window.effectsDev.pennantsHere(list, share, 'floor'); const floorUrl = window.effectsDev.png(1); window.effectsDev.pennantsHere(list, -1); return { bareUrl, over, url, floorUrl, plainUrl: window.effectsDev.png(1) }; }, [ids, after / links.pulseTicks]);
            const b2 = { ...base, tick: on.tick, step: on.step };
            facts.push({ ...b2, file: save(`ban-${name}-t${t}-pulse-a${after}-bare.png`, two.bareUrl), what: 'pulse bare', after });
            facts.push({ ...b2, file: save(`ban-${name}-t${t}-pulse-a${after}-plain.png`, two.plainUrl), what: 'pennant, no pulse', after, over: two.over });
            facts.push({ ...b2, file: save(`ban-${name}-t${t}-pulse-a${after}.png`, two.url), what: 'pulse', as: 'cloth', after, pulseShare: after / links.pulseTicks, pulseTicks: links.pulseTicks, over: two.over });
            facts.push({ ...b2, file: save(`ban-${name}-t${t}-pulse-a${after}-floor.png`, two.floorUrl), what: 'pulse', as: 'floor', after, pulseShare: after / links.pulseTicks, pulseTicks: links.pulseTicks, over: two.over });
            console.log(`effects still: ban-${name}-t${t}-pulse-a${after}.png  over ${two.over.length} bodies at tick ${on.tick}`);
          }
          await w.page.evaluate(() => window.effectsDev.pennantsShown(false));
        }
      }
      writeFileSync(`${OUT}/ban-${name}.json`, JSON.stringify(facts, null, 1));
      await w.context.close();
    }
  }
  // THE UNBROKEN CHARGE, A SHEET'S STILLS, NOTHING OF THEM IN THE GAME (the mapper's row O961; dev.ts, chargeHere; dev/unbroken.ts). --charge 12600[,17850]
  // [--mark sector,0.5,0,0.6]: at the end of each tick, one ride a window, the picture with nothing laid (<...>-bare.png) and one still a case below
  // (<...>-<case>.png); with --mark the whole look once more inside a stand-in danger mark, its light held down and not. <out>/charge-<window>.json says each.
  if (typeof a.charge === 'string') {
    const ticks = a.charge.split(',').map(Number).sort((x, y) => x - y);
    const mark = typeof a.mark === 'string' ? a.mark.split(',') : null;
    const by = 'the dev page: stand-ins of the fusion\'s shapes in a copy of the list of shapes, the sheet\'s painter of dev/unbroken.ts; not of a ride, nothing of it in the game';
    const three = [0.1, 0.5, 0.9];
    const cases = [
      { name: 'rule-s50', parts: ['thrust', 'wave'], share: 0.5, as: 'rule' },
      ...three.map((sh) => ({ name: `parents-thrust-s${sh * 100}`, parts: ['thrust'], share: sh, as: 'parents' })),
      ...three.map((sh) => ({ name: `parents-wave-s${sh * 100}`, parts: ['wave'], share: sh, as: 'parents' })),
      ...three.map((sh) => ({ name: `thrust-s${sh * 100}`, parts: ['thrust'], share: sh })),
      { name: 'jab-s50', parts: ['jab'], share: 0.5 },
      ...three.map((sh) => ({ name: `wave-thrown-warm-s${sh * 100}`, parts: ['wave'], share: sh, words: { wave: 'thrown', warm: true } })),
      ...three.map((sh) => ({ name: `wave-thrown-plain-s${sh * 100}`, parts: ['wave'], share: sh, words: { wave: 'thrown', warm: false } })),
      ...three.map((sh) => ({ name: `wave-whole-warm-s${sh * 100}`, parts: ['wave'], share: sh, words: { wave: 'whole', warm: true } })),
      { name: 'tells-s50', parts: ['tells'], share: 0.5 },
      { name: 'shield-ready', parts: ['shield'], share: 0 },
      // U7 (dev/unbroken.ts): the ready crescent once more without its dark edge, as the sheet of Dec 5 showed it, to be laid beside
      { name: 'shield-ready-noedge', parts: ['shield'], share: 0, words: { edge: false } },
      ...[0.1, 0.4, 0.8].map((sh) => ({ name: `block-s${sh * 100}`, parts: ['shield'], share: 0, words: { block: sh } })),
      { name: 'all-s50', parts: ['thrust', 'wave', 'shield'], share: 0.5 },
    // --cases shield,block: only the cases whose name begins with one of these words (the stills of one fault's cure)
    ].filter((c) => typeof a.cases !== 'string' || a.cases.split(',').some((p) => c.name.startsWith(p)));
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      const facts = [];
      const save = (file, url) => { writeFileSync(`${OUT}/${file}`, Buffer.from(url.split(',')[1], 'base64')); return file; };
      for (const t of ticks) {
        const got = await w.page.evaluate(([at]) => window.effectsDev.rideToTick(at), [t]);
        if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${t} was not reached (${got.end})`); break; }
        const base = { window: name, width: w.width, height: w.height, seed, replay: typeof a.replay === 'string' ? a.replay : null, tick: got.tick, step: got.step, pxPerL: got.pxPerL, mode: by };
        const knight = await w.page.evaluate(() => window.effectsDev.riderNow());
        facts.push({ ...base, file: save(`charge-${name}-t${t}-bare.png`, await w.page.evaluate(() => { window.effectsDev.markShown(false); window.effectsDev.chargeHere([], 0); window.effectsDev.show(1); return window.effectsDev.png(1); })), what: 'bare', knight });
        const shoot = async (c, tag, words) => {
          const shot = await w.page.evaluate(([parts, share, wd, as]) => { const laid = window.effectsDev.chargeHere(parts, share, wd, as); const counts = window.effectsDev.show(1); return { laid, url: window.effectsDev.png(1), listed: window.effectsDev.listed('shape'), unpainted: counts.unpainted }; }, [c.parts, c.share, { ...(c.words ?? {}), ...(words ?? {}) }, c.as ?? 'fusion']);
          const file = save(`charge-${name}-t${t}-${c.name}${tag}.png`, shot.url);
          facts.push({ ...base, file, what: c.name + tag, parts: c.parts, share: c.share, words: { ...(c.words ?? {}), ...(words ?? {}) }, as: c.as ?? 'fusion', laid: shot.laid, shapesListed: shot.listed, unpainted: shot.unpainted });
          console.log(`effects still: ${file}  ${shot.laid.length} shapes laid`);
        };
        for (const c of cases) await shoot(c, '', null);
        if (mark) {
          const laidMark = await w.page.evaluate(([k, x, y, sh]) => window.effectsDev.markHere(k, x, y, sh), [mark[0], Number(mark[1]), Number(mark[2]), Number(mark[3])]);
          facts.push({ ...base, file: save(`charge-${name}-t${t}-mark.png`, await w.page.evaluate(() => { window.effectsDev.chargeHere([], 0); window.effectsDev.show(1); return window.effectsDev.png(1); })), what: 'mark', mark: laidMark });
          const all = cases.at(-1);
          await shoot(all, '-inmark-held', { dim: true });
          await shoot(all, '-inmark-whole', { dim: false });
          await w.page.evaluate(() => window.effectsDev.markShown(false));
        }
      }
      writeFileSync(`${OUT}/charge-${name}.json`, JSON.stringify(facts, null, 1));
      await w.context.close();
    }
  }
  // THE POWDER-BADGER'S KEGS, A SHEET'S STILLS, NOTHING OF THEM IN THE GAME (the lead's order of Dec 5, 2026, 3:56 AM MT; dev.ts, kegsHere;
  // dev/kegs.ts). --kegs 22680[,..] makes the stills of each tick: bare; three Landing rings of Card Bo1 a throw apart, alone and with their
  // kegs in the air; three blasts at three ages, their rings alone and with them; four rolling kegs. Places in L from the middle of the window.
  if (typeof a.kegs === 'string') {
    const save = (file, url) => { writeFileSync(`${OUT}/${file}`, Buffer.from(url.split(',')[1], 'base64')); return file; };
    const ticks = a.kegs.split(',').map(Number).sort((x, y) => x - y);
    const by = 'the dev page: stand-in Landing rings shown to the scene in a copy of the state and the draft painter of dev/kegs.ts on stand-in shots (dev.ts, kegsHere); not of a ride, no Badger stands here, nothing of it in the game';
    // --kegsat dx,dy: the sheet's things moved so far (in L) from the middle of the window, to open floor
    const off = typeof a.kegsat === 'string' ? a.kegsat.split(',').map(Number) : [0, 0];
    const there = (p) => ({ ...p, dx: p.dx + off[0], dy: p.dy + off[1] });
    const spots = [{ dx: 2.0, dy: -1.6 }, { dx: -2.3, dy: 1.2 }, { dx: 1.2, dy: 2.6 }].map(there);
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      const facts = [];
      for (const t of ticks) {
        const got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [t]);
        if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${t} was not reached (${got.end})`); break; }
        const base = { window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, tick: got.tick, step: got.step, pxPerL: got.pxPerL, mode: by };
        const shoot = async (what, opts) => {
          const shot = await w.page.evaluate(([o]) => { const laid = window.effectsDev.kegsHere(o); const counts = window.effectsDev.show(1); return { laid, url: window.effectsDev.png(1), unpainted: counts.unpainted, knight: window.effectsDev.riderNow() }; }, [opts]);
          const file = save(`kegs-${name}-t${t}-${what}.png`, shot.url);
          facts.push({ ...base, file, what, laid: shot.laid, unpainted: shot.unpainted, knight: shot.knight });
          console.log(`effects still: ${file}`);
        };
        await shoot('bare', null);
        // the throws a gap apart: the share of each tell at one moment is read of the page (the tell's and the gap's ticks, by name from src/data)
        const first = await w.page.evaluate(() => window.effectsDev.kegsHere({ lobs: [] }));
        const gap = first.gapTicks / first.tellTicks;
        const from = there({ dx: -1.5, dy: -3.2 });
        const lobs = spots.map((sp, i) => ({ ...sp, share: 0.9 - gap * i }));
        await shoot('lob-rings', { from, lobs, kegs: false });
        await shoot('lob', { from, lobs });
        const blasts = spots.map((sp, i) => ({ ...sp, share: [0.06, 0.4, 0.75][i] }));
        await shoot('blast-rings', { from, blasts, kegs: false });
        await shoot('blast', { from, blasts });
        const rolls = [{ dx: -2.6, dy: -2.4, way: 0, rolled: 0.5 }, { dx: 1.6, dy: -2.4, way: 0, rolled: 1.5 }, { dx: 2.8, dy: 1.2, way: Math.PI / 2, rolled: 0.5 }, { dx: -2.6, dy: 2.2, way: -Math.PI / 4, rolled: 1.5 }].map(there);
        await shoot('roll', { rolls });
        await w.page.evaluate(() => window.effectsDev.kegsHere(null));
      }
      writeFileSync(`${OUT}/kegs-${name}.json`, JSON.stringify(facts));
      await w.context.close();
    }
  }
  // THE KEGS AS BUILT, BY THE GAME'S OWN PAINTERS (the lead's order of Dec 5, 2026, 9:10 AM MT: "lob and blast built at T49 ON THE NEW STANDING
  // KEG"; src/world/effects/kegs.ts, kegPainter; dev.ts, kegsAs('game'), kegsHere). --kegsbuilt 450[,..] makes the stills of each tick, the
  // places as shares of the window's own half sides so that every window holds them: `bare`; six kegs in the air at six shares of the tell
  // (the last one landed) with their rings (`lob`), the rings alone (`lob-rings`) and the kegs' own pictures alone (`lob-alone`); a keg set on
  // the ground (`set`, `set-alone`, in the same stills); two blasts of neighbouring ids at four ages each (`blast`; `blast-rings` without
  // them; `same-<id>-a<age>`: each id alone on ONE spot at each age); the flash of one young blast by the game's pieces and by the two
  // others (`flash-warm`, `flash-steel`, `flash-fire`); sixteen
  // rolling kegs on sixteen ways (`roll`, `roll-alone`). Nothing of the rules' state is written.
  if (typeof a.kegsbuilt === 'string') {
    const save = (file, url) => { writeFileSync(`${OUT}/${file}`, Buffer.from(url.split(',')[1], 'base64')); return file; };
    const ticks = a.kegsbuilt.split(',').map(Number).sort((x, y) => x - y);
    const by = 'the dev page: stand-in Landing rings shown to the scene in a copy of the state; each keg laid by THE GAME\'S OWN PAINTER (src/world/effects/kegs.ts, kegPainter) on an item shaped as the scene will hand it from its T49 on (dev.ts, kegsAs, kegsHere); not of a ride, no Badger stands here';
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      const said = await w.page.evaluate(() => window.effectsDev.kegsAs('game'));
      console.log(`effects still: ${name}: the kegs by the painters of the ${said}`);
      const facts = [];
      for (const t of ticks) {
        const got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [t]);
        if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${t} was not reached (${got.end})`); break; }
        const base = { window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, tick: got.tick, step: got.step, pxPerL: got.pxPerL, mode: by };
        const halfW = w.width / got.pxPerL / 2, halfH = w.height / got.pxPerL / 2, tall = w.height > w.width;
        const at = (fx, fy) => ({ dx: fx * halfW, dy: fy * halfH });
        const shoot = async (what, opts, flash = '') => {
          // --kegspart settings: the stills of the player's two settings and of the casks alone (the others stand as made)
          if (a.kegspart === 'settings' && !/^(bare$|set-|casks|reduced-|badger)/.test(what)) return;
          const shot = await w.page.evaluate(([o, fl]) => { const flashBy = window.effectsDev.kegFlashAs(fl); const laid = window.effectsDev.kegsHere(o); const counts = window.effectsDev.show(1); return { laid, flashBy, url: window.effectsDev.png(1), unpainted: counts.unpainted, knight: window.effectsDev.riderNow() }; }, [opts, flash]);
          const file = save(`kegsbuilt-${name}-t${t}-${what}.png`, shot.url);
          facts.push({ ...base, file, what, laid: shot.laid, flashBy: shot.flashBy, unpainted: shot.unpainted, knight: shot.knight });
          console.log(`effects still: ${file}`);
        };
        await shoot('bare', null);
        // six kegs in the air, the last one landed, and one keg set on the ground
        const shares = [0.05, 0.25, 0.45, 0.65, 0.85, 1];
        const spots = tall ? shares.map((_, i) => at(i % 2 ? 0.5 : -0.3, -0.62 + 0.25 * i)) : shares.map((_, i) => at(-0.72 + 0.29 * i, i % 2 ? 0.5 : -0.05));
        const from = tall ? at(-0.75, -0.8) : at(-0.92, -0.3);
        const lobs = spots.map((sp, i) => ({ ...sp, share: shares[i] }));
        const sets = [tall ? at(-0.3, 0.86) : at(0.86, -0.5)];
        await shoot('lob-rings', { from, lobs, sets, kegs: false });
        await shoot('lob', { from, lobs, sets });
        await shoot('lob-alone', { from, lobs, sets, alone: true });
        // two blasts of neighbouring ids (as two rings of one Keg Lob are), each at four ages: side by side at the same age
        const ages = [0.04, 0.3, 0.55, 0.8], ids = [41, 42];
        const blasts = [];
        ids.forEach((id, r) => ages.forEach((share, c) => blasts.push({ ...(tall ? at(r ? 0.5 : -0.5, -0.68 + 0.45 * c) : at(-0.72 + 0.48 * c, r ? 0.5 : -0.45)), share, id })));
        await shoot('blast-rings', { from, blasts, kegs: false });
        await shoot('blast', { from, blasts });
        // the two neighbouring ids on ONE spot, a still each at each age: what is unlike between them is the id's doing alone
        for (const share of ages) for (const id of ids) await shoot(`same-${id}-a${share}`, { from, blasts: [{ ...at(0, 0), share, id }] });
        // the flash of one young blast, by the game's pieces and by the two others
        const young = [{ ...at(0, 0), share: 0.06, id: ids[0] }];
        await shoot('flash-rings', { from, blasts: young, kegs: false });
        for (const fl of ['warm', 'steel', 'fire']) await shoot(`flash-${fl}`, { from, blasts: young }, fl === 'warm' ? '' : fl);
        // sixteen rolling kegs on sixteen ways, each rolled a little farther than the one before it
        const rolls = [];
        let i = 0;
        for (const fy of [-0.66, -0.22, 0.22, 0.66]) for (const fx of [-0.66, -0.22, 0.22, 0.66]) { rolls.push({ ...at(fx, fy), way: (i * 2 * Math.PI) / 16, rolled: 0.4 + 0.17 * i }); i++; }
        await shoot('roll', { rolls });
        await shoot('roll-alone', { rolls, alone: true });
        // THE PLAYER'S TWO SETTINGS on one young blast (the lead, Dec 5, 2026, 12:11 PM MT): the strike's first tick (the flash whole) and a
        // tick a third into the strike, side by side, under `flashing` on, reduced and off at Effect brightness 100, and under on at 50 and 25
        const two = [{ ...(tall ? at(0, -0.3) : at(-0.35, 0)), share: 0, id: ids[0] }, { ...(tall ? at(0, 0.3) : at(0.35, 0)), share: 0.07, id: ids[0] }];
        await shoot('set-rings', { from, blasts: two, kegs: false });
        for (const [word, pct] of [['on', 100], ['reduced', 100], ['off', 100], ['on', 50], ['on', 25]]) {
          await w.page.evaluate(([b, p, q, f]) => { window.effectsDev.set(b, p, q); window.effectsDev.sceneMotion(false, f === 'on' ? null : f); }, [blood, pct, quality, word]);
          await shoot(`set-${word}-b${pct}`, { from, blasts: two });
        }
        await w.page.evaluate(([b, p, q]) => { window.effectsDev.set(b, p, q); window.effectsDev.sceneMotion(false, null); }, [blood, brightness, quality]);
        // THE REDUCED FLASH, BEFORE AND AFTER (the lead, Dec 5, 2026, 12:27 PM MT: "the smear goes ... a strip of the first tick before and after"):
        // the first tick and tick 3 under `flashing` reduced, laid as it stood at 9af3c3ea (`over`), by the game now (`under`) and with no flash (`none`)
        for (const how of ['over', 'under', 'none']) {
          await w.page.evaluate(([h]) => { window.effectsDev.kegReducedAs(h); window.effectsDev.sceneMotion(false, 'reduced'); }, [how]);
          await shoot(`reduced-${how}`, { from, blasts: two });
        }
        await w.page.evaluate(() => { window.effectsDev.kegReducedAs(''); window.effectsDev.sceneMotion(false, null); });
        // A KEG ON THE BADGER'S BACK AGAINST THE SET KEG (the same mail: "THE SET KEGS SIZE STANDS if it is a keg of the Badgers own frame at the games size"):
        // one key of the giants painter's part laid as a picture at the pack's own size, a set keg (no ring) beside it
        const B = 'body-la1-powder-badger/lob-tell-3';
        const beside = { from, frames: [{ frame: B, ...at(-0.12, 0.1) }], sets: [{ ...at(0.12, 0.1), ring: false }] };
        await shoot('badger', beside);
        await shoot('badger-keg-alone', { ...beside, frames: [], alone: true });
        await shoot('badger-alone', { from, frames: beside.frames });
        // A SET KEG BESIDE A FOOD BARREL (the same mail, fault 2: "both small brown casks"): the barrel a stand-in prop of the rules' kind food
        // drawn by the scene's own painter; the keg with its ring at the first tick it stands, with its ring half spent, and with no ring
        const pair = (fx, fy, o) => ({ sets: [{ ...at(fx + (tall ? 0.16 : 0.07), fy), ...o }], barrels: [at(fx - (tall ? 0.16 : 0.07), fy)] });
        const p1 = pair(tall ? 0 : -0.55, tall ? -0.5 : 0, { share: 0 }), p2 = pair(0, 0, { share: 0.5 }), p3 = pair(tall ? 0 : 0.55, tall ? 0.5 : 0, { ring: false });
        const pairs = { from, sets: [...p1.sets, ...p2.sets, ...p3.sets], barrels: [...p1.barrels, ...p2.barrels, ...p3.barrels] };
        await shoot('casks', pairs);
        await shoot('casks-kegs-alone', { ...pairs, barrels: [], alone: true });
        await shoot('casks-rings', { ...pairs, barrels: [], kegs: false });
        await shoot('casks-barrels-alone', { from, barrels: pairs.barrels });
        await w.page.evaluate(() => { window.effectsDev.kegsHere(null); window.effectsDev.kegFlashAs(''); });
      }
      writeFileSync(`${OUT}/kegsbuilt-${name}.json`, JSON.stringify(facts));
      await w.page.evaluate(() => window.effectsDev.kegsAs('draft'));
      await w.context.close();
    }
  }
  // THE OGRE'S SHUFFLE DUST IN THE GAME (the lead's order of Dec 7, 2026, 8:42 AM MT; ../ogre.ts; dev.ts, shuffleDustSaid, shuffleDustTwin).
  // --dustride 15380:300 --dustages 4,10 [--level 1.3 --zoom 0.75]: one ride of the page a window through a real fight of the rules; on every tick from the
  // first for so many, where the SCENE lists a ring of the look `shuffleDust` of one of the ages named, two pictures of that tick: the game as this tree
  // draws it (the game's own painter) and its twin (the look painted by nothing). The facts say each item's words as the scene listed them and where his
  // ground point and his boot fall in the picture. Nothing of the rules' state is written.
  if (typeof a.dustride === 'string') {
    const save = (file, url) => { writeFileSync(`${OUT}/${file}`, Buffer.from(url.split(',')[1], 'base64')); return file; };
    const [from, count] = a.dustride.split(':').map(Number);
    const ages = String(a.dustages ?? '4').split(',').map(Number);
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      const facts = [], steps = new Map();
      for (let t = from; t < from + count; t++) {
        const got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [t]);
        if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${t} was not reached (${got.end})`); break; }
        const said = await w.page.evaluate(() => { window.effectsDev.show(1); return window.effectsDev.shuffleDustSaid(); });
        for (const it of said) if (!steps.has(it.id)) steps.set(it.id, { id: it.id, stepTick: it.stateSince, firstListedAtTick: got.tick, x: it.x, y: it.y, size: it.size, angle: it.angle, facing: it.facing });
        if (!said.some((it) => ages.includes(it.age))) continue;
        const shot = await w.page.evaluate(() => { const counts = window.effectsDev.show(1); const url = window.effectsDev.png(1); const dust = window.effectsDev.shuffleDustSaid(); const twin = window.effectsDev.shuffleDustTwin(1); return { url, twin, dust, unpainted: counts.unpainted, knight: window.effectsDev.riderNow(), inView: window.effectsDev.bodies() }; });
        const file = save(`dust-${name}-t${got.tick}-game.png`, shot.url), twin = save(`dust-${name}-t${got.tick}-twin.png`, shot.twin);
        facts.push({ window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, rideAs: rideAs[name] ?? null, tick: got.tick, pxPerL: got.pxPerL, file, twin, dust: shot.dust, unpainted: shot.unpainted, knight: shot.knight, inView: shot.inView });
        console.log(`effects still: ${file}  ages ${shot.dust.map((d) => d.age).join(',')}`);
      }
      writeFileSync(`${OUT}/dust-${name}.json`, JSON.stringify({ window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, rideAs: rideAs[name] ?? null, from, count, ages, steps: [...steps.values()], stills: facts }));
      await w.context.close();
    }
  }
  // A HIT FOE CUT IN ITS STATES, FOR A SHEET (the lead's fx187 of Dec 13, 2026, 11:03 AM MT, (4)(d), and his fx188; dev/hits.ts): stills, no measure.
  //   --replay <file> --hits <from>,<to>,<every> --hitshare <share> [--hitwant regular:2,elite:2,namedElite:1] [--hitnear 3] [--hitcut 240]
  //       rides the stored ride and looks, every so many STEPS from <from> to <to>, at the picture of that step. THE FIRST TIME a foe of a form still wanted
  //       (--hitwant: by form, how many LOOKS) and of a look not yet cut for it wears the hit's bit with no other foe within --hitnear L, the picture is cut
  //       about it, --hitcut px a side at the picture's own px, in its states: `plain` (before the page's word), `whole` (Flashing on, the white as the game
  //       lays it), `none` (the body as if not just hit), `share` (on, the white at --hitshare of its strength), `reduced` (the scene told the word as the
  //       app tells it, at this draw: the ride was ridden under on) and `back` (the scene told its start word again). THE BLOW IS THE RIDE'S OWN.
  //   [--hitcrowd <from>,<to> [--hitcrowdcut 720]]   between those steps, each time more foes wear the hit's bit than at any step before, the same cuts
  //       about the knight (the files of the step before are written over: the last stands, the step with the most).
  //   [--hitstand <from>:<look>:<form>:<size in L>]   A STAND-IN, NOT THE RULES (fx188: "lay him by your tool word ... name the panel as laid by a tool"):
  //       at the first step from <from> on at which a foe not hit stands with no other foe near and no foe of the picture is hit, that foe is laid by the
  //       painter of the body named, as that body, at that size, the hit's bit on (dev.ts, hitStandAt), and cut as above; `plain` is the ride's own foe.
  //   hits-<window>-s<step>-f<id>-<state>.png, hits-<window>-crowd-<state>.png, hits-<window>.json. PROVED IN THE FACTS, by cut: `wrapTurnsNothing` (plain
  //   and whole are one picture, byte for byte; of a stand-in, not asked) and `backAsItWas` (back is whole again). The run stops when all is cut.
  //   A LOOK COSTS NO PICTURE (dev.ts, listedNow: the scene's list of the step alone; MEASURED with a picture a look, 1,471 looks of the wide window cost
  //   387 s): a picture is drawn where a cut is made. `sizesSeen` of the facts: by look and form, the size in L of a body of it the looks saw (the last
  //   seen), so a stand-in of ANOTHER ride reads its size from a ride that holds that body, cut there or not.
  //   THE SEARCH ENDS AT <to>, found or not; --hitcrowd's stretch may lie beyond <to> and is ridden after it. --hitstand's size may be the word `seen`:
  //   the size of a body of that look and form the looks of THIS ride saw (none laid until one is seen); and no stand-in is laid where the ride itself
  //   has brought that body alone to a hit (`stood` of the facts is then true with no cut marked standIn).
  if (typeof a.hits === 'string') {
    const [from, to, every] = a.hits.split(',').map(Number);
    if (!(from >= 0) || !(to >= from) || !(every >= 1)) throw new Error('--hits wants <from>,<to>,<every>, steps');
    const share = Number(a.hitshare);
    if (!(share > 0 && share <= 1)) throw new Error('--hits wants --hitshare <share>, over 0 and up to 1');
    const want = Object.fromEntries((typeof a.hitwant === 'string' ? a.hitwant : 'regular:2,elite:2,namedElite:1').split(',').map((x) => { const [form, n] = x.split(':'); return [form, Number(n)]; }));
    const nearL = typeof a.hitnear === 'string' ? Number(a.hitnear) : 3;
    const side = typeof a.hitcut === 'string' ? Number(a.hitcut) : 240;
    const crowd = typeof a.hitcrowd === 'string' ? a.hitcrowd.split(',').map(Number) : null;
    const crowdSide = typeof a.hitcrowdcut === 'string' ? Number(a.hitcrowdcut) : 720;
    const standAsked = typeof a.hitstand === 'string' ? a.hitstand.split(':') : null;
    if (standAsked && (standAsked.length !== 4 || !(Number(standAsked[0]) >= 0) || !(standAsked[3] === 'seen' || Number(standAsked[3]) > 0))) throw new Error('--hitstand wants <from>:<look>:<form>:<size in L, or the word seen>');
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      const taken = {}, cuts = [], forms = new Set(), hitForms = new Set(), sizes = {};
      let most = 0, crowdCut = null, stood = standAsked === null, end = 'reached', last = from, looked = 0;
      const wanted = () => Object.entries(want).some(([form, n]) => (taken[form] ?? []).length < n);
      // the search for the lone foes and the stand-in ends at <to>, found or not; the crowd's stretch is ridden after it, be it beyond <to>
      const searching = (s) => s <= to && (wanted() || !stood);
      for (let s = from; end === 'reached' && (searching(s) || (crowd !== null && s <= crowd[1])); s += every) {
        // the stand-in is not laid where the ride itself has brought that body alone to a hit; its size is the caller's, or (the word `seen`) that of
        // such a body the looks of this ride saw: until one is seen, none is laid
        if (!stood && (taken[standAsked[2]] ?? []).includes(standAsked[1])) stood = true;
        // nothing left to find, or the search's last step passed, before the crowd's stretch: the ride goes straight to its first step
        if (!searching(s) && crowd !== null && s < crowd[0]) s = crowd[0];
        // beyond <to> (the crowd's stretch) no lone foe is cut and no stand-in laid
        const standSize = stood || s > to ? 0 : standAsked[3] === 'seen' ? sizes[`${standAsked[1]}|${standAsked[2]}`] ?? 0 : Number(standAsked[3]);
        const got = await w.page.evaluate(([step, n, wants, had, sh, sd, W, H, cr, best, csd, st]) => {
          const d = window.effectsDev;
          const g = d.rideToStep(step);
          if (g.end !== 'reached') return { end: g.end, step: g.step };
          // PICK (rule 24 (1), inside my piece; the lead's fx187 (4)(d) names the panels of the sheet and is silent on the way they are found): a look
          // costs no picture, the scene's list of the step alone (dev.ts, listedNow); a cut draws its own pictures (pngCut). MEASURED with a picture a
          // look: 0.26 s a look. Undo: the page's word `show` at this line in place of `listedNow`.
          d.listedNow(0);
          const seen = d.foesDrawn(n);
          const hit = seen.foes.filter((f) => f.hit);
          const key = (f) => `${f.look}|${f.form}`;
          const out = { end: g.end, step: g.step, tick: g.tick, pxPerL: g.pxPerL, foes: seen.foes.length, hits: hit.length, forms: [...new Set(seen.foes.map(key))], hitForms: [...new Set(hit.map(key))], sizes: Object.fromEntries(seen.foes.map((f) => [key(f), f.size])) };
          const cutAbout = (cx, cy, sidePx, stand) => {
            const x = Math.max(0, Math.min(W - sidePx, Math.round(cx - sidePx / 2))), y = Math.max(0, Math.min(H - sidePx, Math.round(cy - sidePx / 2)));
            const of = () => d.pngCut(0, x, y, sidePx, sidePx);
            const states = { plain: of() };
            if (stand) d.hitStandAt(stand.id, stand.look, stand.form, stand.size);
            d.hitsShownAs('game'); states.whole = of();
            d.hitsShownAs('none'); states.none = of();
            d.hitsShownAs('share', sh); states.share = of();
            d.hitsShownAs('game');
            d.sceneMotion(false, 'reduced'); states.reduced = of();
            d.sceneMotion(false, null); states.back = of();
            if (stand) { d.hitStandAt(0, '', '', 0); d.hitsShownAs('game'); }
            return { box: { x, y, side: sidePx }, states };
          };
          const lone = d.loneHitDrawn(n, wants, had);
          if (lone) out.lone = { foe: lone, ...cutAbout(lone.px, lone.py, sd, null) };
          else if (st && step >= st.from && hit.length === 0) {
            const alone = seen.foes.find((f) => f.near === 0 && f.px >= sd / 2 && f.px <= W - sd / 2 && f.py >= sd / 2 && f.py <= H - sd / 2);
            if (alone) out.stand = { foe: alone, as: st, ...cutAbout(alone.px, alone.py, sd, { id: alone.id, look: st.look, form: st.form, size: st.size }) };
          }
          if (cr && step >= cr[0] && step <= cr[1] && hit.length > best) { const k = d.riderNow(); out.crowd = { knight: k, hitIds: hit.map((f) => f.id), ...cutAbout(k.px, k.py, csd, null) }; }
          return out;
        }, [s, nearL, s <= to ? want : {}, taken, share, side, w.width, w.height, crowd, most, crowdSide, standSize > 0 ? { from: Number(standAsked[0]), look: standAsked[1], form: standAsked[2], size: standSize } : null]);
        end = got.end; last = got.step; looked += 1;
        if (end !== 'reached') break;
        for (const k of got.forms) forms.add(k);
        for (const k of got.hitForms) hitForms.add(k);
        for (const [k, v] of Object.entries(got.sizes)) sizes[k] = v;
        const store = (states, stem) => {
          const files = {};
          for (const [state, url] of Object.entries(states)) {
            const file = `${OUT}/${stem}-${state}.png`, bytes = pngBytes(url);
            writeFileSync(at(file), bytes);
            files[state] = { file, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') };
          }
          return files;
        };
        const fact = (what, c, stem, standIn) => {
          const files = store(c.states, stem);
          return { what, step: got.step, tick: got.tick, pxPerL: got.pxPerL, foesInThePicture: got.foes, foesHit: got.hits, cut: c.box, files, standIn, wrapTurnsNothing: standIn ? null : files.plain.sha256 === files.whole.sha256, backAsItWas: files.back.sha256 === files.whole.sha256 };
        };
        if (got.lone) {
          const f = got.lone.foe;
          (taken[f.form] ??= []).push(f.look);
          cuts.push({ ...fact('a lone foe at a hit of the ride', got.lone, `hits-${name}-s${got.step}-f${f.id}`, false), foe: f });
          console.log(`effects still: ${name}: step ${got.step}: ${f.look} as ${f.form}, alone at a hit`);
        }
        if (got.stand) {
          stood = true;
          cuts.push({ ...fact('A STAND-IN, NOT THE RULES: a foe of the ride laid as another body by the tool, the hit\'s bit laid by the tool', got.stand, `hits-${name}-s${got.step}-f${got.stand.foe.id}-stand`, true), foe: got.stand.foe, laidAs: got.stand.as });
          console.log(`effects still: ${name}: step ${got.step}: the foe ${got.stand.foe.id} laid as ${got.stand.as.look} as ${got.stand.as.form} by the tool`);
        }
        if (got.crowd) {
          most = got.hits;
          crowdCut = { ...fact('the crowd about the knight at the step with the most foes at a hit', got.crowd, `hits-${name}-crowd`, false), knight: got.crowd.knight, hitIds: got.crowd.hitIds };
        }
      }
      const facts = { window: name, width: w.width, height: w.height, seed, replay: a.replay ?? null, rideAs: rideAs[name] ?? null, from, to, every, lastStep: last, stepsLooked: looked, end, share, nearL, cutPx: side, want, taken, stillWanted: wanted(), stood: standAsked === null ? null : stood, crowdAsked: crowd, crowdCutPx: crowdSide, formsSeen: [...forms].sort(), formsSeenAtAHit: [...hitForms].sort(), sizesSeen: sizes, cuts, crowd: crowdCut };
      writeFileSync(at(`${OUT}/hits-${name}.json`), JSON.stringify(facts, null, 1));
      console.log(`effects still: hits-${name}.json: ${cuts.length} cuts${crowdCut ? `, the crowd of step ${crowdCut.step} (${crowdCut.foesHit} at a hit)` : ''}, looked at ${looked} steps to ${last} (${end})`);
      if (cuts.some((c) => c.wrapTurnsNothing === false || !c.backAsItWas) || (crowdCut && (!crowdCut.wrapTurnsNothing || !crowdCut.backAsItWas))) { failed = true; console.error(`effects still: ${name}: a cut's plain and whole, or its whole and back, are not one picture: see the facts`); }
      if (w.errors.length) { failed = true; console.error(`effects still: errors of the page at ${name}: ${w.errors.join(' | ')}`); }
      await w.context.close();
    }
  }
  // THE WILD HUNT'S MARK BY THE GAME'S OWN PAINTER, ITS FADE (dev.ts, the way `game`; Dec 9, 2026): with --replay <a ride that carries The Wild Hunt>:
  //   --huntfade <tick>,<tick> [--shares 0.75,0.5,0.25]   at each tick whole pictures of the same step: -whole (the mark with its whole time left), -fade (the first
  //                                         tick of its fade's stretch: still whole), -f<share> (that share of the fade's ticks left), -last (its last tick), -cap
  //                                         (the sheet's stand-in of Dec 9 at the cap, the page's own paint) and -twin (the twin listed, nothing painted). The time
  //                                         left is laid by hand on every marked foe; the painter is the game's. -over: the last tick with its step over
  //                                         (nothing of the mark). `lefts` are the ticks LAID; the painter sees them less `drawn`, the share of a step the page draws at.
  if (typeof a.huntfade === 'string') {
    const put = (file, url) => { writeFileSync(`${OUT}/${file}`, Buffer.from(url.split(',')[1], 'base64')); return file; };
    const near = typeof a.near === 'string' ? Number(a.near) : 3;
    const shares = (typeof a.shares === 'string' ? a.shares : '0.75,0.5,0.25').split(',').map(Number);
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      const facts = [];
      for (const tick of a.huntfade.split(',').map(Number).sort((x, y) => x - y)) {
        const got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [tick]);
        if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${tick} was not reached (${got.end})`); break; }
        const shot = await w.page.evaluate(([n, sh]) => {
          const d = window.effectsDev;
          const times = d.huntMarkTimes();
          d.huntMarks('game', times.life);
          const counts = d.show(1);
          const seen = d.huntMarksSeen(n);
          // the page draws a tick at the END of its step: the painter sees the ticks laid less that share (dev.ts, huntMarkDrawn). The ticks laid are those the cell
          // is to SHOW and that share more; -over is the mark's last tick with its step over: nothing of it is to be on the still
          const drawn = d.huntMarkDrawn();
          if (!Number.isInteger(drawn)) throw new Error(`--huntfade: the page drew the mark at the share ${drawn} of a step: the ticks to lay cannot be told`);
          const cells = [['whole', times.life], ['fade', times.fade + drawn], ...sh.map((s) => [`f${s}`, Math.max(1, Math.round(times.fade * s)) + drawn]), ['last', 1 + drawn], ...(drawn > 0 ? [['over', drawn]] : [])];
          const urls = {};
          for (const [key, left] of cells) { d.huntMarks('game', left); urls[key] = d.png(1); }
          d.huntMarks('cap');
          urls.cap = d.png(1);
          d.huntMarks('twin');
          urls.twin = d.png(1);
          d.huntMarks(null);
          return { seen, urls, times, drawn, lefts: Object.fromEntries(cells), unpainted: counts.unpainted, knight: d.riderNow() };
        }, [near, shares]);
        const files = Object.fromEntries(Object.entries(shot.urls).map(([key, url]) => [key, put(`huntfade-${name}-t${got.tick}-${key}.png`, url)]));
        facts.push({ window: name, width: w.width, height: w.height, seed, tick: got.tick, pxPerL: got.pxPerL, files, times: shot.times, drawn: shot.drawn, lefts: shot.lefts, seen: shot.seen, unpainted: shot.unpainted, knight: shot.knight });
        console.log(`effects still: huntfade-${name}-t${got.tick}: ${Object.keys(files).join(' ')}`);
      }
      writeFileSync(`${OUT}/huntfade-${name}.json`, JSON.stringify({ window: name, width: w.width, height: w.height, seed, replay: a.replay ?? null, rideAs: rideAs[name] ?? null, near, shares, stills: facts }));
      if (w.errors.length) console.error(`effects still: ${name}: the page said: ${w.errors.slice(0, 3).join(' | ')}`);
      await w.context.close();
    }
  }
  // THE WILD HUNT'S MARK ON A FOE, A SHEET'S STAND-IN, NOTHING OF IT IN THE GAME (dev.ts, withHuntMarks; the lead's fx26 of Dec 9, 2026, 3:23 PM MT: "a SHEET
  // laid by hand, nothing built"). With --replay <a ride that carries The Wild Hunt>:
  //   --huntmark scan:<from>,<to>,<every>   rides and writes, every so many ticks, the foes the rules hold marked and where each stands (huntmark-scan-<window>.json)
  //   --huntmark <tick>,<tick>              at each tick four whole pictures: the mark laid on every marked foe at its two strengths (-firm, -cap: dev.ts,
  //                                         HUNT_MARK); its twin (the stand-in listed, painted by nothing); and the twin with the foes' danger marks not shown
  // --near 3: the L about a marked foe within which the bodies are counted (the sheet's pick).
  if (typeof a.huntmark === 'string') {
    const put = (file, url) => { writeFileSync(`${OUT}/${file}`, Buffer.from(url.split(',')[1], 'base64')); return file; };
    const near = typeof a.near === 'string' ? Number(a.near) : 3;
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      if (a.huntmark.startsWith('scan:')) {
        const [from, to, every] = a.huntmark.slice(5).split(',').map(Number);
        const seen = [];
        let end = 'reached';
        for (let t = from; t <= to && end === 'reached'; t += every) {
          const got = await w.page.evaluate(([x, n]) => { const d = window.effectsDev; const g = d.rideToTick(x); if (g.end !== 'reached') return { end: g.end }; if (!d.huntMarksSeen(n).marked.length) return { end: g.end }; d.show(1); return { end: g.end, seen: d.huntMarksSeen(n) }; }, [t, near]);
          end = got.end;
          if (got.seen && got.seen.marked.length) seen.push(got.seen);
        }
        writeFileSync(`${OUT}/huntmark-scan-${name}.json`, JSON.stringify({ window: name, width: w.width, height: w.height, seed, replay: a.replay ?? null, rideAs: rideAs[name] ?? null, from, to, every, near, end, seen }));
        console.log(`effects still: huntmark-scan-${name}.json: ${seen.length} steps with a marked foe (${end})`);
      } else {
        const facts = [];
        for (const tick of a.huntmark.split(',').map(Number).sort((x, y) => x - y)) {
          const got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [tick]);
          if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${tick} was not reached (${got.end})`); break; }
          const shot = await w.page.evaluate(([n]) => {
            const d = window.effectsDev;
            d.huntMarks('firm');
            const counts = d.show(1);
            const seen = d.huntMarksSeen(n);
            const url = d.png(1);
            d.huntMarks('cap');
            const cap = d.png(1);
            d.huntMarks('twin');
            const twin = d.png(1);
            // the twin once more with the foes' danger marks not shown (dev.ts, dangerShown): what a danger mark lays is read as the difference of the two
            d.dangerShown(false);
            const bare = d.png(1);
            d.dangerShown(true);
            d.huntMarks(null);
            return { seen, url, cap, twin, bare, unpainted: counts.unpainted, knight: d.riderNow() };
          }, [near]);
          const file = put(`huntmark-${name}-t${got.tick}-firm.png`, shot.url), cap = put(`huntmark-${name}-t${got.tick}-cap.png`, shot.cap), twin = put(`huntmark-${name}-t${got.tick}-twin.png`, shot.twin), bare = put(`huntmark-${name}-t${got.tick}-bare.png`, shot.bare);
          facts.push({ window: name, width: w.width, height: w.height, seed, tick: got.tick, pxPerL: got.pxPerL, file, cap, twin, bare, seen: shot.seen, unpainted: shot.unpainted, knight: shot.knight });
          console.log(`effects still: ${file}`);
        }
        writeFileSync(`${OUT}/huntmark-${name}.json`, JSON.stringify({ window: name, width: w.width, height: w.height, seed, replay: a.replay ?? null, rideAs: rideAs[name] ?? null, near, stills: facts }));
      }
      if (w.errors.length) console.error(`effects still: ${name}: the page said: ${w.errors.slice(0, 3).join(' | ')}`);
      await w.context.close();
    }
  }
  // A STAND-IN STEP OF THE SHUFFLE DUST ON ANOTHER FLOOR, NOTHING OF IT IN THE GAME (dev.ts, withShuffleStand, shuffleStandHere): --duststand 13080
  // --dustoff -2.6,0.6 --dustages 4,10 [--level 1.5 --zoom 0.75]: at that tick of the page's ride, for each age, a step so far off the rider (in L), so many
  // ticks old, of the Ogre's own radius; two pictures: THE GAME'S OWN PAINTER laid on the stand-in, and its twin (the stand-in painted by nothing).
  if (typeof a.duststand === 'string') {
    const save = (file, url) => { writeFileSync(`${OUT}/${file}`, Buffer.from(url.split(',')[1], 'base64')); return file; };
    const tick = Number(a.duststand);
    const off = String(a.dustoff ?? '2,0').split(',').map(Number);
    const ages = String(a.dustages ?? '4').split(',').map(Number);
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      const got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [tick]);
      if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${tick} was not reached (${got.end})`); await w.context.close(); continue; }
      const facts = [];
      for (const age of ages) {
        const shot = await w.page.evaluate(([dx, dy, ag]) => {
          const d = window.effectsDev;
          d.show(1); // the scene's camera of this tick, before a place is read through it
          const stood = d.shuffleStandHere(dx, dy, ag, 1, true, 1);
          const counts = d.show(1);
          const url = d.png(1);
          d.shuffleStandHere(dx, dy, ag, 1, false, 1);
          const twin = d.png(1);
          d.shuffleStandHere(null);
          return { stood, url, twin, unpainted: counts.unpainted, knight: d.riderNow(), listedByTheScene: d.shuffleDustSaid().length };
        }, [off[0], off[1], age]);
        const file = save(`duststand-${name}-t${got.tick}-a${age}-game.png`, shot.url), twin = save(`duststand-${name}-t${got.tick}-a${age}-twin.png`, shot.twin);
        facts.push({ window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, tick: got.tick, pxPerL: got.pxPerL, age, file, twin, stood: shot.stood, unpainted: shot.unpainted, knight: shot.knight, listedByTheScene: shot.listedByTheScene });
        console.log(`effects still: ${file}`);
      }
      writeFileSync(`${OUT}/duststand-${name}.json`, JSON.stringify({ window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, tick, off, ages, stills: facts }));
      await w.context.close();
    }
  }
  // STAND-IN CLOUDS OF THE DEATHSHEAD'S DUST, A FIRST SHEET'S STILLS, NOTHING OF IT IN THE GAME (dev.ts, withCloudStand, cloudStandHere; ../cloud.ts; the
  // keeper's row O3531): --cloudstand 2400 --level 7.1 --cloudshots "alone=3.4,0,0.4;inside=0.3,0.2,0.4;marked=0.3,0.2,0.4@circle:0.3,0.2,0.5": at that tick
  // of the page's ride, for each shot named, its clouds (each `dx,dy,t[,state[,angle[,still[,held]]]]`, a `-` for one left out, more than one joined by `+`; `dx`, `dy` in L off the rider)
  // and after `@` a danger mark of the ride's own (dev.ts, markHere: kind:dx,dy,share). Two pictures a shot: THE GAME'S OWN PAINTER laid on the stand-ins,
  // and its twin (the stand-ins painted by nothing, the mark standing in both). The bodies of the window are said with each shot.
  if (typeof a.cloudstand === 'string') {
    const save = (file, url) => { writeFileSync(`${OUT}/${file}`, Buffer.from(url.split(',')[1], 'base64')); return file; };
    const tick = Number(a.cloudstand);
    const shots = String(a.cloudshots ?? 'alone=3,0,0.4').split(';').filter(Boolean).map((s) => {
      const [name, rest] = s.split('=');
      const [list, mark] = String(rest).split('@');
      const clouds = list.split('+').map((c) => { const p = c.split(','); return { dx: Number(p[0]), dy: Number(p[1]), t: Number(p[2]), ...(p[3] && p[3] !== '-' ? { state: p[3] } : {}), ...(p[4] && p[4] !== '-' ? { angle: Number(p[4]) } : {}), still: p[5] === 'still', held: p[6] === 'held' }; });
      const m = mark ? mark.split(':') : null, at = m ? m[1].split(',').map(Number) : null;
      return { name, clouds, mark: m ? { kind: m[0], dx: at[0], dy: at[1], share: at[2] } : null };
    });
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      const got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [tick]);
      if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${tick} was not reached (${got.end})`); await w.context.close(); continue; }
      const facts = [];
      for (const s of shots) {
        const shot = await w.page.evaluate(([clouds, mark]) => {
          const d = window.effectsDev;
          d.show(1); // the scene's camera of this tick, before a place is read through it
          let marked = null, markFault = null;
          if (mark) { try { marked = d.markHere(mark.kind, mark.dx, mark.dy, mark.share); } catch (e) { markFault = String(e && e.message ? e.message : e); } } else d.markShown(false);
          const stood = d.cloudStandHere(clouds, true);
          const counts = d.show(1);
          const url = d.png(1);
          d.cloudStandHere(clouds, false);
          const twin = d.png(1);
          d.cloudStandHere(null);
          d.markShown(false);
          return { stood, marked, markFault, url, twin, unpainted: counts.unpainted, knight: d.riderNow(), bodies: d.bodies(), marksSeen: d.marksSeen().map((m) => m.kind) };
        }, [s.clouds, s.mark]);
        if (shot.markFault) { failed = true; console.error(`effects still: ${name}: ${s.name}: ${shot.markFault}`); }
        const file = save(`cloudstand-${name}-t${got.tick}-${s.name}-game.png`, shot.url), twin = save(`cloudstand-${name}-t${got.tick}-${s.name}-twin.png`, shot.twin);
        facts.push({ window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, tick: got.tick, pxPerL: got.pxPerL, shot: s.name, asked: s, file, twin, stood: shot.stood, marked: shot.marked, markFault: shot.markFault, unpainted: shot.unpainted, knight: shot.knight, bodies: shot.bodies, marksSeen: shot.marksSeen });
        console.log(`effects still: ${file}`);
      }
      writeFileSync(`${OUT}/cloudstand-${name}.json`, JSON.stringify({ window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, tick, by: 'the dev page: stand-in clouds shown to the scene in a copy of the state, each laid by the GAME\'s painter (src/world/effects/cloud.ts; dev.ts, cloudStandHere); a danger mark, where one is named, is a copy of a mark the ride\'s own enemies laid (dev.ts, markHere); nothing of the rules\' state is written', shots: facts }));
      await w.context.close();
    }
  }
  // THE GREAT BARREL'S BURST, A DRAFT FOR A SHEET, NOTHING OF IT IN THE GAME (the lead, Dec 5, 2026, 2:40 PM MT; dev/great.ts; dev.ts,
  // kegsHere: `greats`, `bursts`). --great 450 makes the stills of that tick. Nothing of the rules' state is written.
  if (typeof a.great === 'string') {
    const save = (file, url) => { writeFileSync(`${OUT}/${file}`, Buffer.from(url.split(',')[1], 'base64')); return file; };
    const ticks = a.great.split(',').map(Number).sort((x, y) => x - y);
    const by = 'the dev page: stand-ins shown to the scene in a copy of the state (the ring of kit card Bo4); the burst laid by dev/great.ts on a stand-in item of the scene; nothing of the rules\' state is written';
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      await w.page.evaluate(() => window.effectsDev.kegsAs('game'));
      const facts = [];
      for (const t of ticks) {
        const got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [t]);
        if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${t} was not reached (${got.end})`); break; }
        const base = { window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, tick: got.tick, step: got.step, pxPerL: got.pxPerL, mode: by };
        const shoot = async (what, opts) => {
          const shot = await w.page.evaluate(([o]) => { const laid = window.effectsDev.kegsHere(o); const counts = window.effectsDev.show(1); return { laid, url: window.effectsDev.png(1), unpainted: counts.unpainted, knight: window.effectsDev.riderNow() }; }, [opts]);
          const file = save(`great-${name}-t${t}-${what}.png`, shot.url);
          facts.push({ ...base, file, what, laid: shot.laid, unpainted: shot.unpainted, knight: shot.knight });
          console.log(`effects still: ${file}`);
        };
        await shoot('bare', null);
        // one ring in the window's middle; the knight stands in it (the sheet says so)
        const mid = { dx: 0, dy: 0 };
        // THE TELL: the ring alone at the middle of each third and on its last tick (the barrel's key is laid by the sheet's script)
        for (const share of [0.17, 0.5, 0.83, 0.99]) await shoot(`tell-s${share}`, { greats: [{ ...mid, share }] });
        // THE BURST'S LIFE in the three looks, each against the ring alone of the same tick (the ring's fill and its end are of the tick)
        const shares = [0, 0.08, 0.2, 0.4, 0.65, 0.9];
        for (const share of shares) {
          await shoot(`life-s${share}-ring`, { bursts: [{ ...mid, share, id: 41 }], kegs: false });
          for (const look of ['great', 'thrown', 'larger']) await shoot(`life-s${share}-${look}`, { bursts: [{ ...mid, share, id: 41, look }] });
        }
        // TWO IDS on one spot at two shares (never the same picture)
        for (const share of [0.2, 0.65]) await shoot(`same-42-s${share}`, { bursts: [{ ...mid, share, id: 42 }] });
        // THE PLAYER'S TWO SETTINGS on the strike's first tick and a third into the strike: `flashing` on, reduced and off; Effect brightness 50
        for (const share of [0, 0.06]) for (const [word, pct] of [['reduced', 100], ['off', 100], ['on', 50]]) {
          await w.page.evaluate(([b, p, q, f]) => { window.effectsDev.set(b, p, q); window.effectsDev.sceneMotion(false, f === 'on' ? null : f); }, [blood, pct, quality, word]);
          await shoot(`set-s${share}-${word}-b${pct}`, { bursts: [{ ...mid, share, id: 41 }] });
        }
        await w.page.evaluate(([b, p, q]) => { window.effectsDev.set(b, p, q); window.effectsDev.sceneMotion(false, null); }, [blood, brightness, quality]);
        // A KEG'S BLAST IN A KEG'S OWN RING, the same shares of its own life (the size of the one against the other)
        for (const share of [0.08, 0.4]) {
          await shoot(`keg-s${share}-ring`, { blasts: [{ ...mid, share, id: 41 }], kegs: false });
          await shoot(`keg-s${share}`, { blasts: [{ ...mid, share, id: 41 }] });
        }
        await w.page.evaluate(() => window.effectsDev.kegsHere(null));
      }
      writeFileSync(`${OUT}/great-${name}.json`, JSON.stringify(facts));
      await w.page.evaluate(() => window.effectsDev.kegsAs('draft'));
      await w.context.close();
    }
  }
  // THE GREAT BARREL AS BUILT (the lead's ruling of Dec 5, 2026, 4:07 PM MT; src/world/effects/great.ts): --greatbuilt 450 makes the stills
  // of that tick: the standing barrel in the three thirds of the tell, and the burst tick by tick from the strike on, each tick three
  // times: whole over the knight, and its smoke alone over a black and over a white panel of the page (the smoke's cover is read from
  // that pair by the sheet's script). Nothing of the rules' state is written.
  if (typeof a.greatbuilt === 'string') {
    const save = (file, url) => { writeFileSync(`${OUT}/${file}`, Buffer.from(url.split(',')[1], 'base64')); return file; };
    const ticks = a.greatbuilt.split(',').map(Number).sort((x, y) => x - y);
    const agos = (typeof a.greatagos === 'string' ? a.greatagos : '0,4,8,11,12,13,15,18,24,36,48,60').split(',').map(Number);
    const by = 'the dev page: stand-ins shown to the scene in a copy of the state (the ring of kit card Bo4); the game\'s own burst and standing barrel (great.ts) laid on a stand-in item of the scene; nothing of the rules\' state is written';
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      await w.page.evaluate(() => window.effectsDev.kegsAs('game'));
      const facts = [];
      for (const t of ticks) {
        const got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [t]);
        if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${t} was not reached (${got.end})`); break; }
        const base = { window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, tick: got.tick, step: got.step, pxPerL: got.pxPerL, mode: by };
        const shoot = async (what, opts) => {
          const shot = await w.page.evaluate(([o]) => { const laid = window.effectsDev.kegsHere(o); const counts = window.effectsDev.show(1); return { laid, url: window.effectsDev.png(1), unpainted: counts.unpainted, knight: window.effectsDev.riderNow() }; }, [opts]);
          const file = save(`greatbuilt-${name}-t${t}-${what}.png`, shot.url);
          facts.push({ ...base, file, what, laid: shot.laid, unpainted: shot.unpainted, knight: shot.knight });
          console.log(`effects still: ${file}`);
        };
        await shoot('bare', null);
        // the burst's middle on the knight's own ground point (the worst place: he stands where the barrel stood), read from the page
        const kn = facts[facts.length - 1].knight;
        const mid = { dx: (kn.px - w.width / 2) / got.pxPerL, dy: (kn.py - w.height / 2) / got.pxPerL };
        // the barrel set beside the knight (a length and a half to his right), so that both are seen whole
        const beside = { dx: mid.dx + 1.5, dy: mid.dy };
        for (const share of [0.17, 0.5, 0.83]) {
          await shoot(`tell-s${share}-ring`, { greats: [{ ...beside, share }] });
          await shoot(`tell-s${share}`, { greats: [{ ...beside, share, barrel: true }] });
        }
        // the page's panel alone, black and white: where the pair differs the panel is seen (the script's mask and its scale)
        for (const [word, panel] of [['black', 0x000000], ['white', 0xffffff]]) await shoot(`panel-${word}`, { bursts: [{ ...mid, share: 0, ago: -1, id: 41, ring: false, panel }], rings: false });
        for (const ago of agos) {
          await shoot(`ago${ago}-ring`, { bursts: [{ ...mid, share: 0, ago, id: 41 }], kegs: false });
          await shoot(`ago${ago}-whole`, { bursts: [{ ...mid, share: 0, ago, id: 41 }] });
          for (const [word, panel] of [['black', 0x000000], ['white', 0xffffff]]) await shoot(`ago${ago}-smoke-${word}`, { bursts: [{ ...mid, share: 0, ago, id: 41, ring: false, only: 'smoke', panel }], rings: false });
        }
        await w.page.evaluate(() => window.effectsDev.kegsHere(null));
      }
      writeFileSync(`${OUT}/greatbuilt-${name}.json`, JSON.stringify(facts));
      await w.page.evaluate(() => window.effectsDev.kegsAs('draft'));
      await w.context.close();
    }
  }
  // THE RUNNER'S KNIVES ON THEIR LEG AND THE CAMP LOOTER'S STRAY COINS, TWO DRAFTS FOR A SHEET EACH, NOTHING OF THEM IN THE GAME (the lead,
  // Dec 5, 2026, 2:30 PM and 2:40 PM MT; dev/strays.ts; dev.ts, kegsHere: `legs`, `coins`, `trails`, `gold`). --strays 450 makes the stills
  // of that tick; --strayspart leg | coins makes one of the two alone. Nothing of the rules' state is written.
  if (typeof a.strays === 'string') {
    const save = (file, url) => { writeFileSync(`${OUT}/${file}`, Buffer.from(url.split(',')[1], 'base64')); return file; };
    const ticks = a.strays.split(',').map(Number).sort((x, y) => x - y);
    const by = 'the dev page: stand-ins shown to the scene in a copy of the state (tell lanes of kit card R2, coins of the field); each draft laid by dev/strays.ts on a stand-in item of the scene; nothing of the rules\' state is written';
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      await w.page.evaluate(() => window.effectsDev.kegsAs('game'));
      const facts = [];
      for (const t of ticks) {
        const got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [t]);
        if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${t} was not reached (${got.end})`); break; }
        const base = { window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, tick: got.tick, step: got.step, pxPerL: got.pxPerL, mode: by };
        const halfW = w.width / got.pxPerL / 2, halfH = w.height / got.pxPerL / 2, tall = w.height > w.width;
        const at = (fx, fy) => ({ dx: fx * halfW, dy: fy * halfH });
        const shoot = async (what, opts) => {
          const shot = await w.page.evaluate(([o]) => { const laid = window.effectsDev.kegsHere(o); const counts = window.effectsDev.show(1); return { laid, url: window.effectsDev.png(1), unpainted: counts.unpainted, knight: window.effectsDev.riderNow() }; }, [opts]);
          const file = save(`strays-${name}-t${t}-${what}.png`, shot.url);
          facts.push({ ...base, file, what, laid: shot.laid, unpainted: shot.unpainted, knight: shot.knight });
          console.log(`effects still: ${file}`);
        };
        await shoot('bare', null);
        if (a.strayspart !== 'coins') {
          // --legpiece <part/frame>: another frame of the pack for the knife (the stand-in or a trial named outright; default what the game lays: the knife where the pack holds it, else the quarrel)
          // THE LEG: the root, the aim into the window's long side; the Fox fled straight away (`straight`) or a radian off it (`turned`)
          const aim = tall ? Math.PI / 2 : 0;
          const root = tall ? at(0, -0.15) : at(-0.15, 0);
          for (const [word, flee] of [['straight', 0], ['turned', -1]]) {
            for (const share of [0.2, 0.5, 0.8, 1]) {
              // the lanes alone at this share (their fill is of the tick): what the knives' own pixels are cut against
              await shoot(`leg-${word}-s${share}-lanes`, { legs: [{ root, aim, flee, share }], kegs: false });
              for (const look of word === 'straight' ? ['both', 'pieces', 'streak'] : ['both']) await shoot(`leg-${word}-s${share}-${look}`, { legs: [{ root, aim, flee, share, look, ...(typeof a.legpiece === 'string' ? { piece: a.legpiece } : {}) }] });
            }
          }
        }
        if (a.strayspart !== 'leg') {
          // THE COIN'S LIFE: two ids, ten shares each, he ran to the right
          const shares = [0, 0.1, 0.2, 0.28, 0.37, 0.46, 0.6, 0.72, 0.86, 0.95];
          const life = [];
          [7, 8].forEach((id, r) => shares.forEach((share, i) => life.push({ ...(tall ? at(r ? 0.55 : -0.35, -0.8 + 0.17 * i) : at(-0.8 + 0.17 * i, r ? 0.35 : -0.35)), way: 0, share, id })));
          await shoot('coins-life-none', { coins: life, kegs: false });
          await shoot('coins-life', { coins: life });
          // FOUR TRAILS on four ways, the burst just spent (four coins each) and half spent (two)
          const heads = tall ? [at(0.7, -0.7), at(-0.7, -0.3), at(-0.3, 0.75), at(0.45, 0.2)] : [at(0.75, -0.55), at(-0.75, -0.1), at(-0.2, 0.75), at(0.4, 0.1)];
          const ways = [0, Math.PI, (3 * Math.PI) / 4, -Math.PI / 2];
          for (const spent of [1, 0.5]) {
            const trails = heads.map((h, i) => ({ ...h, way: ways[i], spent, id: 100 * (i + 1) }));
            await shoot(`coins-trail-${spent}-none`, { trails, kegs: false });
            await shoot(`coins-trail-${spent}`, { trails });
          }
          // A STRAY COIN LYING BESIDE THE RULES' OWN COIN (land 1's pickup, drawn by the scene's own painter)
          const golds = tall ? [at(-0.5, 0.12), at(0.1, 0.12), at(-0.2, 0.2)] : [at(-0.45, 0.05), at(-0.2, 0.05), at(0.3, 0.05)];
          const coins = golds.map((g, i) => ({ dx: g.dx + 0.9, dy: g.dy, way: 0, share: 0.6, id: 21 + i }));
          await shoot('coins-gold-none', { coins, kegs: false });
          await shoot('coins-gold-alone', { gold: golds });
          await shoot('coins-gold', { gold: golds, coins });
        }
        await w.page.evaluate(() => window.effectsDev.kegsHere(null));
      }
      writeFileSync(`${OUT}/strays-${name}.json`, JSON.stringify(facts));
      await w.page.evaluate(() => window.effectsDev.kegsAs('draft'));
      await w.context.close();
    }
  }
  // THE KEGS OF A REAL FIGHT, THE KEGS' SHEET 2, NOTHING OF THEM IN THE GAME (the lead's ruling of Dec 5, 2026, 8:21 AM MT and his word of
  // 8:25 AM MT: the Powder-Badger is called on land 1's level 5, first fight; dev.ts, watchKegs, kegsRide; dev/kegs.ts, draft 2).
  // THE OGRE'S SHUFFLE STEPS OF A REAL FIGHT (the mapper's row O1459; dev.ts, watchSteps). The dust is the GAME'S (src/world/effects/ogre.ts, on the scene's
  // own ring; the door --dustride above reads it back). The sheets' and the films' draft (dev/ogre.ts: the offers A, B, C, R, S, T, W) is gone with the doors
  // that laid it (--ogre <ticks>, --ogrefilm): the offers are closed (the lead's rulings of Dec 7, 2026, 12:39 PM and 9:13 PM MT), and the old sheets' and
  // films' scripts run on the tree the report names, not on this one.
  // --ogre scan:<to> rides to that tick and writes every shuffle step the page heard of the rules (ogre-scan-<window>.json): the beat B016 of the fight's body.
  if (typeof a.ogre === 'string' && a.ogre.startsWith('scan:')) {
    for (const name of names) {
      const w = await open(name);
      const to = Number(a.ogre.slice(5));
      const got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [to]);
      const log = await w.page.evaluate(() => window.effectsDev.stepsLog());
      writeFileSync(`${OUT}/ogre-scan-${name}.json`, JSON.stringify({ window: name, seed, level: typeof a.level === 'string' ? a.level : null, end: got.end, ...log }));
      console.log(`effects still: ${name}: ${log.steps.length} shuffle steps heard to tick ${log.tick} (${got.end}); a fight's body stood from tick ${log.stoodAt} (${log.card})`);
      await w.context.close();
    }
  }
  // THE STRIDES OF THE HORSE IN THE BADGER'S FIGHT (the mapper's row O1463; dev.ts, watchStrides). The kick is the GAME'S (src/world/effects/hoof.ts, on the
  // scene's own ring). The sheets' and the films' draft (dev/hoof.ts: the offers P, O, Q, R, U, K, F, H and the stand-in B) is gone with the doors that laid
  // it (--hoof <ticks>, --hooffilm): the kick is built (the lead's ruling of Dec 7, 2026, 11:53 AM MT) and the scene hands its item; the old sheets' and
  // films' scripts run on the tree the report names, not on this one.
  // --hoof scan:<to> rides to that tick and writes every stride of the horse the page saw in the Badger's fight and every Keg Lob's ring (hoof-scan-<window>.json).
  // With --halt <tick> the page's rider steers nowhere from that tick (another ride from it on).
  if (typeof a.hoof === 'string' && a.hoof.startsWith('scan:')) {
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      const got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [Number(a.hoof.slice(5))]);
      const log = await w.page.evaluate(() => window.effectsDev.stridesLog());
      writeFileSync(`${OUT}/hoof-scan-${name}.json`, JSON.stringify({ window: name, seed, level: typeof a.level === 'string' ? a.level : null, end: got.end, ...log }));
      console.log(`effects still: hoof-scan-${name}.json: ${log.strides.length} strides, ${log.lobs.length} Keg Lob rings, tick ${log.tick} (${got.end})`);
      await w.context.close();
    }
  }
  // THE QUARRELMASTER'S CRANK, A LOOK'S STILLS (dev.ts, watchCrank, crankWrap). The glint is the GAME'S (src/world/effects/crank.ts, laid by his body's
  // hook in the game's own line since the giants' painter's bd602b0d); the page lays none of its own: the sheet's and the film's draft (dev/crank.ts, the
  // offers A, B, C, G) is gone with the ways that laid it (the lead's ruling of Dec 7, 2026, 6:10 PM MT), and the old sheets' and films' scripts run on the
  // tree the report names, not on this one. The pictures: `game` (the page's wrap off: the game itself, by no hand of the page), `built` (the wrap on, the
  // game's own line under it: the page says the pose, the weapon's picture and the knuckle by the game's own word), `bare` (the body with the hook off: the
  // game as it was before the wiring, a stand-in of the page), `twin` (the hook off and the handle half a turn on), and each under the player's `flashing`
  // off as `gameoff`, `builtoff`, `bareoff`.
  // --crank scan:<to> rides to that tick and writes every tick the rules' crank spun or had ticks left (crank-scan-<window>.json).
  // --crank 14000[,..] makes whole stills of each tick of one ride: `game`, `built`, `bare`, `twin`; with --crankcalm also `gameoff`, `bareoff`.
  if (typeof a.crank === 'string') {
    const save = (file, url) => { writeFileSync(`${OUT}/${file}`, Buffer.from(url.split(',')[1], 'base64')); return file; };
    const by = 'the dev page on a real fight: the rules\' own window of the crank (read, never written); the glint is the game\'s own, laid by his body\'s hook in the game\'s own line; the page lays none (dev.ts, crankWrap)';
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      if (a.crank.startsWith('scan:')) {
        const to = Number(a.crank.slice(5));
        const got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [to]);
        const log = await w.page.evaluate(() => window.effectsDev.crankLog());
        writeFileSync(`${OUT}/crank-scan-${name}.json`, JSON.stringify({ window: name, seed, level: typeof a.level === 'string' ? a.level : null, end: got.end, ...log }));
        console.log(`effects still: ${name}: ${log.ticks.length} ticks of the crank heard to tick ${log.tick} (${got.end}); a fight's body stood from tick ${log.stoodAt} (${log.card})`);
        await w.context.close();
        continue;
      }
      // --crank film:<from>:<count> --crankbox x,y,w,h: one ride of the page; from the tick named, each tick the pictures `game`, `built`, `bare`, `twin`
      // and under the player's `flashing` off `gameoff`, `builtoff`, `bareoff`; each CUT to the box named at its own size (dev.ts, pngCut) as
      // <out>/crankfilm-<window>/<what>-NNNN.png. With no box: the facts alone, from which the box is picked. On the first tick the cut is proved against
      // the whole picture's px (whole-game-0000.png).
      if (a.crank.startsWith('film:')) {
        const [from, count] = a.crank.slice(5).split(':').map(Number);
        const box = typeof a.crankbox === 'string' ? a.crankbox.split(',').map(Number) : null;
        const dir = `${OUT}/crankfilm-${name}`;
        if (box) { rmSync(at(dir), { recursive: true, force: true }); mkdirSync(at(dir), { recursive: true }); }
        let got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [from - 1]);
        const before = await w.page.evaluate(() => window.effectsDev.crankLog());
        let hpWas = before.all.length ? before.all[before.all.length - 1].hp : null;
        const said = [];
        const WHATS = ['game', 'built', 'bare', 'twin', 'gameoff', 'builtoff', 'bareoff'];
        for (let i = 0; i < count && got.end === 'reached'; i++) {
          got = await w.page.evaluate(() => window.effectsDev.rideOn(1));
          const shot = await w.page.evaluate(([b, prove, whats]) => {
            const d = window.effectsDev, out = { seen: {} };
            for (const o of whats) {
              d.sceneMotion(false, o.endsWith('off') ? 'off' : null);
              if (o.startsWith('game')) d.crankOff(); else d.crankGlintAs(o.startsWith('built') ? 'built' : null, o === 'twin');
              if (b) out[o] = d.pngCut(1, b[0], b[1], b[2], b[3]); else d.show(1);
              if (o === 'built' || o === 'bare') out.seen[o] = d.crankSeen();
              if (b && prove && o === 'game') out.wholeGame = d.png(1);
            }
            d.sceneMotion(false, null); d.crankGlintAs('built', false);
            out.knight = d.riderNow();
            const log = d.crankLog(); out.last = log.all.length ? log.all[log.all.length - 1] : null;
            return out;
          }, [box, i === 0, WHATS]);
          const n = String(i).padStart(4, '0');
          if (box) {
            for (const o of WHATS) writeFileSync(at(`${dir}/${o}-${n}.png`), pngBytes(shot[o]));
            if (shot.wholeGame) writeFileSync(at(`${dir}/whole-game-${n}.png`), pngBytes(shot.wholeGame));
          }
          const last = shot.last, sb = shot.seen.built;
          said.push({ frame: i, tick: got.tick, step: got.step, rules: last ? { left: last.left, spins: last.spins, phase: last.phase, attack: last.attack } : null,
            hp: last ? last.hp : null, hpFell: last && hpWas !== null ? Math.round((hpWas - last.hp) * 1000) / 1000 : null,
            spinSaid: sb.said ? sb.said.spinSaid : null, spent: sb.said ? sb.said.spentTicks : null, frameShown: sb.said ? sb.said.frame : null, turn: sb.said ? sb.said.turn : null,
            strong: sb.said ? sb.said.strong : null, angle: sb.said ? sb.said.angle : null, facing: sb.said ? sb.said.facing : null, scale: sb.said ? sb.said.scale : null,
            knucklePx: sb.knucklePx, feetPx: sb.feetPx, knight: { px: shot.knight.px, py: shot.knight.py } });
          if (last) hpWas = last.hp;
        }
        await w.page.evaluate(() => { window.effectsDev.sceneMotion(false, null); window.effectsDev.crankOff(); });
        if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: the film's ride ended (${got.end})`); }
        writeFileSync(at(`${dir}.json`), JSON.stringify({ window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, starter: typeof a.starter === 'string' ? a.starter : null, from, box, whats: WHATS, wholeOfFirst: box ? 'whole-game-0000.png' : null, pxPerL: got.pxPerL, perSecond: got.hz ?? null, wholeTicks: before.wholeTicks, by, pictures: said }));
        console.log(`effects still: ${dir}: ${said.length} ticks from ${from}${box ? ', ' + WHATS.length + ' pictures a tick, cut to ' + box.join(',') : ', facts alone'}`);
        await w.context.close();
        continue;
      }
      const ticks = a.crank.split(',').map(Number).sort((x, y) => x - y);
      const facts = [];
      for (const t of ticks) {
        const got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [t]);
        if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${t} was not reached (${got.end})`); break; }
        const base = { window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, tick: got.tick, step: got.step, pxPerL: got.pxPerL, mode: by };
        for (const what of ['game', 'built', 'bare', 'twin', ...(a.crankcalm ? ['gameoff', 'bareoff'] : [])]) {
          const shot = await w.page.evaluate(([o]) => {
            const d = window.effectsDev;
            d.sceneMotion(false, o.endsWith('off') ? 'off' : null);
            if (o.startsWith('game')) d.crankOff(); else d.crankGlintAs(o.startsWith('built') ? 'built' : null, o === 'twin');
            const counts = d.show(1);
            return { url: d.png(1), unpainted: counts.unpainted, seen: o.startsWith('game') ? null : d.crankSeen(), knight: d.riderNow() };
          }, [what]);
          const file = save(`crank-${name}-t${t}-${what}.png`, shot.url);
          facts.push({ ...base, file, what, unpainted: shot.unpainted, seen: shot.seen, knight: shot.knight });
          console.log(`effects still: ${file}`);
        }
        await w.page.evaluate(() => { window.effectsDev.sceneMotion(false, null); window.effectsDev.crankOff(); });
      }
      writeFileSync(`${OUT}/crank-${name}.json`, JSON.stringify(facts));
      await w.context.close();
    }
  }
  // --kegsride scan:<to> rides to that tick and writes every ring and rolling keg the page saw of his bag (kegsride-scan-<window>.json);
  // --kegsride 13000[,..] makes three stills of each tick: `bare` (this main: the rules' rings and lane, no keg), `kegs` (the draft's kegs) and `alone` (each keg's own picture and nothing else of it: what a size is measured on).
  if (typeof a.kegsride === 'string') {
    const save = (file, url) => { writeFileSync(`${OUT}/${file}`, Buffer.from(url.split(',')[1], 'base64')); return file; };
    const by = 'the dev page on a real fight: the rules\' own rings and lane; the kegs are the draft painter of dev/kegs.ts on stand-in shots shown to the scene in a copy of the state (dev.ts, kegsRide), from what the page read of the Bombardier\'s bag; nothing of it in the game';
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      // --kegsby game: the kegs by the GAME's own painters (src/world/effects/kegs.ts; dev.ts, kegsAs)
      if (a.kegsby === 'game') console.log(`effects still: ${name}: the kegs by the painters of the ${await w.page.evaluate(() => window.effectsDev.kegsAs('game'))}`);
      if (a.kegsride.startsWith('scan:')) {
        const to = Number(a.kegsride.slice(5));
        const got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [to]);
        const log = await w.page.evaluate(() => window.effectsDev.kegsLog());
        writeFileSync(`${OUT}/kegsride-scan-${name}.json`, JSON.stringify({ window: name, seed, level: typeof a.level === 'string' ? a.level : null, end: got.end, ...log }));
        console.log(`effects still: ${name}: ${log.rings.length} rings and ${log.rolls.length} rolling kegs seen to tick ${log.tick} (${got.end})`);
        await w.context.close();
        continue;
      }
      const ticks = a.kegsride.split(',').map(Number).sort((x, y) => x - y);
      const facts = [];
      for (const t of ticks) {
        const got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [t]);
        if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${t} was not reached (${got.end})`); break; }
        const base = { window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, tick: got.tick, step: got.step, pxPerL: got.pxPerL, mode: by };
        const shoot = async (what, opts) => {
          const shot = await w.page.evaluate(([o]) => { const laid = window.effectsDev.kegsRide(o); const counts = window.effectsDev.show(1); return { laid, url: window.effectsDev.png(1), unpainted: counts.unpainted, knight: window.effectsDev.riderNow(), log: window.effectsDev.kegsLog() }; }, [opts]);
          const file = save(`kegsride-${name}-t${t}-${what}.png`, shot.url);
          facts.push({ ...base, file, what, laid: shot.laid, unpainted: shot.unpainted, knight: shot.knight, boss: shot.log.boss });
          console.log(`effects still: ${file}`);
        };
        await shoot('bare', null);
        await shoot('kegs', {});
        // a measuring still: each keg's own picture and nothing else of it (no shadow, no smoke, no flame, no blast)
        await shoot('alone', { alone: true });
        await w.page.evaluate(() => window.effectsDev.kegsRide(null));
      }
      writeFileSync(`${OUT}/kegsride-${name}.json`, JSON.stringify(facts));
      await w.context.close();
    }
  }
  // THE SLOWED MARK AND THE SPARK ON A BIG BODY, A SHEET'S STILLS, NOTHING OF THEM IN THE GAME (the lead's rulings of Dec 5, 2026, 6:39 AM and
  // 2:58 AM MT; dev.ts, bigNow, slowHere, sparkHere). --slowed scan:600,36000,30 says the ticks at which a living big body stands in the window
  // (and its act); --slowed 18300[,..] makes the stills of each tick on the big body nearest the knight: bare; the slowed mark as built, as paint
  // alone and at his heels; then ONE stand-in guarded hit (--sparkhit plain: a plain hit) as this main shows it and as on a big body.
  if (typeof a.slowed === 'string') {
    const save = (file, url) => { writeFileSync(`${OUT}/${file}`, Buffer.from(url.split(',')[1], 'base64')); return file; };
    if (a.slowed.startsWith('scan:')) {
      const [from, to, step] = a.slowed.slice(5).split(',').map(Number);
      const w = await open(names[0]);
      const found = [];
      let last = { end: 'reached', tick: from };
      for (let t = from; t <= to && last.end === 'reached'; t += step) {
        const got = await w.page.evaluate(([x]) => { const g = window.effectsDev.rideToTick(x); return { g, n: window.effectsDev.bigNow() }; }, [t]);
        last = got.g;
        if (got.n.big.length) found.push(got.n);
      }
      writeFileSync(`${OUT}/slowed-scan-${names[0]}.json`, JSON.stringify({ window: names[0], seed, level: typeof a.level === 'string' ? a.level : null, from, to: last.tick, step, end: last.end, found }));
      console.log(`effects still: ${names[0]}: ridden to ${last.tick} (${last.end}); a big body in the window at ${found.length} of the readings; first ${found.slice(0, 16).map((f) => `${f.tick}:${f.big[0].form}:${f.big[0].state || '-'}:${f.big[0].share}:${f.big[0].dL}`).join(' ')}`);
      await w.context.close();
    } else {
      const ticks = a.slowed.split(',').map(Number).sort((x, y) => x - y);
      const by = 'the dev page: the living big body nearest the knight shown as slowed in a copy of the state (dev.ts, slowHere) and one stand-in hit handed to the scene (sparkHere); not of a ride, nothing of it in the game';
      for (const name of names) {
        const w = await open(name);
        await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
        const facts = [];
        // --shaft 0.8 (a sheet's word): the game's painter's shaft for these stills (dev.ts, shaftAs); the game's file is not touched
        if (typeof a.shaft === 'string') console.log(`effects still: ${name}: the shots' shaft drawn at ${await w.page.evaluate(([v]) => window.effectsDev.shaftAs(v), [Number(a.shaft)])}`);
        for (const t of ticks) {
          const got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [t]);
          if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${t} was not reached (${got.end})`); break; }
          const now = await w.page.evaluate(() => window.effectsDev.bigNow());
          if (!now.big.length) { failed = true; console.error(`effects still: ${name}: tick ${t}: no living big body stands in the window`); continue; }
          const body = now.big[0];
          const base = { window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, tick: got.tick, step: got.step, pxPerL: got.pxPerL, mode: by, body, marksOfHis: now.marks };
          const shoot = async (what, more) => {
            const shot = await w.page.evaluate(() => { const counts = window.effectsDev.show(1); return { url: window.effectsDev.png(1), unpainted: counts.unpainted, shapes: window.effectsDev.shapesListed(), bodies: window.effectsDev.bodies(), knight: window.effectsDev.riderNow() }; });
            const file = save(`slowed-${name}-t${t}-${what}.png`, shot.url);
            facts.push({ ...base, file, what, ...more, unpainted: shot.unpainted, shapes: shot.shapes, seen: shot.bodies.find((b) => b.id === body.id) ?? null, knight: shot.knight });
            console.log(`effects still: ${file}  ${body.form} ${body.body} ${body.state || 'at rest'} ${body.share}`);
          };
          await w.page.evaluate(() => window.effectsDev.slowHere([]));
          await shoot('bare', {});
          // --noshots (with --bareonly): the same picture once more without an enemy's shot in flight (dev.ts, shotsHide), and what the scene listed of them (shotsListed): a sheet's script reads the drawn shot against it
          if (a.noshots) {
            const listed = await w.page.evaluate(() => window.effectsDev.shotsListed());
            facts[facts.length - 1].shots = listed;
            await w.page.evaluate(() => window.effectsDev.shotsHide(true));
            await shoot('noshots', {});
            await w.page.evaluate(() => window.effectsDev.shotsHide(false));
          }
          // --bareonly: the bare still alone, to find the floors (the sheet's script reads the floor round the body)
          if (a.bareonly) continue;
          for (const look of ['built', 'was', 'paint', 'heels', 'heelslit']) {
            await w.page.evaluate(([id, l]) => window.effectsDev.slowHere([id], l), [body.id, look]);
            await shoot(look, { look });
          }
          await w.page.evaluate(() => window.effectsDev.slowHere([]));
          const guarded = a.sparkhit !== 'plain';
          const laid = await w.page.evaluate(([id, g]) => window.effectsDev.sparkHere(id, g), [body.id, guarded]);
          // spark-scene: the item as this tree's scene made it, untouched, and what it said of the struck body (from T47: its form and its radius)
          for (const [what, as] of [['spark-bare', 'none'], ['spark-before', 'main'], ['spark-after', 'big'], ['spark-scene', 'scene']]) {
            await w.page.evaluate(([x]) => window.effectsDev.sparkAs(x), [as]);
            await shoot(what, { spark: laid, guarded });
            if (as === 'scene') facts[facts.length - 1].sceneSaid = await w.page.evaluate(() => window.effectsDev.sparkSeen());
          }
          await w.page.evaluate(() => window.effectsDev.sparkHere(0, false));
        }
        writeFileSync(`${OUT}/slowed-${name}.json`, JSON.stringify(facts));
        await w.context.close();
      }
    }
  } else
  // THE CROSSBOWMAN'S QUARREL IN FLIGHT AND HIS SIGHT'S GLINT, A SHEET'S STILLS, NOTHING OF THEM IN THE GAME (the lead's order of Dec 5, 2026,
  // 2:20 AM MT; dev.ts, quarrelsHere; dev/quarrel.ts). --points <release.json of the knight's painter> names the bow's front end and the sight.
  // --quarrel scan:600,18000,30 says the ticks at which a living regular Crossbowman stands in the window (and his act);
  // --quarrel 12600[,..] makes the stills of each tick: bare, the body cut, the glint over W3, the release along the row, up and down the picture,
  // the same flights as the game lays them today; --quarrel floor:600 lays flights that leave no bow over the floor round the knight (--level 5.1).
  if (typeof a.quarrel === 'string') {
    const src = JSON.parse(readFileSync(typeof a.points === 'string' ? a.points : at('assets-src/body-la1-brigand-crossbowman/release.json'), 'utf8'));
    const points = { release: { forward: src.release_forward_L, up: src.release_up_L }, sight: { forward: src.sight_forward_L, up: src.sight_up_L } };
    for (const v of [points.release.forward, points.release.up, points.sight.forward, points.sight.up]) if (!(typeof v === 'number')) throw new Error('effects still: --points names a file without the four lengths of the release and the sight');
    const by = 'the dev page: the living Crossbowman nearest the knight shown in an act of his Single Bolt and stand-in shots as the rules lay them at a release, in a copy of the state; the sheet\'s painter of dev/quarrel.ts; not of a ride, nothing of it in the game';
    const save = (file, url) => { writeFileSync(`${OUT}/${file}`, Buffer.from(url.split(',')[1], 'base64')); return file; };
    if (a.quarrel.startsWith('scan:')) {
      const [from, to, step] = a.quarrel.slice(5).split(',').map(Number);
      const w = await open(names[0]);
      const found = [];
      let last = { end: 'reached', tick: from };
      for (let t = from; t <= to && last.end === 'reached'; t += step) {
        const got = await w.page.evaluate(([x]) => { const g = window.effectsDev.rideToTick(x); return { g, n: window.effectsDev.bowmenNow() }; }, [t]);
        last = got.g;
        if (got.n.men.length) found.push(got.n);
      }
      writeFileSync(`${OUT}/quarrel-scan-${names[0]}.json`, JSON.stringify({ window: names[0], seed, replay: typeof a.replay === 'string' ? a.replay : null, from, to: last.tick, step, end: last.end, found }));
      console.log(`effects still: ${names[0]}: ridden to ${last.tick} (${last.end}); a Crossbowman in the window at ${found.length} of the readings; first ${found.slice(0, 12).map((f) => `${f.tick}:${f.men.length}:${f.men[0].state || '-'}:${f.men[0].dL}`).join(' ')}`);
      await w.context.close();
    } else {
      const floor = a.quarrel.startsWith('floor:');
      const ticks = (floor ? a.quarrel.slice(6) : a.quarrel).split(',').map(Number).sort((x, y) => x - y);
      const UP = -Math.PI / 2, DOWN = Math.PI / 2;
      for (const name of names) {
        const w = await open(name);
        await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
        const facts = [];
        for (const t of ticks) {
          const got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [t]);
          if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${t} was not reached (${got.end})`); break; }
          const base = { window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, replay: typeof a.replay === 'string' ? a.replay : null, rideAs: rideAs[name] ?? null, tick: got.tick, step: got.step, pxPerL: got.pxPerL, mode: by, points };
          // --quarrellook hugged|fitted|code|stout|stoutfitted|arrowed: how the two lines stand round the painted quarrel (dev/quarrel.ts, QuarrelLook; default fitted)
          const look = typeof a.quarrellook === 'string' ? a.quarrellook : 'fitted';
          const shoot = async (what, given) => {
            const opts = { look, ...given };
            const shot = await w.page.evaluate(([p, o]) => { const laid = window.effectsDev.quarrelsHere(p, o); const counts = window.effectsDev.show(1); return { laid, url: window.effectsDev.png(1), seen: window.effectsDev.quarrelsSeen(), unpainted: counts.unpainted, knight: window.effectsDev.riderNow() }; }, [points, opts]);
            const file = save(`quarrel-${name}-t${t}-${what}.png`, shot.url);
            facts.push({ ...base, file, what, opts, laid: shot.laid, seen: shot.seen, unpainted: shot.unpainted, knight: shot.knight });
            console.log(`effects still: ${file}  bowman ${shot.laid.bowman}, ${shot.laid.flights} flights, ${shot.seen.shots.length} shots and ${shot.seen.bodies.length} bowmen laid`);
            return shot;
          };
          if (floor) {
            // flights that leave no bow, settled, on a grid round the knight: along the row both ways, up and down the picture
            const ways = [0, Math.PI, UP, DOWN];
            const flights = [];
            let i = 0;
            // the grid's places as shares of the window's own half sides, so that every window holds all sixteen
            const halfW = w.width / got.pxPerL / 2, halfH = w.height / got.pxPerL / 2, far = (await w.page.evaluate(() => window.effectsDev.quarrelsHere(null))).settleL * 4;
            for (const fy of [-0.66, -0.22, 0.22, 0.66]) for (const fx of [-0.66, -0.22, 0.22, 0.66]) flights.push({ way: ways[(i++ + Math.floor((i - 1) / 4)) % ways.length], travelled: far, at: { dx: fx * halfW, dy: fy * halfH } });
            // --quarrelways 16 (with --shafts 0.7,0.75,0.8): THE FIT ON SIXTEEN WAYS (the lead's ruling of Dec 5, 2026, 9:29 AM MT): the grid's sixteen
            // flights each on its own way, a sixteenth of a turn apart, drawn by the GAME's painter, once for each shaft named (dev.ts, quarrelsHere, `shaft`)
            if (typeof a.quarrelways === 'string') {
              const n = Number(a.quarrelways);
              flights.forEach((f, j) => { f.way = (j % n) * 2 * Math.PI / n; });
              // --quarrelrfrom <a measured json holding "radiusL">: the flights' disk is that shot's (the Quarrelmaster's bolt of bolt-measured.json), typed nowhere
              const radius = typeof a.quarrelrfrom === 'string' ? Number(/"radiusL":\s*([0-9.]+)/.exec(readFileSync(a.quarrelrfrom, 'utf8'))[1]) : undefined;
              // --thrown <steps>: THE THROWN MISSILES IN MOTION (shots.ts, THROWN; the lead's fx141): for each body the page's facts name
              // (dev.ts, thrownFacts: the disk and the step of a tick read by name there) the grid's flights with that body's disk, at
              // <steps> ticks one after another, each flown one step of the rules farther than the tick before; at every tick three
              // stills: `none` (no shot laid: the twin), `before` (the game's painter with no word of whose missile: the quarrel) and
              // `after` (the same items handed over with the page's word `by`, quarrelsHere). Each flight stands on its own way.
              if (typeof a.thrown === 'string') {
                const steps = Number(a.thrown), thrown = await w.page.evaluate(() => window.effectsDev.thrownFacts());
                facts.push({ ...base, what: 'thrown-facts', thrown });
                // --thrownof <frame's name,...>: stills of those missiles alone (the facts name every one; a sheet reads its own)
                const of = typeof a.thrownof === 'string' ? a.thrownof.split(',') : null;
                for (const m of thrown) {
                  const tag = m.frame.split('/')[1];
                  if (of && !of.includes(tag)) continue;
                  for (let s = 0; s < steps; s++) {
                    const moved = flights.map((f) => ({ ...f, travelled: f.travelled + s * m.stepL, at: { dx: f.at.dx + Math.cos(f.way) * s * m.stepL, dy: f.at.dy + Math.sin(f.way) * s * m.stepL } }));
                    await shoot(`${tag}-s${s}-none`, { shots: 'none', glint: false, flights: moved, radius: m.rL });
                    await shoot(`${tag}-s${s}-before`, { shots: 'game', glint: false, flights: moved, radius: m.rL });
                    await shoot(`${tag}-s${s}-after`, { shots: 'game', glint: false, flights: moved, radius: m.rL, by: m.by });
                  }
                }
                continue;
              }
              await shoot('bare', { shots: 'none', glint: false, flights, radius });
              for (const shaft of String(a.shafts ?? '0').split(',').map(Number)) await shoot(`game-shaft-${shaft}`, { shots: 'game', glint: false, flights, shaft, radius });
              continue;
            }
            await shoot('bare', { shots: 'none', glint: false, flights });
            await shoot('flights', { shots: 'sheet', glint: false, flights });
            await shoot('game', { shots: 'game', glint: false, flights });
            // the other looks on the same floor and the same grid (the stout take's sheet sets them side by side)
            for (const other of ['fitted', 'code', 'arrowed', 'arrowedwide'].filter((l) => l !== look)) await shoot(`flights-${other}`, { look: other, shots: 'sheet', glint: false, flights });
            continue;
          }
          // the body's facing as the scene draws it, read back from the posed picture: the row's way is his facing's
          const strike = { state: 'strike', share: 0.15 };
          const first = await shoot('s1-bare', { shots: 'none', glint: false, pose: { ...strike, way: 0 } });
          const man = first.seen.bodies.find((b) => b.id === first.laid.bowman);
          if (!man) { failed = true; console.error(`effects still: ${name}: tick ${t}: no living regular Crossbowman stands in the window`); continue; }
          const row = man.facing > 0 ? 0 : Math.PI;
          await shoot('s1-nobody', { shots: 'none', glint: false, bodies: false, pose: { ...strike, way: row } });
          // the flights' lengths: the first step of the rules, then shares of the plan's settling length (read of the page, typed nowhere)
          // PICK of the sheet: the first step alone in its own still; in the still of the flights one moment while it settles and two settled, far enough apart that no tail lies over the missile behind it
          const lengths = [first.laid.stepL, ...[0.6, 4, 7.4].map((k) => first.laid.settleL * k)];
          for (const [what, way] of [['row', row], ['up', UP], ['down', DOWN]]) {
            // the bare still of the same pose: what the flights' stills are cut against
            await shoot(`s1-${what}-bare`, { shots: 'none', glint: false, pose: { ...strike, way }, flights: lengths.slice(1).map((l) => ({ way, travelled: l })) });
            await shoot(`s1-${what}`, { shots: 'sheet', glint: false, pose: { ...strike, way }, flights: lengths.slice(1).map((l) => ({ way, travelled: l })) });
            await shoot(`s1-${what}-first`, { shots: 'sheet', glint: false, pose: { ...strike, way }, flights: [{ way, travelled: lengths[0] }] });
            await shoot(`s1-${what}-game`, { shots: 'game', glint: false, pose: { ...strike, way }, flights: lengths.slice(1).map((l) => ({ way, travelled: l })) });
          }
          // the other looks of the lines, along the row alone: the sheet sets them beside the look of the stills above
          for (const other of ['fitted', 'code', 'arrowed', 'arrowedwide'].filter((l) => l !== look)) {
            await shoot(`s1-row-first-${other}`, { look: other, shots: 'sheet', glint: false, pose: { ...strike, way: row }, flights: [{ way: row, travelled: lengths[0] }] });
            await shoot(`s1-row-${other}`, { look: other, shots: 'sheet', glint: false, pose: { ...strike, way: row }, flights: lengths.slice(1).map((l) => ({ way: row, travelled: l })) });
          }
          for (const sh of [0.5, 0.75, 0.85, 0.97]) {
            await shoot(`tell-s${Math.round(sh * 100)}-noglint`, { shots: 'none', glint: false, pose: { state: 'tell', share: sh, way: row } });
            await shoot(`tell-s${Math.round(sh * 100)}`, { shots: 'none', glint: true, pose: { state: 'tell', share: sh, way: row } });
          }
          await w.page.evaluate(() => window.effectsDev.quarrelsHere(null));
        }
        writeFileSync(`${OUT}/quarrel-${name}.json`, JSON.stringify(facts, null, 1));
        if (w.errors.length) { failed = true; console.error(`effects still: errors of the page at ${name}: ${w.errors.join(' | ')}`); }
        await w.context.close();
      }
    }
  }
  // --bolt <tick>: A STAND-IN BOLT OF SEVERAL PIECES in flight, drawn by the game's own painter of the kind shot (dev.ts, quarrelsHere, `bolt`;
  // nothing of the game: the scene's row and the contract's word `boltPath` are on no main yet). --boltat dx,dy (the mouth, L from the knight),
  // --boltways a,b,c (radians) and --boltlongs l,m,n (L): the line, the page's own; --boltflown f,g,h: a still set for each length flown.
  // The stills of each: `after` (the list handed: the tail along the line), `before` (no list: the tail as before the build), `bare` (the marks
  // of the pieces not yet reached, no shot), `none` (neither), `over` and `overBare` (as `after` and `bare` with the mark of the piece the head
  // is on as well): <out>/bolt-<window>-f<flown>-<what>.png and <out>/bolt-<window>.json
  if (typeof a.bolt === 'string') {
    const nums = (v, d) => String(typeof v === 'string' ? v : d).split(',').map(Number);
    const mouth = nums(a.boltat, '-3.6,0.9'), ways = nums(a.boltways, '-0.12,0.5,-1.3'), longs = nums(a.boltlongs, '3,2.2,2.4'), flowns = nums(a.boltflown, '3.4');
    const points = { release: { forward: 0, up: 0 }, sight: { forward: 0, up: 0 } };
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      const got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [Number(a.bolt)]);
      if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${a.bolt} was not reached (${got.end})`); await w.context.close(); continue; }
      const facts = [];
      // --boltfilm from,to: one picture a tick of the rules of `after` and of `before`, the head flown from `from` L to `to` L along the line at the
      // step of the page's stand-in flights (the Skirmisher's bolt, by name; the speed of a bolt of several pieces is on no main yet):
      // <out>/boltfilm-<window>-<after|before>-<0000>.png and <out>/boltfilm-<window>.json
      if (typeof a.boltfilm === 'string') {
        const [from, to] = nums(a.boltfilm, '2,6');
        const film = { window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, tick: got.tick, pxPerL: got.pxPerL, from, to, stepL: 0, bolt: null, pictures: [] };
        for (let n = 0; ; n++) {
          const flown = from + n * film.stepL;
          if (n > 0 && (flown > to || !(film.stepL > 0))) break;
          for (const [what, list] of [['after', true], ['before', false]]) {
            const opts = { shots: 'game', glint: false, bolt: { at: { dx: mouth[0], dy: mouth[1] }, ways, longs, flown, list, tell: true } };
            const shot = await w.page.evaluate(([p, o]) => { const laid = window.effectsDev.quarrelsHere(p, o); window.effectsDev.show(1); return { laid, url: window.effectsDev.png(1) }; }, [points, opts]);
            film.stepL = shot.laid.stepL; if (!film.bolt) film.bolt = shot.laid.bolt;
            const file = `${OUT}/boltfilm-${name}-${what}-${String(n).padStart(4, '0')}.png`;
            film.pictures.push({ n, flown, what, file, sha256: save(file, shot.url) });
          }
        }
        await w.page.evaluate(() => window.effectsDev.quarrelsHere(null));
        writeFileSync(`${OUT}/boltfilm-${name}.json`, JSON.stringify(film, null, 1));
        console.log(`effects still: ${film.pictures.length} pictures of the bolt's film, ${film.stepL} L a tick, ${from} to ${to} L flown`);
        if (w.errors.length) { failed = true; console.error(`effects still: errors of the page at ${name}: ${w.errors.join(' | ')}`); }
        await w.context.close();
        continue;
      }
      for (const flown of flowns) {
        for (const [what, given] of [['after', { shots: 'game', list: true, tell: true }], ['before', { shots: 'game', list: false, tell: true }], ['bare', { shots: 'none', list: true, tell: true }], ['none', { shots: 'none', list: true, tell: false }], ['over', { shots: 'game', list: true, tell: 'all' }], ['overBare', { shots: 'none', list: true, tell: 'all' }]]) {
          const opts = { shots: given.shots, glint: false, bolt: { at: { dx: mouth[0], dy: mouth[1] }, ways, longs, flown, list: given.list, tell: given.tell } };
          const shot = await w.page.evaluate(([p, o]) => { const laid = window.effectsDev.quarrelsHere(p, o); const counts = window.effectsDev.show(1); return { laid, url: window.effectsDev.png(1), seen: window.effectsDev.quarrelsSeen(), unpainted: counts.unpainted, knight: window.effectsDev.riderNow() }; }, [points, opts]);
          const file = `${OUT}/bolt-${name}-f${flown}-${what}.png`;
          const sha256 = save(file, shot.url);
          facts.push({ window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, tick: got.tick, pxPerL: got.pxPerL, file, sha256, what, flown, bolt: shot.laid.bolt, shots: shot.seen.shots, unpainted: shot.unpainted, knight: shot.knight });
          console.log(`effects still: ${file}  ${shot.seen.shots.length} shots laid by the page's hand`);
        }
      }
      await w.page.evaluate(() => window.effectsDev.quarrelsHere(null));
      writeFileSync(`${OUT}/bolt-${name}.json`, JSON.stringify(facts, null, 1));
      if (w.errors.length) { failed = true; console.error(`effects still: errors of the page at ${name}: ${w.errors.join(' | ')}`); }
      await w.context.close();
    }
  }
  // --muster 300 --musterway 1.3 --mustergap 1.2 --mustershares 0.3,0.62 [--mustershows none,mark,today,A,B,C,Bg]: THE MUSTER LINE'S ROW, a sheet's
  // stand-in (dev.ts, musterHere; dev/muster.ts): rides to that tick and lays the row's two sides at each share of its march, shown each way:
  // `none` (no row), `mark` (the two printed marks alone), `today` (the plain live capsule the scene lists today), `A`, `B`, `C` (a trial's band on the capsule's own ground), `Ag`, `Bg`, `Cg` (grown by the marks' outset):
  // <out>/muster-<window>-s<share>-<show>.png and <out>/muster-<window>.json
  if (typeof a.muster === 'string') {
    const nums = (v, d) => String(typeof v === 'string' ? v : d).split(',').map(Number);
    const way = Number(typeof a.musterway === 'string' ? a.musterway : '1.3'), gap = Number(typeof a.mustergap === 'string' ? a.mustergap : '1.2');
    const shares = nums(a.mustershares, '0.3,0.62'), shows = String(typeof a.mustershows === 'string' ? a.mustershows : 'none,mark,today,A,B,C,Bg').split(',');
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      const got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [Number(a.muster)]);
      if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${a.muster} was not reached (${got.end})`); await w.context.close(); continue; }
      const facts = [];
      for (const share of shares) {
        for (const show of shows) {
          const shot = await w.page.evaluate(([o]) => { const laid = window.effectsDev.musterHere(o); const counts = window.effectsDev.show(1); return { laid, url: window.effectsDev.png(1), unpainted: counts.unpainted, knight: window.effectsDev.riderNow() }; }, [show === 'none' ? null : { way, gap, share, show }]);
          const file = `${OUT}/muster-${name}-s${share}-${show}.png`;
          const sha256 = save(file, shot.url);
          facts.push({ window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, tick: got.tick, pxPerL: got.pxPerL, file, sha256, show, share, muster: shot.laid, unpainted: shot.unpainted, knight: shot.knight });
          console.log(`effects still: ${file}`);
        }
      }
      await w.page.evaluate(() => window.effectsDev.musterHere(null));
      writeFileSync(`${OUT}/muster-${name}.json`, JSON.stringify(facts, null, 1));
      if (w.errors.length) { failed = true; console.error(`effects still: errors of the page at ${name}: ${w.errors.join(' | ')}`); }
      await w.context.close();
    }
  }
  // --rallies 43500: rides to that tick and says the War Banner's outlines the ride laid (dev.ts, ralliesSeen): <out>/rallies-<window>.json
  if (typeof a.rallies === 'string') {
    for (const name of names) {
      const w = await open(name);
      const got = await w.page.evaluate(([t]) => window.effectsDev.rideToTick(t), [Number(a.rallies)]);
      const seen = await w.page.evaluate(() => window.effectsDev.ralliesSeen());
      writeFileSync(`${OUT}/rallies-${name}.json`, JSON.stringify({ window: name, seed, replay: typeof a.replay === 'string' ? a.replay : null, rodeTo: got.tick, end: got.end, ...seen }, null, 1));
      console.log(`effects still: ${name}: rallies: rode to tick ${got.tick} (${got.end}); ${seen.rallies.length} outlines of the Banner, ${seen.rallies.filter((r) => r.inView).length} in view; the most linked bodies at once ${seen.most.n} at tick ${seen.most.tick}; the most bearers ${seen.most.bearersMost} at tick ${seen.most.bearersAt}`);
      await w.context.close();
    }
  }
  // --ridden 5210,5222,5240 [--skin circle|octagon]: THE BANNER'S OUTLINE AS THE RIDE LAYS IT (a real War Banner's own hazard), at the end of each tick:
  // not painted at all (<...>-bare.png), as the game paints it today (<...>-built.png: the marks' plain neutral cue) and by the game's painter of ../banner.ts through the stand-in of
  // R129's seam (<...>-game.png; dev.ts, ralliesAs). <out>/ridden-<window>.json says each outline standing at each tick (dev.ts, ralliesNow).
  if (typeof a.ridden === 'string') {
    const ticks = a.ridden.split(',').map(Number).sort((x, y) => x - y);
    const skin = a.skin === 'octagon' ? 'octagon' : 'circle';
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      const facts = [];
      for (const t of ticks) {
        const got = await w.page.evaluate(([at]) => window.effectsDev.rideToTick(at), [t]);
        if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${t} was not reached (${got.end})`); break; }
        const shot = await w.page.evaluate(([sk]) => { window.effectsDev.ralliesAs('none', sk); window.effectsDev.show(1); const bare = window.effectsDev.png(1); window.effectsDev.ralliesAs('built', sk); window.effectsDev.show(1); const built = window.effectsDev.png(1); window.effectsDev.ralliesAs('game', sk); const counts = window.effectsDev.show(1); return { bare, built, game: window.effectsDev.png(1), now: window.effectsDev.ralliesNow(), listed: window.effectsDev.listed('warning'), unpainted: counts.unpainted, knight: window.effectsDev.riderNow() }; }, [skin]);
        writeFileSync(`${OUT}/ridden-${name}-t${t}-bare.png`, Buffer.from(shot.bare.split(',')[1], 'base64'));
        writeFileSync(`${OUT}/ridden-${name}-t${t}-built.png`, Buffer.from(shot.built.split(',')[1], 'base64'));
        writeFileSync(`${OUT}/ridden-${name}-t${t}-game.png`, Buffer.from(shot.game.split(',')[1], 'base64'));
        facts.push({ window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, replay: typeof a.replay === 'string' ? a.replay : null, rideAs: rideAs[name] ?? null, tick: got.tick, step: got.step, pxPerL: got.pxPerL, share: 1, skin, files: [`ridden-${name}-t${t}-bare.png`, `ridden-${name}-t${t}-built.png`, `ridden-${name}-t${t}-game.png`], outlines: shot.now, warningsListed: shot.listed, unpainted: shot.unpainted, knight: shot.knight });
        console.log(`effects still: ridden-${name}-t${t}: ${shot.now.length} outlines of the Banner standing${shot.now.map((o) => ` | id ${o.id} ${o.attack} by ${o.body} ${o.phase} share ${o.share} r ${o.rPx} px about ${o.px},${o.py}`).join('')}`);
      }
      writeFileSync(`${OUT}/ridden-${name}.json`, JSON.stringify(facts, null, 1));
      await w.context.close();
    }
  }
  // --clip 3803,120 (with --level): THE UNFOLDING IN MOTION, for a clip made by script (the lead's ruling of Dec 5, 2026, 12:24 AM MT): at the end of
  // each of `count` ticks from `first`, one ride a window, the picture with the ride's Banner outlines by the game's painter (<...>-game.png) and
  // by the same painter with the ends never lifted (<...>-flat.png; dev.ts, ralliesAs 'flat'). From the ruling of Dec 5, 2026, 2:05 AM MT (flat) the game's painter lifts no end: the <...>-game.png side is laid by the look that lost (ralliesAs 'lifted'; banner.ts, AURA_LIFTED). <out>/clip-<window>.json says each outline at each tick.
  if (typeof a.clip === 'string') {
    const [first, count] = a.clip.split(',').map(Number);
    const skin = a.skin === 'octagon' ? 'octagon' : 'circle';
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      const facts = [];
      for (let t = first; t < first + count; t++) {
        const got = await w.page.evaluate(([at]) => window.effectsDev.rideToTick(at), [t]);
        if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${t} was not reached (${got.end})`); break; }
        const shot = await w.page.evaluate(([sk]) => { const d = window.effectsDev; d.ralliesAs('lifted', sk); const game = d.png(1); d.ralliesAs('flat', sk); const flat = d.png(1); d.ralliesAs('built', sk); return { game, flat, now: d.ralliesNow() }; }, [skin]);
        writeFileSync(`${OUT}/clip-${name}-t${t}-game.png`, Buffer.from(shot.game.split(',')[1], 'base64'));
        writeFileSync(`${OUT}/clip-${name}-t${t}-flat.png`, Buffer.from(shot.flat.split(',')[1], 'base64'));
        facts.push({ window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, tick: got.tick, step: got.step, pxPerL: got.pxPerL, outlines: shot.now });
      }
      writeFileSync(`${OUT}/clip-${name}.json`, JSON.stringify(facts, null, 1));
      console.log(`effects still: clip-${name}: ${facts.length} ticks from ${first}`);
      await w.context.close();
    }
  }
  // --four 6420: the four pictures of the measure at that tick (white and black floor, with the ground shapes and
  // without), the level as it is played, and the measure itself, by window: <out>/four-<window>-t<tick>-<which>.png
  if (typeof a.four === 'string') {
    const at = Number(a.four);
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      const got = await w.page.evaluate(([t]) => window.effectsDev.rideToTick(t), [at]);
      if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${at} was not reached (${got.end})`); await w.context.close(); continue; }
      const sum = await w.page.evaluate(() => window.effectsDev.groundSum());
      const urls = await w.page.evaluate(() => { const four = window.effectsDev.groundFour(); window.effectsDev.show(0); return [...four, window.effectsDev.png(0)]; });
      const which = ['white-with', 'black-with', 'white-without', 'black-without', 'level'];
      urls.forEach((u, i) => writeFileSync(`${OUT}/four-${name}-t${at}-${which[i]}.png`, Buffer.from(u.split(',')[1], 'base64')));
      writeFileSync(`${OUT}/four-${name}-t${at}.json`, JSON.stringify({ window: name, width: w.width, height: w.height, seed, replay: typeof a.replay === 'string' ? a.replay : null, ...sum, bodies: got.enemies }, null, 1));
      console.log(`effects still: ${name}: four: tick ${sum.tick}: ${sum.mean.toFixed(3)} by the mean of the channels at pixel ${sum.meanAt.join(',')} (the strongest channel ${sum.most.toFixed(3)} at ${sum.mostAt.join(',')}), the cap ${sum.cap}, ${sum.over} of ${sum.floor} floor pixels over the cap, listed ${JSON.stringify(sum.listed)}, the knight at ${sum.rider.join(',')}, ${sum.pxPerL.toFixed(2)} px a L`);
      await w.context.close();
    }
  }
  // --tellfilm 240 --tellfrom 900 --tellway rim|half|whole|rimTrial|none [--tellmark circle,<dxL>,<dyL>,<tick>] (with --starter pyre_nova --meet 900): THE TELL AND THEN
  // THE STRIKE, A FILM'S PICTURES, NOTHING OF IT IN THE GAME (the lead's order of Dec 6, 2026, 6:38 PM MT; dev.ts, tellAhead, withTellAhead, markStand): a ride with
  // the Pyre Nova from the start; while the RULES wind a ring of it up the page shows the tell's round the way named, then the rules' own ring is painted by the
  // game's painter of the Pyre Nova; from the tick named every STEP of the scene is one picture, <out>/tellfilm-<window>-<way>/NNNN.png, and
  // <out>/tellfilm-<window>-<way>.json says each picture's tick and step, the twins shown and the ring's shapes the rules list. --tellmark: on the tick named a
  // stand-in danger mark (a copy of the ride's last of that shape) begins its tell so far from the knight's place of that tick, and stands there to its end.
  // --tellscan 900,2400: no picture: rides so far and says, tick by tick, the wind-ups, the ring's shapes, the bodies within the round and the marks seen.
  if (typeof a.tellfilm === 'string' || typeof a.tellscan === 'string') {
    const way = typeof a.tellway === 'string' ? a.tellway : 'rim';
    const scan = typeof a.tellscan === 'string' ? a.tellscan.split(',').map(Number) : null;
    const from = scan ? scan[0] : typeof a.tellfrom === 'string' ? Number(a.tellfrom) : 900;
    const frames = scan ? 0 : Number(a.tellfilm);
    const mark = typeof a.tellmark === 'string' ? a.tellmark.split(',') : null;
    // --tellstep 200: the scan says every so many ticks alone (to find when the ride's enemies first lay a danger mark); --tellmarkfrom <a scan's json>: the
    // film's stand-in mark is a copy of the mark that scan of the SAME ride saw (its tick is said), where the film begins before the ride's enemies lay one
    const scanStep = typeof a.tellstep === 'string' ? Number(a.tellstep) : 1;
    // --tellalpha 1 (the film's own): each picture at the END of its tick, the share 1, where the knight and a shape about him are at one place as in the game's own
    // draw (dev.ts, standsNow: at the share 0 the scene lays the knight at his last place, one tick's ride from a shape about him, in a still alone)
    const tellAlpha = typeof a.tellalpha === 'string' ? Number(a.tellalpha) : 1;
    const given = typeof a.tellmarkfrom === 'string' ? JSON.parse(readFileSync(at(a.tellmarkfrom), 'utf8')).copies ?? [] : [];
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      // --tellway none: no twin of the round at all (the bare twin a count reads the round's light against; the mark, if one is named, stands alone)
      await w.page.evaluate(([x]) => window.effectsDev.tellAhead(x), [way === 'none' ? null : way]);
      let got = await w.page.evaluate(([t]) => window.effectsDev.rideToTick(t), [from]);
      if (scan) {
        const said = [];
        for (let t = from + scanStep; t <= scan[1] && got.end === 'reached'; t += scanStep) {
          got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [t]);
          const now = await w.page.evaluate(() => { const d = window.effectsDev; d.show(0); const b = d.blowNow('pyre_nova', 3); return { shapes: b.shapes, near: b.near, bodies: b.bodies, rider: d.riderNow(), twins: d.tellAhead('rim').shown.length }; });
          if (now.shapes.length || said.length === 0 || said[said.length - 1].twins !== now.twins) said.push({ tick: got.tick, step: got.step, ...now });
        }
        const marks = await w.page.evaluate(() => window.effectsDev.marksSeen());
        const copies = await w.page.evaluate(() => window.effectsDev.markCopies());
        const shown = await w.page.evaluate(() => window.effectsDev.tellAhead(null).shown);
        writeFileSync(at(`${OUT}/tellscan-${name}.json`), JSON.stringify({ window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, from, to: scan[1], end: got.end, pxPerL: got.pxPerL, marks, copies, shown, ticks: said }, null, 1) + '\n');
        console.log(`effects still: ${OUT}/tellscan-${name}.json: ${said.length} ticks said, ${shown.length} twins shown, marks seen: ${marks.map((m) => m.kind).join(', ') || 'none'}`);
        await w.context.close();
        continue;
      }
      const dir = `${OUT}/tellfilm-${name}-${way}`;
      for (const c of given) await w.page.evaluate(([k, h, n]) => window.effectsDev.markGive(k, h, n), [c.kind, c.hazard, c.seen]);
      rmSync(at(dir), { recursive: true, force: true });
      mkdirSync(at(dir), { recursive: true });
      const said = [];
      let laidMark = null;
      for (let i = 0; i < frames && got.end === 'reached'; i++) {
        got = await w.page.evaluate(() => window.effectsDev.rideOn(1));
        if (mark && !laidMark && got.tick >= Number(mark[3])) laidMark = { ...(await w.page.evaluate(([k, x, y]) => window.effectsDev.markStand(k, x, y), [mark[0], Number(mark[1]), Number(mark[2])])), laidAtTick: got.tick, frame: i };
        const shot = await w.page.evaluate(([al]) => { const d = window.effectsDev; const url = d.png(al); const b = d.blowNow('pyre_nova', 3); return { url, shapes: b.shapes, near: b.near, rider: d.riderNow(), drawn: d.blowsDrawn(['pyre_nova']) }; }, [tellAlpha]);
        writeFileSync(at(`${dir}/${String(i).padStart(4, '0')}.png`), pngBytes(shot.url));
        // `drawn`: the knight's point and the look's items as points of THIS picture (the scene's own camera and shake; dev.ts, blowsDrawn): what a script reads the drawn paint against
        said.push({ frame: i, tick: got.tick, step: got.step, shapes: shot.shapes, near: shot.near, rider: shot.rider, drawn: shot.drawn });
      }
      if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: the film's ride ended (${got.end})`); }
      const shown = await w.page.evaluate(() => window.effectsDev.tellAhead(null).shown);
      writeFileSync(at(`${dir}.json`), JSON.stringify({ window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, rideAs: rideAs[name] ?? null, way, alpha: tellAlpha, by: 'a ride of the page with the Pyre Nova: the rules\' own rings and hits; the tell\'s round is the page\'s twin over the rules\' own wind-up ticks (dev.ts, withTellAhead), the mark a stand-in that hurts nobody (dev.ts, markStand)', from, frames: said.length, perSecond: got.hz ?? null, pxPerL: got.pxPerL, mark: laidMark, markFrom: given.map((c) => ({ kind: c.kind, seenAtTick: c.seen, attack: c.hazard.attack })), twins: shown, pictures: said }, null, 1) + '\n');
      console.log(`effects still: ${dir}: ${said.length} pictures, one a step, from tick ${from}; ${shown.length} twins shown${laidMark ? `; the mark laid at tick ${laidMark.laidAtTick}` : ''}`);
      await w.context.close();
    }
  }
  // --reach greatsword --starter greatsword --reachfrom 900 --reachages 1,4,8,11 [--reachnear 2.5 --reachcrowd 6] [--reachstate today|ground|none] [--reachalpha 0]:
  // WHERE A WEAPON OF HIS STRIKES (the lead's order of Dec 6, 2026, 9:28 AM MT), A BLOW OF A REAL RIDE: the page's own rider with that weapon from the start; from
  // the tick named the ride goes on a tick at a time until the RULES list a shape of the weapon they did not list the tick before (a blow begins) while --reachcrowd bodies
  // or more stood in it the tick before and --reachleft or more still live in it (dev.ts, blowNow: aimed, ahead; a flying shape's lane is carried on to --reachnear L) and no older shape of the weapon is listed (--reachphase tell: and the new shape is of that phase); the picture is then drawn at each of --reachages STEPS of the rules (dev.ts, rideOn: a step is a tick of the world but while a hand of cards holds the world still, when the scene's own clock runs the show on; the json says how many of the steps the world stood)
  // after it, as <out>/reach-<window>-<look>-<state>-a<age>.png. The blow is found by the state alone, so every state of the sheet finds the same one (the
  // sheet's script checks the tick). `today`: the game's painters. `none`: a painter that lays nothing for the weapon's shapes (the bare twin a sheet's script reads
  // the paint against). `ground`: the page's stand-in for the scene's ordered row of the Greatsword's reach (dev.ts, reach: a twin of the sector listed on the ground under the marks, handed to the game's own painter of the fill); the Lance's band needs none. The states of the first sheet's trial code (`trial`, `thin`, `over`, `strong`; assets-src/fx-greatsword/reach-trial.patch) are refused: this tree holds the build.
  // Every state draws at the same ticks the same number of times, so the scene's shake is the same in all of them. <out>/reach-<window>-<look>-<state>.json says each.
  if (typeof a.reach === 'string') {
    const look = a.reach;
    const ages = (typeof a.reachages === 'string' ? a.reachages : '1,4,8').split(',').map(Number).sort((x, y) => x - y);
    const nearL = typeof a.reachnear === 'string' ? Number(a.reachnear) : 2.5;
    const crowd = typeof a.reachcrowd === 'string' ? Number(a.reachcrowd) : 6;
    const state = typeof a.reachstate === 'string' ? a.reachstate : 'today';
    const alpha = typeof a.reachalpha === 'string' ? Number(a.reachalpha) : 0;
    const phase = typeof a.reachphase === 'string' ? a.reachphase : '';
    const left = typeof a.reachleft === 'string' ? Number(a.reachleft) : 0;
    const from = typeof a.reachfrom === 'string' ? Number(a.reachfrom) : 600;
    const within = typeof a.reachwithin === 'string' ? Number(a.reachwithin) : 3600;
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      const has = await w.page.evaluate(() => typeof window.effectsDev.reach === 'function');
      if ((state !== 'today' && state !== 'none' && state !== 'ground') || !has) { failed = true; console.error(`effects still: ${name}: the state "${state}" is not of this tree (today, ground, none)`); await w.context.close(); continue; }
      const switches = has ? await w.page.evaluate(([m]) => window.effectsDev.reach(m), [state === 'none' ? 'today' : state]) : null;
      // --reachway stronger:0.5 | line (a sheet's word, dev.ts reachWay; nothing of the game): the pictures are named <state>-<way>[-<strength>] in the place of <state>
      const wayAsked = typeof a.reachway === 'string' ? a.reachway : 'built';
      const [wayName, wayNum] = wayAsked.split(':');
      const way = await w.page.evaluate(([n, x]) => window.effectsDev.reachWay(n, x), [wayName, wayNum === undefined ? undefined : Number(wayNum)]);
      const stateAs = (wayName === 'built' ? state : `${state}-${wayAsked.replace(':', '-')}`) + (typeof a.flashing === 'string' ? `-flashing-${a.flashing}` : '');
      if (state === 'none') await w.page.evaluate(([l]) => window.effectsDev.blowHidden(l), [look]);
      // --flashing reduced|off: the word of the player's flashing handed to the scene (dev.ts, sceneMotion), as in --keys; the pictures are named <state>-flashing-<word>
      const reachFlashing = typeof a.flashing === 'string' ? a.flashing : null;
      if (reachFlashing) await w.page.evaluate(([f]) => window.effectsDev.sceneMotion(false, f), [reachFlashing]);
      let got = await w.page.evaluate(([t]) => window.effectsDev.rideToTick(t), [from]);
      // --reachfilm 300: no blow is looked for; from the tick named the ride goes on that many STEPS and every step is one picture, as
      // <out>/reachfilm-<window>-<look>-<state>/NNNN.png (the caller sets them to a film at the rules' ticks a second; no film is committed).
      // <out>/reachfilm-<window>-<look>-<state>.json says each picture's tick and step and the weapon's shapes the rules list at it.
      if (typeof a.reachfilm === 'string') {
        const frames = Number(a.reachfilm);
        const dir = `${OUT}/reachfilm-${name}-${look}-${stateAs}`;
        rmSync(at(dir), { recursive: true, force: true });
        mkdirSync(at(dir), { recursive: true });
        const said = [];
        for (let i = 0; i < frames && got.end === 'reached'; i++) {
          got = await w.page.evaluate(() => window.effectsDev.rideOn(1));
          const shot = await w.page.evaluate(([al, l, n]) => { const d = window.effectsDev; const url = d.png(al); const b = d.blowNow(l, n); return { url, shapes: b.shapes, drawn: d.blowsDrawn([l]), rider: d.riderNow(), bodies: d.bodies() }; }, [alpha, look, nearL]);
          writeFileSync(at(`${dir}/${String(i).padStart(4, '0')}.png`), pngBytes(shot.url));
          // each picture says, as a still does: the weapon's shapes as drawn, the knight's place and the bodies' (for a measure about a body, picture by picture)
          said.push({ frame: i, tick: got.tick, step: got.step, shapes: shot.shapes, drawn: shot.drawn, rider: shot.rider, bodies: shot.bodies });
        }
        if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: the film's ride ended (${got.end})`); }
        writeFileSync(at(`${dir}.json`), JSON.stringify({ window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, rideAs: rideAs[name] ?? null, look, state, way, switches, from, frames: said.length, perSecond: got.hz ?? null, pxPerL: got.pxPerL, pictures: said }, null, 1) + '\n');
        console.log(`effects still: ${dir}: ${said.length} pictures, one a step, from tick ${from}`);
        await w.context.close();
        continue;
      }
      let before = new Set((await w.page.evaluate(([l, n]) => window.effectsDev.blowNow(l, n), [look, nearL])).ids);
      let begun = null, begunStep = 0;
      const passed = [];
      for (let t = from + 1; t <= from + within && got.end === 'reached'; t++) {
        got = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [t]);
        const now = await w.page.evaluate(([l, n]) => window.effectsDev.blowNow(l, n), [look, nearL]);
        const fresh = now.ids.filter((id) => !before.has(id));
        if (fresh.length && fresh.length === now.ids.length && (!phase || now.shapes.every((x) => x.phase === phase))) {
          // --reachbody powder_badger: and a living body whose name holds that word stands in the blow (dev.ts, blowNow, named); --reachbodyoff 0.3: no further off the sector's middle than that, in radians
          if (now.aimed >= crowd && now.ahead >= left && (typeof a.reachbody !== 'string' || (now.named ?? []).some((n, i) => n.includes(a.reachbody) && (typeof a.reachbodyoff !== 'string' || (now.namedOff ?? [])[i] <= Number(a.reachbodyoff))))) { begun = now; begunStep = got.step; break; }
          passed.push(typeof a.reachbody === 'string' ? [now.tick, now.aimed, now.ahead, now.near, ...(now.namedOff ?? []).filter((_, i) => now.named[i].includes(a.reachbody)).map((x) => Math.round(x * 100) / 100)] : [now.tick, now.aimed, now.ahead, now.near]);
        }
        before = new Set(now.ids);
      }
      if (!begun) { failed = true; console.error(`effects still: ${name}: no blow of ${look} began aimed at ${crowd} bodies within ${nearL} L from tick ${from} in ${within} ticks (${got.end}); blows passed [tick, bodies of the tick before in it, living bodies in it, bodies near]: ${JSON.stringify(passed.slice(-400))}`); await w.context.close(); continue; }
      const said = [];
      for (const age of ages) {
        got = await w.page.evaluate(([x]) => window.effectsDev.rideOn(x), [begunStep + age - got.step]);
        const shot = await w.page.evaluate(([al, l, n]) => { const d = window.effectsDev; const url = d.png(al); return { url, drawn: d.blowsDrawn([l, 'pyre_nova']), rules: d.blowNow(l, n), rider: d.riderNow(), bodies: d.bodies() }; }, [alpha, look, nearL]);
        const file = `${OUT}/reach-${name}-${look}-${stateAs}-a${age}.png`;
        const bytes = pngBytes(shot.url);
        writeFileSync(at(file), bytes);
        said.push({ file, sha256: createHash('sha256').update(bytes).digest('hex'), age, tick: got.tick, step: got.step, stood: begunStep + age - got.step === 0 ? age - (got.tick - begun.tick) : null, drawn: shot.drawn, rules: shot.rules, rider: shot.rider, bodies: shot.bodies });
        console.log(`effects still: ${file}  ${w.width}x${w.height}  tick ${got.tick}  step ${got.step}, ${age - (got.tick - begun.tick)} of the ${age} steps since the blow the world stood  (the blow began at ${begun.tick} aimed at ${begun.aimed} bodies of the tick before, ${begun.ahead} of the living in it, ${begun.near} within ${nearL} L)`);
      }
      writeFileSync(at(`${OUT}/reach-${name}-${look}-${stateAs}.json`), JSON.stringify({ window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, rideAs: rideAs[name] ?? null, look, state, way, switches, alpha, by: 'a blow of the ride itself: the rules\' own shapes, nothing laid by the page but, in the state ground, the twin of the Greatsword\'s sector on the ground under the marks (dev.ts, withReachTwins: the stand-in for the scene\'s row)', from, nearL, crowd, began: begun, passed, pxPerL: got.pxPerL, stills: said }, null, 1) + '\n');
      await w.context.close();
    }
  }
  // --keys 2250:frost1,2400:frost2,2550:pulse --after 2,5: THE BUILT KEYS IN THE BUILT GAME, one ride a window: at each tick named the page shows the scene
  // the shape named (dev.ts: pulseHere for `pulse`, flashHere for every other word) and the picture is drawn at each of --after ticks later, as
  // <out>/keys-<window>-t<tick>-<what>-a<after>.png. --bare: the same ride and the same pictures with NOTHING laid (<...>-bare.png): the still a
  // sheet's script sets beside the first to prove that they differ and to measure where the paint lies on the DRAWN picture. <out>/keys-<window>[-bare].json says each.
  if (typeof a.keys === 'string') {
    // A lay may name its own moments: 38250:frost3@1+3+5 (the ticks after it shown); else --after stands for it.
    const lays = a.keys.split(',').map((x) => { const [t, w] = x.split(':'); const [what, own] = w.split('@'); return { tick: Number(t), what, after: own ? own.split('+').map(Number).sort((p, q) => p - q) : null }; }).sort((x, y) => x.tick - y.tick);
    const after = (typeof a.after === 'string' ? a.after : '2,5').split(',').map(Number).sort((x, y) => x - y);
    const bare = a.bare === true || a.bare === 'true';
    // --keeplooks fireball,comet_flail: the shapes of those looks too are written beside each still as the scene lists them (shapesListed: the look, the size in L, the
    // place in the picture's own px): a strip of a weapon the RIDE ITSELF fires (--starter), with nothing laid by the page (--bare and any key word), reads its circle from them
    const keepLooks = typeof a.keeplooks === 'string' ? a.keeplooks.split(',') : [];
    // --keepshots: the missiles in flight too are written beside each still as the scene lists them (dev.ts, shotsListed: the ground place of each head in the picture's
    // own px, its radius in L, its way, the way flown and whose missile the scene says it is, WorldItem.by): a strip of an enemy's shot of the RIDE ITSELF reads its place
    // from them. --noshots with it: the same ride and pictures WITHOUT the missiles (dev.ts, shotsHide; <...>-noshots.png): the still a script sets beside the first to
    // find the shot's own paint on the DRAWN picture. NOT FOR A MISSILE THAT CARRIES ITS OWN LANE (the Runner's knife, a `boltLine`'s mark): the missile's hazard is left
    // out of the copy the scene is shown, and its lane, that hazard's mark, goes with it (MEASURED Dec 11, 2026, between 5:23 PM and 5:28 PM MT: about 199,000 px of each flight still of the
    // Fox's flick). The twin of such a missile's own paint is a local trial whose painter lays nothing (assets-src/fx-knife/lane_sheet.py, NONE).
    const keepShots = a.keepshots === true || a.keepshots === 'true';
    // --keysshare 1: each still of the keys is drawn at that share of its tick (0, its start, is the word left out: the stills as they were); the missile of a still is laid
    // between the place it was and the place it is by it (src/scenes/level/model.ts, hazard: lerp), so the END of a tick, the share 1, is where a thrown piece stands nearest
    // its line's end (the keeper's row O2569). Written into each still's record as `share`.
    const keysShare = typeof a.keysshare === 'string' ? Number(a.keysshare) : 0;
    if (!(keysShare >= 0 && keysShare <= 1)) throw new Error(`--keysshare ${a.keysshare}: a share of a tick from 0 to 1 is wanted`);
    const hideShots = keepShots && (a.noshots === true || a.noshots === 'true');
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      // --pyre band|embers|rule: whose painter lays the Pyre Nova's ring (dev.ts, pyreAs; dev/pyre.ts, drafts); --pyrewords '{"stamps":32}': picks of the look to try
      if (typeof a.pyre === 'string') await w.page.evaluate(([by, words]) => window.effectsDev.pyreAs(by, words), [a.pyre, typeof a.pyrewords === 'string' ? JSON.parse(a.pyrewords) : {}]);
      // --scenereduce: the scene's own Reduce Motion on; --flashing reduced|off: the word of the player's flashing handed to the scene (dev.ts, sceneMotion)
      const keysReduce = a.scenereduce === true || a.scenereduce === 'true';
      const keysFlashing = typeof a.flashing === 'string' ? a.flashing : null;
      if (keysReduce || keysFlashing) await w.page.evaluate(([r, f]) => window.effectsDev.sceneMotion(r, f), [keysReduce, keysFlashing]);
      if (hideShots) await w.page.evaluate(() => window.effectsDev.shotsHide(true));
      const said = [];
      for (const l of lays) {
        const got = await w.page.evaluate(([t]) => window.effectsDev.rideToTick(t), [l.tick]);
        if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${l.tick} was not reached (${got.end})`); break; }
        // a ride goes on and never back: a key asked for a tick the ride has passed (a key after one with after-ticks of its own) would be made
        // where the ride stands and still be named for its own tick (seen Dec 6, 2026, 2:07 AM MT on a bare twin). It is refused.
        if (got.tick !== l.tick) { failed = true; console.error(`effects still: ${name}: the key ${l.tick}:${l.what} is asked after the ride passed its tick (the ride stands at ${got.tick}): name the keys with after-ticks last`); break; }
        const at0 = await w.page.evaluate(() => window.effectsDev.riderNow());
        let laid = null;
        // THE BARE STILL IS SHOWN ITS TICK A SECOND TIME TOO, with nothing laid (flashHere of no word): the scene's shake loses a tick's part at every showing
        // (src/scenes/level/model.ts, traumaNow), so a pair of stills of which one alone was shown twice differs by the shake over the whole picture, MEASURED
        // Dec 4, 2026 on the wide window's tick 3151 and the upright phone's 4351; with it the two stills of a pair differ by what was laid and by nothing else.
        if (bare) await w.page.evaluate(() => window.effectsDev.flashHere([]));
        if (!bare) laid = l.what === 'pulse'
          ? { radiusL: await w.page.evaluate(() => window.effectsDev.pulseHere()), pushed: await w.page.evaluate(() => window.effectsDev.pulsed()) }
          : await w.page.evaluate(([f]) => window.effectsDev.flashHere(f), [[l.what]]);
        for (const k of l.after ?? after) {
          await w.page.evaluate(([t]) => window.effectsDev.rideToTick(t), [l.tick + k]);
          const shot = await w.page.evaluate(([sh]) => { window.effectsDev.show(sh); return { url: window.effectsDev.png(sh), rider: window.effectsDev.riderNow(), shapes: window.effectsDev.shapesListed(), bodies: window.effectsDev.bodies(), shots: window.effectsDev.shotsListed() }; }, [keysShare]);
          const file = `${OUT}/keys-${name}-t${l.tick}-${l.what}-a${k}${bare ? '-bare' : ''}${hideShots ? '-noshots' : ''}.png`;
          const bytes = pngBytes(shot.url);
          writeFileSync(at(file), bytes);
          said.push({ file, sha256: createHash('sha256').update(bytes).digest('hex'), window: name, width: w.width, height: w.height, tick: l.tick + k, laidAt: l.tick, what: l.what, after: k, share: keysShare, bare, riderAtLay: at0, rider: shot.rider, laid, shapes: shot.shapes.filter((x) => String(x.look ?? '').startsWith('mutation_') || keepLooks.includes(String(x.look ?? ''))), bodies: shot.bodies, ...(keepShots ? { shots: shot.shots, noShots: hideShots } : {}) });
          console.log(`effects still: ${file}  ${w.width}x${w.height}  tick ${l.tick + k}`);
        }
      }
      writeFileSync(at(`${OUT}/keys-${name}${bare ? '-bare' : ''}${hideShots ? '-noshots' : ''}.json`), JSON.stringify({ seed, replay: typeof a.replay === 'string' ? a.replay : null, rideAs: rideAs[name] ?? null, by: bare ? 'nothing laid' : 'the dev page, into a copy of the list of shapes: no ride reaches the stages; the bodies are not moved and nobody is frozen', stills: said }, null, 1) + '\n');
      await w.context.close();
    }
  }
  // WILDFIRE VOLLEY'S BURST, A FILM'S PICTURES (the lead's fx94, Dec 10, 2026; dev.ts, burstsRide and flashHere): one ride a window, one picture a tick of the rules.
  //   --burstscan 600,3600        a SEARCH, no picture: the ride with `burstsRide` on, and <out>/burstscan-<window>.json says every burst it laid and how many a second
  //   --burstfilm 1255:80 --lays 15:hatchetBurst,55:hatchetBurstWide   80 pictures from tick 1255; on the 15th and the 55th the page's stand-in of that key (as --keys)
  //   --burstfilm 2400:180 --fight 1     180 pictures from tick 2400 with `burstsRide` on from that tick (the share of the evolved row's radius: 1, no Area)
  //   --bare: the same ride and pictures with NOTHING laid, for the film's script to prove the pictures against. --part <word> names the folder.
  // <out>/burstfilm-<part>-<window>[-bare]/NNNN.png and <out>/burstfilm-<part>-<window>[-bare].json; no film is made here and none is committed.
  if (typeof a.burstscan === 'string') {
    const [from, to] = a.burstscan.split(',').map(Number);
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      await w.page.evaluate(([t]) => window.effectsDev.rideToTick(t), [from]);
      await w.page.evaluate(() => window.effectsDev.burstsRide(1));
      const got = await w.page.evaluate(([t]) => window.effectsDev.rideToTick(t), [to]);
      const said = await w.page.evaluate(() => window.effectsDev.burstsRide(null));
      writeFileSync(at(`${OUT}/burstscan-${name}.json`), JSON.stringify({ window: name, seed, from, to, end: got.end, tick: got.tick, missed: said.missed, laid: said.laid }, null, 1) + '\n');
      console.log(`effects still: ${name}: ${said.laid.length} bursts from ${from} to ${got.tick} (${got.end}), ${said.laid.filter((l) => l.inView).length} whole in the view, ${said.missed} hits not followed`);
      await w.context.close();
    }
  }
  // THE ONE METHOD OF MEASURING FLASHES (the lead's fx99 of Dec 11, 2026, 12:27 AM MT), for assets-src/fx-flare/flash_guide.py: a measure, no sheet.
  //   --replay judged/la1-1-none-seed-20261202-wide.json --busiest 180
  // The stored ride played to its end; <out>/busiest-<window>.json names the first of the 180 steps in a row on which the rules reported the most events
  // (dev.ts, busiest): the stretch is chosen by the ride, by no eye.
  //   --level 1.5 --busiest 180 --busiestto 30000   the same of the page's own rider (kept alive, NOT a stored ride), played so many steps
  //   --busiestby riderHit   the ONE event counted, by the rules' own name for it (a hit on the knight); left out, every event. Where the ride
  //   reported no such event the job FAILS: no stretch is named for an event that never was.
  if (typeof a.busiest === 'string' || typeof a.busiest === 'number') {
    const span = Number(a.busiest);
    for (const name of names) {
      const w = await open(name);
      // --busiestto <steps>: where no stored ride is played (the page's own rider, --level), the steps the rider plays before the stretch is chosen
      const got = await w.page.evaluate(([s]) => window.effectsDev.rideToStep(s), [replay ? replay.steps : Number(a.busiestto ?? 0)]);
      const by = typeof a.busiestby === 'string' ? a.busiestby : '';
      const found = await w.page.evaluate(([s, b]) => window.effectsDev.busiest(s, b), [span, by]);
      if (by !== '' && found.events <= 0) { failed = true; console.error(`effects still: ${name}: the ride reported no event named ${by} in ${found.played} steps (or fewer steps than the stretch): no stretch is named`); await w.context.close(); continue; }
      writeFileSync(at(`${OUT}/busiest-${name}.json`), JSON.stringify({ window: name, replay: a.replay ?? null, rideAs: rideAs[name] ?? null, seed, span, ...found, rideEnd: got, theFilesSteps: replay ? replay.steps : null }, null, 1) + '\n');
      console.log(`effects still: ${name}: the busiest ${span} steps${by ? ` by ${by}` : ''} begin at step ${found.first} (${found.events} events of ${found.eventsOfTheRide}; ${found.played} steps played, the ride's end ${got.end})`);
      if (w.errors.length) { failed = true; console.error(`effects still: errors of the page at ${name}: ${w.errors.join(' | ')}`); }
      await w.context.close();
    }
  }
  //   --replay <file> --guide <step>:<n> --guideblock <css px> [--flashing reduced|off] [--scenereduce] [--unlit <looks>|all] [--guidecontrol <k>] [--calm <kind:how,...>] [--guidemute <looks>] [--guidekinds true] [--screenshake <pct>] [--guideas <name>]
  // --unlit greatsword,pyre_nova or all: those looks painted by the game's own line with their ADDED LIGHT not laid (dev.ts, unlightShapes), all else as it
  // is and the player's Flashing as said: the run beside the run without tells whose light a count was.
  // <n> pictures from that STEP, one a step, each read back in the page and brought to blocks of <css px> times the window's device scale (the plan's:
  // src/scenes/test/plan-values.json, windows, deviceScale) device px (dev.ts, guideBlocks): <out>/guide-<word>-<window>.f32 (by picture, by block, four
  // numbers of 32 bits) and <out>/guide-<word>-<window>.json. --guidecontrol <k>: every k-th picture is stored as a PNG too, the same drawn picture, for the
  // tool's control. No picture else is stored: the measure of a ride holds megabytes, not gigabytes.
  if (typeof a.guide === 'string') {
    const [s0, n] = a.guide.split(':').map(Number);
    const blockCss = Number(a.guideblock);
    if (!(blockCss > 0)) throw new Error('--guide wants --guideblock <css px>, the tool\'s own');
    const word = typeof a.flashing === 'string' ? a.flashing : 'on';
    const sceneReduce = a.scenereduce === true || a.scenereduce === 'true';
    const every = a.guidecontrol ? Number(a.guidecontrol) : 0;
    // --guidepics 108:124,138:146: the pictures of those places in the stretch (counted from 0, both ends in) are stored as PNGs too, as --guidecontrol
    // stores every k-th: a strip of every step of a blow, for a sheet. Never the whole stretch (the disk).
    const pics = typeof a.guidepics === 'string' ? a.guidepics.split(',').filter(Boolean).map((r) => r.split(':').map(Number)) : [];
    if (pics.some((r) => r.length !== 2 || !(r[0] >= 0) || !(r[1] >= r[0]))) throw new Error('--guidepics wants ranges as first:last, counted from 0');
    if (pics.reduce((sum, r) => sum + r[1] - r[0] + 1, 0) > 60) throw new Error('--guidepics: no more than 60 pictures of a run are stored (the disk)');
    const planWindows = JSON.parse(readFileSync(at('src/scenes/test/plan-values.json'), 'utf8')).windows;
    for (const name of names) {
      const scale = planWindows[name]?.deviceScale;
      if (!(scale > 0)) throw new Error(`the plan names no device scale for the window ${name}`);
      const blockPx = blockCss * scale;
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      if (sceneReduce || word !== 'on') await w.page.evaluate(([r, f]) => window.effectsDev.sceneMotion(r, f), [sceneReduce, word === 'on' ? null : word]);
      // --screenshake <pct>: A MEASURE ALONE (the lead's scene238 (3) of Dec 13, 2026, 4:06 AM MT: "the screen shake out alone, the lights as they are"): the player's
      // Screen shake handed to the scene as the setting writes it (dev.ts, sceneShake; 0: the whole shake out, its move, its roll and its reach, from the next
      // picture on). With --scenereduce the scene reads the reduce share instead (model.ts), so the two are not asked together. Name the run with --guideas.
      const shakePct = a.screenshake !== undefined ? Number(a.screenshake) : null;
      if (shakePct !== null && typeof a.guideas !== 'string') throw new Error('--screenshake wants --guideas: a measure is named by its run');
      if (shakePct !== null && sceneReduce) throw new Error('--screenshake with --scenereduce: under Reduce Motion the scene reads the reduce share, not the setting');
      const shakeSaid = shakePct !== null ? await w.page.evaluate(([p]) => window.effectsDev.sceneShake(p), [shakePct]) : null;
      const unlit = typeof a.unlit === 'string' ? a.unlit.split(',').filter(Boolean) : [];
      const unlitLooks = unlit.length ? await w.page.evaluate(([l]) => window.effectsDev.unlightShapes(l), [unlit]) : [];
      // --calm spark:reduced,spark:off,number:mute,enemy:noflash,enemy:white@<share>: every thing of those KINDS painted by its own painter handed the word `reduced` or `off`, by nothing, or (a
      // body) as if not just hit, or (a body) with the white of its hit at a share of itself (dev.ts, calmKinds; dev/white.ts), all else as it is: the run beside the run without tells whose paint a count was, another owner's too.
      const calm = typeof a.calm === 'string' ? a.calm.split(',').filter(Boolean) : [];
      const calmed = calm.length ? await w.page.evaluate(([l]) => window.effectsDev.calmKinds(l), [calm]) : [];
      // --guidemute censer,greatsword: the weapons' shapes of those looks painted by nothing, paint and light (dev.ts, muteShapes): what a look carries of a count
      const guideMute = typeof a.guidemute === 'string' ? a.guidemute.split(',').filter(Boolean) : [];
      const mutedLooks = guideMute.length ? await w.page.evaluate(([l]) => window.effectsDev.muteShapes(l), [guideMute]) : [];
      // --dim greatsword,pyre_nova or all, --dimshare <0 to 1>, --dimraise <0 to 1>: A TRIAL (dev.ts, dimShapes): those looks' added light laid at that share
      // of itself and the paint under it raised by that much of what the light gave up. The game lays none of it. Name the run with --guideas.
      const dim = typeof a.dim === 'string' ? a.dim.split(',').filter(Boolean) : [];
      const dimmedAs = dim.length ? await w.page.evaluate(([l, s, r]) => window.effectsDev.dimShapes(l, s, r), [dim, Number(a.dimshare), a.dimraise !== undefined ? Number(a.dimraise) : 0]) : null;
      if (dim.length && typeof a.guideas !== 'string') throw new Error('--dim wants --guideas: a trial is named by its run');
      // --guidekinds true: the facts say how many things of each kind and look the scene listed over the stretch (dev.ts, allListed)
      const tally = a.guidekinds === true || a.guidekinds === 'true' || a.guidekinds === 'shapes' ? {} : null;
      // --guideshare <0 to 1>: the share of the tick each picture is drawn at (scene.draw's second word: what moves is eased between its last place and this
      // tick's by it); left out, 0, as every measure before Dec 11, 2026, 5:50 AM MT was drawn. For setting this page beside a page that draws at another share.
      const share = a.guideshare !== undefined ? Number(a.guideshare) : 0;
      if (!(share >= 0 && share <= 1)) throw new Error('--guideshare wants a share of the tick, 0 to 1');
      // --guideas <name>: the run's files are named so (a run of a search, written over by the next of that name); left out, by what the run is
      const tag = typeof a.guideas === 'string' ? a.guideas : `${word}${sceneReduce ? '-reduce' : ''}${unlit.length ? `-unlit-${unlit.join('+')}` : ''}${calm.length ? `-calm-${calm.join('+').replace(/:/g, '.')}` : ''}${guideMute.length ? `-mute-${guideMute.join('+')}` : ''}${share !== 0 ? `-share-${share}` : ''}`;
      const file = `${OUT}/guide-${tag}-${name}.f32`;
      rmSync(at(file), { force: true });
      mkdirSync(at(`${OUT}/guide-control`), { recursive: true });
      const steps = [], ticks = [], control = [];
      const shaken = { pictures: 0, firstStep: null, lastStep: null, mostAmplitudeL: 0, mostMovedPx: 0, mostRollRad: 0 };
      let rows = 0, cols = 0, pxPerL = 0;
      for (let i = 0; i < n; i++) {
        const got = await w.page.evaluate(([s]) => window.effectsDev.rideToStep(s), [s0 + i]);
        if (got.end !== 'reached' || got.step !== s0 + i) { failed = true; console.error(`effects still: ${name}: step ${s0 + i} was not reached (${got.end}, step ${got.step}, tick ${got.tick})`); break; }
        const withPng = (every > 0 && i % every === 0) || pics.some((r) => i >= r[0] && i <= r[1]);
        const g = await w.page.evaluate(([b, p, sh]) => window.effectsDev.guideBlocks(sh, b, p), [blockPx, withPng, share]);
        rows = g.rows; cols = g.cols; pxPerL = got.pxPerL;
        appendFileSync(at(file), Buffer.from(g.b64, 'base64'));
        // THE SCENE'S SHAKE OF THIS PICTURE, as the scene says it after its draw (dev.ts, shakeNow): written into the facts so that a run with the Screen shake
        // out can be told from a stretch that has no shake in it (the lead's scene238 (3) (a); the first such run gave the bytes of the run with it in)
        const sk = await w.page.evaluate(() => window.effectsDev.shakeNow());
        const movedPx = Math.hypot(sk.x, sk.y) * got.pxPerL;
        if (sk.amplitudeL > 0 || sk.roll !== 0 || movedPx > 0) { shaken.pictures++; shaken.firstStep ??= got.step; shaken.lastStep = got.step; }
        shaken.mostAmplitudeL = Math.max(shaken.mostAmplitudeL, sk.amplitudeL); shaken.mostMovedPx = Math.max(shaken.mostMovedPx, movedPx); shaken.mostRollRad = Math.max(shaken.mostRollRad, Math.abs(sk.roll));
        steps.push(got.step); ticks.push(got.tick);
        if (tally) {
          const listed = await w.page.evaluate(() => window.effectsDev.allListed());
          for (const it of listed) { const k = `${it.kind}/${it.look}`; tally[k] = (tally[k] ?? 0) + 1; }
          // --guidekinds shapes: every weapon's shape of every picture too, as the scene listed it (what a painter of a blow is handed, tick by tick)
          if (a.guidekinds === 'shapes') (tally.shapesByPicture ??= []).push(listed.filter((it) => it.kind === 'shape'));
        }
        if (withPng) {
          const png = `${OUT}/guide-control/${tag}-${name}-${String(i).padStart(4, '0')}.png`;
          writeFileSync(at(png), pngBytes(g.url));
          control.push({ i, file: png });
        }
      }
      writeFileSync(at(`${OUT}/guide-${tag}-${name}.json`), JSON.stringify({ window: name, width: w.width, height: w.height, deviceScale: scale, blockCss, blockPx, rows, cols, replay: a.replay ?? null, rideAs: rideAs[name] ?? null, seed, flashing: word, sceneReduce, unlit: unlitLooks, calm: calmed, mutedShapes: mutedLooks, ...(shakeSaid !== null ? { screenShakePct: shakeSaid } : {}), theScenesShakeOverTheStretch: shaken, ...(dimmedAs ? { trialDimmed: dimmedAs } : {}), ...(tally ? { listedOverTheStretch: tally } : {}), shareOfTheTick: share, fromStep: s0, pictures: steps.length, hz: JSON.parse(readFileSync(at('src/data/settings.json'), 'utf8')).sim_step_hz.value, pxPerL, steps, ticks, control, blood, brightness, quality }) + '\n');
      console.log(`effects still: ${file}: ${steps.length} pictures from step ${s0}, ${rows} by ${cols} blocks of ${blockPx} px`);
      if (w.errors.length) { failed = true; console.error(`effects still: errors of the page at ${name}: ${w.errors.join(' | ')}`); }
      await w.context.close();
    }
  }
  // THE SIGHT'S GLINT IN THE GAME'S OWN LINE, A FILM OF CUTS (the knight painter's finding of Dec 11, 2026, 5:56 AM MT: the star lies over the crimson head
  // of the Crossbowman's quarrel while he aims).
  //   --level 1.2 --glintfilm 11034:10 [--glintid 248] [--glintlooks none,centred,game] [--glintcut 1.2]
  // 40 pictures from that tick, one a tick, of the page's own ride (or of --replay): the glint is laid by HIS BODY'S painter on the game's own line (the page
  // lays none: dev.ts, quarrelsHere with `glint` false, which only reads where his sight stands). Each picture is CUT to a square of --glintcut L about his
  // sight as it falls in that picture (dev.ts, pointsDrawn: the scene's camera and shake), at its own size, once for each look named: `game` the game's own,
  // any other word the glint's look set by the page for that picture alone (dev.ts, glintAs; `none`: no glint, the body bare). <out>/glintfilm-<window>/
  // <look>-NNNN.png and <out>/glintfilm-<window>.json.
  if (typeof a.glintfilm === 'string') {
    const [t0, n] = a.glintfilm.split(':').map(Number);
    const looks = typeof a.glintlooks === 'string' ? a.glintlooks.split(',').filter(Boolean) : ['game'];
    const cutL = typeof a.glintcut === 'string' ? Number(a.glintcut) : 1.2;
    const src = JSON.parse(readFileSync(typeof a.points === 'string' ? a.points : at('assets-src/body-la1-brigand-crossbowman/release.json'), 'utf8'));
    const points = { release: { forward: src.release_forward_L, up: src.release_up_L }, sight: { forward: src.sight_forward_L, up: src.sight_up_L } };
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      const dir = `${OUT}/glintfilm-${name}`;
      rmSync(at(dir), { recursive: true, force: true });
      mkdirSync(at(dir), { recursive: true });
      const pictures = [];
      let id = typeof a.glintid === 'string' ? Number(a.glintid) : null;
      const first = await w.page.evaluate(([t]) => window.effectsDev.rideToTick(t), [t0 - 1]);
      if (first.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${t0 - 1} was not reached (${first.end})`); await w.context.close(); continue; }
      await w.page.evaluate(([p]) => window.effectsDev.quarrelsHere(p, { shots: 'game', glint: false }), [points]);
      for (let i = 0; i < n; i++) {
        const got = await w.page.evaluate(([t]) => window.effectsDev.rideToTick(t), [t0 + i]);
        if (got.end !== 'reached' || got.tick !== t0 + i) { failed = true; console.error(`effects still: ${name}: tick ${t0 + i} was not reached (${got.end}, ${got.tick})`); break; }
        // where his sight falls in THIS picture: the first drawing says the bodies, the second their points by the scene's camera and shake
        const seen = await w.page.evaluate(() => { const d = window.effectsDev; d.show(0); const q = d.quarrelsSeen(); return q.bodies.map((b) => ({ ...b, sightDrawn: d.pointsDrawn([b.sight])[0], groundDrawn: d.pointsDrawn([{ x: b.x, y: b.y }])[0] })); });
        if (id === null) { const aiming = seen.find((b) => b.state === 'tell'); if (aiming) id = aiming.id; }
        const man = seen.find((b) => b.id === id);
        if (!man) { pictures.push({ i, tick: got.tick, man: null }); continue; }
        const half = Math.round((cutL / 2) * got.pxPerL);
        const box = [Math.round(man.sightDrawn.px) - half, Math.round(man.sightDrawn.py) - half, 2 * half, 2 * half];
        const files = {};
        for (const look of looks) {
          const url = await w.page.evaluate(([l, b]) => { const d = window.effectsDev; if (l !== 'game') d.glintAs(l); const u = d.pngCut(0, b[0], b[1], b[2], b[3]); if (l !== 'game') d.glintAs(null); return u; }, [look, box]);
          const file = `${dir}/${look}-${String(i).padStart(4, '0')}.png`;
          const bytes = pngBytes(url);
          writeFileSync(at(file), bytes);
          files[look] = { file, sha256: createHash('sha256').update(bytes).digest('hex') };
        }
        pictures.push({ i, tick: got.tick, pxPerL: got.pxPerL, box, man: { id: man.id, state: man.state, key: man.key, share: man.share, facing: man.facing, sightInCut: [Math.round((man.sightDrawn.px - box[0]) * 100) / 100, Math.round((man.sightDrawn.py - box[1]) * 100) / 100], groundInCut: [Math.round((man.groundDrawn.px - box[0]) * 100) / 100, Math.round((man.groundDrawn.py - box[1]) * 100) / 100] }, files });
      }
      await w.page.evaluate(() => window.effectsDev.quarrelsHere(null));
      writeFileSync(at(`${OUT}/glintfilm-${name}.json`), JSON.stringify({ window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, replay: a.replay ?? null, rideAs: rideAs[name] ?? null, fromTick: t0, id, looks, cutL, points, by: 'the dev page on a real ride: the glint laid by his body\'s painter on the game\'s own line; the page lays none and only names the look for a picture', pictures }, null, 1));
      console.log(`effects still: ${dir}: ${pictures.filter((x) => x.man).length} of ${pictures.length} pictures hold the bowman ${id}, looks ${looks.join(', ')}`);
      if (w.errors.length) { failed = true; console.error(`effects still: errors of the page at ${name}: ${w.errors.join(' | ')}`); }
      await w.context.close();
    }
  }
  // THE FLASHES OF A RIDE (the lead's fx95 of Dec 10, 2026, 11:11 PM MT): a measure, no sheet.
  //   --replay replays/la1-5-all-seed-0.json --flashes 41230:180 [--flashing reduced|off] [--scenereduce]
  // 180 pictures from that STEP of the stored ride (a step is an input of the replay: dev.ts, rideToStep), one a step, each with every item the scene
  // lists for it (dev.ts, allListed); the word of the player's `flashing` is handed to the scene as the app hands it (dev.ts, sceneMotion; absent: `on`,
  // the setting's start). <out>/flashes-<word>-<window>/NNNN.png and <out>/flashes-<word>-<window>.json.
  if (typeof a.flashes === 'string') {
    const [s0, n] = a.flashes.split(':').map(Number);
    const word = typeof a.flashing === 'string' ? a.flashing : 'on';
    const sceneReduce = a.scenereduce === true || a.scenereduce === 'true';
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      if (sceneReduce || word !== 'on') await w.page.evaluate(([r, f]) => window.effectsDev.sceneMotion(r, f), [sceneReduce, word === 'on' ? null : word]);
      // --unlit greatsword,pyre_nova: those looks painted by the game's own line with their added light not laid (dev.ts, unlightShapes), all else as it is
      const unlit = typeof a.unlit === 'string' ? a.unlit.split(',').filter(Boolean) : [];
      if (unlit.length) await w.page.evaluate(([l]) => window.effectsDev.unlightShapes(l), [unlit]);
      const tag = `${word}${sceneReduce ? '-reduce' : ''}${unlit.length ? `-unlit-${unlit.join('+')}` : ''}`;
      const dir = `${OUT}/flashes-${tag}-${name}`;
      rmSync(at(dir), { recursive: true, force: true });
      mkdirSync(at(dir), { recursive: true });
      const pictures = [];
      for (let i = 0; i < n; i++) {
        const got = await w.page.evaluate(([s]) => window.effectsDev.rideToStep(s), [s0 + i]);
        if (got.end !== 'reached' || got.step !== s0 + i) { failed = true; console.error(`effects still: ${name}: step ${s0 + i} was not reached (${got.end}, step ${got.step}, tick ${got.tick})`); break; }
        const shot = await w.page.evaluate(() => ({ url: window.effectsDev.png(0), items: window.effectsDev.allListed() }));
        const file = `${dir}/${String(i).padStart(4, '0')}.png`;
        const bytes = pngBytes(shot.url);
        writeFileSync(at(file), bytes);
        pictures.push({ i, step: got.step, tick: got.tick, file, sha256: createHash('sha256').update(bytes).digest('hex'), pxPerL: got.pxPerL, items: shot.items });
      }
      writeFileSync(at(`${OUT}/flashes-${tag}-${name}.json`), JSON.stringify({ window: name, width: w.width, height: w.height, replay: a.replay ?? null, rideAs: rideAs[name] ?? null, seed, flashing: word, sceneReduce, unlit, fromStep: s0, pictures: n, hz: JSON.parse(readFileSync(at('src/data/settings.json'), 'utf8')).sim_step_hz.value, brightness, blood, list: pictures }) + '\n');
      console.log(`effects still: ${dir}: ${pictures.length} pictures from step ${s0}`);
      if (w.errors.length) { failed = true; console.error(`effects still: errors of the page at ${name}: ${w.errors.join(' | ')}`); }
      await w.context.close();
    }
  }
  if (typeof a.burstfilm === 'string') {
    const [t0, n] = a.burstfilm.split(':').map(Number);
    const lays = typeof a.lays === 'string' ? a.lays.split(',').map((x) => { const [i, what] = x.split(':'); return { i: Number(i), what }; }) : [];
    const fight = typeof a.fight === 'string' ? Number(a.fight) : null;
    const bare = a.bare === true || a.bare === 'true';
    const part = typeof a.part === 'string' ? a.part : fight !== null ? 'fight' : 'alone';
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      const dir = `${OUT}/burstfilm-${part}-${name}${bare ? '-bare' : ''}`;
      rmSync(at(dir), { recursive: true, force: true });
      mkdirSync(at(dir), { recursive: true });
      const pictures = [];
      let laid = [];
      for (let i = 0; i < n; i++) {
        // the ride goes to the tick BEFORE with nothing on, then the following is turned on: the bursts are of the film's own ticks
        if (i === 0) {
          await w.page.evaluate(([t]) => window.effectsDev.rideToTick(t), [t0 - 1]);
          if (fight !== null && !bare) await w.page.evaluate(([f]) => window.effectsDev.burstsRide(f), [fight]);
        }
        const got = await w.page.evaluate(([t]) => window.effectsDev.rideToTick(t), [t0 + i]);
        if (got.end !== 'reached' || got.tick !== t0 + i) { failed = true; console.error(`effects still: ${name}: tick ${t0 + i} was not reached (${got.end}, ${got.tick})`); break; }
        const lay = lays.find((l) => l.i === i);
        // a lay is a second showing of its tick; the bare twin is shown its tick a second time too, with nothing laid (as --keys: the scene's shake)
        if (lay) laid.push({ i, tick: t0 + i, what: lay.what, laid: await w.page.evaluate(([f]) => window.effectsDev.flashHere(f), [bare ? [] : [lay.what]]) });
        const shot = await w.page.evaluate(([look]) => { window.effectsDev.show(0); return { url: window.effectsDev.png(0), rider: window.effectsDev.riderNow(), circles: window.effectsDev.shapesListed().filter((x) => x.look === look && x.shape === 'circle'), bodies: window.effectsDev.bodies().length }; }, ['cinder_hatchets']);
        const file = `${dir}/${String(i).padStart(4, '0')}.png`;
        const bytes = pngBytes(shot.url);
        writeFileSync(at(file), bytes);
        pictures.push({ i, tick: got.tick, file, sha256: createHash('sha256').update(bytes).digest('hex'), rider: shot.rider, circles: shot.circles, bodies: shot.bodies });
      }
      const rode = fight !== null && !bare ? await w.page.evaluate(() => window.effectsDev.burstsRide(null)) : null;
      writeFileSync(at(`${OUT}/burstfilm-${part}-${name}${bare ? '-bare' : ''}.json`), JSON.stringify({ window: name, width: w.width, height: w.height, seed, part, from: t0, pictures: n, hz: JSON.parse(readFileSync(at('src/data/settings.json'), 'utf8')).sim_step_hz.value, bare, by: bare ? 'nothing laid' : fight !== null ? 'the dev page: the rules\' circle of one tick where each of the ride\'s own hatchets ended that had hit a body (dev.ts, burstsRide); the base row\'s volley of the first rank, not the evolved row\'s; the burst hurts nobody' : 'the dev page: the rules\' circle of one tick at the nearest living body (dev.ts, flashHere); nobody is hurt', lays: laid, fight: rode ? { area: fight, missed: rode.missed, laid: rode.laid } : null, stills: pictures }, null, 1) + '\n');
      console.log(`effects still: ${dir}: ${pictures.length} pictures from tick ${t0}`);
      if (w.errors.length) { failed = true; console.error(`effects still: errors of the page at ${name}: ${w.errors.join(' | ')}`); }
      await w.context.close();
    }
  }
  // --film 2400:frost3+pulse:240: A FEW SECONDS OF THE BUILT GAME AT ITS OWN SPEED with the built keys (BUILD-55 point 5), one picture a tick from the tick
  // named for as many ticks as named, as <out>/film-<window>/NNNN.png (the caller sets them to a film at the rules' ticks a second; no film is committed).
  // The page shows the scene the frost line's breath of the stage named on the first tick and again every period of that stage (the data's, its first number,
  // in ticks), and the steel line's pulse once, one second in (its cooldown of the data is longer than the film). Nothing of it is of a ride; the bodies are not moved.
  if (typeof a.film === 'string') {
    const [t0, what, n] = a.film.split(':');
    const from = Number(t0), frames = Number(n), whats = what.split('+');
    const data = JSON.parse(readFileSync(at('src/data/settings.json'), 'utf8'));
    const hz = data.sim_step_hz.value;
    const stageOf = { frost1: 'mutation_frost_frost_breath', frost2: 'mutation_frost_rime_horns', frost3: 'mutation_frost_winter_crown' };
    const frost = whats.find((x) => stageOf[x]);
    const every = frost ? Math.round(data[stageOf[frost]].value[0] * hz) : 0;
    for (const name of names) {
      const w = await open(name);
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      const dir = `${OUT}/film-${name}`;
      rmSync(at(dir), { recursive: true, force: true });
      mkdirSync(at(dir), { recursive: true });
      // --groundas 0.55: the ground looks' one layer shown at that strength in place of the scene's own for the whole film (dev.ts, groundShownAs): nothing of it built; said in the film's facts
      const groundAs = typeof a.groundas === 'string' ? Number(a.groundas) : null;
      if (groundAs !== null) await w.page.evaluate(([g]) => window.effectsDev.groundShownAs(g), [groundAs]);
      const laid = [];
      // --marksstand with --marksat (and --marksfrom), as for a still: stand-in danger marks laid once at that tick of the film's ride, standing where they were laid
      // and going through their tell by the ride's own ticks (dev.ts, marksStand: a copy of the state, they hurt nobody); said in the film's facts
      let filmMarks = null;
      const filmMarksAt = typeof a.marksat === 'string' ? Number(a.marksat) : from;
      // --filmto: the pictures are not kept: each goes, as it is drawn, into one film of the window at the rules' ticks a second (<out>/film-<window>.mp4; the machine's
      // ffmpeg, the colours written and named as bt709, an odd width padded by one black column); no film is committed. What the scene showed its ground looks and the
      // Censer's smoke at is read back from the drawn tree on every picture and its least and most said in the facts.
      const filmTo = a.filmto ? `${OUT}/film-${name}.mp4` : null;
      const enc = filmTo ? spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(hz), '-c:v', 'png', '-i', '-', '-vf', `${w.width % 2 ? 'pad=iw+1:ih:0:0:black,' : ''}scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p`, '-c:v', 'libx264', '-crf', typeof a.filmcrf === 'string' ? a.filmcrf : '14', '-preset', 'medium', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', at(filmTo)], { stdio: ['pipe', 'inherit', 'inherit'] }) : null;
      const encDone = enc ? new Promise((res) => enc.on('close', res)) : null;
      const shownSaid = { ground: [], smoke: [], gemsInTheSmoke: [] };
      for (let i = 0; i < frames; i++) {
        const got = await w.page.evaluate(([t]) => window.effectsDev.rideToTick(t), [from + i]);
        if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${from + i} was not reached (${got.end})`); break; }
        if (typeof a.marksstand === 'string' && !filmMarks && from + i >= filmMarksAt) {
          if (typeof a.marksfrom === 'string') { const given = JSON.parse(readFileSync(at(a.marksfrom), 'utf8')).copies; for (const c of given) await w.page.evaluate(([k, h, n]) => window.effectsDev.markGive(k, h, n), [c.kind, c.hazard, c.seen]); }
          const list = a.marksstand.split(';').map((row) => { const [kind, dx, dy, share, q] = row.split(','); return { kind, dxL: Number(dx), dyL: Number(dy), share: Number(share), quarter: q === 'quarter' }; });
          filmMarks = { atTick: from + i, laid: await w.page.evaluate(([ls]) => window.effectsDev.marksStand(ls), [list]), by: 'the dev page: stand-in danger marks in a copy of the state, standing where they were laid; they hurt nobody; not of a ride' };
        }
        if (frost && i % every === 0) { await w.page.evaluate(([f]) => window.effectsDev.flashHere(f), [[frost]]); laid.push({ tick: from + i, what: frost }); }
        if (whats.includes('pulse') && i === hz) { await w.page.evaluate(() => window.effectsDev.pulseHere()); laid.push({ tick: from + i, what: 'pulse' }); }
        const url = await w.page.evaluate(() => { window.effectsDev.show(0); return window.effectsDev.png(0); });
        if (enc) {
          const seen = await w.page.evaluate(() => { const d = window.effectsDev; const cen = d.shapesListed().filter((x) => x.look === 'censer'); const gems = d.placesOf('gem'); return { ground: d.groundShown(), smoke: d.smokeShown(), cen: cen.map((c) => ({ px: c.px, py: c.py, sizeL: c.sizeL })), gems: gems.map((g) => ({ px: g.px, py: g.py })) }; });
          shownSaid.ground.push(...seen.ground); shownSaid.smoke.push(...seen.smoke);
          shownSaid.gemsInTheSmoke.push({ tick: from + i, censer: seen.cen, gems: seen.gems });
          if (!enc.stdin.write(pngBytes(url))) await new Promise((res) => enc.stdin.once('drain', res));
        } else writeFileSync(at(`${dir}/${String(i).padStart(4, '0')}.png`), pngBytes(url));
      }
      if (enc) { enc.stdin.end(); const code = await encDone; if (code !== 0) { failed = true; console.error(`effects still: ${name}: the film's encoder ended with ${code}`); } }
      writeFileSync(at(`${OUT}/film-${name}.json`), JSON.stringify({ seed, replay: typeof a.replay === 'string' ? a.replay : null, rideAs: rideAs[name] ?? null, window: name, width: w.width, height: w.height, fromTick: from, frames, perSecond: hz, laid, ...(filmMarks ? { marks: filmMarks } : {}), ...(filmTo ? { film: filmTo, groundShownAt: [Math.min(...shownSaid.ground), Math.max(...shownSaid.ground)], smokeShownAt: [Math.min(...shownSaid.smoke), Math.max(...shownSaid.smoke)], seen: shownSaid.gemsInTheSmoke } : {}), ...(groundAs !== null ? { groundShownAs: groundAs, groundBy: 'the dev page: the ground looks\' layer shown at another strength than the scene\'s; nothing of it in the game' } : {}), by: 'the dev page, into a copy of the list of shapes: no ride reaches the stages; the bodies are not moved and nobody is frozen' }, null, 1) + '\n');
      console.log(`effects still: ${dir}: ${frames} frames, one a tick, from tick ${from}; laid ${laid.map((l) => `${l.what}@${l.tick}`).join(', ')}`);
      await w.context.close();
    }
  }
  if (tick > 0) {
    for (const name of names) {
      const w = await open(name);
      let pulsed = null;
      await w.page.evaluate(([b, p, q]) => window.effectsDev.set(b, p, q), [blood, brightness, quality]);
      // --ringas level:revive: the scene's ring of the first look is painted by the painter of the second (dev.ts, ringAs): said in the still's facts
      const ringAs = typeof a.ringas === 'string' ? a.ringas.split(':') : null;
      // --smites event|big|all: the Smite's rays where the scene lists a plain spark (dev.ts, smites): said in the still's facts
      const smites = typeof a.smites === 'string' ? a.smites : null;
      if (smites) await w.page.evaluate(([m]) => window.effectsDev.smites(m), [smites]);
      if (ringAs) await w.page.evaluate(([l, o]) => window.effectsDev.ringAs(l, o), ringAs);
      // --reviveas level: a stand-in ride: the scene is handed a `revived` event in the place of each `levelEarned` (dev.ts, reviveAtLevel): said in the still's facts
      const reviveAs = a.reviveas === 'level';
      if (reviveAs) await w.page.evaluate(() => window.effectsDev.reviveAtLevel(true));
      // --reduce: every ring painted as under Reduce Motion (dev.ts, reduceRings): said in the still's facts
      const reduce = a.reduce === true || a.reduce === 'true';
      if (reduce) await w.page.evaluate(() => window.effectsDev.reduceRings(true));
      // --scenereduce: the scene's own Reduce Motion on; --flashing reduced|off: the word of the player's flashing handed to the scene (dev.ts, sceneMotion); --stillrays: the Smite's spark painted with the bit of Reduce Motion on its item (dev.ts, stillRays): each said in the still's facts
      // --mute pickup,gem: the rings of those looks painted by nothing (dev.ts, muteRings): said in the still's facts
      const mute = typeof a.mute === 'string' ? a.mute.split(',') : [];
      if (mute.length) await w.page.evaluate(([l]) => window.effectsDev.muteRings(l), [mute]);
      // --muteshapes rune_stones: the weapons' shapes of those looks painted by nothing (dev.ts, muteShapes): the control of a measure, said in the still's facts
      const muteShapes = typeof a.muteshapes === 'string' ? a.muteshapes.split(',') : [];
      if (muteShapes.length) await w.page.evaluate(([l]) => window.effectsDev.muteShapes(l), [muteShapes]);
      // --nocorner: the Rune Stone painted as with no word of its last corner (dev.ts, stonesNoCorner): the control of the cure of Dec 10, 2026, said in the still's facts
      const noCorner = a.nocorner === true || a.nocorner === 'true';
      if (noCorner) await w.page.evaluate(() => window.effectsDev.stonesNoCorner(true));
      // --stoneend 1262:18[:still]: every Rune Stone the rules list on that tick is painted from the next tick on as let go on it and kept so many ticks, with the bit of
      // Reduce motion where `still` (dev.ts, stonesEndAt): a stand-in for the scene's keep of a stone on the plan's time (the cue W040; the row O2866), said in the still's facts
      const stoneEnd = typeof a.stoneend === 'string' ? a.stoneend.split(':') : null;
      if (stoneEnd) await w.page.evaluate(([t, k, s]) => window.effectsDev.stonesEndAt(t, k, s), [Number(stoneEnd[0]), Number(stoneEnd[1]), stoneEnd[2] === 'still']);
      const sceneReduce = a.scenereduce === true || a.scenereduce === 'true';
      const flashing = typeof a.flashing === 'string' ? a.flashing : null;
      const stillRays = a.stillrays === true || a.stillrays === 'true';
      if (sceneReduce || flashing) await w.page.evaluate(([r, f]) => window.effectsDev.sceneMotion(r, f), [sceneReduce, flashing]);
      // --palette red_green|blue_yellow: the word of the player's danger_mark_palette handed to the scene (dev.ts, markPalette): said in the still's facts
      const palette = typeof a.palette === 'string' ? a.palette : null;
      if (palette) await w.page.evaluate(([p]) => window.effectsDev.markPalette(p), [palette]);
      if (stillRays) await w.page.evaluate(() => window.effectsDev.stillRays(true));
      // --norays: the spark of the look smite painted by nothing (dev.ts, noRays): the control of a measure, said in the still's facts
      const noRays = a.norays === true || a.norays === 'true';
      if (noRays) await w.page.evaluate(() => window.effectsDev.noRays(true));
      // --block <tick>: on that tick of the ride the page hands the scene the Unbroken Charge's beat `block` (dev.ts, blockOn): the item is the scene's, the painter the game's own line; said in the still's facts
      const blockAt = typeof a.block === 'string' ? Number(a.block) : -1;
      if (blockAt >= 0) await w.page.evaluate(([t]) => window.effectsDev.blockOn(t), [blockAt]);
      const motion = { ...(stoneEnd ? { stonesEnd: { at: Number(stoneEnd[0]), kept: Number(stoneEnd[1]), reduceMotionBit: stoneEnd[2] === 'still', by: 'the dev page: every Rune Stone the rules list on tick `at` is painted from the next tick on as let go on it and kept `kept` ticks, by the game\'s own line on the item as it was on `at` (dev.ts, stonesEndAt); the rules fly the stone on, the state and the scene\'s list are not touched: NOT what the rules hold' } } : {}), ...(blockAt >= 0 ? { block: { tick: blockAt, by: 'the dev page: the beat `block` of the Unbroken Charge handed to the scene on that tick beside the rules\' own events (dev.ts, blockOn); the item is the scene\'s own and its painter the game\'s own line; the state of the rules is not written and the knight does not carry the fusion' } } : {}), ...(palette ? { markPalette: { word: palette, by: 'the dev page: the word handed to the scene as the app would hand it (src/scenes/level/view.ts, setMarkPalette); no line of the app hands it on this tree' } } : {}), ...(noRays ? { noRays: 'the dev page: the spark of the look smite painted by nothing, for a still to be laid beside the one with it' } : {}), ...(sceneReduce ? { sceneReduceMotion: true } : {}), ...(flashing ? { flashing } : {}), ...(stillRays ? { stillRays: 'the dev page: the bit of Reduce Motion on a copy of the item of each spark of the look smite, whatever the scene set; the scene itself lays the bit on every ring, spark and burst while its Reduce Motion is on (src/scenes/level/model.ts, STILLED, since T35): --scenereduce shows that' } : {}) };
      // --clock step: --tick counts the steps of the replay (tools/view.mjs counts so by default), not the world's ticks; the facts name both
      const got = await w.page.evaluate(([t, byStep]) => (byStep ? window.effectsDev.rideToStep(t) : window.effectsDev.rideToTick(t)), [tick, a.clock === 'step']);
      if (a.clock === 'step') console.log(`effects still: ${name}: step ${got.step} of the replay is world tick ${got.tick} (${got.end})`);
      if (got.end !== 'reached') { failed = true; console.error(`effects still: ${name}: tick ${tick} was not reached (${got.end})`); }
      const seen = await w.page.evaluate(() => window.effectsDev.deaths());
      const recent = seen.filter((d) => d.tick > tick - got.hz / 2);
      // --stun 2: the two living bodies of the window nearest the knight are shown to the scene as held, in a copy of the state (dev.ts, stunHere): said in the still's facts; the stills of --more show the rules' own state again
      const stunned = stun > 0 ? { ids: await w.page.evaluate(([n]) => window.effectsDev.stunHere(n), [stun]), by: 'the dev page, in a copy of the state: not of a ride' } : null;
      const bodies = await w.page.evaluate(() => window.effectsDev.bodies());
      // --hiderider (for a sheet's measure alone): the knight's picture painted by nothing from here on (dev.ts, riderHidden), THE FIRST STILL OF THE JOB INCLUDED (the row O3506:
      // before, the word was laid in the loop of the later stills alone and the still at --tick was drawn with him): said in the facts of this still and of every later one (`riderHidden`). The page's
      // `paint` and the effects' own lines leave the knight's line as it stands (dev.ts, paint; index.ts, installEffects: no line of the rider), so he is painted by nothing in
      // the still of the stand-ins too.
      if (a.hiderider) await w.page.evaluate(() => window.effectsDev.riderHidden());
      // --hide <looks> (for a sheet's twin alone) holds ON THE FIRST STILL OF THE JOB TOO (the row O3528: before, the word was laid in the loop of the later stills alone and the still
      // at --tick was drawn with those shapes). It is laid INSIDE this draw, after the page's `paint(on)` and before the picture is shown, in each hand: `paint(on)` lays the effects'
      // own lines anew (dev.ts, paint: installEffects), so a word laid before it would hide nothing. Said in the facts of this still (`hidden`), as the later stills say it.
      const hideFirst = typeof a.hide === 'string' ? a.hide.split(',') : [];
      for (const mode of ['painted', 'standin']) {
        const shot = await w.page.evaluate(([on, ls]) => { window.effectsDev.paint(on); for (const l of ls) window.effectsDev.blowHidden(l); const counts = window.effectsDev.show(0); return { url: window.effectsDev.png(0), counts, swings: window.effectsDev.placesOf('swing'), knight: window.effectsDev.placesOf('rider'), shapes: window.effectsDev.shapesListed() }; }, [mode === 'painted', hideFirst]);
        const file = `${OUT}/level-${name}-t${tick}-${mode}${blood ? '' : '-blood-off'}${brightness === 100 ? '' : `-b${brightness}`}${quality === 'high' ? '' : `-${quality}`}.png`;
        facts.push({ file, ...(a.hiderider ? { riderHidden: true } : {}), ...(typeof a.hide === 'string' ? { hidden: { looks: a.hide.split(','), by: 'the dev page: the shapes of those looks painted by nothing, for a still to be laid beside the one with them' } } : {}), ...(veer ? { veer: { fromTick: veer[0], degreesALeg: veer[1], stampsALeg: veer[2], said: 'the dev page: its rider rides straight legs from that tick, each turned so from the leg before (dev.ts, veer): another ride than without' } } : {}), window: name, width: w.width, height: w.height, seed, tick: got.tick, bodies: got.enemies, pxPerL: got.pxPerL, mode, blood, brightnessPct: brightness, quality, counts: shot.counts, swings: shot.swings, knight: shot.knight, shapes: shot.shapes, want, ...(noCorner ? { stonesNoCorner: 'the dev page: the Rune Stone handed `arc` below 0 (not told), as with no word of its last corner' } : {}), ...(muteShapes.length ? { mutedShapes: { looks: muteShapes, by: 'the dev page: the shapes of those looks painted by nothing, for a still to be laid beside the one with them' } } : {}), ...(mute.length ? { mutedRings: { looks: mute, by: 'the dev page: those rings painted by nothing, for a still to be laid beside the one with them' } } : {}), ...motion, ...(smites ? { smites: { mode: smites, by: 'the dev page, not the scene: the scene lists the look smite itself where the event says smite (src/scenes/level/model.ts), so `event` changes no picture; `big` and `all` are not the rules' } } : {}), ...(reviveAs ? { reviveAs: { at: 'levelEarned', by: 'the dev page: a stand-in ride, the scene is handed a revived event in the place of each levelEarned of the report' } } : {}), ...(ringAs ? { ringAs: { look: ringAs[0], paintedAs: ringAs[1], by: 'the dev page: not the look of that event' } } : {}), ...(reduce ? { reduceMotion: { on: 'every ring', by: 'the dev page: the bit laid on a copy of each ring item; the scene sets it on the rider alone' } } : {}), ...(stunned ? { stun: stunned } : {}), recent, inView: bodies, sha256: save(file, shot.url) });
        console.log(`effects still: ${file}  ${w.width}x${w.height}  tick ${got.tick}, bodies ${got.enemies}, ${got.pxPerL.toFixed(2)} px a L; in the last half second: deaths ${recent.filter((d) => d.type === 'kill').length}, hits ${recent.filter((d) => d.type === 'hit').length}; stand-ins ${shot.counts.standIns}, pictures ${shot.counts.pictures}`);
      }
      await w.page.evaluate(() => { window.effectsDev.paint(true); window.effectsDev.stunHere(0); });
      if (a.whole) {
        // --whole: THE CONTROL of the trail's cap: the same tick with every stamp of the trail laid whole, and the reading of both (dev.ts, trailWhole, trailRead)
        const shot = await w.page.evaluate(() => { window.effectsDev.trailWhole(true); window.effectsDev.show(0); const url = window.effectsDev.png(0); window.effectsDev.trailWhole(false); window.effectsDev.show(0); return { url, read: window.effectsDev.trailRead() }; });
        const file = `${OUT}/level-${name}-t${tick}-whole.png`;
        facts.push({ file, window: name, width: w.width, height: w.height, seed, tick: got.tick, pxPerL: got.pxPerL, mode: 'the control: the stamps of the trail whole', want, weave: weaveAt, trail: shot.read, sha256: save(file, shot.url) });
        console.log(`effects still: ${file}  the trail read: ${JSON.stringify(shot.read)}`);
      }
      // --marks: says the shapes of the danger marks the ride's own enemies have laid up to the tick (dev.ts, marksSeen): what --mark can copy
      if (a.marks) console.log(`effects still: ${name}: danger marks of the ride up to tick ${got.tick}: ${JSON.stringify(await w.page.evaluate(() => window.effectsDev.marksSeen()))}`);
      // --mark circle,1.2,0.3,0.5[,live]: THE SHEET OF BUILD-44 (10), nothing of it in the game: a stand-in danger mark (dev.ts, markHere: a copy of the last
      // danger mark of that shape of the ride's own enemies, its middle so many L from the knight, that share of its tell spent) under the knight's ground looks,
      // the ground looks' layer shown at the scene's own strength and at each of --caps 0.45,0.55,0.65 (dev.ts, groundShownAs), and at each of them times
      // `effect_in_mark_alpha` (the strength BALANCE-weapons.md l.1210 names inside a mark; the sheet's script cuts that still in along the mark's rim), each
      // with the mark and without it, and with no ground look at all. Every still at the END of the tick (share 1), where the picture stands on the state's own places.
      if (typeof a.mark === 'string') {
        const [kind, dx, dy, share, live] = a.mark.split(',');
        const [built, inMark] = await w.page.evaluate(() => [window.effectsDev.number('weapon_ground_alpha_max'), window.effectsDev.number('effect_in_mark_alpha')]);
        const caps = [built, ...(typeof a.caps === 'string' ? a.caps.split(',').map(Number) : [])];
        const laid = await w.page.evaluate(([k, x, y, sh, l]) => window.effectsDev.markHere(k, x, y, sh, l), [kind, Number(dx), Number(dy), Number(share ?? 0.5), live === 'live']);
        const by = 'the dev page: a stand-in mark in a copy of the state and the ground looks\' layer shown at another strength than the scene\'s; not of a ride, nothing of it in the game';
        const rows = [{ key: 'none', shown: 0, cap: 0, inMark: false }];
        for (const cap of caps) { rows.push({ key: `cap${Math.round(cap * 100)}`, shown: cap, cap, inMark: false }); rows.push({ key: `cap${Math.round(cap * 100)}x`, shown: cap * inMark, cap, inMark: true }); }
        for (const row of rows) {
          for (const on of [true, false]) {
            const shot = await w.page.evaluate(([shown, mark, sum]) => {
              window.effectsDev.markShown(mark); window.effectsDev.groundShownAs(shown);
              const ground = sum ? window.effectsDev.groundSum([], 1) : null;
              const url = window.effectsDev.png(1);
              return { url, ground, mask: shown === 0 ? window.effectsDev.inMarkMask() : null, shownAt: window.effectsDev.groundShown(), knight: window.effectsDev.placesOf('rider'), shapes: window.effectsDev.shapesListed() };
            }, [row.shown, on, !on && row.shown > 0]);
            const file = `${OUT}/mark-${name}-t${tick}-${row.key}-${on ? 'mark' : 'bare'}.png`;
            // the scene's own answer for every pixel of this picture (dev.ts, inMarkMask): where a painter is told it lies inside a danger mark
            const maskFile = shot.mask ? `${OUT}/mark-${name}-t${tick}-inmark-${on ? 'mark' : 'bare'}.png` : null;
            if (maskFile) facts.push({ file: maskFile, window: name, tick: got.tick, mode: 'the scene\'s own inMark for every pixel of the still (src/scenes/level/in-mark.ts), white where yes', withTheStandInMark: on, sha256: save(maskFile, shot.mask) });
            facts.push({ file, window: name, width: w.width, height: w.height, seed, replay: typeof a.replay === 'string' ? a.replay : null, tick: got.tick, step: got.step, pxPerL: got.pxPerL, share: 1, mode: by, capAsked: row.cap, insideAMark: row.inMark, shownAsked: row.shown, shownAt: shot.shownAt, mark: on ? laid : null, ...(shot.ground ? { ground: shot.ground } : {}), knight: shot.knight, shapes: shot.shapes, builtCap: built, effectInMarkAlpha: inMark, sha256: save(file, shot.url) });
            console.log(`effects still: ${file}  shown at ${JSON.stringify(shot.shownAt)}${shot.ground ? `, on the bare floor ${shot.ground.mean.toFixed(3)} (${shot.ground.over} px over the built cap)` : ''}`);
          }
        }
        await w.page.evaluate(() => { window.effectsDev.markShown(false); window.effectsDev.groundShownAs(null); });
      }
      // --more 14940,14960: the same run ridden on to each later tick, the painted still alone
      let sparksSaid = null, marksSaid = null, wingsSaid = null, wingsLastSaid = null, wingBeatSaid = null, wingsRootedSaid = null, wingsToldSaid = null;
      for (const t of more) {
        // --wingsrooted reach: the same offer grown out to the blow's own reach (dev/wings.ts, WING_AT_REACH: a film's third pane)
        // --wingsrooted: THE LIGHT BEGUN AT THE WING, A SHEET'S ONE OFFER (dev.ts, wingsRooted): the look of the Holy line's sweep painted by the offer on the item the scene lists; said before the ride goes on
        if (a.wingsrooted && !wingsRootedSaid) wingsRootedSaid = { ...(await w.page.evaluate(([r]) => window.effectsDev.wingsRooted(r), [a.wingsrooted === 'reach'])), by: 'the dev page: the sheet\'s offer in the place of the game\'s own painter of the look; the item is the scene\'s; nothing of it in the game' };
        // --wingstold: THE GAME'S OWN PAINTER OF THE WING SWEEP'S LIGHT ON THE WORDS THE SCENE IS TO TELL, the page's stand-in (dev.ts, wingsTold; row O2121): said before the ride goes on
        if (a.wingstold && !wingsToldSaid) wingsToldSaid = await w.page.evaluate(() => window.effectsDev.wingsTold());
        // --wingslast built|fade|second,<at>,<spread>,<out>: THE WING SWEEP'S LIGHT OF A SHEET (dev.ts, wingsLast): the wings' boxes laid by the page at the tick <at>, as built or one of two offers; said before the ride goes on
        if (typeof a.wingslast === 'string' && !wingsLastSaid) { const [way, at0, sp, out] = a.wingslast.split(','); wingsLastSaid = { ...(await w.page.evaluate(([x, y, z, q]) => window.effectsDev.wingsLast(x, y, z, q), [way, Number(at0), Number(sp), Number(out)])), by: 'the dev page: the wings\' boxes as the rules lay them, into a copy of the list of shapes; the two offers are painted by the page; nothing of it in the game' }; }
        // --wingbeat <stage>,<at>: THE KNIGHT'S WING PLAYING ITS BEAT, a scratch film's (dev.ts, wingBeat): the rider's painter is given the Holy stage and the tick of the sweep; said before the ride goes on
        if (typeof a.wingbeat === 'string' && !wingBeatSaid) { const [stage, at0] = a.wingbeat.split(','); wingBeatSaid = { ...(await w.page.evaluate(([x, y]) => window.effectsDev.wingBeat(x, y), [Number(stage), Number(at0)])), by: 'the dev page: a proof hand to the rider\'s painter; the state is not touched; nothing of it in the game' }; }
        // --pulse 14880: at that tick the page shows the scene the steel line's pulse (dev.ts, pulseHere): said in the still's facts
        if (pulseAt > 0 && !pulsed && pulseAt <= t) {
          await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [pulseAt]);
          // --flash storm,holy,blight,spread,curse,return: the shapes the page shows the scene at the tick of --pulse in place of the steel line's pulse (dev.ts, flashHere)
          pulsed = flash.length
            ? { tick: pulseAt, laid: await w.page.evaluate(([f]) => window.effectsDev.flashHere(f), [flash]), by: 'the dev page, into a copy of the list of shapes: not of a ride' }
            : { tick: pulseAt, radiusL: await w.page.evaluate(() => window.effectsDev.pulseHere()), pushed: await w.page.evaluate(() => window.effectsDev.pulsed()), by: 'the dev page, into a copy of the list of shapes: no ride reaches the stage; a capsule of the look by every living body inside the radius (the pick until R114 rides), the bodies not moved' };
        }
        // --wings 1,1[,offer[,0.7]]: THE WINGS' TWINS OF A SHEET (dev.ts, wingsAs; with --flash holyUnder): the paint's and the light's share, the shape, the paint's share where no light is laid
        if (typeof a.wings === 'string' && !wingsSaid) { const [p, l, sh, pa] = a.wings.split(','); wingsSaid = { ...(await w.page.evaluate(([x, y, z, q]) => window.effectsDev.wingsAs(x, y, z, q), [Number(p), Number(l), sh === 'offer' ? 'offer' : 'game', pa === undefined ? 1 : Number(pa)])), by: 'the dev page: the wings\' boxes as twins on the ground under the marks, outside the ground looks\' capped layer; nothing of it in the game' }; }
        // --marksstand "circle,1.6,1.2,0.5;capsule,0,-1,0.5,quarter" [--marksfrom <a tellscan's json>]: A SHEET'S STAND-IN MARKS laid at the tick of --pulse (dev.ts, marksStand), copies of
        // the ride's own marks or of the copies a scan of another ride wrote; with them every later still is drawn once more WITHOUT them, as level-<window>-t<tick>-nomarks.png
        // --marksat 904 (a film's): the marks are laid at that tick, before the pulse, in place of at the pulse's (the ride must not have passed it: --tick below it)
        const marksAt = typeof a.marksat === 'string' ? Number(a.marksat) : -1;
        if (typeof a.marksstand === 'string' && !marksSaid && marksAt > 0 && marksAt <= t) {
          const here = await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [marksAt]);
          if (here.tick !== marksAt) { failed = true; console.error(`effects still: ${name}: --marksat ${marksAt}: the ride stands at tick ${here.tick}`); break; }
        }
        if (typeof a.marksstand === 'string' && !marksSaid && (marksAt > 0 ? marksAt <= t : pulsed)) {
          if (typeof a.marksfrom === 'string') { const given = JSON.parse(readFileSync(at(a.marksfrom), 'utf8')).copies; for (const c of given) await w.page.evaluate(([k, h, n]) => window.effectsDev.markGive(k, h, n), [c.kind, c.hazard, c.seen]); }
          const list = a.marksstand.split(';').map((row) => { const [kind, dx, dy, share, q] = row.split(','); return { kind, dxL: Number(dx), dyL: Number(dy), share: Number(share), quarter: q === 'quarter' }; });
          marksSaid = { laid: await w.page.evaluate(([ls]) => window.effectsDev.marksStand(ls), [list]), by: 'the dev page: stand-in danger marks in a copy of the state, standing where they were laid; they hurt nobody; not of a ride' };
        }
        // --hide mutation_holy,mutation_storm (for a sheet's twin alone): the shapes of those looks painted by nothing from here on (dev.ts, blowHidden), so that a still with them and
        // a still without, the same tick at the same share of it, tell what their painter laid and where: said in the still's facts (`hidden`). The first still of the job
        // lays it in its own draw (above, the row O3528); the tool calls `paint(true)` after that still, so it is laid here again for the later ones, as it always was
        if (typeof a.hide === 'string') await w.page.evaluate(([ls]) => { for (const l of ls) window.effectsDev.blowHidden(l); }, [a.hide.split(',')]);
        // --hiderider: laid before the FIRST still of the job (above, the row O3506), and it holds for every still of this loop
        // --riderbox (for a measure alone): the box the scene answers a painter for the knight where a mark's edges are painted is read and said in the still's facts (`riderBox`, L, and `riderBoxPx`)
        if (a.riderbox) await w.page.evaluate(() => window.effectsDev.riderBoxWatch());
        // --sparks small|foes --sparkskeep 0.75,1.3,0.1,0.5,0.3 --sparkspaint 0.7: A SHEET'S OFFER OF THE STORM LINE'S SPARKS, nothing of it in the game (dev.ts, sparksAs;
        // dev/sparks.ts): said in the still's facts (`sparks`, with the foes the stand-in scan reached)
        if (typeof a.sparks === 'string' && !sparksSaid) sparksSaid = { ...(await w.page.evaluate(([way, keep, paint]) => window.effectsDev.sparksAs(way, keep, paint), [a.sparks, String(a.sparkskeep ?? '').split(',').map(Number), Number(a.sparkspaint ?? 1)])), by: 'the dev page: a sheet\'s offer in the place of the game\'s painter of the look mutation_storm; nothing of it in the game' };
        // --rot ground|whole: the rot at every death of the ride, stood in by the page (dev.ts, RotMode): said in the still's facts (`rot`)
        // --rot none: the twin of a ride that carries the line itself (the Spiked Flail evolved): the game's own splash painted by nothing, nothing stood in
        if (typeof a.rot === 'string') await w.page.evaluate(([m]) => window.effectsDev.rot(m), [a.rot]);
        const on = stepsOn.length ? await w.page.evaluate(([n]) => window.effectsDev.rideOn(n), [t - (stepsOn[stepsOn.indexOf(t) - 1] ?? 0)]) : await w.page.evaluate(([x]) => window.effectsDev.rideToTick(x), [t]);
        // a still of a stand-in that stands at this tick (dev.ts, standsNow) is drawn at the tick's END, where the knight's picture stands on the place the stand-in was laid at: said in the still's facts (`share`)
        // --sum mutation_blight (or --sum true): with each later still the MEASURE of what the ground looks, and the looks named with them, lay together on the bare floor at that tick (dev.ts, groundSum), drawn at the still's own share of the tick: said in the still's facts (`ground`)
        const sumLooks = typeof a.sum === 'string' && a.sum !== 'true' ? a.sum.split(',') : [];
        // --endshare (a film's): EVERY later still is drawn at the tick's END, as the still of a stand-in's own tick is, so that a film of stills one a tick moves
        // by one tick between every two of them (without it the still of the stand-in's tick stands a tick AHEAD of its neighbours: a held picture in a film)
        const shot = await w.page.evaluate(([sum, looks, end]) => { const share = window.effectsDev.standsNow() || end ? 1 : 0; const counts = window.effectsDev.show(share); const out = { url: window.effectsDev.png(share), share, counts, inView: window.effectsDev.bodies(), swings: window.effectsDev.placesOf('swing'), knight: window.effectsDev.placesOf('rider'), shapes: window.effectsDev.shapesListed(), rot: window.effectsDev.rotSeen() }; return sum ? { ...out, ground: { ...window.effectsDev.groundSum(looks, share), with: looks } } : out; }, [a.sum !== undefined && a.sum !== false && a.sum !== 'false', sumLooks, !!a.endshare]);
        if (a.marks) console.log(`effects still: ${name}: danger marks of the ride up to tick ${on.tick}: ${JSON.stringify((await w.page.evaluate(() => window.effectsDev.marksSeen())).map((m) => `${m.kind} ${m.attack} seen ${m.seen}`))}; carried ${JSON.stringify((await w.page.evaluate(() => window.effectsDev.shapes())).build.map((b) => `${b.weapon} ${b.rank}`))}`);
        const file = stepsOn.length ? `${OUT}/level-${name}-t${tick}-step${t}-painted.png` : `${OUT}/level-${name}-t${t}-painted.png`;
        let nomarks = null;
        if (marksSaid) {
          nomarks = `${OUT}/level-${name}-t${t}-nomarks.png`;
          writeFileSync(at(nomarks), pngBytes(await w.page.evaluate(([sh]) => { const d = window.effectsDev; d.marksShown(false); const url = d.png(sh); d.marksShown(true); d.show(sh); return url; }, [shot.share])));
        }
        // --groundas 0.45,0 (a sheet's twins, nothing of it in the game): each later still once more with the ground looks' one layer shown at that strength in place of the
        // scene's own (dev.ts, groundShownAs; 0: no ground look at all), as level-<window>-t<tick>-ground<hundredths>.png, and with stand-in marks once more without them
        // (-ground<hundredths>-nomarks.png); the strength each was shown at is READ BACK FROM THE DRAWN TREE (dev.ts, groundShown) and said in the still's facts (`groundAs`),
        // with the scene's own for the painted still (`groundShownAt`) and the gems of the picture (`gems`: dev.ts, placesOf)
        let groundTwins = null, groundShownAt = null, smokeShownAt = null, gems = null;
        if (typeof a.groundas === 'string') {
          groundShownAt = await w.page.evaluate(() => window.effectsDev.groundShown());
          smokeShownAt = await w.page.evaluate(() => window.effectsDev.smokeShown());
          gems = await w.page.evaluate(() => window.effectsDev.placesOf('gem'));
          groundTwins = [];
          // `own`: the scene's own strength once more (no hand of the page on it), for its twins without the marks and with the hold off (-groundown-nomarks, -groundown-nodim)
          for (const g of a.groundas.split(',').map((x) => (x === 'own' ? null : Number(x)))) {
            const key = g === null ? 'groundown' : `ground${Math.round(g * 100)}`;
            const got2 = await w.page.evaluate(([sh, as, marks]) => { const d = window.effectsDev; d.groundShownAs(as); const url = d.png(sh); const shownAt = d.groundShown(); const smokeAt = d.smokeShown(); let bare = null, whole = null, wholeAt = null; if (marks) { d.marksShown(false); bare = d.png(sh); d.marksShown(true); d.dimShown(false); whole = d.png(sh); wholeAt = { ground: d.groundShown(), smoke: d.smokeShown() }; d.dimShown(true); } d.groundShownAs(null); d.show(sh); return { url, bare, whole, wholeAt, shownAt, smokeAt }; }, [shot.share, g, !!marksSaid]);
            const twin = `${OUT}/level-${name}-t${t}-${key}.png`;
            writeFileSync(at(twin), pngBytes(got2.url));
            const twinBare = got2.bare ? `${OUT}/level-${name}-t${t}-${key}-nomarks.png` : null;
            if (twinBare) writeFileSync(at(twinBare), pngBytes(got2.bare));
            // the red control of the hold inside a mark (dev.ts, dimShown; kit/REQUESTS.md R88): the same picture with the marks standing and the hold OFF (-ground<hundredths>-nodim.png)
            const twinWhole = got2.whole ? `${OUT}/level-${name}-t${t}-${key}-nodim.png` : null;
            if (twinWhole) writeFileSync(at(twinWhole), pngBytes(got2.whole));
            groundTwins.push({ asked: g === null ? 'own' : g, shownAt: got2.shownAt, smokeShownAt: got2.smokeAt, file: twin, ...(twinBare ? { nomarks: twinBare } : {}), ...(twinWhole ? { nodim: twinWhole, nodimShownAt: got2.wholeAt } : {}), by: 'the dev page: the ground looks\' layer shown at another strength than the scene\'s; nothing of it in the game' });
          }
        }
        // --censerdrift 0,1,2,3 --censerdriftfacts <json> (a sheet's panes, nothing of it in the game): THE CENSER'S CURLS LAID ONE BY ONE (dev.ts, censerDrift;
        // dev/drift.ts): each later still once more as a CUT about the knight at its own size (dev.ts, pngCut), the Censer's circle the scene lists painted by the
        // game's own painter (`own`), by each offer named (0: the eight pieces as the game lays its one frame), and with no ground look at all (`none`: the twin a
        // sheet's script measures the smoke against), as level-<window>-t<tick>-drift-<pane>.png; the game's own painter stands again after it. The facts say the
        // cut, what each pane was laid by and whether the copy of the pack holds the eight frames (--packed <a copy made by assets-src/fx-censer/drift_pack.py>).
        let censerDriftSaid = null;
        if (typeof a.censerdrift === 'string') {
          const DRIFT_CUT = 1.45; // PICK: the cut's half side as a share of the circle's radius, so that the whole ring and some floor about it show
          const curls = JSON.parse(readFileSync(String(a.censerdriftfacts), 'utf8')).curls;
          const where = await w.page.evaluate(() => { const d = window.effectsDev; const k = d.riderNow(); const cen = d.shapesListed().filter((x) => x.look === 'censer')[0]; return cen ? { px: k.px, py: k.py, pxPerL: k.pxPerL, sizeL: cen.sizeL } : null; });
          if (!where) throw new Error(`--censerdrift: the scene lists no Censer's circle at tick ${t}`);
          const half = Math.ceil(where.sizeL * where.pxPerL * DRIFT_CUT);
          const cx = Math.max(0, Math.min(w.width - 2 * half, Math.round(where.px) - half)), cy = Math.max(0, Math.min(w.height - 2 * half, Math.round(where.py) - half));
          const cut = [cx, cy, Math.min(2 * half, w.width), Math.min(2 * half, w.height)];
          const panes = [];
          for (const pane of ['own', ...a.censerdrift.split(','), 'none']) {
            const got3 = await w.page.evaluate(([sh, pn, cs, b]) => {
              const d = window.effectsDev;
              const said = pn === 'own' || pn === 'none' ? d.censerDrift(null) : d.censerDrift(Number(pn), cs);
              if (pn === 'none') d.groundShownAs(0);
              const url = d.pngCut(sh, b[0], b[1], b[2], b[3]);
              if (pn === 'none') d.groundShownAs(null);
              d.censerDrift(null);
              return { url, said };
            }, [shot.share, pane, curls, cut]);
            if (pane !== 'own' && pane !== 'none' && got3.said.frames !== curls.length) throw new Error(`--censerdrift: the pack holds ${got3.said.frames} of the ${curls.length} frames of the curls: --packed wants a copy made by assets-src/fx-censer/drift_pack.py`);
            const f3 = `${OUT}/level-${name}-t${t}-drift-${pane}.png`;
            writeFileSync(at(f3), pngBytes(got3.url));
            panes.push({ pane, file: f3, said: got3.said });
          }
          await w.page.evaluate(([sh]) => window.effectsDev.show(sh), [shot.share]);
          censerDriftSaid = { cut, sizeL: where.sizeL, pxPerL: where.pxPerL, riderPx: [where.px, where.py], panes, by: 'the dev page: the Censer\'s circle painted by a sheet\'s offer in the place of the game\'s own painter (dev/drift.ts); `own` is the game\'s own painter, `none` no ground look at all' };
        }
        const sparkFoes = sparksSaid || flash.includes('storm') ? await w.page.evaluate(() => window.effectsDev.sparkFoesSaid()) : null;
        const riderAt = await w.page.evaluate(() => window.effectsDev.riderNow());
        const riderBox = a.riderbox ? await w.page.evaluate(() => { const b = window.effectsDev.riderBoxSeen(); return b ? { box: b, px: window.effectsDev.pointsDrawn([{ x: b.x0, y: b.y0 }, { x: b.x1, y: b.y1 }]) } : null; }) : undefined;
        // what the scene's own item of the knight says of his last hit at this picture (dev.ts, riderHurt): for the question what draws his pale outline
        const riderHurt = await w.page.evaluate(() => window.effectsDev.riderHurt());
        // where the stand-in marks' middles fall in THIS picture by the scene's own camera and shake (dev.ts, pointsDrawn): what a sheet's script reads the drawn mark against
        const marksPx = marksSaid ? await w.page.evaluate(([ps]) => window.effectsDev.pointsDrawn(ps), [marksSaid.laid.map((m) => ({ x: m.shape.x ?? (m.shape.x0 + m.shape.x1) / 2, y: m.shape.y ?? (m.shape.y0 + m.shape.y1) / 2 }))]) : null;
        facts.push({ file, ...(stepsOn.length ? { stepsOn: t } : {}), ...(veer ? { veer: { fromTick: veer[0], degreesALeg: veer[1], stampsALeg: veer[2], said: 'the dev page: its rider rides straight legs from that tick, each turned so from the leg before (dev.ts, veer): another ride than without' } } : {}), ...(noCorner ? { stonesNoCorner: 'the dev page: the Rune Stone handed `arc` below 0 (not told), as with no word of its last corner' } : {}), ...(muteShapes.length ? { mutedShapes: { looks: muteShapes, by: 'the dev page: the shapes of those looks painted by nothing, for a still to be laid beside the one with them' } } : {}), ...(censerDriftSaid ? { censerDrift: censerDriftSaid } : {}), ...(nomarks ? { nomarks } : {}), ...(groundTwins ? { groundAs: groundTwins, groundShownAt, smokeShownAt, gems } : {}), ...(marksSaid ? { marks: marksSaid, marksPx } : {}), ...(wingsSaid ? { wings: wingsSaid } : {}), ...(wingsLastSaid ? { wingsLast: wingsLastSaid } : {}), ...(wingsRootedSaid ? { wingsRooted: wingsRootedSaid, wingsRootedSeen: await w.page.evaluate(() => window.effectsDev.wingsRootedSeen()) } : {}), ...(wingBeatSaid ? { wingBeat: wingBeatSaid } : {}), ...(wingsToldSaid ? { wingsTold: wingsToldSaid, wingsToldSeen: await w.page.evaluate(() => window.effectsDev.wingsToldSeen()) } : {}), ...(riderBox !== undefined ? { riderBox } : {}), ...(sparksSaid ? { sparks: sparksSaid } : {}), ...(sparkFoes ? { sparkFoes } : {}), ...(a.hiderider ? { riderHidden: true } : {}), riderAt, riderHurt, window: name, width: w.width, height: w.height, seed, tick: on.tick, bodies: on.enemies, pxPerL: on.pxPerL, mode: 'painted', share: shot.share, ...(shot.ground ? { ground: shot.ground } : {}), blood, brightnessPct: brightness, counts: shot.counts, swings: shot.swings, knight: shot.knight, shapes: shot.shapes, want, ...(typeof a.hide === 'string' ? { hidden: { looks: a.hide.split(','), by: 'the dev page: the shapes of those looks painted by nothing, for a still to be laid beside the one with them' } } : {}), ...(mute.length ? { mutedRings: { looks: mute, by: 'the dev page: those rings painted by nothing, for a still to be laid beside the one with them' } } : {}), ...motion, ...(smites ? { smites: { mode: smites, by: 'the dev page, not the scene: the scene lists the look smite itself where the event says smite (src/scenes/level/model.ts), so `event` changes no picture; `big` and `all` are not the rules' } } : {}), ...(reviveAs ? { reviveAs: { at: 'levelEarned', by: 'the dev page: a stand-in ride, the scene is handed a revived event in the place of each levelEarned of the report' } } : {}), ...(ringAs ? { ringAs: { look: ringAs[0], paintedAs: ringAs[1], by: 'the dev page: not the look of that event' } } : {}), ...(reduce ? { reduceMotion: { on: 'every ring', by: 'the dev page: the bit laid on a copy of each ring item; the scene sets it on the rider alone' } } : {}), ...(pulsed ? { pulse: pulsed } : {}), ...(typeof a.rot === 'string' ? { rot: { mode: a.rot, deaths: shot.rot, by: a.rot === 'none' ? 'the dev page, the control of a measure: the word of the rot that the scene lays on a death\'s burst is taken off before the painter, so the game\'s own splash is painted by nothing; nothing is stood in' : 'the dev page, not a ride: the Blightborn spread stood in at every death of the ride, in a copy of the list of shapes; with `whole` the word on the burst that the scene will lay itself' } } : {}), inView: shot.inView, sha256: save(file, shot.url) });
        console.log(`effects still: ${file}  ${w.width}x${w.height}  tick ${on.tick}`);
      }
      // --carried: what the page's rider carries at the tick and the last ticks at which a shape of each weapon began (to find a throw for a clip)
      if (a.carried) {
        const g = await w.page.evaluate(() => window.effectsDev.shapes());
        const last = {};
        for (const x of g.begun) (last[x.weapon] ??= []).push(x.tick);
        console.log(`effects still: ${name}: carried ${JSON.stringify(g.build)}; shapes begun, the last ticks by weapon: ${JSON.stringify(Object.fromEntries(Object.entries(last).map(([k, v]) => [k, [...new Set(v)].slice(-8)])))}`);
      }
      // --pops true: every pop of a Dead Fuse the page saw of the ride up to the tick (to find one, and a chain, for a film)
      if (a.pops) console.log(`effects still: ${name}: pops of a Dead Fuse up to tick ${tick}: ${JSON.stringify((await w.page.evaluate(() => window.effectsDev.pops())).map((p) => `${p.id} at ${p.at} seen ${p.seen}${p.link ? ' link' : ''} r ${p.r} px ${p.px},${p.py}${p.inView ? '' : ' out'}`))}`);
      // --lonepop "dx,dy;dx,dy" [--lonepopagos 1,6,13] [--lonepopid 0]: A CLEAN LONE POP (the lead's order of Dec 6, 2026, 8:14 AM MT: "a clean lone pop at 100 and
      // 300 percent on the palest and the darkest floor (a ride of your own making, the marks painter's dashes off), so that "empty" is judged on a picture"): at the
      // tick, for each place (so many L from the knight) and each age in ticks, one picture with a STAND-IN pop (dev.ts, popHere: the game's own painter, the card's
      // own radius, no Sapper of the ride and no spark of the marks' painter) and one picture of the same tick with none, both at the tick's END, where the picture
      // stands on the state's own places. READ BACK FROM THE DRAWN PICTURES: the pixels that differ and their box; on the age the flash is at its largest, the middle
      // of the pixels the pop made over FLASH_OVER lighter (the flash's own disc) against the place it was laid at (0 wanted); and the bare floor's mean lightness in
      // the pop's disc. <out>/lone-<window>.json says all of it. Not of a ride: said there.
      if (typeof a.lonepop === 'string') {
        const { decodePng } = await import('../../../../tools/lib/png.mjs');
        const places = a.lonepop.split(';').map((q) => q.split(',').map(Number));
        const agos = (typeof a.lonepopagos === 'string' ? a.lonepopagos : '1,6,13').split(',').map(Number);
        const popId = typeof a.lonepopid === 'string' ? Number(a.lonepopid) : 0;
        const FLASH_OVER = 60;
        const lum = (d, j) => 0.2126 * d[j] + 0.7152 * d[j + 1] + 0.0722 * d[j + 2];
        await w.page.evaluate(() => { window.effectsDev.tellDeadFuses(); window.effectsDev.popsCleared(); });
        const bareUrl = await w.page.evaluate(() => window.effectsDev.png(1));
        const bareBytes = pngBytes(bareUrl), bare = decodePng(bareBytes).data;
        const bareFile = `${OUT}/lone-${name}-t${tick}-bare.png`;
        writeFileSync(at(bareFile), bareBytes);
        const say = { window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, tick, pxPerL: got.pxPerL, by: 'the dev page: a stand-in pop in a copy of the state (dev.ts, popHere), painted by the game\'s painter; not of a ride', flashOver: FLASH_OVER, bare: { file: bareFile, sha256: createHash('sha256').update(bareBytes).digest('hex') }, places: [] };
        for (let i = 0; i < places.length; i++) {
          const [dx, dy] = places[i];
          const row = { place: i, dxL: dx, dyL: dy, stills: [] };
          for (const ago of agos) {
            const shot = await w.page.evaluate(([dx, dy, ago, id]) => { const d = window.effectsDev; const laid = d.popHere(dx, dy, ago, id); const url = d.png(1); d.popsCleared(); return { laid, url }; }, [dx, dy, ago, popId]);
            const bytes = pngBytes(shot.url), on = decodePng(bytes).data;
            let differs = 0, x0 = w.width, y0 = w.height, x1 = -1, y1 = -1, n = 0, sx = 0, sy = 0, floor = 0, floorN = 0;
            const { px: cx, py: cy, rPx } = shot.laid;
            for (let p = 0, j = 0; p < w.width * w.height; p++, j += 4) {
              const x = p % w.width, y = (p - x) / w.width;
              if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= rPx * rPx) { floor += lum(bare, j); floorN++; }
              if (on[j] === bare[j] && on[j + 1] === bare[j + 1] && on[j + 2] === bare[j + 2]) continue;
              differs++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
              if (lum(on, j) - lum(bare, j) > FLASH_OVER) { n++; sx += x + 0.5; sy += y + 0.5; }
            }
            const file = `${OUT}/lone-${name}-t${tick}-p${i}-a${ago}.png`;
            writeFileSync(at(file), bytes);
            row.floorLightness = floorN ? Math.round((floor / floorN) * 100) / 100 : null;
            row.stills.push({ ago, laid: shot.laid, file, sha256: createHash('sha256').update(bytes).digest('hex'), differsPx: differs, box: differs ? [x0, y0, x1, y1] : null, flashPx: n, flashMiddle: n ? [Math.round((sx / n) * 100) / 100, Math.round((sy / n) * 100) / 100] : null, flashOffLaidPx: n ? [Math.round((sx / n - cx) * 100) / 100, Math.round((sy / n - cy) * 100) / 100] : null });
            console.log(`effects still: ${file}  a stand-in pop ${ago} ticks old at ${cx},${cy} r ${rPx} px; differs from the bare still on ${differs} px${n ? `; the flash's middle ${(sx / n - cx).toFixed(2)},${(sy / n - cy).toFixed(2)} px off the place laid (${n} px)` : ''}; the bare floor's lightness in its disc ${row.floorLightness}`);
          }
          say.places.push(row);
        }
        writeFileSync(at(`${OUT}/lone-${name}.json`), JSON.stringify(say, null, 1) + '\n');
      }
      // --heap <ticks>: THE HEAP OF A CHAIN OF DEAD FUSES, MEASURED ON THE DRAWN PICTURES (the lead's order of Dec 6, 2026, 6:58 AM MT: "ONE still at the heap's
      // brightest step with the share of the window it covers MEASURED, and one where a danger mark in its tell lies under the heap ... say by the marks' own
      // judge whether the mark is still read"). On each of so many ticks from the tick, of ONE ride, four pictures of the same tick: with the pops and the
      // marks (`on`), without the pops (`off`), and each of the two without the enemies' danger marks and shots (`onBare`, `offBare`; dev.ts, dangerShown).
      // THE HEAP is the pixels of `on` that differ from `off` by over HEAP_OVER (the three colours' differences added, of 765); its share of the window is
      // said for every tick, and the tick of the largest share is kept as "the brightest step" (PICK of this script: the step on which the heap covers most).
      // THE MARKS UNDER IT: the pixels of `off` that differ from `offBare` (the marks' own paint) and lie in the heap; the tick with the most of them is kept.
      // For that tick the marks' own screen (tools/lib/mark-floor.mjs, screenOf, with the plan's numbers and the palette in use, as tools/mark-floor.mjs
      // reads them) is run on (`on`, `onBare`) and on (`off`, `offBare`), and of the dark edge's pixels under the heap those still of the edge's colour
      // in `on` are counted. <out>/heap-<window>.json says every tick; the pictures of the two kept ticks are written beside it.
      // --heapmarkat <tick> [--heapmark circle] [--heapmarkshare 0.5]: on that tick four pictures more with a STAND-IN mark (dev.ts, markHere: a copy of the
      // ride's last danger mark of that shape, that share of its tell spent) laid with its middle on the middle of the pops going on: the worst place a
      // warning can lie. It is read back from the DRAWN pictures alone (the same screen, the same counts). Not of a ride: said in the json (`standInUnder`).
      // --heapnone <tick>: on that tick one picture more with the pops' own hazards left out too (whose picture a thing at a pop is).
      if (typeof a.heap === 'string') {
        const { decodePng } = await import('../../../../tools/lib/png.mjs');
        const markFloor = await import('../../../../tools/lib/mark-floor.mjs');
        const { screenOf, lineOf, COLOUR_NEAR } = markFloor;
        const { howOf } = await import('../../../../tools/mark-floor.mjs');
        const how = howOf(ROOT);
        const HEAP_OVER = 24;
        const px = w.width * w.height;
        const markAt = typeof a.heapmarkat === 'string' ? Number(a.heapmarkat) : -1;
        const markKind = typeof a.heapmark === 'string' ? a.heapmark : 'circle';
        const markShare = typeof a.heapmarkshare === 'string' ? Number(a.heapmarkshare) : 0.5;
        const noneAt = typeof a.heapnone === 'string' ? Number(a.heapnone) : -1;
        const near = (d, j, c) => Math.abs(d[j] - c[0]) <= COLOUR_NEAR && Math.abs(d[j + 1] - c[1]) <= COLOUR_NEAR && Math.abs(d[j + 2] - c[2]) <= COLOUR_NEAR;
        const sums = (bytes) => {
          const on = decodePng(bytes.on).data, off = decodePng(bytes.off).data, offBare = decodePng(bytes.offBare).data;
          let heap = 0, any = 0, marks = 0, both = 0, x0 = w.width, y0 = w.height, x1 = -1, y1 = -1;
          for (let p = 0, j = 0; p < px; p++, j += 4) {
            const dd = Math.abs(on[j] - off[j]) + Math.abs(on[j + 1] - off[j + 1]) + Math.abs(on[j + 2] - off[j + 2]);
            const inHeap = dd > HEAP_OVER;
            if (dd > 0) any++;
            const mark = off[j] !== offBare[j] || off[j + 1] !== offBare[j + 1] || off[j + 2] !== offBare[j + 2];
            if (mark) marks++;
            if (inHeap) { heap++; const x = p % w.width, y = (p - x) / w.width; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (mark) both++; }
          }
          return { heapPx: heap, heapShare: heap / px, differsPx: any, differsShare: any / px, heapBox: heap ? [x0, y0, x1, y1] : null, marksPx: marks, marksUnderHeapPx: both };
        };
        // the marks' own screen on the pair with the heap and on the pair without it, and the edges' pixels under the heap counted on the drawn pictures
        const judged = (bytes, words) => {
          const pic = (n) => decodePng(bytes[n]);
          const on = pic('on'), onBare = pic('onBare'), off = pic('off'), offBare = pic('offBare');
          const withHeap = screenOf(on, onBare, how), withNone = screenOf(off, offBare, how);
          let edge = 0, edgeUnder = 0, edgeRead = 0, edgeUnderRead = 0, pale = 0, paleUnder = 0, paleRead = 0, paleUnderRead = 0;
          for (let p = 0, j = 0; p < px; p++, j += 4) {
            if (off.data[j] === offBare.data[j] && off.data[j + 1] === offBare.data[j + 1] && off.data[j + 2] === offBare.data[j + 2]) continue;
            const dd = Math.abs(on.data[j] - off.data[j]) + Math.abs(on.data[j + 1] - off.data[j + 1]) + Math.abs(on.data[j + 2] - off.data[j + 2]);
            if (near(off.data, j, how.rim)) { edge++; const read = near(on.data, j, how.rim); if (read) edgeRead++; if (dd > HEAP_OVER) { edgeUnder++; if (read) edgeUnderRead++; } }
            if (near(off.data, j, how.bright)) { pale++; const read = near(on.data, j, how.bright); if (read) paleRead++; if (dd > HEAP_OVER) { paleUnder++; if (read) paleUnderRead++; } }
          }
          // READ THROUGH THE HEAP (PICK of this script; the screen itself counts only pixels still of the mark's two colours, so a covered edge falls out of it
          // and cannot fail it): every pixel of the dark edge as the marks painted it (`off`) with its nearest pixel of the pale edge within the plan's
          // distance; the two are read again at the same two places on the picture WITH the heap, and the pair counts as read where their contrast there
          // (the screen's own luminance and ratio) is at least the plan's least.
          const { luminance, ratioOf } = markFloor;
          const reach = Math.floor(how.law.near), limit = how.law.near * how.law.near;
          const paleAt = new Uint8Array(px);
          const darks = [];
          for (let p = 0, j = 0; p < px; p++, j += 4) {
            if (off.data[j] === offBare.data[j] && off.data[j + 1] === offBare.data[j + 1] && off.data[j + 2] === offBare.data[j + 2]) continue;
            if (near(off.data, j, how.bright)) paleAt[p] = 1;
            if (near(off.data, j, how.rim)) darks.push(p);
          }
          let pairs = 0, readOff = 0, readOn = 0, pairsUnder = 0, readOnUnder = 0;
          const lum = (d, p) => luminance(d[p * 4], d[p * 4 + 1], d[p * 4 + 2]);
          for (const p of darks) {
            const x = p % w.width, y = (p - x) / w.width;
            let best = -1, bestD = Infinity;
            for (let dy = -reach; dy <= reach; dy++) {
              const yy = y + dy; if (yy < 0 || yy >= w.height) continue;
              for (let dx = -reach; dx <= reach; dx++) {
                const xx = x + dx; if (xx < 0 || xx >= w.width) continue;
                const dd = dx * dx + dy * dy;
                if (dd > limit || dd >= bestD || !paleAt[yy * w.width + xx]) continue;
                bestD = dd; best = yy * w.width + xx;
              }
            }
            if (best < 0) continue;
            pairs++;
            if (ratioOf(lum(off.data, p), lum(off.data, best)) >= how.law.least) readOff++;
            const ok = ratioOf(lum(on.data, p), lum(on.data, best)) >= how.law.least;
            if (ok) readOn++;
            const j = p * 4;
            if (Math.abs(on.data[j] - off.data[j]) + Math.abs(on.data[j + 1] - off.data[j + 1]) + Math.abs(on.data[j + 2] - off.data[j + 2]) > HEAP_OVER) { pairsUnder++; if (ok) readOnUnder++; }
          }
          const readThrough = { pairs, least: how.law.least, readWithNoHeap: readOff, readWithTheHeap: readOn, shareWithTheHeap: pairs ? readOn / pairs : 0, pairsUnderTheHeap: pairsUnder, readUnderTheHeap: readOnUnder };
          return {
            judgeWithTheHeap: { line: lineOf(`${words}, the heap over the marks`, how.palette, how.rim, how.law, withHeap), ...withHeap },
            judgeWithNoHeap: { line: lineOf(`${words}, no heap`, how.palette, how.rim, how.law, withNone), ...withNone },
            darkEdge: { px: edge, stillOfItsColourPx: edgeRead, underTheHeapPx: edgeUnder, underTheHeapStillOfItsColourPx: edgeUnderRead },
            paleEdge: { px: pale, stillOfItsColourPx: paleRead, underTheHeapPx: paleUnder, underTheHeapStillOfItsColourPx: paleUnderRead },
            readThrough,
          };
        };
        const keep = (which, t, bytes, names) => {
          const files = {};
          for (const n of names) { const f = `${OUT}/heap-${name}-${which}-t${t}-${n}.png`; writeFileSync(at(f), bytes[n]); files[n] = { file: f, sha256: createHash('sha256').update(bytes[n]).digest('hex') }; }
          return files;
        };
        const four = ['on', 'onBare', 'off', 'offBare'];
        await w.page.evaluate(() => window.effectsDev.tellDeadFuses());
        const rows = [];
        let brightest = null, under = null, standIn = null, none = null;
        for (let i = 0; i < Number(a.heap); i++) {
          const t = tick + i + 1;
          const got4 = await w.page.evaluate(([t, markAt, markKind, markShare, noneAt, k]) => {
            const d = window.effectsDev; d.rideToTick(t);
            const take = () => {
              d.fusesShown(true); d.dangerShown(true); const on = d.png(0);
              d.fusesShown(false); const off = d.png(0);
              d.dangerShown(false); const offBare = d.png(0);
              d.fusesShown(true); const onBare = d.png(0);
              d.dangerShown(true);
              return { on, off, offBare, onBare };
            };
            const out = { ...take(), pops: d.popsNow() };
            if (t === noneAt) { d.fusesShown(false); d.dangerShown(false, true); out.offNone = d.png(0); d.dangerShown(true); d.fusesShown(true); }
            if (t === markAt && out.pops.length) {
              // a STAND-IN mark (dev.ts, markHere: a copy of the ride's last danger mark of that shape) with its middle on the middle of the pops going on
              const at0 = d.markHere(markKind, 0, 0, markShare);
              const mx = out.pops.reduce((s, p) => s + p.px, 0) / out.pops.length, my = out.pops.reduce((s, p) => s + p.py, 0) / out.pops.length;
              out.mark = d.markHere(markKind, (mx - at0.px[0]) / k, (my - at0.px[1]) / k, markShare);
              out.markAsked = [mx, my];
              out.standIn = take();
              d.markShown(false);
            }
            return out;
          }, [t, markAt, markKind, markShare, noneAt, got.pxPerL]);
          const bytes = Object.fromEntries(four.map((n) => [n, pngBytes(got4[n])]));
          const row = { tick: t, pops: got4.pops.length, popsAt: got4.pops, ...sums(bytes) };
          rows.push(row);
          if (!brightest || row.heapPx > brightest.row.heapPx) brightest = { row, bytes };
          if (!under || row.marksUnderHeapPx > under.row.marksUnderHeapPx) under = { row, bytes };
          if (got4.standIn) { const b = Object.fromEntries(four.map((n) => [n, pngBytes(got4.standIn[n])])); standIn = { row: { tick: t, pops: got4.pops.length, mark: got4.mark, markAskedPx: got4.markAsked, ...sums(b) }, bytes: b }; }
          if (got4.offNone) none = { tick: t, bytes: { ...bytes, offNone: pngBytes(got4.offNone) } };
        }
        const say = { window: name, width: w.width, height: w.height, seed, level: typeof a.level === 'string' ? a.level : null, fromTick: tick, ticks: Number(a.heap), pxPerL: got.pxPerL, heapOver: HEAP_OVER, palette: how.palette, rows };
        if (brightest) say.brightest = { ...brightest.row, files: keep('brightest', brightest.row.tick, brightest.bytes, ['on', 'off']) };
        if (under && under.row.marksUnderHeapPx > 0) say.marksUnder = { ...under.row, files: keep('mark', under.row.tick, under.bytes, four), ...judged(under.bytes, `${name} tick ${under.row.tick}, the ride's own marks`) };
        if (standIn) say.standInUnder = { ...standIn.row, files: keep('standin', standIn.row.tick, standIn.bytes, four), ...judged(standIn.bytes, `${name} tick ${standIn.row.tick}, a STAND-IN mark laid on the heap's middle`) };
        if (none) say.none = { tick: none.tick, files: keep('none', none.tick, none.bytes, ['on', 'off', 'offBare', 'offNone']) };
        writeFileSync(at(`${OUT}/heap-${name}.json`), JSON.stringify(say, null, 1) + '\n');
        console.log(`effects still: ${name}: the heap over ${rows.length} ticks from ${tick}: the largest share ${brightest ? (brightest.row.heapShare * 100).toFixed(2) : 'none'} percent of the window at tick ${brightest?.row.tick}; the most of the marks' paint under it ${under?.row.marksUnderHeapPx} px at tick ${under?.row.tick}`);
        for (const m of [say.marksUnder, say.standInUnder]) if (m) { console.log(`effects still: ${m.judgeWithTheHeap.line}`); console.log(`effects still: ${m.judgeWithNoHeap.line}`); console.log(`effects still: dark edge ${JSON.stringify(m.darkEdge)}, pale edge ${JSON.stringify(m.paleEdge)}, read through ${JSON.stringify(m.readThrough)}`); }
      }
      // --clip 4 [--ways t52]: the frames of that many seconds from the tick in every window asked (<out>/clip-<window>/), one a tick; --ways t52: the page tells
      // the game's painter the way of the ride's glaives as the scene's T52 rev will (dev.ts, tellGlaiveWays). No film is committed.
      if (clipS > 0) {
        if (a.ways === 't52') await w.page.evaluate(() => window.effectsDev.tellGlaiveWays());
        // --fuses true: the page shows the scene the Dead Fuse's pops of the ride as the scene will list them (dev.ts, tellDeadFuses)
        if (a.fuses) await w.page.evaluate(() => window.effectsDev.tellDeadFuses());
        const dir = `${OUT}/clip-${name}`;
        rmSync(at(dir), { recursive: true, force: true });
        mkdirSync(at(dir), { recursive: true });
        for (let i = 0; i < clipS * got.hz; i++) {
          const url = await w.page.evaluate(([t]) => { window.effectsDev.rideToTick(t); return window.effectsDev.png(0); }, [tick + i + 1]);
          writeFileSync(at(`${dir}/${String(i).padStart(4, '0')}.png`), pngBytes(url));
        }
        const carried = await w.page.evaluate(() => { const g = window.effectsDev.shapes(); return { build: g.build, begun: g.begun }; });
        const begunIn = carried.begun.filter((x) => x.tick > tick && x.tick <= tick + clipS * got.hz);
        facts.push({ clip: dir, window: name, width: w.width, height: w.height, frames: clipS * got.hz, perSecond: got.hz, fromTick: tick, want, ways: a.ways === 't52' ? 'told by the dev page as the scene\'s T52 rev will' : 'as the scene of this main tells them', build: carried.build, begunInTheClip: begunIn });
        console.log(`effects still: ${name}: carried ${JSON.stringify(carried.build)}; shapes begun in the clip: ${JSON.stringify(begunIn.map((x) => `${x.tick} ${x.weapon} ${x.kind}`))}`);
        console.log(`effects still: ${dir}: ${clipS * got.hz} frames, one a tick, from tick ${tick}`);
      }
      if (w.errors.length) { failed = true; console.error(`effects still: errors of the page at ${name}: ${w.errors.join(' | ')}`); }
      if (w.outside.length) failed = true;
      await w.context.close();
    }
  }
  // one FACTS file a tick: a later run of the same tick (another window, blood off) adds to it; a file made again replaces its line
  const factsFile = at(`${OUT}/FACTS${a.strips ? '-strips' : a.rings ? '-rings' : tick > 0 ? `-t${tick}` : ''}.json`);
  let before = [];
  if (existsSync(factsFile)) {
    const old = JSON.parse(readFileSync(factsFile, 'utf8'));
    if (old.seed === seed && (old.replay ?? null) === (typeof a.replay === 'string' ? a.replay : null)) before = old.stills.filter((o) => !facts.some((n) => (n.file ?? n.clip) === (o.file ?? o.clip)));
  }
  writeFileSync(factsFile, JSON.stringify({ browser: version, drawing, seed, field: typeof a.field === 'string' ? a.field : 'own', replay: typeof a.replay === 'string' ? a.replay : null, ...(replay ? { rideAs } : {}), stills: [...before, ...facts] }, null, 2) + '\n');
  console.log(`effects still: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
