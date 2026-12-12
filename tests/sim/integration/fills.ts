// The bed's watch of contract 3's fills (src/sim/contract/README.md, "Contract 3", "What each owner fills").
// Contract 3 cut the words; each owner fills his own in a later rev. This watch holds each fill to the line
// of the contract that words it, at every tick of a whole run, from the tick the owner first writes it: a
// thing no owner has written yet is at rest and gives no fault, so the bed stays green until a fill is wrong.
// Nothing here mends a module. No number of the game is typed here.
import { PI } from '../../../src/core/math';
import {
  ATTACK_BEATS, CONTRACT_3_EVENTS, ENEMY_BEATS, LAID_STATUSES, NO_TICK, PROP_CLASSES, WEAPON_BEATS, killKind,
} from '../../../src/sim/index';
import type { SimEvent, State } from '../../../src/sim/index';
import { settingNumber } from '../../../src/data/index';

/** What the watch keeps from one tick to the next. */
export interface FillWatch {
  extraTryUsed: boolean;
  rises: number;
  firstSteerTick: number;
  /** A cleared prop's id with the tick it was cleared at, as the list first said it. */
  cleared: Map<number, number>;
  /** The fight watched (BossFight.fight), with its phase and its escape clock as they last stood; null outside a fight. */
  fight: { fight: number; phase: number | null; escapeLeft: number | null } | null;
}

export function newFillWatch(state: State): FillWatch {
  return { extraTryUsed: state.run.extraTryUsed, rises: state.stats.rises, firstSteerTick: state.stats.firstSteerTick, cleared: new Map(), fight: null };
}

/** The fills a run has shown, by their names: how many ticks each stood written, and each new event by its count. */
export interface FillFacts {
  written: Record<string, number>;
  events: Record<string, number>;
}

export function newFillFacts(): FillFacts {
  return { written: {}, events: {} };
}

/**
 * The name, in `written`, of the ticks on which a barrier with no end stood (its `until` the greatest whole
 * number: the thing the guard S2 watches). Read by the rides of no-end-ride.ts.
 */
export const NO_END_FACT = 'a barrier with no end';

/**
 * The name, in `written`, of the ticks on which a Thorn Stake stood (a barrier that says the word 'stake':
 * the thing the guard S3 counts). Read by barrier-stakes.test.ts.
 */
export const STAKES_FACT = 'a Thorn Stake';

const NEW_EVENTS: readonly string[] = CONTRACT_3_EVENTS;

function whole(n: number): boolean {
  return Number.isInteger(n);
}

function bump(counts: Record<string, number>, key: string): void {
  counts[key] = (counts[key] ?? 0) + 1;
}

function among(list: readonly string[], word: string): boolean {
  return list.includes(word);
}

/**
 * Every fault of contract 3's fills after one call of step(). `worldTick` is the report's: whether the
 * world's steps ran. `pickupBefore` is state.nextId.pickup as it stood before the call: a pickup with an id
 * at or past it was laid in this tick.
 */
