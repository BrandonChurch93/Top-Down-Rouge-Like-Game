// NO STEER STANDS THAT NO DEVICE HOLDS: THE REST THE PAGE OWES THE CORE.
// game-plan/GAME-PLAN-exact-rules.md l.195, I6: "always clear stale input". l.193, I5: "Consume that action,
// flush steering and require neutral then a fresh movement when live; no accidental card choice, chest
// Collect, or movement."
//
// WHY. The page tells the core a device's steer only while that device is the one used last (a key's steer
// while the keys are, the stick's while the pointer is, the controller's while it is: src/app/game.ts). A Move
// key held, the mouse pressed, the key lifted: the lift was told to no one, and the steer told before it stood:
// the knight rode on with no key held (MEASURED on the built page, Dec 11, 2026; tests/app/
// old-steer-page-check.mjs). And after Controller lost is put away the core takes no steer until one at rest
// was told (`Core.steerWaits`; row O3221): a device at rest that is not the last one tells nothing, so a fresh
// press after a clearing by a device that steers nothing would be taken for a held one.
//
// THE RULE, asked once a picture after every device has told its own: where every steering device of the page
// is at rest, and either a steer one of them told still stands or the core waits for a rest, the page tells
// the core a rest. A steer no device of the page told (a driver's own, by the core's door) is left to stand.
// This file holds no number of the game and reads no device: the page says what is held.

/** A steer on the grid of the contract. */
export interface Steer { x: number; y: number }

/**
 * WHAT THE STICKS TELL WHILE THE CARDS OF A TAKEN HAND FALL (row O4496; the lead's cm1041 and cm1066 of Dec 18,
 * 2026). The step that closes a hand carries the pick AND steps the world once. The page told nothing new off
 * the ride, so that step, and the Greatsword's cut whose wind-up begins on it, went by the lean and the side
 * of before the hand: a thumb lifted under the cards still aimed its cut (MEASURED by the lead on the page).
 * The hand's moment keeps what the sticks tell during its choice and sends it on the closing step behind the
 * pick (src/app/hand-moment/index.ts), so the page has only to TELL there:
 *  - 'field': the ride goes: every device tells what it holds, as it did.
 *  - 'choice': a card of the open hand is taken and its moment plays, not stopped: every device tells what it
 *    holds, and the page learns nothing by it (src/app/game.ts `tellFace`).
 *  - 'stopped': that choice under a stop (Pause, Controller lost or the window's freeze: the very three of
 *    src/app/hand-moment/seen.ts `seenOf`) while the hand's own screen still shows: NOTHING FRESH is told; a
 *    device that holds what was told last tells nothing, any other is told at rest (a steer) or taken away
 *    (a side), now, so that nothing let go under the stop moves the world when the choice closes.
 *  - 'none': every other ground: a rest for the steer and no side, as it was.
 * `ground`: the page's (src/app/inputs/keyboard.ts `KeyGround`); `moment`: the name of the hand's moment as
 * the core says it after its last step, null with none (a driven page plays none: nothing changes there).
 */
export type Telling = 'field' | 'choice' | 'stopped' | 'none';
export function tellingOn(ground: 'listen' | 'ride' | 'hand' | 'page', moment: string | null, stopped: boolean): Telling {
  if (ground === 'ride') return 'field';
  if (ground !== 'hand' || moment !== 'choice') return 'none';
  return stopped ? 'stopped' : 'choice';
}

/**
 * THE SIDE GOES WITH AN ACCEPTED COLLECT (row O4504; kit/addenda/065: the weapons go by the last direction
 * told).
 *
 * WHY. The step that hands the rules an accepted Collect of a chest closes the chest and, where nothing else
 * waits to open, steps the world in that very call. The telling at the head before it was made under the
 * chest (`tellingOn`: 'none', no side), so that step of the world went by the side told before the chest: an
 * aim let go, turned or silenced under the chest reached the rules one step late, and a cut or a warning due
 * on that step took the old side.
 *
 * THE RULE, for the side alone: where the picture's telling is 'none', the ground is a hand's, no stop stands
 * (Pause, Controller lost, the window's freeze) and the core holds a Collect it took and has not yet handed
 * the rules (`closeOwed`: src/app/core.ts `Core.closeOwed`), the side is told as on the field. Every other
 * telling stands as it is. The steer is not asked here: it is told behind that step, as it was
 * (`FirstLiveStep`). What takes a press, and what a device may tell, is not this word's: it reads no device
 * and holds no number of the game.
 */
