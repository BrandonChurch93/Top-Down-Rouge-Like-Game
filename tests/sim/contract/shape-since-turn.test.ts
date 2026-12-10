// HOW FAR A SHAPE IN FLIGHT HAS FLOWN SINCE ITS TURN (the lead's yes of Dec 6, 2026, 5:41 PM MT, "YES from
// me if it is one optional word"; the effects painter's ask through the scene builder, his mail of 5:36 PM
// MT as the scene builder hands it on at 5:46 PM MT: "how far (L) the stone has flown since its way last
// turned (since its first tick where it never turned)", so that the trace behind a Rune Stone does not lie
// on the line of the new way for the ticks after a corner).
// `WeaponShape.sinceTurn`, optional, a length in L, on a shape that says `flight` alone. Additive: a shape
// that says none reads as before the word.
// Held here: the key's form, the guard sinceTurnStrays, the key's place in the hash, the sentence over
// WeaponShape with the plan's line, and that the bed asks the guard of every ride. Which shapes carry it is
// the weapons' own; the scene's reading is the scene's.
// No number of the game is typed: the one length is a setting of the plan, the id is a count of this file.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import * as contract from '../../../src/sim/contract/index';
import { hashState, makeFixture } from '../../../src/sim/contract/index';
import type { State, WeaponShape } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const R = settingNumber('mark_paint_outset_L');
/** The id of the one shape of this file, a count of this file; and no length at all: the word on the tick of a turn. */
const ONE = 1;
const NOUGHT = 0;

/** A shape with the key, as the contract is to say it: the key is read by name so that this file runs where it is not yet. */
type Flown = WeaponShape & { sinceTurn?: number };
/** The guard this file is about, taken by name for the same reason. */
const sinceTurnStrays = (contract as unknown as { sinceTurnStrays: (shapes: readonly WeaponShape[]) => string[] }).sinceTurnStrays;

/** The sentence over WeaponShape in the contract, as one run of words: the comment's stars and line ends taken out. */
function sentenceOfWeaponShape(): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/sim/contract/types.ts'), 'utf8');
  const at = text.indexOf('export interface WeaponShape {');
  expect(at, 'WeaponShape in src/sim/contract/types.ts').toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** A round shape of the carried weapon at the rider's place, live for one step from the state's tick: in flight where asked. */
function shapeOf(state: State, flight: boolean): Flown {
  const at = state.rider.pos;
  return {
    id: ONE, slot: state.build.weapons.length - ONE, weapon: state.meta.start.loadout.starter, form: 'base',
    from: state.clock.tick, until: state.clock.tick, phase: 'live', shape: { kind: 'circle', x: at.x, y: at.y, r: R },
    ...(flight ? { flight: true as const } : {}),
  };
}

