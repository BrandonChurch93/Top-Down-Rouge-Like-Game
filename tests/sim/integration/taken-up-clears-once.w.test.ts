// The row O3495, the witness W: a bolt of the enemies loosed AFTER the moment of a warning laid anew at a
// take-up must not be cleared in silence. The rows of play are in taken-up-clears-once.test.ts beside this
// file; they count for the enemies' effect and assert nothing of it. This file asserts it, on a body it
// sends in itself.
//
// A SEPARATE DIAGNOSTIC, NOT A RIDE OF ORDINARY PLAY: one body is sent in by the test, and the enemies' own
// `move` is watched. It is the witness W of O3495 for a bolt loosed AFTER the moment of a warning laid anew.
//
// WHY AFTER THE MOMENT: a fresh body's first bolt cannot leave before the arrival's grace and the bolt's tell
// are both over, and by the data the two are longer than the wait from a take-up to the moment. So no bolt of
// a body sent in after a take-up can stand the tick before the moment, and none is looked for there. No clock
// is forced and the grace is not gone round.
//
// THE SHAPE: a save whose clearing was done is taken up; the boss lays the warning anew. After the take-up's
// doors and after the first world tick (the step of Resume is tick one), one regular Crossbowman is sent in by
// the enemies' own door, in the middle of its bolt's band on the knight's line, as the enemies' own test of
// the row does. ITS HEALTH, FOR THE TEST ALONE, is its own times the bed's bound of steps (the request's own
// `hpMult`), so that the knight's weapons do not take it inside the walk. The knight stands and is kept alive.
// The body's grace runs, its tell spans the moment, and it looses its one bolt after the moment, inside the
// warning. Nothing waits on a fixed tick: the walk goes to the fight's start and the birth is looked for.
//
// THE WATCH: the real modules are handed to the take-up with ONE member seen through: `enemies.move`. The
// seen-through member calls the real `move` once, with the real module as its receiver and the loop's own
// arguments, and then copies primitives of the body's records out of the state (the hazard's number, its
// attack, its phase, its live tick, the clock's tick, the stage). It writes nothing, calls nothing twice and
// delays nothing. Every other member, the take-up's door above all, is the real one, untouched.
// WHY: on main the bolt is made live and spent inside one `move`, and the spent leave in the same tick's
// clean-up; at the tick's end a bolt born and cleared looks like a bolt never loosed.
//
// THE ROWS, each apart. A fixture's failure is never the red looked for.
//   OWED  (the save before the clearing): the boss takes the fresh body at the moment and it looses nothing.
//         It gives the moment M, counted in world ticks from Resume. No bolt is asked of this arm.
//   PRE   (at, fight): the warning is a giant's at every tick, the body stands, the knight does not rise, the
//         real `move` was called once in every world tick, through the tick the bolt leaves.
//   BORN  (at, fight): exactly one record of the body is born in the walk, right after a `move`, its live tick
//         that very tick, inside the warning, after M, the regular bolt, no sooner than grace and tell allow.
//   W     (at, fight): ONE assertion. With PRE and BORN held, the bolt must not leave in silence: the tick it
//         is no longer unspent must say its end (hazardEnded of that owner and attack). THE RED LOOKED FOR:
//         W in `at` and in `fight`, at its one expect, the message beginning CLEARED.
//         A record born spent WITH an end said is a wall's (a fixture's failure); two ends are a fixture's.
//   ARMS  every arm was ridden: a body sent in, ticks walked, the fight reached. No arm is passed over in
//         silence.
// A GREEN IS A BOLT SEEN TO ITS END. The fight must be reached; the bolt must leave in
// a tick AFTER its birth with exactly one end of that owner and attack said there, and no other end of that
// owner in the whole walk; the attack must be the data's regular bolt by its exact name; the owner stands and
// the knight does not rise through that tick. Anything else that is not the silent leaving is a fixture's.
// The red says CLEARED only where the record was born spent; a record born live that leaves later in silence
// is red at the same line under the word SILENT END. A shot of the body first seen with a live tick not its
// move's is a fixture's fault under its own word, LATE RECORD.
// By the watch (phase right after the move) and by the events (the end said or not): two truths, kept apart;
// both are in the message.
// WHAT A FAILURE SAYS: its FIRST cause alone, then one text of what the walk saw of the body. No row asserts
// on that text.
// No number of the game is typed: the moment, the grace, the tell, the band and the birth are read.

