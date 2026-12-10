// O1619, A MEASURE: does any cast of the game list another mark between two patches of one cast?
//
// THE LIMIT, as the scene states it and does not cure (src/scenes/level/view.ts, washMark): "the gate holds
// a pixel back by the mark that LAST laid there, so where another mark's wash is laid BETWEEN two patches of
// a cast in the list's order, on a pixel all three cover, the cast lies twice there. The model lists the
// marks by the tick they go live (model.ts, the marks' order): the patches of a cast that go live in one
// tick follow each other." The keeper's row O1619 (Dec 10, 2026, 8:42 AM MT): "the measure: whether any cast
// of the game lists another mark's wash between two patches of one cast; a new file under tests alone".
//
// WHAT IS A CAST HERE: the scene's own word and none of this file's. The model hands the discs of a cast on
// in `DrawItem.cast` (kinds.ts), "the SAME array on every item of the cast", and the view gives the things
// that carry the same array, by identity, one wash number. So this file reads the list the model makes and
// asks, for each array, what lies in the list between its first item and its last.
//
// WHAT IS COUNTED, in a picture (one list of the model for one state):
//   casts     the arrays that two FIRST items or more of the list carry (a danger mark is listed twice or
//             more: its first item, and after the bodies its LINE, kinds.ts, DrawItem.line: "Of it a painter
//             paints the mark's pale edge and nothing else". The wash is of the first item, so the lines are
//             left out here, a cast's and another mark's alike);
//   between   of them, those with the first item of a mark (kinds `hazard` and `warning`) of another cast,
//             or of none, in the list between two of their first items;
//   lapping   of `between`, those where such an item covers ground that two discs of the cast both cover:
//             the limit's own case, "on a pixel all three cover".
// And over a ride, beside them: the live discs of the family `patch` the rules laid (a live hazard whose
// printed footprint is a circle of that family: the model's own test of a disc, model.ts, isCastDisc), how
// many of them name a cast (Hazard.group), and how many casts stood with two such discs at once.
//
// A MEASURE AND ONE RULE. What it PRINTS is the measure (the lines that begin `CAST-WASH`). What it HOLDS:
//   1. the counter counts: a list of the model's own items laid by hand in the order disc, other, disc is
//      counted, and the same items in the order disc, disc, other are not (so a nought below is a nought);
//   2. each ride it plays is the stored ride (of this tree's data set, on the real loop with every real
//      module, its last checkpoint equal to the file's);
//   3. no picture of a stored ride holds a cast that is `lapping`: the row's fault, were it in the game.
// The model on MADE states is printed and held to nothing (two discs of one cast live on different ticks and
// a patch of no cast live on a tick between; the same three live on one tick, the patch of no cast laid
// between the two in the state; and the patch of no cast live before or after two discs of one tick): the
// cure, when it comes, is the scene's builder's and turns no test of this file red.
//
// PICKS of this file (no line of the plan speaks of a test's counter):
//   - WHICH ITEM LAYS A WASH is its painter's to say and no painter is asked here (the scene's own stand-in
//     lays a wash in a tell alone, table.ts; the marks' painter is another hand's): every first item of a
//     mark is read as one that may lay a wash, every line as one that lays none. So `between` and `lapping`
//     are the most the list allows, not what a painter lays. To undo: ask the painters (run.ts, laidFor).
//   - a model made anew for each picture, ticked once with the state and no event, as
//     tests/scenes/level/patch-cast.test.ts makes its own: so no fade of a patch that ended is in the list
//     (the fades are of the tick the scene was last ticked with) and a ride's cost is the pictures with a
//     cast alone. To undo: one model ticked with every step's events.
//   - a picture is made only on a step whose state holds two live discs of one group: with fewer the model
//     makes no array (model.ts, castsOf), so nothing can be counted there.
//   - `lapping` is asked on a grid of GRID by GRID places over the smaller of two discs that lap, each place
//     asked of both discs and of the other item by the scene's own inHazardItem. A sliver thinner than a
//     step of the grid is not seen. To undo: a finer grid.
//
// WHICH RIDES. With no word: the shortest stored ride of this tree's data set. With the word, every one, or
// the ones named:
//   CAST_WASH_RIDES=all npx vitest run tests/scenes/level/cast-wash-between.measure.test.ts
//   CAST_WASH_RIDES=judged/a.json,replays/b.json npx vitest run tests/scenes/level/cast-wash-between.measure.test.ts
// A ride of another data set is named in a line of its own and not played.
// No number of the game is typed here: the lengths of the made discs are the test's own, in the knight's radii.
import fs from 'node:fs';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ReplayDataSetError, addHazard, markFamilyOf } from '../../../src/sim/contract/index';
import type { Hazard, HazardMark, InputEvent, ReplayFile, State } from '../../../src/sim/contract/index';
import { buildModules, createSim, refuseReplay } from '../../../src/sim/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { inHazardItem } from '../../../src/scenes/level/in-mark';
import { MARK_PATCH } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { data } from '../../sim/integration/bed';
import { PHASE_1_WINDOWS, aspectOf } from './run';

