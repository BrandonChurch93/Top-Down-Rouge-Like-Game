// ROW O2619, THE CURE'S OWN LINES (the screens' app builder's word of Dec 10, 2026, 1:39 PM MT: "each of the
// banner's two buttons does its work over the Leave prompt or does not stand; and the banner must not take the
// focus or the Back of the prompt"). The banner asked for by tests/app/leave-refused-banner-owed.test.ts is laid
// by src/app/leave-banner.ts; here is held what that test does not ask.
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.103, G6; l.131, H7 ("it stays while the condition holds and
// goes when a save succeeds. Over a prompt it stands outside the prompt, and it is not drawn over live play
// ... Offer Retry save"); game-plan/LEAD-RULINGS.md l.488, LR365 ("at the top of the design box, outside the
// prompt ... focus stays where it was ... `Cancel` is the route back to Pause"); l.447, rule BN.
//
// HELD, BY THE FILES (every family at every Text size): the form the banner is taken from holds one banner, at
// the file's top level, with the banner's words and its two offers; its box meets the box of the Leave prompt's
// panel nowhere; laid, it is the last element and the prompt's own are as they were.
// HELD, THROUGH THE PAGE'S OWN CORE AND AS DRAWN (the four windows; tests/app/leave-refused.ts):
// - on a store that refuses the banner stands once on the Leave prompt, before Save and leave is pressed and
//   after (PICK 1 of src/app/leave-banner.ts), and once more nowhere;
// - the prompt under it is the prompt of a store that writes: the same controls, live, each in the same place;
// - the keys' focus stands where it stands with no banner (on a control of the prompt), and Back is the
//   prompt's CANCEL: it leads to Pause;
// - RETRY SAVE asks the save once: on a store that still refuses the banner and the prompt stand; on one that
//   takes the write the save says `saved`, the banner is gone, and Save and leave then leaves for Main with the
//   ride kept;
// - EXPORT CODE hands the page the account's code once, and the prompt stands;
// - on a store that writes no banner stands and a press on either offer is none; back in live play none stands.
// NOT HELD HERE: the Pause, the End the run confirm and the Restart confirm (NOT DONE in the cure); what the
// page does with the code (src/app/game.ts, the clipboard); the banner's look (read on a build, the hand-in).
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { BANNER_FORM, BANNER_PART, LEAVE_PROMPT, bannerIn, underBanner } from '../../src/app/leave-banner';
import { OFFERS, SAYS } from '../../src/ui/binders/save_notices';
import type { LayoutElement } from '../../src/ui/layouts';
import { FAMILIES, textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { READS_FILES_MS } from '../ui/fit/patience';
import { RIDES_REAL_LOOP_MS, WINDOWS } from './hand-head';
import { composed, layoutFile, stepTo } from './helpers';
import { BANNER, LEAVE_SCREEN, PAUSED, RESUME, SAVE_AND_LEAVE, leaveOn, leaveRefused, said, settled } from './leave-refused';

const NONE = [].length;
const ONE = [NONE].length;
const [RETRY, EXPORT] = OFFERS.storage as [string, string];
const MAIN = 'main_menu';
const assurance = (): string => words('run.pause.leave_save_desc');
/** The part of a panel's frame (src/ui/layouts/leave_prompt: the prompt's panel is the last of them). */
const PANEL = 'panel.frame';
const [X, Y, W, H] = [...'xywh'].map((_, i) => i) as [number, number, number, number];
type Rect = { x: number; y: number; width: number; height: number };
const boxOf = (el: LayoutElement): Rect => ({ x: el.box![X]!, y: el.box![Y]!, width: el.box![W]!, height: el.box![H]! });
const meet = (a: Rect, b: Rect): boolean => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
/** The text keys an element and all it holds say. */
const keysOf = (el: LayoutElement): string[] => [...(el.text_key === undefined ? [] : [el.text_key]), ...(el.children ?? []).flatMap(keysOf)];
/** The save's `retry`, counted: every asking, and the answers awaited. */
function counted<S extends { retry(): Promise<unknown> }>(saves: S): { asked: Promise<unknown>[]; answered(): Promise<unknown> } {
  const asked: Promise<unknown>[] = [];
  const retry = saves.retry.bind(saves);
  saves.retry = (() => { const answer = retry(); asked.push(answer.catch(() => undefined)); return answer; }) as S['retry'];
  return { asked, answered: () => Promise.all(asked) };
}

describe('the banner of a store that refuses is the kit\'s own, clear of the Leave prompt (row O2619, rule BN, LR365)', () => {
  for (const family of FAMILIES) {
    for (const scale of textScales()) {
      it(`${family} at Text ${scale}: one banner at the top level of its form, with its words and its two offers, clear of the prompt's panel, laid last`, () => {
        const form = layoutFile(BANNER_FORM.id, BANNER_FORM.moment, family, scale);
        const prompt = layoutFile(LEAVE_PROMPT, LEAVE_PROMPT, family, scale);
        expect(form.shape).toBe(prompt.shape);
        expect(form.text_scale).toBe(prompt.text_scale);
        expect(form.elements.filter((el) => el.part === BANNER_PART)).toHaveLength(ONE);
        const banner = bannerIn(form)!;
        expect(keysOf(banner).sort()).toEqual([SAYS.storage!, ...OFFERS.storage].sort());
        const panel = prompt.elements.filter((el) => el.part === PANEL).at(-ONE)!;
        expect(meet(boxOf(banner), boxOf(panel)), `the banner ${JSON.stringify(banner.box)} meets the prompt's panel ${JSON.stringify(panel.box)}`).toBe(false);
        const was = structuredClone(prompt.elements);
        const laid = underBanner(LEAVE_PROMPT, 'cannotSave', prompt, () => form)!;
        expect(prompt.elements, 'the file given is not changed').toEqual(was);
        expect(laid.elements.slice(NONE, -ONE)).toEqual(was);
        expect(laid.elements.at(-ONE)).toEqual(banner);
        // Where the form has not come the screen is not laid; where no banner stands the file is the one given.
        expect(underBanner(LEAVE_PROMPT, 'cannotSave', prompt, () => null)).toBeNull();
        expect(underBanner(LEAVE_PROMPT, 'saved', prompt, () => form)).toBe(prompt);
        expect(underBanner(LEAVE_PROMPT, null, prompt, () => form)).toBe(prompt);
        expect(underBanner(PAUSED, 'cannotSave', prompt, () => form)).toBe(prompt);
      }, READS_FILES_MS);
    }
  }
});

describe('the banner over the Leave prompt takes neither the prompt\'s focus nor its Back, and its two offers work (row O2619)', () => {
  for (const window of WINDOWS) {
    it(`${window}: it stands once before the press and after, over the prompt of a store that writes, and Back is CANCEL`, async () => {
      const { core, saves } = await leaveRefused(window);
      const plain = await leaveOn(window, false);
      expect(plain.saves.status()).toBe('saved');
      expect(said(plain.core, BANNER()), 'no banner on a store that writes').toBe(NONE);
      expect(said(plain.core, assurance()), 'the plain prompt explains resumption').toBe(ONE);
      const tick = core.state()!.clock.tick;
      const before = said(core, assurance());
      expect(said(core, BANNER()), 'the banner stands before the press').toBe(ONE);
      const under = composed(plain.core).controls;
      const over = composed(core).controls;
      const offers = over.filter((c) => (OFFERS.storage as readonly string[]).includes(c.id));
      expect(offers.map((c) => c.id).sort()).toEqual([...OFFERS.storage].sort());
      expect(offers.every((c) => c.enabled && !c.unseen), 'the two offers take a press').toBe(true);
      // The prompt loses no control and none goes dead, and it is not covered: its controls are those of the prompt
      // with no banner, each by its id and whether it takes a press. THEIR PLACE IS NOT ASKED HERE ANY MORE (the
      // app's builder's word of Dec 12, 2026, 3:43 PM MT, the line lent to the second screens' helper): this
      // clause asked the calm prompt's places while the banner was borrowed over a prompt that did not move; the
      // prompt is now laid from the file composed for the room under the banner (row O3033), over the Pause as
      // the Pause lies under its own banner, so its places are the room's. The place is held by
      // tests/ui/binders/g2-banner-room.test.ts, clause 7: through Leave, End the run and Restart the banner's
      // plate and every piece of the Pause's panel stand where the Pause laid them.
      // NOT HELD (STATED by read of src/app/game.ts `underBanner`'s call and src/ui/binders/g2/banner-room.ts
      // `roomUnderBanner`; no test makes it): a trouble that comes while the prompt already stands open calm (the
      // save answers late: a paused checkpoint refused after LEAVE was pressed; another tab takes the save), or
      // goes while it stands (RETRY SAVE taken). The page then lays the screen from the other file in that step,
      // and the Pause's pieces and the prompt's buttons take that file's places: they hop once, as the Pause
      // itself does when its banner comes or goes (row O3019).
      const prompts = over.filter((c) => !offers.includes(c));
      expect(prompts.some((c) => c.id === SAVE_AND_LEAVE && c.enabled && !c.unseen)).toBe(true);
      expect(prompts.map((c) => [c.id, c.enabled])).toEqual(under.map((c) => [c.id, c.enabled]));
      for (const offer of offers) for (const c of prompts.filter((p) => p.enabled)) expect(meet(offer.hit, c.hit), `${offer.id} meets ${c.id}`).toBe(false);
      // The focus is the prompt's.
      const held = new Focus().peek(core.screen(), over);
      expect(held).toBe(new Focus().peek(plain.core.screen(), under));
      expect(OFFERS.storage as readonly string[]).not.toContain(held);
      // A press on an offer is none where no banner stands.
      expect(plain.core.act(RETRY)).toBe('none');
      expect(plain.core.act(EXPORT)).toBe('none');
      core.act(SAVE_AND_LEAVE);
      for (const _ of WINDOWS) { core.step(); await settled(saves); }
      expect(core.screen().id).toBe(LEAVE_SCREEN);
      expect(said(core, BANNER()), 'the banner stands after the press').toBe(ONE);
      expect(core.state()!.clock.tick).toBe(tick);
      expect([before, said(core, assurance())], 'no promise of resumption before or after a refused Save and leave').toEqual([NONE, NONE]);
      // Back is the prompt's CANCEL, the banner standing: Pause, and then live play with no banner over it.
      takeIntent(core, new Focus(), composed(core).controls, { kind: 'back' });
      stepTo(core, PAUSED);
      core.act(RESUME);
      while (core.screen().id === PAUSED) core.step();
      expect(saves.status()).toBe('cannotSave');
      expect(said(core, BANNER()), `no banner over live play ("${core.screen().id}")`).toBe(NONE);
    }, RIDES_REAL_LOOP_MS);

    it(`${window}: RETRY SAVE asks the save once; refused, all stands; taken, the banner goes and Save and leave leaves for Main`, async () => {
      const { core, saves, box } = await leaveRefused(window);
      const tick = core.state()!.clock.tick;
      const retries = counted(saves);
      expect(core.act(RETRY)).toBe('screen');
      expect(retries.asked).toHaveLength(ONE);
      await retries.answered();
      expect(saves.status()).toBe('cannotSave');
      expect(core.screen().id).toBe(LEAVE_SCREEN);
      expect(said(core, BANNER())).toBe(ONE);
      const refused = said(core, assurance());
      box.shut = false;
      expect(core.act(RETRY)).toBe('screen');
      expect(retries.asked).toHaveLength(ONE + ONE);
      await retries.answered();
      expect(saves.status(), 'the store took the write').toBe('saved');
      expect(core.screen().id).toBe(LEAVE_SCREEN);
      expect(core.state()!.clock.tick, 'the ride is frozen').toBe(tick);
      expect(said(core, BANNER()), 'the banner goes when a save succeeds').toBe(NONE);
      expect([refused, said(core, assurance())], 'only a successful Retry restores the promise of resumption').toEqual([NONE, ONE]);
      expect(composed(core).controls.filter((c) => (OFFERS.storage as readonly string[]).includes(c.id))).toHaveLength(NONE);
      expect(core.act(RETRY), 'no offer where no banner stands').toBe('none');
      // Save and leave now does what G6 says: Main, the ride kept and nothing ended.
      expect(core.act(SAVE_AND_LEAVE)).toBe('screen');
      for (const _ of WINDOWS) { core.step(); await settled(saves); }
      expect(core.screen().id).toBe(MAIN);
      expect(core.state()).toBeNull();
      expect(saves.hasRun(), 'the ride is kept').toBe(true);
    }, RIDES_REAL_LOOP_MS);

    it(`${window}: EXPORT CODE hands the account's code to the page once, and the prompt stands`, async () => {
      const { core, saves } = await leaveRefused(window);
      const tick = core.state()!.clock.tick;
      const handed: string[] = [];
      core.onExport = (code) => { handed.push(code); };
      expect(core.act(EXPORT)).toBe('screen');
      expect(handed).toEqual([saves.exportCode()]);
      expect(handed[NONE]!.length).toBeGreaterThan(NONE);
      expect(core.screen().id).toBe(LEAVE_SCREEN);
      expect(core.state()!.clock.tick).toBe(tick);
      expect(said(core, BANNER())).toBe(ONE);
    }, RIDES_REAL_LOOP_MS);
  }
});
