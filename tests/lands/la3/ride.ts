// THE RIDE OF A LEVEL OF LAND 3 (Blighted Mire) AND WHAT IT MET: one whole ride of the bed's fighter
// (tests/sim/integration/bed.ts, FightRider) on one level of the data's land LA3, on the real modules, under
// the bed's guards at every tick, with a watcher that writes down every body, every hazard, every hand and
// every call of entry marks as each first stood in the state. The tests of this folder hold the plan's
// lines of Land 3 against it (level.ts says which).
// WHY: the bed's whole rides stand on the first land alone (tests/sim/integration/level-ride.ts). The lead's
// order of Dec 9, 2026, 1:51 PM MT gives Land 3 a team that reads the plan's pages of the land against
// rides and data; his mail of 3:57 PM MT asks what of the land hangs on no round and no cure, and this is
// it: what the team's notes (work/reports/land-3.md, r2) said STATED of a probe, held by a test.
// THE RIDE, in the form the team of Land 2 wrote theirs (tests/lands/la2/ride.ts): the bed's first seed;
// the bed's start with the level's id in its place; no save's first run; kept alive, so that the ride is
// the level's whole length; at a view of 1 BY NAME (ZOOM_NONE: no clause here is a clause of the view). The
// cap is the bed's own: twice the level's length. The level's loan of a found weapon is laid in the start
// as the app lays it at Ride (src/app/core.ts, `start.loan = loanAt(...)`; game-plan/
// GAME-PLAN-exact-rules.md, E1), by the cards' one function, for a save that bought none.
// THE WATCHER writes nothing into the state: it is the rider the bed asks on every gate tick, it hands the
// fighter's answer on unchanged, and it reads the state it is shown.
// A SECOND RIDER (KeepsOff, below), for what the fighter cannot meet: he is the fighter but in the fights
// he is told to keep off, where he keeps a named way off the boss. The watcher watches whichever rides.
// No number of the game is typed: the land is found by its code, its levels, lengths and fights are the
// data's rows, the seed is the bed's. Nothing of src/sim/enemies/landrule.ts is read (the enemies builder's
// carve moves it): a pool of the land's rule is known by the name its hazard carries.
import { NO_TICK, STEER_GRID, ZOOM_NONE, levelId, ticksOf } from '../../../src/sim/index';
import type { DataId, InputBody, LevelData, RunStart, State } from '../../../src/sim/index';
import { proseNumber } from '../../../src/data/index';
import { loanAt } from '../../../src/sim/cards/index';
import { BED_SEEDS, BODY_L, FightRider, bedRun, data, start } from '../../sim/integration/bed';
import type { BedRider, BedRun } from '../../sim/integration/bed';

/** Counts of the tests, no number of the game. */
const NONE = 0;
const ONE = 1;
/** The cap of a ride in the level's lengths, as the bed's own CAP_STEPS: a bound, not a figure of a rule. */
const CAP_LENGTHS = 2;
/** The land's code in the data's list of lands. */
export const LAND_CODE = 'LA3';
/** The length of a boss's warning and the moment of it the field clears, in ticks, by the data's names. */
const WARNING = ticksOf(data.number('boss_warning_s'));
const CLEARS_AT = ticksOf(proseNumber('boss_warning_field_clears_at_s'));
/** The bed's first seed. */
export const SEED = BED_SEEDS[NONE];

const found = data.tables.levels.find((l) => l.code === LAND_CODE);
if (found === undefined) throw new Error(`the data's levels hold no land ${LAND_CODE}`);
/** The land of these tests: the data's Blighted Mire. */
export const land = found;

/** The level of the land at a place of its list, counted from nought. */
export function levelAt(place: number): LevelData {
  const row = land.levels[place];
  if (row === undefined) throw new Error(`${LAND_CODE} holds no level at the place ${place}`);
  return data.level(levelId({ land: land.number, level: row.level }));
}

