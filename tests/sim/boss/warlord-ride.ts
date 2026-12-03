// A ridden fight of the Skull-Banner Warchief inside the real loop (src/sim/loop/) with every real module of
// the registry but the boss: the real weapons, enemies, rider, field, director, cards and chests, and the
// integration bed's riders (tests/sim/integration/bed.ts).
//
// It is no played fight of the Warchief's own level, which cannot be ridden today, for two reasons:
//   1. The frame of the boss module (src/sim/boss/index.ts) does not call a role yet: it throws for a fight
//      that is neither the Giant Swarmer's nor the Breaker's. So the boss module of these rides is a host of
//      the test's own, which stands in for the frame only as far as a role needs it.
//   2. The real enemies do not hold the bodies of the Warchief's levels yet (a ride of LA1.6 throws at its
//      first spawn: `The card "Back Kick, Plunderer" holds no s measure 0 in its field When`). So the ride is
//      the first level of the data, the one the bed rides, and the Warchief stands in the place of that
//      level's last fight, in the form asked for and with the health of its own level and form: the data
//      handed to the loop is the real data but for that one row of the level's fights.
// The host is no part of the game and no forecast of the frame: where it differs from what the frame will
// do, a ride's facts differ too.
//   - The fights before the last are not held: their warning is taken and nothing comes.
//   - The warning: the clock is held, the elites withdraw, the ordinary bodies are cleared at the warning's
//     end (no gems or coins left), the ring locks on the knight where he is (no slide), the body stands at the wall on his right.
//   - The loop: the role's own `move`, with the test's frame of role-helpers.ts (the way-out check by trying
//     places, the ring wall its only solid).
//   - A hit: on the Warchief, the opening's bonus and the role's `hit`; on a part (the mapper's B15), the
//     health lowered, the body never removed, the role's `hit`. The death: the role's `died`, and the ride
//     is over (no payout, no Clear).
// No number of the game is typed here.
import { rosters } from '../../../src/data/index';
import { bossHealth } from '../../../src/sim/boss/kit';
import { isPart } from '../../../src/sim/boss/role';
import type { Frame, Role } from '../../../src/sim/boss/role';
import { STANDARD, warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { strikeTheStandard } from '../../../src/sim/boss/warlord-la1';
import { addEnemy, enemyById, ticksOf } from '../../../src/sim/contract/index';
import type { BossModule, Ctx, DataId, Enemy, EnemyHit, Fixture, SimData, State } from '../../../src/sim/contract/index';
import { STEER_GRID, buildModules, createSim } from '../../../src/sim/index';
import type { InputBody } from '../../../src/sim/index';
import { data, start } from '../integration/bed';
import type { BedRider } from '../integration/bed';
import { bodyOfBehaviour, catalogueId } from './helpers';
import { fightOf, rawOfClass, wayOutByTrying } from './role-helpers';

/** One hit that reached the standard's body. */
export interface StandardHit {
  tick: number;
  weapon: DataId | null;
  dealt: number;
  /** True when the Warchief's own target circle covered the pole's foot. */
  chiefOnPoint: boolean;
  /** True when the same weapon hit the Warchief on the same tick. */
  withChief: boolean;
}

/** One bar of the standard: from the tick it first was a target with a full bar to its topple. */
export interface Bar {
  from: number;
  /** The tick it toppled; -1 when the ride ended first. */
  toppled: number;
  hits: number;
  dealt: number;
  /** The bar's whole: what topples it. */
  full: number;
}

export interface RideFacts {
  form: 'plain' | 'strong';
  rider: string;
  seed: number;
  /** How the ride ended. */
  end: string;
  /** The tick the fight began (the ring locked), and the ticks the fight lasted. */
  fightFrom: number;
  fightTicks: number;
  /** The weapons the knight carried when the fight began, each with its rank. */
  carried: string[];
  /** The standard's target circle, in L, and the Warchief's. */
  standardR: number;
  chiefR: number;
  bars: Bar[];
  hits: StandardHit[];
  /** The hits on the Warchief's own body. */
  chiefHits: number;
  /** The share of its health the Warchief had left at the ride's end. */
  chiefLeft: number;
  /** The Rise agains of the knight in the fight. */
  rises: number;
  /** The ticks of the fight at which the standard was a target, and of them those at which the Warchief's own target circle covered the pole's foot. */
  targetTicks: number;
  onPointTicks: number;
}

interface Host {
  module: BossModule;
  facts: RideFacts;
  over: () => boolean;
  /** The ride is over: the facts that are read at its end. */
  close: () => void;
}

const hypot = (x: number, y: number) => Math.sqrt(x * x + y * y);

function host(form: 'plain' | 'strong', who: number, health: number, atOnce: boolean): Host {
  const facts: RideFacts = {
    form, rider: '', seed: 0, end: 'no fight', fightFrom: -1, fightTicks: 0, carried: [], standardR: 0, chiefR: 0, bars: [], hits: [],
    chiefHits: 0, chiefLeft: 1, rises: 0, onPointTicks: 0, targetTicks: 0,
  };
  let done = false;
  let begun = false;
  /** The Warchief's hits, as `tick:weapon`. */
  const onChief = new Set<string>();
  const open = (): Bar | undefined => {
    const last = facts.bars[facts.bars.length - 1];
    return last && last.toppled < 0 ? last : undefined;
  };
  const frame: Frame = {
    wayOut: (state, ctx, fight, rider, tellS, marks) => wayOutByTrying({ data: ctx.data, state } as unknown as Fixture, fight, rider, tellS, marks),
    raw: (state, ctx, cls) => rawOfClass({ data: ctx.data, state } as unknown as Fixture, cls),
    helper(state, ctx, _fight, behaviour, mark) {
      const land = state.meta.level.land;
      if (!rosters.find((l) => l.number === land)!.bodies.some((b) => b.fields['Behaviour']?.raw === behaviour)) return null;
      return ctx.modules.enemies.spawn(state, ctx, { body: bodyOfBehaviour(land, behaviour), form: 'helper', pos: { ...mark }, hpMult: 1, hp: null, slot: -1 });
    },
  };
  const role: Role<WarlordKit> = warlord(frame, [strikeTheStandard()]);
  const part = (state: State): Enemy | undefined => {
    const fight = state.boss;
    if (!fight || fight.stage !== 'fight') return undefined;
    const id = warlordOwn(fight).standard;
    return state.enemies.find((e) => e.id === id && !e.gone);
  };
  const emitHit = (ctx: Ctx, enemy: Enemy, hit: EnemyHit, dealt: number): void => {
    if (dealt <= 0) return;
    ctx.emit({ type: 'enemyHit', id: enemy.id, weapon: hit.weapon, amount: dealt, crit: hit.crit, pos: { x: enemy.pos.x, y: enemy.pos.y }, ...(hit.smite === true ? { smite: true } : {}) });
  };
  /** The standard as a target, read after the role's move. */
  const watch = (state: State, body: Enemy): void => {
    const p = part(state);
    if (p === undefined || !p.targetable) return;
    if (!open()) facts.bars.push({ from: state.clock.tick, toppled: -1, hits: 0, dealt: 0, full: p.maxHp });
    facts.standardR = p.hurtRadius;
    facts.chiefR = body.hurtRadius;
    facts.targetTicks += 1;
    if (hypot(body.pos.x - p.pos.x, body.pos.y - p.pos.y) <= body.hurtRadius) facts.onPointTicks += 1;
  };
  const warn = (state: State, ctx: Ctx, index: number): void => {
    const row = ctx.data.level(state.meta.start.level).fights[index]!;
    const tick = state.clock.tick;
    begun = true;
    state.clock.held = 'warning';
    state.boss = {
      fight: index, last: row.last, card: row.card, enemyId: -1, stage: 'warning', warningUntil: tick + ctx.ticks(ctx.data.number('boss_warning_s')),
      ring: { x: state.rider.pos.x, y: state.rider.pos.y, r: role.ringR(ctx.data), locked: false }, open: false, openUntil: 0, own: {},
    };
    ctx.emit({ type: 'bossWarning', fight: index, card: row.card });
    ctx.modules.director.withdrawElites(state, ctx);
  };
  const module: BossModule = {
    init(state) {
      state.boss = null;
    },
    warning(state, ctx) {
      const index = state.due.bossWarning;
      if (index === null) return;
      state.due.bossWarning = null;
      // The fights before the last are not held.
      if (index !== who || begun) return;
      warn(state, ctx, index);
    },
    move(state, ctx) {
      if (atOnce && !begun && state.boss === null) return warn(state, ctx, who);
      const fight = state.boss;
      if (!fight || done) return;
      const tick = state.clock.tick;
      if (fight.stage === 'warning') {
        const ring = fight.ring!;
        ring.x = state.rider.pos.x;
        ring.y = state.rider.pos.y;
        if (tick < fight.warningUntil) return;
        for (const e of [...state.enemies]) {
          if (e.gone || e.owner !== 'enemies' || e.form === 'elite' || e.form === 'namedElite') continue;
          ctx.modules.enemies.remove(state, ctx, e.id, 'silent');
        }
        ring.locked = true;
        ctx.emit({ type: 'ringLocked', fight: fight.fight });
        const land = state.meta.level.land;
        const row = ctx.data.level(state.meta.start.level).fights[fight.fight]!;
        const size = role.bodySize(ctx.data, land);
        const hp = health;
        const pos = { x: ring.x + (ring.r - size.bodyR), y: ring.y };
        const body = addEnemy(state, {
          body: catalogueId(land, row.card), role: row.row.role!, hpClass: 'Boss', form: 'boss', owner: 'boss',
          pos, prev: { ...pos }, vel: { x: 0, y: 0 }, radius: size.bodyR, hurtRadius: size.hurtR, hp, maxHp: hp,
          spawnTick: tick, onScreenTick: tick, targetable: true, contact: false, contactClass: 'Hit',
          slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
        });
        ctx.emit({ type: 'enemySpawned', id: body.id, body: body.body, form: 'boss', pos: { ...pos } });
        fight.enemyId = body.id;
        fight.stage = 'fight';
        state.clock.held = 'fight';
        facts.fightFrom = tick;
        facts.carried = state.build.weapons.map((w) => `${w.item} ${w.rank}${w.form === 'base' ? '' : ` ${w.form}`}`);
        role.begin(state, ctx, fight, body);
        return;
      }
      const body = enemyById(state, fight.enemyId);
      if (!body || body.gone) return;
      role.move(state, ctx, fight, body);
      facts.fightTicks += 1;
      watch(state, body);
    },
    damage(state, ctx, enemy, hit) {
      const fight = state.boss;
      if (!fight || fight.stage !== 'fight' || done || enemy.gone || enemy.hp <= 0 || hit.amount <= 0) return { dealt: 0, killed: false };
      const body = enemyById(state, fight.enemyId)!;
      if (isPart(fight, enemy)) {
        // The mapper's B15: the health is lowered, the body is never removed, the role is told.
        const dealt = Math.min(enemy.hp, hit.amount);
        enemy.hp -= dealt;
        emitHit(ctx, enemy, hit, dealt);
        if (enemy.ai['part'] === STANDARD) {
          const away = hypot(body.pos.x - enemy.pos.x, body.pos.y - enemy.pos.y);
          facts.hits.push({ tick: state.clock.tick, weapon: hit.weapon, dealt, chiefOnPoint: away <= body.hurtRadius, withChief: false });
          const bar = open();
          if (bar) {
            bar.hits += 1;
            bar.dealt += dealt;
          }
        }
        role.hit?.(state, ctx, fight, enemy, dealt);
        if (enemy.ai['part'] === STANDARD && warlordOwn(fight).toppled) {
          const bar = open();
          if (bar) bar.toppled = state.clock.tick;
        }
        return { dealt, killed: false };
      }
      if (enemy.id !== fight.enemyId) return { dealt: 0, killed: false };
      const dealt = Math.min(enemy.hp, hit.amount * (1 + (fight.open ? role.kitOf(ctx.data, state.meta.level.land).openBonus : 0)));
      enemy.hp -= dealt;
      emitHit(ctx, enemy, hit, dealt);
      facts.chiefHits += 1;
      onChief.add(`${state.clock.tick}:${hit.weapon}`);
      role.hit?.(state, ctx, fight, enemy, dealt);
      if (enemy.hp > 0) return { dealt, killed: false };
      // The death: the ride is over (no payout and no Clear are this host's).
      enemy.hp = 0;
      role.died?.(state, ctx, fight, enemy);
      done = true;
      facts.end = 'the Warchief died';
      return { dealt, killed: false };
    },
    rest(state, ctx, seconds) {
      const fight = state.boss;
      if (!fight || fight.stage !== 'fight' || done) return;
      const body = enemyById(state, fight.enemyId);
      if (!body || body.gone) return;
      facts.rises += 1;
      role.rest(state, ctx, fight, body, seconds);
    },
  };
  return {
    module, facts, over: () => done,
    close() {
      for (const h of facts.hits) h.withChief = onChief.has(`${h.tick}:${h.weapon}`);
    },
  };
}

/** A rider of the bed who, while the standard is a target, rides at the pole's foot. */
export class AtTheStandard implements BedRider {
  constructor(private readonly bed: BedRider) {}

  inputs(state: State): InputBody[] {
    const fight = state.boss;
    const id = fight !== null && fight.stage === 'fight' ? warlordOwn(fight).standard : -1;
    const pole = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone && e.targetable);
    if (state.run.overlay !== null || pole === undefined) return this.bed.inputs(state);
    const dx = pole.pos.x - state.rider.pos.x;
    const dy = pole.pos.y - state.rider.pos.y;
    const d = hypot(dx, dy);
    if (d <= 0) return [];
    // `+ 0`: no minus zero goes into an input (as the bed's riders have it).
    return [{ type: 'steer', x: Math.round((dx / d) * STEER_GRID) + 0, y: Math.round((dy / d) * STEER_GRID) + 0 }];
  }
}

