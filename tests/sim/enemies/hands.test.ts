// The hands' list (src/sim/enemies/hands.ts): one body is one hand's, the nine behaviours and the event each
// have theirs, the sixteen named elites the second hand's; and every measure a hand reads by a stand-in is on
// the plan's card today.
import { describe, expect, it } from 'vitest';
import type { EnemyForm } from '../../../src/sim/contract/index';
import { HANDS, handNameOf, handOf } from '../../../src/sim/enemies/hands';
import { standInTable } from '../../../src/sim/enemies/reads';
import { makeHandBed } from './handbed';

/** The hand of a behaviour word of the roster, for a regular and for an elite form of the body. */
const BY_ROLE: Record<string, string> = {
  Skirmisher: 'skirmisher', Sapper: 'sapper', 'Telegraphed Charger': 'charger', Flier: 'flier', Burrower: 'burrower', Splitter: 'splitter',
  Summoner: 'summoner', 'War Banner': 'banner', Plunderer: 'plunderer', 'Swarmer (event)': 'crowSweep',
};
/** The behaviours the module's own code plays (no hand). */
const MODULE = ['Swarmer', 'Pack Flanker', 'Heavy Shieldbearer'];
const FORMS: readonly EnemyForm[] = ['regular', 'elite', 'namedElite', 'event', 'helper', 'giant'];

describe('the hands of the enemies', () => {
  it('gives every roster body of every form to one hand at most, and the behaviours to their own', () => {
    const bed = makeHandBed([]);
    const named: string[] = [];
    let bodies = 0;
    for (const land of bed.data.tables.rosters) {
      for (const b of land.bodies) {
        bodies += 1;
        const role = b.fields['Behaviour']!.raw;
        for (const form of FORMS) {
          const e = bed.put(land.code, b.name, form, { x: 0, y: 0 });
          const who = HANDS.filter((h) => h.hand.plays(e)).map((h) => h.name);
          expect(who.length, `${b.name} as ${form}`).toBeLessThanOrEqual(1);
          expect(handNameOf(e)).toBe(who[0] ?? null);
          expect(handOf(e)).toBe(HANDS.find((h) => h.name === who[0])?.hand);
          if (form === 'regular' || form === 'elite') {
            // A body of two behaviours is a named elite: no hand of a single behaviour plays it.
            expect(who[0] ?? null, `${b.name} (${role}) as ${form}`).toBe(BY_ROLE[role] ?? null);
            if (BY_ROLE[role] === undefined && !role.includes('+')) expect(MODULE, role).toContain(role);
          }
          if (form === 'namedElite' && who[0] === 'elites') named.push(b.name);
        }
      }
    }
    expect(bodies).toBe(bed.data.tables.rosters.reduce((n, land) => n + land.bodies.length, 0));
    // The second hand plays the bodies of two behaviours, and those alone.
    const two = bed.data.tables.rosters.flatMap((land) => land.bodies.filter((b) => b.fields['Behaviour']!.raw.includes('+')).map((b) => b.name));
    expect(named).toEqual(two);
    expect(new Set(HANDS.map((h) => h.name)).size).toBe(HANDS.length);
  });

  it('reads every stand-in of every card off the plan\'s card as a number', () => {
    const rows = standInTable();
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) expect(Number.isFinite(row.value), `${row.heading}: ${row.name} (${row.from})`).toBe(true);
  });
});
