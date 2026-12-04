// THE KNIGHT WHO STANDS STILL at a map's wall, for each role of land 1 (the manager's BUILD-55, point 4: "ON
// NO FIELD IS THERE A PLACE WHERE A KNIGHT WHO STANDS STILL IS NEVER ATTACKED"; ENEMIES-bosses.md l.144 stays
// whole; the lead's order: "the knight who stands still, on a lattice of 1 L over the Walled Courtyard's
// corners and walls and the Bridge's rails, for each role of land 1: the longest time with no tell, and no
// tell without its counted way out").
//
// Inside the real loop (src/sim/loop/) with every real module of the registry: the real frame calls the
// role, the ring locks and slides at a wall as the game locks it, the way-out check is the frame's own
// (src/sim/boss/index.ts, wayOut). Every fight of the Marksman, the Bombardier, the Skylord, the Warlord and
// the Runner that land 1 holds on a walled level is ridden, in the form the level holds it.
//
// What the measure's hand does, and nothing else:
//   - The knight starts as a first ride starts (the bed's firstRideStart) in that level with `firstRun`
//     false; the wave's clock is put one tick before the fight and the fights before it are marked done.
//   - He is put on a place of the lattice before the first tick, and sends no steering on any tick: he
//     stands, and is moved by the game alone. An overlay is answered so that the clock runs on.
//   - His health is filled before each tick, and the boss's before each tick of its fight: the measure is of
//     the boss's attacks over a time, and neither's fall may end it.
// What is read: the `attackBeat` events of the boss's own body whose beat is `tell`, and the frame's note of
// its latest way-out check (the fight's bag, `way`: a new one on the tick of a check that found a way, null
// where it found none). A tell of a mark that is no danger (class `none`: the Warlord's Call to Arms and
// its Rallying Roar's gust lay no hazard) asks no way out and is not asked for one here. The tells of the
// other bodies in the fight (the boss's helpers, and what the wave left) are counted and not judged: their
// way out is their own module's.
// THE LATTICE: places 1 L apart (the order's), the knight's circle against the wall at the first, DEPTH rows
// from each wall: at a Courtyard's four corners every pair of rows, and each wall's middle; at a Bridge's
// two rails each row. A WHOLE LOOP of a fight is its time as the same fight played it for a knight who
// stands at the map's middle: the ride's ticks over the loops the role counted.
// No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { BOMBARDIER_KEY } from '../../../src/sim/boss/bombardier';
import { MARKSMAN_KEY } from '../../../src/sim/boss/marksman';
import { RUNNER_KEY } from '../../../src/sim/boss/runner';
import { SKYLORD_KEY } from '../../../src/sim/boss/skylord';
import { WARLORD_KEY } from '../../../src/sim/boss/warlord';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Bounds, LevelId, State, Vec } from '../../../src/sim/contract/index';
import { walledLevel } from '../../../src/sim/field/maps';
import { buildModules, createSim } from '../../../src/sim/index';
import type { InputBody } from '../../../src/sim/index';
import { BED_SEEDS, data, start } from '../integration/bed';

/** A test that rides the real loop: its own limit, in milliseconds (the lead's rule: at least 240,000). */
const RIDE_MS = 480_000;
/** The lattice's step, in L (the order: "a lattice of 1 L"), and its rows from a wall: the measure's own, no number of the game. */
const LATTICE_L = 1;
const DEPTH = 3;
/** The seconds of fight a ride is measured over: the measure's own, no number of the game. */
const RIDE_S = 60;
const SEED = BED_SEEDS[0];
/** The land whose roles are measured (the order: "each role of land 1"). */
const LAND = 1;

/** The roles of this file's builder, and the key of each one's bag in the fight. */
const KEYS: Record<string, string> = { Marksman: MARKSMAN_KEY, Bombardier: BOMBARDIER_KEY, Skylord: SKYLORD_KEY, Warlord: WARLORD_KEY, Runner: RUNNER_KEY };

