// The question the ride of the levels asks of the two caps (kit/07-QUALITY-BAR.md, M6), as the lead ruled it
// in his mail mp236 of Dec 12, 2026, 11:26 PM MT, the plan giving no line for the bodies that stand over the
// ordinary cap when the last body of an event has died (game-plan/BALANCE.md l.295 to l.301, l.309;
// game-plan/ENEMIES-behaviours.md l.340): "AS BUILT STANDS. (a) No body is taken off the field at the end of an
// event; the count falls by the knight's kills alone. (b) With no event body alive nothing new is laid over the
// ordinary cap: no arrival of the director and no child of a cast, save a birth promised under a shown warning
// while the event stood ... (c) The count never passes the event's cap."
// So: what an event leaves standing over the ordinary cap is judged under the event's cap; a body laid onto it
// with no body of an event alive is a FAIL of the ordinary cap, but for a birth a cast had promised.
// The runs are made up (tests/bots/doubles.ts): the caps are the data's, the bodies the test's own.
import { describe, expect, it } from 'vitest';
import * as simIndex from '../../src/sim/index';
import type { CapRowName, RunStart, SimData, State } from '../../src/sim/contract/index';
import type { SimApi } from '../../bots/command';
import { MODEL_FILE, readModelSeeds } from '../../bots/plan';
import { EVENT_FORM, LEVELS_RIDER, capHolds, capLines, everyLevel, levelRide, levelsSetup, printLevels, rideWindows } from '../../bots/levels-ride';
import type { LevelRide, WindowRule } from '../../bots/levels-ride';
import { DoubleSim, appRule } from './doubles';
import { data, read } from './files';
import { LOOP_MS, PACK_MS } from './limits';

const hz = data.stepHz;
const first = everyLevel(data)[0]!;
const seedFrom = readModelSeeds(read(MODEL_FILE)).value.from;
const rule: WindowRule = appRule();
const window = rideWindows(simIndex, { read }, data, rule)[0]!;
const cap = data.capRow(window.capRow).ordinary;
const eventCap = data.capRow(window.capRow).event;
/** The room the event's cap holds over the ordinary one. */
const room = eventCap - cap;

type Body = State['enemies'][number];
/** A made-up body of the enemies with the bag every body carries; `more` for its form, its parent or its promise. */
const body = (state: State, id: number, more: Partial<Body> = {}): Body => {
  const at = { x: state.view.x + state.view.w / 4, y: state.view.y };
  const made: Body = { ...({} as Body), id, owner: 'enemies', form: 'regular', pos: { ...at }, prev: { ...at }, radius: 0, contact: false, gone: false, status: {}, ai: {}, ...more };
  state.enemies.push(made);
  return made;
};

/** The ids of the made-up bodies: the field's from 1, the event's, the children's and the late ones' each from its own start. */
const EVENT_IDS = 2 * eventCap;
const CHILD_IDS = 3 * eventCap;
const LATE_IDS = 4 * eventCap;
/** The caster of the made-up field: its first body. */
const CASTER = 1;

/** The seconds of a made-up run: the event lands at the first, its last body dies at the second, the late thing comes at the third. */
const TICKS = 4 * hz;

/**
 * One ride of a made-up run: a field at the ordinary cap; an event of one body lands with `children` born
 * beside it; the event's body dies; then `late` is called once, with no body of an event alive.
 */
function ridden(children: number, promises: number, late: (state: State) => void): { ride: LevelRide; holds: Record<'ordinary' | 'event', string>; text: string } {
  const made: SimApi = {
    buildData: simIndex.buildData, buildModules: simIndex.buildModules, viewOf: simIndex.viewOf, EVENT_TYPES: simIndex.EVENT_TYPES,
    stubModules: simIndex.stubModules, MODULE_NAMES: simIndex.MODULE_NAMES,
    createSim: (start: RunStart, seed: number, capRow: CapRowName, _modules: unknown, options?: { data?: SimData }) => new DoubleSim(start, seed, capRow, {
      ticks: TICKS,
      route: 'clear',
      lay(state) {
        for (let i = 0; i < cap; i++) body(state, i + 1);
      },
      each(state) {
        const t = state.clock.tick;
        if (t === hz) {
          body(state, EVENT_IDS, { form: EVENT_FORM as 'event' });
          for (let i = 0; i < children; i++) body(state, CHILD_IDS + i, { parent: CASTER });
          // The caster's promise, as the enemies' module keeps it (src/sim/enemies/index.ts, Host.promise): a place for each birth told, x then y.
          if (promises > 0) state.enemies.find((e) => e.id === CASTER)!.ai.births = Array.from({ length: promises }, () => [state.view.x, state.view.y]).flat();
        }
        if (t === 2 * hz) for (const e of state.enemies) if (e.form === EVENT_FORM) e.gone = true;
        if (t === 3 * hz) late(state);
      },
    }, options?.data),
  };
  const ride = levelRide(levelsSetup(made, { read }, LEVELS_RIDER, undefined, 'abc1234', rule), first, window, seedFrom);
  const lines = capLines([ride], data).filter((c) => c.row === window.capRow);
  const text = printLevels({ rides: [ride], levels: [ride.level], windows: [window], data, rider: LEVELS_RIDER, seedFrom, seeds: 1, buildCommit: '', rules: '', eventTypes: [], windowRule: rule });
  return { ride, holds: { ordinary: capHolds(lines.find((c) => c.kind === 'ordinary')!), event: capHolds(lines.find((c) => c.kind === 'event')!) }, text };
}

