// THE RUNNER'S KNIVES SAY WHERE THEY LEFT IT AND HOW FAR THEY HAVE FLOWN (row 2 of the roles' seat, handed
// over Dec 6, 2026, 1:19 AM MT; the contract's T49, src/sim/contract/types.ts, Hazard.mouth: "a travelling
// shot's mouth, the place it left its maker, in L. Its maker writes it ONCE, on the tick of the release, and
// never moves it"; Hazard.flown: "the length of the way behind a travelling shot, in L, from its mouth along
// the path it flew ...: nought at the release, and its maker adds each tick's step on the tick it lays the
// shot again. Never under nought (shotStrays of state.ts)").
// The maker is the Runner's Knife Flick (card R2, game-plan/ENEMIES-bosses.md l.565 to l.573;
// src/sim/boss/runner.ts, `startFlick` and `act`): each knife is a hazard, told as its whole line and, in
// the strike, laid again every tick as the piece of its line it flew through on that tick (role.ts,
// flownPart). Its line's first point is where it leaves the Runner (l.153; the role's PICK: the edge of its
// body on the line to the rider).
//
// THE RELEASE: the first tick of the strike, the first tick a knife is laid as a piece of its line.
// FLOWN ON A TICK: the way from the mouth to the NEAR end of that tick's piece, where the knife stood as
// the tick began.
// PICK (the contract's words above say "nought at the release" and that the maker "adds each tick's step on
// the tick it lays the shot again"; they do not say whether a tick's own step is already behind the shot on
// that tick): nought on the release tick, whose piece begins at the mouth, and on the strike's last tick the
// line's length less the last step. Asked of the contract's builder, Dec 6, 2026, 1:36 AM MT. To undo: the
// far end, one step more on every tick (the marked line of `flownAt` here, and the role's one line).
//
// One clause, one test:
//   1. the plain kit, both forms: through the tell a knife says neither; on the release tick its mouth is its
//      line's first point, a point of its own, and its flown is nought; on every later tick of the strike the
//      mouth is the very same and the flown is the way to the near end of the tick's piece, never less than
//      the tick before; the strike lasts the card's time; spent, a knife keeps both;
//   2. a knife spent in flight (a hit spends it, l.156) keeps its mouth, and its flown stays where it was;
//      the others fly on;
//   3. in every land and form with the built signatures (roles.ts, rolesOn): knives flew, the same held of
//      each on every tick, and no hazard of the fight strays (shotStrays) on any tick.
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { TAU, hypot } from '../../../src/core/math';
import { kitCardDurationS, levels } from '../../../src/data/index';
import { shotStrays } from '../../../src/sim/contract/index';
import type { Hazard, Vec } from '../../../src/sim/contract/index';
import type { RoleName } from '../../../src/sim/boss/role';
import { rolesOn } from '../../../src/sim/boss/roles';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { at, rideTo, roleFixture, tick } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT). These tests ride the role's fixture, not the real loop, through
 * a few Knife Flicks in every land and form, and read no carried file. No number of the game.
 */
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** How many Knife Flicks a ride watches to their end: the test's own, no number of the game. */
const FLICKS = 3;
/** How near two lengths are to be the same, in decimal places: a bound of the arithmetic, no number of the game. */
const PLACES = 9;

type F = RoleFixture<RunnerKit>;
const own = (f: F) => runnerOwn(f.fight);
const plain = (strong: boolean): F => roleFixture(runner, 'Runner', strong);
/** The Runner as it is built, with every land's signature, in its fight of a land and form. */
const built = (strong: boolean, land: number): F => roleFixture((frame) => rolesOn(frame).Runner!, 'Runner', strong, land) as unknown as F;
/** The lands whose levels hold a fight of a role in a form. */
const landsOf = (role: RoleName, strong: boolean): number[] =>
  levels.filter((l) => l.levels.some((lv) => lv.fights.some((x) => x.role === role && (x.strongerForm === true) === strong))).map((l) => l.number);
const hazardOf = (f: F, id: number): Hazard | undefined => f.state.hazards.find((h) => h.id === id);

/** A knife as the watch keeps it: its hazard, its line's first point and length as locked, and what it said last. */
interface Knife { id: number; first: Vec; length: number; released: boolean; mouth: Vec | undefined; flown: number; spentAt: number }
/** A Knife Flick watched: its knives, and the ticks of its strike that were seen. */
interface Flick { knives: Knife[]; strikeTicks: number; over: boolean }

