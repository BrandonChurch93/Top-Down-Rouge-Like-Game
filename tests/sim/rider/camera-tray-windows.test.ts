// R96 in the showcase's own windows, with each window's own tray (the lead's mail of Dec 4, 2026, 3:53 PM MT:
// "Build the showcase windows' trays in your tests ... over it now"; the screens' rev agent/screens-face
// 22728558: "hudTray sent with hudTop at the start and with every view where the tray's foot lies lower than
// the strip"). ./camera-tray.test.ts holds the rule clause by clause with a tray of the plan's lengths that is
// no window's own; here the view is the one the app hands the rules, whole, by the app's one call
// (src/ui/hud-top.ts, windowView), for every window of config/showcase.json under every kind of bar:
//  (1) what the windows say: a tray where the slots hang lower than the strip, none where they do not;
//  (2) at a top wall the wall's inner face stands camera_wall_overscan_L under the window's own tray's foot,
//      and never farther under it on any tick;
//  (3) the window stands higher than the same window with no tray by the tray's hang, and no other way;
//  (4) the manager's count (BUILD-53 point 3): on no tick of a ride at a top wall is any part of the painted
//      knight above the tray's foot, the foot being the window's own by its layout (as in (6));
//  (5) a window that says no tray holds at the strip's foot as before, at every row of the data's list
//      field_zoom_start_choices, the ride giving the row (rows O3205 and O3206 of the keeper's list): the
//      hold is a limit, so at rest the wall's inner face stands the overscan under the strip's foot where the
//      hold bites, and nearer where his rest place keeps it nearer (./camera-hold-bed);
//  (6) the guard of the corner (the lead's order of Dec 5, 2026, 1:15 AM MT, R135's reading; his "clause 5", the
//      fifth of the knight's own: "in both upper corners of a walled map no part of the painted knight is
//      above the tray's foot on any tick, fallen under the prompt and risen", every showcase window): clause
//      (4) meets a top wall alone and neither a fall nor a rise. Its teeth are kept beside it: the same ride
//      with the tray's foot left out of the view (a tool of that night handed the rules {w, h, hudTop} alone)
//      lays him above the tray the window's own layout says.
// No number is typed: every foot is the layout's, every length a setting's.
import { describe, expect, it, vi } from 'vitest';
import showcase from '../../../config/showcase.json';
import { planTable, settingNumber } from '../../../src/data/index';
import { STEER_GRID, fieldZoomChoices, hudFoot, levelId, makeFixture, ticksOf } from '../../../src/sim/contract/index';
import type { Fixture, RunStart, ViewSize } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { BRIDGE, WALLED_COURTYARD } from '../../../src/sim/field/maps';
import { rider } from '../../../src/sim/rider/index';
import { BAR_KINDS, windowView } from '../../../src/ui/hud-top';
import type { BarKind } from '../../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../../src/ui/window-rule';
import { BED_SEEDS } from '../integration/bed';
import { holdBites, restUnder } from './camera-hold-bed';
import { knightReach } from './knight-reach';
import { MADE } from './knight-room';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts): the
// file reads the carried layouts and the knight's pack.
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const OVER = settingNumber('camera_wall_overscan_L');
const TWO = 1 + 1;
const COURT_HALF = settingNumber('courtyard_size_L') / TWO;
const BRIDGE_HALF = settingNumber('bridge_width_L') / TWO;
const BODY = settingNumber('rider_body_radius_L');
const EASE = ticksOf(settingNumber('boss_camera_ease_s'));
const PER_CENT = 100;
/** The rounding of a few sums of places of this size. */
const SMALL = Number.EPSILON * COURT_HALF * COURT_HALF * COURT_HALF;
/** Long enough for the catch-up to bring the camera to rest on a place he was put at. */
const REST = EASE * PER_CENT;
/** A stretch of a ride: long enough to come to speed, to the wall and along it. */
const STRETCH = EASE + EASE;
/** The first Text size, in per cent, as the app hands it. */
const TEXT_PCT = textScales()[0]! * PER_CENT;

/** The painted knight's reach above his pivot, in L, from the painter and the pack. */
const REACH = knightReach();

