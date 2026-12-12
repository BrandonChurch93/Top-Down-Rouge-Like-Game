// AN ENTRY OF THE ARMOURY NOT YET MET ANSWERS, AS A BODY OF THE BESTIARY DOES (the lead's ruling fr7r7 of Dec 11,
// 2026, 7:44 PM MT, on floor reader 7's question Q3).
//
// THE RULING, in his words: "A FAULT: an entry of the Armoury not yet met answers as a body of the Bestiary
// does. Selected (by focus under Q1, by tap, click or Confirm) the detail shows its dark form with
// menu.codex.unmet (Not yet found, GAME-PLAN-text.md l.594) and, for an evolved form or a fusion, its hint
// (l.597, l.598); no name and no lore. Ground: SCREENS-menus.md l.197 and l.503 (the same shell as the
// Bestiary), GAME-PLAN-settings.md l.296 (Enter or Space opens detail), LR243 (1) (it can still be selected)
// and (2) (it names the Codex); l.246 speaks of what is drawn, not of what answers. So l.570 to l.572 of
// tests/ui/binders/codex_armoury.test.ts on main (dead tiles, has no detail) change with the cure."
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. The dark tiles of the Armoury are live controls: the ring lands on
// them, a finger can press them. A tap or a Confirm on one answers nothing: nothing is selected, the detail
// stays on the entry chosen before (or on none), and no word says why.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase, on a new save whose doors of
// Main are earned, for the first entry not yet met of each section of the Armoury that holds one (a section
// with none is passed over, and one at least must hold one):
//   (1) a tap on its tile answers (the core takes the press: 'screen', not 'none');
//   (2) the entry is then the one chosen (`ArmouryView.chosen`);
//   (3) the page has a layout for what stands (the page's own two calls, `formMoment` then `hasLayout`), and
//       the entry's lore stands nowhere on it ("no name and no lore");
//   (4) by the keys, on the first such tile the ring can come to: Confirm answers and chooses it.
//   (3) passes today, where the press does nothing: it is the fence of the cure.
//
// NOT HELD HERE: which part of the detail bears `menu.codex.unmet` and the hint (the binder's own test,
// tests/ui/binders/codex_armoury.test.ts, changes with the cure and is its owner's); the focus that chooses
// (the lead's Q1, a row of its own); the entry's name (the build knows the tile by its entry alone); the
// built page.
//
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { entries, isMet, screens, sectionOf, wordsKey } from '../../src/ui/binders/codex_armoury';
import type { ArmouryView, Section } from '../../src/ui/binders/codex_armoury';
import { doorKey, EARNED } from '../../src/ui/binders/main_menu';
import { MAIN_MENU } from '../../src/ui/binders/title';
import { formMoment } from '../../src/ui/flow';
import { hasLayout } from '../../src/ui/layouts';
import { words } from '../../src/ui/words';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, SEED, WINDOW_NAMES, windowOf } from './helpers';

/** The time limit of each test of this file, its own: the layouts of the Armoury are read. */
const TEST_MS = READS_FILES_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const ARMOURY = screens[0];
const DOOR = EARNED.find((door) => door === 'codex')!;
const CONFIRM = 'Enter';
const ARROWS = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'] as const;
const SECTIONS = [...new Set(entries().map(sectionOf).filter((s): s is Section => s !== null))];

/** A player with a new save whose doors of Main are earned, in the Armoury opened from Main. */
async function inArmoury(window: string) {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  await saves.changeAccount((kept) => { kept.doors = [...EARNED]; });
  const core: Core = createCore({ window: windowOf(window), seed: SEED, saves });
  core.setAttached({ keyboard: true, controller: false });
  core.openScreen('title', 'returning_main');
  for (const id of [MAIN_MENU, doorKey(DOOR)]) expect(core.act(id), `${window}: ${id}`).toBe('screen');
  expect(core.screen().id, `${window}: the Armoury stands`).toBe(ARMOURY);
  const view = (): ArmouryView => core.view() as ArmouryView;
  const controls = () => composed(core).controls;
  /** The live control of an entry's tile: the one control whose id ends with the entry's. */
  const tileOf = (entry: string) => controls().find((c) => c.enabled && c.id.endsWith(`_${entry}`));
  /** The first entry of a section the account has not met and whose tile is a live control. */
  const unmetOf = (section: Section): string | undefined => entries().find((id) => sectionOf(id) === section && !isMet(view(), id) && tileOf(id) !== undefined);
  const texts = (): string[] => composed(core).items.filter((i) => i.kind === 'text').map((i) => String((i as { text: unknown }).text));
  const held = (): boolean => {
    const { id, moment } = core.screen();
    const family = core.layout().family, pct = core.store.textSizePct();
    return hasLayout(id, formMoment(id, String(moment), family, pct), family, pct);
  };
  return { core, view, controls, tileOf, unmetOf, texts, held };
}

