// Geometric Formation, the land rule of LA8 (game-plan/ENEMIES-behaviours.md l.603 to l.612): THE EDGES OF
// THE AIMS, written from a sweep of src/sim/enemies/formation.ts by changed lines (work/reports/land-8.md,
// "PIECE 2"). The older tests ask every aim down one line of the floor, mostly its x; a line of the rule that
// was wrong on the floor's y alone, or on a bound itself, stood under them. These hold:
//  1. a giant's Ram told down the axis the rule gave is a pattern in play on each of the four axes, and a
//     lane printed back down the line or across it is none (downAxis);
//  2. a lane already announced: a second Lancer's and a giant's axis along it is given on each of the four
//     axes, both ways of the line; the giant is denied with the card's count of lanes standing;
//  3. a solid that stands on the axis just before the knight makes the axis no legal one, for the Lancer and
//     for the giant, on the floor's x and on its y;
//  4. "within" holds its bound: the Cantor's and the Lancer's sideways bound, the giant's sideways bound and
//     the far end of its range are legal; the PICK of the Lancer's walk ("no greater than") holds its own;
//  5. a body's own shot in the air starts nothing, and another's shot bars nothing.
// Every number is read from the data. The knight stands on the floor's origin where a bound itself is asked,
// so that a body put a bound away is that bound away to the last bit.
import { describe, expect, it, vi } from 'vitest';
import { addEnemy, addHazard, shapeBox, solidCircle } from '../../../src/sim/contract/index';
import type { DataId, Enemy, Hazard, Vec } from '../../../src/sim/contract/index';
import { proseNumber } from '../../../src/data/index';
import { bodyId, hostOf } from '../../../src/sim/enemies/index';
import { FORMATION_CARRIERS, FORMATION_GIANTS, GRID_AXES, formation, formationInPlay, formationMeasures, gridAim, inPattern, parallelLancers } from '../../../src/sim/enemies/formation';
import { keysOf } from '../../../src/sim/enemies/hand';
import { ruleCap } from '../../../src/sim/enemies/landrule';
import { makeBed } from './driver';
import type { Bed } from './driver';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none stands on vitest's own 5,000").
 * PICK (no line of the plan): the least the rule names. A limit of the clock only: no rule of the game reads
 * it and no expect is moved.
 */
const AIMS_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: AIMS_LIMIT_MS });

const LAND = 'LA8';
const CAP = 'LandRule.GeometricFormationCap';
const GIANT_RAM = 'Giant Ram, inherited giant Telegraphed Charger move';
const { bolt: CANTOR, ram: LANCER } = FORMATION_CARRIERS;
/** A half and a double of a length of the data: the test's own geometry, no number of the game. */
const HALF = 1 / 2;
const TWICE = 2;

/** The floor's axis a quarter turn on from an axis, and the one back down its line: members of GRID_AXES. */
const across = (a: Vec): Vec => GRID_AXES.find((g) => g.x === 0 - a.y && g.y === a.x)!;
const back = (a: Vec): Vec => GRID_AXES.find((g) => g.x === 0 - a.x && g.y === 0 - a.y)!;
const says = (a: Vec): string => `the axis ${a.x}, ${a.y}`;

/** The middle of the Lancer's band along an axis, and of the Giant Ram's range (l.605; l.227, by the data's names). */
const midRam = (): number => (formationMeasures().ramFrom + formationMeasures().ramTo) * HALF;
const giantFar = (): number => proseNumber('giant_ram_to_L');
const midGiant = (): number => (proseNumber('giant_ram_from_L') + giantFar()) * HALF;

/** A bed on LA8 at the first level where the rule's own cap holds (l.523), the knight on the floor's origin. */
function bedAt(): Bed {
  const bed = makeBed();
  const land = Number(LAND.replace(/\D/g, ''));
  bed.state.meta.level = { ...bed.state.meta.level, land, level: 1 };
  const own = bed.data.number(CAP);
  for (let level = 1; ruleCap(bed.state, bed.ctx, CAP) !== own; level++) bed.state.meta.level = { ...bed.state.meta.level, level };
  bed.state.rider.pos = { x: 0, y: 0 };
  return bed;
}

