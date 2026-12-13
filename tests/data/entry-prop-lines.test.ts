// Row O3532: seven sounds a boss card's Entry line draws at an entry key, each for ONE card. The plan writes the
// key in the table of the shared entry sound (game-plan/SOUND.md, the row of B001; its lines stand one a card in
// game-plan/sound/coverage.tsv: "<card> with <sound> at entry key <n> (line <l>)"). The code of a fight says the
// moment as a beat of its boss under the cue's own id (src/sim/boss/role.ts, entryKeyBegins), so the data holds
// two things a pair: the key in the view of the cues' numbers, and a line of the sound triggers keyed by the
// card's body and the cue. The seven pairs are the row's (a) to (g); every key and every body is read from the
// plan's map and the made data, none is typed here.
//
// Row O3582 (Dec 13, 2026), A CLAUSE TURNED. The fourth clause asked of every one of the seven a line beside its
// entry line. B403 held one such line, at the lock of its ring, and the plan plays B403 at "Entry key 4, and each
// time it rolls back onto a rail after Leap the Rail" (game-plan/sound/cues.tsv, the row of B403), not at the lock:
// a fight asked the cue twice in one entry. That line is out of the data (tests/data/entry-prop-not-at-lock.test.ts
// holds it out), so B403 stands on its entry line alone. The clause now asks that of B403, exactly, and asks the
// other six what it asked; every fault is told, not the first alone.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SOUND_KEY_JOIN, cueNumber, cueNumberHas, soundCues, soundTriggerLines, views } from '../../src/data/index';
import type { CueNumberCue, SoundCueId } from '../../src/data/index';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data and one
// file of the plan from the disk.
const READS_MADE_DATA_MS = 60_000;

const MAP = 'game-plan/sound/coverage.tsv';
// The row's seven, a cue of the plan's sound list and the card it sounds for as the map's line opens.
const SEVEN: [string, string][] = [
  ['B430', 'Fox Plunder-Rider (LA1)'],
  ['B262', 'Marshal of Ruin (LA6)'],
  ['B403', 'Treasury Chariot (LA8)'],
  ['B047', 'Skull-Banner Warchief (LA1)'],
  ['B057', 'Fox Plunder-Rider (LA1)'],
  ['B226', 'Icebound Mortarman (LA5)'],
  ['B373', 'Smoke-Chain Bearer (LA8)'],
];
// The one of the seven whose line beside its entry line was at the lock of its ring (row O3582): it holds none now.
const ON_ITS_ENTRY_LINE_ALONE = 'B403';

type Entry = { id: string; land: string; name: string };
const entries = Object.values(views.bestiaryWords.entries as unknown as Record<string, Entry>);
const cards = readFileSync(join(process.cwd(), MAP), 'utf8').split('\n').map((l) => l.split('\t')[0] ?? '');

/** The sound a cue's name ends on ("<card> (<land>): <sound>"), or the family it opens with ("family <sound>: ..."). */
const soundOf = (cue: string): string => {
  const name = String(soundCues[cue as SoundCueId].name);
  const family = /^family (\w+):/.exec(name), own = /\): (.+)$/.exec(name);
  return (family ?? own)![1]!;
};
/** The keys the map gives the cue's sound on the lines that open with the card. */
const keysOf = (cue: string, card: string): number[] => cards
  .filter((text) => text.startsWith(`${card} with `))
  .map((text) => new RegExp(`(?:with|and) ${soundOf(cue)} at entry key (\\d+)`).exec(text))
  .filter((at) => at !== null).map((at) => Number(at![1]));
/** The bodies whose shown name and land the card's words are. */
const bodiesOf = (card: string): string[] => entries.filter((e) => `${e.name} (${e.land})` === card).map((e) => e.id);
/** The lines of the cue that are a beat of a boss under the cue's own id, by body. */
const entryLines = (cue: string) => soundTriggerLines(cue as SoundCueId)
  .filter((l) => l.trigger === 'bossBeat' && l.key.split(SOUND_KEY_JOIN)[1] === cue);

describe('a sound a boss card draws at an entry key: the key and the line of its body (O3532)', () => {
  it('finds each of the seven on one line of the map that opens with its card, on one key, and the card\'s one body', () => {
    for (const [cue, card] of SEVEN) {
      expect(keysOf(cue, card).length, `${cue} ${card}`).toBe(1);
      expect(bodiesOf(card).length, `${cue} ${card}`).toBe(1);
    }
  }, READS_MADE_DATA_MS);

  it('holds the key of each in the view of the cues\' numbers as the map writes it', () => {
    const lacking: string[] = [];
    for (const [cue, card] of SEVEN) {
      const key = keysOf(cue, card)[0];
      const inView = (views.cueNumbers.order as readonly string[]).includes(cue) && cueNumberHas(cue as CueNumberCue, 'entryKey');
      const held = inView ? cueNumber(cue as CueNumberCue, 'entryKey') : null;
      if (held !== key) lacking.push(`${cue}: the map ${String(key)}, the view ${String(held)}`);
    }
    expect(lacking).toEqual([]);
  }, READS_MADE_DATA_MS);

  it('holds a line of the sound triggers for each, a beat of a boss keyed by the card\'s body and the cue', () => {
    const lacking: string[] = [];
    for (const [cue, card] of SEVEN) {
      const want = [bodiesOf(card)[0], cue].join(SOUND_KEY_JOIN);
      if (!entryLines(cue).some((l) => l.key === want)) lacking.push(want);
    }
    expect(lacking).toEqual([]);
  }, READS_MADE_DATA_MS);

  it('keeps beside it the lines the cue had, not in their place; B403, whose one line was at the lock, stands alone', () => {
    const faults: string[] = [];
    for (const [cue] of SEVEN) {
      const beside = soundTriggerLines(cue as SoundCueId).length - entryLines(cue).length;
      const alone = cue === ON_ITS_ENTRY_LINE_ALONE;
      if (alone ? beside !== 0 : beside <= 0) faults.push(`${cue}: ${beside} beside its entry line`);
    }
    expect(faults).toEqual([]);
  }, READS_MADE_DATA_MS);
});
