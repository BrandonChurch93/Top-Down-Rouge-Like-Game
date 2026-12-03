// The War Banner's hand (ENEMIES-behaviours.md l.408 to l.432): Rally and Marching Rally. Every expected
// number is a card's own measure by its name.
import { describe, expect, it } from 'vitest';
import type { Enemy } from '../../../src/sim/contract/index';
import { banner, eligible, linkedTo, rallyTargets, underCap } from '../../../src/sim/enemies/banner';
import { keysOf, linked } from '../../../src/sim/enemies/hand';
import { num } from '../../../src/sim/enemies/reads';
import { makeHandBed } from './handbed';
import type { HandBed } from './handbed';

const RALLY = 'Rally, War Banner';
const MARCH = 'Marching Rally, elite War Banner';
const LAND = 'LA1';
const BANNER = 'Warhorn Herald';
const ALLY = 'Boar Raider';

/** A Banner at the origin with allies on a line to its right, each a step farther, the first at `first` L. */
function bedWith(form: 'regular' | 'elite', allies: number, first: number): { bed: HandBed; e: Enemy; near: Enemy[] } {
  const bed = makeHandBed([banner]);
  const heading = form === 'elite' ? MARCH : RALLY;
  bed.rider({ x: 0, y: num(heading, 'range_L') * (allies + allies + 1) });
  const e = bed.put(LAND, BANNER, form, { x: 0, y: 0 });
  const near: Enemy[] = [];
  const gap = (num(heading, 'range_L') - first) / (allies + 1);
  for (let i = 0; i < allies; i++) near.push(bed.put(LAND, ALLY, 'regular', { x: first + i * gap, y: 0 }));
  return { bed, e, near };
}

