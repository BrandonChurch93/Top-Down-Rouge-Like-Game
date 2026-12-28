// Lingering Bile, the land rule of LA3 (game-plan/ENEMIES-behaviours.md l.548 to l.557; the caps of l.521 to
// l.533; the shared placement of l.519), of its two carriers that claim at the start of their own attack:
// the Marsh Leech (a Cut-in's landing) and the Bloat Corpse (a live blast's centre). The Venom Toad's pool
// is toad.test.ts's. Every number is read from the data: the card's measures, the settings, the views.
import { afterEach, describe, expect, it } from 'vitest';
import { addHazard, sharedStatus } from '../../../src/sim/contract/index';
import type { Enemy, EnemyForm, Hazard, State, Vec } from '../../../src/sim/contract/index';
import { attackCardLaysMark, eliteAttackNumber, enemyCardNumber, enemyCards } from '../../../src/data/index';
import { bodyDef, bodyId, hostOf } from '../../../src/sim/enemies/index';
import { BILE_CARRIERS, BILE_CLAIM, BILE_POOL, BILE_RULE, bileMeasures, carriesBile, claimBile, ruleCap, ruleInPlay, siteFree } from '../../../src/sim/enemies/landrule';
import { classOf, num } from '../../../src/sim/enemies/reads';
import { makeBed } from './driver';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { Bed } from './driver';
import { pairAtItsStart } from './pair-start';

const CARD = 'Lingering Bile, LA3 Flanker, Skirmisher and Sapper';
const LAND = 'LA3';
const ALPHA = 'Triple Briar Lunge, Alpha Dire Wolf';
const CAP = 'LandRule.LingeringBileCap';
const FUSE = 'Lit Fuse, Sapper';
const DEEP = 'Deep Fuse, elite Sapper';
const [LEECH, CORPSE] = BILE_CARRIERS as [string, string];

/** The riders' modules a test wrote a double on: taken off again after each test (the stubs are shared). */
const doubled: object[] = [];
afterEach(() => {
  for (const rider of doubled.splice(0)) {
    delete (rider as { wayOut?: unknown }).wayOut;
    delete (rider as { tellWayOut?: unknown }).tellWayOut;
  }
});

function double(bed: Bed, open: () => boolean): { asks: number[]; told: string[] } {
  const way = { asks: [] as number[], told: [] as string[] };
  doubled.push(bed.ctx.modules.rider);
  Object.assign(bed.ctx.modules.rider, {
    wayOut(state: State) {
      way.asks.push(state.hazards.filter((h) => h.own['hand'] === BILE_POOL && h.phase !== 'spent').length);
      return open() ? { place: { ...state.rider.pos }, at: state.clock.tick, still: true } : null;
    },
    tellWayOut: (_state: State, outcome: string) => void way.told.push(outcome),
  });
  return way;
}

const m = bileMeasures();
const poolsOf = (bed: Bed): Hazard[] => bed.state.hazards.filter((h) => h.own['hand'] === BILE_POOL);
const claimsOf = (bed: Bed): Hazard[] => bed.state.hazards.filter((h) => h.own['hand'] === BILE_CLAIM && h.phase !== 'spent');
const restsOf = (bed: Bed): Hazard[] => bed.state.hazards.filter((h) => h.own['rule'] === BILE_RULE && h.own['rest'] === true);
const idOf = (bed: Bed, name: string, land = LAND) => bodyId(bed.data, land, name);
const laterLevel = (): number => eliteAttackNumber(ALPHA, 'snagCapLaterFromLevel');
const atLevel = (bed: Bed, level: number): void => {
  bed.state.meta.level = { ...bed.state.meta.level, level };
};
function until(bed: Bed, stop: () => boolean, most = 2000): number {
  for (let n = 1; n <= most; n++) {
    bed.step();
    if (stop()) return n;
  }
  throw new Error('The bed never came to the stop');
}
/** A Flanker where its first card's "When" holds, before the rider. */
function flanker(bed: Bed, form: EnemyForm, name = LEECH, land = LAND, dy = 0): Enemy {
  const card = bodyDef(bed.data, idOf(bed, name, land), form).cards[0]!;
  const rider = bed.state.rider.pos;
  return bed.put(idOf(bed, name, land), form, { x: rider.x + (card.minL + card.rangeL) / 2, y: rider.y + dy });
}
/** A Sapper in its fuse's range of the rider. */
function sapper(bed: Bed, form: EnemyForm, name = CORPSE, land = LAND): Enemy {
  const rider = bed.state.rider.pos;
  return bed.put(idOf(bed, name, land), form, { x: rider.x + num(FUSE, 'range_L') / 2, y: rider.y });
}
/** A deposit of another carrier, far from everything (the Toad's, as its hand lays it: `own.rule`). */
function standIn(bed: Bed, at: Vec): Hazard {
  return addHazard(bed.state, {
    ownerId: -1, owner: 'enemies', attack: BILE_RULE, class: classOf(CARD), phase: 'live', shape: { kind: 'circle', x: at.x, y: at.y, r: m.radius },
    liveAt: 0, endAt: Number.MAX_SAFE_INTEGER, once: true, raw: 0, own: { hand: 'another.carrier', rule: BILE_RULE, stays: true },
  });
}
const far = (bed: Bed): Vec => ({ x: bed.state.rider.pos.x - bed.state.view.w * 3, y: bed.state.rider.pos.y - bed.state.view.h * 3 });

