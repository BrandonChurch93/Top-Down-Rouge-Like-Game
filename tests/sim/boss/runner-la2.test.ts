// Bramble Cutoff, the signature of the Reliquary Hart (game-plan/boss-cards/LA2-blackwood-weald.md l.166 to
// l.171): one describe a line of its card, Sees, Happens, Can do, Never, and the stronger form's line. Every
// expected number is read from the data by its name, never from the signature's file.
//
// The role does not ask at the rings' seam yet (asked of its owner Dec 3, 2026): these tests ask the
// signature's seams as the role will, on the role's own fixture, with R1's rings laid by the role's kit.
import { describe, expect, it } from 'vitest';
import { TAU } from '../../../src/core/math';
import { addHazard } from '../../../src/sim/contract/index';
import type { Shape, Vec } from '../../../src/sim/contract/index';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { BRAMBLE_CUTOFF_KEY, brambleCutoff, cutoffOwn } from '../../../src/sim/boss/runner-la2';
import type { SeedRing } from '../../../src/sim/boss/runner-la2';
import { NEAR, at, phaseLog, rideTo, roleFixture } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<RunnerKit>;
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const QUARTER = TAU / 4;

/**
 * The Hart on its chase line: a share of the ring's radius out from the middle (round the ring by `round`),
 * heading along the wall, a quarter turn on. The rider at the ring's middle, the inside of its bend.
 */
function hart(strong = false, round = 0, out = 1 / 2) {
  const sign = brambleCutoff();
  const f: F = roleFixture((frame) => runner(frame, [sign]), 'Runner', strong);
  sign.seams.begin!(f.state, f.ctx, f.fight, f.body);
  const ring = f.fight.ring!;
  const p = at(ring, round, ring.r * out);
  f.body.pos.x = p.x;
  f.body.pos.y = p.y;
  runnerOwn(f.fight).head = round + QUARTER;
  rideTo(f, { x: ring.x, y: ring.y });
  const seams = sign.seams;
  const tellS = f.kit.caltrop.tellS;
  /** R1's rings as the role's kit lays them: rim to rim behind the back edge of its body. */
  const rings = (count = f.kit.caltrop.count): SeedRing[] => {
    const head = runnerOwn(f.fight).head;
    const from = at(f.body.pos, head, -f.body.hurtRadius);
    return Array.from({ length: count }, (_, k) => {
      const c = at(from, head, -(f.kit.caltrop.radiusL + k * f.kit.caltrop.spacingL));
      return { x: c.x, y: c.y, r: f.kit.caltrop.radiusL };
    });
  };
  /** The gap the card keeps: the round place of way_out_clear_L at the wall's end, toward the Hart. */
  const gap = (): Vec => {
    const first = rings()[0]!;
    return at(first, runnerOwn(f.fight).head, first.r + n(f, 'way_out_clear_L') / 2);
  };
  /** A place beside the Hart: a turn from the way it heads, and how far. */
  const beside = (turn: number, away: number): Vec => at(f.body.pos, runnerOwn(f.fight).head + turn, away);
  /** The turn from its heading that points at the ring's middle side: its inside flank. */
  const inward = (): number => {
    const a = at(f.body.pos, runnerOwn(f.fight).head + QUARTER, NEAR);
    const b = at(f.body.pos, runnerOwn(f.fight).head - QUARTER, NEAR);
    const d = (q: Vec) => Math.hypot(q.x - ring.x, q.y - ring.y);
    return d(a) < d(b) ? QUARTER : -QUARTER;
  };
  return {
    f,
    sign,
    ring,
    tellS,
    rings,
    gap,
    beside,
    inward,
    spill: (r: SeedRing[] = rings()) => seams.spill!(f.state, f.ctx, f.fight, f.body, r, tellS),
    hit: () => seams.hit!(f.state, f.ctx, f.fight, f.body, f.body.maxHp, null),
    /** The wall is live: the clock at the tick its tell ends. */
    live: () => {
      f.state.clock.tick = cutoffOwn(f.fight).from;
    },
  };
}
type Hart = ReturnType<typeof hart>;
const mark = (h: Hart, shape: Shape, phase: 'tell' | 'live' | 'spent' = 'tell') =>
  addHazard(h.f.state, { ownerId: h.f.body.id, owner: 'boss', attack: 'a mark of the test', class: 'Hit', phase, shape, liveAt: 0, endAt: 0, once: false, raw: 0, own: {} });
