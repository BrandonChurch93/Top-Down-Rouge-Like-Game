// THE ICE OVER A MARK, HOW MANY TURN IN ONE TICK (the lead's ruling of Dec 4, 2026, 4:12 PM MT, point 3: "since the
// switch is at once both ways: the largest count of held bodies whose look changes in one tick on the stored
// rides, and one still pair of that tick; if a whole pack turns pale in one tick at a mark's first tick, name it
// to me with the pair before the hand-in").
//
//   node src/world/bodies/dev/ice-turn.mjs [--rides replays,judged] [--assets public/assets] [--out <a json>]
//
// A MEASURE, headless, no picture: each stored ride (replays/, judged/) is played on the real loop with every real
// module, tick by tick. On every tick that holds a held body the scene's own list of that tick is made
// (src/scenes/level/model.ts, SceneModel) and every held body of it is painted by its own painter (this folder's
// installBodies, the frames' shapes as the pack's pack.json says them) into a sink that draws nothing and answers
// `markOver` and `inMark` as the scene's sink does (src/scenes/level/view.ts, its sink: in-mark.ts, markOver on the
// danger marks of the list being laid, inMark on the list). A held body's LOOK is what the painter laid: `cluster`
// where a cluster of the painted ice stands behind it, `plain` where none does (its ice lies over a danger mark:
// ../ice.ts, iceOverMark, which asks the box where the sink has `markOver`). A TURN is a body held on two ticks
// running whose look is not the same on both.
//
// It says, a ride: its ticks, the ticks with a held body, the most held on one tick, the turns, THE MOST TURNS IN
// ONE TICK (the tick, how many were held on it, how many turned to plain and how many back, whether a mark was
// first listed on that tick), and beside it THE FALLBACK, the same body on the same tick painted into a sink that
// has `inMark` alone (the contract's sink of before; ../ice.ts asks 12 places a body): the body ticks on which the
// two looks differ, each way, and THE FALLBACK'S KNOWN FAULT (the lead, 3:33 PM MT: "where the fallback by inMark
// gives way near a drawn missile ... named in your hand-in with its count on a ride"): the body ticks whose ice is
// plain by the fallback for a drawn missile alone, no mark under it. By the box no missile counts (in-mark.ts,
// markOver: the kind `hazard` alone), and the measure holds it: a held body's look by the box is asked a second
// time with the missiles out of the list, and a difference stops the script.
//
// A ride of another data set is refused by the loop, by name, and is NOT played: it is listed as refused. With
// --any-data the ride's INPUTS are played on this tree's data set all the same; that is no stored ride (its
// checkpoints do not hold) and the record says so in every line.
// Reads the state and the list; changes nothing of either. No clock but the rules' tick. No number of the game.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { openTs } from '../../../../tools/load-ts.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..');
const argv = process.argv.slice(2);
const arg = (name, otherwise) => { const i = argv.indexOf(`--${name}`); return i < 0 ? otherwise : argv[i + 1]; };
const has = (name) => argv.includes(`--${name}`);
const folders = String(arg('rides', 'replays,judged')).split(',');
const assets = resolve(ROOT, arg('assets', 'public/assets'));
const out = resolve(ROOT, arg('out', 'assets-src/body-ice/proof/turn-measures.json'));
const anyData = has('any-data');
const only = arg('only', null);

