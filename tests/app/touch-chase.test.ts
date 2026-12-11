// THE STICK'S MIDDLE CHASES THE THUMB (Brandon's word of Dec 5, 2026, 4:36 PM MT, of his own play on a touch
// screen: "you have to at least on touchscreen, really move far to the left or the right for him to change his
// direction"; the lead's order of 4:46 PM MT). The plan, game-plan/BALANCE-feel.md l.270: "once anchored inside
// the lower `40%`, the thumb may drag anywhere without losing steering, and in `floating` mode the anchor softly
// chases the thumb if dragged beyond `1.35x` radius so sudden reversals trigger immediately". Before the cure
// the middle stayed where the finger landed: a thumb dragged three radii to a side had to come back the three
// radii and the dead zone before the knight turned.
//
// A finger is dragged along a line by small moves, as a screen hands them. Every expectation is asked of the
// plan's own line, of the settings and of the stick's own names. Nothing of the game is typed here.
import '../ui/fit/limit-files';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as touch from '../../src/app/inputs/touch';
import { TouchStick } from '../../src/app/inputs/touch';
import { settingNumber, settingWord } from '../../src/data/index';
import { STEER_GRID } from '../../src/sim/contract/index';
import { settingRow } from '../../src/ui/settings-rows';
import type { ChoiceRow, RangeRow } from '../../src/ui/settings-rows';
import { READS_FILES_MS } from '../ui/fit/patience';

type Point = { x: number; y: number };
/** The player's value of a setting, as the stick asks it (the cure's second word of the stick; before it the stick read the data's start alone). */
type Read = (name: string) => string | number;
const start: Read = (name) => {
  const row = settingRow(name);
  return row !== null && row.kind === 'choice' ? settingWord(name as never) : settingNumber(name as never);
};
const Stick = TouchStick as unknown as new (reachPx: number, read?: Read) => TouchStick;
/** The stick's middle as it stands (the cure's name; before it the stick says none). */
const middleOf = (stick: TouchStick): Point | null => (stick as unknown as { middle?: () => Point | null }).middle?.() ?? null;
/** How far behind the finger the middle may be left, in radii (the cure's name). */
const heldRadii = (touch as { chaseRadii?: (read?: Read) => number }).chaseRadii;
const CHASE = (touch as { CHASE_BEYOND_RADII?: number }).CHASE_BEYOND_RADII;

const MODE = 'touch_stick_mode', SENS = 'touch_stick_sensitivity', DEAD = 'touch_stick_deadzone';
const [FLOATING, FIXED] = (settingRow(MODE) as ChoiceRow).choices as [string, string];
/** A radius in px for the test: any positive length (the zone's number is at hand). */
const R = settingNumber('touch_stick_zone_pct');
const PARTS = R; // the moves of a radius: a px a move
const STEP = R / PARTS;
/** Less than a move: what a sum of shares may be off by. */
const HAIR = STEP / PARTS;
const LAND: Point = { x: R, y: R };
const REST: Point = { x: 0, y: 0 };
/** The drags of the lead's order, in radii to one side. */
const DRAGS = Array.from({ length: Math.ceil(heldRadii?.() ?? 0) + 2 }, (_, i) => i + 1);

/**
 * The stick's steer of a finger this far from a middle, by the stick's own rule (src/app/inputs/stick-tilt.ts,
 * row O3153): asked of a FIXED stick leaned as far from its place, whose middle never chases, so that the
 * rule is typed in one place and not here.
 */
function steerFrom(d: Point, read: Read = start): Point {
  const still = new Stick(R, (name) => (name === MODE ? FIXED : read(name)));
  still.begin(0, LAND.x, LAND.y, LAND);
  still.move(LAND.x + d.x, LAND.y + d.y);
  return still.steer();
}

function turnAfter(radii: number, read: Read = start): { back: number; stick: TouchStick; farthest: number } {
  const stick = new Stick(R, read);
  stick.begin(0, LAND.x, LAND.y, REST);
  let farthest = 0;
  for (let i = 1; i <= radii * PARTS; i += 1) {
    stick.move(LAND.x + i * STEP, LAND.y);
    const mid = middleOf(stick);
    if (mid !== null) farthest = Math.max(farthest, LAND.x + i * STEP - mid.x);
  }
  const out = LAND.x + radii * R;
  let back = 0;
  while (stick.steer().x >= 0 && back < (radii + 2) * R) { back += STEP; stick.move(out - back, LAND.y); }
  return { back, stick, farthest };
}

describe('the distance is the plan\'s own', () => {
  it('the stick names the radii of game-plan/BALANCE-feel.md, the line of the chase', () => {
    const line = readFileSync('game-plan/BALANCE-feel.md', 'utf8').split('\n').find((l) => l.includes('softly chases the thumb'));
    expect(line, 'the plan\'s line of the chase').toBeDefined();
    const said = /dragged beyond `([\d.]+)x` radius/.exec(line!);
    expect(said, 'its distance').not.toBeNull();
    expect(CHASE).toBe(Number(said![1]));
    // At the data's own sensitivity the full lean lies inside that distance: the middle is held at it and no farther.
    expect(heldRadii?.()).toBe(CHASE);
  }, READS_FILES_MS);
});