export function fillFaults(events: readonly SimEvent[], state: State, worldTick: boolean, watch: FillWatch, facts: FillFacts, pickupBefore: number): string[] {
  const faults: string[] = [];
  const tick = state.clock.tick;

  // The events: each closed list holds its word (events.ts), and a body that pays nothing left nothing.
  let revived = 0;
  for (const event of events) {
    if (among(NEW_EVENTS, event.type)) bump(facts.events, event.type);
    if (event.type === 'revived') revived += 1;
    if (event.type === 'attackBeat' && !among(ATTACK_BEATS, event.beat)) faults.push(`attackBeat of ${event.attack} carries the beat ${String(event.beat)}, no word of ATTACK_BEATS`);
    if (event.type === 'enemyBeat' && !among(ENEMY_BEATS, event.beat)) faults.push(`enemyBeat of enemy ${event.id} carries the beat ${String(event.beat)}, no word of ENEMY_BEATS`);
    if (event.type === 'weaponFired' && !among(WEAPON_BEATS, event.beat)) faults.push(`weaponFired of ${event.weapon} carries the beat ${String(event.beat)}, no word of WEAPON_BEATS`);
    // T52: a way told is a number of a sector's dir (events.ts, the sentence beside weaponFired: "from -PI to PI").
    if (event.type === 'weaponFired' && event.way !== undefined && !(event.way >= -PI && event.way <= PI)) faults.push(`weaponFired of ${event.weapon} on the beat ${String(event.beat)} carries the way ${String(event.way)}, no number from -PI to PI`);
    if (event.type === 'statusLaid' && !among(LAID_STATUSES, event.status)) faults.push(`statusLaid on enemy ${event.id} carries the status ${String(event.status)}, no word of LAID_STATUSES`);
    if (event.type === 'lordPhase') {
      if (!whole(event.phase)) faults.push(`lordPhase carries the phase ${event.phase}`);
      const fight = state.boss;
      if (fight !== null && fight.fight === event.fight && fight.phase !== undefined && fight.phase !== event.phase) {
        faults.push(`lordPhase says the phase ${event.phase} was entered and the fight stands in phase ${fight.phase}`);
      }
    }
    // E2 and B15 (types.ts, EnemyForm): a child and a part pay no experience, no gold and no chest.
    if (event.type === 'enemyKilled' && (event.form === 'child' || event.form === 'part') && killKind(event) !== 'removal') {
      const here = (pos: { x: number; y: number }): boolean => pos.x === event.pos.x && pos.y === event.pos.y;
      for (const pickup of state.field.pickups) if (pickup.id >= pickupBefore && here(pickup.pos)) faults.push(`the killed ${event.form} ${event.id} left the pickup ${pickup.id} (${pickup.kind})`);
      for (const other of events) if (other.type === 'chestDropped' && other.tick === event.tick && here(other.pos)) faults.push(`the killed ${event.form} ${event.id} dropped the chest ${other.id}`);
    }
  }

  // R1: the run's one extra try, once used, stays used.
  if (watch.extraTryUsed && !state.run.extraTryUsed) faults.push('run.extraTryUsed went back to false');
  watch.extraTryUsed = state.run.extraTryUsed;
  if (state.run.extraTryUsed) bump(facts.written, 'run.extraTryUsed');

  // R4: the rider adds one at each rise. Held from the first tick the count stands off its rest.
  // PICK (src/sim/contract/types.ts, Stats.rises, "the rider adds one at each rise", names no event): a rise
  // is read here as one event `revived` of the same call, the event the rider sends at a rise. To undo: drop
  // the second test below.
  const rises = state.stats.rises;
  if (!whole(rises) || rises < watch.rises) faults.push(`stats.rises went from ${watch.rises} to ${rises}`);
  else if ((rises > 0 || watch.rises > 0) && rises - watch.rises !== revived) faults.push(`stats.rises rose by ${rises - watch.rises} in a tick with ${revived} events revived`);
  watch.rises = rises;
  if (rises > 0) bump(facts.written, 'stats.rises');

  // G3: the tick of the first steering that moved the knight, written once.
  const steer = state.stats.firstSteerTick;
  if (steer !== NO_TICK && (!whole(steer) || steer < 0 || steer > tick)) faults.push(`stats.firstSteerTick is ${steer} at the tick ${tick}`);
  if (watch.firstSteerTick !== NO_TICK && steer !== watch.firstSteerTick) faults.push(`stats.firstSteerTick went from ${watch.firstSteerTick} to ${steer}`);
  watch.firstSteerTick = steer;
  if (steer !== NO_TICK) bump(facts.written, 'stats.firstSteerTick');

  // R5: the revive's own safety is a tick, 0 when none.
  if (!whole(state.rider.reviveSafetyUntil) || state.rider.reviveSafetyUntil < 0) faults.push(`rider.reviveSafetyUntil is ${state.rider.reviveSafetyUntil}`);
  if (state.rider.reviveSafetyUntil > 0) bump(facts.written, 'rider.reviveSafetyUntil');

  // W1: the weapons' shapes, each with an id of its own.
  if (state.shapes.length > 0) {
    bump(facts.written, 'state.shapes');
    if (new Set(state.shapes.map((s) => s.id)).size !== state.shapes.length) faults.push('two of state.shapes share an id');
    for (const shape of state.shapes) if (!whole(shape.id) || !whole(shape.from) || !whole(shape.until)) faults.push(`the weapon shape ${shape.id} of ${shape.weapon} stands from ${shape.from} until ${shape.until}`);
  }

  // Addendum 009 (S5): a cleared prop is one of the three classes, was cleared at a tick that has run, and
  // stays cleared at that same tick whenever the list holds it again.
  const solids = state.field.solids ?? [];
  let cleared = 0;
  for (const solid of solids) {
    const known = watch.cleared.get(solid.id);
    if (solid.clearedAt === undefined) {
      if (known !== undefined) faults.push(`the solid ${solid.id}, cleared at the tick ${known}, stands in the list uncleared`);
      continue;
    }
    cleared += 1;
    if (!whole(solid.clearedAt) || solid.clearedAt < 0 || solid.clearedAt > tick) faults.push(`the solid ${solid.id} says it was cleared at the tick ${solid.clearedAt}, at the tick ${tick}`);
    if (!PROP_CLASSES.some((c) => c === solid.class)) faults.push(`the solid ${solid.id} of the class ${solid.class} was cleared, and a lord's ring clears props only`);
    if (known === undefined) watch.cleared.set(solid.id, solid.clearedAt);
    else if (known !== solid.clearedAt) faults.push(`the solid ${solid.id} was cleared at the tick ${known} and now says ${solid.clearedAt}`);
  }
  if (cleared > 0) bump(facts.written, 'Solid.clearedAt');

  // S1: a barrier is of the class 'barrier', its id is no solid's and no other barrier's, and the field has
  // taken it off in step 15 of the first tick at or past its `until`.
  const barriers = state.field.barriers ?? [];
  if (barriers.length > 0) {
    bump(facts.written, 'field.barriers');
    if (barriers.some((barrier) => barrier.until === Number.MAX_SAFE_INTEGER)) bump(facts.written, NO_END_FACT);
    const ids = new Set<number>();
    for (const barrier of barriers) {
      if (barrier.class !== 'barrier') faults.push(`the barrier ${barrier.id} is of the class ${String(barrier.class)}`);
      if (ids.has(barrier.id) || solids.some((s) => s.id === barrier.id)) faults.push(`the barrier ${barrier.id} shares its id`);
      ids.add(barrier.id);
      if (!whole(barrier.until) || (worldTick && barrier.until <= tick)) faults.push(`the barrier ${barrier.id} stands after the tick ${tick} with its until at ${barrier.until}`);
      // S2 (row O1991; the lead's yes of Dec 8, 2026, 4:35 AM MT): a barrier with no end, its `until` the
      // greatest whole number, is lowered by its maker's own hand and at no tick of the field's (S1 above
      // never sees it). Once the body its `ownerId` names is listed no more, nobody is left to lower it.
      // Asked on every tick, the settling too: no step of the settling takes a barrier off.
      // PICK (game-plan/ENEMIES-bosses.md l.161, "When a boss dies, everything it made is cleared at once",
      // names no tick for a body that is listed no more, and game-plan/boss-cards/LA7-gloaming-glade.md
      // l.54 and l.56 name no tick the stone leaves the floor): the watch reads "no end" as that greatest
      // number and "its maker gone" as no body of that id in the list, the last moment the plan can mean;
      // a maker dead and still listed is not asked for. To undo: the one line below.
      if (barrier.until === Number.MAX_SAFE_INTEGER && barrier.ownerId !== undefined && !state.enemies.some((e) => e.id === barrier.ownerId)) faults.push(`the barrier ${barrier.id} has no end and its maker, the body ${barrier.ownerId}, is no longer listed`);
      // S2, the maker's name (row O2071, "a no-end barrier that names no maker"; my line to the lead of
      // Dec 9, 2026, 5:16 AM MT): the line above can hold a barrier to its maker only where it names one.
      // PICK (game-plan/ENEMIES-bosses.md l.161, "When a boss dies, everything it made is cleared at once",
      // does not say how a thing is known for its maker's, and the contract's Barrier.ownerId is optional,
      // src/sim/contract/types.ts l.1831 to l.1832): a barrier with no end that a body's module owns
      // ('boss', 'enemies') names the body that will lower it; one of the field's or the director's has
      // no body to name and is not asked for. To undo: the one line below.
      if (barrier.until === Number.MAX_SAFE_INTEGER && barrier.ownerId === undefined && (barrier.owner === 'boss' || barrier.owner === 'enemies')) faults.push(`the barrier ${barrier.id} of the module ${barrier.owner} has no end and names no maker`);
    }
    // S3 (row O1991, "a second barrier where one should stand"): S1 and S2 count nothing, so a maker that
    // raised its solids twice over, the first not yet down, would stand a second wall and no line above
    // would speak. The plan names one count that the data holds, and the watch holds that one: the Briar
    // Huntmistress's Thorn Stakes (game-plan/boss-cards/LA2-blackwood-weald.md l.60:
    // "`huntmistress.stake_count` = 2 max ... Only one tether can exist"). A stake is a barrier that says
    // the word (Barrier.what, T49). Asked on every tick, the settling too.
    // PICK (the card names one Huntmistress and no second): the count is of the stakes that name one maker;
    // those that name none are counted together. To undo: count every stake of the field.
    // NOT HELD: the count of any other kind: a word of its card and no key of the data.
    const stakes = new Map<number | undefined, number>();
    for (const barrier of barriers) if (barrier.what === 'stake') stakes.set(barrier.ownerId, (stakes.get(barrier.ownerId) ?? 0) + 1);
    if (stakes.size > 0) {
      bump(facts.written, STAKES_FACT);
      const most = settingNumber('huntmistress.stake_count');
      for (const [maker, count] of stakes) {
        if (count > most) faults.push(`${maker === undefined ? 'no maker is named by' : `the body ${maker} is named by`} ${count} stakes that stand at the tick ${tick}, and the plan's count of them is ${most}`);
      }
    }
  }

  // B15, and contract 3A3 for a part of the enemies: a part has no contact, whoever owns it; an enemies'
  // part names the body that holds it in `parent`, and that body is no part itself.
  let parts = 0;
  for (const enemy of state.enemies) {
    if (enemy.form !== 'part') continue;
    parts += 1;
    if (enemy.contact) faults.push(`the part ${enemy.id} (${enemy.body}) has contact`);
    if (enemy.owner !== 'enemies') continue;
    if (enemy.parent === undefined) faults.push(`the enemies' part ${enemy.id} (${enemy.body}) names no holder in parent`);
    else if (state.enemies.some((e) => e.id === enemy.parent && e.form === 'part')) faults.push(`the enemies' part ${enemy.id} (${enemy.body}) is held by the part ${enemy.parent}`);
  }
  if (parts > 0) bump(facts.written, "form 'part'");
  if (state.enemies.some((e) => e.form === 'child')) bump(facts.written, "form 'child'");

  // The fight: B1 (the phase, from 1 to its count), B5 (the escape clock counts down or stands), B10 (the
  // bodies of the one bar in id order, the fight's own among them, no helper), B14 (the figures in id order).
  // PICK (game-plan/ENEMIES-lords.md l.38, "No refill or bypass", and l.870, a revive "returns to the same
  // phase's first slot", say no word of a phase entered again): a fight's phase never goes back. To undo:
  // drop the test of `last.phase` below.
  const fight = state.boss;
  if (fight === null) {
    watch.fight = null;
  } else {
    const last = watch.fight !== null && watch.fight.fight === fight.fight ? watch.fight : null;
    if (fight.phase !== undefined) {
      bump(facts.written, 'fight.phase');
      const phases = fight.phases ?? fight.phase;
      if (!whole(fight.phase) || !whole(phases) || fight.phase > phases) faults.push(`the fight stands in phase ${fight.phase} of ${phases}`);
      if (last !== null && last.phase !== null && fight.phase < last.phase) faults.push(`the fight's phase went back from ${last.phase} to ${fight.phase}`);
    }
    if (fight.escapeLeft !== undefined) {
      bump(facts.written, 'fight.escapeLeft');
      if (!whole(fight.escapeLeft) || fight.escapeLeft < 0) faults.push(`the fight's escape clock stands at ${fight.escapeLeft}`);
      if (last !== null && last.escapeLeft !== null && fight.escapeLeft > last.escapeLeft) faults.push(`the fight's escape clock rose from ${last.escapeLeft} to ${fight.escapeLeft}`);
    }
    if (fight.enemyIds !== undefined) {
      bump(facts.written, 'fight.enemyIds');
      const ids = fight.enemyIds;
      if (ids.some((id, i) => i > 0 && id <= ids[i - 1]!)) faults.push(`fight.enemyIds is not in id order: ${ids.join(', ')}`);
      if (fight.enemyId >= 0 && !ids.includes(fight.enemyId)) faults.push(`fight.enemyIds (${ids.join(', ')}) does not hold the fight's enemyId ${fight.enemyId}`);
      for (const enemy of state.enemies) if (enemy.form === 'helper' && ids.includes(enemy.id)) faults.push(`fight.enemyIds holds the helper ${enemy.id}`);
    }
    if (fight.figures !== undefined && fight.figures.length > 0) {
      bump(facts.written, 'fight.figures');
      const figures = fight.figures;
      if (figures.some((f, i) => i > 0 && f.id <= figures[i - 1]!.id)) faults.push(`fight.figures is not in id order: ${figures.map((f) => f.id).join(', ')}`);
      for (const figure of fight.figures) if (figure.until < figure.since) faults.push(`the figure ${figure.id} ends at ${figure.until} before it begins at ${figure.since}`);
    }
    watch.fight = { fight: fight.fight, phase: fight.phase ?? null, escapeLeft: fight.escapeLeft ?? null };
  }
  return faults;
}

/** The fills of a run in one line for the bed's print. */
export function fillLine(facts: FillFacts): string {
  const list = (counts: Record<string, number>, unit: string): string => Object.entries(counts).map(([k, v]) => `${k} ${v}${unit}`).join(', ') || 'none';
  return `  contract 3: its events sent: ${list(facts.events, '')}; its fields written (ticks): ${list(facts.written, '')}`;
}
