// Made events of the rules for the sound's tests: for a trigger of today and a key, the events that carry it.
// The ids, the amounts and the ticks here are the test's own; no number of the game is among them.
import { dataTable, settingNumber, settingNumbers } from '../../src/data/index';
import { BARRIER_ENDS, ticksOf } from '../../src/sim/index';
import type { DamageClass, EndRoute, EnemyForm, RunStart, SimEvent } from '../../src/sim/index';
import { mutationId } from '../../src/sim/weapons/frame';
import { ANY, KEY_JOIN, landOf } from '../../src/sound/index';
import type { TriggerName } from '../../src/sound/index';

const TICK = 0;
const BODY_NO = 1;
const FIGHT_NO = 1;
const AMOUNT = 1;
const AT = { x: 0, y: 0 };
/** The contract's slot of a weapon that is no slot's: a line of the mount's mutations. */
const NO_SLOT = -1;
/** The role word a lord's fight carries, and the kind word of a gem. */
const LORD = 'lord';
const GEM = 'gem';

type Of<T extends SimEvent['type']> = Extract<SimEvent, { type: T }>;

/**
 * Every event name of the contract, held whole by tsc: a name the contract gains is missing here until it is
 * written, and a name it loses is one too many. The sound's count makes one event of each.
 */
const EVERY_EVENT: Record<SimEvent['type'], true> = {
  enemySpawned: true, enemyHit: true, enemyKilled: true, riderHit: true, riderHealed: true, pickupCollected: true, xpGained: true,
  levelEarned: true, handOpened: true, toolUsed: true, handPicked: true, handSkipped: true, chestDropped: true, chestOpened: true,
  chestChoice: true, chestRedrawn: true, chestCollected: true, evolved: true, fused: true, mutationStage: true, eliteArrived: true,
  eliteWithdrawn: true, eliteReturned: true, eventStarted: true, bossWarning: true, fieldCleared: true, ringLocked: true, bossOpen: true,
  bossKilled: true, quarterReached: true, checkpoint: true, revivePrompt: true, revived: true, runEnded: true,
  attackBeat: true, enemyBeat: true, hazardEnded: true, bossBeat: true, lordPhase: true, lordKilled: true, bossEscaped: true,
  ringChanged: true, ringFell: true, weaponFired: true, statusLaid: true, riderMoved: true, riderTurned: true, riderBumped: true,
  propBroken: true, itemDropped: true, freezeEnded: true, auraEnded: true, landRuleMet: true, eventNotHeld: true,
  barrierEnded: true, holdReleased: true,
};
export const EVENT_NAMES = Object.keys(EVERY_EVENT) as SimEvent['type'][];

/** The line and the stage of the mount's mutations a stage's id names; null for an id of no stage. */
function stageOf(id: string): { line: string; stage: number } | null {
  const table = dataTable('mutations');
  for (const line of table.order) {
    const stage = table.rows[line]!.stages?.find((of) => of.id === id);
    if (stage) return { line, stage: stage.stage };
  }
  return null;
}

/** A weapon's named moment; for the id of a mutation's stage, the stage gained and then the line's moment. */
function fired(weapon: string, beat: string, last?: boolean): SimEvent[] {
  const of = stageOf(weapon);
  const event = (slot: number, by: string): SimEvent =>
    ({ type: 'weaponFired', slot, weapon: by, form: 'base', beat: beat as Of<'weaponFired'>['beat'], pos: AT, tick: TICK, ...(last ? { last } : {}) });
  if (of === null) return [event(0, weapon)];
  return [{ type: 'mutationStage', element: of.line, stage: of.stage, tick: TICK }, event(NO_SLOT, mutationId(of.line))];
}
/** What stands in a made event where the key says `*`: any word. */
export const ANY_WORD = 'any';

const spawn = (body: string, form: EnemyForm = 'regular'): SimEvent => ({ type: 'enemySpawned', id: BODY_NO, body, form, pos: AT, tick: TICK });
const hit = (weapon: string, more: { crit?: boolean; smite?: boolean; guarded?: boolean } = {}): SimEvent =>
  ({ type: 'enemyHit', id: BODY_NO, weapon, amount: AMOUNT, crit: false, pos: AT, tick: TICK, ...more });
