// Briar Snags, the land rule of LA2 (game-plan/ENEMIES-behaviours.md l.537 to l.546; the caps of l.521 to
// l.533; the shared placement of l.519). Every number is read from the data: the card's measures, the
// settings, the views.
import { afterEach, describe, expect, it } from 'vitest';
import { cos, sin } from '../../../src/core/math';
import { addHazard } from '../../../src/sim/contract/index';
import type { Enemy, EnemyForm, Hazard, State, Vec } from '../../../src/sim/contract/index';
import { eliteAttackNumber, enemyCardNumber, enemyCards } from '../../../src/data/index';
import { bodyDef, bodyId, hostOf } from '../../../src/sim/enemies/index';
import { SNAG, SNAG_CARRIERS, SNAG_RULE, carriesSnags, leaveSnag, ruleCap, ruleInPlay, siteFree, snagRadius, snagTimes } from '../../../src/sim/enemies/landrule';
import { warningBudget } from '../../../src/sim/enemies/plan';
import { num } from '../../../src/sim/enemies/reads';
import { slowShare } from '../../../src/sim/rider/words';
import { VIEW_OF_ONE, makeBed } from './driver';
import type { Bed } from './driver';

const CARD = 'Briar Snags, LA2 Swarmer, Skirmisher and Splitter';
const LAND = 'LA2';
const BOLT = 'Single Bolt, Skirmisher';
const FAN = 'Fan Shot, elite Skirmisher';
const SNAP = 'Shell Snap, Splitter';
const ALPHA = 'Triple Briar Lunge, Alpha Dire Wolf';
const [THRALL, ARCHER, POD] = SNAG_CARRIERS as [string, string, string];

/** The riders' modules a test wrote a double on: taken off again after each test (the stubs are shared). */
const doubled: object[] = [];
afterEach(() => {
  for (const rider of doubled.splice(0)) {
    delete (rider as { wayOut?: unknown }).wayOut;
    delete (rider as { tellWayOut?: unknown }).tellWayOut;
  }
});

/** The rider's way out, doubled: it notes what stood when it was asked and what it was told. */
function double(bed: Bed, open: () => boolean): { asks: { laid: number; snags: number }[]; told: string[] } {
  const way = { asks: [] as { laid: number; snags: number }[], told: [] as string[] };
  doubled.push(bed.ctx.modules.rider);
  Object.assign(bed.ctx.modules.rider, {
    wayOut(state: State, _ctx: unknown, laid: readonly unknown[]) {
      way.asks.push({ laid: laid.length, snags: state.hazards.filter((h) => h.own['hand'] === SNAG).length });
      return open() ? { place: { ...state.rider.pos }, at: state.clock.tick, still: true } : null;
    },
    tellWayOut: (_state: State, outcome: string) => void way.told.push(outcome),
  });
  return way;
}

const snagsOf = (bed: Bed): Hazard[] => bed.state.hazards.filter((h) => h.own['hand'] === SNAG);
const idOf = (bed: Bed, name: string) => bodyId(bed.data, LAND, name);
const graceTicks = (bed: Bed): number => bed.ctx.ticks(bed.data.number('arrival_grace_s'));
const centre = (h: Hazard): Vec => {
  if (h.shape.kind !== 'circle') throw new Error('A snag is a disk');
  return { x: h.shape.x, y: h.shape.y };
};
const near = (a: Vec, b: Vec): void => {
  expect(a.x).toBeCloseTo(b.x);
  expect(a.y).toBeCloseTo(b.y);
};
/** The level at which the rule's own cap holds, and one before it. */
const laterLevel = (): number => eliteAttackNumber(ALPHA, 'snagCapLaterFromLevel');
const atLevel = (bed: Bed, level: number): void => {
  bed.state.meta.level = { ...bed.state.meta.level, level };
};

