// The committed replays (replays/, the lead's ruling of Dec 2, 2026, 6:42 PM MT): only what a proof or a film
// needs, lower case with hyphens, one line each in replays/README.md saying the level, the rider, the seed,
// the data set hash and what it proves; none over 2 MB without the lead's word.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { ReplayFile } from '../../src/sim/contract/index';
import { RIDER_NAMES } from '../../bots/plan';
import { readReplayLines } from '../../bots/record';
import { data } from './files';
import { PACK_MS } from './limits';

const FOLDER = path.resolve(__dirname, '../../replays');
/** The lead's limit for a committed replay, in bytes: a rule of the repository, no number of the game. */
const LIMIT_BYTES = 2 * 1024 * 1024;

const names = fs.existsSync(FOLDER) ? fs.readdirSync(FOLDER).filter((n) => n.endsWith('.json')).sort() : [];
const readme = fs.existsSync(path.join(FOLDER, 'README.md')) ? fs.readFileSync(path.join(FOLDER, 'README.md'), 'utf8') : '';

describe('the committed replays', () => {
  it('holds nothing but replays and their README', () => {
    const others = fs.existsSync(FOLDER) ? fs.readdirSync(FOLDER).filter((n) => !n.endsWith('.json') && n !== 'README.md') : [];
    expect(others).toEqual([]);
  }, PACK_MS);

  it.each(names.map((n) => [n]))('%s: its name, its size and its one line of the README', (name) => {
    expect(name).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*\.json$/);
    const full = path.join(FOLDER, name);
    expect(fs.statSync(full).size).toBeLessThan(LIMIT_BYTES);
    const replay = JSON.parse(fs.readFileSync(full, 'utf8')) as ReplayFile;
    const lines = readme.split('\n').filter((l) => l.includes(`\`${name}\``));
    expect(lines.length, `lines of replays/README.md that name ${name}`).toBe(1);
    const line = lines[0]!;
    // The line says the level, the rider, the seed and the data set hash, each as the file itself holds it.
    expect(line).toContain(replay.start.level);
    expect(line).toContain(`seed ${replay.seed}`);
    expect(line).toContain(replay.dataHash);
    expect(RIDER_NAMES.some((rider) => line.includes(`rider ${rider}`))).toBe(true);
    expect(line).toContain(replay.end!.route);
    // A run started from the riders' command never has the model's way on unless the line says so.
    expect(line.includes("the model's way")).toBe(replay.start.modelWay === true);
  }, PACK_MS);

  // The lead's order of Dec 5, 2026, 2:24 AM MT: ONE stored ride "holds Pause, the Revive prompt, the rise and the
  // Defeat after it", "pausing once before its first hand". Read in the files alone: a `pause` before the first
  // card is picked, the checkpoint of the Revive prompt, the rise answered, and the run's end a death.
  it('one of them holds a Pause before its first hand, the Revive prompt, the rise and the Defeat after it', () => {
    const holders = names.filter((name) => {
      const replay = JSON.parse(fs.readFileSync(path.join(FOLDER, name), 'utf8')) as ReplayFile;
      const firstPick = replay.inputs.find((input) => input.type === 'pick');
      const pausedFirst = firstPick !== undefined && replay.inputs.some((input) => input.type === 'pause' && input.tick < firstPick.tick);
      const prompted = replay.checkpoints.some((c) => c.why === 'revivePrompt');
      const rise = replay.inputs.find((input) => input.type === 'prompt' && input.prompt === 'revive' && input.rise);
      // The Defeat after the rise: the run ends in a death at a later call than the rise's answer.
      return pausedFirst && prompted && rise !== undefined && replay.end?.route === 'death' && replay.steps > rise.tick;
    });
    expect(holders.length, 'stored rides that hold Pause, the Revive prompt, the rise and the Defeat after it').toBeGreaterThan(0);
  }, PACK_MS);

  // What a line asks of the player beside the rider's own play (bots/record.ts: the Revive bought, the pauses, the
  // stick let go after the rise), read in the file's own start and inputs.
  it.each(names.map((n) => [n]))('%s: what its line asks more is what the file holds', (name) => {
    const replay = JSON.parse(fs.readFileSync(path.join(FOLDER, name), 'utf8')) as ReplayFile;
    const asked = readReplayLines(readme).find((l) => l.file === name)!;
    // The Revive is the all-upgrades rider's by his start; another rider holds it only where the line says so.
    expect(replay.start.purchases.revive).toBe(asked.revive || asked.rider === 'all');
    const opened = replay.inputs.filter((input) => input.type === 'pause');
    const left = replay.inputs.filter((input) => input.type === 'resume');
    expect(opened.length).toBe(asked.pauses.length);
    expect(left.length).toBe(asked.pauses.length);
    asked.pauses.forEach((pause, i) => expect(left[i]!.tick - opened[i]!.tick).toBe(pause.forS * data.stepHz));
    const rises = replay.inputs.filter((input) => input.type === 'prompt' && input.prompt === 'revive' && input.rise);
    if (asked.rises !== null) expect(rises.length).toBe(asked.rises);
    // The Revive prompt read: the rise is answered that many seconds of calls after the prompt's own checkpoint.
    if (asked.promptS !== null) {
      const shown = replay.checkpoints.filter((c) => c.why === 'revivePrompt');
      expect(shown.length).toBe(rises.length);
      // The checkpoint is written in the call that opens the prompt, and the first call that finds it open is the next: the answer comes no sooner than the seconds asked after that checkpoint.
      rises.forEach((rise, i) => expect(rise.tick - shown[i]!.gateTick).toBeGreaterThanOrEqual(asked.promptS! * data.stepHz));
    }
    if (asked.letGo) {
      // From the rise on: one steer at rest, and no other.
      const after = replay.inputs.filter((input) => input.type === 'steer' && input.tick > rises[0]!.tick);
      expect(after.map((input) => (input.type === 'steer' ? [input.x, input.y] : null))).toEqual([[0, 0]]);
    }
    // "Before its first hand", where a line's words say so: the first Pause is opened before the first card is picked.
    if (asked.proves.includes('before its first hand')) {
      const firstPick = replay.inputs.find((input) => input.type === 'pick')!;
      expect(opened[0]!.tick).toBeLessThan(firstPick.tick);
    }
  }, PACK_MS);
});
