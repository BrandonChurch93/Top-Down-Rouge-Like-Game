// R118 (the lead's ruling of Dec 4, 2026, 2:47 PM MT, a marked reading of game-plan/BALANCE-feel.md l.405, its
// "centre" read as the body): the boss's edge marker is laid only while NO part of the body's picture box lies
// inside the HUD-safe rectangle; where it is pinned stays as before (by the body's ground point). The box is
// the scene's: as high as the class is drawn over its feet and as wide, the feet in the middle of its foot
// (src/scenes/level/bodies.ts drawnHeightL, by the body's radius; the scene's word of 2:58 PM MT).
// The giant is laid on the state by hand at places read from the view; his radius is the plan's row.
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { planTable } from '../../src/data/index';
import type { Enemy, State } from '../../src/sim/contract/index';
import { drawnHeightL } from '../../src/scenes/level/bodies';
import { bossMarker, bossMarkerForm, bossSafe, markerSource, pinOnBorder } from '../../src/ui/edge-marker';
import type { SafeRect, Side } from '../../src/ui/edge-marker';
import { layoutFile, makeCore, WINDOW_NAMES } from '../app/helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const HALF = 2;
const PCT = 100; // per cent: a unit
const LOOP_MS = 240_000; // the limit of a test that rides the real loop: the build's rule, no number of the game

/** The Giant's body radius, the plan's own row (game-plan/BALANCE-feel.md l.233 on). */
function giantRadius(): number {
  const table = planTable('BALANCE-feel').tables.find((t) => t.header[0] === 'Enemy class' && t.header.includes('Body radius (L)'))!;
  const row = table.rows.find((r) => r[0] === 'Giant')!;
  return Number(row[table.header.indexOf('Body radius (L)')]);
}

type Place = (safe: SafeRect, h: number) => { x: number; y: number };

/** A ride with a giant standing, his feet at a place told by the HUD-safe rectangle and his drawn height. */
function withGiant(window: string, place: Place) {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  const state = core.state()!;
  const radius = giantRadius();
  const h = drawnHeightL(radius);
  const id = state.enemies.reduce((most, e) => Math.max(most, e.id), 0) + state.enemies.length;
  state.boss = { fight: 0, last: false, card: '', enemyId: id, stage: 'fight', warningUntil: state.run.gateTick, ring: null, open: false, openUntil: state.run.gateTick, own: {} };
  const safe = bossSafe(state.view);
  const body = { ...(state.enemies[0] ?? {}), id, radius, pos: place(safe, h), gone: false } as unknown as Enemy;
  state.enemies.push(body);
  const lay = core.layout();
  const source = markerSource(state)!;
  const form = bossMarkerForm(layoutFile(source.id, source.moment, lay.family))!;
  return { state: state as State, body, safe, h, marker: bossMarker(form, state, lay) };
}

const midX = (s: SafeRect): number => (s.left + s.right) / HALF;
const midY = (s: SafeRect): number => (s.top + s.bottom) / HALF;

describe('R118: the boss\'s edge marker goes by the body\'s picture box', () => {
  it('the upright phone: a giant coming in at the left side, his feet left of the border and half of him in the view, has no marker', () => {
    const coming = withGiant('phoneUpright', (s, h) => ({ x: s.left - h / HALF / HALF, y: midY(s) }));
    // His ground point is outside the rectangle (the old reading pinned a marker over his lower half) ...
    expect(pinOnBorder(coming.safe, coming.body.pos)?.side).toBe('left');
    // ... and his picture reaches into it: no marker.
    expect(coming.body.pos.x + coming.h / HALF).toBeGreaterThan(coming.safe.left);
    expect(coming.marker).toBeNull();
  }, LOOP_MS);

  for (const window of WINDOWS) {
    it(`${window}: no marker while any part of the picture box lies inside the rectangle; one, pinned by the ground point as before, once none does`, () => {
      // Feet outside, the picture reaching in: across each side and at a corner.
      const reaching: Record<string, Place> = {
        left: (s, h) => ({ x: s.left - h / HALF / HALF, y: midY(s) }),
        right: (s, h) => ({ x: s.right + h / HALF / HALF, y: midY(s) }),
        bottom: (s, h) => ({ x: midX(s), y: s.bottom + h / HALF }),
        'the lower left corner': (s, h) => ({ x: s.left - h / HALF / HALF, y: s.bottom + h / HALF }),
      };
      for (const [name, place] of Object.entries(reaching)) {
        const { body, safe, marker } = withGiant(window, place);
        expect(pinOnBorder(safe, body.pos), name).not.toBeNull();
        expect(marker, name).toBeNull();
      }
      // The whole picture outside by a hundredth of its height: the marker, on that side, where the ground point pins it.
      const beyond: Record<Side, Place> = {
        left: (s, h) => ({ x: s.left - h / HALF - h / PCT, y: midY(s) }),
        right: (s, h) => ({ x: s.right + h / HALF + h / PCT, y: midY(s) }),
        top: (s, h) => ({ x: midX(s), y: s.top - h / PCT }),
        bottom: (s, h) => ({ x: midX(s), y: s.bottom + h + h / PCT }),
      };
      for (const side of Object.keys(beyond) as Side[]) {
        const { body, safe, marker } = withGiant(window, beyond[side]);
        expect(pinOnBorder(safe, body.pos)?.side, side).toBe(side);
        expect(marker?.name, side).toBe(`boss edge marker, ${side}`);
      }
      // Inside, and with the feet just inside the top border: none, as before.
      expect(withGiant(window, (s) => ({ x: midX(s), y: midY(s) })).marker).toBeNull();
      expect(withGiant(window, (s, h) => ({ x: midX(s), y: s.top + h / PCT })).marker).toBeNull();
    }, LOOP_MS);
  }
});
