// THE NUMBERS OF A CUE'S ROW ARE READ BY THE DATA'S NAME, NOT BY A PATTERN TYPED IN THE ROLES' FILES
// (the keeper's rows O2536, O2537, O2538 and O2579; the lead's word of Dec 9, 2026, 11:04 PM MT, pb13: "a
// name in the data for each number the code reads off a cards raw words ... the two places that fall back to
// a typed 0 first"; "The move of each place onto its name is its owners half").
//
// The data's half stands on main since the third round: views.cueNumbers, `cueNumber` and `cueNumberHas`
// (src/data/views.ts; held against the plan's own words by tests/data/seam-names.test.ts). This file holds
// the roles' half, the three places of src/sim/boss that read a cue's row:
//   1. `entryKeyOf(cue)` of role.ts: the data's entry key of every cue of the plan's sound list that the data
//      names one for, and none of every other cue. THE DATA BUILDER'S FINDING of Dec 10, 2026, 1:32 AM MT, on
//      the two patterns it read by: it read none of two rows that write the key as "Entry pose" and a figure,
//      and it read a key out of a row that says UNKNOWN, where the data names none. No place of the code asks
//      those three cues (his measure), so no player met it;
//   2. `entryKeyBegins` of role.ts: a role that asks the entry key of a cue whose row names none is stopped
//      aloud, not answered "never";
//   3. `momentCount(moment, name)` of role.ts, as runner.ts asks it for the seconds of the bar's end: the
//      number the data names by `name` for the cue the data keys to that moment; a moment no such cue is
//      keyed to is stopped aloud, not answered with a nought;
//   4. the Sky-Lord's two key poses of Lost in the Dust (skylord-la7.ts) and every other reading: no file of
//      the folder reads the words of when a cue plays, and role.ts reads no cue's name.
// No cue's id, no key and no number of the game is typed here: a cue and its number are found by the data's
// own view, a moment by the rows of the data's triggers.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { SOUND_KEY_ANY, SOUND_KEY_JOIN, cueNumber, cueNumberHas, soundCues, soundTriggers, views } from '../../../src/data/index';
import type { CueNumberCue, CueNumberName } from '../../../src/data/index';
import { entryKeyBegins, entryKeyOf, momentCount } from '../../../src/sim/boss/role';
import type { Ctx } from '../../../src/sim/contract/index';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads carried files names its own time limit.
const READS_CARRIED_FILES_MS = 60_000;
vi.setConfig({ testTimeout: READS_CARRIED_FILES_MS });

const root = new URL('../../../', import.meta.url);
const folder = new URL('src/sim/boss/', root);

/** The cues of the view, and whether one names a number. */
const named = views.cueNumbers.order as readonly string[];
const has = (cue: string, name: CueNumberName): boolean => named.includes(cue) && cueNumberHas(cue as CueNumberCue, name);
/** The name of the entry key: the one name of the view that the most cues hold. */
const held = (n: CueNumberName): number => views.cueNumbers.order.filter((c) => cueNumberHas(c, n)).length;
const ENTRY = [...views.cueNumbers.names].sort((a, b) => held(b) - held(a))[0]!;

/** The cue of the view whose number is read from its NAME, with its key: the seconds of the bar's end. */
function fromName(): { cue: CueNumberCue; key: CueNumberName } {
  const prov = JSON.parse(readFileSync(new URL('src/data/provenance/views.json', root), 'utf8')) as { cueNumbers: { cues: Record<string, { names: Record<string, { field: string }> }> } };
  const all = Object.entries(prov.cueNumbers.cues).flatMap(([cue, c]) => Object.entries(c.names).filter(([, n]) => n.field === 'name').map(([key]) => ({ cue: cue as CueNumberCue, key: key as CueNumberName })));
  expect(all, 'one cue of the view is read from its name').toHaveLength(1);
  return all[0]!;
}

