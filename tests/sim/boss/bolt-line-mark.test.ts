// A BOLT LINE OF A ROLE SAYS ITS PRINTED FOOTPRINT BY NAME (the keeper's row O2442, found by the marks'
// painter, Dec 9, 2026: "the Marksman's straight Bolts name no footprint (src/sim/boss/marksman.ts l.347) and
// carry no list, so they are painted as a lane that names no footprint is, square-ended, against LR490 (12)
// 2"; "the cure is a word of the maker's or the scene's").
//
// THE PLAN: the Marksman's lines and the Runner's knives are Bolt lines by name (game-plan/ENEMIES-bosses.md
// l.315 "five Bolt lines", l.326 "three single Bolt lines", l.349 "ten Bolt lines", l.568 "three Bolt lines
// in a fan"). A Bolt's track is "shown whole from the first frame of the tell" and "the track's two ends are
// round, a half circle of the track's width" (game-plan/GAME-PLAN-settings.md, `The Bolt's track`;
// game-plan/rulings/LR490.md (12) 2: "The track's ends are round ... at the tip and at the shooter's end").
// THE WORD IS THE MAKER'S (src/sim/contract/types.ts, DANGER_MARK_KINDS: "a word the MAKER of a hazard
// writes (Hazard.mark.kind)"; Hazard.mark, H7: "the printed footprint; absent = as before, the shape itself";
// the lead's ruling of Dec 3, 2026, 7:59 AM MT as the elites' hand keeps it, src/sim/enemies/elites/play.ts:
// "a shot says its printed footprint, the ground its disk sweeps, under the kind 'boltLine', from the tick
// its tell began; the shape that hurts is the disk's flight of the tick"). The scene lists such a hazard as
// ground AND as a missile (src/scenes/level/footprint.ts, GROUND_AND_SHOT), and the marks' painter rounds a
// lane whose kind's term of the data has the shape `line` (src/world/marks/paint.ts, squareEnded). A lane
// that names no footprint is painted square-ended, and in its flight it is no ground at all.
//
// HELD HERE, on the roles' fixture, in every land and form with the built signatures (roles.ts, rolesOn):
//   1. the Marksman: every bolt that is one line (no piece of a bent one) carries, from the first tick it is
//      seen (the tick it locked, in its tell), a mark of the kind whose term of the data has the shape
//      `line`, the Bolt line; the mark's shape is the capsule it is told by on that tick, a thing of its own
//      (not the hazard's shape, which its flight writes anew), plain data; `from` is no later than that
//      tick; and through its tell, its flight and spent the mark is the very same, kind, shape and tick,
//      while the shape that hurts moved in its flight; no hazard of the fight strays by its mark;
//   2. a piece of a bent bolt carries no mark: its picture is the scene's path of the pieces (types.ts,
//      Hazard.pieceOf: "the picture's seam carries the path"; the marks' painter's word of 6:58 PM MT, "my
//      paint rounds a lane that names no footprint and carries a boltPath only"), and a bent bolt flew;
//   3. the Runner: every knife of a Knife Flick, the same as 1.
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { TAU } from '../../../src/core/math';
import { attackCards, levels } from '../../../src/data/index';
import { DANGER_MARK_KINDS, frontStrays, pieceStrays, shotStrays, sweepStrays } from '../../../src/sim/contract/index';
import type { Hazard, HazardMark, HazardShape } from '../../../src/sim/contract/index';
import type { RoleName } from '../../../src/sim/boss/role';
import { rolesOn } from '../../../src/sim/boss/roles';
import { marksmanOwn } from '../../../src/sim/boss/marksman';
import type { MarksmanKit } from '../../../src/sim/boss/marksman';
import { runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { at, loopOf, rideTo, roleFixture, tick } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT). These tests ride the role's fixture, not the real loop, for a
 * few loops in every land and form, and read no carried file. No number of the game.
 */
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** How many loops of a Marksman's fight a ride plays, how many Knife Flicks of a Runner's it watches, and how often the rider rounds the ring in a level's length: the test's own, no number of the game. */
const LOOPS = 3;
const FLICKS = 3;
const ROUNDS = 61;

/** A kind in the plan's words: `boltLine` reads "bolt line" (as the marks' painter reads it, src/world/marks/paint.ts, wordsOf). */
const wordsOf = (kind: string): string => kind.replace(/[A-Z]/g, (c) => ` ${c.toLowerCase()}`);
/** The data's shape of a Bolt's footprint: the plan's word of a swept shot's line, round at both ends. */
const ROUND_SHAPE = 'line';
/** The kinds of a danger mark whose term of the data has that shape: the words a Bolt line may say. */
const BOLT_KINDS: readonly string[] = DANGER_MARK_KINDS.filter((kind) =>
  attackCards.terms.some((t) => ` ${t.term.toLowerCase()} `.includes(` ${wordsOf(kind)} `) && t.shape === ROUND_SHAPE));

