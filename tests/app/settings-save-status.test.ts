// THE SETTINGS' SAVE STATUS ROW SAYS HOW THE SAVE STANDS (the keeper's row O2771, found by floor reader 6 on a
// built page, Dec 10, 2026: "the Save group's status row says "Saved on this device" on a page that does not
// save").
//
// THE PLAN (game-plan/GAME-PLAN-settings.md l.67, the row `Save status`, shown "Always"): "Read-only status
// showing storage scope (`Saved on this device`, `Saved in this browser` (`menu.settings.save_browser`; LR396,
// LR460 (1)), `Progress cannot be saved` with `Retry save`, or `Dusk Knight is open in another tab` read-only
// notice)". And game-plan/GAME-PLAN-exact-rules.md l.131 (H7), of a page whose storage refuses: "avoid a saved
// check mark ... Settings says what is available"; l.129 (H6), of a page beside the one that writes: "Other
// tabs show `Dusk Knight is open in another tab` and can view the last saved menu and settings read-only".
//
// WHAT MAIN DOES (57b00891, MEASURED by this file): the row's value is a word of the carried files
// (`menu.settings.save_ok`) and nothing binds it: no .ts file of src but the text's own list names the key
// (src/data/text.ts), and the trouble's banner lies on the Title and on Main alone (src/app/trouble.ts GROUND_OF). So in the
// four windows the Settings of a page that cannot save, and of a page that reads only, say "Saved on this
// device" and say nothing of the trouble.
//
// A RED, written before its cure: of the three clauses of each window the first holds what the cure must keep
// (a page that saves says where it is saved), the other two fail on main.
// EVERY CLAUSE ASKS WHAT A PLAYER MEETS: the words composed on the Settings with the Save group open. Where
// on that screen the word stands is not asked, so the cure is free to lay it in the row as l.67 writes it.
// NOT ASKED HERE, and no pick made: l.67's "with `Retry save`". LR489 (a) calls the Save status rows "a
// read-only fact row ... nothing to press", and no line read says what form a Retry takes there: the owner's
// or the lead's to say; a clause follows the word.
//
// THE ROW HOLDS ITS LINE (the second describe; a red of its own, written before the cure). The carried files
// hold a moment of Settings composed for each trouble (the moment whose list says the banner's own word in the
// row: `save_cannot_save`, `save_read_only`), which no line of src opens (READ, Dec 10, 2026). There the longer
// word takes a taller row where it must (7 of the 24 files: the upright phone, and Text 150 on the computer and
// the iPad), and every row under it stands lower. So in each of the 12 files of the plain Save group, told each
// trouble, the list's parts stand in the boxes, with the lines, of that composed moment, and the list (which
// keeps its own box: no banner stands over it) moves by that moment's height of rows where it is over its own:
// the word is never laid in a box composed for a shorter one.
// SET RIGHT with the second screens' helper's forms (Dec 11, 2026): the build now carries forms that hold the
// trouble's word beside the line of no ride and beside Export's tip, so "the moment whose list says the banner's
// word" is no longer one; the composed moment is asked of his call for a ride kept under the banner, and the
// plain files are named by the row's own file (the core now shows a page with no ride kept the form of that way,
// which is not the plain group). On his 30a866cf alone the two clauses failed by that count (4 forms for the
// storage, 2 for the other tab, where 1 was asked), MEASURED on the joined tree before the core's call was laid.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import type { SaveStatus } from '../../src/app/save/index';
import { bannerOf } from '../../src/app/trouble';
import { each } from '../../src/ui/bind';
import type { BindContext } from '../../src/ui/bind';
import { SAYS } from '../../src/ui/binders/save_notices';
import { saveForm } from '../../src/ui/binders/g2/save-forms';
import { bind, screens, viewOf } from '../../src/ui/binders/settings';
import type { SettingsView } from '../../src/ui/binders/settings';
import { freshRunUi } from '../../src/ui/flow';
import { PLAIN_MOMENT, SCOPE_MOMENT } from '../../src/ui/save-status-row';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { words } from '../../src/ui/words';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { carried } from '../ui/binders/g2-kit';
import type { Carried } from '../ui/binders/g2-kit';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, SEED, WINDOW_NAMES, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage, within } from './save/web';

/** The limit of a test of this file: it reads carried files and rides no loop (the tools' own least for such a test). */
const TEST_MS = READS_FILES_MS;
/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** A control of the Save group, by which the group is known to be open (tests/app/no-dead-control.test.ts has the same). */
const EXPORT = 'menu.settings.export';
/** The words of a save that is kept: the two storage scopes of l.67. */
const SAVED_KEYS = ['menu.settings.save_ok', 'menu.settings.save_browser'];
const SAVED = SAVED_KEYS.map((key) => words(key));
/** The word l.67 gives each way the save can fail. */
const TROUBLE: Readonly<Record<Exclude<SaveStatus, 'saved'>, string>> = {
  cannotSave: words('menu.save.cannot_save'),
  elsewhere: words('menu.save.other_tab'),
};
/** The plain Save group and its forms that say where a page keeps its save, as the row's own file names them. */
const PLAIN_MOMENTS: readonly string[] = [PLAIN_MOMENT, ...Object.values(SCOPE_MOMENT)];
/** The made wallets, the test's own (tests/app/save/tabs.test.ts has the same). */
const STORED = 1;
const BEYOND = 2;