import { beforeAll, describe, expect, it } from 'vitest';
import { ZOOM_NONE, buildModules, createSim, hashState, resumeRide } from '../../../src/sim/index';
import type { Enemy, InputBody, RunStart, Sim, State, StepReport } from '../../../src/sim/index';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { num } from '../../../src/sim/enemies/reads';
import { settingNumber } from '../../../src/data/index';
import { BED_SEEDS, CAP_STEPS, FightRider, StandRider, start } from './bed';
import { BED_MS, rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const HALVES = 2;
/** The contract's word for no slot (SpawnRequest.slot). */
const NO_SLOT = -1;
const SEED = BED_SEEDS[NONE];
const START: RunStart = { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE };
const ROW = 'computer';
const HOLD: InputBody = { type: 'pause' };
const LET: InputBody = { type: 'resume' };
/** The knight told to stand. */
const STILL: InputBody = { type: 'steer', x: NONE, y: NONE };
/** The body sent in, its card and its shot's hand, by their names; the middle of the bolt's band. */
const LAND = 'LA1';
const BODY = 'Brigand Crossbowman';
const BOLT = 'Single Bolt, Skirmisher';
const SHOT = 'skirmisher.shot';
const MID = (num(BOLT, 'rangeFrom_L') + num(BOLT, 'range_L')) / HALVES;

const inWarning = (s: State): boolean => s.boss !== null && s.boss.stage === 'warning';
const inFight = (s: State): boolean => s.boss !== null && s.boss.stage === 'fight';
const open = (text: string): State => JSON.parse(text) as State;

/** The save as a store holds it: the last checkpoint's state, of this very step, as a text that loses nothing. */
function stored(sim: Sim): string {
  const kept = sim.saved();
  expect(hashState(kept), 'the last checkpoint is the state as it stands').toBe(sim.hash());
  const text = JSON.stringify(kept);
  expect(hashState(open(text)), 'the save through a text is the save').toBe(hashState(kept));
  return text;
}
/** A Pause, its checkpoint as a text (H2), and its end. */
function held(sim: Sim): string {
  expect(sim.step([HOLD]).checkpoints.length, 'a Pause is checkpointed (H2)').toBeGreaterThan(NONE);
  const text = stored(sim);
  sim.step([LET]);
  return text;
}

/** The ride of play to the level's first fight and its three saves: before the clearing, after it, in the fight. */
function saves(): Record<'before' | 'at' | 'fight', string> {
  const sim = createSim(START, SEED, ROW, buildModules());
  const rider = new FightRider();
  const to = (stop: (s: State, r: StepReport) => boolean): void => {
    for (let n = NONE; n < CAP_STEPS; n += ONCE) if (stop(sim.state, sim.step(rider.inputs(sim.state)))) return;
    throw new Error('The ride did not come to what it was walked to within the bed\'s bound.');
  };
  to((s, r) => inWarning(s) && r.checkpoints.length > NONE);
  const before = stored(sim);
  to((_s, r) => r.events.some((e) => e.type === 'fieldCleared'));
  const at = held(sim);
  to(inFight);
  const fight = held(sim);
  return { before, at, fight };
}

/** The contract's word for a warning with no body of its fight on the field, a giant's (BossFight.enemyId). */
const NO_BODY = -1;
/** FOR THE TEST ALONE: the health of the body sent in is its own times the bed's bound of steps (SpawnRequest.hpMult). */
const TOUGH = CAP_STEPS;
/** The bolt's band, the data's. */
const NEAR = num(BOLT, 'rangeFrom_L');
const FAR = num(BOLT, 'range_L');
/** How many of the events that named the body a failure's text shows. */
const SHOWN = 12;
/** The regular bolt's name as its hazard bears it: the data's name of the attack, before its comma. */
const REGULAR = (BOLT.split(',')[NONE] ?? '').trim();

type Mods = ReturnType<typeof buildModules>;

/**
 * The real modules, with the enemies' `move` alone seen through. The seen-through `move` calls the real one
 * once, the real module its receiver and the loop's arguments its arguments, and then lets `see` read the
 * state. Every other member is the real module's own, read from it as it stands (the take-up's door too).
 */
function watched(see: (s: State) => void): Mods {
  const real = buildModules();
  const true_ = real.enemies;
  const move = (...args: Parameters<Mods['enemies']['move']>): void => {
    Reflect.apply(true_.move, true_, args);
    const [state] = args;
    see(state);
  };
  // An empty thing stands before the real module and answers every question with the real module's own answer,
  // `move` alone excepted: so nothing of the real module is copied, frozen or not, and nothing of it is left out.
  const enemies = new Proxy({} as Mods['enemies'], {
    get: (_, key): unknown => (key === 'move' ? move : (Reflect.get(true_, key, true_) as unknown)),
    has: (_, key): boolean => Reflect.has(true_, key),
    ownKeys: (): (string | symbol)[] => Reflect.ownKeys(true_),
    getOwnPropertyDescriptor: (_, key): PropertyDescriptor | undefined => {
      const held = Reflect.getOwnPropertyDescriptor(true_, key);
      return held === undefined ? undefined : { ...held, configurable: true };
    },
  });
  return { ...real, enemies };
}

/** A record of the body, as copied right after the `move` that first showed it. Primitives alone. */
interface Rec {
  id: number; // the hazard's number
  attack: string;
  phase: string; // 'spent' where the same move's clearing took it
  liveAt: number; // its live tick
  at: number; // the clock's tick at that move
  warned: boolean; // a giant's warning stood at that move
}
/** An end said of the body's attack. */
interface End { attack: string; hit: boolean }
/** One world tick of the walk, counted from the step of Resume (tick one). */
interface Tick {
  moves: number; // calls of the real `move` in this step
  born: Rec[]; // the body's shots first seen right after this step's `move`, their live tick that tick
  unspent: number[]; // the numbers of the body's shots not spent at the step's end
  stands: boolean; // the body is on the field at the step's end
  ends: End[]; // hazardEnded of the body's number and kind, said in this step
  cleared: number; // fieldCleared said in this step
  removed: number; // the bodies it said it removed
  giant: boolean; // a giant's warning stands at the step's end
  toGo: number; // ticks of the warning to go at the step's end
  rises: number; // the knight's rises so far
}
/** What the walk saw of the body sent in, for the text of a failure. */
interface Diag {
  sentAt: number; // the world ticks counted when it was sent in
  form: string;
  hp: number;
  maxHp: number;
  away: number; // its distance from the knight when sent in
  tell: number; // the bolt's tell in ticks, the data's
  grace: number; // the arrival's grace in ticks, the settings'
  clock: number; // the clock's tick when it was sent in
  asked: string; // the place asked of `spawn`
  given: string; // the place `spawn` gave
  after: string; // its place at the end of its first world tick
  onScreen: number; // its onScreenTick as `spawn` gave it back
  lastOnScreen: number; // its onScreenTick at the end of the last tick it stood
  hold: number; // its holdAttackUntil then; none where it bears none
  stun: number; // its stunUntil then
  goneAt: number; // the count of the first world tick that ended without it; none where it stood to the end
  lastHp: number; // its health at the end of the last tick it stood
  lastAway: number; // its distance from the knight then
  left: string; // the row of state.departed that names it; empty where none was seen
  named: string[]; // `tick:type` of each event that named its number
  marks: string[]; // `hand/attack/phase` of every hazard that named it its owner, at a move or at a step's end
  late: string[]; // each shot of the body first seen right after a move with a live tick that is not that move's
}
const diag = (): Diag => ({ sentAt: NONE, form: '', hp: NONE, maxHp: NONE, away: NONE, tell: NONE, grace: NONE, clock: NONE, asked: '', given: '', after: '', onScreen: NONE, lastOnScreen: NONE, hold: NONE, stun: NONE, goneAt: NONE, lastHp: NONE, lastAway: NONE, left: '', named: [], marks: [], late: [] });
interface Probe { body: Enemy | null; ticks: Tick[]; diag: Diag; reached: boolean }

/** Whether an event names a body by its number, under any of the contract's names for it. */
const names = (e: unknown, id: number): boolean => {
  const row = e as Record<string, unknown>;
  return row['id'] === id || row['enemyId'] === id || row['target'] === id;
};

/** A take-up of `text`, the body sent in after its doors and after the first world tick, walked to the fight's start. */
function sent(text: string): Probe {
  const probe: Probe = { body: null, ticks: [], diag: diag(), reached: false };
  const d = probe.diag;
  const known = new Set<number>();
  let moves = NONE;
  let fresh: Rec[] = [];
  // THE WATCH: values alone, copied right after the real `move`, before the rest of the tick.
  const sim = resumeRide(open(text), watched((s) => {
    moves += ONCE;
    const body = probe.body;
    if (body === null) return;
    for (const h of s.hazards) {
      if (h.owner !== 'enemies' || h.ownerId !== body.id) continue;
      const mark = `${String(h.own['hand'])}/${h.attack}/${String(h.phase)}`;
      if (!d.marks.includes(mark)) d.marks.push(mark);
      if (h.own['hand'] !== SHOT || known.has(h.id)) continue;
      known.add(h.id);
      if (h.liveAt !== s.clock.tick) {
        d.late.push(`hazard ${h.id}, '${h.attack}', ${String(h.phase)}, live tick ${h.liveAt} at clock ${s.clock.tick}`);
        continue;
      }
      fresh.push({ id: h.id, attack: h.attack, phase: String(h.phase), liveAt: h.liveAt, at: s.clock.tick, warned: s.boss !== null && s.boss.stage === 'warning' && s.boss.enemyId === NO_BODY });
    }
  }));
  const stand = new StandRider();
  let ends: End[] = [];
  let cleared = NONE;
  let removed = NONE;
  for (let n = NONE; n < CAP_STEPS && !inFight(sim.state); n += ONCE) {
    if (probe.body === null && probe.ticks.length === ONCE) {
      const knight = sim.state.rider.pos;
      // THE ONE CONSTRUCTED THING: the body, by the enemies' own door, after the doors of the take-up.
      probe.body = sim.modules.enemies.spawn(sim.state, sim.ctx, { body: bodyId(sim.data, LAND, BODY), form: 'regular', pos: { x: knight.x + MID, y: knight.y }, hpMult: TOUGH, hp: null, slot: NO_SLOT });
      d.sentAt = probe.ticks.length;
      d.form = probe.body.form;
      d.hp = probe.body.hp;
      d.maxHp = probe.body.maxHp;
      d.away = Math.hypot(probe.body.pos.x - knight.x, probe.body.pos.y - knight.y);
      d.tell = sim.ctx.ticks(num(BOLT, 'tell_s'));
      d.grace = sim.ctx.ticks(settingNumber('arrival_grace_s'));
      d.clock = sim.state.clock.tick;
      d.asked = `${knight.x + MID},${knight.y}`;
      d.given = `${probe.body.pos.x},${probe.body.pos.y}`;
      d.onScreen = probe.body.onScreenTick;
    }
    // A save taken in a Pause is taken up in it. The step that ends the Pause takes its inputs and then runs a
    // world tick: it is a step of this walk, and its tick is counted with its report.
    const lift: InputBody[] = sim.state.run.pause !== null ? [LET] : [];
    const still: InputBody[] = n === NONE ? [STILL] : [];
    const report = sim.step([...lift, ...still, ...stand.inputs(sim.state)]);
    const body = probe.body;
    for (const e of report.events) {
      if (e.type === 'hazardEnded' && body !== null && e.id === body.id && e.body === body.body) ends.push({ attack: e.attack, hit: e.hit });
      if (body !== null && names(e, body.id)) d.named.push(`${probe.ticks.length + ONCE}:${e.type}`);
      if (e.type === 'fieldCleared') {
        cleared += ONCE;
        removed += e.removed;
      }
    }
    if (!report.worldTick) continue;
    const fight = sim.state.boss;
    const own = sim.state.hazards.filter((h) => body !== null && h.owner === 'enemies' && h.ownerId === body.id);
    probe.ticks.push({
      moves,
      born: fresh,
      unspent: own.filter((h) => h.own['hand'] === SHOT && h.phase !== 'spent').map((h) => h.id),
      stands: body !== null && sim.state.enemies.some((e) => e.id === body.id && !e.gone),
      ends,
      cleared,
      removed,
      giant: fight !== null && fight.stage === 'warning' && fight.enemyId === NO_BODY,
      toGo: fight === null ? NONE : fight.warningUntil - sim.state.clock.tick,
      rises: sim.state.stats.rises,
    });
    moves = NONE;
    fresh = [];
    ends = [];
    cleared = NONE;
    removed = NONE;
    if (body === null) continue;
    // For the text of a failure alone.
    for (const h of own) {
      const mark = `${String(h.own['hand'])}/${h.attack}/${String(h.phase)}`;
      if (!d.marks.includes(mark)) d.marks.push(mark);
    }
    const here = sim.state.enemies.find((e) => e.id === body.id && !e.gone);
    if (here !== undefined) {
      d.lastHp = here.hp;
      d.lastAway = Math.hypot(here.pos.x - sim.state.rider.pos.x, here.pos.y - sim.state.rider.pos.y);
      d.lastOnScreen = here.onScreenTick;
      d.hold = here.holdAttackUntil ?? NONE;
      d.stun = here.stunUntil;
      if (probe.ticks.length === d.sentAt + ONCE) d.after = `${here.pos.x},${here.pos.y}`;
    } else if (d.goneAt === NONE) d.goneAt = probe.ticks.length;
    const row = sim.state.departed.find((x) => x.enemyId === body.id);
    if (row !== undefined && d.left === '') d.left = JSON.stringify(row);
  }
  // Whether the walk ended at the fight's start, and not at the bed's bound.
  probe.reached = inFight(sim.state);
  return probe;
}

let owed: Probe;
const up: Record<'at' | 'fight', Probe> = { at: { body: null, ticks: [], diag: diag(), reached: false }, fight: { body: null, ticks: [], diag: diag(), reached: false } };
/** The moment, in world ticks from Resume: the first clearing said after a take-up of the save before it. */
let M = NONE;

/** The count of the first world tick that is so; none where no tick is. */
const first = (p: Probe, is: (t: Tick, n: number) => boolean): number => p.ticks.findIndex((t, i) => is(t, i + ONCE)) + ONCE;

/** The body's one bolt in the walk: the tick of its birth, its record, the tick it left, the ends said there. */
interface Fate { R: number; rec: Rec; L: number; said: number; all: number }
function fate(p: Probe): Fate | null {
  const R = first(p, (t) => t.born.length > NONE);
  const rec = R === NONE ? undefined : p.ticks[R - ONCE]?.born[NONE];
  if (rec === undefined) return null;
  // Born spent, it left in the tick of its birth; else it left in the first tick that ended without it unspent.
  const L = rec.phase === 'spent' ? R : first(p, (t, n) => n >= R && !t.unspent.includes(rec.id));
  const said = L === NONE ? NONE : (p.ticks[L - ONCE]?.ends ?? []).filter((e) => e.attack === rec.attack).length;
  // Every end said of that owner in the whole walk, whatever its attack.
  const all = p.ticks.reduce((sum, t) => sum + t.ends.length, NONE);
  return { R, rec, L, said, all };
}

/** What the walk saw of the body sent in, as one text for a failure. No row asserts on it. */
const whatOf = (p: Probe): string => {
  const d = p.diag;
  const f = fate(p);
  const more = d.named.length > SHOWN ? ` and ${d.named.length - SHOWN} more` : '';
  const births = p.ticks.flatMap((t, i) => t.born.map((r) => `tick ${i + ONCE}: hazard ${r.id}, '${r.attack}', ${r.phase} after the move, live tick ${r.liveAt} at clock ${r.at}, ${r.warned ? 'in' : 'NOT in'} a giant's warning`));
  return `[the moment ${M}; births: ${births.length === NONE ? 'none' : births.join(' | ')}; the bolt left at tick ${f === null ? NONE : f.L} (0 = it did not) with ${f === null ? NONE : f.said} ends said there, ${f === null ? NONE : f.all} ends of that owner in the whole walk; the fight ${p.reached ? 'reached' : 'NOT reached'}; the body: sent in at tick ${d.sentAt} (clock ${d.clock}), form ${d.form}, health ${d.hp} of ${d.maxHp} (the request's multiplier ${TOUGH}), ${d.away} from the knight (the band ${NEAR} to ${FAR}); the grace ${d.grace} and the tell ${d.tell} ticks, the two ${d.grace + d.tell}; its onScreenTick at birth ${d.onScreen} and at its last tick ${d.lastOnScreen}, holdAttackUntil ${d.hold} (0 = none), stunUntil ${d.stun}; asked at ${d.asked}, given ${d.given}, after its first tick ${d.after}; first absent at tick ${d.goneAt} (0 = it stood to the end), its health at its last tick ${d.lastHp}, then ${d.lastAway} from the knight; departed: ${d.left === '' ? 'no row' : d.left}; events that named it: ${d.named.length === NONE ? 'none' : d.named.slice(NONE, SHOWN).join(' ')}${more}; hazards of its number by hand/attack/phase: ${d.marks.length === NONE ? 'none' : d.marks.join(' ')}; shots first seen late: ${d.late.length === NONE ? 'none' : d.late.join(' | ')}; ticks walked ${p.ticks.length}]`;
};

/** OWED: what is not as the arm before the clearing must be. */
function taken(p: Probe): string[] {
  const off: string[] = [];
  if (p.body === null) return ['no body was sent in'];
  if (M === NONE) return ['no clearing was said in the walk'];
  if (p.ticks[M - ONCE - ONCE]?.stands !== true) off.push(`the body did not stand the tick before the moment ${M}`);
  if (p.ticks[M - ONCE]?.stands !== false) off.push(`the body stood at the moment ${M}: the clearing did not take it`);
  if ((p.ticks[M - ONCE]?.removed ?? NONE) < ONCE) off.push('the clearing said it removed no body');
  if (p.ticks.some((t) => t.born.length > NONE)) off.push('a bolt of the body was born in this arm');
  if (!p.reached) off.push(`NO FIGHT: the walk of ${p.ticks.length} ticks did not reach the fight`);
  return off;
}

/** PRE: what is not as the probe lays it, through the tick the bolt left (the walk's end where it did not). */
function laid(p: Probe): string[] {
  const off: string[] = [];
  if (p.body === null) return ['no body was sent in'];
  const f = fate(p);
  // Where the bolt did not leave, the walk's last tick is left out: the step that starts the fight ends the warning.
  const through = f === null || f.L === NONE ? p.ticks.length - ONCE : f.L;
  const rises = p.ticks[NONE]?.rises ?? NONE;
  const lost = first(p, (t, n) => n > p.diag.sentAt && n <= through && !t.stands);
  if (lost !== NONE) off.push(`OWNER LOSS: the body does not stand at tick ${lost}`);
  const rose = first(p, (t, n) => n <= through && t.rises !== rises);
  if (rose !== NONE) off.push(`RISE: the knight rose at tick ${rose}`);
  const plain = first(p, (t, n) => n <= through && !t.giant);
  if (plain !== NONE) off.push(`no giant's warning at tick ${plain}`);
  const odd = first(p, (t, n) => n <= through && t.moves !== ONCE);
  if (odd !== NONE) off.push(`the real move was called ${p.ticks[odd - ONCE]?.moves ?? NONE} times in tick ${odd}`);
  if (!p.reached) off.push(`NO FIGHT: the walk of ${p.ticks.length} ticks did not reach the fight`);
  return off;
}

/** BORN: what is not as the birth must be. Looked at before anything is asked of spent or of an end. */
function born(p: Probe): string[] {
  const off: string[] = [];
  if (p.diag.late.length > NONE) off.push(`LATE RECORD: ${p.diag.late.length} shots of the body were first seen with a live tick not their move's: ${p.diag.late.join(' | ')}`);
  const f = fate(p);
  if (f === null) return [...off, 'NO BIRTH: no bolt of the body was born inside the walk'];
  const twins = p.ticks.reduce((sum, t) => sum + t.born.length, NONE);
  if (twins !== ONCE) off.push(`TWIN: ${twins} records of the body were born in the walk`);
  if (!f.rec.warned || (p.ticks[f.R - ONCE]?.toGo ?? NONE) <= NONE) off.push(`the birth at tick ${f.R} is not inside the warning`);
  if (M === NONE || f.R <= M) off.push(`the birth at tick ${f.R} is not after the moment ${M}`);
  if (f.rec.liveAt !== f.rec.at) off.push(`the record's live tick ${f.rec.liveAt} is not the tick of its move ${f.rec.at}`);
  if (REGULAR.length === NONE || f.rec.attack !== REGULAR) off.push(`the attack '${f.rec.attack}' is not the regular bolt '${REGULAR}'`);
  if (f.R - p.diag.sentAt < p.diag.grace + p.diag.tell) off.push(`the birth at tick ${f.R} is sooner than the grace and the tell allow`);
  return off;
}

beforeAll(() => {
  const save = saves();
  owed = sent(save.before);
  M = first(owed, (t) => t.cleared > NONE);
  up.at = sent(save.at);
  up.fight = sent(save.fight);
  console.log(`  W, constructed: owed ${whatOf(owed)}; at ${whatOf(up.at)}; fight ${whatOf(up.fight)}`);
}, BED_MS);

describe('W, ARMS: no arm is passed over in silence', () => {
  it('every arm was ridden: a body sent in, ticks walked, the fight reached', () => {
    const arms: [string, Probe][] = [['owed', owed], ['at', up.at], ['fight', up.fight]];
    const off = arms.flatMap(([name, p]) => [
      ...(p.body === null ? [`${name}: no body was sent in`] : []),
      ...(p.ticks.length === NONE ? [`${name}: no tick was walked`] : []),
      ...(p.reached ? [] : [`${name}: the fight was not reached`]),
    ]);
    expect(off.join('; ')).toBe('');
  });
});

describe('W, OWED: before the clearing, the boss takes the fresh body at the moment and it looses nothing', () => {
  it('the body stands to the moment, is taken there, and no bolt of it is born', () => {
    expect(taken(owed)[NONE] ?? '', whatOf(owed)).toBe('');
  });
});

describe.each(['at', 'fight'] as const)('W, a take-up of the save %s: a bolt loosed after the moment of the warning laid anew', (name) => {
  it('PRE: a giant\'s warning, the body standing, no rise, one real move a tick, through the tick the bolt left', () => {
    expect(laid(up[name])[NONE] ?? '', whatOf(up[name])).toBe('');
  });
  it('BORN: one record of the body is born right after a move, inside the warning, after the moment', () => {
    expect(born(up[name])[NONE] ?? '', whatOf(up[name])).toBe('');
  });
  it('W: the bolt born after the moment does not leave in silence', () => {
    const p = up[name];
    const off = [...laid(p), ...born(p)];
    if (off.length > NONE) throw new Error(`FIXTURE, NOT THE MEASURE (${name}): ${off[NONE] ?? ''} ${whatOf(p)}`);
    const f = fate(p);
    if (f === null) throw new Error(`FIXTURE, NOT THE MEASURE (${name}): no birth ${whatOf(p)}`);
    if (f.rec.phase === 'spent' && f.said > NONE) throw new Error(`FIXTURE, NOT THE MEASURE (${name}): WALL END: born spent with its end said ${whatOf(p)}`);
    if (f.L === NONE) throw new Error(`FIXTURE, NOT THE MEASURE (${name}): NO END SEEN: the bolt had not left when the fight began ${whatOf(p)}`);
    const silent = f.said === NONE;
    if (silent && f.all > NONE) throw new Error(`FIXTURE, NOT THE MEASURE (${name}): ${f.all} ends of the owner were said, none in the tick the bolt left ${whatOf(p)}`);
    if (!silent && (f.said !== ONCE || f.all !== ONCE)) throw new Error(`FIXTURE, NOT THE MEASURE (${name}): ${f.said} ends said in the tick the bolt left and ${f.all} in the whole walk, not one and one ${whatOf(p)}`);
    if (!silent && f.L <= f.R) throw new Error(`FIXTURE, NOT THE MEASURE (${name}): the bolt's end was said in the tick of its birth: no flight was seen ${whatOf(p)}`);
    // THE ONE ASSERTION. Green here is: born live after the moment, left in a later tick, its one end said there.
    // CLEARED is said only where the record was born spent; a later silent leaving is said as what was seen.
    const word = f.rec.phase === 'spent' ? 'CLEARED' : 'SILENT END';
    expect(silent, `${word} (${name}): the body's one bolt, born at tick ${f.R} after the moment ${M}, was ${f.rec.phase} right after its move, left at tick ${f.L} and no end of it was said; the owner stood and the knight did not rise ${whatOf(p)}`).toBe(false);
  });
});
