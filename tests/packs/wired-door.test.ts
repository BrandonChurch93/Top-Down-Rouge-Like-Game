// The door as the app wires it (src/app/game.ts hands `createDoorways().packPages` to `createCore`; the core
// tells the pages of a ride's start and end, src/app/core.ts): here the real pack pages on the test adapter's
// store stand behind the real core, where tests/app/doors.test.ts hands the core pages that only note.
// game-plan/PACKS.md l.169: "A run in flight keeps what it began with", both ways, and the notices wait for
// the first menu screen after the run.
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { CONTROL } from '../../src/packs/view';
import { SEED, windowOf } from '../app/helpers';
import { A, B, launched, pack, toPack } from './helpers';
import type { Phone } from './helpers';

/** Let what was asked of the store come back as far as it can. */
const turn = (): Promise<void> => new Promise((done) => setTimeout(done));
const added = (id: string) => ({ key: 'menu.packs.added', vars: { pack: pack(id).name } });
const removed = (id: string) => ({ key: 'menu.packs.removed', vars: { pack: pack(id).name } });
/** The presses that end a ride from its Pause, and the one that leaves its results for the menus. */
const END = ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];
const TO_MENUS = 'run.result.main_menu';
// The test's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT: a test that
// rides the real loop names its own limit, of four minutes at least, and stands on no default).
const RIDE_MS = 240_000;

/** The real pages behind the real core, with a count of what the core tells them. */
function wired(p: Phone): { core: Core; told: { starts: number; ends: number } } {
  const told = { starts: 0, ends: 0 };
  const core = createCore({
    window: windowOf('wide'),
    seed: SEED,
    packs: {
      runStarts: () => { told.starts += 1; return p.pages.runStarts(); },
      runEnds: () => { told.ends += 1; p.pages.runEnds(); },
    },
  });
  return { core, told };
}
function ride(core: Core): void {
  core.openScreen('title', 'first_ride');
  expect(core.act('menu.title.ride')).toBeTruthy();
  core.step();
  expect(core.state()).not.toBeNull();
}
function endToMenus(core: Core): void {
  for (const control of END) { core.act(control); core.step(); }
  expect(core.state()!.run.end).not.toBeNull();
  core.act(TO_MENUS);
  expect(core.state()).toBeNull();
}

describe('the wired door: the real pack pages behind the real core', () => {
  it('a pack approved while a ride is in flight is not in that ride, is in the menus at once, and is in the next ride; its notice waits for the menus', async () => {
    const p = await launched();
    await toPack(p, A);
    p.store.next('pending');
    p.pages.act(CONTROL.buy);
    await p.pages.settled();
    p.pages.back();
    p.pages.back();
    const { core, told } = wired(p);
    expect(core.packThings()).toEqual([]);
    expect(p.pages.owned.inRun()).toBe(false);

    ride(core);
    expect(told).toEqual({ starts: 1, ends: 0 });
    const began = [...core.packThings()];
    expect(began).toEqual(pack(B).gives);
    expect(p.pages.owned.runThings()).toEqual(began);

    p.store.approve(A);
    await turn();
    await p.pages.returned();
    for (let i = 0; i < 3; i++) core.step();
    expect(core.packThings()).toEqual(began); // the ride goes on with what it began with
    expect(p.pages.owned.runThings()).toEqual(began);
    for (const thing of pack(A).gives) expect(p.pages.ownedThings()).toContain(thing); // the menus hold the pack at once
    expect(p.pages.takeNotices()).toEqual([]); // no notice over the run
    expect(p.pages.screen()).toBeNull(); // and nothing about packs opens

    for (const control of END) { core.act(control); core.step(); }
    expect(core.state()!.run.end).not.toBeNull();
    // The results stand over the ended run: still the run's things, still no notice.
    expect(told).toEqual({ starts: 1, ends: 0 });
    expect(core.packThings()).toEqual(began);
    expect(p.pages.takeNotices()).toEqual([]);
    core.act(TO_MENUS);
    expect(told).toEqual({ starts: 1, ends: 1 });
    expect(core.packThings()).toEqual([]);
    expect(p.pages.owned.inRun()).toBe(false);
    expect(p.pages.takeNotices()).toEqual([added(A)]); // on the first menu screen after the run
    expect(p.pages.takeNotices()).toEqual([]); // once

    ride(core);
    expect(told).toEqual({ starts: 2, ends: 1 });
    expect(core.packThings()).toEqual([...pack(A).gives, ...pack(B).gives]); // the next ride has the pack's things
  }, RIDE_MS);

  it('a pack refunded while a ride is in flight stays in that ride to its end and is gone from the next; its notice waits for the menus', async () => {
    const p = await launched();
    const { core, told } = wired(p);
    ride(core);
    const kept = [...core.packThings()];
    expect(kept).toEqual(pack(B).gives);

    p.store.refund(B);
    await p.pages.returned();
    for (let i = 0; i < 3; i++) core.step();
    expect(core.packThings()).toEqual(kept); // the ride keeps what it began with to its end
    expect(p.pages.owned.runThings()).toEqual(kept);
    for (const thing of pack(B).gives) expect(p.pages.ownedThings()).not.toContain(thing); // the menus have let it go
    expect(p.pages.takeNotices()).toEqual([]);

    endToMenus(core);
    expect(told).toEqual({ starts: 1, ends: 1 });
    expect(p.pages.takeNotices()).toEqual([removed(B)]);
    expect(p.pages.takeNotices()).toEqual([]);

    ride(core);
    expect(core.packThings()).toEqual([]); // the next ride holds no thing of the pack
    expect(p.pages.owned.runThings()).toEqual([]);
  }, RIDE_MS);

  it('every way out of a ride tells the pages once, and a way out with no ride on hand tells them nothing', async () => {
    const ways: [string, (core: Core) => void][] = [
      ['the Title shown from outside', (core) => core.openScreen('title', 'first_ride')],
      ['a fixed moment shown from outside', (core) => core.openScreen('pause', 'pause_build')],
      ['a live screen opened from outside', (core) => core.openLive('loadout', 'save_a')],
      ['the run ended and its results left for the menus', (core) => endToMenus(core)],
    ];
    for (const [name, leave] of ways) {
      const p = await launched();
      const { core, told } = wired(p);
      ride(core);
      expect(p.pages.owned.inRun(), name).toBe(true);
      leave(core);
      expect(core.state(), name).toBeNull();
      expect(told, name).toEqual({ starts: 1, ends: 1 });
      expect(core.packThings(), name).toEqual([]);
      expect(p.pages.owned.inRun(), name).toBe(false);
      // The same way taken again with no ride on hand: the pages hear nothing.
      if (leave !== ways[3]![1]) leave(core);
      core.openScreen('title', 'first_ride');
      expect(told, name).toEqual({ starts: 1, ends: 1 });
    }
  }, RIDE_MS);

  it('a ride begun over a ride in flight ends the first before it starts the second: the pages never hold two', async () => {
    const p = await launched();
    const { core, told } = wired(p);
    ride(core);
    p.store.refund(B);
    await p.pages.returned();
    ride(core); // the Title shown from outside leaves the first; Ride starts the second
    expect(told).toEqual({ starts: 2, ends: 1 });
    expect(core.packThings()).toEqual([]); // the second ride began after the refund
    expect(p.pages.owned.runThings()).toEqual([]);
  }, RIDE_MS);
});
