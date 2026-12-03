// Geometric Formation, the land rule of LA8 (game-plan/ENEMIES-behaviours.md l.603 to l.612; the table's row
// l.515; its cap l.533; the shared rules l.517 to l.523): the Choir Cantor's bolt and the Dawn Lancer's ram
// on the floor's axes, played in the real module. Every number is read from the data: the card's measures,
// the settings, the views. The Acolytes' file is not built and has no test here.
import { describe, expect, it } from 'vitest';
import { CLOCKWISE } from '../../../src/sim/contract/index';
import type { Enemy, EnemyForm, Hazard, Vec } from '../../../src/sim/contract/index';
import { enemyCards } from '../../../src/data/index';
import { bodyId, hostOf } from '../../../src/sim/enemies/index';
import { FORMATION_CARRIERS, FORMATION_RULE, GRID_AXES, formationInPlay, formationMeasures, gridAim, gridPart, inPattern, parallelLancers } from '../../../src/sim/enemies/formation';
import type { Host } from '../../../src/sim/enemies/frame';
import { keysOf } from '../../../src/sim/enemies/hand';
import { ruleCap } from '../../../src/sim/enemies/landrule';
import { COUNT_WORDS, num } from '../../../src/sim/enemies/reads';
import { makeBed } from './driver';
import type { Bed } from './driver';

const CARD = 'Geometric Formation, LA8 Swarmer, Skirmisher and Charger';
const LAND = 'LA8';
const BOLT = 'Single Bolt, Skirmisher';
const RAM = 'Ram, Telegraphed Charger';
const CAP = 'LandRule.GeometricFormationCap';
const { bolt: CANTOR, ram: LANCER, file: ACOLYTE } = FORMATION_CARRIERS;

const raw = (field: string): string => enemyCards.find((c) => c.heading === CARD)!.fields[field]!.raw;
const idOf = (bed: Bed, name: string, land = LAND) => bodyId(bed.data, land, name);
const graceTicks = (bed: Bed): number => bed.ctx.ticks(bed.data.number('arrival_grace_s'));
const isAxis = (v: Vec): boolean => GRID_AXES.some((a) => a.x === v.x && a.y === v.y);
const locked = (e: Enemy): Vec => ({ x: keysOf(e).dx, y: keysOf(e).dy });
const live = (bed: Bed, e: Enemy): Hazard[] => bed.state.hazards.filter((h) => h.ownerId === e.id && h.phase === 'live');
const lessonOn = (bed: Bed): void => void (bed.state.director.own['lessonUntil'] = Number.MAX_SAFE_INTEGER);

/** A bed on LA8 at the first level where the rule's own cap holds (l.523: levels 4 to 10), or at the first level. */
function bedAt(later = true): Bed {
  const bed = makeBed();
  const land = Number(LAND.replace(/\D/g, ''));
  bed.state.meta.level = { ...bed.state.meta.level, land, level: 1 };
  if (!later) return bed;
  const own = bed.data.number(CAP);
  for (let level = 1; ruleCap(bed.state, bed.ctx, CAP) !== own; level++) bed.state.meta.level = { ...bed.state.meta.level, level };
  return bed;
}

/** The middle of the Bolt's band and of the Ram's range, from the rider. */
const midBolt = (): number => (num(BOLT, 'rangeFrom_L') + num(BOLT, 'range_L')) / 2;
const midRam = (): number => (num(RAM, 'rangeFrom_L') + num(RAM, 'range_L')) / 2;

/** A body at (dx, dy) from the rider. */
function put(bed: Bed, name: string, dx: number, dy: number, form: EnemyForm = 'regular'): Enemy {
  const rider = bed.state.rider.pos;
  return bed.put(idOf(bed, name), form, { x: rider.x + dx, y: rider.y + dy });
}

/** Step until the body's card is in its tell; the ticks it took, or -1 when the limit passed first. */
function untilTell(bed: Bed, e: Enemy, limit: number, each?: () => void): number {
  for (let i = 1; i <= limit; i++) {
    bed.step(1);
    if (keysOf(e).st === 'tell') return i;
    each?.();
  }
  return -1;
}

/** Ticks enough for a Cantor's strafe to bring it round the rider to an axis, many times over. */
const seek = (bed: Bed): number => bed.ctx.ticks(num(BOLT, 'cooldown_s')) * GRID_AXES.length * GRID_AXES.length;

