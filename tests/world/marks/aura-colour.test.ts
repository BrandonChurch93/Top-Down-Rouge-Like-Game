// THE AURA'S OWN COLOUR (the lead's mail of Dec 4, 2026, 10:32 PM MT, answer 3: "The War Banner cue colour:
// YES your pick: a colour word of the aura own in the data, warm bone, read by name, no strength under 1").
// The aura is the neutral family `aura` (the contract's R71; game-plan/ENEMIES-behaviours.md l.784, l.785,
// "broken neutral aura"; l.415 "A broken, warm bone outline"; ENEMIES-elites.md l.43 "Broken warm bone-gold
// circle"). Its pale inside is read from the data under a name of its own; the other families and the plain
// neutral cue keep the plan's off-white (GAME-PLAN-settings.md l.120, `neutral_cue_inner_rgb`).
// The word is a PICK of the data's picks and no setting (the pipeline builder's mail of Dec 4, 2026, 10:44 PM
// MT: "it is no setting and never will be ... a word no line of the plan gives stays out of settings.json"),
// laid on agent/data-views 7de59484 (DV49) as `views.picks`, `neutral_aura_inner_rgb`.
// Until the data holds the name the aura wears the cue's off-white: a missing or misread word never throws
// (the lead's ruling: "a throw in a painter must never stop the picture").
// No colour of the game is typed here: the words below are a table of the test's own, and no colour of anybody.
import { describe, expect, it, vi } from 'vitest';
import { settingWord, views } from '../../../src/data/index';
import { AURA_HOWL_INNER_NAME, AURA_INNER_NAME, AURA_TOLL_INNER_NAME, NEUTRAL, auraInnerOf } from '../../../src/world/marks/numbers';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

const cue = parseInt(settingWord('neutral_cue_inner_rgb').slice(1), 16);
// A row of the picks as src/data/views.ts holds one (PickValue: its value and where it comes from).
const row = (value: unknown): Record<string, unknown> => ({ [AURA_INNER_NAME]: { value, source: 'the test\'s own' } });

describe('the aura\'s own colour: a word of the data\'s picks by its name, the cue\'s off-white until the picks hold it', () => {
  it('picks that hold the name: the aura wears that word', () => {
    expect(auraInnerOf(row('#102030'))).toBe(0x102030);
    expect(auraInnerOf(row('#a0B0c0'))).toBe(0xa0b0c0);
  });

  it('picks without the name, or with a word that is no colour: the cue\'s off-white, and no throw', () => {
    for (const table of [{}, row('#12345'), row('warm bone'), row(0x102030), row(null), row(undefined), { [AURA_INNER_NAME]: null }, { [AURA_INNER_NAME]: '#102030' }]) {
      expect(() => auraInnerOf(table), JSON.stringify(table)).not.toThrow();
      expect(auraInnerOf(table), JSON.stringify(table)).toBe(cue);
    }
  });

  it('the game\'s own picks: the aura is their word where they hold the name, else the cue\'s off-white', () => {
    const held = (views.picks.values as Record<string, { value?: unknown } | undefined>)[AURA_INNER_NAME];
    expect(views.picks.order.includes(AURA_INNER_NAME)).toBe(held !== undefined);
    const want = held && typeof held.value === 'string' ? parseInt(held.value.slice(1), 16) : cue;
    expect(NEUTRAL.aura).toBe(want);
    expect(NEUTRAL.inner, 'the other families\' off-white is unchanged').toBe(cue);
    // RED CONTROL: the reader does not answer the cue's off-white whatever it is handed.
    expect(auraInnerOf(row('#102030'))).not.toBe(cue);
  });

  // MARKS 204 (numbers.ts, PICK 86 (a)): the howl's and the toll's pale insides are words of their own in the
  // data's picks. Until the data lays one, that aura wears the plain aura's own; where the plain aura has no
  // word either, the cue's off-white. A word that is no colour is read as no word.
  it('the howl\'s and the toll\'s: their own word, else the plain aura\'s, else the cue\'s off-white', () => {
    for (const name of [AURA_HOWL_INNER_NAME, AURA_TOLL_INNER_NAME]) {
      const own = { [name]: { value: '#0a1B2c', source: 'the test\'s own' } };
      expect(auraInnerOf(own, name), name).toBe(0x0a1b2c);
      expect(auraInnerOf({ ...own, ...row('#102030') }, name), name).toBe(0x0a1b2c);
      expect(auraInnerOf(row('#102030'), name), `${name}: the plain aura's`).toBe(0x102030);
      expect(auraInnerOf({}, name), `${name}: the cue's`).toBe(cue);
      for (const bad of ['', '102030', '#12345', 7, null, undefined]) {
        const table = { [name]: { value: bad }, ...row('#102030') };
        expect(() => auraInnerOf(table, name), JSON.stringify(table)).not.toThrow();
        expect(auraInnerOf(table, name), JSON.stringify(table)).toBe(0x102030);
      }
      // the plain aura's own word is not moved by the other two
      expect(auraInnerOf({ ...own, ...row('#102030') })).toBe(0x102030);
      expect(auraInnerOf(own)).toBe(cue);
    }
    // the game's own picks: each is its word where the picks hold the name, else the plain aura's
    const values = views.picks.values as Record<string, { value?: unknown } | undefined>;
    for (const [name, got] of [[AURA_HOWL_INNER_NAME, NEUTRAL.auraHowl], [AURA_TOLL_INNER_NAME, NEUTRAL.auraToll]] as const) {
      const held = values[name];
      expect(got, name).toBe(held && typeof held.value === 'string' ? parseInt(held.value.slice(1), 16) : NEUTRAL.aura);
    }
  });
});
