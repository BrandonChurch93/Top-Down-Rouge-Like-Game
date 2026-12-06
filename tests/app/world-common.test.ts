// THE SHARED PACK IS ASKED WHEN THE TITLE STANDS (the lead's ruling of Dec 6, 2026, 12:48 AM MT on the first
// load: "(2) the shared pack asked after the Title stands: your boot line calls his word door.common() when the
// Title stands"; agreed with the sheets builder the same hour: the door asks for the shared pack at the first
// of `common()`, `enter(level)`, `warm(level)` or a READ of `door.ready`; `install()` alone asks nothing).
// The app's side: nothing of the boot reads `ready`, and the page's word `WorldBoot.common()` is the door's.
// The door here is a fake that keeps what was read and asked of it.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import { WorldBoot } from '../../src/app/world';
import type { Install, WorldDoor } from '../../src/app/world';
import { firstRideStart } from '../../src/sim/index';
import { READS_FILES_MS } from '../ui/fit/patience';
import { makeCore } from './helpers';

const FIRST: string = firstRideStart(makeCore().data).level;

/** A door as the sheets builder's will be: a read of `ready` and the word `common` are each kept. */
function fake(answers: boolean | 'throws' | 'none') {
  const calls: string[] = [];
  const door: WorldDoor = {
    get ready() { calls.push('ready read'); return Promise.resolve(true); },
    enter(level) { calls.push(`enter ${level}`); return Promise.resolve(true); },
    leave(level) { calls.push(`leave ${level}`); },
    faults: () => [],
    missing: () => [],
    ...(answers === 'none' ? {} : { common: () => { calls.push('common'); return answers === 'throws' ? Promise.reject(new Error('the shared pack did not load')) : Promise.resolve(answers); } }),
  };
  const install: Install = () => door;
  return { calls, install };
}

describe('the shared pack is asked for by the page\'s word, not at the boot', () => {
  it('the boot asks the door for nothing: no read of `ready`, no `common`', () => {
    const door = fake(true);
    const world = new WorldBoot(door.install);
    expect(world.report().level).toBeNull();
    expect(door.calls).toEqual([]);
  }, READS_FILES_MS);

  it('the page\'s word is the door\'s `common`, once a call, and reads no `ready`', () => {
    const door = fake(true);
    const world = new WorldBoot(door.install);
    world.common();
    expect(door.calls).toEqual(['common']);
  }, READS_FILES_MS);

  it('a shared pack that did not load is no fault of the page: false and a throw are both taken', async () => {
    for (const answer of [false, 'throws'] as const) {
      const door = fake(answer);
      const world = new WorldBoot(door.install);
      expect(() => world.common()).not.toThrow();
      await Promise.resolve();
      expect(door.calls).toEqual(['common']);
    }
  }, READS_FILES_MS);

  it('a door without the word asked at its install: the page\'s word asks nothing of it and a level is entered as before', async () => {
    const door = fake('none');
    const world = new WorldBoot(door.install);
    world.common();
    expect(door.calls).toEqual([]);
    expect(await world.ask(FIRST)).toBe(true);
    expect(door.calls).toEqual([`enter ${FIRST}`]);
  }, READS_FILES_MS);
});
