// Cinder Fall, the land rule of LA6 (game-plan/ENEMIES-behaviours.md l.581 to l.590; the caps of l.521 to
// l.533; the shared placement of l.519). Every number is read from the data: the card's measures, the
// settings, the views.
import { afterEach, describe, expect, it } from 'vitest';
import type { Enemy, EnemyForm, Hazard, LevelId, State, Vec } from '../../../src/sim/contract/index';
import type { RemoveHow } from '../../../src/sim/contract/index';
import { attackCardLaysMark, eliteAttackNumber, enemyCardNumber, enemyCards } from '../../../src/data/index';
import { bodyDef, bodyId, hostOf } from '../../../src/sim/enemies/index';
import { CINDER_CARRIERS, CINDER_RULE, PULSE, carriesCinder, cinderMeasures, ruleCap, ruleInPlay, siteFree } from '../../../src/sim/enemies/landrule';
import { warningBudget } from '../../../src/sim/enemies/plan';
import { classOf } from '../../../src/sim/enemies/reads';
import { makeBed } from './driver';
import type { Bed } from './driver';

const CARD = 'Cinder Fall, LA6 Flanker, Heavy Shieldbearer and Charger';
const LAND = 'LA6';
const ALPHA = 'Triple Briar Lunge, Alpha Dire Wolf';
const CAP = 'LandRule.CinderFallCap';
const [HOUND, KNIGHT, JUGGERNAUT] = CINDER_CARRIERS as [string, string, string];

/** The riders' modules a test wrote a double on: taken off again after each test (the stubs are shared). */
const doubled: object[] = [];
afterEach(() => {
  for (const rider of doubled.splice(0)) {
    delete (rider as { wayOut?: unknown }).wayOut;
    delete (rider as { tellWayOut?: unknown }).tellWayOut;
  }
});

function double(bed: Bed, open: () => boolean): { asks: { laid: number; pulses: number; own: number }[]; told: string[] } {
  const way = { asks: [] as { laid: number; pulses: number; own: number }[], told: [] as string[] };
  doubled.push(bed.ctx.modules.rider);
  Object.assign(bed.ctx.modules.rider, {
    wayOut(state: State, _ctx: unknown, laid: readonly unknown[]) {
      const live = state.hazards.filter((h) => h.phase !== 'spent');
      way.asks.push({ laid: laid.length, pulses: live.filter((h) => h.own['hand'] === PULSE).length, own: live.filter((h) => h.own['rule'] === undefined).length });
      return open() ? { place: { ...state.rider.pos }, at: state.clock.tick, still: true } : null;
    },
    tellWayOut: (_state: State, outcome: string) => void way.told.push(outcome),
  });
  return way;
}

const pulsesOf = (bed: Bed): Hazard[] => bed.state.hazards.filter((h) => h.own['hand'] === PULSE);
const idOf = (bed: Bed, name: string, land = LAND) => bodyId(bed.data, land, name);
const m = cinderMeasures();
const laterLevel = (): number => eliteAttackNumber(ALPHA, 'snagCapLaterFromLevel');
const atLevel = (bed: Bed, level: number): void => {
  bed.state.meta.level = { ...bed.state.meta.level, level };
};
/** A place in the view, the i-th of a row of places whose disks stand clear of one another. */
const spot = (bed: Bed, i = 0): Vec => ({ x: bed.state.rider.pos.x + (i + 1) * m.radius * 3, y: bed.state.rider.pos.y });
const kill = (bed: Bed, e: Enemy): void => bed.ctx.modules.enemies.kill(bed.state, bed.ctx, e.id, null);
/** A body put and killed where it stands: the pulse its death left, if any. */
function fell(bed: Bed, name: string, form: EnemyForm, at: Vec, land = LAND): Hazard | undefined {
  const e = bed.put(idOf(bed, name, land), form, at);
  kill(bed, e);
  return pulsesOf(bed).find((h) => h.ownerId === e.id);
}
function until(bed: Bed, stop: () => boolean, most = 2000): number {
  for (let n = 1; n <= most; n++) {
    bed.step();
    if (stop()) return n;
  }
  throw new Error('The bed never came to the stop');
}
/** A body far outside the view that holds a place of the land. */
function holder(bed: Bed, i: number): Enemy {
  const rider = bed.state.rider.pos;
  const o = bed.put(idOf(bed, 'Boar Raider', 'LA1'), 'regular', { x: rider.x - bed.state.view.w * 4, y: rider.y + bed.state.view.h * i });
  expect(hostOf(bed.state, bed.ctx).place!(o)).toBe(true);
  return o;
}

