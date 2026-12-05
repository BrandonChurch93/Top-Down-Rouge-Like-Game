// The Sapper's hand (ENEMIES-behaviours.md l.274 to l.309): Lit Fuse, Deep Fuse, Dead Fuse. Every expected
// number is the card's own measure by its name or a setting of the data.
import { describe, expect, it } from 'vitest';
import type { Enemy } from '../../../src/sim/contract/index';
import { keysOf } from '../../../src/sim/enemies/hand';
import { classesOf, classOf, marked, num } from '../../../src/sim/enemies/reads';
import { blastRadius, deadRadius, sapper } from '../../../src/sim/enemies/sapper';
import { NEUTRAL_MARK_KINDS } from '../../../src/sim/contract/index';
import { RIDE_LIMIT_MS, makeHandBed } from './handbed';
import type { HandBed } from './handbed';

const LIT = 'Lit Fuse, Sapper';
const DEEP = 'Deep Fuse, elite Sapper';
const DEAD = 'Dead Fuse, Sapper killed by the player or by another Sapper before a live blast';
const LAND = 'LA1';
const BODY = 'Siege Sapper';

function bedWith(form: 'regular' | 'elite', x: number): { bed: HandBed; e: Enemy } {
  const bed = makeHandBed([sapper]);
  bed.rider({ x: 0, y: 0 });
  return { bed, e: bed.put(LAND, BODY, form, { x, y: 0 }) };
}

