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
import { addEnemy, enemyById, takeId } from './state';
import type { EndRoute, RunPhase, State } from './types';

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
  rewardsClosed: nothing,
};

export const stubField: FieldModule = {
  init: nothing,
  quarter(state, ctx, quarter) {
    state.gold.quarters += 1;
    ctx.emit({ type: 'quarterReached', quarter });
  },
  beginClear(state, ctx) {
    state.run.phase = 'settling';
    state.run.settleUntil = state.clock.tick + ctx.ticks(ctx.data.number('victory_settle_s'));
  },
  settle(state, ctx) {
    if (state.clock.tick >= state.run.settleUntil) endOf(state, ctx, 'clear', 'victory');
  },
  collect: nothing,
  cleanUp: nothing,
  drop: nothing,
  place: nothing,
  addGold: nothing,
  endRun(state, ctx, route) {
    endOf(state, ctx, route, route === 'death' ? 'defeat' : 'ended');
  },
  hitProp: () => false,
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
  spawn(state, _ctx, request) {
    const hp = request.hp ?? request.hpMult;
    return addEnemy(state, {
      body: request.body, role: '', hpClass: '', form: request.form, owner: 'enemies',
      pos: { ...request.pos }, prev: { ...request.pos }, vel: { x: 0, y: 0 }, radius: 0, hurtRadius: 0,
      hp, maxHp: hp, spawnTick: state.clock.tick, onScreenTick: -1, targetable: true, contact: false, contactClass: 'Graze',
      slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
    });
  },
  damage: () => ({ dealt: 0, killed: false }),
  kill(state, _ctx, enemyId) {
    const e = enemyById(state, enemyId);
    if (e) e.gone = true;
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
