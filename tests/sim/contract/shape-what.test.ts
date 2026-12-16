// WHICH OF ITS SHAPES A WEAPON'S SHAPE IS (the lead's order ct31 of Dec 9, 2026, on the effects
// painter's finding Q7: "the Frostfire Maelstrom lays its ice ring and its fire ring as the same shape", so
// the painter cannot tell the two; "THE CURE: a word on a weapons shape for which of its shapes it is where a
// weapon lays two of one kind ... an optional string said by the weapon (the Maelstrom says ice and fire),
// absent on every other shape, read by no rule, carried by the scene as it is to the item").
// `WeaponShape.what`, optional, a word of the weapon's own. Additive: a shape that says none reads as before
// the word. The name on the picture's seam is the same, `what` on an item of kind shape (the lead's yes ct32,
// 2:39 PM MT, with the loan of src/contracts/world.ts for the one clause).
// Held here: the key's form, the guard shapeWhatStrays, the key's place in the hash, the sentence over
// WeaponShape with the plan's line, the clause of the seam's sentence, the painter's line in
// kit/REQUESTS.md word for word, and that the bed asks the guard of every ride. Which weapon says which
// word is the weapons' own; the carrying is the scene's.
// ONE NAME MORE (the weapons' builder's ask of Dec 9, 2026, 5:17 PM MT, with the lead's yes wb28 of 3:52 PM MT
// to him, as he told it): the Stormward Snares say `bolt` on a bolt's circle, which the scene would else
// draw as a snare's. The sentence and the README name it; that the weapon says it is held by the weapons'
// own tests/sim/weapons/shape_what.test.ts, which comes with his sha and is not under this head.
// A FOURTH WORD (the weapons' builder's mail of Dec 9, 2026, 9:03 PM MT, by the lead's fx26 and fx29 to him, as
// he told it): the Wild Hunt says `mark` on the circle of a mark on a marked body, a picture that hits nothing.
// The sentence and the README name it; that the weapon says it is held by the weapons' own
// tests/sim/weapons/the_wild_hunt_mark.test.ts, which comes with his 14e03ea5 and is not under this head.
// No number of the game is typed: the one length is a setting of the plan, the id is a count of this file.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import * as contract from '../../../src/sim/contract/index';
import { hashState, makeFixture } from '../../../src/sim/contract/index';
import type { State, WeaponShape } from '../../../src/sim/contract/index';
import type { WorldItem } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const R = settingNumber('mark_paint_outset_L');
/** The id of the first shape of this file, and the step to the next: counts of this file. */
const ONE = 1;
const NONE = 0;
/** The two words the order names for the Frostfire Maelstrom, as its weapon is to say them. */
const WORDS = ['ice', 'fire'] as const;
/** The word the Stormward Snares say on a bolt's circle (the lead's yes wb28 of Dec 9, 2026, 3:52 PM MT to the weapons' builder, as he told it at 5:17 PM MT). */
const BOLT = 'bolt';
/** The word the Wild Hunt says on the circle of a mark on a marked body (the weapons' builder's mail of Dec 9, 2026, 9:03 PM MT, his 14e03ea5; by the lead's fx26 and fx29 to him, as he told it). */
const MARK = 'mark';
/** The painter's line for kit/REQUESTS.md, word for word from his mail of Dec 9, 2026, 2:34 PM MT. */
const PAINTERS_LINE = 'Q7 asks: a word on a weapon\'s shape for which of its shapes it is where a weapon lays two of one kind (WeaponShape.what?: string, said by the weapon: the Frostfire Maelstrom says `ice` and `fire`; absent on every other shape; no rule reads it), carried by the scene as it is to the item\'s `what` on kind shape.';

/** A shape with the key, as the contract is to say it: the key is read by name so that this file runs where it is not yet. */
type Worded = WeaponShape & { what?: string };
/** The guard this file is about, taken by name for the same reason. */
const shapeWhatStrays = (shapes: readonly WeaponShape[]): string[] => {
  const guard = (contract as unknown as { shapeWhatStrays?: (shapes: readonly WeaponShape[]) => string[] }).shapeWhatStrays;
  expect(typeof guard, 'shapeWhatStrays of src/sim/contract/shapes.ts').toBe('function');
  return guard!(shapes);
};

