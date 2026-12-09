// THE ROW OF THE FIVE STATUS MARKS OVER A FOE, THE SCENE'S HALF (the lead's order of Dec 8, 2026, 8:57 AM MT;
// the keeper's row O2055): "the scene lists ONE new item of the kind status for a living body that carries
// any of bleed, burn, chill, rot, shock of Enemy.shown ... Its look the words the body carries, with the
// stacks of Chill (the weapons builder's reader statusRow) ... Its place the row's foot, handed as the ONE top
// of the body as it walks and stands (your own restTopOf, as for the health mark) or the top of its health
// mark where it has one. No row over the body whose health the bar at the top shows ... Until the painter's
// piece is in, the item must draw nothing."
// The plan: game-plan/GAME-PLAN-systems.md l.182, "Icons sit in a short row above the foe and under a boss's
// bar". The marks' painter's line: work/reports/marks_painter.md l.9 (at 8f943a7d).
//
// WHAT THE ITEM SAYS (held below):
//  - kind `status`, the body's id, `size` its radius, `form` its form, of `flags` its untargetable alone;
//  - `look`: the body's words of the five in the row's one order (the rules' ROW_STATUSES, which is the
//    painter's STATUS_MARK_LOOKS), ONE space between them; the painter's own reader reads it back;
//  - `value`: the stacks of Chill that stand, as the rules' reader says them (statusRow), none without Chill;
//  - `x` the body's; `y` THE TOP the row's foot stands over: the top of its health mark as that picture lists
//    it where it has one, else the ONE top of the body as it walks and stands;
//  - none for the body whose health the bar at the top shows (the painter's statusRowStands says the three);
//  - listed after every health mark and before the rider, one a body;
//  - listed ONLY where a painter answers the look: with none the list is as it was, and the stand-in table
//    has no row for it.
// No number of the game is typed: the words are the rules' and the painter's by name, the stacks are read
// from the rules' reader, the lengths from what the test's own painters lay and from the scene's names.
import { afterEach, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { SHOWN_STATUSES } from '../../../src/sim/contract/index';
import type { Enemy, Overlay, SimEvent, State } from '../../../src/sim/contract/index';
import { ROW_STATUSES, addBleed, addBurn, addChill, addRot, addShock, statusRow } from '../../../src/sim/weapons/frame';
import { POSE_UNDER } from '../../../src/scenes/level/bodies';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLAG, FORMS_WITH_HEALTH, barAtTopShows, bodyLook } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { healthBarTop } from '../../../src/scenes/level/standin-style';
import { casesOf } from '../../../src/scenes/level/table';
import { ANY, lookFor, register, unregister } from '../../../src/world/index';
import { STATUS_MARK_LOOKS, statusRowOf, statusRowStands } from '../../../src/world/marks/status';
import type { WorldPainter } from '../../../src/contracts/world';
import { checkRows, rowSetting } from '../../sim/weapons/helper';
import { fireOf, firstOf, made, step } from '../../sim/weapons/made_loop';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack; its one ride is a few steps of the loop. */
const TEST_MS = 60_000;
const NONE: SimEvent[] = [];
/** What stands between two words of the row's look: the look's own grammar, said to the painter and the contract's keeper. */
const BETWEEN = ' ';
/** Two lengths are one within this: the sums of a float. */
const NEAR = 1e-9;
/** The rules' word of the Revive prompt (src/sim/contract/types.ts, Overlay), as no-bar-under-revive.test.ts names it. */
const REVIVE: Overlay['kind'] = 'revive';

/** Every set of the five but the empty one, each in the row's order. */
const SETS: string[][] = [];
for (let mask = 1; mask < 1 << ROW_STATUSES.length; mask++) SETS.push(ROW_STATUSES.filter((_, i) => (mask & (1 << i)) !== 0));
const lookOf = (words: readonly string[]): string => ROW_STATUSES.filter((w) => words.includes(w)).join(BETWEEN);
const ROW_LOOKS = SETS.map(lookOf);
const isRow = (it: DrawItem): boolean => it.kind === 'status' && ROW_LOOKS.includes(it.look);
/** The words a body may show that are none of the five. */
const OTHER_WORDS = SHOWN_STATUSES.filter((w) => !(ROW_STATUSES as readonly string[]).includes(w));

// The painters this file names, each taken back after its test.
const named: [kind: 'status' | 'enemy' | 'health', look: string, form: string][] = [];
function name(kind: 'status' | 'enemy' | 'health', look: string, form: string, painter: WorldPainter): void {
  register(kind, look, form, painter);
  named.push([kind, look, form]);
}
/** A painter answers every look of the row (the marks' painter's piece, stood in for by one that lays nothing). */
function paint(looks: readonly string[] = ROW_LOOKS): void {
  for (const look of looks) name('status', look, ANY, () => {});
}
afterEach(() => {
  for (const [kind, look, form] of named) unregister(kind, look, form);
  named.length = 0;
});

