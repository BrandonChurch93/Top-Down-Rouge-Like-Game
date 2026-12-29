// R119 (the lead's ruling of Dec 4, 2026, 2:58 PM MT), the door's side: "(a) At the press that starts a level,
// every pack that level draws from (the common pack and the land's) must stand. A pack that does not stand is
// asked once more by the door, with no word. If it still does not stand the level does not start"; "(c) What
// does not change: a body or a thing whose picture is OWED (not painted, in no pack) is drawn as its stand-in".
// The door here is a fake that keeps what it was asked and answers as the test says.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { failedPacks, WorldBoot } from '../../src/app/world';
import type { Install } from '../../src/app/world';
import { firstRideStart } from '../../src/sim/index';
import { READS_FILES_MS } from '../ui/fit/patience';
import { makeCore } from './helpers';

/** The level of the first ride, as the rules name it, and its land's pack: the land's code in small letters. */
const FIRST: string = firstRideStart(makeCore().data).level;
const PACK = FIRST.slice(0, FIRST.indexOf('.')).toLowerCase();

/**
 * A door whose land's pack exists (`listed`) and loads or not by the answers given, one an asking, the last
 * one for every asking after it. A pack that exists and does not stand is named by `missing`.
 */
function fake(listed: boolean, loads: readonly boolean[]) {
  const calls: string[] = [];
  let stands = false;
  let asked = 0;
  const install: Install = () => ({
    ready: Promise.resolve(true),
    enter(level) {
      calls.push(`enter ${level}`);
      stands = listed && (loads[Math.min(asked, loads.length - 1)] ?? false);
      asked += 1;
      return Promise.resolve(stands);
    },
    leave(level) { calls.push(`leave ${level}`); stands = false; },
    faults: () => (listed && !stands && asked > 0 ? [`${PACK}: it did not load`] : []),
    missing: () => (listed && !stands ? [PACK] : []),
  });
  return { calls, install };
}

describe('R119: the land asked for at the press', () => {
  it('a cancelled earned-mount entry cannot hold or replace the next entry for the same save', async () => {
    const start = firstRideStart();
    start.level = 'LA2.1';
    start.loadout.mount = 'mount_giant_boar';
    let finish!: (stood: boolean) => void;
    const stalled = new Promise<boolean>(resolve => { finish = resolve; });
    const calls: string[] = [];
    const world = new WorldBoot(() => ({
      ready: Promise.resolve(true),
      enter(level) {
        calls.push('enter ' + level);
        return calls.length === 1 ? stalled : Promise.resolve(true);
      },
      cancelPending(level) { calls.push('cancel ' + level); },
      leave(level) { calls.push('leave ' + level); },
      faults: () => [],
    }));
    world.card(() => {}, true);
    const resume = () => world.ask(start.level, undefined, false, start);
    const abandoned = resume();
    world.cancelPending(start.level);
    const recovered = resume();
    expect(calls).toEqual(['enter LA2.1', 'cancel LA2.1', 'enter LA2.1']);
    expect(await recovered).toBe(true);
    finish(false);
    expect(await abandoned).toBe(false);
    expect(world.report()).toMatchObject({ level: start.level, entering: false, painted: true });
  });

  it('a pack that stands at the first asking: asked once, and the level\'s own begin after it loads nothing again', async () => {
    const door = fake(true, [true]);
    const world = new WorldBoot(door.install);
    expect(await world.ask(FIRST)).toBe(true);
    expect(door.calls).toEqual([`enter ${FIRST}`]);
    expect(await world.begin(FIRST)).toBe(true);
    expect(door.calls).toEqual([`enter ${FIRST}`]);
    expect(world.report()).toMatchObject({ level: FIRST, entering: false, painted: true });
  }, READS_FILES_MS);

  it('a pack that does not stand is asked once more, with no word: standing then, the answer is yes', async () => {
    const door = fake(true, [false, true]);
    const world = new WorldBoot(door.install);
    expect(await world.ask(FIRST)).toBe(true);
    expect(door.calls).toEqual([`enter ${FIRST}`, `leave ${FIRST}`, `enter ${FIRST}`]);
    expect(world.report()).toMatchObject({ level: FIRST, entering: false, painted: true });
  }, READS_FILES_MS);

  it('still not standing at the second asking: no, the land is left, and each asking after it asks the door twice again', async () => {
    const door = fake(true, [false]);
    const world = new WorldBoot(door.install);
    expect(await world.ask(FIRST)).toBe(false);
    expect(door.calls).toEqual([`enter ${FIRST}`, `leave ${FIRST}`, `enter ${FIRST}`, `leave ${FIRST}`]);
    expect(world.report()).toMatchObject({ level: null, entering: false, painted: false });
    expect(failedPacks(world.report())).toHaveLength(1);
    expect(await world.ask(FIRST)).toBe(false);
    expect(door.calls.filter((c) => c.startsWith('enter'))).toHaveLength(2 + 2);
  }, READS_FILES_MS);

  it('a land in no pack (its pictures are owed) is no refusal: yes at the first asking, on its stand-ins', async () => {
    const door = fake(false, [false]);
    const world = new WorldBoot(door.install);
    expect(await world.ask(FIRST)).toBe(true);
    expect(door.calls).toEqual([`enter ${FIRST}`]);
    expect(world.report()).toMatchObject({ level: FIRST, entering: false, painted: false });
  }, READS_FILES_MS);

  it('a door that names no missing pack (no painted world, Node) answers yes', async () => {
    const world = new WorldBoot(() => ({ ready: Promise.resolve(false), enter: () => Promise.resolve(false), leave: () => {}, faults: () => [] }));
    expect(await world.ask(FIRST)).toBe(true);
  }, READS_FILES_MS);

  it('the land asked for is not let go by the page\'s own end between levels while it is asked', async () => {
    const door = fake(true, [true]);
    const world = new WorldBoot(door.install);
    const asked = world.ask(FIRST);
    world.end();
    expect(await asked).toBe(true);
    expect(door.calls).toEqual([`enter ${FIRST}`]);
    // Answered, the page's end frees it as any level's.
    world.end();
    expect(door.calls).toEqual([`enter ${FIRST}`, `leave ${FIRST}`]);
  }, READS_FILES_MS);
});
