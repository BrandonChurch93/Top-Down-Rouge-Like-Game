// The Briar Snag at the wall of a map (the lead's ruling of Dec 6, 2026, 12:05 PM MT, and his order of
// 1:47 PM: "a snag that meets a solid is LAID AND CLIPPED, not left out"; the row was the enemies builder's,
// written here by the elites builder while his machine was away).
// game-plan/ENEMIES-behaviours.md l.540 (the snag's Tell): "0.60 s broken amber root circle, 0.90 L diameter,
// clipped to dry playable floor at lock". Before this row a snag whose disk met any solid of the field was
// not laid at all (landrule.ts, onFloor: the field's free place of the disk was another place). Now the
// snag is a circle with the contract's key of the walls (`Hazard.clip` 'walls'; clip.ts), as the Venom
// Toad's pool, the Lingering Bile's ring and the Cinder Fall's ring are (./pools-walls.test.ts), and the one
// reading of the key (clippedAt) says where it is cut.
//
// WHAT IS HELD
//  - a snag whose disk meets a map's wall is laid, whole, at its anchor, with the key; past the wall it is
//    cut, before the wall and beside its middle it is not;
//  - a snag whose disk meets a solid that is no wall (a prop) is laid whole and cut nowhere (ENEMIES-elites.md
//    l.20, "never at field pillars": the key cuts at a map's wall and at a gate alone);
//  - a snag whose ANCHOR stands inside a wall (a Hook's fan tip, a Clamp's far face, l.539) is laid at the
//    last place on the way from its carrier's feet to the anchor where the carrier's own body stands clear
//    of the wall, and from there the floor before the wall is not cut;
//  - with no solid near, the snag is the one it was, the key beside it.
// What it does NOT hold: the carriers' own anchors on a real ride of a walled level of LA2 (the beds alone);
// the scene's cut of the picture; the rider's slow at a cut place (src/sim/rider/words.ts, slowShare, reads
// the whole disk and no key: the rider's row); "dry" (the field holds no water).
//
// The field's free place is doubled by the contract's own words of it (modules.ts, freePlace: "the place
// nearest to `pos` where a circle of `radius` lies clear of every solid; `pos` itself ... when it is
// clear"): the bed's field names none, and the old refusal read it.
// Not about the view: every bed is laid at the view of 1 by name. Every length is the card's, by its name,
// or a share of one.
import { describe, expect, it } from 'vitest';
import { clipStrays, clippedAt, solidCapsule, solidCircle, solidGap, solidsOf } from '../../../src/sim/contract/index';
import type { Enemy, Hazard, Solid, State, Vec } from '../../../src/sim/contract/index';
import { bodyId, hostOf } from '../../../src/sim/enemies/index';
import { SNAG, SNAG_CARRIERS, leaveSnag, snagRadius } from '../../../src/sim/enemies/landrule';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, makeBed } from './driver';
import type { Bed } from './driver';

const LAND = 'LA2';
/** The limit of each test of this file, a number of its own: each bed is the real module's. */
const FILE_MS = RIDE_LIMIT_MS;
const QUARTER = Math.PI / 2;
let nextId = 1;

/** A bed at the view of 1 whose field answers freePlace by the contract's words: a disk that meets a solid is moved. */
function bedOf(): Bed {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  bed.ctx.modules.field.freePlace = (state: State, _ctx: unknown, pos: Vec, radius: number): Vec =>
    solidsOf(state).some((s) => solidGap(s.shape, pos.x, pos.y, radius) < 0) ? { x: pos.x - radius - radius, y: pos.y } : { x: pos.x, y: pos.y };
  return bed;
}

/** A carrier of the rule, far from the rider: its snags are laid by hand. `at`: its feet. */
function carrier(bed: Bed, at: Vec): Enemy {
  return bed.put(bodyId(bed.data, LAND, SNAG_CARRIERS[0]!), 'regular', at);
}

/** A place far from the rider and from every body of a test, by the view's own size. */
function farOf(bed: Bed): Vec {
  const view = bed.state.view;
  return { x: view.x + view.w + view.h, y: view.y + view.w + view.h };
}

/** A wall upright, longer than the view, `depth` deep, whose face toward the lesser x lies at `face`. */
function wall(bed: Bed, face: number, depth: number): Solid {
  const view = bed.state.view;
  return { id: nextId++, class: 'wall', shape: solidCapsule(face + depth / 2, farOf(bed).y, view.h + view.w, depth, QUARTER) };
}

const lay = (bed: Bed, e: Enemy, at: Vec): Hazard | null => leaveSnag(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, at);
const disk = (h: Hazard): { x: number; y: number; r: number } => {
  if (h.shape.kind !== 'circle') throw new Error('A snag is a disk');
  return h.shape;
};