const ROOT = path.resolve(__dirname, '../../..');
const FOLDERS = ['replays', 'judged'];
const WORD = 'CAST_WASH_RIDES';
const EVERY = 'all';
/**
 * The time limits, in milliseconds: numbers of the test's own patience, none of the game's (the lead's rule
 * of Dec 4, 2026, 1:22 AM MT: at least 60,000 where a test reads a carried file, at least 240,000 where it
 * rides the real loop). A stored ride is a whole level on every real module.
 */
const READ_LIST_MS = 60_000;
const STORED_RIDE_MS = 900_000;
/** The places asked across the smaller disc of two that lap, a side: the test's own. */
const GRID = 24;
const R = settingNumber('rider_body_radius_L');
/** The made discs, in the knight's radii and in ticks: the test's own. */
const AT = { r: 2, step: 1, span: 30 } as const;
/** The printed word as the rules' type holds it. */
const PATCH = MARK_PATCH as HazardMark['kind'];

interface Stored { name: string; file: ReplayFile; here: boolean }
interface Seen { casts: number; between: number; lapping: number; kinds: Map<string, number> }

/** The first item of a mark: the one a wash is laid by (the PICK above); its line is none. */
const isMark = (o: DrawItem): boolean => (o.kind === 'hazard' || o.kind === 'warning') && o.line !== true;

/** Whether an item covers ground that two discs of the cast both cover, asked on the grid. */
function lapsTwo(o: DrawItem, cast: NonNullable<DrawItem['cast']>): boolean {
  for (let i = 0; i < cast.length; i++) {
    for (let j = i + 1; j < cast.length; j++) {
      const a = cast[i]!.r <= cast[j]!.r ? cast[i]! : cast[j]!;
      const b = a === cast[i] ? cast[j]! : cast[i]!;
      if (Math.hypot(a.x - b.x, a.y - b.y) >= a.r + b.r) continue;
      for (let gx = 0; gx <= GRID; gx++) {
        for (let gy = 0; gy <= GRID; gy++) {
          const x = a.x - a.r + (2 * a.r * gx) / GRID;
          const y = a.y - a.r + (2 * a.r * gy) / GRID;
          if (Math.hypot(x - a.x, y - a.y) > a.r || Math.hypot(x - b.x, y - b.y) > b.r) continue;
          if (inHazardItem(o, x, y)) return true;
        }
      }
    }
  }
  return false;
}

/** The casts of one list, and those with a mark of another cast or of none between two of their items. */
function seenIn(list: readonly DrawItem[]): Seen {
  const at = new Map<NonNullable<DrawItem['cast']>, number[]>();
  list.forEach((o, i) => {
    if (o.cast === undefined || !isMark(o)) return;
    const found = at.get(o.cast);
    if (found) found.push(i);
    else at.set(o.cast, [i]);
  });
  const seen: Seen = { casts: 0, between: 0, lapping: 0, kinds: new Map() };
  for (const [cast, places] of at) {
    if (places.length < 2) continue;
    seen.casts += 1;
    let between = false;
    let lapping = false;
    for (let i = places[0]! + 1; i < places.at(-1)!; i++) {
      const o = list[i]!;
      if (o.cast === cast || !isMark(o)) continue;
      between = true;
      const word = `${o.kind}:${o.mark ?? 'no word'}`;
      seen.kinds.set(word, (seen.kinds.get(word) ?? 0) + 1);
      if (!lapping && lapsTwo(o, cast)) lapping = true;
    }
    if (between) seen.between += 1;
    if (lapping) seen.lapping += 1;
  }
  return seen;
}

/** The list of a model made anew for this state (the PICK above). */
function pictureOf(state: State): readonly DrawItem[] {
  const model = new SceneModel();
  model.tick(state, []);
  return model.list(state, 0);
}

/** The model's test of a disc of a cast (model.ts, isCastDisc), asked of the state. */
function isDisc(h: Hazard): boolean {
  const m = h.mark;
  return h.phase === 'live' && m !== undefined && markFamilyOf(m.kind) === MARK_PATCH && m.shape.kind === 'circle';
}

/**
 * A made state of three live patches that lap, laid in this order in the state: a disc of the cast, a patch
 * of no cast, a disc of the cast. `liveBack` says how many spans before this tick each went live.
 */
