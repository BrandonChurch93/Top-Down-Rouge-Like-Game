// The parts of tools/view.mjs (REQUEST R6) with no browser in them: what the command line asks, read by
// name, and the names of the files. The pictures themselves are drawn in the machine's Chromium
// (`npm run view -- --replay <file> --tick <n>`), not here.
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { CLOCKS, DIAGNOSTICS, FLASHINGS, OUT, askOf, fileNames } from '../../tools/view.mjs';
import { headlessHashes } from '../../tools/views.mjs';
import { SCROLLS, afterEndSaid, windowNames } from '../../tools/lib/game-page.mjs';
import type { SceneDiagnostic } from '../../src/contracts/level-scene';
import type { TickClock } from '../../src/capture/game-interface';
import { settingRow } from '../../src/ui/settings-rows';
import packageJson from '../../package.json';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: its tests read files of the tree (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 for such a
 * test, none on the runner's own limit; the gate's red of Dec 6, 2026, 7:46 PM MT on walk-holds.test.ts,
 * 10,943 ms in the whole run and 1,540 ms alone).
 */
const READ_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: READ_LIMIT_MS, hookTimeout: READ_LIMIT_MS });

const windows = windowNames() as string[];
const [firstWindow, secondWindow] = windows as [string, string];
const ask = (more: Record<string, unknown>): ReturnType<typeof askOf> => askOf({ _: [], replay: 'a.json', ...more }, windows);

describe('what npm run view is asked', () => {
  it('is the line of package.json lent for it', () => {
    expect((packageJson.scripts as Record<string, string>).view).toBe('node tools/view.mjs');
  });

  it('takes a tick or a second, never both and never neither', () => {
    expect(ask({ tick: '12' }).place).toEqual({ tick: 12, clock: CLOCKS[0] });
    expect(ask({ second: '1.5' }).place).toEqual({ second: 1.5 });
    expect(() => ask({})).toThrow(/--tick <n> or --second <s>/);
    expect(() => ask({ tick: '1', second: '1' })).toThrow(/once/);
    expect(() => ask({ tick: '1.5' })).toThrow(/whole number/);
    expect(() => ask({ tick: true })).toThrow(/--tick/);
    expect(() => ask({ second: '-1' })).toThrow(/--second/);
    expect(() => askOf({ _: [], tick: '1' }, windows)).toThrow(/--replay/);
  });

  it('counts a tick on a clock of the page, by name', () => {
    // The clocks are the ones the page's toTick takes, the diagnostic views the scene's.
    const clocks: readonly TickClock[] = ['step', 'world', 'wave'];
    const views: readonly SceneDiagnostic[] = ['none', 'standins'];
    expect(CLOCKS).toEqual(clocks);
    expect(DIAGNOSTICS).toEqual(views);
    for (const clock of CLOCKS) expect(ask({ tick: '3', clock }).place).toEqual({ tick: 3, clock });
    expect(() => ask({ tick: '3', clock: 'wall' })).toThrow(/no clock "wall"/);
    expect(() => ask({ second: '3', clock: CLOCKS[1] })).toThrow(/--clock goes with --tick/);
  });

  it('draws in the first window of the config unless windows are named; all is every window', () => {
    expect(ask({ tick: '0' }).windows).toEqual([firstWindow]);
    expect(ask({ tick: '0', window: secondWindow }).windows).toEqual([secondWindow]);
    expect(ask({ tick: '0', window: `${secondWindow}, ${firstWindow}` }).windows).toEqual([secondWindow, firstWindow]);
    expect(ask({ tick: '0', window: 'all' }).windows).toEqual(windows);
    expect(() => ask({ tick: '0', window: 'watch' })).toThrow(new RegExp(`no window "watch".*${windows.join(', ')}`));
  });

  it('takes a clip\'s length, the diagnostic view, the interface and the folder', () => {
    const plain = ask({ tick: '0' });
    expect(plain).toMatchObject({ clip: null, still: true, diagnostic: DIAGNOSTICS[0], interface: true, out: OUT, fps: null, keepFrames: false });
    expect(ask({ tick: '0', clip: '2.5', fps: '30', out: 'out/work/x', 'keep-frames': true })).toMatchObject({ clip: 2.5, fps: 30, out: 'out/work/x', keepFrames: true });
    expect(ask({ tick: '0', diagnostic: DIAGNOSTICS[1], interface: 'off' })).toMatchObject({ diagnostic: DIAGNOSTICS[1], interface: false });
    expect(ask({ tick: '0', clip: '1', 'no-still': true })).toMatchObject({ still: false, clip: 1 });
    expect(() => ask({ tick: '0', 'no-still': true })).toThrow(/nothing to write/);
    expect(() => ask({ tick: '0', clip: '0' })).toThrow(/above 0/);
    expect(() => ask({ tick: '0', clip: true })).toThrow(/--clip/);
    expect(() => ask({ tick: '0', diagnostic: 'windows' })).toThrow(/no diagnostic view "windows"/);
    expect(() => ask({ tick: '0', interface: 'half' })).toThrow(/on or off/);
  });

  it('takes the word of Flashing the app would tell the scene: the setting\'s first choice unless one is named', () => {
    // The words are the settings table's own choices, in its order (game-plan/GAME-PLAN-settings.md l.36).
    const row = settingRow('flashing');
    if (row === null || row.kind !== 'choice') throw new Error('The settings table holds no choices for flashing.');
    expect(FLASHINGS).toEqual(row.choices);
    expect(FLASHINGS[0]).toBe(row.default);
    expect(ask({ tick: '0' }).flashing).toBe(FLASHINGS[0]);
    for (const word of FLASHINGS) expect(ask({ tick: '0', flashing: word }).flashing).toBe(word);
    expect(() => ask({ tick: '0', flashing: 'bright' })).toThrow(new RegExp(`no Flashing "bright".*${FLASHINGS.join(', ')}`));
    expect(() => ask({ tick: '0', flashing: true })).toThrow(/no Flashing/);
  });

  it('takes the word of a list turned to its end, for the still alone', () => {
    expect(ask({ tick: '0' }).scroll).toBeNull();
    for (const word of SCROLLS) expect(ask({ tick: '0', scroll: word }).scroll).toBe(word);
    expect(() => ask({ tick: '0', scroll: 'middle' })).toThrow(new RegExp(`--scroll takes ${SCROLLS.join(', ')}`));
    expect(() => ask({ tick: '0', scroll: true })).toThrow(/--scroll takes/);
    // A clip is the ride as it runs: the wheel is no part of it, and the word without a still asks nothing.
    expect(() => ask({ tick: '0', scroll: SCROLLS[0], clip: '1', 'no-still': true })).toThrow(/--scroll is of the still/);
  });
});

