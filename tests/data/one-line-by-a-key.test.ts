// The one line of a named body that goes by a key (the keeper's row O3767; the lead's pb136 (4), Dec 13, 2026).
//
// A boss or a giant tells a moment of its own by `bossBeat <body>|<moment>`. Where the data's builder reads such a
// line by hand from a row of the sound list (a `hand` row of pipeline/sound-triggers.where.tsv), the moment is the
// cue's own id: the simulation says the cue, and the pair cannot drift. ONE line is of another kind, the first of
// its kind: the Giant Glacial Ram's iron fetlock clank holds the line it had, by its own id, for a step of its
// trot, and beside it a second line for the soft clink of its rest, told by a short name the bosses' builder
// picked (row O3464). A name of that kind is a word two seats must write alike, so it stays ONE until the lead
// says otherwise: a second line by a key turns this file red, and so does the loss of the one.
//
// What is named here is the cue, by the ruling. No key is typed: the body is read from the cue's name and the
// catalogue, the lines from the made data, the rows from the where file by the lines the provenance names.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SOUND_KEY_ANY, SOUND_KEY_JOIN, catalogue, soundCues, soundTriggerLines } from '../../src/data/index';
import provenance from '../../src/data/provenance/sound-triggers.json';

const prov = provenance as unknown as { where: string; cues: Record<string, { whereLines?: number[] }> };

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the where file from the disk.
const READS_MADE_DATA_MS = 60_000;

/** The cue the ruling names as the one. */
const THE_ONE = { row: 'O3767', id: 'B247' } as const;
/** The kind of a row of the where file that the data's builder read by hand from the row's words. */
const HAND = 'hand';
/** The trigger of a moment a boss or a giant tells of its own. */
const BOSS_BEAT = 'bossBeat';

interface Line {
  cue: string;
  trigger: string;
  key: string;
}

/** A row of the where file: kind, cue, name, trigger, key. */
interface WhereRow {
  kind: string;
  cue: string;
  trigger: string;
  key: string;
}

/** The body and the moment of a line that a NAMED body tells of its own; nothing for any other line. */
function ownMoment(line: Line): { body: string; moment: string } | undefined {
  if (line.trigger !== BOSS_BEAT) return undefined;
  const parts = line.key.split(SOUND_KEY_JOIN);
  if (parts.length !== 2 || parts[0] === SOUND_KEY_ANY) return undefined;
  return { body: parts[0]!, moment: parts[1]! };
}

/** The lines that go by a key: a named body's own moment that is not the id of the line's cue. */
function byAKey(lines: readonly Line[]): Line[] {
  return lines.filter((line) => {
    const own = ownMoment(line);
    return own !== undefined && own.moment !== line.cue;
  });
}

/** The lines that go by the cue: a named body's own moment that is the id of the line's cue. */
function byTheCue(lines: readonly Line[]): Line[] {
  return lines.filter((line) => ownMoment(line)?.moment === line.cue);
}

/** The rows of the where file the provenance names for a cue, in the order of the file. */
function whereRows(id: string): WhereRow[] {
  const rows = readFileSync(join(process.cwd(), prov.where), 'utf8').split('\n');
  return (prov.cues[id]?.whereLines ?? []).map((n) => {
    const [kind, cue, , trigger, key] = rows[n - 1]!.split('\t');
    return { kind: kind!, cue: cue!, trigger: trigger!, key: key! };
  });
}

/** Every line of the made data of every cue that holds a `hand` row, each with its cue. */
function linesReadByHand(): Line[] {
  const rows = readFileSync(join(process.cwd(), prov.where), 'utf8').split('\n').map((row) => row.split('\t'));
  const lines: Line[] = [];
  for (const id of Object.keys(soundCues)) {
    const mine = (prov.cues[id]?.whereLines ?? []).map((n) => rows[n - 1]!);
    for (const row of mine) expect(row[1], `${id}: a row the provenance names for it is a row of that cue`).toBe(id);
    if (!mine.some((row) => row[0] === HAND)) continue;
    for (const line of soundTriggerLines(id)) lines.push({ cue: id, trigger: line.trigger, key: line.key });
  }
  return lines;
}

