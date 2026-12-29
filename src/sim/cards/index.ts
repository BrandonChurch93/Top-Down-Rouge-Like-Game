// S7 of work/PHASE-1-MAP.md: experience and levels, the hand queue, the Level up hand and its four tools
// (game-plan/GAME-PLAN-exact-rules.md, sections A to C; game-plan/BALANCE.md, section 7).
//
// Every hand is drawn through ctx.draw('levelUp', handNo, op, ...): op 0 is the first deal, and each Reroll
// and each Banish refill takes the next op, so a hand shown again from the same state draws nothing new
// (exact-rules H3). The place a landed Hold took is written once, at the hand's opening, in
// HandOverlay.landedAt (the contract's revision 1).
import { proseNumber } from '../../data/index';
import { optionNumber } from '../contract/index';
import type { CardsModule, Ctx, DataId, HandCard, HandOverlay, InputEvent, State } from '../contract/index';
import { dealHand, isRankTarget, itemCard, legalPicks, place, refillItem, rerollItems, slotOf, withFallbacks } from './hand';
import type { Deal } from './hand';
import { PERCENT } from '../weapons/frame';
import { toolTold } from './told';
import { xpNeed } from './xp';

/** The loan of a Ride from the reveal schedule (exact-rules E1), for whoever lays the run's start: `RunStart.loan`. */
export { loanAt, REVEAL_SCHEDULE } from './pool';

/**
 * The source word of Skip's credit: the one source that is not multiplied by the Experience gain (exact-rules C5, l.41).
 * PICK (the contract's gainXp takes "amount, source" and does not say which side multiplies): every other source
 * is given raw and multiplied here by build.derived.xpMult.
 */
export const SKIP_SOURCE = 'skip';

/**
 * The least Skip pays (exact-rules C5, l.41: "rounded down in the smallest XP unit and never less than 1"; LR234):
 * the plan's own word, by the data's view of it.
 */
export const SKIP_FLOOR_XP = proseNumber('skip_credit_least_xp');

/**
 * The parts of one XP in which the run's experience is summed (OWED O2181; the lead's order of Dec 11, 2026,
 * 2:14 PM MT: "the sum made without drift, in whole small parts of an XP"). Summed as the machine's own
 * fraction, a credit of the Experience gain left a hair in the sum, and a level whose need was met exactly
 * came one gem late (found by the contract's builder).
 * PICK (the plan names no part: game-plan/GAME-PLAN-exact-rules.md l.41, C5, names "the smallest XP unit" for
 * Skip alone, and that is one whole XP by LR234, game-plan/LEAD-RULINGS.md l.321): a hundredth of a hundredth
 * of an XP. Every credit the data makes is a whole count of XP (xp_fodder to xp_elite; the needs of the
 * curve) times multipliers that are whole in hundredths, at the most two of them: the fight's payout in
 * level-ups (boss_payout_levels, last_boss_payout_levels, lord_payout_levels, runner.escape_payout_levels)
 * and the Experience gain (up_xp a rank and the percent of relic_scholars_crown, under xp_mult_cap). So each
 * is whole in these parts, and a need met exactly is met (tests/sim/cards/xp-parts.test.ts holds the data to
 * it). A credit that is not whole in them (the gems of a Runner's ring share its worth by their count) is
 * summed to the nearest part. Skip's credit is whole XP and untouched; the event tells the credit as it was.
 * To undo: the sum as it was, `xp.current += credit` and `xp.current -= cost`.
 */
export const XP_PARTS = PERCENT * PERCENT;

function hand(state: State): HandOverlay | null {
  const overlay = state.run.overlay;
  return overlay !== null && overlay.kind === 'hand' ? overlay : null;
}

/**
 * Each new hand, reroll and refill starts the guard anew (exact-rules B5). Its length is THE PLAYER'S: the
 * Settings' row Card input delay (game-plan/GAME-PLAN-settings.md l.58), read through the contract's one
 * reader, which gives the data's `card_input_delay_s` where he gave none (fault 46, row O3146: this line
 * read the data's number, so the row moved nothing).
 * PICK (game-plan/GAME-PLAN-settings.md l.18, "Every setting takes effect immediately without restarting a
 * run", names no step): the number is read as it stands when a guard opens; a guard that already stands
 * keeps the tick it was given, and the next hand, reroll or refill reads the new number.
 */
