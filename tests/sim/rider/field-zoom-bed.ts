// What the tests of the field's zoom share: the seven names of kit/addenda/031, and the datas the rule is
// tried under. No number of the game is typed here: a data's seven numbers are the made data's own, or are
// each a number the made data already holds under another name.
//
// WHY "OTHER NUMBERS" (the lead's rulings of Dec 5, 2026, 12:45 PM MT): step 1 lands the rule with
// field_zoom_start at 1.00 in the data, which is the rule OFF; and before the addendum's names stand in
// src/data the made data holds none of the seven. A test of the rule ON therefore needs a data that says a
// closer start. The rule is tried as a rule, for any numbers: OTHER below takes each of the seven from a
// setting of another thing, so that none is typed and none is the proposal's by a hand's copy.
import { planTables } from './helpers';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, buildData, makeFixture, stepSeconds, ticksOf, viewOf } from '../../../src/sim/contract/index';
import type { Fixture, RunStart, SimData } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';

export const MADE: SimData = buildData();
const TWO = 1 + 1;
const PER_CENT = 100;

/** The seven names (kit/addenda/031; the seventh by the lead's word of Dec 5, 2026, 12:46 PM MT). */
export const NAMES = {
  start: 'field_zoom_start',
  holdS: 'field_zoom_hold_s',
  fullShare: 'field_zoom_full_share',
  crowdLo: 'field_zoom_crowd_lo',
  crowdHi: 'field_zoom_crowd_hi',
  ratePerS: 'field_zoom_rate_per_s',
  smoothS: 'field_zoom_crowd_smooth_s',
} as const;
export type FieldKey = keyof typeof NAMES;
export type FieldNumbers = Record<FieldKey, number>;
const KEYS = Object.keys(NAMES) as FieldKey[];
const keyOf = (name: string): FieldKey | undefined => KEYS.find((k) => NAMES[k] === name);

/** True where the made data holds all seven names. */
export const MADE_HOLDS = KEYS.every((k) => NAMES[k] in MADE.tables.settings);

/** A zoom under 1.00 that the data already names: one over the ring's widest (boss_camera_max_zoom_out). */
export const CLOSE = 1 / settingNumber('boss_camera_max_zoom_out');

/**
 * A data of other numbers, each read from a setting of another thing:
 *  - the start: CLOSE;
 *  - the hold: the time of a boss's warning;
 *  - the share of the level's length at which the clock's floor is full: the rest place's share across;
 *  - the low count: the seconds of a boss's warning, as a count; the high count: its square and itself;
 *  - the rate: the whole way from the start to 1.00 in a hundredth of a level's length;
 *  - the filter's time: the time of the ring's ease.
 */
const WARN_S = settingNumber('boss_warning_s');
export const OTHER: FieldNumbers = {
  start: CLOSE,
  holdS: WARN_S,
  fullShare: settingNumber('camera_rest_x'),
  crowdLo: Math.round(WARN_S),
  crowdHi: Math.round(WARN_S) * Math.round(WARN_S) + Math.round(WARN_S),
  ratePerS: (1 - CLOSE) / (settingNumber('level_length_s') / PER_CENT),
  smoothS: settingNumber('boss_camera_ease_s'),
};

/** The made data with the seven numbers laid over it: every other number is the made data's. */
export function dataWith(n: FieldNumbers): SimData {
  const rows = Object.fromEntries(KEYS.map((k) => [NAMES[k], { kind: 'number', parsed: true, raw: String(n[k]), value: n[k] }]));
  return {
    ...MADE,
    number: (name) => {
      const key = keyOf(name as string);
      return key !== undefined ? n[key] : MADE.number(name);
    },
    tables: { ...MADE.tables, settings: { ...MADE.tables.settings, ...rows } as SimData['tables']['settings'] },
  };
}

/**
 * The made data with the start laid at the window itself (ZOOM_NONE) and less the rule's other six names: its
 * number of one of the six throws, as the data's own does. The start's name stays, since the contract reads
 * it plain where a state is made and refuses a data that lacks it (src/sim/contract/state.ts, fieldZoomStart;
 * the lead's yes of Dec 5, 2026, 3:01 PM MT, the guard's end of T50). A ride on this data that does not throw
 * has read none of the six.
 */
