// The clip of the menus in `node tools/judged.mjs`: a view the plan gives a route (tools/lib/views-read.mjs,
// CLIP_ROUTES) and no ride. Its rule, its window, the view as the config holds it once set, what the check
// holds the config and the built page's answer against, and its row in the list. No browser is opened here.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { FOLDER, PLAN, ROUTE_RULE, isRouteRule, isScreenRule, replaysNamed, ridesNamed, routeFault, routeOfRule, roadWords, routeRideOf, routeRideWords, routeSeedOf, routeViews, routeWindowOf, viewsSet } from '../../tools/judged.mjs';
import { FINDERS } from '../../tools/lib/judged-find.mjs';
import { judgedRows, rowCells } from '../../tools/lib/judged-list.mjs';
import { CLIP, CLIP_ROUTES, ROUTE_LEVEL_SECOND, configWindows, kindOf, viewLacks } from '../../tools/lib/views-read.mjs';
import { SCREEN_LISTS, replayName } from '../../tools/lib/judged-ride.mjs';

/** The time a test of this file may take, in milliseconds: a number of this file's own; its tests read carried files. */
const READ_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: READ_LIMIT_MS, hookTimeout: READ_LIMIT_MS });

const ROOT = join(import.meta.dirname, '../..');
type View = Record<string, unknown> | null;
type Config = { seed: number; windows: Record<string, unknown>; units: Record<string, { views: Record<string, View>; viewsNote?: string }> };
const real = (): Config => JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as Config;
const windows = configWindows(real()) as Record<string, { width: number; height: number }>;
const names = Object.keys(windows);
const [first, second] = names as [string, string];
type Plan = { rider: string; views: Record<string, string>; clipSeconds?: number; passes?: Record<string, string[]> };
const plan = PLAN as Record<string, Plan>;
const routed = Object.entries(plan).flatMap(([unit, p]) => Object.entries(p.views).filter(([, rule]) => isRouteRule(rule)).map(([view, rule]) => ({ unit, view, rule, p })));
const [one] = routed as [(typeof routed)[number]];
/** A config of one unit with the planned route's view open, its stills in the windows given. */
const cfgOf = (stillWindows: string[], clip: View): Config => ({
  seed: real().seed, windows: real().windows,
  units: { [one.unit]: { views: { ...Object.fromEntries(stillWindows.map((w, i) => [`still${i + 1}`, { window: w, shows: 'a screen', screen: 'a_screen', moment: 'a_moment' }])), [one.view]: clip } } },
});
const open: View = { window: null, shows: 'the table\'s words', seed: null, level: null, second: null, lengthSeconds: null, replay: null, waitsOn: 'someone' };

describe('the rule of a route', () => {
  it('names a route by a word after its mark, and is neither a screen\'s rule nor a ride\'s', () => {
    expect(routeOfRule(`${ROUTE_RULE}some_route`)).toBe('some_route');
    expect(routeOfRule(ROUTE_RULE)).toBeNull();
    expect(routeOfRule('densestCrowd')).toBeNull();
    expect(isRouteRule(`${ROUTE_RULE}some_route`)).toBe(true);
    expect(isScreenRule(`${ROUTE_RULE}some_route`)).toBe(false);
    for (const rule of Object.keys(FINDERS)) expect(isRouteRule(rule), rule).toBe(false);
  });

  it('is planned for a clip alone, of a route of the list, with a length and the screens the table\'s words name, each a screen of the plan\'s lists', () => {
    expect(routed.length).toBeGreaterThan(0);
    const lists = SCREEN_LISTS.map((file: string) => readFileSync(join(ROOT, file), 'utf8')).join('\n');
    for (const { unit, view, rule, p } of routed) {
      expect(kindOf(view), `${unit}.${view}`).toBe('clip');
      expect(view).toBe(CLIP);
      expect(CLIP_ROUTES, `${unit}.${view}`).toContain(routeOfRule(rule));
      expect(p.clipSeconds, unit).toBeGreaterThan(0);
      const passes = p.passes?.[view] ?? [];
      expect(passes.length, `${unit}.${view}`).toBeGreaterThan(0);
      for (const id of passes) expect(lists, id).toContain(`"${id}"`);
    }
  });
});

