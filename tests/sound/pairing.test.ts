// The pairing of src/sound/pairing.ts is the data's view (src/data/sound-triggers.json, DV15) with the cues that
// are ahead of it laid over: src/sound/pairing-ahead.json. That file is made, never mended by hand: this test
// makes the pairing again from the cues of src/data/sound.json, the plan's map (game-plan/sound/coverage.tsv)
// and the ids of the catalogue, and holds the file to what the view does not hold yet.
// To write the file: SOUND_PAIRING_WRITE=1 npx vitest run tests/sound/pairing.test.ts
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SOUND_KEY_ANY, SOUND_KEY_JOIN, soundCues, soundTriggers } from '../../src/data/index';
import { ANY, KEY_JOIN, TRIGGERS } from '../../src/sound/triggers';
import { AHEAD_FILE, ROOT, aheadOf, makePairing, textOf } from './gen/pairing-gen';

const made = makePairing();
const ahead = aheadOf(made, soundTriggers.cues);
const file = join(ROOT, AHEAD_FILE);

describe('the pairing of every sound cue with what fires it', () => {
  it('the cues ahead of the data\'s view are the file the maker makes', () => {
    const text = textOf(ahead);
    if (process.env['SOUND_PAIRING_WRITE']) writeFileSync(file, text);
    expect(readFileSync(file, 'utf8')).toBe(text);
  });

  it('is the data\'s view with the cues ahead laid over, line for line', async () => {
    // Loaded here, after the file is written: src/sound/pairing.ts reads it.
    const { CUES_AHEAD, CUE_IDS, pairing } = await import('../../src/sound/pairing');
    expect(CUE_IDS).toEqual(Object.keys(soundTriggers.cues));
    expect(CUES_AHEAD).toEqual(Object.keys(ahead));
    for (const cue of CUE_IDS) {
      const lines = pairing[cue]!.map((pair) => ({ trigger: pair.trigger, key: pair.key }));
      expect(lines, cue).toEqual(made.pairing[cue]);
      if (!CUES_AHEAD.includes(cue)) expect(lines, cue).toEqual(soundTriggers.cues[cue as keyof typeof soundTriggers.cues].map((line) => ({ trigger: line.trigger, key: line.key })));
    }
    const names = new Set(soundTriggers.triggers.map((trigger) => trigger.name as string));
    const mine = Object.keys(TRIGGERS);
    console.log(`SOUND pairing: ${CUE_IDS.length} cues by the data's view; ${CUES_AHEAD.length} ahead of it; `
      + `triggers of the sound the view does not name: ${mine.filter((name) => !names.has(name)).join(', ') || 'none'}; `
      + `triggers of the view the sound does not name: ${[...names].filter((name) => !mine.includes(name)).join(', ') || 'none'}`);
  });

  it('joins a key and says "any" as the data\'s view does', () => {
    expect(ANY).toBe(SOUND_KEY_ANY);
    expect(KEY_JOIN).toBe(SOUND_KEY_JOIN);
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
