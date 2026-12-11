// THE WEAPONS' TRACE IS A FALLBACK, AND THE SCENE'S LIST DOES NOT YET SAY SO (the keeper's row O2752, the scene's
// builder's own by his mail of Dec 10, 2026, 11:39 AM MT: "a row for after the round, mine: level.weapon.trace
// into FALLBACKS of src/scenes/level/standins.ts").
//
// WHAT STANDS WHERE THIS FILE FAILS. No player sees a difference. The register of parts reads FALLBACKS from the
// text of src/scenes/level/standins.ts (pipeline/parts.mjs): a stand-in that a painter answers for wholly
// wherever its pack stands is a fallback there, not a stand-in still owed. The trace of a weapon's hit is laid by
// the effects' painters in every case since the join 932aadc7 (tests/scenes/level/fallbacks.test.ts l.81 to l.88
// says so and holds the id aside in a list of its own, NOT_YET_SAID, "because that round takes no line of src;
// it leaves this list for FALLBACKS of standins.ts in the scene's next head"). So the register counts one
// stand-in more than a player can meet, until the source says it.
//
// THE MEASURE (the first test, green on main): with no painter named the id is on the live list of any land; with
// every painter that asks no land's pack named as the game names it, over the committed shared pack, it has left
// the list of every land that held it. That is the same bed as tests/scenes/level/fallbacks.test.ts makes, made
// here again because that file is the scene's builder's and gives none of it out.
// THE RED (the two after it): FALLBACKS names the id, its line says the fallback's word, and the list for the
// register says it. The cure is the scene's builder's: the id into FALLBACKS and the word into its line, and in
// the same hand-in the id out of NOT_YET_SAID of his own test. No file of src is moved here.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { FIRST_LAND, LAND_FLOORS } from '../../../src/scenes/level/lands';
import { FALLBACKS, FALLBACK_WORD, STAND_INS, standInsMarkdown } from '../../../src/scenes/level/standins';
import { standInIdsLeft } from '../../../src/scenes/level/table';
import type { WorldKind, WorldPainter } from '../../../src/contracts/world';
import { installEffects } from '../../../src/world/effects/index';
import { registerFloors, unregisterFloors } from '../../../src/world/floors/index';
import { ANY, SHARED, register, unregister } from '../../../src/world/index';
import { installField, installMarks } from '../../../src/world/marks/index';
import { installRider } from '../../../src/world/rider/index';
import { drop, frameInfo, groupOfLine, heldBy, hold } from '../../../src/world/sheets/pack';
import type { PackJson } from '../../../src/world/sheets/pack';

/** The limit of a test of this file, in milliseconds: it reads the committed shared pack's list and rides no loop. */
const READS_A_PACK_MS = 60_000;
/** The stand-in of the row: the trace of a weapon's hit (src/scenes/level/standins.ts; table.ts names it for a weapon's shape and trace). */
const TRACE = 'level.weapon.trace';
/** The rows the field's painters are named for (src/world/marks/index.ts, installField): named on the register itself. */
const FIELD_ROWS: readonly WorldKind[] = ['number', 'health'];

let floors = false;
const lines: [WorldKind, string, string][] = [];
let held: PackJson | null = null;
afterEach(() => {
  if (floors) unregisterFloors();
  floors = false;
  for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
  if (held) drop(held);
  held = null;
});

/** Name a painter on the register, to be taken off after the test. */
const name = (kind: WorldKind, look: string, form: string, painter: WorldPainter): void => {
  lines.push([kind, look, form]);
  register(kind, look, form, painter);
};

/**
 * Every painter that asks no land's pack, named as the game names it (src/world/index.ts, install): the floors',
 * the marks', and over the committed shared pack the field's, the effects' and the rider's, each line where that
 * pack does not hold it back and keeps it in no group.
 */
function nameAll(): void {
  registerFloors();
  floors = true;
  installMarks(name);
  const common = JSON.parse(readFileSync(`public/assets/${SHARED}/pack.json`, 'utf8')) as PackJson;
  hold(common);
  held = common;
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

/** Any land, then each land by its own cases (table.ts, standInCases). */
const SCOPES = [undefined, FIRST_LAND, ...LAND_FLOORS.map((floor) => floor.land)];
const listed = (): Set<string>[] => SCOPES.map((at) => standInIdsLeft(at));

describe('the trace of a weapon\'s hit (row O2752)', () => {
  it('THE MEASURE: with no painter named it is on the live list of any land; with every painter that asks no land\'s pack named as the game names it, it has left the list of every land', () => {
    const before = listed();
    // RED CONTROL: a page with no pack: the stand-in is owed in every scope.
    SCOPES.forEach((at, i) => expect(before[i]!.has(TRACE), at ?? 'any land').toBe(true));
    nameAll();
    const after = listed();
    SCOPES.forEach((at, i) => expect(after[i]!.has(TRACE), at ?? 'any land').toBe(false));
    // The measure is no empty one: another stand-in that no painter answers for stays on the list.
    expect(after[0]!.size, 'any land').toBeGreaterThan(0);
  }, READS_A_PACK_MS);

  it('so it is a fallback: FALLBACKS of the scene\'s stand-ins names it, once', () => {
    expect(STAND_INS.map((s) => s.id)).toContain(TRACE);
    expect(FALLBACKS.filter((id) => id === TRACE)).toEqual([TRACE]);
  }, READS_A_PACK_MS);

  it('its line says the fallback\'s word in what ends it, and the list for the register names it among the fallbacks', () => {
    const line = STAND_INS.find((s) => s.id === TRACE);
    expect(line, TRACE).toBeDefined();
    expect(line!.endsWhen.includes(FALLBACK_WORD), line!.endsWhen).toBe(true);
    expect(standInsMarkdown()).toContain(`- \`${TRACE}\``);
  }, READS_A_PACK_MS);
});