/** A linked wall, live, the rider level with its chest on the inside flank, half the hinge's range away. */
function linked(strong = false): Hart {
  const h = hart(strong);
  expect(h.spill()).not.toBeNull();
  h.live();
  rideTo(h.f, h.beside(h.inward(), n(h.f, 'hart.cutoff.range_L') / 2));
  return h;
}

describe('Bramble Cutoff, Sees (LA2 l.167)', () => {
  it('an eligible R1 is neutral: its rings never hurt, and the tell is the kit\'s own', () => {
    const h = hart();
    const rings = h.rings();
    // The fixture's chase line holds every ring of the card inside the ring wall.
    for (const r of rings) expect(Math.hypot(r.x - h.ring.x, r.y - h.ring.y) + r.r).toBeLessThanOrEqual(h.ring.r);
    const link = h.spill(rings)!;
    expect(link).not.toBeNull();
    expect(link.neutral).toBe(true);
    // The wall goes live when R1's own tell ends, the first loop's extension in it.
    expect(cutoffOwn(h.f.fight).from - h.f.state.clock.tick).toBe(h.f.ctx.ticks(h.tellS));
    expect(h.sign.land).toBe(2);
    expect(h.sign.role).toBe('Runner');
    expect(h.sign.name).toBe('Bramble Cutoff');
    expect(h.sign.key).toBe(BRAMBLE_CUTOFF_KEY);
  });
});

describe('Bramble Cutoff, Happens (LA2 l.168)', () => {
  it('the wall is solid for hart.bramble.life_s from the tell\'s end', () => {
    const h = hart();
    const link = h.spill()!;
    const own = cutoffOwn(h.f.fight);
    expect(link.solidS).toBe(n(h.f, 'hart.bramble.life_s'));
    expect(own.until - own.from).toBe(h.f.ctx.ticks(n(h.f, 'hart.bramble.life_s')));
  });

  it('the wall is R1\'s whole count of rings: an R1 that lost a ring makes no link', () => {
    const h = hart();
    expect(h.spill(h.rings(h.f.kit.caltrop.count - 1))).toBeNull();
    expect(h.spill(h.rings(h.f.kit.caltrop.count))).not.toBeNull();
  });

  it.each([0, TAU / 8, TAU / 2, (TAU * 5) / 7])('round the ring by %f: legal when the rider is already on the Hart\'s side of the wall, the inside of its bend; not from the other side', (round) => {
    const h = hart(false, round);
    const rings = h.rings();
    const middle = rings[(rings.length - 1) / 2]!;
    const head = runnerOwn(h.f.fight).head;
    // The inside: the ring's middle. The other side: beyond the wall from it, by a ring's width and his body.
    const beyond = middle.r * 2 + n(h.f, 'rider_body_radius_L');
    rideTo(h.f, at(middle, head + h.inward(), beyond));
    expect(h.spill(rings)).not.toBeNull();
    rideTo(h.f, at(middle, head - h.inward(), beyond));
    expect(h.spill(rings)).toBeNull();
  });

  it('a wall whose line runs through the ring\'s middle has no inside: no link', () => {
    const h = hart();
    runnerOwn(h.f.fight).head = 0;
    rideTo(h.f, at(h.ring, QUARTER, h.ring.r / 2));
    expect(h.spill()).toBeNull();
  });

  it.todo('the gap within the rider\'s reach in the tell makes a link legal from the far side of the wall: the card\'s 2.4 L has no name in the data (LA2 l.168)');
});