describe('Lingering Bile: who carries the rule and what the data says of it', () => {
  it('the two carriers that claim are bodies of LA3 of the roles the card names, and the card lays a mark', () => {
    const bed = makeBed();
    const card = enemyCards.find((c) => c.heading === CARD)!;
    for (const name of BILE_CARRIERS) {
      const e = bed.put(idOf(bed, name), 'regular', far(bed));
      // "Flanker", "Sapper": the role's last word.
      expect(CARD.includes(e.role.split(' ').slice(-1)[0]!), e.role).toBe(true);
      expect(card.fields['When']!.raw).toContain(name);
      expect([carriesBile(bed.ctx, e), carriesBile(bed.ctx, bed.put(idOf(bed, name), 'elite', far(bed)))]).toEqual([true, true]);
      expect(carriesBile(bed.ctx, bed.put(idOf(bed, name), 'helper', far(bed)))).toBe(false);
    }
    // The third carrier reserves in its own hand (toad.test.ts), and a body of another land carries none.
    expect(card.fields['When']!.raw).toContain('Venom Toad');
    expect(carriesBile(bed.ctx, bed.put(idOf(bed, 'Venom Toad'), 'regular', far(bed)))).toBe(false);
    expect(carriesBile(bed.ctx, bed.put(idOf(bed, 'Gargoyle Hound', 'LA1'), 'regular', far(bed)))).toBe(false);
    expect(CARD).toContain(LAND);
    expect(attackCardLaysMark('behaviours', CARD, true)).toBe(true);
    const across = card.fields['Tell']!.measures.find((x) => x.unit === 'L')!.value;
    expect([m.radius, m.tell, m.live]).toEqual([across / 2, enemyCardNumber(CARD, 'Tell', 'time_s'), enemyCardNumber(CARD, 'Strike', 'time_s')]);
    expect(classOf(CARD)).toBe('Graze');
  });
});

