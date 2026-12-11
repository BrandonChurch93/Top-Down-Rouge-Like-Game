// The stand-ins that are FALLBACKS (the lead's row of Dec 6, 2026, 1:04 AM MT, on the mapper's read of the
// trial head: "standins.ts l.14 still lists level.ground, and its words end at the painted floor of LA1,
// which stands in the pack (floor-la1) and is answered by src/world/floors. So land 1 counts one stand-in
// that no player sees ... is that line still drawn on any page a player can reach, or only on a page with
// no pack? If only with no pack: word or mark the list so the count's tool (the mapper's) can tell a
// fallback from a stand-in").
// MEASURED here: with the floors' painter named for the grounds its pack names (src/world/floors,
// registerFloors: the same lands `paintFloors` names with the pack), the ground of every window of a level
// of the first land is the painter's, the stand-in lays no part of it and `level.ground` has left the
// scene's live list; with no painter named (a pack that did not load, a page with no pack) the stand-in
// lays it. So the line is drawn only where the pack does not stand: a fallback, and marked so by name.
// THE LOOK SAMPLE (the lead's sc44 of Dec 9, 2026, 1:51 PM MT: "if it is painted already and the register lags,
// strike it from its stand-in list with the proof (the test or the still)"; his sc46 of 2:26 PM: nine rows, "you
// lay the nine in your list and run npm run parts in your own head ... where my words of sc45 on lines of
// PARTS.json read otherwise, the tool wins"; "the word says who lays the part, not that its look is finished").
// The tool counts no line of the scene built (tests/tools/parts-rule.test.ts l.267 to l.270: no rule holds the
// kind), so the nine are fallbacks, and the three the marks lay with no pack at all are named so among them.
// MEASURED here: with the marks' painters named and no pack held, the ids that leave the live list of every land
// are the fallbacks the list names as asking no pack, and no other (the marks' painter's own proof is
// tests/world/marks/sample-standins.test.ts); with every painter that asks no land's pack named as the game
// names it (the floors', the marks', the field's, the effects' and the rider's over the committed shared pack),
// the ids that leave are the fallbacks and the one line named here as not yet said; with none named each is on
// the list.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import type { State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { FIRST_LAND, LAND_FLOORS } from '../../../src/scenes/level/lands';
import { SceneModel } from '../../../src/scenes/level/model';
import { groundStandIn } from '../../../src/scenes/level/parts';
import * as list from '../../../src/scenes/level/standins';
import { FALLBACKS, FALLBACK_WORD, STAND_INS, standInsMarkdown } from '../../../src/scenes/level/standins';
import { layItem, standInIdsLeft } from '../../../src/scenes/level/table';
import type { WorldKind, WorldPainter } from '../../../src/contracts/world';
import { installEffects } from '../../../src/world/effects/index';
import { registerFloors, unregisterFloors } from '../../../src/world/floors/index';
import { ANY, SHARED, register, unregister } from '../../../src/world/index';
import { installField, installMarks } from '../../../src/world/marks/index';
import { installRider } from '../../../src/world/rider/index';
import { drop, frameInfo, groupOfLine, heldBy, hold } from '../../../src/world/sheets/pack';
import type { PackJson } from '../../../src/world/sheets/pack';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
/** The stand-in of the first land's floor, by the scene's own word. */
const GROUND = groundStandIn(FIRST_LAND);

/** The ground's item of the demo state, a level of the first land, in a window. */
function groundOf(window: string): { state: State; ground: DrawItem } {
  // The bed tests no view: its body is laid at no view, by name.
  const state = demoScene(aspectOf(window), undefined, ZOOM_NONE).state;
  const model = new SceneModel();
  model.tick(state, []);
  const ground = copy(model.list(state, 0)).find((it) => it.kind === 'ground')!;
  return { state, ground };
}

let named = false;
/** The lines the second bed named, to be taken off again; whether it holds the shared pack. */
const lines: [WorldKind, string, string][] = [];
let held: PackJson | null = null;
afterEach(() => {
  if (named) unregisterFloors();
  named = false;
  for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
  if (held) drop(held);
  held = null;
});

/** The fallbacks the list names as asking no pack, read as they come: a list that names none reads as none. */
const NO_PACK: readonly string[] = (list as { FALLBACKS_NO_PACK?: readonly string[] }).FALLBACKS_NO_PACK ?? [];
/**
 * The lines that leave with these painters too and are not yet said: none now. The health mark
 * (level.enemy.health) was the first held here (the lead's sc46: nine rows; it is the field's with the digits);
 * it has left this list for FALLBACKS of standins.ts (the keeper's row O534, Dec 11, 2026;
 * tests/scenes/level/health-fallback.test.ts holds it there). The shots left it before (the effects' painter's
 * yes of Dec 9, 2026, 3:10 PM MT).
 *
 * The weapons' trace (level.weapon.trace) was the second, from the join 932aadc73663e2912df2035289db7c95cc6d1c49
 * on (the landing builder's lb66 of Dec 10, 2026, 11:24 AM MT): the effects' painter's line there names a painter
 * for the two fusions that waited on a look (stormward_snares, frostfire_maelstrom; on main 57b00891
 * src/world/effects/index.ts, WAITS_ON_A_LOOK), so every case of the id has a painter where the shared pack
 * stands. MEASURED on main: those two cases alone stay open; at the join: none. It was held here because that
 * round took no line of src; it has left this list for FALLBACKS of standins.ts (the keeper's row O2752, Dec 10,
 * 2026; tests/scenes/level/weapon-trace-fallback.test.ts holds it there).
 */