export function sideTellingOn(telling: Telling, ground: 'listen' | 'ride' | 'hand' | 'page', stopped: boolean, closeOwed: boolean): Telling {
  return telling === 'none' && ground === 'hand' && !stopped && closeOwed ? 'field' : telling;
}

/**
 * THE SIDE GOES WITH A RISE TAKEN (row O4505; kit/addenda/065: the weapons go by the last direction told).
 *
 * WHY. The step that hands the rules a Rise of the FALLEN prompt closes the prompt and steps the world in that
 * very call. The telling at the head before it was made under the prompt (`tellingOn`: 'none', no side), so
 * that step, and each further step of its picture, went by the side told before the fall.
 *
 * THE RULE, for the side alone: where the picture's telling is 'none', the ground is a page's (the prompt is
 * no hand's), no stop stands (Pause, Controller lost, the window's freeze) and the core holds a Rise it took
 * that is the first to go with the next step (`riseOwed`: src/app/core.ts `Core.riseOwed`), the side is told
 * as on the field. Every other telling stands as it is, the one of an accepted Collect too (`sideTellingOn`).
 * A Fall is told no side. The steer is not asked here. It reads no device and holds no number of the game.
 */
export function sideTellingAtRise(telling: Telling, ground: 'listen' | 'ride' | 'hand' | 'page', stopped: boolean, riseOwed: boolean): Telling {
  return telling === 'none' && ground === 'page' && !stopped && riseOwed ? 'field' : telling;
}

/** The side and the bearing the page told the core last (the input `face`): what a stopped choice holds a side to. */
export class FaceSaid {
  private side: 1 | -1 | undefined = undefined;
  private way: Steer | undefined = undefined;

  told(side: 1 | -1 | undefined, way: Steer | undefined): void {
    this.side = side;
    this.way = side === undefined || way === undefined ? undefined : { x: way.x, y: way.y };
  }

  /** True where this side and bearing are the ones told last (no side: no bearing counts). */
  same(side: 1 | -1 | undefined, way: Steer | undefined): boolean {
    if (side !== this.side) return false;
    if (side === undefined) return true;
    return way?.x === this.way?.x && way?.y === this.way?.y;
  }
}

/** What the page's steering devices hold at one picture. */
export interface Held {
  /** The Move keys down, as the keys' reader sums them (src/app/inputs/keyboard.ts `KeySteer.steer`). */
  keys: Steer;
  /** A thumb is on the touch stick. */
  thumb: boolean;
  /** The lean of the controller's stick or D-pad as last read; null: no controller is there. */
  lean: Steer | null;
  /** The mouse steers the knight somewhere at this picture (Mouse control: Steer). */
  mouse: boolean;
}

const still = (steer: Steer | null): boolean => steer === null || (steer.x === 0 && steer.y === 0);

/** True where no steering device of the page is held. */
export function atRest(held: Held): boolean {
  return still(held.keys) && !held.thumb && still(held.lean) && !held.mouse;
}

/** The page's memory of the steer its devices told last, and the rest it owes for it. */
export class SteerRest {
  /** A steer one of the page's devices told stands in the core. */
  private stands = false;

  /** The steer a device of the page told last: what `on` holds a device to under a stopped choice. */
  private last: Steer = { x: 0, y: 0 };

  /** A device of the page told the core this steer. */
  told(x: number, y: number): void {
    this.stands = x !== 0 || y !== 0;
    this.last = { x, y };
  }