describe('the window of a route\'s clip', () => {
  const finger = (name: string) => name === second;
  it('is the config\'s where it names one', () => {
    expect(routeWindowOf(one.unit, cfgOf([first, second], { ...open, window: first }), finger)).toBe(first);
  });
  it('is else the window of the unit\'s first still that takes a finger, since the route is pressed on by one', () => {
    expect(routeWindowOf(one.unit, cfgOf([first, second], open), finger)).toBe(second);
    expect(routeWindowOf(one.unit, cfgOf([second, first], open), finger)).toBe(second);
  });
  it('is refused in words where no still of the unit is in a window that takes a finger', () => {
    expect(() => routeWindowOf(one.unit, cfgOf([first], open), finger)).toThrow(/finger/);
  });
});

describe('a route\'s clip as the config holds it once set', () => {
  // A level of the cases' own: no level of the game.
  const found = { window: second, rule: one.rule, route: routeOfRule(one.rule), seed: 7, lengthSeconds: one.p.clipSeconds, level: 'A1.1' };
  const cfg = cfgOf([first, second], open);
  const set = viewsSet(one.unit, cfg, { [one.view]: found }, 'a-folder') as Record<string, Record<string, unknown>>;
  it('holds the window, the route, the seed, the level the route enters, that level\'s first second and the length, keeps the table\'s words, and waits on no one', () => {
    expect(set[one.view]).toEqual({ window: second, shows: 'the table\'s words', seed: 7, level: 'A1.1', second: ROUTE_LEVEL_SECOND, lengthSeconds: one.p.clipSeconds, replay: null, route: routeOfRule(one.rule) });
    expect(viewLacks({ name: one.view, kind: 'clip', view: set[one.view] }, names)).toEqual([]);
  });
  it('leaves the unit\'s other views as they stand', () => {
    expect(set.still1).toEqual(cfg.units[one.unit]!.views.still1);
  });
});

