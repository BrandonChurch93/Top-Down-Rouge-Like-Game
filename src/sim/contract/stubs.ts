// Stub modules: each does nothing but keep the state valid, so that the loop runs before the real modules
// exist, and so that a test of one module can stand the others in. src/sim/index.ts starts with every stub;
// the lead swaps one line for each merged module.
//
// What "valid" asks of a stub: a thing asked for is given in a legal shape (a spawned body is in the list, a
// dropped chest is on the ground), a queue it is asked to open is taken off its queue, and a run reaches an
// end: with stubs alone a boss warning is over at once, the last one marks Clear, the fly-in lasts
// victory_settle_s and Victory stands. No stub draws a random number.
import type {
  BossModule, CardsModule, ChestsModule, Ctx, DirectorModule, EnemiesModule, FieldModule, Modules, RiderModule, WeaponsModule,
} from './modules';
import { addEnemy, barrierEnd, enemyById, sharedStatus, takeId } from './state';
import { liesInSolid, solidGap } from './solids';
import { PROP_CLASSES, RIDER_PASSING } from './types';
import type { Barrier, EndRoute, RunPhase, Solid, State } from './types';

function nothing(): void {}

function endOf(state: State, ctx: Ctx, route: EndRoute, phase: RunPhase): void {
  state.run.phase = phase;
  state.run.overlay = null;
  state.gold.banked = state.gold.collected;
  state.run.end = { route, tick: state.clock.tick, bankedGold: state.gold.banked, runLevel: state.xp.level, kills: state.stats.kills };
  ctx.emit({ type: 'runEnded', route, bankedGold: state.gold.banked });
}

export const stubRider: RiderModule = {
  init: nothing,
  steer(state, _ctx, input) {
    state.rider.steer.x = input.x;
    state.rider.steer.y = input.y;
  },
  move: nothing,
  takeHits: nothing,
  regen: nothing,
  death: nothing,
  overlayInput: nothing,
  hurt: () => ({ landed: false, taken: 0, waived: false }),
  heal: () => 0,
  follow: nothing,
  rewardsClosed: nothing,
  /** Contract 3 (R2): no rise is made; what the rise's source takes is taken, the rise is counted and told. */
  rise(state, ctx, source) {
    if (source === 'extraTry') state.run.extraTryUsed = true;
    else if (state.rider.reviveLeft > 0) state.rider.reviveLeft -= 1;
    state.stats.rises += 1;
    ctx.emit({ type: 'revived', source });
  },
};

/** The stub field's own count of the barriers it laid, in field.own: its ids fall from -1 as the real field's and are never used twice. */
const STUB_BARRIERS = 'stubBarriers';

