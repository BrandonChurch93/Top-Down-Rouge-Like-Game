// THE STORE OF THE SIDEWAYS PHONE UNDER THE STORAGE'S NOTICE (the keeper's row O3561; rule BN, game-plan/
// SCREENS-menus.md l.511: "What is under it moves down by its height and a scrolling frame gives the room; a
// fixed dock does not move"; the lead's sb94 (5)(b): "the panel is a fixed dock by BN's own words and does not
// move; the banner stands under the header over the column of the list alone, as wide as that column, and the
// list gives the room"; PICK O3561-1, pipeline/compose/moments/store.py, a WORKING PICK by the lead's g2s199).
//
// THE FAULT, as this file held it red before the cure: on the sideways phone at the first Text size the stock of
// the Store is a grid of cards, and a card is taller than what the storage's banner leaves of the stock's window;
// the hand that lays the banner over a list (src/ui/binders/g2/column-banner.ts, PICK O3466-3) lays none where
// the list would be left lower than its tallest row. So a player whose storage refuses read nothing of it in the
// shop there and had neither offer of the banner.
//
// HELD HERE, on every carried file of the Store on the sideways phone whose moment is held at the first Text
// size, is no form composed under a banner and is not named NOT DONE below, at every Text size, under the
// storage's trouble, bound as the page binds it (src/app/game.ts: the room's file and siblings, then the Store's
// own binder), beside the same file bound with no trouble:
//   1  THE BANNER STANDS, once and last, at the corner the stock's window has with no trouble and as wide as it;
//   2  THE STOCK GIVES THE ROOM: it begins the banner's height and the shape's space under a banner (the law's
//      own, read from the notices' form) lower; it ends no lower than the inside of the frame that holds it with
//      no trouble (that frame's foot less the rim the stock has under the frame's top); and a row of it stands
//      whole: its tallest thing in sight is no taller than it;
//   3  THE BANNER IS WHOLE: it says its trouble's sentence once and each of its offers once and no other word;
//      every piece of it lies in its plate and no two of them meet; the sentence, measured beside its icon by the
//      faces' table, takes no more lines than its box is high and than it names; each offer is as wide as its
//      word or wider;
//   4  IT LIES ON ITS GROUNDS ALONE: on no piece in sight but a ground of the view and a frame that holds the
//      stock's window whole;
//   5  THE SHOP IS THE SAME SHOP: the wallet, the tab, the thing picked and what is owned, read off the view,
//      are those of the view with no trouble, and the things of the stock are the same in the same order;
//   6  THE DOCK DOES NOT MOVE: every piece in sight outside the stock, at every depth, has the name, the part,
//      the word and the box it has with no trouble;
//   7  THE CONTROLS: every control live with no trouble is live; the banner's offers are live; no offer lies on
//      a control in sight; and the controls of the view stand in the one order they have with no trouble;
//   8  THE LAW AFTER IT leaves the view as it is and gives the storage's banner its changed state in it;
//   9  A FINGER HITS ONE ROW ALONE: no two things of the stock in sight take a press in the same place.
// NOT DONE, named below with the reason: the moments the composer does not lay under the banner. Under the other
// page's banner the Store of the sideways phone is as tests/ui/binders/column-banner.test.ts names it (NOT_LAID
// there): the gaps of the row, not cured here.
// ON THE PAGE: tests/ui/binders/column-banner.test.ts, its last part (the sideways phone's Store is of the
// views that hold the banner there, with the cure of this row).
// No word and no number of the game is typed here: the files' own names of their pieces and moments.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { roomUnderBanner } from '../../../src/ui/binders/g2/banner-room';
import { OPENS } from '../../../src/ui/binders/g2/deeds';
import { BANNERS } from '../../../src/ui/binders/g2/trouble';
import type { Banner } from '../../../src/ui/binders/g2/trouble';
import { CHANGED_SAYS, OFFERS, SAYS } from '../../../src/ui/binders/save_notices';
import { bind, idOn, tilesOf } from '../../../src/ui/binders/store';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { LINE_HEIGHT, lineCount, saidBy, widths, wordWidth } from '../../../src/ui/own-words';
import { BANNER_PART, bannerForm, bannerIn, underSaveBanner } from '../../../src/ui/save-banner';
import { sizeAt } from '../../../src/ui/text-size';
import { FAMILIES, G2_READS_FILES_MS, TEXT_SIZES, carried, composedOf, contextOf, laps, roomOf, storeOn } from './g2-kit';
import type { Carried } from './g2-kit';

