// The Telegraphed Charger's hand (ENEMIES-behaviours.md l.199 to l.223): Ram and Turnback Ram. Every expected
// number is the card's own measure by its name or a setting of the data.
import { describe, expect, it } from 'vitest';
import { shapeBox } from '../../../src/sim/contract/index';
import type { Enemy, Hazard } from '../../../src/sim/contract/index';
import { charger, legOf } from '../../../src/sim/enemies/charger';
import { keysOf } from '../../../src/sim/enemies/hand';
import { classOf, marked, num } from '../../../src/sim/enemies/reads';
import { makeHandBed } from './handbed';
import type { HandBed } from './handbed';

const RAM = 'Ram, Telegraphed Charger';
const TURNBACK = 'Turnback Ram, elite Telegraphed Charger';
const LAND = 'LA1';
const BODY = 'Battering Rammer';

const mid = (heading: string): number => (num(heading, 'rangeFrom_L') + num(heading, 'range_L')) / 2;

function bedWith(form: 'regular' | 'elite', heading: string): { bed: HandBed; e: Enemy } {
  const bed = makeHandBed([charger]);
  bed.rider({ x: mid(heading), y: 0 });
  return { bed, e: bed.put(LAND, BODY, form, { x: 0, y: 0 }) };
}


/** A shape's reach along x and its half reach across it (the bed's lanes lie along x): a capsule's with its round ends, a box's. */
function spanOf(shape: Hazard['shape']): { rear: number; front: number; half: number } {
  if (shape.kind === 'capsule') {
    return { rear: Math.min(shape.x0, shape.x1) - shape.r, front: Math.max(shape.x0, shape.x1) + shape.r, half: Math.max(Math.abs(shape.y0), Math.abs(shape.y1)) + shape.r };
  }
  if (shape.kind !== 'box') throw new Error(`the lane's shape is a ${shape.kind}`);
  // The rectangle's four corners, whichever of its sides the box's half length lies along.
  const half = Math.sqrt(shape.hx * shape.hx + shape.hy * shape.hy);
  const nx = half > 0 ? -shape.hy / half * shape.w : 0;
  const ny = half > 0 ? shape.hx / half * shape.w : 0;
  const xs = [shape.x + shape.hx + nx, shape.x + shape.hx - nx, shape.x - shape.hx + nx, shape.x - shape.hx - nx];
  const ys = [shape.y + shape.hy + ny, shape.y + shape.hy - ny, shape.y - shape.hy + ny, shape.y - shape.hy - ny];
  return { rear: Math.min(...xs), front: Math.max(...xs), half: Math.max(...ys.map(Math.abs)) };
}

