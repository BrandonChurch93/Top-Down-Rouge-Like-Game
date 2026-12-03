// Every committed replay was made on the data set this tree holds (the lead's ruling of Dec 3, 2026, 12:27 AM
// MT: "a test in `npm test` that every committed replay's data set is the one of src/data/MANIFEST.json, so
// that M4 can never go red unseen again"). A replay made on another data set is refused by the rules and not
// played (src/sim/contract/replay.ts), so M4 of the gate is red on it; without this test only the gate saw it.
// When the data set moves, the replays are recorded again by their makers (replays/README.md).
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(import.meta.dirname, '..', '..');
const manifest = JSON.parse(readFileSync(join(ROOT, 'src/data/MANIFEST.json'), 'utf8')) as { dataSetHash: string };
const files = readdirSync(join(ROOT, 'replays')).filter((n) => n.endsWith('.json')).sort();

describe('the committed replays and the data set', () => {
  it('reads a data set hash from src/data/MANIFEST.json', () => {
    expect(typeof manifest.dataSetHash).toBe('string');
    expect(manifest.dataSetHash).not.toBe('');
  });

  it('finds every committed replay made on the data set of src/data/MANIFEST.json', () => {
    const other = files
      .map((name) => ({ name, dataHash: (JSON.parse(readFileSync(join(ROOT, 'replays', name), 'utf8')) as { dataHash?: unknown }).dataHash }))
      .filter((r) => r.dataHash !== manifest.dataSetHash)
      .map((r) => `replays/${r.name} was made on ${String(r.dataHash)}`);
    // The message names each replay to record again and the data set here.
    expect(other, `the data set here is ${manifest.dataSetHash}; record these again: ${other.join('; ')}`).toEqual([]);
  });
});
