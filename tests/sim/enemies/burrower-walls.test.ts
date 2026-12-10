// O32 (work/OWED.md, D's row, "Walls that ... clip a blast"), the Burrower's part: a map's wall cuts its
// Fissure strip. game-plan/ENEMIES-behaviours.md l.467 (Erupt, Tell): "If terrain blocks the strip, clip it
// before the tell"; l.478 (Double Break, Tell): "Clip against terrain before either tell". The strip is a
// box that hurts and the same box painted (the keeper's rows O778, O780), a shape the contract's key of the walls cuts nothing on
// (clip.ts, clipCentre), so the hand shortens the strip itself: it ends where its middle line from the seam
// first meets a solid the contract's key is cut by (clipWalls).
//
// Not about the view: every bed is laid at the view of 1 by name. Every length is a measure of the card by
// its name or a share of one; the wall's own depth is a share of the strip's width, a length of this bed
// and no number of the game.
import { describe, expect, it } from 'vitest';
import { SOLID_STOPS, clipsMark, solidCapsule } from '../../../src/sim/contract/index';
import type { BoxShape, Enemy, Hazard, Solid, SolidClass, Vec } from '../../../src/sim/contract/index';
import { burrower } from '../../../src/sim/enemies/burrower';
import { keysOf } from '../../../src/sim/enemies/hand';
import { num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, makeHandBed } from './handbed';
import type { HandBed } from './handbed';
import { VIEW_OF_ONE } from './driver';

const ERUPT = 'Erupt, Burrower';
const DOUBLE = 'Double Break, elite Burrower';
const LAND = 'LA2';
const BODY = 'Root Creeper';
/** The limit of each test of this file, a number of its own: a hand's bed rides the loop of the hand. */
const FILE_MS = RIDE_LIMIT_MS;

type Form = 'regular' | 'elite';
const headingOf = (form: Form): string => (form === 'elite' ? DOUBLE : ERUPT);
const CLASSES = Object.keys(SOLID_STOPS) as SolidClass[];
const QUARTER = Math.PI / 2;
const band = (heading: string): number => (num(heading, 'digFrom_L') + num(heading, 'digTo_L')) / 2;
let nextId = 1;

/** A straight solid of the class through (x, y), its spine along `angle`, longer than the view, `depth` deep. */
function solidAt(bed: HandBed, cls: SolidClass, x: number, y: number, angle: number, depth: number): Solid {
  const view = bed.state.view;
  const base = { id: nextId++, class: cls, shape: solidCapsule(x, y, view.h + view.w, depth, angle) };
  return cls === 'barrier' ? ({ ...base, until: Infinity, owner: 'field' } as Solid) : base;
}

/** A Burrower at the origin, the rider standing in the middle of its dig band to its right: it breaks out under him, its strip to the right. */
function bedWith(form: Form): { bed: HandBed; e: Enemy } {
  const bed = makeHandBed([burrower], undefined, VIEW_OF_ONE);
  bed.rider({ x: band(headingOf(form)), y: 0 });
  return { bed, e: bed.put(LAND, BODY, form, { x: 0, y: 0 }) };
}

/** Run a body to the first tick of its next tell; its strip. */
function toTell(bed: HandBed, e: Enemy): Hazard {
  expect(bed.until(() => keysOf(e).st === 'tell')).toBe(true);
  return bed.hazardsOf(e)[0]!;
}

/** The two ends of a strip's hurt along a bearing from a seam: the least and the most of it, and its half width across (`r`): the rectangle that hurts. */
function reach(h: Hazard, seam: Vec, dir: Vec): { from: number; to: number; r: number } {
  const b = h.shape as BoxShape;
  expect(b.kind).toBe('box');
  const mid = (b.x - seam.x) * dir.x + (b.y - seam.y) * dir.y;
  const along = Math.abs(b.hx * dir.x + b.hy * dir.y);
  // A box shorter than wide lies with its half vector across (hand.ts, cardBox): its reach along is then `w`.
  const across = Math.abs(b.hx * dir.y - b.hy * dir.x);
  return along >= across ? { from: mid - along, to: mid + along, r: b.w } : { from: mid - b.w, to: mid + b.w, r: across };
}

