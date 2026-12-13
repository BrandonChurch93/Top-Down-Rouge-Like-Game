// The plan of a land beyond the first in `node tools/judged.mjs`: which units of the config stand for a land of
// the data, the plan each rides, the levels its views name, and the units the command sets. No ride is in this
// file: the rides are the command's (`--set <unit> --trial <dir>`).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { ALL, LAND_BEYOND_RIDER, LAND_PLAN, PLAN, apartOf, askOf, firstBossRowOf, landOf, landOfUnit, levelOfWord, levelWordOf, levelsOfUnit, planOf, plannedUnits, unitsAsked, windowsOfUnit } from '../../tools/judged.mjs';
import * as sim from '../../src/sim/index';
import { levelFactsOf } from '../../bots/command';
import { RIDER_NAMES } from '../../bots/plan';
import { everyLevel } from '../../bots/levels-ride';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: its tests read carried files (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 for such a
 * test, none on the runner's own limit).
 */
const READ_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: READ_LIMIT_MS, hookTimeout: READ_LIMIT_MS });

const ROOT = join(import.meta.dirname, '../..');
type View = Record<string, unknown> | null;
type Config = { seed: number; units: Record<string, { name?: string; views?: Record<string, View> }> };
type Plan = { rider: string; views: Record<string, string>; clipSeconds?: number; level?: Record<string, string>; apart?: Record<string, { rider: string }>; apartSaid?: string };
const cfg = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as Config;
const data = sim.buildData();
const first = sim.firstRideStart(data).level;
const plan = PLAN as Record<string, Plan>;
const lands = data.tables.levels as { name: string; number: number }[];
/** The units of the config whose name is a land's of the data, in the config's order. */
const landUnits = Object.entries(cfg.units).filter(([, u]) => lands.some((l) => l.name === u.name)).map(([id]) => id);
const beyond = landUnits.filter((u) => u !== LAND_PLAN);
const levelsOfLand = (name: string): string[] => everyLevel({ ...data, tables: { ...data.tables, levels: data.tables.levels.filter((l) => l.name === name) } });
const lordOf = (l: string): boolean => levelFactsOf(l as Parameters<typeof levelFactsOf>[0], data).lord;

describe('the units of the config that stand for a land', () => {
  it('every land of the data has one unit of the config, by its name, and the plan\'s land unit is the first land\'s', () => {
    expect(landUnits.length).toBe(lands.length);
    expect(new Set(landUnits.map((u) => cfg.units[u]!.name)).size).toBe(lands.length);
    expect(landUnits).toContain(LAND_PLAN);
    expect(Object.hasOwn(plan, LAND_PLAN)).toBe(true);
    expect(levelsOfLand(cfg.units[LAND_PLAN]!.name!)).toContain(first);
    expect(beyond.length).toBe(lands.length - 1);
  });

  it('landOfUnit gives the land of the data whose name the unit carries, and null for a unit of no land', () => {
    for (const unit of landUnits) expect(landOfUnit(unit, cfg, data)?.name, unit).toBe(cfg.units[unit]!.name);
    const others = Object.keys(cfg.units).filter((u) => !landUnits.includes(u));
    expect(others.length).toBeGreaterThan(0);
    for (const unit of others) expect(landOfUnit(unit, cfg, data), unit).toBeNull();
    expect(landOfUnit('no_such_unit', cfg, data)).toBeNull();
  });
});

describe('the plan of a land beyond the first', () => {
  it('a unit with a plan of its own keeps it, and a unit of no plan has none', () => {
    for (const unit of Object.keys(plan)) expect(planOf(unit), unit).toBe(plan[unit]);
    expect(planOf('no_such_unit')).toBeUndefined();
    for (const unit of Object.keys(cfg.units)) if (!Object.hasOwn(plan, unit) && !landUnits.includes(unit)) expect(planOf(unit), unit).toBeUndefined();
  });

  it('each land beyond the first rides the first land\'s plan: the same rules, levels\' words, clip and view apart; its rider is the rider of the expected purchases', () => {
    const base = plan[LAND_PLAN]!;
    expect(RIDER_NAMES).toContain(LAND_BEYOND_RIDER);
    expect(LAND_BEYOND_RIDER).not.toBe(base.rider);
    for (const unit of beyond) {
      const p = planOf(unit) as Plan;
      expect(p, unit).toBeDefined();
      expect(p.rider, unit).toBe(LAND_BEYOND_RIDER);
      expect(p.views, unit).toEqual(base.views);
      expect(p.level, unit).toEqual(base.level);
      expect(p.clipSeconds, unit).toBe(base.clipSeconds);
      expect(p.apart, unit).toEqual(base.apart);
      expect(p.apartSaid, unit).toBe(base.apartSaid);
      for (const view of Object.keys(base.views)) {
        expect(levelWordOf(unit, view), `${unit}.${view}`).toBe(levelWordOf(LAND_PLAN, view));
        expect(apartOf(unit, view), `${unit}.${view}`).toEqual(apartOf(LAND_PLAN, view));
        expect(askOf(unit, data.stepHz, view), `${unit}.${view}`).toEqual(askOf(LAND_PLAN, data.stepHz, view));
      }
    }
  });

  it('the config holds every view of the plan for each land, and each has a window', () => {
    for (const unit of beyond) {
      const windows = windowsOfUnit(unit, cfg) as Record<string, string>;
      expect(Object.keys(windows), unit).toEqual(Object.keys(plan[LAND_PLAN]!.views));
      for (const [view, window] of Object.entries(windows)) expect(typeof window, `${unit}.${view}`).toBe('string');
      expect(windows, unit).toEqual(windowsOfUnit(LAND_PLAN, cfg));
    }
  });
});

