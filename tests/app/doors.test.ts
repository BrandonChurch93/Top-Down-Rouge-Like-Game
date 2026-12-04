// The doorways handed to the app (src/app/doors.ts; game-plan/STORES.md section 4, "One doorway for the phone:
// Back, pause and resume, ..."): the phone's Back takes the game's route and on the Title hands to the system;
// its pause is the hidden page's; the pack pages are told of the launch, of every return, and of a ride's start
// and end. With `packs` off (the showcase) the pages are null and nothing is asked of them.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { wireDoorways } from '../../src/app/doors';
import { browserPhone, createDoorways, nonePurchaseService } from '../../src/app/doorways/index';
import type { Doorways, PackPages, PhoneDoorway } from '../../src/app/doorways/index';
import { SEED, windowOf } from './helpers';

/** A phone whose Back, pause and resume the test presses; the rest is the browser's. */
function phoneInHand() {
  const heard = { back: [] as (() => void)[], pause: [] as (() => void)[], resume: [] as (() => void)[] };
  const said: string[] = [];
  const listen = (list: (() => void)[]) => (listener: () => void) => { list.push(listener); return () => { list.splice(list.indexOf(listener), 1); }; };
  const phone: PhoneDoorway = { ...browserPhone(), onBack: listen(heard.back), onPause: listen(heard.pause), onResume: listen(heard.resume), backToSystem: async () => { said.push('backToSystem'); return false; } };
  const fire = (list: (() => void)[]): void => { for (const listener of [...list]) listener(); };
  return { phone, heard, said, back: () => fire(heard.back), pause: () => fire(heard.pause), resume: () => fire(heard.resume) };
}
/** Pack pages that only note what they are told. */
function pagesThatNote(said: string[], things: readonly string[] = []) {
  return {
    launch: async () => { said.push('launch'); },
    returned: async () => { said.push('returned'); },
    runStarts: () => { said.push('runStarts'); return things; },
    runEnds: () => { said.push('runEnds'); },
  } as unknown as PackPages;
}
const host = (said: string[], title: boolean) => ({ onTitle: () => title, back: () => { said.push('back'); }, background: () => { said.push('background'); } });

describe('the doorways handed to the app', () => {
  it('Back on the Title hands to the system; anywhere else it takes the game\'s route', () => {
    for (const title of [true, false]) {
      const hand = phoneInHand();
      const doors: Doorways = { phone: hand.phone, purchases: nonePurchaseService(), packPages: null };
      wireDoorways(host(hand.said, title), doors);
      hand.back();
      expect(hand.said).toEqual([title ? 'backToSystem' : 'back']);
    }
  });

  it('the phone\'s pause is the hidden page\'s; the pack pages are told of the launch and of every return', () => {
    const hand = phoneInHand();
    wireDoorways(host(hand.said, false), { phone: hand.phone, purchases: nonePurchaseService(), packPages: pagesThatNote(hand.said) });
    expect(hand.said).toEqual(['launch']);
    hand.pause();
    hand.resume();
    hand.resume();
    expect(hand.said).toEqual(['launch', 'background', 'returned', 'returned']);
  });

  it('with `packs` off nothing is asked of the pages, and the call returned ends the listening', () => {
    const hand = phoneInHand();
    const stop = wireDoorways(host(hand.said, false), { phone: hand.phone, purchases: nonePurchaseService(), packPages: null });
    hand.pause();
    hand.resume();
    expect(hand.said).toEqual(['background']);
    for (const list of Object.values(hand.heard)) expect(list.length).toBe(1);
    stop();
    for (const list of Object.values(hand.heard)) expect(list).toEqual([]);
    hand.back();
    hand.pause();
    expect(hand.said).toEqual(['background']);
  });

  it('the doorways as this build makes them: the browser\'s phone, no pack pages; handing them throws nothing', () => {
    const doors = createDoorways();
    expect(doors.packPages).toBeNull();
    const said: string[] = [];
    const stop = wireDoorways(host(said, true), doors);
    stop();
    expect(said).toEqual([]);
  });
});

describe('the pack pages\' word on a run', () => {
  const END = ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];
  it('a ride from a screen is told to the pages once at its start and once when it is left; a Retry ends one and starts the next', () => {
    const said: string[] = [];
    const things = ['a thing of a pack', 'another'];
    const core = createCore({ window: windowOf('wide'), seed: SEED, packs: pagesThatNote(said, things) });
    expect(core.packThings()).toEqual([]);
    core.act('menu.title.ride');
    core.step();
    expect(said).toEqual(['runStarts']);
    expect(core.packThings()).toEqual(things);
    for (const control of END) { core.act(control); core.step(); }
    expect(core.state()!.run.end).not.toBeNull();
    // The results stand over the ended run: the pages are told when it is left.
    expect(said).toEqual(['runStarts']);
    // Retry leaves the ended run for the Loadout (exact-rules l.110): the pages are told of its end there, and of the next ride at RIDE OUT.
    core.act('run.result.retry');
    expect(said).toEqual(['runStarts', 'runEnds']);
    core.act('menu.loadout.ride_out');
    core.step();
    expect(said).toEqual(['runStarts', 'runEnds', 'runStarts']);
    for (const control of END) { core.act(control); core.step(); }
    core.act('run.result.main_menu');
    expect(core.state()).toBeNull();
    expect(said).toEqual(['runStarts', 'runEnds', 'runStarts', 'runEnds']);
    expect(core.packThings()).toEqual([]);
  });

  it('with `packs` off a ride holds no thing of a pack', () => {
    const core = createCore({ window: windowOf('wide'), seed: SEED });
    core.act('menu.title.ride');
    core.step();
    expect(core.state()).not.toBeNull();
    expect(core.packThings()).toEqual([]);
  });
});
