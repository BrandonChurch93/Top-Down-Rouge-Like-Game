// A RESTLESS PLAYER ON THE REAL LOOP: one who turns the window, and one who pauses in every way there is.
// (The lead's yes of Dec 8, 2026, 9:51 PM MT, on a throwaway look of the same evening: no rider of the bed
// ever sent a `view`, a `pause`, a `background`, a `focusLost`, a `freeze` or a prompt of Pause.)
// THE PLAN'S LINES: game-plan/GAME-PLAN-exact-rules.md l.195, I6: "When visibility goes to background, save
// and pause live play every time; leave any open decision frozen. When foreground returns do not auto-ride:
// require Resume"; "For ordinary focus loss while still visible, `Pause on focus loss` controls whether live
// play pauses"; "support sideways without changing the build, seed, timer, HUD values or card positions";
// l.103, G6: End the run and Restart "require a separate explicit Confirm ... and no payout effect on
// Cancel"; game-plan/SOUND.md l.1479: "Pause opens and the fight freezes"; game-plan/SCREENS-run.md l.953
// and l.991: Back opens Pause, "freezing the `3.0 s` warning timer until resumed", "freezing boss health and
// Runner escape clock". The contract's word for it (src/sim/contract/types.ts, Clock.tick): "A tick under a
// hand, a chest, Pause, a prompt or a freeze is no tick at all". And for the window
// (src/sim/contract/modules.ts, solidsWindow): "the loop calls it when it takes an input `view` at the gate,
// where no step of the field runs".
// THE RIDES, on the bed's first level and first seed, by the bed's fighter kept alive (so no ride ends in the
// bound). Together they step no more often than one whole level does: half of the level's time is shared
// between the two long rides (the pauser and the calm one), half among the six short ones. Bounds of the
// test, not figures of a rule.
//   THE TURNED WINDOW, a clause of the view, so ridden at the data's own start AND at a view of 1 BY NAME
//     (the lead's rule of Dec 5, 2026, 7:56 PM MT): over the fighter a player who lays the window wider,
//     then taller, then as it was, again and again, with his own steering in the same step; from the
//     second round on he lays it back as it was under a Pause of his own.
//   THE PAUSER, at a view of 1 BY NAME (no clause of his is of the view): over the fighter a player who, at
//     every hand and every chest that opens and again and again in live play, goes to the background, loses
//     the focus, is frozen and thawed, opens Pause and asks and cancels each of its three prompts, and comes
//     back by Resume. An answer of the fighter's is never lost: it rides the step that opens the gate again.
//   THE CALM ONE: the fighter alone, for as many steps. He wastes none under a Pause, so he rides further:
//     the two are read side by side at marks of the WORLD's clock, each at the first asking that shows it.
//   REDUCE MOTION, at a view of 1 BY NAME: the fighter alone, and the fighter who sets Reduce motion at his
//     first asking (game-plan/BALANCE-feel.md l.178: it "sets `camera_lead_s = 0.0`", so the view stands
//     elsewhere, and the foes come in by the view), each ridden twice. It is the RED CONTROL of the pauser's
//     clause as well: the comparing can tell two rides apart.
// One clause a test:
//   the turned window: every view sent is the view the state holds at the next asking, and the bed's guards
//     find no fault (RED before the guard's list of what the gate may call held `field.solidsWindow`);
//   the guard's own clause, with its RED CONTROL: the loop asks the solids' window once for every view it
//     takes and for nothing else, under a closed gate too; asked with no view sent, or not asked at a view,
//     is a fault;
//   the rides of the pauser and the calm one are whole: stepped, rode, killed, picked a card, opened a chest,
//     none ended, and the pauser paused under a hand, under a chest and in live play, never rode a step under
//     a gate he had closed, and left none closed;
//   Pause is no tick at all: at every mark the pauser reached, his state is the calm one's in every part but
//     the gate's own count (and an open decision's first tick of input, which is counted by it), the
//     checkpoints and the time since the last one; with those laid alike the parts that hold them are alike
//     too; and by the last mark the pauser has made more checkpoints and stepped the gate more often;
//   Reduce motion may play another level, and each ride played again is itself (the lead's word of Dec 8,
//     2026, 9:51 PM MT: no fault, as the plan has it): here the ride with it ends in another state than the
//     ride without, the option aside, and each of the two ridden a second time ends in its own;
//   a save made at a Pause or at the background comes back (exact-rules l.121, H2: "Checkpoint at ... Pause,
//     background"; l.103, G6: "Save and leave writes the current paused checkpoint"): the pauser's ride kept
//     what a save would write at every checkpoint; the last save of each kind (why it was made, and whether a
//     hand or a chest stood open under it), read back from its text and taken up by resumeSim with the rest
//     of the ride's inputs, ends in the state the ride that went on ended in, checkpoints and all; and it
//     comes back PAUSED (l.195, I6: "do not auto-ride: require Resume"): the save holds Pause's own rows, and
//     taken up and stepped with no input it runs no tick of the world, again and again;
//   and the bed's guards on every ride.
// NOT HELD HERE: a whole level so ridden (a throwaway look of Dec 8, 2026, rode LA1.1 whole both ways, to
// the same Clear, kills and gold, and is STATED in work/INTEGRATION.md); what Quick chests does; the save
// that Pause and the background write, as a file on the machine (Phase 2); a save taken up from an earlier
// one of its kind than the last; what the page does with the focus and the
// stick; a prompt confirmed (it ends the run: the loop's own tests).
// No number of the game is typed: the window's sizes are sums of the start's own, the level's time is the
// data's, the seed is the bed's first, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { VIEW_UNITS_PER_L, ZOOM_NONE, buildModules, hashState, resumeSim, ticksOf } from '../../../src/sim/index';
import type { InputBody, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, bedRun, data, level, orderFault, resumeFrom, start } from './bed';
import type { BedRider, BedRun, BedSave } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONE = 1;
/** The long rides and the short ones: each kind shares half of the level's time. */
const LONG = ['the pauser', 'the calm one'] as const;
const SHORT = ['the turned window, the data\'s own start', 'the turned window, a view of 1', 'Reduce motion off', 'Reduce motion off, again', 'Reduce motion on', 'Reduce motion on, again'] as const;
const [PAUSER, CALM] = LONG;
const [WINDOW_OWN, WINDOW_ONE, OFF, OFF_AGAIN, ON, ON_AGAIN] = SHORT;
const KINDS = [LONG, SHORT].length;
/** The most steps of a long ride and of a short one. Bounds of the test. */
const LONG_STEPS = Math.floor(ticksOf(level.lengthS) / (KINDS * LONG.length));
const SHORT_STEPS = Math.floor(ticksOf(level.lengthS) / (KINDS * SHORT.length));
/** How many times over a restless player goes through his ways in one ride. A bound of the test. */
const ROUNDS = 2;

