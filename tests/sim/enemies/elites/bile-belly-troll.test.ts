// Bile-Belly Troll (game-plan/ENEMIES-elites.md l.164): one test a card. It reads, it lays its tell, it hurts where
// the plan says, it ends. The bed and the proof are ./bed.ts; every place below is made of the card's own
// numbers, read by their keys.
import { describe, expect, it, vi } from 'vitest';
import { addHazard, isDangerMarkKind, neutralMarkStrays } from '../../../../src/sim/contract/index';
import type { Hazard, Vec } from '../../../../src/sim/contract/index';
import { eliteClass, eliteNumber, elites } from '../../../../src/sim/enemies/elites/index';
import { restSite } from '../../../../src/sim/enemies/landrule';
import { half, loopBound, makeEliteBed, NEVER, prove, runOut, start, stepWhile } from './bed';
import type { EliteBed } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

describe('Bile-Belly Troll (ENEMIES-elites.md l.164)', () => {
  it('Acid Stampede: a lane, then the body travels it', () => {
    prove({
      heading: 'Acid Stampede, Bile-Belly Troll',
      rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }),
      marks: () => 1,
      hits: (n) => [{ x: half(n('reach_L')), y: 0 }],
      misses: (n) => [{ x: half(n('reach_L')), y: n('reach_L') }],
      after: (bed, seen, n) => {
        expect(seen.laid[0]!.form).toBe('rush');
        // The body went the lane's length along the locked bearing.
        expect(bed.e.pos.x).toBeCloseTo(n('reach_L'));
        expect(bed.e.pos.y).toBeCloseTo(0);
      },
    });
  });
  it('Belly Belch: a disk round his feet', () => {
    prove({
      heading: 'Belly Belch, Bile-Belly Troll',
      rider: (n) => ({ x: half(n('near_L')), y: 0 }),
      marks: () => 1,
      hits: (n) => [{ x: half(n('reach_L')), y: 0 }, { x: -half(n('reach_L')), y: 0 }],
      misses: (n) => [{ x: n('reach_L') + n('reach_L'), y: 0 }],
      after: (bed, seen, n) => {
        expect(seen.laid[0]!.form).toBe('disk');
        void bed; void n;
      },
    });
  });
  it('Belly Belch hurts on its impact step alone: who comes into the disk after it is not hurt (l.188)', () => {
    const heading = 'Belly Belch, Bile-Belly Troll';
    const n = (key: string): number => eliteNumber(heading, key);
    const bed = makeEliteBed('Bile-Belly Troll');
    bed.rider(half(n('near_L')), 0);
    const spot = { x: half(n('reach_L')), y: 0 };
    const lit: number[] = [];
    const seen = runOut(bed, start(bed, heading), () => { if (bed.touched(spot)) lit.push(bed.state.clock.tick); });
    expect(lit).toEqual([seen.laid[0]!.liveAt]);
    // The body stands out the whole strike all the same.
    expect(seen.stages['strike']).toBe(bed.ctx.ticks(n('strike_s')));
    expect(seen.stages['strike']).toBeGreaterThan(lit.length);
  });
});