/** A body as the watcher first saw it. */
export interface SeenBody {
  id: number;
  body: DataId;
  role: string;
  hpClass: string;
  form: string;
  owner: string;
  tougher: boolean;
  /** The data id of the body that bore it, or null (null too for one whose bearer was gone when it was first seen). */
  parentBody: DataId | null;
  /** The id of the body that bore it, as the state names it; null for a body nothing bore. */
  parent: number | null;
  /** The world's tick and the wave clock's tick it was first seen on. */
  tick: number;
  wave: number;
  maxHp: number;
  radius: number;
  /** Where it stood when first seen, in L. */
  x: number;
  y: number;
  /** The place in the level's row of the fight that stood when it was first seen, or null outside one; and that fight's stage. */
  fight: number | null;
  stage: string | null;
  /**
   * For a body first seen in a fight: how far it stood from the nearest point of the fight's entry marks
   * that the watcher had seen told on an earlier tick, in L (Infinity where none had been told), and how
   * many ticks before this one that call's marks were first seen.
   */
  markOff: number;
  markToldBefore: number;
  /** How far it stood from the middle of the fight's ring when first seen, less the ring's radius, in L; null outside a locked ring. */
  wallOff: number | null;
  /** The middle and the radius of the fight's locked ring when it was first seen, in L; null outside a locked ring (the enemies builder's, by the owner's yes of Dec 10, 2026, 2:17 AM MT). */
  ringX: number | null;
  ringY: number | null;
  ringR: number | null;
  /** How far it stood from the rider when first seen, middle to middle, in L. */
  riderOff: number;
  /** Where the rider stood when it was first seen, in L. */
  rx: number;
  ry: number;
}

/** A hazard as the watcher first saw it. */
export interface SeenHazard {
  id: number;
  attack: string;
  owner: string;
  class: string;
  effect: string | null;
  once: boolean;
  phase: string;
  /** The data id, the form and the role of the body that made it; null for one no body made, or whose maker is gone. */
  makerBody: DataId | null;
  makerForm: string | null;
  makerRole: string | null;
  makerTougher: boolean;
  tick: number;
  wave: number;
  liveAt: number;
  endAt: number;
  /**
   * The tick its tell began, as its maker wrote it (the contract's Hazard.tellAt: a hazard may be laid
   * before its tell begins, as a pool "after parent damage ends"); the tick it was first seen where the
   * maker wrote none.
   */
  tellAt: number;
  shape: unknown;
  /** The words of the hazard's own bag that are plain text, as its owner wrote them (a rule's name, a part's). */
  words: Record<string, string>;
  /** The place in the level's row of the fight that stood when it was first seen, or null. */
  fight: number | null;
  /** The last tick the watcher saw it standing, and the phase it stood in then. */
  lastTick: number;
  lastPhase: string;
  /** The last tick the watcher saw it told or live (not spent); the tick it was first seen for one seen spent alone. */
  lastStood: number;
  /** The first tick the watcher saw it live; NO_TICK when it never did. */
  liveSeen: number;
  /**
   * The first tick the watcher saw it not spent in a fight whose field was cleared (the warning past the
   * fight's own clearAt, or any stage after the warning); NO_TICK when it never did. With it: the stage the
   * fight stood in on that tick, and the ticks from the clearing to that tick.
   */
  clearedSeen: number;
  clearedStage: string | null;
  clearedBy: number;
}

/** A hand as the watcher first saw it open. */
export interface SeenHand {
  handNo: number;
  tick: number;
  /** The item of each card, in the hand's order; null for a fallback. */
  items: (DataId | null)[];
}

/** A call of entry marks as the watcher first saw a fight tell it. */
export interface SeenCall {
  fight: number;
  /** The tick the watcher first saw it told. */
  tick: number;
  from: number;
  liveAt: number;
  endAt: number;
  marks: { x: number; y: number }[];
}

