// THE MARKSMAN'S BOLTS SAY WHERE THEY LEFT THE BOW AND HOW FAR THEY HAVE FLOWN (row 2 of the roles' seat,
// handed over Dec 6, 2026, 1:19 AM MT; the contract's T49, src/sim/contract/types.ts, Hazard.mouth: "a
// travelling shot's mouth, the place it left its maker, in L. Its maker writes it ONCE, on the tick of the
// release, and never moves it"; Hazard.flown: "the length of the way behind a travelling shot, in L, from its
// mouth along the path it flew ...: nought at the release, and its maker adds each tick's step on the tick it
// lays the shot again. Never under nought (shotStrays of state.ts)").
// The maker is the Marksman's lines (cards M1 Fan Volley, M2 Tracking Burst, M4 Bolt Wall,
// game-plan/ENEMIES-bosses.md l.300 to l.354; src/sim/boss/marksman.ts, `lock` and `clocks`): each line is a
// hazard on its own clock (the bag's `shots`), told as its whole line and, from the tick its tell ends to
// the tick its strike ends, laid again every tick as the piece of its line it flew through on that tick
// (role.ts, flownPart). A line's first point is where the bolt leaves (l.153; the role's PICK: the edge of
// its body on its line of aim; a land's signature may hand the role other lines, MarksmanSeams.lines, and
// the first point of the line as it locked is the mouth all the same).
//
// THE RELEASE: the shot's own `liveAt`, the first tick it is laid as a piece of its line.
// FLOWN ON A TICK: the way from the mouth to the NEAR end of that tick's piece, where the bolt stood as the
// tick began.
// PICK (the contract's words above say "nought at the release" and that the maker "adds each tick's step on
// the tick it lays the shot again"; they do not say whether a tick's own step is already behind the shot on
// that tick): nought on the release tick, whose piece begins at the mouth, and on the strike's last tick the
// line's length less the last step; the same reading as the Runner's knives
// (tests/sim/boss/runner-flick-mouth.test.ts). Asked of the contract's builder, Dec 6, 2026, 1:36 AM MT. To
// undo: the far end, one step more on every tick (the marked line of `flownAt` here, and the role's one line).
//
// A BENT BOLT (the Lure Bolts' arc, LA7-gloaming-glade.md l.76; MarksmanSeams.lines, `pieceOf`): its pieces
// are hazards of their own that the contract reads as ONE thing (pieces.ts, thingOf: Hazard.pieceOf). The
// contract's words are of the SHOT: its mouth is "the place it left its maker" and its flown the way "from
// its mouth along the path it flew (not the straight line, where it turns)". So every piece says the BOLT's
// mouth, the first point of its first piece, and the BOLT's flown: the way of the whole bolt on that tick,
// by the same PICK over the bolt's whole length and whole strike (its first piece's release to its last
// piece's end), held to the piece's own stretch of the way. Only the first piece says nought at its
// release. (Until Dec 6, 2026, 1:18 PM MT this file read every entry of the bag as a straight bolt of its
// own, and clause 3 went red on the first land whose signature bends a bolt: the signs' builder's join.)
//
// One clause, one test:
//   1. the plain kit, both forms, through whole loops: a line says neither through its tell; on its release
//      tick its mouth is its line's first point, a point of its own, and its flown is nought; on every later
//      tick of its strike the mouth is the very same and the flown is the way to the near end of the tick's
//      piece, never less than the tick before; spent, it keeps both; and lines of every volley of the form
//      flew (the Bolt Wall on the stronger form);
//   2. a bolt spent in flight (a hit spends it, l.156) keeps its mouth, and its flown stays where it was;
//   3. in every land and form with the built signatures (roles.ts, rolesOn): bolts flew, the same held of
//      each on every tick, and no hazard of the fight strays (shotStrays) on any tick; and a bent bolt flew
//      and was read as one, in some land of each form (the reading above is not an empty one).
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { TAU, hypot } from '../../../src/core/math';
import { levels } from '../../../src/data/index';
import { shotStrays, thingOf } from '../../../src/sim/contract/index';
import type { Hazard, Vec } from '../../../src/sim/contract/index';
import type { RoleName } from '../../../src/sim/boss/role';
import { rolesOn } from '../../../src/sim/boss/roles';
import { marksman, marksmanOwn } from '../../../src/sim/boss/marksman';
import type { MarksmanKit } from '../../../src/sim/boss/marksman';
import { at, loopOf, rideTo, roleFixture, tick } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT). These tests ride the role's fixture, not the real loop, for a
 * few loops in every land and form, and read no carried file. No number of the game.
 */
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** How many loops of a fight a ride plays, and how often the rider rounds the ring in a level's length: the test's own, no number of the game. */
const LOOPS = 3;
const ROUNDS = 61;
/** How near two lengths are to be the same, in decimal places: a bound of the arithmetic, no number of the game. */
const PLACES = 9;