/** A Briar Thrall where its card's "When" holds, before the rider. */
function thrall(bed: Bed, form: EnemyForm = 'regular', dy = 0): Enemy {
  const card = bodyDef(bed.data, idOf(bed, THRALL), form).cards[0]!;
  const rider = bed.state.rider.pos;
  return bed.put(idOf(bed, THRALL), form, { x: rider.x + (card.minL + card.rangeL) / 2, y: rider.y + dy });
}
const archer = (bed: Bed, form: EnemyForm = 'regular'): Enemy => {
  const rider = bed.state.rider.pos;
  return bed.put(idOf(bed, ARCHER), form, { x: rider.x + (num(BOLT, 'rangeFrom_L') + num(BOLT, 'range_L')) / 2, y: rider.y });
};
const pod = (bed: Bed, form: EnemyForm = 'regular'): Enemy => {
  const rider = bed.state.rider.pos;
  return bed.put(idOf(bed, POD), form, { x: rider.x + num(SNAP, 'range_L') / 2, y: rider.y });
};

/** Step until the test says stop; the ticks stepped. Throws when it never does. */
function until(bed: Bed, stop: () => boolean, most = 2000): number {
  for (let n = 1; n <= most; n++) {
    bed.step();
    if (stop()) return n;
  }
  throw new Error('The bed never came to the stop');
}

/** A carrier too far from the rider to come to its card within a test: its snags are laid by hand. */
const idle = (bed: Bed): Enemy => bed.put(idOf(bed, THRALL), 'regular', { x: bed.state.rider.pos.x - FAR.x * 8, y: bed.state.rider.pos.y });

/** A far place for a snag laid by hand: clear of the rider and of every body of the test. */
const FAR: Vec = { x: 40, y: 40 };
const lay = (bed: Bed, e: Enemy, at: Vec = FAR): Hazard | null => leaveSnag(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, at);

describe('Briar Snags: who carries the rule and what the data says of it', () => {
  it('the three carriers are bodies of LA2 of the three roles the card names', () => {
    const bed = makeBed();
    const roles = SNAG_CARRIERS.map((name) => bed.put(idOf(bed, name), 'regular', FAR).role);
    expect(roles).toEqual(['Swarmer', 'Skirmisher', 'Splitter']);
    for (const role of roles) expect(CARD).toContain(role);
    expect(CARD).toContain(LAND);
    expect(enemyCards.some((c) => c.heading === CARD)).toBe(true);
    for (const name of SNAG_CARRIERS) expect(enemyCards.find((c) => c.heading === CARD)!.fields['When']!.raw).toContain(name);
  });

  it('the snag\'s measures are the card\'s, and the same as the Alpha\'s card says of the same patch', () => {
    expect(snagTimes().tell).toBe(enemyCardNumber(CARD, 'Tell', 'time_s'));
    expect(snagTimes().live).toBe(enemyCardNumber(CARD, 'Strike', 'time_s'));
    expect(snagTimes().tell).toBe(eliteAttackNumber(ALPHA, 'snagTell_s'));
    expect(snagTimes().live).toBe(eliteAttackNumber(ALPHA, 'snagLive_s'));
    expect(snagTimes().rest).toBe(eliteAttackNumber(ALPHA, 'snagSiteRest_s'));
    expect(snagRadius() * 2).toBe(eliteAttackNumber(ALPHA, 'snagDiameter_L'));
  });

  it('a helper, a named elite and a body of another land carry none', () => {
    const bed = makeBed();
    const boar = bed.put(bodyId(bed.data, 'LA1', 'Boar Raider'), 'regular', FAR);
    const helper = bed.put(idOf(bed, THRALL), 'helper', { x: FAR.x, y: 0 });
    expect([carriesSnags(bed.ctx, boar), carriesSnags(bed.ctx, helper)]).toEqual([false, false]);
    expect([lay(bed, boar), lay(bed, helper)]).toEqual([null, null]);
    expect(carriesSnags(bed.ctx, thrall(bed))).toBe(true);
    expect(carriesSnags(bed.ctx, thrall(bed, 'elite'))).toBe(true);
  });
});

