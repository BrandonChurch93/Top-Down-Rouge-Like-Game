// The Bombardier's word at a burst for a signature that raises a solid there (SIGNS A's A1, asked Dec 4,
// 2026, 6:16 AM MT; game-plan/boss-cards/LA5-frostpeak-pass.md l.83 "never raises a cluster where it would
// leave the knight no counted way out (LR29); that blast then leaves none"). The role's half: the seam
// `raises`, asked of a ring whose strike is over, just before `burst` is told of it, for the solids its
// burst would raise; the role asks the frame's way-out check (role.ts, Frame.wayOut, `raised`) of every
// mark of the boss's that stands in its tell, as one mark: first of the marks alone, then with those solids
// counted as raised. Where the marks alone leave a way out and the solids leave none, `burst` is told
// `shut`: it is the solids that would take the way. Where the marks alone leave none (SIGNS A's measure of
// 8:14 AM MT on the real frame: at a Lob ring's burst the soonest later ring is 15 ticks off and the
// frame's reach is nothing, so the check failed with the cluster and without it, 79 clusters shut in 72
// Lobs and no box-in), the solids take no way that was there, and nothing is shut. The role raises
// nothing: the signature does, or does not.
// A signature here is the test's own (no land's card): its solid and its marks are stand-ins.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file stands on vitest's own 5,000).
// Its ground: such a test rides a fixture, well under a second alone, and a whole run on two cores has made a
// file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { solidCircle } from '../../../src/sim/contract/index';
import type { AnyShape, SolidShape, Vec } from '../../../src/sim/contract/index';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierKit, BombardierSeams, Burst } from '../../../src/sim/boss/bombardier';
import { at, fightOf, rideTo, roleFixture, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<BombardierKit>;

const fixture = (seams?: BombardierSeams): F => {
  const f = roleFixture((frame) => bombardier(frame, seams ? [{ land: fightOf('Bombardier', false).land, role: 'Bombardier', name: 'a test', key: 'test', seams }] : []), 'Bombardier', false);
  // No ride and no stun of the kit's: the Bombardier stands where the fixture laid it.
  Object.assign(f.kit, { keepFromL: null, keepToL: null, fleeL: null, stunS: null });
  return f;
};
const own = (f: F) => bombardierOwn(f.fight);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });

/** The solid the test's signature would raise at a ring: a round one at the ring's middle, half the ring across (a stand-in). */
const cluster = (blast: Burst): SolidShape => solidCircle(blast.x, blast.y, blast.r / [blast, blast].length);

/** What the test reads at one ring whose strike is over. */
interface Asked {
  tick: number;
  /** The ring as `raises` was asked of it, and as `burst` was told of it. */
  raises: Burst;
  burst: Burst | null;
  /** The marks of the boss's that stood in their tell when `raises` was asked, and the soonest tick one is live. */
  stand: AnyShape[];
  soonest: number;
  /** The frame's checks asked between the two, and the order the two came in. */
  checks: F['calls']['wayOut'];
}

/** The test frame's answers at a burst: to the check of the marks alone, and to the check with the solids counted as raised. */
interface Way {
  alone: boolean;
  raised: boolean;
}

/**
 * A signature that answers `raises` (by `what`), with what it was asked and told at every ring; `way` is the
 * test frame's answers to the checks asked between the two (left undefined: the frame's own).
 */
function sign(what: (blast: Burst) => readonly SolidShape[] | null, way?: Way, more: BombardierSeams = {}) {
  const asked: Asked[] = [];
  const order: string[] = [];
  const hold: { f: F | null; neutral: AnyShape[] } = { f: null, neutral: [] };
  const seams: BombardierSeams = {
    ...more,
    raises: (state, _c, _f, _b, blast) => {
      const f = hold.f!;
      const tick = state.clock.tick;
      const tells = state.hazards.filter((h) => h.owner === 'boss' && h.phase === 'tell' && tick < h.liveAt);
      order.push(`raises ${blast.attack} ${blast.nth}`);
      asked.push({
        tick, raises: structuredClone(blast), burst: null,
        stand: [...tells.map((h) => structuredClone(h.shape) as AnyShape), ...hold.neutral.map((s) => structuredClone(s))],
        soonest: Math.min(...tells.map((h) => h.liveAt)),
        checks: [],
      });
      f.calls.wayOut.length = 0;
      if (way !== undefined) f.answer = (_marks, raised) => ((raised?.length ?? 0) > 0 ? way.raised : way.alone);
      return what(blast);
    },
    burst: (_s, _c, _f, _b, blast) => {
      const f = hold.f!;
      order.push(`burst ${blast.attack} ${blast.nth}`);
      const last = asked[asked.length - 1];
      if (last && last.burst === null) {
        last.burst = structuredClone(blast);
        last.checks = [...f.calls.wayOut];
      }
      f.answer = () => undefined;
      return null;
    },
  };
  return { seams, asked, order, hold };
}

