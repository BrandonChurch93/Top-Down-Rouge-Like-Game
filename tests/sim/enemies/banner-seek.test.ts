// The War Banner's seeking (game-plan/ENEMIES-behaviours.md l.410), row O36: "Medium, Slow, seeks the middle
// of the nearest group of eligible regulars within 3.50 L, or follows the rider at Slow until a group forms.
// Stop outside the rider's 1.25 L circle if allies block retreat; inside that circle move directly away in a
// free direction." One test a clause. Every expected number is the data's by its name: the two measures of
// the line (`seekWithin_L`, `riderCircle_L`, on each of the Banner's two cards: the data's DV33), the
// card's own, a gait's stride as the host gives it.
// No clause is skipped: a name lost from the data is red here (num throws), in the tests and in the hand.
import { describe, expect, it } from 'vitest';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { banner } from '../../../src/sim/enemies/banner';
import { keysOf } from '../../../src/sim/enemies/hand';
import { num } from '../../../src/sim/enemies/reads';
import { makeHandBed } from './handbed';
import type { HandBed } from './handbed';

const RALLY = 'Rally, War Banner';
const MARCH = 'Marching Rally, elite War Banner';
const LAND = 'LA1';
const BANNER = 'Warhorn Herald';
const ALLY = 'Boar Raider';

type Form = 'regular' | 'elite';
const cardOf = (form: Form) => (form === 'elite' ? MARCH : RALLY);
/** "within 3.50 L" (l.410): on each of the Banner's two cards. */
const seek = (form: Form = 'regular') => num(cardOf(form), 'seekWithin_L');
/** "the rider's 1.25 L circle" (l.410): on each of the Banner's two cards. */
const circle = (form: Form = 'regular') => num(cardOf(form), 'riderCircle_L');
/** The aura of the card: an eligible unlinked ally inside it begins the card (l.414, l.425). */
const aura = (form: Form = 'regular') => num(cardOf(form), 'range_L');

const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
/** One tick's way at the Banner's gait (l.410, "Slow"). */
const stride = (bed: HandBed, e: Enemy) => bed.host.stride(e, 'Slow');
/** A length well under a stride. */
const hair = (bed: HandBed, e: Enemy) => stride(bed, e) / 2;
/** A place between the aura's edge and the seeking's: in the group, and no target of a rally yet. */
const between = (form: Form = 'regular') => (aura(form) + seek(form)) / 2;

/** A Banner at the origin, the rider far below it (beyond every measure of the line). */
function bedOf(form: Form = 'regular'): { bed: HandBed; e: Enemy } {
  const bed = makeHandBed([banner]);
  bed.rider({ x: 0, y: -(seek(form) + seek(form) + seek(form)) });
  const e = bed.put(LAND, BANNER, form, { x: 0, y: 0 });
  return { bed, e };
}
const ally = (bed: HandBed, pos: Vec) => bed.put(LAND, ALLY, 'regular', pos);
const think = (bed: HandBed, e: Enemy) => banner.think(bed.state, bed.ctx, e, bed.host);
const speedOf = (bed: HandBed, e: Enemy) => far(e.vel, { x: 0, y: 0 }) / bed.data.stepHz;