describe('Cinder Fall: who carries the rule and what the data says of it', () => {
  it('the three carriers are bodies of LA6 of the three roles the card names, and the card lays a mark', () => {
    const bed = makeBed();
    const card = enemyCards.find((c) => c.heading === CARD)!;
    for (const name of CINDER_CARRIERS) {
      const e = bed.put(idOf(bed, name), 'regular', spot(bed));
      // "Flanker", "Heavy Shieldbearer", "Charger": the role's last word or words.
      expect(CARD.includes(e.role.split(' ').slice(-1)[0]!), e.role).toBe(true);
      expect(card.fields['When']!.raw).toContain(name);
      expect([carriesCinder(bed.ctx, e), carriesCinder(bed.ctx, bed.put(idOf(bed, name), 'elite', spot(bed)))]).toEqual([true, true]);
      expect(carriesCinder(bed.ctx, bed.put(idOf(bed, name), 'helper', spot(bed)))).toBe(false);
    }
    expect(CARD).toContain(LAND);
    expect(attackCardLaysMark('behaviours', CARD, true)).toBe(true);
    expect([m.radius, m.tell, m.strike]).toEqual([enemyCardNumber(CARD, 'Tell', 'radius_L'), enemyCardNumber(CARD, 'Tell', 'time_s'), enemyCardNumber(CARD, 'Strike', 'time_s')]);
  });
});