describe('Rally, War Banner', () => {
  it('reads its measures by name', () => {
    for (const name of ['range_L', 'cooldown_s', 'targets', 'tougher_targets', 'tell_s', 'strike_s', 'linkDuration_s', 'recovery_s', 'cap', 'capLater', 'capLaterFromLand']) expect(num(RALLY, name), name).toBeGreaterThan(0);
    for (const name of ['range_L', 'cooldown_s', 'targets', 'tell_s', 'strike_s', 'linkDuration_s', 'refreshAfter_s', 'recovery_s']) expect(num(MARCH, name), name).toBeGreaterThan(0);
    expect(num(RALLY, 'targets')).toBeLessThan(num(RALLY, 'tougher_targets'));
    expect(num(RALLY, 'tougher_targets')).toBeLessThan(num(MARCH, 'targets'));
    expect(num(RALLY, 'range_L')).toBeLessThan(num(MARCH, 'range_L'));
    expect(num(RALLY, 'linkDuration_s')).toBeLessThan(num(MARCH, 'linkDuration_s'));
    expect(num(MARCH, 'refreshAfter_s')).toBeLessThan(num(MARCH, 'linkDuration_s'));
    expect(num(RALLY, 'strike_s')).toBeLessThan(num(RALLY, 'linkDuration_s'));
  });

  it('is the module\'s to move with no ally in its aura, and starts no tell', () => {
    const { bed, e } = bedWith('regular', 0, 0);
    const far = bed.put(LAND, ALLY, 'regular', { x: num(RALLY, 'range_L') + num(RALLY, 'range_L'), y: 0 });
    expect(banner.think(bed.state, bed.ctx, e, bed.host)).toBe('free');
    expect(keysOf(e).st).toBe('move');
    far.pos = { x: num(RALLY, 'range_L'), y: 0 };
    expect(banner.think(bed.state, bed.ctx, e, bed.host)).toBe('busy');
    expect(keysOf(e).st).toBe('tell');
  });

  it('lays a neutral outline for its tell and no danger, then links its count of the nearest regulars for the link\'s time', () => {
    const { bed, e, near } = bedWith('regular', num(RALLY, 'targets') + 1, num(RALLY, 'range_L') / 2);
    const { state, ctx } = bed;
    const k = keysOf(e);
    bed.step();
    expect(k.st).toBe('tell');
    expect(state.hazards.length).toBe(1);
    const outline = state.hazards[0]!;
    expect([outline.id, outline.phase, outline.raw, outline.own['effect'], outline.own['hand']]).toEqual([k.hz, 'tell', 0, 'none', 'banner.outline']);
    expect(outline.shape).toEqual({ kind: 'circle', x: 0, y: 0, r: num(RALLY, 'range_L') });
    expect([outline.liveAt, outline.endAt]).toEqual([state.clock.tick + ctx.ticks(num(RALLY, 'tell_s')), state.clock.tick + ctx.ticks(num(RALLY, 'tell_s'))]);
    // The rider in the outline: it never hurts.
    bed.rider({ x: 0, y: num(RALLY, 'range_L') / 2 });
    bed.step(ctx.ticks(num(RALLY, 'tell_s')) - 1, () => expect(bed.links).toEqual([]));
    bed.step();
    expect(k.st).toBe('strike');
    const until = state.clock.tick + ctx.ticks(num(RALLY, 'linkDuration_s'));
    expect(bed.links).toEqual([{ by: e.id, targets: near.slice(0, num(RALLY, 'targets')).map((o) => o.id), until, speedOnly: false }]);
    expect(near.map((o) => linkedTo(state, o))).toEqual(near.map((_, i) => (i < num(RALLY, 'targets') ? e.id : -1)));
    expect(bed.touches).toEqual([]);
    expect(state.hazards).toEqual([]);
    // The strike, the recovery, then the cooldown from the recovery's end.
    bed.step(ctx.ticks(num(RALLY, 'strike_s')));
    expect(k.st).toBe('recover');
    bed.step(ctx.ticks(num(RALLY, 'recovery_s')));
    expect(k.st).toBe('move');
    expect(k.cds[0]).toBe(state.clock.tick + ctx.ticks(num(RALLY, 'cooldown_s')));
    // The links end by the clock: a body is unbuffed again at their end, and no sooner.
    state.clock.tick = until - 1;
    expect(linkedTo(state, near[0]!)).toBe(e.id);
    expect(eligible(state, near[0]!)).toBe(false);
    state.clock.tick = until;
    expect(linkedTo(state, near[0]!)).toBe(-1);
    expect(eligible(state, near[0]!)).toBe(true);
    expect(bed.links.length).toBe(1);
  });

  it('takes one more target on a tougher level', () => {
    const { bed, e, near } = bedWith('regular', num(RALLY, 'tougher_targets') + 1, num(RALLY, 'range_L') / 2);
    const { state, ctx, data } = bed;
    expect(rallyTargets(state, ctx, e).length).toBe(num(RALLY, 'targets'));
    state.meta.level = { ...state.meta.level, level: data.number('tier2_from_level') };
    expect(rallyTargets(state, ctx, e)).toEqual(near.slice(0, num(RALLY, 'tougher_targets')));
  });

  it('links only living regulars on the ground with no link: no elite, Banner, Sapper, Plunderer, flier, burrower or child', () => {
    const { bed, e } = bedWith('regular', 0, 0);
    const { state, ctx } = bed;
    const at = { x: num(RALLY, 'range_L') / 2, y: 0 };
    const ally = bed.put(LAND, ALLY, 'regular', at);
    const no = [
      bed.put(LAND, ALLY, 'elite', at), bed.put(LAND, BANNER, 'regular', at), bed.put(LAND, 'Siege Sapper', 'regular', at), bed.put(LAND, 'Camp Looter', 'regular', at),
      bed.put(LAND, 'Rookery Gargoyle', 'regular', at), bed.put('LA2', 'Root Creeper', 'regular', at), bed.put(LAND, 'Carrion Crow-Swarm', 'event', at),
    ];
    const child = bed.put(LAND, ALLY, 'regular', at);
    child.ai['parent'] = e.id;
    const summon = bed.put(LAND, ALLY, 'regular', at);
    summon.ai['summon'] = { by: e.id, graceUntil: 0 };
    const dead = bed.put(LAND, ALLY, 'regular', at);
    dead.gone = true;
    const beyond = bed.put(LAND, ALLY, 'regular', { x: num(RALLY, 'range_L') + at.x, y: 0 });
    const pet = bed.put(LAND, ALLY, 'regular', at);
    pet.owner = 'boss';
    // A body another hand's rally holds (the module's own record of Host.link): linked until that link ends.
    const held = bed.put(LAND, ALLY, 'regular', at);
    held.ai['rallyUntil'] = state.clock.tick + 1;
    expect([linked(state, held), eligible(state, held)]).toEqual([true, false]);
    held.ai['rallyUntil'] = state.clock.tick;
    expect([linked(state, held), eligible(state, held)]).toEqual([false, true]);
    held.gone = true;
    for (const o of [...no, child, summon, dead, pet]) expect(eligible(state, o), o.role).toBe(false);
    expect(eligible(state, beyond)).toBe(true);
    expect(rallyTargets(state, ctx, e)).toEqual([ally]);
    // Ties by arrival: of two bodies at one distance the one that came first.
    const twin = bed.put(LAND, ALLY, 'regular', { x: 0 - at.x, y: 0 });
    expect(rallyTargets(state, ctx, e)).toEqual([ally, twin]);
  });

  it('holds one cast at a time, two from the later land where the auras do not overlap', () => {
    const casting = (later: boolean, apart: number): number => {
      const bed = makeHandBed([banner]);
      if (later) bed.state.meta.level = { ...bed.state.meta.level, land: num(RALLY, 'capLaterFromLand') };
      bed.rider({ x: 0, y: apart + apart + num(RALLY, 'range_L') });
      const all: Enemy[] = [];
      for (let i = 0; i <= num(RALLY, 'capLater'); i++) {
        all.push(bed.put(LAND, BANNER, 'regular', { x: i * apart, y: 0 }));
        bed.put(LAND, ALLY, 'regular', { x: i * apart, y: num(RALLY, 'range_L') / 2 });
      }
      expect(underCap(bed.state, all[0]!)).toBe(true);
      bed.step();
      return all.filter((o) => keysOf(o).st === 'tell').length;
    };
    const wide = num(RALLY, 'range_L') + num(RALLY, 'range_L');
    expect([casting(false, wide), casting(true, wide), casting(true, num(RALLY, 'range_L') / 2)]).toEqual([num(RALLY, 'cap'), num(RALLY, 'capLater'), num(RALLY, 'cap')]);
  });

  it('snaps every link when the Banner is killed, and starts none while the host refuses', () => {
    const { bed, e, near } = bedWith('regular', 1, num(RALLY, 'range_L') / 2);
    const { state, ctx } = bed;
    bed.allow.start = false;
    bed.step();
    expect(keysOf(e).st).toBe('move');
    bed.allow.start = true;
    bed.step(1 + ctx.ticks(num(RALLY, 'tell_s')));
    expect(linkedTo(state, near[0]!)).toBe(e.id);
    bed.kill(e);
    expect(bed.unlinks).toEqual([e.id]);
    expect(linkedTo(state, near[0]!)).toBe(-1);
    expect(eligible(state, near[0]!)).toBe(true);
  });

  it('loses its cast when it is killed in the tell: no link', () => {
    const { bed, e, near } = bedWith('regular', 1, num(RALLY, 'range_L') / 2);
    bed.step();
    bed.kill(e);
    bed.step(bed.ctx.ticks(num(RALLY, 'tell_s')) + 1);
    expect(bed.links).toEqual([]);
    expect(bed.state.hazards).toEqual([]);
    expect(linkedTo(bed.state, near[0]!)).toBe(-1);
  });
});

