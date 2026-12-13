// THE STILLS AND THE FILMS THAT HANG ON `assets-src/mount-destrier/wing-sweep-ride.mjs` SAY THAT THEIR RIDE IS NO
// PLAYER'S (tests/sim/cards/outside-rides.list.ts, its head: `a figure or a still that hangs on a file of this list
// is HAND-SET, and says so in its first words ... The facts line beside each still (playersRide: false) is each
// owner's own, in the round it next touches its file`; the lead, Dec 7, 2026, 9:17 AM MT: `YOUR NEXT ROW YES (the
// facts line playersRide false and HAND-SET in the first words of the stills and films that hang on
// wing-sweep-ride.mjs), ONE sha`). The picks: assets-src/mount-destrier/hand-set.json. The records are amended and
// the sheets' titles laid anew by assets-src/mount-destrier/hand-set.py; no still of a sheet is made anew.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const DIR = 'assets-src/mount-destrier';
const read = (name: string): string => readFileSync(join(DIR, name), 'utf8');
const json = (name: string): any => (existsSync(join(DIR, name)) ? JSON.parse(read(name)) : {});
const marks = json('hand-set.json');
const picks = json('wing-sweep-sheet.json').ride;
/** The thing of a record at a path of keys (none: the record itself). */
const at = (record: any, keys: string[]): any => keys.reduce((thing, key) => thing?.[key], record);
const records: { file: string; says: string[][]; sheets: string[][] }[] = marks.records ?? [];

describe('what hangs on the ride of wing-sweep-ride.mjs says that the ride is no player\'s', () => {
  it('has its picks: the first words, the ride\'s maker, the readers and the records', () => {
    expect(marks.words).toMatch(/^HAND-SET/);
    expect(marks.maker).toBe('wing-sweep-ride.mjs');
    expect(records.length).toBeGreaterThan(0);
  });

  it('the ride\'s maker writes the facts line (playersRide false) and what the ride was handed', () => {
    // held to the ONE written line that makes the facts the script writes (a note in its head that says the same holds nothing)
    const facts = read('wing-sweep-ride.mjs').split('\n').find((line) => line.trimStart().startsWith('const facts = {')) ?? 'no line that makes the facts';
    expect(facts).toMatch(/playersRide: false/);
    expect(facts).toMatch(/handed: \{/);
  });

  it('names every script of the folder that reads the ride\'s facts: a new one is red until it is listed', () => {
    const readers = readdirSync(DIR).filter((name) => /\.(mjs|py|sh)$/.test(name) && name !== marks.maker && name !== 'hand-set.py' && read(name).includes('ride-facts.json'));
    expect(readers.sort()).toEqual([...(marks.readers ?? [])].sort());
  });

  it('each record says playersRide false, the first words in the first words of its note, and what the ride was handed, by the ride\'s own picks', () => {
    for (const record of records) for (const keys of record.says) {
      const thing = at(json(record.file), keys);
      const where = `${record.file} ${keys.join('.')}`;
      expect(thing?.playersRide, where).toBe(false);
      expect(String(thing?.note ?? thing?.handSet?.note).startsWith(marks.words), where).toBe(true);
      expect(thing?.handed?.startOf, where).toBe(picks.from);
      expect(thing?.handed?.starter, where).toBe(picks.starter);
      expect(thing?.handed?.seed, where).toBe(picks.seed);
    }
  });

  it('each sheet stands under the name and with the bytes its record gives; its record says its title was laid anew with the first words first and its stills left as they were (the record\'s word by hand-set.py\'s own measure: no still is read here)', () => {
    for (const record of records) for (const keys of record.sheets) {
      const sheet = at(json(record.file), keys);
      const where = `${record.file} ${keys.join('.')}`;
      expect(existsSync(join(DIR, String(sheet?.file))), where).toBe(true);
      expect(statSync(join(DIR, String(sheet?.file))).size, where).toBe(sheet.bytes);
      expect(String(sheet?.handSet?.title).startsWith(marks.words), where).toBe(true);
      expect(sheet.handSet.underTheBandPixelsThatDiffer, where).toBe(0);
      expect(sheet.handSet.blocksUnderTheBandHeldTheSame, where).toBeGreaterThan(0);
      expect(sheet.handSet.underTheTitleMostLevelsOff, where).toBeLessThanOrEqual(marks.mostLevelsOff);
      expect(sheet.handSet.inTheTitlePixelsThatDiffer, where).toBeGreaterThan(marks.leastPixels);
    }
  });
});
