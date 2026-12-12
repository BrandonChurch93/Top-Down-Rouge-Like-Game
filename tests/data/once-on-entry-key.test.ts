// Row O3345: a sound of a boss's entry is heard ONCE, ON ITS KEY. RULED (the lead, pb90 (2), Dec 12, 2026,
// 8:20 AM MT): "Where the map writes an entry key for a line, the birth line of that id goes out: B322, B384,
// B447 (by enemySpawned) and B403 (by ringLocked)". The "both" of pb86 (3) is withdrawn for these four.
//
// So each of the four holds, for a card the map gives a key, ONE line: a moment told by the cue for that card's
// body (`bossBeat <body>|<cue>`), and no line at the body's setting down or at the ring's locking. The simulation
// says the moment at the key the view of the cues' numbers holds (the boss roles' builder's sender).
//
// The cues are named here by the ruling. The card, its land, its sound and its key are read from the plan's sound
// list and the plan's map; the body from the catalogue. No number is typed.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SOUND_KEY_JOIN, catalogue, cueNumber, cueNumberHas, soundCues, soundTriggerLines } from '../../src/data/index';
import type { CueNumberCue } from '../../src/data/index';
import provenance from '../../src/data/provenance/sound-triggers.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data and one
// file of the plan from the disk.
const READS_MADE_DATA_MS = 60_000;

const prov = provenance as unknown as { map: string; cues: Record<string, { whereLines?: number[] }> };

/** The four of the ruling, each with the trigger of the line that goes out. */
const ONCE_ON_ITS_KEY: readonly { id: string; early: 'enemySpawned.body' | 'ringLocked' }[] = [
  { id: 'B322', early: 'enemySpawned.body' },
  { id: 'B384', early: 'enemySpawned.body' },
  { id: 'B447', early: 'enemySpawned.body' },
  { id: 'B403', early: 'ringLocked' },
];

// HELD AS IT STANDS TODAY, the lead's word asked (the data's builder, Dec 12, 2026, 8:26 AM MT): B447 is one id
// of two cards. The boss roles' builder asked for the Drowned Bell-Captain's; the Drowned Colossus is a body of
// the bosses' builder and the map gives its sound another key. Its line stays at the body's setting down until
// the lead says it goes to its key too. When he does, the card comes out of this list and the test below asks
// the moment for it.
const HELD: Readonly<Record<string, readonly string[]>> = { B447: ['Drowned Colossus'] };

const map = readFileSync(join(process.cwd(), prov.map), 'utf8').split('\n').map((row) => row.split('\t'));

/** The cards a cue sounds for, each with its land and the sound the plan names for it. */
const cardsOf = (id: string): { card: string; land: string; sound: string }[] => {
  const name = String((soundCues as unknown as Record<string, { name: string }>)[id]!.name);
  const own = /^(.+?) \((LA\d+)\): (.+)$/.exec(name);
  if (own) return [{ card: own[1]!, land: own[2]!, sound: own[3]! }];
  // A family: its members stand in the map, "<sound> (<card>, <land>)", each with the cue's id.
  return map.filter((cells) => cells[1] === 'member' && cells[5] === id)
    .map((cells) => /^(.+?) \((.+), (LA\d+)\)$/.exec(cells[0] ?? ''))
    .filter((m): m is RegExpExecArray => m !== null)
    .map((m) => ({ sound: m[1]!, card: m[2]!, land: m[3]! }));
};

/** The key the map writes for a card's sound in the table of the shared entry sound, or none. */
const keyInMap = (card: string, land: string, sound: string): number | undefined => {
  const open = `${card} (${land})`;
  const rows = map.map((cells) => cells[0] ?? '').filter((first) => first.startsWith(open) && first.includes(' at entry key '));
  const found = rows.map((first) => first.slice(open.length).split(`${sound} at entry key `)[1]).filter((rest) => rest !== undefined);
  if (found.length !== 1) return undefined;
  const key = /^(\d+)\b/.exec(found[0]!);
  return key ? Number(key[1]) : undefined;
};

const bodies = new Map<string, string>();
for (const [group, of] of Object.entries(catalogue)) {
  const land = /^Bestiary \/ LA(\d+):/.exec(group);
  if (land) for (const body of of.order) bodies.set(`LA${land[1]!}|${of.items[body]!['Shown name']!.raw}`, body);
}

describe('a sound of a boss\'s entry the map gives a key: once, on its key (O3345; the lead\'s pb90 (2))', () => {
  it.each(ONCE_ON_ITS_KEY)('starts $id at a moment told by the cue for each card the map gives a key, and no longer at $early', ({ id, early }) => {
    const cards = cardsOf(id);
    expect(cards.length, `${id}: the cards of the cue`).toBeGreaterThan(0);
    const held = HELD[id] ?? [];
    for (const name of held) expect(cards.map((c) => c.card), `${id}: a held card is one of the cue's`).toContain(name);
    const moved = cards.filter((c) => !held.includes(c.card));
    expect(moved.length, `${id}: a card that moves`).toBeGreaterThan(0);

    // The ruling's own condition: the map writes a key for the line. And the view holds that key under the cue's id.
    expect(cueNumberHas(id as CueNumberCue, 'entryKey'), `${id}: an entry key in the view of the cues' numbers`).toBe(true);
    for (const c of moved) {
      const key = keyInMap(c.card, c.land, c.sound);
      expect(key, `${id}: the map writes a key for ${c.sound} of ${c.card}`).toBeDefined();
      expect(cueNumber(id as CueNumberCue, 'entryKey'), `${id}: the key of ${c.card}`).toBe(key);
    }
    // Where the cue's own row names a key, it is the same one.
    const written = /\bentry key (\d+)\b/i.exec(String((soundCues as unknown as Record<string, { plays_when: string }>)[id]!.plays_when));
    if (written) expect(cueNumber(id as CueNumberCue, 'entryKey'), `${id}: the key its own row names`).toBe(Number(written[1]));

    const bodyOf = (c: { card: string; land: string }): string => {
      const body = bodies.get(`${c.land}|${c.card}`);
      expect(body, `${id}: ${c.card} in the catalogue`).toBeDefined();
      return body!;
    };
    const wanted = cards.map((c) => (held.includes(c.card)
      ? `${early} ${bodyOf(c)}`
      : `bossBeat ${[bodyOf(c), id].join(SOUND_KEY_JOIN)}`));
    const lines = soundTriggerLines(id).map((l) => `${l.trigger} ${l.key}`);
    expect([...lines].sort(), id).toEqual([...wanted].sort());
    // Nothing of a moved card is asked a key early: not by its body and not by its card's name.
    for (const c of moved) {
      const early2 = soundTriggerLines(id).filter((l) => l.trigger !== 'bossBeat' && (l.key === bodyOf(c) || l.key === c.card));
      expect(early2, `${id}: no line of ${c.card} before its key`).toEqual([]);
    }
    expect(prov.cues[id]!.whereLines?.length, `${id}: its hand rows`).toBe(wanted.length);
  }, READS_MADE_DATA_MS);
});
