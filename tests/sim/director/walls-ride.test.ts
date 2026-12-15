// THE WALLS' SEAM, the rides the lead names (its order of Dec 3, 2026, 10:49 PM MT, (c)): "a ride of LA1.6
// (Walled Courtyard) and of LA1.5 (Bridge), seed 20261202, ridden whole: ground bodies and fliers whose
// middle is past a wall: 0; bodies that never come in (shut out): 0; spawns inside a solid or a gate: 0".
// BALANCE-feel.md l.398: "On Walled Courtyard and Bridge, ordinary spawns remain strictly inside the map
// walls at legally off-camera locations (never inside solid props and never through solid Plunderer escape
// gates) ...; if a spawn arc has no legally off-camera spot inside the walls on a given tick, that spawn
// shifts to another open off-camera arc or defers". l.332: flyers are "blocked only by outer map walls".
// The whole run of each level with every real module, under the bed's rider who steers anew every tick.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ReplayDataSetError, buildModules, checkReplay, createSim, gatesNear, insideBounds, levelId, solidGap, solidsOf, ticksOf } from '../../../src/sim/index';
import type { Ctx, LevelId, ReplayFile, SimEvent, State, Vec } from '../../../src/sim/index';
import { EveryTickRider, data, start } from '../integration/bed';
import { GOLD_EVENT, goldRunner, goldTimesS, notHeldKey } from '../../../src/sim/director/index';
import { makeBed } from './driver';

/** The seed of the ride the lead names: a seed is no number of the game. */
const RIDE_SEED = 20261202;
/** What the rounding may leave of a body in a solid: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
/** The limit of one ride of this file on the build's machine, in ms: no number of the game. */
const RIDE_MS = 600_000;

/** The data's folder, and the sha256 of its settings as they lie on disk and as the MANIFEST names them. */
const DATA_DIR = path.resolve(__dirname, '../../..', 'src', 'data');
const settingsOnDisk = (): string => createHash('sha256').update(fs.readFileSync(path.join(DATA_DIR, 'settings.json'))).digest('hex');
const settingsNamed = (): string => (JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'MANIFEST.json'), 'utf8')) as { files: Record<string, string> }).files['settings.json']!;

const land = data.level(start.level).land;
const idOf = (level: number): LevelId => levelId({ land, level });

interface Ride {
  steps: number;
  /** The wave clock at the ride's end, in ticks. */
  wave: number;
  end: string;
  bounds: State['field']['bounds'];
  /** Bodies born, and those of them whose circle was not strictly inside the walls where they were born. */
  born: number;
  bornOut: string[];
  /** Bodies born in a solid (a ground body; a flier in a solid that stops fliers). */
  bornInSolid: string[];
  /** Bodies whose middle was past a wall at the end of a tick, by id; and the tick-bodies of it. */
  past: Set<number>;
  pastWhat: string[];
  pastTicks: number;
  /** Bodies past a wall on the tick they went (never came in). */
  shutOut: Set<number>;
  kinds: Set<string>;
  /** The events said (eventStarted), by kind; the events not held, by kind and why (eventNotHeld); the gold runners born. */
  started: Record<string, number>;
  notHeld: Record<string, number>;
  runners: number;
  /** The wave clock's tick at each event said before the first gold runner was born, his own not counted, in order. */
  saidBefore: number[];
  /** The gold runners that escaped; those of them that did not leave from a gate's opening; those killed; those that left the list with no word. */
  escaped: number;
  notByGate: string[];
  killed: number;
  lost: string[];
}