/** The way behind a knife on the tick `t` of a strike of `span` ticks (the release is tick nought): the header's PICK. */
const flownAt = (length: number, t: number, span: number): number => (length * t) / span; // the far end: t + 1

/**
 * One tick's reading of the Knife Flick under way (or none): what each knife says, held against the header's
 * words. Gives the flick, begun on the tick its tell is first seen and over when the Runner has left it
 * (so the knives are read spent through the card's recovery).
 */
function read(f: F, now: Flick | null): Flick | null {
  const o = own(f);
  const tickNow = f.state.clock.tick;
  // No hazard of the fight strays, on any tick.
  expect(f.state.hazards.filter(shotStrays).map((h) => h.id), 'the hazards that stray').toEqual([]);
  let flick = now;
  if (o.attack === 'flick' && o.phase === 'tell' && (flick === null || flick.knives[0]?.id !== o.hazards[0])) {
    expect(o.hazards.length).toBe(o.knives.length);
    flick = { strikeTicks: 0, over: false, knives: o.knives.map((l, k) => ({ id: o.hazards[k]!, first: { x: l.x0, y: l.y0 }, length: hypot(l.x1 - l.x0, l.y1 - l.y0), released: false, mouth: undefined, flown: 0, spentAt: -1 })) };
  }
  if (flick === null) return null;
  const striking = o.attack === 'flick' && o.phase === 'strike' && flick.knives[0]?.id === o.hazards[0];
  const span = o.until - o.from;
  if (striking) flick.strikeTicks += 1;
  for (const kn of flick.knives) {
    const h = hazardOf(f, kn.id);
    if (h === undefined) continue;
    if (striking && h.phase !== 'spent') {
      const t = tickNow - o.from;
      // The release, and every tick it is laid again: the mouth is the line's first point, written once.
      expect(h.mouth, `a knife's mouth, tick ${t} of the strike`).toEqual(kn.first);
      if (!kn.released) {
        expect(t).toBe(0);
        expect(h.flown).toBe(0);
        // A point of its own: no other knife's, and plain data (a checkpoint carries it).
        for (const other of flick.knives) if (other !== kn) expect(hazardOf(f, other.id)?.mouth).not.toBe(h.mouth);
        expect(JSON.parse(JSON.stringify(h.mouth))).toStrictEqual(h.mouth);
        kn.mouth = h.mouth;
      }
      expect(h.mouth).toBe(kn.mouth);
      expect(h.flown, `a knife's flown, tick ${t} of ${span}`).toBeCloseTo(flownAt(kn.length, t, span), PLACES);
      expect(h.flown!).toBeGreaterThanOrEqual(kn.flown);
      expect(h.flown!).toBeLessThanOrEqual(kn.length);
      kn.released = true;
      kn.flown = h.flown!;
    } else if (kn.released) {
      // Spent, by a hit or by its strike's end: it keeps both, as it last said them.
      expect(h.phase).toBe('spent');
      expect(h.mouth).toBe(kn.mouth);
      expect(h.mouth).toEqual(kn.first);
      expect(h.flown).toBe(kn.flown);
      if (kn.spentAt < 0) kn.spentAt = tickNow;
    } else {
      // Not yet released (its tell), or spent before it flew: it says neither.
      expect(h.mouth, 'no mouth before the release').toBeUndefined();
      expect(h.flown, 'no flown before the release').toBeUndefined();
    }
  }
  // Over when the Runner has left the card: its tell, its strike and its recovery are behind it.
  flick.over = o.attack !== 'flick' || (o.phase !== 'tell' && o.phase !== 'strike' && o.phase !== 'recovery');
  return flick;
}

/**
 * A ride through Knife Flicks: the rider keeps behind the Runner, half the card's range from it, so that it
 * flicks. Gives the flicks watched to their end, each read on every tick. `meddle` is called after each tick.
 */