/** How far the rider stands along an axis from a body, and to its side. */
function alongSide(bed: Bed, at: Vec, axis: Vec): { along: number; side: number } {
  const dx = bed.state.rider.pos.x - at.x;
  const dy = bed.state.rider.pos.y - at.y;
  return { along: dx * axis.x + dy * axis.y, side: Math.abs(dx * axis.y - dy * axis.x) };
}

describe('Geometric Formation: what the rule reads', () => {
  it('reads its measures from the card, each by the sentence that names it (l.605)', () => {
    const m = formationMeasures();
    const when = raw('When');
    expect(m.boltSide).toBe(Number(/within ([\d.]+) L sideways of the rider/.exec(when)![1]));
    expect(m.ramSide).toBe(Number(/within ([\d.]+) L sideways of its lane centre/.exec(when)![1]));
    const band = /grid-axis Ram from ([\d.]+) to ([\d.]+) L/.exec(when)!;
    expect(m.ramFrom).toBe(Number(band[1]));
    expect(m.ramTo).toBe(Number(band[2]));
    expect(COUNT_WORDS[parallelLancers()]).toBe(/at most (\w+) parallel Lancers/.exec(when)![1]);
    expect(parallelLancers()).toBeGreaterThan(1);
    expect(FORMATION_RULE).toBe(CARD.split(',')[0]);
  });

  it('names the three carriers of the plan\'s table, each a body of LA8 (l.515)', () => {
    const bed = bedAt();
    for (const name of [ACOLYTE, CANTOR, LANCER]) expect(() => idOf(bed, name)).not.toThrow();
    expect(gridPart(bed.ctx, put(bed, CANTOR, midBolt(), 0))).toBe('bolt');
    expect(gridPart(bed.ctx, put(bed, LANCER, 0, midRam()))).toBe('ram');
    expect(gridPart(bed.ctx, put(bed, ACOLYTE, 0, 0 - midRam()))).toBe(null);
  });

  it('gives a body of another land its own aim back, and notes nothing on it (l.517)', () => {
    const bed = bedAt();
    const rider = bed.state.rider.pos;
    const plain = { x: 0 - Math.SQRT1_2, y: Math.SQRT1_2 };
    for (const [land, name] of [['LA1', 'Brigand Crossbowman'], ['LA1', 'Battering Rammer']] as const) {
      const e = bed.put(idOf(bed, name, land), 'regular', { x: rider.x + midRam(), y: rider.y });
      expect(gridAim(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, plain)).toBe(plain);
      expect(e.ai['formation']).toBe(undefined);
    }
  });

  it('the grid\'s axes are four, a quarter turn apart, in the order the player sees as clockwise', () => {
    expect(GRID_AXES.length).toBe(COUNT_WORDS.indexOf('four'));
    GRID_AXES.forEach((a, i) => {
      const next = GRID_AXES[(i + 1) % GRID_AXES.length]!;
      expect(Math.abs(a.x * next.x + a.y * next.y)).toBe(0);
      expect(Math.sign(a.x * next.y - a.y * next.x)).toBe(CLOCKWISE);
      expect(Object.is(a.x, -0) || Object.is(a.y, -0)).toBe(false);
    });
  });
});

