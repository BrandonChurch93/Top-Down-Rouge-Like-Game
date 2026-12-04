// The two sentences of every Bestiary entry (views.bestiaryWords): the made module against the made data.
// No word of the game is typed here.
import { describe, expect, it } from 'vitest';
import { bestiaryHealthCaps, bestiaryLore, lordClassCaps, strings, views } from '../../src/data';

const view = views.bestiaryWords;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the words of the Bestiary\'s entries', () => {
  it('gives every body of the Bestiary its two sentences by id, from one of the plan\'s three places', () => {
    expect(view.order.length).toBeGreaterThan(0);
    expect(new Set(view.order).size).toBe(view.order.length);
    for (const id of view.order) {
      const e = view.entries[id]!;
      expect(e.id).toBe(id);
      expect(bestiaryLore(id)).toBe(e.lore);
      expect(e.lore.trim().length).toBeGreaterThan(0);
      expect(['rosters', 'lords', 'text']).toContain(e.from);
    }
    expect(() => bestiaryLore('enemy_of_no_land')).toThrow(/enemy_of_no_land/);
  }, READS_MADE_DATA_MS);
  it('holds the words of the text file for the bodies it reads there', () => {
    const all = strings as Record<string, string>;
    for (const id of view.order.filter((i) => view.entries[i]!.from === 'text')) expect(bestiaryLore(id)).toBe(all['bestiary.' + id + '.lore']);
  }, READS_MADE_DATA_MS);
  it('gives the lords one class word in capitals for each of the three capitals lines', () => {
    for (const line of view.lordClassCaps.order) { const w = lordClassCaps(line); expect(w.length).toBeGreaterThan(0); expect(w).toBe(w.toUpperCase()); }
    expect(() => lordClassCaps('menu.codex.no_such_line')).toThrow(/no_such_line/);
  }, READS_MADE_DATA_MS);
  it('gives a boss, a giant and a lord its health word in capitals, and names a regular it has none for', () => {
    let given = 0, refused = 0;
    for (const id of view.order) {
      const e = view.entries[id]!;
      if (e.healthCaps === undefined) { expect(() => bestiaryHealthCaps(id)).toThrow(id); refused++; continue; }
      const w = bestiaryHealthCaps(id);
      expect(w).toBe(view.healthCaps[e.kind.split(':')[0]!]);
      expect(w).toBe(w.toUpperCase());
      given++;
    }
    expect(given).toBeGreaterThan(0);
    expect(refused).toBeGreaterThan(0);
    expect(() => bestiaryHealthCaps('enemy_of_no_land')).toThrow(/enemy_of_no_land/);
  }, READS_MADE_DATA_MS);
});