/** A page whose save stands as named, made as tests/app/save/tabs.test.ts makes it, and its core. */
async function page(status: SaveStatus, window: string): Promise<Core> {
  const store = lastingStore();
  const web = browser();
  const door = faultyDoor(store.door());
  const a = await openPage(door, web.tab());
  await a.saves.changeAccount((draft) => { draft.gold = STORED; });
  if (status === 'cannotSave') {
    door.failWrites = true;
    expect((await a.saves.changeAccount((draft) => { draft.gold = BEYOND; })).saved).toBe(false);
  }
  if (status === 'elsewhere') {
    const b = await openPage(store.door(), web.tab());
    expect((await within(b.saves.takeOver())).status).toBe('saved');
  }
  expect(a.saves.status()).toBe(status);
  return createCore({ window: windowOf(window), seed: SEED, saves: a.saves });
}

/** The words on the Settings with the Save group open, reached from the Title's gear. */
function said(core: Core): string[] {
  expect(core.act(SETTINGS)).toBe('screen');
  for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) {
    if (composed(core).controls.some((c) => c.id === EXPORT)) break;
    core.act(tab);
  }
  expect(composed(core).controls.some((c) => c.id === EXPORT), 'the group that holds Export').toBe(true);
  return composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
}
const among = (texts: readonly string[], asked: readonly string[]): string[] => asked.filter((word) => texts.includes(word));

it('explains the campaign backup beside a usable Export on a storage-blocked upright phone', async () => {
  await widths();
  const core = await page('cannotSave', 'phoneUpright');
  const text = said(core).join(' ');
  expect(text).toMatch(/copy or download campaign progress/i);
  expect(text).toContain('No unfinished rides.');
  expect(text).toContain('Browser save unchanged. Import replaces it.');
  const { items, controls } = composed(core);
  const hint = items.find(i => i.kind === 'text' && i.text.includes('No unfinished rides.'));
  const button = controls.find(c => c.enabled && c.id === EXPORT);
  if (!button || hint?.kind !== 'text') throw Error('Missing campaign backup or Export');
  expect(hint.rect.y + hint.rect.height).toBeLessThanOrEqual(button.drawn.y);
  expect(controls.some(c => c.enabled && c.id === 'menu.save.retry')).toBe(true);
}, TEST_MS);

it('keeps Export reachable at 150% on a storage-blocked small landscape phone', async () => {
  await widths();
  const core = await page('cannotSave', 'phoneSideways');
  core.setWindow({ name: null, width: 1136, height: 640, deviceScale: 2, touch: true,
    insets: { top: 0, right: 0, bottom: 0, left: 0 } });
  core.store.setSetting('text_size_pct', 150);
  expect(core.store.textSizePct()).toBe(150);
  expect(core.layout().family).toBe('sideways_phone');
  said(core);
  const { items, controls } = composed(core);
  const hint = items.find(i => i.kind === 'text' && i.text.includes('No unfinished rides.'));
  const button = controls.find(c => c.enabled && c.id === EXPORT);
  if (!button || hint?.kind !== 'text') throw Error('Missing campaign backup or Export');
  const first = hint.text.split('.')[0]! + '.';
  expect(first).toMatch(/Export code: copy or download campaign progress only/);
  expect(lineMeasure('small_bold')!(first, hint.sizePx)).toBeLessThanOrEqual(hint.rect.width);
  expect(hint.clip?.height ?? hint.rect.height).toBeGreaterThanOrEqual(hint.rect.height / hint.lines);
  expect(hint.rect.y + hint.rect.height).toBeLessThanOrEqual(button.drawn.y);
  const quick = controls.find(c => c.enabled && !c.unseen && c.id === 'menu.save.export_btn');
  const retry = controls.find(c => c.enabled && !c.unseen && c.id === 'menu.save.retry');
  if (!quick || !retry) throw Error('Missing visible banner actions');
  expect(retry.hit.x + retry.hit.width).toBeLessThanOrEqual(quick.hit.x);
  const at = button.list ? { [button.list]: button.reach ?? 0 } : {};
  expect(composed(core, at).controls.find(c => c.id === EXPORT)).toMatchObject({ enabled: true, unseen: false });
}, TEST_MS);

describe("the Settings' Save status says how the save stands (O2771; GAME-PLAN-settings.md l.67; exact rules H6, H7)", () => {
  for (const window of WINDOWS) {
    it(`${window}: a page that saves says where it is saved, and names no trouble`, async () => {
      const texts = said(await page('saved', window));
      expect(among(texts, SAVED).length).toBeGreaterThan(0);
      expect(among(texts, Object.values(TROUBLE))).toEqual([]);
    }, TEST_MS);

    it(`${window}: a page whose storage refuses says "${TROUBLE.cannotSave}", and does not say it is saved`, async () => {
      const texts = said(await page('cannotSave', window));
      expect(among(texts, SAVED), 'H7: "avoid a saved check mark"').toEqual([]);
      expect(texts).toContain(TROUBLE.cannotSave);
    }, TEST_MS);

    it(`${window}: a page that reads only says "${TROUBLE.elsewhere}", and does not say it is saved`, async () => {
      const texts = said(await page('elsewhere', window));
      expect(among(texts, SAVED), 'l.67: one status of the four').toEqual([]);
      expect(texts).toContain(TROUBLE.elsewhere);
    }, TEST_MS);
  }
});