function ride(f: F, flicks: number, meddle?: (flick: Flick | null) => void): Flick[] {
  f.answer = () => true;
  const seen: Flick[] = [];
  let now: Flick | null = null;
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit && seen.length < flicks; i++) {
    rideTo(f, at(f.body.pos, own(f).head + TAU / 2, f.kit.flick.withinL / 2));
    tick(f);
    const was: Flick | null = now;
    now = read(f, now);
    if (was !== null && now !== was) seen.push(was);
    else if (now !== null && now.over) {
      seen.push(now);
      now = null;
    }
    meddle?.(now);
    if (own(f).phase === 'gone') break;
  }
  return seen;
}

describe('the Runner\'s knives say their mouth and how far they have flown (Hazard.mouth, Hazard.flown; T49)', () => {
  it('1. the plain kit, both forms: neither through the tell; on the release tick the mouth is the line\'s first point and flown is nought; then the same mouth and the way to the near end of each tick\'s piece; spent, it keeps both', () => {
    for (const strong of [false, true]) {
      const f = plain(strong);
      const strike = f.ctx.ticks(kitCardDurationS('R2', 'Strike'));
      const flicks = ride(f, FLICKS);
      expect(flicks.length, `flicks watched, strong ${strong}`).toBe(FLICKS);
      for (const flick of flicks) {
        expect(flick.knives.length).toBeGreaterThan(0);
        // The strike lasts the card's time, and each knife was read on every tick of it.
        expect(flick.strikeTicks).toBe(strike);
        for (const kn of flick.knives) {
          expect(kn.released).toBe(true);
          expect(kn.length).toBeGreaterThan(0);
          // On the strike's last tick: the line's length less the last step (the header's PICK).
          expect(kn.flown).toBeCloseTo(flownAt(kn.length, strike - 1, strike), PLACES);
          expect(kn.spentAt).toBeGreaterThan(0);
        }
        // Each knife's mouth is its own point; all leave the one place (l.153).
        expect(new Set(flick.knives.map((kn) => kn.mouth)).size).toBe(flick.knives.length);
        for (const kn of flick.knives) expect(kn.mouth).toEqual(flick.knives[0]!.mouth);
      }
    }
  });

  it('2. a knife spent in flight keeps its mouth, and its flown stays where it was; the others fly on', () => {
    for (const strong of [false, true]) {
      const f = plain(strong);
      const strike = f.ctx.ticks(kitCardDurationS('R2', 'Strike'));
      expect(strike).toBeGreaterThan(2);
      let hitAt = -1;
      let hit: Knife | null = null;
      const flicks = ride(f, 1, (flick) => {
        // On the strike's second tick the first knife is spent, as a landed hit spends it (l.156).
        if (flick === null || hit !== null || flick.strikeTicks !== 2) return;
        hit = flick.knives[0]!;
        hitAt = hit.flown;
        hazardOf(f, hit.id)!.phase = 'spent';
      });
      expect(flicks.length).toBe(1);
      expect(hit).not.toBeNull();
      const [first, ...others] = flicks[0]!.knives;
      expect(first).toBe(hit);
      expect(hitAt).toBeGreaterThan(0);
      expect(first!.flown).toBe(hitAt);
      expect(first!.flown).toBeCloseTo(flownAt(first!.length, 1, strike), PLACES);
      expect(others.length).toBeGreaterThan(0);
      for (const kn of others) expect(kn.flown).toBeCloseTo(flownAt(kn.length, strike - 1, strike), PLACES);
    }
  });

  it('3. in every land and form with the built signatures: knives flew, each held to the same on every tick, and no hazard of the fight strays', () => {
    const rows: string[] = [];
    for (const strong of [false, true]) {
      const lands = landsOf('Runner', strong);
      expect(lands.length).toBeGreaterThan(0);
      for (const land of lands) {
        const f = built(strong, land);
        const flicks = ride(f, FLICKS);
        const flew = flicks.flatMap((flick) => flick.knives).filter((kn) => kn.released);
        expect(flew.length, `knives flew, land ${land}${strong ? ' stronger' : ''}`).toBeGreaterThan(0);
        rows.push(`land ${land}${strong ? ' stronger' : ''}: ${flicks.length} flicks, ${flew.length} knives flew, flown at the last ${Math.min(...flew.map((kn) => kn.flown))} to ${Math.max(...flew.map((kn) => kn.flown))} L of lines ${Math.min(...flew.map((kn) => kn.length))} to ${Math.max(...flew.map((kn) => kn.length))} L`);
      }
    }
    console.info(`runner-flick-mouth, the built signatures:\n${rows.join('\n')}`);
  });
});
