// THE FILES OF A MENU'S SCREEN DID NOT COME: THE PLATE STANDS IN ITS PLACE (work/OWED.md O1494 (C); the lead's
// ruling fr4o173 of Dec 10, 2026, 10:44 AM MT: "A press on the results that opens a screen whose files have not
// come (Upgrades from Defeat with the net gone) lays the plate of his cure d90137a8 over the results in the time
// it takes at RIDE, with TRY AGAIN and a second control that leads back to the results, by a word the data
// already holds, no new word; a finger, a key and a pad each reach both; no screen is ever left with no control
// that takes a finger").
// On a page, by a finger, with the net cut: tests/app/net-gone-press-check.mjs, parts 4 to 6.
// Here, in Node: the core's side (src/app/core.ts `formAnswer`, `formRefused`, `onFormAsk`) and the two words the
// door to the layouts gained for it (src/app/forms.ts `owed`, `again`). The page's side (src/app/game.ts
// `refresh`: the core is told where the screen's file or a binder's sibling is owed) is held by the page check.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { BACK } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { FIRST_WAIT, formsOf, waitAfter } from '../../src/app/forms';
import type { FormsIo } from '../../src/app/forms';
import { Focus } from '../../src/app/inputs/intents';
import { pctOf } from '../../src/ui/chest-extras';
import { LAND_REFUSED, PLATE_WORDS, TRY_AGAIN } from '../../src/ui/land-refused';
import { layoutPath } from '../../src/ui/layouts';
import type { LayoutFile } from '../../src/ui/layouts';
import { FAMILIES, textScales } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import showcase from '../../config/showcase.json';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, makeCore, toDefeat, WINDOW_NAMES } from './helpers';

const RIDE = 'menu.title.ride';
const RESULTS = 'defeat';
const UPGRADES = 'run.result.upgrades';
const OPENED = 'upgrades';
/** The reference windows (the config's list holds a note beside them). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

/** A core at the Defeat of a ride begun with no page asking (a core of Node rides at once). */
function fallen(window: string): Core {
  const core = makeCore(window);
  core.act(RIDE);
  core.step();
  toDefeat(core);
  return core;
}
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
const shown = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));

describe('O1494 (C): the core lays the plate in the place of a menu\'s screen whose files did not come', () => {
  it.each(WINDOWS)('%s: Upgrades from Defeat, its files not come: the plate, TRY AGAIN and the way back and no third, and the back says the table\'s own BACK', (name) => {
    const core = fallen(name);
    expect(core.screen().id).toBe(RESULTS);
    expect(core.act(UPGRADES)).toBe('screen');
    expect(core.screen().id).toBe(OPENED);
    expect(core.formRefused()).toBeNull();
    core.formAnswer(false);
    expect(core.screen().id).toBe(LAND_REFUSED);
    expect(core.formRefused()).toBe(OPENED);
    expect(core.under().id).toBe(OPENED);
    // No land was refused: the plate of a land is another's, and no ride waits.
    expect(core.refused()).toBeNull();
    expect(core.asking()).toBe(false);
    expect(live(core)).toEqual([TRY_AGAIN, BACK]);
    expect(shown(core)).toContain(words(PLATE_WORDS.again));
    expect(shown(core)).toContain(words(PLATE_WORDS.back));
    // When the view opens TRY AGAIN holds the focus, and the way back is one move from it: a key and a pad reach both.
    const focus = new Focus();
    expect(focus.on(core.screen(), composed(core).controls)).toBe(TRY_AGAIN);
    expect(focus.move(core.screen(), composed(core).controls, 1)).toBe(true);
    expect(focus.on(core.screen(), composed(core).controls)).toBe(BACK);
  }, RIDES_LOOP_MS);

  it('nothing under the plate takes a press: a control of the screen under it, a control of the results, a turn', () => {
    const core = fallen(WINDOWS[0]!);
    core.act(UPGRADES);
    const under = live(core);
    expect(under.length).toBeGreaterThan(0);
    core.formAnswer(false);
    for (const id of [...under.filter((id) => id !== BACK), UPGRADES, 'run.result.retry']) expect(core.act(id), id).toBe('none');
    expect(core.turn(1)).toBe('none');
    expect(core.screen().id).toBe(LAND_REFUSED);
  }, RIDES_LOOP_MS);

  it('the way back leads to the results: Defeat stands with the controls it had, and no ride is counted or lost', () => {
    const core = fallen(WINDOWS[0]!);
    const before = { controls: live(core), runs: core.store.runsStarted(), state: core.state() };
    core.act(UPGRADES);
    core.formAnswer(false);
    expect(core.act(BACK)).toBe('screen');
    expect(core.screen().id).toBe(RESULTS);
    expect(core.formRefused()).toBeNull();
    expect(live(core)).toEqual(before.controls);
    expect(core.store.runsStarted()).toBe(before.runs);
    expect(core.state()).toBe(before.state);
  }, RIDES_LOOP_MS);

  it('TRY AGAIN lets the plate go and tells the page to ask again, once a press; the screen asked stands, and the plate stands again where the page says so again', () => {
    const core = fallen(WINDOWS[0]!);
    let asked = 0;
    core.onFormAsk = () => { asked += 1; };
    core.act(UPGRADES);
    core.formAnswer(false);
    expect(core.act(TRY_AGAIN)).toBe('screen');
    expect(asked).toBe(1);
    expect(core.screen().id).toBe(OPENED);
    expect(core.formRefused()).toBeNull();
    // With no plate TRY AGAIN is no control of the screen: nothing is asked.
    expect(core.act(TRY_AGAIN)).toBe('none');
    expect(asked).toBe(1);
    core.formAnswer(false);
    expect(core.screen().id).toBe(LAND_REFUSED);
    // The files have come: the page says so, and the plate goes.
    core.formAnswer(true);
    expect(core.screen().id).toBe(OPENED);
  }, RIDES_LOOP_MS);

  it('a core no page tells of TRY AGAIN lets the plate go all the same', () => {
    const core = fallen(WINDOWS[0]!);
    core.act(UPGRADES);
    core.formAnswer(false);
    expect(core.onFormAsk).toBeNull();
    expect(core.act(TRY_AGAIN)).toBe('screen');
    expect(core.screen().id).toBe(OPENED);
  }, RIDES_LOOP_MS);

  it('not in a live ride, and not while a land is asked for or refused: the word of the page raises nothing there', () => {
    const riding = makeCore(WINDOWS[0]!);
    riding.act(RIDE);
    riding.step();
    const on = riding.screen().id;
    riding.formAnswer(false);
    expect(riding.screen().id).toBe(on);
    expect(riding.formRefused()).toBeNull();

    const waiting = makeCore(WINDOWS[0]!);
    waiting.onLandAsk = () => undefined;
    waiting.act(RIDE);
    expect(waiting.asking()).toBe(true);
    waiting.formAnswer(false);
    expect(waiting.formRefused()).toBeNull();
    waiting.landAnswer(false);
    expect(waiting.refused()).not.toBeNull();
    waiting.formAnswer(false);
    expect(waiting.formRefused()).toBeNull();
    // The plate that stands is the land's: its BACK leads to the Title, as before.
    expect(waiting.act(BACK)).toBe('screen');
    expect(waiting.screen().id).toBe('title');
  }, RIDES_LOOP_MS);

  it('the plate is the screen\'s that was named: another screen opened since stands as itself', () => {
    const core = fallen(WINDOWS[0]!);
    core.act(UPGRADES);
    core.formAnswer(false);
    core.act(BACK);
    expect(core.screen().id).toBe(RESULTS);
    // The results' own file is held: nothing stands in its place though the word was said of the screen before.
    expect(core.formRefused()).toBeNull();
    expect(core.act(UPGRADES)).toBe('screen');
    expect(core.screen().id).toBe(OPENED);
  }, RIDES_LOOP_MS);
});

