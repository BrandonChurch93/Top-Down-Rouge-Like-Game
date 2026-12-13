// The names of what fires a sound cue (S1 of work/PHASE-2-MAP.md). A cue of the plan's list
// (game-plan/SOUND.md section 6, read into src/data/sound.json) names when it plays in words; the code needs
// a name. Each trigger below is one such name, with where it comes from:
//
//   rules      an event of the contract (src/sim/contract/events.ts: every name of SimEvent, the events
//              CONTRACT 3 added among them), or a thing told from those events and the run's start alone;
//   app        a move of the screens (the pause, a press, a screen that stands), which the rules do not report;
//   scene      a thing only the picture knows (a drawn prop in view).
//
// A signal is a trigger with a key: the id the event carries (a body, a weapon, a land, a card), parts joined
// by `|`. In the pairing a part may be `*`: any.
import type { EnemyForm, SimEvent } from '../sim/contract/index';

type EventType = SimEvent['type'];

/** Every word of where a trigger comes from; tests/sound/count.test.ts holds that each is some trigger's. */
export const TRIGGER_SOURCES = ['rules', 'app', 'scene'] as const;
export type TriggerSource = (typeof TRIGGER_SOURCES)[number];

export interface TriggerFacts {
  source: TriggerSource;
  /** The event of today's contract it is told from, for a trigger of the rules; none for the run's start. */
  event?: EventType;
  /** What the key holds, part by part. */
  key: string;
}

const rules = (event: EventType, key = ''): TriggerFacts => ({ source: 'rules', event, key });
const starts = (key = ''): TriggerFacts => ({ source: 'rules', key });
const app = (key = ''): TriggerFacts => ({ source: 'app', key });

export const TRIGGERS = {
  // --- the rules, today ---------------------------------------------------------------------------
  'enemySpawned.body': rules('enemySpawned', 'body'),
  'enemySpawned.form': rules('enemySpawned', 'form'),
  'enemyHit.body': rules('enemyHit', 'body'),
  'enemyHit.form': rules('enemyHit', 'form'),
  'enemyHit.weapon': rules('enemyHit', 'weapon'),
  'enemyHit.crit': rules('enemyHit'),
  'enemyHit.smite': rules('enemyHit'),
  'enemyHit.guarded': rules('enemyHit', 'body'),
  'enemyKilled.body': rules('enemyKilled', 'body'),
  'enemyKilled.form': rules('enemyKilled', 'form'),
  'enemyKilled.weapon': rules('enemyKilled', 'weapon'),
  riderHit: rules('riderHit', 'class'),
  riderHealed: rules('riderHealed', 'source'),
  pickupCollected: rules('pickupCollected', 'kind'),
  weaponCarried: starts('weapon'),
  handOpened: rules('handOpened'),
  'handOpened.chain': rules('handOpened'),
  handPicked: rules('handPicked'),
  toolUsed: rules('toolUsed', 'tool'),
  handSkipped: rules('handSkipped'),
  chestDropped: rules('chestDropped', 'source'),
  chestOpened: rules('chestOpened'),
  chestRedrawn: rules('chestRedrawn'),
  chestCollected: rules('chestCollected'),
  evolved: rules('evolved', 'into'),
  fused: rules('fused', 'into'),
  mutationStage: rules('mutationStage', 'element'),
  eliteArrived: rules('eliteArrived', 'body'),
  eliteWithdrawn: rules('eliteWithdrawn'),
  eliteReturned: rules('eliteReturned', 'body'),
  bossWarning: rules('bossWarning', 'card'),
  'bossWarning.land': rules('bossWarning', 'land'),
  fieldCleared: rules('fieldCleared'),
  ringLocked: rules('ringLocked', 'card'),
  'ringLocked.land': rules('ringLocked', 'land'),
  bossOpen: rules('bossOpen', 'card'),
  bossKilled: rules('bossKilled', 'card'),
  'bossKilled.land': rules('bossKilled', 'land'),
  // A boss fell and it was not the level's last (`last` of bossKilled): the level goes on.
  'levelGoesOn.land': rules('bossKilled', 'land'),
  revivePrompt: rules('revivePrompt'),
  revived: rules('revived'),
  runEnded: rules('runEnded', 'route'),
  'runEnded.mount': rules('runEnded', 'route|mount'),
  // --- the end of a loop, told from today's events (src/sound/signals.ts counts the bodies alive) ----
  'lastGone.body': rules('enemyKilled', 'body'),
  'lastGone.form': rules('enemyKilled', 'form'),
  // The last body of a kind that was under the ground is up, or gone while under: told from `enemyBeat` and
  // `enemyKilled`, two events, so it names none (src/sound/signals.ts keeps the bodies under; the map's row O2680).
  'lastUp.body': starts('body'),
  weaponLaidDown: starts('weapon'),
  // --- the run's start (RunStart: no event of the rules says a run began) --------------------------
  runBegins: starts(),
  'runBegins.land': starts('land'),
  // --- the events CONTRACT 3 added (src/sim/contract/events.ts; a name with a dot is told from the event
  // before the dot). None sounds until its owner sends it. ----------------------------------------------
  weaponFired: rules('weaponFired', 'weapon|beat (a mutation line: the id of its stage)'),
  statusLaid: rules('statusLaid', 'status'),
  attackBeat: rules('attackBeat', 'body|attack|beat'),
  riderMoved: rules('riderMoved', 'moving or stopped'),
  'riderMoved.mount': rules('riderMoved', 'mount'),
  riderTurned: rules('riderTurned'),
  riderBumped: rules('riderBumped', 'small, heavy or boss'),
  'riderBumped.land': rules('riderBumped', 'land'),
  enemyBeat: rules('enemyBeat', 'body|beat'),
  // A hazard that ended and hit nothing, by its owner's body (E066: a shot that missed).
  hazardEnded: rules('hazardEnded', 'body'),
  propBroken: rules('propBroken'),
  itemDropped: rules('itemDropped', 'kind'),
  freezeEnded: rules('freezeEnded'),
  auraEnded: rules('auraEnded'),
  'pickupCollected.size': rules('pickupCollected', 'large'),
  'eliteArrived.veteran': rules('eliteArrived'),
  'bossWarning.dread': rules('bossWarning'),
  // A boss's, a Runner's or a lord's own moment (V3; the Runner's four, V4, are among them).
  bossBeat: rules('bossBeat', 'body|moment'),
  // A fight that ends without a kill: the Runner leaves (B5).
  bossEscaped: rules('bossEscaped', 'card'),
  // The warning and the ring of a fight whose role is `lord` (B7: `role` on bossWarning and ringLocked).
  'bossWarning.lord': rules('bossWarning', 'card'),
  'ringLocked.lord': rules('ringLocked', 'card'),
  lordPhase: rules('lordPhase', 'card|phase'),
  lordKilled: rules('lordKilled', 'card'),
  // The ends of loops: V6, attackBeat's beats `end` and `lock`; V7, hazardEnded with its owner; V8, `last` on
  // weaponFired's beat `end`; V9, ringFell at every end of a ring.
  'hazardEnded.owner': rules('hazardEnded', 'body|attack'),
  'weaponFired.last': rules('weaponFired', 'weapon'),
  ringFell: rules('ringFell'),
  // --- the app's ----------------------------------------------------------------------------------
  'app.pause': app(),
  'app.resume': app(),
  'app.panelOpens': app(),
  'app.destructiveConfirm': app(),
  'app.focusMove': app(),
  'app.resultsLine': app('stat, won or goldLost'),
  'app.press': app('the control'),
  'app.notice': app(),
  'app.saveFailed': app(),
  'app.taskDone': app(),
  'app.purchase': app('buy, upgrade, refund or pack'),
  'app.equip': app('look, starter or mount'),
  'app.newMark': app(),
  'app.select': app('land or level'),
  'app.codex': app('open or entry'),
  'app.screen': app('screen'),
  'app.mountWon': app('mount'),
  'app.stablePick': app('mount'),
  'app.landOpens': app(),
  'app.chestShow': app('the moment'),
  'app.evolveShow': app('the moment'),
  'app.goldCount': app('run or end'),
  'app.bestiaryReveal': app(),
  'app.weaponRevealed': app(),
  'app.readyMark': app(),
  // --- the scene's --------------------------------------------------------------------------------
  'scene.propInView': { source: 'scene', key: 'the prop: its cue id until the scene names its props' },
  'scene.propOutOfView': { source: 'scene', key: 'the prop, as scene.propInView names it' },
} as const satisfies Record<string, TriggerFacts>;