describe('Lingering Bile: the Marsh Leech claims at its Cut-in\'s tell and seeds where it lands', () => {
  it('a rider who stays at the landing takes the Cut-in and warned Bile, not a body hit as grace expires', () => {
    const data = buildData();
    const sim = createSim({ ...firstRideStart(data), level: 'LA3.5', firstRun: false }, 20261204, 'computer', buildModules());
    const { state, ctx } = sim;
    const { x, y } = state.rider.pos;
    const leech = ctx.modules.enemies.spawn(state, ctx, {
      body: bodyId(data, LAND, LEECH), form: 'regular', pos: { x: x + 2.5, y }, hpMult: 100, hp: null, slot: -1,
    });
    const hits: string[] = [];
    let liveAt = -1;
    let grace = -1;
    for (let i = 0; i < ctx.ticks(3); i++) {
      // One tap ends start safety; no repositioning during the attack.
      const { events } = sim.step(i < 2 ? [{ type: 'steer', x: i === 0 ? 1000 : 0, y: 0 }] : []);
      const pool = state.hazards.find(h => h.ownerId === leech.id && h.own['hand'] === BILE_POOL);
      if (pool) liveAt = pool.liveAt;
      for (const ev of events) {
        if (ev.type !== 'riderHit' || ev.from !== leech.id) continue;
        hits.push(ev.attack);
        if (ev.attack === 'Cut-in') grace = state.rider.safetyUntil;
        if (ev.attack === BILE_RULE) expect(state.clock.tick).toBe(liveAt);
      }
      if (state.clock.tick === grace) {
        expect(grace).toBeLessThan(liveAt);
        expect(Math.hypot(leech.pos.x - state.rider.pos.x, leech.pos.y - state.rider.pos.y))
          .toBeLessThan(leech.radius + data.number('rider_hurt_radius_L'));
        expect(hits).toEqual(['Cut-in']);
      }
    }
    expect(hits).toEqual(['Cut-in', BILE_RULE]);
  });

  for (const form of ['regular', 'elite'] as const) {
    it(`a ${form} Leech: a claim of no size from its first tell, one ring at its last landing, live for its window, then the site rests`, () => {
      const bed = makeBed();
      // The pair is set where the card lets its second cut follow (./pair-start; the enemies' builder's pick of Dec 10, 2026, 5:00 PM MT).
      const e = form === 'elite' ? pairAtItsStart(bed, flanker(bed, form)) : flanker(bed, form);
      const card = bodyDef(bed.data, e.body, form).cards[0]!;
      expect(card.kind).toBe('lane');
      expect(card.pair === true).toBe(form === 'elite');
      until(bed, () => e.ai['st'] === 'tell');
      // The claim: nothing to see and nothing to hurt, counted by the rule's cap from this tick.
      const [claim] = claimsOf(bed);
      expect(claim).toMatchObject({ ownerId: e.id, attack: BILE_RULE, card: CARD, phase: 'tell', effect: 'none', raw: 0, shape: { kind: 'circle', r: 0 }, liveAt: Number.MAX_SAFE_INTEGER });
      expect(claim!.own).toMatchObject({ rule: BILE_RULE, claim: true });
      expect(claim!.own['stays']).toBeUndefined();
      expect(ruleInPlay(bed.state, BILE_RULE)).toBe(1);
      // No ring before the last landing: through the tell and the rush, and of a pair through its first cut.
      let cuts = 0;
      let was = 'tell';
      until(bed, () => {
        if (e.ai['st'] === 'strike' && was !== 'strike') cuts += 1;
        was = e.ai['st'] as string;
        if (poolsOf(bed).length === 0) {
          expect(claimsOf(bed).length).toBe(1);
          expect(ruleInPlay(bed.state, BILE_RULE)).toBe(1);
        }
        return poolsOf(bed).length > 0;
      });
      expect(cuts).toBe(form === 'elite' ? 2 : 1);
      expect(e.ai['st']).toBe('recover');
      const tick = bed.state.clock.tick;
      const cls = classOf(CARD);
      const [pool] = poolsOf(bed);
      expect(pool).toMatchObject({
        ownerId: e.id, attack: BILE_RULE, card: CARD, class: cls, phase: 'tell', once: true, raw: hostOf(bed.state, bed.ctx).raw(cls),
        shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: m.radius }, tellAt: tick, liveAt: tick + bed.ctx.ticks(m.tell), endAt: tick + bed.ctx.ticks(m.tell) + bed.ctx.ticks(m.live),
      });
      expect(pool!.own).toMatchObject({ rule: BILE_RULE, stays: true, place: true });
      expect(pool!.effect).toBeUndefined();
      expect(pool!.raw).toBeGreaterThan(0);
      // The claim became the ring: one instance, as before.
      expect(claimsOf(bed)).toEqual([]);
      expect(ruleInPlay(bed.state, BILE_RULE)).toBe(1);
      // One ring a sequence: none more through the recovery and the body's next walk.
      until(bed, () => bed.state.clock.tick === pool!.liveAt);
      expect(pool!.phase).toBe('live');
      expect(poolsOf(bed).length).toBe(1);
      until(bed, () => bed.state.clock.tick === pool!.endAt - 1);
      expect(pool!.phase).toBe('live');
      until(bed, () => !poolsOf(bed).some((h) => h.id === pool!.id && h.phase !== 'spent'));
      expect(bed.state.clock.tick).toBeLessThanOrEqual(pool!.endAt + 1);
      // The site rests from the live window's end (l.523).
      const rest = restsOf(bed).find((h) => h.own['of'] === pool!.id)!;
      expect(rest.endAt).toBe(pool!.endAt + bed.ctx.ticks(eliteAttackNumber(ALPHA, 'snagSiteRest_s')));
      expect(rest.own['site']).toEqual(pool!.shape);
    });
  }

  it('a pair claims once where the cap has room for more: one claim through both cuts, one instance after', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    expect(ruleCap(bed.state, bed.ctx, CAP)).toBeGreaterThan(1);
    // Set where the card lets the second cut follow (./pair-start).
    const e = pairAtItsStart(bed, flanker(bed, 'elite'));
    until(bed, () => e.ai['st'] === 'tell');
    // The body's own second asking is no second claim either.
    expect(claimBile(bed.state, bed.ctx, e)).toBeNull();
    until(bed, () => {
      if (poolsOf(bed).length === 0) expect(claimsOf(bed).length).toBe(1);
      return poolsOf(bed).length > 0;
    });
    expect(e.ai['cut']).toBe(1);
    expect(claimsOf(bed)).toEqual([]);
    expect(ruleInPlay(bed.state, BILE_RULE)).toBe(1);
  });

  it('the ring outlives a Leech killed after it was warned; a Leech killed in its tell lets its claim go and leaves none', () => {
    const bed = makeBed();
    const e = flanker(bed, 'regular');
    until(bed, () => poolsOf(bed).length > 0);
    const [pool] = poolsOf(bed);
    bed.ctx.modules.enemies.kill(bed.state, bed.ctx, e.id, null);
    expect(e.gone).toBe(true);
    until(bed, () => bed.state.clock.tick === pool!.liveAt);
    expect(pool!.phase).toBe('live');

    const early = makeBed();
    const f = flanker(early, 'regular');
    until(early, () => f.ai['st'] === 'tell');
    expect(claimsOf(early).length).toBe(1);
    early.ctx.modules.enemies.kill(early.state, early.ctx, f.id, null);
    expect(claimsOf(early)).toEqual([]);
    expect(ruleInPlay(early.state, BILE_RULE)).toBe(0);
    const card = bodyDef(early.data, f.body, 'regular').cards[0]!;
    early.step(early.ctx.ticks(card.tellS + card.strikeS + card.recoveryS) + 2, () => expect(poolsOf(early)).toEqual([]));
  });

  it('a rush that a root stopped short was interrupted: the claim goes and no ring is laid', () => {
    const bed = makeBed();
    const e = flanker(bed, 'regular');
    const card = bodyDef(bed.data, e.body, 'regular').cards[0]!;
    until(bed, () => e.ai['st'] === 'strike');
    bed.step();
    expect(claimsOf(bed).length).toBe(1);
    sharedStatus(e).rootUntil = bed.state.clock.tick + bed.ctx.ticks(card.strikeS + card.recoveryS);
    until(bed, () => e.ai['st'] === 'recover');
    expect(claimsOf(bed)).toEqual([]);
    expect(ruleInPlay(bed.state, BILE_RULE)).toBe(0);
    bed.step(bed.ctx.ticks(card.recoveryS) + 2, () => expect(poolsOf(bed)).toEqual([]));
  });

  it('a pair whose first rush was the last (the rider gone from the second\'s reach): the ring at that landing, at the recovery\'s end', () => {
    const bed = makeBed();
    const e = flanker(bed, 'elite');
    const card = bodyDef(bed.data, e.body, 'elite').cards[0]!;
    until(bed, () => e.ai['st'] === 'recover');
    expect(poolsOf(bed)).toEqual([]);
    expect(claimsOf(bed).length).toBe(1);
    bed.state.rider.pos = { x: e.pos.x + card.rangeL * 4, y: e.pos.y + card.rangeL * 4 };
    const at = { ...e.pos };
    until(bed, () => e.ai['st'] === 'move');
    const [pool] = poolsOf(bed);
    expect(pool!.shape).toMatchObject({ x: at.x, y: at.y });
    expect(pool!.tellAt).toBe(bed.state.clock.tick);
    expect(claimsOf(bed)).toEqual([]);
  });

  it('another Flanker plays the plain Cut-in: no claim and no ring', () => {
    const bed = makeBed();
    const e = flanker(bed, 'regular', 'Gargoyle Hound', 'LA1');
    const card = bodyDef(bed.data, e.body, 'regular').cards[0]!;
    until(bed, () => e.ai['st'] === 'tell');
    expect(claimsOf(bed)).toEqual([]);
    bed.step(bed.ctx.ticks(card.tellS + card.strikeS + card.recoveryS) + 2, () => expect([claimsOf(bed).length, poolsOf(bed).length]).toEqual([0, 0]));
    expect(e.ai['st']).not.toBe('tell');
  });
});

