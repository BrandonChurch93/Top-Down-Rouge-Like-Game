// THE COMET FLAIL'S FIREBALL AND THE QUIVER, on laid beds: its extra balls take the Fireball's rule.
// THE PLAN (game-plan/BALANCE-weapons.md l.1137, "each full circle hurls one fireball at the densest group";
// l.1239, a fusion takes the stats of the parent part, "Comet Flail as Flail for the comet and Fireball for the
// blast"; l.1224, the Fireball, Projectile count: yes, ball or child blast; l.346, `w_fireball_quiver_rule`;
// game-plan/BALANCE-build.md l.24, the cap).
// THE LEAD'S RULING of Dec 7, 2026, 1:43 PM MT: "Its extra balls take the Fireballs rule: the cap by the plans
// letter, the spot rule as the same working pick with its own blast radius; the comet itself is not touched."
// As it was built before the ruling (comet_flail.ts): the next ball's search left out the very spots the balls
// before it took and no other, and every extra ball struck every foe it held.
//
// THE BEDS are the Fireball's own (quiver_ball_beds.ts: two groups, the fallback, a lone boss, the cap), laid
// from the fusion's lengths: its blast radius (`f_comet_blast_radius_L`), its blast's hit
// (`f_comet_blast_damage`), one cast each full circle (`f_comet_period_s`). A group is laid so far from the
// knight that no body a ball could hold stands where the comet on its chain comes by: the comet's hit and its
// Rot are not these beds' (fusions.test.ts holds that the comet takes nothing from the Quiver).
// No number of the game is typed: every length is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { quiverBallBeds } from './quiver_ball_beds';
import type { Thrower } from './quiver_ball_beds';
import { fusionRow } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37; none
// stands on vitest's own 5,000). Beds of one cast. No number of the game.
const BED_MS = 120_000;
vi.setConfig({ testTimeout: BED_MS });

const ID = 'comet_flail';
const reach = settingNumber('aim_reach_densest_L');
const grid = settingNumber('aim_densest_grid_L');
const radius = settingNumber('f_comet_blast_radius_L');
/** How far from the knight the comet strikes a body's centre: the chain and the comet's own radius. */
const cometReach = settingNumber('f_comet_chain_L') + settingNumber('f_comet_comet_radius_L');
/**
 * Where a bed lays a group: the first spot of the search's grid from which a body two radii of the blast nearer
 * the knight (a body held by a ball that holds the group) still stands past the comet.
 */
const PLACE = grid * Math.ceil((cometReach + radius + radius) / grid);

/** The Comet Flail as the beds lay it: it hurls its fireball when the comet has gone a full circle, and again each circle. */
const COMET_FLAIL: Thrower = {
  id: ID, radiusOf: () => radius, damageOf: () => settingNumber('f_comet_blast_damage'), place: PLACE,
  castWithin: (fx) => fx.ctx.ticks(settingNumber('f_comet_period_s')) + 1,
  castEvery: (fx) => fx.ctx.ticks(settingNumber('f_comet_period_s')),
};

describe('the Comet Flail\'s Quiver ball takes the Fireball\'s rule: the next densest spot the plan\'s gap from every ball of the cast before it, and the Quiver\'s cap', () => {
  it('the bed\'s place is on the search\'s grid, within its reach and past the comet', () => {
    expect(PLACE).toBeLessThanOrEqual(reach);
    expect(PLACE - radius - radius).toBeGreaterThanOrEqual(cometReach);
  });

  quiverBallBeds(COMET_FLAIL, [fusionRow(ID)]);
});