describe('the names of the files', () => {
  it('say a list turned to its end in the still\'s name and not in the clip\'s', () => {
    const turned = ask({ tick: '7', scroll: SCROLLS[0], clip: '5' });
    expect(fileNames('la.json', turned.place, firstWindow, turned)).toEqual({ still: `la-s7-${firstWindow}-scroll-${SCROLLS[0]}.png`, clip: `la-s7-${firstWindow}-5s.mp4` });
  });

  it('takes --after-end as a whole number of calls of the loop after the ride\'s last step, of the still alone and never with --scroll or a clip, and names the still by it', () => {
    expect(ask({ tick: '0' }).afterEnd).toBeNull();
    expect(ask({ tick: '9', 'after-end': '0' }).afterEnd).toBe(0);
    expect(ask({ tick: '9', 'after-end': '12' }).afterEnd).toBe(12);
    for (const bad of ['-1', '1.5', 'soon', true]) expect(() => ask({ tick: '9', 'after-end': bad }), String(bad)).toThrow(/--after-end takes a whole number/);
    expect(() => ask({ tick: '9', 'after-end': '3', scroll: SCROLLS[0] })).toThrow(/--after-end and --scroll/);
    expect(() => ask({ tick: '9', 'after-end': '3', clip: '2' })).toThrow(/--after-end and --clip/);
    const after = ask({ tick: '9', 'after-end': '12' });
    expect(fileNames('la.json', after.place, firstWindow, after).still).toBe(`la-s9-${firstWindow}-after-end-12.png`);
    expect(afterEndSaid({ afterEnd: 12, endSha256: 'abcdef0123456789' })).toBe('; 12 calls of the loop after the ride\'s last step, in the death moment (the picture of the step itself is another: sha256 abcdef012345)');
    expect(afterEndSaid({ afterEnd: 1 })).toBe('; 1 call of the loop after the ride\'s last step, in the death moment');
    expect(afterEndSaid({})).toBe('');
  });

  it('hold the replay, the place, the window, and what differs from the plain picture', () => {
    const still = fileNames('replays/la.json', ask({ tick: '7' }).place, firstWindow, ask({ tick: '7' }));
    expect(still).toEqual({ still: `la-s7-${firstWindow}.png`, clip: null });
    const world = ask({ tick: '7', clock: CLOCKS[1], clip: '5', diagnostic: DIAGNOSTICS[1], interface: 'off' });
    const named = fileNames('out/work/la.json', world.place, secondWindow, world);
    expect(named.still).toBe(`la-t7-${secondWindow}-${DIAGNOSTICS[1]}-plain.png`);
    expect(named.clip).toBe(`la-t7-${secondWindow}-${DIAGNOSTICS[1]}-plain-5s.mp4`);
    // The word of Flashing is in the name only where it is not the setting's first choice.
    for (const word of FLASHINGS.slice(1)) {
      const calm = ask({ tick: '7', flashing: word, clip: '5' });
      expect(fileNames('la.json', calm.place, firstWindow, calm)).toEqual({ still: `la-s7-${firstWindow}-flashing-${word}.png`, clip: `la-s7-${firstWindow}-flashing-${word}-5s.mp4` });
    }
    expect(fileNames('la.json', ask({ tick: '7', flashing: FLASHINGS[0] }).place, firstWindow, ask({ tick: '7', flashing: FLASHINGS[0] }))).toEqual(still);
    const second = ask({ second: '1.5', clip: '0.5' });
    expect(fileNames('la.json', second.place, firstWindow, second)).toEqual({ still: `la-sec1_5-${firstWindow}.png`, clip: `la-sec1_5-${firstWindow}-0_5s.mp4` });
  });

  it('are apart for every window and every clock', () => {
    const names = new Set<string>();
    for (const window of windows) for (const clock of CLOCKS) names.add(fileNames('la.json', ask({ tick: '1', clock }).place, window, ask({ tick: '1', clock })).still);
    expect(names.size).toBe(windows.length * CLOCKS.length);
  });
});