interface Window { name: string; kind: BarKind; view: ViewSize }
/** Every window of config/showcase.json under every kind of bar, each with the whole view the app hands the rules. */
const WINDOWS: Window[] = Object.entries(showcase.windows as Record<string, unknown>).flatMap(([name, entry]) => {
  const size = entry as { width?: unknown; height?: unknown };
  if (typeof size.width !== 'number' || typeof size.height !== 'number') return [];
  const win = referenceWindow(name, { width: size.width, height: size.height });
  const lay = layoutWindow(win);
  return BAR_KINDS.map((kind) => ({ name, kind, view: windowView(win, lay, MADE, TEXT_PCT, kind) }));
});
/** The windows that say a tray, and those that say none. */
const TRAYED = WINDOWS.filter((w) => w.view.hudTray !== undefined);
const PLAIN = WINDOWS.filter((w) => w.view.hudTray === undefined);
/** The same view with no tray said: every other key as handed. */
const trayless = (view: ViewSize): ViewSize => {
  const { hudTray: _tray, ...rest } = view;
  return rest;
};

/** The plan's level of a map shape (GAME-PLAN-systems.md, How the ten levels differ). */
const levelOf = (shape: string): number => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  return Number(table.rows.find((row) => row[table.header.indexOf('Map shape')] === shape)![table.header.indexOf('Level')]);
};
const MAPS: readonly (readonly [string, number])[] = [[WALLED_COURTYARD, COURT_HALF], [BRIDGE, BRIDGE_HALF]];

/** The rows of the data's list of start values of the field's view (kit/addenda/032). */
const ROWS: readonly number[] = fieldZoomChoices(MADE);

/** The real rider on the real field, on a level of a shape, in a view; `row`: the row of the list the ride gives (RunStart.fieldZoomStart), else the data's own. */
function on(shape: string, view: ViewSize, row?: number): Fixture {
  return makeFixture({ seed: BED_SEEDS[0], start: { level: levelId({ land: 1, level: levelOf(shape) }), view: { ...view }, ...(row === undefined ? {} : { fieldZoomStart: row }) }, modules: { rider, field } });
}
function steer(f: Fixture, x: number, y: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x: x * STEER_GRID, y: y * STEER_GRID, tick: f.state.run.gateTick });
}
function tick(f: Fixture): void {
  f.state.clock.tick += 1;
  rider.move(f.state, f.ctx);
}
function stand(f: Fixture, x: number, y: number): void {
  f.state.rider.pos = { x, y };
  f.state.rider.prev = { x, y };
}
/** The lower of the two feet on the ground (the contract's hudFoot), and the strip's foot on the ground. */
const footTop = (f: Fixture): number => f.state.view.y - f.state.view.h / TWO + hudFoot(f.state) * f.state.view.zoom;
/**
 * The foot of a window's OWN top interface on the ground, as its layout says it (the tray's where it hangs
 * lower than the strip, else the strip's), whatever the rules were told: what the knight's paint is counted
 * against (the lead's word of Dec 5, 2026, 1:23 AM MT: "the foot counted from the window's own layout and
 * never from what the rules were told"), so that a view handed short of the tray shows.
 */
const ownFootTop = (f: Fixture, w: Window): number => f.state.view.y - f.state.view.h / TWO + (w.view.hudTray ?? w.view.hudTop!) * f.state.view.zoom;
/** The height of the rectangle under that foot. */
const underFootH = (f: Fixture): number => f.state.view.h - hudFoot(f.state) * f.state.view.zoom;
/** The most the top wall's face may stand under the foot: the overscan, or the middle line's share where the rectangle is taller than the map. */
const mostUnder = (f: Fixture, half: number): number => Math.max(OVER, underFootH(f) / TWO - half);
/** He is put two bodies off the top wall and ridden up into it until the camera rests; `each` is called after every tick. */
function intoTopWall(f: Fixture, half: number, each?: () => void): void {
  stand(f, 0, -(half - BODY - BODY));
  steer(f, 0, -1);
  for (let i = 0; i < REST; i++) {
    tick(f);
    each?.();
  }
}