/** The two ends of a strip's painted box along a bearing from a seam, and its half width across. */
function painted(h: Hazard, seam: Vec, dir: Vec): { from: number; to: number; half: number } {
  const b = h.mark!.shape as BoxShape;
  expect(b.kind).toBe('box');
  const mid = (b.x - seam.x) * dir.x + (b.y - seam.y) * dir.y;
  const along = Math.abs(b.hx * dir.x + b.hy * dir.y);
  // A box shorter than wide lies with its half vector across (hand.ts, cardBox): its reach along is then `w`.
  const across = Math.abs(b.hx * dir.y - b.hy * dir.x);
  return along >= across ? { from: mid - along, to: mid + along, half: b.w } : { from: mid - b.w, to: mid + b.w, half: across };
}

/** The first strip of a body, with a solid of a class across it at a way ahead of the seam (a share of the strip's reach ahead), or none. */
function first(form: Form, cls: SolidClass | null, share: number): { bed: HandBed; e: Enemy; h: Hazard; seam: Vec; face: number; ahead: number; back: number; width: number } {
  const heading = headingOf(form);
  const { bed, e } = bedWith(form);
  const width = num(heading, 'stripWidth_L');
  const back = num(heading, 'seamBack_L');
  const ahead = num(heading, 'stripLength_L') - back;
  const depth = width / 4;
  const seamX = band(heading);
  const wallX = seamX + ahead * share;
  if (cls) bed.state.field.solids = [solidAt(bed, cls, wallX, 0, QUARTER, depth)];
  const h = toTell(bed, e);
  const seam = { x: e.pos.x, y: e.pos.y };
  expect(seam.x).toBeCloseTo(seamX);
  expect(seam.y).toBeCloseTo(0);
  return { bed, e, h, seam, face: wallX - depth / 2 - seam.x, ahead, back, width };
}

const RIGHT: Vec = { x: 1, y: 0 };

