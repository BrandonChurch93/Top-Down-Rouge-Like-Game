// UNDER "ABANDON AND RIDE?" THE LOADOUT BEHIND THE DIM SHOWS WHAT THE ACCOUNT OWNS, WHERE THE ROAD HANDS IT
// (the keeper's row O3948, its second part; game-plan/SCREENS-menus.md l.579, the requested ride; l.582, the
// Loadout's row: a mount says its state, `Equipped`, `Owned`, or the lock sentence; src/ui/own-rules.ts l.9:
// nothing behind a prompt changes its look the moment the prompt opens).
// The first part (tests/ui/binders/abandon-ride-ground.test.ts) holds the level, the starter and the mount of
// the ride asked. This file holds the rest of the Loadout's view: where the view hands the Loadout's own view
// of the account (`loadout`), the copy behind the prompt is laid as the Loadout's own `show` lays that view,
// tile for tile and line for line, so a starter owned is not priced and a mount won bears no padlock.
// PICK J115 (as the first part: no line of the plan says what stands behind the prompt). To undo: the field.
// Nothing of a sample is typed here: the view is made of the data (every starter owned, every mount won, the
// ride picked to differ from each file as carried), and what is looked for is what the Loadout's `show` lays.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { byKey, each, kids, named } from '../../../src/ui/bind';
import { roadOf, show, shownView } from '../../../src/ui/binders/abandon_confirm';
import type { AbandonView } from '../../../src/ui/binders/abandon_confirm';
import { levelName } from '../../../src/ui/binders/g2/account';
import { STARTERS, show as showLoadout, shownOn, tilesOf } from '../../../src/ui/binders/loadout';
import type { LoadoutView } from '../../../src/ui/binders/loadout';
import { MOUNTS } from '../../../src/ui/binders/stable';
import { levels } from '../../../src/data/index';
import type { LayoutElement } from '../../../src/ui/layouts';
import { nameOf } from '../../../src/ui/words';
import { everyFile, said } from './screens3_helpers';

const SCREEN = 'abandon_confirm';
const LAND_LINE = 'menu.main.land_line';
const EQUIPPED = 'menu.loadout.equipped';
const PRICE = 'menu.store.price';
const FOCUS = 'mount in focus';
const PADLOCK = ' padlock';
/** The files of the road a Ride asks the prompt on: told by the title each holds (`roadOf`). */
const files = everyFile(SCREEN).filter(({ file }) => roadOf(file.elements) === 'ride');

const lineOf = (tile: LayoutElement, key: string): boolean => [...each(kids(tile))].some((k) => k.hidden !== true && k.text_key === key);
const locked = (tile: LayoutElement): boolean => kids(tile).some((k) => k.hidden !== true && k.name.endsWith(PADLOCK));
const starterTile = (elements: LayoutElement[], id: string): LayoutElement | undefined => tilesOf(elements, 'starter').find((t) => shownOn(t, 'starter') === nameOf(id));
const mountTile = (elements: LayoutElement[], id: string): LayoutElement | undefined => tilesOf(elements, 'mount').find((t) => shownOn(t, 'mount') === nameOf(id));

/**
 * The Loadout's view of an account that owns every starter and has won every mount, riding another ride than
 * the file's own: a level of the open land that is not the open one, a starter the file does not show
 * equipped, a mount the file shows locked. Each is looked for, not forced: clause 1 holds each found. The
 * view owns what its ride names (it owns all), so the two do not speak against each other.
 */