type F = RoleFixture<MarksmanKit>;
const own = (f: F) => marksmanOwn(f.fight);
const plain = (strong: boolean): F => roleFixture((frame) => marksman(frame, []), 'Marksman', strong);
/** The Marksman as it is built, with every land's signature, in its fight of a land and form. */
const built = (strong: boolean, land: number): F => roleFixture((frame) => rolesOn(frame).Marksman!, 'Marksman', strong, land) as unknown as F;
/** The lands whose levels hold a fight of a role in a form. */
const landsOf = (role: RoleName, strong: boolean): number[] =>
  levels.filter((l) => l.levels.some((lv) => lv.fights.some((x) => x.role === role && (x.strongerForm === true) === strong))).map((l) => l.number);
const hazardOf = (f: F, id: number): Hazard | undefined => f.state.hazards.find((h) => h.id === id);

/** A bolt as the watch keeps it: its hazard, its volley, its line's first point and length and its clock as locked, and what it said last. */
interface Bolt {
  id: number; attack: string; first: Vec; length: number; liveAt: number; endAt: number; released: boolean; mouth: Vec | undefined; flown: number; last: number; spentAt: number;
  /**
   * A piece of a bent bolt: which piece it is, the way of the bolt before it, the bolt's whole way and the
   * bolt's own strike (its first piece's release to its last piece's end). `first` is then the bolt's first
   * point. Absent: a bolt whole.
   */
  piece?: { nth: number; before: number; whole: number; from: number; until: number };
}

/** The way behind a bolt on the tick `t` of a strike of `span` ticks (the release is tick nought): the header's PICK. */
const flownAt = (length: number, t: number, span: number): number => (length * t) / span; // the far end: t + 1
/** What a bolt taken up should say of its way on this tick: a bolt whole by its own line and clock; a piece the bolt's way, held to its own stretch. */
function shouldFly(b: Bolt, tickNow: number): number {
  if (b.piece === undefined) return flownAt(b.length, tickNow - b.liveAt, b.endAt - b.liveAt);
  const { before, whole, from, until } = b.piece;
  return Math.min(Math.max(flownAt(whole, tickNow - from, until - from), before), before + b.length);
}

