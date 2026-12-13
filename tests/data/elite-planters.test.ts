// THE NAMED ELITES WHOSE CARD PLANTS A BREAKABLE PART (views.elitePlanters; `elitePartPlanters`).
//
// Asked of the scene's builder by the lead's word pb29 (Dec 10, 2026, 10:26 AM MT), his yes at 10:46 AM MT:
// src/scenes/level/kinds.ts l.838 types one elite's name (`PART_PLANTERS`, the row O2257 of the list of what
// is owed) because no view named the elites whose own card plants a part. The plan: game-plan/
// ENEMIES-elites.md l.541, the Tell of the card: "... anchors its ... Chime-Staff upright onto the marble floor
// ... as a stationary, targetable, non-solid breakable support prop (`Light` health class ...".
// WHAT IS ASKED, each read here anew from the made data and the plan's own line:
//   1. the view names at least one elite, and each is the caster of its card (the words after the last ", "
//      of the heading), a named elite of that file with a section of its own, of the land the view says;
//   2. the words of the part stand on the plan's line the provenance names;
//   3. no card of that file writes those words and has no entry: nothing is left unread.
// No name and no number of the game is typed here.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { elitePartPlanters, enemyCards, views } from '../../src/data/index';
import provenance from '../../src/data/provenance/views.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data and
// one file of the plan from the disk.
const READS_MADE_DATA_MS = 60_000;

interface Prov { file: string; where: string; counts: { elites: number }; elites: Record<string, { file: string; line: number; field: string }> }
const prov = (provenance as unknown as { elitePlanters: Prov }).elitePlanters;
const view = views.elitePlanters;
const elites = view.elites as Record<string, { name: string; land: string; file: string; card: string; part: string }>;
const planLine = (file: string, line: number): string => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').split('\n')[line - 1]!;
/** The heading of a named elite's own section, as the plan writes it: its name and its land. */
const SECTION = /^\d+\. (.+) \((LA\d+) Named Elite \d+\)$/;

describe('the named elites whose card plants a breakable part', () => {
  it('are each the caster of their card, a named elite of the land the view says, with the part\'s words on the plan\'s line', () => {
    const names = elitePartPlanters();
    expect(names.length).toBeGreaterThan(0);
    expect([...names]).toEqual([...view.order]);
    expect(names.length).toBe(prov.counts.elites);
    const sections = new Map(enemyCards.filter((c) => c.file === prov.file).map((c) => SECTION.exec(c.heading)).filter((m) => m !== null).map((m) => [m![1]!, m![2]!]));
    for (const name of names) {
      const e = elites[name]!, p = prov.elites[name]!;
      expect(e.name).toBe(name);
      expect(e.card.endsWith(`, ${name}`), e.card).toBe(true);
      expect(sections.get(name), name).toBe(e.land);
      expect(views.eliteAttacks.order as string[], e.card).toContain(e.card);
      expect(e.part.length).toBeGreaterThan(0);
      expect(planLine(p.file, p.line), `${p.file}:${p.line}`).toContain(e.part);
      expect(planLine(p.file, p.line).startsWith(`- **${p.field}**`), `${p.file}:${p.line}`).toBe(true);
    }
  }, READS_MADE_DATA_MS);

  it('leave no card unread: every card of the file that writes the words of a planted part has its elite in the view', () => {
    const words = new Set(view.order.map((n) => elites[n]!.part));
    const cards = enemyCards.filter((c) => c.file === prov.file && Object.values(c.fields).some((f) => [...words].some((w) => (f as { raw?: string }).raw?.includes(w))));
    expect(cards.map((c) => c.heading).sort()).toEqual(view.order.map((n) => elites[n]!.card).sort());
  }, READS_MADE_DATA_MS);
});