/** The lands whose levels hold a fight of a role in a form. */
const landsOf = (role: RoleName, strong: boolean): number[] =>
  levels.filter((l) => l.levels.some((lv) => lv.fights.some((x) => x.role === role && (x.strongerForm === true) === strong))).map((l) => l.number);
const FORMS = [false, true];

/** A line as the watch keeps it: its hazard's id, and its mark and the shape that hurt as they stood on the tick it was first seen. */
interface Seen { id: number; at: number; mark: HazardMark | undefined; told: HazardShape; flew: boolean; moved: boolean; spent: boolean }

const copy = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

/** One tick's reading of a line that is one Bolt line: taken up on the first tick it is seen, then held to what it said then. */
function readLine(h: Hazard, tickNow: number, seen: Map<number, Seen>, what: string): void {
  const s = seen.get(h.id) ?? firstSeen(h, tickNow, seen, what);
  // Through its tell, its flight and spent: the very same mark.
  expect(h.mark, `${what}: the mark stands as it locked, tick ${tickNow - s.at} after`).toEqual(s.mark);
  if (h.phase === 'live') {
    s.flew = true;
    if (JSON.stringify(h.shape) !== JSON.stringify(s.told)) s.moved = true;
  }
  if (h.phase === 'spent') s.spent = true;
}

/** A line on the first tick it is seen: what its mark must be, and the keeping of it. */
function firstSeen(h: Hazard, tickNow: number, seen: Map<number, Seen>, what: string): Seen {
  // First seen in its tell, on the tick it locked.
  expect(h.phase, `${what}: first seen in its tell`).toBe('tell');
  const mark = h.mark;
  expect(mark, `${what}: a Bolt line names its printed footprint from the tick it locked`).toBeDefined();
  expect(BOLT_KINDS, `${what}: the kind is a Bolt line's (a term of the data of the shape ${ROUND_SHAPE})`).toContain(mark!.kind);
  // The ground the shot sweeps: the capsule it is told by, a thing of its own, plain data.
  expect(mark!.shape.kind).toBe('capsule');
  expect(mark!.shape, `${what}: the printed footprint is the line as it is told`).toEqual(h.shape);
  expect(mark!.shape, `${what}: the footprint is a thing of its own, not the shape its flight writes anew`).not.toBe(h.shape);
  expect(copy(mark)).toStrictEqual(mark);
  expect(mark!.preview).toBeUndefined();
  expect(mark!.from).toBeLessThanOrEqual(tickNow);
  expect(h.tellAt === undefined || mark!.from === h.tellAt, `${what}: it shows from the tick its tell began`).toBe(true);
  const s: Seen = { id: h.id, at: tickNow, mark: copy(mark), told: copy(h.shape), flew: false, moved: false, spent: false };
  seen.set(h.id, s);
  return s;
}

/** No hazard of the fight strays by its mark or as a shot or a piece, on any tick. */
function noStrays(hazards: readonly Hazard[]): void {
  expect(hazards.filter(shotStrays).map((h) => h.id), 'the shots that stray').toEqual([]);
  expect(pieceStrays(hazards), 'the pieces that stray').toEqual([]);
  for (const h of hazards) expect([...frontStrays(h), ...sweepStrays(h)], `the hazard ${h.id} of ${h.attack}`).toEqual([]);
}