export type TriggerName = keyof typeof TRIGGERS;

export const TRIGGER_NAMES = Object.keys(TRIGGERS) as TriggerName[];

/** A thing that happened, as the sound hears it. */
export interface Signal {
  trigger: TriggerName;
  /** The key's parts joined by `|`; empty when the trigger has no key. */
  key: string;
  /**
   * A signal of the same body heard before this one on the same tick, of which this one is the second half (a
   * body's snap of its links, then its fall): the cues that one asked for are not asked for again by this one
   * (src/sound/pairing.ts, `cuesOf`). Absent on every other signal.
   */
  after?: Signal;
  /**
   * On a beat of a body's own (`enemyBeat`): the form of the body that said it, where the sound saw that body
   * come. A beat's key holds the body and the beat and no form; what goes low at an elite's move reads the form
   * here (src/sound/low.ts). Absent on every other signal, and on the beat of a body the sound never saw come.
   */
  form?: EnemyForm;
  /**
   * On a hit of a body (`enemyHit.body`): true where the blow fell inside a flinch of that body in course, by
   * the picture's clock (src/sound/flinch.ts). The cues it asks for are told and counted as on any hit; a row
   * whose own words name the flinch starts no voice by it (Moves.inFlinch, src/sound/count.ts). Absent on every
   * other signal, and on a blow that begins a flinch.
   */
  inFlinch?: true;
}

/** One line of the pairing: this cue is fired by this trigger with this key (`*` in a part: any). */
export interface Pair {
  trigger: TriggerName;
  key: string;
}

export const ANY = '*';
export const KEY_JOIN = '|';

export const sourceOf = (trigger: TriggerName): TriggerSource => (TRIGGERS[trigger] as TriggerFacts).source;