export const stubField: FieldModule = {
  init: nothing,
  quarter(state, ctx, quarter) {
    state.gold.quarters += 1;
    ctx.emit({ type: 'quarterReached', quarter });
  },
  beginClear(state, ctx) {
    state.run.phase = 'settling';
    // Contract 3 (C1): right after the phase is set and before a gem is settled.
    ctx.modules.cards.atClear?.(state, ctx);
    state.run.settleUntil = state.clock.tick + ctx.ticks(ctx.data.number('victory_settle_s'));
  },
  settle(state, ctx) {
    if (state.clock.tick >= state.run.settleUntil) endOf(state, ctx, 'clear', 'victory');
  },
  collect: nothing,
  /**
   * Contract 3 (S1): a barrier is taken off at its `until`; of a barrier that is passed until clear, a body
   * that is gone or once clear of it, and the knight once clear of it, pass it no longer (as the real
   * field's step 15: src/sim/field/barriers.ts, barriersStep; by the contract's one measure, liesInSolid).
   */
  cleanUp(state, ctx) {
    const barriers = state.field.barriers;
    if (barriers === undefined || barriers.length === 0) return;
    if (barriers.some((b) => b.until <= state.clock.tick)) {
      // T49: each one taken off is told once, as spent.
      for (const b of barriers) if (b.until <= state.clock.tick) ctx.emit(barrierEnd(b, 'spent'));
      state.field.barriers = barriers.filter((b) => b.until > state.clock.tick);
    }
    const body = ctx.data.number('rider_body_radius_L');
    for (const b of state.field.barriers ?? []) {
      if (b.passing === undefined || b.passing.length === 0) continue;
      b.passing = b.passing.filter((who) => {
        if (who === RIDER_PASSING) return liesInSolid(b.shape, state.rider.pos.x, state.rider.pos.y, body);
        const e = state.enemies.find((x) => x.id === who);
        return e !== undefined && !e.gone && liesInSolid(b.shape, e.pos.x, e.pos.y, e.radius);
      });
    }
  },
  drop: nothing,
  place: nothing,
  addGold: nothing,
  endRun(state, ctx, route) {
    endOf(state, ctx, route, route === 'death' ? 'defeat' : 'ended');
  },
  hitProp: () => false,
  /**
   * Contract 3 (S1): the barrier is laid as asked; nothing under it is moved. WHO PASSES is noted as the
   * real field notes it (src/sim/field/barriers.ts, raiseBarrier; THE READ, F2; tests/sim/integration/
   * stub-beside-real.test.ts): a barrier laid `passUntilClear` holds `passing` always, the bodies that lie
   * in it in the list's order and then the knight, an empty list where nobody does (liesInSolid: over it
   * by more than a rounding); cleanUp takes out who is gone or once clear.
   * Its id is as the real field's (types.ts, Barrier, THE SIGN OF THE ID; the lead's ruling of Dec 7, 2026,
   * 1:43 PM MT): under zero, the first of a level -1 and each later one lower by one. Until that day the
   * stub's ids rose from 1, and a module that read `id >= 0` as "there is one" was green on the stub and
   * wrong on the real field. tests/sim/integration/barrier-id-sign.test.ts holds the two fields together.
   */
  raise(state, ctx, ask) {
    const laid = state.field.own[STUB_BARRIERS];
    const count = (typeof laid === 'number' ? laid : 0) + 1;
    state.field.own[STUB_BARRIERS] = count;
    const id = -count;
    // T49: the tick of the raise, and the maker's word of what it is where the ask says one.
    const barrier: Barrier = { id, class: 'barrier', shape: { ...ask.shape }, until: ask.until, owner: ask.owner, from: state.clock.tick };
    if (ask.ownerId !== undefined) barrier.ownerId = ask.ownerId;
    if (ask.passUntilClear !== undefined) barrier.passUntilClear = ask.passUntilClear;
    if (ask.passUntilClear) {
      const passing: number[] = [];
      for (const e of state.enemies) if (!e.gone && liesInSolid(barrier.shape, e.pos.x, e.pos.y, e.radius)) passing.push(e.id);
      if (liesInSolid(barrier.shape, state.rider.pos.x, state.rider.pos.y, ctx.data.number('rider_body_radius_L'))) passing.push(RIDER_PASSING);
      barrier.passing = passing;
    }
    if (ask.stopsShots !== undefined) barrier.stopsShots = ask.stopsShots;
    if (ask.what !== undefined) barrier.what = ask.what;
    (state.field.barriers ??= []).push(barrier);
    return id;
  },
  lower(state, ctx, id, how) {
    const barriers = state.field.barriers ?? [];
    const lowered = barriers.find((b) => b.id === id);
    if (lowered === undefined) return false;
    // T49: the one taken off is told once, as lowered or by its owner's own word.
    ctx.emit(barrierEnd(lowered, how ?? 'lowered'));
    state.field.barriers = barriers.filter((b) => b.id !== id);
    return true;
  },
  /**
   * Contract 3 (addendum 009): the stub clears in the list it holds, which nothing makes again: every prop
   * of state.field.solids of which any part lies inside the circle, not cleared before, takes this tick.
   */
  clearSolids(state, _ctx, x, y, r) {
    const cleared: Solid[] = [];
    for (const solid of state.field.solids ?? []) {
      if (solid.clearedAt !== undefined || !PROP_CLASSES.some((c) => c === solid.class)) continue;
      if (solidGap(solid.shape, x, y, r) >= 0) continue;
      solid.clearedAt = state.clock.tick;
      cleared.push(solid);
    }
    return cleared.sort((a, b) => a.id - b.id);
  },
};

export const stubWeapons: WeaponsModule = {
  init: nothing,
  fire: nothing,
  rebuild: nothing,
  readyRecipes: () => [],
  applyRecipe: nothing,
  block: () => false,
  freeze: nothing,
};