export interface RideOptions {
  /** The seconds of fight after which the ride is stopped. */
  capS: number;
  /** True: the warning starts on the ride's first tick, the knight with what he starts with. False: at the level's last fight. */
  atOnce?: boolean;
}

/**
 * A ride of the bed's level from its start, with a rider, in which the Warchief of that form stands in the
 * place of the level's last fight with the health of its own level: to the Warchief's death, the knight's
 * fall or `capS` seconds of fight.
 */
export function rideTheWarchief(form: 'plain' | 'strong', name: string, seed: number, rider: BedRider, options: RideOptions): RideFacts {
  const { capS } = options;
  const where = fightOf('Warlord', form === 'strong');
  const chief = data.level(where.level).fights[where.fight]!;
  const home = data.level(start.level);
  const who = home.fights.length - 1;
  const ridden = { ...home, fights: home.fights.map((f, i) => (i === who ? { ...f, card: chief.card, row: { ...chief.row } } : f)) };
  const handed: SimData = { ...data, level: (id) => (id === start.level ? ridden : data.level(id)) };
  const h = host(form, who, bossHealth(data, where.level, where.fight), options.atOnce === true);
  const sim = createSim(start, seed, 'computer', { ...buildModules(), boss: h.module }, { data: handed });
  const state = sim.state;
  h.facts.rider = name;
  h.facts.seed = seed;
  // The steps of the gate (a reward's pause is a step and no tick): twice the ride's ticks at the most, as the bed.
  const capSteps = 2 * (ticksOf(home.lengthS) + ticksOf(capS));
  const capTicks = ticksOf(capS);
  let steps = 0;
  while (state.run.end === null && !h.over() && steps < capSteps) {
    if (h.facts.fightTicks >= capTicks) break;
    let inputs: InputBody[];
    try {
      inputs = rider.inputs(state);
    } catch (error) {
      h.facts.end = `the rider gave up: ${(error as Error).message}`;
      break;
    }
    sim.step(inputs);
    steps += 1;
  }
  if (!h.over() && !h.facts.end.startsWith('the rider gave up')) {
    if (state.run.end !== null) h.facts.end = h.facts.fightFrom >= 0 ? 'the knight fell' : 'the knight fell before the fight';
    else if (h.facts.fightFrom >= 0) h.facts.end = 'the cap of the ride';
  }
  const body = state.boss ? enemyById(state, state.boss.enemyId) : undefined;
  if (body) h.facts.chiefLeft = body.hp / body.maxHp;
  h.close();
  return h.facts;
}
