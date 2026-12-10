// A ride under Node holds the view the app tells (the lead's order of Dec 4, 2026, 2:08 AM MT: "a ride in Node
// holds the view the app tells, by ONE rule in one place: the app's step() and bots/playRun call the same
// function ... NO copy of the rule in bots/. Red first: a test that the inputs of a Node ride ... hold the
// same view inputs, at the same steps, as the page's own record of that ride ..., in the four windows").
// By the manager's reading (BUILD-43, 3; the lead's mail of Dec 4, 2026, 3:35 AM MT) a fight's number is the
// deepest block it shows while its boss lives: a level whose bars are all of one kind is told no view, the
// finish too, so the rides of the four windows are of the first lord's level whose bars are of two kinds; the
// first level of all whose bars are of two kinds (where it is no lord's: a Runner's or a stronger form's bar
// among plain ones, the screens' revs M and O) is ridden in the window of M5's table, as the first level is
// to hold none; each by the table's own function (bots/levels-ride.ts, levelRide) with the window rule as the
// commands hand it in.
// A view is made by the app's one call (src/ui/hud-top.ts, windowView: the ground, the strip of the kind of
// bar, the HUD's parts over the field, R82), at the start and in every input `view`.
// The page's record is made here, on this tree: the app's own core (src/app/core.ts, the object the page
// steps) is given the Node ride's start and its inputs but the views, with playback off, as the capture's
// page records were made; what it tells the rules of the view must be what the Node ride held, at the same
// ticks. No number is typed: the windows and the seed are config/showcase.json's, the levels the data's.
// THE LONG RIDES STAND BEHIND A FLAG (the lead's order of Dec 4, 2026, 1:28 PM MT and its ruling of 1:38 PM:
// the file under 300 s in everybody's run). With `BAR_VIEW_WHOLE=1` in the environment the four windows ride
// the lord's level whole, as before: the riders' builder runs that alone on each hand-in of its own and on
// each round's merged sha the lead names, and mails its count. Without it the four windows ride the level
// whose bar changes its kind soonest (CUT_LEVEL), each ride CUT one second of the rules' steps (CUT_SPAN,
// the data's stepHz) after the step that told its first view, the Node ride and the app's play alike. The
// first level and the first level of two kinds in the window of M5's table are ridden whole in both.
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import * as simIndex from '../../src/sim/index';
import type { InputBody, InputEvent, LevelId, ReplayFile, RunStart, State, ViewSize } from '../../src/sim/contract/index';
import * as hudTop from '../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../src/ui/window-rule';
import { NO_APP_VIEW, barViewOf, owedRule } from '../../bots/bar-view';
import type { BarKind, BarRule } from '../../bots/bar-view';
import { CAP_ROW, levelFactsOf, startWindow, weaponIdsByName } from '../../bots/command';
import type { SimApi } from '../../bots/command';
import { TEST_RIDER, everyLevel, levelRide, levelsSetup, rideWindows } from '../../bots/levels-ride';
import type { RideWindow, WindowRule } from '../../bots/levels-ride';
import { readCardScore, readRecipes } from '../../bots/plan';
import { playRun } from '../../bots/play';
import { makeMind } from '../../bots/policy';
import { riderStart } from '../../bots/riders';
import { DoubleSim } from './doubles';
import { LEVEL_ID, buildText, data, modelText, read, systemsText } from './files';
import { LOOP_MS, PACK_MS, TWO_LORD_RIDES_MS, TWO_RIDES_MS } from './limits';

const score = readCardScore(modelText).value;
const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;
const hz = data.stepHz;
const fights = data.level(LEVEL_ID).fights;
/** A share as a percent: a unit, no number of the game. */
const PERCENT = 100;
const textPct = textScales()[0]! * PERCENT;