const [X, Y, W, H] = [0, 1, 2, 3] as const;
type Box = number[];
/** Less than this of a unit of the layout is the arithmetic's own. */
const NEAR = 1e-6;
/** The clause a view is told by where nothing of it can be asked: no form of the banner, or no stock with no trouble. */
const NONE = [].length;
const SCREEN = OPENS.store;
/** The name the Store's files give the list of the stock (src/ui/binders/store.ts hands the same name to the banner's hand). */
const LIST = 'stock';
const [STORAGE] = BANNERS;
const SIDEWAYS = FAMILIES.find((family) => family.startsWith('sideways'))!;
const [T100, T125] = TEXT_SIZES;
/**
 * NOT DONE (PICK O3561-1, pipeline/compose/moments/store.py: a moment is composed under a banner only where the
 * planning's module lays it there with a row whole at every Text size): the two moments that carry the key
 * legend. Handed the stock's window begun under the banner, the module raises at the largest Text size (a box
 * with a size under zero), so no form is made of either and the page binds them as before. No road of the page
 * stands on either (src/ui/binders/store.ts `momentOf` answers neither name). A moment more, or one less, is told.
 */
const NOT_DONE: readonly string[] = ['focus_tab_stock_buy', 'preview_turned'];

const foot = (box: Box): number => box[Y]! + box[H]!;
const end = (box: Box): number => box[X]! + box[W]!;
const meets = (a: Box, b: Box): boolean => a[X]! < end(b) - NEAR && b[X]! < end(a) - NEAR && a[Y]! < foot(b) - NEAR && b[Y]! < foot(a) - NEAR;
const holds = (outer: Box, inner: Box): boolean => inner[X]! >= outer[X]! - NEAR && inner[Y]! >= outer[Y]! - NEAR && end(inner) <= end(outer) + NEAR && foot(inner) <= foot(outer) + NEAR;
const inSight = (el: LayoutElement): boolean => el.box !== undefined && el.hidden !== true;
const isGround = (el: LayoutElement): boolean => el.bleed === true;
/** An icon beside a sentence and the space after it, where an element names them (research/round7/compose/SCHEMA.md). */
const iconRoom = (el: LayoutElement): number => { const of = el as LayoutElement & { icon?: string; icon_h?: number; gap?: number }; return of.icon === undefined ? 0 : (of.icon_h ?? 0) + (of.gap ?? 0); };
const said = (els: readonly LayoutElement[] | undefined): string[] => (els ?? []).flatMap((el) => [...(el.text_key === undefined ? [] : [el.text_key]), ...said(el.children)]);
const isList = (el: LayoutElement): boolean => el.name === LIST && el.clip === 'y' && inSight(el);

/** Every piece in sight with its box in the file's units, cut to the list that holds it. */
function pieces(list: readonly LayoutElement[], x = 0, y = 0, cut: Box | null = null): { el: LayoutElement; box: Box }[] {
  return list.flatMap((el) => {
    if (!inSight(el)) return [];
    const b = el.box!;
    let box: Box = [x + b[X]!, y + b[Y]!, b[W]!, b[H]!];
    if (cut !== null) {
      const [left, top] = [Math.max(box[X]!, cut[X]!), Math.max(box[Y]!, cut[Y]!)];
      box = [left, top, Math.min(end(box), end(cut)) - left, Math.min(foot(box), foot(cut)) - top];
      if (box[W]! <= NEAR || box[H]! <= NEAR) return [];
    }
    return [{ el, box }, ...pieces(el.children ?? [], x + b[X]!, y + b[Y]!, el.clip === undefined || el.clip === false ? cut : box)];
  });
}
/** What a piece outside the stock is asked to keep: its name, its part, its word and its box. */
const kept = (list: readonly LayoutElement[]): string[] => pieces(list).map(({ el, box }) => JSON.stringify([el.name, el.part ?? null, el.text_key ?? null, box.map((n) => Math.round(n / NEAR) * NEAR)]));

