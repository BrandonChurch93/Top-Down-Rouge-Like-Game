// The child a body of the rosters leaves when it dies (views.rosterChildren; asked by the elites' agent on Dec 3,
// 2026, 12:55 PM MT, on the manager's BUILD-31 item 7a): the name the body's own line writes, and how many.
// No name and no count is typed here: each expected one is read from the roster body's own lines in the data.
import { describe, expect, it } from 'vitest';
import { rosterChild, rosters, views } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';

const prov = (viewsProvenance as unknown as { rosterChildren: { file: string; line: number; bodies: Record<string, { file: string; line: number; twistLine: number | null }> } }).rosterChildren;
const bodies = rosters.flatMap((land) => land.bodies.map((body) => ({ land: land.number, body })));
const ATTACK = 'Attack on this body', TWIST = 'Land twist';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the children of the roster bodies', () => {
  const order = views.rosterChildren.order;
  it('gives each named body its child by the words of its own attack line: the count first, the name in capitals', () => {
    expect(order.length).toBeGreaterThan(0);
    for (const name of order) {
      const c = rosterChild(name)!;
      const own = bodies.find((b) => b.body.name === name)!;
      expect(c, name).not.toBeNull();
      expect(c.land, name).toBe(own.land);
      expect(own.body.lines[ATTACK]!.raw, name).toContain(c.words);
      expect(Number(c.words.split(' ')[0]), name).toBe(c.count);
      expect(c.words.split(' ').filter((w) => /^[A-Z]/.test(w)).join(' '), name).toBe(c.child);
      expect(c.count, name).toBeGreaterThan(0);
      if (c.twistWords !== null) {
        expect(own.body.lines[TWIST]!.raw, name).toContain(c.twistWords);
        expect(c.twistWords, name).toContain(c.child);
        expect(c.twistWords, name).toContain(` ${c.count} `);
      }
      expect(prov.bodies[name]!.line, name).toBeGreaterThan(0);
      expect(prov.bodies[name]!.twistLine === null, name).toBe(c.twistWords === null);
    }
  }, READS_MADE_DATA_MS);
  it('is null for a body whose lines name no child, and no line of such a body says children', () => {
    const none = bodies.filter((b) => !(order as string[]).includes(b.body.name));
    expect(none.length).toBeGreaterThan(0);
    expect(none.length + order.length).toBe(bodies.length);
    for (const b of none) {
      expect(rosterChild(b.body.name), b.body.name).toBeNull();
      for (const line of Object.values(b.body.lines)) expect(/\bchildren\b/.test(line.raw), b.body.name).toBe(false);
    }
    expect(rosterChild('of no roster')).toBeNull();
  }, READS_MADE_DATA_MS);
  it('keeps the rosters\' own order, and a body of the view stands in one land', () => {
    expect([...order]).toEqual(bodies.map((b) => b.body.name).filter((n) => rosterChild(n) !== null));
    expect(new Set(order).size).toBe(order.length);
  }, READS_MADE_DATA_MS);
});
