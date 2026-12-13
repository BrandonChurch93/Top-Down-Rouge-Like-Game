// Row O3364 (the keeper's pick 1314, Dec 12, 2026, 9:47 AM MT), in the form of row O3344: the Ember Wyrm's collar
// chains at their entry key. The chains are one member of a family, B429 (a loose chain worn on a body: one id of
// several bodies), and the plan's map gives the Wyrm's member a key in the line of the take it enters by
// ("<card> with ... <sound> at entry key <n>"). A family is one id of many bodies, so its key is A KEY A BODY: the
// view of the cues' numbers holds it under the family's id by a name of the member's own, beside the Giant Gargoyle
// Hound's (row O3344), and holds no plain entry key for the whole family. The moment itself stands in the data
// already (`bossBeat <body>|<cue>`); the simulation says it at this key (a sender, not the data's).
//
// B429 is a COULD of the plan where the take the Wyrm enters by (the cue of the map's line that writes this key) is
// a SHOULD: the key is held so the sound can be heard at its step if the cue is made, and nothing here asks that it
// be made.
//
// The cue, the card and the names of the numbers are named here by the row. The member's sound, its land, its key
// and the cue of the line that writes it are read from the plan's map; the body from the catalogue. No number is
// typed.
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
const CARD = 'Ember Wyrm';
/** The name of the Wyrm's key under the family's id: the member's own sound, then what it is. */
const NAME: string = 'collarChainsEntryKey';
/** The Giant Gargoyle Hound's, of row O3344: it stays beside. */
const BESIDE: string = 'chainClatterEntryKey';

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

/** The cue a line of the map (from one) stands under. */
const cueOfLine = (line: number): string => map[line - 1]![5] ?? '';

const tierOf = (cue: string): string => String((soundCues as unknown as Record<string, { tier: string }>)[cue]!.tier);

const provenance = viewsProvenance.cueNumbers.cues as Record<string, { names: Record<string, { file: string; line: number }> }>;

describe('the Ember Wyrm\'s collar chains at their entry key, a key a body under the family\'s id (O3364)', () => {
  const wyrm = members.find((m) => m.card === CARD);

  it('finds the Wyrm among the family\'s members in the map, and one line that gives its chains a key', () => {
    expect(members.length, `${FAMILY}: the members of the family`).toBeGreaterThan(1);
    expect(wyrm, `${FAMILY}: ${CARD} is a member`).toBeDefined();
    expect(keysInMap(wyrm!.card, wyrm!.land, wyrm!.sound).length, `${FAMILY}: the lines that give ${wyrm!.sound} a key`).toBe(1);
  }, READS_MADE_DATA_MS);

  it('holds that key in the view of the cues\' numbers under the family\'s id, by the member\'s own name', () => {
    expect(views.cueNumbers.order as string[], FAMILY).toContain(FAMILY);
    expect(views.cueNumbers.names as string[], NAME).toContain(NAME);
    expect(cueNumberHas(FAMILY as CueNumberCue, NAME as CueNumberName), `${FAMILY}: ${NAME}`).toBe(true);
    expect(cueNumber(FAMILY as CueNumberCue, NAME as CueNumberName), `${FAMILY}: ${NAME}`)
      .toBe(keysInMap(wyrm!.card, wyrm!.land, wyrm!.sound)[0]!.key);
  }, READS_MADE_DATA_MS);

  it('holds no plain entry key for the whole family, and keeps the Hound\'s beside: a key a body', () => {
    expect(views.cueNumbers.order as string[], FAMILY).toContain(FAMILY);
    expect(cueNumberHas(FAMILY as CueNumberCue, 'entryKey'), `${FAMILY}: a plain entry key`).toBe(false);
    expect(cueNumberHas(FAMILY as CueNumberCue, BESIDE as CueNumberName), `${FAMILY}: ${BESIDE}`).toBe(true);
    expect(cueNumberHas(FAMILY as CueNumberCue, NAME as CueNumberName), `${FAMILY}: ${NAME}`).toBe(true);
  }, READS_MADE_DATA_MS);

  it('says where it read it: the map\'s file and the line that gives the chains their key', () => {
    const p = provenance[FAMILY]?.names[NAME];
    expect(p, `${FAMILY}: ${NAME}`).toBeDefined();
    expect(p!.file, FAMILY).toBe(MAP);
    expect(p!.line, FAMILY).toBe(keysInMap(wyrm!.card, wyrm!.land, wyrm!.sound)[0]!.line);
  }, READS_MADE_DATA_MS);

  it('keeps the moment the key is for: a line told by the cue for the Wyrm\'s body', () => {
    const bodies = new Map<string, string>();
    for (const [group, of] of Object.entries(catalogue)) {
      const land = /^Bestiary \/ LA(\d+):/.exec(group);
      if (land) for (const body of of.order) bodies.set(`LA${land[1]!}|${of.items[body]!['Shown name']!.raw}`, body);
    }
    const body = bodies.get(`${wyrm!.land}|${wyrm!.card}`);
    expect(body, `${CARD} in the catalogue`).toBeDefined();
    expect(soundTriggerLines(FAMILY).map((l) => `${l.trigger} ${l.key}`), FAMILY)
      .toContain(`bossBeat ${[body!, FAMILY].join(SOUND_KEY_JOIN)}`);
  }, READS_MADE_DATA_MS);

  it('is a could of the plan where the take the Wyrm enters by is a should', () => {
    const take = cueOfLine(keysInMap(wyrm!.card, wyrm!.land, wyrm!.sound)[0]!.line);
    expect(take, 'the cue of the line that writes the key').not.toBe(FAMILY);
    expect(tierOf(FAMILY), FAMILY).toBe('could');
    expect(tierOf(take), take).toBe('should');
  }, READS_MADE_DATA_MS);
});
