// The four lessons: a test a lesson of when it is due (the rule lessonNow on a state of the rules), and the
// binder of teach_captions over every file as carried. No number of the game and no word is typed: the ride's
// time is read from the plan's table, the keys are the binder's own names of the plan's text keys.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { planTable, settingNumber } from '../../../src/data/index';
import type { State } from '../../../src/sim/contract/types';
import { NO_TICK } from '../../../src/sim/contract/state';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { healthVars, named } from '../../../src/ui/bind';
import { BINDERS } from '../../../src/ui/bound';
import {
  BOSS_MOMENTS, CARD_TOOLS, CHEST_COLLECT, CHEST_MOMENTS, FIRST, FIRST_BOSS, FIRST_BOSS_ALT, FIRST_CARD, FIRST_CHEST, HAND_MOMENTS, RIDE,
  RIDE_CAPTION, RIDE_MOMENTS, RIDE_POINT, bind, builtRide, factsOf, holdsLesson, lessonNow, lessonsOf, lessonsOver, platesOf, rideCaptionSeconds, rideMoment, screens, show,
} from '../../../src/ui/binders/teach_captions';
import type { GivenFacts, LessonFacts, RideDevice } from '../../../src/ui/binders/teach_captions';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import type { RunUiFacts } from '../../../src/ui/run-moments';
import { newAccountLessons } from '../../../src/ui/binders/fixtures/account';
import { hasWords, words } from '../../../src/ui/words';
import { READS_FILES_MS } from '../fit/patience';
import { runState, warn } from './boss_helpers';
import { laid } from './g2-kit';
import { WINDOWS, boundBy, everyFile, inWindow, momentsOf, wordFaults } from './screens3_helpers';
import { ruled } from './g3-rules';

const SCREEN = screens[0];
/**
 * The time limit of each test here that reads the carried or the laid files, in ms: its own, by name (the lead's
 * rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried file or decodes
 * pictures; none stands on vitest's own"): the least of a test that reads files, by G's name of it.
 */
const CARRIED_FILES_LIMIT_MS = READS_FILES_MS;
/** The devices a ride is steered by, as the binder names them. */
const DEVICES = Object.keys(RIDE_MOMENTS) as RideDevice[];
const LESSONS = [RIDE, RIDE_POINT, FIRST_CARD, CARD_TOOLS, FIRST_CHEST, CHEST_COLLECT, FIRST_BOSS, FIRST_BOSS_ALT];
const facts = (over: Partial<LessonFacts> = {}): LessonFacts => ({ seen: newAccountLessons(), device: 'touch', paletteDefault: true, firstHandHoldsTools: true, ...over });
/** A run just begun, the rider not yet steered. */
function fresh(): State {
  const state = runState();
  state.rider.steer = { x: 0, y: 0 };
  state.rider.vel = { x: 0, y: 0 };
  state.rider.prev = { ...state.rider.pos };
  state.run.overlay = null;
  state.boss = null;
  return state;
}
/** A run whose rider has ridden: the contract's tick of the first steer is told. */
function ridden(): State {
  const state = fresh();
  state.stats.firstSteerTick = state.clock.tick;
  return state;
}
/** The state with a hand open: the rule reads its kind and its number alone. */
function hand(handNo: number): State {
  const state = fresh();
  state.run.overlay = { kind: 'hand', handNo } as State['run']['overlay'];
  return state;
}
function chest(stage: 'reveal' | 'choice' | 'summary', opened = FIRST): State {
  const state = fresh();
  state.run.overlay = { kind: 'chest', stage } as State['run']['overlay'];
  state.stats.chests = opened;
  return state;
}
function warning(): State {
  const state = fresh();
  warn(state, 0);
  return state;
}

describe('the lessons\' words and their time', () => {
  it('every lesson is a text key of the plan', () => {
    for (const key of LESSONS) expect(hasWords(key), key).toBe(true);
  });
  it('the ride\'s time is the setting teach_ride_caption_s, and the plan\'s own table states the same', () => {
    const seconds = rideCaptionSeconds();
    expect(seconds).toBe(settingNumber(RIDE_CAPTION));
    expect(Number.isFinite(seconds) && seconds > 0).toBe(true);
    const cells = planTable('SCREENS-run').tables.flatMap((t) => t.rows.flat());
    expect(cells.some((cell) => cell.includes(RIDE_CAPTION) && Number(new RegExp(`${RIDE_CAPTION} = ([0-9.]+) s`).exec(cell)?.[1]) === seconds)).toBe(true);
  });
});

