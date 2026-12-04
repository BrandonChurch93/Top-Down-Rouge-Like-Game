// The committed replays (replays/, the lead's ruling of Dec 2, 2026, 6:42 PM MT): only what a proof or a film
// needs, lower case with hyphens, one line each in replays/README.md saying the level, the rider, the seed,
// the data set hash and what it proves; none over 2 MB without the lead's word.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { ReplayFile } from '../../src/sim/contract/index';
import { RIDER_NAMES } from '../../bots/plan';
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
});