let files: Carried[] | null = null;
const filesOf = (screen: string): Carried[] => (screen === SCREEN ? (files ??= carried(SCREEN)) : carried(screen));
const forms = new Map<string, LayoutFile | null>();
/** The notices' form of a trouble's banner for a file's window and Text size, as the page borrows it. */
function formOf(file: LayoutFile, trouble: Banner): LayoutFile | null {
  const key = `${trouble} ${file.shape} ${file.text_scale}`;
  if (!forms.has(key)) {
    const from = bannerForm(trouble);
    forms.set(key, from === null ? null : filesOf(from.id).find((of) => of.moment === from.moment && of.family === file.shape && of.file.text_scale === file.text_scale)?.file ?? null);
  }
  return forms.get(key)!;
}
const siblingOf = (of: Carried) => (moment: string): LayoutFile | null => filesOf(SCREEN).find((other) => other.moment === moment && other.family === of.family && other.size === of.size)?.file ?? null;
/** A carried file bound as the page binds it under a trouble (null: with none): the room's file and siblings, then the binder. */
function boundUnder(of: Carried, trouble: Banner | null): LayoutElement[] {
  const room = roomUnderBanner(SCREEN, of.file, of.moment, trouble, siblingOf(of));
  const elements = structuredClone(room.file.elements);
  bind(elements, { ...contextOf(SCREEN, of, elements), sibling: room.sibling });
  return elements;
}