/** A door's files that come or do not, as the test says, each asking counted. */
function door(comes: () => boolean): { io: FormsIo; asks: () => number } {
  const held = new Map<string, LayoutFile>();
  let asks = 0;
  return {
    asks: () => asks,
    io: {
      loaded: (id, moment, family, pct) => held.get(layoutPath(id, moment, family, pct)) ?? null,
      load: (id, moment, family, pct) => {
        asks += 1;
        if (!comes()) return Promise.reject(new Error('the net is gone'));
        const file = { id, moment } as unknown as LayoutFile;
        held.set(layoutPath(id, moment, family, pct), file);
        return Promise.resolve(file);
      },
      table: () => Promise.resolve(),
    },
  };
}
const settle = async (): Promise<void> => { await Promise.resolve(); await new Promise<void>((done) => setTimeout(done, 0)); };

describe('O1494 (C): the door to the layouts says which file did not come, and a press asks again at once', () => {
  const family: Family = FAMILIES[0]!;
  const pct = pctOf(textScales()[0]!);
  const [id, moment] = [OPENED, OPENED];

  it('owed: not before it is asked for, not while it is on its way, from its failure on, and not once it is held', async () => {
    let net = false;
    const bed = door(() => net);
    const forms = formsOf(bed.io);
    expect(forms.owed(id, moment, family, pct)).toBe(false);
    expect(forms.get(id, moment, family, pct)).toBeNull();
    expect(forms.owed(id, moment, family, pct)).toBe(false);
    await settle();
    expect(forms.owed(id, moment, family, pct)).toBe(true);
    net = true;
    forms.again();
    expect(forms.get(id, moment, family, pct)).toBeNull();
    expect(forms.owed(id, moment, family, pct)).toBe(false);
    await settle();
    expect(forms.get(id, moment, family, pct)).not.toBeNull();
    expect(forms.owed(id, moment, family, pct)).toBe(false);
  }, READS_FILES_MS);

  it('again: the clock is not waited for, once; a file that fails again waits twice as long, and is never asked every picture', async () => {
    const bed = door(() => false);
    const forms = formsOf(bed.io);
    forms.get(id, moment, family, pct);
    await settle();
    expect(bed.asks()).toBe(1);
    // By its clock it would wait: asked at the next picture it is not asked for.
    forms.picture();
    forms.get(id, moment, family, pct);
    await settle();
    expect(bed.asks()).toBe(1);
    forms.again();
    forms.get(id, moment, family, pct);
    await settle();
    expect(bed.asks()).toBe(2);
    // The second failure waits its own time, counted in pictures, and nothing is asked within it.
    const wait = waitAfter(2);
    expect(wait).toBeGreaterThan(FIRST_WAIT);
    for (let n = 1; n < wait; n += 1) { forms.picture(); forms.get(id, moment, family, pct); }
    await settle();
    expect(bed.asks()).toBe(2);
    forms.picture();
    forms.get(id, moment, family, pct);
    await settle();
    expect(bed.asks()).toBe(3);
  }, READS_FILES_MS);

  it('again touches nothing on its way and asks nothing itself', async () => {
    const bed = door(() => false);
    const forms = formsOf(bed.io);
    forms.get(id, moment, family, pct);
    forms.again();
    forms.get(id, moment, family, pct);
    expect(bed.asks()).toBe(1);
    await settle();
    forms.again();
    expect(bed.asks()).toBe(1);
  }, READS_FILES_MS);
});