/** The comment over a line of a file, as one run of words: the comment's stars, its ticks and its line ends taken out. */
function sentenceOver(file: string, line: string): string {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const at = text.indexOf(line);
  expect(at, `the line "${line}" in ${file}`).toBeGreaterThan(-ONE);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** A ring of the carried weapon about the rider's place, live for one step from the state's tick. */
function ringOf(state: State, id: number): Worded {
  const at = state.rider.pos;
  return {
    id, slot: state.build.weapons.length - ONE, weapon: state.meta.start.loadout.starter, form: 'base',
    from: state.clock.tick, until: state.clock.tick, phase: 'live', shape: { kind: 'ring', x: at.x, y: at.y, rInner: R, rOuter: R + R },
  };
}

describe('WeaponShape.what: which of its shapes a weapon\'s shape is', () => {
  it('the key is a may and a string (held by tsc), and the seam\'s key of the same name is one too', () => {
    const optional: undefined extends WeaponShape['what'] ? true : false = true;
    const word: [NonNullable<WeaponShape['what']>] extends [string] ? true : false = true;
    const anyWord: [string] extends [NonNullable<WeaponShape['what']>] ? true : false = true;
    const seam: [NonNullable<WeaponShape['what']>] extends [NonNullable<WorldItem['what']>] ? true : false = true;
    expect([optional, word, anyWord, seam]).toEqual([true, true, true, true]);
  });

  it('a shape that says none is what it was: the guard finds nothing, and nothing in an empty list', () => {
    const { state } = makeFixture({});
    const plain = ringOf(state, ONE);
    expect('what' in plain).toBe(false);
    expect(shapeWhatStrays([plain, ringOf(state, ONE + ONE)])).toEqual([]);
    expect(shapeWhatStrays([])).toEqual([]);
  });

  it('two rings of one weapon on one tick, each with its word, break nothing; a word beside a shape that says none breaks nothing', () => {
    const { state } = makeFixture({});
    const rings = WORDS.map((what, i): Worded => ({ ...ringOf(state, ONE + i), what }));
    expect(shapeWhatStrays(rings)).toEqual([]);
    expect(shapeWhatStrays([...rings, ringOf(state, ONE + rings.length)])).toEqual([]);
    expect(rings.map((ring) => ring.what)).toEqual([...WORDS]);
  });

  it('the guard: a word that is no string, or a string of no letter, is a fault that names the shape and its weapon', () => {
    const { state } = makeFixture({});
    for (const wrong of ['', NONE, R, null, true, [WORDS[NONE]]] as const) {
      const ring = ringOf(state, ONE + ONE);
      (ring as unknown as { what: unknown }).what = wrong;
      const faults = shapeWhatStrays([{ ...ringOf(state, ONE), what: WORDS[NONE] }, ring]);
      expect([JSON.stringify(wrong), faults.length]).toEqual([JSON.stringify(wrong), ONE]);
      expect(faults[NONE]).toContain(`shape ${ring.id} (${ring.weapon})`);
      expect(faults[NONE]).toContain('a word of one letter or more');
    }
  });

  it('the guard: the key held with nothing in it is a fault: a shape that says no word holds no key', () => {
    const { state } = makeFixture({});
    const ring = ringOf(state, ONE);
    (ring as unknown as { what: unknown }).what = undefined;
    expect('what' in ring).toBe(true);
    const faults = shapeWhatStrays([ring]);
    expect(faults.length).toBe(ONE);
    expect(faults[NONE]).toContain(`shape ${ring.id} (${ring.weapon})`);
  });

  it('the hash: a shape with no word hashes as before the key; each word moves it its own way', () => {
    const { state } = makeFixture({});
    const ring = ringOf(state, ONE);
    state.shapes = [ring];
    const rest = hashState(state);
    const seen = new Set([rest]);
    for (const what of WORDS) {
      ring.what = what;
      const hash = hashState(state);
      expect([what, seen.has(hash)]).toEqual([what, false]);
      seen.add(hash);
    }
    delete ring.what;
    expect(hashState(state)).toBe(rest);
  });

  it('the sentence over WeaponShape says the key, who says it, the two words of the Maelstrom, that no rule reads it, and the plan\'s line of the two rings', () => {
    const said = sentenceOver('src/sim/contract/types.ts', 'export interface WeaponShape {');
    expect(said).toMatch(/- what \(/);
    for (const words of [
      'which of its shapes a shape is, where a weapon lays two of one kind',
      'The Frostfire Maelstrom says ice and fire',
      'Absent on every other shape',
      'The weapons fill it; no rule reads it',
      'the scene carries it as it is to the item\'s what on kind shape',
      'shapeWhatStrays',
    ]) expect(said, words).toContain(words);
    const plan = fs.readFileSync(path.join(ROOT, 'game-plan/BALANCE-weapons.md'), 'utf8').split('\n');
    const words = 'Each cooldown sends an ice ring, then a fire ring';
    const lines = plan.map((row, i) => (row.includes(words) ? i + ONE : NONE)).filter((line) => line > NONE);
    expect(lines.length, words).toBe(ONE);
    expect(said, words).toContain(words);
    expect(said, words).toContain(`BALANCE-weapons.md l.${lines[NONE]}`);
  });

  it('the sentence over WeaponShape says the Stormward Snares\' word on a bolt\'s circle and none on a snare\'s, with the plan\'s line of the bolt', () => {
    const said = sentenceOver('src/sim/contract/types.ts', 'export interface WeaponShape {');
    for (const words of [`the Stormward Snares say ${BOLT} on a bolt's circle and nothing on a snare's`, 'Absent on every other shape']) expect(said, words).toContain(words);
    const plan = fs.readFileSync(path.join(ROOT, 'game-plan/BALANCE-weapons.md'), 'utf8').split('\n');
    const words = 'Each snap calls a bolt on the snared spot';
    const lines = plan.map((row, i) => (row.includes(words) ? i + ONE : NONE)).filter((line) => line > NONE);
    expect(lines.length, words).toBe(ONE);
    expect(said, words).toContain(words);
    expect(said, words).toContain(`BALANCE-weapons.md l.${lines[NONE]}`);
  });

  it('the sentence over WeaponShape says the Wild Hunt\'s word on the circle of a mark, a picture that hits nothing, with the plan\'s line of the mark', () => {
    const said = sentenceOver('src/sim/contract/types.ts', 'export interface WeaponShape {');
    for (const words of [`the Wild Hunt says ${MARK} on the circle of a mark on a marked body and nothing on a diving falcon's or an arrow's`, 'the circle is a picture and hits nothing', 'Absent on every other shape']) expect(said, words).toContain(words);
    const plan = fs.readFileSync(path.join(ROOT, 'game-plan/BALANCE-weapons.md'), 'utf8').split('\n');
    const words = 'A falcon dive marks its target';
    const lines = plan.map((row, i) => (row.includes(words) ? i + ONE : NONE)).filter((line) => line > NONE);
    expect(lines.length, words).toBe(ONE);
    expect(said, words).toContain(words);
    expect(said, words).toContain(`BALANCE-weapons.md l.${lines[NONE]}`);
    const order = [`the Stormward Snares say ${BOLT}`, `the Wild Hunt says ${MARK}`, 'Absent on every other shape'].map((bound) => said.indexOf(bound));
    expect(order).toEqual([...order].sort((p, q) => p - q));
  });

  it('the README names the Wild Hunt\'s word beside the others, and the weapon\'s file that says it', () => {
    const readme = fs.readFileSync(path.join(ROOT, 'src/sim/contract/README.md'), 'utf8');
    const from = readme.indexOf('### Which of its shapes a weapon\'s shape is: `WeaponShape.what`');
    expect(from, 'the section of the word in the README').toBeGreaterThan(-ONE);
    const next = readme.indexOf('\n### ', from + ONE);
    const section = readme.slice(from, next < NONE ? undefined : next).replace(/`/g, '');
    for (const words of [`the Wild Hunt says ${MARK} on the circle of a mark on a marked body`, 'src/sim/weapons/the_wild_hunt.ts']) expect(section, words).toContain(words);
  });

  it('the README names the Snares\' word beside the Maelstrom\'s two, and the weapon\'s file that says it', () => {
    const readme = fs.readFileSync(path.join(ROOT, 'src/sim/contract/README.md'), 'utf8');
    const from = readme.indexOf('### Which of its shapes a weapon\'s shape is: `WeaponShape.what`');
    expect(from, 'the section of the word in the README').toBeGreaterThan(-ONE);
    const next = readme.indexOf('\n### ', from + ONE);
    const section = readme.slice(from, next < NONE ? undefined : next).replace(/`/g, '');
    for (const words of [`the Stormward Snares say ${BOLT} on a bolt's circle and nothing on a snare's`, 'src/sim/weapons/stormward_snares.ts']) expect(section, words).toContain(words);
  });

  it('the README says the word, its guard and what moves', () => {
    const readme = fs.readFileSync(path.join(ROOT, 'src/sim/contract/README.md'), 'utf8');
    const from = readme.indexOf('### Which of its shapes a weapon\'s shape is: `WeaponShape.what`');
    expect(from, 'the section of the word in the README').toBeGreaterThan(-ONE);
    const next = readme.indexOf('\n### ', from + ONE);
    const section = readme.slice(from, next < NONE ? undefined : next).replace(/`/g, '');
    for (const words of ['shapeWhatStrays', 'no rule reads it', 'WHAT MOVES', 'src/data/MANIFEST.json does not move']) expect(section, words).toContain(words);
  });

  it('the seam\'s sentence of the item\'s what says the weapon\'s word on kind shape beside the barrier\'s, and keeps its words of the barrier', () => {
    const said = sentenceOver('src/contracts/world.ts', '  readonly what?: string | undefined;');
    const at = said.lastIndexOf('what: the rules\' word of what the barrier is');
    expect(at, 'the sentence of what in src/contracts/world.ts').toBeGreaterThan(-ONE);
    const sentence = said.slice(at);
    for (const words of [
      'Barrier.what, a word of BARRIER_WHATS',
      'on kind shape',
      'WeaponShape.what',
      'which of its shapes it is',
      'absent where none was said, and on every other thing',
    ]) expect(sentence, words).toContain(words);
  });

  it('kit/REQUESTS.md holds the painter\'s line word for word, once, in a row of its table', () => {
    const rows = fs.readFileSync(path.join(ROOT, 'kit/REQUESTS.md'), 'utf8').split('\n').filter((row) => row.includes(PAINTERS_LINE));
    expect(rows.length).toBe(ONE);
    expect(rows[NONE]).toMatch(/^\| R\d+ \| /);
  });

  it('the bed asks shapeWhatStrays of the shapes of every ride', () => {
    const bed = fs.readFileSync(path.join(ROOT, 'tests/sim/integration/bed.ts'), 'utf8');
    expect(bed).toMatch(/shapeWhatStrays\(state\.shapes\)/);
  });
});