/** The app's whole view of a window of config/showcase.json under a kind of bar: its one call. */
const appView = (name: string, size: { width: number; height: number }, kind?: BarKind): ViewSize => {
  const win = referenceWindow(name, size);
  return hudTop.windowView(win, layoutWindow(win), data, textPct, kind);
};
/** The window rule as bots/levels.mjs and bots/run.mjs hand it in: the app's own functions. */
const rule: WindowRule = {
  shareOf: (name, size) => hudTop.hudTopShareOf(referenceWindow(name, size), textPct),
  viewOf: (name, size, _data, kind) => appView(name, size, kind),
  familyOf: (name, size) => layoutWindow(referenceWindow(name, size)).family,
  bar: hudTop,
  from: 'the test',
};
const windows = rideWindows(simIndex, { read }, data, rule);
const views = (replay: ReplayFile): InputEvent[] => replay.inputs.filter((i) => i.type === 'view');

/** The flag of the long rides: the name of the environment's word, and whether it is set. The test bed's own, never read by the rules. */
const WHOLE_FLAG = 'BAR_VIEW_WHOLE';
const whole = process.env[WHOLE_FLAG] === '1';
/** The span of a cut ride: the calls of step() of one second of the rules after the call that told its first view. A unit of the data, no number of the game. */
const CUT_SPAN = hz;
/** The word of the test's own cut of a ride: no throw of the game. */
const CUT = 'the test cut the ride: its span after the first told view is ridden';

/** A made-up rule: it tells the kind `captioned` at the tick asked, once, and writes a view's width alone. */
const madeUp = (atTick: number): BarRule & { asked: State[] } => {
  const asked: State[] = [];
  return {
    asked,
    barMemoAtStart: () => ({ told: 'bar', owedSince: null }),
    barOwedNow: (memo, state) => {
      asked.push(state);
      if (memo.told !== 'bar' || state.clock.tick < atTick) return null;
      memo.told = 'captioned';
      return memo.told;
    },
    viewInputOf: (view) => ({ type: 'view', w: view.w, h: view.h, hudTop: view.hudTop ?? 0 }),
  };
};
/** A made-up window: its view is as wide as its kind's name is long, so the kinds are told apart. */
const viewOfKind = (kind?: BarKind): ViewSize => ({ w: (kind ?? '').length, h: 1 });