/** What a list and a line of words bear beyond a LayoutElement's own fields. */
type Placed = LayoutElement & { content_h?: number; lines?: number };
/** The parts of the list that holds a word, by the word's key (any of those given): the list is the part that bears the height of its rows. */
function listOf(elements: LayoutElement[], ...keys: string[]): Placed[] | null {
  let list: LayoutElement | null = null;
  for (const el of each(elements)) if ((el as Placed).content_h !== undefined && [...each([el])].some((k) => k.text_key !== undefined && keys.includes(k.text_key))) list = el;
  return list === null ? null : [...each([list])];
}
/** Where a list's parts stand: each part's box but the list's own (its screen's), and the lines of each. */
const placesOf = (list: Placed[]): unknown => list.map((el, i) => [el.name, i === 0 ? null : el.box, el.lines ?? null]);
/** How tall a list is, and the height of all its rows. */
const tallOf = (list: Placed[]): { own: number; rows: number } => ({ own: list[0]!.box![3]!, rows: list[0]!.content_h! });

describe("the Settings' Save status row holds its line (O2771): told a trouble, the Save group's list stands as the moment composed for that trouble", () => {
  const FILES = carried(screens[0]);
  const sibling = (of: Carried) => (moment: string): LayoutFile | null => FILES.find((c) => c.moment === moment && c.family === of.family && c.size === of.size)?.file ?? null;
  /** A file bound as the road binds it: a copy of its elements, the view given, its siblings at hand. */
  const shown = (of: Carried, view: SettingsView): LayoutElement[] => {
    const elements = structuredClone(of.file.elements);
    bind(elements, { screen: screens[0], state: null, ui: freshRunUi(), file: { ...of.file, elements }, sibling: sibling(of), view } as BindContext);
    return elements;
  };

  for (const status of Object.keys(TROUBLE) as (keyof typeof TROUBLE)[]) {
    it(`a page that stands "${status}": in every file of the plain Save group the list's parts stand as composed for "${TROUBLE[status]}"`, () => {
      const banner = bannerOf(status)!;
      const key = SAYS[banner]!;
      expect(words(key)).toBe(TROUBLE[status]);
      // The plain moments: the plain group, and the form of it that says where a page keeps its save (the row's
      // own file names both; the core shows the second to a page that saves with a ride kept).
      const plain = FILES.filter((c) => PLAIN_MOMENTS.includes(c.moment));
      expect(plain.length).toBeGreaterThan(0);
      for (const moment of PLAIN_MOMENTS) expect(plain.some((c) => c.moment === moment), moment).toBe(true);
      let taller = 0;
      for (const of of plain) {
        // The moment composed for the trouble: the one the second screens' helper's call names for a ride kept
        // under this banner, among the moments of this family (src/ui/binders/g2/save-forms.ts). The forms that
        // hold the line of no ride or the tip beside the banner say the trouble's word too, and are not the plain
        // group's: the core opens each for its own way (tests/app/save-form-call.test.ts).
        const held = FILES.filter((c) => c.family === of.family && c.size === of.size).map((c) => c.moment);
        const named = saveForm({ kept: true, trouble: banner, copied: false }, held);
        expect(named, `${of.name}: a form composed for the trouble`).not.toBeNull();
        const composedFor = FILES.filter((c) => c.family === of.family && c.size === of.size && c.moment === named);
        expect(composedFor.map((c) => c.moment), of.name).toHaveLength(1);
        expect(listOf(composedFor[0]!.file.elements, key), `${of.name}: its list says the trouble's word`).not.toBeNull();
        const want = listOf(composedFor[0]!.file.elements, key)!;
        const view = { ...viewOf({}), save: banner } as SettingsView;
        const got = listOf(shown(of, view), key);
        expect(got, `${of.name}: the list says ${key}`).not.toBeNull();
        expect(placesOf(got!), of.name).toEqual(placesOf(want));
        // The list keeps its own box (no banner stands over it here), and moves by the composed height of rows where that is over its own.
        const own = tallOf(listOf(of.file.elements, ...SAVED_KEYS)!).own;
        expect(tallOf(got!), of.name).toEqual({ own, rows: Math.max(own, tallOf(want).rows) });
        if (JSON.stringify(placesOf(want)) !== JSON.stringify(placesOf(listOf(of.file.elements, ...SAVED_KEYS)!))) taller++;
      }
      // The clause is not empty: the composed moment differs from the plain one in some file.
      expect(taller).toBeGreaterThan(0);
    }, TEST_MS);
  }
});
