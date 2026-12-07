// O32 (work/OWED.md, D's row, "Walls that ... clip a blast"): a map's wall stops a Sapper's blast.
// game-plan/ENEMIES-behaviours.md l.283 (Lit Fuse, Strike): "Solid walls stop the hit; clip the shown disk at
// the wall if it intersects"; l.292 (Deep Fuse, Tell): "fixed 1.80 L outer radius with 0.75 L core outline,
// clipped against terrain"; l.305 (Dead Fuse, Strike): "Clip against solid terrain as with the live blast".
// The contract's word of it is `Hazard.clip` 'walls' (src/sim/contract/types.ts; its one reading clippedAt
// and clipCuts of clip.ts): with the key the rider's step and his way out take no hurt at a place the wall
// cuts from the shape's centre, and the scene cuts the picture there. The bodies the blast strikes are the
// hand's own (sapper.ts, blastBodies), so this file asks them of the hand.
//
// Not about the view: every bed is laid at the view of 1 by name. Every length is a measure of the card by
// its name or a share of one; the wall's own depth is a share of the card's radius, a length of this bed and
// no number of the game.
import { describe, expect, it } from 'vitest';
import { SOLID_STOPS, clipStrays, clippedAt, clipsMark, solidCapsule } from '../../../src/sim/contract/index';
import type { Enemy, EnemyHit, Hazard, Solid, SolidClass, Vec } from '../../../src/sim/contract/index';
import { keysOf } from '../../../src/sim/enemies/hand';
import { bodyId } from '../../../src/sim/enemies/index';
import { classOf, classesOf, num } from '../../../src/sim/enemies/reads';
import { sapper } from '../../../src/sim/enemies/sapper';
import { RIDE_LIMIT_MS, makeHandBed } from './handbed';
import type { HandBed } from './handbed';
import { VIEW_OF_ONE, bodiesOf, makeBed } from './driver';

const LIT = 'Lit Fuse, Sapper';
const DEEP = 'Deep Fuse, elite Sapper';
const DEAD = 'Dead Fuse, Sapper killed by the player or by another Sapper before a live blast';
const LAND = 'LA1';
const BODY = 'Siege Sapper';
const OTHER = 'Boar Raider';
/** The limit of each test of this file: a bed of the real module is in it. */
const FILE_MS = RIDE_LIMIT_MS;

type Form = 'regular' | 'elite';
const headingOf = (form: Form): string => (form === 'elite' ? DEEP : LIT);
const CLASSES = Object.keys(SOLID_STOPS) as SolidClass[];
const QUARTER = Math.PI / 2;
let nextId = 1;

/** A straight solid of the class, upright at `x`, longer than the view, a quarter of the Lit Fuse's radius deep. */
function upright(bed: { state: HandBed['state'] }, cls: SolidClass, x: number): Solid {
  const view = bed.state.view;
  const base = { id: nextId++, class: cls, shape: solidCapsule(x, view.y, view.h + view.w, num(LIT, 'radius_L') / 4, QUARTER) };
  return cls === 'barrier' ? ({ ...base, until: Infinity, owner: 'field' } as Solid) : base;
}

interface Laid { bed: HandBed; e: Enemy; behind: Enemy; near: Enemy; wallX: number; r: number; solid: Solid | null }

/**
 * A Sapper at its card's range right of the rider; a solid of the class upright beyond it, half the way to
 * the edge of its blast (for the elite, half the way from its core to the edge); one body beyond the solid,
 * its middle on the blast's edge, and its twin as far from the Sapper with no solid between.
 */
function laid(form: Form, cls: SolidClass | null): Laid {
  const heading = headingOf(form);
  const bed = makeHandBed([sapper], undefined, VIEW_OF_ONE);
  bed.rider({ x: 0, y: 0 });
  const e = bed.put(LAND, BODY, form, { x: num(heading, 'range_L'), y: 0 });
  const r = num(heading, 'radius_L');
  const inner = form === 'elite' ? num(heading, 'coreRadius_L') : 0;
  const wallX = e.pos.x + (inner + r) / 2;
  const solid = cls ? upright(bed, cls, wallX) : null;
  if (solid) bed.state.field.solids = [solid];
  const behind = bed.put(LAND, OTHER, 'regular', { x: e.pos.x + r, y: 0 });
  const near = bed.put(LAND, OTHER, 'regular', { x: e.pos.x, y: r });
  return { bed, e, behind, near, wallX, r, solid };
}