describe('BUILD-36: nothing of a lane hurts beyond its card\'s rectangle, and the rectangle is its mark (GAME-PLAN-settings.md l.133)', () => {
  for (const [form, heading] of [['regular', RAM], ['elite', TURNBACK]] as const) {
    it(`${heading}: the mark is the whole rectangle from the locked feet to the lane's end, then the front's; what hurts lies in it, never behind the feet, past the body or outside the width`, () => {
      const { bed, e } = bedWith(form, heading);
      const k = keysOf(e);
      const lane = legOf(bed.state, bed.ctx, e, 0);
      const r = num(heading, 'laneWidth_L') / 2;
      bed.step();
      expect(k.st).toBe('tell');
      const told = bed.hazardsOf(e)[0]!;
      expect(told.mark).toEqual({ kind: 'lane', shape: shapeBox(0, 0, lane.len, 0, r), from: told.mark!.from });
      // STAND-IN (the lead, Dec 3, 2026, 5:27 PM MT): the tell and what hurts is the capsule in the rectangle.
      expect(told.shape).toEqual({ kind: 'capsule', x0: r, y0: 0, x1: lane.len - r, y1: 0, r });
      bed.rider({ x: -lane.len, y: lane.len });
      bed.until(() => k.st === 'strike');
      let ticks = 0;
      for (; k.st === 'strike'; bed.step()) {
        const h = bed.hazardsOf(e)[0];
        if (!h) break;
        ticks += 1;
        const hurt = spanOf(h.shape);
        const card = spanOf(h.mark!.shape);
        expect(h.phase).toBe('live');
        expect(h.mark!.shape.kind).toBe('box');
        expect(card.half).toBeCloseTo(r);
        expect(card.rear).toBeGreaterThanOrEqual(0);
        expect(card.front).toBeCloseTo(e.pos.x);
        expect(Math.max(card.front, lane.len)).toBeCloseTo(lane.len);
        // As deep as the card says and the tick's own step, no deeper.
        const deepest = num(heading, 'frontDepth_L') + lane.len / bed.ctx.ticks(lane.seconds);
        expect(Math.max(card.front - card.rear, deepest)).toBeCloseTo(deepest);
        // What hurts reaches the rectangle's four sides and no farther.
        expect(hurt.rear).toBeCloseTo(card.rear);
        expect(hurt.front).toBeCloseTo(card.front);
        expect(hurt.half).toBeCloseTo(card.half);
        expect(hurt.rear).toBeGreaterThanOrEqual(0);
      }
      expect(ticks).toBe(bed.ctx.ticks(lane.seconds));
    });
  }

  it('a rider a little behind the locked feet, nearer than the lane\'s half width, is not hurt as the Ram sets off', () => {
    const { bed, e } = bedWith('regular', RAM);
    const k = keysOf(e);
    const r = num(RAM, 'laneWidth_L') / 2;
    const hurt = bed.data.number('rider_hurt_radius_L');
    bed.step();
    expect(k.st).toBe('tell');
    // Behind the rectangle's rear edge by half of the lane's half width: inside the reach of a round end laid about the feet, outside the rectangle's.
    bed.rider({ x: -(hurt + r / 2), y: 0 });
    bed.until(() => k.st === 'recover');
    expect(bed.touches).toEqual([]);
  });

  it('STAND-IN: a rider just off the far corner of the rectangle, inside it by the diagonal, is not hurt (the corners are short until the lane is laid as a box)', () => {
    const { bed, e } = bedWith('regular', RAM);
    const k = keysOf(e);
    const r = num(RAM, 'laneWidth_L') / 2;
    const hurt = bed.data.number('rider_hurt_radius_L');
    bed.step();
    // Off the far corner along the diagonal by less than his hurt circle: the rectangle holds him, the capsule in it does not.
    const off = hurt / 2;
    bed.rider({ x: num(RAM, 'laneLength_L') + off, y: r + off });
    bed.until(() => k.st === 'recover');
    expect(bed.touches).toEqual([]);
  });
});

