// A RED TEST ALONE (the lead's fr3h; floor reader 3's pick 56, named to the keeper at 7:59 PM MT, Dec 11, 2026;
// no file of src touched): A CARD FRAME BOUGHT AND EQUIPPED IS NOT ON THE HAND'S CARDS.
// AS MAIN c8fa7029 STANDS (READ, and MEASURED by a probe of mine through the core on the computer, Dec 11, 2026):
// a new save wins its first level, and the gold of that Clear buys a Card Frame in the Store; the Outfitter
// equips it and says so (`EQUIPPED` on its tile; the save's `look` names it under `Card Frames`); the next
// ride's first hand is drawn, shape for shape, as the hand of the save that never bought it: three cards in the
// kit's `card.frame.default`. The save's `look` is read by src/ui/binders/outfitter.ts (`viewOf`) and
// src/ui/binders/stable.ts alone; nothing of src/app, of the scenes or of the hand's binder reads it.
// THE PLAN:
//  - game-plan/GAME-PLAN-exact-rules.md B5: "Use the equipped cosmetic Card Frame even in a mixed hand, and
//    labelled badges and partner icons rather than border colour (`LR8`)."
//  - game-plan/LEAD-RULINGS.md LR8: "The border is the player's Card Frame, a cosmetic. It never carries meaning."
//  - game-plan/SCREENS-run.md, Level-up: "the card border is the player's equipped Card Frame cosmetic and never
//    carries gameplay meaning (`LR8`). All cards wear the same frame style".
//  - references/kit/KIT-PARTS.md, `card.frame.cosmetic`: "The six bought Card Frames (Store tab Card Frames): six
//    pieces, one frame each. Same cut as the default frame so any card can wear any of them."
// WHAT IS HELD HERE, through the core alone and off the composed hand alone, in the four windows, on a true save
// through the save's own door (nothing is laid on the save by hand: the gold is the Clear's, the frame is bought
// by the Store's own controls and worn by the Outfitter's own):
//  (1) CONTROL, green today: the save bought the frame and wears it; the save that bought none wears none;
//  (2) CONTROL, green today: every card of a hand wears one and the same frame;
//  (3) RED: the cards of the save that wears the bought frame are not framed as the cards of the save that wears
//      the frame owned from the start;
//  (4) CONTROL, green today: the frame carries no meaning: the two hands read word for word the same;
//  (5) CONTROL, green today: the frame owned from the start chosen again, the cards are framed as at first.
// The Clear is ridden once, on the quiet field, in the first window; its save is the bed of every window (a
// save holds no window). The hands are dealt on the true field, the same seed, so the same hand.
// The parts of the seven frames are stand-ins yet (parts/PARTS.json: `card.frame.cosmetic`, no file): whether the
// cure waits on the painting is its owner's to say. What is asked here is no picture: only that the card's
// frame, as the composed hand names it, is not the default's when another is worn.
// No number of the game is typed: the frame is the first of the tab's that is for sale from the start and that
// the Clear's own gold reaches; its price is the catalogue's.
// THE CURE IS ITS OWNER'S; none is laid here.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { CLEAR } from '../../src/app/settle';
import { levelId } from '../../src/sim/contract/data';
import { CONFIRM } from '../../src/ui/binders/buy_confirm';
import { START } from '../../src/ui/binders/land_view';
import { OUTFITTER, RIDE_OUT } from '../../src/ui/binders/loadout';
import { LEVEL_SELECT, STORE } from '../../src/ui/binders/main_menu';
import { EQUIP, LOOK_TABS, lookControl, looksOf } from '../../src/ui/binders/outfitter';
import { BUY, kindOf, tabControl, tileControl } from '../../src/ui/binders/store';
import type { Item } from '../../src/ui/binders/store';
import { ENTER } from '../../src/ui/binders/world_map';
import { CARD_PARTS } from '../../src/ui/strip-words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, stepTo, windowOf } from './helpers';