type Prompt = 'leave' | 'endRun' | 'restart';
const ask = (prompt: Prompt): InputBody => ({ type: 'prompt', prompt, answer: 'ask' });
const no = (prompt: Prompt): InputBody => ({ type: 'prompt', prompt, answer: 'cancel' });
/**
 * The ways of a pause, each a list of steps: every step but the last leaves the gate closed, the last opens
 * it again. With `Pause on focus loss` off a lost focus closes nothing, so it is one step alone.
 */
const PAUSES: InputBody[][][] = [
  [[{ type: 'pause' }], [{ type: 'resume' }]],
  [[{ type: 'background' }], [{ type: 'resume' }]],
  data.on('pause_on_focus_loss') ? [[{ type: 'focusLost' }], [{ type: 'resume' }]] : [[{ type: 'focusLost' }]],
  [[{ type: 'freeze' }], [], [{ type: 'thaw' }]],
  [[{ type: 'pause' }], [ask('restart')], [no('restart')], [{ type: 'resume' }]],
  [[{ type: 'pause' }], [ask('endRun')], [no('endRun')], [ask('leave')], [no('leave')], [{ type: 'resume' }]],
  [[{ type: 'background' }], [{ type: 'background' }], [{ type: 'pause' }], [{ type: 'resume' }]],
  [[{ type: 'freeze' }], [{ type: 'pause' }], [{ type: 'thaw' }], [{ type: 'resume' }]],
];
/** How often the pauser pauses in live play, in ticks of the world; and how often the long rides are read side by side. */
const EVERY = Math.floor(LONG_STEPS / (ROUNDS * PAUSES.length));
/** The parts of the state that hold what a Pause moves, and the same parts with that laid alike. */
const MOVED = ['clock', 'log', 'run'] as const;
const LAID = ' laid alike';

