// THE THING THE FOOT CUTS BY A LITTLE STANDS WHOLE AT REST (rows O1820 and O1821 of the list of what is owed,
// mine by the lead's rule 24 of Dec 9, 2026, 1:08 PM MT; the faults are my own of Dec 6 on my own sheets:
// "upright phone Text 100: the fold now rests under the head Damage by weapon; no row of the damage shows
// before a scroll"; "iPad Text 150, six weapons: two rows show where three showed; the first row's frame grew
// to about one and a half its height"). THE CAUSE: a window that scrolls rests on whole rows (the lead's rule
// of Dec 6, 2026, 8:51 AM MT, (2)), and the binder grew the things over the cut thing till the window's foot
// stood on the one before (LR494 (2)(h)), however little the cut thing lacked: a row that lacked a unit of
// its frame went out of sight whole.
// MY PICK (rule 24; LR494 (2)(h) names the growing and no closing, so the lead may turn it): where the foot
// cuts a thing by no more than the share of it a foot may show (`LAST_ROW_SHOWS`, src/ui/binders/chest.ts) and
// the things over it can give that much, they give it: a room between two things at most half of itself, in
// whole halves of a unit; a row of the damage, whose frames stand foot on top, half a unit of its own frame,
// the cut row too. The cut thing then stands whole and the window's foot is its foot. Elsewhere the things
// grow as before. (The binder lets a row give only where its words and its picture stay whole in the lower
// row; no carried file holds a near cut where one does not, and this test would name it as a fault.)
// Held here, on the binder as the page calls it, in every carried file of Victory and of Defeat with as many
// weapons as its rows, in every window that scrolls by the composer's own account (`scrolls`). THE WITNESS is
// the carried file itself: its own lines in the window as the composer laid them, before any binder. Two kinds
// of window have no such witness and are counted, not judged: one whose two columns the binder lays anew in one
// (the sideways phone's), and a ring's, whose rows its binder lays by the form of another file.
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
import { carried, composedOf, G2_READS_FILES_MS } from './g2-kit';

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
/** Half a unit of the layout is the least a thing gives or takes. */
const HALF = 2;
/**
 * What the foot of a window cuts by a little, by the carried file alone: the line it cuts, what that line lacks
 * and what the lines over it can give. Null where the foot cuts no line, cuts the first, cuts deeper than the
 * share a foot may show, or the lines over it cannot give so much.
 */
function nearCut(lines: readonly Line[], room: number): { cut: number; lack: number } | null {
  const cut = lines.findIndex((l) => l.foot > room + HAIR);
  if (cut <= 0 || lines[cut]!.top >= room - HAIR) return null;
  const lack = lines[cut]!.foot - room;
  if (lack > (lines[cut]!.foot - lines[cut]!.top) * LAST_ROW_SHOWS + HAIR) return null;
  let gives = lines[cut]!.row ? 1 / HALF : 0;
  for (let i = 0; i < cut; i++) gives += lines[i]!.row ? 1 / HALF : Math.max(0, Math.floor(lines[i + 1]!.top - lines[i]!.foot) / HALF);
  return lack <= gives + HAIR ? { cut, lack } : null;
}

interface Bound { at: string; family: string; elements: LayoutElement[]; composed: Composed; composedAs: LayoutElement[][] }
function boundAll(): Bound[] {
  const { state, ui } = ended();
  const all = screens.flatMap((screen) => carried(screen).map((c) => ({ screen, ...c })));
  const formOf = (family: string, size: string): LayoutFile | null => all.find((c) => c.moment === ROWS_FORM && c.family === family && c.size === size)?.file ?? null;
  return all.map((c) => {
    const most = [...each(c.file.elements)].filter(isRow).length;
    const own = structuredClone(state);
    const end = own.run.end!;
    const slot = own.build.weapons[0]!;
    own.stats.damageByWeapon = Object.fromEntries(IDS.slice(0, most).map((id, i) => [id, (most - i) * HELD_S]));
    own.build.weapons = IDS.slice(0, most).map((id) => ({ ...structuredClone(slot), item: id, since: end.tick - HELD_S * stepHz() }));
    const elements = structuredClone(c.file.elements);
    const form = c.moment === RING ? formOf(c.family, c.size) : null;
    // A file of a weapon revealed is bound to a ride that revealed one the Store sells, as the page asks for it
    // (src/ui/flow.ts): both lines of the things won stand, the name and the price.
    const told = REVEALED.test(c.moment) ? { ...ui, revealedNow: SOLD } : ui;
    bindResults(elements, { screen: c.screen, state: own, ui: told, file: c.file, ...(form === null ? {} : { sibling: (m: string) => (m === ROWS_FORM ? form : null) }) });
    return { at: `${c.screen} ${c.moment} ${c.family}${c.size}`, family: c.family, elements, composed: composedOf(c.file, elements), composedAs: [c.file.elements, ...(form === null ? [] : [form.elements])] };
  });
}
let kept: Bound[] | null = null;
const bound = (): Bound[] => (kept ??= boundAll());
/** The window of the bound file a scroll of the composer's account is: by its name. */
const paneOf = (b: Bound, name: string): LayoutElement => [...each(b.elements)].find((el) => el.name === name && isPane(el))!;



