// How many bodies a land's Summoner raises in one cast, and which (views.rosterRaises, `rosterRaise(body)`): the
// count the body's own roster line names, where the behaviour's card says "up to two ... unless the roster names
// three" (game-plan/ENEMIES-behaviours.md, Raise, When). No name and no count is typed here: each expected one is
// read from the roster body's own lines in the data and from the view of the card's two counts.
import { describe, expect, it } from 'vitest';
import { rosterRaise, rosters, summonerRaiseCount, views } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';

const prov = (viewsProvenance as unknown as { rosterRaises: { file: string; line: number; where: string; bodies: Record<string, { file: string; line: number }> } }).rosterRaises;
const bodies = rosters.flatMap((land) => land.bodies.map((body) => ({ land: land.number, body, others: land.bodies })));

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the bodies a roster Summoner raises', () => {
  const order = views.rosterRaises.order;
  it('gives each Summoner the count and the body of its own attack line', () => {
    expect(order.length).toBeGreaterThan(0);
    for (const name of order) {
      const r = rosterRaise(name)!;
      const own = bodies.find((b) => b.body.name === name)!;
      expect(r, name).not.toBeNull();
      expect(r.land, name).toBe(own.land);
      const line = Object.values(own.body.lines).find((l) => l.raw.includes(r.words));
      expect(line, name).toBeDefined();
      expect(own.others.some((b) => b.name === r.raised), name).toBe(true);
      expect(r.words.endsWith(r.raised) || r.words.endsWith(r.raised + 's'), name).toBe(true);
      expect(r.count, name).toBe(summonerRaiseCount(r.named));
      expect(prov.bodies[name]!.line, name).toBeGreaterThan(0);
    }
  }, READS_MADE_DATA_MS);

  it('holds every body of the Summoner\'s behaviour alone, and no other', () => {
    const behaviour = bodies.find((b) => b.body.name === order[0])!.body.fields['Behaviour']!.raw;
    const all = bodies.filter((b) => b.body.fields['Behaviour']?.raw === behaviour).map((b) => b.body.name);
    expect(order).toEqual(all);
  }, READS_MADE_DATA_MS);

  it('is null for a body that raises none, and the two counts of the card both stand among the Summoners', () => {
    const none = bodies.find((b) => !order.includes(b.body.name as never))!.body.name;
    expect(rosterRaise(none)).toBeNull();
    const counts = new Set(order.map((n) => rosterRaise(n)!.count));
    expect(counts.has(summonerRaiseCount(false))).toBe(true);
    expect(counts.has(summonerRaiseCount(true))).toBe(true);
  }, READS_MADE_DATA_MS);
});
