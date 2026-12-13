// THE THAW ON A REAL RIDE (the lead's bod162, Dec 9, 2026, 9:12 PM MT: "one sheet of a thaw on a real ride, the ice as
// it breaks and falls, in the four windows as your disk allows"; kit/REQUESTS.md R211: the scene lists the item
// `status`, `thawed` of a living body whose hold is over). The real level of land 1 on the page of the bodies (dev.ts):
// the game's own painted floor, marks, effects, knight and great bodies, the real rules, the scene's own list. THE HOLD
// IS THE RULES' OWN: the Stillwater Phial touched in a STORED RIDE of the repo that the page plays step for step; the
// thaw is the end of that hold, on the tick the rules end it. Nothing is written into the rules and no item is made by
// the page: what is drawn is what the scene lists.
//   node src/world/bodies/dev/thaw-ride-still.mjs [--cases wide,ipad,phoneUpright,phoneSideways] [--out out/work/bodies/thawride] [--found <a former run's FOUND.json>]
// WHICH RIDE, WHICH STEP, WHICH BODIES: found at each run with the rules alone (phial-scan.mjs, scanRide, fullestFreeze:
// the fullest Freeze by a Phial among the case's rides, as ice-phial.mjs finds it), then that ride played once more
// with the rules alone through the hold's end: the tick the most bodies held in view are held until is THE THAW'S TICK,
// and the bodies followed are of those who live and stay in view through the thaw's ticks: the one with the most such
// neighbours (a pack that thaws at once) and the one with the fewest (a body alone). No step, tick or id is typed.
// A case whose rides touch no Phial is NOT HAD and said so in the facts.
// THE STILLS, each a cut of the window round the place the body STOOD (the ice falls there; the window's own px, no
// zoom), by dev.ts `cut`:
//  - `held`: the last picture of the hold;
//  - `motion-<k>`: tick k of the thaw, k from 0 to the thaw's ticks (the last is the first picture after it);
//  - `reduce-<k>`: the same tick with the scene's Reduce Motion on for that picture alone;
//  - `gone-0`: the thaw's first tick with the item `thawed` laid by nobody (dev.ts, hold): the ice gone in one picture,
//    as the game drew a hold's end before the item was listed;
// and of each case the whole window at `held` and at the thaw's middle tick. Of each tick: how many items `thawed` the
// scene handed the painter and how many pictures and shapes it laid (dev.ts, thawSeen). Facts to <out>/THAW-RIDE.json.
// The page is served by Vite's dev server (not the built site).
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
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies/thawride';
/** The rides of a window: ice-phial.mjs's own for the three it measures; the iPad's are the judged rides of land 1 of that window. */
const judgedOf = (end) => readdirSync(at('judged')).filter((f) => f.startsWith('la1-') && f.endsWith(`-${end}.json`)).sort().map((f) => `judged/${f}`);
const CASES = {
  wide: { window: 'wide', rides: ['replays/la1-1-none-seed-0.json', ...judgedOf('wide')] },
  ipad: { window: 'ipad', rides: judgedOf('ipad') },
  phoneUpright: { window: 'phoneUpright', rides: judgedOf('phone-upright') },
  phoneSideways: { window: 'phoneSideways', rides: [...judgedOf('phone-sideways'), 'src/world/bodies/dev/rides/la1-1-none-seed-20261203-phone-sideways.json'] },
};
const FOUND = typeof a.found === 'string' ? JSON.parse(readFileSync(at(a.found), 'utf8')) : {};
const NAMES = typeof a.cases === 'string' ? a.cases.split(',') : Object.keys(CASES);
for (const name of NAMES) if (!CASES[name]) throw new Error(`there is no case "${name}" (${Object.keys(CASES).join(', ')})`);
/**
 * The page's own, no number of the game: how many ticks past the thaw's tick the rules are followed before the page is
 * asked how long a thaw is (the page's answer must be shorter, or the run stops); the cut round a body, in body
 * radii, wide and tall, and how far over the foot its middle lies; how near a neighbour is, in body radii.
 */
const FOLLOW = 60, CUT_WIDE = 7, CUT_TALL = 7, CUT_UP = 1.6, NEAR = 5;

