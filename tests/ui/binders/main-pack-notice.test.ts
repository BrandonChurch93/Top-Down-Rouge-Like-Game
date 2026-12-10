// ROW O206: THE PACKS' NOTICES ON MAIN (work/OWED.md; game-plan/PACKS.md l.170: "The notices of states 8 and 10
// stand on the first menu screen after the run. They never stand over a run or over a pause"). The binder's half,
// laid from floor reader 6's patch of Dec 10, 2026, 7:13 AM MT (his red through the page's own core:
// b78c7b89, tests/app/pack-notice-on-menus.test.ts, the WORDS alone). Held here is the PLACE, which that red
// leaves open: on every file of Main the page reads that is no lock tip's (a press on Main puts the notice away,
// so the tip and the notice never stand together), in four families at three Text sizes, with each notice of
// each sample pack:
//   (1) the notice's words are drawn once, on a plate, inside the page;
//   (2) it stands over no control, and no control moves or stops taking its press;
//   (3) it stands over no other word a player reads, but the title's lettering where a taller column leaves no
//       free room (MEASURED here: the upright phone under the Resume card and a banner, alone): the planning
//       lets Main's notice cover "art or lettering and never a control" (screens/main_menu.py, lock_notice);
//   (5) it lies on the rider's picture only where the column is taller than LEVEL SELECT over UPGRADES (the
//       Resume card, VIEW VICTORY) and leaves no room under it;
//   (4) not told, nothing is laid; a press on Main puts it away; it stays while Main stands unpressed; it goes
//       as Main is left.
// No number of the game is typed: every place is a box of a composed file.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { BindContext } from '../../../src/ui/bind';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutFile } from '../../../src/ui/layouts';
import { NOTICE_ADDED, NOTICE_REMOVED } from '../../../src/packs/owned';
import { emptyKept, openLevel } from '../../../src/ui/binders/g2/account';
import { ABANDONED, EARNED, LEVEL_SELECT, RESUME_CARD, VIEW_VICTORY, bind, doorKey, leftMain, press, screens, viewOf } from '../../../src/ui/binders/main_menu';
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
const FILES = carried(SCREEN).filter((c) => !c.moment.includes(TIP));
const REST: MainView = { gold: NONE, open: openLevel(emptyKept()), run: false, doors: [], tip: null };
const NOTICES: Said[] = [NOTICE_ADDED, NOTICE_REMOVED].flatMap((key) => [A, B, LONG].map((id) => ({ key, vars: { pack: pack(id).name } })));
const saidBy = (notice: Said): string => words(notice.key, notice.vars);
/** The title's lettering: the one thing of words a notice may cover (the game's name as art, no line a player is told). */
const LOGO = words('menu.title.logo');
/** A ride just abandoned: its receipt stands in the Resume card's room (src/ui/binders/main_menu.ts `layReceipt`). */
const RECEIPT: Receipt = { key: ABANDONED, amount: ONE };
/** The rider's picture: the one picture of a file that is not the first thing of the page, the painting. */
const riderOf = (file: LayoutFile): Rect | null => {
  const box = file.elements.find((el, i) => i > NONE && el.picture !== undefined && el.box !== undefined)?.box;
  return box === undefined ? null : { x: box[NONE]!, y: box[ONE]!, width: box[ONE + ONE]!, height: box[ONE + ONE + ONE]! };
};
/** What makes Main's column taller than LEVEL SELECT over UPGRADES: there it may leave no room under it. */
const TALL: readonly string[] = [RESUME_CARD, VIEW_VICTORY];
const SIBLINGS = carried(SCREEN);
function bound(c: Carried, view: MainView): Composed {
  const sibling = (moment: string): LayoutFile | null => SIBLINGS.find((s) => s.moment === moment && s.family === c.family && s.size === c.size)?.file ?? null;
  const elements = structuredClone(c.file.elements);
  bind(elements, { screen: SCREEN, state: null, ui: freshRunUi(), file: { ...c.file, elements }, view, sibling } as BindContext);
  return composedOf(c.file, elements);
}
const isText = (item: Item, said: string): boolean => item.kind === 'text' && item.text === said;

describe('the packs\' notice on Main (row O206; PACKS.md l.170)', () => {
  // The plate is fitted to its words by the widths' table: until it has come the binder lays the model's own measures.
  beforeAll(async () => { await widths(); });

  it('(1) to (3) on every file of Main that is no lock tip\'s, and under a receipt where the file holds the Resume card: the words once on a plate inside the page, over no control and no word but the title\'s lettering, the controls as they stood; (5) on the rider\'s picture only where the column holds more over LEVEL SELECT', () => {
    let seen = NONE, cases = NONE; const over: string[] = []; const onRider = new Set<string>(); const onLogo = new Set<string>(); const ridden = new Set<string>();
    for (const c of FILES) {
      const held = bound(c, REST).controls.map((control) => control.id);
      const [card, tall] = [held.includes(RESUME_CARD), TALL.some((control) => held.includes(control))];
      const views: MainView[] = [REST, ...(card ? [{ ...REST, receipt: RECEIPT }] : [])];
      for (const view of views) {
        const before = bound(c, view);
        const pageBox = before.items[NONE]!.rect;
        const rider = riderOf(c.file);
        cases += ONE;
        for (const notice of NOTICES) {
          const at = `${c.name}${view.receipt === undefined ? '' : ' with its receipt'} ${notice.key} ${notice.vars['pack']}`;
          const page = bound(c, { ...view, notice });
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
          // (3) The words a player reads: none under it but the title's lettering.
          for (const other of before.items) {
            if (other.kind !== 'text' || !laps(other.rect, box)) continue;
            if (other.text === LOGO && tall) onLogo.add(`${c.family} ${c.moment}`); else over.push(`${at}: over a word of the page`);
          }
          // (5) The rider's picture.
          if (rider !== null && laps(rider, box)) { onRider.add(tall ? '' : c.name); ridden.add(`${c.family} ${c.moment}${view.receipt === undefined ? '' : ' receipt'}`); }
          seen += ONE;
        }
      }
    }
    expect(seen).toBe(cases * NOTICES.length);
    expect(cases).toBeGreaterThan(FILES.length);
    expect(over).toEqual([]);
    expect([...onRider].filter((name) => name !== '')).toEqual([]);
    console.info(`O206: ${seen} notices laid on ${cases} bound files; on the title's lettering in ${[...onLogo].join(', ') || 'none'}; on the rider under a taller column: ${onRider.has('')} ${[...ridden].sort().join(', ')}`);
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