const kill = (body: string, form: EnemyForm, weapon: string | null, credit = true): SimEvent =>
  ({ type: 'enemyKilled', id: BODY_NO, body, form, weapon, credit, pos: AT, tick: TICK });
const warning = (card: string, more: { role?: string; dread?: boolean } = {}): SimEvent => ({ type: 'bossWarning', fight: FIGHT_NO, card, tick: TICK, ...more });
const hand = (): SimEvent => ({ type: 'handOpened', handNo: FIGHT_NO, cards: [], tick: TICK });

export interface Made {
  start: RunStart;
  events: SimEvent[];
}

/** The events that carry a trigger of today with a key, on a start that fits it; null for a trigger no event of today carries. */
export function madeFor(trigger: TriggerName, key: string, start: RunStart): Made | null {
  const parts = key.split(KEY_JOIN).map((part) => (part === ANY ? ANY_WORD : part));
  const k = parts[0]!;
  const on = (land: string): RunStart => ({ ...start, level: start.level.replace(landOf(start.level), land) as RunStart['level'] });
  const made = (...events: SimEvent[]): Made => ({ start, events });
  switch (trigger) {
    case 'runBegins': return made();
    case 'runBegins.land': return { start: on(k), events: [] };
    case 'weaponCarried': return made(hit(k));
    case 'enemySpawned.body': return made(spawn(k));
    case 'enemySpawned.form': return made(spawn(ANY_WORD, k as EnemyForm));
    case 'enemyHit.body': return made(spawn(k), hit(ANY_WORD));
    case 'enemyHit.form': return made(spawn(ANY_WORD, k as EnemyForm), hit(ANY_WORD));
    case 'enemyHit.weapon': return made(spawn(ANY_WORD), hit(k));
    case 'enemyHit.crit': return made(spawn(ANY_WORD), hit(ANY_WORD, { crit: true }));
    case 'enemyHit.smite': return made(spawn(ANY_WORD), hit(ANY_WORD, { smite: true }));
    case 'enemyHit.guarded': return made(spawn(k), hit(ANY_WORD, { guarded: true }));
    case 'enemyKilled.body': return made(kill(k, 'regular', null));
    case 'enemyKilled.form': return made(kill(ANY_WORD, k as EnemyForm, null));
    case 'enemyKilled.weapon': return made(kill(ANY_WORD, 'regular', k));
    case 'riderHit': return made({ type: 'riderHit', class: k as DamageClass, raw: AMOUNT, taken: AMOUNT, attack: ANY_WORD, from: BODY_NO, tick: TICK });
    case 'riderHealed': return made({ type: 'riderHealed', amount: AMOUNT, source: k, tick: TICK });
    case 'pickupCollected': return made({ type: 'pickupCollected', kind: k, amount: AMOUNT, pos: AT, tick: TICK });
    case 'handOpened': return made({ type: 'levelEarned', level: AMOUNT, tick: TICK }, hand());
    case 'handOpened.chain': return made({ type: 'levelEarned', level: AMOUNT, tick: TICK }, hand(), hand());
    case 'handPicked':
      return made({ type: 'handPicked', handNo: FIGHT_NO, position: 0, card: { kind: 'relic', item: ANY_WORD, rank: AMOUNT, isNew: true, held: false, guaranteed: false }, tick: TICK });
    case 'toolUsed': return made({ type: 'toolUsed', tool: k as 'reroll' | 'banish' | 'hold', handNo: FIGHT_NO, position: null, tick: TICK });
    case 'handSkipped': return made({ type: 'handSkipped', handNo: FIGHT_NO, xp: AMOUNT, tick: TICK });
    case 'chestDropped': return made({ type: 'chestDropped', id: BODY_NO, source: k as 'elite' | 'boss' | 'war', pos: AT, tick: TICK });
    case 'chestOpened': return made({ type: 'chestOpened', id: BODY_NO, count: AMOUNT, tick: TICK });
    case 'chestRedrawn': return made({ type: 'chestRedrawn', id: BODY_NO, redraw: AMOUNT, tick: TICK });
    case 'chestCollected': return made({ type: 'chestCollected', id: BODY_NO, places: [], gold: AMOUNT, tick: TICK });
    case 'evolved': return made({ type: 'evolved', item: ANY_WORD, into: k, tick: TICK });
    case 'fused': return made({ type: 'fused', parents: [], into: k, tick: TICK });
    case 'mutationStage': return made({ type: 'mutationStage', element: k, stage: AMOUNT, tick: TICK });
    case 'eliteArrived': return made({ type: 'eliteArrived', id: BODY_NO, body: k, slot: AMOUNT, tick: TICK });
    case 'eliteWithdrawn': return made({ type: 'eliteWithdrawn', id: BODY_NO, body: ANY_WORD, hp: AMOUNT, tick: TICK });
    case 'eliteReturned': return made({ type: 'eliteReturned', id: BODY_NO, body: k, hp: AMOUNT, tick: TICK });
    case 'bossWarning': return made(warning(k));
    case 'bossWarning.land': return { start: on(k), events: [warning(ANY_WORD)] };
    case 'fieldCleared': return made({ type: 'fieldCleared', left: AMOUNT, removed: AMOUNT, tick: TICK });
    case 'ringLocked': return made(warning(k), { type: 'ringLocked', fight: FIGHT_NO, tick: TICK });
    case 'ringLocked.land': return { start: on(k), events: [{ type: 'ringLocked', fight: FIGHT_NO, tick: TICK }] };
    case 'bossOpen': return made(warning(k), { type: 'bossOpen', fight: FIGHT_NO, open: true, tick: TICK });
    case 'bossKilled': return made({ type: 'bossKilled', fight: FIGHT_NO, card: k, last: false, tick: TICK });
    case 'bossKilled.land': return { start: on(k), events: [{ type: 'bossKilled', fight: FIGHT_NO, card: ANY_WORD, last: false, tick: TICK }] };
    case 'bossKilled.last': {
      const fight = FIGHT_NO;
      if (k !== LORD) return made({ type: 'bossKilled', fight, card: ANY_WORD, last: true, tick: TICK });
      const card = 'Castellan Vane';
      const tick = TICK + ticksOf(settingNumber('lord_death_s'));
      return made(
        { type: 'lordKilled', fight, card, land: AMOUNT, mount: null, opensLand: null, tick: TICK },
        { type: 'ringFell', fight, tick },
        { type: 'bossKilled', fight, card, last: true, tick },
      );
    }
    case 'levelGoesOn.land': return { start: on(k), events: [{ type: 'bossKilled', fight: FIGHT_NO, card: ANY_WORD, last: false, tick: TICK }] };
    case 'revivePrompt': return made({ type: 'revivePrompt', tick: TICK });
    case 'revived': return made({ type: 'revived', tick: TICK });
    case 'runEnded': return made({ type: 'runEnded', route: k as EndRoute, bankedGold: AMOUNT, tick: TICK });
    case 'runEnded.mount':
      return { start: { ...start, loadout: { ...start.loadout, mount: parts[1]! } }, events: [{ type: 'runEnded', route: k as EndRoute, bankedGold: AMOUNT, tick: TICK }] };
    // --- the events CONTRACT 3 added ---
    case 'weaponFired': return made(...fired(k, parts[1]!));
    case 'weaponFired.last': return made(...fired(k, 'end', true));
    case 'statusLaid': return made({ type: 'statusLaid', id: BODY_NO, status: k as Of<'statusLaid'>['status'], weapon: ANY_WORD, tick: TICK });
    case 'attackBeat':
      return made({ type: 'attackBeat', id: BODY_NO, hazard: BODY_NO, body: k, attack: parts[1]!, class: 'none', beat: parts[2] as Of<'attackBeat'>['beat'], pos: AT, tick: TICK });
    case 'enemyBeat': return made({ type: 'enemyBeat', id: BODY_NO, body: k, beat: parts[1] as Of<'enemyBeat'>['beat'], tick: TICK });
    case 'hazardEnded': return made({ type: 'hazardEnded', attack: ANY_WORD, hit: false, id: BODY_NO, body: k, tick: TICK });
    case 'hazardEnded.owner': return made({ type: 'hazardEnded', attack: parts[1]!, hit: true, id: BODY_NO, body: k, tick: TICK });
    case 'bossBeat': return made({ type: 'bossBeat', id: BODY_NO, body: k, moment: parts[1]!, tick: TICK });
    case 'bossEscaped': return made({ type: 'bossEscaped', fight: FIGHT_NO, card: k, pos: AT, tick: TICK });
    case 'bossWarning.dread': return made(warning(ANY_WORD, { dread: true }));
    case 'bossWarning.lord': return made(warning(k, { role: LORD }));
    case 'ringLocked.lord': return made(warning(k, { role: LORD }), { type: 'ringLocked', fight: FIGHT_NO, role: LORD, tick: TICK });
    case 'lordPhase': return made({ type: 'lordPhase', fight: FIGHT_NO, card: k, phase: Number(parts[1]) || AMOUNT, tick: TICK });
    case 'lordKilled': return made({ type: 'lordKilled', fight: FIGHT_NO, card: k, land: AMOUNT, mount: null, opensLand: null, tick: TICK });
    case 'ringFell': return made({ type: 'ringFell', fight: FIGHT_NO, tick: TICK });
    case 'riderMoved': return made({ type: 'riderMoved', moving: k === 'moving', tick: TICK });
    case 'riderMoved.mount': return { start: { ...start, loadout: { ...start.loadout, mount: k } }, events: [{ type: 'riderMoved', moving: true, tick: TICK }] };
    case 'riderTurned': return made({ type: 'riderTurned', facing: 1, tick: TICK });
    case 'riderBumped': return made({ type: 'riderBumped', into: k as Of<'riderBumped'>['into'], tick: TICK });
    case 'riderBumped.land': return { start: on(k), events: [{ type: 'riderBumped', into: 'ringWall', tick: TICK }] };
    case 'propBroken': return made({ type: 'propBroken', pos: AT, tick: TICK });
    case 'itemDropped': return made({ type: 'itemDropped', kind: k as Of<'itemDropped'>['kind'], pos: AT, tick: TICK });
    case 'freezeEnded': return made({ type: 'freezeEnded', tick: TICK });
    case 'auraEnded': return made({ type: 'auraEnded', tick: TICK });
    case 'pickupCollected.size': return made({ type: 'pickupCollected', kind: GEM, amount: AMOUNT, pos: AT, size: settingNumbers('gem_tier_breaks').length, tick: TICK });
    case 'eliteArrived.veteran': return made({ type: 'eliteArrived', id: BODY_NO, body: ANY_WORD, slot: AMOUNT, veteran: true, tick: TICK });
    default: return null;
  }
}

