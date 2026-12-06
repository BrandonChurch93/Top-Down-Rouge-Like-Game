// The manager's two counts of BUILD-39 1 (j), rule 7 of kit/addenda/016-the-hold-under-the-strip.md, held in
// the repo (the lead's word of Dec 4, 2026, 12:13 AM MT), in the four windows of config/showcase.json as the
// riders take them (the window rule and the top HUD strip of src/ui, at the first text scale):
//  (1) on no tick is any part of the painted knight above the strip's lower side, in fights and out;
//  (2) on no tick of a fight has a locked ring that fits floor under the strip, counted to the boss's death.
// A short ride at the top wall of each walled map, and a ring locked at the top wall. The painted knight's
// reach above his pivot is read from the knight's painter's own code over the committed pack
// (./knight-reach.ts); no number is typed but the one stand-in of ./knight-room.ts.
//
// THE KNIGHT UNDER THE BAR (the manager's ruling BUILD-41A, in the lead's mail and order of Dec 4, 2026,
// 12:44 AM MT): where a ring fits the lock frames one box, the outer ring and above it the knight's room,
// "the new setting less the ring's band less rider_body_radius_L"; whether a ring fits is judged by the
// outer ring alone at no more than the window's cap; at the cap the lock stands with the outer ring whole,
// its lower edge on the lower edge of the HUD-clear rectangle, and what room there is above the ring. The
// limit, (v): "after a hit, under the aura and in the fall his picture stands higher; no zoom is spent on it".
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';
import showcase from '../../../config/showcase.json';
import { planTable, proseNumber, settingNumber } from '../../../src/data/index';
import { STEER_GRID, ZOOM_NONE, hudFoot, levelId, makeFixture, ticksOf, viewOf } from '../../../src/sim/contract/index';
import type { BossFight, Fixture, SimData } from '../../../src/sim/contract/index';
import { MOUNT } from '../../../src/world/rider/index';
import { field } from '../../../src/sim/field/index';
import { BRIDGE, OPEN_FIELD, WALLED_COURTYARD } from '../../../src/sim/field/maps';
import { ringFit, rider } from '../../../src/sim/rider/index';
import { hudTopShareOf } from '../../../src/ui/hud-top';
import { referenceWindow, textScales } from '../../../src/ui/window-rule';
import { BED_SEEDS } from '../integration/bed';
import { knightReach } from './knight-reach';
import { BARE, MADE, NAMELESS, ROOM, ROOMY, ROWLESS, UP, UP_NAME, heldAtCap } from './knight-room';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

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