/**
 * The state part by part, as texts; and beside them the clock without the time since the last checkpoint and
 * the run without the gate's own count, an open decision's first tick of input told from that count.
 */
function partsOf(state: State): Map<string, string> {
  const parts = new Map<string, string>();
  for (const [part, value] of Object.entries(state)) parts.set(part, JSON.stringify(value));
  const { sinceCheckpoint: _since, ...clock } = state.clock;
  const { gateTick, overlay, ...run } = state.run;
  parts.set(`clock${LAID}`, JSON.stringify(clock));
  parts.set(`run${LAID}`, JSON.stringify({ ...run, overlay: overlay === null ? null : { ...overlay, inputFrom: overlay.inputFrom - gateTick } }));
  return parts;
}
/** The ways the window is laid, as sums of the start's own sizes: wider, taller, as it was. */
function sizesOf(state: State): { w: number; h: number }[] {
  const w = Math.round(state.meta.start.view.w * VIEW_UNITS_PER_L);
  const h = Math.round(state.meta.start.view.h * VIEW_UNITS_PER_L);
  return [{ w: w + h, h }, { w, h: w + h }, { w, h }];
}
const WINDOWS = sizesOf({ meta: { start } } as State).length;
/** How often the window is turned, in ticks of the world: ROUNDS rounds of its ways and one more, so that a round lies under a Pause. */
const EVERY_VIEW = Math.floor(SHORT_STEPS / ((ROUNDS + ONE) * WINDOWS));

function closed(state: State): boolean {
  return state.run.pause !== null || state.run.frozen;
}

/** The bed's fighter, the state he was last asked on, and the state part by part at the first asking of every mark of the world's clock. */
class Calm implements BedRider {
  protected readonly fighter = new FightRider();
  state: State | null = null;
  picks = NONE;
  readonly marks = new Map<number, Map<string, string>>();

  /** `every`: how many ticks of the world lie between two marks; NONE keeps no mark. */
  constructor(private readonly every: number = NONE) {}

  inputs(state: State): InputBody[] {
    this.see(state);
    return this.own(state);
  }

  protected see(state: State): void {
    this.state = state;
    const tick = state.clock.tick;
    if (this.every > NONE && tick > NONE && tick % this.every === NONE && !this.marks.has(tick)) this.marks.set(tick, partsOf(state));
  }

  protected own(state: State): InputBody[] {
    const inputs = this.fighter.inputs(state);
    this.picks += inputs.filter((input) => input.type === 'pick').length;
    return inputs;
  }
}

/** The calm one who sets one option at his first asking, with his own answer in the same step. */
class Opted extends Calm {
  private told = false;

  constructor(private readonly option: InputBody) { super(); }

  override inputs(state: State): InputBody[] {
    this.see(state);
    if (this.told) return this.own(state);
    this.told = true;
    return [this.option, ...this.own(state)];
  }
}

/** The pauser: the fighter, and a way of pausing at every hand, every chest and every EVERY ticks of live play. */
class Pauser extends Calm {
  private plan: InputBody[][] = [];
  private turn = NONE;
  private nextAt = EVERY;
  private key = '';
  /** The steps he sent with the fighter's answer held back: each under a gate he closed himself. */
  held = NONE;
  /** The askings inside a way of pausing at which the gate he had closed stood open. */
  leaks = NONE;
  /** The askings outside one at which a gate of his stood closed. */
  left = NONE;
  /** The ways begun under an open hand, under an open chest and in live play. */
  underHand = NONE;
  underChest = NONE;
  live = NONE;
  /** The kinds of input he sent. */
  readonly sent = new Set<string>();

  constructor() { super(EVERY); }

