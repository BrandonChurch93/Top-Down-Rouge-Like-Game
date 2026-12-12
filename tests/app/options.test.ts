// The player's options that reach the rules (the manager's ruling of Dec 2, point 13; CONTRACT OPTIONS 3a13836):
// Reduce motion and Quick Chests are given at the start of a run in RunStart.options and, at a change while a
// run stands, as the logged input `options` with the key that changed. On `auto` the app says what the device says.
// The player's number rides in the same bag (fault 46, the keeper's row O3146; the contract's PlayerNumbers):
// Card input delay, in seconds, as its row of the Settings holds it, read by the rules' `optionNumber`.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { OPTION_NAMES, OPTION_NUMBERS, optionNumber, optionOn } from '../../src/sim/contract/index';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { choiceValue, settingRow } from '../../src/ui/settings-rows';
import { makeCore, SEED, windowOf, WINDOW_NAMES } from './helpers';

const optionInputs = (core: ReturnType<typeof makeCore>) => core.replay()!.inputs.flatMap((e) => (e.type === 'options' ? [e] : []));
const ON = 'on';
/** The plan's row of the player's number, and the data's name of its start value. */
const DELAY = 'card_input_delay_s';

describe('the player\'s options go to the rules', () => {
  it('at the start: both keys and the number, as the data\'s words stand, a device that asks nothing', () => {
    const core = makeCore();
    const want = { reduceMotion: core.data.word('reduce_motion') === ON, quickChests: core.data.word('quick_chests') === ON, cardInputDelayS: core.data.number(DELAY) };
    expect(core.options()).toEqual(want);
    core.act('menu.title.ride');
    core.step();
    expect(core.replay()!.start.options).toEqual(want);
    expect(core.state()!.options).toEqual(want);
    for (const name of OPTION_NAMES) expect(optionOn(core.state()!, core.data, name)).toBe(want[name]);
    for (const name of OPTION_NUMBERS) expect(optionNumber(core.state()!, core.data, name)).toBe(want[name]);
    core.step();
    expect(optionInputs(core)).toEqual([]);
  });

  it('a change while a run stands is one logged input with the key that changed; the rules\' reader answers it', () => {
    const core = makeCore();
    core.act('menu.title.ride');
    core.step();
    const was = core.options();
    core.setQuickChests(!was.quickChests);
    const tick = core.state()!.run.gateTick;
    core.step();
    expect(optionInputs(core)).toEqual([{ tick, type: 'options', quickChests: !was.quickChests }]);
    expect(optionOn(core.state()!, core.data, 'quickChests')).toBe(!was.quickChests);
    expect(optionOn(core.state()!, core.data, 'reduceMotion')).toBe(was.reduceMotion);
    // Taken: it is not sent again.
    core.step();
    core.step();
    expect(optionInputs(core).length).toBe(1);
    // Reduce motion by the player's word.
    core.setReduceMotion(was.reduceMotion ? 'off' : 'on');
    core.step();
    expect(optionInputs(core).at(-1)).toMatchObject({ type: 'options', reduceMotion: !was.reduceMotion });
    expect(Object.keys(optionInputs(core).at(-1)!).sort()).toEqual(['reduceMotion', 'tick', 'type']);
    expect(optionOn(core.state()!, core.data, 'reduceMotion')).toBe(!was.reduceMotion);
    // The next run starts with them as they stand.
    expect(core.options()).toEqual({ ...was, reduceMotion: !was.reduceMotion, quickChests: !was.quickChests });
  });

  it('the number: a choice of its row set before a ride starts it; set while a ride stands it is one logged input with that key alone', () => {
    const row = settingRow(DELAY);
    if (row === null || row.kind !== 'choice') throw new Error(`The plan's table of settings holds no row of choices "${DELAY}".`);
    const core = makeCore();
    const others = row.choices.map((choice) => Number(choiceValue(choice))).filter((value) => value !== core.options().cardInputDelayS);
    const [first, second] = [others[0]!, others.at(-1)!];
    expect(second).not.toBe(first);
    core.store.setSetting(DELAY, first);
    expect(core.options().cardInputDelayS).toBe(first);
    core.act('menu.title.ride');
    core.step();
    expect(core.replay()!.start.options?.cardInputDelayS).toBe(first);
    expect(optionNumber(core.state()!, core.data, 'cardInputDelayS')).toBe(first);
    core.step();
    expect(optionInputs(core)).toEqual([]);
    core.store.setSetting(DELAY, second);
    const tick = core.state()!.run.gateTick;
    core.step();
    expect(optionInputs(core)).toEqual([{ tick, type: 'options', cardInputDelayS: second }]);
    expect(optionNumber(core.state()!, core.data, 'cardInputDelayS')).toBe(second);
    // Taken: it is not sent again.
    core.step();
    core.step();
    expect(optionInputs(core).length).toBe(1);
  });

  it('on `auto` the app says what the device says, at the start and when the device changes; a word of the player stands over it', () => {
    const core = createCore({ window: windowOf(WINDOW_NAMES[0]!), seed: showcase.seed, deviceReduceMotion: true });
    core.setReduceMotion('auto');
    expect(core.options().reduceMotion).toBe(true);
    core.act('menu.title.ride');
    core.step();
    expect(core.replay()!.start.options!.reduceMotion).toBe(true);
    expect(optionOn(core.state()!, core.data, 'reduceMotion')).toBe(true);
    let changes = 0;
    core.setDeviceReduceMotion(false);
    core.step();
    changes += 1;
    expect(optionInputs(core)).toMatchObject([{ type: 'options', reduceMotion: false }]);
    core.setReduceMotion('on');
    core.setDeviceReduceMotion(false);
    core.step();
    changes += 1;
    expect(optionInputs(core).at(-1)).toMatchObject({ type: 'options', reduceMotion: true });
    core.setReduceMotion('off');
    core.setDeviceReduceMotion(true);
    core.step();
    changes += 1;
    expect(optionInputs(core).at(-1)).toMatchObject({ type: 'options', reduceMotion: false });
    expect(optionInputs(core).length).toBe(changes);
  });

  it('a replay that plays is sent none: its own inputs are the only ones', () => {
    const first = makeCore();
    first.act('menu.title.ride');
    first.step();
    first.setQuickChests(!first.options().quickChests);
    first.step();
    first.step();
    const file = first.replay()!;
    const again = makeCore();
    again.setPlayback(true);
    again.startRun(file.start, file.seed, first.capRow());
    again.queueInputs(file.inputs);
    for (let i = 0; i < file.inputs.length + OPTION_NAMES.length; i++) again.step();
    expect(optionInputs(again)).toEqual(optionInputs(first));
    expect(again.state()!.options).toEqual(first.state()!.options);
  });

  it('a run started with a commit carries it, and so meets the hash of the run it was recorded from (contract 3, P2)', () => {
    const recorded = createCore({ window: windowOf('wide'), seed: SEED, buildCommit: 'the recorder' });
    recorded.act('menu.title.ride');
    recorded.step();
    const file = recorded.replay()!;
    expect(file.buildCommit).toBe(recorded.state()!.meta.buildCommit);
    const play = (commit?: string): Core => {
      const page = createCore({ window: windowOf('wide'), seed: SEED, buildCommit: 'the page' });
      page.setPlayback(true);
      page.startRun(file.start, file.seed, recorded.capRow(), commit);
      page.queueInputs(file.inputs);
      page.step();
      return page;
    };
    // Given the file's commit, the page's state is the recorder's; given none, it carries the page's own and its hash is another.
    const given = play(file.buildCommit);
    expect(given.state()!.meta.buildCommit).toBe(file.buildCommit);
    expect(given.stateHash()).toBe(recorded.stateHash());
    const own = play();
    expect(own.state()!.meta.buildCommit).not.toBe(file.buildCommit);
    expect(own.stateHash()).not.toBe(recorded.stateHash());
  });
});
