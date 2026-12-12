// THE ICE COMING AND A DEATH IN IT, ON A REAL RIDE, TICK BY TICK (the keeper's row O1216; work/manager/BUILD-53.md
// point 6 (d): "and one strip of ticks of the ice coming, of its end at the thaw and of a death in it, where the plan
// has the shell `crack that shell into small faceted ice glints` (ENEMIES-behaviours.md l.65)"). The thaw has its own
// strip (thaw-ride-still.mjs, assets-src/body-ice/thaw-ride-proof.py); this one is the other two.
//   node src/world/bodies/dev/ice-come-still.mjs [--cases wide,phoneUpright] [--out out/work/bodies/come]
// THE LEVEL IS THE GAME'S, THE HOLD THE RULES' OWN: the real level of land 1 on the page of the bodies (dev.ts: the
// game's painted floor, marks, effects, knight and great bodies, the real rules, the scene's own list), a STORED RIDE of
// the repo played step for step; the hold is the Stillwater Phial's, the death the rules' own. Nothing is written into
// the rules and no item is made by the page.
// WHICH RIDE, WHICH STEP, WHICH BODIES: found at each run with the rules alone (phial-scan.mjs, scanRide, fullestFreeze:
// the fullest Freeze by a Phial among the case's rides, as thaw-ride-still.mjs finds it), then that ride played once
// more with the rules alone through the hold: THE COMING is followed on the regular body held at the touch that has the
// most held neighbours (the ice coming on a pack); THE DEATH on the regular body that dies while held (held and living on
// one tick, not living on the next, before the thaw's tick) with the FEWEST living bodies about it, so that the eye
// can tell its death from its neighbours'. No step, tick or id is typed.
// THE STILLS, each a cut of the window round the place the body stood (the window's own px, no zoom; dev.ts, cut):
// `come-<k>` for the ticks COME about the touch (k below 0: before it), `death-<k>` for the ticks DEATH about the
// death (k -1: the last picture of the body held and living). Of each tick what the page says of the body (dev.ts,
// groundOf: held, frozen; null where the rules hold it no longer among the living). Facts to <out>/COME.json.
// assets-src/body-ice/come-proof.py makes the sheet and the record of them.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { openRules, readReplay } from '../../../../tools/lib/replay-run.mjs';
import { fullestFreeze, scanRide } from './phial-scan.mjs';

const a = args();
const cfg = config();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies/come';
/** The rides of a window, as thaw-ride-still.mjs names them. */
const judgedOf = (end) => readdirSync(at('judged')).filter((f) => f.startsWith('la1-') && f.endsWith(`-${end}.json`)).sort().map((f) => `judged/${f}`);
const CASES = {
  wide: { window: 'wide', rides: ['replays/la1-1-none-seed-0.json', ...judgedOf('wide')] },
  phoneUpright: { window: 'phoneUpright', rides: judgedOf('phone-upright') },
};
const NAMES = typeof a.cases === 'string' ? a.cases.split(',') : Object.keys(CASES);
for (const name of NAMES) if (!CASES[name]) throw new Error(`there is no case "${name}" (${Object.keys(CASES).join(', ')})`);
/**
 * The strip's own, no number of the game: the ticks about the touch and about the death that are cut (in ticks of the
 * rules; the death's run past the plan's longest word of a frost death's rest, read by the eye on the strip); the cut
 * round a body in body radii, wide and tall, and how far over the foot its middle lies; how near a neighbour is, in
 * body radii (the four as thaw-ride-still.mjs has them).
 */
const COME = [-2, -1, 0, 1, 2, 3, 4, 5, 6, 8, 12];
const DEATH = [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 30, 45, 60, 90];
const CUT_WIDE = 7, CUT_TALL = 7, CUT_UP = 1.6, NEAR = 5;
const BEFORE = -Math.min(...COME), AFTER = Math.max(...DEATH);
/** The form of a body of the pack, as the rules name it. */
const REGULAR = 'regular';

