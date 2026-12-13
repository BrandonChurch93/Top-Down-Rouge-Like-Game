// THE GUARD OF A PLAYER'S RIDE (the lead's order of Dec 5, 2026, 1:30 AM MT: two painters' tools and one probe
// handed the rules a view no player's ride is handed). ONE function, playersRide of tools/lib/judged-ride.mjs:
// the start view equals the app's windowView of a window of the config under the level's first bar; every view
// input is the one the app's barOwedNow gives on that step and none is missing; no keptAlive; the file plays
// again equal to its checkpoints. And ONE rule over the stored rides: every file of replays/ and judged/ passes.
// Red first by a replay whose start holds no tray's foot (the lead's word): a wide ride with the key taken out,
// since a window whose tray does not hang under its strip holds none by the app's own rule (the upright phone).
// No number is typed: the windows are config/showcase.json's, the rides the tree's, a cut is a checkpoint's.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { playersRide, windowStart } from '../../tools/lib/judged-ride.mjs';
import { JUDGED_DIR, REPLAY_DIR, committedReplays, playFile } from '../../tools/lib/replay-run.mjs';
import * as bots from '../../bots/index';
import * as dataIndex from '../../src/data/index';
import * as sim from '../../src/sim/index';
import type { InputEvent, ReplayFile, State } from '../../src/sim/contract/index';
import * as hudTop from '../../src/ui/hud-top';
import * as windowRule from '../../src/ui/window-rule';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: a stored ride is played whole through the real loop (the lead's rule of Dec 4, 2026, 1:22 AM MT: at
 * least 240,000 for a test that rides the real loop).
 */
const RIDE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: RIDE_LIMIT_MS, hookTimeout: RIDE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const cfg = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as { windows: Record<string, { width: number; height: number }> };
const data = sim.buildData();
const modules: Record<string, object> = { 'src/ui/window-rule.ts': windowRule, 'src/ui/hud-top.ts': hudTop, 'src/data/index.ts': dataIndex, 'bots/index.ts': bots };
const rules = { sim, data, load: async (file: string) => modules[file]! };
const read = (file: string): ReplayFile => JSON.parse(readFileSync(join(ROOT, file), 'utf8')) as ReplayFile;
const stored = committedReplays() as string[];

/**
 * A stored ride cut at one of its own checkpoints: the steps, the inputs and the checkpoints up to there, no
 * end. A ride recorded before its end is played to its last step and no further (tests/capture/replay.test.ts).
 */
function cut(file: ReplayFile, at: number): ReplayFile {
  const steps = file.checkpoints[at]!.gateTick;
  return { ...structuredClone(file), steps, inputs: file.inputs.filter((i) => i.tick < steps), checkpoints: file.checkpoints.filter((c) => c.gateTick <= steps).map((c) => ({ ...c })), end: null };
}
/** The first stored ride whose start holds a tray's foot (a window whose tray hangs under its strip), cut at its second checkpoint. */
const whole = stored.map(read).find((r) => r.start.view.hudTray !== undefined)!;
const short = cut(whole, 1);
const guard = (replay: ReplayFile, more: object = {}) => playersRide(replay, { rules, cfg, ...more }) as Promise<{ pass: boolean; window: string | null; faults: string[]; steps: number; viewInputs: number; owed: number }>;