  override inputs(state: State): InputBody[] {
    this.see(state);
    if (this.plan.length === NONE) {
      if (closed(state)) this.left++;
      const o = state.run.overlay;
      const key = o === null ? '' : o.kind === 'hand' ? `hand ${o.handNo}` : o.kind === 'chest' ? `chest ${o.chestId}` : o.kind;
      const opened = key !== this.key && o !== null && (o.kind === 'hand' || o.kind === 'chest');
      this.key = key;
      if (!opened && (o !== null || state.clock.tick < this.nextAt)) return this.own(state);
      if (o === null) { this.live++; this.nextAt = state.clock.tick + EVERY; } else if (o.kind === 'hand') this.underHand++; else this.underChest++;
      this.plan = PAUSES[this.turn % PAUSES.length]!.map((step) => [...step]);
      this.turn++;
    } else if (!closed(state)) this.leaks++;
    const step = this.plan.shift()!;
    for (const input of step) this.sent.add(input.type === 'prompt' ? `${input.prompt} ${'answer' in input ? input.answer : ''}` : input.type);
    if (this.plan.length > NONE) {
      this.held++;
      return step;
    }
    return [...step, ...this.own(state)];
  }
}

/** The one who turns the window: wider, taller, as it was; from the second round on he lays it back under a Pause of his own. */
class Turner extends Calm {
  private plan: InputBody[][] = [];
  private turn = NONE;
  private nextAt = EVERY_VIEW;
  private want: { w: number; h: number } | null = null;
  views = NONE;
  under = NONE;
  /** The views the state did not hold at the next asking. */
  readonly unheld: string[] = [];

  override inputs(state: State): InputBody[] {
    this.see(state);
    if (this.want !== null) {
      const got = { w: state.view.base.w * VIEW_UNITS_PER_L, h: state.view.base.h * VIEW_UNITS_PER_L };
      if (Math.abs(got.w - this.want.w) > Number.EPSILON * this.want.w || Math.abs(got.h - this.want.h) > Number.EPSILON * this.want.h) this.unheld.push(`sent ${this.want.w} by ${this.want.h}, held ${got.w} by ${got.h} at tick ${state.clock.tick}`);
      this.want = null;
    }
    if (this.plan.length === NONE) {
      if (state.run.overlay !== null || state.clock.tick < this.nextAt) return this.own(state);
      this.nextAt = state.clock.tick + EVERY_VIEW;
      const sizes = sizesOf(state);
      const size = sizes[this.turn % sizes.length]!;
      const view: InputBody = { type: 'view', ...size };
      const paused = this.turn >= sizes.length && size === sizes[sizes.length - ONE];
      this.plan = paused ? [[{ type: 'pause' }], [view], [{ type: 'resume' }]] : [[view]];
      if (paused) this.under++;
      this.turn++;
    }
    const step = this.plan.shift()!;
    const view = step.find((input) => input.type === 'view');
    if (view !== undefined && view.type === 'view') { this.want = { w: view.w, h: view.h }; this.views++; }
    return this.plan.length > NONE ? step : [...step, ...this.own(state)];
  }
}

interface Ride<R extends Calm> { run: BedRun; rider: R; state: State }

function ride<R extends Calm>(name: string, rider: R, from: RunStart, steps: number, keepSaves = false): Ride<R> {
  const run = bedRun(name, BED_SEEDS[NONE], rider, { start: from, capSteps: steps, keepSaves });
  return { run, rider, state: rider.state! };
}

/** At a view of 1 BY NAME, kept alive. */
const AT_ONE: RunStart = { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE };

/** The parts of the state in which two states differ. */
function partsOff(a: State, b: State): string[] {
  const one = a as unknown as Record<string, unknown>;
  const two = b as unknown as Record<string, unknown>;
  return [...new Set([...Object.keys(one), ...Object.keys(two)])].filter((key) => JSON.stringify(one[key]) !== JSON.stringify(two[key])).sort();
}

let pausing: Ride<Pauser> | null = null;
function pauser(): Ride<Pauser> {
  pausing ??= ride(PAUSER, new Pauser(), AT_ONE, LONG_STEPS, true);
  return pausing;
}
/** The calm one, for as many steps, read at the pauser's marks. */
let calming: Ride<Calm> | null = null;
function calm(): Ride<Calm> {
  calming ??= ride(CALM, new Calm(EVERY), AT_ONE, LONG_STEPS);
  return calming;
}