/** The Sapper's fuse lit and its tell run to the tick of the blast. */
function blow(made: Laid, form: Form): Hazard[] {
  const { bed, e } = made;
  bed.step();
  expect(keysOf(e).st).toBe('tell');
  const marks = bed.hazardsOf(e).map((h) => structuredClone(h));
  bed.step(bed.ctx.ticks(num(headingOf(form), 'tell_s')));
  expect(bed.perished).toEqual([e.id]);
  return marks;
}

describe('Lit Fuse: a map\'s wall stops the hit (l.283)', () => {
  it('its ring carries the contract\'s key of the walls from the tell\'s first tick, on a shape the key can cut', () => {
    const made = laid('regular', 'wall');
    const marks = blow(made, 'regular');
    expect(marks).toHaveLength(1);
    expect(marks[0]!.phase).toBe('tell');
    expect(marks[0]!.clip).toBe('walls');
    expect(clipStrays(marks[0]!)).toBe(false);
  });

  it('strikes no body that stands behind the wall, and strikes its twin that stands as far with no wall between', () => {
    const made = laid('regular', 'wall');
    blow(made, 'regular');
    expect(made.bed.hurts.map((h) => [h.target, h.cls, h.by])).toEqual([[made.near.id, classOf(LIT), made.e.id]]);
    expect(made.behind.hp).toBe(made.behind.maxHp);
  });

  it('strikes both where no wall stands: the field is as it was', () => {
    const made = laid('regular', null);
    blow(made, 'regular');
    expect(made.bed.hurts.map((h) => h.target).sort()).toEqual([made.behind.id, made.near.id].sort());
  });

  it('by the contract\'s one reading the live blast does not hurt the rider at a place behind the wall, and hurts him before it', () => {
    const made = laid('regular', 'wall');
    const { bed, e } = made;
    bed.step();
    const ring = bed.hazardsOf(e)[0]!;
    // A place on the blast's own edge, beyond the wall.
    const behind: Vec = { x: e.pos.x + made.r, y: 0 };
    expect(behind.x).toBeGreaterThan(made.wallX);
    expect(clippedAt(bed.state, ring, behind.x, behind.y)).toBe(true);
    // The rider where he stood when the fuse was lit, on the Sapper's own side.
    expect(clippedAt(bed.state, ring, bed.state.rider.pos.x, bed.state.rider.pos.y)).toBe(false);
  });

  it.each(CLASSES)('a solid of the class %s spares the body behind it exactly where the contract says the class cuts a mark', (cls) => {
    const made = laid('regular', cls);
    blow(made, 'regular');
    const struck = made.bed.hurts.map((h) => h.target);
    expect(struck.includes(made.near.id)).toBe(true);
    expect(struck.includes(made.behind.id)).toBe(!clipsMark(made.solid!));
  });
});

describe('Deep Fuse: both zones are clipped (l.292)', () => {
  it('its core and its outer ring both carry the key, each on a shape the key can cut', () => {
    const made = laid('elite', 'wall');
    const marks = blow(made, 'elite');
    expect(marks.map((h) => h.shape.kind).sort()).toEqual(['circle', 'ring']);
    for (const h of marks) {
      expect(h.clip, h.shape.kind).toBe('walls');
      expect(clipStrays(h), h.shape.kind).toBe(false);
    }
  });

  it('strikes no body behind a wall that crosses its outer area, and strikes its twin with the outer area\'s class', () => {
    const made = laid('elite', 'wall');
    blow(made, 'elite');
    expect(made.bed.hurts.map((h) => [h.target, h.cls])).toEqual([[made.near.id, classesOf(DEEP)[1]]]);
  });
});