describe('Marching Rally, elite War Banner', () => {
  it('links its count in its wider aura for its longer time, and refreshes the live links once, with no new link', () => {
    const { bed, e, near } = bedWith('elite', num(MARCH, 'targets') + 1, num(RALLY, 'range_L'));
    const { state, ctx } = bed;
    const k = keysOf(e);
    bed.step();
    expect(k.st).toBe('tell');
    expect(state.hazards[0]!.shape).toEqual({ kind: 'circle', x: 0, y: 0, r: num(MARCH, 'range_L') });
    expect(state.hazards[0]!.raw).toBe(0);
    bed.step(ctx.ticks(num(MARCH, 'tell_s')));
    const at = state.clock.tick;
    const until = at + ctx.ticks(num(MARCH, 'linkDuration_s'));
    const linked = near.slice(0, num(MARCH, 'targets'));
    expect(bed.links).toEqual([{ by: e.id, targets: linked.map((o) => o.id), until, speedOnly: false }]);
    // One linked body dies before the pulse; a new body walks into the aura.
    linked[0]!.gone = true;
    const late = bed.put(LAND, ALLY, 'regular', { x: 0, y: num(RALLY, 'range_L') / 2 });
    bed.step(ctx.ticks(num(MARCH, 'refreshAfter_s')) - 1);
    expect(bed.links.length).toBe(1);
    bed.step();
    expect(bed.links.length).toBe(1 + 1);
    expect(bed.links[1]).toEqual({ by: e.id, targets: linked.slice(1).map((o) => o.id), until, speedOnly: false });
    expect(linkedTo(state, late)).toBe(-1);
    // No second pulse; the cooldown runs from the recovery's end.
    bed.step(until - state.clock.tick);
    expect(bed.links.filter((l) => l.until === until).length).toBe(1 + 1);
    expect(k.cds[0]).toBe(at + ctx.ticks(num(MARCH, 'strike_s')) + ctx.ticks(num(MARCH, 'recovery_s')) + ctx.ticks(num(MARCH, 'cooldown_s')));
  });

  it('cancels its refresh when it is killed', () => {
    const { bed, e } = bedWith('elite', 1, num(RALLY, 'range_L'));
    const { ctx } = bed;
    bed.step(1 + ctx.ticks(num(MARCH, 'tell_s')));
    expect(bed.links.length).toBe(1);
    bed.kill(e);
    bed.step(ctx.ticks(num(MARCH, 'refreshAfter_s')) + 1);
    expect(bed.links.length).toBe(1);
    expect(bed.unlinks).toEqual([e.id]);
  });
});
