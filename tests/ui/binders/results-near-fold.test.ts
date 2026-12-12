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
// A VICTORY'S FILE IS BOUND IN BOTH STATES THE PAGE HAS (the keeper's row O3250: "`First clear bonus` (when
// earned)", game-plan/SCREENS-run.md l.818; the binder draws the line and its amount only where the settlement
// owes one): a level won for the first time, the bonus the data's own figure by its name, the witness the file
// as it is; and a level won again, the witness the file without that line and its amount. Till that row the
// files were bound to a ride that owed none and drew the line with nothing beside it, which the page never shows.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { makeCore, WINDOW_NAMES, toDefeat } from '../../app/helpers';
import { weapons } from '../../../src/data/index';
import { buildData } from '../../../src/sim/contract/index';
import { stepHz } from '../../../src/sim/contract/ticks';
import { each, kids } from '../../../src/ui/bind';
import { LAST_ROW_SHOWS } from '../../../src/ui/binders/chest';
import { bind as bindResults, screens } from '../../../src/ui/binders/results';
import { layLines, topIn } from '../../../src/ui/binders/g2/row-lines';
import type { Composed } from '../../../src/ui/compose';
import { widths } from '../../../src/ui/own-words';
import { ITEMS } from '../../../src/ui/binders/store';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import type { State } from '../../../src/sim/contract/index';
import { carried, composedOf, G2_READS_FILES_MS, calmOf, inRoomOf, overOf, wonOf, isRing } from './g2-kit';

/** The moments of a weapon revealed, by the ending of their names (victory_weapon_revealed, defeat_weapon_revealed). */
const REVEALED = /weapon_revealed$/;
/** The line of a weapon revealed, by its key (game-plan/GAME-PLAN-text.md). */
const REVEALED_LINE = 'run.result.weapon_revealed';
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
interface Line { names: string[]; row: boolean; top: number; foot: number; gives: number }
/**
 * What a row of the damage gives of its own frame: half a unit, and nothing where a box of its words stands from
 * the row's top to its foot (the rows of one line the composer lays under the save's banner, row O3042): THE WORDS
 * KEEP THEIR BOX, the lines of a name ask it whole (src/ui/binders/results.ts, `shorterRow`, `givesOf`).
 */
