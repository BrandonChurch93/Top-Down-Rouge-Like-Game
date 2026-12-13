// THE STICK READS THE PLAYER'S FOUR ROWS OF CONTROLS (the lead's order of Dec 5, 2026, 5:03 PM MT: "one test a
// row on the stick itself (fixed does not move; small, medium, large give 9.6, 12.0, 14.4 mm; the dead zone; the
// sensitivity divides the drag to full tilt, BALANCE-feel.md l.269 to 273)"). The fault: the app's stick read
// the DATA's start of touch_stick_mode, _size, _deadzone and _sensitivity, not the player's stored row, so the
// four rows of the Settings' Controls (GAME-PLAN-settings.md l.45 to 48) changed nothing under a thumb.
//
// The stick asked is the app's own (`playerStick`, which src/app/game.ts makes on the store's reader); the
// player's rows are handed as the store hands them, by name. Every number is the data's: the rows' ends, the
// radii of the sizes, the full tilt. Nothing of the game is typed here.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import { playerStick } from '../../src/app/inputs/touch';
import type { TouchStick } from '../../src/app/inputs/touch';
import { touchStickRadiusPt } from '../../src/app/open';
import { settingNumber, settingWord } from '../../src/data/index';
import { views } from '../../src/data/views';
import { STEER_GRID } from '../../src/sim/contract/index';
import { settingRow } from '../../src/ui/settings-rows';
import type { ChoiceRow, RangeRow } from '../../src/ui/settings-rows';

type Point = { x: number; y: number };
type Read = (name: string) => string | number;
const MODE = 'touch_stick_mode', SIZE = 'touch_stick_size', DEAD = 'touch_stick_deadzone', SENS = 'touch_stick_sensitivity';
/** The data's start of a row, as a fresh profile's store hands it. */
const start: Read = (name) => {
  const row = settingRow(name);
  return row !== null && row.kind === 'choice' ? settingWord(name as never) : settingNumber(name as never);
};
/** A player's store: the rows named are the player's, every other at its start. */
const player = (rows: Record<string, string | number>): Read => (name) => rows[name] ?? start(name);

/** The px of a pt on the device the plan measures the stick on (BALANCE-feel.md l.271): the medium radius in both. */
const MEDIUM = views.touchStickSize.sizes[settingWord(SIZE as never) as keyof typeof views.touchStickSize.sizes];
const PX_PER_PT = MEDIUM.radius_px / MEDIUM.radius_pt;
/** A radius in px for the rows that are not the size's: any positive length (the zone's number is at hand). */
const R = settingNumber('touch_stick_zone_pct');
/** A hair of the radius: less than a step of the steer's grid. */
const HAIR = R / STEER_GRID / STEER_GRID;
const LAND: Point = { x: R, y: R };
const FULL_TILT = settingNumber('steer_full_tilt');
/** One place of the steer's grid: the least a stick hands. */
const ONE_PLACE = 1;
/** A tilt on the grid, up and never down, as a stick hands it (src/app/inputs/stick-tilt.ts); the slack is the float's own. */
const up = (tilt: number): number => Math.ceil(tilt * STEER_GRID - 1 / STEER_GRID / STEER_GRID / STEER_GRID);
const REST: Point = { x: 0, y: 0 };

/**
 * The app fits the stick to the window (src/app/game.ts `fit`, and as a finger lands): by the stick's own `fit`
 * where it has one; before the cure the app set the radius of the data's start, whatever the player's size.
 */
function fit(stick: TouchStick, pxPerPt: number): void {
  const own = (stick as unknown as { fit?: (pxPerPt: number) => void }).fit;
  if (own) own.call(stick, pxPerPt); else stick.setReach(touchStickRadiusPt() * pxPerPt);
}
const reachOf = (stick: TouchStick): number | undefined => (stick as unknown as { reach?: () => number }).reach?.();
/** The steer of a finger this far to the right of where it landed, on a stick of the radius R. */
function steerAt(read: Read, px: number): Point {
  const stick = playerStick(read);
  stick.setReach(R);
  stick.begin(0, LAND.x, LAND.y, REST);
  stick.move(LAND.x + px, LAND.y);
  return stick.steer();
}

describe('touch_stick_mode (GAME-PLAN-settings.md l.45): the player\'s placement is the one read', () => {
  const [FLOATING, FIXED] = (settingRow(MODE) as ChoiceRow).choices as [string, string];
  /** A finger lands away from the stick's place and is dragged far to the right: the stick's middle then. */
  const middleAfter = (word: string): Point | null => {
    const stick = playerStick(player({ [MODE]: word }));
    stick.setReach(R);
    stick.begin(0, LAND.x, LAND.y, REST);
    for (let i = 1; i <= STEER_GRID; i += 1) stick.move(LAND.x + i * R, LAND.y);
    return stick.middle();
  };
  it('fixed: the middle stands at the stick\'s place and does not move, however far the drag', () => {
    expect(middleAfter(FIXED)).toEqual(REST);
  });
  it('floating: the middle is where the finger landed and comes after a far drag', () => {
    const mid = middleAfter(FLOATING)!;
    expect(mid.y).toBe(LAND.y);
    expect(mid.x).toBeGreaterThan(LAND.x);
  });
});

