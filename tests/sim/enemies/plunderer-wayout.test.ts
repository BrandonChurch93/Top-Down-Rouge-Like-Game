// The Back Kick's way out (game-plan/ENEMIES-behaviours.md l.492): "If the safe escape for the rider is not
// clear, continue running." The hand asks the rider's way out of the host's door for a card's first warning
// (Host.place with the shapes the card would lay; l.39, Keep a way out), last of its questions; refused, it
// runs on with its one kick unspent. The bed's host holds no such door: each test lays one of its own that
// records what it was asked. Every expected number is the card's own measure by its name.
import { describe, expect, it } from 'vitest';
import type { Enemy } from '../../../src/sim/contract/index';
import { radians } from '../../../src/sim/enemies/bodies';
import type { Laid } from '../../../src/sim/enemies/frame';
import { keysOf } from '../../../src/sim/enemies/hand';
import { plunderer } from '../../../src/sim/enemies/plunderer';
import { num } from '../../../src/sim/enemies/reads';
import { makeHandBed, spendBurst } from './handbed';
import type { HandBed } from './handbed';

const KICK = 'Back Kick, Plunderer';
const LAND = 'LA1';
const BODY = 'Camp Looter';

interface Door { bed: HandBed; e: Enemy; asked: { tick: number; laid: readonly Laid[] }[]; clear: { is: boolean } }

/**
 * A Plunderer at the view's centre fleeing to the right, the rider trailing `back` L behind it; the host's
 * door for a place answers `clear.is` and keeps every question it was asked.
 */
function doorWith(back: number, form: 'regular' | 'elite' = 'regular'): Door {
  const bed = makeHandBed([plunderer]);
  bed.rider({ x: 0 - back, y: 0 });
  const e = bed.put(LAND, BODY, form, { x: 0, y: 0 });
  // Its burst spent (by its owner's yes of Dec 4, 2026, 11:28 PM MT): a body in a Sprint burst kicks at no one (l.492).
  spendBurst(bed, e);
  const asked: Door['asked'] = [];
  const clear = { is: false };
  bed.host.place = (_e, laid) => {
    asked.push({ tick: bed.state.clock.tick, laid: laid ? laid() : [] });
    return clear.is;
  };
  return { bed, e, asked, clear };
}

const near = (): number => num(KICK, 'range_L') / 2;
const runStep = (bed: HandBed, e: Enemy): number => bed.host.stride(e, 'Run');
/** The rider keeps his place behind the body, tick after tick. */
const trail = (bed: HandBed, e: Enemy): void => bed.rider({ x: e.pos.x - near(), y: e.pos.y });

