// THE DOOR OF THE HAND'S FOUR TOOLS (the lead's row of Dec 6, 2026, 1:47 PM MT: "ONE READ-ONLY DOOR
// toolTold(state, hand) beside cardTold in src/sim/cards/told.ts ...: for each of reroll, hold, banish, skip it
// gives one of ready, used, noItem, fixed, held, the reasons tried in THAT order (a tool with no charge says used
// first); the four refusals then READ it, so the rule is written once; no word of the state, no event, no hashed
// key, no stored ride and no line of the contract moves ... One test more: at the settings of the plan
// (starting_holds 1, BALANCE.md l.1048) no hand ever tells held, because used is told first").
//
// The rules it tells are exact-rules, section C: C1 (a hand of fallbacks alone takes no Skip, and no tool), C2
// (a Reroll that would change no place is dim and spends nothing), C3 (one reserve going out at most), C4
// (Banish). The screen's dim lines are the plan's (game-plan/GAME-PLAN-text.md, run.card.tool_dim_reroll,
// _used, _hold, _banish, _skip): the door gives the reason, the binder the words.
//
// The hands are the cards' own, opened on a rig (helpers.ts: the cards real, the modules they call recorders),
// and every press goes through the cards' own overlayInput. No number of the game is typed: the charges are
// the settings a Ride is given, the hands of the worked examples J2 and J3 are laid as hand.test.ts lays them,
// and the counts of a walk are the test's own and said so where they stand.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { hashState } from '../../../src/sim/contract/index';
import type { HandOverlay, State } from '../../../src/sim/contract/index';
import { poolOf } from '../../../src/sim/cards/hand';
import { toolTold } from '../../../src/sim/cards/told';
import type { ToolTold } from '../../../src/sim/cards/told';
import { answer, arm, cap, carry, fullBuild, handOf, openQueued, resume, rig } from './helpers';
import type { Rig } from './helpers';
import { plainRule } from './tool-rules';
import { CARRIED_FILE_MS } from './helpers';

/** Every test of this file reads the plan's carried tables through the rig: its time limit is that kind's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

/** No charge, no press, the first place: a count of none, not a number of the game. */
const NONE = 0;
/** One charge more, one rank under, one step: a count of one, not a number of the game. */
const ONE = 1;
const HAND = settingNumber('hand_size');
const EARLY = settingNumber('early_new_weapon_hands');
/** The tools that spend a charge, by the name of their charge in the state. */
const CHARGED = ['reroll', 'hold', 'banish'] as const;
const TOOLS = [...CHARGED, 'skip'] as const;
type Tool = (typeof TOOLS)[number];

const ALL_READY: ToolTold = { reroll: 'ready', hold: 'ready', banish: 'ready', skip: 'ready' };
const told = (r: Rig): ToolTold => toolTold(r.state, handOf(r.state));
const noCharge = (state: State): void => { for (const tool of CHARGED) state.charges[tool] = NONE; };

/** A hand of a Ride with a starter under its cap: three items, every tool with its charge. */
function start(seed?: number): Rig {
  const r = rig(seed === undefined ? {} : { seed });
  carry(r.state, r.state.meta.start.loadout.starter, cap() - ONE);
  return r;
}
/** The hand of the worked example J2 (hand.test.ts): both rows full at the cap, so Heal and Gold alone. */
function fallbacksAlone(): Rig {
  const r = rig();
  fullBuild(r.state, poolOf(r.state));
  openQueued(r);
  return r;
}
/** The hand of the worked example J3 (hand.test.ts): two legal items and Heal, and no item outside it. */
function nothingOutside(): Rig {
  const r = rig();
  fullBuild(r.state, poolOf(r.state));
  r.state.build.relics[NONE]!.rank = cap() - ONE;
  r.state.build.weapons[NONE]!.rank = cap() - ONE;
  r.state.xp.handsShown = EARLY;
  openQueued(r);
  return r;
}
/** The first place of the hand that holds an item, or the first place where none does. */
const itemPlace = (hand: HandOverlay): number => Math.max(NONE, hand.cards.findIndex((card) => card.item !== null));

/** A tool pressed on a copy of the ride (Close and Resume's own copy): true when the press left the copy other than it was. */
function acts(r: Rig, tool: Tool): boolean {
  const copy = resume(r);
  // The guard is let run out first (helpers.ts, arm), so that what differs after is the press's own.
  arm(copy.state);
  const before = JSON.stringify(copy.state);
  answer(copy, tool === 'reroll' || tool === 'skip' ? { type: tool } : { type: tool, position: itemPlace(handOf(copy.state)) });
  return JSON.stringify(copy.state) !== before;
}

/** A tool pressed at a place, on a copy of the ride as `acts` makes it: true when the press left the copy other than it was. */
function actsAt(r: Rig, tool: Tool, position: number): boolean {
  const copy = resume(r);
  arm(copy.state);
  const before = JSON.stringify(copy.state);
  answer(copy, tool === 'reroll' || tool === 'skip' ? { type: tool } : { type: tool, position });
  return JSON.stringify(copy.state) !== before;
}