/** The text of the addendum that makes the knight's setting (a carried file: the limit above is a reader's). */
const ADDENDUM_018 = readFileSync(fileURLToPath(new URL('../../../kit/addenda/018-the-knights-room-above-a-ring.md', import.meta.url)), 'utf8');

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
function on(shape: string, w: Window, data: SimData = ROOMY): Fixture {
  return makeFixture({ seed: BED_SEEDS[0], start: { level: levelId({ land: 1, level: levelOf(shape) }), view: viewOf(w.aspect, undefined, w.share) }, modules: { rider, field }, data });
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
/**
 * How far his pivot stands under the lower of the strip's foot and the tray's (R96, the contract's hudFoot:
 * count (1) reads the lower of the two feet; a window with no tray, as the four here, has the strip's alone;
 * the windows with a tray are ridden in ./camera-tray.test.ts). Count (2) reads the strip's, as the ring's fit does.
 */
const under = (f: Fixture): number => f.state.rider.pos.y - (f.state.view.y - f.state.view.h / TWO + hudFoot(f.state) * f.state.view.zoom);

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

  // BUILD-41A (iii): "Your test that paints him with the painter's own code holds the setting at or above
  // the plain reach of every mount that has a play picture. When a mount stands higher the test is red and
  // its painter's one line comes to me." STATED (read in src/world/rider/index.ts): the painter paints one
  // mount, `MOUNT`, for every look and form, and knightReach() paints by the painter's own names; a second
  // mount with a play picture is one more reach here.
  it(`the setting ${UP_NAME} stands at or above the plain reach of every mount that has a play picture: today the one, ${MOUNT}`, () => {
    expect(MOUNT.length).toBeGreaterThan(0);
    expect(UP).toBeGreaterThanOrEqual(REACH.plain);
  });

  it('the knight\'s room is the setting less the ring\'s band less his body, and it is some room', () => {
    expect(ROOM).toBeGreaterThan(0);
    expect(BAND + BODY + ROOM).toBeGreaterThanOrEqual(REACH.plain);
  });

  // BUILD-42 (a), the lead's word of Dec 4, 2026, 1:33 PM MT ("Make the todo a real test at the addendum's
  // number"): the made data holds the setting (src/data/settings.json), and its number is the one the
  // addendum writes on its own line, read here from the addendum's text and typed nowhere.
  it(`the made data holds ${UP_NAME} at the number kit/addenda/018 writes under "The setting"`, () => {
    const line = ADDENDUM_018.split('\n').find((l) => l.startsWith(`- \`${UP_NAME}\` = `));
    expect(line).toBeDefined();
    const said = Number(line!.slice(line!.indexOf('=') + 1).trim().split(' ')[0]);
    expect(Number.isFinite(said)).toBe(true);
    expect((MADE.tables.settings as Record<string, unknown>)[UP_NAME]).toBeDefined();
    expect(MADE.number(UP_NAME)).toBe(said);
    expect(UP).toBe(said);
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

/** The ring's fit in a window, with a data set. */
const fitOf = (w: Window, data: SimData = ROOMY): ReturnType<typeof ringFit> => ringFit(data, on(WALLED_COURTYARD, w, data).state.view.base, RING_R);
const fitsIn = (w: Window, data: SimData = ROOMY): boolean => {
  const fit = fitOf(w, data);
  return fit.fitsX && fit.fitsY;
};
/** The HUD-clear rectangle's height at 1.00x. */
const clearHOf = (w: Window): number => {
  const base = on(WALLED_COURTYARD, w).state.view.base;
  return base.h - base.hudTop;
};
/** The room the lock shows above the outer ring at its zoom: the room asked, or what the zoom leaves of it. */
const shownRoom = (w: Window, data: SimData = ROOMY): number => {
  const fit = fitOf(w, data);
  return Math.max(0, Math.min(fit.room, clearHOf(w) * fit.zoom - fit.outer));
};
/** What the clear rectangle is taller than the box at the lock's zoom, halved: 0 where the fit is by the height. */
const slackOf = (w: Window, data: SimData = ROOMY): number => {
  const fit = fitOf(w, data);
  return (clearHOf(w) * fit.zoom - fit.outer - shownRoom(w, data)) / TWO;
};
/**
 * A made-up window flatter than the showcase's computer: the same width and a lower height, "a browser's
 * window that is not full screen" (BUILD-41A, the ASK: "a computer's window of 1920 by 970"). The height is
 * the manager's own; it is a window of a test and no number of the game.
 */
const FLAT_HEIGHT = 970;
const FLAT: Window = (() => {
  const size = showcase.windows.wide;
  const box = { width: size.width, height: FLAT_HEIGHT };
  const spec = { ...referenceWindow('wide', { width: size.width, height: size.height }), name: 'flat', height: FLAT_HEIGHT };
  return { name: `a computer's window of ${box.width} by ${box.height}`, aspect: box.width / box.height, share: hudTopShareOf(spec, textScales()[0]! * PER_CENT) };
})();

describe('the lock\'s zoom (BUILD-41A (i), (ii)): the table of the windows', () => {
  it('a window that locks today locks still, and one that does not, does not: the fit is judged by the outer ring alone', () => {
    for (const w of [...WINDOWS, FLAT]) {
      expect(fitsIn(w, ROOMY)).toBe(fitsIn(w, BARE));
      expect(fitOf(w, ROOMY).need).toBe(fitOf(w, BARE).need);
      expect(fitOf(w, ROOMY).cap).toBe(fitOf(w, BARE).cap);
    }
  });

  it('where the ring fits, the zoom is the least that holds the box in the HUD-clear rectangle, and never past the cap', () => {
    for (const w of [...WINDOWS, FLAT].filter((x) => fitsIn(x))) {
      const fit = fitOf(w);
      const box = (fit.outer + ROOM) / clearHOf(w);
      expect(fit.room).toBe(ROOM);
      expect(fit.zoom).toBe(Math.min(Math.max(fit.need, box), fit.cap));
      expect(fit.zoom).toBeGreaterThanOrEqual(fitOf(w, BARE).zoom);
    }
  });

  it('where the ring does not fit, the zoom is as it was: min(need, cap)', () => {
    const none = WINDOWS.filter((x) => !fitsIn(x));
    expect(none.length).toBeGreaterThan(0);
    for (const w of none) {
      const fit = fitOf(w);
      expect(fit.zoom).toBe(Math.min(fit.need, fit.cap));
      expect(fit.zoom).toBe(fitOf(w, BARE).zoom);
    }
  });

  it('in the showcase\'s windows where the ring fits, the cap does not stop the box: the whole room stands above the ring', () => {
    const fitting = WINDOWS.filter((x) => fitsIn(x));
    expect(fitting.length).toBeGreaterThan(0);
    for (const w of fitting) {
      expect(fitOf(w).zoom).toBeLessThan(fitOf(w).cap);
      expect(shownRoom(w)).toBeCloseTo(ROOM, 9);
    }
  });

  it('the flatter window locks today and under the rule; the cap stops its zoom short of the box, with some room above the ring and less than the room asked', () => {
    expect(fitsIn(FLAT, BARE)).toBe(true);
    expect(fitsIn(FLAT)).toBe(true);
    const fit = fitOf(FLAT);
    expect((fit.outer + ROOM) / clearHOf(FLAT)).toBeGreaterThan(fit.cap);
    expect(fit.zoom).toBe(fit.cap);
    expect(fitOf(FLAT, BARE).zoom).toBe(fit.need);
    expect(shownRoom(FLAT)).toBeGreaterThan(0);
    expect(shownRoom(FLAT)).toBeLessThan(ROOM);
  });

  // B ROOM 3 (the lead's yes of Dec 4, 2026, 1:43 PM MT: "read the setting plainly in src/sim/rider/index.ts"):
  // the made data holds the setting, so the rules read its number by its name and no longer look whether
  // the settings' table has a row of it.
  it('the room is read from the data\'s number of the name alone: a data whose settings\' table holds no row of it and whose number of it is the made one asks the made room', () => {
    for (const w of [...WINDOWS, FLAT]) expect(fitOf(w, ROWLESS).room).toBe(fitOf(w).room);
    expect(fitOf(FLAT, ROWLESS).room).toBeCloseTo(ROOM, 9);
  });

  it('a data that has no number of the name does not pass for a data with no room: the lock\'s fit throws', () => {
    expect(() => ringFit(NAMELESS, on(WALLED_COURTYARD, FLAT).state.view.base, RING_R)).toThrow();
  });

  it('a data whose setting leaves no room asks none, and the zoom is the one built before the addendum: min(need, cap)', () => {
    for (const w of [...WINDOWS, FLAT]) {
      const fit = fitOf(w, BARE);
      expect(fit.room).toBe(0);
      expect(fit.zoom).toBe(Math.min(fit.need, fit.cap));
      expect(fit.zoom).toBeGreaterThanOrEqual(ZOOM_NONE);
    }
  });
});

describe('(1) and (2) in a fight: a ring locked at the top wall', () => {
  /** The ring's places at the top wall: its outer edge on the wall's face; its floor's edge on it. */
  const PLACES: readonly (readonly [string, number])[] = [['the ring\'s outer edge at the wall', OUTER], ['the ring\'s floor at the wall', RING_R]];
  /** The whole fight of these tests: the warning, the lock, his ride at the top of the floor, the end, the way back. */
  const fought = (shape: string, half: number, w: Window, x: number, y: number, data: SimData = ROOMY): Rode => {
    const f = on(shape, w, data);
    const r = rode();
    fightAt(f, half, x, y, r);
    ringRide(f, half, r);
    return r;
  };

  it('in a window of the showcase at the least the ring fits, and in one it does not: both readings ask something', () => {
    expect(WINDOWS.some((w) => fitsIn(w))).toBe(true);
    expect(WINDOWS.some((w) => !fitsIn(w))).toBe(true);
  });

  for (const [shape, half] of MAPS) {
    for (const w of WINDOWS) {
      for (const [place, off] of PLACES) {
        it(`${shape}, ${w.name}, ${place}: (2) counted to the boss's death, 0 ticks of the fight with floor under the strip where the ring fits`, () => {
          const r = fought(shape, half, w, 0, -(half - off));
          expect(r.lockedFit > 0).toBe(fitsIn(w));
          expect(r.floorUnder).toBe(0);
        });

        if (!fitsIn(w)) {
          it(`${shape}, ${w.name}, ${place}: (1) the ring does not fit: through the warning, the fight at the top of the ring's floor and the way back, 0 ticks`, () => {
            // Where l.176 keeps him from the edges, the keeping is more than his greatest reach. A standard
            // ring held at the cap (kit/addenda/019, rules 1 to 3) is no ring of that keeping: at the top
            // of its floor the point rider_picture_reach_up_L above his place just meets the strip's lower
            // side, so his plain picture is never under the strip; rule 6 (c): "after a hit, under the
            // aura and in the death fall his picture reaches higher than the setting".
            const view = viewOf(w.aspect, undefined, w.share);
            const held = heldAtCap(ROOMY, { w: view.w, h: view.h, hudTop: view.hudTop ?? 0 }, RING_R);
            expect(fought(shape, half, w, 0, -(half - off)).least).toBeGreaterThanOrEqual((held ? UP : REACH.most) - SMALL);
          });
        }
      }
    }
  }

  // THE FINDING (mailed to the lead Dec 4, 2026, 12:28 AM MT) AND ITS RULING (BUILD-41A): where the ring
  // fits, the window stood on the ring and showed its whole outer edge and no more, so at the top of the
  // floor his pivot stood the band and his body under the strip's lower side: less than the painted knight
  // reaches up. The lock now frames the ring and the knight's room above it. These ten were held as tests
  // expected to fail; they are plain. They count him as he rides and stands, (v): "after a hit, under the
  // aura and in the fall his picture stands higher; no zoom is spent on it".
  it('the finding\'s arithmetic: without the room, at the top of a fitted ring\'s floor his pivot is the band and his body under the ring\'s outer edge, less than his reach with no hit and no aura', () => {
    expect(BAND + BODY).toBeLessThan(REACH.plain);
  });

  const OPEN: readonly [string, number] = [OPEN_FIELD, Infinity];
  for (const [shape, half] of [...MAPS, OPEN]) {
    for (const w of WINDOWS.filter((x) => fitsIn(x))) {
      for (const [place, off] of shape === OPEN_FIELD ? [['a ring on open ground', 0] as const] : PLACES) {
        const y = shape === OPEN_FIELD ? 0 : -(half - off);
        it(`${shape}, ${w.name}, ${place}: (1) the ring fits: through the warning, the fight at the top of the ring's floor and the way back, 0 ticks, riding and standing with no hit and no aura`, () => {
          expect(fought(shape, half, w, 0, y).least).toBeGreaterThanOrEqual(REACH.plain - SMALL);
        });

        it(`${shape}, ${w.name}, ${place}: his pivot's least depth under the strip's lower side in that fight is the band, his body and the room: the setting; and the zoom's slack over the box where the width holds the zoom`, () => {
          expect(shownRoom(w)).toBeCloseTo(ROOM, 9);
          expect(fought(shape, half, w, 0, y).least).toBeCloseTo(UP + slackOf(w), 9);
        });
      }
    }
  }

  for (const w of WINDOWS.filter((x) => fitsIn(x))) {
    it(`${OPEN_FIELD}, ${w.name}, a ring on open ground, a data that asks no room: the lock as it was built, his least depth the band and his body and the zoom's slack`, () => {
      expect(fought(OPEN_FIELD, Infinity, w, 0, 0, BARE).least).toBeCloseTo(BAND + BODY + slackOf(w, BARE), 9);
    });
  }
});

describe('the lock at the cap (BUILD-41A (ii)): the flatter window', () => {
  /** A ring locked on open ground about his place, ridden to rest: the fixture and the fight. */
  const locked = (w: Window, data: SimData = ROOMY): { f: Fixture; fight: BossFight; r: Rode } => {
    const f = on(OPEN_FIELD, w, data);
    const r = rode();
    const fight = fightAt(f, Infinity, 0, 0, r);
    steer(f, 0, 0);
    ride(f, Infinity, REST, r);
    return { f, fight, r };
  };
  const clearBottom = (v: View): number => v.y + v.h / TWO;

  // ADDENDUM 019 (kit/addenda/019-a-standard-ring-held-at-the-cap.md, rule 5 (a)): "For a standard boss's
  // ring in the three windows the height no longer decides: rule 1 here holds it either way, the place 018
  // gave is now the view's lowest stand, and rule 2 here moves it from there." So the place of BUILD-41A (ii)
  // is asked with him at the floor's lower edge, and at the top of the floor he has the setting whole.
  it('the ring is held at the cap; he at the floor\'s lower edge, the view stands where BUILD-41A (ii) put the lock: the outer ring whole, its lower edge on the lower edge of the HUD-clear rectangle, and what room there is above the ring', () => {
    const { f, fight } = locked(FLAT);
    const ring = fight.ring!;
    stand(f, ring.x, ring.y + RING_R - BODY);
    ride(f, Infinity, 1);
    const v = f.state.view;
    expect(v.zoom).toBe(fitOf(FLAT).cap);
    expect(clearBottom(v)).toBeCloseTo(ring.y + OUTER, 9);
    expect((ring.y - OUTER) - clearTop(v)).toBeCloseTo(shownRoom(FLAT), 9);
    expect(clearTop(v)).toBeLessThan(ring.y - OUTER);
    expect(v.x - v.w / TWO).toBeLessThanOrEqual(ring.x - OUTER);
    expect(v.x + v.w / TWO).toBeGreaterThanOrEqual(ring.x + OUTER);
  });

  it('at the top of that ring\'s floor his pivot stands the setting under the strip\'s lower side, no less: the view has moved up with him by the room the cap left out (addendum 019, rules 2 and 3), and no floor is under the strip', () => {
    const { f, r } = locked(FLAT);
    ringRide(f, Infinity, r);
    expect(r.floorUnder).toBe(0);
    expect(r.lockedFit).toBeGreaterThan(0);
    expect(r.least).toBeCloseTo(UP, 9);
    // Before the addendum he stood there the band, his body and what room the cap left: less than the setting.
    expect(BAND + BODY + shownRoom(FLAT)).toBeLessThan(UP);
  });

  for (const w of WINDOWS.filter((x) => fitsIn(x))) {
    it(`${w.name}: the lock at rest frames the box: the outer ring's lower edge on the lower edge of the HUD-clear rectangle where the height holds the zoom, the room above the ring, the ring whole side to side`, () => {
      const { f, fight } = locked(w);
      const v = f.state.view;
      const ring = fight.ring!;
      expect(v.zoom).toBe(fitOf(w).zoom);
      expect(clearBottom(v) - (ring.y + OUTER)).toBeCloseTo(slackOf(w), 9);
      expect((ring.y - OUTER) - clearTop(v)).toBeCloseTo(ROOM + slackOf(w), 9);
      expect(v.x - v.w / TWO).toBeLessThanOrEqual(ring.x - OUTER + SMALL);
      expect(v.x + v.w / TWO).toBeGreaterThanOrEqual(ring.x + OUTER - SMALL);
    });
  }

  // The room comes in with the ease and by no jump: the spot the window stands on rises only as the zoom
  // gives height over the outer ring. The smoothstep's steepest share of a tick is THREE halves of a tick's
  // even share; no step of the window's middle is more than that share of its whole way and of the
  // half-height the zoom adds to the clear rectangle. The zoom adds from the one the field showed before the
  // ring (the lead's order of Dec 5, 2026, 7:55 PM MT: l.485 read to its cause, "the bound or the rule"): it
  // was the bound. The sum took that zoom as the window itself, which it is at a start of 1.00; from a closer
  // start the ease goes from the field's value (kit/addenda/033, rule 3) and the way of the zoom is longer by
  // the difference. Read from the view, the same law holds at every start, and no step is a jump.
  for (const w of [...WINDOWS.filter((x) => fitsIn(x)), FLAT]) {
    it(`${w.name}: through the warning and the lock the window's middle moves by no jump, and stands still once the ease is over`, () => {
      const f = on(OPEN_FIELD, w);
      put(f, Infinity, 0, 0);
      const from = f.state.view.y;
      /** The zoom the field showed on the tick before the ring: the ease's first end. */
      const before = f.state.view.zoom;
      const fight: BossFight = {
        fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'warning', warningUntil: f.state.clock.tick + WARNING,
        ring: { x: 0, y: 0, r: RING_R, locked: true }, open: false, openUntil: 0, own: {},
      };
      f.state.boss = fight;
      let most = 0;
      let after = 0;
      let last = from;
      for (let i = 0; i < EASE + WARNING; i++) {
        ride(f, Infinity, 1);
        const step = Math.abs(f.state.view.y - last);
        last = f.state.view.y;
        if (i < EASE) most = Math.max(most, step);
        else after = Math.max(after, step);
      }
      const fit = fitOf(w);
      expect(before).toBeLessThanOrEqual(ZOOM_NONE);
      expect(f.state.view.zoom).toBe(fit.zoom);
      const way = Math.abs(last - from) + clearHOf(w) * (fit.zoom - before) / TWO;
      const THREE = TWO + 1;
      expect(most).toBeGreaterThan(0);
      expect(most).toBeLessThanOrEqual((THREE / TWO) * way / EASE + SMALL);
      expect(after).toBeLessThanOrEqual(SMALL);
    });
  }
});