describe('floating: the middle is never left farther behind the finger than the plan\'s distance', () => {
  expect(settingWord(MODE), 'the data\'s start is the floating stick').toBe(FLOATING);
  for (const radii of DRAGS) {
    it(`a drag of ${radii} radii to one side, then back: the knight turns after the lesser of the drag and the distance, and the dead zone`, () => {
      const held = heldRadii?.() ?? Infinity;
      const { back, farthest } = turnAfter(radii);
      const dead = (settingNumber(DEAD) / settingNumber(SENS)) * R;
      const wanted = Math.min(radii, held) * R + dead;
      // Within a move of the px the rule gives: the first move past it turns him.
      expect(back).toBeGreaterThanOrEqual(wanted - HAIR);
      expect(back).toBeLessThan(wanted + STEP + STEP);
      expect(farthest).toBeLessThanOrEqual(held * R + HAIR);
    });
  }

  it('past the distance the steer stays the full lean it was: nothing jumps as the middle comes after', () => {
    const stick = new Stick(R);
    stick.begin(0, LAND.x, LAND.y, REST);
    const full = { x: STEER_GRID, y: 0 };
    const last = DRAGS[DRAGS.length - 1]!;
    let moved = false;
    for (let i = PARTS; i <= last * PARTS; i += 1) {
      stick.move(LAND.x + i * STEP, LAND.y);
      expect(stick.steer(), `at ${i} px`).toEqual(full);
      const mid = middleOf(stick);
      moved ||= mid !== null && mid.x > LAND.x;
    }
    expect(moved, 'the middle came after the finger').toBe(true);
  });

  it('a path that stays inside the distance: the steer is what it was before, number for number, and the middle stays where the finger landed', () => {
    const held = heldRadii?.() ?? 1;
    const stick = new Stick(R);
    stick.begin(0, LAND.x, LAND.y, REST);
    // A spiral out to the distance itself and back in: every side, every length.
    const turns = STEER_GRID;
    for (let i = 0; i <= turns; i += 1) {
      const far = (held * R - STEP) * (1 - Math.abs(1 - (2 * i) / turns));
      const d = { x: Math.cos(i) * far, y: Math.sin(i) * far };
      stick.move(LAND.x + d.x, LAND.y + d.y);
      expect(stick.steer(), `move ${i}`).toEqual(steerFrom(d));
    }
    expect(middleOf(stick)).toEqual(LAND);
  });

  it('a new finger begins where it lands: the chase of the last one is forgotten', () => {
    const { stick } = turnAfter(DRAGS[DRAGS.length - 1]!);
    stick.end();
    stick.begin(1, LAND.x, LAND.y, REST);
    expect(middleOf(stick)).toEqual(LAND);
    expect(stick.steer()).toEqual({ x: 0, y: 0 });
  });
});

describe('fixed: the middle does not move', () => {
  const fixed: Read = (name) => (name === MODE ? FIXED : start(name));
  for (const radii of DRAGS) {
    it(`a drag of ${radii} radii from the stick's place, then back: the knight turns when the finger has passed the place by the dead zone`, () => {
      const stick = new Stick(R, fixed);
      // The finger lands on the stick's own place, so that the drag is from its middle.
      stick.begin(0, LAND.x, LAND.y, LAND);
      for (let i = 1; i <= radii * PARTS; i += 1) stick.move(LAND.x + i * STEP, LAND.y);
      expect(middleOf(stick)).toEqual(LAND);
      let back = 0;
      while (stick.steer().x >= 0 && back < (radii + 2) * R) { back += STEP; stick.move(LAND.x + radii * R - back, LAND.y); }
      // The dead zone is the finger's share of the radius, before the sensitivity (row O3153, clause (e)).
      const wanted = radii * R + settingNumber(DEAD) * R;
      expect(back).toBeGreaterThanOrEqual(wanted);
      expect(back).toBeLessThan(wanted + STEP + STEP);
    });
  }

  it('the player\'s word is the one read: with the data\'s start the same finger is chased', () => {
    const stick = new Stick(R, start);
    stick.begin(0, LAND.x, LAND.y, LAND);
    for (let i = 1; i <= DRAGS[DRAGS.length - 1]! * PARTS; i += 1) stick.move(LAND.x + i * STEP, LAND.y);
    expect(middleOf(stick)!.x).toBeGreaterThan(LAND.x);
  });
});

describe('the player\'s sensitivity is the one read', () => {
  const row = settingRow(SENS) as RangeRow;
  for (const sens of [row.least, row.most]) {
    it(`at ${sens}: the full lean is reached, the dead zone is its own, and the middle is held at the distance or at the full gallop's travel where that is longer`, () => {
      const read: Read = (name) => (name === SENS ? sens : start(name));
      const held = heldRadii?.(read) ?? Infinity;
      // PICK of the cure, held here: the plan's distance, or the travel of the full gallop (steer_full_tilt of a
      // radius, over the sensitivity) where that is longer, so that the gallop stays in reach.
      expect(held).toBe(Math.max(CHASE!, settingNumber('steer_full_tilt') / sens));
      const { back, farthest } = turnAfter(DRAGS[DRAGS.length - 1]!, read);
      // The dead zone is the finger's share of the radius, before the sensitivity (row O3153, clause (e)).
      const wanted = held * R + settingNumber(DEAD) * R;
      expect(back).toBeGreaterThanOrEqual(wanted - STEP);
      expect(back).toBeLessThan(wanted + STEP + STEP);
      expect(farthest).toBeLessThanOrEqual(held * R + HAIR);
      // The lean at the distance is the full gallop's at least.
      expect(held * sens).toBeGreaterThanOrEqual(settingNumber('steer_full_tilt'));
    });
  }
});
