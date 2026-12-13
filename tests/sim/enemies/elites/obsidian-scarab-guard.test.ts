// Obsidian Scarab-Guard (game-plan/ENEMIES-elites.md l.230): one test a card. It reads, it lays its tell, it hurts where
// the plan says, it ends. The bed and the proof are ./bed.ts; every place below is made of the card's own
// numbers, read by their keys.
import { describe, expect, it, vi } from 'vitest';
import { addHazard, isNeutralMarkKind, neutralMarkStrays } from '../../../../src/sim/contract/index';
import type { BarrierAsk, Hazard, Vec } from '../../../../src/sim/contract/index';
import { eliteClass, eliteNumber, elites } from '../../../../src/sim/enemies/elites/index';
import { restSite, ruleCap, ruleInPlay } from '../../../../src/sim/enemies/landrule';
import { NEUTRAL_CLASS } from '../../../../src/sim/enemies/reads';
import { RIDGE, RIDGE_RULE } from '../../../../src/sim/enemies/ridges';
import { half, makeEliteBed, NEVER, prove, runOut, start, stepWhile } from './bed';
import type { EliteBed } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** A ridge of the rule's, standing, as ../ridges.ts lays it (its `ended`): a disc at `x` on the bed's line. */
const ruleRidge = (bed: EliteBed, x: number, r: number): Hazard => addHazard(bed.state, {
  ownerId: NEVER, owner: 'enemies', attack: RIDGE_RULE, class: NEUTRAL_CLASS, phase: 'live', shape: { kind: 'circle', x, y: 0, r },
  liveAt: bed.state.clock.tick, endAt: NEVER, once: false, raw: 0, effect: 'solid', tellAt: bed.state.clock.tick,
  own: { hand: RIDGE, rule: RIDGE_RULE, stays: true },
});

describe('Obsidian Scarab-Guard (ENEMIES-elites.md l.230)', () => {
  it('Obsidian Lance-Charge: a lane, then the body travels it', () => {
    prove({
      heading: 'Obsidian Lance-Charge, Obsidian Scarab-Guard',
      rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }),
      marks: () => 1,
      hits: (n) => [{ x: half(n('reach_L')), y: 0 }],
      misses: (n) => [{ x: half(n('reach_L')), y: n('reach_L') }],
      after: (bed, seen, n) => {
        expect(seen.laid[0]!.form).toBe('rush');
        // The body went the lane's length along the locked bearing.
        expect(bed.e.pos.x).toBeCloseTo(n('reach_L'));
        expect(bed.e.pos.y).toBeCloseTo(0);
        // The guard stays up through the charge's recovery (l.244).
        expect(bed.bag().guard).toBe('up');
      },
    });
  });
  it('Horn-Toss Fissure: a strip straight ahead; the feet stay', () => {
    prove({
      heading: 'Horn-Toss Fissure, Obsidian Scarab-Guard',
      rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }),
      marks: () => 1,
      hits: (n) => [{ x: half(n('reach_L')), y: 0 }],
      misses: (n) => [{ x: half(n('reach_L')), y: n('reach_L') }, { x: -half(n('reach_L')), y: 0 }],
      after: (bed, seen, n) => {
        expect(seen.laid[0]!.form).toBe('strip');
        expect(bed.e.pos).toEqual({ x: 0, y: 0 });
        void n;
      },
    });
  });
});