/** The births the caster promised are born: its promise is spent and each child names it. */
const born = (state: State, n: number): void => {
  delete state.enemies.find((e) => e.id === CASTER)!.ai.births;
  for (let i = 0; i < n; i++) body(state, LATE_IDS + i, { parent: CASTER });
};

describe("the caps after an event's last body has died (the lead's ruling mp236)", () => {
  it('has room in the data for an event, its children and one more', () => {
    expect(room).toBeGreaterThan(2);
  }, PACK_MS);

  it("judges what an event leaves standing over the ordinary cap under the event's cap, and the ordinary cap holds", () => {
    const { ride, holds, text } = ridden(room - 1, 0, () => {});
    expect(ride.thrown).toBeNull();
    expect(ride.end!.route).toBe('clear');
    // The field at the ordinary cap, the event's one body and its children: the event's cap, and never a body more.
    expect(ride.mostDirector).toEqual({ ordinary: cap, event: eventCap });
    expect(holds).toEqual({ ordinary: 'yes', event: 'yes' });
    expect(text).toContain(`| ${window.capRow} | cap_${window.capRow} | ${cap} | ${cap} | ${first}, ${window.name} | 0 | ${cap} | ${first}, ${window.name} | yes |`);
    expect(text).toContain(`| ${window.capRow} | cap_event_${window.capRow} | ${eventCap} | ${eventCap} | ${first}, ${window.name} | 0 | ${eventCap} | ${first}, ${window.name} | yes |`);
  }, LOOP_MS);

  it('says FAIL of the ordinary cap when a body is laid over it with no body of an event alive: an arrival, or a child no cast promised', () => {
    // What the event left: the field and the children, one under the event's cap.
    const left = eventCap - 1;
    const arrival = ridden(room - 1, 0, (state) => void body(state, LATE_IDS));
    expect(arrival.ride.thrown).toBeNull();
    expect(arrival.ride.mostDirector).toEqual({ ordinary: left + 1, event: eventCap });
    expect(arrival.holds).toEqual({ ordinary: 'FAIL', event: 'yes' });
    const child = ridden(room - 1, 0, (state) => void body(state, LATE_IDS, { parent: CASTER }));
    expect(child.ride.thrown).toBeNull();
    expect(child.ride.mostDirector).toEqual({ ordinary: left + 1, event: eventCap });
    expect(child.holds).toEqual({ ordinary: 'FAIL', event: 'yes' });
  }, LOOP_MS);

  it('lets a birth come over the ordinary cap with no body of an event alive when a cast promised it while the event stood', () => {
    // A place under the event's cap is kept for the birth the caster promised.
    const { ride, holds } = ridden(room - 2, 1, (state) => born(state, 1));
    expect(ride.thrown).toBeNull();
    expect(ride.mostDirector).toEqual({ ordinary: cap, event: eventCap - 1 });
    expect(holds).toEqual({ ordinary: 'yes', event: 'yes' });
  }, LOOP_MS);

  it("says FAIL of the event's cap when the count passes it after the event's last body has died", () => {
    // The event's cap is full while the event stands, and two births were promised beside it: one more than the dead body's place.
    const { ride, holds } = ridden(room - 1, 2, (state) => born(state, 2));
    expect(ride.thrown).toBeNull();
    expect(ride.mostDirector).toEqual({ ordinary: cap, event: eventCap + 1 });
    expect(holds).toEqual({ ordinary: 'yes', event: 'FAIL' });
  }, LOOP_MS);
});