const givesOfRow = (row: LayoutElement): number => (kids(row).some((k) => worded(k) && k.box !== undefined && k.box[1]! <= HAIR && k.box[1]! + k.box[3]! >= row.box![3]! - HAIR) ? 0 : 1 / HALF);
/** A line of the gold or a detail under one, by the composed files' own names of them. */
const LINE = /^(line|detail) /;
/** The lines of a window from its top down, in the window's own units. */
function linesIn(pane: LayoutElement): Line[] {
  const things: Line[] = [];
  const walk = (el: LayoutElement, dy: number): void => {
    if (el.hidden === true) return;
    const box = boxOf(el, 0, dy);
    // Words that stand side by side in their plate (a stat's label and its value, where the stats stand one under
    // another in a list: the strip's forms of row O1789 on the upright phone) are no two things: THE PLATE IS THE
    // THING, whole or not at all, as the binder reads it (src/ui/binders/results.ts `thingsOf`). A group of the
    // gold's lines is none: each line and its amount are a thing of their own.
    const said = kids(el).filter((k) => k.hidden !== true && k.box !== undefined && worded(k));
    const plate = !isRow(el) && !worded(el) && !kids(el).some((k) => isRow(k) || LINE.test(k.name)) && said.some((k, i) => said.slice(i + 1).some((o) => k.box![1]! < o.box![1]! + o.box![3]! - HAIR && o.box![1]! < k.box![1]! + k.box![3]! - HAIR));
    if (isRow(el) || worded(el) || plate) { things.push({ names: [el.name], row: isRow(el), top: box.y, foot: box.y + box.h, gives: isRow(el) ? givesOfRow(el) : 0 }); return; }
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
  let gives = lines[cut]!.row ? lines[cut]!.gives : 0;
  for (let i = 0; i < cut; i++) gives += lines[i]!.row ? lines[i]!.gives : Math.max(0, Math.floor(lines[i + 1]!.top - lines[i]!.foot) / HALF);
  return lack <= gives + HAIR ? { cut, lack } : null;
}

/**
 * `before`: the carried file as it stands BEFORE A WINDOW RESTS. Where a weapon is revealed the binder first sets
 * the lines of its row together in the middle of the row's face (the lead's order of Dec 9, 2026, 6:47 AM MT;
 * src/ui/binders/results.ts `listsAtRest`, ./g2/row-lines.ts `layLines`), and what the foot of the window then
 * cuts, and by how much, is read after that step: so the witness of the first case is the carried file with that
 * one step laid by the binder's own function (seen on the strip of a weapon revealed with two things more, the
 * upright phone at Text 150, row O1789: the strip's four lines stand 8 units lower before the window rests, and
 * the last lacks 17, not the file's 9, of which the plates over it can give 16).
 */
interface Bound { at: string; family: string; elements: LayoutElement[]; composed: Composed; composedAs: LayoutElement[][]; before: LayoutElement[] }
/** The line of a level won for the first time, by its key of game-plan/GAME-PLAN-text.md. */
const FIRST_CLEAR = 'run.result.first_clear_bonus';
/** A line's amount stands after it, by the composed files' own name of it (src/ui/binders/results.ts `isAmount`). */
const AMOUNT = / amount$/;
/** What a level won for the first time is owed: the data's own figure, by its name. */
const OWED = buildData().number('first_clear_bonus');
/** How a file bound to a level won again is named in a fault and counted. */
const AGAIN = ', won again';
/** The states a file is bound in: a file that holds the first clear's line, with the bonus owed and with none. */
const statesOf = (file: LayoutFile): (boolean | null)[] => ([...each(file.elements)].some((el) => el.text_key === FIRST_CLEAR) ? [true, false] : [null]);
function boundAll(): Bound[] {
  const { state, ui } = ended();
  const all = screens.flatMap((screen) => carried(screen).flatMap((c) => statesOf(c.file).map((owed) => ({ screen, owed, ...c }))));
  const formOf = (family: string, size: string, like: string): LayoutFile | null => all.find((c) => c.moment === inRoomOf(like, ROWS_FORM) && c.family === family && c.size === size)?.file ?? null;
  return all.map((c) => {
    const most = [...each(c.file.elements)].filter(isRow).length;
    const own = structuredClone(state);
    const end = own.run.end!;
    const slot = own.build.weapons[0]!;
    own.stats.damageByWeapon = Object.fromEntries(IDS.slice(0, most).map((id, i) => [id, (most - i) * HELD_S]));
    own.build.weapons = IDS.slice(0, most).map((id) => ({ ...structuredClone(slot), item: id, since: end.tick - HELD_S * stepHz() }));
    if (c.owed !== null) (own.field.own as unknown as { receipt: Record<string, number> }).receipt.firstClearBonus = c.owed ? OWED : Number(false);
    const elements = structuredClone(c.file.elements);
    const form = isRing(c.moment) ? formOf(c.family, c.size, c.moment) : null;
    // A file of a weapon revealed is bound to a ride that revealed one the Store sells, as the page asks for it
    // (src/ui/flow.ts): both lines of the things won stand, the name and the price.
    // A form of the strip is bound to a ride that won as many things as it has lines for, as the page lays it
    // (./g2-kit.ts `wonOf`; row O1789): bound to a ride that won none it is no state of the page.
    const won = wonOf(c.screen, c.moment);
    const told = { ...ui, ...(REVEALED.test(overOf(c.screen, calmOf(c.moment))) ? { revealedNow: SOLD } : {}), ...(won === null ? {} : { settled: won }) } as typeof ui;
    bindResults(elements, { screen: c.screen, state: own, ui: told, file: c.file, ...(form === null ? {} : { sibling: (m: string) => (m === ROWS_FORM ? form : null) }) });
    const before = structuredClone(c.file.elements);
    // A level won again: the witness is the file without the line and its amount, and nothing else moved.
    if (c.owed === false) for (const holder of each(before)) kids(holder).forEach((el, i, list) => {
      if (el.text_key !== FIRST_CLEAR) return;
      el.hidden = true;
      const amount = list[i + 1];
      if (amount !== undefined && AMOUNT.test(amount.name)) amount.hidden = true;
    });
    if (told.revealedNow !== undefined && told.revealedNow !== null) for (const row of [...each(before)].filter((el) => el.hidden !== true && kids(el).some((k) => k.text_key === REVEALED_LINE && k.hidden !== true))) {
      // The words are the bound ones (the weapon's own name, its price): the body of a line is its words'.
      const boundRow = [...each(elements)].find((el) => el.name === row.name);
      for (const k of kids(row)) { const said = kids(boundRow ?? row).find((o) => o.name === k.name); if (said !== undefined) Object.assign(k, { ...said, box: k.box }); }
      layLines(row, kids(row), c.file, 0, topIn(before, row) ?? 0);
    }
    return { at: `${c.screen} ${c.moment} ${c.family}${c.size}${c.owed === false ? AGAIN : ''}`, family: c.family, elements, composed: composedOf(c.file, elements), composedAs: [c.file.elements, ...(form === null ? [] : [form.elements])], before };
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
      const as = [...each(b.before)].find((el) => el.name === s.name && isPane(el));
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
    const again = near.filter((at) => at.includes(AGAIN)).length;
    console.log(`the fold that cuts by a little: ${windows} windows that scroll, ${near.length} where the foot cuts a thing by no more than the share a foot may show and the things over it can give it, in ${families.size} families, ${again} of them of a level won again (not witnessed by a carried file: ${anew} windows of two columns laid anew, ${ring} of a ring); ${faults.length} faults`);
    // Both states of a Victory are judged: a near cut is found with the first clear's line and without it.
    expect(again).toBeGreaterThan(0);
    expect(near.length).toBeGreaterThan(again);
    expect(families.size).toBeGreaterThan(1);
    expect(faults.slice(0, SHOWN)).toEqual([]);
  }, G2_READS_FILES_MS);

  // ROW O1822 (mine by rule 24; my fault of Dec 6 on my own sheets: "two lines of gold a line apart"; floor
  // reader 2's red of it, tests/ui/binders/results-gold-apart.test.ts, by his own measure). THE CAUSE: where the
  // foot hides a line that cannot stand whole in the window, the room left went under the things in sight alike
  // (LR494 (2)(h)), and with two lines in sight the one room between them took half of it.
  // MY PICK (rule 24; no line rules how far two lines of words may stand apart): a room between two lines of
  // gold grows to half the upper line at most; the room over the first thing in sight shares with the others,
  // so what the lines cannot take stands alike over the first and under the last, and the lines in sight stand
  // in the middle of their window. A room the carried file itself lays wider stays as it is laid.
  it('WHERE THE FOOT HIDES A LINE, two lines of gold whole in sight stand half a line apart at most, and what they leave stands alike over the first and under the last (O1822)', () => {
    const faults: string[] = [];
    const families = new Set<string>();
    let rooms = 0;
    let most = 0;
    let alike = 0;
    const gold = (l: Line): boolean => !l.row && l.names.some((n) => /^line /.test(n));
    for (const b of bound()) for (const s of b.composed.scrolls) {
      const pane = paneOf(b, s.name);
      const room = pane.box![3]!;
      const now = linesIn(pane);
      const seen = now.filter((l) => l.foot <= room + HAIR);
      if (seen.length === now.length || seen.length === 0) continue;
      const as = [...each(b.composedAs[0]!)].find((el) => el.name === s.name && isPane(el));
      const was = as === undefined ? [] : linesIn(as);
      const wasOf = (l: Line): Line | undefined => was.find((w) => w.names[0] === l.names[0]);
      const at = `${b.at}: ${s.name}`;
      let full = false;
      for (let i = 0; i + 1 < seen.length; i++) {
        const [up, low] = [seen[i]!, seen[i + 1]!];
        if (!gold(up) || !gold(low)) continue;
        rooms++;
        families.add(b.family);
        const [wasUp, wasLow] = [wasOf(up), wasOf(low)];
        const laid = wasUp === undefined || wasLow === undefined ? 0 : wasLow.top - wasUp.foot;
        const half = Math.floor((up.foot - up.top) / HALF * HALF) / HALF;
        const gap = low.top - up.foot;
        if (gap > Math.max(half, laid) + HAIR) faults.push(`${at}: under ${up.names[0]!} ${gap.toFixed(1)} units of room, half its line is ${half.toFixed(1)}, the carried file lays ${laid.toFixed(1)}`);
        // A ROOM AT HALF ITS LINE BY THE CAP, not by the plain share (src/ui/binders/results.ts `sharedRooms`:
        // the room left is shared anew only "where `grows` would set two lines of gold further apart than half
        // the upper line"). Where lines of gold alone stand in sight and the carried file witnesses each, the
        // plain share is counted here as `restWhole` counts it (the room under the last in sight, alike among
        // them, in halves, the odd halves from the top): a room it sets AT half its line and no further is the
        // plain share's own, and the first line stays where it stood (seen on the iPad's strip of three things
        // beside a weapon revealed, row O1789: 16 units among two lines, a room of 4 grown to 12, half of 24.5).
        const lastWas = wasOf(seen[seen.length - 1]!);
        const plainly = seen.every(gold) && seen.every((l) => wasOf(l) !== undefined) && lastWas !== undefined && room - lastWas.foot > HAIR;
        const slack = plainly ? room - lastWas!.foot : 0;
        const each = Math.floor((slack / seen.length) * HALF) / HALF;
        const plain = each + (i < Math.round((slack - each * seen.length) * HALF) ? 1 / HALF : 0);
        if (gap > laid + HAIR && Math.abs(gap - half) <= HAIR && !(plainly && laid + plain <= half + HAIR)) full = true;
      }
      if (!full) continue;
      most++;
      // The witness of where the first thing stood: the carried file, where the binder lays its window by it
      // (not a ring's, not two columns laid anew in one), and the last thing in sight a line of words.
      const first = wasOf(seen[0]!);
      const last = seen[seen.length - 1]!;
      if (b.composedAs.length > 1 || first === undefined || last.row || was.some((l, i) => i > 0 && l.top < was[i - 1]!.foot - HAIR)) continue;
      alike++;
      const [over, under] = [seen[0]!.top - first.top, room - last.foot];
      if (Math.abs(over - under) > HALF / HALF + HAIR) faults.push(`${at}: ${over.toFixed(1)} units more over ${seen[0]!.names[0]!}, ${under.toFixed(1)} under ${last.names[0]!}`);
    }
    console.log(`lines of gold where the foot hides a line: ${rooms} rooms between two whole in sight in ${families.size} families; ${most} windows where a room stands at half its line; ${alike} of them witnessed by the carried file for the room over and under; ${faults.length} faults`);
    expect(rooms).toBeGreaterThan(0);
    expect(families.size).toBeGreaterThan(1);
    expect(most).toBeGreaterThan(0);
    expect(alike).toBeGreaterThan(0);
    expect(faults.slice(0, SHOWN)).toEqual([]);
  }, G2_READS_FILES_MS);
});
