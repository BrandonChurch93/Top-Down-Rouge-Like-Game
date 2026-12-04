// The bed's reading of field events started and not held (events-held.ts), on events made here. The row by
// level on the real field waits on the director's rev (the walls' trial): until it sends eventNotHeld and
// names the gold runner's kind, the rows below it are owed and say so.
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
const NO_ROOM = NOT_HELD_WHYS.find((w) => (w as string) === 'noRoom')!;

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

  it('an open level that holds every event has no fault; one event not held there is a fault', () => {
    expect(heldFaults({ walled: false, runner: RUNNER }, eventsHeld(sent([started(OTHER), started(RUNNER)])))).toEqual([]);
    expect(heldFaults({ walled: false, runner: RUNNER }, eventsHeld(sent([started(OTHER), notHeld(OTHER, NO_PLACE)]))).length).toBe(1);
  });

  it('a walled level: the gold runner not held for the walls and another event with no place are no fault', () => {
    expect(heldFaults({ walled: true, runner: RUNNER }, eventsHeld(sent([started(OTHER), notHeld(OTHER, NO_PLACE), notHeld(RUNNER, WALLED)])))).toEqual([]);
  });

  it('a walled level: the gold runner started is a fault', () => {
    expect(heldFaults({ walled: true, runner: RUNNER }, eventsHeld(sent([started(RUNNER)]))).length).toBe(1);
  });

  it("the third why is a word of the list, counted by its own name beside the other two", () => {
    expect(NO_ROOM).toBeDefined();
    const held = eventsHeld(sent([notHeld(OTHER, NO_ROOM), notHeld(OTHER, NO_PLACE), notHeld(OTHER, NO_ROOM)]));
    expect(notHeldCount(held, OTHER, NO_ROOM)).toBe(notHeldCount(held, OTHER) - notHeldCount(held, OTHER, NO_PLACE));
    expect(notHeldCount(held, OTHER, NO_ROOM)).toBeGreaterThan(notHeldCount(held, OTHER, NO_PLACE));
    expect(heldLine('a level', held)).toContain(`${OTHER} ${notHeldCount(held, OTHER, NO_ROOM)} (${NO_ROOM})`);
  });

  it("an open level: an event with no room under its cap is not held and is no fault, the gold runner's too; the walls' two whys stay a fault each there", () => {
    expect(heldFaults({ walled: false, runner: RUNNER }, eventsHeld(sent([started(OTHER), notHeld(OTHER, NO_ROOM), notHeld(RUNNER, NO_ROOM)])))).toEqual([]);
    expect(heldFaults({ walled: false, runner: RUNNER }, eventsHeld(sent([notHeld(OTHER, NO_ROOM), notHeld(OTHER, NO_PLACE)]))).length).toBe(1);
    expect(heldFaults({ walled: false, runner: RUNNER }, eventsHeld(sent([notHeld(RUNNER, NO_ROOM), notHeld(RUNNER, WALLED)]))).length).toBe(1);
  });

  it("a walled level: no room said of another event is no fault; said of the gold runner it is one, his why there is 'walled'", () => {
    expect(heldFaults({ walled: true, runner: RUNNER }, eventsHeld(sent([notHeld(OTHER, NO_ROOM), notHeld(OTHER, NO_PLACE), notHeld(RUNNER, WALLED)])))).toEqual([]);
    expect(heldFaults({ walled: true, runner: RUNNER }, eventsHeld(sent([notHeld(RUNNER, NO_ROOM)]))).length).toBe(1);
  });

  it("a walled level: 'walled' said of another event is a fault, and 'noPlace' said of the gold runner is a fault", () => {
    expect(heldFaults({ walled: true, runner: RUNNER }, eventsHeld(sent([notHeld(OTHER, WALLED)]))).length).toBe(1);
    expect(heldFaults({ walled: true, runner: RUNNER }, eventsHeld(sent([notHeld(RUNNER, NO_PLACE)]))).length).toBe(1);
  });

  it.todo("when the director's rev has landed: by level of the first land on the real field, an open level holds every event (not held 0)");
  it.todo("when the director's rev has landed: on a walled level the gold runner's event starts 0 times and is said not held, 'walled'");
});
