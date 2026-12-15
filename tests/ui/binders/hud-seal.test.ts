// The level's seal under a hand (the probe of trial/t44, (d): "under a hand the level seal of the HUD loses its
// star"). The composed hands and the banish prompt hold the seal with the count of the level-ups waiting on it
// and no star; the HUD's own file of a live field holds the star. With none waiting the count goes, and the
// seal shows the HUD's own star of the same family and Text size; with some waiting the count stands alone.
// Every name, part and box is read from the carried files; nothing here is typed of the game.
import { beforeAll, describe, expect, it } from 'vitest';
import type { State } from '../../../src/sim/contract/index';
import { each } from '../../../src/ui/bind';
import { bound } from '../../../src/ui/bound';
import type { RunUi } from '../../../src/ui/flow';
import type { LayoutElement } from '../../../src/ui/layouts';
import { words } from '../../../src/ui/words';
import { makeCore, toHand } from '../../app/helpers';
import { G2_READS_FILES_MS, carried, composedOf, laps, said } from './g2-kit';
import type { Carried } from './g2-kit';

/** The patience of the ride to the first hand: the real loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). Not a number of the game. */
const G2_RIDES_LOOP_MS = 240_000;
const SEAL = 'level seal';
const STAR = 'level seal star';
const COUNT = 'run.hud.levelups_waiting';
/** The HUD's own file of a live field with no level-up waiting (src/ui/flow.ts). */
const [HUD, HUD_MOMENT] = ['hud', 'hud_wave'] as const;
/** The screens bound over the HUD whose composed files hold the seal with the count on it. */
const UNDER_A_HAND = ['level_up', 'banish_confirm'] as const;

const named = (elements: LayoutElement[], name: string): LayoutElement[] => [...each(elements)].filter((el) => el.name === name);
const shown = (el: LayoutElement): boolean => el.hidden !== true;
const counts = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter((el) => el.text_key === COUNT);
const hudOf = (of: Carried): Carried | undefined => carried(HUD).find((h) => h.moment === HUD_MOMENT && h.family === of.family && h.size === of.size);
/** What a star is told by: its part, its box, its pin. */
const starOf = (el: LayoutElement | undefined): unknown => (el === undefined ? null : [el.part ?? null, el.box ?? null, el.pin ?? null]);
const within = (inner: number[], outer: number[]): boolean => { const [x, y, w, h] = inner as [number, number, number, number], [X, Y, W, H] = outer as [number, number, number, number]; return x >= X && y >= Y && x + w <= X + W && y + h <= Y + H; };

describe('the level\'s seal under a hand', () => {
  let state: State;
  let ui: RunUi;
  let waiting: State['xp']['handQueue'][number];
  beforeAll(() => {
    const core = makeCore();
    toHand(core);
    state = core.state()!;
    ui = core.ui();
    const overlay = state.run.overlay;
    if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
    waiting = { level: state.xp.level, cost: overlay.cost };
  }, G2_RIDES_LOOP_MS);
  const files = (): { screen: string; of: Carried }[] => UNDER_A_HAND.flatMap((screen) => carried(screen).map((of) => ({ screen, of })));
  const sealed = (): { screen: string; of: Carried }[] => files().filter(({ of }) => named(of.file.elements, SEAL).length > 0);

  it('the composed files hold the seal with the count on it and no star, and the HUD\'s own file of each family and Text size holds the star in its seal', () => {
    expect(sealed().length).toBeGreaterThan(UNDER_A_HAND.length);
    for (const { of } of sealed()) {
      expect([of.name, named(of.file.elements, STAR).length, counts(of.file.elements).length > 0]).toEqual([of.name, named([], STAR).length, true]);
      const hud = hudOf(of);
      const [star] = named(hud?.file.elements ?? [], STAR), [seal] = named(hud?.file.elements ?? [], SEAL);
      expect([of.name, star?.part !== undefined, seal?.box, within(star?.box ?? [], seal?.box ?? [])]).toEqual([of.name, true, named(of.file.elements, SEAL)[0]!.box, true]);
    }
  }, G2_READS_FILES_MS);

  it('with no level-up waiting the count is gone and the seal shows the HUD\'s own star of the same family and Text size, once', () => {
    state.xp.handQueue = [];
    for (const { screen, of } of sealed()) {
      const elements = bound(screen, of.file, state, ui, true).elements;
      const stars = named(elements, STAR).filter(shown);
      expect([of.name, stars.length, starOf(stars[0]), counts(elements).filter(shown).length]).toEqual([of.name, named(hudOf(of)!.file.elements, STAR).length, starOf(named(hudOf(of)!.file.elements, STAR)[0]), named([], STAR).length]);
    }
  }, G2_READS_FILES_MS);

  it('with level-ups waiting the count stands on the seal and no star is laid', () => {
    state.xp.handQueue = [waiting, waiting];
    for (const { screen, of } of sealed()) {
      const elements = bound(screen, of.file, state, ui, true).elements;
      expect([of.name, named(elements, STAR).length, counts(elements).filter(shown).map(said)]).toEqual([of.name, named([], STAR).length, [words(COUNT, { n: state.xp.handQueue.length })]]);
    }
  }, G2_READS_FILES_MS);

  it('a file that holds no seal gets no star, and a file that holds its star keeps the one', () => {
    state.xp.handQueue = [];
    const bare = files().filter(({ of }) => named(of.file.elements, SEAL).length === 0);
    expect(bare.length).toBeGreaterThan(UNDER_A_HAND.length);
    for (const { screen, of } of bare) expect([of.name, named(bound(screen, of.file, state, ui, true).elements, STAR).length]).toEqual([of.name, named([], STAR).length]);
    for (const of of carried(HUD).filter((h) => h.moment === HUD_MOMENT)) expect([of.name, named(bound(HUD, of.file, state, ui, true).elements, STAR).length]).toEqual([of.name, named(of.file.elements, STAR).length]);
  }, G2_READS_FILES_MS);

  it('composed, the star is painted once, over the seal', () => {
    state.xp.handQueue = [];
    for (const { screen, of } of sealed()) {
      const part = named(hudOf(of)!.file.elements, STAR)[0]!.part;
      const made = composedOf(of.file, bound(screen, of.file, state, ui, true).elements).items.flatMap((item) => (item.kind === 'rect' && item.piece !== undefined ? [item] : []));
      const stars = made.filter((item) => item.piece!.part === part);
      const seal = made.find((item) => item.piece!.part === named(of.file.elements, SEAL)[0]!.part);
      expect([of.name, stars.length, seal !== undefined && stars[0] !== undefined && laps(stars[0].rect, seal.rect)]).toEqual([of.name, named(hudOf(of)!.file.elements, STAR).length, true]);
      // Over the seal, by the order painted: the star's piece comes after the seal's in the composed items, which the painter lays in their order (src/ui/paint.ts).
      expect([of.name, seal !== undefined && stars[0] !== undefined && made.indexOf(stars[0]) > made.indexOf(seal)]).toEqual([of.name, true]);
    }
  }, G2_READS_FILES_MS);
});