describe('Cinder Fall: the pulse a carrier\'s death leaves', () => {
  for (const name of CINDER_CARRIERS) {
    for (const form of ['regular', 'elite'] as const) {
      it(`a ${form} ${name} killed: a ring at its final feet for the tell, one Graze pulse, then nothing`, () => {
        const bed = makeBed();
        bed.step();
        const at = spot(bed);
        const pulse = fell(bed, name, form, at)!;
        const tick = bed.state.clock.tick;
        const cls = classOf(CARD);
        expect(pulse).toMatchObject({
          attack: CINDER_RULE, card: CARD, class: cls, phase: 'tell', once: true, raw: hostOf(bed.state, bed.ctx).raw(cls),
          shape: { kind: 'circle', x: at.x, y: at.y, r: m.radius }, liveAt: tick + bed.ctx.ticks(m.tell), endAt: tick + bed.ctx.ticks(m.tell) + bed.ctx.ticks(m.strike),
        });
        expect(pulse.effect).toBeUndefined();
        expect(pulse.raw).toBeGreaterThan(0);
        expect(pulsesOf(bed).length).toBe(1);
        // The body is gone; the ring stands its whole tell, the pulse its strike, and no pool is left.
        until(bed, () => pulse.phase === 'live');
        expect(bed.state.clock.tick).toBe(pulse.liveAt);
        expect(bed.state.enemies.some((o) => o.id === pulse.ownerId)).toBe(false);
        until(bed, () => pulsesOf(bed).length === 0);
        expect(bed.state.clock.tick).toBe(pulse.endAt);
        expect(bed.state.hazards.filter((h) => h.effect === undefined)).toEqual([]);
      });
    }
  }

  it('once a corpse: a second kill of the same body leaves nothing more', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    const e = bed.put(idOf(bed, HOUND), 'regular', spot(bed));
    kill(bed, e);
    kill(bed, e);
    expect(pulsesOf(bed).length).toBe(1);
  });

  it('no pulse for a helper, for another body of the land, for a body of another land', () => {
    const bed = makeBed();
    expect(fell(bed, HOUND, 'helper', spot(bed))).toBeUndefined();
    expect(fell(bed, 'Ash Thrall', 'regular', spot(bed))).toBeUndefined();
    expect(fell(bed, 'Gargoyle Hound', 'regular', spot(bed), 'LA1')).toBeUndefined();
    expect(bed.state.hazards.filter((h) => h.own['rule'] !== undefined)).toEqual([]);
    expect(fell(bed, HOUND, 'regular', spot(bed))).not.toBeUndefined();
  });

  it('a removal is no death: cleared, silent, withdrawn or faded, no pulse', () => {
    const hows: Record<RemoveHow, true> = { clearedOnScreen: true, silent: true, withdrawn: true, faded: true };
    for (const how of Object.keys(hows) as RemoveHow[]) {
      const bed = makeBed();
      const e = bed.put(idOf(bed, KNIGHT), 'elite', spot(bed));
      bed.ctx.modules.enemies.remove(bed.state, bed.ctx, e.id, how);
      expect(e.gone, how).toBe(true);
      expect(bed.state.hazards.filter((h) => h.own['rule'] !== undefined), how).toEqual([]);
    }
  });

  it('a carrier another body\'s strike kills leaves its pulse; one that only loses health leaves none', () => {
    const bed = makeBed();
    const e = bed.put(idOf(bed, JUGGERNAUT), 'regular', spot(bed));
    const host = hostOf(bed.state, bed.ctx);
    const cls = classOf(CARD);
    expect(host.raw(cls)).toBeLessThan(e.hp);
    expect(host.hurt(e, cls, null)).toBe(false);
    expect(pulsesOf(bed)).toEqual([]);
    e.hp = host.raw(cls);
    expect(host.hurt(e, cls, null)).toBe(true);
    expect(pulsesOf(bed).map((h) => h.ownerId)).toEqual([e.id]);
  });

  it('a carrier that falls by no hit (the host\'s `perish`) leaves none', () => {
    const bed = makeBed();
    const e = bed.put(idOf(bed, HOUND), 'regular', spot(bed));
    hostOf(bed.state, bed.ctx).perish(e);
    expect(e.gone).toBe(true);
    expect(bed.state.hazards.filter((h) => h.own['rule'] !== undefined)).toEqual([]);
  });

  it('the body\'s own marks go before the pulse is asked for: an elite Hellhound killed in its tell leaves its pulse on its feet', () => {
    const bed = makeBed();
    const id = idOf(bed, HOUND);
    const card = bodyDef(bed.data, id, 'elite').cards[0]!;
    expect(card.mark).toBe(true);
    const rider = bed.state.rider.pos;
    const e = bed.put(id, 'elite', { x: rider.x + (card.minL + card.rangeL) / 2, y: rider.y });
    const way = double(bed, () => true);
    until(bed, () => e.ai['st'] === 'tell');
    const own = bed.state.hazards.filter((h) => h.ownerId === e.id && h.phase === 'tell');
    expect(own.length).toBeGreaterThan(0);
    // Its own mark lies on its feet: the pulse would meet it were it still on the ground.
    expect(siteFree(bed.state, { kind: 'circle', ...e.pos, r: m.radius })).toBe(false);
    expect(e.ai['place']).not.toBeUndefined();
    way.asks.length = 0;
    kill(bed, e);
    expect(pulsesOf(bed).length).toBe(1);
    // The way out was asked with the pulse on the ground and nothing of the dead body's.
    expect(way.asks).toEqual([{ laid: 0, pulses: 1, own: 0 }]);
  });
});

