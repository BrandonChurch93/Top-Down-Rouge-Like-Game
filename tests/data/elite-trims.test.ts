// The named elites' veteran trims (views.eliteTrims): the made module against the made data.
// No value of the game is typed here.
import { describe, expect, it } from 'vitest';
import { attackCards, eliteTrim, eliteTrimClasses, eliteTrimOfCard, settingNumber, views } from '../../src/data';

const view = views.eliteTrims;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the named elites\' veteran trims', () => {
  it('starts the trims on the level of the setting', () => {
    expect(view.fromLevel).toBe(settingNumber('elite_veteran_from_level'));
    expect(Number.isInteger(view.fromLevel)).toBe(true);
  }, READS_MADE_DATA_MS);
  it('gives each elite its trim by name, on one card of its own', () => {
    expect(view.order.length).toBeGreaterThan(0);
    for (const name of view.order) {
      const t = eliteTrim(name);
      expect(t.name).toBe(name);
      expect(t.trim.length).toBeGreaterThan(0);
      expect(t.card.endsWith(', ' + name)).toBe(true);
      expect(eliteTrimOfCard(t.card)).toBe(t);
      expect(view.verbs).toContain(t.verb);
    }
    expect(() => eliteTrim('No Such Elite')).toThrow(/No Such Elite/);
  }, READS_MADE_DATA_MS);
  it('says of every other card of a named elite that it bears none, and throws for a heading that is no such card', () => {
    const bare = Object.keys(view.cards).filter((h) => view.cards[h] === null);
    expect(bare.length + view.order.length).toBe(Object.keys(view.cards).length);
    for (const h of bare) expect(eliteTrimOfCard(h)).toBeNull();
    expect(() => eliteTrimOfCard('No Such Card')).toThrow(/No Such Card/);
  }, READS_MADE_DATA_MS);
});

describe('the classes a veteran trim writes', () => {
  it('gives every named elite a list of damage classes of the plan, and throws for another name', () => {
    const classes = attackCards.classes as readonly string[];
    let some = 0;
    for (const name of view.order) {
      const got = eliteTrimClasses(name);
      expect(Array.isArray(got), name).toBe(true);
      for (const w of got) expect(classes, `${name}: ${w}`).toContain(w);
      expect(new Set(got).size, name).toBe(got.length);
      some += got.length;
    }
    expect(some).toBeGreaterThan(0);
    expect(() => eliteTrimClasses('no elite')).toThrow();
  }, READS_MADE_DATA_MS);
});
