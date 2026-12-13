// THE WORLD MAP UNDER THE SAVE'S BANNER (the keeper's row O3465; rule BN, game-plan/SCREENS-menus.md l.511; the
// lead's idle16 of Dec 12, 2026: "the World Map under the save notice: your pick (lands and painting move down
// by the step, and the map travels by that step on computer and iPad too) stands as a working pick").
//
// THE FAULT. The banner's law (src/ui/save-banner.ts, way 2) lays the banner under a view's header where a list
// that scrolls down (`clip: "y"`) gives the room. The World Map holds no such list: its room under the header
// is the map's own windows (the painting, the lands, on the sideways phone the picked plaque's halo), which move
// by the file's own word (`content_h`, `content_w`). So the law left all of the World Map as it was: a player
// whose storage refuses, or whose profile another page took, read no banner there and had no way to Retry save
// or to Export code from the map (MEASURED before the cure by this file: every lay asked for here was left
// "no list that scrolls stands under it to give the room").
//
// WHAT IS ASKED, on every carried file of the World Map under each trouble that has a banner, bound as the page
// binds a screen under a trouble (src/app/game.ts: `roomUnderBanner`, the binder, then the banner's law), each
// with the view of its own moment (a land not open picked on the file of that moment, a new save's on the rest):
//   the file then holds the kit's own banner (the law's way `own`), last of all, the banner of the notices'
//     form of the window and Text size whole (its words, its offers), under the header by the gap the form
//     leaves under its own, on no piece in sight and on no control;
//   the header is as it was, and so is the dock (everything that begins at or under the lands' foot: the land
//     tip on the computer, the iPad and the upright phone, the key legend, the pan bar);
//   the lands' window begins lower by the step (the banner's height and that gap) and is shorter by it, its
//     foot where it was, and the lands stand in it as they stood;
//   the painting is lower by the step, piece for piece, so each land stands on its painted place;
//   where the map travels down (the computer, the iPad, the upright phone) every window of the map travels
//     further by the step and they travel as one (the composer's `lead`), so what the banner's band hides at
//     rest is whole at the travel's end: the window travels over all it travelled over, and no piece is taller
//     than the shorter window that was not taller than the window;
//   where it does not (the sideways phone: the map pans sideways alone) every land in sight is whole in the
//     shorter window, and the column of the land tip beside the map is lower by the step and shorter by it,
//     its pieces in their order and inside it;
//   nothing ends lower than the view ended, no two pieces meet that did not, a frame holds what it held;
//   every control live with no trouble is live, and the banner's offers are live where it lies;
//   the storage's banner takes its changed state there (src/ui/save-banner.ts `inChangedState`).
// WHERE THE ROOM IS NOT THERE (the sideways phone alone, named below by file) the file is left to the letter as
// it is bound with no trouble, and the count is printed: NOT DONE, said in the hand-in.
// ON THE PAGE (the last test): a profile on Main whose storage refuses opens the World Map in each of the four
// windows and reads the banner there with its offers live.
// No word and no number of the game is typed here.
import '../fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { createCore } from '../../../src/app/core';
import type { Core } from '../../../src/app/core';
import { roomUnderBanner } from '../../../src/ui/binders/g2/banner-room';
import { OPENS } from '../../../src/ui/binders/g2/deeds';
import { BANNERS } from '../../../src/ui/binders/g2/trouble';
import type { Banner } from '../../../src/ui/binders/g2/trouble';
import { LEVEL_SELECT } from '../../../src/ui/binders/main_menu';
import { CHANGED_SAYS, OFFERS, SAYS } from '../../../src/ui/binders/save_notices';
import { LANDS, bind, isOpen, momentOf, newSaveView, screens } from '../../../src/ui/binders/world_map';
import type { MapView } from '../../../src/ui/binders/world_map';
import type { Item } from '../../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { BANNER_PART, HEADER_PART, bannerForm, bannerIn, standBanner, underSaveBanner } from '../../../src/ui/save-banner';
import { composed, quietField, SEED, toDefeat, WINDOW_NAMES, windowOf } from '../../app/helpers';
import { faultyDoor, lastingStore } from '../../app/save/kit';
import { browser, openPage } from '../../app/save/web';
import { RIDES_LOOP_MS } from '../fit/patience';
import { FAMILIES, G2_READS_FILES_MS, TEXT_SIZES, carried, composedOf, contextOf } from './g2-kit';
import type { Carried } from './g2-kit';