/** One made event of each of the contract's event names the made events above do not reach. */
export function theRest(): SimEvent[] {
  return [
    { type: 'xpGained', amount: AMOUNT, source: ANY_WORD, tick: TICK },
    { type: 'chestChoice', id: BODY_NO, choice: null, tick: TICK },
    { type: 'eventStarted', kind: ANY_WORD, tick: TICK },
    { type: 'eventNotHeld', kind: ANY_WORD, why: 'noPlace', tick: TICK },
    { type: 'quarterReached', quarter: AMOUNT, tick: TICK },
    { type: 'checkpoint', why: 'timed' as never, hash: ANY_WORD, tick: TICK },
    kill(ANY_WORD, 'regular', ANY_WORD, false),
    { type: 'bossOpen', fight: FIGHT_NO, open: false, tick: TICK },
    { type: 'ringChanged', fight: FIGHT_NO, r: AMOUNT, tick: TICK },
    { type: 'landRuleMet', land: AMOUNT, tick: TICK },
    // A ring's fall starts no cue: it is the end of the loops a ring holds (src/sound/ends.json).
    { type: 'ringFell', fight: FIGHT_NO, tick: TICK },
    // A barrier's end starts no cue today, by any of its ways: no line of the data hangs on it (the contract's
    // builder asked the row at 11:27 AM, Dec 5; the lead's yes of 11:11 AM to the scene's need of the word).
    ...BARRIER_ENDS.map((how): SimEvent => ({ type: 'barrierEnded', id: BODY_NO, how, pos: AT, tick: TICK })),
    // A Hold let go starts no cue today: no row of the sound's list names it (the contract's builder, row O3218, Dec 11).
    { type: 'holdReleased', item: ANY_WORD, charges: AMOUNT, tick: TICK },
  ];
}