describe('Lingering Bile: the cap of the three carriers and the shared placement', () => {
  for (const later of [false, true]) {
    it(`with the cap full at its start the Leech claims nothing and its Cut-in is plain (${later ? 'the rule\'s own cap' : 'an early level\'s cap of one'})`, () => {
      const bed = makeBed();
      if (later) atLevel(bed, laterLevel());
      const cap = ruleCap(bed.state, bed.ctx, CAP);
      expect(cap).toBe(later ? bed.data.number(CAP) : eliteAttackNumber(ALPHA, 'snagCap'));
      const spot = far(bed);
      for (let i = 0; i < cap; i++) standIn(bed, { x: spot.x, y: spot.y + i * m.radius * 4 });
      const e = flanker(bed, 'regular');
      const card = bodyDef(bed.data, e.body, 'regular').cards[0]!;
      until(bed, () => e.ai['st'] === 'tell');
      expect(claimsOf(bed)).toEqual([]);
      until(bed, () => e.ai['st'] === 'recover');
      bed.step(bed.ctx.ticks(card.recoveryS) + 2, () => expect(poolsOf(bed)).toEqual([]));
      // The cap freed after the start gives no deposit to a sequence that claimed none.
      expect(ruleInPlay(bed.state, BILE_RULE)).toBe(cap);

      // One under the cap: the Leech's claim is the last place, and a second body's start finds none.
      const again = makeBed();
      if (later) atLevel(again, laterLevel());
      const there = far(again);
      for (let i = 0; i < cap - 1; i++) standIn(again, { x: there.x, y: there.y + i * m.radius * 4 });
      const f = flanker(again, 'regular');
      until(again, () => f.ai['st'] === 'tell');
      expect(claimsOf(again).map((h) => h.ownerId)).toEqual([f.id]);
      expect(ruleInPlay(again.state, BILE_RULE)).toBe(cap);
      const other = again.put(idOf(again, CORPSE), 'regular', there);
      expect(claimBile(again.state, again.ctx, other)).toBeNull();
      expect(claimsOf(again).length).toBe(1);
      // A second claim by the body that holds one is none either (one deposit a sequence).
      expect(claimBile(again.state, again.ctx, f)).toBeNull();
      until(again, () => poolsOf(again).length > 0);
      expect(poolsOf(again).map((h) => h.ownerId)).toEqual([f.id]);
    });
  }

  it('a claim has no footprint: it stands on no rule\'s site, and the ring is laid over the Leech\'s own claim', () => {
    const bed = makeBed();
    const e = flanker(bed, 'regular');
    until(bed, () => e.ai['st'] === 'tell');
    const [claim] = claimsOf(bed);
    const at = claim!.shape.kind === 'circle' ? { x: claim!.shape.x, y: claim!.shape.y } : far(bed);
    expect(at).toEqual({ x: e.pos.x, y: e.pos.y });
    expect(siteFree(bed.state, { kind: 'circle', x: at.x, y: at.y, r: m.radius })).toBe(true);
  });

  it('no ring over another rule\'s footprint: the claim goes and the Cut-in is plain', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    const e = flanker(bed, 'regular');
    until(bed, () => e.ai['st'] === 'strike');
    expect(claimsOf(bed).length).toBe(1);
    const card = bodyDef(bed.data, e.body, 'regular').cards[0]!;
    // Another deposit lies where the rush will land: from its locked origin along its bearing to its reach.
    const land = { x: e.pos.x + (e.ai['dx'] as number) * card.reachL, y: e.pos.y + (e.ai['dy'] as number) * card.reachL };
    standIn(bed, land);
    until(bed, () => e.ai['st'] === 'recover');
    expect(Math.abs(e.pos.x - land.x) + Math.abs(e.pos.y - land.y)).toBeLessThan(m.radius);
    expect(poolsOf(bed)).toEqual([]);
    expect(claimsOf(bed)).toEqual([]);
    expect(ruleInPlay(bed.state, BILE_RULE)).toBe(1);
  });

  for (const open of [false, true]) {
    it(`${open ? 'with a way out the ring is laid, told as begun' : 'no ring without a way out, told as cancelled'}: asked once, with the ring on the ground`, () => {
      const bed = makeBed();
      const e = flanker(bed, 'regular');
      until(bed, () => e.ai['st'] === 'strike');
      const way = double(bed, () => open);
      until(bed, () => e.ai['st'] === 'recover');
      expect(way.asks).toEqual([1]);
      expect(way.told).toEqual([open ? 'begun' : 'cancelled']);
      expect(poolsOf(bed).length).toBe(open ? 1 : 0);
      expect(claimsOf(bed)).toEqual([]);
      expect(ruleInPlay(bed.state, BILE_RULE)).toBe(open ? 1 : 0);
    });
  }
});