/** The moment of every body the data keys a cue to. */
function momentOf(cue: string): string {
  const any = SOUND_KEY_ANY + SOUND_KEY_JOIN;
  const lines = (soundTriggers.cues as Record<string, { trigger: string; key: string }[]>)[cue] ?? [];
  const moments = lines.filter((l) => l.trigger === 'bossBeat' && l.key.startsWith(any)).map((l) => l.key.slice(any.length));
  expect(moments, `the moment of ${cue}`).toHaveLength(1);
  return moments[0]!;
}

describe('the numbers of a cue\'s row, read by the data\'s name', () => {
  it('one name of the view is the entry key\'s', () => {
    expect(views.cueNumbers.names.filter((n) => held(n) === held(ENTRY))).toEqual([ENTRY]);
    expect(held(ENTRY)).toBeGreaterThan(0);
  });

  it('entryKeyOf: the data\'s entry key of every cue the data names one for, none of every other cue of the sound list', () => {
    const wrong: string[] = [];
    let withKey = 0;
    for (const cue of Object.keys(soundCues)) {
      const want = has(cue, ENTRY) ? cueNumber(cue as CueNumberCue, ENTRY) : 0;
      if (want !== 0) withKey += 1;
      if (entryKeyOf(cue) !== want) wrong.push(`${cue}: read ${entryKeyOf(cue)}, the data ${want === 0 ? 'names none' : want}`);
    }
    expect(withKey).toBe(held(ENTRY));
    expect(wrong).toEqual([]);
  });

  it('entryKeyBegins: a cue whose row names no entry key is stopped aloud; one that names it begins on the tick of its key and on no other', () => {
    const without = views.cueNumbers.order.find((c) => !cueNumberHas(c, ENTRY));
    expect(without, 'a cue of the view with no entry key').toBeDefined();
    // The role's word of the fight, as far as this reading asks it: the ticks of a time and one number by name.
    const TICKS_A_SECOND = 100;
    const asked: string[] = [];
    const ctx = { ticks: (s: number) => Math.round(s * TICKS_A_SECOND), data: { number: (name: string) => { asked.push(name); return 1; } } } as unknown as Ctx;
    expect(() => entryKeyBegins(ctx, without!, 0, 0)).toThrow();
    const withKey = views.cueNumbers.order.find((c) => cueNumberHas(c, ENTRY))!;
    const key = cueNumber(withKey, ENTRY);
    const from = TICKS_A_SECOND;
    const begins: number[] = [];
    for (let tick = 0; tick <= from + (key + 1) * TICKS_A_SECOND; tick += 1) if (entryKeyBegins(ctx, withKey, tick, from)) begins.push(tick);
    expect(begins).toEqual([from + (key - 1) * TICKS_A_SECOND]);
    expect(new Set(asked)).toEqual(new Set(['boss_entry_key_s']));
  });

  it('momentCount: the number the data names for the cue of the moment; a moment with no such cue is stopped aloud', () => {
    const { cue, key } = fromName();
    const moment = momentOf(cue);
    expect(momentCount(moment, key)).toBe(cueNumber(cue, key));
    expect(momentCount(moment, key)).toBeGreaterThan(0);
    expect(() => momentCount(`${moment} of no cue`, key)).toThrow();
    // a name the cue of the moment does not hold is stopped aloud too
    const other = views.cueNumbers.names.find((n) => !cueNumberHas(cue, n));
    expect(other, 'a name the cue does not hold').toBeDefined();
    expect(() => momentCount(moment, other!)).toThrow();
  });

  it('no file of the folder reads the words of when a cue plays, and role.ts reads no cue\'s name', () => {
    const files = (readdirSync(folder, { recursive: true }) as string[]).filter((f) => f.endsWith('.ts')).sort();
    expect(files.length).toBeGreaterThan(0);
    const reads = files.filter((f) => /\[['"]plays_when['"]\]|\.plays_when\b/.test(readFileSync(new URL(f, folder), 'utf8')));
    expect(reads).toEqual([]);
    expect(/\[['"]name['"]\]/.test(readFileSync(new URL('role.ts', folder), 'utf8'))).toBe(false);
  });
});
