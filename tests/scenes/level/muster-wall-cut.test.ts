// THE MUSTER LINE'S BAND IS CUT AT THE ROUND WALL (the lead's order of Dec 8, 2026, 6:12 AM MT, (1): "THE
// BANDS PICTURE CUT AT THE ROUND WALL ... red first on a hand-laid capsule that reaches beyond the wall";
// the mapper's row O2044; card W4, game-plan/ENEMIES-bosses.md l.524: "where the round wall cuts the row
// short, those beyond the wall do not show").
// WHY: the rules' row is a capsule across the march. As the second boss role's builder lays it next (STATED
// by the lead, 6:12 AM MT), its far tip stands ON the wall on the row's middle line, so its round end
// stands beyond the wall wherever the row is off the ring's middle. Nothing of a band shows beyond the wall.
// WHAT IS HELD, on a hand-laid row whose far tip is on the wall (a made state, no ride):
//  - the row laid here does reach beyond the wall (the test's own check that it asks something);
//  - THE LIST: each side's band, the plain capsule and the effects' painter's picture alike, says the locked
//    ring's fence as the rules hold it (src/contracts/world.ts, WorldItem.paintCut, `ring`);
//  - THE PICTURE: laid by the tree's own painter of that item (the marks' for the plain capsule,
//    src/world/marks/paint.ts, hazard; the effects' for the picture, src/world/effects/muster.ts,
//    musterBand), no place farther from the ring's middle than its wall is painted, and places inside the
//    wall are.
// Not a test of the view: the bed is laid at a view of 1 by name (ZOOM_NONE). Every number is read from the
// data or from the made state; the lengths are the test's own, in shares of the ring's radius, of the
// row's depth and in ticks, and are no number of the game.
import { afterEach, describe, expect, it } from 'vitest';
import type { WorldItem, WorldPainter } from '../../../src/contracts/world';
import { kitCard } from '../../../src/data/index';
import { ZOOM_NONE, addHazard, shapeBox } from '../../../src/sim/contract/index';
import type { Hazard, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import type { SceneModel } from '../../../src/scenes/level/model';
import { MUSTER_BAND_FORM, MUSTER_BAND_KIND, MUSTER_BAND_LOOK } from '../../../src/scenes/level/muster-band';
import { musterBand } from '../../../src/world/effects/muster';
import { paintNumbers, widths } from '../../../src/world/marks/index';
import { STRIP } from '../../../src/world/marks/numbers';
import { hazard as marksHazard } from '../../../src/world/marks/paint';
import { register, unregister } from '../../../src/world/index';
import { count, recorder } from '../../world/marks/raster';
import { modelLessEdges } from './less-edges';
import { PHASE_1_WINDOWS, aspectOf } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (a named number of its own). */
const TEST_MS = 60_000;
/** The name the row's two hazards carry: the kit card's own (src/sim/boss/warlord.ts, startMuster). */
const MUSTER = kitCard('W4').name;
/**
 * The made march, in shares of the ring's radius and in ticks: the test's own. `aisle`: the aisle's two
 * edges across the march; `deep`: the row's depth; `fronts`: the row's front along the march from the
 * ring's middle, near the wall the march starts at and near the wall it ends at; `span`: the ticks of a phase.
 */
const AT = { aisle: [-1 / 8, 1 / 8], deep: 1 / 10, fronts: [-3 / 4, 17 / 20], span: 30 } as const;
/** The two sides of the aisle (warlord.ts, MUSTER_SIDES). */
const SIDES = [-1, 1] as const;
/** The test's own: how close the places asked lie, as a share of the row's half depth, and how far about the far end they reach, in half depths. */
const STEP = 1 / 12;
const ABOUT = 3;
/** A screen of the test's own, as a sink hands it: a point and a pixel of the ground, in L. */
const SCREEN = { pointL: 1 / 80, pixelL: 1 / 107 } as const;

type Ring = { x: number; y: number; r: number };
type Capsule = { kind: 'capsule'; x0: number; y0: number; x1: number; y1: number; r: number };
interface Made { state: State; model: SceneModel; sides: Hazard[]; ring: Ring }

/**
 * One side's row with its far tip ON the wall on the row's middle line: a capsule across the march from the
 * aisle's edge, its far middle half the row's depth short of the wall along that line.
 */
function rowOut(ring: Ring, side: number, front: number): Capsule {
  const r = (AT.deep * ring.r) / 2;
  const along = front * ring.r - r;
  const near = (side < 0 ? -AT.aisle[0] : AT.aisle[1]) * ring.r + r;
  const far = Math.sqrt(ring.r * ring.r - along * along) - r;
  return { kind: 'capsule', x0: ring.x + along, y0: ring.y + side * near, x1: ring.x + along, y1: ring.y + side * far, r };
}

/** A state whose only hazards are the row's two sides, live, their front `front` along the march; its ring locked. */
function made(front: number): Made {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
  const state = dev.state;
  const fight = state.boss;
  if (!fight || !fight.ring) throw new Error('the demo scene has no ring');
  fight.ring = { x: fight.ring.x, y: fight.ring.y, r: fight.ring.r, locked: true };
  const ring = { x: fight.ring.x, y: fight.ring.y, r: fight.ring.r };
  state.hazards = [];
  const tick = state.clock.tick;
  const sides = SIDES.map((side) => {
    const edge = (side < 0 ? -AT.aisle[0] : AT.aisle[1]) * ring.r;
    const across = (side * (edge + ring.r)) / 2;
    return addHazard(state, {
      ownerId: fight.enemyId, owner: 'boss', attack: MUSTER, class: 'Hit', phase: 'live',
      shape: rowOut(ring, side, front),
      liveAt: tick - 1, endAt: tick + AT.span * 2, once: false, own: {}, tellAt: tick - AT.span,
      mark: { kind: 'stampede', shape: shapeBox(ring.x + (front - AT.deep) * ring.r, ring.y + across, ring.x + ring.r, ring.y + across, (ring.r - edge) / 2), from: tick - AT.span },
    });
  });
  const model = modelLessEdges();
  model.tick(state, []);
  return { state, model, sides, ring };
}

/** The band of a side in a picture: its one item that is no printed mark's. */
function bandOf(list: readonly DrawItem[], h: Hazard): DrawItem {
  const bands = list.filter((o) => o.id === h.id && (o.kind === 'hazard' || o.kind === MUSTER_BAND_KIND) && o.mark === undefined);
  expect(bands.length, `side ${h.id}: one band`).toBe(1);
  return bands[0]!;
}

/** How far the capsule's far round end reaches from the ring's middle. */
const reachOf = (s: Capsule, ring: Ring): number => Math.hypot(s.x1 - ring.x, s.y1 - ring.y) + s.r;

/**
 * The band laid by a painter on the test's screen, asked about its far end: how many of the places asked
 * beyond the wall are painted, how many were asked there, and how many inside the wall are painted.
 * `seam`: how far a round cut may be laid off its circle (the marks' own word, numbers.ts, STRIP.rimOff, a
 * share of the pale edge): places nearer the wall than that are not asked.
 */
function laid(painter: WorldPainter, band: DrawItem, ring: Ring): { beyond: number; asked: number; inside: number } {
  const rec = recorder(SCREEN.pointL);
  (rec.sink as { pixelL?: number }).pixelL = SCREEN.pixelL;
  painter(band as unknown as WorldItem, rec.sink);
  const n = paintNumbers(rec.sink.highlightAttacks, rec.sink.markPalette);
  const seam = widths(n, SCREEN.pointL, true, SCREEN.pixelL).pale * STRIP.rimOff + n.outsetL / 64;
  const step = band.size * STEP;
  const about = band.size * ABOUT + n.outsetL;
  let beyond = 0, asked = 0, inside = 0;
  for (let y = band.y2 - about; y <= band.y2 + about; y += step) {
    for (let x = band.x2 - about; x <= band.x2 + about; x += step) {
      const d = Math.hypot(x - ring.x, y - ring.y);
      const painted = count(rec.parts, x, y) > 0;
      if (d > ring.r + seam) {
        asked++;
        if (painted) beyond++;
      } else if (d < ring.r - seam && painted) inside++;
    }
  }
  return { beyond, asked, inside };
}

describe('the Muster Line\'s band is cut at the round wall (card W4; the lead\'s order of Dec 8, 2026, 6:12 AM MT)', () => {
  let painted = false;
  const paint = (): void => {
    register(MUSTER_BAND_KIND, MUSTER_BAND_LOOK, MUSTER_BAND_FORM, () => undefined);
    painted = true;
  };
  afterEach(() => {
    if (painted) unregister(MUSTER_BAND_KIND, MUSTER_BAND_LOOK, MUSTER_BAND_FORM);
    painted = false;
  });

  for (const front of AT.fronts) {
    const where = `the row's front at ${front} of the ring's radius`;

    it(`the made row reaches beyond the wall, and each band says the locked ring's fence: the plain capsule (${where})`, () => {
      const m = made(front);
      const list = m.model.list(m.state, 0);
      for (const h of m.sides) {
        expect(reachOf(h.shape as Capsule, m.ring), `side ${h.id}: the made capsule's reach`).toBeGreaterThan(m.ring.r);
        const band = bandOf(list, h);
        expect(band.kind, `side ${h.id}`).toBe('hazard');
        expect(band.paintCut?.ring, `side ${h.id}: the fence said`).toEqual(m.ring);
      }
    }, TEST_MS);

    it(`each band says the locked ring's fence: the effects' painter's picture (${where})`, () => {
      paint();
      const m = made(front);
      const list = m.model.list(m.state, 0);
      for (const h of m.sides) {
        const band = bandOf(list, h);
        expect(band.kind, `side ${h.id}`).toBe(MUSTER_BAND_KIND);
        expect(band.paintCut?.ring, `side ${h.id}: the fence said`).toEqual(m.ring);
      }
    }, TEST_MS);

    it(`THE PICTURE, the plain capsule laid by the marks' painter: nothing is painted beyond the wall (${where})`, () => {
      const m = made(front);
      const list = m.model.list(m.state, 0);
      for (const h of m.sides) {
        const got = laid(marksHazard, bandOf(list, h), m.ring);
        expect(got.asked, `side ${h.id}: places asked beyond the wall`).toBeGreaterThan(0);
        expect(got.inside, `side ${h.id}: places painted inside the wall`).toBeGreaterThan(0);
        expect(got.beyond, `side ${h.id}: places painted beyond the wall, of ${got.asked} asked`).toBe(0);
      }
    }, TEST_MS);

    it(`RED FIRST: THE PICTURE, the band laid by the effects' painter: nothing is painted beyond the wall (${where})`, () => {
      paint();
      const m = made(front);
      const list = m.model.list(m.state, 0);
      for (const h of m.sides) {
        const got = laid(musterBand(), bandOf(list, h), m.ring);
        expect(got.asked, `side ${h.id}: places asked beyond the wall`).toBeGreaterThan(0);
        expect(got.inside, `side ${h.id}: places painted inside the wall`).toBeGreaterThan(0);
        expect(got.beyond, `side ${h.id}: places painted beyond the wall, of ${got.asked} asked`).toBe(0);
      }
    }, TEST_MS);
  }
});
