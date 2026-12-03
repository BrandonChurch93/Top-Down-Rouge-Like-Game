// Contract 3, the enemies' row of "What each owner fills" (src/sim/contract/README.md): what the module
// reads off a body that a boss or a lord wrote (E7 (b) `takenMult`, E7 (c) `holdAttackUntil`) and what it
// writes on a body for the scene (E5 `rallyUntil`). Every expected number is the data's or computed from it.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { bodyDef, bodyId } from '../../../src/sim/enemies/index';
import { banner } from '../../../src/sim/enemies/banner';
import { underground } from '../../../src/sim/enemies/burrower';
import { handOf } from '../../../src/sim/enemies/hands';
import { num } from '../../../src/sim/enemies/reads';
import { attacking, bodiesOf, cardOf, enemies, hazardsOf, makeBed, nearOf } from './driver';
import type { Bed } from './driver';

const graceTicks = (bed: Bed): number => bed.ctx.ticks(settingNumber('arrival_grace_s'));

/** The first tick on which the body is in a card, over the grace, the hold and a tell's time more. */
function firstCard(bed: Bed, e: Enemy, hold: number): number {
  let began = -1;
  bed.step(graceTicks(bed) + hold + hold, () => {
    if (began < 0 && attacking(e)) began = bed.state.clock.tick;
  });
  return began;
}

describe('a hold on a body\'s tells (Enemy.holdAttackUntil)', () => {
  const BOLT = 'Single Bolt, Skirmisher';

  function skirmisher(bed: Bed): Enemy {
    const rider = bed.state.rider.pos;
    const e = bed.put(bodyId(bed.data, 'LA1', 'Brigand Crossbowman'), 'regular', { x: rider.x + (num(BOLT, 'rangeFrom_L') + num(BOLT, 'range_L')) / 2, y: rider.y });
    e.slowMult = 0;
    return e;
  }

  it('a hand\'s body starts its card on the tick the hold ends, and at its grace\'s end with none', () => {
    const free = makeBed();
    const a = skirmisher(free);
    const hold = free.ctx.ticks(num(BOLT, 'tell_s'));
    expect(hold).toBeGreaterThan(0);
    expect(firstCard(free, a, hold)).toBe(a.onScreenTick + graceTicks(free));

    const bed = makeBed();
    const e = skirmisher(bed);
    bed.step();
    e.holdAttackUntil = e.onScreenTick + graceTicks(bed) + hold;
    expect(firstCard(bed, e, hold)).toBe(e.holdAttackUntil);
  });

  it('a body of the module\'s own cards starts none while it is held, and one once the hold is over', () => {
    const probe = makeBed();
    const own = bodiesOf(probe).find((b) => b.form === 'regular' && bodyDef(probe.data, b.body, b.form).cards.length > 0)!;
    expect(own).toBeDefined();
    const place = (bed: Bed): Enemy => {
      const rider = bed.state.rider.pos;
      const e = bed.put(own.body, own.form, { x: rider.x + nearOf(cardOf('Cut-in')), y: rider.y });
      expect(handOf(e)).toBeUndefined();
      return e;
    };
    const free = makeBed();
    const a = place(free);
    const hold = graceTicks(free);
    const unheld = firstCard(free, a, hold);
    expect(unheld).toBeGreaterThan(0);

    const bed = makeBed();
    const e = place(bed);
    bed.step();
    e.holdAttackUntil = unheld + hold;
    const began = firstCard(bed, e, hold);
    expect(began).toBeGreaterThanOrEqual(e.holdAttackUntil);
  });
});

describe('the share a boss wrote on its helper (Enemy.takenMult)', () => {
  it('a weapon\'s hit lands times the share, and whole with none', () => {
    const bed = makeBed();
    const own = bodiesOf(bed).find((b) => b.form === 'regular')!;
    const rider = bed.state.rider.pos;
    const e = bed.put(own.body, 'helper', { x: rider.x + nearOf(cardOf('Cut-in')), y: rider.y });
    const share = settingNumber('warlord.banner_guard_share');
    expect(share).toBeGreaterThan(0);
    expect(share).toBeLessThan(1);
    // A step's share of its health: three such hits leave it alive.
    const asked = e.maxHp / bed.data.stepHz;
    const hit = (): number => enemies.damage(bed.state, bed.ctx, { enemyId: e.id, amount: asked, weapon: bed.state.meta.start.loadout.starter, crit: false }).dealt;
    expect(hit()).toBe(asked);
    e.takenMult = share;
    expect(hit()).toBe(asked * share);
    delete e.takenMult;
    expect(hit()).toBe(asked);
  });
});

