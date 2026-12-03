// From an event of the rules to the signals the sound hears in it.
//
// An event of the contract names a body by its number, a boss by its fight; a cue is keyed by the body's id,
// the card's name, the land. What an event leaves out, this file remembers from the events before it and from
// the run's start, and from nothing else: no state of the rules, no clock, no stream. The same events in the
// same order give the same signals, so the riders count a run headless with the table the app counts with.
import type { DataId, EnemyForm, RunStart, SimEvent } from '../sim/contract/index';
import { KEY_JOIN } from './triggers';
import type { Signal, TriggerName } from './triggers';

/** What the sound remembers of a run. Plain data: it can ride in a save or be made again from the events. */
export interface SoundMemory {
  /** The land's code, "LA1": the part of the level's id before its full stop. */
  land: string;
  /** The mount ridden, by its data id. */
  mount: DataId;
  /** Each body alive, by its number: what it is. */
  bodies: Record<number, { body: DataId; form: EnemyForm }>;
  /** Each boss fight warned of, by its number: the card's shown name. */
  cards: Record<number, string>;
  /** The weapons the knight has carried, by id. */
  carried: DataId[];
  /** True when a level was earned since the last hand opened: the next hand is no link of a chain. */
  earned: boolean;
}

/** The land's code of a level's id: "LA3" of "LA3.7". */
export const landOf = (level: RunStart['level']): string => level.split('.')[0]!;

export function newMemory(start: RunStart): SoundMemory {
  return { land: landOf(start.level), mount: start.loadout.mount, bodies: {}, cards: {}, carried: [], earned: false };
}

const signal = (trigger: TriggerName, ...parts: string[]): Signal => ({ trigger, key: parts.join(KEY_JOIN) });

/** A weapon the knight carries for the first time: its loop starts. */
function carries(memory: SoundMemory, weapon: DataId | null, out: Signal[]): void {
  if (weapon === null || memory.carried.includes(weapon)) return;
  memory.carried.push(weapon);
  out.push(signal('weaponCarried', weapon));
}

/** The signals of the run's beginning: the app's own moment, the land's, and the starter in hand. */
export function signalsOfStart(memory: SoundMemory, start: RunStart): Signal[] {
  const out = [signal('runBegins'), signal('runBegins.land', memory.land)];
  carries(memory, start.loadout.starter, out);
  return out;
}

/** The signals of one event of the rules. It writes what it must remember into `memory`. */
export function signalsOf(event: SimEvent, memory: SoundMemory): Signal[] {
  const out: Signal[] = [];
  switch (event.type) {
    case 'enemySpawned':
      memory.bodies[event.id] = { body: event.body, form: event.form };
      out.push(signal('enemySpawned.body', event.body), signal('enemySpawned.form', event.form));
      break;
    case 'enemyHit': {
      const of = memory.bodies[event.id];
      // A weapon first seen in a hit (a loan, a weapon of a chest) is carried from then.
      carries(memory, event.weapon, out);
      if (event.guarded) {
        // PICK (game-plan/ENEMIES-behaviours.md l.163, and the contract's note on enemyHit: a shield spark and no flinch of
        // the body): a guarded hit sounds as the guard (E050, E051) and not as the body struck.
        if (of) out.push(signal('enemyHit.guarded', of.body));
      } else if (of) out.push(signal('enemyHit.body', of.body), signal('enemyHit.form', of.form));
      out.push(signal('enemyHit.weapon', event.weapon));
      if (event.crit) out.push(signal('enemyHit.crit'));
      if (event.smite) out.push(signal('enemyHit.smite'));
      break;
    }
    case 'enemyKilled':
      delete memory.bodies[event.id];
      // PICK (game-plan/SOUND.md l.1073, B490: "no kills are added"): a removal the rider did not earn (the field's clearing,
      // the level's end) is no fall; `credit` says so.
      if (!event.credit) break;
      out.push(signal('enemyKilled.body', event.body), signal('enemyKilled.form', event.form));
      if (event.weapon !== null) out.push(signal('enemyKilled.weapon', event.weapon));
      break;
    case 'riderHit':
      out.push(signal('riderHit', event.class));
      break;
    case 'riderHealed':
      out.push(signal('riderHealed', event.source));
      break;
    case 'pickupCollected':
      out.push(signal('pickupCollected', event.kind));
      break;
    case 'levelEarned':
      memory.earned = true;
      break;
    case 'handOpened':
      // PICK (game-plan/SOUND.md l.1520, R002: "Several levels were gained at once: after a pick the next hand shows"): a hand
      // that opens with no level earned since the hand before it is the next of a chain.
      out.push(signal('handOpened'));
      if (!memory.earned) out.push(signal('handOpened.chain'));
      memory.earned = false;
      break;
    case 'handPicked':
      out.push(signal('handPicked'));
      if (event.card.kind === 'weapon') carries(memory, event.card.item, out);
      break;
    case 'toolUsed':
      out.push(signal('toolUsed', event.tool));
      break;
    case 'handSkipped':
      out.push(signal('handSkipped'));
      break;
    case 'chestDropped':
      out.push(signal('chestDropped', event.source));
      break;
    case 'chestOpened':
      out.push(signal('chestOpened'));
      break;
    case 'chestRedrawn':
      out.push(signal('chestRedrawn'));
      break;
    case 'chestCollected':
      out.push(signal('chestCollected'));
      break;
    case 'evolved':
      out.push(signal('evolved', event.into));
      carries(memory, event.into, out);
      break;
    case 'fused':
      out.push(signal('fused', event.into));
      carries(memory, event.into, out);
      break;
    case 'mutationStage':
      out.push(signal('mutationStage', event.element.toLowerCase()));
      break;
    case 'eliteArrived':
      out.push(signal('eliteArrived', event.body));
      break;
    case 'eliteWithdrawn':
      out.push(signal('eliteWithdrawn'));
      break;
    case 'eliteReturned':
      out.push(signal('eliteReturned', event.body));
      break;
    case 'bossWarning':
      memory.cards[event.fight] = event.card;
      out.push(signal('bossWarning', event.card), signal('bossWarning.land', memory.land));
      break;
    case 'fieldCleared':
      out.push(signal('fieldCleared'));
      break;
    case 'ringLocked': {
      const card = memory.cards[event.fight];
      if (card !== undefined) out.push(signal('ringLocked', card));
      out.push(signal('ringLocked.land', memory.land));
      break;
    }
    case 'bossOpen': {
      const card = memory.cards[event.fight];
      if (event.open && card !== undefined) out.push(signal('bossOpen', card));
      break;
    }
    case 'bossKilled':
      out.push(signal('bossKilled', event.card), signal('bossKilled.land', memory.land));
      break;
    case 'revivePrompt':
      out.push(signal('revivePrompt'));
      break;
    case 'revived':
      out.push(signal('revived'));
      break;
    case 'runEnded':
      out.push(signal('runEnded', event.route), signal('runEnded.mount', event.route, memory.mount));
      break;
    // No cue of the plan's list plays at these.
    case 'xpGained':
    case 'chestChoice':
    case 'eventStarted':
    case 'quarterReached':
    case 'checkpoint':
      break;
  }
  return out;
}