/** The ride played with the rules alone to its Freeze at `step` and on: the thaw's tick and, of each body held in view until it, its place tick by tick. */
function follow(rules, path, step, width, height) {
  const { sim, data } = rules;
  const file = readReplay(path).replay;
  const inputs = new Map();
  for (const i of file.inputs) { const { tick, ...body } = i; if (!inputs.has(tick)) inputs.set(tick, []); inputs.get(tick).push(body); }
  const run = sim.createSim(file.start, file.seed, file.capRow, sim.buildModules(), { data, buildCommit: file.buildCommit ?? '' });
  for (let s = 0; s < step; s++) run.step(inputs.get(s) ?? []);
  const inView = (st, e) => Math.abs(e.pos.x - st.view.x) < st.view.w / 2 && Math.abs(e.pos.y - st.view.y) < st.view.h / 2;
  const touch = run.state.clock.tick;
  const held = run.state.enemies.filter((e) => !e.gone && e.hp > 0 && e.stunUntil > touch && inView(run.state, e));
  const count = new Map();
  for (const e of held) count.set(e.stunUntil, (count.get(e.stunUntil) ?? 0) + 1);
  const until = [...count.entries()].sort((x, y) => y[1] - x[1])[0][0];
  const ids = held.filter((e) => e.stunUntil === until).map((e) => e.id);
  const ticks = [];
  for (let s = step; s < file.steps && run.state.clock.tick < until + FOLLOW; s++) {
    run.step(inputs.get(s) ?? []);
    const st = run.state, k = Math.max(width / st.view.w, height / st.view.h);
    const bodies = new Map();
    for (const e of st.enemies) if (ids.includes(e.id) && !e.gone && e.hp > 0) bodies.set(e.id, { x: e.pos.x, y: e.pos.y, radius: e.radius, held: e.stunUntil > st.clock.tick, inView: inView(st, e) });
    ticks.push({ step: s + 1, tick: st.clock.tick, view: { x: st.view.x, y: st.view.y, k }, bodies });
  }
  return { touch, until, ids, ticks, steps: file.steps };
}

