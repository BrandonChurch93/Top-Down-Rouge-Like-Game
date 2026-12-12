// AT THE END OF A SCROLL NO BARE BAND STANDS UNDER THE LAST ROW (the lead's ruling of Dec 9, 2026, 10:08 AM MT,
// s2l (7), O2315: "at the end of a scroll the room under the last row is no more than the room over the first
// row at rest. A small row, yours, a failing test first"; his word of the same mail: "If the rule that adds the
// foot serves something, name it"). WHAT THE FOOT SERVES: his rule of Dec 6, 2026, 8:51 AM MT, (2), "what
// scrolls rests on whole rows at its start and its end": a list was made longer by a thing of no colour so that
// the window's top at the scroll's end stands on a row's top, and the room it added stood bare under the last
// row (up to 182 px). BOTH RULES HOLD (my pick, by his rule 24 of Dec 9, 1:08 PM MT): the room goes to the
// things the window shows at the scroll's end, alike, as the rows over the fold grow at its start (LR494 (2)(h)).
// Held here, on the binder as the page calls it, in every carried file of Victory and of Defeat with as many
// weapons as its rows, in every window that scrolls by the composer's own account (`scrolls`): the list moved
// to its end, the window's foot stands no further under the foot of the last row than the window's top stands
// over the first row with the list at its start. (No row cut at either rest: tests/ui/binders/
// results-sum-in-view.test.ts, as before.)
// No number of the game is typed: the totals are the test's own figures.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { makeCore, WINDOW_NAMES, toDefeat } from '../../app/helpers';
import { weapons } from '../../../src/data/index';
import { stepHz } from '../../../src/sim/contract/ticks';
import { each, kids } from '../../../src/ui/bind';
import { DEEDS_FORM, bind as bindResults, screens } from '../../../src/ui/binders/results';
import type { Composed } from '../../../src/ui/compose';
import { widths } from '../../../src/ui/own-words';
import { ITEMS } from '../../../src/ui/binders/store';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import type { State } from '../../../src/sim/contract/index';
import { carried, composedOf, FAMILIES, G2_READS_FILES_MS, calmOf, inRoomOf, overOf, wonOf } from './g2-kit';

const RING = 'defeat_boss_ring';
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
/** The rows of a window, in the window's own units from its top: a row of the damage whole, every other shown thing with words by itself. */
function rowsIn(pane: LayoutElement): { name: string; top: number; foot: number }[] {
  const out: { name: string; top: number; foot: number }[] = [];
  const walk = (el: LayoutElement, dy: number): void => {
    if (el.hidden === true) return;
    const box = boxOf(el, 0, dy);
    if (isRow(el) || worded(el)) { out.push({ name: el.name, top: box.y, foot: box.y + box.h }); return; }
    for (const k of kids(el)) walk(k, box.y);
  };
  for (const k of kids(pane)) walk(k, 0);
  return out;
}

interface Bound { at: string; family: string; elements: LayoutElement[]; composed: Composed; composedAs: LayoutElement[][] }
function boundAll(): Bound[] {
  const { state, ui } = ended();
  // The form of a deed's row (row O1789) is no tree a player sees: the binder takes its row alone
  // (src/ui/binders/results.ts `DEEDS_FORM`; tests/ui/binders/results-deed-lines.test.ts holds what it lays).
  const all = screens.flatMap((screen) => carried(screen).filter((c) => !Object.values(DEEDS_FORM).includes(c.moment)).map((c) => ({ screen, ...c })));
  const formOf = (family: string, size: string, like: string): LayoutFile | null => all.find((c) => c.moment === inRoomOf(like, ROWS_FORM) && c.family === family && c.size === size)?.file ?? null;
  return all.map((c) => {
    const most = [...each(c.file.elements)].filter(isRow).length;
    const own = structuredClone(state);
    const end = own.run.end!;
    const slot = own.build.weapons[0]!;
    own.stats.damageByWeapon = Object.fromEntries(IDS.slice(0, most).map((id, i) => [id, (most - i) * HELD_S]));
    own.build.weapons = IDS.slice(0, most).map((id) => ({ ...structuredClone(slot), item: id, since: end.tick - HELD_S * stepHz() }));
    const elements = structuredClone(c.file.elements);
    const form = calmOf(c.moment) === RING ? formOf(c.family, c.size, c.moment) : null;
    // A file of a weapon revealed is bound to a ride that revealed one the Store sells, as the page asks for it
    // (src/ui/flow.ts): both lines of the things won stand, the name and the price.
    // A form of the strip is bound to a ride that won as many things as it has lines for, as the page lays it
    // (./g2-kit.ts `wonOf`; row O1789): bound to a ride that won none it is no state of the page.
    const won = wonOf(c.screen, c.moment);
    const told = { ...ui, ...(REVEALED.test(overOf(c.screen, calmOf(c.moment))) ? { revealedNow: SOLD } : {}), ...(won === null ? {} : { settled: won }) } as typeof ui;
    bindResults(elements, { screen: c.screen, state: own, ui: told, file: c.file, ...(form === null ? {} : { sibling: (m: string) => (m === ROWS_FORM ? form : null) }) });
    return { at: `${c.screen} ${c.moment} ${c.family}${c.size}`, family: c.family, elements, composed: composedOf(c.file, elements), composedAs: [c.file.elements, ...(form === null ? [] : [form.elements])] };
  });
}
let kept: Bound[] | null = null;
const bound = (): Bound[] => (kept ??= boundAll());
/** The window of the bound file a scroll of the composer's account is: by its name. */
/**
 * The rim of a box that stands in a list behind its rows: how far the foot of a drawn thing with no words, which
 * holds a row of the list between its top and its foot, stands under the last row. Nought of a list with no such box.
 */