function owning(elements: LayoutElement[]): Partial<LoadoutView> {
  const a = shownView('ride');
  const land = levels.find((l) => l.code === a.open.land);
  const number = land?.levels.find((v) => v.level !== a.open.level)?.level;
  const starter = STARTERS.find((id) => { const t = starterTile(elements, id); return t !== undefined && !lineOf(t, EQUIPPED); });
  const mount = MOUNTS.map((m) => m.id).find((id) => { const t = mountTile(elements, id); return t !== undefined && locked(t); });
  const view: Partial<LoadoutView> = { gold: a.wallet, starters: [...STARTERS], mounts: MOUNTS.map((m) => m.id), focus: null, run: true };
  if (land?.code !== undefined && number !== undefined) view.level = levelName(land.code, number);
  if (starter !== undefined) view.starter = starter;
  if (mount !== undefined) view.mount = mount;
  return view;
}
const whole = (elements: LayoutElement[]): LoadoutView => owning(elements) as LoadoutView;
/** The prompt's view as the road is to hand it: the ride asked, and the Loadout's view of the account for it. */
function asked(elements: LayoutElement[]): AbandonView {
  const loadout = whole(elements);
  return Object.assign({}, shownView('ride'), { ride: { level: loadout.level, starter: loadout.starter, mount: loadout.mount }, loadout });
}
/** The file's copy as the prompt's `show` lays it, and as the Loadout's own `show` lays the same view on it. */
function byPrompt(elements: LayoutElement[]): LayoutElement[] {
  const copy = structuredClone(elements);
  show(copy, asked(elements));
  return copy;
}
function byLoadout(elements: LayoutElement[]): LayoutElement[] {
  const copy = structuredClone(elements);
  showLoadout(copy, whole(elements));
  return copy;
}

describe('behind ABANDON AND RIDE? the Loadout shows what the account owns (game-plan/SCREENS-menus.md l.579, l.582)', () => {
  it('1. stands on its files: each file gives a ride that differs from its own, shows a starter priced and more than one mount locked; and the Loadout\'s own show, on that view, leaves no starter priced and no mount locked', () => {
    expect(files.length).toBeGreaterThan(0);
    for (const { file } of files) {
      const view = owning(file.elements);
      expect(view.level).toBeDefined();
      expect(view.starter).toBeDefined();
      expect(view.mount).toBeDefined();
      expect(tilesOf(file.elements, 'starter').some((t) => lineOf(t, PRICE))).toBe(true);
      expect(tilesOf(file.elements, 'mount').filter(locked).length).toBeGreaterThan(1);
      const laid = byLoadout(file.elements);
      expect(tilesOf(laid, 'starter').some((t) => lineOf(t, PRICE))).toBe(false);
      expect(tilesOf(laid, 'mount').some(locked)).toBe(false);
    }
  });

  it('2. no starter the account owns is priced behind the prompt: the starters stand as the Loadout\'s own show lays them', () => {
    for (const { file } of files) {
      const laid = byPrompt(file.elements);
      expect(tilesOf(laid, 'starter').filter((t) => lineOf(t, PRICE)).map((t) => shownOn(t, 'starter'))).toEqual([]);
      expect(tilesOf(laid, 'starter')).toEqual(tilesOf(byLoadout(file.elements), 'starter'));
    }
  });

  it('3. no mount the account has won bears a padlock behind the prompt: the mounts stand as the Loadout\'s own show lays them', () => {
    for (const { file } of files) {
      const laid = byPrompt(file.elements);
      expect(tilesOf(laid, 'mount').filter(locked).map((t) => shownOn(t, 'mount'))).toEqual([]);
      expect(tilesOf(laid, 'mount')).toEqual(tilesOf(byLoadout(file.elements), 'mount'));
    }
  });

  it('4. the land line and the line of the mount in focus say what the Loadout\'s own show says of that view', () => {
    for (const { file } of files) {
      const laid = byPrompt(file.elements), loadout = byLoadout(file.elements);
      // ROW O4078: the two lists set equal below are not two empty ones: the file as carried holds the land
      // line, and the prompt's laid copy holds it as often as the file.
      const carried = byKey(file.elements, LAND_LINE).length;
      expect(carried).toBeGreaterThan(0);
      expect(byKey(laid, LAND_LINE).length).toBe(carried);
      expect(byKey(laid, LAND_LINE).map(said)).toEqual(byKey(loadout, LAND_LINE).map(said));
      expect(said(named(laid, FOCUS)!)).toBe(said(named(loadout, FOCUS)!));
      expect(said(named(laid, FOCUS)!)).not.toBe(said(named(file.elements, FOCUS)!));
    }
  });
});