describe('a Bolt line of a role names its printed footprint (Hazard.mark; LR490 (12) 2; the keeper\'s row O2442)', () => {
  it('the data names the Bolt line\'s shape, and the contract a word for it', () => {
    expect(BOLT_KINDS.length).toBeGreaterThan(0);
  });

  type M = RoleFixture<MarksmanKit>;
  const marksmanIn = (strong: boolean, land: number): M => roleFixture((frame) => rolesOn(frame).Marksman!, 'Marksman', strong, land) as unknown as M;
  /** A ride of whole loops, the rider rounding the ring's middle at half its radius. Gives the straight lines seen, the pieces seen and the pieces that carried a mark. */
  function rideMarksman(f: M, what: string): { lines: Seen[]; pieces: number; marked: number[] } {
    f.answer = () => true;
    const seen = new Map<number, Seen>();
    const pieces = new Set<number>();
    const marked = new Set<number>();
    const ring = f.fight.ring!;
    const whole = f.ctx.ticks(f.data.number('level_length_s'));
    const from = f.state.clock.tick;
    for (let i = 0; i < whole && loopOf(f).loop < LOOPS; i++) {
      rideTo(f, at(ring, (TAU * ROUNDS * (f.state.clock.tick - from)) / whole, ring.r / 2));
      tick(f);
      noStrays(f.state.hazards);
      const flying = new Set<number>();
      for (const s of marksmanOwn(f.fight).shots) {
        const h = f.state.hazards.find((x) => x.id === s.id);
        if (h === undefined) continue;
        flying.add(h.id);
        if (s.bent !== undefined) {
          pieces.add(h.id);
          if (h.mark !== undefined) marked.add(h.id);
        } else readLine(h, f.state.clock.tick, seen, `${what}, ${s.attack}`);
      }
      // A line the role keeps no more (its strike over, or spent by a hit), where it still lies: read as it is.
      for (const s of seen.values()) {
        const h = flying.has(s.id) ? undefined : f.state.hazards.find((x) => x.id === s.id);
        if (h !== undefined) readLine(h, f.state.clock.tick, seen, `${what}, a line behind its strike`);
      }
    }
    expect(loopOf(f).loop, 'the loops ridden').toBeGreaterThanOrEqual(LOOPS);
    return { lines: [...seen.values()], pieces: pieces.size, marked: [...marked] };
  }

  it('1. the Marksman, every land and form: a bolt of one line carries the Bolt line\'s mark, its told capsule, from the tick it locked, the same through its tell, its flight and spent', () => {
    for (const strong of FORMS) for (const land of landsOf('Marksman', strong)) {
      const what = `LA${land}${strong ? ', the stronger form' : ''}`;
      const { lines } = rideMarksman(marksmanIn(strong, land), what);
      expect(lines.length, `${what}: lines locked`).toBeGreaterThan(0);
      // Lines flew, the shape that hurts moved in the flight, and they were read spent: the reading was not an empty one.
      expect(lines.some((s) => s.flew && s.moved), `${what}: a line flew`).toBe(true);
      expect(lines.some((s) => s.spent), `${what}: a line was read spent`).toBe(true);
    }
  });

  it('2. a piece of a bent bolt carries no mark (its picture is the scene\'s path of the pieces), and bent bolts flew in a land of each form', () => {
    for (const strong of FORMS) {
      let bent = 0;
      for (const land of landsOf('Marksman', strong)) {
        const what = `LA${land}${strong ? ', the stronger form' : ''}`;
        const { pieces, marked } = rideMarksman(marksmanIn(strong, land), what);
        expect(marked, `${what}: the pieces that carry a mark`).toEqual([]);
        bent += pieces;
      }
      expect(bent, `the pieces of bent bolts seen${strong ? ', the stronger form' : ''}`).toBeGreaterThan(0);
    }
  });

  type R = RoleFixture<RunnerKit>;
  const runnerIn = (strong: boolean, land: number): R => roleFixture((frame) => rolesOn(frame).Runner!, 'Runner', strong, land) as unknown as R;

  it('3. the Runner, every land and form: a knife of a Knife Flick carries the Bolt line\'s mark the same way', () => {
    for (const strong of FORMS) for (const land of landsOf('Runner', strong)) {
      const what = `LA${land}${strong ? ', the stronger form' : ''}`;
      const f = runnerIn(strong, land);
      f.answer = () => true;
      const seen = new Map<number, Seen>();
      const flicks = new Set<number>();
      const whole = f.ctx.ticks(f.data.number('level_length_s'));
      let over = 0;
      for (let i = 0; i < whole && over < FLICKS; i++) {
        // The rider keeps behind the Runner, half the card's range from it, so that it flicks (as
        // runner-flick-mouth.test.ts rides it).
        rideTo(f, at(f.body.pos, runnerOwn(f.fight).head + TAU / 2, f.kit.flick.withinL / 2));
        tick(f);
        noStrays(f.state.hazards);
        const o = runnerOwn(f.fight);
        if (o.attack === 'flick' && (o.phase === 'tell' || o.phase === 'strike')) {
          flicks.add(o.hazards[0]!);
          for (const id of o.hazards) {
            const h = f.state.hazards.find((x) => x.id === id);
            if (h !== undefined) readLine(h, f.state.clock.tick, seen, `${what}, a knife`);
          }
        } else {
          // After the flick: its knives, where they still lie, are read spent.
          for (const s of seen.values()) {
            const h = f.state.hazards.find((x) => x.id === s.id);
            if (h !== undefined) readLine(h, f.state.clock.tick, seen, `${what}, a knife`);
          }
          over = [...flicks].filter((first) => [...seen.values()].some((s) => s.id === first && s.flew)).length;
        }
      }
      expect(over, `${what}: the Knife Flicks watched to their end`).toBeGreaterThanOrEqual(FLICKS);
      expect([...seen.values()].some((s) => s.flew && s.moved), `${what}: a knife flew`).toBe(true);
    }
  });
});