function guard(state: State, ctx: Ctx): number {
  return state.run.gateTick + ctx.ticks(optionNumber(state, ctx.data, 'cardInputDelayS'));
}

/**
 * Exact-rules C3 (l.37): a reserve that is no longer a legal pick is released and its charge comes back, and
 * the rules say so ("release and refund the charge, show why"): the event names the item let go and the Hold
 * charges the knight has with the one returned (row O3218; the lead's order cch210 of Dec 11, 2026). The
 * knight's own two ways of letting a reserve go (the pick of the very item, the Banish of it) are not this
 * door and send none.
 */
function checkHold(state: State, ctx: Ctx): void {
  const held = state.xp.held;
  if (held === null || legalPicks(state).includes(held)) return;
  state.xp.held = null;
  state.charges.hold += 1;
  const open = hand(state);
  if (open) for (const card of open.cards) if (card.item === held) card.held = false;
  ctx.emit({ type: 'holdReleased', item: held, charges: state.charges.hold });
}

function close(state: State): void {
  state.run.overlay = null;
}

// PICK (the contract's stats.levelByMinute names no writer): written here at each level-up, by the clock's minute;
// a minute with no level-up is filled with the level held before it.
function noteLevel(state: State): void {
  const list = state.stats.levelByMinute;
  const minute = state.clock.minute;
  // A minute with no level-up reads the level the rider held when it passed.
  while (list.length < minute) list.push(list.length > 0 ? list[list.length - 1]! : state.xp.level - 1);
  list[minute] = state.xp.level;
}

/**
 * A lord's victory is locked and his death plays: the contract's BossStage 'dying' (contract 3, B2: "'dying'
 * runs for lord_death_s after victory locks"; the lords' frame writes it inside the killing hit and it stands
 * to the tick the ring breaks, when the clock is held 'cleared'). Exact-rules F4 names that kill as Clear:
 * "When the last boss dies, mark Clear ... Do not queue or open any hand here"; ENEMIES-lords.md l.43: "On
 * reaching zero in the final phase, lock victory immediately". The keeper's row O3526.
 */
function lordDying(state: State): boolean {
  return state.boss !== null && state.boss.stage === 'dying';
}

/** Exact-rules F4: hands are drafted only in live play before Clear, and not from the lock of a lord's victory. */
function drafting(state: State): boolean {
  return state.run.phase === 'live' && state.clock.held !== 'cleared' && !lordDying(state);
}

/**
 * Exact-rules F4: from Clear on no hand is owed, and from the lock of a lord's victory (`lordDying`). The
 * cards own xp.handQueue, so every call of the module made
 * from Clear on drops what is still pending in it (the lead's ruling of Dec 2, 2026, 7:06 PM MT), whether or
 * not a gem is settled: a call of gainXp with nothing to add does it too.
 */
function dropPendingAfterClear(state: State): boolean {
  if (drafting(state)) return false;
  state.xp.handQueue.length = 0;
  return true;
}

function gainXp(state: State, ctx: Ctx, amount: number, source: string): void {
  const afterClear = dropPendingAfterClear(state);
  if (!(amount > 0)) return;
  // The Experience gain upgrade and Scholar's Crown apply to every source but Skip (BALANCE.md l.370; exact-rules C5).
  const credit = source === SKIP_SOURCE ? amount : amount * state.build.derived.xpMult;
  const xp = state.xp;
  // Summed in whole parts of an XP (XP_PARTS): whole numbers, so no fraction of the machine stays in the sum.
  let parts = Math.round((xp.current + credit) * XP_PARTS);
  xp.current = parts / XP_PARTS;
  ctx.emit({ type: 'xpGained', amount: credit, source });
  // Exact-rules F4: after Clear the level still advances, but no hand is queued and pending ones are discarded.
  while (parts >= xpNeed(xp.level) * XP_PARTS) {
    const cost = xpNeed(xp.level);
    parts -= cost * XP_PARTS;
    xp.current = parts / XP_PARTS;
    xp.level += 1;
    // PICK (exact-rules A4, B1: a queued hand "stores its level and the XP cost paid"): the level stored is the run level reached.
    if (!afterClear) xp.handQueue.push({ level: xp.level, cost });
    noteLevel(state);
    ctx.emit({ type: 'levelEarned', level: xp.level });
  }
}

/**
 * Contract 3 (C1; exact-rules F4): the field's beginClear calls this once, right after the phase is
 * 'settling' and before a gem is settled. The hands still owed are dropped, and nothing else is done.
 */