describe('Lingering Bile: the Bloat Corpse claims as its fuse is lit and seeds at its live blast\'s centre', () => {
  for (const form of ['regular', 'elite'] as const) {
    it(`a ${form} Corpse: a claim from its fuse, one ring at the blast's centre whose tell begins when the blast's damage ends`, () => {
      const bed = makeBed();
      const e = sapper(bed, form);
      const heading = form === 'elite' ? DEEP : FUSE;
      until(bed, () => e.ai['st'] === 'tell');
      expect(claimsOf(bed).map((h) => h.ownerId)).toEqual([e.id]);
      expect(ruleInPlay(bed.state, BILE_RULE)).toBe(1);
      const at = { ...e.pos };
      until(bed, () => {
        if (!e.gone) expect(poolsOf(bed)).toEqual([]);
        return e.gone;
      });
      const tick = bed.state.clock.tick;
      const cls = classOf(CARD);
      const [pool] = poolsOf(bed);
      const after = bed.ctx.ticks(num(heading, 'strike_s'));
      expect(pool).toMatchObject({
        ownerId: e.id, attack: BILE_RULE, card: CARD, class: cls, phase: 'tell', once: true, raw: hostOf(bed.state, bed.ctx).raw(cls),
        shape: { kind: 'circle', x: at.x, y: at.y, r: m.radius }, tellAt: tick + after, liveAt: tick + after + bed.ctx.ticks(m.tell), endAt: tick + after + bed.ctx.ticks(m.tell) + bed.ctx.ticks(m.live),
      });
      expect(pool!.own).toMatchObject({ rule: BILE_RULE, stays: true, place: true });
      // The blast's own damage ends on the tick the ring's tell begins.
      const blasts = bed.state.hazards.filter((h) => h.ownerId === e.id && h.attack === heading.split(',')[0] && h.phase !== 'spent');
      expect(blasts.length).toBeGreaterThan(0);
      for (const b of blasts) expect(b.endAt).toBe(pool!.tellAt);
      // "No extra blast from the corpse": the claim is gone, and nothing else of the rule lies but the ring and its site's rest.
      expect(claimsOf(bed)).toEqual([]);
      expect(ruleInPlay(bed.state, BILE_RULE)).toBe(1);
      until(bed, () => bed.state.clock.tick === pool!.liveAt);
      expect(pool!.phase).toBe('live');
      expect(poolsOf(bed).length).toBe(1);
    });
  }

  it('a Corpse killed before its live blast (a Dead Fuse), lit or not, never deposits', () => {
    const bed = makeBed();
    const e = sapper(bed, 'regular');
    until(bed, () => e.ai['st'] === 'tell');
    expect(claimsOf(bed).length).toBe(1);
    bed.ctx.modules.enemies.kill(bed.state, bed.ctx, e.id, null);
    expect(claimsOf(bed)).toEqual([]);
    expect(ruleInPlay(bed.state, BILE_RULE)).toBe(0);
    bed.step(bed.ctx.ticks(num(FUSE, 'tell_s') + num(FUSE, 'strike_s')) + 2, () => expect(poolsOf(bed)).toEqual([]));

    const unlit = makeBed();
    const f = unlit.put(idOf(unlit, CORPSE), 'regular', far(unlit));
    unlit.step();
    expect(f.ai['st']).not.toBe('tell');
    unlit.ctx.modules.enemies.kill(unlit.state, unlit.ctx, f.id, null);
    unlit.step(3, () => expect([claimsOf(unlit).length, poolsOf(unlit).length]).toEqual([0, 0]));
  });

  it('a Corpse whose fuse was lit with the cap full blasts plainly; another Sapper claims nothing', () => {
    const bed = makeBed();
    standIn(bed, far(bed));
    const e = sapper(bed, 'regular');
    until(bed, () => e.ai['st'] === 'tell');
    expect(claimsOf(bed)).toEqual([]);
    until(bed, () => e.gone);
    bed.step(2, () => expect(poolsOf(bed)).toEqual([]));

    const plain = makeBed();
    const f = sapper(plain, 'regular', 'Siege Sapper', 'LA1');
    until(plain, () => f.ai['st'] === 'tell');
    expect(claimsOf(plain)).toEqual([]);
    until(plain, () => f.gone);
    plain.step(2, () => expect(poolsOf(plain)).toEqual([]));
  });
});
