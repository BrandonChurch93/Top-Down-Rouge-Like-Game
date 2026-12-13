// THE STORAGE BANNER LAID IN ITS CHANGED STATE (src/ui/save-banner.ts `inChangedState`, `underSaveBanner`;
// game-plan/GAME-PLAN-exact-rules.md l.131, H7: "If shared progress changed while blocked, do not overwrite it
// automatically; offer export of temporary progress or return to the existing saved profile"; the lead's ruling
// sb47 of Dec 11, 2026, 1:06 AM MT, the keeper's rows O2851 with O2978: "The banner of rule BN then reads the
// changed state: one sentence and two small buttons. The first is Export code ... The second is the return to
// the existing saved profile ... Retry save is not offered in that state").
// No form of that state is composed, so it is laid of the storage banner's own form. Held here, on every
// carried file of every screen in the four families at the three Text sizes: one clause, one test. What the
// page says and does in that state is asked of the page (tests/app/changed-notice-tab-closed.test.ts, floor
// reader 10's; tests/app/changed-while-blocked.test.ts, floor reader 6's); what a press asks, of the notices'
// reducer (tests/ui/binders/save-notices-changed.test.ts).
// THE WORDS FIT AS THE STORAGE'S OWN DO (the lead's sb48 of Dec 11, 2026, 2:53 AM MT, (a): "the key
// menu.save.changed is turned to its first sentence alone"; (b): "a taller banner only after a word of the
// planning side, not built now"): in every carried file the state's sentence is set no smaller than the
// storage's own sentence is in the same box, by the painter's sum on the lines the page breaks it in (two
// stand-ins, said at the sum). MEASURED by that sum, Dec 11, 2026: with the working words of two sentences
// ("Saved progress changed. This page is not saved.", the words before the ruling) 110 of the 156 files that
// hold the banner set the state's sentence smaller, the least 0.67 of its size, and the storage's own in none;
// with the first sentence alone, none of the 156.
// No number of the game is typed here.
import './fit/limit-files';
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { BANNERS } from '../../src/ui/binders/g2/trouble';
import { CHANGED_OFFERS, CHANGED_SAYS, OFFERS, SAYS } from '../../src/ui/binders/save_notices';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { BANNER_PART, bannerForm, inChangedState, standBanner, underSaveBanner } from '../../src/ui/save-banner';
import { FAMILIES, textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { composedOf } from './binders/g2-kit';

type Box = [number, number, number, number];
const ROOT = new URL('../../src/ui/layouts/', import.meta.url);
const read = (path: string): LayoutFile => JSON.parse(readFileSync(new URL(path, ROOT), 'utf8')) as LayoutFile;
/** The tail of a file's name at a Text size, as the carried files are named (src/ui/layouts.ts `layoutPath`). */
const PCT = 100; // per cent: a unit
const tailOf = (scale: number): string => (scale === textScales()[0] ? '' : `_t${scale * PCT}`);

interface Carried { at: string; file: LayoutFile; form: (trouble: (typeof BANNERS)[number]) => LayoutFile }
/** Every carried file of every screen, with the banner's form of its own family and Text size. */
const FILES: Carried[] = readdirSync(ROOT, { withFileTypes: true }).filter((d) => d.isDirectory()).flatMap((dir) => readdirSync(new URL(`${dir.name}/`, ROOT)).flatMap((name) => {
  const file = read(`${dir.name}/${name}`);
  const family = FAMILIES.find((f) => f === file.shape);
  if (family === undefined) return [];
  return [{ at: `${dir.name}/${name}`, file, form: (trouble) => { const from = bannerForm(trouble)!; return read(`${from.id}/${from.moment}_${family}${tailOf(file.text_scale)}.json`); } }];
}));

const STORAGE = 'storage';
const [EXPORT, RETURN] = CHANGED_OFFERS;
/** The storage banner's offer that the changed state does not hold: Retry save. */
const GONE = OFFERS[STORAGE].filter((offer) => !(CHANGED_OFFERS as readonly string[]).includes(offer));
const each = (list: readonly LayoutElement[]): LayoutElement[] => list.flatMap((el) => [el, ...each(el.children ?? [])]);
const keyed = (list: readonly LayoutElement[], key: string): LayoutElement[] => each(list).filter((el) => el.text_key === key);
/** The banners of a file that say a sentence, at any depth. */
const banners = (file: LayoutFile, says: string): LayoutElement[] => each(file.elements).filter((el) => el.part === BANNER_PART && (el.children ?? []).some((k) => k.text_key === says));
const box = (el: LayoutElement): Box => el.box as Box;
const foot = (b: Box): number => b[1] + b[3];
const right = (b: Box): number => b[0] + b[2];
const meets = (a: Box, b: Box): boolean => a[0] < right(b) && right(a) > b[0] && a[1] < foot(b) && foot(a) > b[1];
const around = (a: Box, b: Box): Box => { const [x, y] = [Math.min(a[0], b[0]), Math.min(a[1], b[1])]; return [x, y, Math.max(right(a), right(b)) - x, Math.max(foot(a), foot(b)) - y]; };
/** The room between two boxes that stand side by side, or one over the other. */
const between = (a: Box, b: Box): number => Math.max(b[0] - right(a), a[0] - right(b), b[1] - foot(a), a[1] - foot(b));
const child = (banner: LayoutElement, key: string): LayoutElement => (banner.children ?? []).find((k) => k.text_key === key)!;
/** A file with every banner of the save taken out, at any depth: what the state may not touch. */
const without = (list: readonly LayoutElement[]): unknown[] => list.filter((el) => el.part !== BANNER_PART).map((el) => ({ ...el, children: el.children === undefined ? undefined : without(el.children) }));

/** The carried files that hold the storage banner, each with its banner as carried and in the state. */
const HOLD = FILES.filter((c) => banners(c.file, SAYS[STORAGE]!).length > 0).map((c) => {
  const now = inChangedState(c.file);
  return { ...c, now, was: banners(c.file, SAYS[STORAGE]!), turned: banners(now, CHANGED_SAYS) };
});

describe('the storage banner in its changed state, laid of the banner\'s own composed form (sb47; exact rules H7, l.131)', () => {
  beforeAll(async () => { await widths(); });

  it('reads carried files that hold the storage banner in the four families at the three Text sizes, one banner each', () => {
    expect(new Set(HOLD.map((c) => c.file.shape))).toEqual(new Set(FAMILIES));
    expect(new Set(HOLD.map((c) => c.file.text_scale))).toEqual(new Set(textScales()));
    expect(HOLD.filter((c) => c.was.length !== [c.file].length).map((c) => c.at)).toEqual([]);
    expect(HOLD.filter((c) => c.turned.length !== c.was.length).map((c) => c.at)).toEqual([]);
  });

  it('says the state\'s sentence once, in the box the storage\'s sentence had, and no banner says that sentence any more (the Settings\' own status row, no part of the banner, says it as before)', () => {
    const faults = HOLD.filter((c) => {
      const [was, now] = [child(c.was[0]!, SAYS[STORAGE]!), child(c.turned[0]!, CHANGED_SAYS)];
      const outside = keyed(c.file.elements, SAYS[STORAGE]!).length - c.was.length;
      return keyed(c.now.elements, CHANGED_SAYS).length !== [now].length || banners(c.now, SAYS[STORAGE]!).length !== 0
        || keyed(c.now.elements, SAYS[STORAGE]!).length !== outside || JSON.stringify({ ...now, text_key: was.text_key }) !== JSON.stringify(was);
    });
    expect(faults.map((c) => c.at)).toEqual([]);
    // The row is met: a carried file says the storage's sentence outside its banner.
    expect(HOLD.some((c) => keyed(c.now.elements, SAYS[STORAGE]!).length > 0)).toBe(true);
  });

  it('offers Export code first and the return after it, and no Retry save: the banner\'s controls in their order', () => {
    const faults = HOLD.filter((c) => {
      const offers = (c.turned[0]!.children ?? []).flatMap((k) => (k.role === undefined || k.text_key === undefined ? [] : [k.text_key]));
      return JSON.stringify(offers) !== JSON.stringify(CHANGED_OFFERS) || GONE.some((key) => keyed(c.now.elements, key).length > 0)
        || JSON.stringify(composedOf(c.now).controls.map((k) => k.id).filter((id) => [...CHANGED_OFFERS, ...GONE].includes(id))) !== JSON.stringify(CHANGED_OFFERS);
    });
    expect(GONE.length).toBeGreaterThan(0);
    expect(faults.map((c) => c.at)).toEqual([]);
  });

  it('the two buttons hold the room the two held: Export code its own size in the first place, the return the first button\'s size ending where the second ended, the same room between them, each as composed but for its place', () => {
    const faults = HOLD.filter((c) => {
      const [first, second] = [box(child(c.was[0]!, GONE[0]!)), box(child(c.was[0]!, EXPORT))];
      const [exp, ret] = [child(c.turned[0]!, EXPORT), child(c.turned[0]!, RETURN)];
      const [a, b] = [box(exp), box(ret)];
      const sized = a[2] === second[2] && a[3] === second[3] && b[2] === first[2] && b[3] === first[3];
      const placed = a[0] === first[0] && a[1] === first[1] && right(b) === right(second) && foot(b) === foot(second);
      const roomed = !meets(a, b) && JSON.stringify(around(a, b)) === JSON.stringify(around(first, second)) && between(a, b) === between(first, second);
      const asWas = JSON.stringify({ ...exp, box: second }) === JSON.stringify(child(c.was[0]!, EXPORT))
        && JSON.stringify({ ...ret, box: first, name: null, text_key: null }) === JSON.stringify({ ...child(c.was[0]!, GONE[0]!), name: null, text_key: null });
      return !(sized && placed && roomed && asWas);
    });
    expect(faults.map((c) => c.at)).toEqual([]);
  });

  it('the return\'s words are drawn at their size in the first button\'s box: the painter sets them no smaller, on one line', () => {
    const style = child(HOLD[0]!.turned[0]!, RETURN).style;
    // The widths' table is read and holds the button's face: else no word here could be found too wide.
    expect(lineMeasure(style)).not.toBeNull();
    const faults = HOLD.filter((c) => {
      const texts = composedOf(c.now).items.flatMap((item) => (item.kind === 'text' ? [item] : []));
      const drawn = texts.filter((item) => item.text === words(RETURN));
      return drawn.length !== 1 || drawn.some((item) => (item as { fit?: number }).fit !== undefined || (item.told ?? []).length > 1);
    });
    expect(faults.map((c) => c.at)).toEqual([]);
  });

  it('the state\'s sentence is set no smaller than the storage\'s own in the same box, by the painter\'s own sum on the lines the page breaks it in (the lead\'s sb48, (a))', () => {
    type Word = Extract<ReturnType<typeof composedOf>['items'][number], { kind: 'text' }>;
    const faults = HOLD.flatMap((c) => {
      const el = child(c.turned[0]!, CHANGED_SAYS);
      const said = (file: LayoutFile, key: string): Word[] => composedOf(file).items.flatMap((item) => (item.kind === 'text' && item.text === words(key) ? [item] : []));
      const now = said(c.now, CHANGED_SAYS);
      if (now.length !== [el].length) return [`${c.at}: the state's sentence is drawn ${now.length} times`];
      const measure = lineMeasure(el.style, now[0]!.weight, el.tracking_em);
      if (measure === null) return [`${c.at}: no measure of the sentence's style`];
      // The storage's sentence in the very box (the Settings' own status row says it too, in another).
      const was = said(c.file, SAYS[STORAGE]!).filter((item) => JSON.stringify(item.rect) === JSON.stringify(now[0]!.rect));
      if (was.length !== [el].length) return [`${c.at}: the storage's sentence is drawn ${was.length} times in that box`];
      if (now[0]!.told !== undefined || was[0]!.told !== undefined) return [`${c.at}: the composer tells the lines of a sentence: this test's stand-in of the page's break does not hold there`];
      /**
       * The share of its size the painter draws a word at (src/ui/paint.ts `word`: the least of one, the room
       * over its widest line and, on more lines than one, the box's height over the lines' own), in the room
       * the icon beside it and its gap leave (`beside`). STAND-IN, two of them, since no painter runs here:
       * the icon as wide as it is high, and the page's own break (no lines are told of this sentence, so the
       * page breaks it at the room's width) as lines filled word by word.
       */
      const share = (item: Word): number => {
        const room = item.rect.width - (item.icon === undefined || item.icon.side === 'top' ? 0 : item.icon.h + item.icon.gap);
        const lines = item.lines <= [item].length ? [item.text] : item.text.split(' ').reduce<string[]>((laid, word) => {
          const last = laid[laid.length - 1];
          if (last !== undefined && measure(`${last} ${word}`, item.sizePx) <= room) return [...laid.slice(0, -1), `${last} ${word}`];
          return [...laid, word];
        }, []);
        const widest = Math.max(...lines.map((line) => measure(line, item.sizePx)));
        const tall = item.sizePx * item.lineHeight * lines.length;
        return Math.min(1, room / widest, lines.length > [item].length ? Math.max(item.rect.height, item.sizePx * item.lines) / tall : 1);
      };
      const [a, b] = [share(was[0]!), share(now[0]!)];
      return b < a ? [`${c.at}: the state's sentence at ${b} of its size, the storage's at ${a}`] : [];
    });
    expect(faults).toEqual([]);
  });

  it('nothing else of the file is moved or changed, and the file given is not changed', () => {
    const faults = HOLD.filter((c) => {
      const before = JSON.stringify(c.file);
      const again = inChangedState(c.file);
      const banner = { ...c.turned[0]!, children: null }, was = { ...c.was[0]!, children: null };
      return JSON.stringify(c.file) !== before || JSON.stringify(without(again.elements)) !== JSON.stringify(without(c.file.elements))
        || JSON.stringify({ ...again, elements: null }) !== JSON.stringify({ ...c.file, elements: null }) || JSON.stringify(banner) !== JSON.stringify(was);
    });
    expect(faults.map((c) => c.at)).toEqual([]);
  });

  it('a file that holds no storage banner is answered as it is, the very file: the other tab\'s notice has no such state', () => {
    const others = FILES.filter((c) => banners(c.file, SAYS[STORAGE]!).length === 0);
    expect(others.some((c) => banners(c.file, SAYS.other_tab!).length > 0)).toBe(true);
    expect(others.filter((c) => inChangedState(c.file) !== c.file).map((c) => c.at)).toEqual([]);
  });

  it('a screen laid under the banner of the save: told the state, the storage banner stands in it wherever it stands (its own, stood under a header, laid over a prompt); untold, and under the other tab\'s notice, the screen is as it was laid before', () => {
    const met = new Set<string>();
    const faults: string[] = [];
    for (const c of FILES) {
      for (const trouble of BANNERS) {
        const form = c.form(trouble);
        const give = (): LayoutFile => form;
        const plain = underSaveBanner(c.file, trouble, give)!;
        const told = underSaveBanner(c.file, trouble, give, true)!;
        if (JSON.stringify(underSaveBanner(c.file, trouble, give, false)) !== JSON.stringify(plain)) faults.push(`${c.at} under ${trouble}: untold is not as before`);
        if (trouble !== STORAGE) { if (told !== plain && JSON.stringify(told) !== JSON.stringify(plain)) faults.push(`${c.at} under ${trouble}: the state is laid`); continue; }
        if (JSON.stringify(told) !== JSON.stringify(inChangedState(plain))) faults.push(`${c.at} under ${trouble}: not the laid screen in the state`);
        const stands = banners(plain, SAYS[STORAGE]!).length;
        if (banners(told, CHANGED_SAYS).length !== stands || banners(told, SAYS[STORAGE]!).length !== 0) faults.push(`${c.at} under ${trouble}: a banner is left in its plain state`);
        if (stands > 0) met.add(standBanner(c.file, trouble, form).how);
      }
    }
    expect(faults).toEqual([]);
    // Each way a banner comes to stand on a screen was met with one in the state.
    expect([...met].sort()).toEqual(['over', 'own', 'under']);
  });
});
