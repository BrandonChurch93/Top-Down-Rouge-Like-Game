// The minute pattern inside a level (views.minutePattern and minuteRows; the lead's order of Dec 3, 2026,
// 4:57 PM MT, the shape by the enemies' agent's mail of 5:05 PM MT). No role, no start and no word of a row is
// typed here: each is held against the view's own provenance, the settings and the rosters in the data.
import { describe, expect, it } from 'vitest';
import { minuteRows, rosters, settingNumber, views } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';

const prov = (viewsProvenance as unknown as { minutePattern: {
  file: string; line: number; headingLine: number; where: string; how: string; handRows: number;
  rows: { line: number; whereLines: number[][] }[];
} }).minutePattern;
const pattern = views.minutePattern;
const runs = [minuteRows('run'), minuteRows('lord')] as const;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the minute pattern inside a level', () => {
  it('names its file, its line, its hand rows and how it was read, a line of the plan for every row', () => {
    expect(prov.file).toMatch(/\.md$/);
    expect(prov.where).toMatch(/\.where\.tsv$/);
    expect(prov.how.length).toBeGreaterThan(0);
    expect(prov.headingLine).toBeLessThan(prov.line);
    expect(prov.rows.length).toBe(pattern.rows.length);
    prov.rows.forEach((r, i) => {
      expect(r.line).toBeGreaterThan(i === 0 ? prov.line : prov.rows[i - 1]!.line);
      expect(r.whereLines.length).toBe(pattern.columns.length);
    });
    expect(new Set(prov.rows.flatMap((r) => r.whereLines.flat())).size).toBe(prov.handRows);
  }, READS_MADE_DATA_MS);

  it('gives the two runs by the settings of their lengths: the levels below the last and the last, a run of the first as long as level_length_s and of the second as long as lord_level_length_s', () => {
    expect(pattern.columns.length).toBe(runs.length);
    const [run, lord] = pattern.columns;
    expect(run!.lengthSetting).toBe('level_length_s');
    expect(lord!.lengthSetting).toBe('lord_level_length_s');
    for (const c of pattern.columns) expect(c.lengthS).toBe(settingNumber(c.lengthSetting));
    expect(run!.levels.from).toBeLessThan(run!.levels.to);
    expect(lord!.levels.from).toBe(run!.levels.to + 1);
    expect(lord!.levels.to).toBe(lord!.levels.from);
    expect(minuteRows('run')).toBe(pattern.runs[0]);
    expect(minuteRows('lord')).toBe(pattern.runs[1]);
  }, READS_MADE_DATA_MS);

  it('gives each run its rows in written order from nought to the run\'s end, every level of the run at every start, a row of no arrivals last and no other', () => {
    runs.forEach((rows, c) => {
      const col = pattern.columns[c]!;
      expect(rows[0]!.startS).toBe(0);
      expect(rows[rows.length - 1]!.startS).toBe(col.lengthS);
      rows.forEach((r, i) => {
        if (i > 0) expect(r.startS).toBeGreaterThanOrEqual(rows[i - 1]!.startS);
        expect(r.only === null).toBe(i < rows.length - 1);
        expect(r.slots.length > 0).toBe(r.only === null);
        expect(r.raw.length).toBeGreaterThan(0);
      });
      for (const s of new Set(rows.map((r) => r.startS))) {
        const parts = rows.filter((r) => r.startS === s);
        expect(parts[0]!.levels.from).toBe(col.levels.from);
        expect(parts[parts.length - 1]!.levels.to).toBe(col.levels.to);
        parts.forEach((p, i) => { if (i > 0) expect(p.levels.from).toBe(parts[i - 1]!.levels.to + 1); });
        // the rows of the table that the run has stand a row apart by the same seconds
        expect(pattern.rows.some((row) => row.startS === s && !row.cells[c]!.notInRun)).toBe(true);
      }
      expect(rows.length).toBe(pattern.rows.reduce((n, row) => n + (row.cells[c]!.notInRun ? 0 : Math.max(1, row.cells[c]!.branches.length)), 0));
    });
  }, READS_MADE_DATA_MS);

  it('names in every slot a role that a body of the rosters bears or a lesson of the clause, no alternative twice in a slot', () => {
    const borne = new Set(rosters.flatMap((l) => l.bodies.map((b) => b.fields.Behaviour?.raw)));
    const named = new Set<string>();
    for (const rows of runs) for (const r of rows) for (const s of r.slots) {
      expect(s.alternatives.length).toBeGreaterThan(0);
      expect(new Set(s.alternatives.map((a) => a.role)).size).toBe(s.alternatives.length);
      for (const a of s.alternatives) {
        named.add(a.role);
        if ((pattern.lessons as string[]).includes(a.role)) continue;
        expect((pattern.roles as string[]).includes(a.role), a.role).toBe(true);
        expect(borne.has(a.role), a.role).toBe(true);
      }
    }
    for (const l of pattern.lessons) expect(named.has(l), l).toBe(true);
    for (const r of [...pattern.supports, ...pattern.emptyRequiredSlot]) expect(pattern.roles.includes(r), r).toBe(true);
    expect(new Set(pattern.roles).size).toBe(pattern.roles.length);
  }, READS_MADE_DATA_MS);

  it('marks a row only by words its cell holds: an event takes a slot the row has, a row of no optional third slot has none, a quiet end has its name and its seconds', () => {
    for (const rows of runs) for (const r of rows) {
      if (r.noOptionalThird) expect(r.slots.every((s) => !s.optional)).toBe(true);
      if (r.ifScheduled) expect(r.bossFirst).toBe(true);
      expect(r.quietLast === null).toBe(r.quietLastS === null);
      if (r.quietLast !== null) expect(r.raw).toContain('`' + r.quietLast + '` ' + String(r.quietLastS) + ' s');
      if (r.event === null) continue;
      expect(r.raw).toContain(r.event.kind);
      if (typeof r.event.slot === 'number') {
        expect(r.event.slot).toBeGreaterThanOrEqual(1);
        expect(r.event.slot).toBeLessThanOrEqual(r.slots.length);
        expect(r.event.body).toBeNull();
      } else {
        expect(r.event.body).not.toBeNull();
        expect(r.raw).toContain(r.event.body!);
      }
    }
    const marks = runs.flatMap((rows) => rows.map((r) => [r.bossFirst, r.eliteInWave, r.oneSupport, r.safeGap, r.noNewRole, r.event !== null]));
    // every mark the rows carry stands at one row at least
    marks[0]!.forEach((_, i) => expect(marks.some((m) => m[i])).toBe(true));
  }, READS_MADE_DATA_MS);
});
