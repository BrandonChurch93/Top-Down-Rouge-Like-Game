// THE PAGE'S WORD THAT THE STANDING SCREEN RESTS (src/app/rest-word.ts; the third thing of the world's door
// `tend(level, state, atRest)`, src/world/index.ts; the lead's rulings of Dec 8, 2026, 2:35 AM MT, (2): "the
// sending waits until the screen stands at rest", and 8:08 AM MT, (1): "THE PAGES WORD OF REST WAITS FOR THE
// BUTTONS TOO ... atRest is true under the Level Up hand only when the cards AND the four buttons stand at
// their full strength. A failing test first").
//
// WHAT IS HELD, on the page's own core and the picture it lays (tests/app/helpers.ts `composed`):
//  - THE HAND. In every picture the word is said in, Reroll, Hold, Banish and Skip and the cards are drawn at
//    their full strength, AND SO THEY WERE IN THE PICTURE BEFORE IT: the word is not said in the first picture
//    laid whole (the picture before that one holds the buttons at a part of their light, which is what stood on
//    the glass through the long picture of the sending: the sheets builder's strips of eb977212). It is said
//    in the picture after, and from then on while the hand stands still.
//  - NOT in the entrance, the choice or a swap; not under the Pause; not under the lost controller's prompt.
//  - A core that counts no moment draws the hand at rest as laid: the rules' gate says it.
//  - THE TREASURE SHOW: not in the rules' `reveal`, in which the calm frame of Reduce Motion fades into its
//    decision too (`Core.fading` is seen there and on no step after); said once the decision stands alone.
//  - No screen: never.
// No number of the game is typed here: the steps are the core's own, the shares the schedule's.
import '../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { restNow, standsWhole } from '../../src/app/rest-word';
import type { RestPage } from '../../src/app/rest-word';
import { buildModules } from '../../src/sim/index';
import type { Ctx, Modules, SimEvent, State } from '../../src/sim/index';
import { chestOf } from '../../src/ui/binders/chest';
import type { Composed, Control, Item } from '../../src/ui/compose';
import { SEED, composed, handLimit, makeCore, stepTo, windowOf } from './helpers';

// A test of this file rides the app's core on the real rules: its own time limit, in ms, not vitest's (the lead's three rules of Dec 5, 2026).
const RIDES_REAL_LOOP_MS = 240_000;
vi.setConfig({ testTimeout: RIDES_REAL_LOOP_MS });

const HAND = 'level_up';
const RIDE = 'menu.title.ride';
const PAUSE = 'pause';
const RESUME = 'run.pause.resume';
const FIRST_CARD = 'card:0';
/** The four buttons under the cards, by the names the layout gives their controls. */
const TOOLS = ['reroll', 'hold', 'banish', 'skip'].map((tool) => `run.card.tool_${tool}`);
const CARD = /^card:\d+$/;
const WHOLE = 1;
const FIRST = 1;
/** Pictures a standing hand is watched for after its word is first said: more than one, so a word that fell again would show. */
const WATCHED = 4;

const page = (options: { handMoment?: boolean }): Core => createCore({ window: windowOf('wide'), seed: SEED, ...options });
const pageOf = (core: Core): RestPage => ({ ui: core.ui() });

/** What is drawn of a control: every item of the picture that lies inside its box. */
function drawnOf(picture: Composed, control: Control): Item[] {
  const box = control.drawn;
  return picture.items.filter((item) => item.rect.x >= box.x && item.rect.y >= box.y && item.rect.x + item.rect.width <= box.x + box.width && item.rect.y + item.rect.height <= box.y + box.height);
}
/** The least light among what is drawn of the controls named; none where one of them is not drawn at all. */
function lightOf(picture: Composed, named: (control: Control) => boolean): number | null {
  const controls = picture.controls.filter(named);
  if (controls.length === 0) return null;
  const lights = controls.map((control) => { const drawn = drawnOf(picture, control); return drawn.length === 0 ? null : Math.min(...drawn.map((item) => item.alpha)); });
  return lights.some((light) => light === null) ? null : Math.min(...(lights as number[]));
}
const toolsLight = (picture: Composed): number | null => (TOOLS.every((id) => picture.controls.some((control) => control.id === id)) ? lightOf(picture, (control) => TOOLS.includes(control.id)) : null);
const cardsLight = (picture: Composed): number | null => lightOf(picture, (control) => CARD.test(control.id));
/** Where the cards stand on a picture. */
const cardsAt = (picture: Composed): string => JSON.stringify(picture.controls.filter((control) => CARD.test(control.id)).map((control) => control.drawn));

