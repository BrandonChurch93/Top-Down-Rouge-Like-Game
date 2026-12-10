// The HUD under a hand and under Pause on the sideways phone (work/OWED.md O1342, its second half; the probe of
// trial/t44: "the sideways phones lone red bar"). The composed files of the sideways phone keep of the HUD the
// health bar and its words alone (game-plan/SCREENS-run.md l.329 makes the composed file the layout of record):
// AS COMPOSED. Held here, so that the reading is measured and not a probe's: every such file holds the bar with
// its fill and the words of the health on it and no other piece of the HUD's own file; bound over a live ride
// the words say the rider's health of the most, and composed they stand on the bar. Every name, key and box is
// read from the carried files and the state; nothing here is typed of the game.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import type { State } from '../../../src/sim/contract/index';
import { healthVars } from '../../../src/ui/bind';
import { bound } from '../../../src/ui/bound';
import type { RunUi } from '../../../src/ui/flow';
import type { LayoutElement } from '../../../src/ui/layouts';
import { words } from '../../../src/ui/words';
import { makeCore, toHand } from '../../app/helpers';
import { FAMILIES, G2_READS_FILES_MS, carried, composedOf, laps, said } from './g2-kit';
import type { Carried } from './g2-kit';

/** The words of the health (game-plan/GAME-PLAN-text.md, by its key). */
const HEALTH = 'run.hud.health';
/** The HUD's own file of a live field (src/ui/flow.ts). */
const [HUD, HUD_MOMENT] = ['hud', 'hud_wave'] as const;
/** The screens that stand over the field with the HUD's pieces in their own files. */
const OVER = ['level_up', 'pause'] as const;
/** The sideways phone, by the place the families' list gives it: the last. */
const SIDEWAYS = FAMILIES[FAMILIES.length - 1]!;

const shown = (el: LayoutElement): boolean => el.hidden !== true;
const top = (of: Carried): LayoutElement[] => of.file.elements.filter(shown);
/** The words of the health that stand by themselves on the screen, as the HUD's do (not a row of a list's: the pause's page of figures says the health too). */
const healthOf = (elements: readonly LayoutElement[]): LayoutElement[] => elements.filter((el) => el.text_key === HEALTH && shown(el));
/** The top pieces of the HUD's own file of the same family and Text size, by name. */
const hudNames = (of: Carried): Set<string> => new Set(carried(HUD).find((h) => h.moment === HUD_MOMENT && h.family === of.family && h.size === of.size)!.file.elements.map((el) => el.name));
type Box = [number, number, number, number];
const middleIn = (inner: Box, outer: Box): boolean => { const [cx, cy] = [inner[0] + inner[2] / 2, inner[1] + inner[3] / 2]; return cx >= outer[0] && cx <= outer[0] + outer[2] && cy >= outer[1] && cy <= outer[1] + outer[3]; };
/** The bar the words stand on: the top piece of the kit with a fill by an amount, whose box holds the middle of the words' box. */
function barOf(of: Carried, word: LayoutElement): LayoutElement | undefined {
  return top(of).find((el) => el !== word && el.part !== undefined && el.box !== undefined && (el.children ?? []).some((kid) => kid.amount !== undefined) && middleIn(word.box as Box, el.box as Box));
}

describe('O1342: the HUD under a hand and under Pause on the sideways phone', () => {
  let state: State;
  let ui: RunUi;
  beforeAll(() => {
    const core = makeCore();
    toHand(core);
    state = core.state()!;
    ui = core.ui();
  });
  const files = (): { screen: string; of: Carried }[] => OVER.flatMap((screen) => carried(screen).filter((of) => of.family === SIDEWAYS).map((of) => ({ screen, of })));

  it('every file of the two screens holds the words of the health once, on a bar with a fill, and of the HUD\'s own top pieces those two alone', () => {
    expect(files().length).toBeGreaterThan(OVER.length);
    for (const { of } of files()) {
      const health = healthOf(of.file.elements);
      expect([of.name, health.length]).toEqual([of.name, OVER.length - 1]);
      const bar = barOf(of, health[0]!);
      expect([of.name, bar !== undefined]).toEqual([of.name, true]);
      // A piece of the HUD here is a thing drawn or said: the ground both files stand on is neither.
      const ofHud = top(of).filter((el) => (el.part !== undefined || el.text_key !== undefined) && hudNames(of).has(el.name)).map((el) => el.name).sort();
      expect([of.name, ofHud]).toEqual([of.name, [bar!.name, health[0]!.name].sort()]);
    }
  }, G2_READS_FILES_MS);

  it('RED CONTROL: a hand of another window holds more of the HUD than the two, so the count above is no empty one', () => {
    const others = carried(OVER[0]).filter((of) => of.family !== SIDEWAYS);
    const more = others.filter((of) => top(of).filter((el) => (el.part !== undefined || el.text_key !== undefined) && hudNames(of).has(el.name)).length > OVER.length);
    expect(others.length).toBeGreaterThan(OVER.length);
    expect(more.length).toBeGreaterThan(OVER.length);
  }, G2_READS_FILES_MS);

  it('bound over a live ride the words say the rider\'s health of the most, and composed they stand on the bar', () => {
    const told = words(HEALTH, healthVars(state.rider));
    for (const { screen, of } of files()) {
      const elements = bound(screen, of.file, state, ui, true).elements;
      const health = healthOf(elements);
      expect([of.name, health.map(said)]).toEqual([of.name, [told]]);
      const made = composedOf(of.file, elements).items;
      const bar = barOf(of, healthOf(of.file.elements)[0]!)!;
      const plate = made.find((item) => item.kind === 'rect' && item.piece !== undefined && item.piece.part === bar.part);
      // The same words may stand elsewhere too (the pause's page of the build's figures): one of them lies on the bar.
      const onBar = made.filter((item) => item.kind === 'text' && item.text === told && plate !== undefined && laps(item.rect, plate.rect) && middleIn([item.rect.x, item.rect.y, item.rect.width, item.rect.height], [plate.rect.x, plate.rect.y, plate.rect.width, plate.rect.height]));
      expect([of.name, plate !== undefined, onBar.length]).toEqual([of.name, true, OVER.length - 1]);
    }
  }, G2_READS_FILES_MS);
});