  /**
   * What a device that holds `steer` tells at this picture, by `tellingOn` below; null: it tells nothing.
   * On the field and in the hand's choice: what it holds. Under a stopped choice: nothing while it holds what
   * the page told last (a key held through the stop is one steer, told once), else a rest: what was let go
   * or leaned anew under the stop is told at rest now, and anew where the choice goes on. Elsewhere a rest,
   * as it was (src/app/inputs/keyboard.ts `steerOn`).
   */
  on(telling: Telling, steer: Steer): Steer | null {
    if (telling === 'field' || telling === 'choice') return steer;
    if (telling === 'stopped' && steer.x === this.last.x && steer.y === this.last.y) return null;
    return { x: 0, y: 0 };
  }

  /**
   * After every device has told its own at one picture: true where the page owes the core a rest, which the
   * page then tells. `waits`: the core takes no steer until a rest is told (`Core.steerWaits`).
   */
  owed(held: Held, waits: boolean): boolean {
    if (!atRest(held) || !(this.stands || waits)) return false;
    this.stands = false;
    return true;
  }
}

/**
 * THE KEYS THAT ARE DOWN STEER, WHATEVER DEVICE WAS USED LAST (the lead's ruling kp105 (2), Dec 12, 2026, row
 * O3400: "when the last step of a hand or a chest closes and live play starts again, every move key ... that
 * is down steers from the first live step, held through or pressed inside the hand").
 *
 * WHY. The keys tell their steer only while they are the device used last (src/app/game.ts `steerFromKeys`).
 * A Move key held through a hand whose card a click, a tap or a controller's button took was told to no one
 * when the ride came back: the knight stood with the key down (MEASURED, tests/app/
 * held-key-steers-after-a-hand.test.ts).
 *
 * THE RULE, asked once a picture after every device has told its own: true where a Move key is down and no
 * other steering device of the page holds anything; the page then tells the keys' steer.
 * I5 STANDS (exact-rules l.193; row O3221): keys that were down while the core waited for a rest (Controller
 * lost was put away) are not told here until they were at rest once, whichever device ended that wait.
 */
export class HeldKeys {
  /** The keys were down while the core waited for a rest, and have not been at rest since. */
  private through = false;

  /** `waits`: the core takes no steer until a rest is told (`Core.steerWaits`), at this picture. */
  steer(held: Held, waits: boolean): boolean {
    if (still(held.keys)) { this.through = false; return false; }
    if (waits) this.through = true;
    return !this.through && !held.thumb && still(held.lean) && !held.mouse;
  }
}

/**
 * THE TELLING OWED WHERE A STEP OF A PICTURE TURNS A HAND INTO THE RIDE (row O4495; row O3400: what is held
 * down steers from the first live step behind a hand or a chest).
 *
 * WHY. The page tells the core what its devices hold once a picture, before the picture's steps (src/app/
 * game.ts, the loop), and one picture runs as many steps of the rules as its length gives. In the picture
 * whose step closes a hand or a chest that telling was made under the screen: outside a hand's choice a rest
 * and no new side (`tellingOn`, 'none'), and the mouse that steers tells a rest on every ground but the ride.
 * So the steps of that picture behind the closing step rode by the telling made under the screen, and a cut
 * whose wind-up began on one of them kept the side of before it.
 *
 * THE RULE, asked by the page in three places: `head` behind the telling at a picture's head, with the ground
 * that telling was made on; `frame` around the steps of that picture; `owed` behind each step, with the ground
 * as it stands then. `owed` answers true ONCE a picture, behind the first step that left the hand's ground,
 * where that step left it for the ride. The page then tells again what its devices held at the head, before
 * the next step (src/app/game.ts `steerAll`, the second telling: no device is read a second time).
 * THREE BOUNDS, each answering false for the whole picture, so that the next picture's head tells as it did:
 *  - A STOP STANDS BEHIND THAT STEP (`stopped`: Pause, Controller lost or the window's freeze, the three of
 *    src/app/hand-moment/seen.ts `seenOf`; exact-rules l.193, I5; row O4496). Pause and Controller lost have
 *    screens of their own and are no ride's ground; the window's freeze has none and stands over the ride's.
 *    Nothing is told a second time while one of the three stands: what is held is told after the thaw.
 *  - THE WINDOW WAS LAID ANEW INSIDE THE PICTURE BY A CHANGE THAT ASKS THE PAUSE (`laid`, the core's count of
 *    such layings, `Core.turnsLaid`; row O4498). The second telling reads no device and so does not ask the
 *    window's turn: a touch made on the layout that is no more is ended by the next picture's head, first.
 *  - THE GROUND TURNED INSIDE THE HEAD'S OWN TELLING (`before`, the ground ahead of that telling): a hand
 *    counts as told under only where it stood ahead of the telling and behind it.
 * A hand that follows a hand owes nothing until one of them turns into the ride. A screen that is no hand
 * owes nothing (Pause, Controller lost, a prompt: game-plan/GAME-PLAN-exact-rules.md l.167 and l.193 stand as
 * they are), and a hand that turns into such a screen owes nothing in that picture. Outside `frame` (a page
 * driven step by step tells before every step) the answer is false. The closing step itself is not moved: it
 * has stepped when the question is asked.
 * This class reads no device and holds no number of the game.
 */