/** A fault of one view: the clause of this file's head that is broken, and what was read. */
interface Fault { clause: number; what: string }
/** THE NINE CLAUSES of this file's head, asked of one view `now` of a carried file under a trouble, beside its view `calm` with no trouble. */
function judge(file: LayoutFile, trouble: Banner, form: LayoutFile, calm: LayoutElement[], now: LayoutElement[]): Fault[] {
  const out: Fault[] = [];
  const fault = (clause: number, what: string): void => { out.push({ clause, what }); };
  const law = bannerIn(form);
  const [old, list] = [calm.find(isList), now.find(isList)];
  if (law === null || old === undefined) { fault(NONE, 'no form of the banner, or no stock in the view with no trouble'); return out; }
  const was = old.box!;

  // 1  Once and last, at the corner of the stock's window and as wide as it.
  const banners = now.filter((el) => el.part === BANNER_PART);
  const banner = now[now.length - 1]!;
  if (banners.length !== 1 || banner.part !== BANNER_PART || banner.box === undefined) { fault(1, `${banners.length} banners, the last piece "${banner.name}"`); return out; }
  const at = banner.box;
  if (Math.abs(at[X]! - was[X]!) > NEAR || Math.abs(at[Y]! - was[Y]!) > NEAR || Math.abs(at[W]! - was[W]!) > NEAR) fault(1, `the banner at ${at.join(' ')}, the stock with no trouble at ${was.join(' ')}`);

  // 2  The stock gives the room.
  if (list === undefined) { fault(2, 'no stock in the view'); return out; }
  const box = list.box!;
  if (Math.abs(box[Y]! - (foot(at) + law.gap)) > NEAR) fault(2, `the stock begins at ${box[Y]}, the banner ends at ${foot(at)} and the space under a banner is ${law.gap}`);
  const frames = calm.filter((el) => el !== old && inSight(el) && !isGround(el) && holds(el.box!, was)).map((el) => el.box!);
  const frame = frames.sort((a, b) => a[W]! * a[H]! - b[W]! * b[H]!)[0];
  const inside = frame === undefined ? foot(was) : foot(frame) - (was[Y]! - frame[Y]!);
  if (foot(box) > inside + NEAR) fault(2, `the stock ends at ${foot(box)}, the inside of its frame at ${inside}`);
  const rows = (list.children ?? []).filter(inSight).map((row) => row.box![H]!);
  if (rows.length === 0 || box[H]! <= 0 || Math.max(...rows) > box[H]! + NEAR) fault(2, `the stock is ${box[H]} high and its tallest thing ${Math.max(0, ...rows)}`);

  // 3  The banner is whole.
  const kids = (banner.children ?? []).filter(inSight);
  const [says, offers] = [SAYS[trouble], OFFERS[trouble]];
  const keys = said(banner.children).sort();
  if (says === null || JSON.stringify(keys) !== JSON.stringify([says, ...offers].sort())) fault(3, `the banner says ${keys.join(' ')}`);
  const plate: Box = [0, 0, at[W]!, at[H]!];
  for (const [i, kid] of kids.entries()) {
    if (!holds(plate, kid.box!)) fault(3, `"${kid.name}" of the banner leaves its plate`);
    if (kids.slice(0, i).some((other) => meets(kid.box!, other.box!))) fault(3, `"${kid.name}" of the banner meets another piece of it`);
    if (kid.text_key === says) {
      const size = sizeAt(kid, file);
      const lines = lineCount(saidBy(kid), kid.style, size, kid.box![W]! - iconRoom(kid));
      const room = Math.floor((kid.box![H]! + NEAR) / (size * (kid.line_height ?? LINE_HEIGHT)));
      if (lines === null || lines > room || (kid.lines !== undefined && lines > kid.lines)) fault(3, `the banner's sentence takes ${lines} lines in a box of ${room} that names ${kid.lines}`);
    } else if (kid.text_key !== undefined) {
      const wide = wordWidth(kid, file);
      if (wide === null || wide > kid.box![W]! + NEAR) fault(3, `the offer "${kid.name}" is ${kid.box![W]} wide and its word ${wide}`);
    }
  }

  // 4  On its grounds alone: a ground of the view, and a frame that holds the stock's window whole.
  const own = now.filter((el) => el !== banner && inSight(el) && !isGround(el) && !holds(el.box!, was));
  const hit = pieces(own).find((p) => meets(p.box, at));
  if (hit !== undefined) fault(4, `the banner lies on "${hit.el.name}"`);

  // 5  The same shop.
  if (JSON.stringify(storeOn(now)) !== JSON.stringify(storeOn(calm))) fault(5, `the shop reads ${JSON.stringify(storeOn(now))}, with no trouble ${JSON.stringify(storeOn(calm))}`);
  const [things, stood] = [tilesOf([list]).map((tile) => idOn(tile)), tilesOf([old]).map((tile) => idOn(tile))];
  if (things.length === 0 || JSON.stringify(things) !== JSON.stringify(stood)) fault(5, `the stock holds ${things.length} things, with no trouble ${stood.length}, or in another order`);

  // 6  The dock does not move.
  const [outside, before] = [kept(now.filter((el) => el !== list && el !== banner)), kept(calm.filter((el) => el !== old))];
  const moved = before.findIndex((piece, i) => piece !== outside[i]);
  if (outside.length !== before.length || moved !== -1) fault(6, `${outside.length} pieces outside the stock, with no trouble ${before.length}; the first that differs: ${outside[moved] ?? 'none'} for ${before[moved] ?? 'none'}`);

  // 7  The controls.
  const [pressedCalm, pressedNow] = [composedOf(file, calm).controls, composedOf(file, now).controls];
  const lost = pressedCalm.filter((c) => c.enabled && !pressedNow.some((n) => n.id === c.id && n.enabled));
  if (lost.length > 0) fault(7, `${lost.length} controls live with no trouble are not (the first: ${lost[0]!.id})`);
  const offered = pressedNow.filter((c) => offers.includes(c.id));
  if (offered.length !== offers.length || offered.some((c) => !c.enabled || !(c.hit.width > 0 && c.hit.height > 0))) fault(7, `the banner's offers live: ${offered.filter((c) => c.enabled).map((c) => c.id).join(' ')}`);
  const mine = pressedNow.filter((c) => !offers.includes(c.id));
  const under = mine.filter((c) => c.enabled && !c.unseen && offered.some((o) => laps(o.hit, c.hit)));
  if (under.length > 0) fault(7, `an offer of the banner lies on the control ${under[0]!.id}`);
  const told = (controls: readonly { id: string }[]): string => controls.map((c) => c.id).join(' ');
  if (told(mine) !== told(pressedCalm)) fault(7, `the controls stand "${told(mine)}", with no trouble "${told(pressedCalm)}"`);

  // 8  The law after it.
  const lawful = underSaveBanner({ ...file, elements: now }, trouble, () => form, false);
  if (lawful === null || JSON.stringify(lawful.elements) !== JSON.stringify(now)) fault(8, 'the banner\'s law does not leave the view as it is');
  const changed = underSaveBanner({ ...file, elements: now }, trouble, () => form, true);
  if (trouble === STORAGE && (changed === null || !said(changed.elements).includes(CHANGED_SAYS))) fault(8, 'the storage\'s banner takes no changed state');

  // 9  A finger hits one row alone.
  const inList = mine.filter((c) => c.list !== undefined && c.enabled && !c.unseen);
  const pair = inList.flatMap((c, i) => inList.slice(0, i).filter((other) => laps(other.hit, c.hit)).map((other) => `${other.id} and ${c.id}`));
  if (inList.length === 0 || pair.length > 0) fault(9, inList.length === 0 ? 'no thing of the stock in sight takes a press' : `two things of the stock take a press in one place: ${pair[0]}`);
  return out;
}

