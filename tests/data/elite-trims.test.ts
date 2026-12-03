// The named elites' veteran trims (views.eliteTrims): the made module against the made data.
// No value of the game is typed here.
import { describe, expect, it } from 'vitest';
import { eliteTrim, eliteTrimOfCard, settingNumber, views } from '../../src/data';

const view = views.eliteTrims;

describe('the named elites\' veteran trims', () => {
  it('starts the trims on the level of the setting', () => {
    expect(view.fromLevel).toBe(settingNumber('elite_veteran_from_level'));
    expect(Number.isInteger(view.fromLevel)).toBe(true);
  });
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
  });
  it('says of every other card of a named elite that it bears none, and throws for a heading that is no such card', () => {
    const bare = Object.keys(view.cards).filter((h) => view.cards[h] === null);
    expect(bare.length + view.order.length).toBe(Object.keys(view.cards).length);
    for (const h of bare) expect(eliteTrimOfCard(h)).toBeNull();
    expect(() => eliteTrimOfCard('No Such Card')).toThrow(/No Such Card/);
  });
});
