// The land's smallest mark under the densest pack the cap allows (the manager's BUILD-57, point 7 (a),
// work/manager/BUILD-57.md l.43: "No mark is hidden whole by held bodies: the smallest mark of the land
// under the densest pack the cap allows is on the sheet"). Whether the mark is hidden is measured on the
// drawn stills (src/world/marks/dev/dense-sheet.py, ice_tests.py); this test holds that what the sheet lays
// is what the manager's words ask: the pack is as dense as the rules leave one and no denser, as many as
// the window's cap, of the land's smallest body; and the mark is the land's smallest that a card lays.
// It reads no pack and no picture. Every length is the data's by name; the test's own are named here.
import { describe, expect, it, vi } from 'vitest';
import { attackCardLaysMark, enemyAttackNumber, settingNumber } from '../../../src/data/index';
import { hazard } from '../../../src/world/marks/paint';
import { SMALLEST, denseApart, denseCone, densePlaces, denseRadius, type CapName } from '../../../src/world/marks/dev/pack-places';
import { item, recorder } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

const CAPS: readonly CapName[] = ['cap_phone', 'cap_ipad', 'cap_computer'];
/** Two lengths are one where they lie this near, in L: the test's own, far under a pixel. */
const SAME = 1e-9;
/** A body inside a packed floor is touched by six. */
const TOUCHED = 6;

describe('the densest pack the cap allows (BUILD-57, 7 (a))', () => {
  it('its body is the smallest the data names', () => {
    const others = ['enemy_light_body_radius_L', 'enemy_medium_body_radius_L', 'enemy_heavy_body_radius_L', 'enemy_elite_body_radius_L', 'enemy_giant_body_radius_L', 'enemy_boss_body_radius_L', 'enemy_lord_body_radius_L'] as const;
    expect(denseRadius()).toBe(settingNumber('enemy_fodder_body_radius_L'));
    for (const name of others) expect(settingNumber(name), name).toBeGreaterThanOrEqual(denseRadius());
  });

  it('two middles stand as near as the separation leaves them (BALANCE-feel.md l.248)', () => {
    expect(denseApart()).toBeCloseTo(settingNumber('enemy_sep_factor') * (denseRadius() + denseRadius()), 12);
  });

  for (const cap of CAPS) {
    it(`${cap}: as many bodies as the cap, none nearer another than the rules leave, and packed`, () => {
      const count = settingNumber(cap);
      const places = densePlaces(0, 0, count);
      expect(places.length).toBe(count);
      const apart = denseApart();
      let least = Infinity;
      const touched = places.map(() => 0);
      for (let i = 0; i < places.length; i++) {
        for (let j = i + 1; j < places.length; j++) {
          const d = Math.hypot(places[i]!.x - places[j]!.x, places[i]!.y - places[j]!.y);
          least = Math.min(least, d);
          if (d <= apart + SAME) { touched[i]! += 1; touched[j]! += 1; }
        }
      }
      // No denser than the rules: the separation would move no body of it.
      expect(least).toBeGreaterThanOrEqual(apart - SAME);
      // And no looser: the body at the middle and every body about the mark is touched by six.
      const cone = denseCone(0, 0);
      const about = cone.rOuter + settingNumber('mark_paint_outset_L');
      places.forEach((p, i) => {
        if (Math.hypot(p.x - cone.x, p.y - cone.y) <= about) expect(touched[i], `the body at ${p.x.toFixed(2)}, ${p.y.toFixed(2)}`).toBe(TOUCHED);
      });
      // The pack stands all about the mark: the painted cone lies whole inside the pack's nearest rim.
      const rim = Math.max(...places.map((p) => Math.hypot(p.x, p.y)));
      expect(Math.hypot(cone.x, cone.y) + about).toBeLessThan(rim - apart);
    });
  }
});

describe('the smallest mark of the land (BUILD-57, 7 (a))', () => {
  /** The floor a cone covers: half its arc times the square of its reach. */
  const coneFloor = (card: 'Hook, Swarmer' | 'Raking Pair, elite Swarmer'): number =>
    ((enemyAttackNumber(card, 'cone_deg') * Math.PI) / 180 / 2) * enemyAttackNumber(card, 'reach_L') ** 2;
  const laneFloor = (card: 'Cut-in, Pack Flanker' | 'Crossing Pair, elite Pack Flanker'): number =>
    enemyAttackNumber(card, 'reach_L') * enemyAttackNumber(card, 'laneWidth_L');

  it('is the Cone of the Raking Pair: a regular\'s Hook lays no mark, the elite\'s cuts lay theirs', () => {
    expect(attackCardLaysMark('behaviours', 'Hook, Swarmer', true)).toBe(false);
    expect(attackCardLaysMark('behaviours', SMALLEST, false)).toBe(true);
    // The Raking Pair's cone is the Hook's own (ENEMIES-behaviours.md l.95).
    expect(coneFloor(SMALLEST)).toBeCloseTo(coneFloor('Hook, Swarmer'), 12);
  });

  it('covers less floor than the lanes of the land\'s other small cards', () => {
    expect(coneFloor(SMALLEST)).toBeLessThan(laneFloor('Cut-in, Pack Flanker'));
    expect(coneFloor(SMALLEST)).toBeLessThan(laneFloor('Crossing Pair, elite Pack Flanker'));
  });

  it('is the card\'s: its reach and its arc by name, and the marks\' painter lays it in its tell and in its strike', () => {
    const cone = denseCone(0, 0);
    expect(cone.rOuter).toBe(enemyAttackNumber(SMALLEST, 'reach_L'));
    expect(cone.halfAngle * 2).toBeCloseTo((enemyAttackNumber(SMALLEST, 'cone_deg') * Math.PI) / 180, 12);
    expect(cone.rInner).toBe(0);
    for (const form of ['tell', 'live'] as const) {
      const rec = recorder();
      hazard(item('hazard', { look: 'sector.Graze', form, t: 0.5, x: cone.x, y: cone.y, size: cone.rOuter, size2: cone.rInner, angle: cone.dir, arc: cone.halfAngle }), rec.sink);
      expect(rec.parts.length, form).toBeGreaterThan(0);
    }
  });
});
