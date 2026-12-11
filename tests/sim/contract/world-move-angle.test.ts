// THE WAY A BODY MOVES, ON ITS ITEM: the one word the giants' painter asked for (row O2633; kit/REQUESTS.md
// R224; the lead's ruling ct70 of Dec 10, 2026, 2:14 PM MT, YES as a working pick, and his order that the
// contract's builder adds the word beside `angle`). In the painter's words: "an enemy's item says the way it
// moves on the ground this tick as one optional word (radians as angle is; absent while it stands), written
// by the scene from the same step it reckons facing from". The scene's builder writes it under the name
// `moveAngle` (his mail of 3:01 PM MT: `DrawItem.moveAngle`, src/scenes/level/kinds.ts, kind enemy,
// undefined while the body stands); the contract takes the same name.
// Held here: the word's form (by tsc too), that it may be absent and is never written by a reader, and its
// sentence. What the scene writes and what the painter lays are held by their own tests.
// No number of the game is typed: the lengths are a setting, the ways are the core's own turn.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PI } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import type { WorldItem } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const BODY = settingNumber('rider_body_radius_L');
/** The word, and the line that types it. */
const WORD = 'moveAngle';
const LINE = `  readonly ${WORD}?: number | undefined;`;
/** The line it stands beside. */
const ANGLE = '  readonly angle: number;';

/** An enemy's item as the scene lists it, with no word: a body that stands. */
const bare: WorldItem = {
  kind: 'enemy', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: BODY, size2: 0, angle: 0, arc: 0, facing: 1,
  look: '', form: 'regular', t: 0, value: 0, flags: 0,
};

/** The seam's lines, and the sentence over one of them as one run of words: the comment's stars and line ends taken out. */
const seam = (): string[] => fs.readFileSync(path.join(ROOT, 'src/contracts/world.ts'), 'utf8').split('\n');
function sentenceOver(line: string): string {
  const text = seam().join('\n');
  const at = text.indexOf(line);
  expect(at, `${line} in src/contracts/world.ts`).toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('WorldItem.moveAngle: the way an enemy moves on the ground on this tick', () => {
  it('the seam types it once, a number that may be absent, beside `angle`', () => {
    const lines = seam();
    const typed = lines.filter((line) => line.trimStart().startsWith(`readonly ${WORD}?:`));
    expect(typed).toEqual([LINE]);
    // Beside `angle`: nothing but its own sentence stands between the two lines.
    const at = lines.indexOf(LINE);
    const from = lines.lastIndexOf(ANGLE, at);
    expect(from, `${ANGLE} over ${LINE}`).toBeGreaterThan(-1);
    const between = lines.slice(from + 1, at).map((line) => line.trim());
    expect(between.every((line) => line.startsWith('/**') || line.startsWith('*')), 'only its own sentence stands between').toBe(true);
  });

  it('it may be absent, it is a number, and a reader never writes it (held by tsc)', () => {
    const optional: undefined extends WorldItem['moveAngle'] ? true : false = true;
    const aNumber: NonNullable<WorldItem['moveAngle']> extends number ? true : false = true;
    expect([optional, aNumber]).toEqual([true, true]);
    expect(WORD in bare).toBe(false);
    expect(bare.moveAngle).toBe(undefined);
    // A way straight to the right is a way: nought is told, and is not "it stands".
    const right: WorldItem = { ...bare, moveAngle: 0 };
    expect(WORD in right).toBe(true);
    const back: WorldItem = { ...bare, moveAngle: PI };
    expect(back.moveAngle).toBe(PI);
    // The way of the move is not the way of the act: the two words stand apart on one item.
    expect(back.angle).toBe(bare.angle);
    // @ts-expect-error the word is the scene's: a reader reads it and never writes it
    back.moveAngle = undefined;
    // @ts-expect-error a way is a number of radians, not a word
    const worded: WorldItem = { ...bare, moveAngle: 'left' };
    expect(worded.kind).toBe(bare.kind);
  });

  it('the sentence: on which item, what the number is, who writes it and from what, and what absent means', () => {
    const said = sentenceOver(LINE);
    for (const bound of [
      'kind enemy',
      'kit/REQUESTS.md R224',
      'asked by the giants\' painter for row O2633',
      'the way the body moves on the ground on this tick',
      'in radians as angle is',
      'atan2(dy, dx) on the state\'s ground',
      'not mirrored by facing',
      'Written by the scene from the same step of the body it reckons facing from; a reader reads it and never writes it',
      'It is the way of the MOVE, not of the aim: angle stays what it was before the word',
      'Absent: the body stands on this tick, and every other kind',
      'A move straight to the right is told as 0, so a painter asks whether the word is there, never whether it is nought',
      'A painter that does not read it lays the body as before the word',
    ]) expect(said, bound).toContain(bound);
  });

  it('the sentence of a dead body (the lead\'s sc192): its item says the word its living item said last, and none where that one said none', () => {
    const said = sentenceOver(LINE);
    for (const bound of [
      'On a dead body (an item with deadAt',
      'the lead\'s sc192 of Dec 10, 2026, 7:20 PM MT',
      'the word its living item said at the last tick the scene saw it alive; absent where that item said none',
      'the way the body moved on its last step alive, and none where it stood',
      'Written by the scene from the sha of that order on; before it a dead body\'s item says none',
    ]) expect(said, bound).toContain(bound);
  });
});
