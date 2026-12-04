// Bramble Cutoff, the signature of the Reliquary Hart (game-plan/boss-cards/LA2-blackwood-weald.md l.166 to
// l.171): one describe a line of its card, Sees, Happens, Can do, Never, and the stronger form's line. Every
// expected number is read from the data by its name, never from the signature's file.
//
// Two ways: the signature's seams asked as the role asks them, on the role's own fixture, with R1's rings
// laid by the role's kit, to prove each answer; and the Hart's flight run through the role (the last
// describes), to prove the answers are played.
import { describe, expect, it, vi } from 'vitest';
import { TAU } from '../../../src/core/math';
import { addHazard, shapeBox, solidCircle } from '../../../src/sim/contract/index';
import type { Hazard, Vec } from '../../../src/sim/contract/index';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { BRAMBLE_CUTOFF_KEY, brambleCutoff, cutoffOwn } from '../../../src/sim/boss/runner-la2';
import { NEAR, at, rideTo, roleFixture, standing, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { momentOf, moments } from './helpers';
import type { BossFixture } from './helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT, by J2's mail of 4:35 AM MT: no test
 * file stands on vitest's own 5,000). These tests ride the role's fixture, not the real loop, and read no
 * carried file; a loaded whole run has made such files many times slower. No number of the game.
 */
const ROLE_FIXTURE_MS = 60_000;
vi.setConfig({ testTimeout: ROLE_FIXTURE_MS });

type F = RoleFixture<RunnerKit>;
type SeedRing = { x: number; y: number; r: number };
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const QUARTER = TAU / 4;
/** The Weald: the Hart is ridden in its own land (its kit is made there since `hart.unreachable_max_s` is named, DV16). */
const LAND = brambleCutoff().land;
const DATA = roleFixture((frame) => runner(frame, []), 'Runner', false, LAND).data;
/** The rider's reach in the tell and the clear of his body's edge (LA2 l.168, l.170), by their names. */
const REACH = DATA.number('hart.bramble.reach_L');
const CLEAR = DATA.number('hart.bramble.clear_L');
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * The Hart on its chase line: a share of the ring's radius out from the middle (round the ring by `round`),
 * heading along the wall, a quarter turn on. The rider at the ring's middle, the inside of its bend.
 */
function hart(strong = false, round = 0, out = 1 / 2) {
  const sign = brambleCutoff();
  const f: F = roleFixture((frame) => runner(frame, [sign]), 'Runner', strong, LAND);
  f.answer = () => true;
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
    beside,
    inward,
    spill: (r: SeedRing[] = rings()) => seams.spill!(f.state, f.ctx, f.fight, f.body, r, tellS),
    hit: () => seams.hit!(f.state, f.ctx, f.fight, f.body, f.body.maxHp, null),
    /** The clear disk round the row's end by the Hart: on the row's line, its rim on that disc's rim. */
    gapByHart: (): Vec => {
      const first = rings()[0]!;
      return at(first, runnerOwn(f.fight).head, first.r + n(f, 'way_out_clear_L') / 2);
    },
    /** A place on the outer side of the wall: off the gap, away from the ring's middle. */
    outerOf: (gap: Vec, away: number): Vec => at(gap, runnerOwn(f.fight).head - inward(), away),
    /** The wall is live: the clock at the tick its tell ends. */
    live: () => {
      f.state.clock.tick = cutoffOwn(f.fight).from;
    },
  };
}
type Hart = ReturnType<typeof hart>;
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
    expect(brambleCutoff().land).toBe(2);
    // The ride is in that land: the Hart's own kit, by the Weald's names.
    expect(h.f.state.meta.level.land).toBe(LAND);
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

  it('the wall is the rings R1 lays: an R1 that lost rings beyond the ring wall still links, and one with no ring does not', () => {
    const h = hart();
    for (let count = 1; count <= h.f.kit.caltrop.count; count++) expect(h.spill(h.rings(count)), `${count} rings`).not.toBeNull();
    expect(h.spill([])).toBeNull();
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
    // Nor for a rider on that line, ahead of it and clear of every disc.
    rideTo(h.f, h.beside(0, h.ring.r / 4));
    expect(h.spill()).toBeNull();
  });

  // The first case (l.168; the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT): the gap.
  it('the inside end is the row\'s end nearer the ring\'s middle: by the Hart on its chase line, the far end when it heads for the wall', () => {
    const along = hart();
    const rings = along.rings();
    expect(far(rings[0]!, along.ring)).toBeLessThan(far(rings[rings.length - 1]!, along.ring));
    expect(along.spill(rings)).not.toBeNull();
    expect(cutoffOwn(along.f.fight).end).toEqual({ x: rings[0]!.x, y: rings[0]!.y });
    const gap = cutoffOwn(along.f.fight).gap!;
    expect(far(gap, along.gapByHart())).toBeLessThan(NEAR);
    // Heading for the wall, a quarter of a quarter turn off the line through the ring's middle: the far end is
    // the nearer. The rider at the ring's middle is on the Hart's side.
    const out = hart();
    runnerOwn(out.f.fight).head = QUARTER / 4;
    const back = out.rings();
    const last = back[back.length - 1]!;
    expect(far(last, out.ring)).toBeLessThan(far(back[0]!, out.ring));
    expect(out.spill(back)).not.toBeNull();
    expect(cutoffOwn(out.f.fight).end).toEqual({ x: last.x, y: last.y });
    const round = at(last, runnerOwn(out.f.fight).head, -(last.r + n(out.f, 'way_out_clear_L') / 2));
    expect(far(cutoffOwn(out.f.fight).gap!, round)).toBeLessThan(NEAR);
  });

  it('a rider on the outer side: a link when the clear disk round the inside end is within his reach in the tell, none a hair beyond', () => {
    const h = hart();
    rideTo(h.f, h.outerOf(h.gapByHart(), REACH - NEAR));
    expect(h.spill()).toEqual({ neutral: true, solidS: n(h.f, 'hart.bramble.life_s') });
    rideTo(h.f, h.outerOf(h.gapByHart(), REACH + NEAR));
    expect(h.spill()).toBeNull();
  });

  it('the gap is way_out_clear_L clear of the ring\'s wall: a disk that passes it is no gap, and only the rider on the Hart\'s side links', () => {
    const half = DATA.number('way_out_clear_L') / 2;
    const ring = hart().ring;
    // The Hart so near the wall that the clear disk round the end by it passes the wall by half its half.
    const h = hart(false, 0, (ring.r - half / 2) / ring.r);
    const rings = h.rings(1);
    expect(far(h.gapByHart(), ring) + half).toBeGreaterThan(ring.r);
    rideTo(h.f, h.outerOf(h.gapByHart(), REACH / 2));
    expect(h.spill(rings)).toBeNull();
    rideTo(h.f, { x: ring.x, y: ring.y });
    expect(h.spill(rings)).not.toBeNull();
    expect(cutoffOwn(h.f.fight).gap).toBeNull();
    expect(cutoffOwn(h.f.fight).end).toEqual({ x: rings[0]!.x, y: rings[0]!.y });
  });

  it('the gap is way_out_clear_L clear of any other solid: a prop in the disk shuts it, one a hair clear of it does not', () => {
    const half = DATA.number('way_out_clear_L') / 2;
    for (const [off, links] of [[-NEAR, false], [NEAR, true]] as const) {
      const h = hart();
      const gap = h.gapByHart();
      // A prop toward the ring's middle from the gap, its edge `off` from the disk's.
      const prop = at(gap, runnerOwn(h.f.fight).head + h.inward(), half + half + off);
      h.f.state.field.solids = [{ id: 1, class: 'small', shape: solidCircle(prop.x, prop.y, half) }];
      rideTo(h.f, h.outerOf(gap, REACH / 2));
      expect(h.spill() !== null, `the prop's edge ${off} from the disk's`).toBe(links);
    }
  });

  it('the gap is way_out_solid_L clear of any danger mark: the disk\'s middle keeps that less its half from a mark not spent', () => {
    const half = DATA.number('way_out_clear_L') / 2;
    const keep = DATA.number('way_out_solid_L') - half;
    for (const [off, phase, links] of [[-NEAR, 'live', false], [-NEAR, 'tell', false], [NEAR, 'live', true], [-NEAR, 'spent', true]] as const) {
      const h = hart();
      const gap = h.gapByHart();
      const mark = at(gap, runnerOwn(h.f.fight).head + h.inward(), keep + half + off);
      addHazard(h.f.state, { ownerId: h.f.body.id, owner: 'boss', attack: 'caltrop', class: 'Graze', phase, shape: { kind: 'circle', x: mark.x, y: mark.y, r: half }, liveAt: 0, endAt: h.f.ctx.ticks(n(h.f, 'hart.bramble.life_s')), once: false, own: {} });
      rideTo(h.f, h.outerOf(gap, REACH / 2));
      expect(h.spill() !== null, `a ${phase} mark's edge ${off} from the keep`).toBe(links);
    }
  });

  it('a mark that is no circle is taken as the circle that holds it whole: a lane or a ring whose reach comes within the keep shuts the gap', () => {
    const half = DATA.number('way_out_clear_L') / 2;
    const keep = DATA.number('way_out_solid_L') - half;
    for (const kind of ['capsule', 'ring', 'sector'] as const) {
      for (const [off, links] of [[-NEAR, false], [NEAR, true]] as const) {
        const h = hart();
        const gap = h.gapByHart();
        const turn = runnerOwn(h.f.fight).head + h.inward();
        const mid = at(gap, turn, keep + half + off);
        const shape = kind === 'capsule'
          ? (() => {
              const a = at(mid, turn + QUARTER, half / 2);
              const b = at(mid, turn - QUARTER, half / 2);
              return { kind, x0: a.x, y0: a.y, x1: b.x, y1: b.y, r: half / 2 } as const;
            })()
          : kind === 'ring'
            ? ({ kind, x: mid.x, y: mid.y, rInner: half / 2, rOuter: half } as const)
            : ({ kind, x: mid.x, y: mid.y, rInner: 0, rOuter: half, dir: turn, halfAngle: QUARTER / 2 } as const);
        addHazard(h.f.state, { ownerId: h.f.body.id, owner: 'boss', attack: 'caltrop', class: 'Graze', phase: 'live', shape, liveAt: 0, endAt: 1, once: false, own: {} });
        rideTo(h.f, h.outerOf(gap, REACH / 2));
        expect(h.spill() !== null, `a ${kind} whose reach is ${off} from the keep`).toBe(links);
      }
    }
  });

  it('a box is taken as the circle from its middle to a corner (contract 3, H1: BoxShape), so the gap stands when Hazard.shape takes the box (3B)', () => {
    const half = DATA.number('way_out_clear_L') / 2;
    const keep = DATA.number('way_out_solid_L') - half;
    for (const [off, links] of [[-NEAR, false], [NEAR, true]] as const) {
      const h = hart();
      const gap = h.gapByHart();
      const turn = runnerOwn(h.f.fight).head + h.inward();
      const mid = at(gap, turn, keep + half + off);
      // A square box whose corner is `half` from its middle: its half length and its half width are the same.
      const side = half * Math.SQRT1_2;
      const a = at(mid, turn + QUARTER, side);
      const b = at(mid, turn - QUARTER, side);
      const box = shapeBox(a.x, a.y, b.x, b.y, side);
      expect(far(mid, { x: box.x + box.hx + (box.hy / side) * box.w, y: box.y + box.hy - (box.hx / side) * box.w })).toBeCloseTo(half);
      // Until 3B widens Hazard.shape to AnyShape the box is laid past the type; after it the cast says nothing.
      const shape = box as unknown as Hazard['shape'];
      addHazard(h.f.state, { ownerId: h.f.body.id, owner: 'boss', attack: 'caltrop', class: 'Graze', phase: 'live', shape, liveAt: 0, endAt: 1, once: false, own: {} });
      rideTo(h.f, h.outerOf(gap, REACH / 2));
      expect(h.spill() !== null, `a box whose corner is ${off} from the keep`).toBe(links);
    }
  });

  it('the reach is a straight ride no solid stands in: a prop across the line to the gap makes no link', () => {
    const h = hart();
    const gap = h.gapByHart();
    const from = h.outerOf(gap, REACH - NEAR);
    rideTo(h.f, from);
    expect(h.spill()).not.toBeNull();
    // A prop on the line, as far from the disk's edge as from his own.
    const half = DATA.number('way_out_clear_L') / 2;
    const knight = n(h.f, 'rider_body_radius_L');
    const room = far(from, gap) - half - knight;
    const prop = h.outerOf(gap, half + room / 2);
    h.f.state.field.solids = [{ id: 1, class: 'small', shape: solidCircle(prop.x, prop.y, room / 4) }];
    expect(h.spill()).toBeNull();
  });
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
    expect(Object.keys(kept as object).sort()).toEqual(['end', 'from', 'gap', 'hinge', 'until']);
  });
});

