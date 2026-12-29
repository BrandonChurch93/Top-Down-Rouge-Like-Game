// The reveal flag of a found weapon (game-plan/GAME-PLAN-exact-rules.md l.71, E3): "The moment the first loan
// card is presented to the player, write the reveal flag and add the weapon to the Armoury and Store and Loadout
// sale regardless of the next action. The first reveal is a permanent fact, not gated by Results. Death or
// leaving before the card ever shows does not discover it. ... In later runs where the same unbought loan is
// guaranteed again, use FOUND to mark the trial but do not award the reveal again." And LEAD-RULINGS.md LR430
// (src/app/save/account.ts, `fresh`): "a thing is NEW from the moment it is revealed".
// The fault: `revealed` and `fresh` of the account were written by no file of src/app, so a weapon lent and
// shown never came to the Store.
// No number of the game is typed here: the schedule, the ids and the levels are the data's.
import '../ui/fit/limit-loop';
import { Texture } from 'pixi.js';
import { COMMITTED } from '../../src/ui/kit-register';
import { kitOf } from '../../src/ui/paint';
import { pageItemAddresses } from '../../src/ui/item-art';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { REVEAL_SCHEDULE } from '../../src/sim/cards/index';
import { LANDS_KEPT, emptyKept, levelName } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { FOUND } from '../../src/ui/binders/level_up';
import { controlOf } from '../../src/ui/binders/codex_armoury';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { ITEMS } from '../../src/ui/binders/store';
import type { StoreView } from '../../src/ui/binders/store';
import { count } from '../../src/ui/bind';
import { nameOf, words } from '../../src/ui/words';
import { composed, makeCore, quietField, SEED, stepTo, windowOf, toDefeat } from './helpers';
import { settingNumbers } from '../../src/data/index';
import { ALWAYS_OPEN } from '../../src/sim/cards/pool';
import { receiptOf } from '../../src/sim/field/index';

const LAND = LANDS_KEPT[0]!.code;
/** The first level of the first land that lends a found weapon, by the reveal schedule. */
const LENT = REVEAL_SCHEDULE.find((row) => String(row.level).startsWith(`${LAND}.`))!;
const LENT_LEVEL = LANDS_KEPT[0]!.levels.map((l) => l.level).find((n) => levelName(LAND, n) === String(LENT.level))!;

function press(core: Core, id: string): void {
  const control = composed(core).controls.find((c) => c.id === id);
  expect(control, `${core.screen().id}/${core.screen().moment}: the control "${id}"`).toBeDefined();
  expect(control!.enabled, `${core.screen().id}: "${id}" is live`).toBe(true);
  expect(core.act(id), `${core.screen().id}: "${id}" is taken`).toBe('screen');
}