/** The moments of the Store the sideways phone holds at the first Text size that are no form composed under a banner. */
const calmMoments = (): string[] => filesOf(SCREEN).filter((of) => of.family === SIDEWAYS && of.size === T100 && roomOf(of.moment) === null).map((of) => of.moment);
/** The carried files this file holds: of those moments but the ones named NOT DONE, at every Text size. */
const heldFiles = (): Carried[] => { const moments = calmMoments().filter((moment) => !NOT_DONE.includes(moment)); return filesOf(SCREEN).filter((of) => of.family === SIDEWAYS && moments.includes(of.moment)); };

interface Walked { asked: number; sizes: Map<string, number>; faults: string[]; clauses: Map<number, number> }
let walked: Walked | null = null;
function walk(): Walked {
  if (walked !== null) return walked;
  const out: Walked = { asked: 0, sizes: new Map(), faults: [], clauses: new Map() };
  for (const of of heldFiles()) {
    out.asked += 1;
    out.sizes.set(of.size, (out.sizes.get(of.size) ?? 0) + 1);
    const form = formOf(of.file, STORAGE);
    const found = form === null ? [{ clause: NONE, what: 'no form of the banner' }] : judge(of.file, STORAGE, form, boundUnder(of, null), boundUnder(of, STORAGE));
    for (const f of found) out.clauses.set(f.clause, (out.clauses.get(f.clause) ?? 0) + 1);
    out.faults.push(...found.map((f) => `${of.name} under ${STORAGE}: ${f.clause} ${f.what}`));
  }
  walked = out;
  return out;
}

