// THE DEV TOOLS OF THE SHEETS NAME RIDES THAT ARE COMMITTED. A tool of src/world/sheets/dev that makes a proof
// from a stored ride names the ride by its path; a ride the landings removed leaves the tool's row dead, and the
// row is found only on the day the proof is asked for again (the fault of Dec 10, 2026: tells.mjs named
// replays/la1-1-none-seed-3.json, removed since, so the elite Boar Raider's sheet could not be made anew: the
// keeper's rows O363, O890 and O1199).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from '../../../pipeline/art/pack.mjs';

/** The time limit of every test of this file, a named number of its own (the rule of tests/world/sheets). */
const FILE_LIMIT_MS = 60_000;

const DEV = join(ROOT, 'src/world/sheets/dev');
/** A ride's path as a tool's CODE writes it: a quoted string under judged/ or replays/ (a comment's example is not code). */
const RIDE = /'((?:judged|replays)\/[A-Za-z0-9._-]+\.json)'/g;

/** Every ride each tool's code names: the tool's file, the ride, whether the file is there. */
export function ridesNamed(dir: string, root: string): { tool: string; ride: string; there: boolean }[] {
  const out: { tool: string; ride: string; there: boolean }[] = [];
  for (const tool of readdirSync(dir).filter((n) => /\.(mjs|ts|py)$/.test(n)).sort()) {
    const code = readFileSync(join(dir, tool), 'utf8').split('\n').filter((l) => !/^\s*(\/\/|#|\*)/.test(l)).join('\n');
    for (const m of code.matchAll(RIDE)) out.push({ tool, ride: m[1], there: existsSync(join(root, m[1])) });
  }
  return out;
}

describe('the dev tools of the sheets', () => {
  it('name in their code only rides that are committed files', () => {
    const named = ridesNamed(DEV, ROOT);
    // the check bites: the one-command tool of the tell sheets names rides
    expect(named.filter((n) => n.tool === 'tells.mjs').length).toBeGreaterThan(0);
    expect(named.filter((n) => !n.there).map((n) => `${n.tool}: ${n.ride}`)).toEqual([]);
  }, FILE_LIMIT_MS);
});