describe('the check of a route\'s clip', () => {
  type Row = { unit: string; view: string; rule: string; route: string | null; window: string | null; seed: number | null; level: string | null; lengthSeconds: number | null; ride: string | null; passes: string[]; fault: string | null };
  const finger = (name: string) => name === second;
  const good: View = { window: second, shows: 'x', seed: 7, level: 'A1.1', second: ROUTE_LEVEL_SECOND, lengthSeconds: one.p.clipSeconds, replay: null, route: routeOfRule(one.rule) };
  const rowOf = (clip: View) => (routeViews(cfgOf([first, second], clip), finger) as Row[]).find((r) => r.unit === one.unit && r.view === one.view)!;

  it('lists the planned route with what the config holds, and no fault where the config holds what the rule gives', () => {
    expect(rowOf(good)).toEqual({ unit: one.unit, view: one.view, rule: one.rule, route: routeOfRule(one.rule), window: second, seed: 7, level: 'A1.1', lengthSeconds: one.p.clipSeconds, ride: null, passes: one.p.passes![one.view], fault: null });
    expect(rowOf({ ...good, ride: 'a-folder/a-ride.json' }).ride).toBe('a-folder/a-ride.json');
  });
  it('names what the config lacks or where it parts from the plan', () => {
    expect(rowOf(open).fault).toMatch(/route/);
    expect(rowOf({ ...good, route: 'another_route' }).fault).toMatch(/another_route/);
    expect(rowOf({ ...good, lengthSeconds: one.p.clipSeconds! + 1 }).fault).toMatch(new RegExp(`${one.p.clipSeconds! + 1} s`));
    expect(rowOf({ ...good, seed: null }).fault).toMatch(/seed/);
    expect(rowOf({ ...good, level: null }).fault).toMatch(/level/);
    expect(rowOf({ ...good, second: null }).fault).toMatch(/second/);
    expect(rowOf({ ...good, window: first }).fault).toMatch(/finger/);
  });
  it('holds the page\'s answer against it: every screen the table names passed in the table\'s order, and the config\'s level entered on the config\'s seed', () => {
    const row = rowOf(good);
    const passes = row.passes;
    const walked = ['a_screen_before', ...passes, 'a_screen_after'];
    expect(routeFault(row, { walked, level: 'A1.1', seed: 7 })).toBeNull();
    expect(routeFault(row, { walked: walked.filter((id) => id !== passes[0]), level: 'A1.1', seed: 7 })).toContain(passes[0]);
    expect(routeFault(row, { walked: [...walked].reverse(), level: 'A1.1', seed: 7 })).toMatch(/order/);
    expect(routeFault(row, { walked, level: null, seed: null })).toMatch(/no level/);
    expect(routeFault(row, { walked, level: 'A1.1', seed: 8 })).toMatch(/seed 8/);
    expect(routeFault(row, { walked, level: 'A1.2', seed: 7 })).toMatch(/enters A1\.2, and the config holds the level A1\.1/);
    // The set's own row holds no level yet: the page's is the one it writes.
    const { level: _none, ...unset } = row;
    expect(routeFault(unset, { walked, level: 'A1.2', seed: 7 })).toBeNull();
  });
  it('holds the ride against the rule: the ride a view names for the level the page enters, in the clip\'s window, on its seed', () => {
    const passes = rowOf(good).passes;
    const stands = { walked: [...passes], level: 'A1.1', seed: 7 };
    const path = `a-folder/${replayName('A1.1', one.p.rider, 7, second)}`;
    const elsewhere = `a-folder/${replayName('A1.2', one.p.rider, 7, second)}`;
    // The config holds the ride the rule gives.
    expect(routeFault(rowOf({ ...good, ride: path }), stands, [elsewhere, path])).toBeNull();
    // No view of a ride names one, and the config holds none: nothing is steered, and that is whole.
    expect(routeFault(rowOf(good), stands, [elsewhere])).toBeNull();
    // The config holds none where a view names one.
    const none = routeFault(rowOf(good), stands, [path]);
    expect(none).toContain(path);
    expect(none).toMatch(/no ride/);
    // The config holds another ride than the rule gives.
    const other = routeFault(rowOf({ ...good, ride: elsewhere }), stands, [elsewhere, path]);
    expect(other).toContain(path);
    expect(other).toContain(elsewhere);
    // The config holds a ride that no view of a ride names any longer.
    const gone = routeFault(rowOf({ ...good, ride: path }), stands, [elsewhere]);
    expect(gone).toContain(path);
    expect(gone).toMatch(/no view/);
  });
  it('holds the seed against the rule: the seed of the ride a view names for the level the page enters, in the clip\'s window', () => {
    const passes = rowOf(good).passes;
    const later = `a-folder/${replayName('A1.1', one.p.rider, 9, second)}`;
    // The config holds the seed 7 and the page enters on it; the views name a ride of that level on the seed 9
    // alone: on 7 no ride steers the level, and the clip would show a rider standing.
    const apart = routeFault(rowOf(good), { walked: [...passes], level: 'A1.1', seed: 7 }, [later]);
    expect(apart).toMatch(/seed 9/);
    expect(apart).toMatch(/seed 7/);
    expect(apart).toMatch(new RegExp(`set ${one.unit} again`));
    // On the ride's seed, with the ride, the clip is whole.
    expect(routeFault(rowOf({ ...good, seed: 9, ride: later }), { walked: [...passes], level: 'A1.1', seed: 9 }, [later])).toBeNull();
    // On the ride's seed without the ride, the ride is asked as before.
    expect(routeFault(rowOf({ ...good, seed: 9 }), { walked: [...passes], level: 'A1.1', seed: 9 }, [later])).toContain(later);
    // A ride of another level, or of that level in another window, moves no seed.
    const elsewhere = [`a-folder/${replayName('A1.2', one.p.rider, 9, second)}`, `a-folder/${replayName('A1.1', one.p.rider, 9, first)}`];
    expect(routeFault(rowOf(good), { walked: [...passes], level: 'A1.1', seed: 7 }, elsewhere)).toBeNull();
  });
});

