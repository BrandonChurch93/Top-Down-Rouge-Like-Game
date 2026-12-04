// The fifth group: the order of a relic's card lines as the plan's rows have it, the push share a named
// elite's card gives for its recovery, and the two sizes of a number in the field by window family.
// Every expected value is read from the made data; none is typed here.
import { describe, expect, it } from 'vitest';
import {
  enemyAttackHas, enemyAttackNumber, enemyCards, fieldNumberSize, fieldNumberUnit, proseNumber, relicCardDescKey, relicCardLineKeys,
  relics, strings, views,
} from '../../src/data/index';
import type { FieldNumberFace, FieldNumberFamily, ProseValueName, RelicId, TextKey } from '../../src/data/index';

import textProvenance from '../../src/data/provenance/text.json';
import viewsProvenance from '../../src/data/provenance/views.json';
import rules from '../../src/data/ui/rules.json';

const lineOf = (key: TextKey): number => (textProvenance as unknown as Record<string, { file: string; line: number }>)[key]!.line;
const sharesIn = (text: string): number[] => [...text.matchAll(/(\d+(?:\.\d+)?)x\b/g)].map((m) => Number(m[1]));

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the card lines of a relic in the order of the plan\'s rows', () => {
  it('gives every relic its description and its tag lines, each a string of the text file, in rising plan lines', () => {
    expect(views.relicCardLines.order).toEqual(relics.order);
    for (const id of relics.order) {
      const desc = relicCardDescKey(id), lines = relicCardLineKeys(id);
      expect(lines.length, id).toBeGreaterThan(0);
      for (const k of [desc, ...lines]) expect(typeof strings[k], k).toBe('string');
      const at = [desc, ...lines].map(lineOf);
      expect(at, id).toEqual([...at].sort((a, b) => a - b));
      expect(lines).not.toContain(desc);
    }
  }, READS_MADE_DATA_MS);
  it('holds the plan\'s order where the alphabet gives another, and every key of a relic\'s card that text.json holds', () => {
    const other = relics.order.filter((id) => relicCardLineKeys(id).join() !== [...relicCardLineKeys(id)].sort().join());
    expect(other.length).toBeGreaterThan(0);
    for (const id of relics.order) {
      const stem = relicCardDescKey(id).split('.').slice(0, -1).join('.') + '.';
      const mine = (Object.keys(strings) as TextKey[]).filter((k) => k.startsWith(stem) && k !== relicCardDescKey(id));
      expect([...relicCardLineKeys(id)].sort(), id).toEqual(mine.sort());
    }
  }, READS_MADE_DATA_MS);
  it('gives a fresh list each time, and throws for a name that is no relic', () => {
    const id = relics.order[0] as RelicId;
    const a = relicCardLineKeys(id);
    a.push(relicCardDescKey(id));
    expect(relicCardLineKeys(id)).not.toContain(relicCardDescKey(id));
    expect(() => relicCardLineKeys('relic_of_no_plan' as RelicId)).toThrow();
    expect(() => relicCardDescKey('relic_of_no_plan' as RelicId)).toThrow();
  }, READS_MADE_DATA_MS);
});

describe('the push share a named elite\'s card gives for its recovery', () => {
  const NAME = 'recoveryPushShare';
  const cards = views.enemyAttacks.order.filter((c) => enemyAttackHas(c, NAME));
  it('is the one number before "x" in the card\'s Recovery, a share of the push', () => {
    expect(cards.length).toBeGreaterThan(1);
    expect(views.enemyAttacks.names).toContain(NAME);
    for (const c of cards) {
      const raw = enemyCards.find((x) => x.heading === c)!.fields.Recovery!.raw;
      expect(sharesIn(raw), c).toEqual([enemyAttackNumber(c, NAME)]);
      expect(enemyAttackNumber(c, NAME)).toBeGreaterThanOrEqual(0);
      expect(enemyAttackNumber(c, NAME)).toBeLessThanOrEqual(1);
    }
  }, READS_MADE_DATA_MS);
  it('is under the class table\'s share on one card at least, so the lower of the two is not always the table\'s', () => {
    const table = proseNumber('named_elite_push_share_named_recovery');
    expect(cards.some((c) => enemyAttackNumber(c, NAME) < table)).toBe(true);
    expect(cards.every((c) => Math.min(enemyAttackNumber(c, NAME), table) <= table)).toBe(true);
  }, READS_MADE_DATA_MS);
  it('throws for a card whose Recovery names none', () => {
    const none = views.enemyAttacks.order.filter((c) => !enemyAttackHas(c, NAME));
    expect(none.length).toBeGreaterThan(0);
    for (const c of none) expect(() => enemyAttackNumber(c, NAME)).toThrow();
  }, READS_MADE_DATA_MS);
  it('gives the cards that split the share by side as the plan writes them: each name one number of the Recovery line, in the order of its words', () => {
    const names = (Object.keys(views.prose) as ProseValueName[]).filter((n) => n.includes('_recovery_push_share_'));
    const prov = (viewsProvenance as unknown as { prose: { values: Record<string, { file: string; line: number; how: string }> } }).prose.values;
    const byLine = new Map<number, ProseValueName[]>();
    for (const n of names) byLine.set(prov[n]!.line, [...(byLine.get(prov[n]!.line) ?? []), n]);
    expect(byLine.size).toBeGreaterThan(1);
    for (const group of byLine.values()) {
      expect(group.length).toBeGreaterThan(1);
      const raw = views.prose[group[0]!].raw;
      const place = (n: ProseValueName): number => Number(/^number (\d+)/.exec(prov[n]!.how)![1]);
      expect([...group].sort((a, b) => place(a) - place(b)).map(proseNumber)).toEqual(sharesIn(raw));
      const card = enemyCards.find((x) => typeof x.fields.Recovery?.raw === 'string' && x.fields.Recovery.raw.includes(raw));
      expect(card, raw).toBeDefined();
      expect(views.enemyAttacks.order as string[]).not.toContain(card!.heading);
    }
  }, READS_MADE_DATA_MS);
});