describe('the rules played headless to a step, under the page\'s build name', () => {
  /** Rules as far as headlessHashes reads them: a run that counts its steps and keeps what each was given. */
  function fakeRules(): { rules: { sim: object; data: object }; made: string[] } {
    const made: string[] = [];
    const sim = {
      buildModules: () => ({}),
      createSim: (_start: unknown, seed: number, _row: unknown, _modules: unknown, options: { buildCommit: string }) => {
        made.push(options.buildCommit);
        const given: unknown[][] = [];
        return { step: (inputs: unknown[]) => { given.push(inputs); }, hash: () => `${options.buildCommit}:${seed}:${given.length}:${JSON.stringify(given.filter((g) => g.length))}` };
      },
    };
    return { rules: { sim, data: {} }, made };
  }
  const replay = { seed: 1, capRow: 'row', start: {}, buildCommit: 'recorder', inputs: [{ tick: 1, type: 'steer', x: 1 }, { tick: 1, type: 'pick' }, { tick: 3, type: 'steer', x: 0 }] };

  it('steps on from where it stands, gives each step its inputs without their tick, and starts again to go back', () => {
    const { rules, made } = fakeRules();
    const hash = headlessHashes(rules);
    expect(hash('a.json', replay, 'page', 2)).toBe('page:1:2:[[{"type":"steer","x":1},{"type":"pick"}]]');
    expect(hash('a.json', replay, 'page', 4)).toBe('page:1:4:[[{"type":"steer","x":1},{"type":"pick"}],[{"type":"steer","x":0}]]');
    expect(made).toEqual(['page']);
    expect(hash('a.json', replay, 'page', 0)).toBe('page:1:0:[]');
    expect(made).toEqual(['page', 'page']);
  });

  it('plays under the name it is given, a play a name and a file', () => {
    const { rules, made } = fakeRules();
    const hash = headlessHashes(rules);
    expect(hash('a.json', replay, 'page', 1)).not.toBe(hash('a.json', replay, replay.buildCommit, 1));
    hash('b.json', replay, 'page', 1);
    hash('a.json', replay, 'page', 1);
    expect(made).toEqual(['page', replay.buildCommit, 'page']);
  });
});
