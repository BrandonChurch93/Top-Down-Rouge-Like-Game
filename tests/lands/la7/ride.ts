// A level of Land 7 ridden to its end through the real loop, and what the ride met, for the Land 7 team's
// reading of the plan against the rules (the lead's order of Dec 9, 2026, 1:51 PM MT: "ride each level of
// Land 7 to its end by the bots on main"; "read the plans pages of Land 7 against the rides and the data").
//
// THE RIDER is the riders' own (bots/levels-ride.ts, levelRide): the test rider `kept-alive`, who starts and
// thinks as the plan's rider `all` and whom the rules keep alive (RunStart.keptAlive), so that a level is
// ridden to its own end and every fight of it is met. He is no rider of the plan (bots/levels-ride.ts,
// TEST_RIDER): what a ride of his met says what the level HOLDS, never how hard it is.
// PICK (the lead's order names "the bots on main" and no rider; bots/README.md and the riders builder's
// mail of Dec 9, 2026, 1:55 PM MT: the kept-alive rider is the one who reaches every end today): this rider,
// in the window `wide`, on the model's first seed. To undo: `RIDER`, `WINDOW` below.
//
// The ride is the riders' whole ride (their window rule, their mind, their step order); this file only
// listens: it hands the ride a loop that tells this file each event and each state on its way.
// No number of the game is typed here.
import * as simIndex from '../../../src/sim/index';
import { levelId, parseLevelId } from '../../../src/sim/contract/index';
import type { DataId, Enemy, HandCard, LevelId, SimEvent, State } from '../../../src/sim/contract/index';
import { MODEL_FILE, readModelSeeds } from '../../../bots/plan';
import { TEST_RIDER, levelRide, levelsSetup, rideWindows } from '../../../bots/levels-ride';
import type { LevelRide } from '../../../bots/levels-ride';
import type { SimApi } from '../../../bots/command';
import { appRule } from '../../bots/doubles';
import { data, read } from '../../bots/files';

/** The land of this folder, by its code in the data. */
export const LAND_CODE = 'LA7';
export const land = (() => {
  const row = data.tables.levels.find((l) => l.code === LAND_CODE);
  if (!row) throw new Error(`The data names no land ${LAND_CODE}`);
  return row;
})();
/** Every level of the land, as the data's ids. */
export const LEVELS: LevelId[] = land.levels.map((row) => levelId({ land: land.number, level: row.level }));

const RIDER = TEST_RIDER;
const WINDOW = 'wide';
/** The first seed of the model's (bots/plan.ts): the seed bots/levels.mjs rides a level on. */
export const SEED = readModelSeeds(read(MODEL_FILE)).value.from;

/** A count and where it was first seen: the world tick and the second of the wave clock. */
export interface Seen {
  n: number;
  tick: number;
  waveS: number;
}

/** A moment of a fight, an elite or an event of the field. */
export interface Moment {
  what: string;
  tick: number;
  waveS: number;
  words: Record<string, string | number | boolean | null>;
}

/** What a ride met. Every key is a word of the rules; every count is the ride's. */
export interface Facts {
  level: LevelId;
  seed: number;
  end: string | null;
  thrown: string | null;
  ticks: number;
  waveS: number;
  fightsWon: number;
  /** Bodies born, by `body | form | plain or tougher | owner`. */
  born: Record<string, Seen>;
  /** The same, by the minute of the wave clock, for the bodies of the director's count. */
  bornByMinute: Record<string, number>[];
  /** Each body's role and health class as the rules gave them at its birth, by its name. */
  bodies: Record<string, { role: string; hpClass: string; radius: number }>;
  /** The elites' arrivals, withdrawals and returns; the fights' warnings, locks, kills, escapes, phases. */
  elites: Moment[];
  fights: Moment[];
  /** The events of the field (eventStarted, eventNotHeld) and the land rule's first act. */
  field: Moment[];
  /** Beats of attacks, by `body | attack | beat | class`; a body's own moments; a boss's own moments. */
  attackBeats: Record<string, Seen>;
  enemyBeats: Record<string, Seen>;
  bossBeats: Record<string, Seen>;
  /** The hits the knight took, by `attack | class`. */
  riderHits: Record<string, Seen>;
  /** Kills, by `body | form`; chests by source; things the field dropped by kind. */
  kills: Record<string, Seen>;
  chests: Record<string, Seen>;
  drops: Record<string, Seen>;
  /** Every beat and moment of the bodies of a fight (owner `boss`), in order, with each opening and its close. */
  bossLine: Moment[];
  /** Every beat of an elite's body (form `namedElite` or `elite`), in order. */
  eliteLine: Moment[];
  /** The most hazards of each `own.hand` word alive at once (not spent), by the level's whole and by minute. */
  handsMost: Record<string, number>;
  handsMostByMinute: Record<string, number>[];
  /** The Level up hands as they opened, in order: the hand's number, the world tick, its cards as shown. */
  hands: { handNo: number; tick: number; cards: HandCard[] }[];
}

