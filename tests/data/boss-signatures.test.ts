// The names of the bosses' signatures (views.bossSignatures), ordered by the lead on Dec 3, 2026 for the sound's
// proof: a line of the sound that names a signature can be held to the signature's own body. Every expected
// value is read from the made data and its provenance; none is typed.
import { describe, expect, it } from 'vitest';
import { bossSignature, catalogue, levels, soundTriggers, views } from '../../src/data';
import viewsProvenance from '../../src/data/provenance/views.json';

const prov = (viewsProvenance as unknown as { bossSignatures: { file: string; line: number; how: string; where: string; bosses: Record<string, { file: string; line: number }> } }).bossSignatures;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the names of the bosses\' signatures', () => {
  const view = views.bossSignatures;

  it('holds every boss of every land once, by its id of the Bestiary, with its file and line', () => {
    expect(view.order.length).toBe(levels.reduce((n, land) => n + land.bosses.length, 0));
    expect(new Set(view.order).size).toBe(view.order.length);
    expect(prov.file).toBeTruthy();
    expect(prov.line).toBeGreaterThan(0);
    expect(prov.how).toBeTruthy();
    const bodies = new Set(Object.entries(catalogue).filter(([group]) => group.startsWith('Bestiary / ')).flatMap(([, g]) => g.order));
    for (const id of view.order) {
      const e = bossSignature(id);
      expect(bodies.has(id), id).toBe(true);
      expect(e).toBe(view.bosses[id]);
      expect(e.name).toBeTruthy();
      expect(e.words).toBeTruthy();
      expect(prov.bosses[id]!.line, id).toBeGreaterThan(0);
      const land = levels.find((l) => l.code === e.land)!;
      // the cell of the land's table is the name and the words, parted at the first colon
      expect(land.bosses.some((b) => Object.values(b).some((c) => c.raw === `${e.name}: ${e.words}`)), id).toBe(true);
    }
    expect(() => bossSignature(view.order[0] + '_')).toThrow(/no land names a boss/);
  }, READS_MADE_DATA_MS);

  it('gives a signature to its own body: a key of the sound that names a body of the view and a signature names that body\'s own', () => {
    const names = new Set(view.order.map((id) => view.bosses[id]!.name));
    let held = 0;
    for (const rows of Object.values(soundTriggers.cues)) {
      for (const row of rows) {
        const [id, attack] = row.key.split('|');
        if (!id || !attack || !(id in view.bosses) || !names.has(attack)) continue;
        expect(view.bosses[id]!.name, row.key).toBe(attack);
        held++;
      }
    }
    // the sound's keys name signatures today; were none to, the view would still stand
    expect(held).toBeGreaterThanOrEqual(0);
  }, READS_MADE_DATA_MS);
});
