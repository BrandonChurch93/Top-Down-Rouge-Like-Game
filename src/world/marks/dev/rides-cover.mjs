// How much of a hurting mark the bodies' pictures cover in the stored rides (the lead's order of Dec 4,
// 2026, 1:19 PM MT: "from the stored rides (read only), for every tick on which a hurting mark is live: the
// share of the mark that bodies' pictures cover; say the median, the worst tick, and on how many ticks of
// how many more than half and more than nine tenths is covered, per ride and window; by geometry of the
// drawn boxes or by stills, your pick, and say which").
//
//   node src/world/marks/dev/rides-cover.mjs [--rides <file>,<file>] [--step <L>] [--from <step>] [--to <step>] [--out <file.json>] [--unproved] [--masks <folder>]
//   node src/world/marks/dev/rides-cover.mjs --dense <folder of pack-still.mjs --lay dense> [--step <L>] [--masks <folder>]
//
// MY PICK: geometry, of the pixels of each drawn box that are opaque in the frame itself (dev/cover.ts;
// dev/frame-masks.py makes the masks first), with the boxes' own count beside it as the most it could be.
// Each ride (every file of replays/ and judged/ where none is named) is played headless on the rules of
// this tree, read only (tools/lib/replay-run.mjs; a replay the rules or the data have left is refused, as
// tools/replay.mjs refuses it). After each step the scene's own model lists the picture of that tick
// (alpha 1, a capture's still); each row of the kind `hazard` (a mark that hurts) is laid by the marks'
// painter and each body by its own, and the mark's places on a lattice of the ground (`--step`, STEP where
// none is given) are counted: in the window's view, under a body's box, under a body's opaque pixel.
// `--unproved` plays a ride the rules refuse: its stored inputs on this tree, which is no longer the ride
// that was stored (the bodies and the marks go another way from the first tick the data differ in), and
// every line of it says so. For a trial of the tool; no number of it is the stored rides'.
// WHOSE BODY: a mark the rules give to a body (Hazard.ownerId, an enemy's) is counted a second time with
// that body's own pictures left out (dev/tick-cover.ts, `others`): what the OTHER bodies cover. A runner
// on its own lane hides its own strike; this says how much of the cover is that. A mark whose owner is
// not among the bodies listed (a boss's, a dead body's) has the one count for both.
// A hazard's row says its phase: `live` is the strike (what the lead's words ask), `tell` the warning
// before it; both are counted, each by itself.
//
// What is not counted, said here so that no line says more than was measured: the knight and his mount,
// shots, effects, numbers and the HUD lie over a mark too and are no "bodies' pictures"; a body's contact
// shadow darkens a mark and hides none of it (it is laid under half strength, cover.ts HIDES); the ice of a
// held body is of code and is not counted.
//
// `--dense` holds the geometry against drawn stills: the state of the densest pack's dev page (dev/
// pack-state.ts, the very state dev/pack.ts draws) is read the same way, and its share is set beside the
// share dense-sheet.py reads from the page's stills.
//
// The numbers here are the measure's own and none is a number of the game.
import fs from 'node:fs';
import path from 'node:path';
import { args, at } from '../../../../tools/lib.mjs';
import { JUDGED_DIR, REPLAY_DIR, openRules, readReplay } from '../../../../tools/lib/replay-run.mjs';

/** The lattice's step in L where none is asked. */
const STEP = 0.04;
/** The least places of marks a tick shows in the view to be judged, and a mark to be judged by itself. */
const LEAST = 50;
/** A mark is judged by itself where at least this share of its places lies in the view. */
const MOSTLY = 0.5;
const HALF = 0.5;
const NINE_TENTHS = 0.9;
let MASKS = 'out/work/marks/masks';
const ASSETS = 'public/assets';

const a = args();
const step = typeof a.step === 'string' ? Number(a.step) : STEP;
if (!(step > 0)) throw new Error('rides cover: --step is a length in L above 0');
// `--masks`: masks cut at another strength (frame-masks.py --opaque), for holding the measure against stills.
if (typeof a.masks === 'string') MASKS = a.masks;

