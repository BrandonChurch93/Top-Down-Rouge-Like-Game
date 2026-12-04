// The manager's two counts of BUILD-39 1 (j), rule 7 of kit/addenda/016-the-hold-under-the-strip.md, held in
// the repo (the lead's word of Dec 4, 2026, 12:13 AM MT), in the four windows of config/showcase.json as the
// riders take them (the window rule and the top HUD strip of src/ui, at the first text scale):
//  (1) on no tick is any part of the painted knight above the strip's lower side, in fights and out;
//  (2) on no tick of a fight has a locked ring that fits floor under the strip.
// A short ride at the top wall of each walled map, and a ring locked at the top wall. The painted knight's
// reach above his pivot is read from the knight's painter's own code over the committed pack
// (./knight-reach.ts); no number is typed.
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { planTable, proseNumber, settingNumber } from '../../../src/data/index';
import { STEER_GRID, levelId, makeFixture, ticksOf, viewOf } from '../../../src/sim/contract/index';
import type { BossFight, Fixture } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { BRIDGE, OPEN_FIELD, WALLED_COURTYARD } from '../../../src/sim/field/maps';
import { ringFit, rider } from '../../../src/sim/rider/index';
import { hudTopShareOf } from '../../../src/ui/hud-top';
import { referenceWindow, textScales } from '../../../src/ui/window-rule';
import { BED_SEEDS } from '../integration/bed';
import { knightReach } from './knight-reach';

const OVER = settingNumber('camera_wall_overscan_L');
const TWO = 1 + 1;
const COURT_HALF = settingNumber('courtyard_size_L') / TWO;
const BRIDGE_HALF = settingNumber('bridge_width_L') / TWO;
const BODY = settingNumber('rider_body_radius_L');
const RING_R = settingNumber('boss_arena_radius_L');
const BAND = proseNumber('boss_arena_band_L');
const OUTER = RING_R + BAND;
const KEEP = proseNumber('camera_ring_knight_min_edge_L');
const EASE = ticksOf(settingNumber('boss_camera_ease_s'));
const WARNING = ticksOf(settingNumber('boss_warning_s'));
const PER_CENT = 100;
/** The rounding of a few sums of places of this size. */
const SMALL = Number.EPSILON * COURT_HALF * COURT_HALF * COURT_HALF;
/** Long enough for the catch-up to bring the camera to rest on a place he was put at. */
const REST = EASE * PER_CENT;
/** A stretch of a ride: long enough to come to speed, to the wall and along it. */
const STRETCH = EASE + EASE;

/** The painted knight's reach above his pivot, in L, from the painter and the pack. */
const REACH = knightReach();

interface Window { name: string; aspect: number; share: number }
/** The four windows of config/showcase.json with the top HUD share the riders give each (bots/levels.mjs). */
const WINDOWS: Window[] = Object.entries(showcase.windows as Record<string, unknown>).flatMap(([name, entry]) => {
  const size = entry as { width?: unknown; height?: unknown };
  if (typeof size.width !== 'number' || typeof size.height !== 'number') return [];
  const box = { width: size.width, height: size.height };
  return [{ name, aspect: box.width / box.height, share: hudTopShareOf(referenceWindow(name, box), textScales()[0]! * PER_CENT) }];
});
/** The plan's level of a map shape (GAME-PLAN-systems.md, How the ten levels differ). */
const levelOf = (shape: string): number => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  return Number(table.rows.find((row) => row[table.header.indexOf('Map shape')] === shape)![table.header.indexOf('Level')]);
};
const MAPS: readonly (readonly [string, number])[] = [[WALLED_COURTYARD, COURT_HALF], [BRIDGE, BRIDGE_HALF]];

/** The real rider on the real field, on a level of a shape, in a window. */
function on(shape: string, w: Window): Fixture {
  return makeFixture({ seed: BED_SEEDS[0], start: { level: levelId({ land: 1, level: levelOf(shape) }), view: viewOf(w.aspect, undefined, w.share) }, modules: { rider, field } });
}
function steer(f: Fixture, x: number, y: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x: x * STEER_GRID, y: y * STEER_GRID, tick: f.state.run.gateTick });
}
function stand(f: Fixture, x: number, y: number): void {
  f.state.rider.pos = { x, y };
  f.state.rider.prev = { x, y };
}
type View = Fixture['state']['view'];
/** The strip's lower side: the top of the HUD-clear rectangle. */
const clearTop = (v: View): number => v.y - v.h / TWO + v.base.hudTop * v.zoom;
/** How far his pivot stands under the strip's lower side. */
const under = (f: Fixture): number => f.state.rider.pos.y - clearTop(f.state.view);