describe('R96 in the showcase\'s windows: what each window says of its tray', () => {
  it('some window says a tray and some window says none', () => {
    expect(TRAYED.length).toBeGreaterThan(0);
    expect(PLAIN.length).toBeGreaterThan(0);
  });

  it('where a window says a tray its foot lies lower than the strip\'s, and hudFoot is the tray\'s; where it says none hudFoot is the strip\'s', () => {
    for (const w of WINDOWS) {
      const f = on(WALLED_COURTYARD, w.view);
      const base = f.state.view.base;
      expect(base.hudTop, `${w.name} ${w.kind}`).toBeGreaterThan(0);
      expect(base.hudTray, `${w.name} ${w.kind}`).toBe(w.view.hudTray);
      if (base.hudTray !== undefined) {
        expect(base.hudTray, `${w.name} ${w.kind}`).toBeGreaterThan(base.hudTop);
        expect(hudFoot(f.state)).toBe(base.hudTray);
      } else expect(hudFoot(f.state)).toBe(base.hudTop);
    }
  });
});

describe('R96 in the showcase\'s windows: at a top wall the hold is measured from the window\'s own tray', () => {
  for (const [shape, half] of MAPS) {
    for (const w of TRAYED) {
      it(`${shape}, ${w.name}, ${w.kind}: the wall's inner face stands the overscan under the tray's foot, and never farther under it on any tick`, () => {
        const f = on(shape, w.view);
        intoTopWall(f, half, () => expect(-half - footTop(f)).toBeLessThanOrEqual(mostUnder(f, half) + SMALL));
        expect(underFootH(f)).toBeLessThan((half + OVER) * TWO);
        expect(-half - footTop(f)).toBeCloseTo(OVER, 9);
      });

      it(`${shape}, ${w.name}, ${w.kind}: at rest at the top wall the window stands higher than with no tray by the tray's hang, and no other way`, () => {
        const f = on(shape, w.view);
        const bare = on(shape, trayless(w.view));
        intoTopWall(f, half);
        intoTopWall(bare, half);
        const hang = (w.view.hudTray! - w.view.hudTop!) * f.state.view.zoom;
        expect(hang).toBeGreaterThan(0);
        expect(bare.state.view.y - f.state.view.y).toBeCloseTo(hang, 9);
        expect(f.state.view.x).toBe(bare.state.view.x);
        expect(f.state.view.zoom).toBe(bare.state.view.zoom);
        expect(f.state.rider.pos).toEqual(bare.state.rider.pos);
      });

      it(`${shape}, ${w.name}, ${w.kind}: on a ride at the top wall no part of the painted knight is above the tray's foot on any tick; he stood at the wall on some of them`, () => {
        const f = on(shape, w.view);
        intoTopWall(f, half);
        let least = Infinity;
        let atWall = 0;
        for (const [x, y] of [[0, -1], [1, -1], [-1, -1], [1, 0], [0, 1], [0, -1], [0, 0]] as const) {
          steer(f, x, y);
          for (let i = 0; i < STRETCH; i++) {
            tick(f);
            least = Math.min(least, f.state.rider.pos.y - ownFootTop(f, w));
            if (Math.abs(f.state.rider.pos.y - (-half + BODY)) <= SMALL) atWall += 1;
          }
        }
        expect(atWall).toBeGreaterThan(0);
        expect(least).toBeGreaterThanOrEqual(REACH.most - SMALL);
      });
    }
  }
});

describe('R96 in the showcase\'s windows: a window that says no tray holds at the strip\'s foot, at every start of the field\'s view', () => {
  it('the bed: at every start of the list the hold bites in some such window, and at some start his rest place keeps the wall nearer than the hold in some', () => {
    const bites = (row: number, shape: string, w: Window): boolean => holdBites(on(shape, w.view, row));
    for (const row of ROWS) expect(MAPS.some(([shape]) => PLAIN.some((w) => bites(row, shape, w))), `a start of ${row}`).toBe(true);
    expect(ROWS.some((row) => MAPS.some(([shape]) => PLAIN.some((w) => !bites(row, shape, w))))).toBe(true);
  });

  for (const row of ROWS) {
    for (const [shape, half] of MAPS) {
      for (const w of PLAIN) {
        it(`${shape}, ${w.name}, ${w.kind}, a start of ${row}: the wall's inner face never stands farther under the strip's foot than the hold allows; at rest it stands there, or nearer where his rest place keeps it nearer`, () => {
          const f = on(shape, w.view, row);
          expect(hudFoot(f.state)).toBe(f.state.view.base.hudTop);
          intoTopWall(f, half, () => expect(-half - footTop(f)).toBeLessThanOrEqual(mostUnder(f, half) + SMALL));
          const most = mostUnder(f, half);
          // A rectangle taller than the map stands on the map's middle line wherever he is. Else the hold is a
          // limit (BALANCE-feel.md l.175) on a camera that rests on him (l.172): the nearer of the two.
          expect(-half - footTop(f)).toBeCloseTo(most > OVER ? most : Math.min(most, restUnder(f)), 9);
          // Against the wall he stands, so the sum above is of the place he is at.
          expect(f.state.rider.pos.y).toBeCloseTo(-half + BODY, 9);
        });
      }
    }
  }
});

