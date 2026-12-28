// THE STAND-INS THAT ARE FALLBACKS IN A LAND (the keeper's ask of Dec 9, 2026, 4:06 PM MT, his row O2369: "A
// list FALLBACKS_BY_LAND in src/scenes/level/standins.ts, read by the register from the file's text as
// FALLBACKS is ... A land's code a line; the ids a painter lays in EVERY level of that land wherever that
// land's pack stands. A line that left only some levels of a land is not named ... Your own test should hold
// the list equal to what standInIdsLeft(land) gives; that half is yours"; the lead's sc44 of Dec 9, 1:51 PM MT:
// "if it is painted already and the register lags, strike it from its stand-in list with the proof").
// THE FAULT: the file names no such list, so the register counts as a stand-in of the first land every line
// that land's committed pack paints in each of its levels.
// MEASURED here, land by land: first the painters that ask no land's pack are named as the game names them
// (the floors', the marks', the field's, the effects' and the rider's over the committed shared pack, as
// fallbacks.test.ts names them); then the painters of the land's own pack, over the pack as it is committed
// (public/assets/<pack>/pack.json): each line the code names for that pack where the pack does not hold it
// back, and for every look of the pack's own list that no line names the plain painter (src/world/index.ts,
// the standing of a pack). The ids that leave the land's list by that second step are the ids the list names
// for the land, and no other; each has left the list of every level of the land too. A land with no committed
// pack loses none and is named in no line.
// THE LIMIT: the land's pack stands WHOLE here, every group of it. That a level's own groups hold every look
// the level shows is held by level-list.test.ts and the sheets' own tests.
// No number of the game is typed: the lands and the levels are read from the data.
import { existsSync, readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WorldKind, WorldPainter } from '../../../src/contracts/world';
import { levels } from '../../../src/data/index';
import * as list from '../../../src/scenes/level/standins';
import { FALLBACKS, STAND_INS } from '../../../src/scenes/level/standins';
import { standInIdsLeft } from '../../../src/scenes/level/table';
import { levelId } from '../../../src/sim/contract/index';
import { installBodies } from '../../../src/world/bodies/index';
import { installEffects } from '../../../src/world/effects/index';
import { paintFloors, registerFloors, unregisterFloors } from '../../../src/world/floors/index';
import { PACK } from '../../../src/world/floors/layout';
import * as world from '../../../src/world/index';
import { ANY, SHARED, packOf, register, unregister } from '../../../src/world/index';
import { installField, installMarks } from '../../../src/world/marks/index';
import { installRider } from '../../../src/world/rider/index';
import { drop, frameInfo, groupOfLine, heldBy, hold } from '../../../src/world/sheets/pack';
import type { PackJson } from '../../../src/world/sheets/pack';

/** The limit of a test of this file, in milliseconds: it reads the committed packs' lists and rides no loop. */
const TEST_MS = 60_000;
/** The list as it comes: a file that names none reads as none (the tree before this row). */
const BY_LAND: Readonly<Record<string, readonly string[]>> = (list as { FALLBACKS_BY_LAND?: Readonly<Record<string, readonly string[]>> }).FALLBACKS_BY_LAND ?? {};
/** The rows the field's painters are named for (src/world/marks/index.ts, installField): they are named on the register itself. */
const FIELD_ROWS: readonly WorldKind[] = ['number', 'health'];

/** A pack's list as it is committed, null where none is. */
function committed(pack: string): PackJson | null {
  const file = `public/assets/${pack}/pack.json`;
  return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as PackJson) : null;
}

let floors = false;
const lines: [WorldKind, string, string][] = [];
const held: PackJson[] = [];
/** Take off every painter this file named and let go of every pack it held. */
function clear(): void {
  if (floors) unregisterFloors();
  floors = false;
  for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
  for (const json of held.splice(0)) drop(json);
}
afterEach(clear);

/** Name a painter on the register, to be taken off after. */
const name = (kind: WorldKind, look: string, form: string, painter: WorldPainter): void => {
  lines.push([kind, look, form]);
  register(kind, look, form, painter);
};

