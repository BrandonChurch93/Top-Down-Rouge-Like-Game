// Row O3344 (the keeper's, Dec 12, 2026, 4:15 AM MT; the lead's pb86 (6) and pb90 (4)): the Giant Gargoyle Hound's
// chain at its entry key. The chain is one member of a family, B429 (a loose chain worn on a body: one id of
// several bodies), and the plan's map gives the Hound's member a key in the table of the shared entry sound
// ("<card> with <sound> at entry key <n>"). A family is one id of many bodies, so its key is A KEY A BODY: the view
// of the cues' numbers holds it under the family's id by a name of the member's own, and holds no plain entry key
// for the whole family. The moment itself stands in the data already (`bossBeat <body>|<cue>`); the simulation
// says it at this key (the bosses' builder's sender).
//
// B429 is a COULD of the plan where the Hound's landing (B071, on the same card) is a MUST: the key is held so the
// sound can be heard at its step if the cue is made, and nothing here asks that it be made.
//
// The cue, the card and the number's name are named here by the row. The member's sound, its land and its key are
// read from the plan's map; the body from the catalogue. No number is typed.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SOUND_KEY_JOIN, catalogue, cueNumber, cueNumberHas, soundCues, soundTriggerLines, views } from '../../src/data/index';
import type { CueNumberCue, CueNumberName } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data and one
// file of the plan from the disk.
const READS_MADE_DATA_MS = 60_000;

const MAP = 'game-plan/sound/coverage.tsv';
const FAMILY: string = 'B429';
const CARD = 'Giant Gargoyle Hound';
/** The name of the Hound's key under the family's id: the member's own sound, then what it is. */
const NAME: string = 'chainClatterEntryKey';
/** The Hound's landing, on the same card: a must of the plan. */
const LANDING: string = 'B071';

const map = readFileSync(join(process.cwd(), MAP), 'utf8').split('\n').map((row) => row.split('\t'));

/** The family's members as the map writes them, "<sound> (<card>, <land>)", each with the family's id. */
const members = map.filter((cells) => cells[1] === 'member' && cells[5] === FAMILY)
  .map((cells) => /^(.+?) \((.+), (LA\d+)\)$/.exec(cells[0] ?? ''))
  .filter((m): m is RegExpExecArray => m !== null)
  .map((m) => ({ sound: m[1]!, card: m[2]!, land: m[3]! }));

/** The lines of the map (from one) that give a card's sound an entry key, each with its key. */
const keysInMap = (card: string, land: string, sound: string): { line: number; key: number }[] => map
  .map((cells, i) => ({ line: i + 1, first: cells[0] ?? '' }))
  .filter((r) => r.first.startsWith(`${card} (${land})`))
  .map((r) => ({ line: r.line, at: new RegExp(`\\b${sound} at entry key (\\d+)\\b`).exec(r.first) }))
  .filter((r) => r.at !== null).map((r) => ({ line: r.line, key: Number(r.at![1]) }));

const tierOf = (cue: string): string => String((soundCues as unknown as Record<string, { tier: string }>)[cue]!.tier);

const provenance = viewsProvenance.cueNumbers.cues as Record<string, { names: Record<string, { file: string; line: number }> }>;

describe('the Giant Gargoyle Hound\'s chain at its entry key, a key a body under the family\'s id (O3344)', () => {
  const hound = members.find((m) => m.card === CARD);

  it('finds the Hound among the family\'s members in the map, and one line that gives its chain a key', () => {
    expect(members.length, `${FAMILY}: the members of the family`).toBeGreaterThan(1);
    expect(hound, `${FAMILY}: ${CARD} is a member`).toBeDefined();
    expect(keysInMap(hound!.card, hound!.land, hound!.sound).length, `${FAMILY}: the lines that give ${hound!.sound} a key`).toBe(1);
  }, READS_MADE_DATA_MS);

  it('holds that key in the view of the cues\' numbers under the family\'s id, by the member\'s own name', () => {
    expect(views.cueNumbers.order as string[], FAMILY).toContain(FAMILY);
    expect(views.cueNumbers.names as string[], NAME).toContain(NAME);
    expect(cueNumberHas(FAMILY as CueNumberCue, NAME as CueNumberName), `${FAMILY}: ${NAME}`).toBe(true);
    expect(cueNumber(FAMILY as CueNumberCue, NAME as CueNumberName), `${FAMILY}: ${NAME}`)
      .toBe(keysInMap(hound!.card, hound!.land, hound!.sound)[0]!.key);
  }, READS_MADE_DATA_MS);

  it('holds no plain entry key for the whole family: a key a body', () => {
    expect(views.cueNumbers.order as string[], FAMILY).toContain(FAMILY);
    expect(cueNumberHas(FAMILY as CueNumberCue, 'entryKey'), `${FAMILY}: a plain entry key`).toBe(false);
  }, READS_MADE_DATA_MS);

  it('says where it read it: the map\'s file and the line that gives the chain its key', () => {
    const p = provenance[FAMILY]?.names[NAME];
    expect(p, `${FAMILY}: ${NAME}`).toBeDefined();
    expect(p!.file, FAMILY).toBe(MAP);
    expect(p!.line, FAMILY).toBe(keysInMap(hound!.card, hound!.land, hound!.sound)[0]!.line);
  }, READS_MADE_DATA_MS);

  it('keeps the moment the key is for: a line told by the cue for the Hound\'s body', () => {
    const bodies = new Map<string, string>();
    for (const [group, of] of Object.entries(catalogue)) {
      const land = /^Bestiary \/ LA(\d+):/.exec(group);
      if (land) for (const body of of.order) bodies.set(`LA${land[1]!}|${of.items[body]!['Shown name']!.raw}`, body);
    }
    const body = bodies.get(`${hound!.land}|${hound!.card}`);
    expect(body, `${CARD} in the catalogue`).toBeDefined();
    expect(soundTriggerLines(FAMILY).map((l) => `${l.trigger} ${l.key}`), FAMILY)
      .toContain(`bossBeat ${[body!, FAMILY].join(SOUND_KEY_JOIN)}`);
  }, READS_MADE_DATA_MS);

  it('is a could of the plan where the Hound\'s landing is a must', () => {
    expect(tierOf(FAMILY), FAMILY).toBe('could');
    expect(tierOf(LANDING), LANDING).toBe('must');
  }, READS_MADE_DATA_MS);
});
