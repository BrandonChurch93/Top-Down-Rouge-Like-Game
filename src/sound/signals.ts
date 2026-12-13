// From an event of the rules to the signals the sound hears in it.
//
// An event of the contract names a body by its number, a boss by its fight; a cue is keyed by the body's id,
// the card's name, the land. What an event leaves out, this file remembers from the events before it and from
// the run's start, and from nothing else: no state of the rules, no clock, no stream. The same events in the
// same order give the same signals, so the riders count a run headless with the table the app counts with.
import { settingNumbers } from '../data/index';
import stagesJson from './stages.json';
import type { DataId, EnemyForm, HitKind, RunStart, SimEvent } from '../sim/contract/index';
import { insideFlinch } from './flinch';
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
  /** The weapons that evolved, by the id their slot keeps (the base weapon's): the id each became. */
  evolved: Record<DataId, DataId>;
  /** How many bodies are alive of each body id and of each form (a form's key has FORM_MARK before it). */
  alive: Record<string, number>;
  /** True when a level was earned since the last hand opened: the next hand is no link of a chain. */
  earned: boolean;
  /** The stage each line of the mount's mutations has reached, by the line's word in lower case. */
  stages: Record<string, number>;
  /** The fights whose role is a lord's, by fight number. */
  lords: Record<number, true>;
  /** Each body alive that has said the snap of its links, by its number: the tick it last said it on. */
  snapped: Record<number, number>;
  /** Each body that is under the ground, by its number: its kind (a burrower's beats `under` and `surface`). */
  under: Record<number, DataId>;
  /**
   * The picture's clock of a flinch (src/sound/flinch.ts): each body struck, by its number, to the tick of the
   * blow that began its last flinch. Absent in a memory made before the clock was kept: it is begun at the first
   * blow.
   */
  flinched?: Record<number, number>;
}

/** The land's code of a level's id: "LA3" of "LA3.7". */
export const landOf = (level: RunStart['level']): string => level.split('.')[0]!;

export function newMemory(start: RunStart): SoundMemory {
  return { land: landOf(start.level), mount: start.loadout.mount, bodies: {}, cards: {}, carried: [], evolved: {}, alive: {}, earned: false, stages: {}, lords: {}, snapped: {}, under: {} };
}

/** The word of a body's snap of its links (src/sim/contract/events.ts, ENEMY_BEATS). */
const SNAP: Extract<SimEvent, { type: 'enemyBeat' }>['beat'] = 'linksSnap';

/** The words of a burrower's going under the ground and of its coming up (the same list). */
const UNDER: Extract<SimEvent, { type: 'enemyBeat' }>['beat'] = 'under';
const UP: Extract<SimEvent, { type: 'enemyBeat' }>['beat'] = 'surface';

/** A count's step and its floor: the reader's own, no number of the game. */
const ONE = 1;
const NONE = 0;

const signal = (trigger: TriggerName, ...parts: string[]): Signal => ({ trigger, key: parts.join(KEY_JOIN) });

/** The word a tick of a status is asked by (src/sim/contract/modules.ts, HitKind: "a tick of a status (Bleed, Burn, Rot and the like)"). */
const STATUS_TICK: HitKind = 'status';

/**
 * Whether a hit the rules tell is a tick of a status: "a status sound only when the status takes hold; no
 * sound for a tick of damage" (game-plan/SOUND.md l.166). The contract's `enemyHit` carries the hit's kind
 * where it is a tick (src/sim/contract/events.ts, enemyHit, `kind?: 'status'`), and its three senders (the
 * enemies', the boss's, the lords') say it; tests/sound/ticks.ts rides each. A hit that says nothing is a blow.
 */
export function isTick(event: SimEvent): boolean {
  return event.type === 'enemyHit' && event.kind === STATUS_TICK;
}

/** A weapon the knight carries for the first time: its loop starts. */
function carries(memory: SoundMemory, weapon: DataId | null, out: Signal[]): void {
  if (weapon === null || memory.carried.includes(weapon)) return;
  memory.carried.push(weapon);
  out.push(signal('weaponCarried', weapon));
}

/** Before a form's name in `alive`, so that no body id is taken for a form. */
const FORM_MARK = 'form:';

