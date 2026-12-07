// THE FIGURES OF A ROW (the lead's yes of Dec 6, 2026, 3:19 PM MT to the scene builder's muster row: "for
// each guard that shows, the data id of its look and its place; the pen the contract builder, after the side
// and the two numbers of the bolt, the writing J2b; you three settle the name"; the scene builder's proposal
// of 3:24 PM MT by his clock; my word of 3:22 PM MT, `body` for his `look`; the second boss roles' builder's
// yes of 3:23 PM MT, with his pick that the list is written on the tell too).
// `Hazard.figures`, optional, a list of `HazardFigure { body, x, y }`: on a hazard that lays a row of figures
// alone (today W4 Muster Line), the figures that SHOW on this tick, from the aisle outward. Additive: a
// hazard that says none is what it was, and no reader of the rules reads the key.
// Held here: the key's form (by tsc too), its guard figureStrays, its place in the hash, the sentence over
// the key with the plan's lines, and that the bed asks the guard of every ride. What the maker writes and
// what the scene lays are held by their own tests.
// No number of the game is typed: the sizes and the time are settings of the plan.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import * as contract from '../../../src/sim/contract/index';
import { addHazard, hashState, makeFixture, shapeBox } from '../../../src/sim/contract/index';
import type { Fixture, Hazard, HazardFigure } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const BODY = settingNumber('rider_body_radius_L');
const A_WHILE_S = settingNumber('victory_settle_s');
const ROOT = path.resolve(__dirname, '../../..');
/** The figures of this file's row, a count of this file: three abreast. */
const ROW = ['near', 'middle', 'far'] as const;
/** A body's word as the contract's stubs spawn one: no body of the catalogue, a word all the same. */
const A_BODY = 'none';

/** A hazard with the key, as the contract is to say it: the key is read by name so that this file runs where it is not yet. */
type Figure = { body: string; x: number; y: number };
type Row = Hazard & { figures?: Figure[] };
/** The guard this file is about, taken by name for the same reason. */
const figureStrays = (contract as unknown as { figureStrays: (hazards: readonly Hazard[]) => string[] }).figureStrays;

/** A mark on the ground from the rider's place, in its tell, with no figure. */
function band(f: Fixture): Row {
  const at = f.state.rider.pos;
  return addHazard(f.state, {
    ownerId: -1, owner: 'boss', attack: 'muster', class: 'Hit', phase: 'tell',
    shape: shapeBox(at.x, at.y, at.x + BODY, at.y, BODY), liveAt: f.state.clock.tick + f.ctx.ticks(A_WHILE_S), endAt: f.state.clock.tick + f.ctx.ticks(A_WHILE_S) + f.ctx.ticks(A_WHILE_S),
    once: false, own: {},
  });
}

/** This file's row: its figures abreast from the rider's place outward, a body's breadth apart. */
function rowOf(f: Fixture): Figure[] {
  const at = f.state.rider.pos;
  return ROW.map((_, i) => ({ body: A_BODY, x: at.x, y: at.y + (BODY + BODY) * i }));
}

