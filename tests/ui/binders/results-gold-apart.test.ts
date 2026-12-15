// TWO LINES OF GOLD IN SIGHT DO NOT STAND A LINE APART (the keeper's row O1822, the second screens' helper's: a
// fault of the results' fold, "two lines of gold a line apart"; it stands AS BUILT by its owner's pick, and no
// test of main names it). By its owner's yes of Dec 10, 2026, 6:49 AM MT: "the iPad at Text size 150, the
// results' gold: its window holds two lines and four fifths of a third, so the rule that rests whole rows shares
// the room left and the two lines in sight stand a line apart".
// THE CAUSE, as its owner reads it: a window that scrolls rests on whole rows (the lead's rule of Dec 6, 2026,
// 8:51 AM MT, (2)); where the foot cuts a line deep, the binder grows the rooms over it till the foot stands on
// the line before (LR494 (2)(h)), and with two lines in sight the ONE room between them takes all of it.
// WHAT THIS FILE ASKS, red on main 57b00891: in every carried file of Victory and of Defeat, bound as the page
// binds it, in every window that scrolls by the composer's own account, the room between two lines of gold that
// stand whole in sight is LESS THAN A LINE LESS THE SHARE A FOOT MAY SHOW (`LAST_ROW_SHOWS`, the plan's own
// third: a room in which a line would show two thirds of itself reads as a line missing).
// MY PICK of that measure (floor reader 2; its owner's to turn): its owner saw no fault where the lines "stand
// close" (the sideways phone at Text 100), and the measure passes those; what it names is printed with its
// figures, and every room over HALF a line beside it, not judged.
// THE WITNESS (green before and after): the carried files themselves, before any binder, hold no such room.
// WHICH WAY THE CURE LIES is its owner's: by his word not the binder's rule but the composer's window for the
// gold at that size, a carried file's change. No src and no carried file is changed by the commit that brings
// this file; no line of tests/ui/binders/results-near-fold.test.ts is moved: the walk below is copied from it
// (the ride ended, the files bound with as many weapons as their rows, the lines of a window).
// No number of the game is typed: the totals are the test's own figures.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { makeCore, WINDOW_NAMES, toDefeat } from '../../app/helpers';
import { weapons } from '../../../src/data/index';
import { stepHz } from '../../../src/sim/contract/ticks';
import { each, kids } from '../../../src/ui/bind';
import { LAST_ROW_SHOWS } from '../../../src/ui/binders/chest';
import { bind as bindResults, screens } from '../../../src/ui/binders/results';
import type { Composed } from '../../../src/ui/compose';
import { widths } from '../../../src/ui/own-words';
import { ITEMS } from '../../../src/ui/binders/store';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import type { State } from '../../../src/sim/contract/index';
import { carried, composedOf, G2_READS_FILES_MS, inRoomOf, isRing, roadOf, wonOf } from './g2-kit';

/** The moments of a weapon revealed, by the ending of their names (victory_weapon_revealed, defeat_weapon_revealed). */
const REVEALED = /weapon_revealed$/;
const ROWS_FORM = 'defeat_standard';
/** The time every weapon is held and the step between two totals, the test's own. */
const TEN = '0123456789'.length;
const HELD_S = TEN * TEN * TEN;
/** Less than this of a unit of the layout is the arithmetic's own. */
const HAIR = 1e-3;
/** How many faults a red test shows of all it found. */
const SHOWN = 12;
function ended(): { state: State; ui: ReturnType<ReturnType<typeof makeCore>['ui']> } {
  const core = makeCore(WINDOW_NAMES[0]!);
  core.act('menu.title.ride');
  core.step();
  toDefeat(core);
  const state = core.state()!;
  expect(state.run.end).not.toBeNull();
  return { state: structuredClone(state), ui: core.ui() };
}

