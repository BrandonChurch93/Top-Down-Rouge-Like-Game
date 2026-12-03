// The standard struck in a ridden fight (the manager's ruling BUILD-21, Dec 3, 2026, 2:27 AM MT): the
// Skull-Banner Warchief in the real loop with the real weapons, enemies and rider and the bed's riders, on
// the test's own host in the frame's place. warlord-ride.ts says what the host is, what it is not, and why
// no ride of the Warchief's own level exists yet.
//
// The first tests are short rides and run with every `npm test`. The measures for the manager (the bed's
// riders from the level's start to its last fight, in both forms) take about a minute a ride: they run with
// WARCHIEF_RIDES=1 and print a line each (`RIDE ...`); work/reports/boss_roles_builder.md holds the lines.
import { describe, expect, it } from 'vitest';
import { ticksOf } from '../../../src/sim/contract/index';
import { AwayRider, BED_SEEDS, EveryTickRider } from '../integration/bed';
import type { BedRider } from '../integration/bed';
import { AtTheStandard, rideTheWarchief } from './warlord-ride';
import type { RideFacts } from './warlord-ride';

const SEED = BED_SEEDS[0];
const FORMS = ['plain', 'strong'] as const;

/** The fight of a short ride, in seconds: a length of the test, long enough for the first Call to Arms and a hit. */
const SHORT_S = 40;
/** The fight of a measured ride, in seconds: a length of the test. */
const LONG_S = Number(process.env['WARCHIEF_RIDE_S'] ?? 180);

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
  return `${f.form}, ${f.rider}, seed ${f.seed}: ${f.end} after ${s(f.fightTicks)} s of fight; the Warchief at ${pct(f.chiefLeft)} (${f.chiefHits} hits on it, ${f.rises} rises); `
    + `carried ${f.carried.join(' + ')}; circles ${f.standardR} L the standard, ${f.chiefR} L the Warchief; bars [${bars}]; `
    + `hits on the standard ${f.hits.length} {${[...by].map(([w, c]) => `${w} ${c.hits}, ${c.alone} of them with no hit of it on the Warchief that tick`).join('; ')}}; `
    + `the standard a target for ${s(f.targetTicks)} s, the Warchief on its point for ${s(f.onPointTicks)} s of them; hits on the standard while the Warchief stood on its point ${onPoint.length}, `
    + `${onPoint.filter((h) => !h.withChief).length} of them with no hit of that weapon on the Warchief that tick`;
}

describe('the standard in a ridden fight (the real loop, the real weapons; the test\'s host in the frame\'s place)', () => {
  for (const form of FORMS) {
    it(`${form}: a knight who rides at the planted standard with what he starts with strikes it, and the role reads the hit off its body`, () => {
      const f = rideTheWarchief(form, 'at the standard', SEED, new AtTheStandard(new EveryTickRider(SEED)), { capS: SHORT_S, atOnce: true });
      console.log(`RIDE (short) ${line(f)}`);
      expect(f.fightFrom).toBeGreaterThan(0);
      // The standard was planted, a target, and the knight's weapon reached it through enemies.damage.
      expect(f.bars.length).toBeGreaterThan(0);
      expect(f.hits.length).toBeGreaterThan(0);
      for (const h of f.hits) expect(h.dealt).toBeGreaterThan(0);
      // Every hit is on the bar: what the bar lost is what the hits dealt.
      expect(f.bars.reduce((sum, b) => sum + b.hits, 0)).toBe(f.hits.length);
    }, 120_000);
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
        const f = rideTheWarchief(form, name, SEED, make(SEED), { capS: LONG_S });
        console.log(`RIDE ${line(f)}`);
        expect(f.fightFrom).toBeGreaterThan(0);
      }, 900_000);
    }
  }
});