describe('The War Banner\'s seeking (ENEMIES-behaviours.md l.410)', () => {
  it('reads the two measures of its line by name, on each of its two cards, and the circle lies inside the range', () => {
    for (const form of ['regular', 'elite'] as const) {
      expect(circle(form), form).toBeGreaterThan(0);
      expect(seek(form), form).toBeGreaterThan(circle(form));
    }
  });

  // "or follows the rider at Slow until a group forms."
  it('follows the rider until a group forms: with no eligible regular within the range it is the module\'s to move, and one at the range\'s edge is a group', () => {
    const { bed, e } = bedOf();
    const o = ally(bed, { x: seek() + hair(bed, e), y: 0 });
    expect(think(bed, e)).toBe('free');
    expect(e.pos).toEqual({ x: 0, y: 0 });
    o.pos = { x: seek(), y: 0 };
    expect(think(bed, e)).toBe('busy');
    expect(e.pos.x).toBeCloseTo(stride(bed, e));
    expect(e.pos.y).toBeCloseTo(0);
  });

  // "eligible regulars": the Rally's own list (l.414), "No bosses, lords, elites, other Banners, ... pets or children."
  it('a body a rally never links forms no group: another Banner, an elite, a child', () => {
    const { bed, e } = bedOf();
    bed.put(LAND, BANNER, 'regular', { x: between(), y: 0 });
    bed.put(LAND, ALLY, 'elite', { x: -between(), y: 0 });
    ally(bed, { x: 0, y: between() }).ai['parent'] = e.id;
    expect(think(bed, e)).toBe('free');
    expect(e.pos).toEqual({ x: 0, y: 0 });
  });

  // "seeks the middle of the nearest group of eligible regulars within 3.50 L", "Slow".
  it('seeks the middle of the group at Slow: a stride a tick toward the mean of their places, and no card begins on the way', () => {
    const { bed, e } = bedOf();
    const m = between();
    const h = (seek() - m) / 2;
    ally(bed, { x: m, y: h });
    ally(bed, { x: m, y: -h });
    ally(bed, { x: m, y: -h });
    const middle = { x: m, y: (h - h - h) / 3 };
    const d = far(e.pos, middle);
    expect(think(bed, e)).toBe('busy');
    expect(keysOf(e).st).toBe('move');
    expect(e.pos.x).toBeCloseTo((middle.x / d) * stride(bed, e));
    expect(e.pos.y).toBeCloseTo((middle.y / d) * stride(bed, e));
    expect(speedOf(bed, e)).toBeCloseTo(stride(bed, e));
    expect(bed.state.hazards).toEqual([]);
  });

  it('the group is the regulars within the range and no other: one a hair beyond it does not draw the middle', () => {
    const { bed, e } = bedOf();
    ally(bed, { x: between(), y: 0 });
    ally(bed, { x: 0, y: seek() + hair(bed, e) });
    expect(think(bed, e)).toBe('busy');
    expect(e.pos.x).toBeCloseTo(stride(bed, e));
    expect(e.pos.y).toBeCloseTo(0);
  });

  // l.414 says "An eligible unbuffed ally": eligible and unbuffed are two words, and l.410 says the first alone.
  it('a linked regular is still of the group: the Banner stays with the pack it has rallied', () => {
    const { bed, e } = bedOf();
    const o = ally(bed, { x: between(), y: 0 });
    o.ai['rally'] = { by: e.id, until: bed.state.clock.tick + bed.ctx.ticks(num(RALLY, 'linkDuration_s')) };
    expect(think(bed, e)).toBe('busy');
    expect(e.pos.x).toBeCloseTo(stride(bed, e));
  });

  it('walks toward the group until an eligible unlinked ally is inside its aura, and there its Rally begins and it stands', () => {
    const { bed, e } = bedOf();
    const o = ally(bed, { x: between(), y: 0 });
    let before = e.pos.x;
    expect(bed.until(() => {
      if (keysOf(e).st === 'tell') return true;
      expect(e.pos.x - before).toBeCloseTo(stride(bed, e));
      before = e.pos.x;
      return false;
    })).toBe(true);
    expect(far(e.pos, o.pos)).toBeLessThanOrEqual(aura());
    expect(far(e.pos, o.pos)).toBeGreaterThan(aura() - stride(bed, e) - stride(bed, e));
    expect(e.vel).toEqual({ x: 0, y: 0 });
  });

  it('comes to the middle and stands on it: no step past it, none after', () => {
    const { bed, e } = bedOf();
    bed.allow.start = false;
    const m = between();
    ally(bed, { x: m, y: 0 });
    bed.step(Math.ceil(m / stride(bed, e)) + 1);
    expect(e.pos.x).toBeCloseTo(m);
    expect(e.pos.y).toBeCloseTo(0);
    expect(e.vel).toEqual({ x: 0, y: 0 });
    expect(think(bed, e)).toBe('busy');
    expect(e.pos.x).toBeCloseTo(m);
  });

  // "Stop outside the rider's 1.25 L circle".
  it('following the rider, it stops outside his circle: where a stride would end inside it, it stands; a stride farther out it is the module\'s to move', () => {
    const { bed, e } = bedOf();
    bed.rider({ x: 0, y: -(circle() + hair(bed, e)) });
    expect(think(bed, e)).toBe('busy');
    expect(e.pos).toEqual({ x: 0, y: 0 });
    expect(e.vel).toEqual({ x: 0, y: 0 });
    bed.rider({ x: 0, y: -(circle() + stride(bed, e) + hair(bed, e)) });
    expect(think(bed, e)).toBe('free');
  });

  it('seeking a group, it takes no step into the rider\'s circle: it stands at its edge', () => {
    const { bed, e } = bedOf();
    const steps = 3;
    // The rider on the way to the group, his circle a few strides ahead.
    bed.rider({ x: circle() + steps * stride(bed, e) + hair(bed, e), y: 0 });
    ally(bed, { x: between(), y: 0 });
    bed.step(steps + steps, () => expect(far(e.pos, bed.state.rider.pos)).toBeGreaterThanOrEqual(circle()));
    expect(e.pos.x).toBeCloseTo(steps * stride(bed, e));
    expect(e.vel).toEqual({ x: 0, y: 0 });
    expect(keysOf(e).st).toBe('move');
  });

  // "inside that circle move directly away in a free direction."
  it('inside the rider\'s circle it moves directly away from him at Slow, a group or none', () => {
    for (const grouped of [false, true]) {
      const { bed, e } = bedOf();
      bed.allow.start = false;
      bed.rider({ x: 0, y: -(circle() / 2) });
      if (grouped) ally(bed, { x: -between(), y: 0 });
      expect(think(bed, e)).toBe('busy');
      expect(e.pos.x).toBeCloseTo(0);
      expect(e.pos.y).toBeCloseTo(stride(bed, e));
      expect(speedOf(bed, e)).toBeCloseTo(stride(bed, e));
    }
  });

  it('inside the circle, to its last hair: a hair inside it moves away, on the edge it does not', () => {
    const { bed, e } = bedOf();
    bed.rider({ x: 0, y: -(circle() - hair(bed, e)) });
    think(bed, e);
    expect(e.pos.y).toBeCloseTo(stride(bed, e));
    const edge = bedOf();
    edge.bed.rider({ x: 0, y: -circle() });
    think(edge.bed, edge.e);
    expect(edge.e.pos).toEqual({ x: 0, y: 0 });
  });

  it('a free direction: where a solid stands in the way directly away it goes sideways, by its side first, then by the other; with none free it stands', () => {
    const { bed, e } = bedOf();
    bed.rider({ x: 0, y: -(circle() / 2) });
    const side = keysOf(e).side;
    // Directly away is +y: walled.
    bed.wall = (_e, _dx, dy) => (dy > 0 ? 0 : 1);
    expect(think(bed, e)).toBe('busy');
    expect(e.pos.x).toBeCloseTo(-side * stride(bed, e));
    expect(e.pos.y).toBeCloseTo(0);
    // Its own side walled too: the other.
    e.pos = { x: 0, y: 0 };
    bed.wall = (_e, dx, dy) => (dy > 0 || dx * -side > 0 ? 0 : 1);
    expect(think(bed, e)).toBe('busy');
    expect(e.pos.x).toBeCloseTo(side * stride(bed, e));
    expect(e.pos.y).toBeCloseTo(0);
    // All three walled: it stands.
    e.pos = { x: 0, y: 0 };
    bed.wall = () => 0;
    expect(think(bed, e)).toBe('busy');
    expect(e.pos).toEqual({ x: 0, y: 0 });
    expect(e.vel).toEqual({ x: 0, y: 0 });
  });

  // "if allies block retreat".
  it('an ally whose body stands in the way directly away blocks it: the Banner goes sideways; one that stands clear of the step does not', () => {
    const { bed, e } = bedOf();
    bed.allow.start = false;
    bed.rider({ x: 0, y: -(circle() / 2) });
    const side = keysOf(e).side;
    const o = ally(bed, { x: 0, y: e.radius });
    // Its body touches the Banner's on the way directly away.
    o.pos = { x: 0, y: e.radius + o.radius };
    expect(think(bed, e)).toBe('busy');
    expect(e.pos.x).toBeCloseTo(-side * stride(bed, e));
    expect(e.pos.y).toBeCloseTo(0);
    // The ally a stride and a hair farther: the step ends clear of it.
    e.pos = { x: 0, y: 0 };
    o.pos = { x: 0, y: e.radius + o.radius + stride(bed, e) + hair(bed, e) };
    expect(think(bed, e)).toBe('busy');
    expect(e.pos.x).toBeCloseTo(0);
    expect(e.pos.y).toBeCloseTo(stride(bed, e));
  });

  it('a card under way stands though the rider\'s circle comes over it; the recovery over, it moves away', () => {
    const { bed, e } = bedOf();
    ally(bed, { x: aura() / 2, y: 0 });
    bed.step();
    expect(keysOf(e).st).toBe('tell');
    bed.rider({ x: 0, y: -(circle() / 2) });
    bed.until(() => {
      if (keysOf(e).st === 'move') return true;
      expect(e.pos).toEqual({ x: 0, y: 0 });
      return false;
    });
    expect(keysOf(e).st).toBe('move');
    bed.step();
    expect(e.pos.y).toBeGreaterThan(0);
  });

  it('the elite Banner seeks the same way: the middle of the group at Slow, and away from the rider inside his circle', () => {
    const { bed, e } = bedOf('elite');
    ally(bed, { x: between('elite'), y: 0 });
    expect(think(bed, e)).toBe('busy');
    expect(e.pos.x).toBeCloseTo(stride(bed, e));
    expect(e.pos.y).toBeCloseTo(0);
    e.pos = { x: 0, y: 0 };
    bed.rider({ x: 0, y: -(circle('elite') / 2) });
    expect(think(bed, e)).toBe('busy');
    expect(e.pos.y).toBeCloseTo(stride(bed, e));
  });

  it('a slowed Banner seeks at its slowed Slow', () => {
    const { bed, e } = bedOf();
    ally(bed, { x: between(), y: 0 });
    const whole = stride(bed, e);
    e.slowMult = e.slowMult / 2;
    expect(think(bed, e)).toBe('busy');
    expect(e.pos.x).toBeCloseTo(whole / 2);
  });

  // "seeks the middle of the nearest group" (l.410): of a group of more than one the middle is the mean of
  // their places and not their sum (row O4493). From the origin, where the bed puts the Banner, the two bear
  // alike, so the first stride does not tell them: where the Banner stops does.
  it('comes to the middle of a pack of two and stands between them: on the mean of their places, no step past it', () => {
    const { bed, e } = bedOf();
    bed.allow.start = false;
    const m = between();
    const h = (seek() - m) / 2;
    ally(bed, { x: m, y: h });
    ally(bed, { x: m, y: -h });
    bed.step(Math.ceil(m / stride(bed, e)) + 1);
    expect(e.pos.x).toBeCloseTo(m);
    expect(e.pos.y).toBeCloseTo(0);
    expect(e.vel).toEqual({ x: 0, y: 0 });
  });

  // The pair above has a mean y of zero. A sum, a mean or a missing y would all put it there.
  // In this triangle the offsets cancel on both axes and no ally stands at the middle.
  it('stops at both coordinates of the middle of three allies off the axes', () => {
    const { bed, e } = bedOf();
    bed.allow.start = false;
    const h = between() / 4;
    const middle = { x: -2 * h, y: h };
    ally(bed, { x: middle.x - h, y: middle.y });
    ally(bed, { x: middle.x, y: middle.y - h });
    ally(bed, { x: middle.x + h, y: middle.y + h });
    bed.step(Math.ceil(far(e.pos, middle) / stride(bed, e)) + 1);
    expect(e.pos.y).toBeCloseTo(middle.y);
    expect(e.pos.x).toBeCloseTo(middle.x);
    expect(e.vel).toEqual({ x: 0, y: 0 });
  });
});