/** The ride played with the rules alone from before its Freeze at `step` through the hold and the death's ticks after it: of each body held in view at the touch, its state tick by tick. */
function follow(rules, path, step) {
  const { sim, data } = rules;
  const file = readReplay(path).replay;
  const inputs = new Map();
  for (const i of file.inputs) { const { tick, ...body } = i; if (!inputs.has(tick)) inputs.set(tick, []); inputs.get(tick).push(body); }
  const run = sim.createSim(file.start, file.seed, file.capRow, sim.buildModules(), { data, buildCommit: file.buildCommit ?? '' });
  const inView = (st, e) => Math.abs(e.pos.x - st.view.x) < st.view.w / 2 && Math.abs(e.pos.y - st.view.y) < st.view.h / 2;
  const ticks = [];
  const note = (s) => {
    const st = run.state;
    const bodies = new Map();
    for (const e of st.enemies) bodies.set(e.id, { x: e.pos.x, y: e.pos.y, radius: e.radius, form: e.form, living: !e.gone && e.hp > 0, held: e.stunUntil > st.clock.tick, inView: inView(st, e) });
    ticks.push({ step: s, tick: st.clock.tick, view: { x: st.view.x, y: st.view.y, w: st.view.w, h: st.view.h }, bodies });
  };
  for (let s = 0; s < step - 1 - BEFORE; s++) run.step(inputs.get(s) ?? []);
  let touch = null, until = null;
  for (let s = step - 1 - BEFORE; s < file.steps; s++) {
    run.step(inputs.get(s) ?? []);
    note(s + 1);
    if (s + 1 === step) {
      touch = run.state.clock.tick;
      const held = run.state.enemies.filter((e) => !e.gone && e.hp > 0 && e.stunUntil > touch && inView(run.state, e));
      const count = new Map();
      for (const e of held) count.set(e.stunUntil, (count.get(e.stunUntil) ?? 0) + 1);
      until = [...count.entries()].sort((x, y) => y[1] - x[1])[0][0];
    }
    if (until !== null && run.state.clock.tick >= until + AFTER) break;
  }
  return { touch, until, ticks, steps: file.steps };
}

// THE RIDES, THE STEPS AND THE BODIES, FOUND (the rules alone, before any page is opened)
{
  const rules = await openRules();
  try {
    for (const name of NAMES) {
      const c = CASES[name];
      let best = null;
      for (const ride of c.rides) {
        const f = fullestFreeze(scanRide(rules, ride));
        console.log(`bodies ice come: ${name}: ${ride}: ${f === null ? 'touches no Stillwater Phial' : `its fullest Freeze by a Phial at step ${f.step}, ${f.heldInView} held in view of ${f.inView}`}`);
        if (f !== null && (best === null || f.heldInView > best.f.heldInView)) best = { ride, f };
      }
      if (best === null) { c.notHad = `no stored ride of this window touches a Stillwater Phial (${c.rides.join(', ') || 'no ride'})`; console.log(`bodies ice come: ${name}: NOT HAD: ${c.notHad}`); continue; }
      c.ride = best.ride;
      c.step = best.f.step;
      c.followed = follow(rules, c.ride, c.step);
      console.log(`bodies ice come: ${name}: FOUND by the rules alone in ${c.ride}: the Phial touched at step ${c.step} (tick ${c.followed.touch}), the hold ends on tick ${c.followed.until}`);
    }
  } finally { await rules.close(); }
}
const HAD = NAMES.filter((name) => CASES[name].notHad === undefined);