describe('Briar Snags: the patch a Briar Thrall\'s Hook leaves', () => {
  it('one snag at the fan\'s tip on the tick the Hook\'s strike ends: a tell, then live, slowing and hurting nothing', () => {
    const bed = makeBed();
    const e = thrall(bed);
    const card = bodyDef(bed.data, e.body, e.form).cards[0]!;
    let fan: Hazard | undefined;
    until(bed, () => {
      fan = bed.state.hazards.find((h) => h.attack === card.name) ?? fan;
      // No snag while the Hook is in its tell or its strike.
      if (e.ai['st'] === 'tell' || e.ai['st'] === 'strike') expect(snagsOf(bed)).toEqual([]);
      return snagsOf(bed).length > 0;
    });
    expect(fan!.shape.kind).toBe('sector');
    const shape = fan!.shape as { x: number; y: number; dir: number; rOuter: number };
    const snag = snagsOf(bed)[0]!;
    const tick = bed.state.clock.tick;
    // On the tick the strike ended and the recovery began.
    expect([tick, e.ai['st']]).toEqual([fan!.endAt, 'recover']);
    near(centre(snag), { x: shape.x + cos(shape.dir) * shape.rOuter, y: shape.y + sin(shape.dir) * shape.rOuter });
    expect(snag).toMatchObject({
      attack: SNAG_RULE, card: CARD, phase: 'tell', effect: 'slow', share: bed.data.number('BriarSpeedShare'), raw: 0, once: false,
      liveAt: tick + bed.ctx.ticks(snagTimes().tell), endAt: tick + bed.ctx.ticks(snagTimes().tell) + bed.ctx.ticks(snagTimes().live), tellAt: tick,
    });
    expect((snag.shape as { r: number }).r).toBe(snagRadius());
    // In its tell it slows nothing; live, the rider whose pivot is in it rides at the share, and outside at his own speed.
    const inside = centre(snag);
    const outside = { x: inside.x + snagRadius() * 2, y: inside.y };
    expect(slowShare(bed.state.hazards, inside)).toBe(1);
    until(bed, () => snag.phase === 'live');
    expect(bed.state.clock.tick).toBe(snag.liveAt);
    expect([slowShare(bed.state.hazards, inside), slowShare(bed.state.hazards, outside)]).toEqual([bed.data.number('BriarSpeedShare'), 1]);
    until(bed, () => snagsOf(bed).every((h) => h.id !== snag.id));
    expect(bed.state.clock.tick).toBe(snag.endAt);
    expect(slowShare(bed.state.hazards, inside)).toBe(1);
  });

  it('the snag outlives the body that left it', () => {
    const bed = makeBed();
    const e = thrall(bed);
    until(bed, () => snagsOf(bed).length > 0);
    const snag = snagsOf(bed)[0]!;
    bed.ctx.modules.enemies.remove(bed.state, bed.ctx, e.id, 'silent');
    bed.step();
    expect(bed.state.enemies.some((o) => o.id === e.id)).toBe(false);
    expect(snagsOf(bed).map((h) => h.id)).toEqual([snag.id]);
    until(bed, () => snag.phase === 'live');
    expect(bed.state.clock.tick).toBe(snag.liveAt);
    // Its site rests after it as any other's: the body's leaving takes neither.
    until(bed, () => snagsOf(bed).length === 0);
    expect(siteFree(bed.state, { kind: 'circle', ...centre(snag), r: snagRadius() })).toBe(false);
    bed.step(bed.ctx.ticks(snagTimes().rest));
    expect(siteFree(bed.state, { kind: 'circle', ...centre(snag), r: snagRadius() })).toBe(true);
  });

  it('a Hook that does not complete leaves none: the body gone in its strike', () => {
    const bed = makeBed();
    const e = thrall(bed);
    until(bed, () => e.ai['st'] === 'strike');
    bed.ctx.modules.enemies.remove(bed.state, bed.ctx, e.id, 'silent');
    bed.step(bed.ctx.ticks(snagTimes().tell + snagTimes().live));
    expect(snagsOf(bed)).toEqual([]);
  });

  it('an elite\'s pair leaves one snag, after its second cut and at that fan\'s tip', () => {
    const bed = makeBed();
    const e = thrall(bed, 'elite');
    const card = bodyDef(bed.data, e.body, e.form).cards[0]!;
    expect(card.pair).toBe(true);
    const fans = new Map<number, Hazard>();
    let cutAtSnag = -1;
    until(bed, () => {
      for (const h of bed.state.hazards) if (h.attack === card.name) fans.set(h.id, h);
      if (snagsOf(bed).length > 0 && cutAtSnag < 0) cutAtSnag = e.ai['cut'] as number;
      return e.ai['st'] === 'move' && fans.size > 0;
    });
    expect([fans.size, cutAtSnag]).toEqual([2, 1]);
    const second = [...fans.values()][1]!.shape as { x: number; y: number; dir: number; rOuter: number };
    expect(snagsOf(bed).length).toBe(1);
    near(centre(snagsOf(bed)[0]!), { x: second.x + cos(second.dir) * second.rOuter, y: second.y + sin(second.dir) * second.rOuter });
  });

  it('a pair whose second cut does not follow leaves its snag at the first fan\'s tip when the recovery ends', () => {
    const bed = makeBed();
    const e = thrall(bed, 'elite');
    const card = bodyDef(bed.data, e.body, e.form).cards[0]!;
    let fan: Hazard | undefined;
    until(bed, () => {
      fan = bed.state.hazards.find((h) => h.attack === card.name) ?? fan;
      return e.ai['st'] === 'recover';
    });
    expect(snagsOf(bed)).toEqual([]);
    // The rider is out of the second cut's reach when the recovery ends.
    bed.state.rider.pos = { x: e.pos.x - card.rangeL * 4, y: e.pos.y };
    until(bed, () => e.ai['st'] !== 'recover');
    const shape = fan!.shape as { x: number; y: number; dir: number; rOuter: number };
    expect(snagsOf(bed).length).toBe(1);
    near(centre(snagsOf(bed)[0]!), { x: shape.x + cos(shape.dir) * shape.rOuter, y: shape.y + sin(shape.dir) * shape.rOuter });
  });
});

