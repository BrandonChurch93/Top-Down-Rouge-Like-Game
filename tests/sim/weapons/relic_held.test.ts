// A RELIC HELD (the mapper's row O1625; the lead's ruling of Dec 5, 2026, 11:46 AM MT, as the mapper mailed
// it: the number typed where readyIn asks a relic's rank "is what holding a relic means, not a setting
// anyone may tune"; the weapons' builder "quotes the plan's line of an evolution on it or writes the word
// through a named function").
// The plan's lines: game-plan/GAME-PLAN-systems.md l.138, "A rank 5 weapon with its relic owned can evolve
// at a chest"; game-plan/BALANCE-build.md l.7, "Rank 1 gives its listed bonus immediately and opens the
// matching evolution ... A rank not owned gives zero."
// The word is one named function, `relicHeld` of src/sim/weapons/stats.ts: a relic is held from the first
// rank of its own row of the data. Every id and every rank here is read from the data.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { catalogue, relics, settingNumber, settings } from '../../../src/data/index';
import type { Setting } from '../../../src/data/index';
import { makeFixture } from '../../../src/sim/contract/index';
import type { Build } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { factsOf, readyIn } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { relicHeld } from '../../../src/sim/weapons/stats';
import { BED_VIEW } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

const cap = settingNumber('rank_cap');
const pool = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined && factsOf(id) !== undefined);

/** The ranks a relic's row of the data has a column for, as the row names them ("Rank <n>"). */
function ranksOf(relic: string): number[] {
  const row = (settings as Record<string, Setting | undefined>)[relic];
  if (!row || row.kind !== 'columns') throw new Error(`The data holds no relic row ${relic}`);
  return Object.keys(row.value as Record<string, unknown>).map((name) => Number(/^Rank (\d+)$/.exec(name)?.[1])).filter((n) => Number.isFinite(n));
}
/**
 * The nearest rank BELOW a row's first: its first rank less the step between its first two columns (the
 * row's own step: no figure of the test's).
 */
function below(ranks: number[]): number {
  const [first, second] = [...ranks].sort((a, b) => a - b);
  return first! - (second! - first!);
}

/** A build that carries one weapon at the cap and, where a rank is given, its relic at that rank. */
function build(weapon: string, relicRank: number | undefined): Build {
  const fx = makeFixture({ start: { fieldZoomStart: BED_VIEW }, modules: { weapons } });
  const since = fx.state.clock.tick;
  fx.state.build.weapons = [{ item: weapon, rank: cap, form: 'base', since, own: {} }];
  fx.state.build.relics = relicRank === undefined ? [] : [{ item: factsOf(weapon)!.relic, rank: relicRank, form: 'base', since, own: {} }];
  return fx.state.build;
}

describe('relicHeld: a relic is held from the first rank of its row of the data', () => {
  it('the data holds relics, and each row holds ranks', () => {
    expect(relics.order.length).toBeGreaterThan(0);
    for (const id of relics.order) expect(ranksOf(id).length, id).toBeGreaterThan(0);
  });
  for (const id of relics.order) {
    it(`${id}: held at every rank of its row`, () => {
      for (const rank of ranksOf(id)) expect(relicHeld({ item: id, rank }), `rank ${rank}`).toBe(true);
    });
    it(`${id}: not held at the rank below its row's first ("A rank not owned gives zero")`, () => {
      expect(relicHeld({ item: id, rank: below(ranksOf(id)) })).toBe(false);
    });
  }
  it('an item with no relic row in the data is a fault said aloud, not a relic quietly not held', () => {
    expect(() => relicHeld({ item: pool[0]!, rank: cap })).toThrow(pool[0]!);
  });
});

describe('readyIn asks the same word (GAME-PLAN-systems.md l.138: "A rank 5 weapon with its relic owned can evolve at a chest")', () => {
  it('the pool holds weapons that evolve', () => {
    expect(pool.length).toBeGreaterThan(0);
  });
  for (const id of pool) {
    const facts = factsOf(id)!;
    const evolution = { into: facts.evolvedId, kind: 'evolve', from: [id, facts.relic] };
    it(`${id}: ready with ${facts.relic} at every rank of its row (BALANCE-build.md l.7: the first rank opens the evolution)`, () => {
      for (const rank of ranksOf(facts.relic)) expect(readyIn(build(id, rank)), `rank ${rank}`).toContainEqual(evolution);
    });
    it(`${id}: not ready with no relic, nor with ${facts.relic} at the rank below its row's first`, () => {
      expect(readyIn(build(id, undefined))).not.toContainEqual(evolution);
      expect(readyIn(build(id, below(ranksOf(facts.relic))))).not.toContainEqual(evolution);
    });
  }
});

describe('no file of the weapons asks a rank against a typed number', () => {
  for (const file of ['src/sim/weapons/recipes.ts', 'src/sim/weapons/stats.ts']) {
    it(`${file}: no rank is set beside a figure`, () => {
      const code = readFileSync(file, 'utf8').split('\n').filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line));
      expect(code.length).toBeGreaterThan(0);
      expect(code.filter((line) => /rank\s*(>=|<=|<|>|===|!==)\s*\d/.test(line))).toEqual([]);
    });
  }
});
