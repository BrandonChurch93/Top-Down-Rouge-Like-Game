// The standard struck in a ridden fight of the Warchief's own level (the manager's ruling BUILD-21, Dec 3,
// 2026, 2:27 AM MT; the lead's word of 3:45 AM MT: "the Warchief's two sizes are owed again when a fight of
// its own level plays"): the Skull-Banner Warchief in the real loop with every real module, the real frame
// of the boss module too, and the bed's riders. warlord-ride.ts says what the measure's hand does.
//
// The first tests are short rides and run with every `npm test`: the wave's clock is put at the Warchief's
// fight and the knight has what he starts with. The measures for the manager ride the level from its first
// tick, the fights before the Warchief's held as the game holds them, the knight's health kept by the
// measure's hand until the Warchief's warning: about a minute a ride. They run with WARCHIEF_RIDES=1 and
// print a line each (`RIDE ...`); work/reports/boss_roles_builder.md holds the lines. WARCHIEF_UNKEPT=1
// rides the same with no hand on his health.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { ticksOf } from '../../../src/sim/contract/index';
import { AwayRider, BED_SEEDS, EveryTickRider } from '../integration/bed';
import type { BedRider } from '../integration/bed';
import { AtTheStandard, rideTheWarchief } from './warlord-ride';
import type { RideFacts } from './warlord-ride';
import { fightOf } from './role-helpers';

const SEED = BED_SEEDS[0];
/** The Warchief's own levels, as the data names them: the first whose fight is the Warlord's in each form. */
const PLAIN = fightOf('Warlord', false).level;
const STRONG = fightOf('Warlord', true).level;
const FORMS = ['plain', 'strong'] as const;

/** The fight of a short ride, in seconds: a length of the test, long enough for the first Call to Arms and a hit. */
const SHORT_S = 40;
/** The fight of a measured ride, in seconds: a length of the test. */
const LONG_S = Number(process.env['WARCHIEF_RIDE_S'] ?? 180);
/**
 * The time limits, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of the
 * test's own, at least 240,000 for a test that rides the real loop, at least 60,000 for one that reads a
 * carried file).
 * Both ride the real loop.
 */
const SHORT_RIDE_MS = 240_000;
const MEASURED_RIDE_MS = 900_000;

function line(f: RideFacts): string {
  const s = (ticks: number) => (ticks / ticksOf(1)).toFixed(2);
  const pct = (share: number) => `${(share * 100).toFixed(1)}%`;
  const by = new Map<string, { hits: number; alone: number }>();
  for (const h of f.hits) {
    const row = by.get(String(h.weapon)) ?? { hits: 0, alone: 0 };
    row.hits += 1;
    if (!h.withChief) row.alone += 1;
    by.set(String(h.weapon), row);
  }
  const bars = f.bars.map((b) => (b.toppled < 0
    ? `not toppled in ${s(f.fightFrom + f.fightTicks - b.from)} s, ${b.hits} hits, ${pct(b.dealt / b.full)} of the bar`
    : `toppled after ${s(b.toppled - b.from)} s, ${b.hits} hits`)).join('; ');
  const onPoint = f.hits.filter((h) => h.chiefOnPoint);
  if (f.fightFrom < 0) return `${f.form}, ${f.level} fight ${f.fight + 1}, ${f.rider}, seed ${f.seed}: ${f.end} at ${f.endedAtS.toFixed(2)} s of the level's clock; ${f.held}`;
  return `${f.form}, ${f.level} fight ${f.fight + 1}, ${f.rider}, seed ${f.seed}: ${f.end} after ${s(f.fightTicks)} s of fight; the Warchief at ${pct(f.chiefLeft)} (${f.chiefHits} hits on it, ${f.rises} rises); `
    + `carried ${f.carried.join(' + ')}; circles ${f.standardR} L the standard, ${f.chiefR} L the Warchief; bars [${bars}]; `
    + `hits on the standard ${f.hits.length} {${[...by].map(([w, c]) => `${w} ${c.hits}, ${c.alone} of them with no hit of it on the Warchief that tick`).join('; ')}}; `
    + `the standard a target for ${s(f.targetTicks)} s, the Warchief on its point for ${s(f.onPointTicks)} s of them; hits on the standard while the Warchief stood on its point ${onPoint.length}, `
    + `${onPoint.filter((h) => !h.withChief).length} of them with no hit of that weapon on the Warchief that tick; the standard's body killed round the frame ${f.lost} times, made again by the role ${f.caught} times`;
}