const NOT_YET_SAID: readonly string[] = [];
/** The rows the field's painters are named for (src/world/marks/index.ts, installField): they are named on the register itself. */
const FIELD_ROWS: readonly WorldKind[] = ['number', 'health'];

/** Name a painter on the register, to be taken off after the test. */
const name = (kind: WorldKind, look: string, form: string, painter: WorldPainter): void => {
  lines.push([kind, look, form]);
  register(kind, look, form, painter);
};

/**
 * Name the painters that stand with the shared pack as the game names them (src/world/index.ts, install), over
 * the committed pack: the field's; the effects' and the rider's, each line where that pack does not hold it back
 * and keeps it in no group (a group's lines stand with the group's sheets alone).
 */
function nameShared(): void {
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
const left = (before: Set<string>[], after: Set<string>[], i: number): string[] => [...before[i]!].filter((id) => !after[i]!.has(id)).sort();

describe('the stand-ins that are fallbacks', () => {
  it('names each fallback once among the stand-ins, the first land\'s ground among them, and its words say the word', () => {
    const ids = STAND_INS.map((s) => s.id);
    expect(new Set(FALLBACKS).size).toBe(FALLBACKS.length);
    for (const id of FALLBACKS) expect(ids, id).toContain(id);
    expect(FALLBACKS).toContain(GROUND);
    for (const s of STAND_INS) expect(s.endsWhen.includes(FALLBACK_WORD), s.id).toBe(FALLBACKS.includes(s.id));
    // The list for the register says them too, each by its id.
    for (const id of FALLBACKS) expect(standInsMarkdown()).toContain(`- \`${id}\``);
  }, TEST_MS);

  it('the first land\'s ground: the stand-in lays it where no painter is named, and lays nothing of it where the floors\' painter is; then it has left the live list, and it alone', () => {
    for (const window of PHASE_1_WINDOWS) {
      const { ground } = groundOf(window);
      expect(ground.look, window).toBe(FIRST_LAND);
      // RED CONTROL: no painter (a pack that did not load): the stand-in's parts, and the id on the live list.
      const bare = recorder();
      expect(layItem(ground, bare.sink), window).toBe(false);
      expect(bare.parts.length, window).toBeGreaterThan(0);
      const before = standInIdsLeft(FIRST_LAND);
      expect(before.has(GROUND), window).toBe(true);
      // The floors' painter named as its pack names it: the painter lays the ground, the stand-in no part.
      registerFloors();
      named = true;
      // What is laid while the painter is at work is the painter's (table.ts, layItem, `painting`); what is
      // laid outside it would be a stand-in's.
      const painted = recorder();
      let painting = false;
      let ownAtStart = -1;
      let ownAtEnd = -1;
      const count = (): number => painted.parts.length + painted.pictures.length;
      expect(layItem(ground, painted.sink, (on) => { painting = on; if (on) ownAtStart = count(); else ownAtEnd = count(); }), window).toBe(true);
      expect(painting, window).toBe(false);
      expect([ownAtStart, ownAtEnd], `${window}: nothing before the painter and nothing after it`).toEqual([0, count()]);
      expect(painted.pictures.length, window).toBeGreaterThan(0);
      expect(bare.pictures, window).toEqual([]);
      const after = standInIdsLeft(FIRST_LAND);
      expect([...before].filter((id) => !after.has(id)), window).toEqual([GROUND]);
      unregisterFloors();
      named = false;
    }
  }, TEST_MS);
});

describe('the stand-ins the look sample found laid by a painter', () => {
  it('names apart the fallbacks the marks\' painters lay with no pack at all: with them named, and no pack held, those ids leave the list of every land and no other; with none named each is on it', () => {
    const before = listed();
    installMarks(name);
    const after = listed();
    const gone = left(before, after, 0);
    // The painters are named and lines leave: the measure is no empty one.
    expect(gone.length, 'any land').toBeGreaterThan(0);
    expect([...NO_PACK].sort(), 'any land').toEqual(gone);
    SCOPES.forEach((at, i) => expect(left(before, after, i), at ?? 'any land').toEqual(NO_PACK.filter((id) => before[i]!.has(id)).sort()));
    // Each once, and a fallback of the list.
    expect(new Set(NO_PACK).size).toBe(NO_PACK.length);
    for (const id of NO_PACK) expect(FALLBACKS, id).toContain(id);
  }, TEST_MS);

  it('every painter that asks no land\'s pack named as the game names it: the ids that leave the list of every land are the fallbacks and the lines not yet said, and no other', () => {
    const before = listed();
    // RED CONTROL: no painter named (a page with no pack): every fallback is on the list of any land.
    for (const id of FALLBACKS) expect(before[0]!.has(id), id).toBe(true);
    registerFloors();
    named = true;
    installMarks(name);
    nameShared();
    const after = listed();
    const said = [...FALLBACKS, ...NOT_YET_SAID];
    expect(new Set(said).size).toBe(said.length);
    SCOPES.forEach((at, i) => expect(left(before, after, i), at ?? 'any land').toEqual(said.filter((id) => before[i]!.has(id)).sort()));
  }, TEST_MS);
});