const isRow = (el: LayoutElement): boolean => /^damage row [^,]*$/.test(el.name) && kids(el).length > 0;
const isPane = (el: LayoutElement): boolean => el.clip === 'y' || el.clip === true;
const worded = (el: LayoutElement): boolean => el.text_key !== undefined || el.text !== undefined || el.name_id !== undefined;
const IDS = Object.keys(weapons).sort();
/** A weapon the Store sells at a price: the first of the Store's own list (src/ui/binders/store.ts). */
const SOLD = ITEMS.find((i) => i.price !== null && IDS.includes(i.id))!.id;
interface Box { x: number; y: number; w: number; h: number }
const boxOf = (el: LayoutElement, dx = 0, dy = 0): Box => ({ x: (el.box?.[0] ?? 0) + dx, y: (el.box?.[1] ?? 0) + dy, w: el.box?.[2] ?? 0, h: el.box?.[3] ?? 0 });
/** A line of a window: the things that share a height of it (a name and its amount stand beside each other), a row of the damage whole. */
interface Line { names: string[]; row: boolean; top: number; foot: number }
/** The lines of a window from its top down, in the window's own units. */
function linesIn(pane: LayoutElement): Line[] {
  const things: Line[] = [];
  const walk = (el: LayoutElement, dy: number): void => {
    if (el.hidden === true) return;
    const box = boxOf(el, 0, dy);
    if (isRow(el) || worded(el)) { things.push({ names: [el.name], row: isRow(el), top: box.y, foot: box.y + box.h }); return; }
    for (const k of kids(el)) walk(k, box.y);
  };
  for (const k of kids(pane)) walk(k, 0);
  things.sort((p, q) => p.top - q.top || p.foot - q.foot);
  const out: Line[] = [];
  for (const t of things) {
    const last = out[out.length - 1];
    if (last !== undefined && !last.row && !t.row && t.top < last.foot - HAIR) { last.names.push(t.names[0]!); last.foot = Math.max(last.foot, t.foot); } else out.push({ ...t, names: [...t.names] });
  }
  return out;
}
interface Bound { at: string; family: string; /** A strip's form of the things won (./g2-kit.ts `wonOf`). */ form: boolean; elements: LayoutElement[]; composed: Composed; composedAs: LayoutElement[][] }
function boundAll(): Bound[] {
  const { state, ui } = ended();
  const all = screens.flatMap((screen) => carried(screen).map((c) => ({ screen, ...c })));
  const formOf = (family: string, size: string, like: string): LayoutFile | null => all.find((c) => c.moment === inRoomOf(like, ROWS_FORM) && c.family === family && c.size === size)?.file ?? null;
  return all.map((c) => {
    const most = [...each(c.file.elements)].filter(isRow).length;
    const own = structuredClone(state);
    const end = own.run.end!;
    const slot = own.build.weapons[0]!;
    own.stats.damageByWeapon = Object.fromEntries(IDS.slice(0, most).map((id, i) => [id, (most - i) * HELD_S]));
    own.build.weapons = IDS.slice(0, most).map((id) => ({ ...structuredClone(slot), item: id, since: end.tick - HELD_S * stepHz() }));
    const elements = structuredClone(c.file.elements);
    const form = isRing(c.moment) ? formOf(c.family, c.size, c.moment) : null;
    // A file of a weapon revealed is bound to a ride that revealed one the Store sells, as the page asks for it
    // (src/ui/flow.ts): both lines of the things won stand, the name and the price.
    // A strip's form (the keeper's row O3331) is bound as the page lays it: to the ride of the road's moment it
    // is laid over, which won as many things as the form has lines for (./g2-kit.ts `roadOf`, `wonOf`).
    const won = wonOf(c.screen, c.moment);
    const told = { ...ui, ...(REVEALED.test(roadOf(c.moment)) ? { revealedNow: SOLD } : {}), ...(won === null ? {} : { settled: won }) } as typeof ui;
    bindResults(elements, { screen: c.screen, state: own, ui: told, file: c.file, ...(form === null ? {} : { sibling: (m: string) => (m === ROWS_FORM ? form : null) }) });
    return { at: `${c.screen} ${c.moment} ${c.family}${c.size}`, family: c.family, form: won !== null, elements, composed: composedOf(c.file, elements), composedAs: [c.file.elements, ...(form === null ? [] : [form.elements])] };
  });
}
let kept: Bound[] | null = null;
const bound = (): Bound[] => (kept ??= boundAll());
/** The window of the bound file a scroll of the composer's account is: by its name. */
const paneOf = (b: Bound, name: string): LayoutElement => [...each(b.elements)].find((el) => el.name === name && isPane(el))!;