describe('Briar Snags: the Thorn Archer\'s bolt and the Bramble Pod\'s Shell Snap', () => {
  it('a bolt that flies its whole reach leaves the snag where it ended', () => {
    const bed = makeBed();
    const e = archer(bed);
    // The rider is out of the bolt's line once it is locked, so that it flies its whole reach.
    let end: Vec | undefined;
    let rel: Vec | undefined;
    let last = -1;
    until(bed, () => {
      const shot = bed.state.hazards.find((h) => h.ownerId === e.id && h.phase === 'live' && h.shape.kind === 'capsule');
      if (shot) {
        const ticks = bed.ctx.ticks(num(BOLT, 'shotTravel_s'));
        // Where the bolt ends: its whole reach along its bearing from the place of its release.
        end ??= { x: shot.prev!.x + (shot.own['vx'] as number) * ticks, y: shot.prev!.y + (shot.own['vy'] as number) * ticks };
        rel ??= { ...shot.prev! };
        last = shot.endAt;
        bed.state.rider.pos = { x: shot.prev!.x, y: shot.prev!.y + num(BOLT, 'shotReach_L') * 2 };
        expect(snagsOf(bed)).toEqual([]);
      }
      return snagsOf(bed).length > 0;
    });
    expect(bed.state.clock.tick).toBe(last);
    near(centre(snagsOf(bed)[0]!), end!);
    // The bolt's whole reach from the place of its release (the archer stands in its recovery).
    const at = centre(snagsOf(bed)[0]!);
    expect(Math.sqrt((at.x - rel!.x) * (at.x - rel!.x) + (at.y - rel!.y) * (at.y - rel!.y))).toBeCloseTo(num(BOLT, 'shotReach_L'));
    expect(snagsOf(bed).length).toBe(1);
  });

  it('a bolt that lands on the rider leaves the snag where its tip was', () => {
    const bed = makeBed();
    const e = archer(bed);
    let shot: Hazard | undefined;
    until(bed, () => {
      shot = bed.state.hazards.find((h) => h.ownerId === e.id && h.phase === 'live' && h.shape.kind === 'capsule');
      return shot !== undefined;
    });
    bed.step();
    // The rider's step spends a shot that landed, before the enemies move.
    const tip = { x: (shot!.shape as { x1: number }).x1, y: (shot!.shape as { y1: number }).y1 };
    shot!.phase = 'spent';
    bed.step();
    expect(snagsOf(bed).length).toBe(1);
    near(centre(snagsOf(bed)[0]!), tip);
    expect(snagsOf(bed)[0]!.tellAt).toBe(bed.state.clock.tick);
  });

  it('a bolt whose archer falls in its flight is cancelled: no snag', () => {
    const bed = makeBed();
    const e = archer(bed);
    until(bed, () => bed.state.hazards.some((h) => h.ownerId === e.id && h.phase === 'live' && h.shape.kind === 'capsule'));
    bed.ctx.modules.enemies.remove(bed.state, bed.ctx, e.id, 'silent');
    bed.step(bed.ctx.ticks(num(BOLT, 'shotTravel_s')) + 1);
    expect(snagsOf(bed)).toEqual([]);
  });

  it('an elite archer\'s fan leaves one snag, at the end of its centre bolt', () => {
    const bed = makeBed();
    // The rule's later cap, so that the cap is not what holds the fan's other bolts to no snag.
    atLevel(bed, laterLevel());
    expect(ruleCap(bed.state, bed.ctx, 'LandRule.BriarSnagsCap')).toBeGreaterThan(1);
    const e = archer(bed, 'elite');
    let end: Vec | undefined;
    let rays = 0;
    until(bed, () => {
      const shots = bed.state.hazards.filter((h) => h.ownerId === e.id && h.phase === 'live' && h.shape.kind === 'capsule');
      if (shots.length > 0 && !end) {
        rays = shots.length;
        const ticks = bed.ctx.ticks(num(FAN, 'shotTravel_s'));
        // The centre bolt flies the locked bearing: the fan's first ray.
        const centreShot = shots[0]!;
        end = { x: centreShot.prev!.x + (centreShot.own['vx'] as number) * ticks, y: centreShot.prev!.y + (centreShot.own['vy'] as number) * ticks };
        bed.state.rider.pos = { x: centreShot.prev!.x - num(FAN, 'shotReach_L') * 2, y: centreShot.prev!.y };
      }
      return snagsOf(bed).length > 0;
    });
    bed.step(2);
    expect(rays).toBeGreaterThan(1);
    expect(snagsOf(bed).length).toBe(1);
    near(centre(snagsOf(bed)[0]!), end!);
  });

  it('a Shell Snap leaves the snag at the middle of its box\'s far side on the tick its strike ends', () => {
    const bed = makeBed();
    const e = pod(bed);
    let box: Hazard | undefined;
    until(bed, () => {
      box = bed.state.hazards.find((h) => h.ownerId === e.id && h.phase === 'live') ?? box;
      if (e.ai['st'] === 'tell' || e.ai['st'] === 'strike') expect(snagsOf(bed)).toEqual([]);
      return snagsOf(bed).length > 0;
    });
    expect([e.ai['st'], bed.state.clock.tick]).toEqual(['recover', box!.endAt]);
    // The far side's middle: the box's length along its locked bearing from the Pod's feet.
    const dir = { x: e.ai['dx'] as number, y: e.ai['dy'] as number };
    const len = num(SNAP, 'boxLength_L');
    expect(dir.x * dir.x + dir.y * dir.y).toBeCloseTo(1);
    near(centre(snagsOf(bed)[0]!), { x: e.pos.x + dir.x * len, y: e.pos.y + dir.y * len });
    expect(snagsOf(bed)[0]!.tellAt).toBe(bed.state.clock.tick);
    // The snag stands though its Pod dies.
    const snag = snagsOf(bed)[0]!;
    bed.ctx.modules.enemies.kill(bed.state, bed.ctx, e.id, null);
    bed.step(2);
    expect(bed.state.enemies.some((o) => o.id === e.id)).toBe(false);
    expect(snagsOf(bed).map((h) => h.id)).toEqual([snag.id]);
  });

  it('a Pod that dies leaves no snag by its Split, and its children leave none', () => {
    const bed = makeBed();
    const e = pod(bed);
    bed.step(graceTicks(bed));
    bed.ctx.modules.enemies.kill(bed.state, bed.ctx, e.id, null);
    let children = 0;
    bed.step(bed.ctx.ticks(snagTimes().tell + snagTimes().live) * 2, () => {
      children = Math.max(children, bed.state.enemies.filter((o) => o.id !== e.id && !o.gone).length);
      expect(snagsOf(bed)).toEqual([]);
    });
    expect(children).toBeGreaterThan(0);
  });
});