// The Sand Ridge of both cards (l.243, l.254; ENEMIES-behaviours.md l.560 to l.566). Every place and time is
// the card's own number or a setting read by its name.
describe('Obsidian Scarab-Guard: the Sand Ridge (ENEMIES-elites.md l.243, l.254)', () => {
  const lance = 'Obsidian Lance-Charge, Obsidian Scarab-Guard';
  const toss = 'Horn-Toss Fissure, Obsidian Scarab-Guard';
  const num = (heading: string) => (key: string): number => eliteNumber(heading, key);
  const brackets = (bed: EliteBed): Hazard[] => bed.state.hazards.filter((h) => h.own['form'] === 'ridge');
  type Field = { freePlace?: (s: unknown, c: unknown, p: Vec, r: number) => Vec; raise?: (s: unknown, c: unknown, ask: BarrierAsk) => number };
  interface Ride { seen: { h: Hazard; at: number; shape: Hazard['shape'] }[]; asks: { ask: BarrierAsk; at: number }[]; strikeEnd: number }

  /** A bed, the rider in the card's range ahead; he rides off the line once the card is locked. */
  const bedFor = (heading: string): EliteBed => {
    const n = num(heading);
    const bed = makeEliteBed('Obsidian Scarab-Guard');
    bed.rider(half(n('rangeFrom_L') + n('range_L')), 0);
    return bed;
  };
  /**
   * Play the card once on a field whose raise is listened to and step on until every bracket is over.
   * `raise: 'none'` takes the field's raise away (a field that has not built it); `raise: 'stub'` leaves the
   * contract's own stub in place, which lays the barrier in state.field.barriers. The fixture's modules are
   * shared by every bed of the file, so what is set on the field is put back.
   * A ridge that packs lies live under its crest for the solid's time (contract 3B): the ride goes on to its
   * end, but for `early`, which stops at the tell's end with the mark still on the ground. A mark that lay
   * before the ride began is not this ride's.
   */
  const ride = (bed: EliteBed, heading: string, o: { begun?: () => void; each?: () => void; freePlace?: (p: Vec, r: number) => Vec; raise?: 'none' | 'stub'; early?: true } = {}): Ride => {
    const n = num(heading);
    const out: Ride = { seen: [], asks: [], strikeEnd: -1 };
    const before = new Set(brackets(bed).map((h) => h.id));
    const field = bed.ctx.modules.field as Field;
    const was = { freePlace: field.freePlace, raise: field.raise };
    if (o.freePlace) field.freePlace = (_s, _c, p, r) => o.freePlace!(p, r);
    if (o.raise === 'none') delete field.raise;
    else if (o.raise !== 'stub') field.raise = (_s, _c, ask) => out.asks.push({ ask, at: bed.state.clock.tick });
    try {
      const at = start(bed, heading);
      bed.rider(0, -(n('reach_L') + n('reach_L') + n('reach_L')));
      o.begun?.();
      bed.bag().cds = bed.bag().cds.map(() => NEVER);
      const each = (): void => {
        if (bed.keys().st === 'strike') out.strikeEnd = bed.state.clock.tick;
        for (const h of brackets(bed)) if (!before.has(h.id) && !out.seen.some((s) => s.h.id === h.id)) out.seen.push({ h, at: bed.state.clock.tick, shape: { ...h.shape } });
        o.each?.();
      };
      if (o.early) {
        stepWhile(bed, () => bed.bag().card >= 0, () => bed.step(1, each), 'his card over');
        for (let i = bed.ctx.ticks(n('ridgeTell_s')); i > 0 && brackets(bed).some((h) => h.phase === 'tell'); i--) bed.step(1, each);
      } else {
        runOut(bed, at, each);
        expect(brackets(bed).length).toBe(0);
      }
    } finally {
      for (const key of ['freePlace', 'raise'] as const) {
        if (was[key]) Object.assign(field, { [key]: was[key] });
        else delete field[key];
      }
    }
    return out;
  };
  /** The ridge of the plan's rule, made here from the card's numbers alone: its middle and its two tips. */
  const want = (heading: string): { mid: Vec; r: number; tips: [Vec, Vec] } => {
    const n = num(heading);
    // The Lance-Charge anchors at the stopped feet, a lane's length on; the Fissure at the far tip of its strip.
    const r = half(n('ridgeDeep_L'));
    const x = n('reach_L') + n('ridgeAhead_L') + r;
    const reach = half(n('ridgeLong_L')) - r;
    return { mid: { x, y: 0 }, r, tips: [{ x, y: -reach }, { x, y: reach }] };
  };

  for (const heading of [lance, toss]) {
    const name = heading.slice(0, heading.indexOf(','));
    const n = num(heading);

    it(`${name}: a neutral bracket across the bearing as the strike ends, where the card's numbers put it`, () => {
      const bed = bedFor(heading);
      const out = ride(bed, heading);
      expect(out.seen.length).toBe(1);
      const b = out.seen[0]!;
      expect(b.at).toBe(out.strikeEnd + 1);
      if (b.shape.kind !== 'capsule') throw new Error('a ridge is a capsule');
      const w = want(heading);
      const ends = [{ x: b.shape.x0, y: b.shape.y0 }, { x: b.shape.x1, y: b.shape.y1 }].sort((p, q) => p.y - q.y);
      ends.forEach((p, i) => {
        expect(p.x).toBeCloseTo(w.tips[i]!.x);
        expect(p.y).toBeCloseTo(w.tips[i]!.y);
      });
      expect(b.shape.r).toBeCloseTo(w.r);
      // Its whole length and depth are the plan's; its near face is the card's distance past the anchor.
      expect(Math.hypot(b.shape.x1 - b.shape.x0, b.shape.y1 - b.shape.y0) + b.shape.r + b.shape.r).toBeCloseTo(n('ridgeLong_L'));
      expect(b.shape.x0 - b.shape.r - n('reach_L')).toBeCloseTo(n('ridgeAhead_L'));
      // It warns for its tell, never hurts (CONTRACT 3, H4), names the tick its tell began (H6) and stays after its body.
      // It is the contract's solid to be (3B): live from its tell's end for the solid's time (./ridge-crest.test.ts).
      expect(b.h.liveAt - b.at).toBe(bed.ctx.ticks(n('ridgeTell_s')));
      expect(b.h.endAt - b.h.liveAt).toBe(bed.ctx.ticks(n('ridgeSolid_s')));
      expect(b.h.effect).toBe('solid');
      expect(b.h.raw).toBe(0);
      expect(b.h.tellAt).toBe(b.at);
      expect(b.h.own['harm']).toBe(false);
      expect(b.h.own['stays']).toBe(true);
    });

    it(`${name}: the ridge's hazard prints the contract's neutral word 'bracket' from its tell's first tick to its crest's last (ENEMIES-behaviours.md l.562)`, () => {
      // "0.70 s neutral broken tan bracket bounds a 1.50 L ridge across the locked bearing" (l.562); the contract's
      // word for it (types.ts, NEUTRAL_MARK_KINDS: "'bracket': a neutral broken bracket that bounds ground"),
      // written by the hazard's maker (the lead's ruling of Dec 5, 2026, 7:52 AM MT). The shape that is drawn is
      // the ridge's own footprint, a copy of it; `from` is the tick its tell began.
      const bed = bedFor(heading);
      const marks: { phase: Hazard['phase']; mark: Hazard['mark']; shape: Hazard['shape']; same: boolean; strays: boolean }[] = [];
      const out = ride(bed, heading, { each: () => { for (const h of brackets(bed)) marks.push({ phase: h.phase, mark: h.mark && { ...h.mark }, shape: { ...h.shape }, same: h.mark?.shape === h.shape, strays: neutralMarkStrays(h) }); } });
      expect(out.seen.length).toBe(1);
      const b = out.seen[0]!;
      expect(marks.some((m) => m.phase === 'tell')).toBe(true);
      expect(marks.some((m) => m.phase === 'live')).toBe(true);
      for (const m of marks) {
        expect(m.mark).toEqual({ kind: 'bracket', shape: m.shape, from: b.at });
        expect(m.same).toBe(false);
        expect(m.strays).toBe(false);
      }
      expect(isNeutralMarkKind('bracket')).toBe(true);
    });

    it(`${name}: at the tell's end the field is asked for the solid, for the card's time, and it stops shots`, () => {
      const bed = bedFor(heading);
      let touched = false;
      const out = ride(bed, heading, { each: () => { if (brackets(bed).length > 0 && bed.touched(want(heading).mid)) touched = true; } });
      expect(touched).toBe(false);
      expect(out.asks.length).toBe(1);
      const { ask, at } = out.asks[0]!;
      const w = want(heading);
      expect(at).toBe(out.seen[0]!.h.liveAt);
      expect(ask.until - at).toBe(bed.ctx.ticks(n('ridgeSolid_s')));
      expect(ask.owner).toBe('enemies');
      expect(ask.ownerId).toBe(bed.e.id);
      expect(ask.stopsShots).toBe(true);
      expect(ask.passUntilClear).toBeUndefined();
      if (ask.shape.kind !== 'capsule') throw new Error('a ridge is a capsule');
      expect(ask.shape.x).toBeCloseTo(w.mid.x);
      expect(ask.shape.y).toBeCloseTo(w.mid.y);
      expect(Math.abs(ask.shape.hx)).toBeCloseTo(0);
      expect(Math.abs(ask.shape.hy)).toBeCloseTo(w.tips[1]!.y);
      expect(ask.shape.r).toBeCloseTo(w.r);
    });

    it(`${name}: a field that holds no raise is asked nothing and nothing breaks; the contract's stub lays the barrier`, () => {
      const bare = bedFor(heading);
      const none = ride(bare, heading, { raise: 'none' });
      expect(none.seen.length).toBe(1);
      expect(bare.state.field.barriers ?? []).toEqual([]);
      // The contract's own stub of the field (src/sim/contract/stubs.ts): the barrier stands in the state.
      const bed = bedFor(heading);
      const out = ride(bed, heading, { raise: 'stub' });
      const w = want(heading);
      const laid = bed.state.field.barriers ?? [];
      expect(laid.length).toBe(1);
      expect(laid[0]).toMatchObject({ class: 'barrier', owner: 'enemies', ownerId: bed.e.id, stopsShots: true });
      expect(laid[0]!.until - out.seen[0]!.h.liveAt).toBe(bed.ctx.ticks(n('ridgeSolid_s')));
      expect(laid[0]!.shape).toMatchObject({ kind: 'capsule', r: w.r });
      // And it was a ridge of the land for the cap while it stood (./ridge-crest.test.ts); with as many of the
      // rule's standing as the level's cap (../landrule ruleCap), the next is refused.
      expect(out.seen[0]!.h.own['rule']).toBe(RIDGE_RULE);
      for (let i = 0; i < ruleCap(bed.state, bed.ctx, 'LandRule.SandRidgesCap'); i++) ruleRidge(bed, -n('reach_L') * (i + 1), w.r);
      bed.rider(bed.e.pos.x + half(n('rangeFrom_L') + n('range_L')), 0);
      bed.bag().cds = bed.bag().cds.map(() => 0);
      expect(ride(bed, heading).seen.length).toBe(0);
    });

    it(`${name}: the rider or a ground body on it at the tell's end: it crumbles and no solid is asked (ENEMIES-behaviours.md l.564)`, () => {
      const w = want(heading);
      const onIt = bedFor(heading);
      const a = ride(onIt, heading, { each: () => { if (brackets(onIt).length > 0) onIt.rider(w.mid.x, w.mid.y); } });
      expect(a.seen.length).toBe(1);
      expect(a.asks.length).toBe(0);
      const under = bedFor(heading);
      let body = false;
      const b = ride(under, heading, { each: () => { if (brackets(under).length > 0 && !body) body = under.regular(w.tips[1]!.x, w.tips[1]!.y) !== null; } });
      expect(b.seen.length).toBe(1);
      expect(b.asks.length).toBe(0);
      // Beside it, clear of its footprint, the same two change nothing.
      const beside = bedFor(heading);
      const far = { x: w.mid.x, y: w.tips[1]!.y + n('ridgeLong_L') };
      let stood = false;
      const c = ride(beside, heading, { each: () => {
        if (brackets(beside).length === 0) return;
        beside.rider(far.x, far.y + n('ridgeLong_L'));
        if (!stood) stood = beside.regular(far.x, far.y) !== null;
      } });
      expect(c.asks.length).toBe(1);
    });

    it(`${name}: no ridge on a solid, under a mark, or past the land's cap of them`, () => {
      const w = want(heading);
      // A solid under one tip (the field's answer for a place that is not free: another place).
      const solid = bedFor(heading);
      const blocked = (p: Vec, r: number): Vec => (Math.hypot(p.x - w.tips[0]!.x, p.y - w.tips[0]!.y) < r + w.r ? { x: p.x, y: p.y - n('ridgeLong_L') } : p);
      expect(ride(solid, heading, { freePlace: blocked }).seen.length).toBe(0);
      // A mark of another body, pending over its middle: one that slows and never hurts, so that it is no damage
      // shape off a tip and the footprint's own rule is what refuses.
      const over = (bed: EliteBed, effect: 'slow' | 'none', phase: 'tell' | 'live'): void => {
        addHazard(bed.state, {
          ownerId: NEVER, owner: 'enemies', attack: 'another', class: eliteClass(heading)!, phase, effect,
          shape: { kind: 'circle', x: w.mid.x, y: w.mid.y, r: w.r }, liveAt: phase === 'live' ? bed.state.clock.tick : NEVER, endAt: NEVER, once: true, own: { harm: false },
          ...(effect === 'none' ? { mark: { kind: 'aura' as const, shape: { kind: 'circle' as const, x: w.mid.x, y: w.mid.y, r: w.r }, from: bed.state.clock.tick } } : {}),
        });
      };
      const marked = bedFor(heading);
      over(marked, 'slow', 'tell');
      expect(ride(marked, heading).seen.length).toBe(0);
      // A neutral mark takes no site from a ridge (the lead's ruling of Dec 5, 2026, 7:54 AM MT, its condition
      // (1): "a neutral aura must NOT take a free site from a ridge"; ENEMIES-behaviours.md l.562, "clear of
      // current marks and solids": a ring that hurts nobody, slows nobody and blocks nothing is no mark of that
      // line, as the regulars' ridge reads it, ../ridges.ts): under one in its tell, and under one that lies
      // live (a zone's ring), the ridge is laid where the card puts it.
      for (const phase of ['tell', 'live'] as const) {
        const neutral = bedFor(heading);
        over(neutral, 'none', phase);
        expect(ride(neutral, heading).seen.length).toBe(1);
      }
      // The cap (ENEMIES-elites.md l.26, one count with the regulars'; ./ridge-crest.test.ts): as many ridges of
      // the rule's as the level's cap (../landrule ruleCap), standing elsewhere; one less leaves room.
      const full = bedFor(heading);
      const cap = ruleCap(full.state, full.ctx, 'LandRule.SandRidgesCap');
      for (let i = 0; i < cap; i++) ruleRidge(full, -n('reach_L') * (i + 1), w.r);
      expect(ruleInPlay(full.state, RIDGE_RULE)).toBe(cap);
      expect(ride(full, heading).seen.length).toBe(0);
      const room = bedFor(heading);
      for (let i = 0; i < cap - 1; i++) ruleRidge(room, -n('reach_L') * (i + 1), w.r);
      expect(ride(room, heading).seen.length).toBe(1);
    });

    it(`${name}: one tip at least keeps the way out: a solid nearer than ridgeToSolid_L, a damage shape nearer than ridgeToDamage_L`, () => {
      const w = want(heading);
      // A solid that takes the ground just past a tip, by the field's answer; the ridge's own ground is free.
      const past = (tip: Vec, sign: number) => (p: Vec, r: number): boolean => {
        const gap = (p.y - tip.y) * sign - w.r;
        return Math.abs(p.x - tip.x) < r && gap + r > half(n('ridgeToSolid_L')) && gap - r < n('ridgeToSolid_L');
      };
      const moved = (p: Vec): Vec => ({ x: p.x + n('ridgeLong_L'), y: p.y });
      const low = past(w.tips[0]!, -1);
      const high = past(w.tips[1]!, 1);
      const one = bedFor(heading);
      expect(ride(one, heading, { freePlace: (p, r) => (low(p, r) ? moved(p) : p) }).seen.length).toBe(1);
      const both = bedFor(heading);
      expect(ride(both, heading, { freePlace: (p, r) => (low(p, r) || high(p, r) ? moved(p) : p) }).seen.length).toBe(0);
      // A damage shape that stands off a tip by less than ridgeToDamage_L and more than ridgeToSolid_L.
      const off = half(n('ridgeToSolid_L') + n('ridgeToDamage_L'));
      const harm = (bed: EliteBed, tip: Vec, sign: number): void => {
        addHazard(bed.state, {
          ownerId: NEVER, owner: 'enemies', attack: 'another', class: eliteClass(heading)!, phase: 'tell',
          shape: { kind: 'circle', x: tip.x, y: tip.y + sign * (w.r + off + w.r), r: w.r }, liveAt: NEVER, endAt: NEVER, once: true, own: {},
        });
      };
      const oneHarm = bedFor(heading);
      harm(oneHarm, w.tips[0]!, -1);
      expect(ride(oneHarm, heading).seen.length).toBe(1);
      const bothHarm = bedFor(heading);
      harm(bothHarm, w.tips[0]!, -1);
      harm(bothHarm, w.tips[1]!, 1);
      expect(ride(bothHarm, heading).seen.length).toBe(0);
      // A solid past one tip and a damage shape off the other: no way out either.
      const mixed = bedFor(heading);
      harm(mixed, w.tips[1]!, 1);
      expect(ride(mixed, heading, { freePlace: (p, r) => (low(p, r) ? moved(p) : p) }).seen.length).toBe(0);
    });

    it(`${name}: it stays when its Scarab-Guard leaves, and his freeze does not hold it`, () => {
      const bed = bedFor(heading);
      const field = bed.ctx.modules.field as Field;
      const was = field.raise;
      const asks: number[] = [];
      field.raise = () => asks.push(bed.state.clock.tick);
      try {
        start(bed, heading);
        bed.rider(0, -(n('reach_L') + n('reach_L') + n('reach_L')));
        bed.bag().cds = bed.bag().cds.map(() => NEVER);
        for (let i = bed.ctx.ticks(n('tell_s') + n('strike_s') + n('recovery_s')); i > 0 && brackets(bed).length === 0; i--) bed.step();
        const b = brackets(bed)[0]!;
        const liveAt = b.liveAt;
        bed.e.stunUntil = NEVER;
        bed.step();
        expect(b.liveAt).toBe(liveAt);
        elites.leave(bed.state, bed.ctx, bed.e);
        bed.e.gone = true;
        expect(b.phase).toBe('tell');
        while (bed.state.clock.tick < liveAt) bed.step();
        expect(asks).toEqual([liveAt]);
      } finally {
        if (was) field.raise = was;
        else delete field.raise;
      }
    });
  }

  it('Obsidian Lance-Charge: a charge cut at a wall leaves no ridge (ENEMIES-behaviours.md l.562)', () => {
    const n = num(lance);
    const bed = bedFor(lance);
    const out = ride(bed, lance, { begun: () => { bed.wall = half(n('reach_L')); } });
    expect(bed.e.pos.x).toBeCloseTo(half(n('reach_L')));
    expect(out.seen.length).toBe(0);
    expect(out.asks.length).toBe(0);
  });

  // l.243, l.254: the ridge is laid "obeying `LandRule.SiteRest` 1.50 s"; ENEMIES-behaviours.md l.523: "any
  // intersection of shapes counts as the same site". The rest here is the module's own mark of a land rule's
  // site (../landrule.ts, restSite), past one tip of the ridge: its centre outside the ridge, the two
  // footprints meeting.
  for (const heading of [lance, toss]) {
    const name = heading.slice(0, heading.indexOf(','));
    it(`${name}: a rule's site at rest that meets the ridge's footprint past a tip holds no ridge; the rest over, the same place takes it`, () => {
      const n = num(heading);
      const w = want(heading);
      const rule = makeEliteBed('Alpha Dire Wolf').cards.find((c) => c.patch?.rule)!.patch!.of;
      const tip = w.tips[1]!;
      const site: Hazard['shape'] = { kind: 'circle', x: tip.x, y: tip.y + w.r + half(w.r), r: w.r };
      expect(site.y - tip.y).toBeGreaterThan(w.r);
      expect(site.y - tip.y).toBeLessThan(w.r + w.r);
      const tried = (over: boolean): number => {
        const bed = bedFor(heading);
        const tick = bed.state.clock.tick;
        const span = bed.ctx.ticks(n('tell_s')) + bed.ctx.ticks(n('strike_s')) + bed.ctx.ticks(n('recovery_s')) + bed.ctx.ticks(n('ridgeTell_s'));
        const mark = restSite(bed.state, bed.ctx, { id: NEVER }, rule, undefined, site, tick + span, NEVER);
        expect(mark.own['rest']).toBe(true);
        if (over) { mark.liveAt = tick; mark.endAt = tick; }
        return ride(bed, heading).seen.length;
      };
      expect(tried(false)).toBe(0);
      expect(tried(true)).toBe(1);
    });
  }

  it('a site rests ridgeSiteRest_s after its ridge ended before it holds another (LandRule.SiteRest)', () => {
    const n = num(toss);
    // The Fissure again from the same feet: its ridge would lie where the first lay.
    const second = (after: number): number => {
      const bed = bedFor(toss);
      const first = ride(bed, toss, { early: true });
      expect(first.asks.length).toBe(1);
      const end = first.asks[0]!.ask.until;
      const begin = end + after - bed.ctx.ticks(n('tell_s')) - bed.ctx.ticks(n('strike_s'));
      expect(begin).toBeGreaterThan(bed.state.clock.tick);
      while (bed.state.clock.tick < begin - 1) bed.step();
      bed.rider(half(n('rangeFrom_L') + n('range_L')), 0);
      bed.bag().cds = bed.bag().cds.map(() => 0);
      return ride(bed, toss).seen.length;
    };
    const rest = makeEliteBed('Obsidian Scarab-Guard').ctx.ticks(n('ridgeSiteRest_s'));
    expect(second(1)).toBe(0);
    expect(second(rest - 1)).toBe(0);
    expect(second(rest)).toBe(1);
  });
});
