// src/sound/pairing.json is made, never mended by hand: this test makes it again from the cues of
// src/data/sound.json, the plan's map (game-plan/sound/coverage.tsv) and the ids of the catalogue, and holds
// the file to it. To write the file: SOUND_PAIRING_WRITE=1 npx vitest run tests/sound/pairing.test.ts
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { soundCues } from '../../src/data/index';
import { TRIGGERS } from '../../src/sound/triggers';
import { PAIRING_FILE, ROOT, makePairing, textOf } from './gen/pairing-gen';

const made = makePairing();
const file = join(ROOT, PAIRING_FILE);

describe('the pairing of every sound cue with what fires it', () => {
  it('is the file the maker makes', () => {
    const text = textOf(made);
    if (process.env['SOUND_PAIRING_WRITE']) writeFileSync(file, text);
    expect(readFileSync(file, 'utf8')).toBe(text);
  });

  it('pairs every cue of the data, and no cue the data does not hold', () => {
    expect(Object.keys(made.pairing)).toEqual(Object.keys(soundCues));
    for (const pairs of Object.values(made.pairing)) expect(pairs.length).toBeGreaterThan(0);
  });

  it('names only triggers of the list', () => {
    for (const pairs of Object.values(made.pairing)) for (const p of pairs) expect(Object.keys(TRIGGERS)).toContain(p.trigger);
  });

  it('finds an id of the catalogue for every member the plan\'s map names', () => {
    expect(made.unresolved).toEqual([]);
  });
});
