// The numbers a named elite holds between its cards (its band to the rider, the distance inside which it
// retreats), by the elite's name; and the second class of a strike whose field writes two. Every expected
// value is read from the plan's own line named by the made data's provenance; none is typed here.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { attackCard, eliteBodyHas, eliteBodyNumber, settingNumber, views } from '../../src/data/index';
import provenance from '../../src/data/provenance/views.json';
import settingsProvenance from '../../src/data/provenance/settings.json';
import attackProvenance from '../../src/data/provenance/attack-cards.json';
import attackCardsMade from '../../src/data/attack-cards.json';

type Names = Record<string, { read: string; file: string; line: number }>;
const prov = (provenance as unknown as { eliteBodies: { where: string; counts: { elites: number; numbers: number }; elites: Record<string, { file: string; line: number; names: Names }> } }).eliteBodies;
const planLine = (file: string, line: number): string => readFileSync(file, 'utf8').split('\n')[line - 1]!;
const written = (n: number, text: string): boolean => new RegExp(`(?<![\\d.])${String(n).replace('.', '\\.')}0*(?![\\d])`).test(text);

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the named elites\' bodies in their own view', () => {
  it('gives every key of every elite by name, and the plan\'s own line holds the number', () => {
    const elites = views.eliteBodies.order;
    expect(elites.length).toBe(prov.counts.elites);
    let n = 0;
    for (const name of elites) {
      const body = views.eliteBodies.elites[name];
      expect(body.name).toBe(name);
      expect(body.heading).toContain(name);
      for (const [key, p] of Object.entries(prov.elites[name]!.names)) {
        expect(eliteBodyHas(name, key), `${name} ${key}`).toBe(true);
        const v = eliteBodyNumber(name, key);
        expect(written(v, planLine(p.file, p.line)), `${p.file}:${p.line} holds ${key} ${v} of ${name}`).toBe(true);
        expect(views.eliteBodies.names as string[]).toContain(key);
        n++;
      }
      expect(Object.keys(body.numbers).length, name).toBe(Object.keys(prov.elites[name]!.names).length);
      if (eliteBodyHas(name, 'bandFrom_L') && eliteBodyHas(name, 'bandTo_L')) expect(eliteBodyNumber(name, 'bandFrom_L'), name).toBeLessThan(eliteBodyNumber(name, 'bandTo_L'));
    }
    expect(n).toBe(prov.counts.numbers);
  }, READS_MADE_DATA_MS);

  it('throws by name for what the view does not hold, and falls back to no number', () => {
    const first = views.eliteBodies.order[0]!;
    expect(eliteBodyHas(first, 'noSuchKey')).toBe(false);
    expect(() => eliteBodyNumber(first, 'noSuchKey')).toThrow(/noSuchKey/);
    expect(eliteBodyHas('No Such Elite', views.eliteBodies.names[0]!)).toBe(false);
    expect(() => eliteBodyNumber('No Such Elite', views.eliteBodies.names[0]!)).toThrow(/No Such Elite/);
  }, READS_MADE_DATA_MS);
});

describe('a strike of two classes', () => {
  const made = (attackCardsMade as unknown as { cards: { set: string; card: string; strikeClass?: string | null; strikeClasses?: string[] }[] }).cards;
  const common = (attackProvenance as unknown as { cards: { card: string; common: Record<string, { file: string; line: number }> }[] }).cards;

  it('keeps the class of the strike and holds every class the plan\'s line writes, the first being the strike\'s', () => {
    const two = made.filter((c) => typeof c.strikeClass === 'string' && c.strikeClasses !== undefined);
    expect(two.length).toBeGreaterThan(0);
    for (const c of two) {
      const i = made.indexOf(c), at = common[i]!.common.strikeClasses!;
      expect(common[i]!.card).toBe(c.card);
      expect(c.strikeClasses![0], c.card).toBe(c.strikeClass);
      expect(c.strikeClasses!.length, c.card).toBeGreaterThan(1);
      const text = planLine(at.file, at.line);
      for (const k of c.strikeClasses!) {
        expect(text.includes(`${k} once`), `${at.file}:${at.line} writes "${k} once" (${c.card})`).toBe(true);
        expect(views.enemyAttacks.classes as string[]).toContain(k);
      }
      const read = attackCard(c.set as Parameters<typeof attackCard>[0], c.card);
      expect(read.strikeClass).toBe(c.strikeClass);
      expect(read.strikeClasses).toEqual(c.strikeClasses);
    }
  }, READS_MADE_DATA_MS);
});

describe('a setting the plan names after its value', () => {
  it('reads the bell stands\' inset by the plan\'s own name from the plan\'s own line', () => {
    const name = 'bellcaptain.bank.inset_L';
    const p = (settingsProvenance as unknown as Record<string, { file: string; line: number }>)[name]!;
    const text = planLine(p.file, p.line);
    expect(text).toContain('`' + name + '`');
    expect(written(settingNumber(name), text)).toBe(true);
  }, READS_MADE_DATA_MS);
});
