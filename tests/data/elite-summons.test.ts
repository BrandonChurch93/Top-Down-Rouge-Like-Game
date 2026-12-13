// WHAT A SUMMONING CARD OF AN ELITE RAISES (views.eliteSummons).
//
// THE PLAN: game-plan/ENEMIES-elites.md, the Strike line of each summoning card: "... as the clamped batch (1 to
// 3 Gargoyle Hounds) bursts out ...", "... raises Fodder Gargoyle Hounds at Run speed ...", "... S3 Redcap feet
// settle (Fodder, Walk, 0.60 s `ChildGrace`, zero drops) ...". The elites once found the child's health class
// and gait by a marked pick of their own and bore the child's name in their code, "until" a view of the data
// named the words. This is that view, and the elites read it now (src/sim/enemies/elites/reads.ts,
// `eliteSummon`; cards.ts takes the child of a clamped batch from it).
//
// WHAT IS ASKED, each read here anew from the plan's own line:
//   1. every card whose Strike line says "the clamped batch (" has an entry and no other card has one;
//   2. the words in the brackets stand on the plan's line; they open with the two counts and then the child's
//      name; the child and the caster are bodies of the rosters, of one land;
//   3. the class is the one word of the line the settings hold a health for, the gait the one the line says
//      with "speed" after it, else its one word the settings hold a speed for;
//   4. the reader gives the entry, and null for a card that raises none.
// No number and no word of the game is typed here: all are read from the plan's file and the made data.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { eliteSummon, enemyCards, rosters, settings, views } from '../../src/data/index';
import provenance from '../../src/data/provenance/views.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data and
// one file of the plan from the disk.
const READS_MADE_DATA_MS = 60_000;

interface Prov { file: string; label: string; cards: Record<string, { line: number }> }
const prov = (provenance as unknown as { eliteSummons: Prov }).eliteSummons;
const view = views.eliteSummons;
const cards = view.cards as Record<string, { caster: string; land: string; child: string; batchFrom: number; batchTo: number; childClass: string | null; childGait: string | null; words: string }>;
const plan = readFileSync(prov.file, 'utf8').split('\n');
const lands = rosters as unknown as { code: string; bodies: { name: string }[] }[];
const landOf = (body: string): string[] => lands.filter((l) => l.bodies.some((b) => b.name === body)).map((l) => l.code);
const SAYS = 'the clamped batch (';
const capitals = (line: string): string[] => [...new Set(line.match(/[A-Z][a-z]+/g) ?? [])];
const held = (line: string, before: string): string[] => capitals(line).filter((w) => `${before}${w.toLowerCase()}` in settings);

describe('what a summoning card of an elite raises (views.eliteSummons)', () => {
  it('holds an entry for every card whose Strike line says the clamped batch, in the cards\' order, and for no other', () => {
    const want = enemyCards.filter((c) => (c.fields[prov.label]?.raw ?? '').includes(SAYS)).map((c) => c.heading);
    expect(want.length).toBeGreaterThan(0);
    expect(view.order).toEqual(want);
    expect(Object.keys(cards).sort()).toEqual([...want].sort());
  }, READS_MADE_DATA_MS);

  it('the words stand in the brackets of the plan\'s own line: the two counts, then the child, a body of the caster\'s land', () => {
    for (const heading of view.order) {
      const card = cards[heading]!, line = plan[prov.cards[heading]!.line - 1]!;
      expect(line.startsWith(`- **${prov.label}**`), heading).toBe(true);
      expect(line.split(SAYS).length, heading).toBe(2);
      expect(line, heading).toContain(`${SAYS}${card.words})`);
      const opens = `${card.batchFrom} to ${card.batchTo} ${card.child}`;
      expect(card.words.startsWith(opens), heading).toBe(true);
      expect(card.words.slice(opens.length), heading).toMatch(/^s?( [a-z ]+)?$/);
      expect(card.batchFrom, heading).toBeLessThanOrEqual(card.batchTo);
      expect(landOf(card.child), heading).toEqual([card.land]);
      expect(heading.endsWith(`, ${card.caster}`), heading).toBe(true);
      expect(landOf(card.caster), heading).toEqual([card.land]);
      // no longer name of a body of the rosters opens the words where the child's does
      const longer = lands.flatMap((l) => l.bodies.map((b) => b.name)).filter((n) => n !== card.child && n.startsWith(card.child) && card.words.includes(n));
      expect(longer, heading).toEqual([]);
    }
  }, READS_MADE_DATA_MS);

  it('the class is the line\'s one word of a health, the gait the one it says with speed after it, else its one word of a speed', () => {
    let two = 0;
    for (const heading of view.order) {
      const card = cards[heading]!, line = plan[prov.cards[heading]!.line - 1]!;
      const classes = held(line, 'hp_'), gaits = held(line, 'speed_'), said = gaits.filter((w) => line.includes(`${w} speed`));
      expect(classes.length, heading).toBeLessThanOrEqual(1);
      expect(card.childClass, heading).toBe(classes[0] ?? null);
      if (gaits.length > 1) two++;
      const one = said.length > 0 ? said : gaits;
      expect(one.length, heading).toBeLessThanOrEqual(1);
      expect(card.childGait, heading).toBe(one[0] ?? null);
    }
    // the rule of the word "speed" is a real one: a line names two gaits
    expect(two).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);

  it('the reader gives the entry of a card, and null for a card that raises none', () => {
    for (const c of enemyCards) expect(eliteSummon(c.heading), c.heading).toEqual(cards[c.heading] ?? null);
    expect(enemyCards.length).toBeGreaterThan(view.order.length);
    expect(eliteSummon(view.order.join(''))).toBeNull();
  }, READS_MADE_DATA_MS);
});