describe('toolTold: what each tool of the standing hand tells (exact-rules, section C)', () => {
  it('a hand of items with every charge tells all four ready', () => {
    const r = start();
    openQueued(r);
    for (const tool of CHARGED) expect(r.state.charges[tool], `the Ride is given a charge of ${tool}`).toBeGreaterThan(NONE);
    expect(told(r)).toEqual(ALL_READY);
  });

  it('used: a tool with no charge left says so, and no other tool with it; Skip has no charge and is never used', () => {
    for (const tool of CHARGED) {
      const r = start();
      openQueued(r);
      r.state.charges[tool] = NONE;
      expect(told(r), tool).toEqual({ ...ALL_READY, [tool]: 'used' });
    }
    const r = start();
    openQueued(r);
    noCharge(r.state);
    expect(told(r)).toEqual({ reroll: 'used', hold: 'used', banish: 'used', skip: 'ready' });
  });

  it('noItem: a hand of fallbacks alone (J2) gives no tool an item; a tool with no charge says used first', () => {
    const r = fallbacksAlone();
    expect(handOf(r.state).cards.every((card) => card.item === null)).toBe(true);
    for (const tool of CHARGED) expect(r.state.charges[tool]).toBeGreaterThan(NONE);
    expect(told(r)).toEqual({ reroll: 'noItem', hold: 'noItem', banish: 'noItem', skip: 'noItem' });
    noCharge(r.state);
    expect(told(r)).toEqual({ reroll: 'used', hold: 'used', banish: 'used', skip: 'noItem' });
  });

  it('fixed: a Reroll that would change no place (J3) says so, with its charge kept; the other three stand ready', () => {
    const r = nothingOutside();
    expect(handOf(r.state).cards.some((card) => card.item !== null)).toBe(true);
    expect(r.state.charges.reroll).toBeGreaterThan(NONE);
    expect(told(r)).toEqual({ ...ALL_READY, reroll: 'fixed' });
    r.state.charges.reroll = NONE;
    expect(told(r).reroll).toBe('used');
  });

  it('held: with a charge left and a reserve going out, Hold says held; with no charge left it says used first', () => {
    const r = start();
    // A second charge is the test's own: the plan gives one (starting_holds), so this is the day a Ride is given more.
    r.state.charges.hold = settingNumber('starting_holds') + ONE;
    openQueued(r);
    answer(r, { type: 'hold', position: itemPlace(handOf(r.state)) });
    expect(r.state.xp.held).not.toBeNull();
    expect(r.state.charges.hold).toBeGreaterThan(NONE);
    expect(told(r)).toEqual({ ...ALL_READY, hold: 'held' });
    r.state.charges.hold = NONE;
    expect(told(r).hold).toBe('used');
  });

  it('is read-only: the state\'s hash, its every word and its events stand as they were', () => {
    for (const r of [start(), fallbacksAlone(), nothingOutside()]) {
      if (r.state.run.overlay === null) openQueued(r);
      r.ctx.events.length = NONE;
      const hash = hashState(r.state);
      const words = JSON.stringify(r.state);
      told(r);
      expect(hashState(r.state)).toBe(hash);
      expect(JSON.stringify(r.state)).toBe(words);
      expect(r.ctx.events).toEqual([]);
    }
  });
});

