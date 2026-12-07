// A WEAPON'S SHAPE SAYS WHEN IT IS A SHOW (T51; the lead's ruling of Dec 6, 2026, 2:10 AM MT on the scene
// builder's finding on his a2024e62: "a word on WeaponShape (src/sim/contract/types.ts) that tells a show
// from a standing thing; you pick its name and write it red first with its test; absent it reads as today
// (no sender breaks); the weapons builder fills it for his shapes; the scene builder reads it").
// Why: while the world stands (a hand, a pause, a chest) the scene runs a short show of the rules out on
// its own clock. A show of ONE step (`from` and `until` both the tick it was made: a burst, a thread, a
// beam's flash) cannot be told from a standing thing's first step by its ticks alone, so it hung through
// the stand. The word is `show`.
// TURNED (the lead's order of Dec 7, 2026, 2:23 AM MT, built by the scene builder, his SHOW 1: "a look of a
// shape stands by the WORLD's ticks while the world stands under a hand, a pause or a chest, and goes on
// from where it stood"; the lead's mail of 3:10 AM MT: the contract's places "say what is built, comments
// alone, no type and no rule moved"): the show the scene runs out is the one ON ITS LAST TICK when the world
// stops, and every show after a run's end; a show with life left stands with the world. A show of one step
// is on its last tick on the tick it is made, so the word tells what it told. The two sentences are held
// below as they are turned.
// Held here: the key and its sentence, the scene's one sentence in src/contracts/world.ts (lent by the lead
// at 2:34 AM MT for it), the guard the bed asks of every state of every ride (shapeShowStrays of shapes.ts),
// and what the word does to the hash. Which shapes carry it is the weapons'
// own; the scene's reading is the scene's.
// No number of the game is typed: the one length is a setting of the plan, the ids are counts of this file.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { hashState, makeFixture, shapeShowStrays } from '../../../src/sim/contract/index';
import type { State, WeaponShape } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const R = settingNumber('mark_paint_outset_L');
/** The id of the one shape of this file, and of a second beside it. */
const ONE = 1;
const OTHER = ONE + 1;

/** The sentence over WeaponShape in the contract, as one run of words: the comment's stars and line ends taken out. */
function sentenceOfWeaponShape(): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/sim/contract/types.ts'), 'utf8');
  const at = text.indexOf('export interface WeaponShape {');
  expect(at, 'WeaponShape in src/sim/contract/types.ts').toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** The sentence over the item's `shape` in the scene's contract, as one run of words. */
function sentenceOfItemShape(): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/contracts/world.ts'), 'utf8');
  const at = text.indexOf('  readonly shape?: string | undefined;');
  expect(at, 'the item\'s `shape` in src/contracts/world.ts').toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** A shape of the carried weapon made on the state's tick, of one step: a show where asked, a standing thing's first step where not. */
function shapeOf(state: State, show: boolean, id = ONE): WeaponShape {
  return {
    id, slot: 0, weapon: state.meta.start.loadout.starter, form: 'base',
    from: state.clock.tick, until: state.clock.tick, phase: 'live', shape: { kind: 'circle', x: 0, y: 0, r: R },
    ...(show ? { show: true as const } : {}),
  };
}

/** The same shape as the rules would list it one tick on, its last tick moved by `more` ticks. */
function later(shape: WeaponShape, more: number): WeaponShape {
  return { ...shape, until: shape.until + more };
}