const [SCREEN] = screens;
const [X, Y, W, H] = [0, 1, 2, 3] as const;
type Box = number[];
/** Less than this of a unit of the layout is the arithmetic's own. */
const NEAR = 1e-6;
/** The window whose map pans sideways alone (game-plan/SCREENS-menus.md l.517). */
const SIDEWAYS = FAMILIES.find((family) => family.startsWith('sideways'))!;
const [, T125, T150] = TEXT_SIZES;
/**
 * NOT DONE: the files of the sideways phone on which the banner is not laid, by moment and Text size (the map
 * does not travel down there: the lands as laid, or the column of the land tip, have not the step to give).
 * Left as bound with no trouble. A file more in this list, or one less, is told by the test below.
 */
const NOT_LAID: readonly string[] = [`focus_land${T125}`, `focus_land${T150}`, `locked_land_tooltip${T150}`];

const foot = (box: Box): number => box[Y]! + box[H]!;
const end = (box: Box): number => box[X]! + box[W]!;
const meets = (a: Box, b: Box): boolean => a[X]! < end(b) - NEAR && b[X]! < end(a) - NEAR && a[Y]! < foot(b) - NEAR && b[Y]! < foot(a) - NEAR;
const holds = (outer: Box, inner: Box): boolean => inner[X]! >= outer[X]! - NEAR && inner[Y]! >= outer[Y]! - NEAR && end(inner) <= end(outer) + NEAR && foot(inner) <= foot(outer) + NEAR;
const same = (a: Box | undefined, b: Box | undefined): boolean => (a === undefined || b === undefined ? a === b : a.length === b.length && a.every((n, i) => Math.abs(n - b[i]!) < NEAR));
const lower = (box: Box, by: number): Box => [box[X]!, box[Y]! + by, box[W]!, box[H]!];
const inSight = (el: LayoutElement): boolean => el.box !== undefined && el.hidden !== true;
const isGround = (el: LayoutElement): boolean => el.bleed === true;
/** A window of the map: it cuts what it holds and moves by the file's own word. */
const isWindow = (el: LayoutElement): boolean => el.box !== undefined && (el.clip === true || el.clip === 'x');
const travelsDown = (el: LayoutElement): boolean => el.clip === true;
/** How far a window travels down, in the file's units (src/ui/compose.ts: `content_h` less the window's height). */
const travelOf = (el: LayoutElement): number => Math.max(0, (el.content_h ?? el.box![H]!) - el.box![H]!);
/** The two points of a line of the painting (research/round7/compose/SCHEMA.md: `points`), where an element holds them. */
const pointsOf = (el: LayoutElement): number[] | undefined => (el as LayoutElement & { points?: number[] }).points;
const sayings = (el: LayoutElement): string => JSON.stringify(el, (key, value: unknown) => (key === 'box' ? undefined : value));
const partOf = (item: Item): string | undefined => (item.kind === 'text' ? undefined : item.piece?.part);

/** Every piece in sight of a list with its box in the file's units, cut to the window that holds it. */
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
    return [{ el, box }, ...pieces(el.children ?? [], x + b[X]!, y + b[Y]!, isWindow(el) ? box : cut)];
  });
}

const forms = new Map<string, Carried[]>();
/** The notices' form of a trouble's banner for a file's window and Text size, as the page borrows it. */
function formOf(file: LayoutFile, trouble: Banner): LayoutFile | null {
  const from = bannerForm(trouble);
  if (from === null) return null;
  if (!forms.has(from.id)) forms.set(from.id, carried(from.id));
  return forms.get(from.id)!.find((held) => held.moment === from.moment && held.family === file.shape && held.file.text_scale === file.text_scale)?.file ?? null;
}
/**
 * The view a carried file is bound with: the page lays a view on the file of its own moment
 * (src/ui/binders/world_map.ts `momentOf`), so a file of the moment of a locked land picked is bound with one
 * picked (the land tip then says what opens it, and its column is full), every other with a new save's view.
 */