/** The lines of gold of a window, from its top down: by the composed files' own names of them. */
const goldIn = (pane: LayoutElement): Line[] => linesIn(pane).filter((l) => !l.row && l.names.some((n) => /^line /.test(n)));
/** The room between two lines of gold whole in sight, as a share of the upper line's height. */
interface Room { at: string; family: string; over: string; share: number; room: number; high: number; seen: number; gold: number }
function roomsOf(at: string, family: string, pane: LayoutElement): Room[] {
  const gold = goldIn(pane);
  const seen = gold.filter((l) => l.foot <= pane.box![3]! + HAIR);
  return seen.slice(1).map((l, i) => {
    const high = seen[i]!.foot - seen[i]!.top;
    return { at, family, over: seen[i]!.names[0]!, share: (l.top - seen[i]!.foot) / high, room: l.top - seen[i]!.foot, high, seen: seen.length, gold: gold.length };
  });
}
/** A line less the share a foot may show: the room that reads as a line missing (MY PICK, the head of this file). */
const APART = 1 - LAST_ROW_SHOWS;
const HALF = 2;
const tell = (r: Room): string => `${r.at}: under ${r.over} ${r.room.toFixed(1)} units of room for a line of ${r.high.toFixed(1)} (${r.share.toFixed(2)} of a line; ${r.seen} of ${r.gold} lines of gold whole in sight)`;

describe('two lines of gold in sight do not stand a line apart (O1822)', () => {
  // The words are measured as the page measures them: a row grows where its words ask a line more.
  beforeAll(async () => { await widths(); });

  it('THE WITNESS: the carried files a road names, before any binder, hold no such room between two lines of gold; a strip\'s form that holds one is closed by the binder', () => {
    const rooms: (Room & { form: boolean })[] = [];
    for (const b of bound()) for (const s of b.composed.scrolls) {
      const as = [...each(b.composedAs[0]!)].find((el) => el.name === s.name && isPane(el));
      if (as !== undefined) rooms.push(...roomsOf(`${b.at}: ${s.name}`, b.family, as).map((r) => ({ ...r, form: b.form })));
    }
    expect(rooms.length).toBeGreaterThan(0);
    expect(new Set(rooms.map((r) => r.family)).size).toBeGreaterThan(1);
    const apart = rooms.filter((r) => r.share >= APART - HAIR);
    // The planning's module spreads the lines of some strips' forms so (the keeper's row O3331): those the binder
    // closes (src/ui/binders/results.ts `closeGold`), and the test under this one holds every file bound.
    console.log(`the witness: ${rooms.length} rooms between two lines of gold in the carried files; ${apart.length} of ${APART.toFixed(2)} of a line or more, ${apart.filter((r) => r.form).length} of them in a strip's form:\n${apart.map(tell).join('\n')}`);
    expect(apart.filter((r) => !r.form).map(tell).slice(0, SHOWN)).toEqual([]);
  }, G2_READS_FILES_MS);

  it('BOUND AS THE PAGE BINDS IT, no two lines of gold whole in sight stand a line less a foot\'s share apart, in any window that scrolls', () => {
    const rooms: Room[] = [];
    let windows = 0;
    for (const b of bound()) for (const s of b.composed.scrolls) {
      const of = roomsOf(`${b.at}: ${s.name}`, b.family, paneOf(b, s.name));
      if (of.length > 0) windows++;
      rooms.push(...of);
    }
    const wide = rooms.filter((r) => r.share >= 1 / HALF - HAIR).sort((p, q) => q.share - p.share);
    const apart = wide.filter((r) => r.share >= APART - HAIR);
    console.log(`gold apart: ${windows} windows that scroll with two lines of gold or more whole in sight, ${rooms.length} rooms between them in ${new Set(rooms.map((r) => r.family)).size} families; ${apart.length} of ${APART.toFixed(2)} of a line or more; ${wide.length} of half a line or more:\n${wide.map(tell).join('\n')}`);
    expect(windows).toBeGreaterThan(0);
    expect(new Set(rooms.map((r) => r.family)).size).toBeGreaterThan(1);
    expect(apart.map(tell).slice(0, SHOWN)).toEqual([]);
  }, G2_READS_FILES_MS);
});