function atClear(state: State): void {
  state.xp.handQueue.length = 0;
}

function grant(state: State, ctx: Ctx, item: DataId): void {
  const slot = slotOf(state, item);
  if (slot) {
    if (!isRankTarget(state, slot)) throw new Error(`"${item}" can take no rank now: it is at rank_cap, not in base form, banished or closed (exact-rules A5)`);
  } else if (!legalPicks(state).includes(item)) {
    throw new Error(`"${item}" is no legal new item now: it is out of the pool, banished, closed, or its row is full (exact-rules A3)`);
  }
  const previousSlot = slot && { item, rank: slot.rank };
  place(state, item);
  ctx.modules.weapons.rebuild(state, ctx, previousSlot);
  // The knight's most follows the build at the pick, not at the world's next tick (the lead's ruling of Dec 8, 2026; BALANCE-build.md l.40).
  ctx.modules.rider.follow(state, ctx);
  checkHold(state, ctx);
}

function openHand(state: State, ctx: Ctx): void {
  if (dropPendingAfterClear(state)) return;
  const entry = state.xp.handQueue.shift();
  if (!entry) return;
  // Exact-rules B1, C3: the build, the Hold and the pool are read at opening; a reserve is validated just before.
  checkHold(state, ctx);
  const handNo = state.xp.handsShown + 1;
  state.xp.handsShown = handNo;
  const deal = ctx.draw<Deal>('levelUp', handNo, 0, (stream) => dealHand(state, stream, handNo));
  // A Hold that landed is fulfilled: the charge stays spent and it is not held on for another hand.
  if (deal.arrived !== null) state.xp.held = null;
  const cards = withFallbacks(deal.items.map((item, i) => itemCard(state, item, item === deal.arrived, deal.guaranteed[i] === true)));
  // Exact-rules C3: the visible place the held item took, null when no Hold landed here; a Reroll or a Banish
  // refill does not move it.
  const landedAt = deal.arrived === null ? null : cards.findIndex((card) => card.item === deal.arrived);
  state.run.overlay = { kind: 'hand', handNo, level: entry.level, cost: entry.cost, cards, inputFrom: guard(state, ctx), banishAsk: null, op: 1, landedAt };
  if (state.stats.firstCardTick < 0) state.stats.firstCardTick = state.clock.tick;
  ctx.emit({ type: 'handOpened', handNo, cards: structuredClone(cards) });
}

function pick(state: State, ctx: Ctx, open: HandOverlay, position: number): void {
  const card = open.cards[position];
  if (!card) return;
  close(state);
  if (card.item !== null) {
    // Exact-rules C3: picking the very item reserved in this hand releases the reserve and refunds its charge.
    if (state.xp.held === card.item) {
      state.xp.held = null;
      state.charges.hold += 1;
    }
    grant(state, ctx, card.item);
    state.stats.cards += 1;
  } else if (card.kind === 'heal') {
    // Exact-rules B3: full_build_heal of the current maximum health; the rider module caps it at the maximum.
    ctx.modules.rider.heal(state, ctx, ctx.data.number('full_build_heal') * state.rider.maxHp, 'full_build_heal');
  } else {
    // The field credits it as collected gold, with the land's factor and the Gold gain (exact-rules B3, G3).
    ctx.modules.field.addGold(state, ctx, ctx.data.number('full_build_gold'), 'full_build_gold');
  }
  ctx.emit({ type: 'handPicked', handNo: open.handNo, position, card: structuredClone(card) });
  ctx.checkpoint('afterPick');
}

function skip(state: State, ctx: Ctx, open: HandOverlay): void {
  // Exact-rules C1: a fallback-only hand takes no Skip; it asks for a fallback pick (the rule is told.ts's, toolTold).
  if (toolTold(state, open).skip !== 'ready') return;
  // Exact-rules C5, LR234: the hand's own paid cost times skip_xp_share, rounded down, never under 1.
  const credit = Math.max(SKIP_FLOOR_XP, Math.floor(open.cost * ctx.data.number('skip_xp_share')));
  close(state);
  ctx.emit({ type: 'handSkipped', handNo: open.handNo, xp: credit });
  gainXp(state, ctx, credit, SKIP_SOURCE);
  ctx.checkpoint('afterPick');
}

