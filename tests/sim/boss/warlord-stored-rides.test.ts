// BUILD-33 point 7: "a standard lost while it stood is neither toppled nor filled ... the role's remaking is
// a net now, and a net must not catch in silence: each catch is counted where a test can read it, and a test
// holds the count at nothing over the stored rides, so that the next module that takes a part off behind the
// role's back is seen."
//
// The count is WarlordOwn.standardCaught (src/sim/boss/warlord.ts). The stored rides are the committed ones:
// replays/ and judged/, each the whole file of one rider's run. Each is played here from its file on the
// real loop with every real module, and the fight's bag is read after every step.
//
// PICK (BUILD-33 point 7 says "over the stored rides" and names no cost): a ride whose level holds no fight
// of the Warlord's is not played to its end here. No Warlord's bag can stand in it (the level's fights are
// the data's), and a play of every ride would cost the whole `npm test` minutes for a count that cannot
// move. The shortest of them is played all the same, so that the player below is measured on a real file.
// The rides of the Warchief's own levels, which no committed file holds today, are held at nothing in
// tests/sim/boss/warlord-ride.test.ts (two in `npm test`, eight with WARCHIEF_RIDES=1).
//
// PICK (BUILD-33 point 7 says "over the stored rides" and is silent on a stored ride made on another data
// set): such a ride is played here all the same, by its start, its seed and its inputs on this tree's data.
// The loop refuses it as a replay (src/sim/loop/replay.ts, ReplayDataSetError), rightly: it is no proof of
// the ride that was recorded. The net asks less, only that a rider's hands went through every real module
// and nothing took the part off. A tree that carries a data rev holds such rides until the lead makes them
// anew on the landed tree; the first writing of this test asked that every stored ride be of this tree's
// data set, which no such tree can give. A file of another format is refused here as before.
// No number of the game is typed here.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { skylord } from '../../../src/sim/boss/skylord';
import { WARLORD_KEY, warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import { strikeTheStandard } from '../../../src/sim/boss/warlord-la1';
import { ReplayDataSetError } from '../../../src/sim/contract/index';
import type { BossFight, InputEvent, ReplayFile } from '../../../src/sim/contract/index';
import { buildModules, createSim, refuseReplay } from '../../../src/sim/index';
import { data } from '../integration/bed';
import { roleFixture, tick, untilPhase } from './role-helpers';

const ROOT = path.resolve(__dirname, '../../..');
const FOLDERS = ['replays', 'judged'];
/**
 * The time limits, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of the
 * test's own, at least 240,000 for a test that rides the real loop, at least 60,000 for one that reads a
 * carried file).
 * The two that play a stored ride ride the real loop; the two that read the stored rides' list read carried files.
 */
const READ_LIST_MS = 60_000;
const READ_NAMES_MS = 60_000;
const SHORTEST_RIDE_MS = 300_000;
const WARLORDS_RIDE_MS = 900_000;

interface Stored {
  name: string;
  file: ReplayFile;
  /** True when the level's fights, as the data has them, hold one of the Warlord's. */
  warlords: boolean;
}

const stored: Stored[] = FOLDERS.flatMap((folder) => {
  const full = path.join(ROOT, folder);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full).filter((n) => n.endsWith('.json')).sort().map((n) => {
    const file = JSON.parse(fs.readFileSync(path.join(full, n), 'utf8')) as ReplayFile;
    return { name: `${folder}/${n}`, file, warlords: data.level(file.start.level).fights.some((f) => f.row.role === 'Warlord') };
  });
});

/** The catches a fight's bag holds: nothing for no fight and for a fight of another role. */
function caughtOf(fight: BossFight | null): number {
  if (fight === null || fight.own[WARLORD_KEY] === undefined) return 0;
  return warlordOwn(fight).standardCaught;
}

interface Played {
  steps: number;
  /** The steps after which a Warlord's bag stood in the fight. */
  warlordSteps: number;
  /** The most catches any step's bag held. */
  caught: number;
}

/**
 * Whether a file is a ride of this tree's data set. A file of another data set says false; any other
 * refusal of the loop's (another format) is thrown on.
 */
function ofThisDataSet(file: ReplayFile): boolean {
  try {
    refuseReplay(file, data);
    return true;
  } catch (e) {
    if (e instanceof ReplayDataSetError) return false;
    throw e;
  }
}

/**
 * A stored ride played from its file, step by step, as playReplay plays it (src/sim/loop/replay.ts), but
 * for the one refusal of another data set (the pick above).
 */