/** A ride's counts, and the reader of one step: the bodies born in it, and where every body stands after it. */
function watch(first: State, ctx: Ctx): { got: Ride; after(state: State, events: readonly SimEvent[]): void } {
  const got: Ride = { steps: 0, wave: 0, end: '', bounds: first.field.bounds, born: 0, bornOut: [], bornInSolid: [], past: new Set(), pastWhat: [], pastTicks: 0, shutOut: new Set(), kinds: new Set(), started: {}, notHeld: {}, runners: 0, saidBefore: [], escaped: 0, notByGate: [], killed: 0, lost: [] };
  const runner = goldRunner(data, data.level(first.meta.start.level))?.id;
  const outNow = new Set<number>();
  /** Where each living gold runner stood after the step before, and its radius. */
  const stood = new Map<number, { at: Vec; r: number }>();
  /**
   * True where a place lies in a gate's opening, inside the walls (ENEMIES-behaviours.md l.488, "only
   * crossing an authored gate on a walled field ... finishes the escape"): the place he stood on the tick
   * before he left, his whole circle between the gate's two jambs and no farther from its line than the
   * gate is wide.
   */
  const inOpening = (at: Vec, r: number): boolean => {
    const width = data.number('escape_gate_width_L');
    return insideBounds(first.field.bounds, at.x, at.y) && gatesNear(first, ctx, at, width + width).some((g) => {
      const off = g.along === 'x' ? Math.abs(at.x - g.x) : Math.abs(at.y - g.y);
      const from = g.along === 'x' ? Math.abs(at.y - g.y) : Math.abs(at.x - g.x);
      return off <= g.width / 2 - r + ROUND && from <= g.width;
    });
  };
  return {
    got,
    after(state, events) {
      got.steps += 1;
      got.wave = state.clock.wave;
      const b = state.field.bounds;
      for (const ev of events) {
        if (ev.type === 'enemyBeat' && ev.beat === 'escape' && ev.body === runner) {
          got.escaped += 1;
          const was = stood.get(ev.id);
          if (was === undefined || !inOpening(was.at, was.r)) got.notByGate.push(`tick ${state.clock.tick}, ${ev.body} from ${was === undefined ? 'nowhere' : `(${was.at.x.toFixed(2)}, ${was.at.y.toFixed(2)})`}`);
          stood.delete(ev.id);
        }
        if (ev.type === 'enemyKilled' && stood.has(ev.id)) {
          got.killed += 1;
          stood.delete(ev.id);
        }
        if (ev.type === 'eventStarted') got.started[ev.kind] = (got.started[ev.kind] ?? 0) + 1;
        if (ev.type === 'eventStarted' && ev.kind !== GOLD_EVENT && got.runners === 0) got.saidBefore.push(state.clock.wave);
        if (ev.type === 'eventNotHeld') got.notHeld[notHeldKey(ev.kind, ev.why)] = (got.notHeld[notHeldKey(ev.kind, ev.why)] ?? 0) + 1;
        if (ev.type !== 'enemySpawned') continue;
        if (ev.body === runner) got.runners += 1;
        const e = state.enemies.find((x) => x.id === ev.id);
        if (!e || e.form === 'part') continue;
        got.born += 1;
        got.kinds.add(`${e.owner}/${e.form}`);
        const what = `tick ${state.clock.tick}, ${e.owner} ${e.form} ${e.body} at (${ev.pos.x.toFixed(2)}, ${ev.pos.y.toFixed(2)}) r ${e.radius}`;
        // Past a wall: the body's circle over the wall's line. A body born pressed to a wall, its circle
        // touching the line (a fight's boss the boss's own rule holds to the wall: on the union of the entry
        // with the gates, LA1.6's Fox Plunder Rider at tick 12780, x -17.40, r 0.6, the wall at -18), is not
        // past it: the rounding of the solids' line below.
        if (!insideBounds(b, ev.pos.x, ev.pos.y, e.radius - ROUND)) got.bornOut.push(what);
        if (solidsOf(state).some((s) => (s.class === 'wall' || s.class === 'gate') && solidGap(s.shape, ev.pos.x, ev.pos.y, e.radius) < -ROUND)) got.bornInSolid.push(what);
      }
      outNow.clear();
      for (const e of state.enemies) {
        if (e.gone || e.form === 'part') continue;
        if (insideBounds(b, e.pos.x, e.pos.y)) continue;
        if (!got.past.has(e.id)) got.pastWhat.push(`tick ${state.clock.tick}, ${e.owner} ${e.form} ${e.body} (${e.role}) at (${e.pos.x.toFixed(2)}, ${e.pos.y.toFixed(2)}) r ${e.radius}`);
        got.past.add(e.id);
        got.pastTicks += 1;
        outNow.add(e.id);
      }
      // A body past a wall that leaves the list while it is there never came in.
      for (const id of got.past) if (!outNow.has(id) && !state.enemies.some((e) => e.id === id && !e.gone)) got.shutOut.add(id);
      // A gold runner that left the list with neither an escape nor a kill said was taken off with no word.
      for (const [id, was] of stood) {
        if (state.enemies.some((e) => e.id === id && !e.gone)) continue;
        got.lost.push(`tick ${state.clock.tick}, from (${was.at.x.toFixed(2)}, ${was.at.y.toFixed(2)})`);
        stood.delete(id);
      }
      for (const e of state.enemies) if (!e.gone && e.body === runner) stood.set(e.id, { at: { x: e.pos.x, y: e.pos.y }, r: e.radius });
    },
  };
}