const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', 'out/work/bodies/pack', '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at('out/work/bodies/.vite'),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const tree = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const dirty = spawnSync('git', ['status', '--porcelain', '--', 'src', 'assets-src', 'pipeline/art/pack.mjs'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const facts = { tree: `${tree}${dirty ? `, with these files not of that tree: ${dirty.split('\n').map((l) => l.slice(3)).join(', ')}` : ', no uncommitted file of src/ or assets-src/'}`, browser: version, drawing, page: 'Vite\'s dev server, not the built site', come: COME, death: DEATH, notHad: Object.fromEntries(NAMES.filter((n) => CASES[n].notHad).map((n) => [n, CASES[n].notHad])), cases: {} };
let failed = false;
const fail = (text) => { failed = true; console.error(`bodies ice come: ${text}`); };
try {
  mkdirSync(at(OUT), { recursive: true });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  for (const name of HAD) {
    const c = CASES[name], f = c.followed;
    const { width, height } = cfg.windows[c.window];
    const file = JSON.parse(readFileSync(at(c.ride), 'utf8'));
    const tickAt = (tick) => f.ticks.find((t) => t.tick === tick);
    const kOf = (t) => Math.max(width / t.view.w, height / t.view.h);
    const at0 = tickAt(f.touch);
    const boxOf = (t, stood) => {
      // the cut's sides are those of the touch's picture at every tick (one size a body)
      const w = Math.round(CUT_WIDE * stood.radius * kOf(at0)), h = Math.round(CUT_TALL * stood.radius * kOf(at0));
      const px = width / 2 + (stood.x - t.view.x) * kOf(t), py = height / 2 + (stood.y - t.view.y) * kOf(t);
      return { x: Math.round(px - w / 2), y: Math.round(py - CUT_UP * stood.radius * kOf(t) - h / 2), w, h };
    };
    const inside = (b) => b.x >= 0 && b.y >= 0 && b.x + b.w <= width && b.y + b.h <= height;
    const near = (t, id, ok) => { const me = t.bodies.get(id); return [...t.bodies.entries()].filter(([o, b]) => o !== id && ok(b) && Math.hypot(b.x - me.x, b.y - me.y) < NEAR * me.radius).length; };
    const heldLiving = (b) => b !== undefined && b.living && b.held && b.inView;
    // the strips follow a body of the pack: a regular (the form the rules give it), no elite and no great body
    const ofThePack = (b) => b.form === REGULAR;
    // THE COMING: held at the touch, living and in view at every one of its ticks, its cut inside the window at each
    const comeTicks = COME.map((k) => ({ k, t: tickAt(f.touch + k) }));
    const comers = comeTicks.some((x) => !x.t) ? [] : [...at0.bodies.keys()].filter((id) => heldLiving(at0.bodies.get(id)) && ofThePack(at0.bodies.get(id))
      && comeTicks.every((x) => { const b = x.t.bodies.get(id); return b !== undefined && b.living && b.inView && (x.k < 0 ? !b.held : b.held) && inside(boxOf(x.t, at0.bodies.get(id))); }));
    // THE DEATH: held and living in view on one tick, not living on the next, before the hold's end; its cut inside the window at every one of its ticks
    const deaths = [];
    for (const t of f.ticks) {
      if (t.tick <= f.touch || t.tick >= f.until) continue;
      const was = tickAt(t.tick - 1);
      for (const [id, b0] of was.bodies) {
        if (!heldLiving(b0) || !ofThePack(b0)) continue;
        const b = t.bodies.get(id);
        if (b !== undefined && b.living) continue;
        const span = DEATH.map((k) => ({ k, t: tickAt(t.tick + k) }));
        if (span.some((x) => !x.t || !inside(boxOf(x.t, b0)))) continue;
        deaths.push({ id, tick: t.tick, stood: b0, neighbours: near(was, id, (o) => o.living), span });
      }
    }
    if (comers.length === 0) { fail(`${name}: no body held at the touch lives free before it and held after it in view, its cut inside the window, through the ticks ${COME.join(' ')}`); continue; }
    if (deaths.length === 0) { fail(`${name}: no body dies while held in view with its cut inside the window through the ticks ${DEATH.join(' ')} (the ride's ${f.steps} steps)`); continue; }
    const comer = [...comers].sort((x, y) => near(at0, y, heldLiving) - near(at0, x, heldLiving) || x - y)[0];
    const death = [...deaths].sort((x, y) => x.neighbours - y.neighbours || x.tick - y.tick || x.id - y.id)[0];
    console.log(`bodies ice come: ${name}: the coming on body ${comer} (${near(at0, comer, heldLiving)} held neighbours; ${comers.length} fit); the death of body ${death.id} on tick ${death.tick}, ${death.tick - f.touch} ticks into the hold (${death.neighbours} living bodies about it; ${deaths.length} deaths in the hold fit)`);
    // every picture asked, in the order of the ride's steps
    const jobs = [
      ...comeTicks.map((x) => ({ what: `come-${x.k}`, strip: 'come', k: x.k, t: x.t, id: comer, stood: at0.bodies.get(comer) })),
      ...death.span.map((x) => ({ what: `death-${x.k}`, strip: 'death', k: x.k, t: x.t, id: death.id, stood: death.stood })),
    ].sort((x, y) => x.t.step - y.t.step);

    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
      return url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:') ? route.continue() : route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`${base}/src/world/bodies/dev/index.html`);
    await page.waitForFunction(() => Boolean(window.bodiesDev), null, { timeout: 120000 });
    await page.evaluate(() => window.bodiesDev.load());
    const marks = await page.evaluate(() => { window.bodiesDev.floorOn(); return window.bodiesDev.marksOn(); });
    const game = await page.evaluate(() => window.bodiesDev.gameOn());
    await page.evaluate((r) => window.bodiesDev.startReplay(r), file);
    const before = await page.evaluate((n) => { window.bodiesDev.replayTo(n); return window.bodiesDev.heldNow(); }, c.step - 1 - BEFORE);
    const w = {
      window: c.window, width, height, ride: c.ride, seed: file.seed, capRow: file.capRow, marks, game,
      touch: { step: c.step, tick: f.touch, until: f.until }, pxPerL: before.pxPerL,
      coming: { id: comer, heldNeighbours: near(at0, comer, heldLiving), fit: comers.length, radiusL: at0.bodies.get(comer).radius, cuts: [] },
      dying: { id: death.id, tick: death.tick, intoTheHold: death.tick - f.touch, livingNeighbours: death.neighbours, fit: deaths.length, radiusL: death.stood.radius, cuts: [] },
    };
    for (const j of jobs) {
      const now = await page.evaluate(([n, id]) => { const r = window.bodiesDev.replayTo(n); return { tick: r.tick, body: window.bodiesDev.groundOf(id), held: window.bodiesDev.heldNow().held.find((h) => h.id === id) ?? null }; }, [j.t.step, j.id]);
      if (now.tick !== j.t.tick) throw new Error(`${name}: step ${j.t.step} is tick ${now.tick} on the page and ${j.t.tick} by the rules alone`);
      const b = boxOf(j.t, j.stood);
      const url = await page.evaluate(([x, y, bw, bh]) => window.bodiesDev.cut(0, x, y, bw, bh), [b.x, b.y, b.w, b.h]);
      const bytes = pngBytes(url);
      const path = `${OUT}/come-${name}-${j.what}.png`;
      writeFileSync(at(path), bytes);
      const by = j.t.bodies.get(j.id);
      const cutOf = { k: j.k, tick: j.t.tick, step: j.t.step, file: path, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'), box: b, rules: by === undefined ? null : { living: by.living, held: by.held }, page: now.body === null ? null : { held: now.body.held, frozen: now.body.frozen } };
      if (now.held !== null) { const s = j.strip === 'come' ? w.coming : w.dying; s.look = now.held.look; s.form = now.held.form; s.part = now.held.part; s.baked = now.held.baked; }
      (j.strip === 'come' ? w.coming : w.dying).cuts.push(cutOf);
    }
    // the rules hold the body from the touch's tick; the scene is handed the word `frozen` of it from the tick after (read on the page, kept in the facts)
    for (const x of w.coming.cuts) if (x.page === null || (x.k !== 0 && x.page.frozen !== (x.k > 0))) fail(`${name}: tick ${x.k} of the coming: the page shows the body ${x.page === null ? 'not at all' : x.page.frozen ? 'frozen' : 'not frozen'}`);
    w.coming.shownFrozenFrom = w.coming.cuts.find((x) => x.page.frozen)?.k ?? null;
    facts.cases[name] = w;
    console.log(`bodies ice come: ${name}: ${c.ride}: ${w.coming.cuts.length} cuts of the coming (${w.coming.part}), ${w.dying.cuts.length} of the death (${w.dying.part}); ${w.pxPerL.toFixed(2)} px a L`);
    if (errors.length) fail(`the page said: ${errors.join(' | ')}`);
    await context.close();
    writeFileSync(at(`${OUT}/COME.json`), JSON.stringify(facts, null, 1) + '\n');
  }
  console.log(`bodies ice come: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