export class FirstLiveStep {
  /** The steps of one picture run now (`frame`). */
  private running = false;

  /** The telling at this picture's head was made under a hand, and no step of the picture has left it. */
  private under = false;

  /** The count of the window's layings that ask the Pause, as the telling at this picture's head saw it. */
  private laid = 0;

  /**
   * Behind the telling at a picture's head: the ground that telling was made on; the core's count of the
   * window's layings that ask the Pause, as it stands then; the ground ahead of that telling, where the page
   * holds it (a page that does not is taken to have told on one ground).
   */
  head(ground: 'listen' | 'ride' | 'hand' | 'page', laid = 0, before: 'listen' | 'ride' | 'hand' | 'page' = ground): void {
    this.under = ground === 'hand' && before === 'hand';
    this.laid = laid;
  }

  /** The steps of one picture run inside `run`, whose answer is handed on. A throw ends the picture as a return does. */
  frame<T>(run: () => T): T {
    this.running = true;
    try {
      return run();
    } finally {
      this.running = false;
      this.under = false;
    }
  }

  /**
   * Behind one step, with the ground, the count of layings and the stop as they stand now: true once, where
   * this step turned the hand into the ride, no stop stands over that ride and no laying was counted since
   * the head. Where the hand was left and one of them forbids, nothing is owed for the rest of the picture.
   */
  owed(ground: 'listen' | 'ride' | 'hand' | 'page', laid = 0, stopped = false): boolean {
    if (!this.running || !this.under || ground === 'hand') return false;
    this.under = false;
    return ground === 'ride' && !stopped && laid === this.laid;
  }
}