function note(bag: Record<string, Seen>, key: string, state: State): void {
  const seen = bag[key];
  if (seen) seen.n += 1;
  else bag[key] = { n: 1, tick: state.clock.tick, waveS: state.clock.wave / data.stepHz };
}

const PLAIN = 'plain';
const TOUGHER = 'tougher';
/** The key of a body born: its name, its form, its tier, its owner. */
export const bornKey = (body: string, form: string, tougher: boolean, owner: string): string => [body, form, tougher ? TOUGHER : PLAIN, owner].join(' | ');

/** The word of a ride its watcher ended: the ride's end where the watcher said "enough" (no end of the rules). */
export const WATCHED = 'watched';
class Enough extends Error {}

/**
 * One ride of a level, listened to. `watch`: asked after each world tick with the state as it stands and the
 * facts gathered so far; when it answers true the ride ends there (`end` reads WATCHED), so that a test of
 * one fight need not ride the level out. It may read both and must change nothing.
 * `lends`: the level's loan of a found weapon as the app lays it at Ride (RunStart.loan; the answer of
 * loanAt, src/sim/cards/pool.ts), handed to the riders' ride as the weapon the rider holds (bots/
 * levels-ride.ts, levelRide: "a rider who holds a weapon starts with it as the level's loan"). Without it the
 * ride is the riders' own, which lays no loan.
 */
