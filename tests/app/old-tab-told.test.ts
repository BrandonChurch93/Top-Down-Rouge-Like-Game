// THE PAGE THAT RIDES AND LOSES THE PROFILE TO ANOTHER PAGE IS TOLD, AND RIDES NO FURTHER (the lead's row of
// Dec 10, 2026, 2:39 PM MT, fault 1b of the tools builder's five: "the old tab after Take over is told nothing
// (no notice on Pause, RESUME rides on, Victory says the gold is already in the purse with nothing written)").
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. Two tabs. The ride in the first stops on Pause when the second
// takes the profile, and nothing on Pause says why. RESUME is lit; pressed, the ride goes on in a tab that
// writes nothing, and the result at its end says the gold is "Already in your purse" while the store holds
// none of it.
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.129 (H6): "Other tabs show `Dusk Knight is open in another
// tab` and can view the last saved menu and settings read-only; starting, resuming, buying, importing,
// exporting new progress or deleting is disabled there"; "Losing the claim pauses the run and prevents any later
// change to its shared profile, including a second settlement". game-plan/GAME-PLAN-systems.md l.577, the row
// `Open in another tab`: "Read-only notice", "Take over". game-plan/LEAD-RULINGS.md l.447 (BN): the banner
// "stays while the condition holds"; "It is not drawn over live play" (Pause is no live play).
//
// WHAT THE HEAD DOES (MEASURED by this file's clauses on 0d591608, the head it was written on): the ride is
// paused (the save's listener, kept), Pause composes no notice and no Take over, a press of RESUME answers
// 'input' and the clock runs on, and Defeat reached that way says the line of `run.result.banked`.
// RESTART (MEASURED on 795d601e by this file's clause, and on the built page of 636e1f11, wide window, by a
// reader's script): it is drawn live there, its press opens its prompt, and the prompt's RESTART ends the ride
// and lays Main with the notice: no ride begins, so the word on the button is not its deed.
//
// EVERY CLAUSE ASKS WHAT A PLAYER MEETS: what a press does to the ride and to the store, and which controls
// are drawn live. No moment is named.
// THE LINE OF THE RESULT is asked as a guard: the ride is taken as far as the page's own presses take it, and
// if a result stands on a page that reads only it does not say the gold is in the purse. Where RESUME takes no
// press no result is reached and the guard holds by that (the scaffold builder's reading of 2:49 PM MT: no ride
// of a page that reads only ends by play); it bites again if RESUME is ever let through.
// LEAVE from that Pause goes to Main at once, with no prompt of End the run asked, no receipt and nothing settled
// (the lead's ruling sb47 of Dec 11, 2026, 1:06 AM MT, row O2870; before it, by Pause's own prompts), and
// writes nothing, the store letter for letter; Main says the notice, and Take over there gives the page the
// profile as the store holds it: the ride of memory is not resumed and no ride stands (H6: "reread storage
// before offering Resume, and never merge two runs").
// NOT ASKED HERE: the notice and Take over ON PAUSE (the banner on the screens beyond Title and Main is fault
// 2b: tests/app/banner-grounds.test.ts asks it there); a claim lost under a hand or a chest, where the rules
// take no Pause (the scaffold builder's own clause, with his cure); what the page that took the profile shows
// (tests/app/save/tabs.test.ts holds the save's half).
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { NOTICE_DEED } from '../../src/app/trouble';
import { OFFERS, SAYS, press as pressNotice } from '../../src/ui/binders/save_notices';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, toDefeat, WINDOW_NAMES, windowOf } from './helpers';
import { lastingStore } from './save/kit';
import { browser, openPage, until, within } from './save/web';
import type { Page } from './save/web';

/** The limit of a test of this file: each rides the real loop. */
const TEST_MS = RIDES_LOOP_MS;
/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const RIDE = 'menu.title.ride';
const RESUME = 'run.pause.resume';
const RESTART = 'run.pause.restart';
/** The line a result says of gold the store holds (src/data/text.json). */
const BANKED = 'run.result.banked';
/**
 * The way out of the Pause of a page that lost the profile: LEAVE alone, at once, with no prompt asked (the lead's
 * ruling sb47 of Dec 11, 2026, 1:06 AM MT, the keeper's row O2870; turned by the scaffold builder in the sha of
 * its cure, with floor reader 6's yes. Before it: Leave, End the run, its confirm, as a page that holds its
 * profile ends a ride, tests/app/save-wiring.test.ts `endByPause`).
 */