function rimOf(pane: LayoutElement | undefined): number {
  if (pane === undefined) return 0;
  const rows = rowsIn(pane);
  if (rows.length === 0) return 0;
  const last = Math.max(...rows.map((r) => r.foot));
  const grounds = kids(pane).filter((k) => k.hidden !== true && k.box !== undefined && ![...each([k])].some(worded) && rows.some((r) => r.top >= k.box![1]! - HAIR && r.foot <= k.box![1]! + k.box![3]! + HAIR));
  return Math.max(0, ...grounds.map((k) => k.box![1]! + k.box![3]! - last));
}
/**
 * The rim of each box of a list AS THE FILE LAYS IT, the highest: how far a box's foot stands under the last row
 * that stands in THAT box. Where the file lays two boxes side by side in one list and the binder lays them anew
 * one under the other (the sum outside the list: the strip's forms of row O1789 on the computer at the larger
 * Text sizes), the box that ends the bound list is not the one that ended the file's: its rim is still its own.
 */
function laidRimOf(pane: LayoutElement | undefined): number {
  if (pane === undefined) return 0;
  const rows = rowsIn(pane);
  const rims = kids(pane).filter((k) => k.hidden !== true && k.box !== undefined && ![...each([k])].some(worded)).map((k) => {
    const inside = rows.filter((r) => r.top >= k.box![1]! - HAIR && r.foot <= k.box![1]! + k.box![3]! + HAIR);
    return inside.length === 0 ? 0 : k.box![1]! + k.box![3]! - Math.max(...inside.map((r) => r.foot));
  });
  return Math.max(0, ...rims);
}
const paneOf = (b: Bound, name: string): LayoutElement => [...each(b.elements)].find((el) => el.name === name && isPane(el))!;


describe('at the end of a scroll no bare band stands under the last row', () => {
  // The words are measured as the page measures them: a row grows where its words ask a line more.
  beforeAll(async () => { await widths(); });

  it('THE ROOM UNDER THE LAST ROW at the scroll\'s end is no more than the room over the first row at rest', () => {
    const faults: { at: string; band: number; px: number }[] = [];
    let [windows, rims] = [0, 0];
    const families = new Set<string>();
    for (const b of bound()) for (const s of b.composed.scrolls) {
      const pane = paneOf(b, s.name);
      const rows = rowsIn(pane);
      if (rows.length === 0) continue;
      windows++;
      families.add(b.family);
      const room = pane.box![3]!;
      const px = s.rect.height / room;
      const over = s.over / px;
      const [first, last] = [Math.min(...rows.map((r) => r.top)), Math.max(...rows.map((r) => r.foot))];
      // THE RIM OF A BOX IN THE LIST IS NO BARE BAND (PICK, rule 24 (1), row O3042; undo: `rim` back to nought):
      // under the save's banner the planning's module lays the two boxes in one list on the computer and the
      // iPad at the larger Text sizes, and the damage's box stands in the list behind its rows, its foot a few
      // units under the last of them. That rim is the box's own edge, drawn, as high as the file lays it and
      // no higher: the bound list may end that far under its last row, and by no more.
      const [rim, laidRim] = [rimOf(pane), laidRimOf([...each(b.composedAs[0]!)].find((el) => el.name === s.name && isPane(el)))];
      if (rim > HAIR) { rims++; if (rim > laidRim + HAIR) faults.push({ at: `${b.at}: ${s.name}: the rim of a box under the last row is ${rim}, laid ${laidRim}`, band: rim, px: rim * px }); }
      const band = over + room - last - rim;
      if (band > Math.max(first, 0) + HAIR) faults.push({ at: `${b.at}: ${s.name}`, band, px: band * px });
    }
    faults.sort((p, q) => q.px - p.px);
    console.log(`the band at a scroll's end: ${windows} windows that scroll in ${families.size} families, ${rims} of them with the rim of a box under the last row; ${faults.length} with more room under the last row than over the first${faults.length === 0 ? '' : `, the most ${faults[0]!.px.toFixed(0)} px (${faults[0]!.at})`}`);
    expect(windows).toBeGreaterThan(0);
    expect([...families].sort()).toEqual([...FAMILIES].sort());
    expect(faults.slice(0, SHOWN).map((f) => `${f.at}: ${f.band.toFixed(1)} units, ${f.px.toFixed(0)} px`)).toEqual([]);
  }, G2_READS_FILES_MS);
});