// The Troll Bile Pools of Acid Stampede's wake (l.177). Every place and time is the card's own number.
describe('Bile-Belly Troll: the Troll Bile Pools (ENEMIES-elites.md l.177)', () => {
  const heading = 'Acid Stampede, Bile-Belly Troll';
  const n = (key: string): number => eliteNumber(heading, key);
  const pools = (bed: EliteBed): Hazard[] => bed.hazards().filter((h) => h.own['form'] === 'pool');
  /** A bed on a level of the land, the rider in the card's range ahead of the Troll. */
  const bedAt = (level: number, takes = false): EliteBed => {
    const bed = makeEliteBed('Bile-Belly Troll', takes);
    bed.state.meta.level = { ...bed.state.meta.level, level };
    bed.rider(half(n('rangeFrom_L') + n('range_L')), 0);
    return bed;
  };
  /** Play the card once; every pool it left, as first seen, with the tick it was seen on. */
  const play = (bed: EliteBed, each?: () => void, begun?: () => void): { h: Hazard; at: number; shape: Hazard['shape'] }[] => {
    const seen: { h: Hazard; at: number; shape: Hazard['shape'] }[] = [];
    const at = start(bed, heading);
    begun?.();
    bed.bag().cds = bed.bag().cds.map(() => NEVER);
    runOut(bed, at, () => {
      for (const h of pools(bed)) if (!seen.some((s) => s.h.id === h.id)) seen.push({ h, at: bed.state.clock.tick, shape: { ...h.shape } });
      each?.();
    });
    return seen;
  };
  /** The places of the plan's rule, made here from the card's numbers alone: the trail spots, then the stop. */
  const trail = (): Vec[] => {
    const out: Vec[] = [];
    for (let d = n('poolTrailSpot_L'); d < n('reach_L'); d += n('poolTrailSpot_L')) out.push({ x: d, y: 0 });
    return out;
  };
  const stop = (): Vec => ({ x: n('reach_L'), y: 0 });
  const early = (): number => n('poolCapLaterFromLevel') - 1;

  it('below the level the cap grows at: the pools of the cap, the stop first', () => {
    const bed = bedAt(early());
    const seen = play(bed);
    expect(seen.length).toBe(n('poolCap'));
    const first = seen[0]!;
    expect(first.shape.kind).toBe('circle');
    if (first.shape.kind !== 'circle') return;
    expect(first.shape.x).toBeCloseTo(stop().x);
    expect(first.shape.y).toBeCloseTo(stop().y);
    expect(first.shape.r).toBeCloseTo(half(n('poolDiameter_L')));
    // Its class is the card's second; it warns for its tell, then is live for its time; it stays, lands more
    // than once and says how (CONTRACT 3, H3), and names the tick its tell began (H6).
    expect(first.h.class).toBe(eliteClass(heading, 1));
    expect(first.h.raw).toBe(bed.host.raw(first.h.class));
    expect(first.h.liveAt - first.at).toBe(bed.ctx.ticks(n('poolTell_s')));
    expect(first.h.endAt - first.h.liveAt).toBe(bed.ctx.ticks(n('poolLive_s')));
    expect(first.h.once).toBe(false);
    expect(first.h.again).toBe('overlap');
    expect(first.h.tellAt).toBe(first.at);
    expect(first.h.own['stays']).toBe(true);
    expect(first.h.effect).toBeUndefined();
    // The word of its footprint, written by its maker (the contract's types.ts, DANGER_MARK_KINDS: "'patch':
    // lingering ground, printed as a disc"; the lead's ruling of Dec 5, 2026, 7:52 AM MT: the Troll Bile Pools
    // are patches): a copy of its own circle, from the tick its tell began.
    expect(first.h.mark).toEqual({ kind: 'patch', shape: first.shape, from: first.at });
    expect(first.h.mark?.shape, 'a copy, not the shape that hurts').not.toBe(first.h.shape);
    expect([isDangerMarkKind('patch'), neutralMarkStrays(first.h)]).toEqual([true, false]);
  });

  it('it is laid as the strike ends, hurts nothing in its tell and whoever stands in it while it is live', () => {
    const bed = bedAt(early());
    const lit: number[] = [];
    const strikeEnd: number[] = [];
    const seen = play(bed, () => {
      if (bed.keys().st === 'strike') strikeEnd[0] = bed.state.clock.tick;
      if (pools(bed).some((h) => h.phase === 'live') && bed.touched(stop())) lit.push(bed.state.clock.tick);
    });
    const pool = seen[0]!;
    expect(pool.at).toBe(strikeEnd[0]! + 1);
    expect(lit[0]).toBe(pool.h.liveAt);
    expect(lit.length).toBe(bed.ctx.ticks(n('poolLive_s')));
    // Outside its ring nothing is touched.
    const off = { x: stop().x, y: n('poolDiameter_L') + n('poolDiameter_L') };
    const other = bedAt(early());
    let touched = false;
    play(other, () => { if (pools(other).length > 0 && other.touched(off)) touched = true; });
    expect(touched).toBe(false);
  });

  it('from that level on: the trail spots in the wake\'s order, then the stop, no two overlapping, under the greater cap', () => {
    const bed = bedAt(n('poolCapLaterFromLevel'));
    const seen = play(bed);
    const want: Vec[] = [];
    for (const p of [...trail(), stop()]) {
      if (want.length >= n('poolCapLater')) break;
      if (want.every((q) => Math.hypot(q.x - p.x, q.y - p.y) >= n('poolDiameter_L'))) want.push(p);
    }
    expect(want.length).toBeGreaterThan(n('poolCap'));
    expect(seen.length).toBe(want.length);
    seen.forEach((s, i) => {
      if (s.shape.kind !== 'circle') throw new Error('a pool is a circle');
      expect(s.shape.x).toBeCloseTo(want[i]!.x);
      expect(s.shape.y).toBeCloseTo(want[i]!.y);
      // Each pool of the wake prints its own disc under the word 'patch'.
      expect(s.h.mark).toEqual({ kind: 'patch', shape: s.shape, from: s.at });
      // PICK (ENEMIES-elites.md l.177, "each legal pool locks a ... Landing ring", "Graze once per rider
      // overlap"; the contract's "the patches of one cast share Hazard.group"): the pools of one wake name NO
      // group. Hazard.group is the word of one shared hit (H2), and the rider keeps a staying hazard's overlap
      // by its group: under one number a rider who walks from one pool of the wake into the next would be
      // grazed once for the two. Each pool is its own tell and its own Graze. To undo: one number a wake.
      expect(s.h.group).toBeUndefined();
    });
  });

  it('a rush cut at a wall leaves its pools along the way it went', () => {
    const bed = bedAt(early());
    // The wall rises once the lane is locked.
    const wall = half(n('reach_L'));
    const seen = play(bed, undefined, () => { bed.wall = wall; });
    expect(seen.length).toBe(n('poolCap'));
    if (seen[0]!.shape.kind !== 'circle') throw new Error('a pool is a circle');
    expect(seen[0]!.shape.x).toBeCloseTo(wall);
    expect(seen[0]!.shape.x).toBeLessThan(stop().x);
  });

  it('a stop on a solid holds none: the next spot of the wake takes the pool', () => {
    const bed = bedAt(early());
    // The field's answer for a place that is not free: another place. The fixture's modules are shared by
    // every bed of the file, so the answer is taken off again.
    const field = bed.ctx.modules.field as { freePlace?: (s: unknown, c: unknown, p: Vec, r: number) => Vec };
    const was = field.freePlace;
    field.freePlace = (_s, _c, p) => (Math.abs(p.x - stop().x) < half(n('poolDiameter_L')) ? { x: p.x, y: p.y + n('poolDiameter_L') } : p);
    try {
      const seen = play(bed);
      const next = trail()[0]!;
      expect(seen.length).toBe(n('poolCap'));
      if (seen[0]!.shape.kind !== 'circle') throw new Error('a pool is a circle');
      expect(seen[0]!.shape.x).toBeCloseTo(next.x);
    } finally {
      if (was) field.freePlace = was;
      else delete field.freePlace;
    }
  });

  it('a stop on a thing of the land that is pending or live holds none (ENEMIES-behaviours.md l.519)', () => {
    const bed = bedAt(early());
    // Another body's thing that stays, as the module's hands mark one (own.stays), warned over the stop.
    addHazard(bed.state, {
      ownerId: NEVER, owner: 'enemies', attack: 'another', class: eliteClass(heading, 1)!, phase: 'tell',
      shape: { kind: 'circle', x: stop().x, y: stop().y, r: half(n('poolDiameter_L')) }, liveAt: NEVER, endAt: NEVER, once: false, own: { stays: true },
    });
    const seen = play(bed);
    expect(seen.length).toBe(n('poolCap'));
    if (seen[0]!.shape.kind !== 'circle') throw new Error('a pool is a circle');
    expect(seen[0]!.shape.x).toBeCloseTo(trail()[0]!.x);
  });

  it('it stays when its Troll leaves, and his freeze does not hold it', () => {
    const bed = bedAt(early());
    const at = start(bed, heading);
    bed.bag().cds = bed.bag().cds.map(() => NEVER);
    void at;
    stepWhile(bed, () => pools(bed).length === 0, () => bed.step(), 'a pool of his laid');
    const pool = pools(bed)[0]!;
    const liveAt = pool.liveAt;
    bed.e.stunUntil = bed.state.clock.tick + bed.ctx.ticks(n('poolTell_s'));
    bed.step(bed.ctx.ticks(n('poolTell_s')));
    expect(pool.liveAt).toBe(liveAt);
    expect(pool.phase).toBe('live');
    elites.leave(bed.state, bed.ctx, bed.e);
    expect(pool.phase).toBe('live');
  });

  /**
   * A second Stampede from the same place whose strike ends `after` ticks after the first pool's end: where
   * the pools it leaves lie.
   */
  const second = (after: number, level: number): Vec[] => {
    const bed = bedAt(level);
    const at = start(bed, heading);
    bed.bag().cds = bed.bag().cds.map(() => NEVER);
    stepWhile(bed, () => pools(bed).length === 0, () => bed.step(), 'a pool of his laid');
    const first = pools(bed).map((h) => h.id);
    const end = Math.max(...pools(bed).map((h) => h.endAt));
    const begin = end + after - bed.ctx.ticks(n('tell_s')) - bed.ctx.ticks(n('strike_s'));
    expect(begin).toBeGreaterThan(bed.state.clock.tick);
    while (bed.state.clock.tick < begin - 1) bed.step();
    expect(bed.bag().card).toBe(-1);
    bed.e.pos = { x: 0, y: 0 };
    bed.bag().cds[at] = 0;
    const laid = new Map<number, Vec>();
    bed.step();
    expect(bed.bag().card).toBe(at);
    bed.bag().cds = bed.bag().cds.map(() => NEVER);
    runOut(bed, at, () => { for (const h of pools(bed)) if (!first.includes(h.id) && h.shape.kind === 'circle') laid.set(h.id, { x: h.shape.x, y: h.shape.y }); });
    return [...laid.values()];
  };

  it('a site rests poolSiteRest_s after its pool ended before it holds another (LandRule.SiteRest)', () => {
    const rest = makeEliteBed('Bile-Belly Troll').ctx.ticks(n('poolSiteRest_s'));
    // While the stop rests the pool goes to the first spot of the wake that is free of it; once it has
    // rested, to the stop again.
    const free = trail().find((p) => stop().x - p.x >= n('poolDiameter_L'))!;
    for (const after of [1, rest - 1]) {
      const laid = second(after, early());
      expect(laid.length, `${after} ticks after its end`).toBe(n('poolCap'));
      expect(laid[0]!.x, `${after} ticks after its end`).toBeCloseTo(free.x);
    }
    const laid = second(rest, early());
    expect(laid.length).toBe(n('poolCap'));
    expect(laid[0]!.x).toBeCloseTo(stop().x);
  });

  // l.177: each pool is laid "obeying `LandRule.SiteRest` 1.50 s, no overlap"; ENEMIES-behaviours.md l.523:
  // "any intersection of shapes counts as the same site". The rest here is the module's own mark of a land
  // rule's site (../landrule.ts, restSite), as a regular's or an elite's rule leaves it.
  it('a rule\'s site at rest that meets the stop\'s footprint beside its centre holds no pool there: the first spot of the wake clear of it takes the pool; the rest over, the stop takes it', () => {
    const r = half(n('poolDiameter_L'));
    const rule = makeEliteBed('Alpha Dire Wolf').cards.find((c) => c.patch?.rule)!.patch!.of;
    // A site of the pool's own size beside the stop, across the lane: its centre outside the pool's ring, the two footprints meeting.
    const site: Hazard['shape'] = { kind: 'circle', x: stop().x, y: r + half(r), r };
    const off = (p: Vec): number => Math.hypot(p.x - site.x, p.y - site.y);
    expect(off(stop())).toBeGreaterThan(r);
    expect(off(stop())).toBeLessThan(r + r);
    const free = trail().find((p) => off(p) > r + r)!;
    const laid = (over: boolean): Vec[] => {
      const bed = bedAt(early());
      const tick = bed.state.clock.tick;
      const span = bed.ctx.ticks(n('tell_s')) + bed.ctx.ticks(n('strike_s')) + bed.ctx.ticks(n('poolTell_s')) + bed.ctx.ticks(n('poolLive_s'));
      const mark = restSite(bed.state, bed.ctx, { id: NEVER }, rule, undefined, site, tick + span, NEVER);
      expect(mark.own['rest']).toBe(true);
      if (over) { mark.liveAt = tick; mark.endAt = tick; }
      return play(bed).map((s) => { if (s.shape.kind !== 'circle') throw new Error('a pool is a circle'); return { x: s.shape.x, y: s.shape.y }; });
    };
    const resting = laid(false);
    expect(resting.length).toBe(n('poolCap'));
    expect(resting[0]!.x).toBeCloseTo(free.x);
    expect(resting[0]!.x).toBeLessThan(stop().x);
    const rested = laid(true);
    expect(rested.length).toBe(n('poolCap'));
    expect(rested[0]!.x).toBeCloseTo(stop().x);
  });

  it('the cap counts the pools that are pending or live: a Stampede that ends while one is live elsewhere leaves none', () => {
    const bed = bedAt(early());
    const at = start(bed, heading);
    bed.bag().cds = bed.bag().cds.map(() => NEVER);
    stepWhile(bed, () => pools(bed).length === 0, () => bed.step(), 'a pool of his laid');
    const first = pools(bed)[0]!;
    // The next cast as soon as the first is over, from where he stands, on along the lane: its stop is a
    // lane's length past the first pool.
    stepWhile(bed, () => bed.bag().card >= 0, () => bed.step(), 'his card over');
    const from = bed.e.pos.x;
    bed.rider(from + half(n('rangeFrom_L') + n('range_L')), 0);
    bed.bag().cds[at] = 0;
    bed.step();
    expect(bed.bag().card).toBe(at);
    bed.bag().cds = bed.bag().cds.map(() => NEVER);
    let most = 0;
    let stillLive = false;
    const turn = loopBound(bed, 'his second Stampede over');
    while (bed.bag().st === 'tell' || bed.bag().st === 'strike') {
      turn();
      bed.step();
      most = Math.max(most, pools(bed).length);
    }
    stillLive = first.phase === 'live';
    expect(stillLive).toBe(true);
    expect(bed.e.pos.x).toBeGreaterThan(from + n('poolDiameter_L'));
    expect(most).toBe(n('poolCap'));
  });

  it('the rider who rides into a live pool takes the card\'s second class', () => {
    const bed = bedAt(early(), true);
    const at = start(bed, heading);
    bed.bag().cds = bed.bag().cds.map(() => NEVER);
    // He leaves the lane at once, so the rush passes him by.
    bed.rider(0, -(n('reach_L') + n('reach_L')));
    runOut(bed, at, () => {
      const pool = pools(bed)[0];
      if (pool && pool.phase === 'live' && pool.shape.kind === 'circle') bed.rider(pool.shape.x, pool.shape.y);
    });
    expect(bed.hits.length).toBeGreaterThan(0);
    expect(bed.hits[0]).toMatchObject({ class: eliteClass(heading, 1), attack: heading.slice(0, heading.indexOf(',')) });
  });
});