const LEAVE = ['run.pause.leave'];
const MAIN = 'main_menu';
/** The store, letter for letter (tests/app/save/tabs.test.ts has the same). */
const whole = (kept: Map<string, string>): string[] => [...kept.entries()].map(([k, v]) => `${k}=${v}`).sort();
/** The screens a ride ends on. */
const RESULTS = ['defeat', 'victory'];
/** The other tab's offer that asks the Take over, as the notices' own reducer answers it. */
const TAKE_OVER = OFFERS.other_tab.filter((id) => {
  const step = pressNotice({ trouble: 'other_tab', ground: 'main' }, id);
  return step !== null && step.kind === 'deed' && step.deed.type === NOTICE_DEED.takeOver;
})[0]!;

const texts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
/** The steps of one second of the ride, by the core's own data. */
const second = (core: Core): number => core.data.stepHz;

/** A page that rides, and another that has taken the profile from it. */
async function taken(window: string): Promise<{ core: Core; a: Page; b: Page; store: ReturnType<typeof lastingStore> }> {
  const store = lastingStore();
  const web = browser();
  const a = await openPage(store.door(), web.tab());
  const core = createCore({ window: windowOf(window), seed: SEED, saves: a.saves, modules: quietField });
  expect(core.act(RIDE)).not.toBe('none');
  while (core.screen().id !== 'hud') core.step();
  for (let n = 0; n < second(core); n++) core.step();
  expect(core.state()!.run.pause).toBeNull();
  const b = await openPage(store.door(), web.tab());
  expect((await within(b.saves.takeOver())).status).toBe('saved');
  expect(a.saves.status()).toBe('elsewhere');
  core.step();
  expect(core.screen().id, 'the save\'s listener pauses the ride (kept)').toBe('pause');
  return { core, a, b, store };
}

describe('a page that rides and loses the profile to another page (exact rules H6, l.129)', () => {
  for (const window of WINDOWS) {
    it(`${window}: RESUME takes no press there and is not drawn live: the ride's clock stands`, async () => {
      const { core } = await taken(window);
      const tick = core.state()?.clock.tick ?? null;
      expect(live(core), 'H6: "resuming ... is disabled there"').not.toContain(RESUME);
      expect(core.act(RESUME)).toBe('none');
      for (let n = 0; n < second(core); n++) core.step();
      expect(core.state()?.clock.tick ?? null).toBe(tick);
    }, TEST_MS);

    it(`${window}: RESTART takes no press there and is not drawn live: Pause stands and the ride with it`, async () => {
      const { core } = await taken(window);
      const tick = core.state()?.clock.tick ?? null;
      expect(live(core), 'H6: "starting ... is disabled there"').not.toContain(RESTART);
      expect(core.act(RESTART)).toBe('none');
      core.step();
      expect(core.screen().id).toBe('pause');
      expect(core.state()?.clock.tick ?? null).toBe(tick);
    }, TEST_MS);

    it(`${window}: kept: Leave from that Pause goes to Main and writes nothing; Main says "${words(SAYS.other_tab!)}", and "${words(TAKE_OVER)}" there gives the page the profile as the store holds it, with no ride of memory riding on`, async () => {
      const { core, a, b, store } = await taken(window);
      const kept = whole(store.kept);
      for (const id of LEAVE) {
        expect(core.act(id), id).not.toBe('none');
        core.step();
      }
      await a.saves.retry();
      expect(core.screen().id).toBe(MAIN);
      expect(whole(store.kept), 'H6: "prevents any later change to its shared profile, including a second settlement"').toEqual(kept);
      expect(texts(core)).toContain(words(SAYS.other_tab!));
      expect(live(core)).toContain(TAKE_OVER);
      expect(core.act(TAKE_OVER), 'the press is taken').not.toBe('none');
      await until(() => a.saves.status() === 'saved', 'the Take over answered');
      expect(b.saves.status()).toBe('elsewhere');
      expect(core.screen().id, 'no ride of memory rides on').not.toBe('hud');
      expect(core.state()?.run.pause ?? null, 'no ride of memory stands under the menu').toBeNull();
      expect(texts(core)).not.toContain(words(SAYS.other_tab!));
      expect(live(core)).not.toContain(TAKE_OVER);
    }, TEST_MS);

    it(`${window}: a guard: as far as the page's own presses take the ride, no result on a page that reads only says "${words(BANKED)}"`, async () => {
      const { core, a } = await taken(window);
      const tick = core.state()?.clock.tick ?? null;
      core.act(RESUME);
      for (let n = 0; n < second(core); n++) core.step();
      // The ride does not go on: no result is reached, and nothing is said of gold.
      if (core.state() === null || core.state()!.clock.tick === tick) return;
      toDefeat(core);
      expect(RESULTS).toContain(core.screen().id);
      expect(a.saves.status()).toBe('elsewhere');
      expect(texts(core)).not.toContain(words(BANKED));
    }, TEST_MS);
  }
});
