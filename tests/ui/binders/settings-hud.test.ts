// SETTINGS OVER A PAUSED RIDE: THE HUD UNDER ITS DIM SAYS THE RIDE'S READINGS (the sample keeper's measure of
// Dec 10, 2026, 10:32 AM MT, on the app's road: the Save tab over a paused run shows the moment
// `save_from_pause`, whose file carries the HUD under the dim on the computer, the iPad and the upright phone;
// the binder called no `bindHud`, so the page showed the file's sample readings over the ride's own).
// Held here, on every carried file of Settings that holds a word of the HUD: bound over a paused ride, each
// word of the HUD says what the HUD's own hand says of that ride (src/ui/bind.ts `bindHud`, which Pause and
// every screen over a ride call), and with no ride the file stands as composed.
// No number of the game is typed: the ride is the page's own, the readings are read from it.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { bindHud, each } from '../../../src/ui/bind';
import type { BindContext } from '../../../src/ui/bind';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement } from '../../../src/ui/layouts';
import { bind, screens } from '../../../src/ui/binders/settings';
import { words } from '../../../src/ui/words';
import { makeCore } from '../../app/helpers';
import { carried } from './g2-kit';

const SCREEN = screens[0];
/** A word of the HUD, by the head of its key in the data's text. */
const HUD = 'run.hud.';
const NONE = [].length;
/** What the HUD says in a tree: each of its words in the tree's order, with whether it is hidden. */
const said = (elements: LayoutElement[]): string[] => [...each(elements)].filter((el) => el.text_key?.startsWith(HUD) === true).map((el) => `${el.text_key} ${el.hidden === true ? '' : words(el.text_key!, el.vars)}`);
const FILES = carried(SCREEN).filter((c) => said(c.file.elements).length > NONE);

function paused() {
  const core = makeCore();
  core.act('menu.title.ride');
  core.step();
  core.act('pause');
  core.step();
  return core;
}

describe('Settings over a paused ride: the HUD under the dim', () => {
  it('says the ride\'s own readings on every carried file that holds the HUD, and the file\'s with no ride', () => {
    const state = paused().state()!;
    expect(FILES.length).toBeGreaterThan(NONE);
    const faults: string[] = []; let moved = NONE;
    for (const c of FILES) {
      const hud = structuredClone(c.file.elements);
      bindHud(hud, state);
      const over = structuredClone(c.file.elements);
      bind(over, { screen: SCREEN, state, ui: freshRunUi(), file: { ...c.file, elements: over } } as BindContext);
      if (JSON.stringify(said(over)) !== JSON.stringify(said(hud))) faults.push(c.name);
      if (JSON.stringify(said(hud)) !== JSON.stringify(said(c.file.elements))) moved += [c].length;
      const bare = structuredClone(c.file.elements);
      bind(bare, { screen: SCREEN, state: null, ui: freshRunUi(), file: { ...c.file, elements: bare } } as BindContext);
      expect(said(bare), `${c.name}: with no ride`).toEqual(said(c.file.elements));
    }
    // The ride is not the sample's: the HUD's hand changes what each file says, so the judge above is no empty one.
    expect(moved).toBe(FILES.length);
    expect(faults.length, `the file's sample readings stand over the ride's on ${faults.length} of ${FILES.length} files: ${faults.slice(NONE, [SCREEN, SCREEN, SCREEN].length).join(', ')}`).toBe(NONE);
    console.info(`Settings over a paused ride: ${FILES.length} carried files hold the HUD; ${faults.length} say the sample's readings`);
  });
});