describe('the Armoury: an entry not yet met answers', () => {
  it('a new save holds entries not yet met, each a live tile', { timeout: TEST_MS }, async () => {
    const armoury = await inArmoury(WINDOWS[0]!);
    expect(SECTIONS.filter((section) => armoury.unmetOf(section) !== undefined).length, 'the sections with an entry not yet met').toBeGreaterThan(0);
  });
  for (const window of WINDOWS) {
    it(`${window}: (1) a tap on the tile of an entry not yet met answers, (2) and chooses it, in each section that holds one`, { timeout: TEST_MS }, async () => {
      const apart: string[] = [];
      let tapped = 0;
      for (const section of SECTIONS) {
        const armoury = await inArmoury(window);
        const entry = armoury.unmetOf(section);
        if (entry === undefined) continue;
        tapped += 1;
        const took = armoury.core.act(armoury.tileOf(entry)!.id);
        if (took !== 'screen') apart.push(`${section}: the tap on ${entry} answers '${took}'`);
        if (armoury.view().chosen !== entry) apart.push(`${section}: after the tap on ${entry} the entry chosen is ${String(armoury.view().chosen)}`);
      }
      expect(tapped, 'the sections with an entry not yet met').toBeGreaterThan(0);
      expect(apart, 'the taps that did not answer or did not choose').toEqual([]);
    });
    it(`${window}: (3) after the tap the page has its layout and tells no lore of the entry`, { timeout: TEST_MS }, async () => {
      let tapped = 0;
      for (const section of SECTIONS) {
        const armoury = await inArmoury(window);
        const entry = armoury.unmetOf(section);
        if (entry === undefined) continue;
        tapped += 1;
        armoury.core.act(armoury.tileOf(entry)!.id);
        expect(armoury.core.screen().id, `${section}: the Armoury stands`).toBe(ARMOURY);
        expect(armoury.held(), `${section}: the page has a layout for what stands`).toBe(true);
        expect(armoury.texts(), `${section}: the lore of ${entry}`).not.toContain(words(wordsKey(entry)));
      }
      expect(tapped, 'the sections with an entry not yet met').toBeGreaterThan(0);
    });
  }
  for (const window of WINDOWS) {
    it(`${window}: (4) by the keys, Confirm on the tile of an entry not yet met answers and chooses it`, { timeout: TEST_MS }, async () => {
      const armoury = await inArmoury(window);
      const { core, controls } = armoury;
      const focus = new Focus();
      const on = (): string | null => focus.on(core.screen(), controls());
      const key = (code: string) => { on(); const took = takeIntent(core, focus, controls(), keyIntent(code, 'page', false, core.bindings())!); on(); return took; };
      const unmet = entries().filter((id) => !isMet(armoury.view(), id)).map((id) => ({ id, tile: armoury.tileOf(id)?.id })).filter((e) => e.tile !== undefined);
      let stands: { id: string; tile: string | undefined } | undefined;
      for (const arrow of ARROWS) for (let i = 0; i <= controls().length && stands === undefined; i += 1) {
        key(arrow);
        stands = unmet.find((e) => e.tile === on());
      }
      expect(stands, 'the ring comes to the tile of an entry not yet met').toBeDefined();
      expect(key(CONFIRM), `Confirm on ${stands!.id}`).toBe('screen');
      expect(armoury.view().chosen, 'the entry chosen').toBe(stands!.id);
    });
  }
});
