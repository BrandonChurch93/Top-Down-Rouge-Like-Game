// What the tests of the lords share: a fixture in which the boss module is `lords` (the lords' frame in front
// of the built bosses) and every other module is a stub that writes down how it was called, and the steps
// that drive a lord's fight.
//
// No number of the game is typed here. What a test expects is read from the plan's own lines (plan-lords.ts)
// or from the settings, never from the module under test.
import { addEnemy, makeFixture, stubModules } from '../../../../src/sim/contract/index';
import type { DataId, Enemy, EnemyHit, EnemyHitResult, Fixture, GroundThing, Hazard, LevelId, Modules, RemoveHow, SimEvent, SpawnRequest, Vec } from '../../../../src/sim/contract/index';
import { gateHealth, lordKit, lordOwn, lordView, lords } from '../../../../src/sim/boss/lords/index';
import type { LordOwn, LordStep, LordView } from '../../../../src/sim/boss/lords/index';
import { rider } from '../../../../src/sim/rider/index';

export { at, inside, NEAR, radians } from '../helpers';

export interface Calls {
  removed: { id: number; how: RemoveHow }[];
  killed: { id: number; weapon: DataId | null }[];
  spawned: SpawnRequest[];
  withdrawals: number;
  xp: { amount: number; source: string }[];
  placed: GroundThing[];
  chestsDropped: number;
}

export interface LordFixture extends Fixture {
  calls: Calls;
  xpNeed: number;
  land: number;
  /** True when the rider is the real one: tick() then runs his step 10 after the boss's step 6. */
  realRider: boolean;
}

/** The stub's answer to cards.xpForNextLevel: a stand-in of the fixture, no number of the game. */
const STUB_XP_NEED = 12;

export const TEST_WEAPON: DataId = 'test-weapon';

/** The lord's level of a land: the tenth, the land's last (the level whose row holds the lord's fight). */
export function lordLevel(f: { data: Fixture['data'] }, land: number): LevelId {
  const found = f.data.tables.levels.find((l) => l.number === land)!.levels.find((l) => l.fights.some((x) => x.lord === true));
  if (!found) throw new Error(`land ${land} has no level with the lord's fight`);
  return `LA${land}.${found.level}` as LevelId;
}

export function lordFixture(with_: { land?: number; rider?: boolean } = {}): LordFixture {
  const land = with_.land ?? 1;
  const calls: Calls = { removed: [], killed: [], spawned: [], withdrawals: 0, xp: [], placed: [], chestsDropped: 0 };
  const stubs = stubModules();
  const modules: Partial<Modules> = {
    boss: lords,
    enemies: {
      ...stubs.enemies,
      remove(state, ctx, id, how) {
        calls.removed.push({ id, how });
        stubs.enemies.remove(state, ctx, id, how);
      },
      kill(state, ctx, id, weapon) {
        calls.killed.push({ id, weapon });
        stubs.enemies.kill(state, ctx, id, weapon);
      },
      spawn(state, ctx, request) {
        calls.spawned.push(request);
        return stubs.enemies.spawn(state, ctx, request);
      },
    },
    director: {
      ...stubs.director,
      withdrawElites() {
        calls.withdrawals += 1;
      },
    },
    cards: {
      ...stubs.cards,
      xpForNextLevel: () => STUB_XP_NEED,
      gainXp(_state, _ctx, amount, source) {
        calls.xp.push({ amount, source });
      },
    },
    field: {
      ...stubs.field,
      place(_state, _ctx, thing) {
        calls.placed.push(thing);
      },
    },
    chests: {
      ...stubs.chests,
      drop(state, ctx, pos, source) {
        calls.chestsDropped += 1;
        return stubs.chests.drop(state, ctx, pos, source);
      },
    },
  };
  if (with_.rider) modules.rider = rider;
  const probe = makeFixture({ modules });
  const level = lordLevel(probe, land);
  const f = makeFixture({ modules, start: { level } });
  return { ...f, calls, xpNeed: STUB_XP_NEED, land, realRider: with_.rider === true };
}

/** The index of the lord's fight in his level's list. */
export function lordFight(f: LordFixture): number {
  return f.data.level(f.state.meta.start.level).fights.findIndex((x) => x.row.lord === true);
}

export function own(f: LordFixture): LordOwn {
  return lordOwn(f.state.boss!);
}

export function view(f: LordFixture): LordView {
  return lordView(f.data, f.state.boss, lordBody(f))!;
}

export function kit(f: LordFixture): ReturnType<typeof lordKit> {
  return lordKit(f.data, f.land);
}

/**
 * One world tick as the lord sees it: the clock moves on, step 6 calls boss.move; with the real rider his
 * step 10 follows, and the clean-up of step 15 after it, as the loop orders them.
 */
export function tick(f: LordFixture): void {
  f.state.clock.tick += 1;
  f.modules.boss.move(f.state, f.ctx);
  if (f.realRider) f.modules.rider.takeHits(f.state, f.ctx);
  f.modules.enemies.cleanUp(f.state, f.ctx);
}

export function ticks(f: LordFixture, n: number): void {
  for (let i = 0; i < n; i++) tick(f);
}

export function warn(f: LordFixture): void {
  f.state.due.bossWarning = lordFight(f);
  f.modules.boss.warning(f.state, f.ctx);
}

/** Run ticks until a thing holds; throws if it never does. Gives the ticks run. */
export function until(f: LordFixture, holds: () => boolean, what: string): number {
  // Long enough for many loops of a lord: a limit of the test, no number of the game.
  const limit = f.ctx.ticks(f.data.number('lord_level_length_s'));
  for (let i = 0; i < limit; i++) {
    if (holds()) return i;
    tick(f);
  }
  throw new Error(`never reached: ${what}`);
}