/** The masks of a pack's body frames (dev/frame-masks.py), refused where they were cut from other sheets. */
function masksOf(packs) {
  const book = new Map();
  const cuts = new Set();
  for (const pack of packs) {
    const index = JSON.parse(fs.readFileSync(at(`${MASKS}/${pack}.json`), 'utf8'));
    cuts.add(index.opaque);
    const json = JSON.parse(fs.readFileSync(at(`${ASSETS}/${pack}/pack.json`), 'utf8'));
    const named = json.sheets.map((s) => s.sha256).join(' ');
    if (named !== index.sheets.join(' ')) throw new Error(`rides cover: the masks of ${pack} were cut from other sheets than ${ASSETS}/${pack} holds: run dev/frame-masks.py again`);
    const bin = fs.readFileSync(at(`${MASKS}/${pack}.bin`));
    for (const [name, [from, w, h]] of Object.entries(index.frames)) book.set(name, { bin, from, w, h, bits: null });
  }
  if (cuts.size !== 1) throw new Error(`rides cover: the masks of ${packs.join(', ')} were cut at more than one strength (${[...cuts].join(', ')}): run dev/frame-masks.py again`);
  const read = (frame) => {
    const m = book.get(frame);
    if (!m) return null;
    if (!m.bits) {
      m.bits = new Uint8Array(m.w * m.h);
      for (let i = 0; i < m.bits.length; i++) m.bits[i] = (m.bin[m.from + (i >> 3)] >> (7 - (i & 7))) & 1;
    }
    return m;
  };
  return { read, opaque: [...cuts][0] };
}

const median = (list) => {
  if (list.length === 0) return NaN;
  const s = [...list].sort((p, q) => p - q);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};
const pct = (v) => (Number.isNaN(v) ? 'none' : `${(v * 100).toFixed(1)}%`);

/** The line of a list of judged things: each `{ share, boxed, tick, places }`. */
function said(list, what) {
  if (list.length === 0) return `no ${what}`;
  const worst = list.reduce((p, q) => (q.share > p.share ? q : p));
  const over = (key, least) => list.filter((t) => t[key] > least).length;
  return `${list.length} ${what}; under the bodies' opaque pixels: median ${pct(median(list.map((t) => t.share)))}, the worst ${pct(worst.share)} (tick ${worst.tick}, after ${worst.step} steps of the replay, ${worst.places} places), `
    + `more than half on ${over('share', HALF)} of ${list.length}, more than nine tenths on ${over('share', NINE_TENTHS)} of ${list.length}; `
    + `inside the bodies' drawn boxes: median ${pct(median(list.map((t) => t.boxed)))}, more than half on ${over('boxed', HALF)}, more than nine tenths on ${over('boxed', NINE_TENTHS)}; `
    + `THE MARK'S OWN BODY LEFT OUT (it is among the bodies on ${list.filter((t) => t.owned > 0).length} of ${list.length}), under the others' opaque pixels: median ${pct(median(list.map((t) => t.others)))}, `
    + `the worst ${pct(list.reduce((p, q) => (q.others > p.others ? q : p)).others)}, more than half on ${over('others', HALF)}, more than nine tenths on ${over('others', NINE_TENTHS)}`;
}