export const stubEnemies: EnemiesModule = {
  init: nothing,
  move: nothing,
  cleanUp(state) {
    if (state.enemies.some((e) => e.gone)) state.enemies = state.enemies.filter((e) => !e.gone);
    if (state.hazards.some((h) => h.phase === 'spent')) state.hazards = state.hazards.filter((h) => h.phase !== 'spent');
  },
  // The stub beside the real spawn (src/sim/enemies/index.ts, spawn; tests/sim/integration/
  // stub-beside-real.test.ts holds the two side by side). THE SAME as the real one: the body's number, name,
  // form, owner and place as asked, its clocks and flags, who summoned it (SpawnRequest.parent, copied to
  // Enemy.parent where one is asked) and the word of its birth (`enemySpawned`). NOT FILLED, for the stub
  // reads no body of the data: no role, no class, no size, the lightest contact, the ask's multiplier as the
  // health, an empty bag. It bears a name the data does not hold, moves no body to a free place and draws
  // no stream. A test that needs a body's size or health lays the real enemies.
  spawn(state, ctx, request) {
    const hp = request.hp ?? request.hpMult;
    const e = addEnemy(state, {
      body: request.body, role: '', hpClass: '', form: request.form, owner: 'enemies',
      pos: { ...request.pos }, prev: { ...request.pos }, vel: { x: 0, y: 0 }, radius: 0, hurtRadius: 0,
      hp, maxHp: hp, spawnTick: state.clock.tick, onScreenTick: -1, targetable: true, contact: false, contactClass: 'Graze',
      slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
    });
    if (request.parent !== undefined) e.parent = request.parent;
    ctx.emit({ type: 'enemySpawned', id: e.id, body: e.body, form: e.form, pos: { x: e.pos.x, y: e.pos.y } });
    return e;
  },
  damage: () => ({ dealt: 0, killed: false }),
  // The stub beside the real kill and remove (src/sim/enemies/index.ts; tests/sim/integration/
  // stub-beside-real.test.ts holds the two side by side; THE READ, E2 and E3). THE SAME as the real ones: a
  // body already gone is left as it is; a kill leaves it no health, counts in stats.kills and in the minute's
  // kills and tells `enemyKilled`; a removal tells no kill. NOT DONE, for the stub holds no hand and reads
  // no body of the data: no drop of a gem, a coin or a chest, no card of a death (a split, a fuse), no
  // timers kept for a withdrawn elite; it takes a part ('part') off the field as any body, where the real
  // enemies leave a part of their own to its holder; and it WRITES NO RECORD of the leaving
  // (state.departed), which the real ones write: a module that takes a body off through the stub notes it
  // itself where none is noted (the boss does: src/sim/boss/index.ts, its record of a body that left; its
  // tests/sim/boss/death.test.ts lays the real ones' note over the stub by hand). A test that needs one of
  // these lays the real enemies and the real field.
  kill(state, ctx, enemyId, weapon) {
    const e = enemyById(state, enemyId);
    if (!e || e.gone) return;
    e.hp = 0;
    e.gone = true;
    state.stats.kills += 1;
    const minute = state.clock.minute;
    while (state.stats.killsByMinute.length <= minute) state.stats.killsByMinute.push(0);
    state.stats.killsByMinute[minute]! += 1;
    ctx.emit({
      type: 'enemyKilled', id: e.id, body: e.body, form: e.form, weapon, credit: true, helper: e.form === 'helper',
      ...(sharedStatus(e).burning === true ? { burning: true } : {}), pos: { x: e.pos.x, y: e.pos.y },
    });
  },
  remove(state, _ctx, enemyId) {
    const e = enemyById(state, enemyId);
    if (e) e.gone = true;
  },
  push: nothing,
};

export const stubDirector: DirectorModule = {
  init: nothing,
  spawn: nothing,
  withdrawElites: nothing,
  resume: nothing,
};

export const stubBoss: BossModule = {
  init: nothing,
  move: nothing,
  /** No fight: the warning is over at once. The last one marks Clear. */
  warning(state, ctx) {
    const fight = state.due.bossWarning;
    if (fight === null) return;
    const row = ctx.data.level(state.meta.start.level).fights[fight]!;
    state.due.bossWarning = null;
    state.fightsDone.push(fight);
    ctx.emit({ type: 'bossWarning', fight, card: row.card });
    ctx.checkpoint('bossWarning');
    ctx.emit({ type: 'bossKilled', fight, card: row.card, last: row.last });
    ctx.checkpoint('bossDeath');
    if (row.last) state.clock.held = 'cleared';
  },
  damage: () => ({ dealt: 0, killed: false }),
  rest: nothing,
  falling: () => false,
};

export const stubCards: CardsModule = {
  init: nothing,
  /** No hand is drawn: the entitlement is taken off the queue. */
  openHand(state) {
    state.xp.handQueue.shift();
  },
  overlayInput: nothing,
  gainXp: nothing,
  xpForNextLevel: () => 0,
  legalRanks: () => [],
  grant: nothing,
  /** Contract 3 (C1): the hands still owed at Clear are dropped. */
  atClear(state) {
    if (state.xp.handQueue.length > 0) state.xp.handQueue = [];
  },
};

export const stubChests: ChestsModule = {
  init: nothing,
  /** No chest is drawn: it is taken off the touched list and marked opened. */
  open(state, _ctx, chestId) {
    state.field.touchedChests = state.field.touchedChests.filter((id) => id !== chestId);
    const chest = state.field.chests.find((c) => c.id === chestId);
    if (chest) {
      chest.opened = true;
      chest.touched = false;
    }
  },
  overlayInput: nothing,
  drop(state, ctx, pos, source) {
    const chest = { id: takeId(state, 'chest'), pos: { ...pos }, source, baseGold: 0, opened: false, touched: false };
    state.field.chests.push(chest);
    ctx.emit({ type: 'chestDropped', id: chest.id, source, pos: { ...pos } });
    return chest;
  },
  payUnopened: () => 0,
};

/** A registry of every stub. Each call gives a new object, so a test may swap one module without touching another test. */
export function stubModules(): Modules {
  return {
    rider: stubRider, field: stubField, weapons: stubWeapons, enemies: stubEnemies,
    director: stubDirector, boss: stubBoss, cards: stubCards, chests: stubChests,
  };
}