describe('Geometric Formation: the Choir Cantor\'s bolt goes down a floor axis (l.605, l.608)', () => {
  it('a Cantor fires down the axis whose ray holds the rider within the sideways bound, not at the rider', () => {
    const bed = bedAt();
    const m = formationMeasures();
    const e = put(bed, CANTOR, midBolt(), m.boltSide / 2);
    expect(untilTell(bed, e, seek(bed))).toBeGreaterThan(0);
    const axis = locked(e);
    expect(isAxis(axis)).toBe(true);
    const { along, side } = alongSide(bed, e.pos, axis);
    expect(along).toBeGreaterThan(0);
    expect(side).toBeLessThanOrEqual(m.boltSide);
    // The rider is off the ray itself: the plain aim, at him, would lean off the axis.
    expect(side).toBeGreaterThan(0);
    expect(inPattern(bed.state, e)).toBe(true);
    // "A regular Cantor has no ground mark before release" (l.606): its tell lays nothing.
    expect(bed.state.hazards.filter((h) => h.ownerId === e.id).length).toBe(0);
    bed.step(bed.ctx.ticks(num(BOLT, 'tell_s')));
    const [shot] = live(bed, e);
    expect(shot).toBeDefined();
    expect(Math.sign(shot!.own['vx'] as number)).toBe(axis.x);
    expect(Math.sign(shot!.own['vy'] as number)).toBe(axis.y);
    // "Neither tracks after lock" (l.608): the bolt keeps its line to its end.
    const from = { ...e.pos };
    bed.step(1, () => {
      for (const h of live(bed, e)) if (h.shape.kind === 'capsule') expect(Math.abs((h.shape.x1 - from.x) * axis.y - (h.shape.y1 - from.y) * axis.x)).toBe(0);
    });
  });

  it('a Cantor off every axis starts no tell; its first tell is on an axis that holds the rider within the bound', () => {
    const bed = bedAt();
    const m = formationMeasures();
    const d = midBolt() * Math.SQRT1_2;
    const e = put(bed, CANTOR, d, d);
    const took = untilTell(bed, e, seek(bed));
    expect(took).toBeGreaterThan(graceTicks(bed) + 1);
    const axis = locked(e);
    expect(isAxis(axis)).toBe(true);
    const { along, side } = alongSide(bed, e.pos, axis);
    expect(along).toBeGreaterThan(0);
    expect(side).toBeLessThanOrEqual(m.boltSide);
  });

  it('the rule counts a Cantor\'s pattern from its tell to the end of its bolt, and nothing after (l.605)', () => {
    const bed = bedAt();
    const e = put(bed, CANTOR, midBolt(), 0);
    expect(formationInPlay(bed.state)).toBe(0);
    expect(untilTell(bed, e, seek(bed), () => expect(formationInPlay(bed.state)).toBe(0))).toBeGreaterThan(0);
    const whole = bed.ctx.ticks(num(BOLT, 'tell_s')) + bed.ctx.ticks(num(BOLT, 'shotTravel_s'));
    let counted = 0;
    let flew = 0;
    for (let i = 0; i < whole + bed.ctx.ticks(num(BOLT, 'recovery_s')); i++) {
      const before = keysOf(e).st === 'tell' || live(bed, e).length > 0;
      if (live(bed, e).length > 0) flew += 1;
      expect(formationInPlay(bed.state)).toBe(before ? 1 : 0);
      if (before) counted += 1;
      bed.step(1);
    }
    expect(flew).toBeGreaterThan(0);
    expect(counted).toBeGreaterThanOrEqual(whole - 1);
    expect(formationInPlay(bed.state)).toBe(0);
    expect(formationInPlay(bed.state, e.id)).toBe(0);
  });

  it('with the rule\'s cap full a taught Cantor is given its plain aim, and a Cantor in its lesson none (l.609)', () => {
    for (const [later, lesson] of [[false, false], [false, true], [true, false], [true, true]] as const) {
      // The first level: "Levels 1 to 3 use a cap of one across the land" (l.523); a later level: the rule's own cap.
      const bed = bedAt(later);
      expect(ruleCap(bed.state, bed.ctx, CAP)).toBe(later ? bed.data.number(CAP) : 1);
      const first = put(bed, CANTOR, midBolt(), 0);
      expect(untilTell(bed, first, seek(bed))).toBeGreaterThan(0);
      if (lesson) lessonOn(bed);
      // A second Cantor, on an axis of its own, asks while the first's pattern stands.
      const second = put(bed, CANTOR, 0, midBolt());
      const plain = { x: Number.EPSILON, y: -1 };
      expect(formationInPlay(bed.state, second.id)).toBe(1);
      const aim = gridAim(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), second, plain);
      if (later) expect(aim).toEqual({ x: 0, y: -1 });
      else if (lesson) expect(aim).toBe(null);
      else expect(aim).toBe(plain);
    }
  });

  it('an elite Cantor\'s fan keeps its centre on the axis and shows its Bolt lines from the tell (l.606)', () => {
    const bed = bedAt();
    const m = formationMeasures();
    const e = put(bed, CANTOR, 0 - midBolt(), 0 - m.boltSide / 2, 'elite');
    expect(untilTell(bed, e, seek(bed))).toBeGreaterThan(0);
    const axis = locked(e);
    expect(isAxis(axis)).toBe(true);
    expect(alongSide(bed, e.pos, axis).side).toBeLessThanOrEqual(m.boltSide);
    const lines = bed.state.hazards.filter((h) => h.ownerId === e.id && h.phase === 'tell');
    expect(lines.length).toBeGreaterThan(1);
    const centre = lines[0]!;
    if (centre.shape.kind !== 'capsule') throw new Error('A Bolt line is a capsule');
    expect(Math.abs((centre.shape.x1 - centre.shape.x0) * axis.y - (centre.shape.y1 - centre.shape.y0) * axis.x)).toBe(0);
    expect((centre.shape.x1 - centre.shape.x0) * axis.x + (centre.shape.y1 - centre.shape.y0) * axis.y).toBeGreaterThan(0);
  });

  it('of two axes as near the rider, the one a clockwise turn from the body\'s bearing is picked (l.605)', () => {
    const bed = bedAt();
    const m = formationMeasures();
    const rider = bed.state.rider.pos;
    GRID_AXES.forEach((axis, i) => {
      const next = GRID_AXES[(i + 1) % GRID_AXES.length]!;
      // The rider on the diagonal between an axis and the next one clockwise, within both bounds.
      const off = m.boltSide / 2;
      const e = bed.put(idOf(bed, CANTOR), 'regular', { x: rider.x - (axis.x + next.x) * off, y: rider.y - (axis.y + next.y) * off });
      const plain = { x: (axis.x + next.x) * Math.SQRT1_2, y: (axis.y + next.y) * Math.SQRT1_2 };
      expect(gridAim(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, plain)).toEqual(next);
      e.gone = true;
    });
  });
});

