// A measure of a behaviour's own line (the words under its heading, before its first card), read as a number
// of its cards in the view of the behaviours' attacks. Asked by the weapons' helper on Dec 3, 2026 for the War
// Banner's seeking (row O36). Every expected value is read from the made data and its provenance; none is typed.
import { describe, expect, it } from 'vitest';
import { behaviourAttackHas, behaviourAttackNumber, enemyCards, views } from '../../src/data/index';
import type { BehaviourAttackMeasure } from '../../src/data/index';
import provenance from '../../src/data/provenance/views.json';
import cardsProvenance from '../../src/data/provenance/enemy-cards.json';

type Names = Record<string, { field: string; read: string; card?: string; file: string; line: number }>;
const prov = (provenance as unknown as { behaviourAttacks: { cards: Record<string, { line: number; names: Names }>; behaviourField: { name: string; how: string; lines: Record<string, { line: number; heading: number; cards: string[] }> } } }).behaviourAttacks;
const cardLines = (cardsProvenance as unknown as { cards: { line: number; fields: Record<string, number> }[] }).cards;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('a behaviour\'s own line, read as a field of its cards', () => {
  const field = prov.behaviourField.name;
  const keys = views.behaviourAttacks.order.flatMap((h) => Object.entries(prov.cards[h]!.names).filter(([, p]) => p.field === field).map(([key, p]) => ({ h, key, p })));

  it('gives each such number by the card\'s heading and the key, from the one line the behaviour has above its cards', () => {
    expect(keys.length).toBeGreaterThan(0);
    for (const { h, key, p } of keys) {
      expect(behaviourAttackHas(h, key as BehaviourAttackMeasure), `${h} ${key}`).toBe(true);
      expect(Number.isFinite(behaviourAttackNumber(h, key as BehaviourAttackMeasure)), `${h} ${key}`).toBe(true);
      const from = p.card ?? h;
      const i = enemyCards.findIndex((c) => c.heading === from && c.file === p.file);
      const card = enemyCards[i]!;
      const behaviour = card.section[card.section.length - 1]!;
      const line = prov.behaviourField.lines[behaviour]!;
      expect(p.line, `${h} ${key}`).toBe(line.line);
      expect(line.heading).toBeLessThan(line.line);
      expect(line.line).toBeLessThan(cardLines[i]!.line);
      expect(line.cards).toContain(from);
      // src/data/enemy-cards.json is as it was: the line is no field of the card there
      expect(Object.keys(card.fields)).not.toContain(field);
      expect(Object.values(cardLines[i]!.fields)).not.toContain(p.line);
    }
  }, READS_MADE_DATA_MS);

  it('gives the cards of one behaviour the same number for the same key, each from the behaviour\'s one line', () => {
    const seen = new Map<string, { h: string; value: number; line: number }>();
    let pairs = 0;
    for (const { h, key, p } of keys) {
      const card = enemyCards.find((c) => c.heading === (p.card ?? h) && c.file === p.file)!;
      const at = `${card.section[card.section.length - 1]!}|${key}`, value = behaviourAttackNumber(h, key as BehaviourAttackMeasure);
      const first = seen.get(at);
      if (!first) { seen.set(at, { h, value, line: p.line }); continue; }
      expect(value, `${h} ${key} against ${first.h}`).toBe(first.value);
      expect(p.line, `${h} ${key}`).toBe(first.line);
      pairs++;
    }
    expect(pairs).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);
});