describe('Dead Fuse: clipped "as with the live blast" (l.305)', () => {
  /** An unarmed Sapper far from the rider, killed where it stands. */
  function popped(cls: SolidClass | null, other: string): Laid {
    const bed = makeHandBed([sapper], undefined, VIEW_OF_ONE);
    bed.rider({ x: 0, y: 0 });
    const r = num(DEAD, 'radius_L');
    const e = bed.put(LAND, BODY, 'regular', { x: num(LIT, 'range_L') + num(LIT, 'radius_L') + r, y: 0 });
    const wallX = e.pos.x + r / 2;
    const solid = cls ? upright(bed, cls, wallX) : null;
    if (solid) bed.state.field.solids = [solid];
    const behind = bed.put(LAND, other, 'regular', { x: e.pos.x + r, y: 0 });
    const near = bed.put(LAND, other, 'regular', { x: e.pos.x, y: r });
    bed.step();
    expect(keysOf(e).st).toBe('move');
    return { bed, e, behind, near, wallX, r, solid };
  }

  it('its pop carries the key, on a shape the key can cut', () => {
    const made = popped('wall', OTHER);
    made.bed.kill(made.e);
    const pop = made.bed.hazardsOf(made.e).filter((h) => h.phase !== 'spent');
    expect(pop).toHaveLength(1);
    expect(pop[0]!.clip).toBe('walls');
    expect(clipStrays(pop[0]!)).toBe(false);
  });

  it('strikes no body behind the wall, and strikes its twin', () => {
    const made = popped('wall', OTHER);
    made.bed.kill(made.e);
    expect(made.bed.hurts.map((h) => [h.target, h.cls])).toEqual([[made.near.id, classOf(DEAD)]]);
  });

  it('chains to no Sapper behind the wall: only the twin pops in its turn', () => {
    const made = popped('wall', BODY);
    const { bed } = made;
    bed.kill(made.e);
    bed.step(bed.ctx.ticks(num(DEAD, 'chainDelay_s')) + bed.ctx.ticks(num(DEAD, 'strike_s')));
    expect(bed.hurts.map((h) => h.target)).toEqual([made.near.id]);
    expect(bed.state.enemies.includes(made.behind)).toBe(true);
    expect(made.behind.hp).toBe(made.behind.maxHp);
  });

  it('strikes both where no wall stands', () => {
    const made = popped(null, OTHER);
    made.bed.kill(made.e);
    expect(made.bed.hurts.map((h) => h.target).sort()).toEqual([made.behind.id, made.near.id].sort());
  });
});

describe('in the module itself, a body the boss owns', () => {
  /**
   * A Sapper of the real module, its fuse lit at its range from the rider; then, on the first tick of its
   * tell, a wall upright beyond it and a body the boss owns on each side (a body of the level's first taught
   * role handed to the boss, which the enemies' module neither moves nor hurts of itself).
   */
  function ride(walled: boolean): { hits: { id: number; hit: EnemyHit }[]; behind: Enemy; near: Enemy } {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const rider = bed.state.rider.pos;
    const r = num(LIT, 'radius_L');
    const e = bed.put(bodyId(bed.data, LAND, BODY), 'regular', { x: rider.x + num(LIT, 'range_L'), y: rider.y });
    const wait = bed.ctx.ticks(bed.data.number('arrival_grace_s')) + bed.ctx.ticks(bed.data.number('despawn_far_delay_s'));
    for (let i = 0; i < wait && keysOf(e).st !== 'tell'; i++) bed.step();
    expect(keysOf(e).st).toBe('tell');
    if (walled) bed.state.field.solids = [upright(bed, 'wall', e.pos.x + r / 2)];
    const body = bodiesOf(bed)[0]!.body;
    const behind = bed.put(body, 'regular', { x: e.pos.x + r, y: e.pos.y });
    const near = bed.put(body, 'regular', { x: e.pos.x, y: e.pos.y + r });
    behind.owner = 'boss';
    near.owner = 'boss';
    bed.step(bed.ctx.ticks(num(LIT, 'tell_s')));
    return { hits: bed.calls.bossHits, behind, near };
  }

  it('behind the wall it is handed no hit through the boss\'s door, and its twin is handed one', { timeout: FILE_MS }, () => {
    const { hits, behind, near } = ride(true);
    expect(hits.map((h) => h.id)).toEqual([near.id]);
    expect(hits.some((h) => h.id === behind.id)).toBe(false);
  });

  it('with no wall both are handed one', { timeout: FILE_MS }, () => {
    const { hits, behind, near } = ride(false);
    expect(hits.map((h) => h.id).sort()).toEqual([behind.id, near.id].sort());
  });
});