describe('the thing the foot of a window cuts by a little stands whole at rest', () => {
  // The words are measured as the page measures them: a row grows where its words ask a line more.
  beforeAll(async () => { await widths(); });

  it('WHERE THE FOOT CUTS A THING BY NO MORE THAN THE SHARE A FOOT MAY SHOW and the things over it can give it, it stands whole', () => {
    const faults: string[] = [];
    const near: string[] = [];
    const families = new Set<string>();
    let windows = 0;
    let anew = 0;
    let ring = 0;
    for (const b of bound()) for (const s of b.composed.scrolls) {
      const pane = paneOf(b, s.name);
      const as = [...each(b.composedAs[0]!)].find((el) => el.name === s.name && isPane(el));
      if (as === undefined) continue;
      windows++;
      // A ring's file borrows the form of its rows and its binder lays them anew (`layRing`, with its own rule
      // of the foot, LR494 (2)(h)): no carried file holds its lines as they stand before the rest.
      if (b.composedAs.length > 1) { ring++; continue; }
      const [was, now] = [linesIn(as), linesIn(pane)];
      // Two columns the composer laid beside each other are laid anew in one by the binder: no witness there.
      if (was.some((l, i) => i > 0 && l.top < was[i - 1]!.foot - HAIR)) { anew++; continue; }
      const found = nearCut(was, as.box![3]!);
      if (found === null) continue;
      const at = `${b.at}: ${s.name}`;
      near.push(at);
      families.add(b.family);
      const room = pane.box![3]!;
      if (now.length !== was.length) { faults.push(`${at}: ${was.length} lines composed, ${now.length} bound`); continue; }
      const line = now[found.cut]!;
      if (line.foot > room + HAIR) faults.push(`${at}: ${line.names[0]!} lacked ${found.lack.toFixed(1)} of ${(was[found.cut]!.foot - was[found.cut]!.top).toFixed(1)} units and stands ${(line.foot - room).toFixed(1)} units under the foot`);
      for (let i = 0; i < found.cut; i++) {
        const [gapWas, gapNow] = [was[i + 1]!.top - was[i]!.foot, now[i + 1]!.top - now[i]!.foot];
        if (gapNow < Math.min(gapWas, 0) - HAIR) faults.push(`${at}: ${now[i + 1]!.names[0]!} stands ${(-gapNow).toFixed(1)} units into ${now[i]!.names[0]!}`);
        if (gapWas > HAIR && gapNow < gapWas / HALF - HAIR) faults.push(`${at}: the room under ${now[i]!.names[0]!} keeps ${gapNow.toFixed(1)} of ${gapWas.toFixed(1)} units`);
      }
      for (let i = 0; i <= found.cut; i++) {
        const [hWas, hNow] = [was[i]!.foot - was[i]!.top, now[i]!.foot - now[i]!.top];
        if (hNow < hWas - 1 / HALF - HAIR) faults.push(`${at}: ${now[i]!.names[0]!} is ${hNow.toFixed(1)} units high for ${hWas.toFixed(1)}`);
      }
    }
    console.log(`the fold that cuts by a little: ${windows} windows that scroll, ${near.length} where the foot cuts a thing by no more than the share a foot may show and the things over it can give it, in ${families.size} families (not witnessed by a carried file: ${anew} windows of two columns laid anew, ${ring} of a ring); ${faults.length} faults`);
    expect(near.length).toBeGreaterThan(0);
    expect(families.size).toBeGreaterThan(1);
    expect(faults.slice(0, SHOWN)).toEqual([]);
  }, G2_READS_FILES_MS);
});