describe('R96 in the showcase\'s windows: in both upper corners of a walled map, fallen under the prompt and risen', () => {
  /** RiderHit.from: "-1 when none" (the contract's word for no body; no number of the game). */
  const NO_BODY = -1;
  /** The Revive bought (exact-rules G1): the fall opens the prompt. */
  const BOUGHT: RunStart['purchases'] = { extraReroll: false, chestRedraw: false, revive: true };
  /** The two upper corners: the left wall's and the right wall's side of the map. */
  const SIDES = [-1, 1] as const;
  /** The room the hold leaves over his greatest reach: a tray that hangs lower than this under a strip, left unsaid, is over his paint. */
  const SPARE = OVER + BODY - REACH.most;

  /** The maps with an upper corner: a top wall and both side walls in the field's own bounds. */
  const CORNERED = MAPS.filter(([shape]) => {
    const b = on(shape, WINDOWS[0]!.view).state.field.bounds;
    return b !== undefined && b.y0 !== null && b.x0 !== null && b.x1 !== null;
  });

  interface CornerRide {
    /** The least of his pivot under the foot: on every tick he rode before the fall, under the prompt, and on every tick from the rise. */
    ridden: number; prompt: number; risen: number;
    /** The ticks he stood in the corner itself (against both walls) before the fall and from the rise. */
    inCornerBefore: number; inCornerAfter: number;
  }

  /**
   * One ride of the rules from the run's start: to a side wall and up it into an upper corner, along both
   * walls, out of the corner and back; a hit that fells him there; the prompt; Rise again; the safety out at
   * rest, then out of the corner and back. `view` is what the rules are handed. The foot counted from is
   * `win`'s own, as its layout says it (the tray's where it hangs lower than the strip, else the strip's),
   * and never what the rules were told: a view handed short of the tray must show here.
   */
  function cornerRide(shape: string, win: Window, view: ViewSize, side: number): CornerRide {
    const f = makeFixture({ seed: BED_SEEDS[0], start: { level: levelId({ land: 1, level: levelOf(shape) }), view: { ...view }, purchases: BOUGHT }, modules: { rider, field } });
    const b = f.state.field.bounds!;
    const cornerX = (side < 0 ? b.x0! : b.x1!) - side * BODY;
    const cornerY = b.y0! + BODY;
    const inCorner = (): boolean => Math.abs(f.state.rider.pos.x - cornerX) <= SMALL && Math.abs(f.state.rider.pos.y - cornerY) <= SMALL;
    const out: CornerRide = { ridden: Infinity, prompt: Infinity, risen: Infinity, inCornerBefore: 0, inCornerAfter: 0 };
    const under = (): number => f.state.rider.pos.y - ownFootTop(f, win);
    const before = (): void => { out.ridden = Math.min(out.ridden, under()); if (inCorner()) out.inCornerBefore += 1; };
    const after = (): void => { out.risen = Math.min(out.risen, under()); if (inCorner()) out.inCornerAfter += 1; };
    const stretch = (x: number, y: number, each: () => void): void => {
      steer(f, x, y);
      for (let i = 0; i < STRETCH; i++) { tick(f); each(); }
    };
    /**
     * Ridden to the side wall, then up along it until he stands in the corner, then a stretch more. Not
     * straight at the corner: a pillar of the yard stands on the line from its middle.
     */
    const intoCorner = (each: () => void): void => {
      steer(f, side, 0);
      for (let i = 0; i < REST && Math.abs(f.state.rider.pos.x - cornerX) > SMALL; i++) { tick(f); each(); }
      steer(f, side, -1);
      for (let i = 0; i < REST && !inCorner(); i++) { tick(f); each(); }
      expect(inCorner(), `${shape}, corner ${side}: he came to the corner`).toBe(true);
      stretch(side, -1, each);
    };

    // From the run's start into the corner, round it both ways, out of it and back, and at rest in it.
    intoCorner(before);
    stretch(side, 0, before);
    stretch(0, -1, before);
    stretch(-side, 1, before);
    intoCorner(before);
    stretch(0, 0, before);

    // The fall, in the corner: one hit of twice his health; step 12 opens the prompt (he has a charge).
    rider.hurt(f.state, f.ctx, { class: 'Hit', raw: f.state.rider.maxHp * TWO, attack: 'test-attack', from: NO_BODY, contact: false });
    expect(f.state.rider.hp).toBeLessThanOrEqual(0);
    rider.death(f.state, f.ctx);
    const prompt = f.state.run.overlay;
    expect(prompt?.kind).toBe('revive');
    expect(inCorner()).toBe(true);
    out.prompt = under();

    // Rise again (G2), where he fell: the safety out at rest, then out of the corner and back into it.
    const rises = f.state.stats.rises;
    rider.overlayInput(f.state, f.ctx, { type: 'prompt', prompt: 'revive', rise: true, tick: prompt!.inputFrom });
    expect(f.state.run.overlay).toBeNull();
    expect(f.state.stats.rises).toBe(rises + 1);
    expect(f.state.rider.hp).toBeGreaterThan(0);
    after();
    expect(STRETCH).toBeGreaterThan(ticksOf(settingNumber('revive_safety_s')));
    stretch(0, 0, after);
    stretch(-side, 1, after);
    intoCorner(after);
    return out;
  }

  it('a map of the plan has an upper corner: the clauses below ask something', () => {
    expect(CORNERED.length).toBeGreaterThan(0);
  });

  for (const [shape] of CORNERED) {
    for (const w of WINDOWS) {
      it(`${shape}, ${w.name}, ${w.kind}: in both upper corners no part of the painted knight is above the tray's foot on any tick: ridden, fallen under the prompt and risen`, () => {
        for (const side of SIDES) {
          const ride = cornerRide(shape, w, w.view, side);
          expect(ride.inCornerBefore, `corner ${side}`).toBeGreaterThan(0);
          expect(ride.inCornerAfter, `corner ${side}`).toBeGreaterThan(0);
          expect(ride.ridden, `corner ${side}, ridden`).toBeGreaterThanOrEqual(REACH.most - SMALL);
          expect(ride.prompt, `corner ${side}, under the prompt`).toBeGreaterThanOrEqual(REACH.most - SMALL);
          expect(ride.risen, `corner ${side}, risen`).toBeGreaterThanOrEqual(REACH.most - SMALL);
        }
      });
    }
  }

  /** The windows whose tray hangs lower under the strip than the hold's spare room: there a tray left unsaid shows. */
  /** The zoom a run of these tests starts at, and rides at through its corner (the window itself, or the data's closer start): a hang on the ground is the hang times it. */
  const START = on(WALLED_COURTYARD, WINDOWS[0]!.view).state.view.zoom;
  const BITTEN = TRAYED.filter((w) => (w.view.hudTray! - w.view.hudTop!) * START > SPARE + SMALL);

  it('some window\'s tray hangs lower under its strip than the room the hold leaves over his reach: the teeth below ask something', () => {
    expect(SPARE).toBeGreaterThan(0);
    expect(BITTEN.length).toBeGreaterThan(0);
  });

  for (const [shape] of CORNERED) {
    for (const w of BITTEN) {
      it(`${shape}, ${w.name}, ${w.kind}: the teeth: handed the same view without the tray's foot, the rules hold him at the strip's, and his paint lies above the tray the window's own layout says`, () => {
        for (const side of SIDES) {
          const ride = cornerRide(shape, w, trayless(w.view), side);
          const held = OVER + BODY - (w.view.hudTray! - w.view.hudTop!) * START;
          for (const least of [ride.ridden, ride.prompt, ride.risen]) {
            expect(least, `corner ${side}`).toBeLessThan(REACH.most);
            expect(least, `corner ${side}`).toBeCloseTo(held, 9);
          }
        }
      });
    }
  }
});