describe('Bramble Cutoff, Never (LA2 l.170)', () => {
  it('never a solid disc under the knight: a disc he stands on, and a disc that touches his body, makes no link', () => {
    const h = hart();
    const rings = h.rings();
    const head = runnerOwn(h.f.fight).head;
    const knight = n(h.f, 'rider_body_radius_L');
    for (const ring of rings) {
      rideTo(h.f, { x: ring.x, y: ring.y });
      expect(h.spill(rings)).toBeNull();
      rideTo(h.f, at(ring, head + h.inward(), ring.r + knight - NEAR));
      expect(h.spill(rings)).toBeNull();
    }
  });

  it('never a solid disc within the card\'s clear of his body\'s edge when the tell starts: a disc a hair nearer makes no link, one a hair farther does', () => {
    const h = hart();
    const rings = h.rings();
    const head = runnerOwn(h.f.fight).head;
    const knight = n(h.f, 'rider_body_radius_L');
    for (const ring of rings) {
      rideTo(h.f, at(ring, head + h.inward(), ring.r + knight + CLEAR - NEAR));
      expect(h.spill(rings)).toBeNull();
      rideTo(h.f, at(ring, head + h.inward(), ring.r + knight + CLEAR + NEAR));
      expect(h.spill(rings)).not.toBeNull();
    }
  });

  it('never in the only exit: a rider on the outer side whose gap is out of reach, shut by the wall, a prop or a mark gets no wall at all', () => {
    const h = hart();
    rideTo(h.f, h.outerOf(h.gapByHart(), REACH + NEAR));
    expect(h.spill()).toBeNull();
    expect(cutoffOwn(h.f.fight)).toEqual({ from: 0, until: 0, hinge: false, end: null, gap: null });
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

describe('Bramble Cutoff, through the role', () => {
  const bag = (f: F) => runnerOwn(f.fight);
  /**
   * The rider rides behind it within R1's range, off its line to the side of the ring's middle by a disc's
   * width and his own body: the inside of its bend.
   */
  function ridesInside(f: F): void {
    const ring = f.fight.ring!;
    const head = bag(f).head;
    const behind = at(f.body.pos, head, -f.kit.caltrop.withinL / 2);
    const off = f.kit.caltrop.radiusL * 2 + n(f, 'rider_body_radius_L');
    const sides = [QUARTER, -QUARTER].map((turn) => at(behind, head + turn, off));
    const d = (q: Vec) => Math.hypot(q.x - ring.x, q.y - ring.y);
    rideTo(f, d(sides[0]!) <= d(sides[1]!) ? sides[0]! : sides[1]!);
  }
  /** The Hart's flight run to the tick its R1 links. */
  function atLink(strong = false): F {
    const f: F = roleFixture((frame) => runner(frame, [brambleCutoff()]), 'Runner', strong, LAND);
    f.answer = () => true;
    until(f, () => {
      ridesInside(f);
      return bag(f).solids.length > 0;
    }, 'a link');
    return f;
  }

  it('a ring that lies across the ring\'s wall with its middle beyond it is laid and is solid, not dropped (the manager\'s mail BUILD-22, Dec 3, 2026, 3:39 AM MT)', () => {
    for (const strong of [false, true]) {
      const f = atLink(strong);
      const ring = f.fight.ring!;
      const wall = bag(f).solids;
      const across = wall.filter((d) => far(d, ring) > ring.r);
      // On its chase line along the wall the row behind it leaves the ring: its last disc is such a ring.
      expect(across.length).toBeGreaterThan(0);
      for (const d of across) {
        expect(far(d, ring) - d.r).toBeLessThan(ring.r);
        expect(d).toMatchObject({ r: f.kit.caltrop.radiusL, from: cutoffOwn(f.fight).from, until: cutoffOwn(f.fight).until });
      }
      // And with it the wall is whole: every ring of the card.
      expect(wall).toHaveLength(f.kit.caltrop.count);
    }
  });

  it('an eligible R1 lays no danger mark: its rings are the wall, live for hart.bramble.life_s from the tell\'s end', () => {
    const f = atLink();
    expect(bag(f).attack).toBe('caltrop');
    expect(standing(f)).toHaveLength(0);
    const wall = bag(f).solids;
    expect(wall.length).toBeGreaterThan(0);
    expect(wall.length).toBeLessThanOrEqual(f.kit.caltrop.count);
    const own = cutoffOwn(f.fight);
    for (const disc of wall) {
      expect(disc.r).toBe(f.kit.caltrop.radiusL);
      expect(disc.from).toBe(own.from);
      expect(disc.until).toBe(own.until);
      expect(disc.until - disc.from).toBe(f.ctx.ticks(n(f, 'hart.bramble.life_s')));
      // No disc under the knight.
      expect(Math.hypot(disc.x - f.state.rider.pos.x, disc.y - f.state.rider.pos.y)).toBeGreaterThanOrEqual(disc.r + n(f, 'rider_body_radius_L'));
    }
    // Rim to rim: a wall with no way between its discs.
    for (let k = 1; k < wall.length; k++) expect(Math.hypot(wall[k]!.x - wall[k - 1]!.x, wall[k]!.y - wall[k - 1]!.y)).toBeCloseTo(wall[k]!.r + wall[k - 1]!.r, 9);
    // The tell is the kit's own, the first loop's extension in it.
    expect(own.from - f.state.clock.tick).toBeLessThanOrEqual(f.ctx.ticks(f.kit.caltrop.tellS + n(f, 'boss_first_loop_extra_tell_s')));
    expect(own.from).toBeGreaterThan(f.state.clock.tick);
  });

  it('the hinge, hit from the inside flank while the wall is live, drops it open for hart.cutoff.open_s, once a link, and spills no coin of its own', () => {
    const f = atLink();
    const own = cutoffOwn(f.fight);
    until(f, () => {
      ridesInside(f);
      return f.state.clock.tick >= own.from;
    }, 'the wall is live');
expect(bag(f).phase).toBe('rest');
    expect(f.state.clock.tick).toBeLessThan(own.until);
    const spilt = bag(f).spilt;
    const head = bag(f).head;
    const ring = f.fight.ring!;
    const flank = [QUARTER, -QUARTER]
      .map((turn) => at(f.body.pos, head + turn, n(f, 'hart.cutoff.range_L') / 2))
      .sort((a, b) => Math.hypot(a.x - ring.x, a.y - ring.y) - Math.hypot(b.x - ring.x, b.y - ring.y))[0]!;
    rideTo(f, flank);
    f.role.hit!(f.state, f.ctx, f.fight, f.body, f.body.maxHp / f.body.maxHp);
    expect(own.hinge).toBe(true);
    // In its rest after R1's tell no attack is under way: the opening starts with the hit.
    expect(f.fight.open).toBe(true);
    const hitAt = f.state.clock.tick;
    until(f, () => !f.fight.open, 'the opening ends');
    expect(f.state.clock.tick - hitAt).toBe(f.ctx.ticks(n(f, 'hart.cutoff.open_s')));
    // Once a link: a second hit on the same flank while the wall is still live earns nothing.
    expect(f.state.clock.tick).toBeLessThan(own.until);
    rideTo(f, flank);
    f.role.hit!(f.state, f.ctx, f.fight, f.body, f.body.maxHp / f.body.maxHp);
    expect(f.fight.open).toBe(false);
    expect(bag(f).spilt).toBe(spilt);
  });

  it('a rider who rides its trail gets the plain R1: the damage marks, no wall', () => {
    const f: F = roleFixture((frame) => runner(frame, [brambleCutoff()]), 'Runner', false, LAND);
    f.answer = () => true;
    const trail: Vec[] = [];
    until(f, () => {
      trail.push({ ...f.body.pos });
      rideTo(f, trail[Math.max(0, trail.length - f.ctx.ticks(f.kit.caltrop.tellS))]!);
      return bag(f).attack === 'caltrop';
    }, 'R1');
    expect(bag(f).solids).toHaveLength(0);
    expect(standing(f).length).toBeGreaterThan(0);
    for (const h of standing(f)) expect(h.class).toBe(f.kit.caltrop.class);
  });

  it('in another land the same Runner links no wall', () => {
    const sign = brambleCutoff();
    const f: F = roleFixture((frame) => runner(frame, [sign]), 'Runner');
    f.answer = () => true;
    expect(f.state.meta.level.land).not.toBe(sign.land);
    until(f, () => {
      ridesInside(f);
      return bag(f).attack === 'caltrop';
    }, 'R1');
    expect(bag(f).solids).toHaveLength(0);
  });
});

describe('the role with no signature handed in is unchanged', () => {
  it('the Runner with no signature links no wall: the same ride gets R1\'s damage marks', () => {
    const f: F = roleFixture(runner, 'Runner');
    f.answer = () => true;
    until(f, () => {
      const ring = f.fight.ring!;
      rideTo(f, { x: (f.body.pos.x + ring.x) / 2, y: (f.body.pos.y + ring.y) / 2 });
      return runnerOwn(f.fight).attack === 'caltrop';
    }, 'R1');
    expect(runnerOwn(f.fight).solids).toHaveLength(0);
    expect(standing(f).length).toBeGreaterThan(0);
  });
});

describe('Bramble Cutoff, its moment said (src/sim/boss/beats.ts, rule 3 of the seam)', () => {
  /** The moment the data keys to the Hart whose cue the plan words so (game-plan/sound/cues.tsv), and the ticks it was said on. */
  const cue = (h: Hart, words: RegExp) => momentOf(h.f as unknown as BossFixture, words);
  const saidAt = (h: Hart, moment: string) => moments(h.f as unknown as BossFixture, moment).map((m) => m.tick);

  it('the hinge earned: said on the tick of the hit that earns it, once a link, and again at the next link\'s hinge', () => {
    const h = linked();
    const earned = cue(h, /hits the exposed hinge/);
    expect(saidAt(h, earned)).toEqual([]);
    expect(h.hit()).not.toBeNull();
    const first = h.f.state.clock.tick;
    expect(saidAt(h, earned)).toEqual([first]);
    expect(h.hit()).toBeNull();
    expect(saidAt(h, earned)).toEqual([first]);
    const flank = { ...h.f.state.rider.pos };
    rideTo(h.f, { x: h.ring.x, y: h.ring.y });
    expect(h.spill()).not.toBeNull();
    h.live();
    rideTo(h.f, flank);
    expect(h.hit()).not.toBeNull();
    expect(saidAt(h, earned)).toEqual([first, h.f.state.clock.tick]);
  });

  it('a hit that earns nothing says nothing: from its outside flank, and with no link', () => {
    const h = linked();
    const earned = cue(h, /hits the exposed hinge/);
    rideTo(h.f, h.beside(-h.inward(), n(h.f, 'hart.cutoff.range_L') / 2));
    expect(h.hit()).toBeNull();
    expect(saidAt(h, earned)).toEqual([]);
    const bare = hart();
    rideTo(bare.f, bare.beside(bare.inward(), n(bare.f, 'hart.cutoff.range_L') / 2));
    expect(bare.hit()).toBeNull();
    expect(saidAt(bare, earned)).toEqual([]);
  });
});
