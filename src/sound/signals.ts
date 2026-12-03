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
  /** How many bodies are alive of each body id and of each form (a form's key has FORM_MARK before it). */
  alive: Record<string, number>;
  /** True when a level was earned since the last hand opened: the next hand is no link of a chain. */
  earned: boolean;
}

/** The land's code of a level's id: "LA3" of "LA3.7". */
export const landOf = (level: RunStart['level']): string => level.split('.')[0]!;

export function newMemory(start: RunStart): SoundMemory {
  return { land: landOf(start.level), mount: start.loadout.mount, bodies: {}, cards: {}, carried: [], alive: {}, earned: false };
}

/** A count's step and its floor: the reader's own, no number of the game. */
const ONE = 1;
const NONE = 0;

const signal = (trigger: TriggerName, ...parts: string[]): Signal => ({ trigger, key: parts.join(KEY_JOIN) });

/** A weapon the knight carries for the first time: its loop starts. */
function carries(memory: SoundMemory, weapon: DataId | null, out: Signal[]): void {
  if (weapon === null || memory.carried.includes(weapon)) return;
  memory.carried.push(weapon);
  out.push(signal('weaponCarried', weapon));
}

/** Before a form's name in `alive`, so that no body id is taken for a form. */
const FORM_MARK = 'form:';

/** A weapon leaves the knight's hand for good (it evolved, it was fused away): its loop ends. */
function laysDown(weapon: DataId, out: Signal[]): void {
  out.push(signal('weaponLaidDown', weapon));
}

/** One more body of its kind and of its form is alive. */
function comes(memory: SoundMemory, body: DataId, form: EnemyForm): void {
  for (const key of [body, FORM_MARK + form]) memory.alive[key] = (memory.alive[key] ?? 0) + ONE;
}

/** A body is gone: when it was the last of its kind, or of its form, the loop of that kind ends. */
function goes(memory: SoundMemory, body: DataId, form: EnemyForm, out: Signal[]): void {
  const left = (key: string): number => {
    const now = (memory.alive[key] ?? ONE) - ONE;
    if (now > NONE) memory.alive[key] = now;
    else delete memory.alive[key];
    return now;
  };
  if (left(body) <= NONE) out.push(signal('lastGone.body', body));
  if (left(FORM_MARK + form) <= NONE) out.push(signal('lastGone.form', form));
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
      // A number spawned twice (it never is) is counted once.
      if (!memory.bodies[event.id]) comes(memory, event.body, event.form);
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
    case 'enemyKilled': {
      // Gone by a kill or by a removal alike: a body the sound never saw spawn is not counted.
      const was = memory.bodies[event.id];
      delete memory.bodies[event.id];
      if (was) goes(memory, was.body, was.form, out);
      // PICK (game-plan/SOUND.md l.1073, B490: "no kills are added"): a removal the rider did not earn (the field's clearing,
      // the level's end) is no fall; `credit` says so.
      if (!event.credit) break;
      out.push(signal('enemyKilled.body', event.body), signal('enemyKilled.form', event.form));
      if (event.weapon !== null) out.push(signal('enemyKilled.weapon', event.weapon));
      break;
    }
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
      // game-plan/GAME-PLAN-exact-rules.md l.53 (D4): "An evolution replaces the weapon in its original slot".
      out.push(signal('evolved', event.into));
      laysDown(event.item, out);
      carries(memory, event.into, out);
      break;
    case 'fused':
      // The same line: a fusion "replaces the earlier occupied parent slot with the fused item and empties the other slot".
      out.push(signal('fused', event.into));
      for (const parent of event.parents) laysDown(parent, out);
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
      if (!event.last) out.push(signal('levelGoesOn.land', memory.land));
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