describe('Ram, Telegraphed Charger', () => {
  it('reads its measures by name', () => {
    for (const name of ['rangeFrom_L', 'range_L', 'cooldown_s', 'tell_s', 'strike_s', 'laneLength_L', 'laneWidth_L', 'frontDepth_L', 'recovery_s', 'tougher_laneLength_L', 'tougher_strike_s', 'cap', 'capLater', 'capThroughLand']) {
      expect(num(RAM, name), name).toBeGreaterThan(0);
    }
    expect(num(RAM, 'rangeFrom_L')).toBeLessThan(num(RAM, 'range_L'));
    expect(num(RAM, 'laneLength_L')).toBeGreaterThan(num(RAM, 'range_L'));
    expect(num(RAM, 'tougher_laneLength_L')).toBeGreaterThan(num(RAM, 'laneLength_L'));
    expect(num(RAM, 'cap')).toBeLessThan(num(RAM, 'capLater'));
    expect(classOf(RAM)).toBe('Heavy');
    expect(marked(RAM, true)).toBe(true);
  });

  it('starts only in its range, with its lane clear', () => {
    const { bed, e } = bedWith('regular', RAM);
    const { state, ctx } = bed;
    for (const x of [num(RAM, 'rangeFrom_L') / 2, num(RAM, 'range_L') + num(RAM, 'rangeFrom_L')]) {
      bed.rider({ x, y: 0 });
      expect(charger.think(state, ctx, e, bed.host)).toBe('free');
      expect(keysOf(e).st).toBe('move');
    }
    bed.rider({ x: mid(RAM), y: 0 });
    // A solid on the lane: no charge.
    bed.wall = () => 1 / num(RAM, 'laneLength_L');
    expect(charger.think(state, ctx, e, bed.host)).toBe('free');
    bed.wall = () => 1;
    expect(charger.think(state, ctx, e, bed.host)).toBe('busy');
    expect(keysOf(e).st).toBe('tell');
  });

  it('lays its lane for the tell, never turns, runs the lane in the strike\'s time and hurts with its moving front only', () => {
    const { bed, e } = bedWith('regular', RAM);
    const { state, ctx } = bed;
    const k = keysOf(e);
    const r = num(RAM, 'laneWidth_L') / 2;
    bed.step();
    expect(k.st).toBe('tell');
    const lane = bed.hazardsOf(e);
    expect(lane.length).toBe(1);
    expect(lane[0]!.phase).toBe('tell');
    expect(lane[0]!.class).toBe(classOf(RAM));
    expect(lane[0]!.shape).toEqual({ kind: 'capsule', x0: r, y0: 0, x1: num(RAM, 'laneLength_L') - r, y1: 0, r });
    const tellAt = state.clock.tick;
    // The rider rides off the lane, behind the Charger's start: the lane stays, the body does not turn.
    bed.rider({ x: -r - bed.data.number('rider_hurt_radius_L') - r, y: 0 });
    bed.step(ctx.ticks(num(RAM, 'tell_s')) - 1, () => {
      expect(e.pos).toEqual({ x: 0, y: 0 });
      expect(bed.hazardsOf(e)[0]!.phase).toBe('tell');
    });
    expect([k.dx, k.dy]).toEqual([1, 0]);
    // The strike: a step a tick; the hurtbox is never behind the origin and never ahead of the body.
    const n = ctx.ticks(num(RAM, 'strike_s'));
    let steps = 0;
    bed.step(n, () => {
      steps += 1;
      expect(k.st).toBe('strike');
      expect(e.pos.x).toBeCloseTo(num(RAM, 'laneLength_L') * steps / n);
      const h = bed.hazardsOf(e)[0]!;
      expect(h.phase).toBe('live');
      const span = spanOf(h.shape);
      expect(span.rear).toBeGreaterThanOrEqual(0);
      expect(span.front).toBeCloseTo(e.pos.x);
      expect(span.half).toBeCloseTo(r);
    });
    // The first step is run on the tick the tell ends, the last one tick before the strike's time is over.
    expect(state.clock.tick).toBe(tellAt + ctx.ticks(num(RAM, 'tell_s')) + n - 1);
    expect(e.pos.x).toBeCloseTo(num(RAM, 'laneLength_L'));
    // The rider stood behind the origin, off the rectangle's rear edge: untouched.
    expect(bed.touches).toEqual([]);
    bed.step();
    expect(k.st).toBe('recover');
    expect(bed.hazardsOf(e)).toEqual([]);
    expect(k.until - state.clock.tick).toBe(ctx.ticks(num(RAM, 'recovery_s')));
    bed.step(ctx.ticks(num(RAM, 'recovery_s')));
    expect(k.st).toBe('move');
    expect(k.cds[0]).toBe(state.clock.tick + ctx.ticks(num(RAM, 'cooldown_s')));
  });

  it('hurts a rider on the lane once as its front arrives, and not one who stands in the lane it has passed', () => {
    const { bed, e } = bedWith('regular', RAM);
    const { ctx } = bed;
    const k = keysOf(e);
    bed.step(1 + ctx.ticks(num(RAM, 'tell_s')) - 1);
    expect(k.st).toBe('tell');
    expect(bed.touches).toEqual([]);
    bed.until(() => k.st === 'recover');
    expect(bed.touches.map((t) => t.class)).toEqual([classOf(RAM)]);
    // A second charge, the rider set down in the lane behind the front once it has passed.
    const two = bedWith('regular', RAM);
    const k2 = keysOf(two.e);
    two.bed.until(() => k2.st === 'strike');
    two.bed.rider({ x: -num(RAM, 'laneLength_L'), y: 0 });
    two.bed.until(() => two.e.pos.x > num(RAM, 'frontDepth_L') + num(RAM, 'laneWidth_L') + two.bed.data.number('rider_hurt_radius_L'));
    expect(k2.st).toBe('strike');
    two.bed.rider({ x: 0, y: 0 });
    two.bed.until(() => k2.st === 'recover');
    expect(two.bed.touches).toEqual([]);
  });

  it('stops at a solid, cuts the rest of the lane and recovers from there', () => {
    const { bed, e } = bedWith('regular', RAM);
    const k = keysOf(e);
    bed.rider({ x: mid(RAM), y: num(RAM, 'laneLength_L') });
    e.pos = { x: 0, y: num(RAM, 'laneLength_L') };
    bed.until(() => k.st === 'strike');
    const wallX = num(RAM, 'laneLength_L') / 2;
    bed.wall = (b, dx) => (dx > 0 ? Math.max(0, Math.min(1, (wallX - b.pos.x) / dx)) : 1);
    const strikeAt = bed.state.clock.tick;
    bed.until(() => k.st !== 'strike');
    expect(k.st).toBe('recover');
    // The recovery begins on the tick the solid stopped it, before the lane's time is over.
    expect(bed.state.clock.tick).toBeLessThan(strikeAt + bed.ctx.ticks(num(RAM, 'strike_s')) - 1);
    expect(k.until - bed.state.clock.tick).toBe(bed.ctx.ticks(num(RAM, 'recovery_s')));
    expect(e.pos.x).toBeCloseTo(wallX);
    expect(bed.hazardsOf(e).every((h) => h.phase === 'spent')).toBe(true);
  });

  it('holds to the card\'s count of Chargers at once, and on a later land lets a second run only a lane that does not cross', () => {
    const active = (land: number, crossing: boolean): number => {
      const bed = makeHandBed([charger]);
      bed.state.meta.level = { ...bed.state.meta.level, land };
      bed.rider({ x: 0, y: 0 });
      const d = mid(RAM);
      // Two Chargers on one side, their lanes apart; or one each side of a corner, their lanes crossing past the rider.
      const a = bed.put(LAND, BODY, 'regular', { x: d, y: 0 });
      const b = bed.put(LAND, BODY, 'regular', crossing ? { x: 0, y: d } : { x: -d, y: 0 });
      bed.step(bed.ctx.ticks(num(RAM, 'tell_s')) - 1);
      return [a, b].filter((o) => keysOf(o).st !== 'move').length;
    };
    const late = num(RAM, 'capThroughLand') + 1;
    expect(active(late - 1, false)).toBe(num(RAM, 'cap'));
    expect(active(late, false)).toBe(num(RAM, 'capLater'));
    expect(active(late, true)).toBe(num(RAM, 'cap'));
  });

  it('runs the tougher tier\'s longer lane in its longer time', () => {
    const { bed, e } = bedWith('regular', RAM);
    bed.state.meta.level = { ...bed.state.meta.level, level: bed.data.number('tier2_from_level') };
    expect(legOf(bed.state, bed.ctx, e, 0)).toEqual({ len: num(RAM, 'tougher_laneLength_L'), seconds: num(RAM, 'tougher_strike_s'), tell: num(RAM, 'tell_s') });
    const k = keysOf(e);
    bed.rider({ x: mid(RAM), y: num(RAM, 'tougher_laneLength_L') });
    e.pos = { x: 0, y: num(RAM, 'tougher_laneLength_L') };
    bed.until(() => k.st === 'strike');
    const from = bed.state.clock.tick;
    bed.until(() => k.st === 'recover');
    expect(bed.state.clock.tick - from).toBe(bed.ctx.ticks(num(RAM, 'tougher_strike_s')));
    expect(e.pos.x).toBeCloseTo(num(RAM, 'tougher_laneLength_L'));
  });
});