export function rideOf(level: LevelId, seed: number = SEED, watch?: (state: State, facts: Facts) => boolean, lends?: DataId): Facts {
  const facts: Facts = {
    level, seed, end: null, thrown: null, ticks: 0, waveS: 0, fightsWon: 0,
    born: {}, bornByMinute: [], bodies: {}, elites: [], fights: [], field: [],
    attackBeats: {}, enemyBeats: {}, bossBeats: {}, riderHits: {}, kills: {}, chests: {}, drops: {},
    bossLine: [], eliteLine: [], handsMost: {}, handsMostByMinute: [], hands: [],
  };
  /** Each body's form and owner at its birth, by its number. */
  const bornAs = new Map<number, { form: string; owner: string }>();
  const moment = (what: string, state: State, words: Moment['words']): Moment => ({ what, tick: state.clock.tick, waveS: state.clock.wave / data.stepHz, words });
  const hear = (event: SimEvent, state: State): void => {
    switch (event.type) {
      case 'enemySpawned': {
        const body: Enemy | undefined = state.enemies.find((e) => e.id === event.id);
        const owner = body?.owner ?? 'gone';
        bornAs.set(event.id, { form: event.form, owner });
        const key = bornKey(event.body, event.form, body?.tougher === true, owner);
        note(facts.born, key, state);
        if (body) facts.bodies[event.body] ??= { role: body.role, hpClass: body.hpClass, radius: body.radius };
        if (owner === 'enemies') {
          const minute = (facts.bornByMinute[state.clock.minute] ??= {});
          minute[key] = (minute[key] ?? 0) + 1;
        }
        break;
      }
      case 'eliteArrived': facts.elites.push(moment(event.type, state, { body: event.body, slot: event.slot, veteran: event.veteran === true })); break;
      case 'eliteWithdrawn': facts.elites.push(moment(event.type, state, { body: event.body })); break;
      case 'eliteReturned': facts.elites.push(moment(event.type, state, { body: event.body })); break;
      case 'bossWarning': facts.fights.push(moment(event.type, state, { fight: event.fight, card: event.card, role: event.role ?? null, dread: event.dread === true })); break;
      case 'ringLocked': facts.fights.push(moment(event.type, state, { fight: event.fight, role: event.role ?? null })); break;
      case 'bossKilled': facts.fights.push(moment(event.type, state, { fight: event.fight, card: event.card, last: event.last })); break;
      case 'bossEscaped': facts.fights.push(moment(event.type, state, { fight: event.fight, card: event.card })); break;
      case 'lordPhase': facts.fights.push(moment(event.type, state, { fight: event.fight, card: event.card, phase: event.phase })); break;
      case 'lordKilled': facts.fights.push(moment(event.type, state, { fight: event.fight, card: event.card, land: event.land, mount: event.mount, opensLand: event.opensLand })); break;
      case 'ringFell': facts.fights.push(moment(event.type, state, { fight: event.fight })); break;
      case 'eventStarted': facts.field.push(moment(event.type, state, { kind: event.kind })); break;
      case 'eventNotHeld': facts.field.push(moment(event.type, state, { kind: event.kind })); break;
      case 'landRuleMet': facts.field.push(moment(event.type, state, { land: event.land })); break;
      case 'attackBeat': {
        note(facts.attackBeats, [event.body, event.attack, event.beat, event.class].join(' | '), state);
        const as = bornAs.get(event.id);
        const words = { id: event.id, body: event.body, attack: event.attack, beat: event.beat, class: event.class };
        if (as?.owner === 'boss') facts.bossLine.push(moment(event.type, state, words));
        else if (as?.form === 'namedElite' || as?.form === 'elite') facts.eliteLine.push(moment(event.type, state, words));
        break;
      }
      case 'enemyBeat': {
        note(facts.enemyBeats, [event.body, event.beat].join(' | '), state);
        const as = bornAs.get(event.id);
        if (as?.form === 'namedElite' || as?.form === 'elite') facts.eliteLine.push(moment(event.type, state, { id: event.id, body: event.body, beat: event.beat }));
        break;
      }
      case 'bossBeat':
        note(facts.bossBeats, [event.body, event.moment].join(' | '), state);
        facts.bossLine.push(moment(event.type, state, { id: event.id, body: event.body, moment: event.moment }));
        break;
      case 'bossOpen': facts.bossLine.push(moment(event.type, state, { fight: event.fight, open: event.open })); break;
      case 'riderHit': note(facts.riderHits, [event.attack, event.class].join(' | '), state); break;
      case 'enemyKilled': note(facts.kills, [event.body, event.form].join(' | '), state); break;
      case 'chestDropped': note(facts.chests, String(event.source), state); break;
      case 'itemDropped': note(facts.drops, String(event.kind), state); break;
      case 'handOpened': facts.hands.push({ handNo: event.handNo, tick: state.clock.tick, cards: event.cards.map((card) => ({ ...card })) }); break;
      default: break;
    }
  };
  const look = (state: State): void => {
    const now: Record<string, number> = {};
    for (const h of state.hazards) {
      if (h.phase === 'spent') continue;
      const hand = h.own['hand'];
      if (typeof hand !== 'string') continue;
      now[hand] = (now[hand] ?? 0) + 1;
    }
    const minute = (facts.handsMostByMinute[state.clock.minute] ??= {});
    for (const [hand, n] of Object.entries(now)) {
      if (n > (facts.handsMost[hand] ?? 0)) facts.handsMost[hand] = n;
      if (n > (minute[hand] ?? 0)) minute[hand] = n;
    }
  };
  const real = simIndex.createSim;
  const listened: SimApi = {
    ...simIndex,
    createSim(start, seed_, capRow, modules, options) {
      const made = real(start, seed_, capRow, modules, options);
      return {
        get state() { return made.state; },
        step(inputs) {
          const out = made.step(inputs);
          for (const event of out.events) hear(event, made.state);
          if (out.worldTick) look(made.state);
          if (out.worldTick && watch?.(made.state, facts) === true) throw new Enough(WATCHED);
          return out;
        },
        replay: () => made.replay(),
      };
    },
  };
  const rule = appRule('tests/lands/la7/ride.ts');
  const window = rideWindows(listened, { read }, data, rule).find((w) => w.name === WINDOW);
  if (!window) throw new Error(`config/showcase.json names no window ${WINDOW}`);
  const setup = levelsSetup(listened, { read }, RIDER, undefined, '', rule);
  const ride: LevelRide = levelRide(setup, level, window, seed, lends);
  const enough = ride.thrown?.message === WATCHED;
  facts.end = enough ? WATCHED : (ride.end?.route ?? null);
  facts.thrown = ride.thrown && !enough ? JSON.stringify(ride.thrown) : null;
  facts.ticks = ride.ticks;
  facts.waveS = ride.waveS;
  facts.fightsWon = ride.end?.fightsWon ?? 0;
  return facts;
}

/** The level's number in its land, from its id. */
export const levelNumber = (level: LevelId): number => parseLevelId(level).level;