/** A save that has won every level of the first land before the lending one, and a page on it. */
async function page(more: (draft: Parameters<Parameters<Saves['changeAccount']>[0]>[0]) => void = () => {}, disk?: Map<string, string>): Promise<{ saves: Saves; core: Core }> {
  const saves = createSaves({ door: memoryDoor(disk ?? new Map()) });
  await saves.open();
  await saves.changeAccount((draft) => {
    draft.clears[LAND] = LANDS_KEPT[0]!.levels.map((l) => l.level).filter((n) => n < LENT_LEVEL);
    more(draft);
  });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, resultLeftOpen: disk !== undefined });
  return { saves, core };
}
/** The road from the Title of a returning profile to the Loadout of the level to win next, and Ride out. */
function rideNext(core: Core): void {
  core.openScreen('title', 'returning_main');
  for (const id of ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start']) press(core, id);
  press(core, RIDE_OUT);
  expect(String(core.state()!.meta.start.level)).toBe(String(LENT.level));
}
/** Take the hand's first card when the hand takes presses, then end the run by a real death (./helpers `toDefeat`). */
function endAfterHand(core: Core): void {
  const hand = core.state()!.run.overlay!;
  while (core.state()!.run.gateTick < hand.inputFrom) core.step();
  expect(core.act('card:0')).toBe('input');
  stepTo(core, 'hud');
  toDefeat(core);
  expect(core.state()!.run.end?.route).toBe('death');
  stepTo(core, 'defeat');
}
const says = (core: Core, text: string): boolean => composed(core).items.some((item) => item.kind === 'text' && item.text === text);
/** The two lines of the results of a first reveal (game-plan/GAME-PLAN-text.md l.313, l.314), with the weapon's shown name and the Store's own price of it. */
const REVEALED_LINE = words('run.result.weapon_revealed', { weapon: nameOf(String(LENT.weapon)) });
const PRICE_LINE = words('run.result.weapon_price', { price: count(ITEMS.find((i) => i.id === String(LENT.weapon))!.price!) });
const loanShown = (core: Core): boolean => {
  const open = core.state()!.run.overlay;
  return open !== null && open.kind === 'hand' && open.cards.some((card) => card.item === LENT.weapon);
};

describe('the reveal flag of a found weapon (exact-rules E3)', () => {
  it('keeps the first find beside unopened war chest gold with a full build, then offers it in the next Loadout', async () => {
    const { saves } = await page();
    const slots = settingNumbers('slot_counts')[0]!;
    let chestGold = 0;
    const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules: () => {
      const field = quietField();
      return { ...field, enemies: { ...field.enemies, move(state, ctx) {
        if (chestGold) return;
        if (!state.stats.cards) {
          ctx.modules.cards.gainXp(state, ctx, ctx.modules.cards.xpForNextLevel(state, ctx), 'gem');
          return;
        }
        for (const id of ALWAYS_OPEN) {
          if (state.build.weapons.length >= slots) break;
          if (id !== LENT.weapon && !state.build.weapons.some(w => w.item === id)) ctx.modules.cards.grant(state, ctx, id);
        }
        chestGold = ctx.modules.chests.drop(state, ctx, { x: state.rider.pos.x + 500, y: state.rider.pos.y }, 'war').baseGold;
      } } };
    } });
    rideNext(core);
    stepTo(core, 'level_up');
    const hand = core.state()!.run.overlay!;
    if (hand.kind !== 'hand' || !loanShown(core)) throw new Error('Expected first loan');
    while (core.state()!.run.gateTick < hand.inputFrom) core.step();
    expect(core.act('card:' + hand.cards.findIndex(c => c.item !== LENT.weapon))).toBe('input');
    const state = core.state()!;
    stepTo(core, 'victory', state.meta.level.lengthS * core.data.stepHz * 2);
    expect(state.build.weapons).toHaveLength(slots);
    expect(chestGold).toBeGreaterThan(0);
    const receipt = receiptOf(state)!;
    expect(receipt.chestGoldAtEnd).toBe(chestGold);
    expect(saves.account().gold).toBe(receipt.total);
    expect(says(core, words('run.result.ground_chests'))).toBe(true);
    expect(says(core, REVEALED_LINE)).toBe(true);
    expect(says(core, PRICE_LINE)).toBe(true);
    const picture = 'assets/items/' + LENT.weapon + '.webp';
    const foundArt = () => composed(core).items.find(i => i.kind === 'rect' && i.art?.address === picture);
    const reveal = foundArt();
    expect(reveal).toBeDefined();
    const line = composed(core).items.find(i => i.kind === 'text' && i.text === REVEALED_LINE)!;
    expect(reveal!.rect.x + reveal!.rect.width).toBeLessThanOrEqual(line.rect.x);
    let online = false;
    const kit = kitOf(COMMITTED, {
      async load() {
        if (!online) throw new Error('offline');
        return Texture.WHITE;
      },
      async unload() {},
    }, false, () => 'computer', true);
    await kit.takePicture!(picture);
    expect(kit.faults()).toContain(picture);
    online = true;
    await kit.retryEnding!(pageItemAddresses(composed(core)));
    expect(kit.texture(picture)).toBe(Texture.WHITE);
    press(core, 'run.victory.next');
    expect(core.screen().id).toBe('loadout');
    expect(core.view()).toMatchObject({ found: [LENT.weapon] });
    expect(pageItemAddresses(composed(core))).toContain(picture);
    expect(saves.account().gold).toBe(receipt.total);
  });

  it('the first hand that shows the loan writes the flag and the NEW badge in the save, at that step and not before', async () => {
    const { saves, core } = await page();
    rideNext(core);
    expect(core.state()!.meta.start.loan).toBe(LENT.weapon);
    // The ride is begun and its banner shown: nothing is revealed yet (E3: "leaving before the card ever shows does not discover it").
    core.step();
    expect(saves.account().revealed).toEqual([]);
    stepTo(core, 'level_up');
    expect(loanShown(core)).toBe(true);
    expect(saves.account().revealed).toEqual([LENT.weapon]);
    expect(saves.account().fresh).toContain(LENT.weapon);
    // Revealed is not bought.
    expect(saves.account().unlocks.weapons).not.toContain(LENT.weapon);
    // Regardless of the next action: the hand stays open for more steps and the flag is written once.
    core.step();
    core.step();
    expect(saves.account().revealed).toEqual([LENT.weapon]);
    expect(saves.account().fresh.filter((id) => id === LENT.weapon)).toEqual([LENT.weapon]);
  });

  it('a later ride of the lending level shows the loan again and awards the reveal no second time; the NEW badge once seen is not laid again', async () => {
    const { saves, core } = await page((draft) => { draft.revealed.push(String(LENT.weapon)); });
    rideNext(core);
    stepTo(core, 'level_up');
    expect(loanShown(core)).toBe(true);
    expect(saves.account().revealed).toEqual([LENT.weapon]);
    expect(saves.account().fresh).not.toContain(LENT.weapon);
  });

  it('a page with no save keeps the reveal in memory: the Store reads the weapon as revealed and NEW after the hand showed it, and not before', () => {
    const account: Kept = { ...emptyKept(), clears: { [LAND]: LANDS_KEPT[0]!.levels.map((l) => l.level).filter((n) => n < LENT_LEVEL) } };
    // The Store is read by its own road from the Title of a returning profile (the screens' one way to the account in memory).
    const read = (core: Core): StoreView => {
      core.openScreen('title', 'returning_main');
      for (const id of ['menu.title.main_menu', 'menu.main.store']) press(core, id);
      expect(core.screen().id).toBe('store');
      return core.view() as StoreView;
    };
    const untouched = makeCore('wide', undefined, undefined, account);
    expect(read(untouched).revealed).toEqual([]);
    const core = makeCore('wide', undefined, undefined, account);
    rideNext(core);
    stepTo(core, 'level_up');
    expect(loanShown(core)).toBe(true);
    const store = read(core);
    expect(store.revealed).toEqual([LENT.weapon]);
    expect(store.fresh).toContain(LENT.weapon);
  });

  it('the loan\'s card reads Found where a new item reads New, on the first reveal and on a later ride alike (E2: "with FOUND"; E3: "use FOUND to mark the trial")', async () => {
    const NEW = 'run.card.badge_new';
    for (const before of [false, true]) {
      const { core } = await page((draft) => { if (before) draft.revealed.push(String(LENT.weapon)); });
      rideNext(core);
      stepTo(core, 'level_up');
      const hand = core.state()!.run.overlay!;
      if (hand.kind !== 'hand') throw new Error('no hand is open');
      const page_ = composed(core);
      hand.cards.forEach((card, i) => {
        const tags = page_.controls.find((c) => c.id === `card:${i}`)!.over.filter((item) => item.kind === 'text').map((item) => (item.kind === 'text' ? item.text : ''));
        const loan = card.item === LENT.weapon;
        expect(tags.includes(words(FOUND)), `card ${i} (${String(card.item)}), revealed before: ${before}: Found`).toBe(loan);
        // Found stands in the place of New: a card new to the build that is no loan keeps New.
        expect(tags.includes(words(NEW)), `card ${i} (${String(card.item)}): New`).toBe(card.isNew && !loan && card.item !== null);
      });
      expect(hand.cards.some((card) => card.item === LENT.weapon)).toBe(true);
    }
  });

  it('the results of the first revealing run list the weapon and its price (E3: "The first revealing run\'s results list `Weapon revealed: {weapon}`")', async () => {
    const { core } = await page();
    rideNext(core);
    stepTo(core, 'level_up');
    endAfterHand(core);
    expect(core.screen()).toEqual({ id: 'defeat', moment: 'defeat_weapon_revealed' });
    expect(says(core, REVEALED_LINE), REVEALED_LINE).toBe(true);
    expect(says(core, PRICE_LINE), PRICE_LINE).toBe(true);
  });

  it('the results of a later ride of the lending level list no reveal (E3: "do not award the reveal again")', async () => {
    const { core } = await page((draft) => { draft.revealed.push(String(LENT.weapon)); });
    rideNext(core);
    stepTo(core, 'level_up');
    endAfterHand(core);
    expect(core.screen()).toEqual({ id: 'defeat', moment: 'defeat_standard' });
    expect(says(core, REVEALED_LINE)).toBe(false);
  });

  it('reopens the first discovery with its price and Armoury entry, not another reveal on a later ride', async () => {
    const disk = new Map<string, string>();
    const { core, saves } = await page(draft => { draft.doors.push('codex'); }, disk);
    const reopen = async (previous: Saves) => {
      await previous.retry();
      const fresh = createSaves({ door: memoryDoor(disk) });
      await fresh.open();
      return { saves: fresh, core: createCore({ window: windowOf('wide'), seed: SEED, saves: fresh, resultLeftOpen: true }) };
    };
    rideNext(core);
    stepTo(core, 'level_up');
    expect(loanShown(core)).toBe(true);
    endAfterHand(core);
    expect(says(core, REVEALED_LINE)).toBe(true);
    const { core: result, saves: restored } = await reopen(saves);
    expect(says(result, REVEALED_LINE)).toBe(true);
    expect(says(result, PRICE_LINE)).toBe(true);
    press(result, 'run.result.main_menu');
    press(result, 'menu.main.codex');
    if (result.screen().id !== 'codex_armoury') press(result, 'menu.codex.tab_armoury');
    const weapon = nameOf(String(LENT.weapon));
    press(result, controlOf('tile ' + weapon));
    expect(result.view()).toMatchObject({ chosen: LENT.weapon, revealed: [LENT.weapon] });
    const detail = composed(result).items.flatMap(i => i.kind === 'text' ? [i.text] : []).join(' ');
    expect(detail.toLowerCase()).toContain(weapon.toLowerCase());

    rideNext(result);
    stepTo(result, 'level_up');
    expect(loanShown(result)).toBe(true);
    endAfterHand(result);
    const { core: again } = await reopen(restored);
    expect(again.screen().moment).toBe('defeat_standard');
    expect(says(again, REVEALED_LINE)).toBe(false);
  });

  it('keeps only the first discovery across the open-hand checkpoint, direct Resume and reopened Defeat', async () => {
    const disk = new Map<string, string>();
    let { core, saves } = await page(() => {}, disk);
    const restart = async () => {
      await saves.retry();
      saves = createSaves({ door: memoryDoor(disk) });
      await saves.open();
      core = createCore({ window: windowOf('wide'), seed: SEED, saves, resultLeftOpen: true });
    };
    for (const first of [true, false]) {
      rideNext(core);
      stepTo(core, 'level_up');
      expect(loanShown(core)).toBe(true);
      await restart();
      press(core, 'menu.title.resume');
      expect(loanShown(core)).toBe(true);
      endAfterHand(core);
      expect(says(core, REVEALED_LINE)).toBe(first);
      expect(says(core, PRICE_LINE)).toBe(first);
      await restart();
      expect(core.screen().id).toBe('defeat');
      expect(says(core, REVEALED_LINE)).toBe(first);
      expect(says(core, PRICE_LINE)).toBe(first);
      expect(saves.account().revealed).toEqual([LENT.weapon]);
      if (first) press(core, 'run.result.main_menu');
    }
  });

  it('a ride that lends nothing reveals nothing at its first hand', async () => {
    const { saves, core } = await page();
    expect(core.act('menu.title.ride')).toBe('screen');
    expect(core.state()!.meta.start.loan).toBeNull();
    stepTo(core, 'level_up');
    expect(saves.account().revealed).toEqual([]);
    expect(saves.account().fresh).toEqual([]);
  });
});