/** The place from which the knight stands `along` down an axis and `side` to its side. */
function placeOn(bed: Bed, axis: Vec, along: number, side: number): Vec {
  const rider = bed.state.rider.pos;
  const c = across(axis);
  return { x: rider.x - axis.x * along + c.x * side, y: rider.y - axis.y * along + c.y * side };
}

/** A regular body of the land at a place. */
const put = (bed: Bed, name: string, at: Vec): Enemy => bed.put(bodyId(bed.data, LAND, name), 'regular', at);

/** The body's own unit bearing to the knight. */
function plainOf(bed: Bed, e: Enemy): Vec {
  const rider = bed.state.rider.pos;
  const len = Math.hypot(rider.x - e.pos.x, rider.y - e.pos.y);
  return { x: (rider.x - e.pos.x) / len, y: (rider.y - e.pos.y) / len };
}

/** The rule's say of a regular body's aim. */
const asked = (bed: Bed, e: Enemy, plain = plainOf(bed, e)): Vec | null => gridAim(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, plain);

/** A Lancer whose lane down an axis is announced: the rule's note, and its card in its tell on that axis. */
function announced(bed: Bed, at: Vec, axis: Vec): Enemy {
  const e = put(bed, LANCER, at);
  e.ai['formation'] = { at: bed.state.clock.tick, x: axis.x, y: axis.y };
  const k = keysOf(e);
  k.st = 'tell';
  k.dx = axis.x;
  k.dy = axis.y;
  return e;
}

/** The data id of a giant's body by its shown name, as the boss finds it (the catalogue's row). */
function giantId(bed: Bed, name: string): DataId {
  for (const group of Object.values(bed.data.tables.catalogue)) {
    for (const id of group.order) if (group.items[id]!['Land']?.raw === LAND && group.items[id]!['Shown name']?.raw === name) return id as DataId;
  }
  throw new Error(`no body "${name}" of ${LAND}`);
}