const RIDE = 'menu.title.ride';
const TO_MAIN = 'menu.title.main_menu';
const RESULT_TO_MAIN = 'run.result.main_menu';
const BACK = 'back';
const HAND = 'level_up';
const NOTHING = 0;
/** The kind of the Card Frames as the plan's tab and the save's `look` name it (exact rules I8). */
const FRAMES = 'Card Frames';
/** The kit's part of a card's frame: the first of the card's own parts (src/ui/strip-words.ts). */
const FRAME_PART = CARD_PARTS[0]!;
const TAB = LOOK_TABS.find((tab) => kindOf(tab) === FRAMES)!;
/** The frame every save owns from its start. */
const STANDARD: Item = looksOf(TAB).find((item) => item.lock.kind === 'start')!;

interface Hand {
  /** The frame of each card, as the composed hand names its piece. */
  frames: string[];
  /** Every word of the hand, in its order. */
  texts: string[];
  /** The save as the hand's ride left it. */
  gold: number; owned: string[]; worn: string | undefined;
}

/** A press that the screen takes. */
function press(core: Core, control: string): void {
  expect(core.act(control), control).not.toBe('none');
  core.step();
}

/** The store of a new save that has won its first level: the ride, the settlement and the gold are the game's own. */
async function afterFirstClear(window: string): Promise<{ store: Map<string, string>; gold: number }> {
  const store = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(store) });
  await saves.open();
  const core = createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField });
  expect(core.act(RIDE)).toBe('screen');
  const at = core.state()!.meta.level;
  const limit = core.data.level(levelId(at)).lengthS * core.data.stepHz * 2;
  for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
  expect(core.state()!.run.end?.route, `the ride of ${JSON.stringify(at)}`).toBe(CLEAR);
  await saves.retry();
  stepTo(core, 'victory');
  press(core, RESULT_TO_MAIN);
  await saves.retry();
  return { store, gold: saves.account().gold };
}

/**
 * The first hand of the next ride of that save, on the true field. `wear`: the frames worn before the ride, in
 * their order; one the save does not own is bought first, in the Store, by the Store's own controls.
 */
async function firstHand(window: string, bed: Map<string, string>, wear: readonly Item[]): Promise<Hand> {
  const saves = createSaves({ door: memoryDoor(new Map(bed)) });
  await saves.open();
  const core = createCore({ window: windowOf(window), seed: SEED, saves });
  if (core.screen().id === 'title') press(core, TO_MAIN);
  expect(core.screen().id).toBe('main_menu');
  for (const item of wear) {
    if (item.lock.kind === 'start' || saves.account().unlocks.cosmetics.includes(item.id)) continue;
    press(core, STORE);
    press(core, tabControl(TAB));
    press(core, tileControl(item.id));
    press(core, BUY);
    press(core, CONFIRM);
    await saves.retry();
    press(core, BACK);
    expect(core.screen().id).toBe('main_menu');
  }
  press(core, LEVEL_SELECT);
  press(core, ENTER);
  press(core, START);
  expect(core.screen().id).toBe('loadout');
  if (wear.length > NOTHING) {
    press(core, OUTFITTER);
    press(core, tabControl(TAB));
    for (const item of wear) {
      press(core, lookControl(item.id));
      // The frame worn already has no EQUIP to press (the Outfitter says `Equipped`).
      if (composed(core).controls.some((control) => control.id === EQUIP && control.enabled)) press(core, EQUIP);
      await saves.retry();
    }
    press(core, BACK);
    expect(core.screen().id).toBe('loadout');
  }
  press(core, RIDE_OUT);
  stepTo(core, HAND);
  const overlay = core.state()!.run.overlay!;
  while (core.state()!.run.gateTick < overlay.inputFrom) core.step();
  await saves.retry();
  const picture = composed(core);
  const frames: string[] = [];
  const texts: string[] = [];
  for (const item of picture.items) {
    if (item.kind === 'text') texts.push(item.text);
    else if (item.piece !== undefined && (item.piece.part === FRAME_PART || item.piece.part.startsWith(`${FRAME_PART}.`))) frames.push(JSON.stringify(item.piece));
  }
  const account = saves.account();
  return { frames, texts, gold: account.gold, owned: [...account.unlocks.cosmetics], worn: account.look[FRAMES] };
}

