// Follow Her Through (game-plan/boss-cards/LA7-gloaming-glade.md l.81 to l.86): the edges of its rule that
// tests/sim/boss/marksman-la7.test.ts did not hold. A sweep of single changed lines (the lead's sb33 of
// Dec 10, 2026) left changes of src/sim/boss/marksman-la7.ts with no test red:
//   - the numbers the signature's state holds at the fight's start (ten of them, and the Bolt Wall's);
//   - how far round her his place is sought ("as far as a quarter turn", placeOf) and whether a place is
//     asked twice;
//   - the length of the places sought, where the data's `courtier.arch_exit_behind_L` is not one length
//     (it is one in the data, so a product and a quotient of it were the same);
//   - a pass of no tick (the data's `courtier.arch_pass_s` standing at nothing): he comes out a tick on;
//   - what `until` says of arches that grow, after arches of an earlier loop;
//   - arches that grow while her Fall Back is neither told nor struck.
// The helpers are the ways of tests/sim/boss/marksman-la7.test.ts. Every number of the game is read from
// the data by its name; a number put in a name's place is a stage of the test and says so.
import { describe, expect, it, vi } from 'vitest';
import { kitCardNumber } from '../../../src/data/index';
import type { Vec } from '../../../src/sim/contract/index';
import { marksman, marksmanOwn } from '../../../src/sim/boss/marksman';
import type { MarksmanKit } from '../../../src/sim/boss/marksman';
import { HOOF_STEP, archesOf, followHerThrough, followOwn } from '../../../src/sim/boss/marksman-la7';
import { rideTo, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT). Its ground: these tests ride a fixture, a second or two the file on a quiet machine,
// and a whole run on two cores has made such files many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<MarksmanKit>;
/** What the rider's door is asked with (Contract 4, types.ts RiderCarry). */
type Ask = { to: Vec; at: number; safeUntil: number; by: number; source: string };
type Doors = { probes: (Ask & { tick: number })[]; asks: (Ask & { tick: number })[] };

const SIGN = followHerThrough();
const LAND = SIGN.land;
const PASS = 'courtier.arch_pass_s';
const BEHIND = 'courtier.arch_exit_behind_L';
/** "when the rider closes inside 2.5 L" (l.82): the Fall Back's own measure (card M3). */
const WITHIN = kitCardNumber('M3', 'When', 'within_L');
/** A half and a quarter of a whole, the test's own shares; one tick; nothing. */
const [HALF, QUARTER, ONE, NONE] = [1 / 2, 1 / 4, 1, 0] as const;
const QUARTER_TURN = (Math.PI + Math.PI) * QUARTER;

/** `over` puts a number of the test's in a name's place, whatever the data holds (the way of marksman-la7.test.ts). */
function named<T extends F>(f: T, over: Record<string, number> = {}): T {
  const real = f.data.number.bind(f.data) as (name: string) => number;
  (f.data as { number: unknown }).number = (name: string): number => (name in over ? over[name]! : real(name));
  expect(f.ctx.data).toBe(f.data);
  return f;
}

/** The Courtier: the Marksman's role with the Glade's signature. */
const courtier = (over: Record<string, number> = {}): F =>
  named(roleFixture((frame) => marksman(frame, [followHerThrough()]), 'Marksman', false, LAND), over);
const own = (f: F) => marksmanOwn(f.fight);
const sign = (f: F) => followOwn(f.fight);
const n = (f: F, name: string) => (f.data.number as (name: string) => number)(name);
const now = (f: F) => f.state.clock.tick;
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const away = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const arches = (f: F) => archesOf(f.state, f.ctx, f.fight, f.body);

/** The rider's door, the tests' own: it writes down each asking and answers as the test says. It moves nobody. */
function door(f: F, free: (ask: Ask) => boolean = () => true): Doors {
  const out: Doors = { probes: [], asks: [] };
  const modules = f.ctx.modules as unknown as { rider: Record<string, unknown> };
  modules.rider = {
    ...modules.rider,
    carryFree(_state: unknown, _ctx: unknown, ask: Ask): boolean {
      out.probes.push({ ...structuredClone(ask), tick: now(f) });
      return free(ask);
    },
    carry(_state: unknown, _ctx: unknown, ask: Ask): boolean {
      out.asks.push({ ...structuredClone(ask), tick: now(f) });
      return true;
    },
  };
  return out;
}

/** She is played to her first rest; then the knight comes within the Fall Back's measure of her, and it locks on the next tick. */
function lock(f: F, first: () => void = () => {}): void {
  until(f, () => own(f).phase === 'rest', 'her first rest');
  const her = f.body.pos;
  const share = (WITHIN * HALF) / away(her, middle(f));
  rideTo(f, { x: her.x + (middle(f).x - her.x) * share, y: her.y + (middle(f).y - her.y) * share });
  first();
  tick(f);
  expect(own(f).attack).toBe('fallback');
  expect(own(f).phase).toBe('tell');
}

