// How many roles a block of a level may hold (views.roleCaps, accessor roleCaps()), asked for by the enemies
// agent on Dec 3, 2026 so that the director reads the counts from data. Every expected value is read from the
// made data and its provenance; none is typed.
import { describe, expect, it } from 'vitest';
import { roleCaps, views } from '../../src/data';
import viewsProvenance from '../../src/data/provenance/views.json';

interface Named { file: string; line: number; how: string; raw?: string; words: string }
const prov = (viewsProvenance as unknown as { roleCaps: { file: string; line: number; how: string; where: string; names: Record<string, Named> } }).roleCaps;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('how many roles a block of a level may hold', () => {
  const caps = roleCaps();

  it('is the view, each number a whole one with its file, its line and the plan\'s own word', () => {
    expect(caps).toBe(views.roleCaps);
    expect(prov.file).toBeTruthy();
    expect(prov.line).toBeGreaterThan(0);
    expect(prov.how).toBeTruthy();
    const numbers: [string, number][] = [
      ['lessonRegularRoles', caps.lessonRegularRoles], ['ordinaryBlockRoles', caps.ordinaryBlockRoles], ['capstoneBlockRoles', caps.capstoneBlockRoles],
      ['capstoneLevels.from', caps.capstoneLevels.from], ['capstoneLevels.to', caps.capstoneLevels.to], ['eventRolePlaces', caps.eventRolePlaces],
    ];
    expect(numbers.map(([n]) => n).sort()).toEqual(Object.keys(prov.names).filter((n) => prov.names[n]!.raw !== undefined).sort());
    for (const [name, value] of numbers) {
      const p = prov.names[name]!;
      expect(Number.isInteger(value), name).toBe(true);
      expect(value, name).toBeGreaterThan(0);
      expect(p.line, name).toBeGreaterThan(0);
      expect(p.words.includes(p.raw!), name).toBe(true);
      expect([caps.words.caps, caps.words.event], name).toContain(p.words);
    }
    expect(caps.capstoneLevels.from).toBeLessThanOrEqual(caps.capstoneLevels.to);
  }, READS_MADE_DATA_MS);

  it('carries the plan\'s two sentences and the kinds that take a place, as the minute pattern\'s clause of the same line words them', () => {
    const clauses = (viewsProvenance as unknown as { minutePattern: { clauses: Record<string, number> } }).minutePattern.clauses;
    const name = Object.keys(clauses).find((n) => clauses[n] === prov.line)!;
    const raw = views.minutePattern.clauses.find((c) => c.name === name)!.raw;
    expect(raw).toContain(caps.words.caps);
    expect(raw).toContain(caps.words.event);
    expect(caps.eventKinds.length).toBeGreaterThan(0);
    for (const kind of caps.eventKinds) expect(caps.words.event, kind).toContain(kind);
  }, READS_MADE_DATA_MS);
});