export interface Seen {
  bodies: SeenBody[];
  hazards: SeenHazard[];
  hands: SeenHand[];
  calls: SeenCall[];
  /**
   * For each rule's name (the word `rule` of a hazard's own bag): the most hazards of it that can hurt
   * standing at once (tell or live; a claim, a reservation and a site's rest hurt nobody and are not
   * counted), and the tick.
   */
  mostOfRule: Record<string, { count: number; tick: number }>;
  /** For each fight by its place in the level's row: the most helpers standing at once. */
  mostHelpers: Record<number, number>;
  /** The gate ticks the watcher was asked on. */
  asked: number;
}

/**
 * THE KNIGHT WHO KEEPS OFF A BOSS: the bed's fighter everywhere but in the fights he is told (by their place
 * in the level's row), from the tick the boss stands to the tick it is gone. There he keeps `off` L from
 * the boss's middle, as a player who reads a mark about the boss keeps out of it: he rides at full tilt to
 * the middle of the ring, or, while the boss stands nearer the middle than `off`, to the place `off` from
 * the boss on the line from the boss through the middle (with the boss on the middle itself: on the line
 * from the boss through himself); within one step of that place he lets go and stands. A hand, a chest and
 * the prompt he answers as the fighter does. He draws nothing: the same state, the same steer.
 * WHY THE MIDDLE (found Dec 9, 2026, by a probe of a rider who only backed off the boss): such a rider ends
 * on the ring's wall, a Skylord's Swoop runs through him to the wall behind him, and its perch, a named way
 * inside the wall at the lane's far end, is then on him again. From the middle every perch is far.
 * A rider of these tests and no rule of the game: it writes nothing into the state.
 */
export class KeepsOff implements BedRider {
  private readonly fighter: BedRider = new FightRider();
  /** The askings he kept off on, and the nearest he stood to the boss on one of them, middle to middle, in L. */
  kept = NONE;
  nearest = Infinity;

  constructor(private readonly fights: readonly number[], private readonly off: number) {}

  inputs(state: State): InputBody[] {
    const fight = state.boss;
    const ring = fight === null ? null : fight.ring;
    const body = fight !== null && fight.stage === 'fight' ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
    if (state.run.overlay !== null || fight === null || ring === null || body === undefined || !this.fights.includes(fight.fight)) return this.fighter.inputs(state);
    const at = state.rider.pos;
    const away = Math.sqrt((at.x - body.pos.x) ** 2 + (at.y - body.pos.y) ** 2);
    this.kept += ONE;
    if (away < this.nearest) this.nearest = away;
    // The place he rides to: the ring's middle, or the place `off` from the boss beyond the middle.
    let toX = ring.x;
    let toY = ring.y;
    const midX = ring.x - body.pos.x;
    const midY = ring.y - body.pos.y;
    const mid = Math.sqrt(midX * midX + midY * midY);
    if (mid < this.off) {
      // The line from the boss through the middle; through himself where the boss stands on the middle.
      const onMiddle = mid < BODY_L;
      const lineX = onMiddle ? at.x - body.pos.x : midX;
      const lineY = onMiddle ? at.y - body.pos.y : midY;
      const line = onMiddle ? away : mid;
      if (!(line > NONE)) return this.fighter.inputs(state);
      toX = body.pos.x + (lineX / line) * this.off;
      toY = body.pos.y + (lineY / line) * this.off;
    }
    const wayX = toX - at.x;
    const wayY = toY - at.y;
    const way = Math.sqrt(wayX * wayX + wayY * wayY);
    // One step of his ride, by the data's names: nearer than that he stands.
    if (way <= data.number('knight_ride_speed_L_s') / data.stepHz) return [{ type: 'steer', x: NONE, y: NONE }];
    // `+ 0` so that no minus zero goes into an input, as the bed's riders.
    return [{ type: 'steer', x: Math.round((wayX / way) * STEER_GRID) + 0, y: Math.round((wayY / way) * STEER_GRID) + 0 }];
  }
}

