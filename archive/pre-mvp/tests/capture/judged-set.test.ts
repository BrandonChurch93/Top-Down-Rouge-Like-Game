// The parts of `node tools/judged.mjs` with no ride in them: the plan of each unit it sets, the window of each
// planned view, the views as the config holds them once set, the folder's README, a replay's file name, what
// a state gives the finders, and the start of a ride in a named window. The rides themselves are the
// command's (three of about 45 seconds each for the two units of the first level), not this file's.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { FIRST_SCREEN, FOLDER, LAST_RECORDED, LEVEL_WORDS, LORD_OF_LAND, MIDDLE_OF_LAND, MOVING, PLAN, README, SCREEN_RULE, WARLORD_OF_LAND, THROWN_TRIES, TRIES, WARLORD_ROLE, apartLackWords, carriedViews, apartLine, apartOf, apartTriesOf, apartWords, askOf, firstBossRowOf, isRouteRule, isScreenRule, landOf, lastRecordedOf, levelOfWord, levelWordOf, movedWords, readme, readmeEntries, replaysNamed, roadLostWords, roadMovedWords, roadRidesSet, followRoads, ruledWords, screenFault, screenOfRule, screenViews, viewMoves, viewsSet, windowsOfUnit, viewsOfLine } from '../../tools/judged.mjs';
import { FINDERS, RING_DEFEAT, findMoment, thrownCall } from '../../tools/lib/judged-find.mjs';
import { CHEST_DROPPED, DEATH_MOMENT, ENEMY_HIT, ENEMY_KILLED, FINAL_STAGE, NAMED_ELITE, RIDER_RIG, SCENE_BODIES, SCENE_KINDS, SCENE_LIVES, SCREEN_LISTS, VIEW_STATE, WAY_OUT_FILE, WAY_OUT_KEYS, bareChests, dyingOf, endScreen, dropMeasures, factsOf, fallMeasures, fightStruck, fileWord, flashMeasures, firstMomentOf, momentsOf, pictureMeasures, readWayOutWords, replayName, rideReadings, traceMeasures, wayOutOf, wayOutReading, wayOutWords, windowStart } from '../../tools/lib/judged-ride.mjs';
import { CLIP, ROAD_LEFT, SCROLLS, configWindows, kindOf, replayFitsWindow, viewLacks } from '../../tools/lib/views-read.mjs';
import { JUDGED_DIR, REPLAY_DIR, REPLAY_DIRS, committedReplays } from '../../tools/lib/replay-run.mjs';
import * as sim from '../../src/sim/index';
import * as windowRule from '../../src/ui/window-rule';
import * as hudTop from '../../src/ui/hud-top';
import * as dataIndex from '../../src/data/index';
import * as flow from '../../src/ui/flow';
import * as mainMenu from '../../src/ui/binders/main_menu';
import { CAP_ROW, WINDOW_NAME, levelFactsOf } from '../../bots/command';
import { RIDER_NAMES } from '../../bots/plan';
import { everyLevel } from '../../bots/levels-ride';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: its tests read carried files (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 for such a test, none on the
 * runner's own limit).
 */
const READ_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: READ_LIMIT_MS, hookTimeout: READ_LIMIT_MS });

const ROOT = join(import.meta.dirname, '../..');
type View = Record<string, unknown> | null;
type Config = { seed: number; windows: Record<string, { width: number; height: number }>; units: Record<string, { views: Record<string, View>; viewsNote?: string }> };
const real = (): Config => JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as Config;
const windows = configWindows(real()) as Record<string, { width: number; height: number }>;
const windowNames = Object.keys(windows);
const data = sim.buildData();
const level = sim.firstRideStart(data).level;
const plan = PLAN as Record<string, { rider: string; views: Record<string, string>; clipSeconds?: number; apart?: Record<string, { rider: string; ask?: Record<string, unknown>; tries?: number }>; apartSaid?: string; level?: Record<string, string>; ruled?: Record<string, { said: string; moved: string }> }>;

/** The units the command sets whole: every view of the config, the one clip among them. */
const WHOLE = ['sample', 'game', 'arsenal', 'screens-run', 'screens-menus', 'land-1'];
/**
 * The units it sets in part, each with the views it does not plan: those wait on another agent's part or on a
 * ruling, and the config says of each on what (`waitsOn`).
 */
const WAITS: Record<string, string[]> = {
  rider: ['still4'],
};
/**
 * The views of the Defeat inside a boss's ring that wait: NONE. They waited through the rounds T56 and T57 (the
 * lead's word of Dec 7, 2026, 2:54 AM MT: "Seed 20261202 stays in every window; the four views of Defeat in a
 * ring (screens-run still5 to still8) WAIT this round ... made by your way A in the round after"; his rulings of
 * 9:35 AM and 10:40 AM MT: T57 goes without way A, whose search on the land's middle level found no ride for the
 * iPad in fifteen seeds). By his word of 12:39 PM MT they ride the level of the land whose first boss is the
 * Warlord, APART from the one seed (IN_RING below), so the one seed stays in every window. Were they to wait
 * again: name the unit and the views here, and the test of the plan below reads them from the config, where each
 * keeps its window and its turn.
 */
const IN_RING_WAITS: { unit: string; views: string[] } = { unit: 'screens-run', views: WAITS['screens-run'] ?? [] };
/** The views of the Defeat inside a ring as the plan holds them by way A: the unit, and the six views in the config's order. */
const IN_RING: { unit: string; views: string[] } = { unit: 'screens-run', views: ['still5', 'still6', 'still7', 'still8', 'still9', 'still10'] };

describe('the plan of the units this command sets', () => {
  it('plans the units set whole and the units set in part, and no other', () => {
    expect(Object.keys(plan).sort()).toEqual([...WHOLE, ...Object.keys(WAITS)].sort());
  });

  it('plans every view of the config for a unit set whole, and its one clip with a length', () => {
    const cfg = real();
    for (const unit of WHOLE) {
      const p = plan[unit]!;
      expect(Object.keys(p.views), unit).toEqual(Object.keys(cfg.units[unit]!.views));
      expect(Object.keys(p.views).filter((v) => kindOf(v) === 'clip'), unit).toEqual([CLIP]);
      expect(p.clipSeconds, unit).toBeGreaterThan(0);
    }
  });

  it('plans, for a unit set in part, every view of the config but those named as waiting on another, and the config says on whom each of those waits', () => {
    const cfg = real();
    for (const [unit, waits] of Object.entries(WAITS)) {
      const p = plan[unit]!;
      const ofConfig = cfg.units[unit]!.views as Record<string, { waitsOn?: unknown; second?: unknown; screen?: unknown }>;
      expect(waits.length, unit).toBeGreaterThan(0);
      for (const view of waits) {
        expect(Object.keys(ofConfig), `${unit}.${view}`).toContain(view);
        expect(ofConfig[view]!.waitsOn, `${unit}.${view}`).toEqual(expect.stringMatching(/\S/));
        // A view that waits is not set: it has no second of a ride and no screen.
        expect(ofConfig[view]!.second ?? null, `${unit}.${view}`).toBeNull();
        expect(ofConfig[view]!.screen, `${unit}.${view}`).toBeUndefined();
      }
      expect(Object.keys(p.views), unit).toEqual(Object.keys(ofConfig).filter((view) => !waits.includes(view)));
      // A clip's length is planned where the clip is, and nowhere else.
      if (waits.includes(CLIP)) expect(p.clipSeconds, unit).toBeUndefined();
      else expect(p.clipSeconds, unit).toBeGreaterThan(0);
    }
  });

  it('names a rule there is for every planned view of a ride, and a screen of the plan\'s lists for a view of a screen', () => {
    const io = { read: (file: string) => readFileSync(join(ROOT, file), 'utf8') };
    for (const [unit, p] of Object.entries(plan)) {
      for (const [view, rule] of Object.entries(p.views)) {
        // A clip of a route is no ride's moment either (tests/capture/judged-route.test.ts holds its rule).
        if (!isScreenRule(rule) && !isRouteRule(rule)) expect(Object.hasOwn(FINDERS, rule), `${unit}.${view}: ${rule}`).toBe(true);
        // A screen named by its id is a screen of the plan's lists, with a first moment.
        const id = screenOfRule(rule) as string | null;
        if (id !== null) expect(firstMomentOf(io, id), `${unit}.${view}`).toEqual(expect.any(String));
      }
    }
  });

  it('tells a rule of a screen from a rule of a ride\'s moment', () => {
    expect(screenOfRule(`${SCREEN_RULE}some_screen`)).toBe('some_screen');
    expect(screenOfRule(SCREEN_RULE)).toBeNull();
    expect(screenOfRule(FIRST_SCREEN)).toBeNull();
    expect(isScreenRule(FIRST_SCREEN)).toBe(true);
    expect(isScreenRule(`${SCREEN_RULE}some_screen`)).toBe(true);
    for (const rule of Object.keys(FINDERS)) expect(isScreenRule(rule), rule).toBe(false);
  });

  it('takes a screen\'s first moment from the plan\'s lists, and says so of a screen that is in neither', () => {
    const lists: Record<string, string> = Object.fromEntries((SCREEN_LISTS as string[]).map((file, i) => [file, JSON.stringify({ screens: [{ id: `s${i}`, moments: [{ id: `first${i}` }, { id: 'later' }] }, { id: `bare${i}`, moments: [] }] })]));
    const io = { read: (file: string) => lists[file]! };
    (SCREEN_LISTS as string[]).forEach((_file, i) => expect(firstMomentOf(io, `s${i}`)).toBe(`first${i}`));
    expect(() => firstMomentOf(io, 'bare0')).toThrow(/has no moment/);
    expect(() => firstMomentOf(io, 'nowhere')).toThrow(/there is no screen "nowhere"/);
  });

  it('gives every planned view a window of the config: its own, or the unit\'s first still\'s where the table leaves it open', () => {
    const cfg = real();
    for (const unit of Object.keys(plan)) {
      const got = windowsOfUnit(unit, cfg) as Record<string, string>;
      const views = cfg.units[unit]!.views;
      const firstStill = Object.entries(views).find(([name, v]) => kindOf(name) === 'still' && typeof v?.window === 'string')![1]!.window;
      for (const [name, window] of Object.entries(got)) {
        expect(windowNames, `${unit}.${name}`).toContain(window);
        expect(window, `${unit}.${name}`).toBe(typeof views[name]!.window === 'string' ? views[name]!.window : firstStill);
      }
    }
  });

  it('refuses a unit with no views and a unit whose stills name no window', () => {
    expect(() => windowsOfUnit('no-such-unit', real())).toThrow(/There is no unit "no-such-unit"/);
    const cfg = real();
    const [unit] = Object.keys(plan) as [string];
    for (const v of Object.values(cfg.units[unit]!.views)) if (v) v.window = null;
    expect(() => windowsOfUnit(unit, cfg)).toThrow(/No still of .* names a window/);
  });
});