function viewFor(moment: string): MapView {
  const fresh = newSaveView();
  const shut = LANDS.find((land) => !isOpen(fresh, land.number));
  const locked: MapView | null = shut === undefined ? null : { ...fresh, picked: shut.number };
  return locked !== null && momentOf(locked) === moment && momentOf(fresh) !== moment ? locked : fresh;
}
/** A carried file bound as the page binds it under a trouble (null: with none): the room's file and siblings, then the binder. */
function boundUnder(of: Carried, trouble: Banner | null): LayoutElement[] {
  const room = roomUnderBanner(SCREEN, of.file, of.moment, trouble, () => null);
  const elements = structuredClone(room.file.elements);
  bind(elements, { ...contextOf(SCREEN, of, elements, viewFor(of.moment)), sibling: room.sibling });
  return elements;
}

interface Walked { asked: number; laid: number; left: string[]; faults: string[]; steps: Map<string, Set<number>> }
let walked: Walked | null = null;
function walk(): Walked {
  if (walked !== null) return walked;
  const out: Walked = { asked: 0, laid: 0, left: [], faults: [], steps: new Map() };
  for (const of of carried(SCREEN)) for (const trouble of BANNERS) {
    const file = of.file;
    const at = `${of.name} under ${trouble}`;
    const fault = (what: string): void => { out.faults.push(`${at}: ${what}`); };
    const form = formOf(file, trouble);
    const held = form === null ? null : bannerIn(form);
    if (form === null || held === null) { fault('no form of the banner'); continue; }
    out.asked += 1;
    const [calm, now] = [boundUnder(of, null), boundUnder(of, trouble)];
    const stood = standBanner({ ...file, elements: now }, trouble, form);
    if (stood.how !== 'own') {
      // Not laid: the file is the one bound with no trouble, to the letter.
      out.left.push(`${of.family} ${of.moment}${of.size} under ${trouble}`);
      if (JSON.stringify(now) !== JSON.stringify(calm)) fault(`left with no banner (${stood.how === 'none' ? stood.why : stood.how}) and not as it is bound with no trouble`);
      continue;
    }
    out.laid += 1;
    // The banner: last of all, the form's own, under the header by the form's gap.
    const banner = now[now.length - 1]!;
    const header = calm.find((el) => el.part === HEADER_PART && el.box !== undefined);
    if (banner.part !== BANNER_PART || now.filter((el) => el.part === BANNER_PART).length !== 1 || now.length !== calm.length + 1) { fault('the banner is not the one piece more, laid last'); continue; }
    if (header === undefined) { fault('no header'); continue; }
    const line = foot(header.box!);
    const formed = held.banner.box!;
    const step = formed[H]! + held.gap;
    if (!same(banner.box, [formed[X]!, line + held.gap, formed[W]!, formed[H]!])) fault(`the banner at ${banner.box!.join(' ')}, not under the header's foot ${line} by the form's gap ${held.gap}`);
    if (sayings(banner) !== sayings(held.banner)) fault('the banner is not the form\'s own, whole');
    const seen = out.steps.get(of.family) ?? new Set<number>();
    out.steps.set(of.family, seen.add(step));

    // Piece for piece against the file bound with no trouble.
    const windows = calm.filter((el) => isWindow(el) && el.box![Y]! >= line - NEAR);
    const paintings = calm.filter((el) => isWindow(el) && el.box![Y]! < line - NEAR);
    if (windows.length === 0 || paintings.length === 0) { fault('no window of the map, or no painting'); continue; }
    const dockFrom = Math.max(...windows.map((el) => foot(el.box!)));
    const down = windows.some(travelsDown);
    calm.forEach((was, i) => {
      const el = now[i]!;
      if (el.name !== was.name) { fault(`"${was.name}" is not where it was in the file's order`); return; }
      if (was.box === undefined) { if (JSON.stringify(el) !== JSON.stringify(was)) fault(`"${was.name}" changed`); return; }
      if (paintings.includes(was)) {
        if (!same(el.box, was.box)) fault(`the painting "${was.name}" is not in its box`);
        const [kids, were] = [el.children ?? [], was.children ?? []];
        const off = were.filter((kid, k) => {
          const moved = kids[k];
          if (moved === undefined || sayings({ ...moved, points: undefined } as LayoutElement) !== sayings({ ...kid, points: undefined } as LayoutElement)) return true;
          const [p, q] = [pointsOf(kid), pointsOf(moved)];
          const points = p === undefined ? q === undefined : q !== undefined && same(q, p.map((n, at2) => (at2 % 2 === 1 ? n + step : n)));
          return !points || !same(moved.box, kid.box === undefined ? undefined : lower(kid.box, step));
        });
        if (off.length > 0 || kids.length !== were.length) fault(`${off.length} of ${were.length} pieces of the painting "${was.name}" are not lower by the step ${step} (the first: "${off[0]?.name}")`);
        if (travelOf(el) !== travelOf(was) + (down ? step : 0)) fault(`the painting "${was.name}" travels ${travelOf(el)}, with no trouble ${travelOf(was)}, the step ${step}`);
        return;
      }
      if (was.box[Y]! < line - NEAR || was.box[Y]! >= dockFrom - NEAR) {
        // The header's own, the ground and the dock: as they were.
        if (JSON.stringify(el) !== JSON.stringify(was)) fault(`"${was.name}" (${was.box[Y]! < line - NEAR ? 'at the header' : 'of the dock'}) changed`);
        return;
      }
      if (windows.includes(was)) {
        if (!same(el.box, [was.box[X]!, was.box[Y]! + step, was.box[W]!, was.box[H]! - step])) fault(`the window "${was.name}" at ${el.box!.join(' ')}, with no trouble ${was.box.join(' ')}, the step ${step}`);
        if (JSON.stringify(el.children) !== JSON.stringify(was.children)) fault(`what the window "${was.name}" holds moved in it`);
        const kids = (el.children ?? []).filter(inSight).map((kid) => kid.box!);
        if (travelsDown(was)) {
          if (travelOf(el) !== travelOf(was) + step) fault(`the window "${was.name}" travels ${travelOf(el)}, with no trouble ${travelOf(was)}, the step ${step}`);
          // What the band hides at rest is whole at the travel's end: the window travels over all it travelled
          // over, and no piece that was no taller than the window is taller than the shorter one.
          if ((el.content_h ?? el.box![H]!) < (was.content_h ?? was.box[H]!) - NEAR) fault(`the window "${was.name}" travels over less than it did`);
          const cut = kids.filter((kid) => kid[H]! > el.box![H]! + NEAR && kid[H]! <= was.box![H]! + NEAR);
          if (cut.length > 0) fault(`${cut.length} pieces of the window "${was.name}" are taller than it`);
        } else {
          const cut = kids.filter((kid) => foot(kid) > el.box![H]! + NEAR && foot(kid) <= was.box![H]! + NEAR);
          if (cut.length > 0) fault(`${cut.length} pieces of the window "${was.name}", which does not travel down, end under its foot`);
        }
        return;
      }
      // A piece beside the map (the land tip's column of the sideways phone): where it was or lower by the step, a frame shorter by it.
      const by = el.box![Y]! - was.box[Y]!;
      const less = was.box[H]! - el.box![H]!;
      if (el.box![X] !== was.box[X] || el.box![W] !== was.box[W] || !(Math.abs(by) < NEAR || Math.abs(by - step) < NEAR) || !(Math.abs(less) < NEAR || (Math.abs(less - step) < NEAR && Math.abs(by - step) < NEAR))) fault(`"${was.name}" at ${el.box!.join(' ')}, with no trouble ${was.box.join(' ')}, the step ${step}`);
      if (sayings(el) !== sayings(was)) fault(`"${was.name}" changed beside its box`);
    });
    // The windows of the map travel as one, by the composer's own word.
    const travels = composedOf(file, now).scrolls.filter((s) => s.place === true && s.axis === undefined);
    if (down ? travels.length !== windows.length + paintings.length || new Set(travels.map((s) => s.lead ?? s.name)).size !== 1 : travels.length !== 0) fault(`${travels.length} windows travel down (${windows.length + paintings.length} of the map), under ${new Set(travels.map((s) => s.lead ?? s.name)).size} names`);

    // Nothing ends lower, no two pieces meet that did not, a frame holds what it held; the banner lies on none.
    const own = (list: LayoutElement[]): LayoutElement[] => list.filter((el) => inSight(el) && !isGround(el) && el.part !== BANNER_PART);
    const [before, after] = [own(calm), own(now)];
    if (before.length !== after.length) { fault('the pieces in sight are not those of the file bound with no trouble'); continue; }
    if (Math.max(...after.map((el) => foot(el.box!))) > Math.max(...before.map((el) => foot(el.box!))) + NEAR) fault('a piece ends lower than the view ended');
    for (let i = 0; i < before.length; i++) for (let j = 0; j < i; j++) {
      const [a, b, c, d] = [before[i]!.box!, before[j]!.box!, after[i]!.box!, after[j]!.box!];
      if (!meets(a, b) && meets(c, d)) fault(`"${after[i]!.name}" meets "${after[j]!.name}"`);
      if (holds(a, b) && !holds(c, d)) fault(`"${after[i]!.name}" no longer holds "${after[j]!.name}"`);
      if (holds(b, a) && !holds(d, c)) fault(`"${after[j]!.name}" no longer holds "${after[i]!.name}"`);
      if (a[Y]! < b[Y]! - NEAR && c[Y]! > d[Y]! + NEAR) fault(`"${after[i]!.name}" stood over "${after[j]!.name}" and stands under it`);
    }
    const hit = pieces(after).find((p) => meets(p.box, banner.box!));
    if (hit !== undefined) fault(`the banner lies on "${hit.el.name}"`);

    // The controls: every one live with no trouble is live, the banner's offers are live, and no offer lies on a control in sight.
    const [pressedCalm, pressedNow] = [composedOf(file, calm).controls, composedOf(file, now).controls];
    const offers = OFFERS[trouble];
    const lost = pressedCalm.filter((c) => c.enabled && !pressedNow.some((n) => n.id === c.id && n.enabled));
    if (lost.length > 0) fault(`${lost.length} controls live with no trouble are not (the first: ${lost[0]!.id})`);
    const offered = pressedNow.filter((c) => offers.includes(c.id));
    if (offered.length !== offers.length || offered.some((c) => !c.enabled || !(c.hit.width > 0 && c.hit.height > 0))) fault(`the banner's offers live: ${offered.filter((c) => c.enabled).map((c) => c.id).join(' ')}`);
    const under = pressedNow.filter((c) => !offers.includes(c.id) && c.enabled && !c.unseen && offered.some((o) => o.hit.x < c.hit.x + c.hit.width && c.hit.x < o.hit.x + o.hit.width && o.hit.y < c.hit.y + c.hit.height && c.hit.y < o.hit.y + o.hit.height));
    if (under.length > 0) fault(`an offer of the banner lies on the control ${under[0]!.id}`);

    // The banner's law leaves the file as it is, and gives the storage's banner its changed state in it.
    const lawful = underSaveBanner({ ...file, elements: now }, trouble, () => form, false);
    if (lawful === null || JSON.stringify(lawful.elements) !== JSON.stringify(now)) fault('the banner\'s law does not leave the file as it is');
    const says = SAYS[trouble];
    const changed = underSaveBanner({ ...file, elements: now }, trouble, () => form, true);
    const said = (list: LayoutElement[] | undefined): string[] => (list ?? []).flatMap((el) => [...(el.text_key === undefined ? [] : [el.text_key]), ...said(el.children)]);
    if (says === null || !said(now).includes(says)) fault('the banner does not say its trouble');
    if (trouble === BANNERS[0] && (changed === null || !said(changed.elements).includes(CHANGED_SAYS))) fault('the storage\'s banner takes no changed state');
  }
  walked = out;
  return out;
}

