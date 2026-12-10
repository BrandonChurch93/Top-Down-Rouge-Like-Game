// The finds of Land 6 against the plan's pages (the lead's order of Dec 9, 2026, 1:51 PM MT, (2): "its finds").
//
// THE FOUND WEAPON. game-plan/GAME-PLAN-catalogue.md l.27: "saints_ray | Saint's Ray | ... | Reveal in LA6
// level 3". game-plan/GAME-PLAN-exact-rules.md l.67 (E1): "Saint's Ray ... at the third level of LA2 through
// LA7 ... If not bought at Ride, add only that level's loan"; l.69 (E2): "On opening the first hand the
// scheduled unbought loan is a guaranteed legal new-weapon choice, with FOUND, before other draws"; l.75 (E5):
// "no other level lends it".
// The ride is the land's (ride.ts: the loan laid as the app lays it), stopped at its first hand.
//
// No number of the game is typed: the level and the weapon are the catalogue's own cell, read from the data.
import { describe, expect, it } from 'vitest';
import { catalogue } from '../../../src/data/index';
import { REVEAL_SCHEDULE, loanAt } from '../../../src/sim/cards/pool';
import type { DataId, HandCard, LevelId } from '../../../src/sim/contract/index';
import { data } from '../../bots/files';
import { LOOP_MS } from '../../bots/limits';
import { rideLevel } from './ride';

const LAND = 6;
const land = data.tables.levels.find((l) => l.number === LAND)!;
const CODE = land.code;
const SEED = 0;

/** The weapons the catalogue reveals in this land: the id and the level of its cell "Reveal in LA6 level N". */
function revealed(): { weapon: DataId; level: LevelId }[] {
  const out: { weapon: DataId; level: LevelId }[] = [];
  const cell = new RegExp(`^Reveal in ${CODE} level (\\d+)$`);
  const group = catalogue['Store and Outfitter / Weapons']!;
  for (const id of group.order) {
    const found = cell.exec(group.items[id]!['Opened by']!.raw);
    if (found) out.push({ weapon: id, level: `${CODE}.${found[1]}` as LevelId });
  }
  return out;
}

describe(`Land ${LAND}: the found weapon of the land (GAME-PLAN-catalogue.md l.27; exact-rules E1, E2, E5)`, () => {
  const finds = revealed();

  it('the catalogue reveals one weapon in the land, the schedule lends it on that level and on no other level of the land', () => {
    expect(finds.length).toBe(1);
    const find = finds[0]!;
    expect(REVEAL_SCHEDULE.filter((row) => row.level.startsWith(`${CODE}.`))).toEqual([{ level: find.level, weapon: find.weapon }]);
    for (const lv of land.levels) {
      const id = `${CODE}.${lv.level}` as LevelId;
      expect(loanAt(id, []), id).toBe(id === find.level ? find.weapon : null);
      expect(loanAt(id, [find.weapon]), `${id}, bought`).toBeNull();
    }
  });

  it('a ride of that level with the weapon not bought: the first hand offers it, new and by the guarantee', () => {
    const find = finds[0]!;
    let first: HandCard[] | null = null;
    const { ride, stopped } = rideLevel(find.level, SEED, {
      stepped: (_state, events) => {
        for (const e of events) if (e.type === 'handOpened' && first === null) first = e.cards;
        return first !== null;
      },
    });
    expect(stopped, String(ride.thrown)).toBe(true);
    const card = first!.find((c) => c.item === find.weapon);
    expect(card, `the first hand: ${first!.map((c) => c.item).join(', ')}`).toBeDefined();
    expect(card!.isNew).toBe(true);
    expect(card!.guaranteed).toBe(true);
  }, LOOP_MS);
});