/**
 * The word the sound list names a weapon by. The rules keep an evolved weapon under its base's id (the
 * contract's Slot: `item` stays, `form` turns 'evolved'; src/sim/weapons/recipes.ts, applyRecipe, after
 * exact-rules A1) and say that id in every beat, hit, kill and heal of it. The sound list names the evolved
 * weapon by its evolved id (game-plan/SOUND.md l.1773 to l.1777, the carriers of W042 to W046:
 * `storm_falcons; evolved_storm_eagles; the_wild_hunt`, and W046 `evolved_storm_eagles` alone).
 *
 * PICK (game-plan/GAME-PLAN-exact-rules.md l.53, D4: "An evolution replaces the weapon in its original slot"):
 * the sound knows an evolved weapon by the rules' `evolved`, the one place a slot turns evolved, said on that
 * tick. A slot evolved with no such event would be heard by its base's id; tests/sound/arms.test.ts holds that edge.
 */
const named = (memory: SoundMemory, weapon: DataId): DataId => memory.evolved[weapon] ?? weapon;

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

/**
 * A body that was under the ground is up, or is gone: when no other body of its kind is under still, the loop of
 * the kind under the ground ends (tests/sound/gen/ends-gen.ts, the PICK at `enemyBeat`; the map's row O2680). A
 * body the sound never heard go under says nothing here. The beat `surface` itself is named by no line of the
 * pairing or of the ends after this (it stands in tests/sound/deaf.json): it is heard here.
 */
function comesUp(memory: SoundMemory, id: number, out: Signal[]): void {
  const body = memory.under[id];
  if (body === undefined) return;
  delete memory.under[id];
  if (!Object.values(memory.under).includes(body)) out.push(signal('lastUp.body', body));
}

/** The two words of `riderMoved`'s key, and the ring's wall among what the rider bumps into. */
const MOVING = 'moving';
const STOPPED = 'stopped';
const RING_WALL = 'ringWall';

/** The fight's role word a lord fills (the contract's BossFight.role, B7). */
const LORD = 'lord';

/**
 * A weapon's named moment is keyed by the weapon. A line of the mount's mutations fires as `mutation_<line>`
 * from no slot (the contract's weaponFired: `slot` is under NONE): its cue is the stage's own (game-plan/SOUND.md
 * l.365 to l.382, X007 to X024), so the key is the id of the stage the line has reached, as the data's table of
 * the mutations names it (src/sound/stages.json, made from that table by tests/sound/gen/stages-gen.ts: the
 * table itself is not read here, it would ride whole in the game's chunk). A line whose stage no event told
 * keeps the line's own id.
 */
const STAGES: Record<string, Record<string, string>> = stagesJson;

function firedBy(memory: SoundMemory, event: Extract<SimEvent, { type: 'weaponFired' }>): DataId {
  if (event.slot >= NONE) return named(memory, event.weapon);
  const line = Object.keys(memory.stages).find((word) => event.weapon.endsWith(`_${word}`));
  if (line === undefined) return event.weapon;
  return STAGES[line]?.[String(memory.stages[line])] ?? event.weapon;
}

/**
 * A gem's size word. The contract's `size` is the gem's tier by `gem_tier_breaks`, NONE the small one; the sound
 * list has one cue for "small or middle" (P001) and one for "large or merged" (P002): large is the tier past
 * the last break. A gem that holds merged experience is a large gem (HIS RULING, the manager's mail BUILD-22,
 * Dec 3, 2026, 3:39 AM MT: "the merge of l.353 goes into the LARGE gem", BALANCE.md l.353,
 * GAME-PLAN-systems.md l.133), so the size alone tells P002.
 */