interface Bed { state: State; model: SceneModel; list(): DrawItem[]; rows(): DrawItem[]; rowOf(e: Enemy): DrawItem | undefined; plain: Enemy; living: Enemy[] }
function bed(): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const model = new SceneModel();
  model.tick(state, NONE);
  const first = model.list(state, 0);
  const shown = new Set(first.filter((it) => it.kind === 'enemy').map((it) => it.id));
  const marked = new Set(first.filter((it) => it.kind === 'status').map((it) => it.id));
  const living = state.enemies.filter((e) => !e.gone && shown.has(e.id));
  // A plain living body in view that carries no mark of its own.
  const plain = living.find((e) => e.form === 'regular' && !marked.has(e.id))!;
  const list = (): DrawItem[] => copy(model.list(state, 0));
  const rows = (): DrawItem[] => list().filter(isRow);
  return { state, model, list, rows, rowOf: (e) => rows().find((it) => it.id === e.id), plain, living };
}
/** The body shows these words beside what it showed (a body of the bed is frozen). */
const show = (e: Enemy, words: readonly string[]): void => { e.shown = [...(e.shown ?? []).filter((w) => !(ROW_STATUSES as readonly string[]).includes(w)), ...words] as NonNullable<Enemy['shown']>; };
const ownOf = (list: DrawItem[], e: Enemy): DrawItem => list.find((it) => it.kind === 'enemy' && it.id === e.id && !it.windPart)!;