describe('the Store of the sideways phone under the storage\'s notice (row O3561): the banner stands over the stock, the stock gives the room with a row whole, and the dock does not move', () => {
  beforeAll(async () => { await widths(); });

  it('on every carried file of a moment held at the first Text size but those named NOT DONE, at every Text size, bound as the page binds it: the nine clauses of this file\'s head', () => {
    const { asked, sizes, faults, clauses } = walk();
    console.log(`the Store of the sideways phone under the storage's notice: ${asked} files asked (${TEXT_SIZES.map((size) => `${sizes.get(size) ?? 0} at "${size}"`).join(', ')}); ${faults.length} faults${faults.length === 0 ? '' : ` (by clause: ${[...clauses].sort((a, b) => a[0] - b[0]).map(([c, n]) => `${c}: ${n}`).join(', ')}); the first: ${faults[0]!.slice(0, 400)}`}`);
    expect(asked).toBeGreaterThan(0);
    expect([...sizes.keys()].sort()).toEqual([...TEXT_SIZES].sort());
    expect(faults).toEqual([]);
  }, G2_READS_FILES_MS);

  it('the moments named NOT DONE are held at the first Text size, and they alone are bound under the storage\'s trouble from the file they are bound from with none', () => {
    const moments = calmMoments();
    expect(NOT_DONE.filter((moment) => !moments.includes(moment))).toEqual([]);
    const bare = moments.filter((moment) => filesOf(SCREEN).some((of) => of.family === SIDEWAYS && of.moment === moment && roomUnderBanner(SCREEN, of.file, of.moment, STORAGE, siblingOf(of)).file === of.file));
    console.log(`the Store of the sideways phone: ${moments.length} moments held at the first Text size; bound under the storage's trouble from their calm file at some Text size: ${bare.length}`);
    expect([...bare].sort()).toEqual([...NOT_DONE].sort());
  }, G2_READS_FILES_MS);

  // THE CLAUSES' OWN TEETH. One carried view at the second Text size (where, before the cure of this row, the
  // banner stood by the hand that lays it over a list, so every clause was reached while the walk above was
  // red at clause 1), under the storage's trouble, broken one way a case; the same judge the walk asks must
  // name the clause.
  describe('each clause names a view made to break it', () => {
    const made = (): { file: LayoutFile; form: LayoutFile; calm: LayoutElement[]; now: () => LayoutElement[] } => {
      const of = heldFiles().find((file) => file.size === T125)!;
      return { file: of.file, form: formOf(of.file, STORAGE)!, calm: boundUnder(of, null), now: () => boundUnder(of, STORAGE) };
    };
    const clauses = (found: Fault[]): number[] => [...new Set(found.map((f) => f.clause))];
    const bannerOf = (now: LayoutElement[]): LayoutElement => now.find((el) => el.part === BANNER_PART)!;
    const listOf = (now: LayoutElement[]): LayoutElement => now.find(isList)!;

    it('the view as the game lays it breaks none', () => {
      const { file, form, calm, now } = made();
      expect(judge(file, STORAGE, form, calm, now())).toEqual([]);
    }, G2_READS_FILES_MS);

    it('1: the view with no banner; the view with a piece laid after its banner; the banner laid a unit to the right', () => {
      const { file, form, calm, now } = made();
      expect(clauses(judge(file, STORAGE, form, calm, calm))).toEqual([1]);
      const view = now();
      view.push(view.shift()!);
      expect(clauses(judge(file, STORAGE, form, calm, view))).toEqual([1]);
      const aside = now();
      const banner = bannerOf(aside);
      banner.box = [banner.box![X]! + [banner].length, banner.box![Y]!, banner.box![W]!, banner.box![H]!];
      expect(clauses(judge(file, STORAGE, form, calm, aside))).toContain(1);
    }, G2_READS_FILES_MS);

    it('2: the stock begun a unit higher; the stock ending under the inside of its frame; the stock lower than its tallest thing', () => {
      const { file, form, calm, now } = made();
      const [high, low, short] = [now(), now(), now()];
      const one = [listOf(high)].length;
      const lift = listOf(high);
      lift.box = [lift.box![X]!, lift.box![Y]! - one, lift.box![W]!, lift.box![H]!];
      expect(clauses(judge(file, STORAGE, form, calm, high))).toContain(2);
      const drop = listOf(low);
      drop.box = [drop.box![X]!, drop.box![Y]!, drop.box![W]!, drop.box![H]! + foot(bannerOf(low).box!)];
      expect(clauses(judge(file, STORAGE, form, calm, low))).toContain(2);
      const cut = listOf(short);
      cut.box = [cut.box![X]!, cut.box![Y]!, cut.box![W]!, Math.max(...cut.children!.filter(inSight).map((row) => row.box![H]!)) - one];
      expect(clauses(judge(file, STORAGE, form, calm, short))).toContain(2);
    }, G2_READS_FILES_MS);

    it('3 and 8: the banner without its sentence is not whole, and takes no changed state', () => {
      const { file, form, calm, now } = made();
      const view = now();
      const banner = bannerOf(view);
      const strip = (els: LayoutElement[]): LayoutElement[] => els.filter((el) => el.text_key !== SAYS[STORAGE]).map((el) => (el.children === undefined ? el : { ...el, children: strip(el.children) }));
      banner.children = strip(banner.children ?? []);
      const found = clauses(judge(file, STORAGE, form, calm, view));
      expect(found).toContain(3);
      expect(found).toContain(8);
    }, G2_READS_FILES_MS);

    it('3 and 7: the banner without one of its offers is not whole, and that offer is not live', () => {
      const { file, form, calm, now } = made();
      const view = now();
      const banner = bannerOf(view);
      const [offer] = OFFERS[STORAGE];
      const strip = (els: LayoutElement[]): LayoutElement[] => els.filter((el) => !said([el]).includes(offer!)).map((el) => (el.children === undefined ? el : { ...el, children: strip(el.children) }));
      banner.children = strip(banner.children ?? []);
      const found = clauses(judge(file, STORAGE, form, calm, view));
      expect(found).toContain(3);
      expect(found).toContain(7);
    }, G2_READS_FILES_MS);

    it('4: the banner laid one height lower lies on the stock', () => {
      const { file, form, calm, now } = made();
      const view = now();
      const banner = bannerOf(view);
      banner.box = [banner.box![X]!, foot(banner.box!), banner.box![W]!, banner.box![H]!];
      expect(clauses(judge(file, STORAGE, form, calm, view))).toContain(4);
    }, G2_READS_FILES_MS);

    it('5 and 7: the view with two things of its stock changed about', () => {
      const { file, form, calm, now } = made();
      const view = now();
      const kids = listOf(view).children!;
      const [one, two] = kids.flatMap((kid, at) => (tilesOf([kid]).length > 0 ? [at] : []));
      [kids[one!], kids[two!]] = [kids[two!]!, kids[one!]!];
      const found = clauses(judge(file, STORAGE, form, calm, view));
      expect(found).toContain(5);
      expect(found).toContain(7);
    }, G2_READS_FILES_MS);

    it('6: a piece outside the stock moved by a unit', () => {
      const { file, form, calm, now } = made();
      const view = now();
      const piece = view.find((el) => !isList(el) && el.part !== BANNER_PART && inSight(el) && !isGround(el))!;
      piece.box = [piece.box![X]!, piece.box![Y]! + [piece].length, piece.box![W]!, piece.box![H]!];
      expect(clauses(judge(file, STORAGE, form, calm, view))).toContain(6);
    }, G2_READS_FILES_MS);

    it('7: a control of the calm view that the view has out of sight', () => {
      const { file, form, calm, now } = made();
      const view = now();
      const first = composedOf(file, calm).controls.find((c) => c.enabled && c.list === undefined)!;
      const hide = (els: LayoutElement[]): void => { for (const el of els) { if (el.name === first.name) el.hidden = true; hide(el.children ?? []); } };
      hide(view);
      expect(clauses(judge(file, STORAGE, form, calm, view))).toContain(7);
    }, G2_READS_FILES_MS);

    it('0: a form of the notices that holds no banner; a view with no trouble that holds no stock', () => {
      const { file, form, calm, now } = made();
      expect(clauses(judge(file, STORAGE, { ...form, elements: [] }, calm, now()))).toEqual([NONE]);
      expect(clauses(judge(file, STORAGE, form, calm.filter((el) => !isList(el)), now()))).toEqual([NONE]);
    }, G2_READS_FILES_MS);

    it('2: the stock with no thing in sight', () => {
      const { file, form, calm, now } = made();
      const view = now();
      for (const kid of listOf(view).children!) kid.hidden = true;
      expect(clauses(judge(file, STORAGE, form, calm, view))).toContain(2);
    }, G2_READS_FILES_MS);

    it('3: a piece of the banner that leaves its plate; two pieces of it that meet; its sentence in a box lower than a line; an offer narrower than its word', () => {
      const { file, form, calm, now } = made();
      const faultsOf = (turn: (kids: LayoutElement[], banner: LayoutElement) => void): string[] => {
        const view = now();
        const banner = bannerOf(view);
        turn(banner.children!.filter(inSight), banner);
        return judge(file, STORAGE, form, calm, view).filter((f) => f.clause === 3).map((f) => f.what);
      };
      const worded = (kids: LayoutElement[], offer: boolean): LayoutElement => kids.find((kid) => kid.text_key !== undefined && (kid.text_key !== SAYS[STORAGE]) === offer)!;
      const one = [file].length;
      expect(faultsOf(() => undefined)).toEqual([]);
      expect(faultsOf((kids, banner) => { const [kid] = kids; kid!.box = [banner.box![W]!, kid!.box![Y]!, kid!.box![W]!, kid!.box![H]!]; }).some((what) => what.endsWith('leaves its plate'))).toBe(true);
      expect(faultsOf((kids) => { const [first, second] = kids; second!.box = [...first!.box!]; }).some((what) => what.endsWith('meets another piece of it'))).toBe(true);
      expect(faultsOf((kids) => { const says = worded(kids, false); says.box = [says.box![X]!, says.box![Y]!, says.box![W]!, one]; }).some((what) => what.startsWith('the banner\'s sentence takes'))).toBe(true);
      expect(faultsOf((kids) => { const offer = worded(kids, true); offer.box = [offer.box![X]!, offer.box![Y]!, one, offer.box![H]!]; }).some((what) => what.startsWith('the offer'))).toBe(true);
    }, G2_READS_FILES_MS);

    it('7: a control of the view laid where an offer of the banner stands', () => {
      const { file, form, calm, now } = made();
      const view = now();
      const first = composedOf(file, calm).controls.find((c) => c.enabled && !c.unseen && c.list === undefined)!;
      const [offer] = OFFERS[STORAGE];
      const at = (name: (el: LayoutElement) => boolean): Box => pieces(view).find((p) => name(p.el))!.box;
      const [from, to] = [at((el) => el.name === first.name), at((el) => el.text_key === offer)];
      const top = view.find((el) => el.part !== BANNER_PART && pieces([el]).some((p) => p.el.name === first.name))!;
      top.box = [top.box![X]! + to[X]! - from[X]!, top.box![Y]! + to[Y]! - from[Y]!, top.box![W]!, top.box![H]!];
      expect(judge(file, STORAGE, form, calm, view).filter((f) => f.clause === 7).some((f) => f.what.startsWith('an offer of the banner lies on the control'))).toBe(true);
    }, G2_READS_FILES_MS);

    it('9: two things of the stock laid in one place', () => {
      const { file, form, calm, now } = made();
      const view = now();
      const [first, second] = listOf(view).children!.filter((kid) => inSight(kid) && tilesOf([kid]).length > 0);
      second!.box = [...first!.box!];
      expect(clauses(judge(file, STORAGE, form, calm, view))).toContain(9);
    }, G2_READS_FILES_MS);
  });
});