describe('the seed of a route\'s clip', () => {
  // A level, seeds and folders of the cases' own: no number of the game.
  const level = 'L9.9';
  const row = { unit: one.unit, window: second };
  const at = (seed: number, of = level, window = second, rider = one.p.rider) => `a-folder/${replayName(of, rider, seed, window)}`;

  it('is the seed of the ride a view names for the level the route enters, in the clip\'s window, by the unit\'s rider', () => {
    expect(routeSeedOf(row, level, [at(12)], 7)).toBe(12);
    expect(routeSeedOf(row, level, [at(12, 'L9.8'), at(11, level, first), at(12)], 7)).toBe(12);
  });
  it('is the lowest where the views name several, whatever their order', () => {
    expect(routeSeedOf(row, level, [at(12), at(9), at(30)], 7)).toBe(9);
    expect(routeSeedOf(row, level, [at(30), at(9), at(12)], 7)).toBe(9);
    // A seed of more digits is the higher number, not the earlier word.
    expect(routeSeedOf(row, level, [at(100), at(99)], 7)).toBe(99);
  });
  it('is the seed the set begins with where no view names a ride of that level in that window by that rider', () => {
    expect(routeSeedOf(row, level, [], 7)).toBe(7);
    expect(routeSeedOf(row, level, [at(12, 'L9.8'), at(12, level, first), at(12, level, second, `${one.p.rider}x`)], 7)).toBe(7);
    expect(routeSeedOf(row, level, [], null)).toBeNull();
    // A file whose name only ends as the ride's does, or whose seed is no whole number, is not it.
    const name = replayName(level, one.p.rider, 12, second);
    expect(routeSeedOf(row, level, [`a-folder/x${name}`, `a-folder/${name.replace('12', '1x2')}`, `a-folder/${name.replace('12', '')}`], 7)).toBe(7);
  });
  it('names the ride the rule gives: on that seed the level is ridden by the ride\'s tape', () => {
    const named = [at(30), at(9)];
    const seed = routeSeedOf(row, level, named, 7) as number;
    expect(routeRideOf({ ...row, seed }, level, named)).toBe(at(9));
  });
});

describe('the clips of a route as the config holds them', () => {
  type Row = { unit: string; view: string; window: string; seed: number; level: string; ride: string | null; fault: string | null };
  const cfg = real();
  const rows = routeViews(cfg, () => true) as Row[];
  const named = ridesNamed(cfg) as string[];
  /** The seeds of the rides the views name for a clip's level, in its window, by its unit's rider: read from the names. */
  const seedsOf = (r: Row): number[] => named.flatMap((path) => {
    const name = path.slice(path.lastIndexOf('/') + 1);
    const seed = Number(/-seed-([0-9]+)-/.exec(name)?.[1] ?? Number.NaN);
    return Number.isInteger(seed) && replayName(r.level, plan[r.unit]!.rider, seed, r.window) === name ? [seed] : [];
  });

  it('are the plan\'s, each whole', () => {
    expect(rows.map((r) => `${r.unit} ${r.view}`)).toEqual(routed.map((r) => `${r.unit} ${r.view}`));
    for (const r of rows) expect(r.fault, `${r.unit} ${r.view}`).toBeNull();
  });
  it('each enter their level on the seed of a ride the views name for it in the clip\'s window, the lowest, and hold that ride, its file in the tree: no clip shows a rider that stands', () => {
    for (const r of rows) {
      const said = `${r.unit} ${r.view}: the level ${r.level} in ${r.window}`;
      const seeds = seedsOf(r);
      if (seeds.length === 0) {
        expect(r.ride, `${said}: no view names a ride of it, and the clip holds none`).toBeNull();
        continue;
      }
      expect(r.seed, `${said}: the views name rides of it on the seeds ${seeds.join(', ')}`).toBe(Math.min(...seeds));
      expect(r.ride, `${said}: the ride of that seed`).toBe(routeRideOf(r, r.level, named));
      expect(r.ride, said).not.toBeNull();
      expect(existsSync(join(ROOT, r.ride as string)), r.ride as string).toBe(true);
    }
  });
});