describe('Lit Fuse, Sapper', () => {
  it('reads its measures by name', () => {
    for (const name of ['range_L', 'tell_s', 'strike_s', 'radius_L', 'tougher_radius_L', 'cap', 'capLater', 'capLaterFromLand']) expect(num(LIT, name), name).toBeGreaterThan(0);
    expect(num(LIT, 'tougher_radius_L')).toBeGreaterThan(num(LIT, 'radius_L'));
    expect(num(LIT, 'cap')).toBeLessThan(num(LIT, 'capLater'));
    expect(classOf(LIT)).toBe('Heavy');
    expect(marked(LIT, true)).toBe(true);
  });

  it('runs free until the rider is in reach, then roots and lays its ring for the whole tell', () => {
    const { bed, e } = bedWith('regular', num(LIT, 'range_L') + num(LIT, 'radius_L'));
    const { state, ctx } = bed;
    expect(sapper.think(state, ctx, e, bed.host)).toBe('free');
    expect(state.hazards).toEqual([]);
    e.pos = { x: num(LIT, 'range_L'), y: 0 };
    bed.step();
    const k = keysOf(e);
    expect(k.st).toBe('tell');
    const armedAt = state.clock.tick;
    const ring = bed.hazardsOf(e);
    expect(ring.length).toBe(1);
    expect(ring[0]!.phase).toBe('tell');
    expect(ring[0]!.shape).toEqual({ kind: 'circle', x: e.pos.x, y: e.pos.y, r: num(LIT, 'radius_L') });
    expect(ring[0]!.class).toBe(classOf(LIT));
    expect(ring[0]!.liveAt).toBe(armedAt + ctx.ticks(num(LIT, 'tell_s')));
    expect(ring[0]!.endAt).toBe(ring[0]!.liveAt + ctx.ticks(num(LIT, 'strike_s')));
    // Rooted: the rider rides off and the Sapper stays, its ring where it was laid.
    const was = { ...e.pos };
    bed.rider({ x: -num(LIT, 'radius_L'), y: 0 });
    bed.step(ctx.ticks(num(LIT, 'tell_s')) - 1, () => {
      expect(e.pos).toEqual(was);
      expect(bed.hazardsOf(e).map((h) => h.phase)).toEqual(['tell']);
    });
    expect(bed.touches).toEqual([]);
    expect(e.gone).toBe(false);
  });

  it('goes off at the tell\'s end: hurts the rider in the disk once, strikes the bodies in it, and dies of it', () => {
    const { bed, e } = bedWith('regular', num(LIT, 'range_L'));
    const { state, ctx } = bed;
    const near = bed.put(LAND, 'Boar Raider', 'regular', { x: e.pos.x + num(LIT, 'radius_L'), y: 0 });
    const out = bed.put(LAND, 'Boar Raider', 'regular', { x: e.pos.x, y: num(LIT, 'radius_L') + near.hurtRadius + near.radius });
    bed.step();
    const armedAt = state.clock.tick;
    bed.step(ctx.ticks(num(LIT, 'tell_s')));
    expect(state.clock.tick).toBe(armedAt + ctx.ticks(num(LIT, 'tell_s')));
    expect(bed.perished).toEqual([e.id]);
    expect(bed.touches.map((t) => [t.tick, t.class])).toEqual([[state.clock.tick, classOf(LIT)]]);
    expect(bed.hurts.map((h) => [h.target, h.cls, h.by])).toEqual([[near.id, classOf(LIT), e.id]]);
    expect(out.hp).toBe(out.maxHp);
    // A self-detonation plays no Dead Fuse; the blast is gone when its time is over.
    bed.step(ctx.ticks(num(LIT, 'strike_s')));
    expect(state.hazards).toEqual([]);
    expect(bed.touches.length).toBe(1);
  });

  it('is live for the strike\'s whole time for a rider that rides in late, and no longer', () => {
    for (const late of [false, true]) {
      const { bed, e } = bedWith('regular', num(LIT, 'range_L'));
      const { ctx } = bed;
      bed.step();
      const k = keysOf(e);
      const liveAt = k.until;
      bed.rider({ x: e.pos.x, y: num(LIT, 'radius_L') + num(LIT, 'range_L') });
      bed.step(ctx.ticks(num(LIT, 'tell_s')) + ctx.ticks(num(LIT, 'strike_s')) - (late ? 0 : 1) - 1);
      bed.rider({ x: e.pos.x, y: 0 });
      bed.step();
      expect(bed.state.clock.tick).toBe(liveAt + ctx.ticks(num(LIT, 'strike_s')) - (late ? 0 : 1));
      expect(bed.touches.length).toBe(late ? 0 : 1);
    }
  });

  it('lights one fuse at a time on an early land; on a late land a second only where the disks do not overlap', () => {
    const armedOf = (land: number, gap: number): number => {
      const bed = makeHandBed([sapper]);
      bed.state.meta.level = { ...bed.state.meta.level, land };
      bed.rider({ x: 0, y: 0 });
      // Both in reach of the rider, a gap apart.
      const a = bed.put(LAND, BODY, 'regular', { x: 0, y: gap / 2 });
      const b = bed.put(LAND, BODY, 'regular', { x: 0, y: -gap / 2 });
      bed.step(bed.ctx.ticks(num(LIT, 'tell_s')) - 1);
      return [a, b].filter((o) => keysOf(o).st === 'tell').length;
    };
    const apart = num(LIT, 'radius_L') + num(LIT, 'radius_L');
    expect(apart / 2).toBeLessThanOrEqual(num(LIT, 'range_L'));
    expect(armedOf(num(LIT, 'capLaterFromLand') - 1, apart)).toBe(num(LIT, 'cap'));
    expect(armedOf(num(LIT, 'capLaterFromLand'), apart)).toBe(num(LIT, 'capLater'));
    expect(armedOf(num(LIT, 'capLaterFromLand'), apart / 2)).toBe(num(LIT, 'cap'));
  });

  it('takes the tougher tier\'s radius, and its ring leaves with a body that is removed before the blast', () => {
    const { bed, e } = bedWith('regular', num(LIT, 'range_L'));
    bed.state.meta.level = { ...bed.state.meta.level, level: bed.data.number('tier2_from_level') };
    expect(blastRadius(bed.state, bed.ctx, e)).toBe(num(LIT, 'tougher_radius_L'));
    bed.step();
    expect(bed.hazardsOf(e)[0]!.shape).toMatchObject({ r: num(LIT, 'tougher_radius_L') });
    sapper.leave(bed.state, bed.ctx, e);
    expect(bed.hazardsOf(e).map((h) => h.phase)).toEqual(['spent']);
  });
});