describe('WeaponShape.sinceTurn: how far a shape in flight has flown since its turn', () => {
  it('the key is a may and a number (held by tsc)', () => {
    const optional: undefined extends WeaponShape['sinceTurn'] ? true : false = true;
    const length: [NonNullable<WeaponShape['sinceTurn']>] extends [number] ? true : false = true;
    expect([optional, length]).toEqual([true, true]);
  });

  it('a shape that is not in flight and says none is what it was: the guard finds nothing, and nothing in an empty list', () => {
    const { state } = makeFixture({});
    const standing = shapeOf(state, false);
    expect('sinceTurn' in standing).toBe(false);
    expect(sinceTurnStrays([standing, { ...shapeOf(state, false), id: standing.id + ONE }])).toEqual([]);
    expect(sinceTurnStrays([])).toEqual([]);
  });

  it('the guard: a circle in flight that says none is a fault that names the shape and the word it owes', () => {
    const { state } = makeFixture({});
    const stone = shapeOf(state, true);
    expect('sinceTurn' in stone).toBe(false);
    const told: Flown = { ...shapeOf(state, true), id: stone.id + ONE, sinceTurn: NOUGHT };
    const faults = sinceTurnStrays([told, stone]);
    expect(faults.length).toBe(ONE);
    expect(faults[0]).toContain(`shape ${stone.id} (${stone.weapon})`);
    expect(faults[0]).toContain('circle in flight');
    expect(faults[0]).toContain('owes the word');
  });

  it('the guard: a capsule in flight that says the word is a fault; a sector in flight is asked for the form alone', () => {
    const { state } = makeFixture({});
    const at = state.rider.pos;
    const arrow: Flown = { ...shapeOf(state, true), shape: { kind: 'capsule', x0: at.x, y0: at.y, x1: at.x + R, y1: at.y, r: R }, sinceTurn: R };
    const faults = sinceTurnStrays([arrow]);
    expect(faults.length).toBe(ONE);
    expect(faults[0]).toContain(`shape ${arrow.id} (${arrow.weapon})`);
    expect(faults[0]).toContain('capsule in flight');
    expect(faults[0]).toContain('its two ends tell its way');
    // A sector's angles here are no figure of the game: the guard reads its kind alone.
    const fan: Flown = { ...shapeOf(state, true), id: arrow.id + ONE, shape: { kind: 'sector', x: at.x, y: at.y, rInner: NOUGHT, rOuter: R, dir: NOUGHT, halfAngle: R } };
    expect(sinceTurnStrays([fan])).toEqual([]);
    expect(sinceTurnStrays([{ ...fan, sinceTurn: R }])).toEqual([]);
  });

  it('on a shape in flight nought (the tick of its turn or its release) and a length in L both stand', () => {
    const { state } = makeFixture({});
    for (const way of [NOUGHT, R, R + R]) expect([way, sinceTurnStrays([{ ...shapeOf(state, true), sinceTurn: way }])]).toEqual([way, []]);
  });

  it('the guard: a word that is no length, or a length under nought, is a fault that names the shape and its weapon', () => {
    const { state } = makeFixture({});
    for (const wrong of [-R, Number.NaN, Number.POSITIVE_INFINITY, String(R), null, true] as const) {
      const stone = shapeOf(state, true);
      (stone as unknown as { sinceTurn: unknown }).sinceTurn = wrong;
      const faults = sinceTurnStrays([{ ...shapeOf(state, true), sinceTurn: NOUGHT } as Flown, stone].map((shape, i) => ({ ...shape, id: shape.id + i })));
      expect([String(wrong), faults.length]).toEqual([String(wrong), ONE]);
      expect(faults[0]).toContain(`shape ${stone.id + ONE} (${stone.weapon})`);
    }
  });

  it('the guard: the word on a shape that says no flight is a fault, a show among them', () => {
    const { state } = makeFixture({});
    const standing: Flown = { ...shapeOf(state, false), sinceTurn: R };
    const show: Flown = { ...shapeOf(state, false), id: standing.id + ONE, show: true, sinceTurn: R };
    const faults = sinceTurnStrays([standing, show]);
    expect(faults.length).toBe([standing, show].length);
    expect(faults[0]).toContain(`shape ${standing.id} (${standing.weapon})`);
    expect(faults[0]).toContain('flight');
    expect(faults[faults.length - ONE]).toContain(`shape ${show.id} (${show.weapon})`);
  });

  it('the hash: a shape with no word hashes as before the key; nought and a length each move it their own way', () => {
    const { state } = makeFixture({});
    const stone = shapeOf(state, true);
    state.shapes = [stone];
    const rest = hashState(state);
    const seen = new Set([rest]);
    for (const way of [NOUGHT, R]) {
      stone.sinceTurn = way;
      const hash = hashState(state);
      expect([way, seen.has(hash)]).toEqual([way, false]);
      seen.add(hash);
    }
    delete stone.sinceTurn;
    expect(hashState(state)).toBe(rest);
  });

  it('the sentence over WeaponShape says the key, its unit, its two ends, who writes it, and the plan\'s line of the turn', () => {
    const said = sentenceOfWeaponShape();
    expect(said).toMatch(/- sinceTurn:/);
    for (const words of ['in L', 'the place it last turned', 'its place on this tick', 'sinceTurnStrays', 'The weapons fill it; no rule reads it']) expect(said, words).toContain(words);
    const plan = fs.readFileSync(path.join(ROOT, 'game-plan/BALANCE-weapons.md'), 'utf8').split('\n');
    const words = 'then bounce off foes and off the edges of a fixed';
    const line = plan.findIndex((row) => row.includes(words)) + ONE;
    expect(line, words).toBeGreaterThan(NOUGHT);
    expect(said, words).toContain(words);
    expect(said, words).toContain(`BALANCE-weapons.md l.${line}`);
  });

  it('the sentence and the README say who owes the word: a circle in flight; a capsule in flight says none, its two ends tell its way', () => {
    const said = sentenceOfWeaponShape();
    for (const words of ['a shape in flight laid as a CIRCLE at its place owes the word on every tick it is listed', 'a shape in flight laid as a CAPSULE', 'says none: its two ends tell its way on the tick']) expect(said, words).toContain(words);
    const readme = fs.readFileSync(path.join(ROOT, 'src/sim/contract/README.md'), 'utf8');
    const from = readme.indexOf('### How far a shape in flight has flown since its turn');
    expect(from, 'the section of the word in the README').toBeGreaterThan(-ONE);
    const section = readme.slice(from, readme.indexOf('\n### ', from + ONE)).replace(/`/g, '');
    for (const words of ['WHO OWES THE WORD', 'laid as a circle at its place owes it on every tick it is listed', 'laid as a capsule', 'says none, since its two ends tell its way on the tick']) expect(section, words).toContain(words);
  });

  it('the guard lets a capsule in flight that says none, beside a circle in flight that says the word', () => {
    const { state } = makeFixture({});
    const stone: Flown = { ...shapeOf(state, true), sinceTurn: R };
    const at = state.rider.pos;
    const arrow: Flown = { ...shapeOf(state, true), id: stone.id + ONE, shape: { kind: 'capsule', x0: at.x, y0: at.y, x1: at.x + R, y1: at.y, r: R } };
    expect('sinceTurn' in arrow).toBe(false);
    expect(sinceTurnStrays([stone, arrow])).toEqual([]);
  });

  it('the bed asks sinceTurnStrays of the shapes of every ride', () => {
    const bed = fs.readFileSync(path.join(ROOT, 'tests/sim/integration/bed.ts'), 'utf8');
    expect(bed).toMatch(/sinceTurnStrays\(state\.shapes\)/);
  });
});
