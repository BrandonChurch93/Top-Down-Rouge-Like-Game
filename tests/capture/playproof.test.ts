// The parts of tools/playproof.mjs with no browser in them: a rider's replay turned into device actions.
// The whole proof runs in the machine's Chromium (`node tools/playproof.mjs`), not here.
import { describe, expect, it } from 'vitest';
import { GATE_PHASES, INPUTS, OUT, SEAM, WINDOWS, axesOf, firstLaunchInput, gatePairs, gateRecord, keysOf, padScript, stickOffset, tapeOf, windowSpecs } from '../../tools/playproof.mjs';
import { STEER_GRID, firstRideStart } from '../../src/sim/index';
import type { InputEvent, ReplayFile } from '../../src/sim/index';
import showcase from '../../config/showcase.json';

const K = SEAM.keys.steer;

describe('a steering as device actions', () => {
  it('holds the keys of the nearest of the eight ways, and none for no tilt', () => {
    expect(keysOf(0, 0)).toEqual([]);
    expect(keysOf(STEER_GRID, 0)).toEqual([K.right]);
    expect(keysOf(-STEER_GRID, 0)).toEqual([K.left]);
    expect(keysOf(0, -STEER_GRID)).toEqual([K.up]);
    expect(keysOf(0, STEER_GRID)).toEqual([K.down]);
    expect(keysOf(STEER_GRID, STEER_GRID)).toEqual([K.right, K.down].sort());
    expect(keysOf(-STEER_GRID, -STEER_GRID)).toEqual([K.left, K.up].sort());
    // A little off a straight way is still that way; a small tilt holds the same keys as a full one.
    expect(keysOf(STEER_GRID, 1)).toEqual([K.right]);
    expect(keysOf(1, 0)).toEqual([K.right]);
  });

  it('gives a controller the tilt as an axis pair and a finger as an offset of the stick\'s reach', () => {
    expect(axesOf(STEER_GRID, -STEER_GRID / 2, STEER_GRID)).toEqual([1, -0.5]);
    expect(axesOf(0, 0, STEER_GRID)).toEqual([0, 0]);
    const reach = 80;
    expect(stickOffset(STEER_GRID, 0, STEER_GRID, reach)).toEqual({ dx: reach, dy: 0 });
    expect(stickOffset(-STEER_GRID / 2, STEER_GRID, STEER_GRID, reach)).toEqual({ dx: -reach / 2, dy: reach });
  });
});

describe('a rider\'s replay as a tape', () => {
  it('keeps steerings, Pause and Resume by their tick, picks and Collects in order, and counts the rest', () => {
    const inputs: InputEvent[] = [
      { tick: 0, type: 'steer', x: STEER_GRID, y: 0 },
      { tick: 5, type: 'pick', position: 2 },
      { tick: 6, type: 'pause' },
      { tick: 9, type: 'resume' },
      { tick: 12, type: 'prompt', prompt: 'chestCollect' },
      { tick: 13, type: 'reroll' },
      { tick: 14, type: 'prompt', prompt: 'revive', rise: true },
      { tick: 15, type: 'steer', x: 0, y: 0 },
    ];
    const replay = { seed: 3, start: firstRideStart(), steps: 20, inputs } as unknown as ReplayFile;
    const tape = tapeOf(replay);
    expect(tape).toMatchObject({ seed: 3, level: firstRideStart().level, steps: 20, collects: 1 });
    expect(tape.timed).toEqual([
      { tick: 0, type: 'steer', x: STEER_GRID, y: 0 }, { tick: 6, type: 'pause' }, { tick: 9, type: 'resume' }, { tick: 15, type: 'steer', x: 0, y: 0 },
    ]);
    expect(tape.picks).toEqual([{ tick: 5, position: 2 }]);
    expect(tape.notTurned).toEqual({ reroll: 1, 'prompt:revive': 1 });
  });
});

describe('the windows, the inputs and the seam', () => {
  it('reads the three windows from the config and the plan\'s reference shapes', () => {
    const specs = windowSpecs();
    expect(specs.map((w) => w.name)).toEqual(WINDOWS);
    const sizes = showcase.windows as unknown as Record<string, { width: number; height: number }>;
    for (const w of specs) expect({ width: w.width, height: w.height }).toEqual({ width: sizes[w.name]!.width, height: sizes[w.name]!.height });
    expect(specs.map((w) => w.touch)).toEqual([false, true, true]);
    expect(() => windowSpecs(['no-such-window'])).toThrow(/no window/);
  });

  it('plays the first launch with a window\'s own input', () => {
    const [wide, ipad] = windowSpecs();
    expect(firstLaunchInput(wide!, INPUTS)).toBe('keyboard');
    expect(firstLaunchInput(ipad!, INPUTS)).toBe('touch');
    expect(firstLaunchInput(ipad!, ['controller'])).toBe('controller');
  });

  it('opens both routes of ruling O2 at a moment of Title and leads on to the Loadout', () => {
    expect(Object.keys(SEAM.routes).sort()).toEqual(['first', 'returning']);
    expect(SEAM.lead({ id: 'title', moment: SEAM.routes.first.moment })).not.toBe(SEAM.lead({ id: 'title', moment: SEAM.routes.returning.moment }));
    for (const id of ['main_menu', 'land_view', 'loadout']) expect(SEAM.lead({ id, moment: null })).toEqual(expect.any(String));
    expect(SEAM.lead({ id: 'hud', moment: null })).toBeNull();
    expect(SEAM.controls.isCard(SEAM.controls.card(1))).toBe(true);
  });

  it('replaces navigator.getGamepads by a script that names no outside address', () => {
    const script = padScript();
    expect(script).toContain('getGamepads');
    expect(script).toContain(`length: ${SEAM.pad.buttons}`);
    expect(script).not.toMatch(/https?:/);
  });
});

describe('the gate of a phase (--gate N)', () => {
  it('names every window with every input once, as --pairs takes them', () => {
    const pairs = gatePairs();
    expect(pairs.length).toBe(WINDOWS.length * INPUTS.length);
    expect(new Set(pairs).size).toBe(pairs.length);
    for (const w of WINDOWS) for (const i of INPUTS) expect(pairs).toContain(`${w}-${i}`);
  });

  it('keeps one record a phase beside the stills', () => {
    for (const phase of GATE_PHASES) expect(gateRecord(phase)).toBe(`${OUT}/phase-${phase}.json`);
  });
});