/** The whole run of a level with every real module, under the bed's rider who steers anew every tick. */
function ride(level: number): Ride {
  const sim = createSim({ ...start, level: idOf(level) }, RIDE_SEED, 'computer', buildModules());
  const state = sim.state;
  const rider = new EveryTickRider(RIDE_SEED);
  const cap = 2 * ticksOf(data.level(idOf(level)).lengthS);
  const w = watch(state, sim.ctx);
  while (state.run.end === null && w.got.steps < cap) w.after(state, sim.step(rider.inputs(state)).events);
  w.got.end = state.run.end === null ? 'the cap of the ride' : JSON.stringify(state.run.end).slice(0, 80);
  return w.got;
}

/**
 * The level's whole clock on the director's own bed (the real director, enemies and field; the other modules
 * the contract's stubs, so no fight stops the waves and the rider cannot die), the test walking the rider
 * along the walls: round the Courtyard the camera's overscan inside its walls, and down the Bridge from
 * parapet to parapet. The view follows him as the camera's rule clamps it (BALANCE-feel.md l.175: "the
 * camera clamps so the outer wall stops at `camera_wall_overscan_L = 1.5 L` inside the screen edge"), so
 * the arcs past a wall are closed for most of the ride.
 */
function walk(level: number): Ride {
  const bed = makeBed({ start: { level: idOf(level) }, seed: RIDE_SEED, modules: { field: buildModules().field } });
  const state = bed.state;
  const b = state.field.bounds;
  if (b === undefined) throw new Error(`${idOf(level)} has no walls`);
  const inset = data.number('camera_wall_overscan_L');
  const stride = state.build.derived.mountSpeed / data.stepHz;
  const w = watch(state, bed.sim.ctx);
  // The corners of his way: the walls' rectangle, the inset inside it. An open way has no corner: he rides on.
  const lo = { x: b.x0 === null ? null : b.x0 + inset, y: b.y0 === null ? null : b.y0 + inset };
  const hi = { x: b.x1 === null ? null : b.x1 - inset, y: b.y1 === null ? null : b.y1 - inset };
  let dx = 1;
  let dy = 1;
  const clampView = (at: number, half: number, from: number | null, to: number | null): number => {
    if (from === null || to === null) return at;
    const least = from - inset + half;
    const most = to + inset - half;
    return least > most ? (from + to) / 2 : Math.min(Math.max(at, least), most);
  };
  const lengthS = data.level(idOf(level)).lengthS;
  const before = (): void => {
    const p = state.rider.pos;
    if (lo.x !== null && hi.x !== null && lo.y !== null && hi.y !== null) {
      // Round the rectangle: along a wall to its corner, then along the next.
      const onX = (p.y <= lo.y && dx > 0) || (p.y >= hi.y && dx < 0);
      if (onX) {
        p.x = Math.min(Math.max(p.x + dx * stride, lo.x), hi.x);
        if (p.x === (dx > 0 ? hi.x : lo.x)) { dy = dx; dx = 0 - dx; p.y += dy * stride; }
      } else {
        p.y = Math.min(Math.max(p.y + dy * stride, lo.y), hi.y);
        if (p.y === (dy > 0 ? hi.y : lo.y)) dx = 0 - dy;
      }
    } else {
      // Down the open way, from one wall to the other and back.
      p.x += stride * Math.SQRT1_2;
      p.y += dy * stride * Math.SQRT1_2;
      if (lo.y !== null && p.y <= lo.y) dy = 1;
      if (hi.y !== null && p.y >= hi.y) dy = -1;
    }
    state.rider.vel.x = 0;
    state.rider.vel.y = 0;
    state.view.x = clampView(p.x, state.view.w / 2, b.x0, b.x1);
    state.view.y = clampView(p.y, state.view.h / 2, b.y0, b.y1);
  };
  const limit = 2 * ticksOf(lengthS);
  while (state.clock.wave < ticksOf(lengthS) && state.run.end === null && w.got.steps < limit) {
    before();
    bed.steps(1, (now, events) => w.after(now, events));
  }
  w.got.end = `wave second ${Math.floor(state.clock.wave / data.stepHz)} of ${lengthS}`;
  return w.got;
}

const line = (name: string, level: number, got: Ride): string => `WALLS: ${name} ${idOf(level)} seed ${RIDE_SEED}: ${got.steps} steps, end ${got.end}; bounds ${JSON.stringify(got.bounds)}; born ${got.born} (${[...got.kinds].join(', ')}); born not strictly inside ${got.bornOut.length}; born in a wall ${got.bornInSolid.length}; bodies past a wall ${got.past.size} (${got.pastTicks} tick-bodies); shut out ${got.shutOut.size}; events started ${JSON.stringify(got.started)}; events not held ${JSON.stringify(got.notHeld)}; gold runners born ${got.runners}, out by a gate ${got.escaped - got.notByGate.length}, out elsewhere ${got.notByGate.length + got.lost.length}, killed ${got.killed}${got.bornOut.length > 0 ? `; first: ${got.bornOut.slice(0, 3).join(' | ')}` : ''}${got.pastWhat.length > 0 ? `; first past: ${got.pastWhat.slice(0, 4).join(' | ')}` : ''}`;