describe('the Briar Snag at a solid: laid and clipped, not left out (l.540)', () => {
  it('a snag whose disk meets a map\'s wall is laid whole at its anchor with the key, and is cut past the wall alone', () => {
    const bed = bedOf();
    const at = farOf(bed);
    const r = snagRadius();
    const e = carrier(bed, { x: at.x - r - r - r, y: at.y });
    // The wall's face half the way from the snag's middle to its edge.
    const w = wall(bed, at.x + r / 2, r);
    bed.state.field.solids = [w];
    const snag = lay(bed, e, at);
    expect(snag, 'the snag is laid').not.toBeNull();
    expect(snag!.own['hand']).toBe(SNAG);
    expect(disk(snag!)).toEqual({ kind: 'circle', x: at.x, y: at.y, r });
    expect(snag!.clip, 'the key').toBe('walls');
    expect(clipStrays(snag!), 'the key on a shape it can cut').toBe(false);
    // The word of the patch is the whole disc still: the cut is the reader's, by the key.
    expect(snag!.mark!.shape).toEqual(snag!.shape);
    expect(clippedAt(bed.state, snag!, at.x + r, at.y), 'beyond the wall, on the snag\'s own edge').toBe(true);
    expect(clippedAt(bed.state, snag!, at.x - r / 2, at.y), 'before the wall').toBe(false);
    expect(clippedAt(bed.state, snag!, at.x, at.y + r / 2), 'beside the middle').toBe(false);
    // With the wall gone the same snag is whole.
    bed.state.field.solids = [];
    expect(clippedAt(bed.state, snag!, at.x + r, at.y), 'no wall: the whole disk').toBe(false);
  }, FILE_MS);

  it('a snag whose disk meets a solid that is no wall is laid whole and cut nowhere', () => {
    const bed = bedOf();
    const at = farOf(bed);
    const r = snagRadius();
    const e = carrier(bed, { x: at.x - r - r - r, y: at.y });
    // A prop that stands in the snag's far half, its middle on the snag's edge.
    bed.state.field.solids = [{ id: nextId++, class: 'medium', shape: solidCircle(at.x + r, at.y, r / 2) }];
    const snag = lay(bed, e, at);
    expect(snag, 'the snag is laid').not.toBeNull();
    expect(disk(snag!)).toEqual({ kind: 'circle', x: at.x, y: at.y, r });
    expect(snag!.clip, 'the key').toBe('walls');
    expect(clippedAt(bed.state, snag!, at.x + r, at.y), 'on the prop').toBe(false);
    expect(clippedAt(bed.state, snag!, at.x - r / 2, at.y), 'before the prop').toBe(false);
  }, FILE_MS);

  it('a snag whose anchor stands inside a wall is laid where its carrier\'s body last stands clear on the way to it, and the floor before the wall is not cut', () => {
    const bed = bedOf();
    const at = farOf(bed);
    const r = snagRadius();
    const feet = { x: at.x - r - r - r, y: at.y };
    const e = carrier(bed, feet);
    // The wall's face a quarter of the snag's radius before the anchor: the anchor stands in the wall.
    const face = at.x - r / 4;
    const w = wall(bed, face, r + r);
    bed.state.field.solids = [w];
    expect(solidGap(w.shape, at.x, at.y), 'the anchor stands inside the wall').toBeLessThan(0);
    expect(solidGap(w.shape, feet.x, feet.y, e.radius), 'the carrier stands clear of it').toBeGreaterThan(0);
    const snag = lay(bed, e, at);
    expect(snag, 'the snag is laid').not.toBeNull();
    const c = disk(snag!);
    expect(c.r).toBe(r);
    // On the way from the feet to the anchor, the carrier's own radius before the wall's face.
    expect(c.y).toBeCloseTo(at.y);
    expect(c.x).toBeCloseTo(face - e.radius);
    expect(c.x, 'between the feet and the anchor').toBeGreaterThan(feet.x);
    expect(solidGap(w.shape, c.x, c.y), 'its middle stands clear of the wall').toBeGreaterThan(0);
    expect(snag!.clip, 'the key').toBe('walls');
    expect(snag!.mark!.shape).toEqual(snag!.shape);
    expect(clippedAt(bed.state, snag!, c.x - r / 2, c.y), 'the floor before the wall').toBe(false);
    expect(clippedAt(bed.state, snag!, c.x, c.y + r / 2), 'the floor beside its middle').toBe(false);
    expect(clippedAt(bed.state, snag!, c.x + r, c.y), 'in the wall').toBe(true);
  }, FILE_MS);

  it('with no solid near, the snag is laid at its anchor as before, the key beside it', () => {
    const bed = bedOf();
    const at = farOf(bed);
    const r = snagRadius();
    const e = carrier(bed, { x: at.x - r - r - r, y: at.y });
    const snag = lay(bed, e, at);
    expect(snag, 'the snag is laid').not.toBeNull();
    expect(disk(snag!)).toEqual({ kind: 'circle', x: at.x, y: at.y, r });
    expect(snag!.clip).toBe('walls');
    expect(clipStrays(snag!)).toBe(false);
    expect(clippedAt(bed.state, snag!, at.x + r, at.y)).toBe(false);
  }, FILE_MS);
});