describe('the hand of a save that bought a Card Frame and wears it (exact rules B5: "Use the equipped cosmetic Card Frame even in a mixed hand")', () => {
  let bed: Map<string, string>;
  let purse = NOTHING;
  let bought: Item | undefined;

  beforeAll(async () => {
    const first = await afterFirstClear(WINDOWS[0]!);
    bed = first.store;
    purse = first.gold;
    bought = looksOf(TAB).find((item) => item.lock.kind === 'none' && item.price !== null && item.price > NOTHING && item.price <= purse);
  }, RIDES_LOOP_MS);

  it('THE BED: the first Clear of a new save pays for a Card Frame that is for sale from the start', () => {
    expect(TAB, 'the tab of the Card Frames').toBeDefined();
    expect(STANDARD, 'the frame owned from the start').toBeDefined();
    expect(purse).toBeGreaterThan(NOTHING);
    expect(bought, `a frame for sale from the start at no more than ${purse}`).toBeDefined();
  });

  describe.each(WINDOWS)('%s', (window) => {
    let plain: Hand;
    let framed: Hand;
    let again: Hand;

    beforeAll(async () => {
      plain = await firstHand(window, bed, []);
      framed = await firstHand(window, bed, [bought!]);
      again = await firstHand(window, bed, [bought!, STANDARD]);
    }, RIDES_LOOP_MS);

    it('CONTROL: the save bought the frame with the Clear\'s gold and wears it; the save that bought none wears none; the first frame chosen again is worn again', () => {
      expect(plain.owned).not.toContain(bought!.id);
      expect(plain.worn).toBeUndefined();
      expect(plain.gold).toBe(purse);
      expect(framed.owned).toContain(bought!.id);
      expect(framed.worn).toBe(bought!.id);
      expect(framed.gold).toBe(purse - bought!.price!);
      expect(again.owned).toContain(bought!.id);
      expect(again.worn).toBe(STANDARD.id);
    });

    it('CONTROL: every card of a hand wears one and the same frame (LR8: "All cards wear the same frame style")', () => {
      for (const hand of [plain, framed, again]) {
        expect(hand.frames.length, 'the frames of the hand\'s cards').toBeGreaterThan(NOTHING);
        expect([...new Set(hand.frames)]).toHaveLength(1);
      }
      expect(framed.frames).toHaveLength(plain.frames.length);
    });

    it('the cards of the save that wears the bought frame are not framed as the cards of the save that wears the first', () => {
      expect(framed.worn, 'the frame the save wears').toBe(bought!.id);
      expect(framed.frames[0], `the frame of a card under ${bought!.id}, as the composed hand names it`).not.toBe(plain.frames[0]);
    });

    // ROW O4142 (a lack, word (h)): no line above asks WHICH frame the cards name; a hand whose cards all named one and
    // the same wrong frame would stand at every one of them. The composed piece is told the worn frame's data id
    // (src/ui/kit-register.ts `Piece.wears`, laid by src/ui/binders/level_up.ts `wearFrame`); it is read here.
    it('each card of the save that wears the bought frame names that frame, by its data id (B5: "Use the equipped cosmetic Card Frame")', () => {
      const named = framed.frames.map((frame) => (JSON.parse(frame) as { wears?: string }).wears);
      expect(framed.worn, 'the frame the save wears').toBe(bought!.id);
      expect(named.length, 'the frames of the framed hand\'s cards').toBeGreaterThan(NOTHING);
      expect(named, `the frame each card names under ${bought!.id}`).toEqual(named.map(() => bought!.id));
    });

    it('CONTROL: the frame carries no meaning (LR8): the two hands read word for word the same', () => {
      expect(plain.texts.length).toBeGreaterThan(NOTHING);
      expect(framed.texts).toEqual(plain.texts);
    });

    it('CONTROL: the frame owned from the start chosen again, the cards are framed as at first', () => {
      expect(again.frames).toEqual(plain.frames);
    });
  });
});