describe('the walls\' seam: the rides of a walled level, whole', () => {
  const holds = (got: Ride): void => {
    expect(got.bounds).toBeDefined();
    expect(got.born).toBeGreaterThan(0);
    expect(got.bornOut).toEqual([]);
    expect(got.bornInSolid).toEqual([]);
    expect(got.past.size).toBe(0);
    expect(got.shutOut.size).toBe(0);
  };
  /**
   * THE GATE'S REV (the lead's order of Dec 4, 2026, 12:18 AM MT: "sendGold's line and test dropped, beat
   * back on level 6, hold by bounds lets him through a gate, ride of LA1.6 with him out by a gate"): on a
   * walled level whose roster holds him and whose ride passed his first due he is sent and his event said,
   * no row of his is counted not held, and no runner leaves but by a gate or a kill (ENEMIES-behaviours.md
   * l.488: "never ... merely out of view ... no disappearance short of it").
   * HIS FIRST DUE, BY THE DIRECTOR'S OWN RULES (the lead's en99 of Dec 14, 2026, 2:59 AM MT, (3): "the ask ...
   * turned to the rules own due (his time passed AND the gap behind the last event told)"): BALANCE.md l.328
   * gives him his times, l.330 "No two events within 20 s of each other (`ev_min_gap_s`)", so he is owed on
   * the first tick of the wave clock that is at or past his first time and a gap behind the last event said
   * before him (the director's runEvents and sendGold), and not at his time alone. On LA1.6 the crows' first
   * time lies less than a gap before his, so they hold him a gap behind them. An event said on the tick he
   * would come goes before him (the director's order by kind) and holds him a gap more; an event said after
   * that tick holds him no more, so a runner that never comes is still asked from his first due on. A ride
   * that ends before that tick is asked for no runner, and says so in its own print. `rode`: the wave
   * clock's tick the ride reached. The director sends him before the rider's death is reckoned in a tick
   * (the loop's order), so a ride that ends on the tick of his due holds him.
   * PICK (the lead's line names the two clauses and no other; BALANCE.md l.330 also keeps `ev_boss_clear_s`
   * before a boss warning free of events, and sendGold waits where no place inside the walls is legal): those
   * two waits are not reckoned here, so a ride that ended inside one of them with him owed would still be
   * asked for him. To undo: reckon them in `first` below. A second telling after a take-up moves no gap of
   * the director's (its warnAgain); no ride of this file takes one up.
   */
  const gold = (level: number, got: Ride, rode: number): void => {
    const l = data.level(idOf(level));
    const gap = ticksOf(data.number('ev_min_gap_s'));
    const time = goldRunner(data, l) === null ? null : ticksOf(goldTimesS(l)[0]!);
    let first = time;
    let behind: number | null = null;
    for (const at of got.saidBefore) {
      if (first === null || at > first) break;
      first = Math.max(first, at + gap);
      behind = at;
    }
    const due = first !== null && first <= rode;
    if (first !== null && !due) {
      const said = behind === null ? 'no event said before him' : `the last event said before him at tick ${behind}`;
      console.log(`WALLS: ${idOf(level)} seed ${RIDE_SEED}: THE GOLD RUNNER'S ASK IS NOT REACHED ON THIS RIDE: it ended at tick ${rode} of the wave clock, before his first due at tick ${first} (his first time at tick ${time}; ${said}; the gap ${gap} ticks); no runner is asked of it`);
    }
    if (due) expect(got.runners).toBeGreaterThan(0);
    else expect(got.runners).toBe(0);
    expect(got.started[GOLD_EVENT]).toBe(due ? got.runners : undefined);
    expect(got.notHeld[notHeldKey(GOLD_EVENT, 'walled')]).toBeUndefined();
    expect(got.notByGate).toEqual([]);
    expect(got.lost).toEqual([]);
  };
  for (const level of [6, 5]) {
    it(`WALLS: LA1.${level}, seed ${RIDE_SEED}, every real module: no body born past a wall or in one, none whose middle is past a wall, none shut out`, { timeout: RIDE_MS }, () => {
      const got = ride(level);
      console.log(line('the run of', level, got));
      holds(got);
      // A run may end before his first due (the rider falls): the count is asked only of a ride that reached it.
      gold(level, got, got.wave);
    });

    it(`WALLS: LA1.${level}, seed ${RIDE_SEED}, the level's whole clock with the rider walked along the walls: the same four at nought`, { timeout: RIDE_MS }, () => {
      const got = walk(level);
      console.log(line('the walk of', level, got));
      expect(got.end).toBe(`wave second ${data.level(idOf(level)).lengthS} of ${data.level(idOf(level)).lengthS}`);
      holds(got);
      gold(level, got, ticksOf(data.level(idOf(level)).lengthS));
      // The walk passes his every time on the level whose roster first meets him, and nothing fights him (the
      // contract's stubs): every runner but the last sent is out by a gate, and the last is out or still flees.
      if (goldRunner(data, data.level(idOf(level))) !== null) {
        expect(got.runners).toBe(goldTimesS(data.level(idOf(level))).length);
        expect(got.killed).toBe(0);
        expect(got.escaped).toBeGreaterThanOrEqual(got.runners - 1);
        expect(got.escaped).toBeGreaterThan(0);
      }
    });
  }
});

