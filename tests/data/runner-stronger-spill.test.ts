// What the stronger Runner's own card spills as it recovers, by land (views.runnerStrongerSpill,
// runnerStrongerSpill(land)): the names of the settings, never a number. The kit card says "spilling extra coins"
// (game-plan/ENEMIES-bosses.md, the stronger Runner's card, its Recovery); each land's Runner card says what:
// a setting of its own, or "the same spill" as a kit health spill. No value of the game is typed here.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { kitCard, runnerLand, runnerStrongerSpill, settings, views } from '../../src/data';
import type { KitCardCode } from '../../src/data';
import viewsProvenance from '../../src/data/provenance/views.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads the made data and a carried file names its own limit.
const READS_MADE_DATA_MS = 60_000;
const numberOf = (name: string) => (settings as unknown as Record<string, { kind: string; value: unknown } | undefined>)[name];
const prov = (viewsProvenance as unknown as { runnerStrongerSpill: { byLand: Record<string, { file: string; line: number; sentence: string } | undefined> } }).runnerStrongerSpill;

describe('what the stronger Runner\'s card spills as it recovers', () => {
  it('is given for every land that has a Runner, in their order', () => {
    expect(views.runnerStrongerSpill.order).toEqual(views.runnerLands.order);
    expect(views.runnerStrongerSpill.order.length).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);

  it('names settings that are numbers, of the Runner\'s own first part, and spills something', () => {
    for (const land of views.runnerStrongerSpill.order) {
      const s = runnerStrongerSpill(land), r = runnerLand(land);
      const names = Object.entries(s.settings);
      expect(names.length, land).toBeGreaterThan(0);
      let spilt = 0;
      for (const [word, name] of names) {
        expect(numberOf(name)?.kind, name).toBe('number');
        expect(name.startsWith(r.runner + '.') && name.endsWith('.' + word), name).toBe(true);
        spilt += numberOf(name)!.value as number;
      }
      expect(spilt, land).toBeGreaterThan(0);
      if (s.same) {
        // the same spill: what a kit health spill of that Runner spills
        expect(numberOf(s.settings.pouches!)!.value, land).toBe(r.spill.pouches);
        expect(numberOf(s.settings.coins!)!.value, land).toBe(r.spill.coins);
      } else {
        const [word, name] = names[0]! as ['pouches' | 'coins', string];
        expect(names.length, land).toBe(1);
        expect(r.events[s.event!]![word], name).toBe(numberOf(name)!.value);
      }
    }
  }, READS_MADE_DATA_MS);

  it('stands on the sentence of the plan\'s own line, and the card is a kit card of the bosses', () => {
    for (const land of views.runnerStrongerSpill.order) {
      const p = prov.byLand[land]!;
      const line = readFileSync(new URL(`../../${p.file}`, import.meta.url), 'utf8').split('\n')[p.line - 1]!;
      expect(line.includes(p.sentence), `${p.file}:${p.line}`).toBe(true);
      for (const name of Object.values(runnerStrongerSpill(land).settings)) if (!runnerStrongerSpill(land).same) expect(p.sentence.includes('`' + name + '`'), name).toBe(true);
    }
    const card = kitCard(views.runnerStrongerSpill.card as KitCardCode);
    expect(card.fields[views.runnerStrongerSpill.field], views.runnerStrongerSpill.card).toBeDefined();
  }, READS_MADE_DATA_MS);

  it('throws for a land the plan holds no Runner of', () => {
    expect(() => runnerStrongerSpill('no land')).toThrow();
  }, READS_MADE_DATA_MS);
});
