// The ground of the lords' union tests (union-gate-dots.test.ts, union-regen-held.test.ts, tick-state9.test.ts): a lord's fight in
// the REAL loop, `createSim` with `buildModules()`, so that the lords' frame, the weapons' status bag and the
// rider's own regen are the built ones and none a stand-in (the lead's mails of Dec 4, 2026, 1:36 and 2:25 PM
// MT: "the union's test kept in the tree, both probes"). The lords' other tests ride a fixture with stand-ins
// (helpers.ts); what they keep is the lords' half alone.
// No number of the game is typed here: every one is read from the data by its name.
import { buildData, buildModules, createSim, firstRideStart } from '../../../../src/sim/index';
import type { LevelId, SimEvent } from '../../../../src/sim/index';
import { STEER_GRID } from '../../../../src/sim/contract/index';
import type { Enemy, InputBody, Slot } from '../../../../src/sim/contract/index';
import { hasLord, isLordFight, lordKit, lordOwn, lordSection } from '../../../../src/sim/boss/lords/index';
import { AwayRider } from '../../integration/bed';

export const data = buildData();

/** The seed of every ride of these files: the day they were written. A test's own number. */
export const SEED = 20261204;

/**
 * The most ticks a ride may take to reach a thing it rides to (the lord at his lock, the end of a break, a
 * card); past it the ride throws. PICK (no line of the plan): the cap of rooted.test.ts. A test's own number.
 */
export const REACH_CAP = 20_000;

/** The lands that have a lord, by the lords' own word. */
export const LANDS: number[] = [];
for (let land = 1; hasLord(land); land++) LANDS.push(land);

/** The land whose lord has a card by this name as a phase's one-time entry card (ENEMIES-lords.md, Fight order). */
export function landOfEntryCard(card: string): number {
  const land = LANDS.find((n) => lordSection(data, n).entry.includes(card));
  if (land === undefined) throw new Error(`no lord's Fight order names ${card} an entry card`);
  return land;
}

/** How the knight is steered on a tick: away from the ring's middle, towards it, not at all, or straight at a place. */
export type Way = 'out' | 'in' | 'still' | { x: number; y: number };

export interface LordRide {
  sim: ReturnType<typeof createSim>;
  state: ReturnType<typeof createSim>['state'];
  ctx: ReturnType<typeof createSim>['ctx'];
  land: number;
  /** The phases of this lord, by his kit. */
  phases: number;
  /** The knight's first weapon's slot, kept for a status laid by the weapons' own word; his weapons are taken away. */
  slot: Slot;
  /** Every event the loop has said on this ride, in order. */
  events: SimEvent[];
  /** The health the knight is set to before every tick. */
  held(): number;
  /** One tick of the real loop. The knight's health is set to `held()` before it; his health after it is said. */
  step(way?: Way): number;
  /** The lord's body. */
  body(): Enemy;
  /** The lords' own of the fight. */
  own(): ReturnType<typeof lordOwn>;
  /** A hit of his whole health, by the boss's own damage: it reaches the next gate, or is turned away. */
  strike(): void;
  /** Ticks until the thing holds; throws past REACH_CAP. Says the ticks ridden. */
  until(holds: () => boolean, what: string, way?: Way): number;
}

/**
 * A lord's fight of a land at his lock, in the real loop: the level's fights before his are told done, the
 * wave's clock stands one tick before his, and the loop is stepped until he can be aimed at.
 * `share` is the share of his whole health the knight is set to before every tick (1: he never falls; less:
 * what mends by time shows as a health above it after the tick). `ranks` are permanent upgrades of the start.
 * `upTo` 'entrance' stops the ride on the first tick his body is on the field, in his entrance, no target yet.
 * `more` is laid over the ride's start, last (the field zoom's start value of a ride: pikes-ground-step.test.ts);
 * with none the start is as it was, key for key.
 */
export function lordRide(land: number, share: number, ranks: Record<string, number> = {}, upTo: 'lock' | 'entrance' = 'lock', more: Partial<ReturnType<typeof firstRideStart>> = {}): LordRide {
  const id = `LA${land}.10` as LevelId;
  const level = data.level(id);
  const lordAt = level.fights.findIndex((x) => x.row.lord === true);
  const first = firstRideStart(data);
  const sim = createSim({ ...first, permanentRanks: { ...first.permanentRanks, ...ranks }, level: id, firstRun: false, ...more }, SEED, 'computer', buildModules());
  const { state, ctx } = sim;
  state.fightsDone = level.fights.map((_, i) => i).filter((i) => i < lordAt);
  state.clock.wave = ctx.ticks(level.fights[lordAt]!.atS) - 1;
  const hands = new AwayRider(SEED, 'far');
  const events: SimEvent[] = [];
  const held = (): number => state.rider.maxHp * share;
  const find = (): Enemy | undefined => {
    const fight = state.boss;
    return fight === null ? undefined : state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
  };
  const step = (way: Way = 'still'): number => {
    state.rider.hp = held();
    let inputs: InputBody[] = [];
    const ring = state.boss?.ring;
    if (state.run.overlay !== null) inputs = hands.inputs(state);
    else if (way !== 'still' && (ring || typeof way === 'object')) {
      const sign = way === 'in' ? -1 : 1;
      const from = typeof way === 'object' ? state.rider.pos : ring!;
      const to = typeof way === 'object' ? way : state.rider.pos;
      let dx = (to.x - from.x) * sign;
      let dy = (to.y - from.y) * sign;
      let d = Math.sqrt(dx * dx + dy * dy);
      // A knight on the very middle has no way out of his own: the ring's own first bearing.
      if (d === 0) { dx = 1; dy = 0; d = 1; }
      inputs = [{ type: 'steer', x: Math.round((dx / d) * STEER_GRID) + 0, y: Math.round((dy / d) * STEER_GRID) + 0 }];
    }
    events.push(...sim.step(inputs).events);
    return state.rider.hp;
  };
  const until = (holds: () => boolean, what: string, way: Way = 'still'): number => {
    for (let i = 0; i <= REACH_CAP; i++) {
      if (holds()) return i;
      step(way);
    }
    throw new Error(`land ${land}: ${what} was not reached in ${REACH_CAP} ticks`);
  };
  until(() => {
    const b = find();
    if (state.boss === null || !isLordFight(state.boss) || b === undefined) return false;
    if (upTo === 'entrance') return true;
    return state.boss.stage === 'fight' && b.targetable;
  }, upTo === 'entrance' ? 'the lord\'s body on the field' : 'the lord at his lock, a target');
  // Nothing but the test hits him from here on: the knight's own weapons are taken away, the first one's slot kept.
  const slot = state.build.weapons[0]!;
  state.build.weapons = [];
  const body = (): Enemy => {
    const b = find();
    if (!b) throw new Error(`land ${land}: the lord's body is not on the field`);
    return b;
  };
  return {
    sim, state, ctx, land, slot, events, held, step, body, until,
    phases: lordKit(data, land).phases,
    own: () => lordOwn(state.boss!),
    strike: () => {
      const b = body();
      sim.modules.boss.damage(state, ctx, b, { enemyId: b.id, amount: b.maxHp, weapon: null, crit: false });
    },
  };
}
