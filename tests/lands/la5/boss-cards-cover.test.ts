// LAND 5, the six boss cards clause by clause: THE RIDES SHOW EVERY CARD IN BOTH ITS FORMS, AND EVERY RIDE
// HAS ITS FILE.
//
// The plan: game-plan/ENEMIES-bosses.md, "Order for Frostpeak Pass (land 5)" (l.1030: which boss stands on
// which level, and from which level in its stronger form), as the data's table of the land's levels holds it.
// The rides are picked from that table (./boss-cards.ts, `ridesOfLand`); no ride is made here.
//
// No number of the game is typed: the forms a card has are counted from the table.
import { describe, expect, it } from 'vitest';
import { LAND, pairsOfLand, rideFiles, ridesOfLand } from './boss-cards';
import { landData } from './ride';

describe(`LAND ${LAND}, the rides of the boss cards`, () => {
  const land = landData.tables.levels.find((l) => l.number === LAND)!;
  const roles = new Set(land.levels.flatMap((lv) => lv.fights.map((f) => (f as { role?: string }).role)).filter((r) => r !== undefined));

  it('the land\'s levels show a card for every role, each in its plain and in its stronger form', () => {
    const pairs = pairsOfLand().map((p) => p.split('|'));
    const cards = new Set(pairs.map((p) => p[0]));
    expect(cards.size, 'the cards the levels name').toBe(roles.size);
    for (const card of cards) expect(pairs.filter((p) => p[0] === card).map((p) => p[1]).sort(), `the forms of the card at place ${card}`).toEqual(['false', 'true']);
  });

  it('the rides show every card in every form the levels show, each form once', () => {
    const ridden = ridesOfLand().flatMap((r) => r.fights.map((f) => `${f.card}|${f.stronger}`));
    expect([...ridden].sort()).toEqual(pairsOfLand());
  });

  it('a ride ends with the last fight it asks for, and asks for a fight of its own level only', () => {
    for (const ride of ridesOfLand()) {
      const level = land.levels.find((lv) => `LA${LAND}.${lv.level}` === ride.level)!;
      expect(ride.last, `${ride.level}: its last fight`).toBe(Math.max(...ride.fights.map((f) => f.place)));
      for (const f of ride.fights) expect((level.fights[f.place] as { body: string }).body, `${ride.level}: the fight at place ${f.place}`).toBe(f.body);
    }
  });

  it('every ride has its file, and no file stands without a ride', () => {
    const files = rideFiles();
    expect(files.length, `the ride files of tests/lands/la${LAND}/`).toBe(ridesOfLand().length);
    files.forEach((name, at) => expect(name, `the file of ride ${at + 1}`).toBe(`boss-cards-ride-${at + 1}.test.ts`));
  });
});
