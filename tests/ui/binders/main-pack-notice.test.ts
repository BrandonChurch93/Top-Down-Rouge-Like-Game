// ROW O206: THE PACKS' NOTICES ON MAIN (work/OWED.md; game-plan/PACKS.md l.170: "The notices of states 8 and 10
// stand on the first menu screen after the run. They never stand over a run or over a pause"). The binder's half,
// laid from floor reader 6's patch of Dec 10, 2026, 7:13 AM MT (his red through the page's own core:
// b78c7b89, tests/app/pack-notice-on-menus.test.ts, the WORDS alone). Held here is the PLACE, which that red
// leaves open: on every file of Main the page reads that is no lock tip's (a press on Main puts the notice away,
// so the tip and the notice never stand together), in four families at three Text sizes, with each notice of
// each sample pack:
//   (1) the notice's words are drawn once, on a plate, inside the page;
//   (2) it stands over no control, and no control moves or stops taking its press;
//   (3) it stands over no other word a player reads, and over the title's lettering only where the page holds
//       no free room for it (the planning lets Main's notice cover "art or lettering and never a control",
//       screens/main_menu.py, lock_notice);
//   (5) it lies on the rider's picture only where the page holds no free room for it. The picture's box is read
//       in the page's own measure (the lead's notice of Dec 10, 2026, 9:50 AM MT: the notice lay over the
//       lettering and the rider under a taller column; the former judge of this file read the rider's box in
//       the file's measure against the page's, so it was right on the computer alone);
//       A FREE ROOM is judged here, by no hand of the binder: a place for a plate of the laid plate's own size
//       inside the page's margins (what its highest thing keeps from its top, kept from its foot alike; the
//       ends of its things), a step of the column (LEVEL SELECT to UPGRADES) from every control, word and
//       picture of the page;
//   (4) not told, nothing is laid; a press on Main puts it away; it stays while Main stands unpressed; it goes
//       as Main is left.
// No number of the game is typed: every place is a box of a composed file.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { BindContext } from '../../../src/ui/bind';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { NOTICE_ADDED, NOTICE_REMOVED } from '../../../src/packs/owned';
import { emptyKept, openLevel } from '../../../src/ui/binders/g2/account';
import { ABANDONED, EARNED, LEVEL_SELECT, RESUME_CARD, UPGRADES, WITH_RECORD, bind, doorKey, leftMain, press, screens, viewOf } from '../../../src/ui/binders/main_menu';
import type { MainView, Receipt, Said } from '../../../src/ui/binders/main_menu';
import type { Composed, Item } from '../../../src/ui/compose';
import type { Rect } from '../../../src/ui/window-rule';
import { widths } from '../../../src/ui/own-words';
import { words } from '../../../src/ui/words';
import { A, B, LONG, pack } from '../../packs/helpers';
import { carried, composedOf, laps, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
const [NONE, ONE] = [[].length, [SCREEN].length];
/** The moments of a lock tip, by the word their names hold (src/ui/binders/main_menu.ts, `MainMoment`). */
const TIP = 'tooltip';
/** And none that says the record of the open level: while a notice stands the binder takes no such file (`momentOf`; tests/ui/binders/g2-main-longest.test.ts holds it). */
const FILES = carried(SCREEN).filter((c) => !c.moment.includes(TIP) && !c.moment.endsWith(WITH_RECORD));
const REST: MainView = { gold: NONE, open: openLevel(emptyKept()), run: false, doors: [], tip: null };
/** The reason line of a ride the build cannot read, by its key in the data's text: the dark card alone holds it (row O2618). */
const UNREAD_REASON = 'menu.resume.incompatible';
const holdsWord = (elements: readonly LayoutElement[], key: string): boolean => elements.some((el) => el.text_key === key || holdsWord(el.children ?? [], key));
/** The view of a Main at rest a file is bound with: the dark card's file by the view that asks for it (the card is the Resume card's control only then). */
const restOf = (c: Carried): MainView => (holdsWord(c.file.elements, UNREAD_REASON) ? { ...REST, run: true, unread: true } : REST);
const NOTICES: Said[] = [NOTICE_ADDED, NOTICE_REMOVED].flatMap((key) => [A, B, LONG].map((id) => ({ key, vars: { pack: pack(id).name } })));
const saidBy = (notice: Said): string => words(notice.key, notice.vars);
/** The title's lettering: the one thing of words a notice may cover (the game's name as art, no line a player is told). */
const LOGO = words('menu.title.logo');
/** A ride just abandoned: its receipt stands in the Resume card's room (src/ui/binders/main_menu.ts `layReceipt`). */
const RECEIPT: Receipt = { key: ABANDONED, amount: ONE };
const [X, Y, W, H] = [NONE, ONE, ONE + ONE, ONE + ONE + ONE];
/** A file's box in the page's own measure: the page is as wide as the file's first thing, the painting. */
const onPage = (box: number[], unit: number): Rect => ({ x: box[X]! * unit, y: box[Y]! * unit, width: box[W]! * unit, height: box[H]! * unit });
/** The rider's picture: the one picture of a file that is not the first thing of the page, the painting. */
const isRider = (el: LayoutElement, i: number): boolean => i > NONE && el.picture !== undefined && el.box !== undefined;
const SIBLINGS = carried(SCREEN);
interface Bound { page: Composed; elements: LayoutElement[] }
function bound(c: Carried, view: MainView): Bound {
  const sibling = (moment: string): LayoutFile | null => SIBLINGS.find((s) => s.moment === moment && s.family === c.family && s.size === c.size)?.file ?? null;
  const elements = structuredClone(c.file.elements);
  bind(elements, { screen: SCREEN, state: null, ui: freshRunUi(), file: { ...c.file, elements }, view, sibling } as BindContext);
  return { page: composedOf(c.file, elements), elements };
}
/**
 * THE JUDGE OF A FREE ROOM (no hand of the binder): true where a plate as wide and as high as `plate` could
 * stand inside the page's margins, more than `step` from every thing of `things` (the page's controls, words
 * and pictures, each by its box on the page). A room that is free holds a place against a thing or a margin
 * at its left and its top, so those places are the ones tried.
 */
function freeRoom(plate: Rect, things: Rect[], pictures: Rect[], controls: Rect[], pageHigh: number, step: number): boolean {
  const gap = step + ONE;
  const [left, right, top] = [Math.min(...things.map((b) => b.x)) + ONE, Math.max(...things.map((b) => b.x + b.width)) - ONE, Math.min(...things.map((b) => b.y)) + ONE];
  const floor = Math.max(pageHigh - top, ...controls.map((b) => b.y + b.height)) - ONE;
  const solid = [...things, ...pictures];
  const xs = [left, ...solid.map((b) => b.x + b.width + gap)].filter((x) => x >= left && x + plate.width <= right);
  const ys = [top, ...solid.map((b) => b.y + b.height + gap)].filter((y) => y >= top && y + plate.height <= floor);
  return xs.some((x) => ys.some((y) => !solid.some((b) => laps({ x: b.x - gap, y: b.y - gap, width: b.width + gap + gap, height: b.height + gap + gap }, { x, y, width: plate.width, height: plate.height }))));
}
const isText = (item: Item, said: string): boolean => item.kind === 'text' && item.text === said;
/** What a window shows of a box: the part of it inside the window; null where none is. */
function shown(box: Rect, pane: Rect | undefined): Rect | null {
  if (pane === undefined) return box;
  const [x, y] = [Math.max(box.x, pane.x), Math.max(box.y, pane.y)];
  const [width, height] = [Math.min(box.x + box.width, pane.x + pane.width) - x, Math.min(box.y + box.height, pane.y + pane.height) - y];
  return width > NONE && height > NONE ? { x, y, width, height } : null;
}
const isRect = (box: Rect | null): box is Rect => box !== null;

describe('the packs\' notice on Main (row O206; PACKS.md l.170)', () => {
  // The plate is fitted to its words by the widths' table: until it has come the binder lays the model's own measures.
  beforeAll(async () => { await widths(); });

  it('(1) to (3) on every file of Main that is no lock tip\'s, and under a receipt where the file holds the Resume card: the words once on a plate inside the page, over no control and no word, the controls as they stood; over the title\'s lettering and (5) on the rider\'s picture only where the page holds no free room', () => {
    let seen = NONE, cases = NONE; const faults: string[] = []; const onRider = new Set<string>(); const onLogo = new Set<string>(); let [ridden, lettered] = [NONE, NONE];
    for (const c of FILES) {
      const rest = restOf(c);
      const held = bound(c, rest).page.controls.map((control) => control.id);
      // A receipt stands in the room of the gold card alone: beside a ride kept, read or not, none is shown.
      const views: MainView[] = [rest, ...(held.includes(RESUME_CARD) && !rest.run ? [{ ...rest, receipt: RECEIPT }] : [])];
      for (const view of views) {
        const { page: before, elements } = bound(c, view);
        const pageBox = before.items[NONE]!.rect;
        const unit = pageBox.width / elements[NONE]!.box![W]!;
        const tops = [...(elements[NONE]!.children ?? []), ...elements.slice(ONE)].filter((el) => el.box !== undefined && el.hidden !== true);
        const pictures = tops.filter((el) => el.picture !== undefined).map((el) => onPage(el.box!, unit));
        // What a player sees: a control held by a list that scrolls is there by the part of it the list shows (the column of the sideways phone
        // under the dark card), and every word by what is shown of it: the judge holds a word that stands out of its holder's box (the NEW badge) too.
        const controls = before.controls.map((control) => shown(control.drawn, before.scrolls.find((list) => list.name === control.list)?.rect)).filter(isRect);
        const read = before.items.flatMap((item) => (item.kind === 'text' ? [shown(item.rect, item.clip)] : [])).filter(isRect);
        const things = [...tops.filter((el) => el.picture === undefined).map((el) => onPage(el.box!, unit)), ...controls, ...read];
        const [select, next] = [LEVEL_SELECT, UPGRADES].map((id) => before.controls.find((control) => control.id === id)!.drawn);
        const step = next!.y - select!.y - select!.height;
        expect(step, `${c.name}: UPGRADES stands under LEVEL SELECT`).toBeGreaterThan(NONE);
        expect(c.file.elements.some(isRider) ? pictures.length : ONE, `${c.name}: the rider's picture is read`).toBeGreaterThan(NONE);
        cases += ONE;
        for (const notice of NOTICES) {
          const kind = `${c.family} ${c.moment}${view.receipt === undefined ? '' : ' receipt'}`;
          const at = `${c.name}${view.receipt === undefined ? '' : ' with its receipt'} ${notice.key} ${notice.vars['pack']}`;
          const { page } = bound(c, { ...view, notice });
          const said = page.items.filter((item) => isText(item, saidBy(notice)));
          expect(said.length, `${at}: the words once`).toBe(ONE);
          expect(before.items.some((item) => isText(item, saidBy(notice))), `${at}: not told, not laid`).toBe(false);
          const word = said[NONE]!;
          const plate = page.items.find((item) => item.kind !== 'text' && !before.items.some((was) => JSON.stringify(was) === JSON.stringify(item)) && laps(item.rect, word.rect));
          expect(plate, `${at}: on a plate`).toBeDefined();
          const box = plate!.rect;
          for (const side of [word.rect, box]) {
            expect(side.x, `${at}: inside the page's left`).toBeGreaterThanOrEqual(pageBox.x);
            expect(side.y, `${at}: inside the page's top`).toBeGreaterThanOrEqual(pageBox.y);
            expect(side.x + side.width, `${at}: inside the page's right`).toBeLessThanOrEqual(pageBox.x + pageBox.width);
            expect(side.y + side.height, `${at}: inside the page's foot`).toBeLessThanOrEqual(pageBox.y + pageBox.height);
          }
          expect(word.rect.x, `${at}: the words inside their plate`).toBeGreaterThanOrEqual(box.x);
          expect(word.rect.x + word.rect.width, `${at}: the words inside their plate`).toBeLessThanOrEqual(box.x + box.width);
          // (2) The controls: none under it, none moved, none shut.
          expect(page.controls.map((control) => [control.id, control.enabled, control.drawn]), `${at}: the controls as they stood`).toEqual(before.controls.map((control) => [control.id, control.enabled, control.drawn]));
          for (const control of page.controls) expect(laps(box, control.drawn), `${at}: over the control ${control.id}`).toBe(false);
          // (3) The words a player reads: none under it; the title's lettering only where no room is free.
          const free = (): boolean => freeRoom(box, things, pictures, controls, pageBox.height, step);
          for (const other of before.items) {
            if (other.kind !== 'text' || !laps(other.rect, box)) continue;
            if (other.text !== LOGO) faults.push(`${at}: over a word of the page`);
            else if (free()) faults.push(`${at}: over the title's lettering where a room stands free`);
            else { onLogo.add(kind); lettered += ONE; }
          }
          // (5) The rider's picture, in the page's own measure: only where no room is free.
          if (pictures.some((rider) => laps(rider, box))) { if (free()) faults.push(`${at}: on the rider's picture where a room stands free`); else { onRider.add(kind); ridden += ONE; } }
          seen += ONE;
        }
      }
    }
    expect(seen).toBe(cases * NOTICES.length);
    expect(cases).toBeGreaterThan(FILES.length);
    expect(faults.length, faults.slice(NONE, NOTICES.length).join('; ')).toBe(NONE);
    console.info(`O206: ${seen} notices laid on ${cases} bound files; with no room free: ${lettered} over the title's lettering in ${onLogo.size} kinds of file (${[...onLogo].join('; ')}), ${ridden} on the rider's picture in ${onRider.size} (${[...onRider].join('; ')})`);
  });

  it('(4) a press on Main puts it away; it stays while Main stands unpressed; it goes as Main is left', () => {
    const notice = NOTICES[NONE]!, view: MainView = { ...REST, notice };
    expect(viewOf(emptyKept(), view).notice).toEqual(notice);
    expect('notice' in viewOf(emptyKept(), REST)).toBe(false);
    expect('notice' in viewOf(emptyKept())).toBe(false);
    expect('notice' in leftMain(view)).toBe(false);
    for (const door of EARNED) {
      const step = press(view, doorKey(door));
      expect(step?.kind, door).toBe('stay');
      expect('notice' in step!.view, door).toBe(false);
      expect(step!.view.tip, door).toBe(door);
    }
    const out = press(view, LEVEL_SELECT);
    expect(out?.kind).toBe('open');
    expect('notice' in out!.view).toBe(false);
  });
});