const rules = await openRules();
try {
  const { sim, data } = rules;
  const cover = await rules.load('src/world/marks/dev/tick-cover.ts');
  const { SceneModel } = await rules.load('src/scenes/level/model.ts');
  const rule = await rules.load('src/ui/window-rule.ts');
  const packs = ['common', 'la1'];
  const named = cover.standBodies(packs.map((p) => JSON.parse(fs.readFileSync(at(`${ASSETS}/${p}/pack.json`), 'utf8'))));
  const { read: masks, opaque } = masksOf(packs);
  const windows = JSON.parse(fs.readFileSync(at('config/showcase.json'), 'utf8')).windows;
  /** The window whose shape a view of the rules has: its name and the length of one point in L. */
  const windowOf = (view) => {
    for (const [name, size] of Object.entries(windows)) {
      if (typeof size !== 'object' || !size.width) continue;
      if (Math.abs(size.width / size.height - view.w / view.h) > 1e-6) continue;
      const spec = rule.referenceWindow(name, size);
      return { name, pointL: view.w / (size.width / spec.deviceScale) };
    }
    throw new Error(`rides cover: no window of config/showcase.json has the shape of the view ${view.w} by ${view.h}`);
  };
  console.log(`rides cover: ${named} painters of bodies named from ${packs.join(', ')}; a pixel of a body's frame is opaque from alpha ${opaque} of 255 up (${MASKS}); the lattice's step ${step} L; a tick and a mark are judged from ${LEAST} places up`);

  if (typeof a.dense === 'string') {
    // The geometry held against the page's drawn stills.
    const { packState } = await rules.load('src/world/marks/dev/pack-state.ts');
    const facts = JSON.parse(fs.readFileSync(at(`${a.dense}/FACTS.json`), 'utf8')).stills.filter((s) => s.pack === 'free' && s.marks !== 'none');
    for (const f of facts) {
      const { state, tick } = packState({ land: f.land, pack: 'free', marks: f.marks, lay: 'dense', cap: f.cap }, f.width / f.height);
      const model = new SceneModel();
      model.reset();
      state.clock.tick = 0;
      model.tick(state, []);
      state.clock.tick = tick;
      state.clock.wave = tick;
      state.run.gateTick = tick;
      model.tick(state, []);
      const w = windowOf(state.view);
      // The page draws its still between two ticks (dev/pack.ts, png: 0.5); nothing of it moves.
      const got = cover.tickCover(model, state, masks, step, w.pointL, 0.5);
      for (const m of got.marks) {
        console.log(`rides cover: dense ${f.land} ${f.window} ${f.marks}: ${got.bodies} bodies (${got.standIns} with no painter); the mark ${m.look} ${m.phase}: ${m.seen.places} places in the view of ${m.whole}; `
          + `under opaque pixels ${m.seen.covered} (${pct(m.seen.covered / m.seen.places)}), inside drawn boxes ${m.seen.boxed} (${pct(m.seen.boxed / m.seen.places)})`);
      }
    }
  } else {
    const files = typeof a.rides === 'string' ? a.rides.split(',')
      : [REPLAY_DIR, JUDGED_DIR].flatMap((dir) => fs.readdirSync(at(dir)).filter((n) => n.endsWith('.json')).sort().map((n) => `${dir}/${n}`));
    const out = [];
    for (const name of files) {
      const { replay } = readReplay(name);
      let unproved = '';
      try {
        sim.refuseReplay(replay, data);
      } catch (e) {
        if (a.unproved !== true) throw e;
        unproved = ' UNPROVED: the rules refuse this replay on this tree; what is played is its stored inputs, NOT the stored ride.';
      }
      const inputs = new Map();
      for (const input of replay.inputs) {
        const { tick, ...body } = input;
        if (inputs.has(tick)) inputs.get(tick).push(body); else inputs.set(tick, [body]);
      }
      const run = sim.createSim(replay.start, replay.seed, replay.capRow, sim.buildModules(), { data, buildCommit: replay.buildCommit ?? '' });
      const model = new SceneModel();
      const w = windowOf(replay.start.view);
      const from = typeof a.from === 'string' ? Number(a.from) : 0;
      const to = typeof a.to === 'string' ? Math.min(Number(a.to), replay.steps) : replay.steps;
      const ticks = { live: [], tell: [] };
      const each = { live: [], tell: [] };
      const byAttack = new Map();
      const few = { live: 0, tell: 0 };
      let most = 0;
      let standIns = 0;
      let lastTick = -1;
      for (let s = 0; s < to; s++) {
        const report = run.step(inputs.get(s) ?? []);
        const state = run.state;
        model.tick(state, report.events);
        // A step in which the world stood (a prompt, a pause, the run's end) shows the tick before it again.
        if (s < from || !report.worldTick || state.clock.tick === lastTick) continue;
        lastTick = state.clock.tick;
        if (!state.hazards.some((h) => h.phase !== 'spent')) continue;
        const got = cover.tickCover(model, state, masks, step, w.pointL, 1);
        most = Math.max(most, got.bodies);
        standIns = Math.max(standIns, got.standIns);
        for (const phase of ['live', 'tell']) {
          const marks = got.marks.filter((m) => m.phase === phase);
          if (marks.length === 0) continue;
          const places = marks.reduce((n, m) => n + m.seen.places, 0);
          if (places < LEAST) { few[phase]++; continue; }
          const covered = marks.reduce((n, m) => n + m.seen.covered, 0);
          const boxed = marks.reduce((n, m) => n + m.seen.boxed, 0);
          const others = marks.reduce((n, m) => n + m.others.covered, 0);
          ticks[phase].push({ tick: state.clock.tick, step: s + 1, cam: { x: model.camera.x, y: model.camera.y, w: model.camera.w, h: model.camera.h }, places, share: covered / places, boxed: boxed / places, others: others / places, owned: marks.filter((m) => m.owner).length, marks: marks.length, bodies: got.bodies });
          for (const m of marks) {
            if (m.seen.places < LEAST || m.seen.places < MOSTLY * m.whole) continue;
            const h = state.hazards.find((x) => x.id === m.id);
            // The mark's maker as the rules have it at this tick (its place and its body's radius), for a sheet
            // that says where on a still the maker stands; null where it is not among the bodies.
            const maker = h && m.owner ? state.enemies.find((e) => e.id === h.ownerId) : undefined;
            const row = {
              tick: state.clock.tick, step: s + 1, places: m.seen.places, share: m.seen.covered / m.seen.places, boxed: m.seen.boxed / m.seen.places, others: m.others.covered / m.seen.places, owned: m.owner ? 1 : 0,
              maker: maker ? { x: maker.pos.x, y: maker.pos.y, r: maker.radius, body: maker.body, pictures: m.own } : null, shape: h ? h.shape : null,
            };
            each[phase].push(row);
            const key = `${h ? `${h.owner} ${h.attack}` : 'unknown'} (${m.look}${m.mark ? `, ${m.mark}` : ''}) ${phase}`;
            if (!byAttack.has(key)) byAttack.set(key, []);
            byAttack.get(key).push(row);
          }
        }
      }
      const head = `rides cover: ${name} (window ${w.name}, cap row ${replay.capRow}, steps ${from} to ${to} of ${replay.steps}; the most bodies listed on a judged tick ${most}, the most with no painter ${standIns})${unproved}`;
      console.log(head);
      console.log(`  THE STRIKE, tick by tick, all its marks in the view as one: ${said(ticks.live, 'ticks with a hurting mark live in the view')}${few.live ? `; ${few.live} ticks more showed fewer than ${LEAST} places` : ''}`);
      console.log(`  THE STRIKE, mark by mark (a mark of which half or more lies in the view): ${said(each.live, 'marks on a tick')}`);
      console.log(`  THE TELL, tick by tick: ${said(ticks.tell, 'ticks with a hurting mark in its tell in the view')}${few.tell ? `; ${few.tell} ticks more showed fewer than ${LEAST} places` : ''}`);
      console.log(`  THE TELL, mark by mark: ${said(each.tell, 'marks on a tick')}`);
      const attacks = [...byAttack.entries()].sort((p, q) => q[1].length - p[1].length);
      for (const [key, list] of attacks) console.log(`    ${key}: ${said(list, 'marks on a tick')}`);
      out.push({ ride: name, unproved: unproved !== '', window: w.name, capRow: replay.capRow, from, to, steps: replay.steps, step, ticks, attacks: attacks.map(([key, list]) => ({ key, rows: list })) });
    }
    if (typeof a.out === 'string') {
      fs.mkdirSync(path.dirname(at(a.out)), { recursive: true });
      fs.writeFileSync(at(a.out), JSON.stringify({ step, least: LEAST, rides: out }));
      console.log(`rides cover: ${a.out}: ${fs.statSync(at(a.out)).size} B`);
    }
  }
} finally {
  await rules.close();
}