interface Fight { level: LevelId; who: number; role: string; strong: boolean }

/** Every fight of the five roles that the land holds on a walled level, in the data's order. */
function fights(): Fight[] {
  const out: Fight[] = [];
  const land = levels.find((l) => l.number === LAND)!;
  for (const lv of land.levels) {
    if (!walledLevel(lv.level)) continue;
    lv.fights.forEach((x, who) => {
      if (x.role !== undefined && KEYS[x.role] !== undefined) out.push({ level: `LA${LAND}.${lv.level}` as LevelId, who, role: x.role, strong: x.strongerForm });
    });
  }
  return out;
}

/** The answer to an overlay, so that the clock runs on: nothing is picked, a chest is taken, he rises. */
function answer(state: State): InputBody[] {
  const overlay = state.run.overlay;
  if (overlay === null || state.run.gateTick < overlay.inputFrom) return [];
  if (overlay.kind === 'revive') return [{ type: 'prompt', prompt: 'revive', rise: true }];
  if (overlay.kind === 'chest') return overlay.stage === 'choice' ? [{ type: 'prompt', prompt: 'chestChoice', choice: overlay.choices[0] ?? null }] : [{ type: 'prompt', prompt: 'chestCollect' }];
  if (overlay.banishAsk !== null) return [{ type: 'cancel' }];
  return [{ type: 'skip' }];
}

interface Ride {
  place: Vec;
  /** How the ride ended: the measure's seconds ran out, or the fight was over first. */
  end: 'the cap' | 'the fight was over' | 'no fight';
  /** The ticks of fight ridden, and the loops the role counted in them. */
  ticks: number;
  loops: number;
  /** The tells of the boss's own body, by its attack's name. */
  tells: Record<string, number>;
  /** The longest run of ticks with no tell of the boss's own: from the lock, between two tells, to the ride's end. */
  longest: number;
  /** The tells of a danger with no way out counted on their tick, each said. */
  noWay: string[];
  /** The tells of a danger, counted. */
  dangers: number;
  /** The tells of a danger of the other bodies in the fight (the boss's helpers and what the wave left), counted. */
  others: number;
  /** How far the game moved him from where he stood when the ring locked, at the most, in L. */
  moved: number;
  /** The map's walls as the field wrote them. */
  bounds: Bounds | null;
}