/** Play the first loop to its opening, the rider in the ring's middle (every card leaves him a way out there). */
function loop(f: F): void {
  until(f, () => {
    if (own(f).phase === 'opening') return true;
    rideTo(f, middle(f));
    return false;
  }, 'the opening of the first loop');
}

describe('the Bombardier: a signature that raises a solid at a burst (`raises`, `shut`)', () => {
  it('with no `raises` the frame is asked nothing at a burst and `burst` is told no `shut`: as the plain kit', () => {
    const bursts: { blast: Burst; checksOnTick: number }[] = [];
    let f: F | null = null;
    let seen = -1;
    let before = 0;
    f = fixture({
      tick: (state) => {
        if (state.clock.tick !== seen) {
          seen = state.clock.tick;
          before = f?.calls.wayOut.length ?? 0;
        }
      },
      burst: (_s, _c, _f, _b, blast) => {
        bursts.push({ blast: structuredClone(blast), checksOnTick: f!.calls.wayOut.length - before });
        return null;
      },
    });
    loop(f);
    expect(bursts.length).toBeGreaterThan(0);
    for (const b of bursts) {
      expect('shut' in b.blast, `${b.blast.attack} ${b.blast.nth}`).toBe(false);
    }
    // A ring of the Powder Ring ends on a tick nothing locks on: no check was asked on it.
    const four = bursts.filter((b) => b.blast.attack === 'ring');
    expect(four.length).toBeGreaterThan(0);
    for (const b of four) expect(b.checksOnTick).toBe(0);
  });

  it('`raises` is asked once of every ring whose strike is over, on that tick, just before `burst` is told of the same ring', () => {
    const s = sign(() => null);
    const f = fixture(s.seams);
    s.hold.f = f;
    loop(f);
    expect(s.asked.length).toBeGreaterThan(0);
    // The two come in pairs, `raises` first, ring for ring.
    expect(s.order.length).toBe(s.asked.length * ['raises', 'burst'].length);
    s.asked.forEach((a, k) => {
      expect(s.order[k * 2]).toBe(`raises ${a.raises.attack} ${a.raises.nth}`);
      expect(s.order[k * 2 + 1]).toBe(`burst ${a.raises.attack} ${a.raises.nth}`);
      expect(a.burst).toEqual(a.raises);
    });
    // Every attack of the plain loop was asked of: the Keg Lob's rings, the Fuse Roll's end ring, the Powder Ring's.
    expect([...new Set(s.asked.map((a) => a.raises.attack))].sort()).toEqual(['lob', 'ring', 'roll']);
  });

  it('where marks of the boss\'s stand in their tell: the frame\'s check is asked twice, of all of them as one mark, with the seconds to the soonest, from the rider\'s place: first of the marks alone, then with the solids counted as raised; a way out both times: no `shut`', () => {
    const s = sign((blast) => [cluster(blast)], { alone: true, raised: true });
    const f = fixture(s.seams);
    s.hold.f = f;
    loop(f);
    // The first ring of the Keg Lob ends while the later ones tell (the card's throws come apart by less than a tell).
    const first = s.asked.find((a) => a.raises.attack === 'lob' && a.raises.nth === 0)!;
    expect(first.stand.length).toBeGreaterThan(0);
    const told = s.asked.filter((a) => a.stand.length > 0);
    for (const a of told) {
      expect(a.checks, `${a.raises.attack} ${a.raises.nth}`).toHaveLength(2);
      for (const check of a.checks) {
        expect(check.marks).toEqual(a.stand);
        expect(check.tellS).toBeCloseTo((a.soonest - a.tick) / f.data.stepHz, 9);
        expect(check.rider).toEqual(middle(f));
        expect(check.answer).toBe(true);
      }
      expect(a.checks[0]!.raised).toEqual([]);
      expect(a.checks[1]!.raised).toEqual([cluster(a.raises)]);
      expect('shut' in a.burst!).toBe(false);
    }
  });

  it('a way out of the marks alone and none with the solids raised: `burst` is told `shut`; the role raises nothing and lays nothing for it', () => {
    const s = sign((blast) => [cluster(blast)], { alone: true, raised: false });
    const f = fixture(s.seams);
    s.hold.f = f;
    const solids = structuredClone(f.state.field.solids);
    loop(f);
    const told = s.asked.filter((a) => a.stand.length > 0);
    expect(told.length).toBeGreaterThan(0);
    for (const a of told) {
      expect(a.checks).toHaveLength(2);
      expect(a.checks.map((c) => c.answer)).toEqual([true, false]);
      expect(a.checks.map((c) => c.raised)).toEqual([[], [cluster(a.raises)]]);
      expect(a.burst).toEqual({ ...a.raises, shut: true });
    }
    expect(f.state.field.solids).toEqual(solids);
    // The loop goes on as it would: the rings after a shut one burst, and the opening came.
    expect(own(f).phase).toBe('opening');
    expect(s.asked.filter((a) => a.raises.attack === 'lob')).toHaveLength(f.kit.lob.count);
  });

  it('no way out of the marks alone (the time left is too short to count one): the solids take no way that was there; the frame is asked once, of the marks alone, and no `shut`', () => {
    // The frame would count no way with the solids either: it is not asked.
    const s = sign((blast) => [cluster(blast)], { alone: false, raised: false });
    const f = fixture(s.seams);
    s.hold.f = f;
    loop(f);
    const told = s.asked.filter((a) => a.stand.length > 0);
    expect(told.length).toBeGreaterThan(0);
    for (const a of told) {
      expect(a.checks, `${a.raises.attack} ${a.raises.nth}`).toHaveLength(1);
      expect(a.checks[0]!.raised).toEqual([]);
      expect(a.checks[0]!.marks).toEqual(a.stand);
      expect(a.checks[0]!.answer).toBe(false);
      expect('shut' in a.burst!).toBe(false);
    }
    expect(own(f).phase).toBe('opening');
  });

  it('where no mark of the boss\'s stands in its tell there is nothing to find a way out of: the frame is not asked, and no `shut`', () => {
    const s = sign((blast) => [cluster(blast)], { alone: true, raised: false });
    const f = fixture(s.seams);
    s.hold.f = f;
    loop(f);
    const bare = s.asked.filter((a) => a.stand.length === 0);
    // The Keg Lob's last ring, and the Powder Ring's, which burst together.
    expect(bare.some((a) => a.raises.attack === 'lob' && a.raises.nth === f.kit.lob.count - 1)).toBe(true);
    expect(bare.filter((a) => a.raises.attack === 'ring').length).toBeGreaterThan(0);
    for (const a of bare) {
      expect(a.checks, `${a.raises.attack} ${a.raises.nth}`).toHaveLength(0);
      expect('shut' in a.burst!).toBe(false);
    }
  });

  it('no answer, or an answer of no solid: the frame is not asked, and no `shut`', () => {
    for (const none of [null, []] as const) {
      const s = sign(() => none, { alone: true, raised: false });
      const f = fixture(s.seams);
      s.hold.f = f;
      loop(f);
      expect(s.asked.some((a) => a.stand.length > 0)).toBe(true);
      for (const a of s.asked) {
        expect(a.checks).toHaveLength(0);
        expect('shut' in a.burst!).toBe(false);
      }
    }
  });

  it('a neutral mark that tells ground to come (`lands`), told with a ring that stands in its tell, is one of the marks checked; told with a ring whose tell is over it is not', () => {
    // The test's mark: a round one a ring's reach to the rider's left of each ring of the lob.
    const beside = (r: { x: number; y: number; r: number }): AnyShape => ({ kind: 'circle', ...at(r, Math.PI, r.r * [r, r, r].length), r: r.r });
    const marks: { nth: number; shape: AnyShape }[] = [];
    const s = sign((blast) => [cluster(blast)], { alone: true, raised: true }, {
      rings: (_s, _c, _f, _b, attack, nth, rings) => {
        if (attack !== 'lob') return null;
        const shape = beside(rings[0]!);
        marks.push({ nth, shape });
        return { rings, also: [{ shape, class: null, lands: true }] };
      },
    });
    const f = fixture(s.seams);
    s.hold.f = f;
    loop(f);
    const count = f.kit.lob.count;
    expect(marks.map((m) => m.nth)).toEqual(Array.from({ length: count }, (_, k) => k));
    const lob = s.asked.filter((a) => a.raises.attack === 'lob');
    expect(lob).toHaveLength(count);
    lob.forEach((a, k) => {
      // The rings after this one tell yet, each with its neutral mark; this one's and the earlier ones' tells are over.
      const later = marks.filter((m) => m.nth > k).map((m) => m.shape);
      if (a.stand.length === 0) {
        expect(later).toEqual([]);
        expect(a.checks).toHaveLength(0);
        return;
      }
      expect(a.checks).toHaveLength(2);
      for (const check of a.checks) expect(check.marks).toEqual([...a.stand, ...later]);
    });
    expect(lob[0]!.checks[0]!.marks.length).toBeGreaterThan(lob[0]!.stand.length);
  });
});