describe('Back Kick, Plunderer: "If the safe escape for the rider is not clear, continue running" (l.492)', () => {
  it('with no way out for the rider it starts no wind-up and runs on, a Run\'s stride a tick away from him', () => {
    const { bed, e, asked } = doorWith(near());
    const step = runStep(bed, e);
    let n = 0;
    bed.step(bed.ctx.ticks(num(KICK, 'tell_s')), () => {
      n += 1;
      trail(bed, e);
      expect(keysOf(e).st).toBe('move');
      expect(e.pos.x).toBeCloseTo(n * step);
      expect(e.pos.y).toBe(0);
      expect(e.vel.x).toBeCloseTo(step * bed.data.stepHz);
    });
    // Asked on every tick it would have kicked, and refused each time: nothing laid, nothing landed.
    expect(asked.length).toBe(n);
    expect(bed.seen.size).toBe(0);
    expect(bed.state.hazards).toEqual([]);
    expect(bed.touches).toEqual([]);
  });

  it('asks the way out of the cone it would lay: behind its exit bearing at its place, from the tell\'s end through the strike', () => {
    const { bed, e, asked } = doorWith(near());
    const { ctx } = bed;
    bed.step();
    expect(asked.length).toBe(1);
    const { tick, laid } = asked[0]!;
    expect(tick).toBe(bed.state.clock.tick);
    expect(laid.length).toBe(1);
    const from = tick + ctx.ticks(num(KICK, 'tell_s'));
    expect([laid[0]!.from, laid[0]!.to]).toEqual([from, from + ctx.ticks(num(KICK, 'strike_s'))]);
    const cone = laid[0]!.shape;
    expect(cone.kind).toBe('sector');
    if (cone.kind !== 'sector') return;
    // The body had not stepped when it asked: the cone lies where it stood.
    expect([cone.x, cone.y, cone.rInner]).toEqual([e.prev.x, e.prev.y, 0]);
    expect(cone.rOuter).toBe(num(KICK, 'reach_L'));
    expect(Math.abs(cone.dir)).toBeCloseTo(Math.PI);
    expect(cone.halfAngle).toBeCloseTo(radians(num(KICK, 'cone_deg')) / 2);
    // Asked anew of the place it has run to.
    trail(bed, e);
    bed.step();
    const next = asked[1]!.laid[0]!.shape;
    expect(next.kind === 'sector' && next.x).toBeCloseTo(runStep(bed, e));
  });

  it('a refusal spends nothing of its one kick: when the way out is clear and the rider still trails, it kicks, once', () => {
    const { bed, e, asked, clear } = doorWith(near());
    const { ctx } = bed;
    bed.step(ctx.ticks(num(KICK, 'tell_s')), () => trail(bed, e));
    expect(keysOf(e).st).toBe('move');
    clear.is = true;
    bed.step();
    expect(keysOf(e).st).toBe('tell');
    const at = { x: e.pos.x, y: e.pos.y };
    const questions = asked.length;
    // The whole card, the rider out of the cone; then he trails again: no second kick, and no question.
    bed.rider({ x: e.pos.x, y: e.pos.y + num(KICK, 'reach_L') + num(KICK, 'reach_L') });
    bed.step(ctx.ticks(num(KICK, 'tell_s')) + ctx.ticks(num(KICK, 'strike_s')) + ctx.ticks(num(KICK, 'recovery_s')) - 1, () => expect(e.pos).toEqual(at));
    bed.step();
    expect(keysOf(e).st).toBe('move');
    trail(bed, e);
    bed.step(ctx.ticks(num(KICK, 'tell_s')), () => {
      trail(bed, e);
      expect(keysOf(e).st).toBe('move');
    });
    expect(bed.seen.size).toBe(1);
    expect(asked.length).toBe(questions);
  });

  it('asks the way out last: not for a rider out of its range, not beside its flight, not while the host refuses a tell', () => {
    const outside = doorWith(num(KICK, 'range_L') + num(KICK, 'range_L'));
    outside.clear.is = true;
    outside.bed.step();
    expect(outside.asked).toEqual([]);

    // At the camera's edge it runs along the edge: a rider straight behind the edge is beside its flight.
    const beside = doorWith(near());
    beside.clear.is = true;
    beside.e.pos = { x: beside.bed.state.view.w / 2, y: 0 };
    beside.bed.rider({ x: beside.e.pos.x - near(), y: beside.e.radius / 2 });
    beside.bed.step();
    expect(beside.asked).toEqual([]);
    expect(keysOf(beside.e).st).toBe('move');

    const refused = doorWith(near());
    refused.clear.is = true;
    refused.bed.allow.start = false;
    refused.bed.step();
    expect(refused.asked).toEqual([]);
    refused.bed.allow.start = true;
    trail(refused.bed, refused.e);
    refused.bed.step();
    expect(refused.asked.length).toBe(1);
    expect(keysOf(refused.e).st).toBe('tell');
  });

  it('an elite\'s kick asks the same and, refused, lays no cone', () => {
    const { bed, e, asked, clear } = doorWith(near(), 'elite');
    bed.step();
    expect(asked.length).toBe(1);
    expect(keysOf(e).st).toBe('move');
    expect(bed.state.hazards).toEqual([]);
    clear.is = true;
    trail(bed, e);
    bed.step();
    expect(keysOf(e).st).toBe('tell');
    expect(bed.hazardsOf(e).length).toBe(1);
  });
});
