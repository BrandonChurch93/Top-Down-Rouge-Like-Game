// THE BOSSES THAT SHARE ONE BAR (views.oneBarBosses).
//
// THE PLAN: game-plan/ENEMIES-bosses.md, under "What the HUD shows": "Twin bosses (the Twin Forge-Wardens)
// share one bar with a small divider showing each one's share." The HUD finds that boss today by a marked
// pick of its own (src/ui/hud-top.ts, twinCard: "the data holds no word for \"shares one bar\" on a card or a
// level's row ... To undo: read it from the data when a card or a row says it"). This is that word.
//
// WHAT IS ASKED:
//   1. the view's words stand on the plan's own line, and every name it gives stands in those words in the
//      round brackets;
//   2. every name is the name of one boss card of the data, with its land;
//   3. the reader says yes for those cards and no for every other card of the bosses.
// No number and no word of the game is typed here: all are read from the plan's file and the made data.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bossCards, sharesOneBar, views } from '../../src/data/index';
import provenance from '../../src/data/provenance/views.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data and
// one file of the plan from the disk.
const READS_MADE_DATA_MS = 60_000;

interface Prov { file: string; line: number; headingLine: number }
const prov = (provenance as unknown as { oneBarBosses: Prov }).oneBarBosses;
const view = views.oneBarBosses;

describe('the bosses that share one bar (views.oneBarBosses)', () => {
  it('stands on the plan\'s own line, under its heading, and gives the names the line writes in round brackets', () => {
    const plan = readFileSync(prov.file, 'utf8').split('\n');
    const line = plan[prov.line - 1]!;
    expect(line).toContain(view.words);
    expect(view.names.length).toBeGreaterThan(0);
    const inBrackets = /\(([^)]*)\)/.exec(view.words);
    expect(inBrackets).not.toBeNull();
    for (const name of view.names) expect(inBrackets![1], name).toContain(name);
    // nothing but the names and the small words between them stands in the brackets
    const left = view.names.reduce((rest, name) => rest.replace(name, ''), inBrackets![1]!);
    expect(left).toMatch(/^[a-z, ]*$/);
    // one line of the file alone holds the words
    expect(plan.filter((l) => l.includes(view.words)).length).toBe(1);
    expect(plan[prov.headingLine - 1]!.replace(/^#+ /, '')).toBe(view.heading);
    expect(prov.line).toBeGreaterThan(prov.headingLine);
    expect(plan.slice(prov.headingLine, prov.line - 1).some((l) => l.startsWith('#'))).toBe(false);
  }, READS_MADE_DATA_MS);

  it('names one boss card of the data for every name, with its land', () => {
    expect(view.cards.map((c) => c.name)).toEqual(view.names);
    for (const card of view.cards) {
      const ofLand = (bossCards[card.land] ?? []).filter((c) => c.name === card.name);
      expect(ofLand.length, `${card.land} ${card.name}`).toBe(1);
      const everywhere = Object.values(bossCards).flat().filter((c) => c.name === card.name);
      expect(everywhere.length, card.name).toBe(1);
    }
  }, READS_MADE_DATA_MS);

  it('the reader says yes for those cards and no for every other card of the bosses', () => {
    const all = Object.values(bossCards).flat().map((c) => c.name);
    expect(all.length).toBeGreaterThan(view.names.length);
    for (const name of all) expect(sharesOneBar(name), name).toBe(view.names.includes(name));
    expect(sharesOneBar(all.join(''))).toBe(false);
  }, READS_MADE_DATA_MS);
});