function ride(f: Fight, place: Vec): Ride {
  const row = data.level(f.level);
  const sim = createSim({ ...start, level: f.level, firstRun: false }, SEED, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < f.who);
  state.clock.wave = ticksOf(row.fights[f.who]!.atS) - 1;
  state.rider.pos = { ...place };
  state.rider.prev = { ...place };
  const cap = ticksOf(RIDE_S);
  const out: Ride = { place, end: 'no fight', ticks: 0, loops: 0, tells: {}, longest: 0, noWay: [], dangers: 0, others: 0, moved: 0, bounds: null };
  let from = -1;
  let last = -1;
  let stood: Vec | null = null;
  // The steps of the gate (an overlay's pause is a step and no tick): many times the ride's ticks at the most.
  for (let steps = 0; steps < (cap + ticksOf(row.fights[f.who]!.atS)) * (LATTICE_L + LATTICE_L); steps += 1) {
    state.rider.hp = state.rider.maxHp;
    const before = state.boss;
    const wayBefore = before === null ? undefined : (before.own as { way?: unknown }).way;
    if (before !== null && before.fight === f.who && before.stage === 'fight') {
      const body = state.enemies.find((e) => e.id === before.enemyId && !e.gone);
      if (body) body.hp = body.maxHp;
    }
    const events = sim.step(answer(state)).events;
    if (state.run.end !== null) throw new Error(`the run ended (${state.run.end.route}) at (${place.x}, ${place.y})`);
    const fight = state.boss;
    if (fight === null || fight.fight !== f.who) {
      if (from < 0) continue;
      out.end = 'the fight was over';
      break;
    }
    if (fight.stage !== 'fight') continue;
    const tick = state.clock.tick;
    if (from < 0) {
      from = tick;
      last = tick;
      stood = { ...state.rider.pos };
      out.bounds = state.field.bounds ?? null;
    }
    const way = (fight.own as { way?: unknown }).way;
    for (const e of events) {
      if (e.type !== 'attackBeat' || e.beat !== 'tell') continue;
      if (e.id !== fight.enemyId) {
        if (e.class !== 'none') out.others += 1;
        continue;
      }
      out.tells[e.attack] = (out.tells[e.attack] ?? 0) + 1;
      out.longest = Math.max(out.longest, tick - last);
      last = tick;
      if (e.class === 'none') continue;
      out.dangers += 1;
      // A way out counted on this tick: the frame wrote a new note, and it holds a way.
      if (way === null || way === undefined || way === wayBefore) out.noWay.push(`${e.attack} at ${((tick - from) / ticksOf(LATTICE_L)).toFixed(2)} s, knight at (${place.x.toFixed(2)}, ${place.y.toFixed(2)}): ${way === null || way === undefined ? 'no way out was found' : 'no check was made on its tick'}`);
    }
    out.loops = (fight.own[KEYS[f.role]!] as { loop: number }).loop;
    out.moved = Math.max(out.moved, Math.hypot(state.rider.pos.x - stood!.x, state.rider.pos.y - stood!.y));
    out.ticks = tick - from;
    if (out.ticks >= cap) {
      out.end = 'the cap';
      break;
    }
  }
  if (from >= 0) out.longest = Math.max(out.longest, state.clock.tick - last);
  // He sent no steering: the last steer the rider's state holds is none.
  expect(state.rider.steer).toEqual({ x: 0, y: 0 });
  return out;
}

/** THE LATTICE of a map: the knight's places at its walls. */
function lattice(b: Bounds): Vec[] {
  const r = data.number('rider_body_radius_L');
  const rows = (lo: number | null, hi: number | null): number[] => {
    const out: number[] = [];
    for (let k = 0; k < DEPTH; k += 1) {
      if (lo !== null) out.push(lo + r + k * LATTICE_L);
      if (hi !== null) out.push(hi - r - k * LATTICE_L);
    }
    return out;
  };
  const mid = (lo: number | null, hi: number | null) => (lo === null || hi === null ? 0 : (lo + hi) / 2);
  const xs = rows(b.x0, b.x1);
  const ys = rows(b.y0, b.y1);
  const places: Vec[] = [];
  // The corners: every pair of rows of two walls that meet.
  for (const x of xs) for (const y of ys) places.push({ x, y });
  // Each wall's middle (a Bridge's rail: the place of the level's start along it), row by row.
  for (const x of xs) places.push({ x, y: mid(b.y0, b.y1) });
  for (const y of ys) places.push({ x: mid(b.x0, b.x1), y });
  return places;
}

const seconds = (ticks: number) => (ticks / ticksOf(LATTICE_L)).toFixed(2);
const named = (r: Ride) => Object.entries(r.tells).map(([k, v]) => `${k} ${v}`).join(', ') || 'none';