function made(liveBack: readonly [number, number, number]): State {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  state.hazards = [];
  const tick = state.clock.tick;
  const { x, y } = state.rider.pos;
  let cast: number | undefined;
  liveBack.forEach((back, i) => {
    const shape = { kind: 'circle' as const, x: x + i * AT.step * R, y, r: R * AT.r };
    const liveAt = tick - back * AT.span;
    const h = addHazard(state, {
      ownerId: -1, owner: 'enemies', attack: 'a patch of the test', class: 'Hit', phase: 'live',
      shape, liveAt, endAt: tick + AT.span, once: false, own: {}, tellAt: liveAt - AT.span,
      mark: { kind: PATCH, shape: { ...shape }, from: liveAt - AT.span },
    });
    // The middle one is of no cast; the two others share the first one's id (types.ts, Hazard.group).
    if (i === 1) return;
    if (cast === undefined) cast = h.id;
    h.group = cast;
  });
  return state;
}

function ofThisDataSet(file: ReplayFile): boolean {
  try {
    refuseReplay(file, data);
    return true;
  } catch (e) {
    if (e instanceof ReplayDataSetError) return false;
    throw e;
  }
}

const stored: Stored[] = FOLDERS.flatMap((folder) => {
  const full = path.join(ROOT, folder);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full).filter((n) => n.endsWith('.json')).sort().map((n) => {
    const file = JSON.parse(fs.readFileSync(path.join(full, n), 'utf8')) as ReplayFile;
    return { name: `${folder}/${n}`, file, here: ofThisDataSet(file) };
  });
});
const here = stored.filter((s) => s.here);
const asked = (process.env[WORD] ?? '').split(',').map((s) => s.trim()).filter((s) => s !== '');
/** The rides this run plays: every one of this data set, the ones named, or the shortest. */
const rides: Stored[] = asked.includes(EVERY)
  ? here
  : asked.length > 0
    ? here.filter((s) => asked.includes(s.name))
    : [...here].sort((a, b) => a.file.steps - b.file.steps || a.name.localeCompare(b.name)).slice(0, 1);

interface Ride {
  equal: boolean;
  /** The live discs of the family `patch`, each hazard once; those of them that name a cast. */
  discs: number; grouped: number;
  /** The casts that stood with two live discs or more at once, each cast once; the steps with one. */
  twos: number; steps: number;
  pictures: number; casts: number; between: number; lapping: number;
  /** The discs by the name of their attack, as `name: all/with a cast`. */
  attacks: Map<string, [number, number]>;
  kinds: Map<string, number>;
}
const COLUMNS = ['discs', 'grouped', 'twos', 'steps', 'pictures', 'casts', 'between', 'lapping'] as const;
const NAMES: Record<(typeof COLUMNS)[number], string> = {
  discs: 'live discs of the family patch', grouped: 'of them with a cast', twos: 'casts with two live discs at once',
  steps: 'steps with such a cast', pictures: 'pictures listed', casts: 'casts in them',
  between: 'with a mark between', lapping: 'lapping',
};
const words = (r: Pick<Ride, (typeof COLUMNS)[number]>): string => COLUMNS.map((k) => `${NAMES[k]} ${r[k]}`).join(', ');
const pairs = (m: Map<string, [number, number]>): string => [...m].sort(([a], [b]) => a.localeCompare(b)).map(([k, [all, cast]]) => `${k} ${all}/${cast}`).join('; ') || 'none';

/** One stored ride from its file, on the real loop with every real module. */
function play(file: ReplayFile): Ride {
  const byTick = new Map<number, InputEvent[]>();
  for (const input of file.inputs) {
    const list = byTick.get(input.tick);
    if (list === undefined) byTick.set(input.tick, [input]);
    else list.push(input);
  }
  const sim = createSim(file.start, file.seed, file.capRow, buildModules(), { data, buildCommit: file.buildCommit });
  const ride: Ride = { equal: false, discs: 0, grouped: 0, twos: 0, steps: 0, pictures: 0, casts: 0, between: 0, lapping: 0, attacks: new Map(), kinds: new Map() };
  const known = new Set<number>();
  const stood = new Set<number>();
  const groups = new Map<number, number>();
  for (let played = 0; played < file.steps; played += 1) {
    sim.step(byTick.get(played) ?? []);
    groups.clear();
    for (const h of sim.state.hazards) {
      if (!isDisc(h)) continue;
      if (!known.has(h.id)) {
        known.add(h.id);
        ride.discs += 1;
        const row = ride.attacks.get(h.attack) ?? [0, 0];
        row[0] += 1;
        if (h.group !== undefined) { ride.grouped += 1; row[1] += 1; }
        ride.attacks.set(h.attack, row);
      }
      if (h.group !== undefined) groups.set(h.group, (groups.get(h.group) ?? 0) + 1);
    }
    let two = false;
    for (const [group, count] of groups) {
      if (count < 2) continue;
      two = true;
      if (!stood.has(group)) { stood.add(group); ride.twos += 1; }
    }
    if (!two) continue;
    ride.steps += 1;
    ride.pictures += 1;
    const seen = seenIn(pictureOf(sim.state));
    ride.casts += seen.casts;
    ride.between += seen.between;
    ride.lapping += seen.lapping;
    for (const [k, n] of seen.kinds) ride.kinds.set(k, (ride.kinds.get(k) ?? 0) + n);
  }
  const last = sim.state.log.checkpoints.at(-1);
  const kept = file.checkpoints.at(-1);
  ride.equal = last !== undefined && kept !== undefined && last.hash === kept.hash;
  return ride;
}