describe('the ride\'s lesson', () => {
  it('stands from the Ride, in the moment of the device that steers', () => {
    for (const device of Object.keys(RIDE_MOMENTS) as RideDevice[]) {
      const due = lessonNow(fresh(), facts({ device }));
      expect(due).toEqual({ moment: RIDE_MOMENTS[device], keys: [device === 'mouse_point' ? RIDE_POINT : RIDE] });
    }
  });
  it('stands on the build\'s own file of the device where the window holds one, and on the device\'s own moment where it holds none (O83)', () => {
    for (const device of Object.keys(RIDE_MOMENTS) as RideDevice[]) {
      const built = builtRide(device);
      expect(built).not.toBe(RIDE_MOMENTS[device]);
      expect(rideMoment(device, (moment) => moment === built)).toBe(built);
      expect(rideMoment(device, (moment) => moment === RIDE_MOMENTS[device])).toBe(RIDE_MOMENTS[device]);
      expect(lessonNow(fresh(), facts({ device, holds: (moment) => moment === built }))?.moment).toBe(built);
      expect(lessonNow(fresh(), facts({ device, holds: () => false }))?.moment).toBe(RIDE_MOMENTS[device]);
      // The lesson is the same one whatever file it stands on: the key the save keeps does not turn.
      expect(lessonNow(fresh(), facts({ device, holds: () => true }))?.keys).toEqual(lessonNow(fresh(), facts({ device }))?.keys);
    }
  });
  it('over the files as laid, a device\'s lesson wears one icon in every window that has a file of it: the family\'s own or the build\'s (O83)', () => {
    // The files a window holds: the carried ones, and the build's where they are laid and not yet carried
    // (pipeline/compose/layouts/teach_captions/; the carry is not a binder's).
    const files = [...everyFile(SCREEN), ...laid(SCREEN).filter((b) => !everyFile(SCREEN).some((c) => c.moment === b.moment && c.family === b.family && c.size === b.size))];
    const windows = [...new Set(files.map((f) => `${f.family}${f.size}`))];
    const at = (moment: string, window: string) => files.find((f) => f.moment === moment && `${f.family}${f.size}` === window) ?? null;
    /** The icon of a file's lesson: what its plate holds beside the words, by part or by shape, in order. */
    const iconOf = (file: LayoutFile): string => platesOf(file.elements).flatMap((p) => (p.plate.children ?? []).filter((k) => k.text_key === undefined).map((k) => k.part ?? k.shape ?? '')).join();
    // The devices the build laid a file for: each must wear one icon wherever a window has a file of it.
    const devices = (Object.keys(RIDE_MOMENTS) as RideDevice[]).filter((device) => files.some((f) => f.moment === builtRide(device)));
    expect(devices.length).toBeGreaterThan([].length);
    const faults: string[] = [];
    for (const device of devices) {
      const worn = new Map<string, string[]>();
      for (const window of windows) {
        const file = at(rideMoment(device, (moment) => at(moment, window) !== null), window);
        if (file === null) continue; // the planning's own file of this device, not carried (O81)
        worn.set(iconOf(file.file), [...(worn.get(iconOf(file.file)) ?? []), window]);
      }
      if (worn.size !== [device].length) faults.push(`${device}: ${[...worn].map(([icon, where]) => `${icon} in ${where.join(' ')}`).join(' | ')}`);
    }
    expect(faults).toEqual([]);
  }, CARRIED_FILES_LIMIT_MS);
  // ROWS O84 AND O1436 OF THE KEEPER'S LIST: the contract holds the tick of the first steer that moved the knight
  // (src/sim/contract/types.ts `Stats.firstSteerTick`, written by the rider at the end of its step), and the
  // lesson reads it; the binder's own guess from the rider's steer, speed and place of one step goes.
  it('goes at the first steer the contract tells, once the knight rides, and does not come back when he stands again inside its time', () => {
    const state = fresh();
    expect(state.stats.firstSteerTick).toBe(NO_TICK);
    expect(lessonNow(state, facts())).not.toBeNull();
    // A steer that has not yet moved the knight leaves the lesson standing (game-plan/SCREENS-run.md l.905:
    // "immediately steers the knight and clears `Hold to ride` once the knight rides").
    state.rider.steer = { x: FIRST, y: 0 };
    expect(lessonNow(state, facts()), 'steered, not yet moved').not.toBeNull();
    state.stats.firstSteerTick = state.clock.tick;
    expect(lessonNow(state, facts()), 'the first steer told').toBeNull();
    // He stands again, the lesson's time not yet run: one step's rest is no new ride.
    state.rider.steer = { x: 0, y: 0 };
    expect(state.clock.tick).toBeLessThan(ticksOf(rideCaptionSeconds()));
    expect(lessonNow(state, facts()), 'at rest after the first steer').toBeNull();
  });
  it('goes when its time has run, and not a tick before', () => {
    const state = fresh();
    const end = ticksOf(rideCaptionSeconds());
    state.clock.tick = end - FIRST;
    expect(lessonNow(state, facts())).not.toBeNull();
    state.clock.tick = end;
    expect(lessonNow(state, facts())).toBeNull();
  });
  it('is shown once: an account that has seen it, in either wording, is not shown it', () => {
    for (const key of [RIDE, RIDE_POINT]) expect(lessonNow(fresh(), facts({ seen: [key] }))).toBeNull();
  });
  it('stands under no pause and on no ended run', () => {
    const paused = fresh();
    paused.run.pause = {} as State['run']['pause'];
    expect(lessonNow(paused, facts())).toBeNull();
    const ended = fresh();
    ended.run.end = {} as State['run']['end'];
    expect(lessonNow(ended, facts())).toBeNull();
  });
});