/** The sentence over `figures` in the contract's Hazard, as one run of words: the comment's stars and line ends taken out. */
function sentenceOfFigures(): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/sim/contract/types.ts'), 'utf8');
  const at = text.indexOf('  figures?: HazardFigure[];');
  expect(at, 'the line of figures in src/sim/contract/types.ts').toBeGreaterThan(-1);
  return text.slice(text.lastIndexOf('/**', at), at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('Hazard.figures: the figures a row shows', () => {
  it('the key is a may: a hazard that says none is what it was, and the guard finds nothing on it', () => {
    const f = makeFixture({});
    const plain = band(f);
    expect('figures' in plain).toBe(false);
    expect(figureStrays(f.state.hazards)).toEqual([]);
    expect(figureStrays([])).toEqual([]);
  });

  it('a figure is a body\'s word and a place, three keys and no more (held by tsc): a row of them strays by nothing, and neither does an empty list', () => {
    const keys: Record<keyof HazardFigure, true> = { body: true, x: true, y: true };
    const word: HazardFigure['body'] extends string ? true : false = true;
    const places: [HazardFigure['x'], HazardFigure['y']] extends [number, number] ? true : false = true;
    const optional: undefined extends Hazard['figures'] ? true : false = true;
    expect([Object.keys(keys).length, word, places, optional]).toEqual([Object.keys(rowOf(makeFixture({}))[0]!).length, true, true, true]);
    const f = makeFixture({});
    const row: Hazard = band(f);
    const figures: HazardFigure[] = rowOf(f);
    row.figures = figures;
    expect(row.figures).toHaveLength(ROW.length);
    expect(figureStrays(f.state.hazards)).toEqual([]);
    // No figure shows on this tick (every one beyond the round wall): the list is empty and stands.
    row.figures = [];
    expect(figureStrays(f.state.hazards)).toEqual([]);
  });

  it('the guard names the hazard and the figure: a body that is no word, a place that is no number, a figure that is none, a list that is none', () => {
    const wrongs: [string, (row: Row) => void][] = [
      ['an empty word', (row) => { row.figures![ROW.indexOf('middle')]!.body = ''; }],
      ['a number for a word', (row) => { row.figures![ROW.indexOf('middle')]!.body = BODY as unknown as string; }],
      ['an x that is no number', (row) => { row.figures![ROW.indexOf('far')]!.x = Number.NaN; }],
      ['a y without end', (row) => { row.figures![ROW.indexOf('far')]!.y = Number.POSITIVE_INFINITY; }],
      ['a place left out', (row) => { delete (row.figures![ROW.indexOf('near')] as Partial<Figure>).y; }],
      ['no figure', (row) => { row.figures![ROW.indexOf('near')] = null as unknown as Figure; }],
      ['no list', (row) => { row.figures = A_BODY as unknown as Figure[]; }],
    ];
    for (const [what, spoil] of wrongs) {
      const f = makeFixture({});
      band(f);
      const row = band(f);
      row.figures = rowOf(f);
      expect(figureStrays(f.state.hazards), what).toEqual([]);
      spoil(row);
      const faults = figureStrays(f.state.hazards);
      expect(faults.length, what).toBeGreaterThan(0);
      for (const fault of faults) expect(fault, what).toContain(`hazard ${row.id}`);
    }
  });

  it('the hash: a hazard with no figures hashes as before the key; a list given moves it, and so do a figure\'s body, its place and its turn in the list', () => {
    const f = makeFixture({});
    const row = band(f);
    const rest = hashState(f.state);
    const seen = new Set([rest]);
    const moved = (what: string): void => {
      const hash = hashState(f.state);
      expect([what, seen.has(hash)]).toEqual([what, false]);
      seen.add(hash);
    };
    row.figures = rowOf(f);
    moved('a list given');
    row.figures[0]!.body = `${A_BODY}.${A_BODY}`;
    moved('a body');
    row.figures[0]!.x += BODY;
    moved('a place');
    row.figures.reverse();
    moved('the order');
    delete row.figures;
    expect(hashState(f.state)).toBe(rest);
  });

  it('the sentence over the key says the plan\'s lines by their numbers and in their words', () => {
    const said = sentenceOfFigures();
    const plan = fs.readFileSync(path.join(ROOT, 'game-plan/ENEMIES-bosses.md'), 'utf8').split('\n');
    for (const words of [
      'Six spectral guards form side by side in one straight row along the wall behind the Warlord',
      'where the round wall cuts the row short, those beyond the wall do not show',
      'They are a formation effect, not helpers',
      'the spectral guards are the guards\' own walk poses with a pale wash',
    ]) {
      const line = plan.findIndex((row) => row.includes(words)) + 1;
      expect(line, words).toBeGreaterThan(0);
      expect(said, words).toContain(words);
      expect(said, words).toContain(`l.${line}`);
    }
    expect(said).toContain('game-plan/ENEMIES-bosses.md');
  });

  it('the sentence says what the list holds, when, who reads it, and what absent and empty mean', () => {
    const said = sentenceOfFigures();
    for (const bound of [
      'On a hazard that lays a row of figures alone',
      'today W4 Muster Line, each side\'s hazard its own guards',
      'the figures that SHOW on this tick, in their order along the row from the aisle outward',
      'body, the catalogue\'s id of the enemy whose walk the figure wears',
      'as Enemy.body, never a shown name',
      'x, y, its ground point in the world, in L',
      'Given from the tick the tell begins to the hazard\'s end',
      'A figure says no way',
      'Absent on every other hazard: a reader then draws the band alone',
      'No reader of the rules reads it',
      'no body, no helper and no count toward a cap',
      'Hashed where given',
      'in the order it stands',
      'figureStrays',
      'an empty list is let stand',
    ]) expect(said, bound).toContain(bound);
  });

  it('the bed asks figureStrays of the hazards of every ride', () => {
    const bed = fs.readFileSync(path.join(ROOT, 'tests/sim/integration/bed.ts'), 'utf8');
    expect(bed).toMatch(/figureStrays\(state\.hazards\)/);
  });
});