function reroll(state: State, ctx: Ctx, open: HandOverlay): void {
  // Exact-rules C2: a charge left and a place a Reroll would change (the rule is told.ts's, toolTold).
  if (toolTold(state, open).reroll !== 'ready') return;
  const items = ctx.draw<(DataId | null)[]>('levelUp', open.handNo, open.op, (stream) => rerollItems(state, stream, open.cards, open.handNo));
  open.op += 1;
  state.charges.reroll -= 1;
  open.cards = open.cards.map((card, i) => (items[i] === card.item || items[i] == null ? card : itemCard(state, items[i]!, false, card.guaranteed)));
  open.inputFrom = guard(state, ctx);
  ctx.emit({ type: 'toolUsed', tool: 'reroll', handNo: open.handNo, position: null });
  ctx.checkpoint('afterTool');
}

function hold(state: State, ctx: Ctx, open: HandOverlay, position: number): void {
  const card = open.cards[position];
  // Exact-rules C3: one displayed legal item, never a fallback; at most one reserve going out. The pressed
  // place is read here; the charge and the reserve are told.ts's, toolTold.
  if (!card || card.item === null || toolTold(state, open).hold !== 'ready') return;
  state.charges.hold -= 1;
  state.xp.held = card.item;
  card.held = true;
  ctx.emit({ type: 'toolUsed', tool: 'hold', handNo: open.handNo, position });
  ctx.checkpoint('afterTool');
}

function banish(state: State, ctx: Ctx, open: HandOverlay, position: number): void {
  const card = open.cards[position];
  // The confirm of an ask: the ask stood on a tool told ready and no input between the two changes a charge,
  // so the door answers here as it did there; it is read again so that the rule stands in one place.
  if (!card || card.item === null || toolTold(state, open).banish !== 'ready') return;
  const item = card.item;
  state.charges.banish -= 1;
  state.build.banished.push(item);
  // Exact-rules C4: a reserve made for a future hand is released and refunded; a Hold already delivered into this hand is not.
  if (state.xp.held === item) {
    state.xp.held = null;
    state.charges.hold += 1;
  }
  const refill = ctx.draw<{ item: DataId | null; guaranteed: boolean }>('levelUp', open.handNo, open.op, (stream) => refillItem(state, stream, open.cards, card.guaranteed, open.handNo));
  open.op += 1;
  const next: HandCard[] = open.cards.slice();
  if (refill.item !== null) next[position] = itemCard(state, refill.item, false, refill.guaranteed);
  else next.splice(position, 1);
  // With no legal item left the tail is built again with the distinct fallbacks, Heal then Gold.
  open.cards = withFallbacks(next);
  open.banishAsk = null;
  open.inputFrom = guard(state, ctx);
  ctx.emit({ type: 'toolUsed', tool: 'banish', handNo: open.handNo, position });
  ctx.checkpoint('afterTool');
}

function overlayInput(state: State, ctx: Ctx, input: InputEvent): void {
  const open = hand(state);
  if (!open) return;
  // Cancel returns to the same hand (exact-rules C6); it commits nothing, so the guard does not hold it.
  if (input.type === 'cancel') {
    open.banishAsk = null;
    return;
  }
  // Exact-rules B5: nothing commits before the guard has run out.
  if (state.run.gateTick < open.inputFrom) return;
  if (open.banishAsk !== null) {
    // Exact-rules C4, C6: while the confirm stands, only its own two buttons act.
    if (input.type === 'confirm') banish(state, ctx, open, open.banishAsk);
    return;
  }
  switch (input.type) {
    case 'pick':
      pick(state, ctx, open, input.position);
      return;
    case 'skip':
      skip(state, ctx, open);
      return;
    case 'reroll':
      reroll(state, ctx, open);
      return;
    case 'hold':
      hold(state, ctx, open, input.position);
      return;
    case 'banish': {
      // Exact-rules C4: one displayed legal item, never a fallback; it asks for a confirm first.
      const card = open.cards[input.position];
      if (card && card.item !== null && toolTold(state, open).banish === 'ready') open.banishAsk = input.position;
      return;
    }
    default:
      return;
  }
}

export const cards: CardsModule = {
  init() {},
  openHand,
  overlayInput,
  gainXp,
  xpForNextLevel: (state) => xpNeed(state.xp.level),
  legalRanks(state) {
    return [...state.build.weapons, ...state.build.relics].filter((slot) => isRankTarget(state, slot)).map((slot) => slot.item);
  },
  grant,
  atClear,
};