/** The leap's far end and the line it runs along, as the role keeps it. */
function leapOf(f: F): { far: Vec; ux: number; uy: number } {
  const l = own(f).leap;
  const length = Math.hypot(l.x1 - l.x0, l.y1 - l.y0);
  return { far: { x: l.x1, y: l.y1 }, ux: (l.x1 - l.x0) / length, uy: (l.y1 - l.y0) / length };
}

describe('Follow Her Through: what its state holds at the fight\'s start', () => {
  it('no arch, nobody caught, no Bolt Wall seen, and every number of it at nothing', () => {
    const f = courtier();
    const { arch, caught, wall, ...numbers } = sign(f);
    expect(arch).toBe('');
    expect(caught).toBe(false);
    // No tick of the clock: a Bolt Wall's first tick, whichever it is, is one not seen.
    expect(wall).toBeLessThan(NONE);
    expect(Object.keys(numbers).sort()).toEqual(['aside', 'behindL', 'followed', 'formed', 'plain', 'refused', 'tx', 'ty', 'until', 'unused', 'ux', 'uy', 'x0', 'x1', 'y0', 'y1']);
    for (const [name, value] of Object.entries(numbers)) expect([name, value]).toEqual([name, NONE]);
  });
});

describe('Follow Her Through: where his place is sought (LA7 l.83; the manager\'s reading, placeOf)', () => {
  it('a door that takes no place is asked as far as a quarter turn to either hand of straight behind her, and of no place twice', () => {
    const f = courtier();
    const d = door(f, () => false);
    lock(f);
    const l = leapOf(f);
    const turns = d.probes.map((p) => Math.atan2(l.ux * (p.to.y - l.far.y) - l.uy * (p.to.x - l.far.x), l.ux * (p.to.x - l.far.x) + l.uy * (p.to.y - l.far.y)));
    expect(Math.max(...turns)).toBeCloseTo(QUARTER_TURN, 9);
    expect(Math.min(...turns)).toBeCloseTo(-QUARTER_TURN, 9);
    // One place a step, each a step of the search from the last one of its hand.
    const sorted = [...turns].sort((a, b) => a - b);
    for (let k = ONE; k < sorted.length; k += ONE) expect(sorted[k]! - sorted[k - ONE]!).toBeCloseTo(HOOF_STEP, 9);
    expect(sign(f)).toMatchObject({ formed: NONE, plain: ONE });
  });

  it('with the card\'s length behind her at twice the data\'s (a stage of the test), every place asked lies that far from the far arch', () => {
    const twice = n(courtier(), BEHIND) + n(courtier(), BEHIND);
    const f = courtier({ [BEHIND]: twice });
    const d = door(f, () => false);
    lock(f);
    expect(d.probes.length).toBeGreaterThan(ONE);
    for (const p of d.probes) expect(away(p.to, leapOf(f).far)).toBeCloseTo(twice, 9);
  });
});

describe('Follow Her Through: the clocks (LA7 l.83)', () => {
  it('a pass of no tick is no pass: where the data\'s pass rounds to nothing (a stage of the test) he is asked to come out one tick on', () => {
    const f = courtier({ [PASS]: NONE });
    const d = door(f);
    lock(f);
    rideTo(f, middle(f));
    until(f, () => sign(f).arch === 'stands', 'the near arch standing');
    rideTo(f, arches(f)!.near);
    tick(f);
    expect(d.asks).toHaveLength(ONE);
    expect(d.asks[0]!.at).toBe(d.asks[0]!.tick + ONE);
    expect(sign(f).arch).toBe('passes');
    expect(sign(f).until).toBe(d.asks[0]!.at);
  });

  it('arches that grow name no tick of their own: `until` is nothing from the forming, whatever arches before them left', () => {
    const f = courtier();
    door(f);
    // What arches of an earlier loop left in the state (a stage of the test): the tick their wilt ended.
    lock(f, () => { sign(f).until = now(f); });
    expect(now(f)).toBeGreaterThan(NONE);
    expect(sign(f).arch).toBe('grows');
    expect(sign(f).until).toBe(NONE);
    expect(arches(f)!.until).toBe(NONE);
  });

  it('arches that grow wilt on the first tick her Fall Back is neither told nor struck, though the role still names the Fall Back', () => {
    const f = courtier();
    door(f);
    lock(f);
    expect(sign(f).arch).toBe('grows');
    // The role's state as a breaking-off that kept the attack's name would leave it (a stage of the test).
    own(f).phase = 'rest';
    expect(own(f).attack).toBe('fallback');
    SIGN.seams.tick!(f.state, f.ctx, f.fight, f.body);
    expect(sign(f).arch).toBe('wilts');
  });
});