describe('Deep Fuse, elite Sapper', () => {
  it('reads its measures by name', () => {
    for (const name of ['range_L', 'tell_s', 'radius_L', 'coreRadius_L', 'strike_s']) expect(num(DEEP, name), name).toBeGreaterThan(0);
    expect(num(DEEP, 'coreRadius_L')).toBeLessThan(num(DEEP, 'radius_L'));
    expect(num(DEEP, 'tell_s')).toBeGreaterThan(num(LIT, 'tell_s'));
    expect(classesOf(DEEP)).toEqual(['Heavy', 'Hit']);
  });

  it('lays both zones from the tell\'s first tick, and deals the core\'s class in the core, the outer\'s outside it, never both', () => {
    const hurt = bedWith('elite', 0).bed.data.number('rider_hurt_radius_L');
    for (const zone of [0, 1]) {
      const { bed, e } = bedWith('elite', num(DEEP, 'range_L'));
      const { state, ctx } = bed;
      bed.step();
      const k = keysOf(e);
      expect(k.st).toBe('tell');
      const zones = bed.hazardsOf(e);
      expect(zones.map((h) => [h.phase, h.class])).toEqual(classesOf(DEEP).map((c) => ['tell', c]));
      expect(zones[0]!.shape).toEqual({ kind: 'circle', x: e.pos.x, y: e.pos.y, r: num(DEEP, 'coreRadius_L') });
      expect(zones[1]!.shape).toEqual({ kind: 'ring', x: e.pos.x, y: e.pos.y, rInner: num(DEEP, 'coreRadius_L'), rOuter: num(DEEP, 'radius_L') });
      expect(k.until - state.clock.tick).toBe(ctx.ticks(num(DEEP, 'tell_s')));
      // In the core where its hurt circle crosses the core's rim (both zones touch it); or clear of the core.
      bed.rider({ x: e.pos.x, y: zone === 0 ? num(DEEP, 'coreRadius_L') : num(DEEP, 'coreRadius_L') + hurt + hurt });
      bed.step(ctx.ticks(num(DEEP, 'tell_s')));
      expect(bed.perished).toEqual([e.id]);
      bed.step(ctx.ticks(num(DEEP, 'strike_s')));
      expect(bed.touches.map((t) => t.class)).toEqual([classesOf(DEEP)[zone]]);
      expect(state.hazards).toEqual([]);
    }
  });

  it('strikes a body in the core with the core\'s class and a body in the outer area with the outer\'s', () => {
    const { bed, e } = bedWith('elite', num(DEEP, 'range_L'));
    const inCore = bed.put(LAND, 'Boar Raider', 'regular', { x: e.pos.x, y: num(DEEP, 'coreRadius_L') });
    const outer = bed.put(LAND, 'Boar Raider', 'regular', { x: e.pos.x, y: -num(DEEP, 'radius_L') });
    bed.rider({ x: 0, y: num(DEEP, 'radius_L') + num(DEEP, 'radius_L') });
    e.pos = { x: 0, y: num(DEEP, 'radius_L') + num(DEEP, 'radius_L') + num(DEEP, 'range_L') };
    inCore.pos = { x: e.pos.x, y: e.pos.y + num(DEEP, 'coreRadius_L') };
    outer.pos = { x: e.pos.x + num(DEEP, 'radius_L'), y: e.pos.y };
    bed.step(1 + bed.ctx.ticks(num(DEEP, 'tell_s')));
    expect(bed.hurts.map((h) => [h.target, h.cls])).toEqual([[inCore.id, classesOf(DEEP)[0]], [outer.id, classesOf(DEEP)[1]]]);
  });
});