describe('the first hand\'s lesson', () => {
  it('stands on the run\'s first hand, the tools\' beside it where the layout holds both', () => {
    expect(lessonNow(hand(FIRST), facts())).toEqual({ moment: HAND_MOMENTS.first, keys: [FIRST_CARD, CARD_TOOLS] });
    expect(lessonNow(hand(FIRST), facts({ firstHandHoldsTools: false }))).toEqual({ moment: HAND_MOMENTS.first, keys: [FIRST_CARD] });
  });
  it('gives the tools\' lesson alone on the next hand where the first hand had no room for it', () => {
    const next = FIRST + FIRST;
    expect(lessonNow(hand(next), facts({ seen: [FIRST_CARD], firstHandHoldsTools: false }))).toEqual({ moment: HAND_MOMENTS.second, keys: [CARD_TOOLS] });
    // A hand whose layout held no plate for it did not show it: it stands on the hand after, until it is seen.
    expect(lessonNow(hand(next + FIRST), facts({ seen: [FIRST_CARD], firstHandHoldsTools: false }))).toEqual({ moment: HAND_MOMENTS.second, keys: [CARD_TOOLS] });
    expect(lessonNow(hand(next), facts({ seen: [FIRST_CARD, CARD_TOOLS] }))).toBeNull();
  });
  it('is shown once: what was seen is not shown again, and the tools\' alone stands on a later run\'s first hand', () => {
    expect(lessonNow(hand(FIRST), facts({ seen: [FIRST_CARD, CARD_TOOLS] }))).toBeNull();
    expect(lessonNow(hand(FIRST), facts({ seen: [CARD_TOOLS] }))).toEqual({ moment: HAND_MOMENTS.first, keys: [FIRST_CARD] });
    for (const firstHandHoldsTools of [true, false]) expect(lessonNow(hand(FIRST), facts({ seen: [FIRST_CARD], firstHandHoldsTools }))).toEqual({ moment: HAND_MOMENTS.second, keys: [CARD_TOOLS] });
  });
  it('is marked as seen when the hand closes, and only what a plate showed', () => {
    const both = lessonNow(hand(FIRST), facts())!;
    const all = (): boolean => true;
    expect(lessonsOver(both, both, all)).toEqual([]);
    expect(lessonsOver(both, lessonNow(ridden(), facts()), all)).toEqual([FIRST_CARD, CARD_TOOLS]);
    expect(lessonsOver(both, null, (key) => key === FIRST_CARD)).toEqual([FIRST_CARD]);
    expect(lessonsOver(null, both, all)).toEqual([]);
  });
  it('stays while the hand is open, whatever the clock and the rider', () => {
    const state = hand(FIRST);
    state.clock.tick = ticksOf(rideCaptionSeconds());
    state.rider.steer = { x: FIRST, y: 0 };
    expect(lessonNow(state, facts())?.moment).toBe(HAND_MOMENTS.first);
  });
});