const UNKEPT = process.env['WARCHIEF_UNKEPT'] === '1';

describe('the standard in a ridden fight of the Warchief\'s own level (the real loop, every real module, the real frame)', () => {
  for (const form of FORMS) {
    it(`${form}: a knight who rides at the planted standard with what he starts with strikes it, and the role reads the hit off its body`, () => {
      const f = rideTheWarchief(form, 'at the standard', SEED, new AtTheStandard(new EveryTickRider(SEED)), { capS: SHORT_S, from: 'fight' });
      console.log(`RIDE (short) ${line(f)}`);
      expect(f.fightFrom).toBeGreaterThan(0);
      expect(f.level).toBe(form === 'plain' ? PLAIN : STRONG);
      // The standard was planted, a target, and the knight's weapon reached it through the frame's hand for a part.
      expect(f.bars.length).toBeGreaterThan(0);
      expect(f.hits.length).toBeGreaterThan(0);
      for (const h of f.hits) expect(h.dealt).toBeGreaterThan(0);
      expect(f.bars.filter((b) => b.toppled >= 0 && b.dealt < b.full), 'no bar is toppled before the hits on it dealt its whole').toEqual([]);
      expect(f.bars.reduce((sum, b) => sum + b.hits, 0), 'every hit is on a bar: the two counts of the ride are one').toBe(f.hits.length);
      // BUILD-33 point 7: the role's remaking is a net, and in this ride it catches nothing. No module took
      // the standard's body off behind the role's back, by the role's count and by the events'.
      expect(f.caught, 'the standard\'s body made again by the role').toBe(0);
      expect(f.lost, 'the standard\'s body killed round the frame').toBe(0);
    }, SHORT_RIDE_MS);
  }

  const riders: [string, (seed: number) => BedRider][] = [
    ['the kiter (EveryTickRider)', (seed) => new EveryTickRider(seed)],
    ['away, far (AwayRider)', (seed) => new AwayRider(seed, 'far')],
    ['away, straight (AwayRider)', (seed) => new AwayRider(seed, 'straight')],
    ['the kiter, at the standard while it is a target', (seed) => new AtTheStandard(new EveryTickRider(seed))],
  ];
  for (const form of FORMS) {
    for (const [name, make] of riders) {
      it.skipIf(process.env['WARCHIEF_RIDES'] !== '1')(`the measure: ${form}, ${name}, from the level's start to its last fight`, () => {
        const f = rideTheWarchief(form, name, SEED, make(SEED), { capS: LONG_S, from: 'start', kept: !UNKEPT });
        console.log(`RIDE ${UNKEPT ? '(his health not kept) ' : ''}${line(f)}`);
        // Kept, he reaches the fight; not kept, where he fell is the line's fact.
        // RULED RED, and to stay so: the two away riders of the plain form come to no fight of the Warchief's
        // (held in the fight before it, which a rider who only flees never ends while the measure's hand
        // keeps his health: `RideFacts.held` names it), sometimes one of them, sometimes both, tree by tree
        // (work/reports/boss_roles_builder.md, O577). The lead's ruling of Dec 6, 2026, 1:04 PM MT, (c), the
        // expect stays; his pr252 of Dec 13, 2026, 12:51 AM MT on the keeper's row O577: it stands for both
        // rides, and no OR clause is laid here, for it would turn green a ride that measures nothing of the
        // Warchief. These rides run under WARCHIEF_RIDES=1 alone and are no red of `npm test`.
        if (!UNKEPT) expect(f.fightFrom).toBeGreaterThan(0);
        // BUILD-33 point 7, over the whole level and its fight: the net catches nothing.
        expect(f.caught, 'the standard\'s body made again by the role').toBe(0);
        expect(f.lost, 'the standard\'s body killed round the frame').toBe(0);
      }, MEASURED_RIDE_MS);
    }
  }
});