describe('the one line of a named body that goes by a key', () => {
  it(`of the cues read by hand, one line alone of a named body goes by a word that is not its cue's id: ${THE_ONE.id} (row ${THE_ONE.row})`, () => {
    const lines = linesReadByHand();
    // The kind is not empty beside it: other cues read by hand tell a named body's moment, each by its own id.
    const others = byTheCue(lines).filter((line) => line.cue !== THE_ONE.id);
    expect(others.length, 'lines of other cues read by hand that a named body tells by the cue').toBeGreaterThan(1);
    expect(byAKey(lines).map((line) => line.cue), 'the cues that hold a line by a key').toEqual([THE_ONE.id]);
  }, READS_MADE_DATA_MS);

  it(`${THE_ONE.id} holds the line it had, by its own id, and then the one line by a key, both for the body of its name`, () => {
    const id = THE_ONE.id;
    const cue = soundCues as unknown as Record<string, { name: string }>;
    const own = /^(.+?) \((LA\d+)\): /.exec(cue[id]!.name);
    expect(own, `${id}: the body of the cue's name`).not.toBeNull();
    const ids = new Map<string, string>();
    for (const [group, of] of Object.entries(catalogue)) {
      const land = /^Bestiary \/ LA(\d+):/.exec(group);
      if (land) for (const body of of.order) ids.set(`LA${land[1]!}|${of.items[body]!['Shown name']!.raw}`, body);
    }
    const body = ids.get(`${own![2]!}|${own![1]!}`);
    expect(body, `${id}: ${own![1]!} in the catalogue`).toBeDefined();

    const lines: Line[] = soundTriggerLines(id).map((line) => ({ cue: id, trigger: line.trigger, key: line.key }));
    expect(lines.map((line) => line.trigger), id).toEqual([BOSS_BEAT, BOSS_BEAT]);
    expect(lines[0]!.key, `${id}: the line it had`).toBe([body!, id].join(SOUND_KEY_JOIN));
    expect(byTheCue(lines), `${id}: one line by the cue`).toEqual([lines[0]!]);
    expect(byAKey(lines), `${id}: one line by a key`).toEqual([lines[1]!]);
    const key = ownMoment(lines[1]!)!;
    expect(key.body, `${id}: the key is told for the same body`).toBe(body);
    // The key is a name, not a cue: no cue of the sound list is called by it, and it is not the word for any body.
    expect(key.moment.length, `${id}: the key is a word`).toBeGreaterThan(0);
    expect(Object.keys(soundCues).includes(key.moment), `${id}: the key is no cue's id`).toBe(false);
    expect(key.moment, `${id}: the key is not the word for any body`).not.toBe(SOUND_KEY_ANY);

    // Its two rows of the where file are `hand` rows and say the same two lines, in that order.
    const rows = whereRows(id);
    expect(rows.map((row) => row.kind), `${id}: its two hand rows`).toEqual([HAND, HAND]);
    expect(rows.map((row) => `${row.trigger} ${row.key}`), id).toEqual(lines.map((line) => `${line.trigger} ${line.key}`));
  }, READS_MADE_DATA_MS);

  it('tells a second line by a key, and the loss of the one, apart from the data as it stands (made controls)', () => {
    const lines = linesReadByHand();
    const one = byAKey(lines).find((line) => line.cue === THE_ONE.id);
    expect(one, `${THE_ONE.id}: its line by a key`).toBeDefined();
    const word = ownMoment(one!)!.moment;

    // Made control 1: another cue's line by the cue is turned to go by that word. Two cues then hold a line by a key.
    const other = byTheCue(lines).find((line) => line.cue !== THE_ONE.id);
    expect(other, 'a line of another cue read by hand that a named body tells by the cue').toBeDefined();
    const second = lines.map((line) => (line === other ? { ...line, key: [ownMoment(line)!.body, word].join(SOUND_KEY_JOIN) } : line));
    expect(byAKey(second).map((line) => line.cue).sort(), 'made control 1').toEqual([other!.cue, THE_ONE.id].sort());

    // Made control 2: the one's line by a key is turned to go by its cue. No cue then holds a line by a key.
    const none = lines.map((line) => (line === one ? { ...line, key: [ownMoment(line)!.body, line.cue].join(SOUND_KEY_JOIN) } : line));
    expect(byAKey(none), 'made control 2').toEqual([]);

    // What the count leaves aside, and why it says "a named body": a moment told for ANY body goes by a word of the
    // loop, not by a name two seats picked, and such lines stand among the cues read by hand.
    const forAny = lines.filter((line) => line.trigger === BOSS_BEAT && line.key.split(SOUND_KEY_JOIN)[0] === SOUND_KEY_ANY);
    expect(forAny.length, 'lines of cues read by hand told for any body').toBeGreaterThan(0);
    expect(byAKey(forAny), 'a line told for any body is not a line of a named body').toEqual([]);
  }, READS_MADE_DATA_MS);
});