describe('Bramble Cutoff, Can do (LA2 l.169)', () => {
  it('a hit on the hinge from the inside flank, level with the chest, within hart.cutoff.range_L while the wall is live: open for hart.cutoff.open_s, and no coin of its own', () => {
    const h = linked();
    expect(h.hit()).toEqual({ openS: n(h.f, 'hart.cutoff.open_s'), coins: 0, skip: 0, slowTo: null });
  });

  it('from within the range and not beyond it', () => {
    const range = n(hart().f, 'hart.cutoff.range_L');
    const inside = linked();
    rideTo(inside.f, inside.beside(inside.inward(), range - NEAR));
    expect(inside.hit()).not.toBeNull();
    const beyond = linked();
    rideTo(beyond.f, beyond.beside(beyond.inward(), range + NEAR));
    expect(beyond.hit()).toBeNull();
  });

  it('"only from the side, not from in front or behind": ahead of it, behind it, and nearer its heading\'s line than its flank earn nothing', () => {
    const away = n(hart().f, 'hart.cutoff.range_L') / 2;
    for (const turn of [0, TAU / 2]) {
      const h = linked();
      rideTo(h.f, h.beside(turn, away));
      expect(h.hit(), `a turn of ${turn}`).toBeNull();
    }
    // An eighth of a turn parts the side from the front and the back: just inside it on the flank's side
    // counts, just outside it does not.
    for (const lean of [1, -1]) {
      const side = linked();
      rideTo(side.f, side.beside(side.inward() * (1 + lean * (1 / 2 - NEAR)), away));
      expect(side.hit(), `the flank, leaning ${lean}`).not.toBeNull();
      const off = linked();
      rideTo(off.f, off.beside(off.inward() * (1 + lean * (1 / 2 + NEAR)), away));
      expect(off.hit(), `past the flank, leaning ${lean}`).toBeNull();
    }
  });

  it('the inside flank only: the same blow from its outside flank earns nothing', () => {
    const h = linked();
    rideTo(h.f, h.beside(-h.inward(), n(h.f, 'hart.cutoff.range_L') / 2));
    expect(h.hit()).toBeNull();
  });

  it('once per link: a second hit earns nothing, and the next link\'s hinge is whole again', () => {
    const h = linked();
    expect(h.hit()).not.toBeNull();
    expect(h.hit()).toBeNull();
    expect(cutoffOwn(h.f.fight).hinge).toBe(true);
    const flank = { ...h.f.state.rider.pos };
    rideTo(h.f, { x: h.ring.x, y: h.ring.y });
    expect(h.spill()).not.toBeNull();
    h.live();
    rideTo(h.f, flank);
    expect(h.hit()).not.toBeNull();
  });

  it('while the wall is live: not in R1\'s tell, from the tick the tell ends, and not from the tick its life ends', () => {
    const h = linked();
    const own = cutoffOwn(h.f.fight);
    h.f.state.clock.tick = own.from - 1;
    expect(h.hit()).toBeNull();
    h.f.state.clock.tick = own.until;
    expect(h.hit()).toBeNull();
    h.f.state.clock.tick = own.until - 1;
    expect(h.hit()).not.toBeNull();
  });

  it('its state is plain data under its own key, and survives a save', () => {
    const h = linked();
    h.hit();
    const kept = h.f.fight.own[BRAMBLE_CUTOFF_KEY];
    expect(JSON.parse(JSON.stringify(kept))).toEqual(kept);
    expect(Object.keys(kept as object).sort()).toEqual(['from', 'hinge', 'until']);
  });
});