describe('the first chest\'s lesson', () => {
  it('is the reveal\'s while the show plays and the summary\'s before Collect; a choice has none', () => {
    expect(lessonNow(chest('reveal'), facts())).toEqual({ moment: CHEST_MOMENTS.reveal, keys: [FIRST_CHEST] });
    expect(lessonNow(chest('summary'), facts())).toEqual({ moment: CHEST_MOMENTS.summary, keys: [CHEST_COLLECT] });
    expect(lessonNow(chest('choice'), facts())).toBeNull();
  });
  it('stands on the run\'s first chest alone', () => {
    for (const stage of ['reveal', 'summary'] as const) expect(lessonNow(chest(stage, FIRST + FIRST), facts())).toBeNull();
  });
  it('is shown once, each of its two', () => {
    expect(lessonNow(chest('reveal'), facts({ seen: [FIRST_CHEST] }))).toBeNull();
    expect(lessonNow(chest('summary'), facts({ seen: [FIRST_CHEST] }))?.keys).toEqual([CHEST_COLLECT]);
    expect(lessonNow(chest('summary'), facts({ seen: [CHEST_COLLECT] }))).toBeNull();
    expect(lessonNow(chest('reveal'), facts({ seen: [CHEST_COLLECT] }))?.keys).toEqual([FIRST_CHEST]);
  });
});

describe('the first boss\'s lesson', () => {
  it('stands through the warning of the run\'s first boss, in the words of the marks\' palette', () => {
    expect(lessonNow(warning(), facts())).toEqual({ moment: BOSS_MOMENTS.marks, keys: [FIRST_BOSS] });
    expect(lessonNow(warning(), facts({ paletteDefault: false }))).toEqual({ moment: BOSS_MOMENTS.alt, keys: [FIRST_BOSS_ALT] });
  });
  it('is over when the fight begins, and no later boss has it', () => {
    const fight = warning();
    fight.boss!.stage = 'fight';
    fight.clock.tick = ticksOf(rideCaptionSeconds());
    expect(lessonNow(fight, facts())).toBeNull();
    const later = warning();
    later.stats.bossStartTicks.push(later.clock.tick);
    expect(lessonNow(later, facts())).toBeNull();
  });
  it('is shown once: either wording seen is the lesson seen', () => {
    for (const key of [FIRST_BOSS, FIRST_BOSS_ALT]) for (const paletteDefault of [true, false]) expect(lessonNow(warning(), facts({ seen: [key], paletteDefault }))).toBeNull();
  });
  it('takes the place of the ride\'s lesson while the warning stands', () => {
    expect(lessonNow(warning(), facts())?.keys).toEqual([FIRST_BOSS]);
  });
});