describe('the walls\' seam: an Open Field does not move', () => {
  // The lead's order of Dec 3, 2026, 10:42 PM MT: "The stored rides of LA1.1 (open field) must NOT move: a
  // test of that in D's rev." `npm run replay` plays all of them; here the one of replays/ with the fewest inputs is played on
  // every real module and held to its file, checkpoint by checkpoint and at its end.
  const folder = path.resolve(__dirname, '../../..', 'replays');
  const files = fs.readdirSync(folder).filter((n) => n.endsWith('.json')).sort().map((n) => ({ name: n, file: JSON.parse(fs.readFileSync(path.join(folder, n), 'utf8')) as ReplayFile }));
  const shortest = [...files].sort((a, b) => a.file.inputs.length - b.file.inputs.length || (a.name < b.name ? -1 : 1))[0]!;

  it(`WALLS: the stored ride replays/${shortest.name} of LA1.1 plays equal at every checkpoint and at its end`, { timeout: RIDE_MS }, ({ skip }) => {
    expect(data.level(shortest.file.start.level).id).toBe(start.level);
    const made = createSim(shortest.file.start, shortest.file.seed, 'computer', buildModules());
    expect(made.state.field.bounds).toBeUndefined();
    // A stored ride that carries no row of its own starts at the view the settings name (contract, RunStart.
    // fieldZoomStart: "Absent in a ride that gives none: the setting stands"; "The start is hashed whole", so
    // it cannot be played at a named view either). A measure at the other view turns src/data/settings.json
    // on disk and leaves the MANIFEST: the data's hash, which the loop's refusal reads, is the MANIFEST's and
    // does not see it, and the ride then differs from its first checkpoint (tick 0), on main as here.
    // PICK (the lead's rule of the closer view names no way for a stored ride at the other view; BALANCE-
    // feel.md l.398 is about the walls, not the view): where the settings on disk are not the file the
    // MANIFEST names, the ride is of another data set and is not judged here; it says so by name with its
    // reason and is counted as skipped, never as a pass (the lead, Dec 8, 2026, 2:30 AM MT: "the test says
    // the stored ride NOT JUDGED, by name and with its reason printed, never as a pass; at the datas own
    // view it is held whole"). To undo: this block.
    if (settingsOnDisk() !== settingsNamed()) {
      const why = `WALLS: replays/${shortest.name}: NOT JUDGED: the settings on disk are not the file the MANIFEST names (a measure at another view), so the ride is of another data set`;
      console.log(why);
      skip(why);
    }
    let check;
    try {
      check = checkReplay(shortest.file, buildModules());
    } catch (error) {
      // A tree that carries a data rev holds rides of another data set until the lead stores them anew: the
      // loop refuses such a file by name, and this test cannot judge it. It says so by name with its reason
      // and is counted as skipped, never as a pass (the lead, Dec 8, 2026, 3:07 AM MT: "turned to the same
      // skip with its reason").
      if (!(error instanceof ReplayDataSetError)) throw error;
      const why = `WALLS: replays/${shortest.name}: NOT JUDGED: REFUSED as a ride of another data set (${error.message.slice(0, 120)})`;
      console.log(why);
      skip(why);
      return;
    }
    console.log(`WALLS: replays/${shortest.name}: ${check.matched} of ${check.checkpoints} checkpoints equal, the end ${check.endEqual ? 'equal' : 'NOT equal'}`);
    expect(check.difference).toBeNull();
    expect(check.equal).toBe(true);
    expect(check.endEqual).toBe(true);
  });
});