describe.each(['regular', 'elite'] as const)('the Fissure strip of a %s Burrower at a map\'s wall (l.467, l.478)', (form) => {
  it('lies whole, as its card says, where no solid stands: the field is as it was', () => {
    const made = first(form, null, 1 / 2);
    const hurt = reach(made.h, made.seam, RIGHT);
    expect(hurt.from).toBeCloseTo(0 - made.back);
    expect(hurt.to).toBeCloseTo(made.ahead);
    expect(hurt.r).toBe(made.width / 2);
    const box = painted(made.h, made.seam, RIGHT);
    expect(box.from).toBeCloseTo(0 - made.back);
    expect(box.to).toBeCloseTo(made.ahead);
    expect(box.half).toBeCloseTo(made.width / 2);
  }, FILE_MS);

  it('ends at the wall\'s near face, what hurts and what is painted both, and keeps its width and its end behind the seam', () => {
    const made = first(form, 'wall', 1 / 2);
    expect(made.face).toBeGreaterThan(made.width);
    expect(made.face).toBeLessThan(made.ahead);
    const hurt = reach(made.h, made.seam, RIGHT);
    expect(hurt.to).toBeCloseTo(made.face);
    expect(hurt.from).toBeCloseTo(0 - made.back);
    expect(hurt.r).toBe(made.width / 2);
    const box = painted(made.h, made.seam, RIGHT);
    expect(box.to).toBeCloseTo(made.face);
    expect(box.from).toBeCloseTo(0 - made.back);
    expect(box.half).toBeCloseTo(made.width / 2);
  }, FILE_MS);

  it('hurts the rider before the wall and never beyond it, on the strike', () => {
    for (const side of ['before', 'beyond'] as const) {
      const made = first(form, 'wall', 1 / 2);
      const { bed, e } = made;
      const far = bed.data.number('rider_hurt_radius_L');
      // Before: on the strip's middle line, half the way to the wall. Beyond: on the same line, as far past
      // the wall's near face as his own hurt circle and the wall's depth, inside the card's whole strip.
      const x = side === 'before' ? made.seam.x + made.face / 2 : made.seam.x + made.face + made.width / 4 + far + far;
      expect(x - made.seam.x).toBeLessThan(made.ahead);
      bed.rider({ x, y: 0 });
      expect(bed.until(() => keysOf(e).st !== 'tell' && keysOf(e).st !== 'strike')).toBe(true);
      expect(bed.touches.map((t) => t.ownerId), side).toEqual(side === 'before' ? [e.id] : []);
    }
  }, FILE_MS);

  it.each(CLASSES)('a solid of the class %s cuts it exactly where the contract says the class cuts a mark', (cls) => {
    const made = first(form, cls, 1 / 2);
    const hurt = reach(made.h, made.seam, RIGHT);
    const cut = clipsMark(made.bed.state.field.solids![0]!);
    expect(hurt.to).toBeCloseTo(cut ? made.face : made.ahead);
    expect(painted(made.h, made.seam, RIGHT).to).toBeCloseTo(cut ? made.face : made.ahead);
  }, FILE_MS);

  it('a wall nearer than the strip is wide leaves a hurt that passes neither the wall nor the strip\'s own back end', () => {
    const made = first(form, 'wall', 1 / 8);
    expect(made.face + made.back).toBeLessThan(made.width);
    expect(made.face).toBeGreaterThan(0);
    const hurt = reach(made.h, made.seam, RIGHT);
    expect(hurt.to).toBeLessThanOrEqual(made.face + 1e-9);
    expect(hurt.from).toBeGreaterThanOrEqual(0 - made.back - 1e-9);
    expect(hurt.r).toBeLessThanOrEqual(made.width / 2);
    const box = painted(made.h, made.seam, RIGHT);
    expect(box.to).toBeCloseTo(made.face);
    expect(box.from).toBeCloseTo(0 - made.back);
    expect(box.half).toBeCloseTo(made.width / 2);
  }, FILE_MS);

  it('a wall behind the seam, nearer than the strip starts, cuts its back end', () => {
    const heading = headingOf(form);
    const { bed, e } = bedWith(form);
    const width = num(heading, 'stripWidth_L');
    const back = num(heading, 'seamBack_L');
    const depth = back / 4;
    const wallX = band(heading) - back / 2;
    bed.state.field.solids = [solidAt(bed, 'wall', wallX, 0, QUARTER, depth)];
    // The body is under the soil on its way: the bed's host walks it through (HandBed.wall answers a whole step).
    const h = toTell(bed, e);
    const seam = { x: e.pos.x, y: e.pos.y };
    expect(seam.x).toBeCloseTo(band(heading));
    const face = wallX + depth / 2 - seam.x;
    expect(face).toBeLessThan(0);
    expect(face).toBeGreaterThan(0 - back);
    const hurt = reach(h, seam, RIGHT);
    expect(hurt.from).toBeCloseTo(face);
    expect(hurt.to).toBeCloseTo(num(heading, 'stripLength_L') - back);
    expect(hurt.r).toBe(width / 2);
    expect(painted(h, seam, RIGHT).from).toBeCloseTo(face);
  }, FILE_MS);
});