describe('the binder of the lessons', () => {
  const files = everyFile(SCREEN);
  /** The state on which a carried moment's lesson is due. */
  const stateOf: Record<string, () => State> = {
    ...Object.fromEntries(DEVICES.flatMap((device) => [[RIDE_MOMENTS[device], fresh], [builtRide(device), fresh]])),
    [HAND_MOMENTS.first]: () => hand(FIRST),
    [HAND_MOMENTS.second]: () => hand(FIRST + FIRST),
    [CHEST_MOMENTS.reveal]: () => chest('reveal'),
    [CHEST_MOMENTS.summary]: () => chest('summary'),
    [BOSS_MOMENTS.marks]: warning,
    [BOSS_MOMENTS.alt]: warning,
  };
  /** What the app must name for a carried moment to be the one that stands; none named: the shown facts. */
  const givenOf: Record<string, GivenFacts> = {
    [RIDE_MOMENTS.controller]: { lesson: { device: 'controller' } },
    [RIDE_MOMENTS.mouse_hold]: { lesson: { device: 'mouse_hold' } },
    [RIDE_MOMENTS.mouse_point]: { lesson: { device: 'mouse_point' } },
    ...Object.fromEntries(DEVICES.map((device) => [builtRide(device), { lesson: { device, holds: (moment: string) => moment === builtRide(device) } }])),
    [BOSS_MOMENTS.alt]: { lesson: { paletteDefault: false } },
  };
  const uiWith = (given: GivenFacts): RunUiFacts => ({ ...freshRunUi(), ...given }) as RunUiFacts;
  /** A file bound over a state with what the run's ui gives of the lessons. */
  const boundWith = (file: LayoutFile, state: State, given: GivenFacts): LayoutElement[] => {
    const elements = structuredClone(file.elements);
    bind(elements, { screen: SCREEN, state, ui: uiWith(given), file });
    return elements;
  };
  /** What a file shows of the keys due: those it holds a plate of. */
  const heldOf = (file: LayoutFile, keys: string[]): string[] => keys.filter((key) => holdsLesson(file.elements, key));
  const shownKeys = (elements: Parameters<typeof platesOf>[0]): string[] =>
    platesOf(elements).filter((p) => p.plate.hidden !== true).flatMap((p) => p.lines.filter((l) => l.hidden !== true).map((l) => l.text_key!));

  it('is found by its file, and every carried file holds a lesson of the plan', () => {
    expect(BINDERS[SCREEN]).toBe(bind);
    expect(files.length).toBeGreaterThan(0);
    for (const { moment, file } of files) {
      const held = lessonsOf(file.elements);
      // The second hand's file may hold none (the next test).
      if (moment !== HAND_MOMENTS.second) expect(held.length, `${moment} ${file.shape} ${file.text_scale}`).toBeGreaterThan(0);
      for (const key of held) expect(LESSONS).toContain(key);
    }
  }, CARRIED_FILES_LIMIT_MS);
  it('the second hand\'s file holds the tools\' lesson where the first hand\'s of its window and Text size holds it not, and none where it does', () => {
    const seconds = files.filter(({ moment }) => moment === HAND_MOMENTS.second);
    expect(seconds.length).toBeGreaterThan(0);
    for (const { family, size, file } of seconds) {
      const first = files.find((c) => c.moment === HAND_MOMENTS.first && c.family === family && c.size === size);
      expect(first, `${family}${size}`).toBeDefined();
      expect(lessonsOf(file.elements), `${family}${size}`).toEqual(holdsLesson(first!.file.elements, CARD_TOOLS) ? [] : [CARD_TOOLS]);
    }
  }, CARRIED_FILES_LIMIT_MS);
  it('on the state of its moment shows the lessons due, each on a plate of the file, and no other', () => {
    const stood = new Set<string>();
    for (const { moment, file } of files) {
      const make = stateOf[moment];
      if (make === undefined) continue;
      const state = make();
      const before = JSON.stringify(file);
      const given = givenOf[moment] ?? {};
      const elements = boundWith(file, state, given);
      const due = lessonNow(state, factsOf(file.elements, uiWith(given)));
      if (due === null || due.moment !== moment) { expect(shownKeys(elements)).toEqual(heldOf(file, due?.keys ?? [])); continue; }
      // A lesson due with no plate in the window's file is not shown (l.907, LR497): the second hand's file
      // holds the tools' plate only where the first hand's had no room for it.
      if (moment === HAND_MOMENTS.second && !holdsLesson(file.elements, CARD_TOOLS)) { expect(shownKeys(elements)).toEqual([]); continue; }
      stood.add(moment);
      // Every lesson the rule calls for on this moment has its plate in this window and Text size.
      for (const key of due.keys) expect(holdsLesson(file.elements, key), `${moment} ${file.shape} ${file.text_scale} ${key}`).toBe(true);
      expect(shownKeys(elements).sort()).toEqual([...due.keys].sort());
      expect(wordFaults(elements)).toEqual([]);
      expect(JSON.stringify(file)).toBe(before);
    }
    // Every carried moment stood as the lesson due on a file of its own, with its plate.
    expect([...stood].sort()).toEqual(momentsOf(SCREEN).sort());
  }, CARRIED_FILES_LIMIT_MS);
  it('the moments the rule names and the binder was given: every carried moment has a state', () => {
    for (const moment of momentsOf(SCREEN)) expect(stateOf[moment], moment).toBeDefined();
  }, CARRIED_FILES_LIMIT_MS);
  it('hides every lesson once its moment is past or it was seen', () => {
    for (const { file } of files) {
      // Past the ride's moment: the first steer is told (rows O84 and O1436; before, a steer of one step was read).
      expect(shownKeys(boundBy(bind, SCREEN, file, ridden()))).toEqual([]);
      const elements = structuredClone(file.elements);
      show(elements, null);
      expect(shownKeys(elements)).toEqual([]);
      show(elements, { moment: file.screen, keys: lessonsOf(file.elements) });
      expect(shownKeys(elements).sort()).toEqual(lessonsOf(file.elements).sort());
    }
  }, CARRIED_FILES_LIMIT_MS);
  it('shows the run\'s own readings round the lesson', () => {
    // ROW O4178 (the keeper's; sweep sheet 048, a wanting guard): a file with no such reading, or with none that
    // bears a text key, leaves the loop early; were that so of every file this case would ask nothing.
    let compared = 0;
    for (const { moment, file } of files) {
      const make = stateOf[moment];
      if (make === undefined) continue;
      const state = make();
      const health = named(boundBy(bind, SCREEN, file, state), 'health');
      if (health === null || health.text_key === undefined) continue;
      compared += 1;
      expect(words(health.text_key, health.vars)).toBe(words('run.hud.health', healthVars(state.rider)));
    }
    expect(compared, 'the files a reading was compared in').toBeGreaterThan(0);
  }, CARRIED_FILES_LIMIT_MS);
  it('leaves a moment opened with no run as its file has it', () => {
    for (const { file } of files) expect(boundBy(bind, SCREEN, file, null)).toEqual(ruled(file.elements));
  }, CARRIED_FILES_LIMIT_MS);
  it('is laid in every window whose family holds its moment, with its lesson among the items', () => {
    for (const moment of momentsOf(SCREEN)) {
      const laid = WINDOWS.map((window) => inWindow(bind, SCREEN, moment, window, stateOf[moment]!())).filter((composed) => composed !== null);
      // A window has one family: as many windows are laid as families hold a file of the moment.
      expect(laid.length, moment).toBe(new Set(files.filter((c) => c.moment === moment).map((c) => c.family)).size);
      for (const composed of laid) expect(composed.items.length).toBeGreaterThan(0);
    }
  }, CARRIED_FILES_LIMIT_MS);

  // The app's facts (G's mail of Dec 4, 2026, 2:31 AM MT, TEACH FLOW: the flow answers the moment by lessonNow
  // with the facts it lays on the run's ui as `lesson` and `lessonsSeen`; the binder must show by the same).
  it('shows the first boss\'s lesson in the wording of the palette the app names', () => {
    const marks = files.filter(({ moment }) => moment === BOSS_MOMENTS.marks);
    expect(marks.length).toBeGreaterThan(0);
    for (const { file } of files) expect(shownKeys(boundWith(file, warning(), { lesson: { paletteDefault: false } }))).toEqual(heldOf(file, [FIRST_BOSS_ALT]));
  }, CARRIED_FILES_LIMIT_MS);
  it('shows the ride\'s lesson of the device the app names', () => {
    const rides = files.filter(({ moment }) => moment === RIDE_MOMENTS.touch);
    expect(rides.length).toBeGreaterThan(0);
    for (const { file } of files) expect(shownKeys(boundWith(file, fresh(), { lesson: { device: 'mouse_point' } }))).toEqual(heldOf(file, [RIDE_POINT]));
  }, CARRIED_FILES_LIMIT_MS);
  it('shows no lesson the save the app names has seen', () => {
    for (const { file } of files) expect(shownKeys(boundWith(file, fresh(), { lessonsSeen: [RIDE] }))).toEqual([]);
  }, CARRIED_FILES_LIMIT_MS);
});