describe('Bramble Cutoff, Never (LA2 l.170)', () => {
  it('never a solid disc under the knight: a disc that touches his body makes no link, one clear of it does', () => {
    const h = hart();
    const rings = h.rings();
    const head = runnerOwn(h.f.fight).head;
    const knight = n(h.f, 'rider_body_radius_L');
    for (const ring of rings) {
      rideTo(h.f, at(ring, head + h.inward(), ring.r + knight - NEAR));
      expect(h.spill(rings)).toBeNull();
      rideTo(h.f, at(ring, head + h.inward(), ring.r + knight + NEAR));
      expect(h.spill(rings)).not.toBeNull();
    }
  });

  it.todo('never a solid disc within 0.58 L of his body\'s edge when the tell starts: the card\'s 0.58 L has no name in the data (LA2 l.168, l.170)');

  it('never in the only exit: the gap at the Hart\'s end is way_out_clear_L clear of the ring wall', () => {
    const clear = n(hart().f, 'way_out_clear_L');
    // The gap's round place just inside the ring wall, and just through it. The wall's line is the same;
    // the rings are laid by hand along it.
    for (const [past, legal] of [[NEAR, true], [-NEAR, false]] as const) {
      const h = hart();
      const g = h.gap();
      const reach = Math.hypot(g.x - h.ring.x, g.y - h.ring.y) + clear / 2;
      h.ring.r = reach + past;
      expect(h.spill() !== null, `the ring wall ${past} past the gap`).toBe(legal);
    }
  });

  it('never in the only exit: the gap is way_out_clear_L clear of a solid of the field', () => {
    const size = n(hart().f, 'rider_body_radius_L');
    const clear = n(hart().f, 'way_out_clear_L');
    for (const [past, legal] of [[NEAR, true], [-NEAR, false]] as const) {
      const h = hart();
      const p = at(h.gap(), runnerOwn(h.f.fight).head, clear / 2 + size + past);
      h.f.state.field.solids = [{ id: 0, class: 'small', shape: { kind: 'circle', x: p.x, y: p.y, r: size } }];
      expect(h.spill() !== null, `a solid ${past} from the gap`).toBe(legal);
    }
  });

  it('the gap is way_out_solid_L clear of every standing danger mark; a spent mark is no danger', () => {
    const size = n(hart().f, 'rider_body_radius_L');
    const solid = n(hart().f, 'way_out_solid_L');
    for (const [past, legal] of [[NEAR, true], [-NEAR, false]] as const) {
      for (const phase of ['tell', 'live'] as const) {
        const h = hart();
        const p = at(h.gap(), runnerOwn(h.f.fight).head, solid / 2 + size + past);
        mark(h, { kind: 'circle', x: p.x, y: p.y, r: size }, phase);
        expect(h.spill() !== null, `a ${phase} mark ${past} from the gap`).toBe(legal);
      }
    }
    const h = hart();
    const g = h.gap();
    mark(h, { kind: 'circle', x: g.x, y: g.y, r: size }, 'spent');
    expect(h.spill()).not.toBeNull();
    // A lane across the gap shuts it too.
    const lane = hart();
    const a = at(lane.gap(), runnerOwn(lane.f.fight).head + QUARTER, solid);
    const b = at(lane.gap(), runnerOwn(lane.f.fight).head - QUARTER, solid);
    mark(lane, { kind: 'capsule', x0: a.x, y0: a.y, x1: b.x, y1: b.y, r: size });
    expect(lane.spill()).toBeNull();
  });

  it('"no chase signature window can delay LR32\'s escape": leaving for the gate it makes no link and its hinge earns nothing', () => {
    const h = linked();
    runnerOwn(h.f.fight).leaving = true;
    expect(h.hit()).toBeNull();
    const g = hart();
    runnerOwn(g.f.fight).leaving = true;
    expect(g.spill()).toBeNull();
  });

  it('no damage, slow or pull of its own: the seams lay no hazard, move nobody and write nothing of the role\'s', () => {
    const h = hart();
    const bag = JSON.stringify(runnerOwn(h.f.fight));
    const body = { ...h.f.body.pos };
    const rider = { ...h.f.state.rider.pos };
    h.spill();
    h.live();
    rideTo(h.f, h.beside(h.inward(), n(h.f, 'hart.cutoff.range_L') / 2));
    const there = { ...h.f.state.rider.pos };
    h.hit();
    expect(h.f.state.hazards).toHaveLength(0);
    expect(JSON.stringify(runnerOwn(h.f.fight))).toBe(bag);
    expect(h.f.body.pos).toEqual(body);
    expect(h.f.state.rider.pos).toEqual(there);
    expect(there).not.toEqual(rider);
    expect(h.f.fight.open).toBe(false);
  });

  it('a hit with no link earns nothing', () => {
    const h = hart();
    rideTo(h.f, h.beside(h.inward(), n(h.f, 'hart.cutoff.range_L') / 2));
    expect(h.hit()).toBeNull();
  });
});

describe('Bramble Cutoff, the stronger form (LA2 l.171)', () => {
  it('"R4 above after R2": the stronger form\'s R1 links the same wall, and its hinge opens the same', () => {
    const h = linked(true);
    expect(runnerOwn(h.f.fight).strong).toBe(true);
    expect(h.hit()).toEqual({ openS: n(h.f, 'hart.cutoff.open_s'), coins: 0, skip: 0, slowTo: null });
  });
});

describe('the role with no signature handed in is unchanged', () => {
  it('until the role asks at the rings\' seam, the Runner with the cutoff handed in plays its plain kit, phase for phase', () => {
    const sign = brambleCutoff();
    const withIt: F = roleFixture((frame) => runner(frame, [sign]), 'Runner');
    const plain: F = roleFixture(runner, 'Runner');
    const a = phaseLog(withIt, () => runnerOwn(withIt.fight).loop >= 1);
    const b = phaseLog(plain, () => runnerOwn(plain.fight).loop >= 1);
    expect(a.length).toBeGreaterThan(0);
    expect(a).toEqual(b);
  });
});