describe('the knight who stands still at a map\'s wall, each role of land 1 on its walled levels (BUILD-55, point 4; ENEMIES-bosses.md l.144): no tell of a danger without its counted way out; no whole loop with no tell', () => {
  const all = fights();

  it('the land holds each of the five roles on a walled level, the Courtyard and the Bridge both', () => {
    expect([...new Set(all.map((f) => f.role))].sort()).toEqual(Object.keys(KEYS).sort());
    expect(all.length).toBeGreaterThan(Object.keys(KEYS).length);
  });

  for (const f of all) {
    const name = `${f.level}, fight ${f.who}: the ${f.role}${f.strong ? ', stronger form' : ''}`;
    it(name, () => {
      const middle = ride(f, { x: 0, y: 0 });
      expect(middle.end).not.toBe('no fight');
      expect(middle.bounds, 'a walled level has walls').not.toBeNull();
      const places = lattice(middle.bounds!);
      expect(places.length).toBeGreaterThan(DEPTH);
      const rides = places.map((p) => ride(f, p));
      const worst = rides.reduce((a, b) => (b.longest > a.longest ? b : a), rides[0]!);
      const noWay = [...middle.noWay, ...rides.flatMap((r) => r.noWay)];
      const dangers = middle.dangers + rides.reduce((a, r) => a + r.dangers, 0);
      const others = middle.others + rides.reduce((a, r) => a + r.others, 0);
      const moved = Math.max(...rides.map((r) => r.moved));
      console.log(`${name}: ${places.length} places of the lattice, ${seconds(middle.ticks)} s of fight each. At the middle: ${middle.loops} loops, tells ${named(middle)}, the longest time with no tell ${seconds(middle.longest)} s. `
        + `On the lattice: the longest time with no tell ${seconds(worst.longest)} s at (${worst.place.x.toFixed(2)}, ${worst.place.y.toFixed(2)}) (${worst.loops} loops, tells ${named(worst)}); ${dangers} tells of a danger of its own, ${noWay.length} without a counted way out; ${others} tells of a danger of the other bodies in the fight; the game moved him ${moved.toFixed(2)} L at the most.`);
      for (const r of rides) expect(r.end, `at (${r.place.x}, ${r.place.y})`).toBe(middle.end);
      // No tell of a danger without its counted way out.
      expect(noWay, noWay.slice(0, 5).join('\n')).toEqual([]);
      if (f.role === 'Runner') return;
      // He is attacked: by a danger of the boss's own, or of the bodies its cards call (the plain Warlord's guards).
      for (const r of [middle, ...rides]) expect(r.dangers + r.others, `at (${r.place.x}, ${r.place.y}): no tell of a danger in the whole ride`).toBeGreaterThan(0);
      if (f.role !== 'Warlord' || f.strong) expect(dangers).toBeGreaterThan(0);
      // No whole loop with no tell: a whole loop as the same fight played it at the map's middle.
      expect(middle.loops).toBeGreaterThan(0);
      const loop = middle.ticks / middle.loops;
      for (const r of [middle, ...rides]) expect(r.longest, `at (${r.place.x}, ${r.place.y}): ${seconds(r.longest)} s with no tell, a whole loop is ${seconds(loop)} s`).toBeLessThan(loop);
    }, RIDE_MS);
  }

  // The Runner flees, and plays the card of its loop's place when that card's When holds (ENEMIES-bosses.md
  // l.550; runner.ts): a knight who stands still far from it is told nothing in the whole fight, on the open
  // ground as at a wall, and the Runner leaves with its time (l.542).
  // RULED by the lead, Dec 4, 2026, 12:57 PM MT: no bound. "BUILD-55 point 3 forbids a place to win from
  // without playing; a knight who stands still against a Runner wins nothing: the Runner flees by its
  // cards' When and its fight ends by its leaving." The todo stays, by the same mail, with this reason.
  it.todo('the Runner and a knight who stands still: no bound on its time with no tell (ruled: he wins nothing by standing, the Runner leaves)');

  // The plain Warlord tells a knight who stands still its Call to Arms and its Rallying Roar, which lay no
  // danger (warlord.ts: W1's entry marks and W2's gust are no hazard), and never its Scimitar Reave: the
  // card's When wants him within its reach (ENEMIES-bosses.md l.507 to l.515) and the Warlord keeps its own
  // length from him in its rests. The dangers he is told are its guards'. So on the open ground as at a
  // wall. The stronger form lays its Muster Line on him.
  // RULED by the lead, Dec 4, 2026, 12:57 PM MT: "the kit as the plan writes it, while its guards lay the
  // danger". So no danger of its own body is asked of it above, and its guards' are (every place).
});
