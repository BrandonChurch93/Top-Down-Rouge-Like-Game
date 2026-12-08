// What the game's own count of a Summoner's cast gives beside the data's view (views.rosterRaises,
// `rosterRaise(body)`). The enemies' hand (src/sim/enemies/summoner.ts, `castCount`) says of itself: "A stand-in
// until the data names the count on the body": it searches the roster's line for the other count's word before
// the swarm body's name. The data names the count on the body. This test measures that the two agree for every
// Summoner of the rosters, so that the hand may ask the data on a measured line. No name and no count is typed
// here: the bodies are the view's own order, the card is the one the hand names for the body.
import { describe, expect, it } from 'vitest';
import { rosterRaise, rosters, views } from '../../src/data/index';
import { buildData } from '../../src/sim/contract/data';
import type { Ctx, Enemy } from '../../src/sim/contract/index';
import { bodyId } from '../../src/sim/enemies/bodies';
import { castCount, summonerCard, swarmBody } from '../../src/sim/enemies/summoner';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data.
const READS_MADE_DATA_MS = 60_000;

describe('the count of a Summoner\'s cast: the hand\'s stand-in beside the data\'s view', () => {
  const data = buildData();
  const ctx = { data } as unknown as Ctx;
  const order = views.rosterRaises.order;
  const landOf = (name: string) => rosters.find((l) => l.bodies.some((b) => b.name === name))!;
  const regular = (name: string): Enemy => ({ body: bodyId(data, landOf(name).code, name), owner: 'enemies', form: 'regular', ai: {} }) as unknown as Enemy;

  it('gives every Summoner of the rosters the count the view names for it', () => {
    expect(order.length).toBeGreaterThan(0);
    const told: Record<string, [number, number]> = {};
    for (const name of order) {
      const e = regular(name);
      told[name] = [castCount(ctx, e, summonerCard(ctx, e)), rosterRaise(name)!.count];
    }
    for (const name of order) expect(told[name]![0], `${name}: the hand's count beside the view's (${JSON.stringify(told)})`).toBe(told[name]![1]);
  }, READS_MADE_DATA_MS);

  it('adds for every Summoner the body the view names as raised', () => {
    for (const name of order) {
      const land = landOf(name);
      expect(swarmBody(ctx, bodyId(data, land.code, name)), name).toBe(bodyId(data, land.code, rosterRaise(name)!.raised));
    }
  }, READS_MADE_DATA_MS);
});