describe('the World Map under the save\'s banner (row O3465): the banner stands under the header and the map gives it the room', () => {
  it('on every carried file under each trouble, bound as the page binds it: the banner is laid, the lands and the painting are lower by the step, the map travels further by it where it travels down, and nothing else moves', () => {
    const { asked, laid, left, faults, steps } = walk();
    console.log(`the World Map under the save's banner: ${asked} of a file and a trouble; the banner laid on ${laid}, not laid on ${left.length}; the step in the file's units: ${[...steps].map(([family, of]) => `${family} ${[...of].sort((a, b) => a - b).join(', ')}`).join('; ')}; ${faults.length} faults${faults.length > 0 ? `; the first: ${faults[0]}` : ''}`);
    expect(asked).toBeGreaterThan(0);
    expect(laid).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  }, G2_READS_FILES_MS);

  it('the banner is laid on every file of the computer, the iPad and the upright phone; on the sideways phone on every file but those named NOT DONE, which are left as bound with no trouble', () => {
    const { left } = walk();
    const named = NOT_LAID.flatMap((file) => BANNERS.map((trouble) => `${SIDEWAYS} ${file} under ${trouble}`));
    console.log(`the World Map under the save's banner, not laid: ${left.length === 0 ? 'none' : left.join('; ')}`);
    expect([...left].sort()).toEqual([...named].sort());
  }, G2_READS_FILES_MS);
});