/** A rider of the bed, watched: a reader of the state at every asking. The bed's fighter where none is named. */
export class Watcher implements BedRider {
  private readonly bodyIds = new Set<number>();
  private readonly hazardById = new Map<number, SeenHazard>();
  private readonly handNos = new Set<number>();
  private lastCall = '';
  /**
   * The state the watcher was last asked on: the rules' own, which the loop steps in place, so that after
   * the ride it is the state at the ride's end. Read, never written.
   */
  last: State | null = null;
  readonly seen: Seen = { bodies: [], hazards: [], hands: [], calls: [], mostOfRule: {}, mostHelpers: {}, asked: NONE };

  constructor(private readonly fighter: BedRider = new FightRider()) {}

  inputs(state: State): InputBody[] {
    this.read(state);
    return this.fighter.inputs(state);
  }

  private read(state: State): void {
    const seen = this.seen;
    this.last = state;
    seen.asked += ONE;
    const tick = state.clock.tick;
    const wave = state.clock.wave;
    const fight = state.boss;
    const fightNo = fight === null ? null : fight.fight;
    const open = state.run.overlay;
    if (open !== null && open.kind === 'hand' && !this.handNos.has(open.handNo)) {
      this.handNos.add(open.handNo);
      seen.hands.push({ handNo: open.handNo, tick, items: open.cards.map((card) => card.item) });
    }
    const told = fight?.entryMarks;
    if (fight !== null && told !== undefined) {
      const key = `${fight.fight}:${told.from}:${told.liveAt}:${told.endAt}:${told.marks.length}`;
      if (key !== this.lastCall) {
        this.lastCall = key;
        seen.calls.push({ fight: fight.fight, tick, from: told.from, liveAt: told.liveAt, endAt: told.endAt, marks: told.marks.map((p) => ({ x: p.x, y: p.y })) });
      }
    }
    for (const e of state.enemies) {
      if (this.bodyIds.has(e.id)) continue;
      this.bodyIds.add(e.id);
      const parent = e.parent === undefined ? undefined : state.enemies.find((p) => p.id === e.parent);
      let markOff = Infinity;
      let markToldBefore = NONE;
      if (fight !== null) {
        for (const call of seen.calls) {
          if (call.fight !== fight.fight || call.tick >= tick) continue;
          for (const p of call.marks) {
            const off = Math.sqrt((p.x - e.pos.x) ** 2 + (p.y - e.pos.y) ** 2);
            if (off <= markOff) {
              markOff = off;
              markToldBefore = tick - call.tick;
            }
          }
        }
      }
      const ring = fight === null || fight.ring === null || !fight.ring.locked ? null : fight.ring;
      seen.bodies.push({
        id: e.id, body: e.body, role: e.role, hpClass: e.hpClass, form: e.form, owner: e.owner, tougher: e.tougher === true,
        parentBody: parent?.body ?? null, parent: e.parent ?? null, tick, wave, maxHp: e.maxHp, radius: e.radius, x: e.pos.x, y: e.pos.y,
        fight: fightNo, stage: fight?.stage ?? null, markOff, markToldBefore,
        wallOff: ring === null ? null : Math.sqrt((ring.x - e.pos.x) ** 2 + (ring.y - e.pos.y) ** 2) - ring.r,
        ringX: ring === null ? null : ring.x, ringY: ring === null ? null : ring.y, ringR: ring === null ? null : ring.r,
        riderOff: Math.sqrt((state.rider.pos.x - e.pos.x) ** 2 + (state.rider.pos.y - e.pos.y) ** 2),
        rx: state.rider.pos.x, ry: state.rider.pos.y,
      });
    }
    if (fight !== null) {
      const helpers = state.enemies.filter((e) => e.form === 'helper' && !e.gone).length;
      if (helpers > (seen.mostHelpers[fight.fight] ?? NONE)) seen.mostHelpers[fight.fight] = helpers;
    }
    const standing: Record<string, number> = {};
    for (const h of state.hazards) {
      const rule = h.own['rule'];
      if (typeof rule === 'string' && h.phase !== 'spent' && h.effect !== 'none') standing[rule] = (standing[rule] ?? NONE) + ONE;
      let was = this.hazardById.get(h.id);
      if (was === undefined) {
        const maker = state.enemies.find((e) => e.id === h.ownerId);
        const words: Record<string, string> = {};
        for (const [k, v] of Object.entries(h.own)) if (typeof v === 'string') words[k] = v;
        was = {
          id: h.id, attack: h.attack, owner: h.owner, class: h.class, effect: h.effect ?? null, once: h.once, phase: h.phase,
          makerBody: maker?.body ?? null, makerForm: maker?.form ?? null, makerRole: maker?.role ?? null, makerTougher: maker?.tougher === true,
          tick, wave, liveAt: h.liveAt, endAt: h.endAt, tellAt: h.tellAt ?? tick, shape: JSON.parse(JSON.stringify(h.shape)) as unknown, words,
          fight: fightNo, lastTick: tick, lastPhase: h.phase, lastStood: tick, liveSeen: NO_TICK,
          clearedSeen: NO_TICK, clearedStage: null, clearedBy: NONE,
        };
        this.hazardById.set(h.id, was);
        seen.hazards.push(was);
      }
      was.lastTick = tick;
      was.lastPhase = h.phase;
      if (h.phase !== 'spent') was.lastStood = tick;
      if (h.phase === 'live' && was.liveSeen === NO_TICK) was.liveSeen = tick;
      // The clearing is done on the first tick the clock stands on the fight's clearAt or past it (the
      // contract's BossFight.clearAt); the watcher reads before the step, so "past it" is the tick after.
      // Where the fight tells no clearAt it is counted back from the warning's end by the plan's two values
      // (the contract: "Absent = not told: the reader counts back as before").
      if (fight !== null && h.phase !== 'spent' && was.clearedSeen === NO_TICK) {
        const clearAt = fight.clearAt ?? fight.warningUntil - WARNING + CLEARS_AT;
        if (tick > clearAt) {
          was.clearedSeen = tick;
          was.clearedStage = fight.stage;
          was.clearedBy = tick - clearAt;
        }
      }
    }
    for (const [key, count] of Object.entries(standing)) {
      const most = seen.mostOfRule[key];
      if (most === undefined || count > most.count) seen.mostOfRule[key] = { count, tick };
    }
  }
}