describe('a rally\'s end on the body (Enemy.rallyUntil)', () => {
  it('a War Banner\'s link writes the tick its rally ends on each linked body, and its death takes it off', () => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const RALLY = 'Rally, War Banner';
    const at = num(RALLY, 'range_L') / 2;
    const b = bed.put(bodyId(bed.data, 'LA1', 'Warhorn Herald'), 'regular', { x: rider.x + at, y: rider.y });
    expect(handOf(b)).toBe(banner);
    b.slowMult = 0;
    const ally = bed.put(bodyId(bed.data, 'LA1', 'Boar Raider'), 'regular', { x: b.pos.x, y: b.pos.y + at });
    ally.slowMult = 0;
    let linkedAt = -1;
    bed.step(graceTicks(bed) + bed.ctx.ticks(num(RALLY, 'tell_s') + num(RALLY, 'strike_s')) + 1, () => {
      if (linkedAt < 0 && ally.rallyUntil !== undefined) linkedAt = bed.state.clock.tick;
    });
    expect(linkedAt).toBeGreaterThan(0);
    expect(ally.rallyUntil).toBe(ally.ai['rallyUntil']);
    expect(ally.rallyUntil).toBe(linkedAt + bed.ctx.ticks(num(RALLY, 'linkDuration_s')));
    expect(b.rallyUntil).toBeUndefined();
    enemies.kill(bed.state, bed.ctx, b.id, null);
    expect(ally.rallyUntil).toBeUndefined();
  });
});

describe('where a body is (Enemy.pose)', () => {
  it('a body of the ground carries none', () => {
    const bed = makeBed();
    const own = bodiesOf(bed).find((b) => b.form === 'regular')!;
    const rider = bed.state.rider.pos;
    const e = bed.put(own.body, own.form, { x: rider.x + nearOf(cardOf('Cut-in')), y: rider.y });
    bed.step(graceTicks(bed), () => expect(e.pose).toBeUndefined());
  });

  it('a Flier is in the air, but from the tick its disk goes live to its recovery\'s end', () => {
    const bed = makeBed();
    const DIVE = 'Dive, Flier';
    const rider = bed.state.rider.pos;
    const e = bed.put(bodyId(bed.data, 'LA1', 'Rookery Gargoyle'), 'regular', { x: rider.x + (num(DIVE, 'rangeFrom_L') + num(DIVE, 'range_L')) / 2, y: rider.y });
    const ticks = (name: string): number => bed.ctx.ticks(num(DIVE, name));
    let live = -1;
    const down: number[] = [];
    let after = -1;
    bed.step(graceTicks(bed) + ticks('tell_s') + ticks('strike_s') + ticks('recovery_s') + ticks('tell_s'), () => {
      const tick = bed.state.clock.tick;
      if (live < 0 && hazardsOf(bed, e).some((h) => h.phase === 'live')) live = tick;
      if (e.pose === undefined) down.push(tick);
      else {
        expect(e.pose).toBe('air');
        if (down.length > 0 && after < 0) after = tick;
      }
    });
    expect(live).toBeGreaterThan(0);
    // On the ground from the touch, every tick to the recovery's end, and in the air again after it.
    expect(down[0]).toBe(live);
    expect(after).toBe(down[0]! + down.length);
    expect(down.length).toBeGreaterThanOrEqual(ticks('recovery_s'));
    expect(down.length).toBeLessThanOrEqual(ticks('strike_s') + ticks('recovery_s'));
  });

  it('a Burrower is under on the ticks it is under the soil, and on no other', () => {
    const bed = makeBed();
    const ERUPT = 'Erupt, Burrower';
    const rider = bed.state.rider.pos;
    const e = bed.put(bodyId(bed.data, 'LA2', 'Root Creeper'), 'regular', { x: rider.x + (num(ERUPT, 'digFrom_L') + num(ERUPT, 'digTo_L')) / 2, y: rider.y });
    let under = 0;
    const travel = bed.ctx.ticks(settingNumber('burrower_soil_travel_s'));
    bed.step(graceTicks(bed) + travel + travel + bed.ctx.ticks(num(ERUPT, 'tell_s')), () => {
      expect(e.pose === 'under').toBe(underground(e));
      if (e.pose === 'under') under += 1;
      else expect(e.pose).toBeUndefined();
    });
    expect(under).toBeGreaterThan(0);
  });
});