// ---- on the page ---------------------------------------------------------------------------------------------

/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const RIDE = 'menu.title.ride';
const TO_MAIN = 'run.result.main_menu';
const HUD = 'hud';
const [STORAGE] = BANNERS;

/** A profile that has ridden once and stands on Main, on a page that saves (tests/app/banner-laid.test.ts, the same making); `refuses`: its storage refuses from then on. */
async function onMain(window: string, refuses: boolean): Promise<Core> {
  const door = faultyDoor(lastingStore().door());
  const page = await openPage(door, browser().tab());
  const core = createCore({ window: windowOf(window), seed: SEED, saves: page.saves, modules: quietField });
  expect(core.act(RIDE)).not.toBe('none');
  for (let steps = 0; core.screen().id !== HUD && steps < core.data.stepHz * core.data.stepHz; steps += 1) core.step();
  expect(core.screen().id).toBe(HUD);
  toDefeat(core);
  expect(core.act(TO_MAIN)).toBe('screen');
  await page.saves.retry();
  expect(core.screen().id).toBe(OPENS.main);
  if (refuses) {
    door.failWrites = true;
    expect((await page.saves.changeAccount((draft) => { draft.gold += 1; })).saved).toBe(false);
  }
  return core;
}

describe('the World Map under the save\'s banner, on the page', () => {
  for (const window of WINDOWS) {
    it(`${window}: a profile whose storage refuses opens the map from Main: the banner stands there with its offers live, every control of the map is as with no trouble, and no offer lies on one in sight`, async () => {
      const [calm, under] = [await onMain(window, false), await onMain(window, true)];
      for (const core of [calm, under]) {
        expect(core.act(LEVEL_SELECT)).toBe('screen');
        expect(core.screen().id).toBe(SCREEN);
      }
      expect(under.banner()).toBe(STORAGE);
      const [was, now] = [composed(calm), composed(under)];
      expect(was.items.filter((item) => partOf(item) === BANNER_PART).length).toBe(0);
      expect(now.items.filter((item) => partOf(item) === BANNER_PART).length).toBe(1);
      const offers = OFFERS[STORAGE];
      const own = now.controls.filter((c) => !offers.includes(c.id));
      expect(own.map((c) => `${c.id} ${c.enabled}`)).toEqual(was.controls.map((c) => `${c.id} ${c.enabled}`));
      const offered = now.controls.filter((c) => offers.includes(c.id) && c.enabled);
      expect(offered.map((c) => c.id)).toEqual([...offers]);
      expect(own.filter((c) => c.enabled && !c.unseen && offered.some((o) => o.hit.x < c.hit.x + c.hit.width && c.hit.x < o.hit.x + o.hit.width && o.hit.y < c.hit.y + c.hit.height && c.hit.y < o.hit.y + o.hit.height)).map((c) => c.id)).toEqual([]);
    }, RIDES_LOOP_MS);
  }
});