export interface LandRide {
  level: LevelData;
  run: BedRun;
  seen: Seen;
  cap: number;
  /** The rules' state as the ride left it (the watcher's last); null for a ride that was never asked. */
  ended: State | null;
}

/**
 * The start of a ride of a level of the land: the bed's, with the level's id, kept alive, at a view of 1,
 * and with the level's loan of a found weapon as the app lays it at Ride.
 */
export function startOf(level: LevelData): RunStart {
  return { ...start, level: level.id, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE, loan: loanAt(level.id, start.poolUnlocks) };
}

/**
 * One whole ride of the level at a place of the land's list, watched: by the bed's fighter, or by the rider
 * named (`who` is his name in the run's own name).
 */
export function landRide(place: number, rider?: BedRider, who = 'the fighter'): LandRide {
  const level = levelAt(place);
  const cap = CAP_LENGTHS * ticksOf(level.lengthS);
  const watcher = new Watcher(rider);
  const run = bedRun(`${who} on ${level.id}, seed ${SEED}, a view of 1, watched`, SEED, watcher, { start: startOf(level), capSteps: cap });
  return { level, run, seen: watcher.seen, cap, ended: watcher.last };
}

/** The wave clock's ticks as seconds of the level: a unit, read from the data's step. */
export function waveS(ticks: number): number {
  return ticks / data.stepHz;
}