export const NAMELESS: SimData = {
  ...MADE,
  number: (name) => {
    if (name === NAMES.start) return ZOOM_NONE;
    if (keyOf(name as string) !== undefined) throw new Error(`the data holds no setting ${name as string}`);
    return MADE.number(name);
  },
  tables: {
    ...MADE.tables,
    settings: {
      ...Object.fromEntries(Object.entries(MADE.tables.settings).filter(([name]) => keyOf(name) === undefined)),
      [NAMES.start]: { kind: 'number', parsed: true, raw: String(ZOOM_NONE), value: ZOOM_NONE },
    } as SimData['tables']['settings'],
  },
};

/** The made data's own seven, where it holds them. */
function madeNumbers(): FieldNumbers {
  return Object.fromEntries(KEYS.map((k) => [k, MADE.number(NAMES[k] as Parameters<SimData['number']>[0])])) as FieldNumbers;
}

/** A data the rule is tried under, with its seven numbers. */
export interface Tried { name: string; n: FieldNumbers; data: SimData }
/**
 * The datas with the rule ON: other numbers always; and where the made data holds the seven, its own with
 * the start as it stands if that is under 1.00, else with the start at CLOSE.
 */
export const TRIED: Tried[] = (() => {
  const list: Tried[] = [{ name: 'a data of other numbers', n: OTHER, data: dataWith(OTHER) }];
  if (MADE_HOLDS) {
    const own = madeNumbers();
    const n = own.start < 1 ? own : { ...own, start: CLOSE };
    list.push({ name: own.start < 1 ? 'the made data' : 'the made data with a closer start', n, data: dataWith(n) });
  }
  return list;
})();
/** The same seven with the start at 1.00: the rule off by its number. */
export const offOf = (t: Tried): SimData => dataWith({ ...t.n, start: 1 });

export interface Window { name: string; aspect: number; share: number }
/** The four windows of the plan: the table of BALANCE-feel.md l.55 (the reference size, the top HUD share). */
export const WINDOWS: Window[] = (() => {
  const shapes = planTables('BALANCE-feel').find((t) => t.header.includes('Top HUD share'))!;
  return shapes.rows.map((row) => {
    const cell = row[0]!;
    const size = /`(\d+)x(\d+)`/.exec(cell)!;
    return { name: cell.slice(0, cell.indexOf('(')).trim(), aspect: Number(size[1]) / Number(size[2]), share: parseFloat(row[shapes.header.indexOf('Top HUD share')]!) / PER_CENT };
  });
})();

/** The real rider in a window, under a data. */
export function fixtureOf(data: SimData, w: Window, start: Partial<RunStart> = {}): Fixture {
  return makeFixture({ data, start: { view: viewOf(w.aspect, undefined, w.share), ...start }, modules: { rider } });
}
/** A tick of the rider alone: the world's clock and the wave's go on by one (no fight stands in the way). */
export function tick(f: Fixture, n = 1): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    if (f.state.boss === null) f.state.clock.wave += 1;
    rider.move(f.state, f.ctx);
  }
}

/** The smooth step of the plan: t x t x (3 - 2t), held to 0 and 1 outside. */
export function smooth(t: number): number {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (TWO + 1 - TWO * u);
}
/** The length of the fixture's level, in seconds. */
export const lengthOf = (f: Fixture): number => f.data.level(f.state.meta.start.level).lengthS;
/** The clock's floor at a time of the wave clock, by the addendum's words: the start through the hold, then the smooth step to 1.00 at the full share of the level's length. */
export function floorAt(n: FieldNumbers, lengthS: number, s: number): number {
  const full = n.fullShare * lengthS;
  const t = full > n.holdS ? (s - n.holdS) / (full - n.holdS) : s >= n.holdS ? 1 : 0;
  return t >= 1 ? 1 : n.start + (1 - n.start) * smooth(t);
}
/** The crowd's value at a smoothed count: the start at the low count or under, 1.00 at the high or over, the smooth step between. */
export function crowdAt(n: FieldNumbers, count: number): number {
  const t = n.crowdHi > n.crowdLo ? (count - n.crowdLo) / (n.crowdHi - n.crowdLo) : count >= n.crowdLo ? 1 : 0;
  return t >= 1 ? 1 : n.start + (1 - n.start) * smooth(t);
}
/** The most the field's zoom may move in one tick. */
export const stepMost = (n: FieldNumbers): number => n.ratePerS * stepSeconds();
/** The ticks of some seconds. */
export const ticks = (s: number): number => ticksOf(s);
