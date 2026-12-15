// A BOLT OF SEVERAL PIECES IS ONE SHOT (the lead's rulings of Dec 6, 2026, 12:29 PM MT, point 3, and 1:00 PM
// MT, point 5: "list ONE shot a bolt with its head on the live piece of greatest flown and ... hand the
// painters the pieces in order"; src/sim/contract/types.ts, Hazard.pieceOf; src/sim/contract/pieces.ts,
// thingOf, piecesOf, piecePathOf; src/contracts/world.ts, WorldItem.boltPath).
// The rules lay one bent bolt as straight pieces that name one first piece (the Lure Bolts of land 7,
// game-plan/boss-cards/LA7-gloaming-glade.md l.76: "the 0.25 L Bolt line drawn as an arc"); each piece is
// told, is live while the bolt is on it and is over as a hazard of its own. RED before this row: the scene
// listed a shot a live piece (two on a tick that crosses a joint, each under its own id, the id changing as
// the bolt flew on), and no item said the line of the whole.
// What stands here:
//  - in the tell every piece is listed on the ground as it was, and each carries the SAME list `boltPath`:
//    the bow's mouth, each joint once, the far tip;
//  - in flight ONE item of the kind shot under the thing's number (thingOf), its head on the part of the
//    line flown in this tick (at the tick's last picture on the live piece of greatest flown), its way the
//    way of the piece its head is on, its mouth and its way flown along the bent line, the same list still,
//    also after the first pieces are over and out of the state;
//  - a bolt of one piece says no list, as before.
// The rule reads no view: the bed is laid at no view by name.
// No number of the game is typed: every length is the knight's radius, the counts and the ways are the test's own.
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE, addHazard, pieceStrays, thingOf } from '../../../src/sim/contract/index';
import type { WorldItem } from '../../../src/contracts/world';
import type { Hazard, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { riderRadius } from '../../../src/scenes/level/kinds';
import { GROUND_AND_SHOT } from '../../../src/scenes/level/footprint';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** A test's own limit: a demo state and its lists, nothing rides the loop. */
const TEST_MS = 60_000;
const R = riderRadius();
/**
 * The made bolt: its pieces, the turn at each joint, a piece's length and the half breadth in the knight's
 * radii, the ticks it is told, the ticks it flies its whole line in. The line is `pieces` lengths long and
 * a tick's part is two thirds of a length, so the ticks cross joints (the second and the fifth), end on one
 * (the third) and lie within a piece.
 */
const AT = { pieces: 4, bend: Math.PI / 12, piece: 2, half: 0.25, tell: 3, strike: 6 } as const;
const PIECE = R * AT.piece;
const HALF = R * AT.half;
const WHOLE = PIECE * AT.pieces;
const WAYS = [0, -Math.PI / 2, Math.PI * 0.75] as const;
/** The shares of a tick the pictures are drawn at: none of them lays a head on a joint of a crossing tick. */
const ALPHAS = [0, 0.25, 0.6, 1] as const;
/** How near two places of the test's own reckoning lie: a rounding. */
const NEAR = 9;

interface Bolt {
  /** The mouth, the joints and the tip: the middle line of the whole. */
  line: { x: number; y: number }[];
  ways: number[];
  pieces: Hazard[];
  /** The tick it flies from. */
  from: number;
}

function bed(): { state: State; model: SceneModel } {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
  dev.state.hazards = [];
  return { state: dev.state, model: new SceneModel() };
}

/** The place at a length along a bolt's middle line, from its mouth. */
function placeAt(bolt: Bolt, length: number): { x: number; y: number } {
  const k = Math.min(AT.pieces - 1, Math.max(0, Math.floor(length / PIECE)));
  const a = bolt.line[k]!;
  const w = bolt.ways[k]!;
  return { x: a.x + Math.cos(w) * (length - k * PIECE), y: a.y + Math.sin(w) * (length - k * PIECE) };
}

/** What a piece is told as: its part of the line, a round end reaching to the mouth and to the tip, the joints on the line. */
function told(bolt: Pick<Bolt, 'line' | 'ways'>, k: number): Hazard['shape'] {
  const a = bolt.line[k]!;
  const b = bolt.line[k + 1]!;
  const w = bolt.ways[k]!;
  const lead = k === 0 ? HALF : 0;
  const trail = k === AT.pieces - 1 ? HALF : 0;
  return { kind: 'capsule', x0: a.x + Math.cos(w) * lead, y0: a.y + Math.sin(w) * lead, x1: b.x - Math.cos(w) * trail, y1: b.y - Math.sin(w) * trail, r: HALF };
}

/**
 * A bent bolt in its tell, as the contract words its maker (Hazard.pieceOf): its pieces laid first piece
 * first, each naming the first (the first names none, or itself where `own`), the joints meeting.
 */
function lay(state: State, way: number, named: boolean, own = false): Bolt {
  const { x, y } = state.rider.pos;
  const line = [{ x: x + R * 3, y: y - R * 3 }];
  const ways: number[] = [];
  for (let k = 0; k < AT.pieces; k++) {
    const w = way + k * AT.bend;
    const a = line[k]!;
    ways.push(w);
    line.push({ x: a.x + Math.cos(w) * PIECE, y: a.y + Math.sin(w) * PIECE });
  }
  const tick = state.clock.tick;
  const from = tick + AT.tell;
  const pieces: Hazard[] = [];
  for (let k = 0; k < AT.pieces; k++) {
    const h = addHazard(state, {
      ownerId: -1, owner: 'boss', attack: 'a bent bolt of the test', class: 'Hit', phase: 'tell', shape: told({ line, ways }, k),
      liveAt: from + onOf(k), endAt: from + offOf(k), once: true, own: {}, tellAt: tick,
    });
    if (named && (k > 0 || own)) h.pieceOf = pieces[0]?.id ?? h.id;
    pieces.push(h);
  }
  return { line, ways, pieces, from };
}

/** The first tick of its flight the bolt is on a piece, and the first it is past it: whole pieces over whole ticks, so no rounding moves a tick. */
const onOf = (k: number): number => Math.min(AT.strike - 1, Math.floor((k * AT.strike) / AT.pieces));
const offOf = (k: number): number => (k === AT.pieces - 1 ? AT.strike : Math.min(AT.strike, Math.max(onOf(k) + 1, Math.ceil(((k + 1) * AT.strike) / AT.pieces))));
/** The length of the line behind the bolt at the first moment of a tick of its flight. */
const behindAt = (t: number): number => (WHOLE * t) / AT.strike;

/**
 * The state at the tick `t` of the bolt's flight: a piece the bolt has not come to stays told, a piece it
 * is past is over and out of the state, and a piece it is on is live as the part of it flown in this tick,
 * with the bolt's mouth and the way from the mouth to that part's first end (`words`: types.ts, Hazard.mouth
 * and Hazard.flown).
 */
function fly(state: State, bolt: Bolt, t: number, words: boolean): Hazard[] {
  state.clock.tick = bolt.from + t;
  const live: Hazard[] = [];
  bolt.pieces.forEach((h, k) => {
    if (t >= offOf(k)) { h.phase = 'spent'; return; }
    if (t < onOf(k)) return;
    const a = Math.min(Math.max(behindAt(t) - k * PIECE, 0), PIECE);
    const b = Math.min(Math.max(behindAt(t + 1) - k * PIECE, 0), PIECE);
    const p = bolt.line[k]!;
    const w = bolt.ways[k]!;
    h.phase = 'live';
    h.shape = { kind: 'capsule', x0: p.x + Math.cos(w) * a, y0: p.y + Math.sin(w) * a, x1: p.x + Math.cos(w) * b, y1: p.y + Math.sin(w) * b, r: HALF };
    if (words) {
      h.mouth ??= { x: bolt.line[0]!.x, y: bolt.line[0]!.y };
      h.flown = k * PIECE + a;
    }
    live.push(h);
  });
  state.hazards = state.hazards.filter((h) => h.phase !== 'spent');
  return live;
}

/** The whole line as the picture's seam words it: x then y of the mouth, of each joint and of the tip. */
const listOf = (bolt: Bolt): number[] => bolt.line.flatMap((p) => [p.x, p.y]);

function near(got: readonly number[] | undefined, want: readonly number[]): void {
  expect(got).toBeDefined();
  expect(got!.length).toBe(want.length);
  want.forEach((v, i) => expect(got![i]!).toBeCloseTo(v, NEAR));
}

const shots = (list: readonly DrawItem[]): DrawItem[] => list.filter((o) => o.kind === 'shot');
/** The marks on the ground at their first listing, in the order the rules laid them (the scene lists the marks in an order of its own). */
const marks = (list: readonly DrawItem[]): DrawItem[] => list.filter((o) => o.kind === 'hazard' && o.line !== true).sort((a, b) => a.id - b.id);

/** The whole of a made bolt's flight, read picture by picture. `seen`: the scene looked at its tell. */
function flight(way: number, own: boolean, words: boolean, seen: boolean): void {
  const { state, model } = bed();
  const bolt = lay(state, way, true, own);
  const thing = thingOf(bolt.pieces[0]!);
  expect(pieceStrays(state.hazards)).toEqual([]);
  if (seen) for (let i = 0; i < AT.tell; i++) { state.clock.tick = bolt.from - AT.tell + i; model.tick(state, []); }
  for (let t = 0; t < AT.strike; t++) {
    const live = fly(state, bolt, t, words);
    expect(pieceStrays(state.hazards)).toEqual([]);
    model.tick(state, []);
    for (const alpha of ALPHAS) {
      const list = model.list(state, alpha);
      const got = shots(list);
      // ONE shot, under the thing's number on every tick, also after its first piece is out of the state.
      expect(got.length).toBe([thing].length);
      const item = got[0]!;
      expect(item.id).toBe(thing);
      const flown = behindAt(t) + alpha * (behindAt(t + 1) - behindAt(t));
      const head = placeAt(bolt, flown);
      expect(item.x).toBeCloseTo(head.x, NEAR);
      expect(item.y).toBeCloseTo(head.y, NEAR);
      // Where it was at the tick's first moment: the first end of the first live piece.
      const was = placeAt(bolt, behindAt(t));
      expect(item.x2).toBeCloseTo(was.x, NEAR);
      expect(item.y2).toBeCloseTo(was.y, NEAR);
      expect(item.size).toBe(HALF);
      // Its way: the way of a live piece its head lies on; at the tick's last picture the one of greatest flown.
      const on = live.filter((h) => {
        const s = h.shape;
        if (s.kind !== 'capsule') return false;
        const length = Math.hypot(s.x1 - s.x0, s.y1 - s.y0);
        return Math.hypot(item.x - s.x0, item.y - s.y0) + Math.hypot(s.x1 - item.x, s.y1 - item.y) - length < R * Number.EPSILON * 1024;
      });
      expect(on.length).toBeGreaterThan(0);
      const piece = alpha === ALPHAS[ALPHAS.length - 1] ? live[live.length - 1]! : on[on.length - 1]!;
      if (alpha === ALPHAS[ALPHAS.length - 1]) expect(on).toContain(piece);
      const turn = item.angle - bolt.ways[bolt.pieces.indexOf(piece)]!;
      expect(Math.atan2(Math.sin(turn), Math.cos(turn))).toBeCloseTo(0, NEAR);
      if (words || seen) {
        // The mouth and the way behind the head ALONG the bent line: the rules' words, or the kept line's.
        expect(item.from!.x).toBeCloseTo(bolt.line[0]!.x, NEAR);
        expect(item.from!.y).toBeCloseTo(bolt.line[0]!.y, NEAR);
        expect(item.flown!).toBeCloseTo(flown, NEAR);
      }
      // The same whole list, where the scene saw the tell; none where it never did.
      if (seen) near(item.boltPath, listOf(bolt));
      else expect(item.boltPath).toBeUndefined();
      // The pieces the bolt has not come to are told on the ground still, each with the list.
      const ahead = marks(list);
      expect(ahead.map((o) => o.id)).toEqual(state.hazards.filter((h) => h.phase === 'tell').map((h) => h.id));
      for (const o of ahead) expect(o.boltPath).toBe(item.boltPath);
    }
  }
  // Past its strike nothing of it is listed.
  fly(state, bolt, AT.strike, words);
  model.tick(state, []);
  expect(model.list(state, ALPHAS[0]).filter((o) => o.kind === 'shot' || o.kind === 'hazard')).toEqual([]);
}

describe('a bolt the rules lay as several pieces is one thing of the picture', () => {
  it('in its tell every piece is listed on the ground as it was, and each carries the same list: the mouth, each joint once, the tip', () => {
    for (const way of WAYS) {
      const { state, model } = bed();
      const bolt = lay(state, way, true);
      expect(pieceStrays(state.hazards)).toEqual([]);
      for (let i = 0; i < AT.tell; i++) {
        model.tick(state, []);
        for (const alpha of ALPHAS) {
          const list = model.list(state, alpha);
          expect(shots(list)).toEqual([]);
          const got = marks(list);
          expect(got.map((o) => o.id)).toEqual(bolt.pieces.map((h) => h.id));
          got.forEach((o, k) => {
            const s = bolt.pieces[k]!.shape;
            if (s.kind !== 'capsule') throw new Error('a made piece is a capsule');
            // The piece as it was: its own ends and half breadth.
            expect([o.x, o.y, o.x2, o.y2, o.size]).toEqual([s.x0, s.y0, s.x1, s.y1, s.r]);
            near(o.boltPath, listOf(bolt));
            // One list for the thing: the same array on each of its pieces.
            expect(o.boltPath).toBe(got[0]!.boltPath);
          });
        }
        state.clock.tick++;
      }
    }
  }, TEST_MS);

  it('in flight ONE shot under the thing\'s number: its head on the part flown in the tick, its mouth and way flown along the bent line, the whole list still after the first pieces are gone', () => {
    for (const way of WAYS) flight(way, false, true, true);
  }, TEST_MS);

  it('a first piece that names itself reads as one that names none', () => {
    flight(WAYS[0], true, true, true);
  }, TEST_MS);

  it('a maker that writes neither word: the mouth is the list\'s first place and the way flown is along the list', () => {
    for (const way of WAYS) flight(way, false, false, true);
  }, TEST_MS);

  it('a bolt the scene never saw told (a state shown by hand): one shot with its head as the rules lay it, and no list', () => {
    flight(WAYS[1], false, true, false);
  }, TEST_MS);

  it('RED CONTROL: the same pieces with no word of a thing are hazards of their own, a shot a live piece under its own id, and say no list', () => {
    const { state, model } = bed();
    const bolt = lay(state, WAYS[0], false);
    for (let i = 0; i < AT.tell; i++) {
      state.clock.tick = bolt.from - AT.tell + i;
      model.tick(state, []);
      // THE FLOOR (row O4053): in their tell the pieces with no word of a thing are listed as marks, each one by its id.
      // PICK: by their ids in the rules' order, as the named pieces are asked above, not by a count alone: an id says
      // WHICH hazards the asks below run over. To undo: `toHaveLength(AT.pieces)` in its place, here and at the two floors below.
      const inTell = marks(model.list(state, ALPHAS[0]));
      expect(inTell.map((o) => o.id)).toEqual(bolt.pieces.map((h) => h.id));
      for (const o of inTell) expect(o.boltPath).toBeUndefined();
    }
    for (let t = 0; t < AT.strike; t++) {
      const live = fly(state, bolt, t, true);
      model.tick(state, []);
      const got = shots(copy(model.list(state, ALPHAS[1])));
      expect(got.map((o) => o.id)).toEqual(live.map((h) => h.id));
      for (const o of got) expect(o.boltPath).toBeUndefined();
    }
  }, TEST_MS);
});

// THE TWO NUMBERS OF THE ONE LINE (the round after T53; src/contracts/world.ts, WorldItem.boltTold and
// WorldItem.boltOver; the marks' painter's R-BOLT-1 and R-BOLT-2; the lead's yes of Dec 6, 2026, 2:25 PM MT:
// the words are the contract's to type, the scene's to write, the marks' painter's to read).
//  - boltTold: "how far the tell of the thing's FIRST piece has run, a share from 0 to 1, as `t` is of an
//    item's own tell; 1 from the tick that piece is live, and after it is over and out of the state. The same
//    number on every item of the thing in one picture";
//  - boltOver: "the count of the thing's pieces, from its first and with no piece skipped, that are over and
//    out of the state ... 0 while the first piece stands. A piece over before one that comes earlier in the
//    list is not counted until those before it are over";
//  - "Absent: an item with no `boltPath`".
/** The two numbers of an item as a painter reads them. */
const toldOf = (o: DrawItem): number | undefined => (o as unknown as WorldItem).boltTold;
const overOf = (o: DrawItem): number | undefined => (o as unknown as WorldItem).boltOver;
/** The pieces of the made bolt, from its first and none skipped, that are over at the tick `t` of its flight. */
function overAt(t: number): number {
  let n = 0;
  while (n < AT.pieces && t >= offOf(n)) n++;
  return n;
}
/** The items of a thing in a picture: its pieces on the ground and its shot. */
const itemsOfBolt = (list: readonly DrawItem[]): DrawItem[] => list.filter((o) => (o.kind === 'shot' || o.kind === 'hazard') && o.line !== true);

describe('the two numbers of a bolt drawn as one line (WorldItem.boltTold, WorldItem.boltOver)', () => {
  it('RED FIRST: in the tell every piece says how far the FIRST piece\'s tell has run, the first piece\'s own `t`, and that no piece is over', () => {
    for (const way of WAYS) {
      const { state, model } = bed();
      const bolt = lay(state, way, true);
      const first = bolt.pieces[0]!;
      const runs: number[] = [];
      for (let i = 0; i < AT.tell; i++) {
        model.tick(state, []);
        for (const alpha of ALPHAS) {
          const got = marks(model.list(state, alpha));
          expect(got.length).toBe(AT.pieces);
          // As `t` is of an item's own tell: the share of the first piece's tell run at this picture, read from its two ticks.
          const want = Math.min(1, Math.max(0, (state.clock.tick + alpha - first.tellAt!) / (first.liveAt - first.tellAt!)));
          expect(got[0]!.t).toBeCloseTo(want, NEAR);
          for (const o of got) {
            expect(toldOf(o)).toBe(got[0]!.t);
            expect(overOf(o)).toBe(0);
          }
          // A piece after the first is told longer: its own `t` is its own and no copy of the number.
          expect(got[AT.pieces - 1]!.t).toBeLessThan(toldOf(got[AT.pieces - 1]!)! + (alpha === 0 && i === 0 ? 1 : 0));
          runs.push(toldOf(got[0]!)!);
        }
        state.clock.tick++;
      }
      // The number runs on with the pictures and is never above a whole.
      for (let k = 1; k < runs.length; k++) expect(runs[k]!).toBeGreaterThanOrEqual(runs[k - 1]!);
      expect(runs[runs.length - 1]!).toBeGreaterThan(runs[0]!);
      expect(Math.max(...runs)).toBeLessThanOrEqual(1);
    }
  }, TEST_MS);

  it('RED FIRST: in flight every item of the thing, its shot and the pieces told ahead, says the tell run whole and the count of the pieces over from the first, also with the first piece out of the state', () => {
    for (const way of WAYS) {
      const { state, model } = bed();
      const bolt = lay(state, way, true);
      for (let i = 0; i < AT.tell; i++) { state.clock.tick = bolt.from - AT.tell + i; model.tick(state, []); }
      const counts = new Set<number>();
      for (let t = 0; t < AT.strike; t++) {
        fly(state, bolt, t, true);
        model.tick(state, []);
        for (const alpha of ALPHAS) {
          const items = itemsOfBolt(model.list(state, alpha));
          expect(items.filter((o) => o.kind === 'shot').length).toBe(1);
          for (const o of items) {
            expect(o.boltPath).toBeDefined();
            expect(toldOf(o)).toBe(1);
            expect(overOf(o)).toBe(overAt(t));
          }
        }
        counts.add(overAt(t));
      }
      // The made flight holds pictures with none over and with several over: the count is read on both.
      expect(counts.has(0)).toBe(true);
      expect(Math.max(...counts)).toBeGreaterThan(1);
      expect(Math.max(...counts)).toBeLessThan(AT.pieces);
    }
  }, TEST_MS);

  it('RED FIRST: no piece is skipped: a piece over before one that comes earlier is not counted until those before it are over; and a spent piece that still stands in the state is over', () => {
    const { state, model } = bed();
    const bolt = lay(state, WAYS[0], true);
    model.tick(state, []);
    const [first, second] = bolt.pieces as [Hazard, Hazard];
    // The second piece is out of the state while the first stands told: none is counted.
    state.clock.tick++;
    state.hazards = state.hazards.filter((h) => h !== second);
    model.tick(state, []);
    const before = marks(model.list(state, ALPHAS[0]));
    expect(before.map((o) => o.id)).toEqual(bolt.pieces.filter((h) => h !== second).map((h) => h.id));
    for (const o of before) expect(overOf(o)).toBe(0);
    // The first is spent and stands in the state still (listed no more): it is over, and the second behind it counts with it.
    state.clock.tick++;
    first.phase = 'spent';
    model.tick(state, []);
    const after = marks(model.list(state, ALPHAS[0]));
    expect(after.map((o) => o.id)).toEqual(bolt.pieces.filter((h) => h !== second && h !== first).map((h) => h.id));
    for (const o of after) {
      expect(overOf(o)).toBe([first, second].length);
      expect(toldOf(o)).toBe(1);
    }
  }, TEST_MS);

  it('an item with no list says neither number: the pieces with no word of a thing, and a bolt the scene never saw told', () => {
    const plain = bed();
    const loose = lay(plain.state, WAYS[0], false);
    plain.model.tick(plain.state, []);
    // THE FLOOR (row O4053): the four pieces are listed as marks before they are asked.
    // PICK: the loop after the first tick of the flight, below, gets no floor of its own: the red control asks that shot
    // listed by its id (the same bed, the same tick, the same alpha). To undo: a count before that loop.
    const inTell = marks(plain.model.list(plain.state, ALPHAS[1]));
    expect(inTell.map((o) => o.id)).toEqual(loose.pieces.map((h) => h.id));
    for (const o of inTell) expect([o.boltPath, toldOf(o), overOf(o)]).toEqual([undefined, undefined, undefined]);
    fly(plain.state, loose, 0, true);
    plain.model.tick(plain.state, []);
    for (const o of itemsOfBolt(plain.model.list(plain.state, ALPHAS[1]))) expect([o.boltPath, toldOf(o), overOf(o)]).toEqual([undefined, undefined, undefined]);
    const unseen = bed();
    const bolt = lay(unseen.state, WAYS[0], true);
    fly(unseen.state, bolt, 1, true);
    unseen.model.tick(unseen.state, []);
    const items = itemsOfBolt(unseen.model.list(unseen.state, ALPHAS[1]));
    expect(items.length).toBeGreaterThan(1);
    for (const o of items) expect([o.boltPath, toldOf(o), overOf(o)]).toEqual([undefined, undefined, undefined]);
  }, TEST_MS);
});

// WHERE THE LINE STILL ON THE GROUND BEGINS (src/contracts/world.ts, WorldItem.boltGround, the contract
// builder's 92e5f46b137f5758b937ce54fe237152f83aa8de on agent/door-cover; the marks' painter's ask of Dec 9,
// 2026, 6:30 PM MT; the scene's pick of 6:29 PM MT; the lead's yes of 7:35 PM MT). RED before this row: no
// item said the number, and a painter of the mark on the ground began its line at `boltOver`, under the
// piece that flies.
//  - "the count of the thing's pieces, from its first and with no piece skipped, that are listed on the
//    ground no more: over, or flying as the shot; a whole number from `boltOver` to the list's places less one";
//  - "Equal to `boltOver` while no piece of the thing is the shot. The same number on every item of the
//    thing in one picture";
//  - "Absent: an item with no `boltPath`".
/** The number as a painter reads it (the word stands on another branch until the two are joined). */
const groundOf = (o: DrawItem): number | undefined => (o as unknown as { boltGround?: number }).boltGround;
/** The pieces of the thing still listed on the ground in a picture. */
const onGround = (list: readonly DrawItem[]): DrawItem[] => marks(list).filter((o) => o.boltPath !== undefined);

describe('where a bolt\'s line still on the ground begins (WorldItem.boltGround)', () => {
  it('RED FIRST: in the tell no piece is the shot: every piece says the count of the pieces over, none', () => {
    const { state, model } = bed();
    lay(state, WAYS[0], true);
    for (let i = 0; i < AT.tell; i++) {
      model.tick(state, []);
      for (const alpha of ALPHAS) {
        const got = onGround(model.list(state, alpha));
        expect(got.length).toBe(AT.pieces);
        for (const o of got) expect(groundOf(o)).toBe(overOf(o));
      }
      state.clock.tick++;
    }
  }, TEST_MS);

  it('RED FIRST: in flight every item of the thing says the count of its pieces, from the first, listed on the ground no more: the pieces of the picture\'s own ground are the rest', () => {
    for (const way of WAYS) {
      const { state, model } = bed();
      const bolt = lay(state, way, true);
      for (let i = 0; i < AT.tell; i++) { state.clock.tick = bolt.from - AT.tell + i; model.tick(state, []); }
      const ahead = new Set<number>();
      for (let t = 0; t < AT.strike; t++) {
        const live = fly(state, bolt, t, true);
        model.tick(state, []);
        for (const alpha of ALPHAS) {
          const list = model.list(state, alpha);
          const items = itemsOfBolt(list);
          const lying = onGround(list);
          // The made pieces carry no printed footprint: a live one is the shot and lies on the ground no more.
          expect(lying.length).toBe(AT.pieces - overAt(t) - live.length);
          const want = AT.pieces - lying.length;
          for (const o of items) {
            expect(groundOf(o)).toBe(want);
            expect(groundOf(o)!).toBeGreaterThanOrEqual(overOf(o)!);
            expect(groundOf(o)!).toBeLessThanOrEqual(o.boltPath!.length / [o.x, o.y].length - 1);
            ahead.add(groundOf(o)! - overOf(o)!);
          }
          // The line on the ground begins where its first piece listed there begins: the piece of that place.
          if (lying.length > 0) expect(lying[0]!.id).toBe(bolt.pieces[want]!.id);
        }
      }
      // The made flight holds pictures in which a piece flies: there the number stands past the count of the pieces over.
      expect(Math.max(...ahead)).toBeGreaterThan(0);
    }
  }, TEST_MS);

  it('RED FIRST: a piece that flies and is still listed on the ground (a printed footprint of a kind that is ground and shot) is not counted', () => {
    const { state, model } = bed();
    const bolt = lay(state, WAYS[0], true);
    for (const h of bolt.pieces) {
      const s = h.shape;
      if (s.kind !== 'capsule') throw new Error('a made piece is a capsule');
      h.mark = { kind: GROUND_AND_SHOT[0]!, shape: { ...s }, from: state.clock.tick };
    }
    for (let i = 0; i < AT.tell; i++) { state.clock.tick = bolt.from - AT.tell + i; model.tick(state, []); }
    let flew = 0;
    for (let t = 0; t < AT.strike; t++) {
      const live = fly(state, bolt, t, true);
      model.tick(state, []);
      const list = model.list(state, ALPHAS[1]);
      const items = itemsOfBolt(list);
      expect(items.filter((o) => o.kind === 'shot').length).toBe(1);
      expect(onGround(list).length).toBe(AT.pieces - overAt(t));
      flew += live.length;
      for (const o of items) {
        expect(o.boltPath).toBeDefined();
        expect(groundOf(o)).toBe(overAt(t));
        expect(groundOf(o)).toBe(overOf(o));
      }
    }
    expect(flew).toBeGreaterThan(0);
  }, TEST_MS);

  it('an item with no list says no such number', () => {
    const plain = bed();
    const loose = lay(plain.state, WAYS[0], false);
    plain.model.tick(plain.state, []);
    // THE FLOOR (row O4053): the four pieces are listed as marks before they are asked.
    const inTell = marks(plain.model.list(plain.state, ALPHAS[1]));
    expect(inTell.map((o) => o.id)).toEqual(loose.pieces.map((h) => h.id));
    for (const o of inTell) expect([o.boltPath, groundOf(o)]).toEqual([undefined, undefined]);
    fly(plain.state, loose, 0, true);
    plain.model.tick(plain.state, []);
    for (const o of itemsOfBolt(plain.model.list(plain.state, ALPHAS[1]))) expect([o.boltPath, groundOf(o)]).toEqual([undefined, undefined]);
  }, TEST_MS);
});
