// Made events of the rules for the sound's tests: for a trigger of today and a key, the events that carry it.
// The ids, the amounts and the ticks here are the test's own; no number of the game is among them.
import type { DamageClass, EndRoute, EnemyForm, RunStart, SimEvent } from '../../src/sim/index';
import { ANY, KEY_JOIN, landOf } from '../../src/sound/index';
import type { TriggerName } from '../../src/sound/index';

const TICK = 0;
const BODY_NO = 1;
const FIGHT_NO = 1;
const AMOUNT = 1;
const AT = { x: 0, y: 0 };
/** What stands in a made event where the key says `*`: any word. */
export const ANY_WORD = 'any';

const spawn = (body: string, form: EnemyForm = 'regular'): SimEvent => ({ type: 'enemySpawned', id: BODY_NO, body, form, pos: AT, tick: TICK });
const hit = (weapon: string, more: { crit?: boolean; smite?: boolean; guarded?: boolean } = {}): SimEvent =>
  ({ type: 'enemyHit', id: BODY_NO, weapon, amount: AMOUNT, crit: false, pos: AT, tick: TICK, ...more });
const kill = (body: string, form: EnemyForm, weapon: string | null, credit = true): SimEvent =>
  ({ type: 'enemyKilled', id: BODY_NO, body, form, weapon, credit, pos: AT, tick: TICK });
const warning = (card: string): SimEvent => ({ type: 'bossWarning', fight: FIGHT_NO, card, tick: TICK });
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
    case 'levelGoesOn.land': return { start: on(k), events: [{ type: 'bossKilled', fight: FIGHT_NO, card: ANY_WORD, last: false, tick: TICK }] };
    case 'revivePrompt': return made({ type: 'revivePrompt', tick: TICK });
    case 'revived': return made({ type: 'revived', tick: TICK });
    case 'runEnded': return made({ type: 'runEnded', route: k as EndRoute, bankedGold: AMOUNT, tick: TICK });
    case 'runEnded.mount':
      return { start: { ...start, loadout: { ...start.loadout, mount: parts[1]! } }, events: [{ type: 'runEnded', route: k as EndRoute, bankedGold: AMOUNT, tick: TICK }] };
    default: return null;
  }
}

/** One made event of each of the contract's event names the made events above do not reach. */
export function theRest(): SimEvent[] {
  return [
    { type: 'xpGained', amount: AMOUNT, source: ANY_WORD, tick: TICK },
    { type: 'chestChoice', id: BODY_NO, choice: null, tick: TICK },
    { type: 'eventStarted', kind: ANY_WORD, tick: TICK },
    { type: 'quarterReached', quarter: AMOUNT, tick: TICK },
    { type: 'checkpoint', why: 'timed' as never, hash: ANY_WORD, tick: TICK },
    kill(ANY_WORD, 'regular', ANY_WORD, false),
    { type: 'bossOpen', fight: FIGHT_NO, open: false, tick: TICK },
  ];
}