/** One tick's reading: the lines that locked on it are taken up, and what each bolt taken up says is held against the header's words. */
function read(f: F, bolts: Map<number, Bolt>, done: Bolt[]): void {
  const tickNow = f.state.clock.tick;
  // No hazard of the fight strays, on any tick.
  expect(f.state.hazards.filter(shotStrays).map((h) => h.id), 'the hazards that stray').toEqual([]);
  const fresh: Bolt[] = [];
  for (const s of own(f).shots) {
    if (bolts.has(s.id) || done.some((b) => b.id === s.id)) continue;
    const b: Bolt = { id: s.id, attack: s.attack, first: { x: s.x0, y: s.y0 }, length: hypot(s.x1 - s.x0, s.y1 - s.y0), liveAt: s.liveAt, endAt: s.endAt, released: false, mouth: undefined, flown: 0, last: -1, spentAt: -1 };
    bolts.set(s.id, b);
    fresh.push(b);
  }
  // The lines that locked on this tick are put together as the contract reads them (thingOf): the pieces of
  // one thing, in the order they were laid, are ONE bolt, from its first piece's first point.
  const things = new Map<number, Bolt[]>();
  for (const b of fresh) {
    const h = hazardOf(f, b.id);
    if (h === undefined) continue;
    const thing = thingOf(h);
    things.set(thing, [...(things.get(thing) ?? []), b]);
  }
  for (const pieces of things.values()) {
    if (pieces.length < 2) continue;
    pieces.sort((a, b) => a.id - b.id);
    const whole = pieces.reduce((sum, b) => sum + b.length, 0);
    const from = pieces[0]!.liveAt;
    const until = pieces[pieces.length - 1]!.endAt;
    const mouth = pieces[0]!.first;
    let before = 0;
    pieces.forEach((b, nth) => {
      // A bolt is on one piece after another, never back: each piece's clock begins no sooner than the one before it.
      if (nth > 0) expect(b.liveAt).toBeGreaterThanOrEqual(pieces[nth - 1]!.liveAt);
      b.piece = { nth, before, whole, from, until };
      b.first = mouth;
      before += b.length;
    });
  }
  for (const b of bolts.values()) {
    const h = hazardOf(f, b.id);
    if (h === undefined) continue;
    const span = b.endAt - b.liveAt;
    if (tickNow >= b.liveAt && tickNow < b.endAt && h.phase !== 'spent') {
      const t = tickNow - b.liveAt;
      expect(h.phase).toBe('live');
      // The release, and every tick it is laid again: the mouth is the line's first point, written once.
      expect(h.mouth, `a bolt's mouth, ${b.attack}, tick ${t} of its strike`).toEqual(b.first);
      if (!b.released) {
        expect(t).toBe(0);
        // Nought at the release: of a bolt whole, and of the FIRST piece of a bent one (the bolt's release).
        if (b.piece === undefined || b.piece.nth === 0) expect(h.flown).toBe(0);
        // A point of its own: no other bolt's, and plain data (a checkpoint carries it).
        for (const other of bolts.values()) if (other !== b && other.mouth !== undefined) expect(other.mouth).not.toBe(h.mouth);
        expect(JSON.parse(JSON.stringify(h.mouth))).toStrictEqual(h.mouth);
        b.mouth = h.mouth;
      }
      expect(h.mouth).toBe(b.mouth);
      expect(h.flown, `a bolt's flown, ${b.attack}, tick ${t} of ${span}${b.piece ? `, piece ${b.piece.nth} of a bent bolt` : ''}`).toBeCloseTo(shouldFly(b, tickNow), PLACES);
      expect(h.flown!).toBeGreaterThanOrEqual(b.flown);
      // Never past its own far end: a bolt whole its line's length; a piece its stretch of the bolt's way.
      expect(h.flown!).toBeLessThanOrEqual((b.piece?.before ?? 0) + b.length + (b.piece ? 1 / 10 ** PLACES : 0));
      if (b.piece) expect(h.flown!).toBeGreaterThanOrEqual(b.piece.before - 1 / 10 ** PLACES);
      b.released = true;
      b.flown = h.flown!;
      b.last = t;
    } else if (b.released) {
      // Spent, by a hit or by its strike's end: it keeps both, as it last said them.
      expect(h.phase).toBe('spent');
      expect(h.mouth).toBe(b.mouth);
      expect(h.mouth).toEqual(b.first);
      expect(h.flown).toBe(b.flown);
      b.spentAt = tickNow;
    } else {
      // Not yet released (its tell), or spent before it flew (dropped by its signature, or a Rise again): it says neither.
      expect(h.mouth, 'no mouth before the release').toBeUndefined();
      expect(h.flown, 'no flown before the release').toBeUndefined();
      if (h.phase === 'spent') b.spentAt = tickNow;
    }
    // A spent bolt is laid no more: read once as spent, it leaves the watch.
    if (b.spentAt >= 0) {
      bolts.delete(b.id);
      done.push(b);
    }
  }
}

/**
 * A ride of whole loops: the rider rounds the ring's middle at half its radius, so that the lines lie every
 * way. Gives every bolt that locked, each read on every tick. `meddle` is called after each tick's reading.
 */
function ride(f: F, loops: number, meddle?: (bolts: Map<number, Bolt>) => void): Bolt[] {
  f.answer = () => true;
  const bolts = new Map<number, Bolt>();
  const done: Bolt[] = [];
  const ring = f.fight.ring!;
  const whole = f.ctx.ticks(f.data.number('level_length_s'));
  const from = f.state.clock.tick;
  for (let i = 0; i < whole && loopOf(f).loop < loops; i++) {
    rideTo(f, at(ring, (TAU * ROUNDS * (f.state.clock.tick - from)) / whole, ring.r / 2));
    tick(f);
    read(f, bolts, done);
    meddle?.(bolts);
  }
  expect(loopOf(f).loop, 'the loops ridden').toBeGreaterThanOrEqual(loops);
  return [...done, ...bolts.values()];
}

/** The bolts that flew their whole strike: released, and read on its last tick. */
const whole = (bolts: Bolt[]): Bolt[] => bolts.filter((b) => b.released && b.last === b.endAt - b.liveAt - 1);