/** The Giant Dawn Lancer as the boss makes it (src/sim/boss/index.ts, the body of a fight), at a place. */
function giant(bed: Bed, at: Vec): Enemy {
  const hp = bed.state.view.w;
  return addEnemy(bed.state, {
    body: giantId(bed, FORMATION_GIANTS.ram), role: 'Charger', hpClass: 'Boss', form: 'giant', owner: 'boss', pos: { ...at }, prev: { ...at }, vel: { x: 0, y: 0 },
    radius: bed.data.number('enemy_giant_body_radius_L'), hurtRadius: bed.data.number('enemy_giant_hurt_radius_L'), hp, maxHp: hp,
    spawnTick: bed.state.clock.tick, onScreenTick: bed.state.clock.tick, targetable: true, contact: false, contactClass: 'Hit',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
}

/** The rule's say of a giant's aim, as the module's door asks it. */
const giantAsked = (bed: Bed, e: Enemy, plain = plainOf(bed, e)): Vec | null => formation.aim(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, GIANT_RAM, plain);

/**
 * A Giant Ram as the boss lays it (src/sim/boss/index.ts, layLunge): the tell's hazard with its printed lane,
 * a box from the feet down `dir`. The lane's length and width are the bed's own (the far end of the Ram's
 * range, the body's radius): the rule reads which way the lane runs and no more.
 */
function ram(bed: Bed, e: Enemy, dir: Vec): Hazard {
  const never = Number.MAX_SAFE_INTEGER;
  e.act = { state: 'tell', since: bed.state.clock.tick, until: never, card: GIANT_RAM, dir: plainOf(bed, e) };
  const h = addHazard(bed.state, {
    ownerId: e.id, owner: 'boss', attack: 'Giant Ram', card: GIANT_RAM, class: 'Heavy', phase: 'tell',
    shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: e.radius }, liveAt: never, endAt: never, once: true, raw: 0, own: {}, tellAt: bed.state.clock.tick,
  });
  h.mark = { kind: 'lane', shape: shapeBox(e.pos.x, e.pos.y, e.pos.x + dir.x * giantFar(), e.pos.y + dir.y * giantFar(), e.radius), from: bed.state.clock.tick };
  return h;
}

/** One tick of the rule's own, as the module calls it once a tick before any body thinks (LandRule.tick). */
function ruleTick(bed: Bed): void {
  bed.state.clock.tick += 1;
  formation.tick!(bed.state, bed.ctx, hostOf(bed.state, bed.ctx));
}

/** A shot in the air of a body of the enemies' (a bolt in flight): a hazard that can hurt. */
function shot(bed: Bed, of: Enemy): Hazard {
  const never = Number.MAX_SAFE_INTEGER;
  return addHazard(bed.state, {
    ownerId: of.id, owner: 'enemies', attack: 'Single Bolt', card: 'Single Bolt, Skirmisher', class: 'Heavy', phase: 'live',
    shape: { kind: 'circle', x: of.pos.x, y: of.pos.y, r: of.radius }, liveAt: bed.state.clock.tick, endAt: never, once: true, raw: 0, own: {}, tellAt: bed.state.clock.tick,
  });
}

/** A small solid on a body's axis just before the knight: where the body's lane passes him. */
function solidBeforeKnight(bed: Bed, e: Enemy, axis: Vec, along: number): void {
  bed.state.field.solids = [{ id: 0, class: 'small', shape: solidCircle(e.pos.x + axis.x * along, e.pos.y + axis.y * along, e.radius * HALF * HALF) }];
}

describe('Geometric Formation: a giant\'s Ram on each axis of the floor (l.605; ENEMIES-bosses.md l.612)', () => {
  it('a Ram told down the axis the rule gave, its printed lane along it, is a place of the count from its tell on, on each of the four axes', () => {
    for (const axis of GRID_AXES) {
      const bed = bedAt();
      const e = giant(bed, placeOn(bed, axis, midGiant(), formationMeasures().ramSide * HALF));
      expect(giantAsked(bed, e), says(axis)).toEqual(axis);
      const h = ram(bed, e, axis);
      expect(inPattern(bed.state, e), says(axis)).toBe(true);
      ruleTick(bed);
      expect(inPattern(bed.state, e), says(axis)).toBe(true);
      h.phase = 'spent';
      expect(inPattern(bed.state, e), says(axis)).toBe(true);
      expect(formationInPlay(bed.state), says(axis)).toBe(1);
    }
  });

  it('a lane printed back down the axis\'s line, or across it, is no Ram of the axis: nothing stands in the count, on each of the four axes', () => {
    for (const axis of GRID_AXES) {
      for (const dir of [back(axis), across(axis), back(across(axis))]) {
        const what = `${says(axis)}, the lane ${dir.x}, ${dir.y}`;
        const bed = bedAt();
        const e = giant(bed, placeOn(bed, axis, midGiant(), formationMeasures().ramSide * HALF));
        expect(giantAsked(bed, e), what).toEqual(axis);
        ram(bed, e, dir);
        expect(inPattern(bed.state, e), what).toBe(false);
        ruleTick(bed);
        expect(inPattern(bed.state, e), what).toBe(false);
        expect(formationInPlay(bed.state), what).toBe(0);
      }
    }
  });
});

describe('Geometric Formation: a second lane along the first, on each axis of the floor (l.605, "No second crossing direction")', () => {
  it('a taught Lancer across the knight from an announced lane is given the same line the other way; one a quarter turn round is denied', () => {
    for (const axis of GRID_AXES) {
      const bed = bedAt();
      const m = formationMeasures();
      announced(bed, placeOn(bed, axis, midRam(), m.ramSide * HALF), axis);
      const other = put(bed, LANCER, placeOn(bed, back(axis), midRam(), m.ramSide * HALF));
      const plain = plainOf(bed, other);
      const aim = asked(bed, other, plain);
      expect(aim, says(axis)).toEqual(back(axis));
      expect(aim, says(axis)).not.toBe(plain);
      const crossing = put(bed, LANCER, placeOn(bed, across(axis), midRam(), 0));
      const straight = plainOf(bed, crossing);
      expect(asked(bed, crossing, straight), says(axis)).toBe(straight);
    }
  });

  it('a giant across the knight from a Lancer\'s announced lane is given the same line the other way; a quarter turn round, the plain Ram', () => {
    for (const axis of GRID_AXES) {
      const bed = bedAt();
      const m = formationMeasures();
      expect(ruleCap(bed.state, bed.ctx, CAP)).toBeGreaterThan(1);
      announced(bed, placeOn(bed, axis, midRam(), m.ramSide * HALF), axis);
      const e = giant(bed, placeOn(bed, back(axis), midGiant(), m.ramSide * HALF));
      const plain = plainOf(bed, e);
      const aim = giantAsked(bed, e, plain);
      expect(aim, says(axis)).toEqual(back(axis));
      expect(aim, says(axis)).not.toBe(plain);
      const crossing = giant(bed, placeOn(bed, across(axis), midGiant(), 0));
      const straight = plainOf(bed, crossing);
      expect(giantAsked(bed, crossing, straight), says(axis)).toBe(straight);
    }
  });

  it('with the card\'s count of parallel lanes announced and the rule\'s cap not full, a giant along them is denied: the plain Ram (l.605, "At most 2 Lancers may announce parallel lanes")', () => {
    const bed = bedAt();
    const m = formationMeasures();
    const axis = GRID_AXES[0]!;
    expect(ruleCap(bed.state, bed.ctx, CAP)).toBeGreaterThan(parallelLancers());
    for (let i = 0; i < parallelLancers(); i++) announced(bed, placeOn(bed, axis, midRam(), (i - HALF) * m.ramSide), axis);
    expect(formationInPlay(bed.state)).toBe(parallelLancers());
    const e = giant(bed, placeOn(bed, back(axis), midGiant(), 0));
    const plain = plainOf(bed, e);
    expect(giantAsked(bed, e, plain)).toBe(plain);
    // The control: with one lane fewer the giant is given the line.
    const fewer = bedAt();
    for (let i = 1; i < parallelLancers(); i++) announced(fewer, placeOn(fewer, axis, midRam(), (i - HALF) * m.ramSide), axis);
    const g = giant(fewer, placeOn(fewer, back(axis), midGiant(), m.ramSide * HALF));
    expect(plainOf(fewer, g)).not.toEqual(back(axis));
    expect(giantAsked(fewer, g)).toEqual(back(axis));
  });
});

describe('Geometric Formation: the way down the axis (l.605, "legal"; l.227, "a passable straight path")', () => {
  it('a solid on a Lancer\'s axis just before the knight makes it no legal axis: the plain Ram, down the floor\'s x and down its y', () => {
    for (const axis of GRID_AXES) {
      const bed = bedAt();
      const m = formationMeasures();
      const e = put(bed, LANCER, placeOn(bed, axis, midRam(), m.ramSide * HALF));
      const plain = plainOf(bed, e);
      expect(asked(bed, e, plain), says(axis)).toEqual(axis);
      e.ai = {};
      solidBeforeKnight(bed, e, axis, midRam());
      expect(asked(bed, e, plain), says(axis)).toBe(plain);
    }
  });

  it('a solid on a giant\'s axis just before the knight makes it no legal axis: the plain Ram, down the floor\'s x and down its y', () => {
    for (const axis of GRID_AXES) {
      const bed = bedAt();
      const at = placeOn(bed, axis, midGiant(), formationMeasures().ramSide * HALF);
      const clear = giant(bed, at);
      expect(giantAsked(bed, clear), says(axis)).toEqual(axis);
      const walled = bedAt();
      const e = giant(walled, at);
      solidBeforeKnight(walled, e, axis, midGiant());
      const plain = plainOf(walled, e);
      expect(giantAsked(walled, e, plain), says(axis)).toBe(plain);
    }
  });
});

describe('Geometric Formation: a bound is within itself (l.605, "within")', () => {
  it('a Cantor the knight stands the sideways bound itself off the axis of fires down that axis; half a bound farther it starts no tell', () => {
    const m = formationMeasures();
    const far = (formationMeasures().ramFrom + formationMeasures().ramTo) * HALF;
    for (const axis of GRID_AXES) {
      const bed = bedAt();
      const e = put(bed, CANTOR, placeOn(bed, axis, far, m.boltSide));
      expect(asked(bed, e), says(axis)).toEqual(axis);
      const beyond = bedAt();
      const o = put(beyond, CANTOR, placeOn(beyond, axis, far, m.boltSide + m.boltSide * HALF));
      expect(asked(beyond, o), says(axis)).toBe(null);
    }
  });

  it('a Lancer the knight stands the sideways bound itself off the axis of locks its lane on that axis', () => {
    const m = formationMeasures();
    for (const axis of GRID_AXES) {
      const bed = bedAt();
      const e = put(bed, LANCER, placeOn(bed, axis, midRam(), m.ramSide));
      expect(asked(bed, e), says(axis)).toEqual(axis);
    }
  });

  it('a taught Lancer beyond the far bound, the knight the sideways bound itself off its axis, rams plainly: it waits for no axis', () => {
    const m = formationMeasures();
    for (const axis of GRID_AXES) {
      const bed = bedAt();
      const e = put(bed, LANCER, placeOn(bed, axis, m.ramTo + m.ramSide, m.ramSide));
      const plain = plainOf(bed, e);
      expect(asked(bed, e, plain), says(axis)).toBe(plain);
    }
  });

  it('the PICK of the Lancer\'s walk holds its own bound: with the knight\'s share to the side no greater than the sideways bound over the near bound the Lancer walks on; a quarter of the bound more, it rams plainly', () => {
    const m = formationMeasures();
    for (const axis of GRID_AXES) {
      // Twice the near bound down the axis and twice the sideways bound to its side: the share itself.
      const on = bedAt();
      const walker = put(on, LANCER, placeOn(on, axis, TWICE * m.ramFrom, TWICE * m.ramSide));
      expect(TWICE * m.ramFrom, says(axis)).toBeLessThanOrEqual(m.ramTo);
      expect(asked(on, walker), says(axis)).toBe(null);
      const off = bedAt();
      const denied = put(off, LANCER, placeOn(off, axis, TWICE * m.ramFrom, TWICE * m.ramSide + m.ramSide * HALF * HALF));
      const plain = plainOf(off, denied);
      expect(asked(off, denied, plain), says(axis)).toBe(plain);
    }
  });

  it('a giant the knight stands the far end of the Giant Ram\'s range down the axis of, or the sideways bound itself off it, is given the axis', () => {
    const m = formationMeasures();
    for (const axis of GRID_AXES) {
      // Half the bound to the side, so that the plain Ram is not down the axis itself and the two can be told apart.
      const far = bedAt();
      const atEnd = giant(far, placeOn(far, axis, giantFar(), m.ramSide * HALF));
      expect(plainOf(far, atEnd), says(axis)).not.toEqual(axis);
      expect(giantAsked(far, atEnd), says(axis)).toEqual(axis);
      const wide = bedAt();
      const atSide = giant(wide, placeOn(wide, axis, midGiant(), m.ramSide));
      expect(plainOf(wide, atSide), says(axis)).not.toEqual(axis);
      expect(giantAsked(wide, atSide), says(axis)).toEqual(axis);
    }
  });
});

describe('Geometric Formation: a shot in the air (formation.ts, gridAim: "A body whose own pattern or shot is still in play starts nothing")', () => {
  it('a Cantor whose own shot still flies is given its plain aim and nothing is noted on it, though the rule gave it no axis before', () => {
    const bed = bedAt();
    const m = formationMeasures();
    const e = put(bed, CANTOR, placeOn(bed, GRID_AXES[0]!, midRam(), m.boltSide * HALF));
    shot(bed, e);
    const plain = plainOf(bed, e);
    expect(asked(bed, e, plain)).toBe(plain);
    expect(e.ai['formation']).toBeUndefined();
  });

  it('another body\'s shot in the air bars no Cantor: it is given its axis', () => {
    const bed = bedAt();
    const m = formationMeasures();
    const axis = GRID_AXES[0]!;
    const e = put(bed, CANTOR, placeOn(bed, axis, midRam(), m.boltSide * HALF));
    const other = put(bed, CANTOR, placeOn(bed, back(axis), midRam() + midRam(), midRam()));
    shot(bed, other);
    expect(asked(bed, e)).toEqual(axis);
    expect(inPattern(bed.state, other)).toBe(false);
  });
});