describe('a seam that stands in a wall (l.467: a strip cut to nothing is no strip)', () => {
  it.each(['regular', 'elite'] as const)('a %s Burrower lays no strip there and comes up harmless; with no wall it lays one', (form) => {
    for (const walled of [false, true]) {
      const heading = headingOf(form);
      const { bed, e } = bedWith(form);
      // The bed's field names no free place (Field.freePlace is not there), so the hand alone answers.
      expect(bed.ctx.modules.field.freePlace).toBeUndefined();
      if (walled) bed.state.field.solids = [solidAt(bed, 'wall', band(heading), 0, QUARTER, num(heading, 'stripWidth_L'))];
      const laid: number[] = [];
      expect(bed.until(() => {
        laid.push(...bed.hazardsOf(e).map((h) => h.id));
        return e.targetable && keysOf(e).st !== 'tell' && keysOf(e).st !== 'strike' && bed.state.clock.tick > bed.ctx.ticks(num(heading, 'dig_s'));
      })).toBe(true);
      expect(laid.length > 0, String(walled)).toBe(!walled);
      // He stands on the seam: the strip that is laid strikes him, the emergence with none does not.
      expect(bed.touches.length > 0, String(walled)).toBe(!walled);
    }
  }, FILE_MS);
});

describe('the second strip of a Double Break at a map\'s wall (l.478, "Clip against terrain before either tell")', () => {
  /** An elite's two strips, with a wall across the second's bearing at a share of its reach ahead of the first seam, or none. */
  function second(walled: boolean): { h: Hazard; seam: Vec; dir: Vec; face: number; ahead: number; back: number; width: number } {
    const plain = bedWith('elite');
    toTell(plain.bed, plain.e);
    expect(plain.bed.until(() => keysOf(plain.e).st === 'move' || plain.bed.hazardsOf(plain.e).length === 0)).toBe(true);
    const two = toTell(plain.bed, plain.e);
    const seam2 = { x: plain.e.pos.x, y: plain.e.pos.y };
    const c = two.shape as BoxShape;
    expect(c.kind).toBe('box');
    const len = Math.hypot(c.hx, c.hy);
    const dir = { x: c.hx / len, y: c.hy / len };
    const width = num(DOUBLE, 'secondStripWidth_L');
    const back = num(DOUBLE, 'seamBack_L');
    const ahead = num(DOUBLE, 'secondStripLength_L') - back;
    // The second strip is the first's turned a quarter (l.478): across the first's bearing.
    expect(Math.abs(dir.x)).toBeLessThan(1e-9);
    if (!walled) return { h: two, seam: seam2, dir, face: ahead, ahead, back, width };
    const { bed, e } = bedWith('elite');
    const depth = width / 4;
    const at = { x: seam2.x + dir.x * (ahead / 2), y: seam2.y + dir.y * (ahead / 2) };
    // A wall along the first strip's bearing, across the second's, clear of the first strip's own width.
    expect(ahead / 2 - depth / 2).toBeGreaterThan(num(DOUBLE, 'stripWidth_L') / 2);
    bed.state.field.solids = [solidAt(bed, 'wall', at.x, at.y, 0, depth)];
    toTell(bed, e);
    expect(bed.until(() => keysOf(e).st === 'move' || bed.hazardsOf(e).length === 0)).toBe(true);
    const h = toTell(bed, e);
    const seam = { x: e.pos.x, y: e.pos.y };
    expect(seam.x).toBeCloseTo(seam2.x);
    expect(seam.y).toBeCloseTo(seam2.y);
    return { h, seam, dir, face: ahead / 2 - depth / 2, ahead, back, width };
  }

  it('lies whole where no solid stands', () => {
    const made = second(false);
    const hurt = reach(made.h, made.seam, made.dir);
    expect(hurt.to).toBeCloseTo(made.ahead);
    expect(hurt.from).toBeCloseTo(0 - made.back);
  }, FILE_MS);

  it('ends at the wall\'s near face, what hurts and what is painted both', () => {
    const made = second(true);
    const hurt = reach(made.h, made.seam, made.dir);
    expect(hurt.to).toBeCloseTo(made.face);
    expect(hurt.from).toBeCloseTo(0 - made.back);
    expect(hurt.r).toBe(made.width / 2);
    const box = painted(made.h, made.seam, made.dir);
    expect(box.to).toBeCloseTo(made.face);
    expect(box.from).toBeCloseTo(0 - made.back);
  }, FILE_MS);
});