describe('a restless player on the real loop', () => {
  it.each([
    [WINDOW_OWN, { ...start, keptAlive: true } as RunStart],
    [WINDOW_ONE, AT_ONE],
  ])('%s: every view sent is the view the state holds at the next asking, under a Pause too, and the bed\'s guards find no fault', (name, from) => {
    const r = ride(name, new Turner(), from, SHORT_STEPS);
    expect(r.run.capped).toBe(true);
    expect(r.rider.views).toBeGreaterThan(NONE);
    expect(r.rider.under).toBeGreaterThan(NONE);
    expect(r.rider.unheld).toEqual([]);
    expect(r.state.stats.kills).toBeGreaterThan(NONE);
    expect(r.run.faults).toEqual([]);
    expect(r.run.faultCount).toBe(NONE);
    expect(r.run.minusZero).toBeNull();
  });

  it('the guard\'s own clause: the solids\' window is asked once for every view taken and for nothing else, under a closed gate too', () => {
    const window = 'field.solidsWindow';
    const underAClosedGate = false;
    expect(orderFault([window], underAClosedGate, 'live', ONE)).toBeNull();
    expect(orderFault([], underAClosedGate, 'live', NONE)).toBeNull();
    expect(orderFault([window], underAClosedGate, 'live', NONE)).toMatch(/solids' window/);
    expect(orderFault([], underAClosedGate, 'live', ONE)).toMatch(/solids' window/);
    expect(orderFault([window, window], underAClosedGate, 'live', ONE)).toMatch(/solids' window/);
  });

  it('the rides of the pauser and the calm one are whole, and the pauser paused in every way, under a hand, under a chest and in live play, and lost no step', () => {
    const p = pauser();
    for (const r of [p, calm()]) {
      expect(r.run.capped).toBe(true);
      expect(r.state.run.end).toBeNull();
      expect(hashState(r.state)).toBe(r.run.hash);
      expect(r.run.facts.rider.ridden).toBeGreaterThan(NONE);
      expect(r.state.stats.kills).toBeGreaterThan(NONE);
      expect(r.rider.picks).toBeGreaterThan(NONE);
      expect((r.run.facts.events as Record<string, number>)['chestOpened'] ?? NONE).toBeGreaterThan(NONE);
      expect(r.run.steps).toBe(LONG_STEPS);
    }
    expect(p.rider.underHand).toBeGreaterThan(NONE);
    expect(p.rider.underChest).toBeGreaterThan(NONE);
    expect(p.rider.live).toBeGreaterThanOrEqual(PAUSES.length);
    expect([...p.rider.sent].sort()).toEqual([...new Set(PAUSES.flat(2).map((input) => (input.type === 'prompt' ? `${input.prompt} ${'answer' in input ? input.answer : ''}` : input.type)))].sort());
    expect(p.rider.held).toBeGreaterThan(NONE);
    expect(p.rider.leaks).toBe(NONE);
    expect(p.rider.left).toBe(NONE);
    expect(closed(p.state)).toBe(false);
  });

  it('Pause is no tick at all: at every mark of the world\'s clock the pauser reached, his state is the calm one\'s in every part but the gate\'s count, the checkpoints and the time since the last one', () => {
    const p = pauser();
    const c = calm();
    // He spent steps under a gate of his own, so he came less far; and far enough for a mark after every way of pausing.
    expect(p.state.clock.tick).toBeLessThan(c.state.clock.tick);
    expect(p.rider.marks.size).toBe(Math.floor(p.state.clock.tick / EVERY));
    expect(p.rider.marks.size).toBeGreaterThanOrEqual(PAUSES.length);
    const moved: string[] = [...MOVED];
    const off: string[] = [];
    let last: string[] = [];
    for (const [tick, his] of p.rider.marks) {
      const calms = c.rider.marks.get(tick);
      expect(calms, `the calm one's mark at tick ${tick}`).toBeDefined();
      const parts = [...new Set([...his.keys(), ...calms!.keys()])].filter((part) => his.get(part) !== calms!.get(part)).sort();
      off.push(...parts.filter((part) => !moved.includes(part)).map((part) => `tick ${tick}: ${part}`));
      last = parts;
    }
    expect(off).toEqual([]);
    // And the laying hides nothing else: bare, by the last mark, the two differ in each of those parts.
    expect(last).toEqual(moved);
    const [hisLast, calmsLast] = [...p.rider.marks.keys()].slice(-ONE).map((tick) => [p.rider.marks.get(tick)!, c.rider.marks.get(tick)!])[NONE]!;
    expect((JSON.parse(hisLast!.get('log')!) as State['log']).checkpoints.length).toBeGreaterThan((JSON.parse(calmsLast!.get('log')!) as State['log']).checkpoints.length);
    expect((JSON.parse(hisLast!.get('run')!) as State['run']).gateTick).toBeGreaterThan((JSON.parse(calmsLast!.get('run')!) as State['run']).gateTick);
  });

  it('Reduce motion may play another level, and each ride played again is itself (BALANCE-feel.md l.178)', () => {
    const [off, offAgain, on, onAgain] = [
      ride(OFF, new Calm(), AT_ONE, SHORT_STEPS),
      ride(OFF_AGAIN, new Calm(), AT_ONE, SHORT_STEPS),
      ride(ON, new Opted({ type: 'options', reduceMotion: true }), AT_ONE, SHORT_STEPS),
      ride(ON_AGAIN, new Opted({ type: 'options', reduceMotion: true }), AT_ONE, SHORT_STEPS),
    ] as const;
    for (const r of [off, offAgain, on, onAgain]) {
      expect(r.run.capped).toBe(true);
      expect(r.state.stats.kills).toBeGreaterThan(NONE);
      expect([r.run.name, r.run.faults]).toEqual([r.run.name, []]);
      expect(r.run.minusZero).toBeNull();
    }
    expect(offAgain.run.hash).toBe(off.run.hash);
    expect(partsOff(offAgain.state, off.state)).toEqual([]);
    expect(onAgain.run.hash).toBe(on.run.hash);
    expect(partsOff(onAgain.state, on.state)).toEqual([]);
    expect(off.state.options.reduceMotion).toBeUndefined();
    expect(on.state.options.reduceMotion).toBe(true);
    expect(on.state.clock.tick).toBe(off.state.clock.tick);
    const parts = partsOff(on.state, off.state);
    expect(parts).toContain('options');
    expect(parts).toContain('view');
    expect(parts).toContain('rider');
  });

  it('a save made at a Pause or at the background, under an open decision too, read back from its text and taken up, ends as the ride that went on (exact-rules H2, G6)', () => {
    const p = pauser();
    for (const save of p.run.saves) expect(p.run.file.checkpoints[save.checkpoint]!.why).toBe(save.why);
    // The last save of each kind: why it was made, and whether a hand or a chest stood open under it.
    const kinds = new Map<string, BedSave>();
    for (const save of p.run.saves) kinds.set(`${save.why}, ${save.overlay ? 'a decision open' : 'live play'}`, save);
    for (const kind of ['pause, live play', 'pause, a decision open', 'background, live play', 'background, a decision open']) expect([...kinds.keys()]).toContain(kind);
    for (const [kind, save] of kinds) {
      const sim = resumeFrom(save, p.run.file);
      expect([kind, sim.hash()]).toEqual([kind, p.run.hash]);
      expect(sim.state.log.checkpoints, kind).toEqual(p.run.file.checkpoints);
      expect(sim.state.clock.tick, kind).toBe(p.state.clock.tick);
      // It comes back paused, and does not ride on by itself.
      if (save.why !== 'pause' && save.why !== 'background') continue;
      const kept = JSON.parse(save.json) as State;
      expect([kind, kept.run.pause]).toEqual([kind, { stage: 'menu' }]);
      const waiting = resumeSim(JSON.parse(save.json) as State, buildModules());
      for (let step = NONE; step < PAUSES.length; step++) expect([kind, waiting.step().worldTick]).toEqual([kind, false]);
      expect(waiting.state.clock.tick, kind).toBe(kept.clock.tick);
    }
  });

  it('the bed\'s guards find no fault on the pauser\'s ride or the calm one\'s', () => {
    for (const r of [pauser(), calm()]) {
      expect([r.run.name, r.run.faults]).toEqual([r.run.name, []]);
      expect(r.run.faultCount).toBe(NONE);
      expect(r.run.minusZero).toBeNull();
    }
  });
});
