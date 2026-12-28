// The views of config/showcase.json held against the gate's own reader (tools/lib/gate2.mjs, viewStands and
// readJudged's use of it): a view the capture's set has written is set to the gate too, or not set at all;
// none stands "set in part", which the gate holds a fault at every gate. The capture's own check passed a
// clip of a route by its route and never asked the gate's reader: the whole gate's step JUDGED read
// "1 view set in part: screens-menus.clip (level, second)" on main 6315bbcc (Dec 7, 2026, 4:54 AM MT).
// No browser is opened here and no ride is played.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { levelsOfData, viewStands } from '../../tools/lib/gate2.mjs';
import { FOLDER, PLAN, isRouteRule, routeOfRule, viewsSet } from '../../tools/judged.mjs';
import { ROUTE_LEVEL_SECOND, configWindows, kindOf, viewLacks } from '../../tools/lib/views-read.mjs';

/** The time a test of this file may take, in milliseconds: a number of this file's own; its tests read carried files. */
const GATE_READ_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: GATE_READ_LIMIT_MS, hookTimeout: GATE_READ_LIMIT_MS });

const ROOT = join(import.meta.dirname, '../..');
type View = Record<string, unknown> | null;
type Config = { windows: Record<string, unknown>; units: Record<string, { views?: Record<string, View> | null }> };
type Stands = { kind: 'ride' | 'screen' | null; set: boolean; part: boolean; lacks: string[] };
const cfg = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as Config;
/** The gate's own words for the windows and the levels (tools/gate.mjs, the step JUDGED). */
const windows = Object.keys(cfg.windows).filter((k) => cfg.windows[k] !== null && typeof cfg.windows[k] === 'object');
const levels = (levelsOfData(JSON.parse(readFileSync(join(ROOT, 'src/data/levels.json'), 'utf8'))) as { levels: string[] }).levels;
const stands = (v: View): Stands => viewStands(v, { windows, levels }) as Stands;
/** The unit of the film is read by no step of the judged list (tools/gate.mjs, `film`). */
const FILM = 'film';
const views = Object.entries(cfg.units).filter(([id]) => id !== FILM).flatMap(([id, u]) => Object.entries(u.views ?? {}).map(([name, view]) => ({ id, name, view })));

describe('the views of the config, read by the gate\'s own reader', () => {
  it('holds none set in part: a view that names a seed or a screen names its other words too', () => {
    expect(views.length).toBeGreaterThan(0);
    expect(levels.length).toBeGreaterThan(0);
    const inPart = views.filter((v) => stands(v.view).part).map((v) => `${v.id}.${v.name} (${stands(v.view).lacks.join(', ')})`);
    expect(inPart).toEqual([]);
  });

  it('reads as set every view the capture\'s own reader holds whole, and as not set every view it holds to lack a word', () => {
    const names = Object.keys(configWindows(cfg));
    for (const v of views) {
      const whole = viewLacks({ name: v.name, kind: kindOf(v.name), view: v.view }, names).length === 0;
      expect(stands(v.view).set, `${v.id}.${v.name}`).toBe(whole);
    }
  });

  it('reads a clip of a route, as the set writes it, as a view of a ride that is set: its seed, the level its route enters and that level\'s first second', () => {
    const plan = PLAN as Record<string, { views: Record<string, string>; clipSeconds?: number }>;
    const routed = Object.entries(plan).flatMap(([unit, p]) => Object.entries(p.views).filter(([, rule]) => isRouteRule(rule)).map(([view, rule]) => ({ unit, view, rule, p })));
    expect(routed.length).toBeGreaterThan(0);
    const [window] = windows as [string];
    const [level] = levels as [string];
    for (const { unit, view, rule, p } of routed) {
      const open = { units: { [unit]: { views: { [view]: { window: null, shows: 'the table\'s words', seed: null, level: null, second: null, lengthSeconds: null, replay: null, waitsOn: 'someone' } } } } };
      const found = { window, rule, route: routeOfRule(rule), seed: 7, lengthSeconds: p.clipSeconds, level, walked: [] };
      const set = (viewsSet(unit, open, { [view]: found }, FOLDER) as Record<string, View>)[view]!;
      expect(set.level).toBe(level);
      expect(set.second).toBe(ROUTE_LEVEL_SECOND);
      expect(stands(set), `${unit}.${view}`).toEqual({ kind: 'ride', set: true, part: false, lacks: [] });
      // The gate's reader finds the fault where the level is one the data does not hold, or is none.
      expect(stands({ ...set, level: 'no-such-level' }).part).toBe(true);
      expect(stands({ ...set, level: null, second: null }).lacks).toEqual(['level', 'second']);
    }
  });
});