describe('the guard of a player\'s ride', () => {
  it('the cut is a ride of some steps with a checkpoint inside it', () => {
    expect(short.steps).toBeGreaterThan(0);
    expect(short.checkpoints.length).toBeGreaterThan(1);
  });

  it('passes a stored ride cut at a checkpoint, and names its window', async () => {
    const got = await guard(short);
    expect(got.faults).toEqual([]);
    expect(got.pass).toBe(true);
    expect(Object.keys(cfg.windows)).toContain(got.window);
    expect(cfg.windows[got.window!]!.width).toBeGreaterThan(0);
    expect(got.steps).toBe(short.steps);
  });

  it('RED FIRST: a start that holds no tray\'s foot where its window\'s view has one is no player\'s ride, and is not played', async () => {
    const bent = structuredClone(short);
    delete bent.start.view.hudTray;
    const got = await guard(bent);
    expect(got.pass).toBe(false);
    expect(got.window).toBeNull();
    expect(got.faults.join(' ')).toMatch(/hudTray/);
    expect(got.steps).toBe(0);
  });

  it('a start whose view is no window\'s of the config is named with the nearest window and what differs', async () => {
    const bent = structuredClone(short);
    bent.start.view.hudTop = bent.start.view.hudTray!;
    const got = await guard(bent);
    expect(got.pass).toBe(false);
    expect(got.faults.join(' ')).toMatch(/hudTop/);
  });

  it('a start under another kind of bar than the level\'s first is no player\'s start', async () => {
    const start = await windowStart(rules, cfg, (await guard(short)).window!);
    const first = hudTop.barMemoAtStart(data.level(short.start.level).fights).told;
    const other = [...new Set(bots.everyLevel(data).flatMap((id: string) => data.level(id as never).fights.map((f) => hudTop.barKindOf(f))))].find((k) => k !== first)!;
    expect(other).toBeDefined();
    const bent = structuredClone(short);
    bent.start.view = structuredClone(start.viewOfKind(other));
    expect(bent.start.view).not.toEqual(short.start.view);
    const got = await guard(bent);
    expect(got.pass).toBe(false);
    expect(got.window).toBeNull();
  });

  it('a ride with the knight kept alive is a test\'s, not a player\'s', async () => {
    const bent = structuredClone(short);
    (bent.start as { keptAlive?: boolean }).keptAlive = true;
    const got = await guard(bent);
    expect(got.pass).toBe(false);
    expect(got.faults.join(' ')).toMatch(/keptAlive/);
  });

  it('a cap row that is not the window\'s is named', async () => {
    const bent = structuredClone(short);
    const start = await windowStart(rules, cfg, (await guard(short)).window!);
    bent.capRow = (['computer', 'ipad', 'phone'] as const).find((r) => r !== start.capRow)!;
    const got = await guard(bent);
    expect(got.pass).toBe(false);
    expect(got.faults.join(' ')).toMatch(/cap row/);
  });

  it('a view input the bar\'s rule does not give on that step is named with its step', async () => {
    const start = await windowStart(rules, cfg, (await guard(short)).window!);
    const at = short.checkpoints[0]!.gateTick + 1;
    const bent = structuredClone(short);
    const input = { tick: at, ...hudTop.viewInputOf(short.start.view) } as InputEvent;
    bent.inputs = [...bent.inputs.filter((i) => i.tick <= at), input, ...bent.inputs.filter((i) => i.tick > at)];
    const got = await guard(bent);
    expect(got.pass).toBe(false);
    expect(got.viewInputs).toBe(1);
    expect(got.owed).toBe(0);
    expect(got.faults.join(' ')).toMatch(new RegExp(`step ${at}\\b`));
    expect(start.capRow).toBe(short.capRow);
  });

  it('with a bar\'s rule that owes a view on a step: the file without it lacks it, the file with it passes, the file with another does not', async () => {
    const at = short.checkpoints[0]!.gateTick + 1;
    // A double of the app's rule: the real memo and input, and one kind owed on one step (the level's own first kind, so the view is the start's).
    const bar = {
      barMemoAtStart: hudTop.barMemoAtStart,
      viewInputOf: hudTop.viewInputOf,
      // The step is the count of every call of step() (Run.gateTick), the clock a file's inputs are filed by.
      barOwedNow: (memo: hudTop.BarMemo, state: State) => (state.run.gateTick === at ? memo.told : null),
    };
    const lacks = await guard(short, { bar });
    expect(lacks.pass).toBe(false);
    expect(lacks.owed).toBe(1);
    expect(lacks.faults.join(' ')).toMatch(new RegExp(`step ${at}\\b.*missing`));

    const holds = structuredClone(short);
    const input = { tick: at, ...hudTop.viewInputOf(short.start.view) } as InputEvent;
    holds.inputs = [...holds.inputs.filter((i) => i.tick <= at), input, ...holds.inputs.filter((i) => i.tick > at)];
    // A view told moves the state, so the ride that holds it has its own checkpoints: the ones the rules give it.
    holds.checkpoints = (playFile(rules, holds) as { checkpoints: ReplayFile['checkpoints'] }).checkpoints;
    expect(holds.checkpoints).not.toEqual(short.checkpoints);
    const ok = await guard(holds, { bar });
    expect(ok.faults).toEqual([]);
    expect(ok.viewInputs).toBe(1);

    const other = structuredClone(holds);
    const moved = other.inputs.find((i) => i.type === 'view') as InputEvent & { hudTop: number };
    moved.hudTop += 1;
    const not = await guard(other, { bar });
    expect(not.pass).toBe(false);
    expect(not.faults.join(' ')).toMatch(new RegExp(`step ${at}\\b`));
  });

  it('a file that plays again otherwise than its checkpoints is named', async () => {
    const bent = structuredClone(short);
    const last = bent.checkpoints[bent.checkpoints.length - 1]!;
    last.hash = last.hash.split('').reverse().join('') + '0';
    const got = await guard(bent);
    expect(got.pass).toBe(false);
    expect(got.faults.join(' ')).toMatch(/checkpoint/);
  });

  it('a file of another data set is refused by name, as a fault and not a throw', async () => {
    const bent = structuredClone(short);
    bent.dataHash = bent.dataHash.split('').reverse().join('');
    const got = await guard(bent);
    expect(got.pass).toBe(false);
    expect(got.faults.join(' ')).toMatch(/data set/i);
  });
});

describe('every stored ride is a player\'s ride', () => {
  it('the two folders hold rides', () => {
    expect(stored.some((f) => f.startsWith(`${REPLAY_DIR}/`))).toBe(true);
    expect(stored.some((f) => f.startsWith(`${JUDGED_DIR}/`))).toBe(true);
  });

  it.each(stored)('%s passes the guard, played whole', async (file) => {
    const got = await guard(read(file));
    expect(got.faults).toEqual([]);
    expect(got.pass).toBe(true);
    expect(got.steps).toBe(read(file).steps);
  });
});
