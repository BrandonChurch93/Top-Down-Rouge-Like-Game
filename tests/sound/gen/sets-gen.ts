// The maker of src/sound/sets.json: for every row of the sound list that is a set of the plan's SETS.tsv, which
// take of it sounds in which land.
//
// game-plan/SOUND.md l.138: "A row with more than 5 takes in the list is a set of different surfaces under one
// name ... a set is sent once a take, each take with its own words, which name its surface; the words of every
// take stand in `SETS.tsv`". game-plan/sound/SETS.tsv writes a line a take: the row's id, the take's number, and
// `where`, the land or the lands whose surface the take is ("land 1", "lands 2 and 7"). This maker reads those
// lines and the lands of the data (src/data/levels.json: a land's number and its code) and gives, for each set,
// the take of each land that has one. A `where` that names no land, a land the data does not have and a land with
// two takes of one set are a throw, not a silence. No take is typed into sets.json by hand.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { levels } from '../../../src/data/index';

const ROOT = join(__dirname, '..', '..', '..');

export const SETS_FILE = 'src/sound/sets.json';
export const SETS_PLAN = 'game-plan/sound/SETS.tsv';

/** The columns of SETS.tsv this maker reads, by their names in its first line. */
const ID_COLUMN = 'id';
const TAKE_COLUMN = 'take';
const WHERE_COLUMN = 'where';

/** A line of SETS.tsv: a take of a set. */
export interface SetLine { id: string; take: number; where: string }

/** The lines of SETS.tsv, in the file's order. */
export function setLines(): SetLine[] {
  const [head, ...lines] = readFileSync(join(ROOT, SETS_PLAN), 'utf8').split('\n').filter((line) => line.trim() !== '');
  const names = (head ?? '').split('\t');
  const at = (name: string): number => {
    const column = names.indexOf(name);
    if (column < 0) throw new Error(`${SETS_PLAN} has no column "${name}"`);
    return column;
  };
  const [id, take, where] = [at(ID_COLUMN), at(TAKE_COLUMN), at(WHERE_COLUMN)];
  return lines.map((line) => {
    const cells = line.split('\t');
    const n = Number(cells[take]);
    if (!Number.isInteger(n)) throw new Error(`${SETS_PLAN}: the take "${cells[take]}" of ${cells[id]} is no whole number`);
    return { id: cells[id]!, take: n, where: cells[where]! };
  });
}

/** The words of a `where` that names lands: "land 1", "lands 2 and 7", "lands 1, 2 and 3". */
const LANDS = /^lands? (\d+(?:(?:, | and )\d+)*)$/;
const A_NUMBER = /\d+/g;

/** The codes of the lands a `where` names, as the data writes them, in the words' order. */
export function landsOf(line: SetLine): string[] {
  const named = LANDS.exec(line.where.trim());
  if (!named) throw new Error(`${SETS_PLAN}: take ${line.take} of ${line.id} is "${line.where}": the maker of the sets reads lands and no other place`);
  return (named[1]!.match(A_NUMBER) ?? []).map((digits) => {
    const land = levels.find((l) => l.number === Number(digits));
    if (land?.code === undefined) throw new Error(`${SETS_PLAN}: take ${line.take} of ${line.id} names land ${digits}, which the data does not have with a code`);
    return land.code;
  });
}

/** Cue id to land code to the take of that land, by its number in SETS.tsv; the cues in the file's order, the lands in the data's. */
export type MadeSets = Record<string, Record<string, number>>;

export function makeSets(): MadeSets {
  const found: Record<string, Record<string, number>> = {};
  for (const line of setLines()) {
    const set = (found[line.id] ??= {});
    for (const land of landsOf(line)) {
      if (Object.hasOwn(set, land)) throw new Error(`${SETS_PLAN}: ${line.id} has two takes for ${land}, ${set[land]} and ${line.take}`);
      set[land] = line.take;
    }
  }
  const sets: MadeSets = {};
  for (const [cue, set] of Object.entries(found)) {
    sets[cue] = Object.fromEntries(levels.flatMap((l) => (l.code !== undefined && Object.hasOwn(set, l.code) ? [[l.code, set[l.code]!]] : [])));
  }
  return sets;
}

/** The file's text: one cue a line. */
export function setsText(made: MadeSets): string {
  const lines = Object.entries(made).map(([cue, set]) => `  ${JSON.stringify(cue)}: ${JSON.stringify(set)}`);
  return `{\n${lines.join(',\n')}\n}\n`;
}