describe('Dead Fuse', () => {
  it('reads its measures by name', () => {
    for (const name of ['chainDelay_s', 'strike_s', 'radius_L', 'tougher_radius_L', 'eliteRadius_L']) expect(num(DEAD, name), name).toBeGreaterThan(0);
    expect(classOf(DEAD)).toBe('Heavy');
    expect(num(DEAD, 'radius_L')).toBe(num(LIT, 'radius_L'));
    expect(num(DEAD, 'eliteRadius_L')).toBe(num(DEEP, 'radius_L'));
  });

  it('pops at once where a Sapper is killed, armed or not: enemies only, and the armed ring is gone', () => {
    for (const armed of [false, true]) {
      const { bed, e } = bedWith('regular', armed ? num(LIT, 'range_L') : num(LIT, 'range_L') + num(LIT, 'radius_L'));
      const { state, ctx } = bed;
      const near = bed.put(LAND, 'Boar Raider', 'regular', { x: e.pos.x, y: num(DEAD, 'radius_L') });
      bed.step();
      expect(keysOf(e).st).toBe(armed ? 'tell' : 'move');
      // The rider stands in the disk: nothing of this branch may touch it.
      bed.rider({ x: e.pos.x, y: 0 });
      bed.kill(e);
      expect(bed.hurts.map((h) => [h.tick, h.target, h.cls, h.by])).toEqual([[state.clock.tick, near.id, classOf(DEAD), -1]]);
      const pop = bed.hazardsOf(e).filter((h) => h.phase !== 'spent');
      expect(pop.length).toBe(1);
      expect(pop[0]!.own['effect']).toBe('none');
      expect(pop[0]!.shape).toEqual({ kind: 'circle', x: e.pos.x, y: e.pos.y, r: num(DEAD, 'radius_L') });
      expect(pop[0]!.endAt - state.clock.tick).toBe(ctx.ticks(num(DEAD, 'strike_s')));
      bed.step(ctx.ticks(num(LIT, 'tell_s')) + ctx.ticks(num(LIT, 'strike_s')), () => expect(state.hazards.every((h) => h.phase === 'tell')).toBe(true));
      expect(bed.touches).toEqual([]);
      expect(state.hazards).toEqual([]);
      expect(bed.hurts.length).toBe(1);
    }
  });

  it('chains through the Sappers it kills, a link\'s delay apart, each once', () => {
    const bed = makeHandBed([sapper]);
    const { state, ctx } = bed;
    const far = num(LIT, 'range_L') + num(LIT, 'radius_L');
    bed.rider({ x: -far - far, y: 0 });
    // Three in a row, each in reach of the next one's pop and out of reach of the one after.
    const row = [0, 1, 2].map((i) => bed.put(LAND, BODY, 'regular', { x: 0, y: i * num(DEAD, 'radius_L') }));
    // The bed's strike of the strongest class of the list kills the weakest health; a Sapper's is set to it.
    for (const s of row) s.hp = bed.data.number('hp_fodder') / 2;
    bed.step();
    const t0 = state.clock.tick;
    bed.kill(row[0]!);
    expect(bed.hurts.map((h) => [h.tick, h.target, h.killed])).toEqual([[t0, row[1]!.id, true]]);
    const delay = ctx.ticks(num(DEAD, 'chainDelay_s'));
    bed.step(delay - 1);
    expect(bed.hurts.length).toBe(1);
    bed.step();
    expect(bed.hurts.map((h) => [h.tick, h.target, h.killed])).toEqual([[t0, row[1]!.id, true], [t0 + delay, row[2]!.id, true]]);
    bed.step(delay + ctx.ticks(num(DEAD, 'strike_s')));
    // The last pop found no one: no loop back to the dead.
    expect(bed.hurts.length).toBe(2);
    expect(bed.touches).toEqual([]);
    expect(state.hazards).toEqual([]);
  });

  it('names its neutral mark a spark, on the pop of a direct kill and on a link\'s wait (l.303; the contract\'s R71, HazardMark.kind)', { timeout: RIDE_LIMIT_MS }, () => {
    const SPARK = NEUTRAL_MARK_KINDS.find((k) => k === 'spark')!;
    const bed = makeHandBed([sapper]);
    const { state } = bed;
    const far = num(LIT, 'range_L') + num(LIT, 'radius_L');
    bed.rider({ x: -far - far, y: 0 });
    // Two in a row: the second in reach of the first one's pop, and weak enough to die by it.
    const row = [0, 1].map((i) => bed.put(LAND, BODY, 'regular', { x: 0, y: i * num(DEAD, 'radius_L') }));
    row[1]!.hp = bed.data.number('hp_fodder') / 2;
    bed.step();
    const t0 = state.clock.tick;
    bed.kill(row[0]!);
    for (const s of row) {
      const pops = bed.hazardsOf(s).filter((h) => h.phase !== 'spent');
      expect(pops.length).toBe(1);
      // The rule of the neutral words (types.ts l.859): only on a hazard that has an effect.
      expect(pops[0]!.effect).toBe('none');
      expect(pops[0]!.mark).toEqual({ kind: SPARK, shape: { ...pops[0]!.shape }, from: t0 });
    }
  });

  it('takes the elite\'s radius for an elite and the tougher tier\'s for a regular', () => {
    const { bed, e } = bedWith('elite', num(DEEP, 'range_L'));
    expect(deadRadius(bed.state, bed.ctx, e)).toBe(num(DEAD, 'eliteRadius_L'));
    const regular = bed.put(LAND, BODY, 'regular', { x: 0, y: 0 });
    expect(deadRadius(bed.state, bed.ctx, regular)).toBe(num(DEAD, 'radius_L'));
    bed.state.meta.level = { ...bed.state.meta.level, level: bed.data.number('tier2_from_level') };
    expect(deadRadius(bed.state, bed.ctx, regular)).toBe(num(DEAD, 'tougher_radius_L'));
    expect(deadRadius(bed.state, bed.ctx, e)).toBe(num(DEAD, 'eliteRadius_L'));
  });
});