describe('the ride of a route\'s level', () => {
  // A level, a seed and folders of the cases' own: no number of the game.
  const level = 'L9.9';
  const row = { unit: one.unit, window: second, seed: 7 };
  const name = replayName(level, one.p.rider, 7, second);

  it('is the judged ride of the level the route enters, in the clip\'s window, on its seed, by the unit\'s rider, where a view of a ride names it; the first named wins', () => {
    const named = [`a-folder/${replayName(level, one.p.rider, 8, second)}`, `a-folder/${name}`, `another-folder/${name}`];
    expect(routeRideOf(row, level, named)).toBe(`a-folder/${name}`);
    expect(routeRideOf(row, level, [...named].reverse())).toBe(`another-folder/${name}`);
  });
  it('is none where no view names a ride of that level, that window and that seed', () => {
    expect(routeRideOf(row, level, [])).toBeNull();
    expect(routeRideOf(row, level, [`a-folder/${replayName('L9.8', one.p.rider, 7, second)}`, `a-folder/${replayName(level, one.p.rider, 7, first)}`, `a-folder/${replayName(level, one.p.rider, 8, second)}`])).toBeNull();
    // A file whose name only ends as the ride's does is not it.
    expect(routeRideOf(row, level, [`a-folder/x${name}`])).toBeNull();
  });
  it('is written into the view by the set, and an earlier ride goes where the set finds none', () => {
    const found = { window: second, rule: one.rule, route: routeOfRule(one.rule), seed: 7, lengthSeconds: one.p.clipSeconds, level, walked: [] };
    const ride = `a-folder/${name}`;
    const withRide = viewsSet(one.unit, cfgOf([first, second], open), { [one.view]: { ...found, ride } }, 'a-folder') as Record<string, Record<string, unknown>>;
    expect(withRide[one.view]).toEqual({ window: second, shows: 'the table\'s words', seed: 7, level, second: ROUTE_LEVEL_SECOND, lengthSeconds: one.p.clipSeconds, replay: null, route: routeOfRule(one.rule), ride });
    expect(viewLacks({ name: one.view, kind: 'clip', view: withRide[one.view] }, names)).toEqual([]);
    const earlier = cfgOf([first, second], { ...open, ride: 'a-folder/an-earlier-ride.json' });
    const without = viewsSet(one.unit, earlier, { [one.view]: { ...found, ride: null } }, 'a-folder') as Record<string, Record<string, unknown>>;
    expect(Object.hasOwn(without[one.view]!, 'ride')).toBe(false);
  });
  it('keeps its file in the folder: a ride a route names is a replay the config names', () => {
    const cfg = cfgOf([first, second], { ...open, ride: `${FOLDER}/${name}` });
    expect(replaysNamed(cfg, FOLDER)).toEqual([name]);
    expect(replaysNamed(cfg, 'another-folder')).toEqual([]);
  });
  it('is sought among the replays the views name, each once, in the config\'s order, the units set now left out', () => {
    const view = (replay: string | null): View => ({ window: first, shows: 'x', seed: 7, level: level, second: 1, replay });
    const cfg = { units: { a: { views: { still1: view('f/one.json'), still2: view('f/two.json'), still3: view(null), clip: null } }, b: { views: { still1: view('f/two.json'), still2: view('f/three.json') } } } };
    expect(ridesNamed(cfg)).toEqual(['f/one.json', 'f/two.json', 'f/three.json']);
    expect(ridesNamed(cfg, ['a'])).toEqual(['f/two.json', 'f/three.json']);
    expect(ridesNamed(cfg, ['a', 'b'])).toEqual([]);
    // The ride a route names is no replay of a view: it is not sought among itself.
    expect(ridesNamed(cfgOf([first, second], { ...open, ride: `${FOLDER}/${name}` }))).toEqual([]);
  });
  it('is said in the set\'s words: the ride by its path, or that nothing steers the level and why', () => {
    const f = { window: second, seed: 7, level };
    const ridden = routeRideWords({ ...f, ride: `a-folder/${name}` });
    expect(ridden).toContain(`a-folder/${name}`);
    expect(ridden).toContain(level);
    // The seed is said with the ride: it is the ride's, and may be another than the set begins with.
    expect(ridden).toContain('seed 7');
    expect(ridden).toContain(second);
    const bare = routeRideWords({ ...f, ride: null });
    expect(bare).toMatch(/no ride/);
    expect(bare).toContain(level);
    expect(bare).toContain(second);
    expect(bare).toContain('seed 7');
  });
});