describe('O1619, a measure: another mark between two patches of one cast in the model\'s list', () => {
  it('the counter counts: disc, other, disc is counted and disc, disc, other is not', () => {
    const list = pictureOf(made([0, 0, 0]));
    const ofCast = list.filter((o) => isMark(o) && o.cast !== undefined);
    const other = list.filter((o) => isMark(o) && o.cast === undefined);
    // The made state is read as it was made: two discs of one array and a patch of none.
    expect(new Set(ofCast.map((o) => o.cast)).size).toBe(1);
    expect(new Set(ofCast.map((o) => o.id)).size).toBe(2);
    expect(new Set(other.map((o) => o.id)).size).toBe(1);
    const first = ofCast.filter((o) => o.id === ofCast[0]!.id);
    const second = ofCast.filter((o) => o.id !== ofCast[0]!.id);
    const split = seenIn([...first, ...other, ...second]);
    expect([split.casts, split.between, split.lapping]).toEqual([1, 1, 1]);
    const whole = seenIn([...first, ...second, ...other]);
    expect([whole.casts, whole.between, whole.lapping]).toEqual([1, 0, 0]);
  }, READ_LIST_MS);

  it('the model on made states, printed and held to nothing but that the cast is listed', () => {
    const cases: [string, readonly [number, number, number]][] = [
      ['two discs of a cast live on different ticks, a patch of no cast live on a tick between', [2, 1, 0]],
      ['the same three live on one tick, the patch of no cast laid between the two in the state', [0, 0, 0]],
      ['the two discs live on one tick, the patch of no cast live before them', [0, 1, 0]],
      ['the two discs live on one tick, the patch of no cast live after them', [1, 0, 1]],
    ];
    for (const [name, back] of cases) {
      const seen = seenIn(pictureOf(made(back)));
      console.log(`CAST-WASH MADE | ${name}: casts ${seen.casts}, with a mark between ${seen.between}, lapping ${seen.lapping}`);
      expect(seen.casts).toBe(1);
    }
  }, READ_LIST_MS);

  it('the stored rides are found', () => {
    expect(here.length).toBeGreaterThan(0);
    expect(rides.length).toBeGreaterThan(0);
    for (const name of asked) if (name !== EVERY) expect(here.map((s) => s.name), `${name} is no stored ride of this data set`).toContain(name);
  }, READ_LIST_MS);

  const total = { discs: 0, grouped: 0, twos: 0, steps: 0, pictures: 0, casts: 0, between: 0, lapping: 0 };
  const attacks = new Map<string, [number, number]>();
  let counted = 0;

  afterAll(() => {
    for (const s of stored) if (!s.here) console.log(`CAST-WASH ${s.name} | of another data set: not played, not counted`);
    console.log(`CAST-WASH THE SUM of ${counted} of ${stored.length} stored rides | ${words(total)}`);
    console.log(`CAST-WASH THE SUM of ${counted} of ${stored.length} stored rides | the discs by attack, all/with a cast: ${pairs(attacks)}`);
  });

  for (const s of rides) {
    it(`${s.name}: no picture of the ride holds a cast with another mark between two of its patches on ground both cover`, () => {
      const ride = play(s.file);
      console.log(`CAST-WASH ${s.name}, ${s.file.steps} steps | ${words(ride)}`);
      console.log(`CAST-WASH ${s.name} | the discs by attack, all/with a cast: ${pairs(ride.attacks)}`);
      if (ride.kinds.size > 0) console.log(`CAST-WASH ${s.name} | the marks between, by kind and word: ${[...ride.kinds].map(([k, n]) => `${k} ${n}`).join('; ')}`);
      expect(ride.equal, 'the ride played is the stored ride: its last checkpoint is the file\'s').toBe(true);
      counted += 1;
      for (const k of COLUMNS) total[k] += ride[k];
      for (const [k, [all, cast]] of ride.attacks) {
        const row = attacks.get(k) ?? [0, 0];
        row[0] += all;
        row[1] += cast;
        attacks.set(k, row);
      }
      expect(ride.lapping, 'casts whose two patches hold another mark between them in the list, on ground both cover').toBe(0);
    }, STORED_RIDE_MS);
  }
});