describe('Briar Snags: the cap, the site and the land\'s place (the shared placement, l.519; the caps, l.523)', () => {
  it('levels before the later cap hold one snag across the land; from that level the rule\'s own setting', () => {
    const bed = makeBed();
    const e = idle(bed);
    const early = eliteAttackNumber(ALPHA, 'snagCap');
    const later = bed.data.number('LandRule.BriarSnagsCap');
    expect(later).toBeGreaterThan(early);
    atLevel(bed, laterLevel() - 1);
    expect(ruleCap(bed.state, bed.ctx, 'LandRule.BriarSnagsCap')).toBe(early);
    const apart = (i: number): Vec => ({ x: FAR.x + i * snagRadius() * 4, y: FAR.y });
    for (let i = 0; i < early; i++) expect(lay(bed, e, apart(i))).not.toBeNull();
    expect(lay(bed, e, apart(early))).toBeNull();
    expect(ruleInPlay(bed.state, SNAG_RULE)).toBe(early);
    atLevel(bed, laterLevel());
    expect(ruleCap(bed.state, bed.ctx, 'LandRule.BriarSnagsCap')).toBe(later);
    for (let i = early; i < later; i++) expect(lay(bed, e, apart(i))).not.toBeNull();
    expect(lay(bed, e, apart(later))).toBeNull();
    expect(ruleInPlay(bed.state, SNAG_RULE)).toBe(later);
    // A snag in its tell and a live one both count; one that ended counts no more, from the tick it ends on.
    const spent = snagsOf(bed)[0]!;
    const was = spent.phase;
    spent.phase = 'spent';
    expect(ruleInPlay(bed.state, SNAG_RULE)).toBe(later - 1);
    spent.phase = was;
    until(bed, () => snagsOf(bed).length === 0);
    expect(ruleInPlay(bed.state, SNAG_RULE)).toBe(0);
    expect(lay(bed, e, apart(later + 1))).not.toBeNull();
  });

  it('the cap asked of the data is the rule\'s own setting', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    const e = idle(bed);
    const asked: string[] = [];
    const number = bed.ctx.data.number.bind(bed.ctx.data);
    bed.ctx.data.number = ((name: Parameters<typeof number>[0]) => {
      asked.push(name);
      return number(name);
    }) as typeof number;
    expect(lay(bed, e)).not.toBeNull();
    expect(asked.filter((n) => n.startsWith('LandRule.'))).toEqual(['LandRule.BriarSnagsCap']);
  });

  it('no snag on a site that holds one, pending or live, nor for the site\'s rest after its live phase; then again', () => {
    const bed = makeBed();
    const e = idle(bed);
    atLevel(bed, laterLevel());
    const first = lay(bed, e)!;
    const touching = { x: FAR.x + snagRadius() * 2, y: FAR.y };
    const clear = { x: FAR.x + snagRadius() * 2 + snagRadius() / 2, y: FAR.y };
    expect(siteFree(bed.state, { kind: 'circle', ...touching, r: snagRadius() })).toBe(false);
    expect(siteFree(bed.state, { kind: 'circle', ...clear, r: snagRadius() })).toBe(true);
    expect(lay(bed, e, touching)).toBeNull();
    // "Another pending or live rule footprint": of any rule, with or without a site of its own at rest.
    const other = { x: FAR.x, y: 0 - FAR.y };
    expect(siteFree(bed.state, { kind: 'circle', ...other, r: snagRadius() })).toBe(true);
    const foot = addHazard(bed.state, { ...first, shape: { kind: 'circle', x: other.x, y: other.y, r: snagRadius() }, own: { rule: `not ${SNAG_RULE}` } });
    expect(siteFree(bed.state, { kind: 'circle', ...other, r: snagRadius() })).toBe(false);
    foot.phase = 'spent';
    expect(siteFree(bed.state, { kind: 'circle', ...other, r: snagRadius() })).toBe(true);
    until(bed, () => first.phase === 'live');
    expect(lay(bed, e, touching)).toBeNull();
    until(bed, () => snagsOf(bed).length === 0);
    const ended = bed.state.clock.tick;
    expect(ended).toBe(first.endAt);
    // The site rests: no snag on it until the rest is over, though none stands and the cap is free.
    const rest = bed.ctx.ticks(snagTimes().rest);
    expect(ruleInPlay(bed.state, SNAG_RULE)).toBe(0);
    expect(lay(bed, e, touching)).toBeNull();
    bed.step(rest - 1);
    expect(lay(bed, e, touching)).toBeNull();
    bed.step();
    expect(bed.state.clock.tick).toBe(ended + rest);
    expect(lay(bed, e, touching)).not.toBeNull();
  });

  it('no snag over the mark of an attack in its tell; where the field gives no free floor for its disk the snag is laid all the same, with the key of the walls', () => {
    // The view of 1 by name: the elite stands a typed way down the field, in sight at that view alone, and
    // a body out of sight begins no tell (the gate's own test at the closer views: closer-view.test.ts).
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const e = idle(bed);
    const elite = thrall(bed, 'elite', 8);
    const card = bodyDef(bed.data, elite.body, elite.form).cards[0]!;
    bed.state.rider.pos = { x: elite.pos.x - (card.minL + card.rangeL) / 2, y: elite.pos.y };
    until(bed, () => elite.ai['st'] === 'tell');
    const mark = bed.state.hazards.find((h) => h.ownerId === elite.id && h.phase === 'tell')!;
    const onMark = { x: (mark.shape as { x: number }).x, y: (mark.shape as { y: number }).y };
    expect(lay(bed, e, onMark)).toBeNull();
    // The field's free place of a disk that meets a solid is another place. Until Dec 6, 2026 that left the
    // snag out; by the lead's ruling of that day (12:05 PM MT; l.540, "clipped to dry playable floor at
    // lock") it is laid and clipped: the snag stands at its anchor and carries the contract's key of the
    // walls (./snag-walls.test.ts holds the cut).
    const blocked = { x: FAR.x, y: 0 - FAR.y };
    Object.assign(bed.ctx.modules.field, { freePlace: (_s: State, _c: unknown, pos: Vec, r: number): Vec => pos.x === blocked.x && pos.y === blocked.y ? { x: pos.x + r, y: pos.y } : pos });
    const met = lay(bed, e, blocked);
    expect(met).not.toBeNull();
    expect(centre(met!)).toEqual(blocked);
    expect(met!.clip).toBe('walls');
    expect(lay(bed, e)).not.toBeNull();
  });

  it('the snag takes the place its body held and holds it to its end; a body that holds none needs a free one', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    const budget = warningBudget(bed.state.meta.level.land);
    expect(bed.data.number('LandRule.BriarSnagsCap')).toBeGreaterThanOrEqual(budget);
    const e = thrall(bed);
    until(bed, () => e.ai['st'] === 'strike');
    expect(e.ai['place']).not.toBeUndefined();
    until(bed, () => snagsOf(bed).length > 0);
    // The Hook's place passed to the snag on the tick it was laid.
    expect(e.ai['place']).toBeUndefined();
    // The Thrall is taken off, so that only snags hold places from here on.
    bed.ctx.modules.enemies.remove(bed.state, bed.ctx, e.id, 'silent');
    bed.step();
    const far = idle(bed);
    // Snags by a body that holds no place take free ones, until none is left.
    const apart = (i: number): Vec => ({ x: FAR.x + i * snagRadius() * 4, y: FAR.y });
    for (let i = 1; i < budget; i++) expect(lay(bed, far, apart(i))).not.toBeNull();
    expect(snagsOf(bed).length).toBe(budget);
    const cap = bed.data.number('LandRule.BriarSnagsCap');
    if (cap > budget) expect(lay(bed, far, apart(budget))).toBeNull();
    // Every place of the land is a snag's: no card begins.
    const asker = bed.put(bodyId(bed.data, 'LA1', 'Boar Raider'), 'regular', { x: bed.state.rider.pos.x - FAR.x * 8, y: bed.state.rider.pos.y + FAR.y });
    expect(hostOf(bed.state, bed.ctx).place!(asker)).toBe(false);
    const firstEnd = Math.min(...snagsOf(bed).map((h) => h.endAt));
    until(bed, () => bed.state.clock.tick >= firstEnd - 1);
    expect(hostOf(bed.state, bed.ctx).place!(asker)).toBe(false);
    bed.step();
    expect(snagsOf(bed).length).toBe(budget - 1);
    expect(hostOf(bed.state, bed.ctx).place!(asker)).toBe(true);
  });

  it('a snag\'s place is free on the tick it ends: a card held for want of a place begins on that tick', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    const budget = warningBudget(bed.state.meta.level.land);
    expect(ruleCap(bed.state, bed.ctx, 'LandRule.BriarSnagsCap')).toBeGreaterThanOrEqual(budget);
    const far = idle(bed);
    const apart = (i: number): Vec => ({ x: FAR.x + i * snagRadius() * 4, y: FAR.y });
    for (let i = 0; i < budget; i++) expect(lay(bed, far, apart(i))).not.toBeNull();
    const end = snagsOf(bed)[0]!.endAt;
    expect(end - bed.state.clock.tick).toBeGreaterThan(graceTicks(bed));
    // A body of another land, so that the cap of the rule is not what is watched.
    const boar = bodyId(bed.data, 'LA1', 'Boar Raider');
    const card = bodyDef(bed.data, boar, 'regular').cards[0]!;
    const e = bed.put(boar, 'regular', { x: bed.state.rider.pos.x + (card.minL + card.rangeL) / 2, y: bed.state.rider.pos.y });
    until(bed, () => e.ai['st'] === 'tell');
    expect(bed.state.clock.tick).toBe(end);
  });

  it('a body that holds no place leaves no snag when the land has none free, though the rule\'s cap has room', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    const cap = ruleCap(bed.state, bed.ctx, 'LandRule.BriarSnagsCap');
    const budget = warningBudget(bed.state.meta.level.land);
    const e = idle(bed);
    expect(lay(bed, e)).not.toBeNull();
    expect(ruleInPlay(bed.state, SNAG_RULE)).toBeLessThan(cap);
    // Every other place of the land is a body's.
    const rider = bed.state.rider.pos;
    for (let i = 1; i < budget; i++) {
      const o = bed.put(idOf(bed, i % 2 === 0 ? ARCHER : POD), 'regular', { x: rider.x - FAR.x * 8, y: rider.y + FAR.y * i });
      expect(hostOf(bed.state, bed.ctx).place!(o)).toBe(true);
    }
    const clear = { x: FAR.x + snagRadius() * 4, y: FAR.y };
    expect(lay(bed, e, clear)).toBeNull();
    expect(snagsOf(bed).length).toBe(1);
    // A body that holds a place passes it to its snag: no free one is asked.
    const holder = bed.state.enemies.find((o) => o.ai['place'] !== undefined)!;
    expect(lay(bed, holder, clear)).not.toBeNull();
    expect(holder.ai['place']).toBeUndefined();
  });

  it('the way out is asked with the patch on the ground and nothing more laid; with none there is no snag', () => {
    const bed = makeBed();
    const e = idle(bed);
    let open = false;
    const way = double(bed, () => open);
    expect(lay(bed, e)).toBeNull();
    expect([way.asks, way.told, bed.state.hazards.length]).toEqual([[{ laid: 0, snags: 1 }], ['cancelled'], 0]);
    open = true;
    const snag = lay(bed, e);
    expect(snag).not.toBeNull();
    expect([way.asks.length, way.told]).toEqual([2, ['cancelled', 'begun']]);
    expect(snagsOf(bed).map((h) => h.id)).toEqual([snag!.id]);
  });
});