/** One picture of a ride, as the page paints it: the word said in it, and what the picture laid holds. */
interface Picture { said: boolean; whole: boolean; tools: number | null; cards: number | null; at: string; part: string | null }
/** The pictures of a core stepped one page step a picture, the word carried from each to the next as the page carries it (src/app/game.ts `paint`). */
function film(core: Core, until: (pictures: Picture[]) => boolean): Picture[] {
  const pictures: Picture[] = [];
  let before = false;
  for (let n = 0; n < handLimit() && !until(pictures); n++) {
    const now = restNow(core.state()!, pageOf(core), before);
    before = now.whole;
    const picture = composed(core);
    pictures.push({ said: now.atRest, whole: now.whole, tools: toolsLight(picture), cards: cardsLight(picture), at: cardsAt(picture), part: core.ui().handMoment?.name ?? null });
    expect(core.step()).toBe(true);
  }
  return pictures;
}
/** The film of a hand from its first step until its word was said in `WATCHED` pictures. */
function handFilm(core: Core): Picture[] {
  core.act(RIDE);
  stepTo(core, HAND);
  return film(core, (pictures) => pictures.filter((picture) => picture.said).length >= WATCHED);
}

describe('the page\'s word of rest under a Level Up hand', () => {
  it('the hand\'s entrance holds pictures in which the cards have risen whole and the four buttons are still dim: the pictures the word must not follow', () => {
    const pictures = handFilm(page({ handMoment: true }));
    const dim = pictures.filter((picture) => picture.tools !== null && picture.tools < WHOLE);
    expect(dim.length, 'pictures with the buttons at a part of their light').toBeGreaterThan(0);
    expect(pictures.some((picture) => picture.said), 'the word is said in the end').toBe(true);
  });

  it('where the word is said, the cards AND Reroll, Hold, Banish and Skip are drawn at full strength, the cards in their places of rest', () => {
    const pictures = handFilm(page({ handMoment: true }));
    const rested = pictures[pictures.length - FIRST]!;
    const said = pictures.filter((picture) => picture.said);
    expect(said.length).toBe(WATCHED);
    for (const picture of said) expect([picture.tools, picture.cards, picture.at]).toEqual([WHOLE, WHOLE, rested.at]);
  });

  it('THE WORD WAITS FOR THE BUTTONS: it is not said in the first picture laid with them whole, whose picture before held them dim; it is said in the picture after', () => {
    const pictures = handFilm(page({ handMoment: true }));
    const first = pictures.findIndex((picture) => picture.said);
    expect(first).toBeGreaterThan(0);
    const before = pictures[first - FIRST]!;
    // The picture before the word: the hand whole, drawn so. That is the picture that stands on the glass.
    expect([before.tools, before.cards], 'the picture before the word').toEqual([WHOLE, WHOLE]);
    const whole = pictures.findIndex((picture) => picture.tools === WHOLE && picture.cards === WHOLE);
    expect(pictures[whole - FIRST]!.tools, 'the picture before the first whole one holds the buttons dim').toBeLessThan(WHOLE);
    expect(pictures[whole]!.said, 'the first picture laid whole').toBe(false);
    expect(first, 'the word comes one picture after the first whole one').toBe(whole + FIRST);
    // Said once, it is said in every picture after while the hand stands still.
    expect(pictures.slice(first).every((picture) => picture.said)).toBe(true);
  });

  it('it is said in no picture of the entrance, of a choice or of a swap', () => {
    const core = page({ handMoment: true });
    const pictures = handFilm(core);
    expect(pictures.filter((picture) => picture.part !== 'rest').some((picture) => picture.said)).toBe(false);
    // A card is picked: the choice plays, and the word falls with its first picture.
    expect(core.act(FIRST_CARD)).not.toBe('none');
    expect(core.step()).toBe(true);
    const after = film(core, (seen) => seen.length > 0 && seen[seen.length - FIRST]!.part !== 'choice');
    expect(after.length).toBeGreaterThan(0);
    expect(after.filter((picture) => picture.part === 'choice').length).toBeGreaterThan(0);
    expect(after.filter((picture) => picture.part === 'choice' || picture.part === 'swap').some((picture) => picture.said || picture.whole)).toBe(false);
  });

  it('NOT UNDER THE PAUSE: a hand that rests and is paused says no word, and says it again once Resume was pressed and a picture has passed', () => {
    const core = page({ handMoment: true });
    handFilm(core);
    expect(standsWhole(core.state()!, pageOf(core))).toBe(true);
    expect(core.act(PAUSE)).not.toBe('none');
    expect(core.step()).toBe(true);
    expect(core.state()!.run.pause).not.toBeNull();
    expect(core.state()!.run.overlay?.kind).toBe('hand');
    expect(restNow(core.state()!, pageOf(core), true)).toEqual({ whole: false, atRest: false });
    expect(core.act(RESUME)).not.toBe('none');
    const back = film(core, (seen) => seen.some((picture) => picture.said));
    expect(back.some((picture) => picture.said)).toBe(true);
    expect(back[0]!.said, 'the first picture after the Pause').toBe(false);
  });

  it('NOT UNDER THE LOST CONTROLLER\'S PROMPT: the page\'s own layer over the hand', () => {
    const core = page({ handMoment: true });
    handFilm(core);
    const here = pageOf(core);
    expect(restNow(core.state()!, here, true).atRest).toBe(true);
    expect(restNow(core.state()!, { ...here, ui: { ...here.ui, controllerLost: true } }, true)).toEqual({ whole: false, atRest: false });
  });

  it('a core that counts no moment draws the hand at rest as laid: the rules\' gate says the word, a picture after the gate opened', () => {
    const core = page({});
    const pictures = handFilm(core);
    expect(core.ui().handMoment).toBeUndefined();
    const first = pictures.findIndex((picture) => picture.said);
    expect(first).toBeGreaterThan(0);
    const overlay = core.state()!.run.overlay!;
    expect(core.state()!.run.gateTick).toBeGreaterThanOrEqual(overlay.inputFrom);
    for (const picture of pictures.filter((seen) => seen.said)) expect([picture.tools, picture.cards]).toEqual([WHOLE, WHOLE]);
    expect(pictures[first - FIRST]!.whole && !pictures[first - FIRST]!.said).toBe(true);
  });
});