describe('what a unit\'s note says of its views that stand by a road', () => {
  // Screens, controls and a ride of the cases' own: no name of the game.
  const still = (road: unknown, moment: string | null = 'a_moment'): View => ({ window: first, shows: 'x', seed: null, level: null, second: null, screen: 'a_screen', moment, road });
  it('names each with its screen, the ride its save is made by, how that ride is left, and the count of its presses', () => {
    const words = roadWords({
      still1: still({ route: 'returning', ridden: 'a-folder/a-ride.json', left: 'midway', presses: ['one'] }),
      still2: still({ route: 'returning', ridden: 'a-folder/a-ride.json', presses: ['one', 'two'] }, null),
      still3: still({ route: 'first', presses: [] }),
      still4: { window: first, shows: 'x', seed: 7, level: 'A1.1', second: 1, replay: 'a-folder/a-ride.json' },
      clip: null,
    }) as string;
    expect(words).toMatch(/still1 on a_screen\/a_moment \(on a save made by riding a-folder\/a-ride\.json on the page, the ride left midway, 1 press from the Title of the route returning\)/);
    expect(words).toMatch(/still2 on a_screen \(on a save made by riding a-folder\/a-ride\.json on the page to its end, 2 presses from the Title of the route returning\)/);
    expect(words).toMatch(/still3 on a_screen\/a_moment \(0 presses from the Title of the route first\)/);
    expect(words).not.toContain('still4');
    expect(words).toContain('--check');
    expect(words.startsWith(' ')).toBe(true);
    expect(words.endsWith('.')).toBe(true);
  });
  it('says nothing for a unit with no such view', () => {
    expect(roadWords({ still1: { window: first, shows: 'x', seed: 7, level: 'A1.1', second: 1, replay: 'a-folder/a-ride.json' }, clip: null })).toBe('');
    expect(roadWords({})).toBe('');
  });
  it('is in the note of every unit of the config that holds a view of a road, each such view by its name', () => {
    const cfg = real();
    for (const [id, unit] of Object.entries(cfg.units)) {
      const roads = Object.entries(unit.views ?? {}).filter(([, v]) => v !== null && typeof (v as { road?: unknown }).road === 'object');
      if (roads.length === 0) continue;
      for (const [name] of roads) expect(unit.viewsNote ?? '', `${id} ${name}`).toMatch(new RegExp(`\\b${name}\\b`));
    }
  });
});

describe('a route\'s clip in the list', () => {
  it('is set, with its route, its seed, its level, that level\'s first second and its length, and no replay', () => {
    const clip = { window: second, shows: 'the menus', seed: 7, level: 'A1.1', second: ROUTE_LEVEL_SECOND, lengthSeconds: 20, replay: null, route: CLIP_ROUTES[0] };
    const list = judgedRows(cfgOf([first, second], clip), { windows, files: [] });
    const row = list.rows.find((r: { view: string }) => r.view === one.view)!;
    expect(row).toMatchObject({ set: true, seed: 7, lengthSeconds: 20, level: 'A1.1', second: ROUTE_LEVEL_SECOND, replay: null });
    // A clip that names no level is not set: the gate's reader would hold it set in part.
    const bare = judgedRows(cfgOf([first, second], { ...clip, level: null, second: null }), { windows, files: [] }).rows.find((r: { view: string }) => r.view === one.view)!;
    expect(bare.set).toBe(false);
    expect(rowCells(row).at(-1)).toBe(`no replay: the route ${CLIP_ROUTES[0]}, pressed on by a finger on the built page from seed 7, for 20 s`);
  });
  it('says the ride its level is ridden by, where the view names one', () => {
    const ride = `${FOLDER}/a-ride.json`;
    const clip = { window: second, shows: 'the menus', seed: 7, level: 'A1.1', second: ROUTE_LEVEL_SECOND, lengthSeconds: 20, replay: null, route: CLIP_ROUTES[0], ride };
    const list = judgedRows(cfgOf([first, second], clip), { windows, files: [] });
    const row = list.rows.find((r: { view: string }) => r.view === one.view)!;
    expect(row).toMatchObject({ set: true, replay: null });
    expect(rowCells(row).at(-1)).toBe(`no replay: the route ${CLIP_ROUTES[0]}, pressed on by a finger on the built page from seed 7, for 20 s, its level ridden by the tape of ${ride}`);
  });
});