describe('the level a planned view rides', () => {
  const all = everyLevel(data) as string[];
  const land = landOf(data, everyLevel, level) as string[];

  it('is the data\'s first level where the plan gives the view no word', () => {
    expect(levelOfWord(undefined, level, land)).toBe(level);
    expect(levelWordOf(Object.keys(plan)[0]!, 'no_such_view')).toBeUndefined();
  });

  it('takes a land\'s levels from the data in the data\'s order, by the riders\' own naming, and says so of a level in no land', () => {
    expect(land).toContain(level);
    // The land's levels lie together in the data's order, and no level of another land is among them.
    const from = all.indexOf(land[0]!);
    expect(from).toBeGreaterThanOrEqual(0);
    expect(all.slice(from, from + land.length)).toEqual(land);
    expect(new Set(land).size).toBe(land.length);
    expect(land.length).toBeLessThan(all.length);
    expect(() => landOf(data, everyLevel, 'no such level')).toThrow(/No land of the data holds the level no such level/);
  });

  it('is, for the plan\'s word, the middle level of the first land: the earlier of the two where the count is even', () => {
    // Made-up lands of one to four levels: the counts are this file's own.
    expect(levelOfWord(MIDDLE_OF_LAND, 'a', ['a'])).toBe('a');
    expect(levelOfWord(MIDDLE_OF_LAND, 'a', ['a', 'b'])).toBe('a');
    expect(levelOfWord(MIDDLE_OF_LAND, 'a', ['a', 'b', 'c'])).toBe('b');
    expect(levelOfWord(MIDDLE_OF_LAND, 'a', ['a', 'b', 'c', 'd'])).toBe('b');
    // On the data: a level of the first land, as many levels before it as after it, or one fewer before.
    const middle = levelOfWord(MIDDLE_OF_LAND, level, land) as string;
    const before = land.indexOf(middle);
    const after = land.length - 1 - before;
    expect(before).toBeGreaterThanOrEqual(0);
    expect([0, 1]).toContain(after - before);
  });

  it('is, for the word of the lord, the level of the first land whose last fight is its lord', () => {
    // Made-up lands: the reader of a lord is this file's own.
    expect(levelOfWord(LORD_OF_LAND, 'a', ['a', 'b', 'c'], (l: string) => l === 'c')).toBe('c');
    expect(levelOfWord(LORD_OF_LAND, 'a', ['a', 'b', 'c'], (l: string) => l !== 'a')).toBe('b');
    expect(() => levelOfWord(LORD_OF_LAND, 'a', ['a', 'b'], () => false)).toThrow(/No level of the first land \(a, b\) ends with a lord/);
    expect(() => levelOfWord(LORD_OF_LAND, 'a', ['a', 'b'])).toThrow(/asked with no reader of a level's lord/);
    // On the data, by the riders' own reading of a level (bots/command.ts, levelFactsOf): a level of the first land that ends with a lord, and none before it does.
    const lordOf = (l: string) => levelFactsOf(l as Parameters<typeof levelFactsOf>[0], data).lord;
    const lords = levelOfWord(LORD_OF_LAND, level, land, lordOf) as string;
    expect(land).toContain(lords);
    expect(lordOf(lords)).toBe(true);
    for (const before of land.slice(0, land.indexOf(lords))) expect(lordOf(before), before).toBe(false);
    // The words that ask no lord go on with no reader.
    expect(levelOfWord(MIDDLE_OF_LAND, level, land, lordOf)).toBe(levelOfWord(MIDDLE_OF_LAND, level, land));
  });

  it('is, for the word of the Warlord, the lowest level of the first land whose first boss is the Warlord in his plain form', () => {
    // Made-up lands: the reader of a level's first boss is this file's own.
    type Row = { role?: string; strongerForm?: boolean } | null;
    const rows: Record<string, Row> = {
      a: { role: 'Someone', strongerForm: false }, b: null, c: { role: WARLORD_ROLE, strongerForm: false }, d: { role: WARLORD_ROLE, strongerForm: false },
      e: { role: WARLORD_ROLE, strongerForm: true }, f: { role: WARLORD_ROLE },
    };
    const firstBossOf = (l: string) => rows[l] ?? null;
    expect(levelOfWord(WARLORD_OF_LAND, 'a', ['a', 'b', 'c', 'd'], undefined, firstBossOf)).toBe('c');
    expect(levelOfWord(WARLORD_OF_LAND, 'a', ['a', 'd', 'c'], undefined, firstBossOf)).toBe('d');
    // The stronger form is passed over for the plain one after it ...
    expect(levelOfWord(WARLORD_OF_LAND, 'a', ['a', 'e', 'c'], undefined, firstBossOf)).toBe('c');
    // ... and a land with the stronger form alone, or with no Warlord first, is refused: no fall to another level.
    expect(() => levelOfWord(WARLORD_OF_LAND, 'a', ['a', 'b', 'e'], undefined, firstBossOf)).toThrow(new RegExp(`No level of the first land \\(a, b, e\\) begins its fights with the ${WARLORD_ROLE} in his plain form`));
    expect(() => levelOfWord(WARLORD_OF_LAND, 'a', ['a', 'b'], undefined, firstBossOf)).toThrow(new RegExp(`No level of the first land \\(a, b\\) begins its fights with the ${WARLORD_ROLE} in his plain form`));
    // A Warlord's row that does not say its form is refused by name, not read as either.
    expect(() => levelOfWord(WARLORD_OF_LAND, 'a', ['a', 'f', 'c'], undefined, firstBossOf)).toThrow(new RegExp(`The first fight of the level f is the ${WARLORD_ROLE}'s, and its row does not say whether he stands in his stronger form`));
    expect(() => levelOfWord(WARLORD_OF_LAND, 'a', ['a', 'b'])).toThrow(/asked with no reader of a level's first boss/);
    // On the data, by the data's own rows of a level's fights: a level of the first land whose first fight is the
    // Warlord's in his plain form, and none before it is.
    // The reader is the tool's own (firstBossRowOf), the one its rides are asked with.
    const rowOf = firstBossRowOf(data) as (l: string) => Row;
    expect(rowOf(level)).toEqual(data.level(level as Parameters<typeof data.level>[0]).fights[0]!.row);
    const plain = (l: string) => rowOf(l)?.role === WARLORD_ROLE && rowOf(l)?.strongerForm === false;
    const his = levelOfWord(WARLORD_OF_LAND, level, land, undefined, rowOf) as string;
    expect(land).toContain(his);
    expect(plain(his)).toBe(true);
    for (const before of land.slice(0, land.indexOf(his))) expect(plain(before), before).toBe(false);
    // The land holds the stronger form first on a later level too, so the form is what makes the word single.
    expect(land.slice(land.indexOf(his) + 1).some((l) => rowOf(l)?.role === WARLORD_ROLE && rowOf(l)?.strongerForm === true)).toBe(true);
    // It is a level of more than one fight (the ring a view asks is the first fight's, with the level after it), and not the data's first.
    expect(data.level(his as Parameters<typeof data.level>[0]).fights.length).toBeGreaterThan(1);
    expect(his).not.toBe(level);
    // THE PIN (the lead's ruling of Dec 7, 2026, 1:33 PM MT: "One test of yours pins what the word finds on the data
    // of today, level 8 of Land 1; the test may type the number, the tool does not"; game-plan/ENEMIES-bosses.md
    // l.919): the level is typed here and nowhere in the tool.
    expect(his).toBe('LA1.8');
    // The words that ask no first boss go on with no reader of one.
    expect(levelOfWord(MIDDLE_OF_LAND, level, land, undefined, rowOf)).toBe(levelOfWord(MIDDLE_OF_LAND, level, land));
  });

  it('refuses a word it does not know and a land that does not hold the first level', () => {
    expect(() => levelOfWord('someLevel', level, land)).toThrow(/names a level by the word "someLevel"/);
    expect(() => levelOfWord('someLevel', level, land)).toThrow(new RegExp(`the words there are for a level beyond the first are ${LEVEL_WORDS.join(', ')}`));
    expect(LEVEL_WORDS).toEqual([MIDDLE_OF_LAND, LORD_OF_LAND, WARLORD_OF_LAND]);
    expect(() => levelOfWord(MIDDLE_OF_LAND, 'elsewhere', land)).toThrow(/do not hold the data's first level elsewhere/);
  });

  it('gives a word to planned views alone, and the word is one of those there are', () => {
    let worded = 0;
    for (const [unit, p] of Object.entries(plan)) {
      for (const [view, word] of Object.entries(p.level ?? {})) {
        worded += 1;
        expect(Object.keys(p.views), `${unit}.${view}`).toContain(view);
        expect(LEVEL_WORDS, `${unit}.${view}`).toContain(word);
        expect(levelWordOf(unit, view), `${unit}.${view}`).toBe(word);
        // A view of a screen rides nothing and takes no word. Of the views with a word three kinds ride apart: the
        // lord's (the rider of the unit's other views does not reach the lord, so that view has a rider and a seed of
        // its own), the Defeat inside a ring (way A: the one seed's ride need not end in a ring, so each has its seed)
        // and the knight thrown (the lead's word of Dec 9, 2026, 9:20 PM MT: the one seed's ride of the middle level
        // need not end by death in every window, so each window has its seed).
        expect(isScreenRule(p.views[view]!), `${unit}.${view}`).toBe(false);
        expect(apartOf(unit, view) !== null, `${unit}.${view}`).toBe(word === LORD_OF_LAND || p.views[view] === 'defeatInRing' || p.views[view] === 'knightThrown');
      }
    }
    expect(worded).toBeGreaterThan(0);
  });

  it('plans the first land\'s lord in a later phase on the level of the lord\'s word, apart, with a rider of the plan, in the config\'s window', () => {
    // kit/07-QUALITY-BAR.md l.102, the third still of a land: "the land's lord in a later phase".
    const land1 = plan['land-1']!;
    expect(land1.views.still3).toBe('lordLaterPhase');
    expect(Object.keys(FINDERS)).toContain('lordLaterPhase');
    expect(levelWordOf('land-1', 'still3')).toBe(LORD_OF_LAND);
    const line = apartOf('land-1', 'still3') as { rider: string } | null;
    expect(line).not.toBeNull();
    expect(RIDER_NAMES).toContain(line!.rider);
    // The rider of the land's other views is another: he does not reach the lord.
    expect(line!.rider).not.toBe(land1.rider);
    expect(land1.apartSaid).toEqual(expect.stringMatching(/\S/));
    expect((windowsOfUnit('land-1', real()) as Record<string, string>).still3).toBe((real().units['land-1']!.views.still3 as { window: string }).window);
  });

  it('plans the Defeat inside a ring once a window, in every window of the config, as it first stands; and once more in a window only with its list turned', () => {
    const cfg = real();
    const planned = Object.entries(plan).flatMap(([unit, p]) => Object.entries(p.views).filter(([, rule]) => rule === 'defeatInRing').map(([view]) => ({ unit, view, window: (windowsOfUnit(unit, cfg) as Record<string, string>)[view]!, scroll: (cfg.units[unit]!.views[view] as { scroll?: unknown }).scroll })));
    // The views of the rule that wait (IN_RING_WAITS): read from the config, where each keeps its window and its turn.
    const waiting = IN_RING_WAITS.views.map((view) => {
      const held = cfg.units[IN_RING_WAITS.unit]!.views[view] as { window: string; scroll?: unknown; waitsOn?: unknown };
      expect(held.waitsOn, `${IN_RING_WAITS.unit}.${view}`).toEqual(expect.stringMatching(/ring/));
      return { unit: IN_RING_WAITS.unit, view, window: held.window, scroll: held.scroll };
    });
    // They wait together or ride together.
    if (waiting.length > 0) expect(planned).toEqual([]);
    else expect(planned.map((v) => `${v.unit}.${v.view}`)).toEqual(IN_RING.views.map((view) => `${IN_RING.unit}.${view}`));
    // WAY A (the lead's words of Dec 7, 2026, 2:54 AM and 12:39 PM MT): each rides APART from the one seed, as the
    // unit's own rider, so that a seed whose ride ends outside a ring is passed over for that view alone and the
    // one seed stays in every window; and the unit names the word they are logged under.
    for (const { unit, view } of planned) {
      expect(apartOf(unit, view), `${unit}.${view}`).toEqual({ rider: plan[unit]!.rider });
      expect(plan[unit]!.apartSaid, unit).toEqual(expect.stringMatching(/12:39 PM MT/));
    }
    // No view of the config still says that it waits on a ring.
    for (const view of planned) expect((cfg.units[view.unit]!.views[view.view] as { waitsOn?: unknown }).waitsOn, `${view.unit}.${view.view}`).toBeUndefined();
    const inRing = [...planned, ...waiting];
    const plain = inRing.filter((v) => v.scroll === undefined);
    expect(plain.map((v) => v.window).sort()).toEqual([...windowNames].sort());
    // Each rides the level the word names, so that all are rides of one level.
    // (the lead's word of Dec 7, 2026, 12:39 PM MT: the level whose first boss is the Warlord, where the rider who
    // has bought nothing dies inside the ring often enough for a search of a few seeds).
    for (const { unit, view } of planned) expect(levelWordOf(unit, view), `${unit}.${view}`).toBe(WARLORD_OF_LAND);
    // A still with its list turned (the lead's row for T53, Dec 6, 2026, 8:51 AM MT) stands beside the still of the
    // same window as it first stands, in the same unit; its word is one of the list's, and no window holds two.
    const turned = inRing.filter((v) => v.scroll !== undefined);
    expect(turned.length).toBeGreaterThan(0);
    for (const t of turned) {
      expect(SCROLLS, `${t.unit}.${t.view}`).toContain(t.scroll);
      expect(plain.filter((p) => p.unit === t.unit && p.window === t.window), `${t.unit}.${t.view}`).toHaveLength(1);
    }
    expect(new Set(turned.map((t) => t.window)).size).toBe(turned.length);
  });

  it('plans the knight thrown from the saddle once a window, in every window of the config, on the level of the word', () => {
    // The lead's word for T53 (Dec 6, 2026, 9:45 AM MT): "one judged still a window at the moment the knight is thrown".
    const cfg = real();
    const thrown = Object.entries(plan).flatMap(([unit, p]) => Object.entries(p.views).filter(([, rule]) => rule === 'knightThrown').map(([view]) => ({ unit, view })));
    expect(thrown.map(({ unit, view }) => (windowsOfUnit(unit, cfg) as Record<string, string>)[view]!).sort()).toEqual([...windowNames].sort());
    for (const { unit, view } of thrown) {
      expect(levelWordOf(unit, view), `${unit}.${view}`).toBe(MIDDLE_OF_LAND);
      expect((cfg.units[unit]!.views[view] as { scroll?: unknown }).scroll, `${unit}.${view}`).toBeUndefined();
    }
  });

  it('plans the knight thrown APART from the one seed, a window its own seed, with the count of its tries in the table', () => {
    // The lead's word of Dec 9, 2026, 9:20 PM MT (cap39): "The sets ONE seed STAYS 20261202 ... The four stills of
    // the knight thrown (screens-run still11 to still14) ride APART: each window takes the first seed after
    // 20261202, counted up by one, whose ride of LA1.5 with rider none ends by death in that window; by the
    // commands own rule, no seed by hand; a cap on the tries written in the table, and a plain red that names the
    // window if none holds inside it." Why: on the joined head of round B2 the rider who has bought nothing clears
    // the middle level in about every second ride, and a seed whose four windows all end by death is rare.
    const thrown = Object.entries(plan).flatMap(([unit, p]) => Object.entries(p.views).filter(([, rule]) => rule === 'knightThrown').map(([view]) => ({ unit, view })));
    expect(thrown.length).toBeGreaterThan(0);
    for (const { unit, view } of thrown) {
      // As the unit's own rider, and the table holds the count of the seeds tried for it.
      expect(apartOf(unit, view), `${unit}.${view}`).toEqual({ rider: plan[unit]!.rider, tries: THROWN_TRIES });
      expect(plan[unit]!.apartSaid, unit).toEqual(expect.stringMatching(/Dec 9, 2026, 9:20 PM MT/));
      // The table's count stands for its view whatever the command is asked: fewer or more.
      expect(apartTriesOf(unit, view, 1)).toBe(THROWN_TRIES);
      expect(apartTriesOf(unit, view, THROWN_TRIES + 1)).toBe(THROWN_TRIES);
    }
    expect(Number.isInteger(THROWN_TRIES) && THROWN_TRIES > 1).toBe(true);
    // A view that rides apart with no count in its line, and a view that does not ride apart, take the command's.
    for (const [unit, p] of Object.entries(plan)) {
      for (const [view, line] of Object.entries(p.apart ?? {})) {
        if (line.tries === undefined) expect(apartTriesOf(unit, view, TRIES + 2), `${unit}.${view}`).toBe(TRIES + 2);
      }
    }
    expect(apartTriesOf('sample', 'still1', TRIES)).toBe(TRIES);
  });

  it('says in a plain sentence which window found no ride for a view that rides apart, with the count tried and what each seed lacked', () => {
    const [{ unit, view }] = Object.entries(plan).flatMap(([u, p]) => Object.entries(p.views).filter(([, rule]) => rule === 'knightThrown').map(([v]) => ({ unit: u, view: v })));
    const cfg = real();
    const window = (windowsOfUnit(unit!, cfg) as Record<string, string>)[view!]!;
    const words = apartLackWords({ tries: THROWN_TRIES, after: cfg.seed, level, rider: plan[unit!]!.rider, window, unit, view, rule: plan[unit!]!.views[view!], lacked: ['seed 2: the ride ends by clear', 'seed 3: the ride ends by clear'] }) as string;
    expect(words).toBe(`No seed of ${THROWN_TRIES} after ${cfg.seed} gives a ride of ${level} (rider ${plan[unit!]!.rider}, ${window}) that shows ${unit} ${view} (knightThrown) in the window ${window}:\n  seed 2: the ride ends by clear\n  seed 3: the ride ends by clear`);
    for (const name of windowNames) expect(words.includes(`in the window ${name}`), name).toBe(name === window);
  });

  it('plans the first land\'s crowd and its clip on the level of the word, beside the sample\'s on the first level, and its named elite with a chest dropping', () => {
    // kit/07-QUALITY-BAR.md l.102: "one of the land's levels with its crowd at its densest", "a named elite, a
    // chest dropping", "a stretch of a committed replay of one of the land's middle levels".
    const land = plan['land-1']!;
    expect(land.views).toMatchObject({ still1: 'densestCrowd', still4: 'namedEliteChestDrop', [CLIP]: 'firstBossWarning' });
    // The sample's first still is the same rule on the data's first level: the land's rides another level.
    expect(plan.sample!.views.still1).toBe(land.views.still1);
    expect(levelWordOf('sample', 'still1')).toBeUndefined();
    expect(levelWordOf('land-1', 'still1')).toBe(MIDDLE_OF_LAND);
    expect(levelWordOf('land-1', CLIP)).toBe(MIDDLE_OF_LAND);
    expect(land.clipSeconds).toBeGreaterThan(0);
    // The clip is drawn in the window of the unit's first still, where the config leaves its own open.
    const cfg = real();
    const of = windowsOfUnit('land-1', cfg) as Record<string, string>;
    expect(of[CLIP]).toBe(of.still1);
  });
});

describe('a unit\'s views once set', () => {
  const [unit] = Object.keys(plan) as [string];
  const cfg = real();
  const [aWindow, otherWindow] = windowNames as [string, string];
  const ride = { name: replayName(level, plan[unit]!.rider, cfg.seed, aWindow) };
  const found: Record<string, Record<string, unknown>> = {};
  let step = 0;
  for (const [name, rule] of Object.entries(plan[unit]!.views)) {
    step += 1;
    found[name] = rule === FIRST_SCREEN ? { window: otherWindow, rule, screen: 'title', moment: 'first_ride' } : { window: aWindow, seed: cfg.seed, level, step, second: step / data.stepHz, words: 'x', rule, ride };
  }
  const set = viewsSet(unit, cfg, found, FOLDER) as Record<string, Record<string, unknown>>;

  it('keeps the table\'s words, takes the values found, and drops who the view waited on', () => {
    for (const [name, view] of Object.entries(set)) {
      const before = cfg.units[unit]!.views[name]!;
      expect(view.shows, name).toBe(before.shows);
      expect(Object.hasOwn(view, 'waitsOn'), name).toBe(false);
      expect(view.window, name).toBe(found[name]!.window);
      if (found[name]!.rule === FIRST_SCREEN) {
        expect([view.screen, view.moment], name).toEqual(['title', 'first_ride']);
        continue;
      }
      expect([view.seed, view.level, view.second, view.replay], name).toEqual([cfg.seed, level, found[name]!.second, `${FOLDER}/${ride.name}`]);
      expect(view.lengthSeconds, name).toBe(kindOf(name) === 'clip' ? plan[unit]!.clipSeconds : undefined);
    }
  });

  it('writes a limit on a view whose rule gives one, and takes an earlier ride\'s limit off a view that has none now', () => {
    const [first] = Object.keys(found).filter((n) => found[n]!.rule !== FIRST_SCREEN) as [string];
    const withLimit = viewsSet(unit, cfg, { [first]: { ...found[first]!, limit: 'A LIMIT: less.' } }, FOLDER) as Record<string, Record<string, unknown>>;
    expect(withLimit[first]!.limit).toBe('A LIMIT: less.');
    const next: Config = structuredClone(cfg);
    next.units[unit]!.views = withLimit;
    const again = viewsSet(unit, next, { [first]: found[first]! }, FOLDER) as Record<string, Record<string, unknown>>;
    expect(Object.hasOwn(again[first]!, 'limit')).toBe(false);
  });

  it('keeps the word of a turned list as the config holds it, writes the calls after the end a rule gives, and takes an earlier ride\'s off a view that has none now', () => {
    const [first] = Object.keys(found).filter((n) => found[n]!.rule !== FIRST_SCREEN && kindOf(n) === 'still') as [string];
    const [word] = SCROLLS as [string];
    const turnedCfg: Config = structuredClone(cfg);
    (turnedCfg.units[unit]!.views[first] as Record<string, unknown>).scroll = word;
    expect((viewsSet(unit, turnedCfg, { [first]: found[first]! }, FOLDER) as Record<string, Record<string, unknown>>)[first]!.scroll).toBe(word);
    expect(Object.hasOwn(set[first]!, 'scroll')).toBe(Object.hasOwn(cfg.units[unit]!.views[first]!, 'scroll'));
    const after = viewsSet(unit, cfg, { [first]: { ...found[first]!, afterEnd: 3 } }, FOLDER) as Record<string, Record<string, unknown>>;
    expect(after[first]!.afterEnd).toBe(3);
    const next: Config = structuredClone(cfg);
    next.units[unit]!.views = after;
    expect(Object.hasOwn((viewsSet(unit, next, { [first]: found[first]! }, FOLDER) as Record<string, Record<string, unknown>>)[first]!, 'afterEnd')).toBe(false);
    expect(MOVING).toContain('afterEnd');
  });

  it('takes a clip\'s length from the rule that finds one, and the plan\'s else', () => {
    const clip = Object.keys(found).find((name) => kindOf(name) === 'clip')!;
    const longer = (plan[unit]!.clipSeconds ?? 0) + 1 / data.stepHz;
    const withLength = viewsSet(unit, cfg, { [clip]: { ...found[clip]!, lengthSeconds: longer } }, FOLDER) as Record<string, Record<string, unknown>>;
    expect(withLength[clip]!.lengthSeconds).toBe(longer);
    expect(set[clip]!.lengthSeconds).toBe(plan[unit]!.clipSeconds);
  });

  it('asks a unit\'s rules with its clip\'s length in steps, and with none where the plan gives no clip', () => {
    for (const [name, p] of Object.entries(plan)) {
      const ask = askOf(name, data.stepHz) as { clipSteps?: number };
      if (p.clipSeconds === undefined) expect(ask, name).toEqual({});
      else expect(ask.clipSteps! / data.stepHz, name).toBe(p.clipSeconds);
    }
  });

  it('gives views that lack nothing, by the same reading the list and the views command use', () => {
    for (const [name, view] of Object.entries(set)) expect(viewLacks({ name, kind: kindOf(name), view }, windowNames), name).toEqual([]);
  });

  it('leaves a view it found nothing for as the config holds it', () => {
    const [first, ...rest] = Object.keys(found) as [string, ...string[]];
    const part = viewsSet(unit, cfg, { [first]: found[first]! }, FOLDER) as Record<string, View>;
    for (const name of rest) expect(part[name], name).toEqual(cfg.units[unit]!.views[name]);
  });

  it('writes the end\'s screen on a view of a ride\'s end, and takes an earlier ride\'s end off a view that names none now', () => {
    const [first] = Object.keys(found).filter((n) => found[n]!.rule !== FIRST_SCREEN) as [string];
    const withEnd = viewsSet(unit, cfg, { [first]: { ...found[first]!, end: 'Defeat' } }, FOLDER) as Record<string, Record<string, unknown>>;
    expect(withEnd[first]!.end).toBe('Defeat');
    const next: Config = structuredClone(cfg);
    next.units[unit]!.views = withEnd;
    const again = viewsSet(unit, next, { [first]: found[first]! }, FOLDER) as Record<string, Record<string, unknown>>;
    expect(Object.hasOwn(again[first]!, 'end')).toBe(false);
    for (const view of Object.values(set)) expect(Object.hasOwn(view, 'end')).toBe(false);
  });

  it('writes the end\'s moment on a view whose rule asks one, and takes an earlier ride\'s moment off a view that asks none now', () => {
    const [first] = Object.keys(found).filter((n) => found[n]!.rule !== FIRST_SCREEN) as [string];
    const withMoment = viewsSet(unit, cfg, { [first]: { ...found[first]!, end: 'Defeat', endMoment: RING_DEFEAT } }, FOLDER) as Record<string, Record<string, unknown>>;
    expect([withMoment[first]!.end, withMoment[first]!.endMoment]).toEqual(['Defeat', RING_DEFEAT]);
    const next: Config = structuredClone(cfg);
    next.units[unit]!.views = withMoment;
    const again = viewsSet(unit, next, { [first]: found[first]! }, FOLDER) as Record<string, Record<string, unknown>>;
    expect(Object.hasOwn(again[first]!, 'endMoment')).toBe(false);
    for (const view of Object.values(set)) expect(Object.hasOwn(view, 'endMoment')).toBe(false);
    // A moment that moved between two settings is said as every other field that moves.
    expect(MOVING).toContain('endMoment');
  });

  it('names the replays of the folder that the config\'s views name, each once', () => {
    // The config with no view set (the real one may hold views set by the command): it names no replay.
    const next: Config = structuredClone(cfg);
    for (const u of Object.values(next.units)) u.views = Object.fromEntries(Object.keys(u.views).map((name) => [name, null]));
    expect(replaysNamed(next, FOLDER)).toEqual([]);
    next.units[unit]!.views = set;
    expect(replaysNamed(next, FOLDER)).toEqual([ride.name]);
    expect(replaysNamed(next, 'another-folder')).toEqual([]);
  });

  describe('the ride of a road\'s save when the folder is set again', () => {
    // A view the config holds by a road is kept as it stands by the set (viewsSet), and its road may name the
    // ride its save is made by (`road.ridden`). The eighth round's set passed the config's seed over in every
    // window: the ride four roads named was named by no view's `replay` any longer, was taken out of the folder,
    // and the set said PASS over a config whose roads named no file. The seeds below are the config's own and
    // the ones counted on from it: no number of the game.
    const rider = plan[unit]!.rider;
    const after = cfg.seed + 1;
    const later = after + 1;
    const [ENDS_SO, ENDS_OTHERWISE] = ['clear', 'death'];
    const rode = (seed: number, window: string, route = ENDS_SO, ofLevel = level, by = rider) => ({ name: replayName(ofLevel, by, seed, window), seed, replay: { end: { route } } });
    const was = rode(cfg.seed, aWindow);
    const held = Object.values(real().units).flatMap((u) => Object.values(u.views)).find((v) => v !== null && typeof (v.road as { ridden?: unknown } | undefined)?.ridden === 'string');
    /** The config with no view set but one of `unit`: a view of the real config that a road holds, its road riding `path`. */
    const withRoad = (path: string, more: Record<string, View> = {}): Config => {
      const next: Config = structuredClone(cfg);
      for (const u of Object.values(next.units)) u.views = Object.fromEntries(Object.keys(u.views).map((name) => [name, null]));
      next.units[unit]!.views = { aRoad: { ...held!, road: { ...(held!.road as object), ridden: path } }, ...more };
      return next;
    };
    const fileOf = (r: { replay: object }) => (): object => r.replay;

    it('reads a view of the real config that a road holds on a ridden save', () => {
      expect(held).toBeTruthy();
      expect(after).not.toBe(cfg.seed);
      expect(ENDS_SO).not.toBe(ENDS_OTHERWISE);
    });

    it('names the ride of a road\'s save among the replays the config\'s views name', () => {
      const next = withRoad(`${FOLDER}/${was.name}`);
      expect(replaysNamed(next, FOLDER)).toEqual([was.name]);
      expect(replaysNamed(next, 'another-folder')).toEqual([]);
    });

    it('leaves a road whose ride was ridden again under its name, and one whose ride a view still names', () => {
      const next = withRoad(`${FOLDER}/${was.name}`);
      expect(roadRidesSet(next, FOLDER, [was, rode(after, aWindow)], fileOf(was))).toEqual({ moved: [], lost: [] });
      const named = withRoad(`${FOLDER}/${was.name}`, { aStill: { window: aWindow, replay: `${FOLDER}/${was.name}` } });
      expect(roadRidesSet(named, FOLDER, [rode(after, aWindow)], fileOf(was))).toEqual({ moved: [], lost: [] });
    });

    it('leaves a road whose ride lies in another folder', () => {
      const next = withRoad(`another-folder/${was.name}`);
      expect(roadRidesSet(next, FOLDER, [rode(after, aWindow)], fileOf(was))).toEqual({ moved: [], lost: [] });
    });

    it('moves a road whose ride left to the ride of the set of the same level, rider and window: the lowest seed, however the rides are given', () => {
      const next = withRoad(`${FOLDER}/${was.name}`);
      const want = { moved: [{ unit, view: 'aRoad', from: `${FOLDER}/${was.name}`, to: `${FOLDER}/${rode(after, aWindow).name}`, ended: ENDS_SO }], lost: [] };
      expect(roadRidesSet(next, FOLDER, [rode(after, aWindow), rode(later, aWindow)], fileOf(was))).toEqual(want);
      expect(roadRidesSet(next, FOLDER, [rode(later, aWindow), rode(after, aWindow)], fileOf(was))).toEqual(want);
    });

    it('takes no ride of another window, of another rider or of another level', () => {
      const next = withRoad(`${FOLDER}/${was.name}`);
      const otherRider = RIDER_NAMES.find((n: string) => n !== rider)!;
      const otherLevel = everyLevel(data).find((l: string) => l !== level)!;
      expect(otherRider).toBeTruthy();
      expect(otherLevel).toBeTruthy();
      const others = [rode(after, otherWindow), rode(after, aWindow, ENDS_SO, level, otherRider), rode(after, aWindow, ENDS_SO, otherLevel)];
      const got = roadRidesSet(next, FOLDER, others, fileOf(was));
      expect(got.moved).toEqual([]);
      expect(got.lost).toEqual([{ unit, view: 'aRoad', from: `${FOLDER}/${was.name}`, ended: ENDS_SO, passed: [] }]);
    });

    it('passes a ride that ends another way than the road\'s ride did: its save is another save', () => {
      const next = withRoad(`${FOLDER}/${was.name}`);
      const got = roadRidesSet(next, FOLDER, [rode(after, aWindow, ENDS_OTHERWISE), rode(later, aWindow)], fileOf(was));
      expect(got).toEqual({ moved: [{ unit, view: 'aRoad', from: `${FOLDER}/${was.name}`, to: `${FOLDER}/${rode(later, aWindow).name}`, ended: ENDS_SO }], lost: [] });
      const none = roadRidesSet(next, FOLDER, [rode(after, aWindow, ENDS_OTHERWISE)], fileOf(was));
      expect(none).toEqual({ moved: [], lost: [{ unit, view: 'aRoad', from: `${FOLDER}/${was.name}`, ended: ENDS_SO, passed: [`${FOLDER}/${rode(after, aWindow).name}`] }] });
    });

    it('takes the lowest seed where the road\'s ride is no file any longer, and says its end is not known', () => {
      const next = withRoad(`${FOLDER}/${was.name}`);
      const got = roadRidesSet(next, FOLDER, [rode(later, aWindow), rode(after, aWindow, ENDS_OTHERWISE)], () => null);
      expect(got).toEqual({ moved: [{ unit, view: 'aRoad', from: `${FOLDER}/${was.name}`, to: `${FOLDER}/${rode(after, aWindow).name}`, ended: null }], lost: [] });
    });

    it('follows the moves in the config: the road rides the new file, and nothing else of the view moves', () => {
      const next = withRoad(`${FOLDER}/${was.name}`);
      const before = structuredClone(next);
      const { moved } = roadRidesSet(next, FOLDER, [rode(after, aWindow)], fileOf(was));
      expect(next).toEqual(before);
      followRoads(next, moved);
      const view = next.units[unit]!.views.aRoad as { road: Record<string, unknown> };
      expect(view.road.ridden).toBe(`${FOLDER}/${rode(after, aWindow).name}`);
      const { ridden: _now, ...restNow } = view.road;
      const { ridden: _then, ...restThen } = (before.units[unit]!.views.aRoad as { road: Record<string, unknown> }).road;
      expect(restNow).toEqual(restThen);
      expect({ ...view, road: null }).toEqual({ ...before.units[unit]!.views.aRoad, road: null });
      expect(replaysNamed(next, FOLDER)).toEqual([rode(after, aWindow).name]);
      expect(next.units[unit]!.viewsNote).toContain(roadMovedWords(moved[0]));
    });

    it('says a move and a loss in plain sentences that name the view, the ride that left and the ride that stands in its place', () => {
      const from = `${FOLDER}/${was.name}`;
      const to = `${FOLDER}/${rode(after, aWindow).name}`;
      const moveSaid = roadMovedWords({ unit, view: 'aRoad', from, to, ended: ENDS_SO });
      for (const word of ['aRoad', from, to, ENDS_SO]) expect(moveSaid).toContain(word);
      expect(roadMovedWords({ unit, view: 'aRoad', from, to, ended: null })).toContain('not known');
      const lostSaid = roadLostWords({ unit, view: 'aRoad', from, ended: ENDS_SO, passed: [to] });
      for (const word of [unit, 'aRoad', from, to, ENDS_SO, 'NOT HELD']) expect(lostSaid).toContain(word);
    });
  });

  describe('what moved when a unit is set again', () => {
  const seconds = Object.keys(set).filter((n) => typeof set[n]!.second === 'number');
  const [first] = seconds as [string];
  const now = { dataHash: data.hash, buildCommit: 'abc1234' };
  const short = data.hash.slice(0, 12);

  it('says no move of a first value, nor of a view found where it stood', () => {
    expect(viewMoves(Object.fromEntries(Object.keys(set).map((name) => [name, null])), set)).toEqual([]);
    expect(viewMoves(set, structuredClone(set))).toEqual([]);
  });

  it('names each view that moved, a field a move, in the order of the fields', () => {
    const later = structuredClone(set);
    const was = later[first]!.second as number;
    later[first]!.second = was + 1;
    later[first]!.end = 'Defeat';
    expect(MOVING.indexOf('second')).toBeLessThan(MOVING.indexOf('end'));
    expect(viewMoves(set, later)).toEqual([`${first}: second ${was} to ${was + 1}, end none to Defeat`]);
  });

  it('says whether the data set and the build are those of the replays before, and what moved of the views', () => {
    const same = movedWords(set, structuredClone(set), [now], now) as string;
    expect(same).toBe(`the data set is the one of the replays before (${short}), the build too (abc1234); every view was found again by its rule where it stood`);
    const other = 'f'.repeat(data.hash.length);
    const later = structuredClone(set);
    later[first]!.window = 'elsewhere';
    const moved = movedWords(set, later, [{ dataHash: other, buildCommit: 'old0001' }, { dataHash: other }], now) as string;
    expect(moved).toContain(`the data set moved from ${other.slice(0, 12)} to ${short}`);
    expect(moved).toContain('the build moved from old0001, not said to abc1234');
    expect(moved).toContain(`views moved: ${first}: window ${String(set[first]!.window)} to elsewhere`);
    expect(movedWords(set, later, [], now)).toMatch(/^the replays before it are gone; views moved/);
  });
  });
});

describe('the views that ride apart from the one seed', () => {
  const apartUnits = Object.entries(plan).filter(([, p]) => p.apart !== undefined);

  it('are planned views of a ride, each with a rider of bots/, and the unit names the ruling they are logged under', () => {
    expect(apartUnits.length).toBeGreaterThan(0);
    for (const [unit, p] of apartUnits) {
      expect(p.apartSaid, unit).toEqual(expect.stringMatching(/\S/));
      for (const [view, line] of Object.entries(p.apart!)) {
        expect(Object.keys(p.views), `${unit}.${view}`).toContain(view);
        expect(isScreenRule(p.views[view]), `${unit}.${view}`).toBe(false);
        expect(RIDER_NAMES as readonly string[], `${unit}.${view}`).toContain(line.rider);
        expect(apartOf(unit, view), `${unit}.${view}`).toBe(line);
      }
    }
    expect(apartOf('sample', 'still1')).toBeNull();
    expect(apartOf('no-such-unit', 'still1')).toBeNull();
  });

  it('are asked with their own line of the plan over the unit\'s clip length, and no other view is', () => {
    const hz = data.stepHz;
    for (const [unit, p] of apartUnits) {
      const base = askOf(unit, hz) as Record<string, unknown>;
      for (const view of Object.keys(p.views)) {
        expect(askOf(unit, hz, view), `${unit}.${view}`).toEqual({ ...base, ...(p.apart![view]?.ask ?? {}) });
      }
    }
  });

  // THE ONE SEED is the config's seed, or the first seed after the seeds the set PASSED OVER IN EVERY WINDOW AT
  // ONCE (tools/judged.mjs, the set: "no seed is ridden on until a window clears"; a seed that lacks a view of
  // the one seed in a window is passed over in every window, and the folder's README says so under each ride
  // of the one seed). The eighth round's set (Dec 11, 2026, on the cut 13e37adf) passed the config's seed over:
  // this test held the one seed to the config's and was red on that round's rides, which were as the tool made
  // them. Now: every view not apart rides ONE seed, never one before the config's, and every seed from the
  // config's up to it is named passed over under the README's line of each ride of the one seed; a view apart
  // rides a seed after the one seed (the set: "the first seed after the one seed").
  it('stand in the config on a seed after the one seed, each in a replay of its own rider; and every other ride\'s view on the one seed, the config\'s or the first after the seeds the README names passed over in every window at once', () => {
    const cfg = real();
    const entries = readmeEntries(readFileSync(join(ROOT, README), 'utf8')) as Map<string, string[]>;
    const PASSED = 'Seeds passed over, in every window at once:';
    let one: number | null = null;
    const ofOne = new Set<string>();
    const apartSeeds: { at: string; seed: number }[] = [];
    for (const [unit, p] of Object.entries(plan)) {
      for (const [name, rule] of Object.entries(p.views)) {
        if (isScreenRule(rule) || isRouteRule(rule)) continue;
        const view = cfg.units[unit]!.views[name] as { seed: number; level: string; window: string; replay: string };
        const line = p.apart?.[name];
        // The level the view rides: the data's first, or the one the plan's word names (levelOfWord).
        const ridden = levelOfWord(p.level?.[name], level, landOf(data, everyLevel, level), (l: string) => levelFactsOf(l as Parameters<typeof levelFactsOf>[0], data).lord, firstBossRowOf(data)) as string;
        expect(view.level, `${unit}.${name}`).toBe(ridden);
        if (line === undefined) {
          expect(Number.isInteger(view.seed), `${unit}.${name}`).toBe(true);
          one ??= view.seed;
          expect(view.seed, `${unit}.${name}`).toBe(one);
          expect(view.replay, `${unit}.${name}`).toBe(`${FOLDER}/${replayName(ridden, p.rider, one, view.window)}`);
          ofOne.add(view.replay.slice(FOLDER.length + 1));
        } else {
          apartSeeds.push({ at: `${unit}.${name}`, seed: view.seed });
          expect(view.replay, `${unit}.${name}`).toBe(`${FOLDER}/${replayName(ridden, line.rider, view.seed, view.window)}`);
          expect(cfg.units[unit]!.viewsNote, `${unit}.${name}`).toContain(`${name} (seed ${view.seed}, rider ${line.rider})`);
          expect(cfg.units[unit]!.viewsNote, `${unit}.${name}`).toContain(p.apartSaid!);
        }
      }
    }
    expect(one).not.toBeNull();
    expect(one!).toBeGreaterThanOrEqual(cfg.seed);
    expect(apartSeeds.length).toBeGreaterThan(0);
    for (const a of apartSeeds) expect(a.seed, a.at).toBeGreaterThan(one!);
    // Every seed before the one seed, from the config's on, is said passed over under each ride of the one seed.
    expect(ofOne.size).toBeGreaterThan(0);
    for (const file of ofOne) {
      const said = (entries.get(file) ?? []).filter((l) => l.includes(PASSED));
      for (let seed = cfg.seed; seed < one!; seed += 1) expect(said.some((l) => l.includes(`seed ${seed}:`)), `${file}: seed ${seed} is before the one seed ${one} and its line does not say it was passed over`).toBe(true);
      if (one === cfg.seed) expect(said, `${file}: the one seed is the config's, and its line names a seed passed over`).toEqual([]);
    }
  });

  it('are said in the unit\'s note and under the replay\'s line of the README, and the line is no way-out reading', () => {
    const [[unit, p]] = apartUnits as [[string, (typeof plan)[string]]];
    const names = Object.keys(p.apart!);
    const found = Object.fromEntries(names.map((name, n) => [name, { seed: n + 2, ride: { rider: p.apart![name]!.rider } }]));
    const words = apartWords(unit, found) as string;
    for (const [n, name] of names.entries()) expect(words).toContain(`${name} (seed ${n + 2}, rider ${p.apart![name]!.rider})`);
    expect(words).toContain(`By ${p.apartSaid}`);
    expect(apartWords(unit, {})).toBe('');
    expect(apartWords('sample', { still1: { seed: 1, ride: { rider: 'none' } } })).toBe('');
    const lacked = apartLine({ unit, view: names[0], after: 1, said: p.apartSaid, lacked: ['seed 2: never'] }) as string;
    expect(lacked).toBe(`  - Rides apart from the one seed for ${unit} ${names[0]}, by ${p.apartSaid}: the first seed after 1 whose ride in this window, with this rider, shows the view. Seeds that lacked it: seed 2: never.`);
    expect(apartLine({ unit, view: names[0], after: 1, said: p.apartSaid, lacked: [] })).toContain('No seed between lacked it.');
    expect(readWayOutWords(lacked)).toBeUndefined();
    const hz = data.stepHz;
    const [aWindow] = windowNames as [string];
    const ride = {
      name: replayName(level, 'none', 2, aWindow), level, rider: 'none', seed: 2, window: aWindow, capRow: 'computer',
      replay: { dataHash: data.hash, steps: hz, checkpoints: [{}], end: { route: 'clear', tick: hz } },
      apart: [{ unit, view: names[0], after: 1, said: p.apartSaid, lacked: [] }],
    };
    const text = readme([ride], { [unit]: { [names[0]!]: { ride, second: 0.5, step: hz / 2, rule: 'x', words: 'y' } } }, hz, 'abc1234', data.hash) as string;
    expect((readmeEntries(text) as Map<string, string[]>).get(ride.name)).toEqual([expect.stringContaining(`\`${ride.name}\`: level ${level}, rider none, seed 2,`), apartLine(ride.apart[0])]);
  });

  it('a view a ruling moved is said in its unit\'s note at every setting, with the ruling it is logged under', () => {
    const ruled = Object.entries(plan).filter(([, p]) => p.ruled !== undefined);
    const cfg = real();
    expect(ruled.length).toBeGreaterThan(0);
    for (const [unit, p] of ruled) {
      const words = ruledWords(unit) as string;
      for (const [name, r] of Object.entries(p.ruled!)) {
        expect(Object.keys(p.views), `${unit}.${name}`).toContain(name);
        expect(words).toContain(` By ${r.said}, ${name} ${r.moved}; the move is logged as that ruling's.`);
        expect(cfg.units[unit]!.viewsNote, `${unit}.${name}`).toContain(r.said);
      }
    }
    expect(ruledWords(Object.keys(plan).find((unit) => plan[unit]!.ruled === undefined)!)).toBe('');
  });
});

describe('the folder\'s README', () => {
  const hz = data.stepHz;
  const rideOf = (window: string, passedOver: string[] = []) => ({
    name: replayName(level, 'none', 1, window), level, rider: 'none', seed: 1, window, capRow: 'computer', passedOver,
    replay: { dataHash: data.hash, steps: hz, checkpoints: [{}, {}], end: { route: 'clear', tick: hz } },
  });
  const [aWindow, otherWindow] = windowNames as [string, string];
  const a = { ...rideOf(aWindow, ['seed 0: w: x still1 (r): never']), end: { title: 'Defeat' } };
  const b = rideOf(otherWindow);
  const found = { unitA: { still1: { ride: a, second: 0.5, step: hz / 2, rule: 'densestCrowd', words: 'most' }, clip: { ride: b, second: 0, step: 0, rule: 'opening', words: 'start' } } };
  const text = readme([a, b], found, hz, 'abc1234', data.hash) as string;

  it('holds a line a replay with its level, rider, seed, window, cap row, data set, length, end and views, and the seeds passed over', () => {
    const entries = readmeEntries(text) as Map<string, string[]>;
    expect([...entries.keys()].sort()).toEqual([a.name, b.name].sort());
    const [line, passed] = entries.get(a.name)!;
    for (const word of [`level ${level}`, 'rider none', 'seed 1', `window ${aWindow}`, 'cap row computer', `data ${data.hash}`, `${hz} steps`, '2 checkpoints', `ends in clear at tick ${hz}`, 'unitA still1 at second 0.5', 'densestCrowd: most']) expect(line, word).toContain(word);
    expect(passed).toContain('seed 0: w: x still1 (r): never');
    expect(line).toContain(`ends in clear at tick ${hz}, on the screen Defeat.`);
    expect(entries.get(b.name)![0]).toContain(`ends in clear at tick ${hz}. Its views`);
    expect(entries.get(b.name)).toHaveLength(1);
    expect(text).toContain('build abc1234');
    expect(text).toContain(`node tools/judged.mjs --set`);
    expect(README).toBe(`${FOLDER}/README.md`);
  });

  it('keeps the lines of replays a later run did not ride, and writes a ridden one\'s line anew', () => {
    const before = readmeEntries(text) as Map<string, string[]>;
    const again = rideOf(aWindow);
    const next = readme([again], { unitA: { still1: { ride: again, second: 0.25, step: hz / 4, rule: 'densestCrowd', words: 'most' } } }, hz, 'def5678', data.hash, new Map([[b.name, before.get(b.name)!]])) as string;
    const entries = readmeEntries(next) as Map<string, string[]>;
    expect(entries.get(b.name)).toEqual(before.get(b.name));
    expect(entries.get(a.name)).toHaveLength(1);
    expect(entries.get(a.name)![0]).toContain('unitA still1 at second 0.25');
    expect(next).toContain('build def5678');
    expect(next).not.toContain('build abc1234');
  });

  // THE FAULT (found Dec 11, 2026 on `node tools/judged.mjs --set arsenal`, row O2252): a run that set one unit
  // alone wrote the line of every replay it rode with that unit's views only, so the views of the other units
  // that come from the same replay fell out of the folder's list.
  describe('a replay ridden again by a run that set one unit of several', () => {
    const again = rideOf(aWindow);
    const second = { ride: a, second: 0.75, step: (hz * 3) / 4, rule: 'lastBossMarks', words: 'marks; 1 hand, the most' };
    const whole = readme([a, b], { unitA: found.unitA, unitB: { still2: second } }, hz, 'abc1234', data.hash) as string;
    const before = readmeEntries(whole) as Map<string, string[]>;
    const ofB = `unitB still2 at second ${second.second} (step ${second.step}; ${second.rule}: ${second.words})`;
    const setAgain = { unitA: { still1: { ride: again, second: 0.25, step: hz / 4, rule: 'densestCrowd', words: 'most' } } };
    const cfg = { units: { unitA: { views: { still1: { replay: `${FOLDER}/${a.name}` } } }, unitB: { views: { still2: { replay: `${FOLDER}/${a.name}` } } } } };

    it('keeps in its line the views of the units the run did not set, after the views it set, as they stood', () => {
      const carried = new Map([[a.name, [{ unit: 'unitB', view: 'still2', text: ofB }]]]);
      const next = readme([again], setAgain, hz, 'def5678', data.hash, new Map([[b.name, before.get(b.name)!]]), null, carried) as string;
      const [line] = (readmeEntries(next) as Map<string, string[]>).get(a.name)!;
      expect(line).toContain('unitA still1 at second 0.25');
      expect(line).toContain(ofB);
      expect(line!.indexOf('unitA still1')).toBeLessThan(line!.indexOf('unitB still2'));
      expect(line!.endsWith(`${ofB}.`)).toBe(true);
    });

    it('reads the views of a line back, each with its unit and its name, though a view\'s words hold the mark that parts two views', () => {
      const read = viewsOfLine(before.get(a.name)![0], ['unitA', 'unitB']) as { unit: string, view: string, text: string }[];
      expect(read.map((v) => `${v.unit} ${v.view}`)).toEqual(['unitA still1', 'unitB still2']);
      expect(read[1]!.text).toBe(ofB);
      expect(viewsOfLine(before.get(b.name)![0], ['unitA', 'unitB'])).toEqual([{ unit: 'unitA', view: 'clip', text: 'unitA clip at second 0 (step 0; opening: start)' }]);
      expect(viewsOfLine('no line of a replay', ['unitA'])).toEqual([]);
    });

    it('carries a view only of a replay ridden again, of a unit not set in the run, that the config still names from that replay', () => {
      const ridden = new Set([a.name]);
      expect(carriedViews(before, cfg, ['unitA'], FOLDER, ridden)).toEqual(new Map([[a.name, [{ unit: 'unitB', view: 'still2', text: ofB }]]]));
      // Set in the run: found anew, not carried. Not ridden: its whole line is kept elsewhere. No longer named: gone.
      expect(carriedViews(before, cfg, ['unitA', 'unitB'], FOLDER, ridden)).toEqual(new Map());
      expect(carriedViews(before, cfg, ['unitA'], FOLDER, new Set([b.name]))).toEqual(new Map());
      const moved = { units: { ...cfg.units, unitB: { views: { still2: { replay: `${FOLDER}/${b.name}` } } } } };
      expect(carriedViews(before, moved, ['unitA'], FOLDER, ridden)).toEqual(new Map());
      // A view of a route names its level's ride by `ride`: carried as well.
      const byRide = { units: { ...cfg.units, unitB: { views: { still2: { replay: null, ride: `${FOLDER}/${a.name}` } } } } };
      expect(carriedViews(before, byRide, ['unitA'], FOLDER, ridden).get(a.name)).toHaveLength(1);
    });

    it('writes the whole line again as it stood when the run finds the set unit\'s views where they were', () => {
      const asBefore = { ...again, passedOver: a.passedOver, end: a.end };
      const same = { unitA: { still1: { ...found.unitA.still1, ride: asBefore } } };
      const next = readme([asBefore], same, hz, 'abc1234', data.hash, new Map([[b.name, before.get(b.name)!]]), null, carriedViews(before, cfg, ['unitA'], FOLDER, new Set([a.name]))) as string;
      expect((readmeEntries(next) as Map<string, string[]>).get(a.name)).toEqual(before.get(a.name));
    });
  });

  it('leaves the line of the last recording as it stood where a run rode nothing: a set of screens and routes alone records no replay', () => {
    const before = readmeEntries(text) as Map<string, string[]>;
    const last = lastRecordedOf(text) as string;
    expect(last.startsWith(LAST_RECORDED)).toBe(true);
    expect(last).toContain('build abc1234');
    const next = readme([], {}, hz, 'def5678', data.hash, before, last) as string;
    expect(lastRecordedOf(next)).toBe(last);
    expect(next).not.toContain('build def5678');
    expect(readmeEntries(next)).toEqual(before);
    // A run that rode a replay says its own build, whatever stood; and a README with no such line gets one.
    expect(lastRecordedOf(readme([rideOf(aWindow)], {}, hz, 'def5678', data.hash, before, last) as string)).toContain('build def5678');
    expect(lastRecordedOf(readme([], {}, hz, 'def5678', data.hash, before, lastRecordedOf('no such line')) as string)).toContain('build def5678');
    expect(lastRecordedOf('no such line')).toBeNull();
  });
});

describe('a judged replay\'s file name', () => {
  it('is the level, the rider, the seed and the window in lower case with hyphens', () => {
    expect(fileWord('phoneUpright')).toBe('phone-upright');
    expect(fileWord('A.b c')).toBe('a-b-c');
    const names = new Set<string>();
    for (const window of windowNames) {
      const name = replayName(level, 'none', real().seed, window) as string;
      expect(name).toMatch(/^[a-z0-9-]+\.json$/);
      expect(name).toContain(`-seed-${real().seed}-`);
      expect(name.endsWith(`-${fileWord(window)}.json`)).toBe(true);
      names.add(name);
    }
    expect(names.size).toBe(windowNames.length);
  });
});

describe('what a state gives the finders', () => {
  const view = { x: 0, y: 0, w: 4, h: 2 };
  const enemy = (x: number, y: number, radius = 0.5) => ({ pos: { x, y }, radius });
  const riding = (vx: number, vy: number, mountSpeed: number, weapons: { item: string; rank: number; form: string }[] = []) => ({ rider: { vel: { x: vx, y: vy } }, build: { derived: { mountSpeed }, weapons } });
  const state = (more: Record<string, unknown> = {}) => ({ view, enemies: [], hazards: [], boss: null, run: { overlay: null, pause: null, end: null }, ...riding(0, 0, 1), ...more });

  it('gives the knight\'s pace as a share of his mount\'s speed, and the weapons he holds in their order', () => {
    // A 3-4-5 triangle: the speed is 5 of a mount's 5, then of a mount's 10.
    expect(factsOf(state(riding(3, 4, 5)), 0)).toMatchObject({ pace: 1, held: '' });
    expect(factsOf(state(riding(3, 4, 10)), 0).pace).toBe(0.5);
    // A last bit lost in a sum is no slower ride.
    expect(factsOf(state(riding(0.1 + 0.2, 0, 0.3)), 0).pace).toBe(1);
    expect(factsOf(state(riding(0, 0, 0)), 0).pace).toBe(0);
    const held = [{ item: 'a_sword', rank: 1, form: 'base' }, { item: 'a_bow', rank: 3, form: 'evolved' }];
    expect(factsOf(state(riding(0, 0, 1, held)), 0).held).toBe('a_sword:1:base,a_bow:3:evolved');
  });

  it('counts the enemies whose body touches the view, and the boss\'s marks that lie as a warning', () => {
    const facts = factsOf(state({
      enemies: [enemy(0, 0), enemy(2.4, 0), enemy(2.6, 0), enemy(0, -1.5), enemy(0, 1.6), enemy(-3, 0, 1)],
      hazards: [{ owner: 'boss', phase: 'tell' }, { owner: 'boss', phase: 'live' }, { owner: 'enemies', phase: 'tell' }, { owner: 'boss', phase: 'tell' }],
    }), 7);
    expect(facts).toEqual({ step: 7, inView: 4, overlay: null, stage: null, paused: false, boss: null, bossMarks: 2, ended: false, pace: 0, held: '', mutation: '', mutationFinal: '', pickupsInView: 0, statusInView: 0, barriers: '', barriersInView: 0, named: '', namedWhole: '', chests: '', drops: '', bare: '' });
  });

  it('says what stops the world and which fight the boss is in', () => {
    const facts = factsOf(state({ boss: { fight: 1, last: true, stage: 'fight', more: 1 }, run: { overlay: { kind: 'chest', stage: 'reveal' }, pause: { since: 3 }, end: { route: 'clear' } } }), 0);
    expect(facts).toMatchObject({ overlay: 'chest', stage: 'reveal', paused: true, ended: true, boss: { fight: 1, last: true, stage: 'fight' } });
    expect(factsOf(state({ run: { overlay: { kind: 'hand' }, pause: null, end: null } }), 0)).toMatchObject({ overlay: 'hand', stage: null });
  });
  it('gives the mount\'s mutation with the elements at the last stage apart, the pickups in the view and the enemies in it that show a status', () => {
    const build = { derived: { mountSpeed: 1 }, weapons: [], mutation: { Iron: 1, Light: 3, Frost: 2 } };
    const more = {
      build,
      enemies: [{ ...enemy(0, 0), shown: ['burn', 'slow'] }, { ...enemy(1, 0), shown: [] }, enemy(-1, 0), { ...enemy(9, 9), shown: ['burn'] }, { ...enemy(1.5, 0.5), shown: ['rot'] }],
      field: { pickups: [{ pos: { x: 0, y: 0 } }, { pos: { x: 2, y: 1 } }, { pos: { x: 2.1, y: 0 } }, { pos: { x: 0, y: -1.1 } }] },
    };
    expect(factsOf(state(more), 0, { finalStage: 3 })).toMatchObject({ inView: 4, statusInView: 2, pickupsInView: 2, mutation: 'Iron:1,Light:3,Frost:2', mutationFinal: 'Light' });
    expect(factsOf(state(more), 0, { finalStage: 2 }).mutationFinal).toBe('Light,Frost');
    // The stages above are this test's own; the data's last stage is read below.
    // With no measure of the data no element is said to stand at the last stage.
    expect(factsOf(state(more), 0)).toMatchObject({ mutation: 'Iron:1,Light:3,Frost:2', mutationFinal: '' });
  });
  it('reads a mutation\'s last stage from the data\'s view, and refuses a tree whose data gives none', async () => {
    const measures = await traceMeasures({ load: async () => dataIndex });
    expect(measures).toEqual({ finalStage: (dataIndex as unknown as { proseNumber: (name: string) => number }).proseNumber(FINAL_STAGE) });
    expect(measures.finalStage).toBeGreaterThan(0);
    await expect(traceMeasures({ load: async () => ({ proseNumber: () => 0 }) })).rejects.toThrow(/no last stage of a mutation/);
  });
});

describe('what a state and its step\'s events give the rule of a named elite with a chest dropping', () => {
  const view = { x: 0, y: 0, w: 4, h: 2 };
  const body = (id: number, name: string, form: string, x: number, y: number) => ({ id, body: name, form, pos: { x, y }, radius: 0.5 });
  const chest = (id: number, x: number, y: number, more: Record<string, unknown> = {}) => ({ id, pos: { x, y }, source: 'elite', opened: false, touched: false, ...more });
  const state = (more: Record<string, unknown> = {}) => ({ view, enemies: [], hazards: [], boss: null, run: { overlay: null, pause: null, end: null }, rider: { vel: { x: 0, y: 0 } }, build: { derived: { mountSpeed: 1 }, weapons: [] }, ...more });

  it('names the named elites whose body touches the view, in the field\'s order, and no body of another form', () => {
    const enemies = [body(3, 'a_captain', NAMED_ELITE, 0, 0), body(4, 'a_raider', 'elite', 1, 0), body(5, 'a_warden', NAMED_ELITE, 2.4, 0), body(6, 'a_far', NAMED_ELITE, 2.6, 0), body(7, 'a_boss', 'boss', 0, 0)];
    expect(factsOf(state({ enemies }), 0).named).toBe('a_captain,a_warden');
    expect(factsOf(state(), 0).named).toBe('');
  });

  it('lists the chests that lie in the view, neither touched nor opened, by id', () => {
    const chests = [chest(1, 0, 0), chest(2, 2, 1), chest(3, 2.1, 0), chest(4, 0, 0.5, { touched: true }), chest(5, 0, -0.5, { opened: true })];
    expect(factsOf(state({ field: { chests } }), 0).chests).toBe('1,2');
    expect(factsOf(state({ field: {} }), 0).chests).toBe('');
  });

  it('lists the chests that the step\'s events say dropped in the view, and none of a step told no event', () => {
    const events = [{ type: CHEST_DROPPED, id: 2, source: 'elite', pos: { x: 1, y: 0 } }, { type: 'enemyKilled', id: 9, pos: { x: 0, y: 0 } }, { type: CHEST_DROPPED, id: 3, source: 'boss', pos: { x: 9, y: 0 } }, { type: CHEST_DROPPED, id: 4, source: 'war', pos: { x: -2, y: -1 } }];
    expect(factsOf(state(), 5, {}, events).drops).toBe('2,4');
    expect(factsOf(state(), 5).drops).toBe('');
  });

  it('the two words are the contract\'s: an event\'s name and an enemy\'s form', () => {
    expect(sim.EVENT_TYPES).toContain(CHEST_DROPPED);
    // A named elite of the data stands in the field as that form (src/sim/contract/types.ts, EnemyForm).
    const forms: Record<sim.EnemyForm, true> = { regular: true, elite: true, namedElite: true, giant: true, boss: true, helper: true, event: true, child: true, part: true };
    expect(Object.keys(forms)).toContain(NAMED_ELITE);
  });

  it('reads the length of a chest\'s drop from the scene\'s own two lengths', async () => {
    const lives = await import('../../src/scenes/level/standin-style');
    const rules = { sim, load: async (file: string) => { expect(file).toBe(SCENE_LIVES); return lives; } };
    const drop = await dropMeasures(rules) as { dropSteps: number };
    // src/scenes/level/model.ts, the event chestDropped: the chest's ring lives a burst's life and a ring's life.
    expect(drop).toEqual({ dropSteps: sim.ticksOf(lives.LIFE_S.burst) + sim.ticksOf(lives.LIFE_S.ring) });
    expect(drop.dropSteps).toBeGreaterThan(0);
    await expect(dropMeasures({ sim, load: async () => ({}) })).rejects.toThrow(/gives no length/);
  });
});

// The lead's ruling of Dec 6, 2026, 12:16 PM MT: "a still named for a chest dropping must show the chest ... the
// body of the chest is seen in the picture (not under the star, not under a body)". The sizes below are these
// cases' own, of no data: a view eight wide and six high with a strip of one under its top, a chest whose
// picture is half a unit across, a body drawn twice its radius high, a knight on a mount one unit long.
describe('whether a chest lies bare in the picture', () => {
  type Rect = { part: string; x: number; y: number; w: number; h: number };
  const picture = { chestHalf: 0.25, drawnHigh: (r: number) => 2 * r, riderRadius: 0.5, mountHalf: 0.5, hudOver: (_: unknown): Rect[] => [], deadSteps: (form: string) => (form === 'boss' ? 10 : 4) };
  const view = { x: 0, y: 0, w: 8, h: 6, zoom: 1, base: { w: 8, h: 6, hudTop: 1 } };
  const FAR = { x: 3, y: 2 };
  const body = (x: number, y: number, radius = 0.5) => ({ id: 1, body: 'a_raider', form: 'regular', pos: { x, y }, radius });
  const chest = (id: number, x: number, y: number, more: Record<string, unknown> = {}) => ({ id, pos: { x, y }, source: 'elite', opened: false, touched: false, ...more });
  const state = (more: Record<string, unknown> = {}) => ({ view, enemies: [], hazards: [], boss: null, run: { overlay: null, pause: null, end: null }, rider: { pos: FAR, vel: { x: 0, y: 0 } }, build: { derived: { mountSpeed: 1 }, weapons: [] }, field: { chests: [chest(1, 0, 0)] }, ...more });

  it('says so of a chest in the open, and of none that is touched or opened', () => {
    expect(bareChests(state(), picture)).toEqual([1]);
    expect(bareChests(state({ field: { chests: [chest(1, 0, 0, { touched: true }), chest(2, 1, 0, { opened: true }), chest(3, -1, 0)] } }), picture)).toEqual([3]);
    expect(bareChests(state({ field: {} }), picture)).toEqual([]);
  });

  it('says no of a chest that the picture of a body reaches: as high over the body\'s feet as its class is drawn, as wide as high', () => {
    // A body of radius 0.5 is drawn 1 high and 1 wide: feet at (0, 0.5), its picture spans x -0.5 to 0.5, y -0.5 to 0.5.
    expect(bareChests(state({ enemies: [body(0, 0.5)] }), picture)).toEqual([]);
    // Feet far below: the picture's top still reaches the chest's foot (y 0.25) while the feet are less than 1.25 below.
    expect(bareChests(state({ enemies: [body(0, 1.2)] }), picture)).toEqual([]);
    expect(bareChests(state({ enemies: [body(0, 1.25)] }), picture)).toEqual([1]);
    // Feet above the chest's top: the picture stands over its feet and reaches nothing under them.
    expect(bareChests(state({ enemies: [body(0, -0.25)] }), picture)).toEqual([1]);
    expect(bareChests(state({ enemies: [body(0, -0.2)] }), picture)).toEqual([]);
    // Beside it: clear from where the two boxes only touch.
    expect(bareChests(state({ enemies: [body(0.75, 0.5)] }), picture)).toEqual([1]);
    expect(bareChests(state({ enemies: [body(0.7, 0.5)] }), picture)).toEqual([]);
    // A taller body reaches further: drawn 2 high and 2 wide.
    expect(bareChests(state({ enemies: [body(1.2, 2, 1)] }), picture)).toEqual([]);
    // One body over it among many clear of it is enough.
    expect(bareChests(state({ enemies: [body(2, 2), body(-2, 1), body(0, 0.5)] }), picture)).toEqual([]);
  });

  it('says no of a chest under a body that is dying there, for as long as the scene lists the dead', () => {
    // Step 25085 of the ride of Dec 6, 2026: the boss's chest lay under the boss as he fell.
    const dying = [{ pos: { x: 0, y: 0.5 }, radius: 0.5, until: 9 }];
    expect(bareChests(state(), picture, dying)).toEqual([]);
    expect(bareChests(state(), picture, [{ ...dying[0]!, pos: { x: 0.75, y: 0.5 } }])).toEqual([1]);
    expect(bareChests(state(), picture, [])).toEqual([1]);
  });

  it('keeps the dying of a step from its kills: where each stood, how wide it was when it lived, and the world tick its death is spent by its form', () => {
    // The scene counts a death in world ticks (bodies.ts: listed while the tick is under the kill's tick and the form's time), which stand while a screen holds the world: so the kill's own tick, never the step.
    const killed = (id: number, form: string, x: number, y: number, tick: number) => ({ type: ENEMY_KILLED, tick, id, body: 'a_body', form, weapon: null, credit: true, pos: { x, y } });
    const radii = new Map([[3, 0.5], [4, 1.5]]);
    const first = dyingOf([], [killed(3, 'regular', 1, 2, 7), { type: CHEST_DROPPED, tick: 7, id: 1, pos: { x: 1, y: 2 } }, killed(4, 'boss', 0, 0, 7), killed(9, 'regular', 5, 5, 6)], 7, radii, picture);
    // A regular's death is 4 ticks, a boss's 10; a body never seen alive has no width.
    expect(first).toEqual([{ pos: { x: 1, y: 2 }, radius: 0.5, until: 11 }, { pos: { x: 0, y: 0 }, radius: 1.5, until: 17 }, { pos: { x: 5, y: 5 }, radius: 0, until: 10 }]);
    // The spent are dropped as the world's tick comes to their end, and none while the tick stands.
    expect(dyingOf(first, [], 9, radii, picture)).toEqual(first);
    expect(dyingOf(first, [], 9, radii, picture)).toEqual(first);
    expect(dyingOf(first, [], 10, radii, picture)).toEqual([first[0], first[1]]);
    expect(dyingOf(first, [], 11, radii, picture)).toEqual([first[1]]);
    expect(dyingOf(first, [], 17, radii, picture)).toEqual([]);
  });

  it('names the named elites whose picture stands whole in the view, under the strip and under no part of the interface, beside those that touch it', () => {
    const elite = (name: string, x: number, y: number) => ({ id: 1, body: name, form: NAMED_ELITE, pos: { x, y }, radius: 0.5 });
    // A picture 1 high and 1 wide over the feet. The view's sides at x -4 and 4, its foot at y 3, the strip's foot at y -2.
    const enemies = [elite('a_whole', 0, 0), elite('at_the_side', 3.6, 0), elite('at_the_corner', -3.5, 3), elite('under_the_strip', 0, -1.1), elite('at_the_strip', 0, -1), elite('below_the_foot', 2, 3.1), { ...elite('a_raider', 1, 0), form: 'elite' }];
    expect(factsOf(state({ enemies }), 0, { picture })).toMatchObject({ named: 'a_whole,at_the_side,at_the_corner,under_the_strip,at_the_strip,below_the_foot', namedWhole: 'a_whole,at_the_corner,at_the_strip' });
    const tray: Rect = { part: 'tray', x: -0.5, y: -0.5, w: 0.25, h: 0.25 };
    expect(factsOf(state({ enemies }), 0, { picture: { ...picture, hudOver: () => [tray] } }).namedWhole).toBe('at_the_corner,at_the_strip');
    // With no sizes of the scene handed none is said to stand whole.
    expect(factsOf(state({ enemies }), 0)).toMatchObject({ named: 'a_whole,at_the_side,at_the_corner,under_the_strip,at_the_strip,below_the_foot', namedWhole: '' });
  });

  it('says of a fight its phase of its phases, and whether the fight\'s own body stands whole in the view', () => {
    const fighter = (x: number, y: number) => ({ id: 7, body: 'a_lord', form: 'boss', pos: { x, y }, radius: 0.5 });
    const fight = (more: Record<string, unknown> = {}) => ({ fight: 2, last: true, stage: 'fight', enemyId: 7, ...more });
    // A boss or a giant writes no phase: 1 of 1 (src/sim/contract/types.ts, BossFight.phase: "Absent = 1 and 1").
    expect(factsOf(state({ boss: fight(), enemies: [fighter(0, 0)] }), 0, { picture }).boss).toEqual({ fight: 2, last: true, stage: 'fight', phase: 1, phases: 1, whole: true, flash: false });
    expect(factsOf(state({ boss: fight({ phase: 2, phases: 3 }), enemies: [fighter(0, 0)] }), 0, { picture }).boss).toEqual({ fight: 2, last: true, stage: 'fight', phase: 2, phases: 3, whole: true, flash: false });
    // His picture 1 high and 1 wide over his feet: at the view's side, under the strip, and under a part of the interface he is not whole.
    expect(factsOf(state({ boss: fight(), enemies: [fighter(3.6, 0)] }), 0, { picture }).boss).toMatchObject({ whole: false });
    expect(factsOf(state({ boss: fight(), enemies: [fighter(0, -1.1)] }), 0, { picture }).boss).toMatchObject({ whole: false });
    const tray: Rect = { part: 'tray', x: -0.5, y: -0.5, w: 0.25, h: 0.25 };
    expect(factsOf(state({ boss: fight(), enemies: [fighter(0, 0)] }), 0, { picture: { ...picture, hudOver: () => [tray] } }).boss).toMatchObject({ whole: false });
    // In a warning no body stands yet (enemyId -1); a body of another id is not the fight's; with no sizes of the scene none is said whole.
    expect(factsOf(state({ boss: fight({ enemyId: -1 }), enemies: [fighter(0, 0)] }), 0, { picture }).boss).toMatchObject({ whole: false });
    expect(factsOf(state({ boss: fight({ enemyId: 8 }), enemies: [fighter(0, 0)] }), 0, { picture }).boss).toMatchObject({ whole: false });
    expect(factsOf(state({ boss: fight(), enemies: [fighter(0, 0)] }), 0).boss).toMatchObject({ phase: 1, phases: 1, whole: false });
  });

  // The lead's word of Dec 6, 2026, 5:29 PM MT: "a step where the lord is not in his white flash". The scene
  // lays the white on a body from the hit that began it for the flash's length (src/scenes/level/model.ts,
  // the event enemyHit and `life.flash`; a hit a guard halved lays none). The counts are this test's own.
  it('RED FIRST: keeps the world tick of the last hit the fight\'s own body took, not a guarded one and not another body\'s', () => {
    const fight = { fight: 2, last: true, stage: 'fight', enemyId: 7 };
    const at = (tick: number, boss: unknown = fight) => state({ boss, clock: { tick } });
    const hit = (id: number, more: Record<string, unknown> = {}) => ({ type: ENEMY_HIT, id, ...more });
    expect(sim.EVENT_TYPES).toContain(ENEMY_HIT);
    expect(fightStruck(null, [], at(4))).toBeNull();
    expect(fightStruck(null, [hit(7)], at(4))).toEqual({ id: 7, tick: 4 });
    expect(fightStruck({ id: 7, tick: 4 }, [hit(8), hit(7, { guarded: true }), { type: ENEMY_KILLED, id: 7 }], at(6))).toEqual({ id: 7, tick: 4 });
    expect(fightStruck({ id: 7, tick: 4 }, [hit(8), hit(7)], at(6))).toEqual({ id: 7, tick: 6 });
    // No fight, a warning with no body yet, another fight's body: the stamp of the body before is dropped.
    expect(fightStruck({ id: 7, tick: 4 }, [], at(6, null))).toBeNull();
    expect(fightStruck({ id: 7, tick: 4 }, [hit(7)], at(6, { ...fight, enemyId: -1 }))).toBeNull();
    expect(fightStruck({ id: 7, tick: 4 }, [], at(6, { ...fight, enemyId: 9 }))).toBeNull();
  });

  it('RED FIRST: says of a fight whether its body may show the white of a hit: for the flash\'s steps from the hit, and not after', () => {
    const fighter = { id: 7, body: 'a_lord', form: 'boss', pos: { x: 0, y: 0 }, radius: 0.5 };
    const fight = { fight: 2, last: true, stage: 'fight', enemyId: 7 };
    const at = (tick: number) => state({ boss: fight, enemies: [fighter], clock: { tick } });
    const measures = { picture, flashSteps: 3 };
    const flash = (tick: number, struck: { id: number; tick: number } | null, m: Record<string, unknown> = measures) => (factsOf(at(tick), 0, m, [], [], struck).boss as { flash: boolean }).flash;
    expect(flash(10, null)).toBe(false);
    expect([10, 11, 12, 13, 14].map((tick) => flash(tick, { id: 7, tick: 10 }))).toEqual([true, true, true, false, false]);
    // A stamp of another body is not this fight's; and with no length of the flash handed, nothing is said.
    expect(flash(10, { id: 8, tick: 10 })).toBe(false);
    expect(flash(10, { id: 7, tick: 10 }, { picture })).toBe(false);
  });

  it('RED FIRST: reads the flash\'s length from the scene\'s own file, in steps as the scene turns it', async () => {
    const kinds = await import('../../src/scenes/level/kinds');
    const asked: string[] = [];
    const measures = await flashMeasures({ sim, load: async (file: string) => { asked.push(file); return kinds; } });
    expect(asked).toEqual([SCENE_KINDS]);
    // src/scenes/level/model.ts: `flash: ticksOf(hitFlashS())`.
    expect(measures).toEqual({ flashSteps: sim.ticksOf(kinds.hitFlashS()) });
    expect(measures.flashSteps).toBeGreaterThan(0);
    await expect(flashMeasures({ sim, load: async () => ({}) })).rejects.toThrow(/src\/scenes\/level\/kinds\.ts gives no length of a hit's flash \(hitFlashS\)/);
  });

  it('says no of a chest under the knight: as wide as his mount is long or as he is drawn high, the wider; as high over his feet as he is drawn, and his radius under them', () => {
    const riding = (x: number, y: number) => state({ rider: { pos: { x, y }, vel: { x: 0, y: 0 } } });
    expect(bareChests(riding(0, 0), picture)).toEqual([]);
    // His picture: x -0.5 to 0.5 about him, from 1 over his feet to 0.5 under.
    expect(bareChests(riding(0, 1.2), picture)).toEqual([]);
    expect(bareChests(riding(0, 1.25), picture)).toEqual([1]);
    expect(bareChests(riding(0, -0.7), picture)).toEqual([]);
    expect(bareChests(riding(0, -0.75), picture)).toEqual([1]);
    expect(bareChests(riding(0.75, 0), picture)).toEqual([1]);
    // A longer mount is a wider picture.
    expect(bareChests(riding(0.75, 0), { ...picture, mountHalf: 0.6 })).toEqual([]);
  });

  it('says no of a chest whose picture is not whole in the view under the top strip, at the zoom that stands', () => {
    const at = (x: number, y: number, v = view) => bareChests(state({ view: v, field: { chests: [chest(1, x, y)] } }), picture);
    // The view's sides at x -4 and 4, its foot at y 3; the strip's foot at y -2.
    expect(at(3.75, 0)).toEqual([1]);
    expect(at(3.8, 0)).toEqual([]);
    expect(at(-3.8, 0)).toEqual([]);
    expect(at(0, 2.75)).toEqual([1]);
    expect(at(0, 2.8)).toEqual([]);
    expect(at(0, -1.75)).toEqual([1]);
    expect(at(0, -1.8)).toEqual([]);
    // Zoomed out to twice the ground: the strip is twice as deep on the ground (state.view.base.hudTop times the zoom).
    const wide = { x: 0, y: 0, w: 16, h: 12, zoom: 2, base: view.base };
    expect(at(0, -3.75, wide)).toEqual([1]);
    expect(at(0, -3.8, wide)).toEqual([]);
    // A window with no strip.
    expect(at(0, -2.75, { ...view, base: { w: 8, h: 6, hudTop: 0 } })).toEqual([1]);
  });

  it('says no of a chest under a part of the interface that lies over the field, as the contract lays the parts on the ground', () => {
    const tray: Rect = { part: 'tray', x: -4, y: -2, w: 2, h: 1 };
    const under = { ...picture, hudOver: (s: unknown): Rect[] => { expect(s).toMatchObject({ view }); return [tray]; } };
    const at = (x: number, y: number) => bareChests(state({ field: { chests: [chest(1, x, y)] } }), under);
    // The tray on the ground: x -4 to -2, y -2 to -1.
    expect(at(-3, -1.5)).toEqual([]);
    expect(at(-1.8, -1.5)).toEqual([]);
    expect(at(-1.75, -1.5)).toEqual([1]);
    expect(at(-3, -0.75)).toEqual([1]);
  });

  it('is what the trace says of each step, the ids in the field\'s order, and nothing where the scene\'s measures are not handed', () => {
    const chests = [chest(1, 0, 0), chest(2, 2, 1), chest(3, -2, 1)];
    const more = { enemies: [body(2, 1.5)], field: { chests } };
    expect(factsOf(state(more), 0, { picture })).toMatchObject({ chests: '1,2,3', bare: '1,3' });
    expect(factsOf(state(more), 0, { picture }, [], [{ pos: { x: -2, y: 1.5 }, radius: 0.5, until: 4 }])).toMatchObject({ chests: '1,2,3', bare: '1' });
    expect(factsOf(state(more), 0)).toMatchObject({ chests: '1,2,3', bare: '' });
    expect(factsOf(state(more), 0, { finalStage: 3 }).bare).toBe('');
  });

  it('reads the pictures\' sizes from the scene\'s own files and the interface\'s parts from the contract\'s', async () => {
    const style = await import('../../src/scenes/level/standin-style');
    const kinds = await import('../../src/scenes/level/kinds');
    const bodies = await import('../../src/scenes/level/bodies');
    const viewState = await import('../../src/sim/contract/state');
    const modules: Record<string, object> = { [SCENE_LIVES]: style, [SCENE_KINDS]: kinds, [SCENE_BODIES]: bodies, [VIEW_STATE]: viewState };
    const asked: string[] = [];
    const measures = await pictureMeasures({ load: async (file: string) => { asked.push(file); return modules[file]!; } }) as typeof picture;
    expect(asked.sort()).toEqual(Object.keys(modules).sort());
    // src/scenes/level/table.ts, the chest's stand-in: `it.size * RATIO.chest`, the size a loose thing's (model.ts, `this.loose`).
    expect(measures.chestHalf).toBe(kinds.pickupSize() * style.RATIO.chest);
    expect(measures.chestHalf).toBeGreaterThan(0);
    expect(measures.riderRadius).toBe(kinds.riderRadius());
    expect(measures.mountHalf).toBe(kinds.MOUNT_HALF_LENGTH_L);
    // src/scenes/level/model.ts, bodyBox: as high as its class is drawn.
    for (const r of [kinds.pickupSize(), kinds.riderRadius(), kinds.riderRadius() + kinds.pickupSize()]) expect(measures.drawnHigh(r), String(r)).toBe(bodies.drawnHeightL(r));
    expect(measures.drawnHigh(kinds.riderRadius())).toBeGreaterThan(0);
    const some = { view: { x: 1, y: 2, w: 8, h: 6, zoom: 1, base: { w: 8, h: 6, hudTop: 1, hudOver: [{ part: 'tray', x: 0, y: 1, w: 2, h: 1 }] } } };
    expect(measures.hudOver(some)).toEqual(viewState.hudOverGround(some as unknown as sim.State));
    expect(measures.hudOver(some)).toHaveLength(1);
    // How long the scene lists a dead body, by its form (bodies.ts, deadBodyListedTicks).
    for (const form of ['regular', 'elite', NAMED_ELITE, 'giant', 'boss'] as sim.EnemyForm[]) expect(measures.deadSteps(form), form).toBe(bodies.deadBodyListedTicks(form));
    expect(measures.deadSteps('regular')).toBeGreaterThan(0);
    expect(sim.EVENT_TYPES).toContain(ENEMY_KILLED);
    for (const lacks of [SCENE_LIVES, SCENE_KINDS, SCENE_BODIES, VIEW_STATE]) {
      await expect(pictureMeasures({ load: async (file: string) => (file === lacks ? {} : modules[file]!) }), lacks).rejects.toThrow(new RegExp(`${lacks.replace(/[.]/g, '\\.')} gives no `));
    }
  });
});

describe('the start of a ride in a named window', () => {
  const modules: Record<string, object> = { 'src/ui/window-rule.ts': windowRule, 'src/ui/hud-top.ts': hudTop, 'src/data/index.ts': dataIndex };
  const rules = { sim, data, load: async (file: string) => modules[file]! };
  const cfg = real();

  it('gives every window of the config a view of its own shape with a top strip, and a cap row of the data', async () => {
    for (const name of windowNames) {
      const start = await windowStart(rules, cfg, name);
      const size = windows[name]!;
      expect(start.view.w / start.view.h, name).toBeCloseTo(size.width / size.height, 9);
      expect(start.view.hudTop, name).toBeCloseTo(start.hudTopShare * start.view.h, 9);
      expect(start.view.hudTop, name).toBeGreaterThan(0);
      expect(() => data.capRow(start.capRow as Parameters<typeof data.capRow>[0]), name).not.toThrow();
      expect(replayFitsWindow({ start: { view: start.view } }, { name, ...size }), name).toBe(true);
    }
  });

  it('gives the riders\' own window the cap row the riders ride it with', async () => {
    expect((await windowStart(rules, cfg, WINDOW_NAME)).capRow).toBe(CAP_ROW);
  });

  it('refuses a window the config does not hold', async () => {
    await expect(windowStart(rules, cfg, 'no-such-window')).rejects.toThrow(/There is no window "no-such-window"/);
  });
});

describe('the committed replays that M4\'s proof plays', () => {
  it('are the riders\' folder and the judged list\'s, the riders\' first, each in name order; a folder that is not there holds none', () => {
    expect(REPLAY_DIRS).toEqual([REPLAY_DIR, JUDGED_DIR]);
    expect(FOLDER).toBe(JUDGED_DIR);
    // Two folders of this test's own, under the folder git ignores.
    const base = `out/work/test-judged-set-${process.pid}`;
    const [one, two] = [`${base}/one`, `${base}/two`];
    try {
      for (const dir of [one, two]) mkdirSync(join(ROOT, dir), { recursive: true });
      for (const file of [`${one}/b.json`, `${one}/a.json`, `${one}/README.md`, `${two}/c.json`]) writeFileSync(join(ROOT, file), '{}');
      expect(committedReplays([one, two])).toEqual([`${one}/a.json`, `${one}/b.json`, `${two}/c.json`]);
      expect(committedReplays([two, `${base}/not-there`, one])).toEqual([`${two}/c.json`, `${one}/a.json`, `${one}/b.json`]);
      expect(committedReplays([`${base}/not-there`])).toEqual([]);
    } finally {
      rmSync(join(ROOT, base), { recursive: true, force: true });
    }
    // The folders of the repo as they stand: every file named lies in one of the two and is a .json.
    for (const file of committedReplays() as string[]) expect(REPLAY_DIRS.some((dir: string) => file.startsWith(`${dir}/`)) && file.endsWith('.json'), file).toBe(true);
  });
});

describe('the screen a ride ends on', () => {
  const io = { read: (file: string) => readFileSync(join(ROOT, file), 'utf8') };
  const rules = { load: async () => flow };
  type Listed = { id: string; title?: string };
  const listed = (SCREEN_LISTS as string[]).flatMap((file) => (JSON.parse(io.read(file)) as { screens: Listed[] }).screens);
  /** As much of a state as the game's own pick of the screen reads at a run's end. */
  const ended = (route: string) => ({ run: { end: { route, tick: 1 }, overlay: null, pause: null }, gold: { chestGoldAtEnd: 0 }, boss: null });

  it('is the screen the game\'s own flow picks, with the name the plan\'s list gives it: one name for a clear, another for a death', async () => {
    const titles: string[] = [];
    for (const route of ['clear', 'death']) {
      const state = ended(route);
      const picked = flow.runScreen(state as unknown as Parameters<typeof flow.runScreen>[0], flow.freshRunUi());
      const end = await endScreen(rules, io, state);
      expect(end).toEqual({ id: picked.id, moment: picked.moment, title: listed.find((s) => s.id === picked.id)!.title, route });
      expect(typeof end.title).toBe('string');
      titles.push(end.title);
    }
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('refuses a ride that is not over', async () => {
    await expect(endScreen(rules, io, { run: { end: null } })).rejects.toThrow(/is not over/);
  });

  it('the moment the Defeat inside a ring asks is a moment of the death\'s screen in the plan\'s list, and not the one a death with no boss ends at', async () => {
    const end = await endScreen(rules, io, ended('death'));
    const screen = (SCREEN_LISTS as string[]).flatMap((file) => (JSON.parse(io.read(file)) as { screens: { id: string; moments?: { id: string }[] }[] }).screens).find((s) => s.id === end.id)!;
    expect((screen.moments ?? []).map((m) => m.id)).toContain(RING_DEFEAT);
    expect(end.moment).not.toBe(RING_DEFEAT);
    // The rule asks that moment at the ride's last step, and says so of a ride with no end.
    const trace = [{ step: 0, ended: false }, { step: 1, ended: true }];
    expect(findMoment('defeatInRing', trace)).toMatchObject({ step: 1, atEnd: true, endMoment: RING_DEFEAT });
    expect(() => findMoment('defeatInRing', trace.slice(0, 1))).toThrow(/reaches no end/);
    // "the Results" asks no moment: its ride ends as it ends.
    expect(Object.hasOwn(findMoment('results', trace), 'endMoment')).toBe(false);
  });
  it('the knight thrown is the ride\'s last step and some calls of the loop after it, in a ride that ends by a death; the call is the middle of his flight, of the rig\'s share and the data\'s moment', () => {
    const trace = [{ step: 0, ended: false }, { step: 1, ended: true }];
    const found = findMoment('knightThrown', trace, { thrownCall: 5, momentCalls: 20 }) as { step: number; afterEnd: number; endRoute: string; words: string; atEnd?: boolean };
    expect(found).toMatchObject({ step: 1, afterEnd: 5, endRoute: 'death' });
    // No view of the end's screen: the moment stands before it, so no end is written of it.
    expect(found.atEnd).toBeUndefined();
    expect(found.words).toContain('call 5 of 20');
    expect(() => findMoment('knightThrown', trace.slice(0, 1), { thrownCall: 5, momentCalls: 20 })).toThrow(/reaches no end/);
    expect(() => findMoment('knightThrown', trace)).toThrow(/death moment/);
    // The call: half the share of the moment the knight flies, to the nearest call; inside the moment always.
    expect(thrownCall(100, 0.5)).toBe(25);
    expect(thrownCall(10, 1)).toBe(5);
    expect(() => thrownCall(0, 0.5)).toThrow(/death moment/);
    for (const fly of [0, -0.5, 1.5, Number.NaN]) expect(() => thrownCall(100, fly), String(fly)).toThrow(/share/);
    // On the data and the rig as they stand: the moment is the setting's length in steps, the share the rig's own.
    const fall = fallMeasures({ sim, data }, io) as { momentCalls: number; fly: number; thrownCall: number };
    expect(fall.momentCalls).toBe(sim.ticksOf(data.number(DEATH_MOMENT)));
    expect(fall.fly).toBe((JSON.parse(io.read(RIDER_RIG)) as { fallPlay: { fly: number } }).fallPlay.fly);
    expect(fall.thrownCall).toBe(thrownCall(fall.momentCalls, fall.fly));
    expect(fall.thrownCall).toBeGreaterThan(0);
    expect(fall.thrownCall).toBeLessThan(fall.momentCalls * fall.fly);
  });
});

// Keep a way out as a ride tells it (the lead's order of Dec 3, 2026, 7:12 AM MT). The counts here are made
// up from the keys' places in their list: no number of the game, and no ride.
describe('the way-out reading of a ride', () => {
  const keys = WAY_OUT_KEYS as string[];
  const counts = Object.fromEntries(keys.map((key, i) => [key, i + 1])) as Record<string, number>;
  const reading = wayOutReading(counts) as { asked: number; begun: number; cancelled: number; begunWithNone: number; delayed: number };

  it('counts a start by its end: the starts that asked are those begun, cancelled and begun with no way out, and the delayed are of them', () => {
    expect(keys).toEqual(['begun', 'delayed', 'cancelled', 'begunWithNone']);
    expect(reading).toEqual({ ...counts, asked: counts.begun! + counts.cancelled! + counts.begunWithNone! });
    expect(() => wayOutReading({ ...counts, delayed: -1 })).toThrow(/delayed/);
    expect(() => wayOutReading({ ...counts, begun: 0.5 })).toThrow(/begun/);
    expect(() => wayOutReading({})).toThrow(/whole number/);
  });

  it('reads what the rider\'s file tells of a state, once, and says null on a tree with no such file or function', async () => {
    const asked: string[] = [];
    let calls = 0;
    const rules = { load: async (file: string) => { asked.push(file); return { wayOutCounts: (state: { told: Record<string, number> }) => { calls += 1; return state.told; } }; } };
    expect(await wayOutOf(rules, { has: () => true }, { told: counts })).toEqual(reading);
    expect(asked).toEqual([WAY_OUT_FILE]);
    expect(calls).toBe(1);
    expect(await wayOutOf(rules, { has: () => false }, { told: counts })).toBeNull();
    expect(asked).toHaveLength(1);
    expect(await wayOutOf({ load: async () => ({}) }, { has: () => true }, { told: counts })).toBeNull();
  });

  it('writes the reading as a line under the ride\'s replay and reads the same numbers back from it', () => {
    const line = wayOutWords(reading) as string;
    expect(line.startsWith('  - ')).toBe(true);
    expect(line).toContain(WAY_OUT_FILE);
    expect(readWayOutWords(line)).toEqual(reading);
    expect(readWayOutWords(wayOutWords(null))).toBeNull();
    expect(readWayOutWords('  - Seeds passed over, in every window at once: none.')).toBeUndefined();
  });

  it('stands in the folder\'s README under each replay ridden with it, and is read back with the ride\'s level, rider, seed and window', () => {
    const hz = data.stepHz;
    const [aWindow, otherWindow, third] = windowNames as [string, string, string];
    const rideOf = (window: string, more: Record<string, unknown>) => ({
      name: replayName(level, 'none', 1, window), level, rider: 'none', seed: 1, window, capRow: 'computer', passedOver: [],
      replay: { dataHash: data.hash, steps: hz, checkpoints: [{}], end: { route: 'clear', tick: hz } }, ...more,
    });
    const read = rideOf(aWindow, { wayOut: reading, passedOver: ['seed 0: w: x still1 (r): never'] });
    const notRead = rideOf(otherWindow, { wayOut: null });
    const before = rideOf(third, {});
    const text = readme([read, notRead, before], {}, hz, 'abc1234', data.hash) as string;
    const entries = readmeEntries(text) as Map<string, string[]>;
    expect(entries.get(read.name)).toHaveLength(3);
    expect(entries.get(read.name)![1]).toBe(wayOutWords(reading));
    expect(entries.get(notRead.name)).toEqual([expect.any(String), wayOutWords(null)]);
    expect(entries.get(before.name)).toHaveLength(1);
    const rides = rideReadings(text) as { name: string; level: string; rider: string; seed: number; window: string; wayOut?: unknown }[];
    expect(rides).toHaveLength(3);
    expect(rides.find((r) => r.name === read.name)).toEqual({ name: read.name, level, rider: 'none', seed: 1, window: aWindow, wayOut: reading });
    expect(rides.find((r) => r.name === notRead.name)!.wayOut).toBeNull();
    expect(rides.find((r) => r.name === before.name)!.wayOut).toBeUndefined();
    expect(rideReadings('# nothing')).toEqual([]);
  });
});

// The lead's rule of Dec 4, 2026, 3:27 PM MT, (c): "a view of a screen with no ride (window, screen, moment) is
// set by those three, and its proof is that the view tool draws it on the built page"; his word of 3:33 PM MT:
// "judged.mjs --check opens the six too, one command for all 28 set views". What the check opens is read here
// with no browser: the page's answer is a made-up one.
describe('the views of a screen that the check opens on the built page', () => {
  const io = { read: (file: string) => readFileSync(join(ROOT, file), 'utf8') };
  type ScreenView = { unit: string; view: string; rule: string; window: string | null; screen: string | null; moment: string | null; open: { id: string; moment: string } | null; fault: string | null; road?: { route: string; presses: string[]; ridden?: string }; held?: object };
  const cfg = real();
  const list = screenViews(cfg, io) as ScreenView[];
  // A VIEW OPENED FROM OUTSIDE at its screen's first moment. The real config holds none since the Stable's still
  // is met by a road (the keeper's row O2408): the sample is the first view the config holds by a road, its road
  // taken off and its moment the list's first, in a copy of the config. The command still opens such a view so
  // (a screen no save of a ride shows may be kept at its composed look again, in words: `composed`).
  const outside = ((): { cfg: Config; list: ScreenView[] } => {
    const copy = structuredClone(cfg);
    const held = list.find((v) => v.road !== undefined)!;
    const view = copy.units[held.unit]!.views[held.view] as Record<string, unknown>;
    delete view.road;
    view.moment = firstMomentOf(io, screenOfRule(held.rule) as string);
    return { cfg: copy, list: screenViews(copy, io) as ScreenView[] };
  })();

  it('are every planned view of a screen, in the plan\'s order, each with the window, the screen and the moment the config holds', () => {
    const planned = Object.entries(plan).flatMap(([unit, p]) => Object.entries(p.views).filter(([, rule]) => isScreenRule(rule)).map(([view, rule]) => ({ unit, view, rule })));
    expect(planned.length).toBeGreaterThan(0);
    expect(list.map((v) => ({ unit: v.unit, view: v.view, rule: v.rule }))).toEqual(planned);
    for (const v of list) {
      const held = cfg.units[v.unit]!.views[v.view] as { window?: unknown; screen?: unknown; moment?: unknown };
      expect(v.fault, `${v.unit}.${v.view}`).toBeNull();
      expect({ window: v.window, screen: v.screen, moment: v.moment }).toEqual({ window: held.window, screen: held.screen, moment: held.moment });
      expect(windowNames).toContain(v.window);
    }
  });

  it('are opened by the screen\'s id at the first moment the plan\'s lists give it, the first screen as the page opens with nothing asked, and a view held by a road by nothing from outside', () => {
    for (const v of [...list, ...outside.list]) {
      const id = screenOfRule(v.rule) as string | null;
      if (id === null || v.road !== undefined) expect(v.open, `${v.unit}.${v.view}`).toBeNull();
      else expect(v.open).toEqual({ id, moment: firstMomentOf(io, id) });
    }
    expect(list.some((v) => v.open === null)).toBe(true);
    // The one view of the copy whose road was taken off, and no other: it is opened from outside, with no fault.
    const opened = outside.list.filter((v) => v.open !== null);
    expect(opened.length).toBe(list.filter((v) => v.open !== null).length + 1);
    for (const v of opened) expect(v.fault, `${v.unit}.${v.view}`).toBeNull();
  });

  // The mapper's row O2324; the lead's word of Dec 9, 2026, 1:51 PM MT: "The five stills are of a save that has
  // ridden, made by riding on the page itself". A view the config holds by a road is the screen as a player
  // meets it: it stands on the moment its road reaches, which need not be the list's first.
  it('take a view held by a road as the config holds it: the plan\'s screen, a moment of the plan\'s lists, a whole road, a ride that is a file', () => {
    const [named] = outside.list.filter((v) => v.open !== null) as [ScreenView];
    const id = named.open!.id;
    const moments = momentsOf(io, id) as string[];
    expect(moments[0]).toBe(firstMomentOf(io, id));
    const later = moments.at(-1)!;
    const withRoad = (road: unknown, more: Record<string, unknown> = {}, has: (file: string) => boolean = () => true): ScreenView => {
      const changed = structuredClone(outside.cfg);
      Object.assign(changed.units[named.unit]!.views[named.view] as Record<string, unknown>, { road, ...more });
      return (screenViews(changed, { ...io, has }) as ScreenView[]).find((v) => v.unit === named.unit && v.view === named.view)!;
    };
    const road = { route: 'returning', presses: ['a.control'] };
    const stands = withRoad(road, { moment: later });
    expect(stands.fault).toBeNull();
    expect(stands.open).toBeNull();
    expect(stands.road).toEqual(road);
    expect(stands.held).toMatchObject({ screen: id, moment: later, road });
    expect(withRoad(road, { moment: 'no_moment_of_the_lists' }).fault).toContain(`the plan's lists give ${id} no such moment`);
    expect(withRoad(road, { screen: 'another_screen' }).fault).toContain(`the plan asks for the screen ${id}`);
    expect(withRoad({ route: 'nowhere', presses: [] }).fault).toMatch(/the config's road lacks a route/);
    const ridden = { ...road, ridden: 'a/ride.json' };
    expect(withRoad(ridden, { moment: later }).fault).toBeNull();
    expect(withRoad(ridden, { moment: later }, () => false).fault).toContain('names the ride a/ride.json, and there is no such file');
  });

  it('hold every road of the config whole, and the ride of each save among the folder\'s committed rides', () => {
    const roads = list.filter((v) => v.road !== undefined);
    for (const v of roads) {
      expect(v.fault, `${v.unit}.${v.view}`).toBeNull();
      if (typeof v.road!.ridden === 'string') expect(v.road!.ridden.startsWith(`${FOLDER}/`), `${v.unit}.${v.view}`).toBe(true);
    }
  });

  // THE SCREENS BEHIND MAIN'S EARNED DOORS (the keeper's row O2408: "your still of the Stable with a mount shown,
  // on a ridden save"). While nothing wrote a door the Stable's still was kept at its composed look (`composed`).
  // The app writes a door at the step that earns it now (src/app/earned-doors.ts; src/app/core.ts, earnDoors),
  // so a save that has ridden a stored ride shows the door open, and the still is the screen as a player meets
  // it: by a road on a ridden save, whose last press is the door's own control on Main. The check walks it.
  it('hold every screen behind an earned door of Main by a road on a ridden save, its last press the door\'s own; and keep no view of the config at a composed look', () => {
    const behind = list.filter((v) => (mainMenu.EARNED as readonly string[]).includes(v.screen ?? ''));
    expect(behind.length).toBeGreaterThan(0);
    for (const v of behind) {
      const door = mainMenu.EARNED.find((d) => d === v.screen)!;
      expect(v.road, `${v.unit}.${v.view}`).toBeDefined();
      expect(typeof v.road!.ridden, `${v.unit}.${v.view}`).toBe('string');
      expect(v.road!.presses.at(-1), `${v.unit}.${v.view}`).toBe(mainMenu.doorKey(door));
      expect(v.fault, `${v.unit}.${v.view}`).toBeNull();
    }
    for (const [unit, u] of Object.entries(cfg.units)) {
      for (const [name, view] of Object.entries(u.views)) expect(view !== null && Object.hasOwn(view, 'composed'), `${unit}.${name}`).toBe(false);
    }
  });

  // MAIN'S RESUME CARD (the keeper's row O2409: "MAIN'S RESUME CARD IS SHOWN BY NO RIDDEN SAVE: IT NEEDS A RIDE
  // LEFT MIDWAY BY SAVE AND LEAVE"). A save that has ridden a ride to its end keeps no ride, and its Main shows
  // no card; the plan's still of Main is the Main a player meets after Save and leave: by a road whose ride is
  // left before its end (tools/lib/views-read.mjs, ROAD_LEFT), on the moment the binder gives a Main that keeps
  // a ride and nothing beside, which is the first moment the plan's lists give Main. The check walks it.
  it('hold Main where a ride is kept, the first moment of the plan\'s list, by a road on a ridden save whose ride is left before its end', () => {
    const [main] = mainMenu.screens;
    const ofMain = list.filter((v) => v.screen === main);
    expect(ofMain.length).toBeGreaterThan(0);
    // A Main that keeps a ride: the three other fields are read by no moment, and hold nothing of the game.
    const keeps: mainMenu.MainView = { gold: 0, open: { land: '', level: 0 }, run: true, doors: [], tip: null };
    const kept = mainMenu.momentOf(keeps);
    expect(kept).toBe(firstMomentOf(io, main));
    expect(mainMenu.momentOf({ ...keeps, run: false })).not.toBe(kept);
    for (const v of ofMain) {
      expect(v.moment, `${v.unit}.${v.view}`).toBe(kept);
      expect(typeof v.road?.ridden, `${v.unit}.${v.view}`).toBe('string');
      expect(ROAD_LEFT as string[], `${v.unit}.${v.view}`).toContain((v.road as { left?: string }).left);
      expect(v.fault, `${v.unit}.${v.view}`).toBeNull();
    }
  });

  it('say so of a planned view the config holds no screen, no moment or no window of the config for, and of a moment that is not the list\'s first', () => {
    const [named] = outside.list.filter((v) => v.open !== null) as [ScreenView];
    const without = (field: string, value?: unknown): ScreenView => {
      const changed = structuredClone(outside.cfg);
      const view = changed.units[named.unit]!.views[named.view] as Record<string, unknown>;
      if (value === undefined) delete view[field];
      else view[field] = value;
      return (screenViews(changed, io) as ScreenView[]).find((v) => v.unit === named.unit && v.view === named.view)!;
    };
    expect(without('screen').fault).toMatch(/holds no screen/);
    expect(without('moment').fault).toMatch(/holds no moment/);
    expect(without('window', 'no-such-window').fault).toMatch(/no window of the config/);
    expect(without('screen', 'another_screen').fault).toContain(`the plan asks for the screen ${named.open!.id}`);
    expect(without('moment', 'a_later_moment').fault).toContain(`the first moment of ${named.open!.id} in the plan's lists is ${named.open!.moment}`);
  });

  it('hold the page\'s answer against the config: the same screen and moment is no fault, another of either is named with both', () => {
    const [v] = list as [ScreenView];
    expect(screenFault(v, { screen: v.screen, moment: v.moment })).toBeNull();
    expect(screenFault(v, { screen: 'another_screen', moment: v.moment })).toBe(`the config holds the screen ${v.screen}/${v.moment} in ${v.window}, and the built page stands on another_screen/${v.moment}`);
    expect(screenFault(v, { screen: v.screen, moment: 'a_later_moment' })).toBe(`the config holds the screen ${v.screen}/${v.moment} in ${v.window}, and the built page stands on ${v.screen}/a_later_moment`);
    expect(screenFault(v, { screen: v.screen, moment: null })).toContain('none');
  });
});
