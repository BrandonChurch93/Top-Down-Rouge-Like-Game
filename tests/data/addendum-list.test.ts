// How the shared reader of an addendum's list (tests/data/addendum-list.ts) takes a line that a NEWER addendum set
// anew (the lead's ruling of Dec 4, 2026: an older addendum is never edited; a number of an addendum changes by a
// newer addendum that names the older one's setting, and the data takes the newest; his order of Dec 6, 2026,
// 11:42 AM MT, before addendum 044 sets two lines of 037 anew). Made-up files, names and lines: none is the game's.
import { describe, expect, it } from 'vitest';
import { READS_CARRIED_FILES_MS, standsAt } from './addendum-list';
import type { Anew, At } from './addendum-list';

const OLD = 'made/007-first.md', NEWER = 'made/009-second.md', NEWEST = 'made/012-third.md', WHERE = 'made/where.tsv';
const at = (file: string, line: number): At => ({ file, line, source: 'addendum', heading: '## The settings', where: { file: WHERE, line: 2 } });
const line = { name: 'made_wait_s', written: '1.5 s', line: 5 };

describe('where the data must hold a line of an addendum\'s list', () => {
  it('holds a line no newer addendum touched at the line itself', () => {
    expect(standsAt(line, OLD, at(OLD, 5), [])).toEqual({ anew: false });
  }, READS_CARRIED_FILES_MS);

  it('holds a line a newer addendum set anew at the newer line the manifest lists for it', () => {
    const anew: Anew[] = [{ name: 'made_wait_s', file: OLD, line: 5, by: { file: NEWER, line: 7 } }];
    expect(standsAt(line, OLD, at(NEWER, 7), anew)).toEqual({ anew: true });
  }, READS_CARRIED_FILES_MS);

  it('follows a line set anew twice to the last line that set it', () => {
    const anew: Anew[] = [
      { name: 'made_wait_s', file: OLD, line: 5, by: { file: NEWER, line: 7 } },
      { name: 'made_wait_s', file: NEWER, line: 7, by: { file: NEWEST, line: 3 } },
    ];
    expect(standsAt(line, OLD, at(NEWEST, 3), anew)).toEqual({ anew: true });
    // the data still at the middle line is a fault, by name
    expect(standsAt(line, OLD, at(NEWER, 7), anew)).toEqual({ fault: expect.stringContaining('made_wait_s') });
  }, READS_CARRIED_FILES_MS);

  it('names the fault where the data holds the line under another file and the manifest does not list it as set anew', () => {
    const none = standsAt(line, OLD, at(NEWER, 7), []);
    expect(none).toEqual({ fault: expect.stringContaining(`${OLD} line 5`) });
    // listed for another line of the file, or to another line than the data's: a fault too
    expect(standsAt(line, OLD, at(NEWER, 7), [{ name: 'made_wait_s', file: OLD, line: 6, by: { file: NEWER, line: 7 } }])).toEqual({ fault: expect.any(String) });
    expect(standsAt(line, OLD, at(NEWER, 7), [{ name: 'made_wait_s', file: OLD, line: 5, by: { file: NEWER, line: 8 } }])).toEqual({ fault: expect.any(String) });
  }, READS_CARRIED_FILES_MS);

  it('names the fault where the data holds the setting on another line of the same file, or not at all', () => {
    expect(standsAt(line, OLD, at(OLD, 6), [])).toEqual({ fault: expect.stringContaining('made_wait_s') });
    expect(standsAt(line, OLD, undefined, [])).toEqual({ fault: expect.stringContaining('made_wait_s') });
  }, READS_CARRIED_FILES_MS);
});
