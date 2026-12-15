// UNDER "ABANDON AND RIDE?" THE LOADOUT BEHIND THE DIM IS THE RIDE THAT WAS ASKED FOR
// (game-plan/SCREENS-menus.md l.579: the caller is the attempted Ride, the confirm from Ride starts the requested ride; l.546, the
// prompt's two titles; the third screens helper's find of Dec 14, 2026, READ from the code: the prompt's
// files carry a copy of the Loadout as the lists composed it, and the binder laid on it the wallet, the gold
// kept and the land line alone, that by the account's open level).
// PICK J115 (SCREENS-menus.md l.579 names the requested ride and no line says what stands behind the prompt;
// the rule of src/ui/own-rules.ts, "nothing behind a prompt changes its look the moment the prompt opens"):
// the copy behind the prompt shows the level, the starter and the mount of the ride asked. To undo: the
// binder's lines that read `ride`.
// Nothing of a sample is typed here: the ride asked is picked from the data to DIFFER from what each file
// was composed with, read from the file as carried.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { byKey, each, kids, named } from '../../../src/ui/bind';
import { roadOf, show, shownView } from '../../../src/ui/binders/abandon_confirm';
import type { AbandonView } from '../../../src/ui/binders/abandon_confirm';
import { levelName } from '../../../src/ui/binders/g2/account';
import type { Ride } from '../../../src/ui/binders/g2/ride';
import { STARTERS, shownOn, tilesOf } from '../../../src/ui/binders/loadout';
import { MOUNTS } from '../../../src/ui/binders/stable';
import { levels } from '../../../src/data/index';
import type { LayoutElement } from '../../../src/ui/layouts';
import { nameOf, words } from '../../../src/ui/words';
import { everyFile, said } from './screens3_helpers';

const SCREEN = 'abandon_confirm';
const LAND_LINE = 'menu.main.land_line';
const EQUIPPED = 'menu.loadout.equipped';
const FOCUS = 'mount in focus';
const PADLOCK = ' padlock';
/** The files of the road a Ride asks the prompt on: told by the title each holds (`roadOf`). */
const files = everyFile(SCREEN).filter(({ file }) => roadOf(file.elements) === 'ride');

const wearsEquipped = (tile: LayoutElement): boolean => [...each(kids(tile))].some((k) => k.hidden !== true && k.text_key === EQUIPPED);
const locked = (tile: LayoutElement): boolean => kids(tile).some((k) => k.hidden !== true && k.name.endsWith(PADLOCK));
const starterTile = (elements: LayoutElement[], id: string): LayoutElement | undefined => tilesOf(elements, 'starter').find((t) => shownOn(t, 'starter') === nameOf(id));
const mountTile = (elements: LayoutElement[], id: string): LayoutElement | undefined => tilesOf(elements, 'mount').find((t) => shownOn(t, 'mount') === nameOf(id));

/**
 * What a file gives to ask another ride than the one it was composed with: a level of the open land that is
 * not the open one, a starter the file does not show equipped, a mount the file shows locked. Each is looked
 * for, not forced: clause 1 holds each found, by an expect of its own.
 * A MADE STATE: the ride so made names a mount the file shows under a padlock and a starter the file may show
 * priced, which no player's Loadout asks; it is made so that the ride differs from every file's own. The view
 * of today holds no owned starters and no won mounts; when it does, the view made here must own what its
 * ride names.
 */