describe('the levels a land\'s views ride', () => {
  it('levelsOfUnit gives the levels of the unit\'s own land in the data\'s order: the first land\'s for the plan\'s land unit, another land\'s for each other', () => {
    expect(levelsOfUnit(LAND_PLAN, cfg, data, everyLevel)).toEqual(landOf(data, everyLevel, first));
    const seen = new Set<string>();
    for (const unit of landUnits) {
      const levels = levelsOfUnit(unit, cfg, data, everyLevel) as string[];
      expect(levels, unit).toEqual(levelsOfLand(cfg.units[unit]!.name!));
      expect(levels.length, unit).toBeGreaterThan(0);
      for (const l of levels) { expect(seen.has(l), l).toBe(false); seen.add(l); }
    }
    expect([...seen]).toEqual(everyLevel(data));
  });

  it('a unit of no land is refused in a plain sentence', () => {
    const other = Object.keys(cfg.units).find((u) => !landUnits.includes(u))!;
    expect(() => levelsOfUnit(other, cfg, data, everyLevel)).toThrow(new RegExp(`The unit ${other} .*names no land of the data`));
    expect(() => levelsOfUnit('no_such_unit', cfg, data, everyLevel)).toThrow(/There is no unit "no_such_unit"/);
  });

  it('each word of the plan names a level of the unit\'s own land, in every land: its first where the plan gives no word, its middle, the first that ends with its lord', () => {
    const base = plan[LAND_PLAN]!;
    for (const unit of beyond) {
      const levels = levelsOfUnit(unit, cfg, data, everyLevel) as string[];
      expect(levels).not.toContain(first);
      for (const view of Object.keys(base.views)) {
        const word = levelWordOf(unit, view);
        const ridden = levelOfWord(word, levels[0], levels, lordOf, firstBossRowOf(data)) as string;
        expect(levels, `${unit}.${view}`).toContain(ridden);
        if (word === undefined) expect(ridden, `${unit}.${view}`).toBe(levels[0]);
        // The same place in its land as the first land's view has in the first land.
        const firstLands = landOf(data, everyLevel, first) as string[];
        const inFirst = levelOfWord(levelWordOf(LAND_PLAN, view), first, firstLands, lordOf, firstBossRowOf(data)) as string;
        if (lordOf(inFirst)) expect(lordOf(ridden), `${unit}.${view}`).toBe(true);
        else expect(levels.indexOf(ridden), `${unit}.${view}`).toBe(firstLands.indexOf(inFirst));
      }
    }
  });
});

describe('the units the command sets', () => {
  it('`all` is the units with a plan of their own, as before: no land beyond the first rides with it', () => {
    expect(unitsAsked(ALL, cfg, data)).toEqual(Object.keys(plan));
    for (const unit of beyond) expect(unitsAsked(ALL, cfg, data)).not.toContain(unit);
  });

  it('a land beyond the first is set by its name, alone or with others', () => {
    for (const unit of beyond) expect(unitsAsked(unit, cfg, data)).toEqual([unit]);
    expect(unitsAsked(`${LAND_PLAN}, ${beyond[0]}`, cfg, data)).toEqual([LAND_PLAN, beyond[0]]);
  });

  it('a unit with no plan is refused in a plain sentence that names the units there are', () => {
    const none = Object.keys(cfg.units).find((u) => !Object.hasOwn(plan, u) && !landUnits.includes(u))!;
    expect(() => unitsAsked(none, cfg, data)).toThrow(new RegExp(`it has no plan for "${none}" yet`));
    expect(() => unitsAsked(none, cfg, data)).toThrow(new RegExp(beyond.join(', ')));
    expect(() => unitsAsked('', cfg, data)).toThrow(/This command sets/);
    // A name that begins as a land's unit does and is no unit of the config.
    const stray = `${LAND_PLAN}${LAND_PLAN}`;
    expect(() => unitsAsked(stray, cfg, data)).toThrow(new RegExp(`it has no plan for "${stray}" yet`));
  });

  it('plannedUnits is every unit the command can set or check: the plan\'s own, then the lands beyond the first in the config\'s order', () => {
    expect(plannedUnits(cfg, data)).toEqual([...Object.keys(plan), ...beyond]);
  });
});