describe('the Marksman\'s bolts say their mouth and how far they have flown (Hazard.mouth, Hazard.flown; T49)', () => {
  it('1. the plain kit, both forms: neither through the tell; on the release tick the mouth is the line\'s first point and flown is nought; then the same mouth and the way to the near end of each tick\'s piece; spent, it keeps both; every volley of the form flew', () => {
    for (const strong of [false, true]) {
      const f = plain(strong);
      const bolts = ride(f, LOOPS);
      const flew = whole(bolts);
      expect(flew.length, `bolts flew whole, strong ${strong}`).toBeGreaterThan(0);
      // The plain kit drops no line and nothing spends one in this ride: every bolt that locked and whose strike is over flew whole.
      const over = bolts.filter((b) => b.spentAt > 0);
      expect(over.length).toBeGreaterThan(0);
      for (const b of over) expect(flew).toContain(b);
      for (const b of flew) {
        expect(b.length).toBeGreaterThan(0);
        // On the strike's last tick: the line's length less the last step (the header's PICK).
        expect(b.flown).toBeCloseTo(flownAt(b.length, b.endAt - b.liveAt - 1, b.endAt - b.liveAt), PLACES);
      }
      // Each bolt's mouth is a point of its own.
      expect(new Set(flew.map((b) => b.mouth)).size).toBe(flew.length);
      const volleys = [...new Set(flew.map((b) => b.attack))].sort();
      expect(volleys).toEqual(strong ? ['burst', 'fan', 'wall'] : ['burst', 'fan']);
    }
  });

  it('2. a bolt spent in flight keeps its mouth, and its flown stays where it was', () => {
    for (const strong of [false, true]) {
      const f = plain(strong);
      let hit: Bolt | null = null;
      let hitAt = -1;
      const bolts = ride(f, 1, (all) => {
        // The first bolt that is on the second tick of its strike is spent, as a landed hit spends it (l.156).
        if (hit !== null) return;
        const one = [...all.values()].find((b) => b.released && b.last === 1 && b.endAt - b.liveAt > 2);
        if (one === undefined) return;
        hit = one;
        hitAt = one.flown;
        hazardOf(f, one.id)!.phase = 'spent';
      });
      expect(hit).not.toBeNull();
      const spent = bolts.find((b) => b === hit)!;
      expect(hitAt).toBeGreaterThan(0);
      expect(spent.flown).toBe(hitAt);
      expect(spent.last).toBe(1);
      expect(spent.flown).toBeCloseTo(flownAt(spent.length, 1, spent.endAt - spent.liveAt), PLACES);
      expect(spent.spentAt).toBeGreaterThan(0);
      // The others flew on.
      expect(whole(bolts).length).toBeGreaterThan(0);
    }
  });

  it('3. in every land and form with the built signatures: bolts flew, each held to the same on every tick, and no hazard of the fight strays; a bent bolt flew and was read as ONE bolt in each form', () => {
    const rows: string[] = [];
    for (const strong of [false, true]) {
      const lands = landsOf('Marksman', strong);
      expect(lands.length).toBeGreaterThan(0);
      /** The pieces of bent bolts that flew in this form, over all its lands. */
      let bentFlew = 0;
      for (const land of lands) {
        const f = built(strong, land);
        const bolts = ride(f, LOOPS);
        const flew = bolts.filter((b) => b.released);
        expect(flew.length, `bolts flew, land ${land}${strong ? ' stronger' : ''}`).toBeGreaterThan(0);
        const volleys = [...new Set(flew.map((b) => b.attack))].sort();
        // The pieces of bent bolts among them (a land whose signature answers the role's lines bent).
        const pieces = bolts.filter((b) => b.piece !== undefined);
        bentFlew += pieces.filter((b) => b.released).length;
        // A bent bolt that flew its whole way: its last piece says, on its last tick, the bolt's whole way less the last step (the header's PICK).
        for (const b of pieces) {
          if (!b.released || b.endAt !== b.piece!.until || b.last !== b.endAt - b.liveAt - 1) continue;
          expect(b.flown).toBeCloseTo(flownAt(b.piece!.whole, b.piece!.until - b.piece!.from - 1, b.piece!.until - b.piece!.from), PLACES);
        }
        rows.push(`land ${land}${strong ? ' stronger' : ''}: ${bolts.length} lines locked, ${flew.length} flew (${volleys.join(', ')}), ${whole(bolts).length} their whole strike, ${bolts.length - flew.length} never released; lines ${Math.min(...flew.map((b) => b.length))} to ${Math.max(...flew.map((b) => b.length))} L; ${new Set(pieces.map((b) => `${b.piece!.from} ${b.piece!.whole}`)).size} bent bolts of ${pieces.length} pieces, ${pieces.filter((b) => b.released).length} of them flown over`);
      }
      expect(bentFlew, `pieces of bent bolts flew and were read${strong ? ', stronger' : ''}`).toBeGreaterThan(0);
    }
    console.info(`marksman-shot-mouth, the built signatures:\n${rows.join('\n')}`);
  });
});
