// ON A HAND A SCRIPT HAS LAID A WEAPON'S ELEMENT STANDS ON DEMAND (kit/addenda/037-level-up-is-a-moment.md l.130,
// rule 4: "Everything else a card says today stands on demand and nowhere else: `New` or `Rank {from} to {to}`,
// every stat line, the element, the mount's line, the evolve line, a tool's dimmed reason. On demand is: the
// detail strip, wherever a card or a tool has the focus of a mouse, keys or a controller, on every shape; and
// the sheet over the card, wherever a finger rests on a card for `level_up_long_press_s`, on every shape.").
// The lead's order of Dec 5, 2026, 9:24 AM MT named a weapon's card that never shows its element a fault of the
// first ten minutes (tests/app/card-element.test.ts holds the pill on a carried card). The face a script lays
// holds no pill (rule 4), so there the sheet is where a finger finds the element.
//
// THE ROAD, through the core alone: a first ride to its first hand at rest, in every window whose hand is laid,
// at every Text size; a finger rests on each weapon's card for the setting's time; the page as composed then
// says the element the rules hold for that weapon (src/sim/weapons/recipes.ts `factsOf`), by its key
// `card.element.<element>`, once. No item, word, size or place is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import { factsOf } from '../../src/sim/weapons/recipes';
import { pctOf } from '../../src/ui/chest-extras';
import { textScales } from '../../src/ui/window-rule';
import { hasWords, words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, WINDOW_NAMES as NAMED, composed, servedLaid, stepTo, windowOf } from './helpers';

const WINDOWS = NAMED.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const HAND = 'level_up';
const RIDE = 'menu.title.ride';
const KEY = 'card.element.';
const CARD = /^card:(\d+)$/;
/** The page steps a finger rests before the sheet stands: the setting's time in the contract's count. */
const rests = (): number => ticksOf(settingNumber('level_up_long_press_s'));

function atRest(window: string, scale: number): Core {
  const core = createCore({ window: windowOf(window), seed: SEED, handMoment: true });
  core.setTextSize(pctOf(scale));
  core.act(RIDE);
  stepTo(core, HAND);
  while (core.ui().handMoment!.name !== 'rest') expect(core.step()).toBe(true);
  return core;
}
/** The lines the page says. */
const said = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' && item.alpha > 0 ? [item.text.replace(/\s+/g, ' ').trim()] : []));

const laidWindows = WINDOWS.filter((window) => servedLaid(atRest(window, textScales()[0]!)));

describe('on a laid hand a finger\'s rest on a weapon\'s card says its element (037 l.130, rule 4)', () => {
  it('some window\'s first hand is laid', () => { expect(laidWindows).not.toEqual([]); });

  for (const window of laidWindows) for (const scale of textScales()) {
    it(`${window} at Text ${pctOf(scale)}: the sheet over each weapon's card says the element the rules hold, once`, () => {
      const first = atRest(window, scale);
      expect(servedLaid(first), 'the page serves a laid hand').toBe(true);
      const overlay = first.state()!.run.overlay;
      const dealt = overlay !== null && overlay.kind === 'hand' ? overlay.cards : [];
      const controls = composed(first).controls.filter((c) => CARD.test(c.id));
      const found: string[] = [];
      let weapons = 0;
      for (const control of controls) {
        const card = dealt[Number(CARD.exec(control.id)![1])];
        if (card === undefined || card.kind !== 'weapon' || card.item === null) continue;
        weapons += 1;
        const key = `${KEY}${factsOf(card.item)!.element.toLowerCase()}`;
        expect(hasWords(key), key).toBe(true);
        const core = atRest(window, scale);
        expect(core.handRest({ id: control.id, name: control.name }), `${control.id}: the finger is held back`).toBe(true);
        for (let step = [control].length; step <= rests(); step++) expect(core.step()).toBe(true);
        expect(core.ui().handDetail ?? null, `${control.id}: the sheet stands`).not.toBeNull();
        const times = said(core).filter((line) => line === words(key)).length;
        if (times !== [control].length) found.push(`${control.id} ${card.item}: "${words(key)}" is said ${times} times with the sheet over the card`);
      }
      // The showcase's first hand deals a weapon: the test rides something.
      expect(weapons).toBeGreaterThan([].length);
      expect(found).toEqual([]);
    }, RIDES_LOOP_MS);
  }
});