/** What a ride gave: the least his pivot ever stood under the strip's lower side, and the ticks it rode. */
interface Rode { least: number; ticks: number; atWall: number; floorUnder: number; lockedFit: number }
const rode = (): Rode => ({ least: Infinity, ticks: 0, atWall: 0, floorUnder: 0, lockedFit: 0 });
/** Steps of his move, each read as the manager's script reads it: after the step. With no `into`, not counted. */
function ride(f: Fixture, half: number, n: number, into?: Rode): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
    if (into === undefined) continue;
    into.ticks += 1;
    into.least = Math.min(into.least, under(f));
    if (Math.abs(f.state.rider.pos.y - (-half + BODY)) <= SMALL) into.atWall += 1;
    const fight = f.state.boss;
    if (fight !== null && fight.ring !== null && fight.ring.locked && fight.stage !== 'dead') {
      const fit = ringFit(f.ctx.data, f.state.view.base, fight.ring.r);
      if (fit.fitsX && fit.fitsY) {
        into.lockedFit += 1;
        if (clearTop(f.state.view) - (fight.ring.y - fight.ring.r) > SMALL) into.floorUnder += 1;
      }
    }
  }
}
/** He is put at a place and the camera comes to rest on him: no tick of it is counted (a put is no ride). */
function put(f: Fixture, half: number, x: number, y: number): void {
  stand(f, x, y);
  steer(f, 0, 0);
  ride(f, half, REST);
}
/** A short ride at the top wall: up into it from two bodies off, along it both ways, off it and back into it, and a stand. */
function wallRide(f: Fixture, half: number, into: Rode): void {
  put(f, half, 0, -(half - BODY - BODY));
  for (const [x, y] of [[0, -1], [1, -1], [-1, -1], [1, 0], [0, 1], [0, -1], [0, 0]] as const) {
    steer(f, x, y);
    ride(f, half, STRETCH, into);
  }
}
/** A fight whose ring is told about a place and locks there after the warning, as the boss tells it. */
function fightAt(f: Fixture, half: number, x: number, y: number, into: Rode): BossFight {
  put(f, half, x, y);
  const fight: BossFight = {
    fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'warning', warningUntil: f.state.clock.tick + WARNING,
    ring: { x, y, r: RING_R, locked: false }, open: false, openUntil: 0, own: {},
  };
  f.state.boss = fight;
  ride(f, half, WARNING, into);
  fight.ring!.locked = true;
  fight.stage = 'fight';
  return fight;
}
/** In a locked ring, from its middle: up to the top of its floor, along its wall both ways, a stand; then the fight ends and the window eases back. */
function ringRide(f: Fixture, half: number, into: Rode): void {
  for (const [x, y] of [[0, -1], [1, -1], [-1, -1], [0, 0]] as const) {
    steer(f, x, y);
    ride(f, half, STRETCH, into);
  }
  f.state.boss = null;
  ride(f, half, STRETCH, into);
}

describe('the painted knight\'s reach above his pivot, read from his painter and the pack', () => {
  it('every moment painted lays a picture, and the reaches stand in their order', () => {
    expect(REACH.moments).toBeGreaterThan(0);
    expect(REACH.empty).toBe(0);
    expect(REACH.plain).toBeGreaterThan(0);
    expect(REACH.live).toBeGreaterThanOrEqual(REACH.plain);
    expect(REACH.most).toBeGreaterThanOrEqual(REACH.live);
  });

  it('at a top wall the hold leaves him the overscan and his body under the strip\'s lower side, and that is more than his greatest reach', () => {
    expect(OVER + BODY).toBeGreaterThan(REACH.most);
  });

  it('the keeping of a ring that does not fit (l.176) is more than his greatest reach', () => {
    expect(KEEP).toBeGreaterThan(REACH.most);
  });
});

describe('(1) no part of the painted knight above the strip\'s lower side: a short ride at the top wall', () => {
  it('the showcase has its four windows, each with a strip', () => {
    expect(WINDOWS.length).toBe(TWO + TWO);
    for (const w of WINDOWS) expect(on(WALLED_COURTYARD, w).state.view.base.hudTop).toBeGreaterThan(0);
  });

  for (const [shape, half] of MAPS) {
    for (const w of WINDOWS) {
      it(`${shape}, ${w.name}: out of a fight, 0 ticks; he stood at the wall on some of them`, () => {
        const f = on(shape, w);
        const r = rode();
        wallRide(f, half, r);
        expect(r.atWall).toBeGreaterThan(0);
        expect(r.least).toBeGreaterThanOrEqual(REACH.most - SMALL);
      });
    }
  }
});