/** The painters that ask no land's pack, named as fallbacks.test.ts names them (its fourth test). */
function nameShared(): void {
  registerFloors();
  floors = true;
  installMarks(name);
  const common = committed(SHARED)!;
  hold(common);
  held.push(common);
  expect(installField(), 'the committed shared pack holds the field\'s pictures').toBe(true);
  for (const kind of FIELD_ROWS) lines.push([kind, ANY, ANY]);
  const door = {
    paint: (pack: string, kind: WorldKind, look: string, form: string, painter: WorldPainter): void => {
      if (pack !== SHARED || heldBy(common, kind, look, form) || groupOfLine(common, kind, look, form) !== null) return;
      name(kind, look, form, painter);
    },
    frameInfo,
    ANY,
  };
  expect(installEffects(door)).toBeGreaterThan(0);
  expect(installRider(door)).toBeGreaterThan(0);
}

/**
 * The painters of a land's own pack, standing whole: every line the code names for it that it does not hold
 * back, and the plain painter for every look of its list that no line names. Answers how many were named.
 */
function nameLand(pack: string, json: PackJson): number {
  hold(json);
  held.push(json);
  const have = new Set<string>();
  const door = {
    paint: (of: string, kind: WorldKind, look: string, form: string, painter: WorldPainter): void => {
      if (of !== pack || heldBy(json, kind, look, form)) return;
      have.add(`${kind} ${look} ${form}`);
      name(kind, look, form, painter);
    },
    frameInfo,
    ANY,
  };
  installBodies(door);
  // registerFloors above already names the first floor. Observe later ground
  // lines at the production registration point; they aren't manifest looks.
  const floorLines = vi.spyOn(world, 'paint').mockImplementation((of, kind, look, form, painter) => {
    if (kind === 'ground' && of !== PACK) door.paint(of, kind, look, form, painter);
  });
  try { paintFloors(); } finally { floorLines.mockRestore(); }
  installEffects(door);
  installRider(door);
  for (const look of json.looks) {
    const key = `${look.kind} ${look.look} ${look.form}`;
    if (have.has(key)) continue;
    have.add(key);
    name(look.kind, look.look, look.form, () => {});
  }
  return have.size;
}

/** Every land of the data: its code, and the land with each of its levels as the list is asked by. */
const LANDS = levels.map((land) => {
  if (land.code === undefined) throw new Error(`the land ${land.number} of the data has no code`);
  return { code: land.code, scopes: [land.code, ...land.levels.map((row) => String(levelId({ land: land.number, level: row.level })))] };
});

describe('the stand-ins that are fallbacks in a land', () => {
  it('in each land the ids that leave the land\'s list once its committed pack stands, beyond those that leave with no land\'s pack, are the ids the list names for it, and each has left every level of it', () => {
    let some = 0;
    for (const land of LANDS) {
      const before = standInIdsLeft(land.code);
      nameShared();
      const mid = standInIdsLeft(land.code);
      // RED CONTROL: the painters of no land's pack take lines off, and leave lines on.
      expect(mid.size, land.code).toBeLessThan(before.size);
      expect(mid.size, land.code).toBeGreaterThan(0);
      const pack = packOf(land.code);
      const json = pack === SHARED ? null : committed(pack);
      if (json) expect(nameLand(pack, json), land.code).toBeGreaterThan(0);
      const after = land.scopes.map((at) => standInIdsLeft(at));
      const gone = [...mid].filter((id) => !after[0]!.has(id)).sort();
      some += gone.length;
      expect(gone, land.code).toEqual([...(BY_LAND[land.code] ?? [])].sort());
      if (!json) expect(gone, `${land.code}: no pack is committed`).toEqual([]);
      land.scopes.forEach((at, i) => { for (const id of gone) expect(after[i]!.has(id), `${at} ${id}`).toBe(false); });
      clear();
    }
    // The measure is no empty one: a committed pack takes a line off some land's list.
    expect(some).toBeGreaterThan(0);
  }, TEST_MS);

  it('the list names lands of the data, each id once and a stand-in of the file, no fallback of every land, and no id in every land', () => {
    const codes = LANDS.map((land) => land.code);
    for (const [code, ids] of Object.entries(BY_LAND)) {
      expect(codes, code).toContain(code);
      expect(new Set(ids).size, code).toBe(ids.length);
      for (const id of ids) {
        expect(STAND_INS.some((s) => s.id === id), `${code} ${id}`).toBe(true);
        expect(FALLBACKS, `${code} ${id}`).not.toContain(id);
        expect(codes.every((c) => (BY_LAND[c] ?? []).includes(id)), `${id} in every land`).toBe(false);
      }
    }
  });
});