describe('Geometric Formation: the Dawn Lancer\'s ram goes down a floor axis (l.605, l.608)', () => {
  /** The lane a Lancer laid in its tell. */
  const laneOf = (bed: Bed, e: Enemy): Hazard => {
    const h = bed.state.hazards.find((o) => o.ownerId === e.id && o.phase === 'tell');
    if (!h || h.shape.kind !== 'capsule') throw new Error('The Lancer laid no lane');
    return h;
  };

  it('a Lancer whose axis holds the rider in the band and within the sideways bound locks its lane on the axis', () => {
    const bed = bedAt();
    const m = formationMeasures();
    const e = put(bed, LANCER, midRam(), m.ramSide / 2);
    expect(untilTell(bed, e, graceTicks(bed) + 2)).toBeGreaterThan(0);
    expect(locked(e)).toEqual({ x: -1, y: 0 });
    const lane = laneOf(bed, e).shape;
    if (lane.kind !== 'capsule') throw new Error('A lane is a capsule');
    // The lane lies on the Lancer's own row: it passes the rider to his side, it does not point at him.
    expect(lane.y1).toBe(lane.y0);
    expect(lane.y0).not.toBe(bed.state.rider.pos.y);
    expect(inPattern(bed.state, e)).toBe(true);
    expect(formationInPlay(bed.state)).toBe(1);
    // The charge keeps the row to its end (l.608, "Neither tracks after lock").
    const row = e.pos.y;
    bed.step(bed.ctx.ticks(num(RAM, 'tell_s')) + bed.ctx.ticks(num(RAM, 'strike_s')), () => expect(e.pos.y).toBe(row));
    expect(formationInPlay(bed.state)).toBe(0);
  });

  it('a taught Lancer no axis can come to rams plainly as soon as it is in range; in its lesson it starts nothing (l.609)', () => {
    for (const lesson of [false, true]) {
      const bed = bedAt();
      if (lesson) lessonOn(bed);
      // On the diagonal, beyond the Ram's range: it walks in, and no axis comes nearer as it does.
      const e = put(bed, LANCER, num(RAM, 'range_L'), num(RAM, 'range_L'));
      const took = untilTell(bed, e, bed.ctx.ticks(num(RAM, 'cooldown_s')) * GRID_AXES.length);
      if (lesson) {
        expect(took).toBe(-1);
        continue;
      }
      expect(took).toBeGreaterThan(0);
      expect(isAxis(locked(e))).toBe(false);
      // It did not wait: the tell began in the far half of the range.
      const rider = bed.state.rider.pos;
      expect(Math.abs(e.pos.x - rider.x) * Math.SQRT2).toBeGreaterThan(midRam());
      expect(inPattern(bed.state, e)).toBe(false);
      expect(formationInPlay(bed.state)).toBe(0);
    }
  });

  it('a Lancer whose walk can still bring an axis in reach walks on, and then rams down that axis', () => {
    const bed = bedAt();
    const m = formationMeasures();
    // In the Ram's range, outside the sideways bound, inside the angle at which the bound and the near end meet.
    const side = (m.ramSide + m.ramTo * m.ramSide / m.ramFrom) / (1 + 1);
    const along = (m.ramTo + side * m.ramFrom / m.ramSide) / (1 + 1);
    expect(side).toBeGreaterThan(m.ramSide);
    expect(side * m.ramFrom).toBeLessThan(along * m.ramSide);
    const e = put(bed, LANCER, along, side);
    const start = { ...e.pos };
    let waited = 0;
    const took = untilTell(bed, e, bed.ctx.ticks(num(RAM, 'cooldown_s')) * GRID_AXES.length, () => { waited += 1; });
    expect(took).toBeGreaterThan(graceTicks(bed) + 1);
    expect(waited).toBeGreaterThan(graceTicks(bed));
    expect(e.pos).not.toEqual(start);
    expect(locked(e)).toEqual({ x: -1, y: 0 });
    const now = alongSide(bed, e.pos, locked(e));
    expect(now.side).toBeLessThanOrEqual(m.ramSide);
    expect(now.along).toBeGreaterThanOrEqual(m.ramFrom);
    expect(now.along).toBeLessThanOrEqual(m.ramTo);
  });

  /** A Lancer set in its tell on an axis, as the rule would have noted it. */
  function announced(bed: Bed, dx: number, dy: number, axis: Vec): Enemy {
    const e = put(bed, LANCER, dx, dy);
    e.ai['formation'] = { at: bed.state.clock.tick, x: axis.x, y: axis.y };
    const k = keysOf(e);
    k.st = 'tell';
    k.dx = axis.x;
    k.dy = axis.y;
    return e;
  }

  it('a second lane runs along the first: a crossing axis is denied, a parallel one is given (l.605)', () => {
    const bed = bedAt();
    const m = formationMeasures();
    const host = hostOf(bed.state, bed.ctx);
    announced(bed, midRam(), 0 - m.ramSide / 2, { x: -1, y: 0 });
    // South of the rider: its only legal axis crosses the first lane.
    const crossing = put(bed, LANCER, 0, midRam());
    const up = { x: 0, y: -1 };
    expect(gridAim(bed.state, bed.ctx, host, crossing, up)).toBe(up);
    expect(inPattern(bed.state, crossing)).toBe(false);
    // West of the rider, on a row of its own: the same line as the first lane, the other way.
    const parallel = put(bed, LANCER, 0 - midRam(), m.ramSide / 2);
    const plain = { x: 1, y: 0 };
    const aim = gridAim(bed.state, bed.ctx, host, parallel, plain);
    expect(aim).toEqual({ x: 1, y: 0 });
    expect(aim).not.toBe(plain);
  });

  it('in a lesson a single lane: a second Lancer starts nothing while the first\'s lane stands (l.612)', () => {
    const bed = bedAt();
    const m = formationMeasures();
    lessonOn(bed);
    announced(bed, midRam(), 0 - m.ramSide / 2, { x: -1, y: 0 });
    const second = put(bed, LANCER, 0 - midRam(), m.ramSide / 2);
    expect(gridAim(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), second, { x: 1, y: 0 })).toBe(null);
  });

  it('no more parallel lanes than the card\'s count: the next Lancer is denied and rams plainly (l.605)', () => {
    const bed = bedAt();
    const m = formationMeasures();
    expect(ruleCap(bed.state, bed.ctx, CAP)).toBeGreaterThan(parallelLancers());
    for (let i = 0; i < parallelLancers(); i++) announced(bed, midRam(), (i - 1 / 2) * m.ramSide, { x: -1, y: 0 });
    const next = put(bed, LANCER, 0 - midRam(), 0);
    const plain = { x: 1, y: 0 };
    expect(gridAim(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), next, plain)).toBe(plain);
    expect(next.ai['formation']).toEqual({ at: -1, x: 0, y: 0 });
  });

  it('an axis whose way to the rider is not passable is no legal axis: the plain Ram (l.605, "legal")', () => {
    const bed = bedAt();
    const m = formationMeasures();
    const e = put(bed, LANCER, midRam(), m.ramSide / 2);
    const real = hostOf(bed.state, bed.ctx);
    const walled: Host = { ...real, way: () => 0 };
    const plain = { x: -1, y: 0 - Number.EPSILON };
    expect(gridAim(bed.state, bed.ctx, walled, e, plain)).toBe(plain);
    expect(gridAim(bed.state, bed.ctx, real, e, plain)).toEqual({ x: -1, y: 0 });
  });

  it('an axis is legal from the near bound to the far one, both held, and nowhere else (l.605)', () => {
    const m = formationMeasures();
    const plain = { x: -1, y: 0 - Number.EPSILON };
    const asked = (along: number): Vec | null => {
      const bed = bedAt();
      return gridAim(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), put(bed, LANCER, along, 0), plain);
    };
    expect(asked(m.ramFrom)).toEqual({ x: -1, y: 0 });
    expect(asked(m.ramTo)).toEqual({ x: -1, y: 0 });
    expect(asked(m.ramTo + m.ramSide)).toBe(plain);
    expect(asked(m.ramFrom - m.ramSide / 2)).toBe(plain);
  });
});