describe('Turnback Ram, elite Telegraphed Charger', () => {
  it('reads its measures by name', () => {
    for (const name of ['rangeFrom_L', 'range_L', 'cooldown_s', 'tell_s', 'returnTell_s', 'laneLength_L', 'strike_s', 'returnLength_L', 'returnStrike_s', 'laneWidth_L', 'frontDepth_L', 'recovery_s']) {
      expect(num(TURNBACK, name), name).toBeGreaterThan(0);
    }
    expect(num(TURNBACK, 'returnLength_L')).toBeLessThan(num(TURNBACK, 'laneLength_L'));
    expect(num(TURNBACK, 'returnTell_s')).toBeLessThan(num(TURNBACK, 'tell_s'));
    expect(num(TURNBACK, 'laneWidth_L')).toBeGreaterThan(num(RAM, 'laneWidth_L'));
    expect(classOf(TURNBACK)).toBe('Heavy');
  });

  it('runs out, recovers, locks a second lane from where it stopped at the rider, runs back, and cools down after the last recovery', () => {
    const { bed, e } = bedWith('elite', TURNBACK);
    const { state, ctx } = bed;
    const k = keysOf(e);
    bed.step();
    const t0 = state.clock.tick;
    expect(k.st).toBe('tell');
    expect(bed.hazardsOf(e)[0]!.shape).toMatchObject({ x1: num(TURNBACK, 'laneLength_L') - num(TURNBACK, 'laneWidth_L') / 2, r: num(TURNBACK, 'laneWidth_L') / 2 });
    // The rider rides aside for the first leg and waits beside the stop point, in range for the return.
    const stop = num(TURNBACK, 'laneLength_L');
    bed.rider({ x: stop, y: mid(TURNBACK) });
    const out = ctx.ticks(num(TURNBACK, 'tell_s')) + ctx.ticks(num(TURNBACK, 'strike_s')) + ctx.ticks(num(TURNBACK, 'recovery_s'));
    bed.step(out - 1);
    expect(k.st).toBe('recover');
    expect(e.pos.x).toBeCloseTo(stop);
    expect(bed.touches).toEqual([]);
    // It faced the rider in the first recovery, after its travel.
    expect(k.fy).toBeCloseTo(1);
    bed.step();
    expect(state.clock.tick).toBe(t0 + out);
    expect(k.st).toBe('tell');
    expect(k.dx).toBeCloseTo(0);
    expect(k.dy).toBeCloseTo(1);
    const back = bed.hazardsOf(e);
    expect(back.length).toBe(1);
    expect(back[0]!.phase).toBe('tell');
    expect(back[0]!.liveAt - state.clock.tick).toBe(ctx.ticks(num(TURNBACK, 'returnTell_s')));
    expect(back[0]!.shape).toMatchObject({ y1: num(TURNBACK, 'returnLength_L') - num(TURNBACK, 'laneWidth_L') / 2 });
    // The return's rectangle, from the feet it was locked at to the return's length along its bearing, is its mark.
    const card = back[0]!.mark!.shape;
    expect(card).toMatchObject({ kind: 'box', w: num(TURNBACK, 'laneWidth_L') / 2 });
    if (card.kind === 'box') {
      expect([card.x - card.hx, card.y - card.hy]).toEqual([e.pos.x, e.pos.y]);
      expect(card.y + card.hy).toBeCloseTo(e.pos.y + num(TURNBACK, 'returnLength_L'));
    }
    // The rider stays: the return lands, once.
    bed.step(ctx.ticks(num(TURNBACK, 'returnTell_s')) + ctx.ticks(num(TURNBACK, 'returnStrike_s')));
    expect(bed.touches.map((t) => t.class)).toEqual([classOf(TURNBACK)]);
    expect(e.pos.y).toBeCloseTo(num(TURNBACK, 'returnLength_L'));
    expect(k.st).toBe('recover');
    bed.step(ctx.ticks(num(TURNBACK, 'recovery_s')));
    expect(k.st).toBe('move');
    expect(k.cds[0]).toBe(state.clock.tick + ctx.ticks(num(TURNBACK, 'cooldown_s')));
    expect(state.hazards).toEqual([]);
  });

  it('skips the return when the rider is out of its range or the way back is not clear', () => {
    for (const why of ['rider', 'terrain']) {
      const { bed, e } = bedWith('elite', TURNBACK);
      const k = keysOf(e);
      bed.until(() => k.st === 'recover');
      if (why === 'rider') bed.rider({ x: e.pos.x, y: num(TURNBACK, 'range_L') + num(TURNBACK, 'rangeFrom_L') });
      else {
        bed.rider({ x: e.pos.x, y: mid(TURNBACK) });
        bed.wall = () => 0;
      }
      bed.step(bed.ctx.ticks(num(TURNBACK, 'recovery_s')));
      expect(k.st, why).toBe('move');
      expect(k.cds[0]).toBe(bed.state.clock.tick + bed.ctx.ticks(num(TURNBACK, 'cooldown_s')));
    }
  });
});
