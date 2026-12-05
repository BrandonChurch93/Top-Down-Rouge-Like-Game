// THE AURA'S OWN COLOUR (the lead's mail of Dec 4, 2026, 10:32 PM MT, answer 3: "The War Banner cue colour:
// YES your pick: a colour word of the aura own in the data, warm bone, read by name, no strength under 1").
// The aura is the neutral family `aura` (the contract's R71; game-plan/ENEMIES-behaviours.md l.784, l.785,
// "broken neutral aura"; l.415 "A broken, warm bone outline"; ENEMIES-elites.md l.43 "Broken warm bone-gold
// circle"). Its pale inside is read from the data under a name of its own; the other families and the plain
// neutral cue keep the plan's off-white (GAME-PLAN-settings.md l.120, `neutral_cue_inner_rgb`).
// Until the data holds the name the aura wears the cue's off-white: a missing or misread word never throws
// (the lead's ruling: "a throw in a painter must never stop the picture").
// No colour of the game is typed here: the words below are a table of the test's own, and no colour of anybody.
import { describe, expect, it, vi } from 'vitest';
import { settingWord, settings } from '../../../src/data/index';
import { AURA_INNER_NAME, NEUTRAL, auraInnerOf } from '../../../src/world/marks/numbers';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

const cue = parseInt(settingWord('neutral_cue_inner_rgb').slice(1), 16);
const row = (value: unknown, kind = 'colour'): Record<string, unknown> => ({ [AURA_INNER_NAME]: { kind, parsed: true, raw: String(value), value } });

describe('the aura\'s own colour: a word of the data by its name, the cue\'s off-white until the data holds it', () => {
  it('a table that holds the name: the aura wears that word', () => {
    expect(auraInnerOf(row('#102030'))).toBe(0x102030);
    expect(auraInnerOf(row('#a0B0c0'))).toBe(0xa0b0c0);
  });

  it('a table without the name, or with a word that is no colour: the cue\'s off-white, and no throw', () => {
    for (const table of [{}, row('#12345'), row('warm bone'), row(0x102030), row(null), row('#102030', 'word'), { [AURA_INNER_NAME]: null }, { [AURA_INNER_NAME]: '#102030' }]) {
      expect(() => auraInnerOf(table), JSON.stringify(table)).not.toThrow();
      expect(auraInnerOf(table), JSON.stringify(table)).toBe(cue);
    }
  });

  it('the game\'s own table: the aura is the data\'s word where the data holds the name, else the cue\'s off-white', () => {
    const held = (settings as unknown as Record<string, { kind?: string; value?: unknown } | undefined>)[AURA_INNER_NAME];
    const want = held && held.kind === 'colour' && typeof held.value === 'string' ? parseInt(held.value.slice(1), 16) : cue;
    expect(NEUTRAL.aura).toBe(want);
    expect(NEUTRAL.inner, 'the other families\' off-white is unchanged').toBe(cue);
    // RED CONTROL: the reader does not answer the cue's off-white whatever it is handed.
    expect(auraInnerOf(row('#102030'))).not.toBe(cue);
  });
});
