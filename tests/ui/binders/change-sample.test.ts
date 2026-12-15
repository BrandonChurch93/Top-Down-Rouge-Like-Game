// THE CHOICE OF A CHANGE SHOWN WITH NO RUN ON HAND: THE FILE'S SAMPLE CARDS (a row of my own finding, Dec 9,
// 2026, 7:57 PM MT, on my stills of the look sample's lines 145 and 146: the sideways phone's file, shown by
// itself, drew a bare plate where a card's picture belongs, and no card had its light). With a ride on hand
// the binder takes the cut off the picture and lays the light (tests/ui/binders/change-light.test.ts); a file
// shown by itself, the page's fixed look, a sheet, the page check, went through neither. Neither is content of
// a ride: the cut is counted in a picture the site does not hold, and the light is the look of a card.
// Held here, with no run on hand, on every carried file and in the four windows:
//   1. no picture of a card keeps a cut, but a cue of the mount's, whose file IS that cut (src/ui/compose.ts);
//   2. every picture of a card but a cue has ONE light, laid just before it; a cue has none;
//   3. the composer hands the painter every such picture as the item's own file.
// No name and no number of the game is typed.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { bind, screens } from '../../../src/ui/binders/evolve_fuse_choice';
import { LIGHT } from '../../../src/ui/change-light';
import { artAddress } from '../../../src/ui/item-art';
import type { LayoutElement } from '../../../src/ui/layouts';
import { picturesAcross } from './pane-walk';
import { WINDOWS, boundBy, everyFile, familyOf, fileOf, inWindow, momentsOf } from './screens3_helpers';

const SCREEN = screens[0];
/** How the files name a cue of the mount's on a card (src/ui/binders/evolve_fuse_choice.ts, STAND-IN ui.mount-cue). */
const CUE = 'mount cue';
const isCue = (el: LayoutElement): boolean => el.name.startsWith(CUE);
const isLight = (el: LayoutElement): boolean => el.name.endsWith(` ${LIGHT}`);
/** Every element on show under an element. */
function shown(el: LayoutElement, out: LayoutElement[] = []): LayoutElement[] {
  for (const kid of el.children ?? []) if (kid.hidden !== true) { out.push(kid); shown(kid, out); }
  return out;
}

/** Every picture on show under an element, with what lies just before it in its holder. */
function pictures(el: LayoutElement, out: { picture: LayoutElement; before: LayoutElement | undefined }[] = []): typeof out {
  if (el.hidden === true) return out;
  (el.children ?? []).forEach((kid, i, all) => {
    if (kid.hidden === true) return;
    if (kid.picture !== undefined) out.push({ picture: kid, before: all[i - 1] });
    pictures(kid, out);
  });
  return out;
}
function cardsOf(elements: LayoutElement[]): LayoutElement[] {
  const out: LayoutElement[] = [];
  const walk = (list: LayoutElement[]): void => { for (const el of list) if (el.hidden !== true) { if (el.name.startsWith('card ')) out.push(el); else walk(el.children ?? []); } };
  walk(elements);
  return out;
}
const sample = (elements: LayoutElement[]): { picture: LayoutElement; before: LayoutElement | undefined }[] => cardsOf(elements).flatMap((card) => pictures(card)).filter(({ picture }) => !isLight(picture));

describe('the choice of a change shown with no run on hand: the file\'s sample cards', () => {
  it('the carried files hold what this file reads: a picture of a card that is cut and is no cue, and cues beside pictures', () => {
    const all = everyFile(SCREEN).flatMap((c) => sample(c.file.elements));
    expect(all.some(({ picture }) => picture.crop !== undefined && !isCue(picture))).toBe(true);
    expect(all.some(({ picture }) => isCue(picture))).toBe(true);
    expect(all.some(({ picture }) => !isCue(picture))).toBe(true);
  });

  it('NO PICTURE OF A CARD KEEPS A CUT but a cue of the mount\'s, on every carried file', () => {
    let seen = 0;
    for (const { moment, family, size, file } of everyFile(SCREEN)) {
      for (const { picture } of sample(boundBy(bind, SCREEN, file))) {
        if (isCue(picture)) continue;
        expect(picture.crop, `${moment} ${family}${size}: ${picture.name} is not cut`).toBeUndefined();
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('EVERY PICTURE OF A CARD BUT A CUE HAS ONE LIGHT, laid just before it, and a cue has none, on every carried file', () => {
    let lit = 0;
    let cues = 0;
    for (const { moment, family, size, file } of everyFile(SCREEN)) {
      const bound = boundBy(bind, SCREEN, file);
      for (const { picture, before } of sample(bound)) {
        const at = `${moment} ${family}${size}: ${picture.name}`;
        const has = before !== undefined && isLight(before);
        if (isCue(picture)) { expect(has, `${at}: a cue has no light`).toBe(false); cues += 1; } else { expect(has, `${at}: has its light just before it`).toBe(true); lit += 1; }
      }
      // A light is no picture: a holder of a glow and rays, laid by code (src/ui/change-light.ts).
      const lights = cardsOf(bound).flatMap((card) => shown(card)).filter(isLight).length;
      expect(lights, `${moment} ${family}${size}: one light a picture`).toBe(sample(bound).filter(({ picture }) => !isCue(picture)).length);
    }
    expect(lit).toBeGreaterThan(0);
    expect(cues).toBeGreaterThan(0);
  });

  it('IN THE FOUR WINDOWS EVERY PICTURE A SAMPLE CARD SHOWS IS DRAWN, the item\'s own file whole in its box, at rest or where its pane is moved to it: as often as the file\'s cards show it (a cut left on it would leave a bare plate)', () => {
    let seen = 0;
    for (const window of WINDOWS) {
      const before = seen;
      for (const moment of momentsOf(SCREEN)) {
        const page = inWindow(bind, SCREEN, moment, window);
        if (page === null) continue;
        // A moment whose cards lie in a pane that scrolls, or in a window that pans, shows at rest only the cards in sight
        // (the scaffold builder's find of Dec 10, 2026, 11:14 AM MT): the look is read with each such window walked to its
        // end, a picture once wherever it is met (tests/ui/binders/pane-walk.ts).
        const all = picturesAcross((scroll) => inWindow(bind, SCREEN, moment, window, null, scroll) ?? page);
        const cards = sample(boundBy(bind, SCREEN, fileOf(SCREEN, moment, familyOf(window)))).filter(({ picture }) => !isCue(picture));
        // The file of the site a picture is drawn from, by the page's own rule (src/ui/item-art.ts): an item's own file, cut or not.
        const files = cards.map(({ picture }) => artAddress(picture));
        for (const file of new Set(files)) {
          expect(file, `${window} ${moment}: a sample card's picture has a file of the site`).not.toBeNull();
          const drawn = all.filter((p) => p.address === file);
          expect(drawn.length, `${window} ${moment}: ${file} drawn`).toBe(files.filter((f) => f === file).length);
          expect(drawn.filter((p) => !p.whole).length, `${window} ${moment}: ${file} is cut wherever its window stands`).toBe(0);
        }
        seen += cards.length;
      }
      // ROW O4082: the count is kept a window beside the total: a window whose bound sample cards show no
      // picture in any moment (or that has no page) is no pass.
      expect(seen - before, `${window}: pictures on show in its sample cards`).toBeGreaterThan(0);
    }
    expect(seen).toBeGreaterThan(0);
  });
});