/**
 * THE TELLING A STEP OF THE WORLD USED (rows O4502, O4495, O4496; kit/addenda/065, rule 5: "the last
 * direction told holds").
 *
 * WHY. Two things are remembered of the side the page tells: the reach the pointer's dead zone answers with
 * (src/app/inputs/pointer-voice.ts) and the side that stood, which a teller straight over or under the
 * knight is given (src/app/inputs/face.ts). Written at the telling they learnt what no step ever used: a
 * move under a screen, a place sampled in a picture that runs no step, a telling under the window's freeze;
 * and written on the field alone they forgot the turn that the closing step of a hand or a chest rode by.
 *
 * THE RULE. The page OFFERS every telling of the side it sends the core (`offer`): the side (none: an aim
 * let go, told as none), its bearing on the steer's grid, the world's clock then, whether a step that begins
 * there is a live one of the ride (`stepIsLive`), and the pointer's reach where the pointer was its teller
 * (null for the aim thumb, the right stick and for no side: they write no reach of the pointer). It DROPS
 * what waits at the head of the next telling and where a ride begins or is taken up (`drop`). Behind each
 * step it asks `ridden` with the world's clock and THE TELLING THE RULES WERE HANDED (src/app/core.ts
 * `Core.faceLaid`: the core's own record of the side and the two whole numbers of the grid it gave the
 * rules; no key of the rider is read), and then says what stands before the step that comes (`stood`).
 * The telling is answered ONCE, behind the first step that was LIVE and TOOK it:
 *  - LIVE: before the step the ride was live (not the camera's own steps, not a lord's finish, not behind
 *    the ride's end), and the world's clock moved by one in it. A carried knight rides live steps: his
 *    weapons go by the telling (kit/addenda/065), so a telling taken in a carry is answered.
 *  - TOOK: the rules were handed that very side and, beside a side, that very bearing, whole number for
 *    whole number. No bearing is divided or rounded here.
 * The page writes both memories there and nowhere else.
 *  - While the world's clock stands (a hand that stands, Pause, Controller lost, the window's freeze) and
 *    over a step that was not live the telling WAITS for the first live step; a telling that follows drops it.
 *  - Where a live step went by and the rules were handed another side or bearing (a pick refused, old input
 *    cleared, a wait behind Controller lost, a ride played back) it is dropped unanswered: no step took it.
 * This class reads no device, steps no voice and holds no number of the game.
 */
export class RiddenTelling {
  private offered: { side: 1 | -1 | undefined; way: Steer | undefined; reach: Steer | null } | null = null;
  /** What stood before the step that comes: the world's clock, and whether a step that begins there is a live one. */
  private before: { tick: number; live: boolean } | null = null;

  /** Nothing waits: at the head of every telling of the side, and where a ride begins or is taken up. */
  drop(): void {
    this.offered = null;
  }

  /**
   * Behind a telling sent to the core. `reach`: the pointer's, where the pointer told this side; else null.
   * `tick`, `live`: the world's clock, and whether a step that begins now is a live one of the ride.
   */
  offer(side: 1 | -1 | undefined, way: Steer | undefined, tick: number, reach: Steer | null, live: boolean): void {
    this.offered = { side, way: way === undefined ? undefined : { x: way.x, y: way.y }, reach: reach === null ? null : { x: reach.x, y: reach.y } };
    this.before = { tick, live };
  }

  /** Behind every step, after `ridden`: the world's clock, and whether a step that begins now is a live one of the ride. */
  stood(tick: number, live: boolean): void {
    this.before = { tick, live };
  }

  /**
   * Behind one step: the world's clock, and the telling the rules were handed (the side, none: no side; its
   * bearing in the two whole numbers of the grid, none: the side alone). The telling this step took, once.
   */
  ridden(tick: number, side: 1 | -1 | undefined, way: Steer | undefined): { side: 1 | -1 | undefined; reach: Steer | null } | null {
    const offered = this.offered;
    const before = this.before;
    if (offered === null || before === null) return null;
    // The clock stood, or the step was not a live one of the ride: the telling waits.
    if (tick !== before.tick + 1 || !before.live) return null;
    this.offered = null;
    if (side !== offered.side) return null;
    if (side !== undefined && (way?.x !== offered.way?.x || way?.y !== offered.way?.y)) return null;
    return { side: offered.side, reach: offered.reach };
  }
}

/**
 * WHETHER A STEP OF THE WORLD THAT BEGINS NOW IS A LIVE ONE OF THE RIDE (rows O4495, O4502; `RiddenTelling`):
 * the ride is live and not over, and no lord's finish stands. The camera's own steps, a lord's finish and the
 * steps behind a ride's end take no telling for the weapons. A CARRY IS NOT ASKED: a carried knight's weapons
 * go by the telling the rules took (kit/addenda/065); his picture alone is not turned there (kit/addenda/067).
 * Read BEFORE the step it tells of: behind a step the same facts tell of the step that comes.
 */
export function stepIsLive(state: { run: { phase: string; end: unknown }; boss?: { stage: string } | null | undefined }): boolean {
  return state.run.phase === 'live' && state.run.end === null && state.boss?.stage !== 'dying';
}