describe('touch_stick_size (GAME-PLAN-settings.md l.46; BALANCE-feel.md l.271): the player\'s size is the radius', () => {
  const sizes = views.touchStickSize.sizes;
  for (const word of (settingRow(SIZE) as ChoiceRow).choices as (keyof typeof sizes)[]) {
    it(`${word}: a radius of ${sizes[word].radius_mm} mm; a finger that far leans the stick whole, at the full tilt's share of it to the full tilt`, () => {
      const stick = playerStick(player({ [SIZE]: word }));
      fit(stick, PX_PER_PT);
      const reach = sizes[word].radius_pt * PX_PER_PT;
      expect(reachOf(stick)).toBe(reach);
      // In the plan's mm, to the tenth the plan writes: the medium radius is the measure.
      expect((reachOf(stick)! / PX_PER_PT / MEDIUM.radius_pt) * MEDIUM.radius_mm).toBeCloseTo(sizes[word].radius_mm, 1);
      stick.begin(0, LAND.x, LAND.y, REST);
      stick.move(LAND.x + reach, LAND.y);
      expect(stick.steer()).toEqual({ x: STEER_GRID, y: 0 });
      // By the one rule of a stick's tilt (the lead's ruling of Dec 11, 2026, 11:57 AM MT, row O3153): the full tilt
      // at `steer_full_tilt` of the radius, the sensitivity at its start; not half the tilt at half the radius.
      // PICK J49 (the same ruling names its two lines and not this third): the full tilt is asked at
      // `steer_full_tilt` of the radius over the sensitivity, not at the radius. To undo: ask it at `reach`.
      stick.move(LAND.x + reach * FULL_TILT, LAND.y);
      expect(stick.steer()).toEqual({ x: up(FULL_TILT), y: 0 });
    });
  }
  it('the radius is fitted anew at each fitting: a size set since the last one counts at the next', () => {
    const rows: Record<string, string | number> = {};
    const stick = playerStick(player(rows));
    fit(stick, PX_PER_PT);
    const was = reachOf(stick);
    const [least, , most] = [...(settingRow(SIZE) as ChoiceRow).choices].sort((a, b) => sizes[a as keyof typeof sizes].radius_mm - sizes[b as keyof typeof sizes].radius_mm);
    for (const word of [least!, most!]) {
      rows[SIZE] = word;
      fit(stick, PX_PER_PT);
      expect(reachOf(stick)).toBe(sizes[word as keyof typeof sizes].radius_pt * PX_PER_PT);
      expect(reachOf(stick)).not.toBe(was);
    }
  });
});

describe('touch_stick_deadzone (GAME-PLAN-settings.md l.47; BALANCE-feel.md l.272): the player\'s share of the radius steers nothing', () => {
  const row = settingRow(DEAD) as RangeRow;
  for (const share of [row.least, row.most]) {
    it(`at ${share}: a finger just inside it steers nothing, just past it steers`, () => {
      const read = player({ [DEAD]: share });
      expect(steerAt(read, share * R - HAIR)).toEqual({ x: 0, y: 0 });
      // By the rule (clause (d)): the tilt is nothing at the dead zone's edge and is handed up to the grid, so a
      // hair past the edge steers one place of the grid; not a tilt as large as the dead zone.
      expect(steerAt(read, share * R + HAIR).x).toBe(ONE_PLACE);
      expect(steerAt(read, share * R + HAIR).x).toBeGreaterThan(0);
    });
  }
});

describe('touch_stick_sensitivity (GAME-PLAN-settings.md l.48; BALANCE-feel.md l.273): it divides the drag to full tilt', () => {
  const row = settingRow(SENS) as RangeRow;
  const tilt = settingNumber('steer_full_tilt');
  for (const sens of [row.least, row.most]) {
    it(`at ${sens}: the full tilt is reached at the full tilt's share of the radius over ${sens}, and half of it half-way to that drag from the dead zone's edge`, () => {
      const read = player({ [SENS]: sens });
      const drag = (tilt / sens) * R;
      expect(steerAt(read, drag)).toEqual({ x: Math.round(tilt * STEER_GRID), y: 0 });
      // By the rule (clause (b)): a straight line from nothing at the dead zone's edge to the full tilt at that drag.
      expect(steerAt(read, (Number(start(DEAD)) * R + drag) / 2)).toEqual({ x: up(tilt / 2), y: 0 });
      // It is not the drag of the data's start (the two ends of the row are not the start).
      expect(sens).not.toBe(settingNumber(SENS as never));
      expect(drag).not.toBe(tilt * R);
    });
  }
});