function play(file: ReplayFile): Played {
  ofThisDataSet(file);
  const byTick = new Map<number, InputEvent[]>();
  for (const input of file.inputs) {
    const list = byTick.get(input.tick);
    if (list) list.push(input);
    else byTick.set(input.tick, [input]);
  }
  const sim = createSim(file.start, file.seed, file.capRow, buildModules(), { data, buildCommit: file.buildCommit });
  const out: Played = { steps: 0, warlordSteps: 0, caught: 0 };
  while (out.steps < file.steps) {
    sim.step(byTick.get(out.steps) ?? []);
    out.steps += 1;
    const fight = sim.state.boss;
    if (fight !== null && fight.own[WARLORD_KEY] !== undefined) out.warlordSteps += 1;
    out.caught = Math.max(out.caught, caughtOf(fight));
  }
  return out;
}

describe('the Warlord\'s net over the stored rides (BUILD-33 point 7)', () => {
  it('the reader reads the role\'s count: one after a catch, nothing with no fight and in a fight of another role', () => {
    const f = roleFixture((frame) => warlord(frame, [strikeTheStandard()]), 'Warlord', false);
    untilPhase(f, 'tell', 'call');
    expect(caughtOf(f.fight)).toBe(0);
    const part = f.state.enemies.find((e) => e.id === warlordOwn(f.fight).standard)!;
    // As enemies.kill leaves a body: gone, round the frame's hand for a part.
    part.gone = true;
    part.targetable = false;
    tick(f);
    expect(caughtOf(f.fight)).toBe(1);
    expect(caughtOf(null)).toBe(0);
    const other = roleFixture(skylord, 'Skylord', false);
    tick(other);
    expect(other.fight.own[WARLORD_KEY]).toBeUndefined();
    expect(caughtOf(other.fight)).toBe(0);
  });

  it('there are stored rides, and each says by the data whether its level holds a fight of the Warlord\'s', () => {
    expect(stored.length).toBeGreaterThan(0);
    // Each is of this tree's data set or of another, and nothing else is wrong with it: a file of another
    // format throws here.
    const here = stored.map((s) => ofThisDataSet(s.file));
    const lines = stored.map((s, i) => `${s.name}: ${s.file.start.level}, ${s.file.steps} steps, ${here[i] ? 'of this data set' : 'MADE ON ANOTHER DATA SET'}, ${s.warlords ? 'a Warlord\'s fight in the level: played to its end' : 'no fight of the Warlord\'s in the level'}`);
    console.log(`STORED RIDES ${stored.length}, of them ${here.filter((h) => !h).length} made on another data set, ${stored.filter((s) => s.warlords).length} on a level with a Warlord's fight\n${lines.join('\n')}`);
  }, READ_LIST_MS);

  it('a stored ride given another data set\'s name is known as one, and one of another format is refused', () => {
    const one = stored[0]!.file;
    expect(ofThisDataSet({ ...one, dataHash: data.hash })).toBe(true);
    expect(ofThisDataSet({ ...one, dataHash: `${data.hash}-another` })).toBe(false);
    expect(() => ofThisDataSet({ ...one, dataHash: data.hash, format: Number.NaN })).toThrow();
    expect(() => play({ ...one, format: Number.NaN })).toThrow();
  }, READ_NAMES_MS);

  it('the shortest stored ride, played from its file to its last step: the net caught nothing', () => {
    const shortest = [...stored].sort((a, b) => a.file.steps - b.file.steps)[0]!;
    const played = play(shortest.file);
    console.log(`STORED RIDE ${shortest.name} (${ofThisDataSet(shortest.file) ? 'of this data set' : 'MADE ON ANOTHER DATA SET, its hands played on this one'}): ${played.steps} steps played, ${played.warlordSteps} of them in a Warlord's fight, the standard's body made again ${played.caught} times`);
    expect(played.steps).toBe(shortest.file.steps);
    // A level without a Warlord's fight holds no Warlord's bag on any step: the pick above stands on this.
    if (!shortest.warlords) expect(played.warlordSteps).toBe(0);
    expect(played.caught).toBe(0);
  }, SHORTEST_RIDE_MS);

  const withWarlord = stored.filter((s) => s.warlords);
  for (const s of withWarlord) {
    it(`${s.name}: played from its file to its last step, the net caught nothing`, () => {
      const played = play(s.file);
      console.log(`STORED RIDE ${s.name} (${ofThisDataSet(s.file) ? 'of this data set' : 'MADE ON ANOTHER DATA SET, its hands played on this one'}): ${played.steps} steps played, ${played.warlordSteps} of them in a Warlord's fight, the standard's body made again ${played.caught} times`);
      expect(played.steps).toBe(s.file.steps);
      expect(played.caught).toBe(0);
    }, WARLORDS_RIDE_MS);
  }
});