// THE RIDES, THE STEPS AND THE THAW'S TICK, FOUND (the rules alone, before any page is opened)
{
  const rules = await openRules();
  try {
    for (const name of NAMES) {
      const c = CASES[name];
      let best = null;
      // a former run's find of this case (--found <its FOUND.json>): its ride and step are taken and no ride is played
      // through to find them; the page proves below that the step is a touch of a Phial on this tree, or the run fails
      if (FOUND[name]) { best = { ride: FOUND[name].ride, f: { step: FOUND[name].step } }; c.foundBy = `a former run of this script (${a.found}): its ride and step, proved a touch of a Phial on this tree by the page`; }
      else c.foundBy = `this run, by the rules alone: the fullest Freeze by a Phial of ${c.rides.length} stored rides`;
      for (const ride of FOUND[name] ? [] : c.rides) {
        const f = fullestFreeze(scanRide(rules, ride));
        console.log(`bodies thaw ride: ${name}: ${ride}: ${f === null ? 'touches no Stillwater Phial' : `its fullest Freeze by a Phial at step ${f.step}, ${f.heldInView} held in view of ${f.inView}`}`);
        if (f !== null && (best === null || f.heldInView > best.f.heldInView)) best = { ride, f };
      }
      if (best === null) {
        c.notHad = `no stored ride of this window touches a Stillwater Phial (played with the rules alone: ${c.rides.join(', ') || 'no ride'})`;
        console.log(`bodies thaw ride: ${name}: NOT HAD: ${c.notHad}`);
        continue;
      }
      c.ride = best.ride;
      c.step = best.f.step;
      const { width, height } = cfg.windows[c.window];
      c.followed = follow(rules, c.ride, c.step, width, height);
      console.log(`bodies thaw ride: ${name}: FOUND by the rules alone in ${c.ride}: the Phial touched at step ${c.step} (tick ${c.followed.touch}); ${c.followed.ids.length} bodies in view are held until tick ${c.followed.until}, THE THAW'S TICK`);
    }
  } finally { await rules.close(); }
}
const HAD = NAMES.filter((name) => CASES[name].notHad === undefined);
mkdirSync(at(OUT), { recursive: true });
writeFileSync(at(`${OUT}/FOUND.json`), JSON.stringify(Object.fromEntries(HAD.map((n) => [n, { ride: CASES[n].ride, step: CASES[n].step }])), null, 1) + '\n');
if (HAD.length === 0) throw new Error(`no case of ${NAMES.join(', ')} touches a Stillwater Phial: there is no thaw to show`);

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
const facts = {
  tree: `${tree}${dirty ? `, with these files not of that tree: ${dirty.split('\n').map((l) => l.slice(3)).join(', ')}` : ', no uncommitted file of src/ or assets-src/'}`,
  browser: version, drawing, page: 'Vite\'s dev server, not the built site', cut: { wide: CUT_WIDE, tall: CUT_TALL, up: CUT_UP, near: NEAR, in: 'body radii' },
  cases: {}, notHad: Object.fromEntries(NAMES.filter((n) => CASES[n].notHad !== undefined).map((n) => [n, CASES[n].notHad])),
};
let failed = false;
const fail = (line) => { failed = true; console.error(`bodies thaw ride: ${line}`); };
try {
  mkdirSync(at(OUT), { recursive: true });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  for (const name of HAD) {
    const c = CASES[name], f = c.followed;
    const { width, height } = cfg.windows[c.window];
    const file = JSON.parse(readFileSync(at(c.ride), 'utf8'));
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
    const life = await page.evaluate(() => { window.bodiesDev.thawSeen(); return window.bodiesDev.iceCost().thaw.ticks; });
    if (!(life < FOLLOW)) throw new Error(`the thaw lasts ${life} ticks and the rules were followed ${FOLLOW} ticks past it: raise FOLLOW`);
    // THE BODIES FOLLOWED: held in view until the thaw's tick, living and in view through the thaw's ticks and one more,
    // their cut inside the window at every one of those ticks
    const at0 = f.ticks.find((t) => t.tick === f.until - 1), span = f.ticks.filter((t) => t.tick >= f.until - 1 && t.tick <= f.until + life);
    if (!at0 || span.length !== life + 2) { fail(`${name}: the ride ${c.ride} ends before the thaw of tick ${f.until} is over (its ${f.steps} steps)`); await context.close(); continue; }
    const boxOf = (t, stood) => {
      // the cut's sides are those of the hold's last picture at every tick (the view's zoom may move by the tick: one size a body)
      const w = Math.round(CUT_WIDE * stood.radius * at0.view.k), h = Math.round(CUT_TALL * stood.radius * at0.view.k);
      const px = width / 2 + (stood.x - t.view.x) * t.view.k, py = height / 2 + (stood.y - t.view.y) * t.view.k;
      return { x: Math.round(px - w / 2), y: Math.round(py - CUT_UP * stood.radius * t.view.k - h / 2), w, h };
    };
    const inside = (b) => b.x >= 0 && b.y >= 0 && b.x + b.w <= width && b.y + b.h <= height;
    const lasting = f.ids.filter((id) => span.every((t) => t.bodies.get(id)?.inView === true));
    const fit = lasting.filter((id) => span.every((t) => inside(boxOf(t, at0.bodies.get(id)))));
    const near = (id) => { const me = at0.bodies.get(id); return lasting.filter((o) => o !== id && Math.hypot(at0.bodies.get(o).x - me.x, at0.bodies.get(o).y - me.y) < NEAR * me.radius).length; };
    if (fit.length === 0) { fail(`${name}: no body held until tick ${f.until} lives and stays in view, its cut inside the window, through the thaw (${lasting.length} live and stay in view)`); await context.close(); continue; }
    const byNear = [...fit].sort((x, y) => near(y) - near(x) || x - y);
    const spots = [...new Set([byNear[0], byNear[byNear.length - 1]])].map((id) => ({ id, neighbours: near(id), stood: at0.bodies.get(id) }));

    await page.evaluate((r) => window.bodiesDev.startReplay(r), file);
    const before = await page.evaluate((n) => { window.bodiesDev.replayTo(n); return window.bodiesDev.heldNow(); }, c.step - 1);
    const touch = await page.evaluate((n) => { window.bodiesDev.replayTo(n); return window.bodiesDev.heldNow(); }, c.step);
    if (!(touch.held.length > before.held.length && touch.phials < before.phials)) { fail(`${name}: step ${c.step} of ${c.ride} is no touch of a Phial on this tree (held ${before.held.length} to ${touch.held.length}, Phials ${before.phials} to ${touch.phials})`); await context.close(); continue; }
    for (const s of spots) { const b = touch.held.find((h) => h.id === s.id); s.look = b?.look ?? null; s.form = b?.form ?? null; s.part = b?.part ?? null; s.baked = b?.baked ?? null; }
    const w = {
      window: c.window, width, height, ride: c.ride, foundBy: c.foundBy, seed: file.seed, capRow: file.capRow, marks, game,
      touch: { step: c.step, tick: touch.tick, heldBefore: before.held.length, held: touch.held.length, heldInView: touch.held.filter((h) => h.inView).length, phialsBefore: before.phials, phials: touch.phials },
      thaw: { tick: f.until, step: at0.step + 1, ticks: life, heldInViewUntilIt: f.ids.length, liveInViewThroughIt: lasting.length, cutInsideTheWindow: fit.length },
      pxPerL: touch.pxPerL, spots: spots.map((s) => ({ id: s.id, look: s.look, form: s.form, part: s.part, baked: s.baked, neighbours: s.neighbours, stoodL: { x: s.stood.x, y: s.stood.y }, radiusL: s.stood.radius, cuts: {} })),
      whole: {}, ticks: [],
    };
    const save = (fileName, url) => {
      const bytes = pngBytes(url);
      writeFileSync(at(`${OUT}/${fileName}`), bytes);
      return { file: `${OUT}/${fileName}`, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') };
    };
    /** The cuts of every spot in the picture as it is drawn now (dev.ts, cut: one picture a cut), named `what`. */
    const cuts = async (t, what) => {
      for (let i = 0; i < spots.length; i++) {
        const b = boxOf(t, spots[i].stood);
        const url = await page.evaluate(([x, y, bw, bh]) => window.bodiesDev.cut(0, x, y, bw, bh), [b.x, b.y, b.w, b.h]);
        w.spots[i].cuts[what] = { ...save(`thawride-${name}-spot${i + 1}-${what}.png`, url), box: b };
      }
    };
    // THE TELLING OF THE HOLD'S END BEFORE IT (kit/REQUESTS.md R212; ../ice.ts, HOLD_END): the hold's last calm picture and
    // the two ticks of the telling the ice stands widest aside at, one to each side (the page's own list of the shift,
    // iceCost().hold.shiftOfBox), each with motion and with the scene's Reduce Motion on for the still. Same tick, same
    // rules, same scene: what differs between the two ways is the telling alone, and nothing differs on the calm tick.
    const tell = await page.evaluate(() => { const h = window.bodiesDev.iceCost().hold; return { ticks: h.tellTicks, shift: h.shiftOfBox }; });
    const most = tell.shift.indexOf(Math.max(...tell.shift)), least = tell.shift.indexOf(Math.min(...tell.shift));
    const tellAt = [{ what: 'calm', tick: f.until - tell.ticks - 1 }, ...[most, least].sort((x, y) => x - y).map((spent) => ({ what: `tell-${spent}`, spent, tick: f.until - tell.ticks + spent }))]
      .map((x) => ({ ...x, t: f.ticks.find((t) => t.tick === x.tick) }));
    const tellOut = tellAt.find((x) => !x.t || spots.some((sp) => !inside(boxOf(x.t, sp.stood)) || x.t.bodies.get(sp.id)?.held !== true));
    if (tellOut) w.telling = { notHad: `tick ${tellOut.tick} of the hold (${tellOut.what}): a followed body is not held yet, or its cut is not inside the window` };
    else {
      w.telling = { ticks: tell.ticks, cuts: [] };
      for (const x of tellAt) {
        const now = await page.evaluate(([n, ids]) => { const r = window.bodiesDev.replayTo(n); return { tick: r.tick, bodies: ids.map((id) => window.bodiesDev.groundOf(id)) }; }, [x.t.step, spots.map((sp) => sp.id)]);
        if (now.tick !== x.tick || now.bodies.some((b) => b === null || !b.held || !b.frozen)) { fail(`${name}: tick ${x.tick} (${x.what}): a followed body is not held and shown frozen on the page: ${JSON.stringify(now.bodies)}`); break; }
        await cuts(x.t, x.what);
        await page.evaluate(() => window.bodiesDev.reduceMotionIs(true));
        await cuts(x.t, x.what.replace(/^(calm|tell)/, '$1reduce'));
        await page.evaluate(() => window.bodiesDev.reduceMotionIs(false));
        w.telling.cuts.push({ what: x.what, tick: x.tick, step: x.t.step, ...(x.spent === undefined ? {} : { spent: x.spent, shiftOfBox: tell.shift[x.spent] }) });
      }
    }
    // THE HOLD'S LAST PICTURE
    const last = await page.evaluate(([n, ids]) => { const r = window.bodiesDev.replayTo(n); return { tick: r.tick, bodies: ids.map((id) => window.bodiesDev.groundOf(id)) }; }, [at0.step, spots.map((s) => s.id)]);
    if (last.tick !== f.until - 1 || last.bodies.some((b) => b === null || !b.held || !b.frozen)) { fail(`${name}: at step ${at0.step} (tick ${last.tick}) a followed body is not held and shown frozen on the page: ${JSON.stringify(last.bodies)}`); await context.close(); continue; }
    await cuts(at0, 'held');
    await page.evaluate(() => window.bodiesDev.reduceMotionIs(true));
    await cuts(at0, 'heldreduce');
    await page.evaluate(() => window.bodiesDev.reduceMotionIs(false));
    // what the scene itself still draws as a stand-in in this picture's run (a fresh eye meets them in the cuts)
    w.standIns = await page.evaluate(() => window.bodiesDev.standInsLeft());
    w.whole.held = save(`thawride-${name}-whole-held.png`, await page.evaluate(() => window.bodiesDev.png(0)));
    // THE THAW, TICK BY TICK
    const middle = Math.floor(life / 2);
    for (let k = 0; k <= life; k++) {
      const t = span[k + 1];
      const now = await page.evaluate(([n, ids]) => {
        const b = window.bodiesDev;
        const r = b.replayTo(n);
        b.thawSeen(); b.show(0); const motion = b.thawSeen();
        b.reduceMotionIs(true); b.show(0); const reduce = b.thawSeen(); b.reduceMotionIs(false);
        return { tick: r.tick, motion, reduce, bodies: ids.map((id) => b.groundOf(id)) };
      }, [t.step, spots.map((s) => s.id)]);
      if (now.tick !== f.until + k) throw new Error(`${name}: step ${t.step} is tick ${now.tick} on the page and ${f.until + k} by the rules alone`);
      if (now.bodies.some((b) => b === null || b.frozen)) fail(`${name}: tick ${k} of the thaw: a followed body does not live free on the page: ${JSON.stringify(now.bodies)}`);
      w.ticks.push({ k, tick: now.tick, step: t.step, listed: now.motion.items, pictures: now.motion.pictures, shapes: now.motion.shapes, reduceListed: now.reduce.items, reducePictures: now.reduce.pictures, reduceShapes: now.reduce.shapes, bodies: now.bodies });
      await cuts(t, `motion-${k}`);
      await page.evaluate(() => window.bodiesDev.reduceMotionIs(true));
      await cuts(t, `reduce-${k}`);
      await page.evaluate(() => window.bodiesDev.reduceMotionIs(false));
      if (k === 0) {
        const off = await page.evaluate(() => window.bodiesDev.hold(['thaw']));
        await cuts(t, 'gone-0');
        await page.evaluate(() => window.bodiesDev.hold([]));
        w.heldBack = off;
      }
      if (k === middle) w.whole.middle = { k, ...save(`thawride-${name}-whole-motion-${k}.png`, await page.evaluate(() => window.bodiesDev.png(0))) };
    }
    facts.cases[name] = w;
    console.log(`bodies thaw ride: ${name}: ${c.ride}: thaw of tick ${f.until} (${life} ticks; ${touch.pxPerL.toFixed(2)} px a L): items listed a tick ${w.ticks.map((t) => t.listed).join(' ')}; pictures laid ${w.ticks.map((t) => t.pictures).join(' ')}; under Reduce Motion ${w.ticks.map((t) => t.reducePictures).join(' ')}; bodies followed ${w.spots.map((s) => `${s.id} (${s.look}, ${s.neighbours} near)`).join(', ')}`);
    if (errors.length) fail(`the page said: ${errors.join(' | ')}`);
    await context.close();
    writeFileSync(at(`${OUT}/THAW-RIDE.json`), JSON.stringify(facts, null, 1) + '\n');
  }
  writeFileSync(at(`${OUT}/THAW-RIDE.json`), JSON.stringify(facts, null, 1) + '\n');
  console.log(`bodies thaw ride: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
