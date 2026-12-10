// THE FIRST MEETINGS OF A LEVEL IN THEIR WRITTEN ORDER (asked by the Land 2 team, the elites' builder's line of
// Dec 9, 2026, 2:45 PM MT: "the data carries no first-meeting entry of a level in its written order ... so the
// director takes the roster's order and LA2.4 teaches the Summoner at 60 s before the Flier at 180 s").
//
// THE PLAN: game-plan/ENEMIES-behaviours.md, under "First meetings in the ten levels of each land": "In each
// two-item cell the comma is order, not simultaneity" and the table of the lands by the levels (LA2, L4:
// "Flier, Summoner"); under "The minute pattern inside a level": "`Lesson A` means the first new regular role
// in that level's first-meeting entry ...; `Lesson B` means the second."
//
// WHAT IS ASKED:
//   1. the view holds every cell of the plan's own table, read here again from the plan's line: a land for
//      each row, a level for each column, the cell's words, and its roles in the order the words give them;
//   2. the roles of an entry are the roles the land's roster first meets on that level, whatever the roster's
//      order (the two places of the plan agree on who, and the table alone says in which order); an event's
//      entry names the event and the role its bodies bear, and the roster bears it as an event on that level;
//   3. the readers give an entry by land and level, null for a level the table has no column for, and stop
//      for a land the table has no row for.
// No land, level, role or word of the game is typed here: all are read from the plan's file and the made data.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { firstMeeting, firstMeetingRoles, rosters, views } from '../../src/data/index';
import type { FirstMeeting } from '../../src/data/index';
import provenance from '../../src/data/provenance/views.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data and
// one file of the plan from the disk.
const READS_MADE_DATA_MS = 60_000;

interface Prov { file: string; line: number; table: number; orderLine: number; rows: Record<string, number> }
const prov = (provenance as unknown as { firstMeetings: Prov }).firstMeetings;
const view = views.firstMeetings;
const cellsOf = (line: string): string[] => line.split('|').slice(1, -1).map((c) => c.trim());
const byCode = view.lands as Record<string, { levels: FirstMeeting[] } | undefined>;

describe('the first meetings of a level in their written order (views.firstMeetings)', () => {
  it('holds every cell of the plan\'s own table: a land a row, a level a column, the roles in the words\' order', () => {
    const plan = readFileSync(prov.file, 'utf8').split('\n');
    expect(plan[prov.line - 1]!.replace(/^#+ /, '')).toBe(view.heading);
    // the sentence that makes the comma an order stands on the line the provenance names
    expect(plan[prov.orderLine - 1]).toContain(view.orderWords);
    expect(view.orderWords.length).toBeGreaterThan(0);
    const header = cellsOf(plan[prov.table - 1]!);
    expect(view.columns.map((c) => c.name)).toEqual(header.slice(1));
    expect(view.columns.length).toBeGreaterThan(0);
    view.columns.forEach((c, i) => {
      // a column is a level, counted from the first, and its name opens with it
      expect(c.level).toBe(i + 1);
      expect(c.name.startsWith(`L${c.level}, `), c.name).toBe(true);
      expect(c.name).toBe(`L${c.level}, ${c.words}`);
    });
    expect(view.order.length).toBeGreaterThan(0);
    expect(Object.keys(view.lands).sort()).toEqual([...view.order].sort());
    expect(Object.keys(prov.rows).sort()).toEqual([...view.order].sort());
    // the rows stand one under another from the table's first, in the view's order
    view.order.forEach((land, i) => {
      const line = prov.rows[land]!;
      expect(line, land).toBe(prov.table + 2 + i);
      const cells = cellsOf(plan[line - 1]!);
      expect(cells[0], land).toBe(land);
      const levels = view.lands[land]!.levels;
      expect(levels.map((e) => e.level), land).toEqual(view.columns.map((c) => c.level));
      levels.forEach((e, n) => {
        const cell = cells[n + 1]!, at = `${land} level ${e.level}: "${cell}"`;
        expect(e.raw, at).toBe(cell);
        if (e.event === null) {
          expect(e.roles.length, at).toBeGreaterThan(0);
          expect(e.roles, at).toEqual(cell.split(',').map((w) => w.trim()));
        } else {
          expect(e.roles, at).toEqual([]);
          expect(cell.startsWith(e.event.name), at).toBe(true);
          expect(cell.endsWith(`(${e.event.role})`), at).toBe(true);
        }
        for (const role of [...e.roles, ...(e.event ? [e.event.role] : [])]) expect(views.minutePattern.roles as string[], at).toContain(role);
      });
    });
  }, READS_MADE_DATA_MS);

  it('names, level by level, the roles the land\'s roster first meets there, and the roster\'s order is not asked', () => {
    const regular = new Set(views.minutePattern.roles as string[]);
    let entries = 0, otherOrder = 0;
    for (const land of rosters) {
      expect(view.order, land.code).toContain(land.code);
      const last = view.columns[view.columns.length - 1]!.level;
      const byLevel = new Map<number, { roles: string[]; events: string[] }>();
      for (const body of land.bodies) {
        const behaviour = body.fields['Behaviour']!.raw, level = body.fields['First met']!.level as number;
        const at = byLevel.get(level) ?? { roles: [], events: [] };
        byLevel.set(level, at);
        const event = /^(.+) \(event\)$/.exec(behaviour);
        if (regular.has(behaviour)) at.roles.push(behaviour);
        else if (event && regular.has(event[1]!)) at.events.push(event[1]!);
      }
      for (const [level, met] of byLevel) {
        const e = firstMeeting(land.code, level), at = `${land.code} level ${level}`;
        if (met.roles.length + met.events.length === 0) continue;
        // a role of the waves is first met on a level the table has a column for
        expect(level, at).toBeLessThanOrEqual(last);
        expect(e, at).not.toBeNull();
        expect([...e!.roles].sort(), at).toEqual([...new Set(met.roles)].sort());
        expect(e!.event === null ? [] : [e!.event.role], at).toEqual([...new Set(met.events)]);
        expect(firstMeetingRoles(land.code, level), at).toEqual(e!.roles);
        entries++;
        if (e!.roles.join('|') !== [...new Set(met.roles)].join('|')) otherOrder++;
      }
      // and every entry of the land is a level its roster first meets some body of the waves on
      for (const e of byCode[land.code]!.levels) expect((byLevel.get(e.level)?.roles.length ?? 0) + (byLevel.get(e.level)?.events.length ?? 0), `${land.code} level ${e.level}`).toBeGreaterThan(0);
    }
    expect(entries).toBe(view.order.length * view.columns.length);
    // why the view is there: on some level the roster's own order is not the entry's (the Land 2 team's find)
    expect(otherOrder).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);

  it('gives null past the table\'s last level and stops for a land of no row', () => {
    const last = view.columns[view.columns.length - 1]!.level;
    for (const land of view.order) {
      expect(firstMeeting(land, last + 1), land).toBeNull();
      expect(firstMeetingRoles(land, last + 1), land).toEqual([]);
      expect(firstMeeting(land, last), land).not.toBeNull();
    }
    const noLand = `${view.order[0]}${view.order[0]}`;
    expect(view.order).not.toContain(noLand);
    expect(() => firstMeeting(noLand, last)).toThrow(/no row/);
    expect(() => firstMeetingRoles(noLand, last)).toThrow(/no row/);
  }, READS_MADE_DATA_MS);
});