const ts = await openTs();
try {
  const sim = await ts.load('src/sim/index.ts');
  const { SceneModel } = await ts.load('src/scenes/level/model.ts');
  const { inMark, markOver, hazardsOf } = await ts.load('src/scenes/level/in-mark.ts');
  const bodies = await ts.load('src/world/bodies/index.ts');
  const ice = await ts.load('src/world/bodies/ice.ts');
  const words = await ts.load('src/world/sheets/words.ts');

  // the frames' shapes, as the packs on disk say them (what the register's frameInfo answers once a pack stands)
  const shapes = new Map();
  const packs = {};
  for (const name of readdirSync(assets).sort()) {
    const at = join(assets, name, 'pack.json');
    if (!existsSync(at)) continue;
    const said = JSON.parse(readFileSync(at, 'utf8'));
    packs[name] = said.sheets.map((s) => s.sha256);
    for (const [frame, f] of Object.entries(said.frames ?? {})) shapes.set(frame, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay, pxPerL: said.pxPerL });
  }
  if (shapes.size === 0) throw new Error(`no pack under ${assets}: run npm run art`);
  const frameInfo = (name) => shapes.get(name) ?? null;
  if (!ice.glassStands(frameInfo)) throw new Error('the packs hold no painted ice: the lay BOTH does not stand, nothing to measure');
  // every painter of a body, by its look and form, as installBodies names them
  const painters = new Map();
  bodies.installBodies({ paint: (_pack, kind, look, form, painter) => { painters.set(`${kind}|${look}|${form}`, painter); }, frameInfo });
  const painterOf = (it) => painters.get(`${it.kind}|${it.look}|${it.form}`) ?? painters.get(`${it.kind}|${it.look}|${words.ANY}`) ?? null;
  const CLUSTERS = new Set(ice.GLASS.behind.map((n) => `${ice.GLASS.part}/${n}`));
  // a device pixel in L for the lines a painter lays by code (an elite's rim): the pack's own; no picture is made
  const pixelL = 1 / [...shapes.values()][0].pxPerL;

  const data = sim.buildData();
  const record = { tree: null, dataSet: data.hash, by: 'markOver (a box of the ground), as the scene\'s sink answers; the fallback (inMark alone, places) beside it', packs, rides: [], refused: [], anyData };
  const dirty = execFileSync('git', ['status', '--porcelain', '--', 'src', 'assets-src'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter((l) => l && !l.includes('turn-measures.json')).length;
  record.tree = `TREE: ${execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim()}, ${dirty === 0 ? 'no uncommitted file of src/ or assets-src/' : `with ${dirty} uncommitted file(s) of src/ or assets-src/`}`;

  for (const folder of folders) {
    const full = join(ROOT, folder);
    if (!existsSync(full)) continue;
    for (const name of readdirSync(full).filter((n) => n.endsWith('.json')).sort()) {
      const ride = `${folder}/${name}`;
      if (only && !ride.includes(only)) continue;
      const file = JSON.parse(readFileSync(join(full, name), 'utf8'));
      const stored = file.dataHash === data.hash;
      if (!stored && !anyData) { record.refused.push({ ride, dataHash: file.dataHash }); console.log(`REFUSED ${ride}: made on another data set (${file.dataHash.slice(0, 12)}), this tree's is ${data.hash.slice(0, 12)}; not played`); continue; }
      const inputs = new Map();
      for (const input of file.inputs) { const at = inputs.get(input.tick) ?? []; at.push(input); inputs.set(input.tick, at); }
      const run = sim.createSim(file.start, file.seed, file.capRow, sim.buildModules(), { data, buildCommit: file.buildCommit });
      const model = new SceneModel();
      /** id to its look on the tick before (`cluster` or `plain`), for the bodies held then. */
      let before = new Map();
      let hazardsBefore = new Set();
      const row = { ride, stored, steps: file.steps, ticksWithHeld: 0, heldMost: 0, heldMostTick: -1, heldBodyTicks: 0, plainBodyTicks: 0, plainByPlacesBodyTicks: 0, plainByBoxNotByPlaces: 0, plainByPlacesNotByBox: 0, turns: 0, turnsToPlain: 0, turnsBack: 0, mostTurns: 0, mostTurnsAt: null, plainByMissileAloneBodyTicks: 0, heldNotPainted: 0, endsAsStored: null };
      for (let played = 0; played < file.steps; played++) {
        const report = run.step(inputs.get(played) ?? []);
        const state = run.state;
        model.tick(state, report.events);
        const held = state.enemies.filter((e) => e.shown !== undefined && e.shown.includes('frozen'));
        if (held.length === 0) { before = new Map(); hazardsBefore = null; continue; }
        const list = model.list(state, 0);
        const marksOnly = list.filter((it) => it.kind !== 'shot');
        const hazards = new Set(list.filter((it) => it.kind === 'hazard').map((it) => it.id));
        const now = new Map();
        let heldHere = 0;
        for (const it of list) {
          if (it.kind !== 'enemy' || (it.flags & words.FLAG.stunned) === 0 || it.deadAt !== undefined) continue;
          const painter = painterOf(it);
          if (!painter) { row.heldNotPainted++; continue; }
          /** The body's look: `box`, the sink has markOver and inMark as the scene's has; else inMark alone (the fallback). */
          const lookWith = (marks, box) => {
            let cluster = false;
            const hazards = box ? hazardsOf(marks, []) : null;
            painter(it, { now: state.clock.tick, pixelL, pointL: pixelL, add: () => {}, picture: (frame) => { if (CLUSTERS.has(frame)) cluster = true; }, inMark: (x, y) => inMark(marks, x, y),
              ...(box ? { markOver: (x0, y0, x1, y1) => markOver(hazards, x0, y0, x1, y1) } : {}) });
            return cluster ? 'cluster' : 'plain';
          };
          const look = lookWith(list, true);
          if (lookWith(marksOnly, true) !== look) throw new Error(`${ride}, tick ${state.clock.tick}, body ${it.id}: by the box a drawn missile changed a held body's look`);
          const places = lookWith(list, false);
          heldHere++;
          row.heldBodyTicks++;
          if (look === 'plain') row.plainBodyTicks++;
          if (places === 'plain') {
            row.plainByPlacesBodyTicks++;
            if (lookWith(marksOnly, false) === 'cluster') row.plainByMissileAloneBodyTicks++;
          }
          if (look === 'plain' && places === 'cluster') row.plainByBoxNotByPlaces++;
          if (look === 'cluster' && places === 'plain') row.plainByPlacesNotByBox++;
          now.set(it.id, look);
        }
        if (heldHere > 0) row.ticksWithHeld++;
        if (heldHere > row.heldMost) { row.heldMost = heldHere; row.heldMostTick = state.clock.tick; }
        let toPlain = 0, back = 0;
        const ids = [];
        for (const [id, look] of now) {
          const was = before.get(id);
          if (was === undefined || was === look) continue;
          if (look === 'plain') toPlain++; else back++;
          ids.push(id);
        }
        const turned = toPlain + back;
        row.turns += turned; row.turnsToPlain += toPlain; row.turnsBack += back;
        if (turned > row.mostTurns) {
          row.mostTurns = turned;
          const fresh = hazardsBefore === null ? null : [...hazards].filter((id) => !hazardsBefore.has(id)).length;
          row.mostTurnsAt = { tick: state.clock.tick, gateTick: played, held: heldHere, toPlain, back, bodies: ids, marksFirstListedOnThisTick: fresh };
        }
        before = now;
        hazardsBefore = hazards;
      }
      // the ride's last checkpoint (its end) against the play's own state
      row.endsAsStored = stored && file.checkpoints.length > 0 && run.hash() === file.checkpoints[file.checkpoints.length - 1].hash;
      record.rides.push(row);
      const kind = stored ? 'MEASURED on the stored ride' : 'MEASURED on the ride\'s INPUTS on another data set (NOT the stored ride)';
      console.log(`${kind} ${ride}: ${row.steps} steps${stored ? `, ends as stored: ${row.endsAsStored}` : ''}; ticks with a held body ${row.ticksWithHeld}; the most held on one tick ${row.heldMost}; held body ticks ${row.heldBodyTicks}, of them plain (a mark over its box) ${row.plainBodyTicks}; by the fallback (places) plain ${row.plainByPlacesBodyTicks}, of them by a missile alone ${row.plainByMissileAloneBodyTicks}; plain by the box and not by places ${row.plainByBoxNotByPlaces}, by places and not by the box ${row.plainByPlacesNotByBox}; turns ${row.turns} (to plain ${row.turnsToPlain}, back ${row.turnsBack}); THE MOST TURNS IN ONE TICK ${row.mostTurns}${row.mostTurnsAt ? ` (tick ${row.mostTurnsAt.tick}: ${row.mostTurnsAt.held} held, ${row.mostTurnsAt.toPlain} to plain, ${row.mostTurnsAt.back} back, marks first listed on it: ${row.mostTurnsAt.marksFirstListedOnThisTick})` : ''}; held bodies no painter of this folder paints: ${row.heldNotPainted}`);
    }
  }
  const most = record.rides.reduce((m, r) => (r.mostTurns > (m?.mostTurns ?? -1) ? r : m), null);
  record.mostTurnsInOneTick = most ? { ride: most.ride, count: most.mostTurns, at: most.mostTurnsAt } : null;
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, `${JSON.stringify(record, null, 1)}\n`);
  console.log(`${record.rides.length} ride(s) played, ${record.refused.length} refused; ${record.tree}; the record: ${out}`);
  if (record.rides.length === 0) process.exitCode = 1;
} finally {
  await ts.close();
}
