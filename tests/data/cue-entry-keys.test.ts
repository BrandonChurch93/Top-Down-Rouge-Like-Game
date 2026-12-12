// Rows O3296, O3332 and O3351: the entry key of six sounds of Land 7, two of Land 1 and eight of Lands 3, 5, 6 and 8 whose own row of the plan's sound list names none. The plan writes
// the key of each in the table of the shared entry sound (SOUND.md, the row of B001; its lines stand one a
// card in game-plan/sound/coverage.tsv: "<card> with <sound> at entry key <n> (line <l>)"). The view of the
// cues' numbers holds each under the cue's own id, read from those words, so the code reads it by name.
// Every expected value is read from the plan's file and the made data; none is typed here.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cueNumber, cueNumberHas, soundCues, views } from '../../src/data/index';
import type { CueNumberCue, SoundCueId } from '../../src/data/index';

import viewsProvenance from '../../src/data/provenance/views.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data
// and one file of the plan from the disk.
const READS_MADE_DATA_MS = 60_000;

const MAP = 'game-plan/sound/coverage.tsv';
// The six of Land 7, by the core math builder's reading of Dec 11, 2026, 11:44 PM MT: ids of the plan's sound list.
// And two of Land 1's giants, by the bosses' builder's reading of Dec 12, 2026, 3:38 AM MT (the keeper's row
// O3332): the Giant Boar Raider's cleaver on the shield and the Giant Gargoyle Hound's landing.
// And eight more, by the bosses' builder's readings of Dec 12, 2026, 6:14 and 6:21 AM MT (the keeper's row O3351;
// the lead's bb97 (c) and bb98): the Gold-Seam Titan's grinding step, and seven sounds of six giants and a boss of
// Lands 3, 5, 6 and 8 whose own row names a tell or a strike.
const BY_THE_MAP = [
  'B292', 'B293', 'B322', 'B345', 'B346', 'B430', 'B065', 'B071',
  'B563', 'B122', 'B246', 'B275', 'B353', 'B414', 'B417', 'B420',
] as CueNumberCue[];

const mapLines = readFileSync(MAP, 'utf8').split('\n');
/** The sound a cue's name ends on ("<card> (<land>): <sound>", one word or several), or the family it opens with ("family <sound>: ..."). */
const soundOf = (cue: string): string => {
  const name = String(soundCues[cue as SoundCueId].name);
  const family = /^family (\w+):/.exec(name), own = /\): ([\w -]+)$/.exec(name);
  return (family ?? own)![1]!;
};
/** The lines of the map (from one) that give the sound an entry key, each with its key. */
const keysOf = (snd: string): { line: number; key: number }[] => mapLines
  .map((text, i) => ({ line: i + 1, at: new RegExp(`\\b${snd} at entry key (\\d+)`).exec(text.split('\t')[0] ?? '') }))
  .filter((r) => r.at !== null).map((r) => ({ line: r.line, key: Number(r.at![1]) }));

const provenance = viewsProvenance.cueNumbers.cues as Record<string, { names: Record<string, { file: string; line: number; field: string }> }>;

describe('the entry key of a sound the map of the shared entry sound names, under the cue\'s own id (O3296, O3332, O3351)', () => {
  it('finds every one of them in the map, on one key', () => {
    for (const cue of BY_THE_MAP) {
      const keys = keysOf(soundOf(cue));
      expect(keys.length, cue).toBeGreaterThan(0);
      expect(new Set(keys.map((k) => k.key)).size, cue).toBe(1);
    }
  }, READS_MADE_DATA_MS);

  it('holds each in the view of the cues\' numbers as the map writes it', () => {
    for (const cue of BY_THE_MAP) {
      expect(views.cueNumbers.order, cue).toContain(cue);
      expect(cueNumberHas(cue, 'entryKey'), cue).toBe(true);
      expect(cueNumber(cue, 'entryKey'), cue).toBe(keysOf(soundOf(cue))[0]!.key);
    }
  }, READS_MADE_DATA_MS);

  it('says where it read each: the map\'s file and a line of it that gives the sound its key', () => {
    for (const cue of BY_THE_MAP) {
      const p = provenance[cue]?.names.entryKey;
      expect(p, cue).toBeDefined();
      expect(p!.file, cue).toBe(MAP);
      expect(keysOf(soundOf(cue)).map((k) => k.line), cue).toContain(p!.line);
    }
  }, READS_MADE_DATA_MS);

  it('reads the map only where the cue\'s own row names no entry key', () => {
    for (const cue of BY_THE_MAP) {
      const row = soundCues[cue as SoundCueId];
      expect(/entry \w+ \d/i.test(String(row.plays_when ?? '')), cue).toBe(false);
      expect(/entry key/i.test(String(row.name ?? '')), cue).toBe(false);
    }
  }, READS_MADE_DATA_MS);
});