describe('WeaponShape.show: a show, or a thing that stands', () => {
  it('the contract says so over WeaponShape: true on a show, absent on a thing that stands, never listed again with a later until, absent reads as before', () => {
    const words = sentenceOfWeaponShape();
    expect(words).toMatch(/- show \(T51/);
    expect(words).toMatch(/true on a shape that is a SHOW/);
    expect(words).toMatch(/absent on a thing that STANDS/);
    expect(words).toMatch(/never listed again with a later until/);
    expect(words).toMatch(/Absent on every shape reads as before the word/);
    expect(words).toMatch(/shapeShowStrays/);
    expect(words).toMatch(/hash\.ts, rule 9/);
  });

  it('the contract says why the word is over WeaponShape, as built since the order of Dec 7: the scene runs out a short show on its last tick, one with life left stands with the world', () => {
    const words = sentenceOfWeaponShape();
    expect(words).toMatch(/the scene runs a short show ON ITS LAST TICK out on its own clock/);
    expect(words).toMatch(/one with life left stands with the world and goes on from where it stood/);
    expect(words).not.toMatch(/the scene runs a short show out on its own clock/);
  });

  it('the scene\'s contract says what the scene gives of a show while the world stands: with life left as the rules say it; on its last tick, after a run\'s end and kept, its four ticks earlier by what the world stood; a standing thing as the rules say it', () => {
    const words = sentenceOfItemShape();
    expect(words).toMatch(/WHILE THE WORLD STANDS/);
    expect(words).toMatch(/a show of the rules WITH LIFE LEFT \(its until ahead of the world's tick\) stands with the world/);
    expect(words).toMatch(/goes on from where it stood/);
    expect(words).toMatch(/a show ON ITS LAST TICK when the world stops, every show after a run's end and every kept shape/);
    expect(words).toMatch(/SHOW_RUNS_OUT_WHEN/);
    expect(words).toMatch(/stateSince, until, endAt and keptUntil are then EARLIER than the rules' ticks/);
    expect(words).toMatch(/by the gate's ticks the world has stood since the show began to run/);
    expect(words).not.toMatch(/since the scene first saw the show/);
    expect(words).toMatch(/WeaponShape\.show/);
    expect(words).toMatch(/A thing that stands in the world .* is given as the rules say it/);
  });

  it('the key holds true or is absent (held by tsc), as flight does', () => {
    const one: [NonNullable<WeaponShape['show']>] extends [true] ? true : false = true;
    const back: [true] extends [NonNullable<WeaponShape['show']>] ? true : false = true;
    const optional: undefined extends WeaponShape['show'] ? true : false = true;
    expect([one, back, optional]).toEqual([true, true, true]);
  });

  it('shapeShowStrays: a show listed again with the same last tick, or gone from the list, does not stray; listed again with a later one it does', () => {
    const { state } = makeFixture({});
    const show = shapeOf(state, true);
    expect(shapeShowStrays([], [show])).toBe(false);
    expect(shapeShowStrays([show], [show])).toBe(false);
    expect(shapeShowStrays([show], [])).toBe(false);
    expect(shapeShowStrays([show], [later(show, ONE)])).toBe(true);
    // A thing that stands is listed again with a later last tick as the rules please; and a show beside it is read by its own id.
    const stands = shapeOf(state, false, OTHER);
    expect(shapeShowStrays([stands], [later(stands, ONE)])).toBe(false);
    expect(shapeShowStrays([show, stands], [later(stands, ONE), show])).toBe(false);
    expect(shapeShowStrays([show, stands], [later(stands, ONE), later(show, ONE)])).toBe(true);
  });

  it('shapeShowStrays: the word is the shape\'s for every tick it is listed: one that takes it up, or lays it down, strays', () => {
    const { state } = makeFixture({});
    const show = shapeOf(state, true);
    const stands = shapeOf(state, false);
    expect(shapeShowStrays([stands], [show])).toBe(true);
    expect(shapeShowStrays([show], [stands])).toBe(true);
  });

  it('shapeShowStrays: a show is no shot in flight, and a key that holds anything but true strays', () => {
    const { state } = makeFixture({});
    const show = shapeOf(state, true);
    expect(shapeShowStrays([], [{ ...show, flight: true }])).toBe(true);
    for (const bent of [false, undefined, null, ONE]) {
      expect([String(bent), shapeShowStrays([], [{ ...show, show: bent } as unknown as WeaponShape])]).toEqual([String(bent), true]);
    }
    // No shape says the word: nothing strays, as before the word.
    const stands = shapeOf(state, false);
    expect(shapeShowStrays([stands], [stands, { ...shapeOf(state, false, OTHER), flight: true }])).toBe(false);
  });

  it('the word is hashed with its shape (hash.ts, rule 9): a state whose shape says it hashes apart from one whose shape does not; a state with no shape does not move', () => {
    const empty = makeFixture({}).state;
    const none = hashState(empty);
    const a = makeFixture({}).state;
    const b = makeFixture({}).state;
    expect(hashState(a)).toBe(none);
    a.shapes = [shapeOf(a, false)];
    b.shapes = [shapeOf(b, true)];
    expect(hashState(a)).not.toBe(none);
    expect(hashState(b)).not.toBe(hashState(a));
  });
});