describe('O2055: the row of a body\'s status marks, the scene\'s item', () => {
  it('the row\'s order is one: the rules\' five are the painter\'s five in his order; the stand-in table has no row for any look of it', () => {
    expect([...ROW_STATUSES]).toEqual([...STATUS_MARK_LOOKS]);
    expect(ROW_LOOKS.length).toBeGreaterThan(ROW_STATUSES.length);
    expect(new Set(ROW_LOOKS).size).toBe(ROW_LOOKS.length);
    const table = casesOf('status').map(([look]) => look);
    for (const look of ROW_LOOKS) expect(table.includes(look), look).toBe(false);
  }, TEST_MS);

  it('RED CONTROL: a body with none of the five bears no row, painted or not; nor one that shows other words alone', () => {
    const b = bed();
    expect(b.plain.shown).toBeUndefined();
    expect(b.rows()).toEqual([]);
    paint();
    expect(b.rows()).toEqual([]);
    expect(OTHER_WORDS.length).toBeGreaterThan(0);
    b.plain.shown = [...OTHER_WORDS];
    expect(b.rows()).toEqual([]);
  }, TEST_MS);

  it('a living body with any of the five bears ONE: its id, its place across, its radius, its form, its words; no stacks without Chill\'s', () => {
    paint();
    const b = bed();
    const e = b.plain;
    const words = [ROW_STATUSES[0]!, ROW_STATUSES[ROW_STATUSES.length - 1]!];
    e.shown = words;
    const list = b.list();
    const rows = list.filter(isRow);
    expect(rows.length).toBe(1);
    const own = ownOf(list, e);
    const row = rows[0]!;
    expect({ id: row.id, x: row.x, size: row.size, form: row.form, look: row.look, flags: row.flags }).toEqual({ id: e.id, x: own.x, size: e.radius, form: e.form, look: lookOf(words), flags: 0 });
    expect(row.value).toBe(statusRow(e, b.state.clock.tick).chill);
    expect(row.state).toBeUndefined();
    expect(row.until).toBeUndefined();
    expect(row.stateSince).toBeUndefined();
    // Of the body's flags its untargetable alone, as its health mark says it.
    e.targetable = false;
    expect(b.rowOf(e)!.flags).toBe(FLAG.untargetable);
  }, TEST_MS);

  it('every set of the five gives its one look, the words in the row\'s order whatever order the body shows them in and whatever else it shows; the painter\'s reader reads it back', () => {
    paint();
    const b = bed();
    const e = b.plain;
    for (const set of SETS) {
      e.shown = [...OTHER_WORDS, ...set].reverse() as NonNullable<Enemy['shown']>;
      const rows = b.rows();
      expect(rows.length, set.join(BETWEEN)).toBe(1);
      expect(rows[0]!.look).toBe(set.join(BETWEEN));
      expect(statusRowOf(rows[0]!.look.split(BETWEEN))).toEqual(set);
    }
  }, TEST_MS);

  it('WHERE IT STANDS, with no painter of a body or a mark: over the stand-in body\'s own top; over the top of its health mark where the picture lists one; none for the body the bar at the top shows', () => {
    paint();
    const b = bed();
    for (const e of b.living) show(e, [ROW_STATUSES[0]!]);
    const list = b.list();
    const seen = new Set<string>();
    for (const e of b.living) {
      const own = ownOf(list, e);
      const mark = list.find((it) => it.kind === 'health' && it.id === e.id);
      const rows = list.filter((it) => isRow(it) && it.id === e.id);
      const stands = statusRowStands(barAtTopShows(b.state, e.id), mark !== undefined);
      seen.add(stands);
      if (stands === 'under-bar') { expect(rows, `${e.form} ${e.id}`).toEqual([]); continue; }
      expect(rows.length, `${e.form} ${e.id}`).toBe(1);
      expect(rows[0]!.x).toBe(own.x);
      // Over a stand-in body: its disc's top, its radius over its place. Over its stand-in mark: the mark's top.
      const top = stands === 'over-mark' ? healthBarTop(e.form === 'namedElite', e.radius) : e.radius;
      expect(Math.abs(rows[0]!.y - (own.y - top)), `${stands}, ${e.form} ${e.id}`).toBeLessThanOrEqual(NEAR);
      if (mark) expect(rows[0]!.y).toBeLessThan(mark.y);
    }
    expect([...seen].sort()).toEqual(['over-body', 'over-mark', 'under-bar']);
    // The forms with health that no bar at the top shows each bear a mark and a row over it.
    expect(b.living.some((e) => FORMS_WITH_HEALTH.includes(e.form) && !barAtTopShows(b.state, e.id))).toBe(true);
  }, TEST_MS);

  it('over a PAINTED body with no health mark: the ONE top of the body as it walks and stands, the same in a picture that draws it lower', () => {
    paint();
    const b = bed();
    const e = b.plain;
    const look = bodyLook(e.body).id;
    // The test's own body: a picture whose foot is the body's place, so its height is its top over the place.
    // As it walks it is HIGH on one step and LOW on the next; as it stands it is LOW.
    const HIGH = 3;
    const LOW = 2;
    name('enemy', look, e.form, (item, sink) => {
      const high = item.speed === 0 ? LOW : Math.floor(sink.now ?? 0) % 2 === 0 ? HIGH : LOW;
      sink.picture?.('status-row.test', item.x, item.y, item.size, item.size * high, 0, 0xffffff, 1, 0.5, 1);
    });
    expect(lookFor('enemy', look, e.form)).not.toBeNull();
    e.shown = [ROW_STATUSES[0]!];
    const ys: number[] = [];
    // Bound: two pictures, a step apart: one of them draws the body LOW.
    for (let k = 0; k < 2; k++) {
      const list = b.list();
      const own = ownOf(list, e);
      const row = list.find((it) => isRow(it) && it.id === e.id)!;
      expect(row).toBeDefined();
      ys.push(own.y - row.y);
      b.state.clock.tick += 1;
    }
    expect(Math.abs(ys[0]! - e.radius * HIGH)).toBeLessThanOrEqual(NEAR);
    expect(ys[1]).toBe(ys[0]);
  }, TEST_MS);

  it('over a PAINTED health mark: the top of what its painter lays, where the picture lists the mark', () => {
    paint();
    const b = bed();
    const e = b.living.find((o) => FORMS_WITH_HEALTH.includes(o.form) && !barAtTopShows(b.state, o.id))!;
    expect(e).toBeDefined();
    // The test's own mark: a picture about the mark's middle, TALL of the body's radius high.
    const TALL = 0.5;
    name('health', ANY, ANY, (item, sink) => {
      sink.picture?.('status-row.test', item.x, item.y, item.size, item.size * TALL, 0, 0xffffff, 1, 0.5, 0.5);
    });
    show(e, [ROW_STATUSES[0]!]);
    const list = b.list();
    const mark = list.find((it) => it.kind === 'health' && it.id === e.id)!;
    const row = list.find((it) => isRow(it) && it.id === e.id)!;
    expect(mark).toBeDefined();
    expect(row).toBeDefined();
    expect(Math.abs(row.y - (mark.y - (e.radius * TALL) / 2))).toBeLessThanOrEqual(NEAR);
  }, TEST_MS);

  it('while the Revive prompt is up no row is listed, for a body with a health mark or for a plain foe (the lead\'s ruling of Dec 8, 2026, 10:53 AM MT; no-status-row-under-revive.test.ts holds the steps)', () => {
    paint();
    const b = bed();
    const e = b.living.find((o) => FORMS_WITH_HEALTH.includes(o.form) && !barAtTopShows(b.state, o.id))!;
    show(e, [ROW_STATUSES[0]!]);
    show(b.plain, [ROW_STATUSES[0]!]);
    expect(b.rowOf(e)).toBeDefined();
    expect(b.rowOf(b.plain)).toBeDefined();
    b.state.run.overlay = { kind: REVIVE, inputFrom: b.state.run.gateTick };
    const list = b.list();
    expect(list.some((it) => it.kind === 'health')).toBe(false);
    expect(list.filter(isRow).map((it) => it.id)).toEqual([]);
  }, TEST_MS);

  it('the rows lie after every health mark and before the rider, one a body', () => {
    paint();
    const b = bed();
    for (const e of b.living) show(e, [ROW_STATUSES[0]!]);
    const list = b.list();
    const rows = list.filter(isRow);
    expect(rows.length).toBeGreaterThan(1);
    expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length);
    const lastMark = list.map((it) => it.kind).lastIndexOf('health');
    const rider = list.findIndex((it) => it.kind === 'rider');
    expect(lastMark).toBeGreaterThanOrEqual(0);
    expect(rider).toBeGreaterThan(lastMark);
    for (const r of rows) {
      const at = list.indexOf(r);
      expect(at).toBeGreaterThan(lastMark);
      expect(at).toBeLessThan(rider);
    }
  }, TEST_MS);

  it('none for a body that is gone, and none for one under ground', () => {
    paint();
    const b = bed();
    const e = b.plain;
    e.shown = [ROW_STATUSES[0]!];
    expect(b.rows().length).toBe(1);
    e.pose = POSE_UNDER;
    expect(b.rows()).toEqual([]);
    delete e.pose;
    expect(b.rows().length).toBe(1);
    e.gone = true;
    expect(b.rows()).toEqual([]);
  }, TEST_MS);

  it('listed ONLY where a painter answers the look: with none the list is as it was; with one look answered, that look alone', () => {
    const b = bed();
    const before = b.list();
    for (const e of b.living) show(e, ROW_STATUSES);
    expect(b.list()).toEqual(before);
    for (const e of b.living) show(e, [ROW_STATUSES[0]!]);
    b.plain.shown = [ROW_STATUSES[1]!];
    expect(b.list()).toEqual(before);
    paint([lookOf([ROW_STATUSES[1]!])]);
    const rows = b.rows();
    expect(rows.map((r) => r.id)).toEqual([b.plain.id]);
    expect(b.list().length).toBe(before.length + 1);
  }, TEST_MS);

  it('takes nothing else from the list and moves nothing in it', () => {
    paint();
    const b = bed();
    const before = b.list();
    for (const e of b.living) show(e, ROW_STATUSES);
    const after = b.list();
    expect(after.filter(isRow).length).toBeGreaterThan(0);
    expect(after.filter((it) => !isRow(it))).toEqual(before);
  }, TEST_MS);

  it('ON THE RULES\' OWN LOOP: the five laid by the weapons\' own hand, a step: the look is what the rules\' reader says stands, the value its stacks of Chill', () => {
    paint();
    const SOURCE = 'greatsword';
    const check = checkRows(SOURCE)[0]!;
    const basis = rowSetting('w_greatsword_damage', check);
    const foe = firstOf('Swarmer');
    const m = made(foe.level, { id: SOURCE, rank: check.rank, form: check.form });
    const { state, ctx } = m.sim;
    const at = state.rider.pos;
    const off = Math.min(state.view.w, state.view.h) / 4;
    const spawn = (dx: number): Enemy => {
      const e = m.modules.enemies.spawn(state, ctx, { body: foe.body, form: 'regular', pos: { x: at.x + dx, y: at.y }, hpMult: 1, hp: null, slot: -1 });
      m.put.push(e);
      return e;
    };
    const all = spawn(off);
    const chilled = spawn(-off);
    const f = fireOf(m);
    // One stack fewer than a Freeze needs: the most that stand (the weapons' test holds it).
    const stacks = settingNumber('status_chill_stacks_to_freeze') - 1;
    expect(stacks).toBeGreaterThan(1);
    addBleed(f, all, basis, settingNumber('status_bleed_s'));
    addBurn(f, all, basis);
    addChill(f, all);
    addRot(f, all, settingNumber('status_rot_s'));
    addShock(f, all);
    addChill(f, chilled, stacks);
    const events = step(m);
    const model = new SceneModel();
    model.tick(state, events);
    const list = copy(model.list(state, 0));
    for (const [e, most] of [[all, 1], [chilled, stacks]] as const) {
      const read = statusRow(e, state.clock.tick);
      expect(read.stand.length, String(e.id)).toBeGreaterThan(0);
      expect(read.chill).toBe(most);
      const rows = list.filter((it) => isRow(it) && it.id === e.id);
      expect(rows.length, String(e.id)).toBe(1);
      expect(rows[0]!.look).toBe(read.stand.join(BETWEEN));
      expect(rows[0]!.value).toBe(read.chill);
    }
    expect(statusRow(all, state.clock.tick).stand).toEqual([...ROW_STATUSES]);
  }, TEST_MS);
});