describe('the view a ride under Node holds', () => {
  it('without the app\'s rule is refused: no ride begins with the plain bar\'s view and is told nothing', () => {
    expect(() => barViewOf(undefined as unknown as BarRule, data, LEVEL_ID, viewOfKind)).toThrow(NO_APP_VIEW);
    // The one refusal of every command and ride: a rule that is absent, or holds no `viewOf`, or no `bar`.
    const { viewOf: _view, ...noView } = rule;
    void _view;
    const { bar: _bar, ...noBar } = rule;
    void _bar;
    for (const handed of [undefined, noView, noBar]) expect(() => owedRule(handed, 'a test')).toThrow(`a test ${NO_APP_VIEW}`);
    expect(owedRule(rule, 'a test')).toBe(rule);
  }, PACK_MS);

  it('begins with the strip of the kind the app\'s rule tells at the start', () => {
    const bar: BarRule = { ...madeUp(0), barMemoAtStart: () => ({ told: 'captioned', owedSince: null }) };
    expect(barViewOf(bar, data, LEVEL_ID, viewOfKind).start).toEqual(viewOfKind('captioned'));
  }, PACK_MS);

  it('gives the rule the level\'s own fights, and each run a memo of its own', () => {
    const seen: unknown[] = [];
    const bar: BarRule = { ...madeUp(0), barMemoAtStart: (f) => { seen.push(f); return { told: 'bar', owedSince: null }; } };
    const made = barViewOf(bar, data, LEVEL_ID, viewOfKind);
    const state = new DoubleSim(riderStart('none', { level: LEVEL_ID, view: made.start, modelWay: false, data }), 1, CAP_ROW, { ticks: hz, route: 'clear' }, data).state;
    const one = made.teller()!;
    const other = made.teller()!;
    const told = { type: 'view', w: 'captioned'.length, h: 1, hudTop: 0 };
    // The first run is told, and not again; the second, whose memo is its own, is told as well.
    expect(one(state)).toEqual(told);
    expect(one(state)).toBeNull();
    expect(other(state)).toEqual(told);
    expect(seen.length).toBeGreaterThan(0);
    for (const f of seen) expect(f).toEqual(fights);
  }, PACK_MS);

  it('is asked once a step on the state as it stands, and what it gives goes to the rules after the rider\'s own inputs of that step', () => {
    const atTick = hz;
    const bar = madeUp(atTick);
    const made = barViewOf(bar, data, LEVEL_ID, viewOfKind);
    const sim = new DoubleSim(riderStart('none', { level: LEVEL_ID, view: made.start, modelWay: false, data }), 1, CAP_ROW, { ticks: atTick + hz, route: 'clear' }, data);
    const sent: (readonly InputBody[])[] = [];
    const spied = { state: sim.state, step: (inputs: readonly InputBody[] = []) => { sent.push(inputs); return sim.step(inputs); }, replay: () => sim.replay() };
    const record = playRun(spied, makeMind({ data, seed: 1, score, recipes, modelWay: false, lord: false }), { data, aliveAtS: [], tell: made.teller()! });
    expect(bar.asked.length).toBe(record.steps);
    const told = views(record.replay);
    expect(told).toEqual([{ type: 'view', w: 'captioned'.length, h: 1, hudTop: 0, tick: atTick }]);
    const step = sent.find((inputs) => inputs.some((i) => i.type === 'view'))!;
    expect(step[step.length - 1]!.type).toBe('view');
  }, LOOP_MS);

  it('holds no view input where no teller is handed in, as before', () => {
    const sim = new DoubleSim(riderStart('none', { level: LEVEL_ID, view: viewOfKind(), modelWay: false, data }), 1, CAP_ROW, { ticks: hz, route: 'clear' }, data);
    expect(views(playRun(sim, makeMind({ data, seed: 1, score, recipes, modelWay: false, lord: false }), { data, aliveAtS: [] }).replay)).toEqual([]);
  }, LOOP_MS);

  it('takes, in the window of M5\'s table, the app\'s whole view of each kind of bar from the strip handed in', () => {
    const made = startWindow(simIndex, { read }, data, rule);
    const wide = windows.find((w) => w.view.w === made.view.w && w.view.h === made.view.h)!;
    expect(made.viewOfKind()).toEqual(made.view);
    expect(made.view).toEqual(appView(wide.name, wide.box));
    for (const kind of everyKind) expect(made.viewOfKind(kind)).toEqual(appView(wide.name, wide.box, kind));
    // Without the app's call no view is made: before, it fell without a word to the ground under the share.
    const { viewOf: _none, ...bare } = rule;
    void _none;
    expect(() => startWindow(simIndex, { read }, data, bare as WindowRule)).toThrow(NO_APP_VIEW);
    expect(() => startWindow(simIndex, { read }, data, undefined as unknown as WindowRule)).toThrow(NO_APP_VIEW);
  }, PACK_MS);

  it.each(windows.map((w) => [w.name, w] as const))('%s: the window\'s view is the app\'s whole view under the plain bar, its parts over the field with it', (_name, window) => {
    expect(window.view).toEqual(appView(window.name, window.box));
    expect(window.view.hudOver).toEqual(hudTop.hudOverOf(window.view, layoutWindow(referenceWindow(window.name, window.box)), textPct));
    expect(window.view.hudTop).toBe(simIndex.viewOf(window.box.width / window.box.height, data, rule.shareOf(window.name, window.box)).hudTop);
  }, PACK_MS);

  it('some window of the four has a part of the HUD over the field, so that the views above are not all bare', () => {
    expect(windows.some((w) => (w.view.hudOver ?? []).length > 0)).toBe(true);
  }, PACK_MS);
});

/** The kinds of bar of every fight of the data. */
const everyKind = [...new Set(everyLevel(data).flatMap((id) => data.level(id).fights.map((f) => hudTop.barKindOf(f))))];
const kindsOf = (id: LevelId): Set<BarKind> => new Set(data.level(id).fights.map((f) => hudTop.barKindOf(f)));
/** The first level whose bars are of two kinds: a view is told on its way. */
const TOLD_LEVEL = everyLevel(data).find((id) => kindsOf(id).size > 1)!;
/** The first lord's level whose bars are of two kinds. */
const LORD_LEVEL = everyLevel(data).find((id) => levelFactsOf(id, data).lord && kindsOf(id).size > 1)!;
/**
 * The kinds of bar a ride of a level is told on its way, in order: each fight's whose bar is of another kind
 * than the fight's before it (the first fight's is the start's own view, told by no input; nothing is told at
 * the finish).
 */
