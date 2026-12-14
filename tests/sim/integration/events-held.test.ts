// The bed's reading of field events started and not held (events-held.ts), on events made here. On the real
// field the bed counts them on every ride of its own (bed.ts, Facts.held) and every suite of a run asks the
// reading of it (suite.ts): an open level in the runs of the first level, a walled one in run-walled.test.ts.
// The director's rev has landed (the walls' trial and THE GATE'S REV after it), so nothing is owed here.
import { describe, expect, it } from 'vitest';
import { NOT_HELD_WHYS, makeFixture } from '../../../src/sim/contract/index';
import type { NotHeldWhy, SimEvent, SimEventBody } from '../../../src/sim/contract/index';
import { eventsHeld, heldFaults, heldLine, notHeldCount } from './events-held';
import { readLimit } from './limits';

readLimit();

/** Two kinds of the test's own: the words are the director's to give, the reading takes any. */
const RUNNER = 'aRunner';
const OTHER = 'another';

/** Events as the context stamps them. */
function sent(bodies: readonly SimEventBody[]): SimEvent[] {
  const { ctx } = makeFixture({});
  for (const b of bodies) ctx.emit(b);
  return ctx.takeEvents();
}
const started = (kind: string): SimEventBody => ({ type: 'eventStarted', kind });
const notHeld = (kind: string, why: NotHeldWhy): SimEventBody => ({ type: 'eventNotHeld', kind, why });
const [NO_PLACE, WALLED] = [NOT_HELD_WHYS.find((w) => w === 'noPlace')!, NOT_HELD_WHYS.find((w) => w === 'walled')!];
/** The third why (the manager's BUILD-47 (b)): the window closed with no room under the event's cap for one body of it. */
const NO_ROOM = NOT_HELD_WHYS.find((w) => w === 'noRoom')!;

describe('the bed reads a ride\'s field events: started, and not held by kind and why', () => {
  it('counts each by its kind, and a not held by its why', () => {
    const list = [started(OTHER), started(OTHER), notHeld(OTHER, NO_PLACE), notHeld(RUNNER, WALLED), notHeld(RUNNER, WALLED)];
    const held = eventsHeld(sent(list));
    expect(held.started[OTHER]).toBe(list.filter((b) => b.type === 'eventStarted').length);
    expect(held.started[RUNNER]).toBeUndefined();
    expect(notHeldCount(held, OTHER, NO_PLACE)).toBe(list.filter((b) => b.type === 'eventNotHeld' && b.kind === OTHER).length);
    expect(notHeldCount(held, RUNNER)).toBe(list.filter((b) => b.type === 'eventNotHeld' && b.kind === RUNNER).length);
    expect(notHeldCount(held, RUNNER, NO_PLACE)).toBe(0);
    expect(heldLine('a level', held)).toContain(`${RUNNER} ${notHeldCount(held, RUNNER)} (${WALLED})`);
  });

  it('a ride with no field event reads empty and its line says none twice', () => {
    const held = eventsHeld(sent([{ type: 'ringFell', fight: 0 }]));
    expect(held).toEqual({ started: {}, notHeld: {} });
    expect(heldLine('a level', held).split('none').length - 1).toBe(2);
  });

  it('an open level that holds every event has no fault; one event not held there for the walls is a fault', () => {
    expect(heldFaults({ walled: false }, eventsHeld(sent([started(OTHER), started(RUNNER)])))).toEqual([]);
    expect(heldFaults({ walled: false }, eventsHeld(sent([started(OTHER), notHeld(OTHER, NO_PLACE)]))).length).toBe(1);
  });

  it('a walled level: an event with no place inside the walls is no fault, the gold runner\'s as another\'s', () => {
    expect(heldFaults({ walled: true }, eventsHeld(sent([started(OTHER), notHeld(OTHER, NO_PLACE), notHeld(RUNNER, NO_PLACE)])))).toEqual([]);
  });

  it('a walled level, since the gates ride with him: the gold runner started is no fault', () => {
    expect(heldFaults({ walled: true }, eventsHeld(sent([started(RUNNER), started(RUNNER)])))).toEqual([]);
  });

  it("the third why is a word of the list, counted by its own name beside the other two", () => {
    expect(NO_ROOM).toBeDefined();
    const held = eventsHeld(sent([notHeld(OTHER, NO_ROOM), notHeld(OTHER, NO_PLACE), notHeld(OTHER, NO_ROOM)]));
    expect(notHeldCount(held, OTHER, NO_ROOM)).toBe(notHeldCount(held, OTHER) - notHeldCount(held, OTHER, NO_PLACE));
    expect(notHeldCount(held, OTHER, NO_ROOM)).toBeGreaterThan(notHeldCount(held, OTHER, NO_PLACE));
    expect(heldLine('a level', held)).toContain(`${OTHER} ${notHeldCount(held, OTHER, NO_ROOM)} (${NO_ROOM})`);
  });

  it("an open level: an event with no room under its cap is not held and is no fault, the gold runner's too; the walls' two whys stay a fault each there", () => {
    expect(heldFaults({ walled: false }, eventsHeld(sent([started(OTHER), notHeld(OTHER, NO_ROOM), notHeld(RUNNER, NO_ROOM)])))).toEqual([]);
    expect(heldFaults({ walled: false }, eventsHeld(sent([notHeld(OTHER, NO_ROOM), notHeld(OTHER, NO_PLACE)]))).length).toBe(1);
    // 'walled' on an open level is a fault twice over: said for the walls where there are none, and said at all.
    expect(heldFaults({ walled: false }, eventsHeld(sent([notHeld(RUNNER, NO_ROOM), notHeld(RUNNER, WALLED)]))).length).toBe([WALLED, WALLED].length);
  });

  it('a walled level: no room said of an event is no fault, of the gold runner\'s as of another', () => {
    expect(heldFaults({ walled: true }, eventsHeld(sent([notHeld(OTHER, NO_ROOM), notHeld(OTHER, NO_PLACE), notHeld(RUNNER, NO_ROOM)])))).toEqual([]);
  });

  it("'walled' said of any event is a fault on a walled level, the gold runner's too: no rule says it since the gates ride with him", () => {
    expect(heldFaults({ walled: true }, eventsHeld(sent([notHeld(OTHER, WALLED)]))).length).toBe(1);
    expect(heldFaults({ walled: true }, eventsHeld(sent([notHeld(RUNNER, WALLED)]))).length).toBe(1);
    expect(heldFaults({ walled: true }, eventsHeld(sent([started(RUNNER), notHeld(RUNNER, WALLED)])))[0]).toContain(RUNNER);
  });
});