const LARGE = 'large';
const isLarge = (size: number | undefined): boolean => size !== undefined && size >= settingNumbers('gem_tier_breaks').length;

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
      // A hit no weapon of the rider dealt (the contract's `source: 'enemy'`, H13: a Sapper's blast) is credited
      // to no weapon, whatever `weapon` holds; a null there is no weapon either.
      const weapon: DataId | null = event.source === 'enemy' || event.weapon === null ? null : named(memory, event.weapon);
      // A weapon first seen in a hit (a loan, a weapon of a chest) is carried from then.
      carries(memory, weapon, out);
      // A tick of a status is no blow to the ear (SOUND.md l.166): nothing of a hit is heard in it.
      if (isTick(event)) break;
      if (event.guarded) {
        // PICK (game-plan/ENEMIES-behaviours.md l.163, and the contract's note on enemyHit: a shield spark and no flinch of
        // the body): a guarded hit sounds as the guard (E050, E051) and not as the body struck.
        if (of) out.push(signal('enemyHit.guarded', of.body));
      } else {
        // THE PICTURE'S CLOCK (src/sound/flinch.ts; the lead's cm242): every blow is told to it, of a body the
        // sound saw come or not, as the scene tells its own (src/scenes/level/model.ts, `blow`). A blow inside a
        // flinch in course says so on the body's signal; the form's signal and the weapon's are the hit's.
        const inside = insideFlinch((memory.flinched ??= {}), event.id, event.tick);
        if (of) out.push(inside ? { ...signal('enemyHit.body', of.body), inFlinch: true } : signal('enemyHit.body', of.body), signal('enemyHit.form', of.form));
      }
      if (weapon !== null) out.push(signal('enemyHit.weapon', weapon));
      if (event.crit) out.push(signal('enemyHit.crit'));
      if (event.smite) out.push(signal('enemyHit.smite'));
      break;
    }
    case 'enemyKilled': {
      // Gone by a kill or by a removal alike: a body the sound never saw spawn is not counted.
      const was = memory.bodies[event.id];
      delete memory.bodies[event.id];
      // A body gone while under the ground is under it no longer, by a kill or a removal alike.
      comesUp(memory, event.id, out);
      if (was) goes(memory, was.body, was.form, out);
      // PICK (game-plan/SOUND.md l.1073, B490: "no kills are added"): a removal the rider did not earn (the field's clearing,
      // the level's end) is no fall; `credit` says so.
      // HIS RULING (the lead's mail of Dec 4, 2026, 3:40 AM MT, the map's row O1009; game-plan/sound/cues.tsv, E087:
      // "Every link from the bearer to its pack breaks, then the bearer falls", one sound): the module says a
      // falling body's snap and then its fall, two events of one tick (src/sim/enemies/index.ts, `dies` and
      // `kill`). The fall of a body that said its snap on this tick is the snap's second half: it asks for no
      // cue the snap asked for. A fall on a later tick than a snap is a happening of its own.
      const snap = memory.snapped[event.id] === event.tick ? signal('enemyBeat', event.body, SNAP) : null;
      delete memory.snapped[event.id];
      // A body gone flinches no more: its clock goes with it, by a kill or a removal alike.
      if (memory.flinched) delete memory.flinched[event.id];
      if (!event.credit) break;
      const fall = [signal('enemyKilled.body', event.body), signal('enemyKilled.form', event.form)];
      if (event.weapon !== null) fall.push(signal('enemyKilled.weapon', named(memory, event.weapon)));
      out.push(...(snap === null ? fall : fall.map((half) => ({ ...half, after: snap }))));
      break;
    }
    case 'riderHit':
      out.push(signal('riderHit', event.class));
      break;
    case 'riderHealed':
      // A weapon that heals says its own id as the source (src/sim/weapons/censer.ts); any other source is no key of `evolved`.
      out.push(signal('riderHealed', named(memory, event.source)));
      break;
    case 'pickupCollected':
      // A large gem sounds as P002 and not as P001 too ("small or middle", game-plan/SOUND.md l.1460, l.1461).
      if (isLarge(event.size)) out.push(signal('pickupCollected.size', LARGE));
      else out.push(signal('pickupCollected', event.kind));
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
      memory.evolved[event.item] = event.into;
      carries(memory, event.into, out);
      break;
    case 'fused':
      // The same line: a fusion "replaces the earlier occupied parent slot with the fused item and empties the other slot".
      out.push(signal('fused', event.into));
      // An evolved parent counts (D3): it is laid down by the word it was carried by, and its slot is no more.
      for (const parent of event.parents) {
        laysDown(named(memory, parent), out);
        delete memory.evolved[parent];
      }
      carries(memory, event.into, out);
      break;
    case 'mutationStage':
      memory.stages[event.element.toLowerCase()] = event.stage;
      out.push(signal('mutationStage', event.element.toLowerCase()));
      break;
    case 'eliteArrived':
      out.push(signal('eliteArrived', event.body));
      if (event.veteran) out.push(signal('eliteArrived.veteran'));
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
      if (event.dread) out.push(signal('bossWarning.dread'));
      if (event.role === LORD) {
        memory.lords[event.fight] = true;
        out.push(signal('bossWarning.lord', event.card));
      }
      break;
    case 'fieldCleared':
      out.push(signal('fieldCleared'));
      break;
    case 'ringLocked': {
      const card = memory.cards[event.fight];
      if (event.role === LORD) memory.lords[event.fight] = true;
      // PICK (game-plan/SOUND.md l.1689, S018: "From ring lock to the death of a boss, Giant, Runner or Dread boss";
      // l.1690, S020: "From ring lock to the last hit on a lord"): a lord's ring sounds by the lords' rows and not by
      // the rows of "a boss" too. The contract sends ringLocked and, later, bossKilled for a lord's fight as for any
      // (B4: "bossKilled stays for the ring's end"); of those the sound keeps what a ring does in its land (the wall
      // that rises and breaks) and sends the fight's own part as the lord's. To undo: send both.
      if (memory.lords[event.fight]) {
        if (card !== undefined) out.push(signal('ringLocked.lord', card));
      } else if (card !== undefined) out.push(signal('ringLocked', card));
      out.push(signal('ringLocked.land', memory.land));
      break;
    }
    case 'bossOpen': {
      const card = memory.cards[event.fight];
      if (event.open && card !== undefined) out.push(signal('bossOpen', card));
      break;
    }
    case 'bossKilled':
      // A lord's death sounds at lordKilled (the pick at ringLocked above): the ring's end keeps the land's part.
      if (!memory.lords[event.fight]) out.push(signal('bossKilled', event.card));
      out.push(signal('bossKilled.land', memory.land));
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
    // --- CONTRACT 3: the events it added. None sounds until its owner sends it. -----------------------
    case 'attackBeat':
      out.push(signal('attackBeat', event.body, event.attack, event.beat));
      break;
    case 'enemyBeat':
      if (event.beat === SNAP) memory.snapped[event.id] = event.tick;
      if (event.beat === UNDER) memory.under[event.id] = event.body;
      {
        // The beat's key holds no form: the signal carries the form of the body that said it, where the sound
        // saw it come (a body says its split before it falls, so it is known still: src/sound/low.ts).
        const said = memory.bodies[event.id];
        out.push(said ? { ...signal('enemyBeat', event.body, event.beat), form: said.form } : signal('enemyBeat', event.body, event.beat));
      }
      if (event.beat === UP) comesUp(memory, event.id, out);
      break;
    case 'hazardEnded':
      // game-plan/SOUND.md l.453, E066: "A bolt, javelin, glob or bolt of light that missed ends at a wall or at
      // its longest reach": a shot that hit sounds as the hit. The pairing names the bodies that shoot. A hazard
      // whose owner the event does not name sounds nothing.
      if (event.body === undefined) break;
      if (!event.hit) out.push(signal('hazardEnded', event.body));
      out.push(signal('hazardEnded.owner', event.body, event.attack));
      break;
    case 'bossBeat':
      out.push(signal('bossBeat', event.body, event.moment));
      break;
    case 'lordPhase':
      out.push(signal('lordPhase', event.card, String(event.phase)));
      break;
    case 'lordKilled':
      out.push(signal('lordKilled', event.card));
      break;
    case 'bossEscaped':
      out.push(signal('bossEscaped', event.card));
      break;
    case 'ringFell':
      out.push(signal('ringFell'));
      break;
    case 'weaponFired': {
      const by = firedBy(memory, event);
      out.push(signal('weaponFired', by, event.beat));
      if (event.last) out.push(signal('weaponFired.last', by));
      break;
    }
    case 'statusLaid':
      out.push(signal('statusLaid', event.status));
      break;
    case 'riderMoved':
      if (event.moving) out.push(signal('riderMoved', MOVING), signal('riderMoved.mount', memory.mount));
      else out.push(signal('riderMoved', STOPPED));
      break;
    case 'riderTurned':
      out.push(signal('riderTurned'));
      break;
    case 'riderBumped':
      // The ring's wall sounds by its land (A031 and its like); a body by what it is (M008, M009, B004).
      if (event.into === RING_WALL) out.push(signal('riderBumped.land', memory.land));
      else out.push(signal('riderBumped', event.into));
      break;
    case 'propBroken':
      out.push(signal('propBroken'));
      break;
    case 'itemDropped':
      out.push(signal('itemDropped', event.kind));
      break;
    case 'freezeEnded':
      out.push(signal('freezeEnded'));
      break;
    case 'auraEnded':
      out.push(signal('auraEnded'));
      break;
    // No cue of the plan's list plays at these.
    case 'xpGained':
    case 'chestChoice':
    case 'eventStarted':
    case 'quarterReached':
    case 'checkpoint':
    case 'ringChanged':
    case 'landRuleMet':
      break;
  }
  return out;
}