/** The rules of the game with a chest dropped under the rider at the first tick (tests/app/chest-calm-fade.test.ts). */
function withChest(): () => Modules {
  return () => {
    const base = buildModules();
    return { ...base, enemies: { ...base.enemies, init() {}, move(state: State, ctx: Ctx) { if (state.clock.tick === FIRST) ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite'); } } };
  };
}
/** A ride stepped to the step its chest opens on; under Reduce Motion where asked (the calm frame, which fades into its decision). */
function atChest(calm: boolean): Core {
  const core = makeCore('wide', undefined, withChest());
  if (calm) core.setReduceMotion('on');
  let seen = false;
  core.onStep = (_state, now: readonly SimEvent[]) => { if (now.some((e) => e.type === 'chestOpened')) seen = true; };
  core.act(RIDE);
  for (let n = 0; n < handLimit() && !seen; n++) core.step();
  expect(seen, 'the chest opened').toBe(true);
  expect(chestOf(core.state()!)!.stage).toBe('reveal');
  return core;
}

describe('the page\'s word of rest under the Treasure show and where no screen stands', () => {
  it('no screen stands over the field: never, whatever the picture before', () => {
    const core = page({ handMoment: true });
    core.act(RIDE);
    expect(core.step()).toBe(true);
    expect(core.state()!.run.overlay).toBeNull();
    expect(restNow(core.state()!, pageOf(core), true)).toEqual({ whole: false, atRest: false });
  });

  it.each([['the show', false], ['the calm frame of Reduce Motion', true]])('%s: no word in the rules\' reveal; said once the decision stands alone, with no picture more', (_name, calm) => {
    const core = atChest(calm);
    let reveal = 0;
    let faded = 0;
    for (let n = 0; n < handLimit() && chestOf(core.state()!)!.stage === 'reveal'; n++) {
      expect(restNow(core.state()!, pageOf(core), true), `step ${n} of the reveal`).toEqual({ whole: false, atRest: false });
      reveal += 1;
      if (core.fading() !== null) faded += 1;
      expect(core.step()).toBe(true);
    }
    expect(reveal).toBeGreaterThan(0);
    // The calm frame's fade into its decision runs inside the reveal, where no word is said; the show has none.
    if (calm) expect(faded, 'the calm frame fades into its decision').toBeGreaterThan(0);
    else expect(faded).toBe(0);
    expect(chestOf(core.state()!)!.stage).not.toBe('reveal');
    // Past the reveal no show and no fade of the page's stands over the decision.
    expect(core.fading()).toBeNull();
    expect((core.ui().chestShow ?? null)).toBeNull();
    expect(restNow(core.state()!, pageOf(core), false)).toEqual({ whole: true, atRest: true });
  });
});