describe('(1) and (2) in a fight: a ring locked at the top wall', () => {
  /** The ring's places at the top wall: its outer edge on the wall's face; its floor's edge on it. */
  const PLACES: readonly (readonly [string, number])[] = [['the ring\'s outer edge at the wall', OUTER], ['the ring\'s floor at the wall', RING_R]];
  const fitsIn = (w: Window): boolean => {
    const f = on(WALLED_COURTYARD, w);
    const fit = ringFit(f.ctx.data, f.state.view.base, RING_R);
    return fit.fitsX && fit.fitsY;
  };
  /** The whole fight of these tests: the warning, the lock, his ride at the top of the floor, the end, the way back. */
  const fought = (shape: string, half: number, w: Window, x: number, y: number): Rode => {
    const f = on(shape, w);
    const r = rode();
    fightAt(f, half, x, y, r);
    ringRide(f, half, r);
    return r;
  };

  it('in a window of the showcase at the least the ring fits, and in one it does not: both readings ask something', () => {
    expect(WINDOWS.some(fitsIn)).toBe(true);
    expect(WINDOWS.some((w) => !fitsIn(w))).toBe(true);
  });

  for (const [shape, half] of MAPS) {
    for (const w of WINDOWS) {
      for (const [place, off] of PLACES) {
        it(`${shape}, ${w.name}, ${place}: (2) 0 ticks of the fight with floor under the strip where the ring fits`, () => {
          const r = fought(shape, half, w, 0, -(half - off));
          expect(r.lockedFit > 0).toBe(fitsIn(w));
          expect(r.floorUnder).toBe(0);
        });

        if (!fitsIn(w)) {
          it(`${shape}, ${w.name}, ${place}: (1) the ring does not fit: through the warning, the fight at the top of the ring's floor and the way back, 0 ticks`, () => {
            expect(fought(shape, half, w, 0, -(half - off)).least).toBeGreaterThanOrEqual(REACH.most - SMALL);
          });
        }
      }
    }
  }

  // A FINDING, NOT MENDED (mailed to the lead Dec 4, 2026; the manager's to rule): where the ring fits, the
  // window stands on the ring and shows its whole outer edge and no more (game-plan/BALANCE-feel.md l.176:
  // "if the full outer ring fits inside the HUD-clear rectangle ... the camera locks onto the ring centre").
  // Where the fit is by the height, the ring's outer edge is the strip's lower side, and at the top of the
  // floor his pivot stands the band and his body under it: less than the painted knight reaches up. So (1)
  // is not 0 there, at a wall and on open ground alike; the hold at a wall has no part in it.
  // PICK (no line of the plan or of addendum 016 says what the fit owes the knight's painted height, and the
  // rules can read no painter's number: it is no setting): the camera is left as built, and the count is
  // held here as a test that is expected to fail, so that the day the camera is ruled and mended this goes
  // red and is made a plain test.
  it('the finding\'s arithmetic: at the top of a fitted ring\'s floor his pivot is the band and his body under the ring\'s outer edge, less than his reach with no hit and no aura', () => {
    expect(BAND + BODY).toBeLessThan(REACH.plain);
  });

  const OPEN: readonly [string, number] = [OPEN_FIELD, Infinity];
  for (const [shape, half] of [...MAPS, OPEN]) {
    for (const w of WINDOWS.filter(fitsIn)) {
      for (const [place, off] of shape === OPEN_FIELD ? [['a ring on open ground', 0] as const] : PLACES) {
        const y = shape === OPEN_FIELD ? 0 : -(half - off);
        it.fails(`WANTED, NOT SO TODAY: ${shape}, ${w.name}, ${place}: (1) the ring fits: through the warning, the fight at the top of the ring's floor and the way back, 0 ticks`, () => {
          expect(fought(shape, half, w, 0, y).least).toBeGreaterThanOrEqual(REACH.most - SMALL);
        });

        it(`${shape}, ${w.name}, ${place}: as built, his pivot's least depth under the strip's lower side in that fight is the band and his body, or the zoom's slack over them where the fit is by the width`, () => {
          const f = on(shape, w);
          const fit = ringFit(f.ctx.data, f.state.view.base, RING_R);
          // What the clear rectangle is taller than the outer ring at the fight's zoom, halved: 0 where the fit is by the height.
          const slack = ((f.state.view.base.h - f.state.view.base.hudTop) * fit.zoom - fit.outer) / TWO;
          expect(fought(shape, half, w, 0, y).least).toBeCloseTo(BAND + BODY + slack, 9);
        });
      }
    }
  }
});