describe('toolTold over walks of hands at the plan\'s settings', () => {
  /** How many seeds a walk takes and how many hands each plays: sizes of the test, no numbers of the game. */
  const SEEDS = Array.from({ length: HAND * HAND * HAND }, (_, i) => i + ONE);
  const HANDS = EARLY + HAND + HAND;
  /** The presses a hand of a walk tries before it ends, turned by the hand's number so every order comes up. */
  const PRESSES: readonly Tool[] = ['hold', 'reroll', 'banish', 'hold', 'reroll', 'banish'];

  /** One walk: each hand presses its tools in turn, `seen` is called before every press and at the hand's end, then the hand is picked or skipped. */
  function walk(seed: number, seen: (r: Rig, pressed: Tool | null) => void): void {
    const r = start(seed);
    for (let n = NONE; n < HANDS; n++) {
      openQueued(r);
      const turn = seed + n;
      for (let i = NONE; i < PRESSES.length; i++) {
        const tool = PRESSES[(turn + i) % PRESSES.length]!;
        seen(r, tool);
        const hand = handOf(r.state);
        answer(r, tool === 'reroll' ? { type: tool } : { type: tool, position: (turn + i) % hand.cards.length });
        if (tool === 'banish') answer(r, { type: 'confirm' });
      }
      seen(r, 'skip');
      if (turn % HAND === NONE) answer(r, { type: 'skip' });
      if (r.state.run.overlay !== null) {
        seen(r, null);
        answer(r, { type: 'pick', position: turn % handOf(r.state).cards.length });
      }
      expect(r.state.run.overlay, 'the hand is answered').toBeNull();
    }
  }

  it('no hand ever tells held: one charge of Hold (starting_holds) is spent by the reserve it makes, so used is told first', () => {
    let reserves = NONE;
    let readings = NONE;
    for (const seed of SEEDS) {
      walk(seed, (r) => {
        const word = told(r).hold;
        readings += ONE;
        expect(word, `seed ${seed}, hand ${handOf(r.state).handNo}`).not.toBe('held');
        if (r.state.xp.held === null) return;
        reserves += ONE;
        expect(r.state.charges.hold, 'a reserve going out has spent the one charge').toBe(NONE);
        expect(word).toBe('used');
      });
    }
    // The walks did make reserves, and read the door while they stood: the case is not empty.
    expect(reserves).toBeGreaterThan(NONE);
    expect(readings).toBeGreaterThan(reserves);
  });

  it('the refusals read the door: a tool told ready acts when pressed on an item, and a tool told anything else leaves the state as it was', () => {
    const met = new Set<string>();
    for (const seed of SEEDS.slice(NONE, HAND + HAND)) {
      walk(seed, (r, pressed) => {
        if (pressed === null) return;
        const word = told(r)[pressed];
        met.add(`${pressed} ${word}`);
        expect(acts(r, pressed), `seed ${seed}, hand ${handOf(r.state).handNo}: ${pressed} told ${word}`).toBe(word === 'ready');
      });
    }
    // Both answers were met for each tool with a charge, and Skip was met ready.
    for (const tool of CHARGED) {
      expect([...met].some((m) => m === `${tool} ready`), `${tool} ready`).toBe(true);
      expect([...met].some((m) => m.startsWith(`${tool} `) && m !== `${tool} ready`), `${tool} refused`).toBe(true);
    }
    expect(met.has('skip ready')).toBe(true);
  });

  /**
   * THE PROBE, KEPT (the lead's word of Dec 6, 2026, on the hand-in of the door: "Your probe of point 5 becomes
   * a kept test when you next touch told.ts"). The probe walked these hands before and after the four refusals
   * were turned to read the door and found the same presses taken and the same refused. Kept, it is the same
   * walk held to the plain rules of section C (tool-rules.ts: no word of the door), at EVERY place of the hand
   * and one place past its end, so the line of the pressed card is held too.
   * PICK (the lead's word names "the digests held" and no form of the kept test): no digest is pinned, because
   * a digest of a walk moves with every data rev that moves a hand and would say nothing of which rule moved;
   * undone by pinning one beside the counts below.
   */
  it('the probe, kept: every tool pressed at every place of every hand of the walks acts exactly when the plain rule of section C says so', () => {
    const met = new Set<string>();
    let presses = NONE;
    /** Every tool at every place of the standing hand, and one place past its end. */
    const everyPlace = (r: Rig, where: string): void => {
      const hand = handOf(r.state);
      for (const tool of TOOLS) {
        const places = tool === 'reroll' || tool === 'skip' ? [NONE] : Array.from({ length: hand.cards.length + ONE }, (_, i) => i);
        for (const position of places) {
          const rule = plainRule(r.state, hand, tool, position);
          const fallback = hand.cards[position] !== undefined && hand.cards[position]!.item === null;
          presses += ONE;
          met.add(`${tool} ${rule}`);
          if (fallback && tool !== 'reroll' && tool !== 'skip' && r.state.charges[tool] > NONE) met.add(`${tool} on a fallback, its charge left`);
          expect(actsAt(r, tool, position), `${where}, hand ${hand.handNo}: ${tool} at place ${position}`).toBe(rule);
        }
      }
    };
    for (const seed of SEEDS) walk(seed, (r) => everyPlace(r, `seed ${seed}`));
    // The made hands of the cases above: every charge and three items, fallbacks alone (J2), two items and Heal (J3).
    const opened = start();
    openQueued(opened);
    everyPlace(opened, 'three items');
    everyPlace(fallbacksAlone(), 'J2');
    everyPlace(nothingOutside(), 'J3');
    // Every tool was met acting and refused, Skip both ways, and Hold and Banish on a fallback with their charge left: the case is not empty.
    for (const tool of CHARGED) for (const rule of [true, false]) expect(met.has(`${tool} ${rule}`), `${tool} ${rule}`).toBe(true);
    for (const rule of [true, false]) expect(met.has(`skip ${rule}`), `skip ${rule}`).toBe(true);
    for (const tool of ['hold', 'banish']) expect(met.has(`${tool} on a fallback, its charge left`), `${tool} on a fallback`).toBe(true);
    expect(presses).toBeGreaterThan(SEEDS.length * HANDS * TOOLS.length);
  });
});