export function lordBody(f: LordFixture): Enemy {
  const e = f.state.enemies.find((x) => x.id === f.state.boss!.enemyId);
  if (!e) throw new Error('the lord has no body');
  return e;
}

/** Start the entrance and run to the tick the ring locks. Gives the lord's body. */
export function enter(f: LordFixture): Enemy {
  warn(f);
  until(f, () => f.state.boss!.stage === 'fight', 'the ring locks');
  return lordBody(f);
}

/** Run to a step of a card (by its code), in the phase the fight is in. */
export function untilStep(f: LordFixture, step: LordStep, card?: string): void {
  until(f, () => own(f).step === step && (card === undefined || own(f).card === card), `${card ?? ''} ${step}`);
}

export function hit(f: LordFixture, amount: number): EnemyHitResult {
  const body = lordBody(f);
  const h: EnemyHit = { enemyId: body.id, amount, weapon: TEST_WEAPON, crit: false };
  return f.modules.boss.damage(f.state, f.ctx, body, h);
}

/** Hit the lord down to the gate of the phase he is in (or to nothing in his last). */
export function toGate(f: LordFixture): EnemyHitResult {
  const body = lordBody(f);
  const k = kit(f);
  // More than what is left above the gate: the frame must stop the damage at the gate.
  return hit(f, body.hp - gateHealth(body.maxHp, own(f).phase, k.phases) + body.maxHp);
}

/** Bring the fight to the first tell of a phase (from 1): through each gate and its break. */
export function toPhase(f: LordFixture, phase: number): void {
  while (own(f).phase < phase) {
    const from = own(f).phase;
    if (own(f).step === 'break') until(f, () => own(f).step !== 'break', 'the break ends');
    toGate(f);
    until(f, () => own(f).step !== 'break', 'the break ends');
    // A pass that brings no gate runs no tick either (the hit dealt nothing, no break began), so the next
    // would be the same for ever and no time limit ends a loop with no tick in it: said in words instead.
    if (own(f).phase === from) throw new Error(`no gate reached from phase ${from}: the lord could not be hit (step ${own(f).step})`);
  }
}

export function rideTo(f: LordFixture, pos: Vec): void {
  f.state.rider.prev = { ...pos };
  f.state.rider.pos = { ...pos };
}

/** The rider at a distance from the lord, at an angle round him. */
export function rideRound(f: LordFixture, away: number, angle: number): void {
  const b = lordBody(f).pos;
  rideTo(f, { x: b.x + Math.cos(angle) * away, y: b.y + Math.sin(angle) * away });
}

/**
 * The hazards of the lord that stand (tell or live) and can hurt: his danger marks. A hazard with an effect
 * never hurts and is no danger mark (types.ts, H4): his neutral entry marks are read by `neutrals` (O126).
 */
export function hazards(f: LordFixture): Hazard[] {
  const id = f.state.boss!.enemyId;
  return f.state.hazards.filter((h) => h.ownerId === id && h.phase !== 'spent' && h.effect === undefined);
}

/** The hazards of the lord that stand and hurt nobody (Hazard.effect written): his neutral marks. */
export function neutrals(f: LordFixture): Hazard[] {
  const id = f.state.boss!.enemyId;
  return f.state.hazards.filter((h) => h.ownerId === id && h.phase !== 'spent' && h.effect !== undefined);
}

export function events<T extends SimEvent['type']>(f: LordFixture, type: T): Extract<SimEvent, { type: T }>[] {
  return f.ctx.events.filter((e): e is Extract<SimEvent, { type: T }> => e.type === type);
}

/** A regular body of the enemies on the field. */
export function regular(f: LordFixture, pos: Vec, form: Enemy['form'] = 'regular'): Enemy {
  const radius = f.data.number('enemy_fodder_body_radius_L');
  const body = f.data.tables.rosters.find((l) => l.number === f.land)!.bodies[0]!;
  const group = Object.values(f.data.tables.catalogue).find((g) => g.order.some((id) => g.items[id]!['Shown name']?.raw === body.name))!;
  const id = group.order.find((x) => group.items[x]!['Shown name']?.raw === body.name)!;
  return addEnemy(f.state, {
    body: id, role: 'Swarmer', hpClass: 'Fodder', form, owner: 'enemies',
    pos: { ...pos }, prev: { ...pos }, vel: { x: 0, y: 0 }, radius, hurtRadius: radius, hp: 1, maxHp: 1,
    spawnTick: 0, onScreenTick: -1, targetable: true, contact: true, contactClass: 'Graze', slowMult: 1, stunUntil: 0,
    carriesGold: true, gone: false, status: {}, ai: {},
  });
}

/** The steps the lord went through, each with its card and its ticks, until a thing holds. */
export interface StepLine {
  step: LordStep;
  card: string;
  phase: number;
  slot: number;
  loop: number;
  open: boolean;
  ticks: number;
}

export function stepLog(f: LordFixture, stop: () => boolean): StepLine[] {
  const log: (StepLine & { key: string })[] = [];
  const limit = f.ctx.ticks(f.data.number('lord_level_length_s'));
  for (let i = 0; i < limit && !stop(); i++) {
    const o = own(f);
    const key = `${o.phase}/${o.loop}/${o.slot}/${o.step}/${o.card}`;
    const last = log[log.length - 1];
    if (last && last.key === key) last.ticks += 1;
    else log.push({ step: o.step, card: o.card, phase: o.phase, slot: o.slot, loop: o.loop, open: f.state.boss!.open, ticks: 1, key });
    if (log[log.length - 1]!.step === 'recovery' && f.state.boss!.open) log[log.length - 1]!.open = true;
    tick(f);
  }
  return log;
}