describe('the two sizes of a number in the field', () => {
  const faces = views.fieldNumberSizes.order, families = views.fieldNumberSizes.families;
  it('gives a size for every window family of the composed rules, the numbers of the role\'s row in the table\'s order', () => {
    expect([...families].sort()).toEqual(Object.keys((rules as unknown as { shapes: Record<string, unknown> }).shapes).sort());
    expect(faces.length).toBeGreaterThan(1);
    for (const face of faces) {
      const f = views.fieldNumberSizes.faces[face];
      const cells = f.raw.split('|').slice(1, -1).map((c) => c.trim());
      expect(cells[0]).toBe('`' + f.role + '`');
      expect(families.map((fam) => fieldNumberSize(face, fam)), face).toEqual(cells.slice(1, -1).map(Number));
      for (const fam of families) expect(fieldNumberSize(face, fam)).toBeGreaterThan(0);
    }
  }, READS_MADE_DATA_MS);
  it('stays as it is when the player changes Text size, and the first is nowhere larger than the second', () => {
    for (const face of faces) expect(views.fieldNumberSizes.faces[face].growsWithTextSize, face).toBe(false);
    const [plain, big] = faces as [FieldNumberFace, FieldNumberFace];
    for (const fam of families) expect(fieldNumberSize(plain, fam), fam).toBeLessThanOrEqual(fieldNumberSize(big, fam));
    expect(families.some((fam) => fieldNumberSize(plain, fam) < fieldNumberSize(big, fam))).toBe(true);
  }, READS_MADE_DATA_MS);
  it('names the unit of each family as its column does, and throws for a name or a family that is not there', () => {
    for (const fam of families) {
      const own = /\(([a-z]+)\)$/.exec(views.fieldNumberSizes.columns[fam])?.[1];
      if (own) expect(fieldNumberUnit(fam)).toBe(own);
      expect(fieldNumberUnit(fam).length).toBeGreaterThan(0);
    }
    expect(new Set(families.map(fieldNumberUnit)).size).toBeGreaterThan(1);
    expect(() => fieldNumberSize('of_no_plan' as FieldNumberFace, families[0] as FieldNumberFamily)).toThrow();
    expect(() => fieldNumberSize(faces[0] as FieldNumberFace, 'a_wider_window' as FieldNumberFamily)).toThrow();
    expect(() => fieldNumberUnit('a_wider_window' as FieldNumberFamily)).toThrow();
  }, READS_MADE_DATA_MS);
});

describe('the guard of the Heavy Shieldbearer', () => {
  const arcs = (Object.keys(views.prose) as ProseValueName[]).filter((n) => n.endsWith('_GuardArc_deg'));
  it('gives each arc as one number of degrees, the number of its words, beside the plan\'s name in code marks', () => {
    expect(arcs.length).toBeGreaterThan(1);
    for (const n of arcs) {
      expect(views.prose[n].unit, n).toBe('degree');
      expect(views.prose[n].raw).toContain('`GuardArc`');
      expect((views.prose[n].raw.match(/\d+(?:\.\d+)?/g) ?? []).map(Number), n).toEqual([proseNumber(n)]);
      expect(proseNumber(n)).toBeGreaterThan(0);
      expect(proseNumber(n)).toBeLessThan(360);
    }
  }, READS_MADE_DATA_MS);
  it('gives the multiplier under the plan\'s own name, a share under one, from the line of the body\'s arc', () => {
    const prov = (viewsProvenance as unknown as { prose: { values: Record<string, { file: string; line: number }> } }).prose.values;
    expect(proseNumber('GuardMultiplier')).toBeGreaterThan(0);
    expect(proseNumber('GuardMultiplier')).toBeLessThan(1);
    expect(arcs.filter((n) => prov[n]!.file === prov.GuardMultiplier!.file && prov[n]!.line === prov.GuardMultiplier!.line).length).toBe(1);
  }, READS_MADE_DATA_MS);
});