const toldKindsOf = (id: LevelId): BarKind[] => {
  const kinds = data.level(id).fights.map((f) => hudTop.barKindOf(f));
  return kinds.filter((kind, i) => i > 0 && kind !== kinds[i - 1]);
};
/** The wave clock, in seconds, at which the first fight of a level whose bar is of another kind than the fight's before it is due; none where its bars are of one kind. */
const firstChangeS = (id: LevelId): number | null => {
  const fights = data.level(id).fights;
  const at = fights.find((f, i) => i > 0 && hudTop.barKindOf(f) !== hudTop.barKindOf(fights[i - 1]!));
  return at ? at.atS : null;
};
/** The level whose bar changes its kind soonest by that clock (the first of them in the data's order): the level of the cut rides. */
const CUT_LEVEL = everyLevel(data)
  .filter((id) => firstChangeS(id) !== null)
  .reduce((best, id) => (firstChangeS(id)! < firstChangeS(best)! ? id : best));

/**
 * What a ride of a level in a window must hold, and the app's own play of it. A cut ride holds the first told
 * view alone, and the rules stepped on after it.
 */
function toldAlike(id: LevelId, window: RideWindow, cut = false): void {
  const { node, page, nodeHash, pageHash } = bothRides(id, window, cut);
  const fights = data.level(id).fights;
  expect(node.start.view).toEqual(appView(window.name, window.box, hudTop.barMemoAtStart(fights).told));
  // A view is told for each change of the bar's kind, in the fights' order: the app's whole view of that kind as the app writes an input.
  const told = views(node);
  expect(told.length).toBeGreaterThan(0);
  const wanted = toldKindsOf(id).map((kind) => hudTop.viewInputOf(appView(window.name, window.box, kind)));
  expect(told.map(({ tick: _tick, ...body }) => body)).toEqual(cut ? wanted.slice(0, told.length) : wanted);
  if (cut) {
    // The first told view alone, and the rules stepped on after it.
    const [first, ...more] = told;
    expect(more).toEqual([]);
    expect(node.end).toBeNull();
    // An input's tick is the count of the calls of step() before its own: the span's calls were made after it.
    expect(node.steps - first!.tick).toBeGreaterThan(CUT_SPAN);
  } else expect(node.end).not.toBeNull();
  expect(views(page)).toEqual(told);
  expect(page.inputs).toEqual(node.inputs);
  expect(page.end).toEqual(node.end);
  expect(pageHash).toBe(nodeHash);
}

/**
 * A Node ride of a level in a window by the table's own function (bots/levels-ride.ts, levelRide: the test rider,
 * kept alive, so a ride comes to its level's last fight) with the window rule handed in, and the app's own play
 * of it. What levelRide made of the rules is kept as it makes it: the start, the replay, the hash. A ride is
 * made once and held for every test that asks for it. A CUT ride is ended by the test's own throw out of the
 * rules' step(), CUT_SPAN calls after the call that told its first view; the app plays as many steps.
 */
