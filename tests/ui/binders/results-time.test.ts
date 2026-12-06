// TIME on Victory and on Defeat is the ride's own length (the lead's ruling of Dec 6, 2026, 7:25 AM MT, (b):
// "the ride's own ticks over the step rate, on Victory and Defeat alike"; game-plan/SCREENS-run.md l.806: a
// lord's level ends "at `16:59` total run time ... with a `119 s` lord fight"; LR68).
// THE FAULT: the binder wrote the wave clock, which stands still through a boss's warning and fight
// (src/sim/contract/types.ts, Clock.wave: "it stands still during a boss warning and a boss fight"): a ride
// that ended in a fight read the time its fight began.
// Held here, on the binder as the page calls it, in every carried file of the two screens that holds the stat:
// a ride whose end stands a minute of ticks past its wave clock reads the clock of its end, not the wave's.
// What the ride's ticks count is the rules' (Clock.tick: "A tick under a hand, a chest, Pause, a prompt or a
// freeze is no tick at all"): held here under Pause, the one of them this test's walk lays.
// No number of the game is typed: the minute is the clock's own unit, the step rate read by its name.
import '../fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { makeCore, WINDOW_NAMES } from '../../app/helpers';
import { stepHz } from '../../../src/sim/contract/ticks';
import { SECONDS_PER_MINUTE, clockText, named } from '../../../src/ui/bind';
import { bind as bindResults, screens } from '../../../src/ui/binders/results';
import { carried, G2_READS_FILES_MS } from './g2-kit';

const TIME = 'stat TIME value';
const END = ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];

describe('Victory and Defeat: TIME is the ride\'s own length', () => {
  it('a ride whose end stands a minute past its wave clock reads the clock of its end, in every carried file of the two screens', () => {
    const core = makeCore(WINDOW_NAMES[0]!);
    core.act('menu.title.ride');
    core.step();
    for (const id of END) { core.act(id); core.step(); }
    const state = structuredClone(core.state()!);
    const ui = core.ui();
    const end = state.run.end!;
    expect(end).not.toBeNull();
    end.tick = state.clock.wave + SECONDS_PER_MINUTE * stepHz();
    state.clock.tick = end.tick;
    expect(clockText(end.tick)).not.toBe(clockText(state.clock.wave));
    const faults: string[] = [];
    let files = 0;
    for (const screen of screens) for (const { name, file } of carried(screen)) {
      if (named(file.elements, TIME) === undefined) continue;
      files += 1;
      const elements = structuredClone(file.elements);
      bindResults(elements, { screen, state, ui, file });
      const shown = named(elements, TIME)!.text;
      if (shown !== clockText(end.tick)) faults.push(`${name}: TIME reads ${shown}, the ride ended at ${clockText(end.tick)} (its wave clock stood at ${clockText(state.clock.wave)})`);
    }
    console.log(`results time: ${files} files; ${faults.length} faults${faults.length > 0 ? `; the first: ${faults[0]}` : ''}`);
    expect(new Set(screens).size).toBeGreaterThan(1);
    expect(files).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  }, G2_READS_FILES_MS);

  it('the ride\'s ticks stand under Pause (the rules\' own count: no second of a Pause is in TIME)', () => {
    const core = makeCore(WINDOW_NAMES[0]!);
    core.act('menu.title.ride');
    core.step();
    for (let i = 0; i < stepHz(); i++) core.step();
    const before = core.state()!.clock.tick;
    expect(before).toBeGreaterThan(0);
    core.act(END[0]!);
    core.step();
    const paused = core.state()!.clock.tick;
    for (let i = 0; i < stepHz(); i++) core.step();
    expect(core.state()!.clock.tick).toBe(paused);
    console.log(`results time: a second of steps under Pause: the ride's ticks stand at ${paused} (${before} before the Pause)`);
  });
});