describe('Cinder Fall: the cap, the view, the site, the land\'s place and the way out (l.583; l.519; l.523)', () => {
  it('pending and live pulses count against the cap: one before the later level, then the rule\'s setting', () => {
    const bed = makeBed();
    const early = eliteAttackNumber(ALPHA, 'snagCap');
    const later = bed.data.number(CAP);
    expect(later).toBeGreaterThan(early);
    expect(warningBudget(bed.state.meta.level.land)).toBeGreaterThanOrEqual(later);
    atLevel(bed, laterLevel() - 1);
    expect(ruleCap(bed.state, bed.ctx, CAP)).toBe(early);
    for (let i = 0; i < early; i++) expect(fell(bed, HOUND, 'regular', spot(bed, i))).not.toBeUndefined();
    expect(fell(bed, HOUND, 'regular', spot(bed, early))).toBeUndefined();
    atLevel(bed, laterLevel());
    for (let i = early; i < later; i++) expect(fell(bed, KNIGHT, 'regular', spot(bed, i))).not.toBeUndefined();
    expect(fell(bed, JUGGERNAUT, 'regular', spot(bed, later))).toBeUndefined();
    expect(ruleInPlay(bed.state, CINDER_RULE)).toBe(later);
    // Live pulses count as pending ones do; an ended one no more.
    until(bed, () => pulsesOf(bed).every((h) => h.phase === 'live'));
    expect(fell(bed, JUGGERNAUT, 'regular', spot(bed, later))).toBeUndefined();
    until(bed, () => pulsesOf(bed).length === 0);
    expect(fell(bed, JUGGERNAUT, 'regular', spot(bed, later))).not.toBeUndefined();
  });

  it('the cap asked of the data is the rule\'s own setting', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    const asked: string[] = [];
    const number = bed.ctx.data.number.bind(bed.ctx.data);
    bed.ctx.data.number = ((name: Parameters<typeof number>[0]) => {
      asked.push(name);
      return number(name);
    }) as typeof number;
    expect(fell(bed, HOUND, 'regular', spot(bed))).not.toBeUndefined();
    expect(asked.filter((n) => n.startsWith('LandRule.'))).toEqual([CAP]);
  });

  it('a corpse whose disk lies whole outside the view leaves none; with some of it inside, its pulse', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    const { view } = bed.state;
    const edge = view.x + view.w / 2;
    expect(fell(bed, HOUND, 'regular', { x: edge + m.radius * 2, y: view.y })).toBeUndefined();
    expect(fell(bed, HOUND, 'regular', { x: view.x, y: view.y + view.h / 2 + m.radius * 2 })).toBeUndefined();
    expect(fell(bed, HOUND, 'regular', { x: edge + m.radius / 2, y: view.y })).not.toBeUndefined();
    expect(fell(bed, HOUND, 'regular', { x: view.x, y: view.y - view.h / 2 - m.radius / 2 })).not.toBeUndefined();
  });

  it('no pulse on a site that holds one, nor for the site\'s rest after it; then again', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    const at = spot(bed);
    const first = fell(bed, HOUND, 'regular', at)!;
    const touching = { x: at.x + m.radius * 2, y: at.y };
    expect(fell(bed, KNIGHT, 'regular', touching)).toBeUndefined();
    until(bed, () => pulsesOf(bed).length === 0);
    const rest = bed.ctx.ticks(eliteAttackNumber(ALPHA, 'snagSiteRest_s'));
    bed.step(rest - 1);
    expect(fell(bed, KNIGHT, 'regular', touching)).toBeUndefined();
    bed.step();
    expect(bed.state.clock.tick).toBe(first.endAt + rest);
    expect(fell(bed, KNIGHT, 'regular', touching)).not.toBeUndefined();
  });

  it('no pulse over the mark of another body\'s attack in its tell', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    const id = idOf(bed, HOUND);
    const card = bodyDef(bed.data, id, 'elite').cards[0]!;
    const rider = bed.state.rider.pos;
    const e = bed.put(id, 'elite', { x: rider.x, y: rider.y + (card.minL + card.rangeL) / 2 });
    until(bed, () => e.ai['st'] === 'tell');
    expect(fell(bed, JUGGERNAUT, 'regular', { ...e.pos })).toBeUndefined();
    // Clear of every mark and every site, the same death leaves its pulse.
    expect(fell(bed, JUGGERNAUT, 'regular', { x: rider.x - m.radius * 4, y: rider.y - m.radius * 4 })).not.toBeUndefined();
  });

  it('the pulse takes a place of the land and holds it to its end; with none free there is no pulse', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    const budget = warningBudget(bed.state.meta.level.land);
    const holders = Array.from({ length: budget - 1 }, (_, i) => holder(bed, i + 1)); // kept: the last line asks their places again
    const pulse = fell(bed, HOUND, 'regular', spot(bed))!;
    expect(pulse).not.toBeUndefined();
    expect(ruleInPlay(bed.state, CINDER_RULE)).toBeLessThan(ruleCap(bed.state, bed.ctx, CAP));
    // Every place is held: the next corpse plays its ordinary finish alone.
    expect(fell(bed, KNIGHT, 'regular', spot(bed, 1))).toBeUndefined();
    const asker = bed.put(idOf(bed, 'Gargoyle Hound', 'LA1'), 'regular', { x: bed.state.rider.pos.x + bed.state.view.w * 4, y: bed.state.rider.pos.y });
    expect(hostOf(bed.state, bed.ctx).place!(asker)).toBe(false);
    until(bed, () => pulsesOf(bed).length === 0);
    expect(bed.state.clock.tick).toBe(pulse.endAt);
    expect([...holders, asker].map((o) => hostOf(bed.state, bed.ctx).place!(o))).toEqual([...holders, asker].map(() => true));
  });

  it('a carrier killed holding the land\'s last place leaves its pulse: the place it held is free for it', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    const budget = warningBudget(bed.state.meta.level.land);
    for (let i = 1; i < budget; i++) holder(bed, i);
    const e = bed.put(idOf(bed, HOUND), 'regular', spot(bed));
    expect(hostOf(bed.state, bed.ctx).place!(e)).toBe(true);
    kill(bed, e);
    expect(pulsesOf(bed).length).toBe(1);
  });

  it('with no way out there is no pulse, and the rider is told so; with one, it is told begun', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    let open = false;
    const way = double(bed, () => open);
    expect(fell(bed, HOUND, 'regular', spot(bed))).toBeUndefined();
    expect([way.asks, way.told, bed.state.hazards.length]).toEqual([[{ laid: 0, pulses: 1, own: 0 }], ['cancelled'], 0]);
    open = true;
    expect(fell(bed, HOUND, 'regular', spot(bed))).not.toBeUndefined();
    expect(way.told).toEqual(['cancelled', 'begun']);
  });

  it('on the rule\'s own land a place of the land is left over at the cap: the cap alone turns the next corpse back, pending and live, until a pulse is spent', () => {
    const bed = makeBed(undefined, undefined, `${LAND}.${laterLevel()}` as LevelId);
    const later = bed.data.number(CAP);
    // Here the land's budget is over the rule's cap (on the first land the two are alike): a place stays free.
    expect(warningBudget(bed.state.meta.level.land)).toBeGreaterThan(later);
    expect(ruleCap(bed.state, bed.ctx, CAP)).toBe(later);
    for (let i = 0; i < later; i++) expect(fell(bed, HOUND, 'regular', spot(bed, i))).not.toBeUndefined();
    expect(ruleInPlay(bed.state, CINDER_RULE)).toBe(later);
    // Pending: the next corpse, on a clear site in the view, is turned back.
    expect(fell(bed, KNIGHT, 'regular', spot(bed, later))).toBeUndefined();
    until(bed, () => pulsesOf(bed).every((h) => h.phase === 'live'));
    expect(pulsesOf(bed).length).toBe(later);
    // Live: turned back still.
    expect(fell(bed, KNIGHT, 'regular', spot(bed, later))).toBeUndefined();
    until(bed, () => pulsesOf(bed).length === 0);
    // Spent: the next corpse is let in.
    expect(fell(bed, JUGGERNAUT, 'regular', spot(bed, later))).not.toBeUndefined();
  });
});