const ridden = new Map<string, ReturnType<typeof ridesOf>>();
function bothRides(id: LevelId, window: RideWindow, cut = false) {
  const key = [id, window.name, cut].join(' ');
  if (!ridden.has(key)) ridden.set(key, ridesOf(id, window, cut));
  return ridden.get(key)!;
}
function ridesOf(id: LevelId, window: RideWindow, cut: boolean) {
  const seed = showcase.seed;
  const kept: { start: RunStart; run: ReturnType<typeof simIndex.createSim> }[] = [];
  const spied: SimApi = {
    ...simIndex,
    createSim: (start, ...rest) => {
      const run = simIndex.createSim(start, ...rest);
      kept.push({ start: structuredClone(start), run });
      if (!cut) return run;
      let left: number | null = null;
      return {
        get state() {
          return run.state;
        },
        step(inputs) {
          if (left !== null && left-- <= 0) throw new Error(CUT);
          if (left === null && (inputs ?? []).some((i) => i.type === 'view')) left = CUT_SPAN;
          return run.step(inputs);
        },
        replay: () => run.replay(),
      };
    },
  };
  const ride = levelRide(levelsSetup(spied, { read }, TEST_RIDER, undefined, '', rule), id, window, seed);
  if (cut) expect(ride.thrown?.message).toBe(CUT);
  else expect(ride.thrown).toBeNull();
  expect(kept.length).toBe(1);
  const { start, run } = kept[0]!;
  const node = run.replay();
  // The page's record of that ride: the app's core in the same window plays the ride's inputs but the views, playback off.
  const core = createCore({ window: referenceWindow(window.name, window.box), seed });
  core.startRun(structuredClone(start), seed, window.capRow, '');
  core.queueInputs(node.inputs.filter((i) => i.type !== 'view'));
  for (let i = 0; i < node.steps; i++) core.step();
  return { node, page: core.replay()!, nodeHash: run.hash(), pageHash: core.stateHash() };
}

describe('a Node ride of the first level and the app\'s own play of it', () => {
  it('the first level\'s bars are of one kind: the ride begins on the app\'s view of it and is told no view, the finish too, as the app tells none', () => {
    expect(kindsOf(LEVEL_ID).size).toBe(1);
    const window = windows.find((w) => w.view.w === startWindow(simIndex, { read }, data, rule).view.w)!;
    const { node, page, nodeHash, pageHash } = bothRides(LEVEL_ID, window);
    expect(node.start.view).toEqual(appView(window.name, window.box, [...kindsOf(LEVEL_ID)][0]));
    expect(node.end).not.toBeNull();
    expect(views(node)).toEqual([]);
    expect(views(page)).toEqual([]);
    expect(page.inputs).toEqual(node.inputs);
    expect(page.end).toEqual(node.end);
    expect(pageHash).toBe(nodeHash);
  }, TWO_RIDES_MS);
});

describe('a Node ride of a lord\'s level and the app\'s own play of it', () => {
  it('the level told is a lord\'s: its last bar is of another kind than its first', () => {
    const fights = data.level(LORD_LEVEL).fights;
    expect(levelFactsOf(LORD_LEVEL, data).lord).toBe(true);
    expect(hudTop.barKindOf(fights[fights.length - 1]!)).not.toBe(hudTop.barMemoAtStart(fights).told);
    expect(toldKindsOf(LORD_LEVEL)).toContain(hudTop.barKindOf(fights[fights.length - 1]!));
  }, PACK_MS);

  // The lord's level whole under the flag; without it the level whose bar changes soonest, cut a second after its first told view (the file's head).
  const title = whole
    ? '%s: the app tells the rules the same views at the same ticks as the ride held, and adds no input of its own'
    : `%s: to a second after the first told view of the level whose bar changes soonest the app tells the rules the same view at the same tick as the ride held, and adds no input of its own (the lord's level whole: ${WHOLE_FLAG}=1)`;
  it.each(windows.map((w) => [w.name, w] as const))(title, (_name, window) => {
    if (whole) toldAlike(LORD_LEVEL, window);
    else toldAlike(CUT_LEVEL, window, true);
  }, TWO_LORD_RIDES_MS);
});

describe('a Node ride of the first level whose bars are of two kinds and the app\'s own play of it', () => {
  it('in the window of M5\'s table the app tells the rules the same views at the same ticks as the ride held, one for each change of the bar\'s kind, and adds no input of its own', () => {
    expect(toldKindsOf(TOLD_LEVEL).length).toBeGreaterThan(0);
    // Where the first such level is the lord's own, the four whole rides above (under the flag) hold it: the ride is made once.
    const window = windows.find((w) => w.view.w === startWindow(simIndex, { read }, data, rule).view.w)!;
    toldAlike(TOLD_LEVEL, window);
  }, TWO_LORD_RIDES_MS);
});