function picks(elements: LayoutElement[]): { land: (typeof levels)[number] | undefined; level: number | undefined; starter: string | undefined; mount: string | undefined } {
  const a = shownView('ride');
  const land = levels.find((l) => l.code === a.open.land);
  const level = land?.levels.find((v) => v.level !== a.open.level)?.level;
  const starter = STARTERS.find((id) => { const t = starterTile(elements, id); return t !== undefined && !wearsEquipped(t); });
  const mount = MOUNTS.map((m) => m.id).find((id) => { const t = mountTile(elements, id); return t !== undefined && locked(t); });
  return { land, level, starter, mount };
}
/** The ride asked of a file, of its picks (clause 1 holds that each is there). */
function asked(elements: LayoutElement[]): { ride: Ride; land: string; level: number } {
  const { land, level, starter, mount } = picks(elements);
  return { ride: { level: levelName(land!.code!, level!), starter: starter!, mount: mount! }, land: land!.name, level: level! };
}
/** The prompt's view with the ride it was asked with, as the road hands it (src/app/roads.ts `AbandonAsked`). */
const withRide = (ride: Ride): AbandonView => Object.assign({}, shownView('ride'), { ride });
function laid(elements: LayoutElement[], ride: Ride): LayoutElement[] {
  const copy = structuredClone(elements);
  show(copy, withRide(ride));
  return copy;
}

describe('behind ABANDON AND RIDE? the Loadout is the ride asked for (game-plan/SCREENS-menus.md l.579)', () => {
  it('1. stands on its files: every file of the ride\'s road holds the land line, a starter equipped, the line of the mount in focus, and each of the three picks (another level, a starter not equipped, a mount locked); and the ride picked differs from the file\'s', () => {
    expect(files.length).toBeGreaterThan(0);
    for (const { file } of files) {
      expect(byKey(file.elements, LAND_LINE).length).toBeGreaterThan(0);
      expect(tilesOf(file.elements, 'starter').some(wearsEquipped)).toBe(true);
      expect(named(file.elements, FOCUS)).not.toBeNull();
      const found = picks(file.elements);
      expect(found.land?.code).toBeDefined();
      expect(found.level).toBeDefined();
      expect(found.starter).toBeDefined();
      expect(found.mount).toBeDefined();
      const { ride, land, level } = asked(file.elements);
      expect(wearsEquipped(starterTile(file.elements, ride.starter)!)).toBe(false);
      expect(locked(mountTile(file.elements, ride.mount)!)).toBe(true);
      expect(said(named(file.elements, FOCUS)!)).not.toContain(nameOf(ride.mount));
      for (const el of byKey(file.elements, LAND_LINE)) expect(said(el)).not.toBe(words(LAND_LINE, { land, level }));
    }
  });

  it('2. the land line says the land and the level of the ride asked, not the open one', () => {
    for (const { file } of files) {
      const { ride, land, level } = asked(file.elements);
      const lines = byKey(laid(file.elements, ride), LAND_LINE);
      // ROW O4077: the laid copy holds as many land lines as the file as carried (clause 1 holds that the file
      // holds one or more): a laying that drops the line's key does not pass the loop below on nothing.
      expect(lines.length).toBe(byKey(file.elements, LAND_LINE).length);
      for (const el of lines) expect(said(el)).toBe(words(LAND_LINE, { land, level }));
    }
  });

  it('3. the starter asked wears Equipped, and no other starter does', () => {
    for (const { file } of files) {
      const { ride } = asked(file.elements);
      const elements = laid(file.elements, ride);
      expect(tilesOf(elements, 'starter').filter(wearsEquipped).map((t) => shownOn(t, 'starter'))).toEqual([nameOf(ride.starter)]);
    }
  });

  it('4. the mount asked stands under no padlock and is the one the focus line names', () => {
    for (const { file } of files) {
      const { ride } = asked(file.elements);
      const elements = laid(file.elements, ride);
      expect(locked(mountTile(elements, ride.mount)!)).toBe(false);
      expect(said(named(elements, FOCUS)!)).toContain(nameOf(ride.mount));
    }
  });

  it('5. GUARD (green before the cure too): with no ride named the copy stands as the file holds it, starter for starter and mount for mount', () => {
    for (const { file } of files) {
      const elements = structuredClone(file.elements);
      show(elements, shownView('ride'));
      expect(tilesOf(elements, 'starter')).toEqual(tilesOf(file.elements, 'starter'));
      expect(tilesOf(elements, 'mount')).toEqual(tilesOf(file.elements, 'mount'));
    }
  });
});
