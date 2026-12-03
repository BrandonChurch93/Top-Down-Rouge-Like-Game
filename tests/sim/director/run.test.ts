// S5 of work/PHASE-1-MAP.md, 3.8, the rows that need a run: one whole Ride of land 1, level 1 on the loop of
// the rules, with the real enemies and director, no weapon (nothing dies) and a boss double whose fight
// lasts a few seconds. Every expected number is read from the data, the plan's tables or the model's output.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { eliteTimesS, settingNumber, settings } from '../../../src/data/index';
import { enemyById, stubBoss } from '../../../src/sim/contract/index';
import type { BossModule, DataId, EnemyForm, SimEvent } from '../../../src/sim/contract/index';
import { budgetAt, eliteSlots, goldRunner, inClearWindow, minutePlan, taughtBodies } from '../../../src/sim/director/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { ROOT, makeBed, mine, pastEdge, text } from './driver';
import type { Bed, Each } from './driver';

const S_PER_MIN = 60;

/** A boss double: at a warning the elites withdraw and the clock is held for a fight of ev_min_gap_s; then the boss dies. */
function bossDouble(): BossModule {
  let until = -1;
  let fight = -1;
  return {
    ...stubBoss,
    warning(state, ctx) {
      if (state.due.bossWarning === null) return;
      fight = state.due.bossWarning;
      state.due.bossWarning = null;
      ctx.emit({ type: 'bossWarning', fight, card: ctx.data.level(state.meta.start.level).fights[fight]!.card });
      ctx.modules.director.withdrawElites(state, ctx);
      state.clock.held = 'fight';
      until = state.clock.tick + ctx.ticks(ctx.data.number('ev_min_gap_s'));
    },
    move(state, ctx) {
      if (state.clock.held !== 'fight' || state.clock.tick < until) return;
      const row = ctx.data.level(state.meta.start.level).fights[fight]!;
      state.fightsDone.push(fight);
      ctx.emit({ type: 'bossKilled', fight, card: row.card, last: row.last });
      if (row.last) state.clock.held = 'cleared';
      else {
        state.clock.held = 'none';
        ctx.modules.director.resume(state, ctx);
      }
    },
  };
}

interface Stamped {
  event: SimEvent;
  tick: number;
  wave: number;
  minute: number;
  held: string;
}

interface Record_ {
  bed: Bed;
  stamped: Stamped[];
  /** The greatest counts seen at the end of a tick. */
  mostBodies: number;
  mostOrdinary: number;
  mostOnScreen: number;
  /** The regular bodies alive at whole seconds of the wave clock. */
  regularAt: Map<number, number>;
  /** The radius and the form of every body spawned, by id. */
  spawned: Map<number, { radius: number; form: EnemyForm; body: DataId }>;
  /** True when a tick ended with more bodies than the ordinary cap while no event body was on the field. */
  pastOrdinaryWithoutEvent: boolean;
  /** The health of the elites just before the first warning, by body. */
  hurt: Map<number, number>;
}

function record(bed: Bed, toS: number): Record_ {
  const hz = bed.sim.data.stepHz;
  const out: Record_ = {
    bed, stamped: [], mostBodies: 0, mostOrdinary: 0, mostOnScreen: 0, regularAt: new Map(), spawned: new Map(),
    pastOrdinaryWithoutEvent: false, hurt: new Map(),
  };
  const each: Each = (state, events) => {
    for (const event of events) {
      out.stamped.push({ event, tick: state.clock.tick, wave: state.clock.wave, minute: state.clock.minute, held: state.clock.held });
      if (event.type === 'enemySpawned') {
        const e = enemyById(state, event.id)!;
        out.spawned.set(event.id, { radius: e.radius, form: e.form, body: e.body });
      }
      // The first elite is hurt on the tick it arrives, by half its health: it must come back with what is left.
      if (event.type === 'eliteArrived' && out.hurt.size === 0) {
        const e = enemyById(state, event.id)!;
        bed.sim.modules.enemies.damage(state, bed.sim.ctx, { enemyId: e.id, amount: e.maxHp / 2, weapon: state.meta.start.loadout.starter, crit: false });
        out.hurt.set(event.id, e.hp);
      }
    }
    const all = mine(state);
    const event = all.filter((e) => e.form === 'event').length;
    out.mostBodies = Math.max(out.mostBodies, all.length);
    out.mostOrdinary = Math.max(out.mostOrdinary, all.length - event);
    out.mostOnScreen = Math.max(out.mostOnScreen, all.filter((e) => pastEdge(state, e) < 0).length);
    if (event === 0 && all.length > state.meta.capRow.ordinary) out.pastOrdinaryWithoutEvent = true;
    if (state.clock.held === 'none' && state.clock.wave % hz === 0) out.regularAt.set(state.clock.wave / hz, all.filter((e) => e.form === 'regular').length);
  };
  bed.toWave(toS, each);
  // Past the end of the wave clock: the last fight of the double and the time in which a held elite would return.
  if (toS >= bed.sim.data.level(bed.state.meta.start.level).lengthS) {
    bed.steps(bed.sim.ctx.ticks(settingNumber('ev_min_gap_s')) + bed.sim.ctx.ticks(settingNumber('elite_return_gap_s')) * (bed.state.director.heldElites.length + 1), each);
  }
  return out;
}

const of = <T extends SimEvent['type']>(r: Record_, type: T): (Stamped & { event: Extract<SimEvent, { type: T }> })[] =>
  r.stamped.filter((s) => s.event.type === type) as (Stamped & { event: Extract<SimEvent, { type: T }> })[];

describe('a whole Ride of land 1, level 1 with no weapon (the computer row)', () => {
  let r: Record_;
  const level = makeBed().sim.data.level('LA1.1');
  beforeAll(() => {
    const bed = makeBed({ capRow: 'computer', modules: { boss: bossDouble() } });
    r = record(bed, level.lengthS);
  }, 600_000);

  it('runs to the last warning', () => {
    expect(r.bed.state.clock.wave).toBe(r.bed.sim.ctx.ticks(level.lengthS));
    expect(of(r, 'bossWarning').map((s) => s.event.fight)).toEqual(level.fights.map((_, i) => i));
  });

  // BAL l.728; the model's opening_minute (balance_model_output.txt).
  it('opening minute: the bodies alive at 0:15, 0:30, 1:00 and 1:30 stand beside the model', () => {
    // The corrected output where the clone holds it (kit/addenda/004, rule 1: one reader reads both), else the plan's.
    const corrected = ['research', 'round8', 'model', 'balance_model_corrected_output.txt'];
    const file = existsSync(join(ROOT, ...corrected)) ? corrected : ['game-plan', 'model', 'balance_model_output.txt'];
    const line = text(...file).split('\n').find((l) => l.startsWith('Opening minute'))!;
    const rows = [...line.matchAll(/(\d\d):(\d\d) (\d+) \/ (\d+) \/ (\d+)/g)].map((m) => ({
      s: Number(m[1]) * S_PER_MIN + Number(m[2]), least: Number(m[3]), median: Number(m[4]), most: Number(m[5]),
    }));
    expect(rows.length).toBeGreaterThan(0);
    // The model's own arithmetic with no kill, at the step's rate: the flow, then each second the top-up of
    // the shortfall under the minimum.
    const hz = r.bed.sim.data.stepHz;
    let alive = 0;
    const model = new Map<number, number>();
    for (let tick = 1; tick <= rows[rows.length - 1]!.s * hz; tick++) {
      const b = budgetAt(r.bed.sim.data, level, tick / hz, []);
      alive += b.flowPerS / hz;
      if (tick % hz === 0) {
        if (alive < b.aliveMin) alive += (b.aliveMin - alive) * settingNumber('topup_share_per_s');
        model.set(tick / hz, alive);
      }
    }
    const read: string[] = [];
    for (const row of rows) {
      const here = r.regularAt.get(row.s)!;
      read.push(`${row.s} s: ${here} alive beside the model's ${row.least} / ${row.median} / ${row.most}`);
      // With no weapon nothing dies: the count is the arithmetic of the budget, within one body, and it is
      // no less than the least the model saw with a weapon.
      expect(Math.abs(here - model.get(row.s)!), `at ${row.s} s`).toBeLessThan(1);
      expect(here, `at ${row.s} s`).toBeGreaterThanOrEqual(row.least);
    }
    console.log(`Opening minute, no weapon: ${read.join('; ')}`);
  });

  it('every minute brings the bodies of its plan, each slot within one body of its share', () => {
    const data = r.bed.sim.data;
    for (let minute = 0; minute < level.lengthS / S_PER_MIN; minute++) {
      const plan = minutePlan(data, level, minute);
      const arrivals = of(r, 'enemySpawned').filter((s) => s.minute === minute && s.event.form === 'regular');
      // With no weapon the cap stops the arrivals of the later minutes: the Ride below holds every minute.
      if (minute <= level.eliteTimesS[0]! / S_PER_MIN) expect(arrivals.length, `minute ${minute}`).toBeGreaterThan(0);
      plan.slots.forEach((slot, i) => {
        const count = arrivals.filter((s) => s.event.body === slot.body).length;
        expect(Math.abs(count - slot.share * arrivals.length), `minute ${minute}, slot ${i}`).toBeLessThanOrEqual(1);
      });
      expect(arrivals.every((s) => plan.slots.some((slot) => slot.body === s.event.body))).toBe(true);
    }
  });

  it('no ordinary body arrives while the clock is held, nor after the last minute', () => {
    const regular = of(r, 'enemySpawned').filter((s) => s.event.form === 'regular');
    expect(regular.every((s) => s.held === 'none')).toBe(true);
    expect(regular.every((s) => s.minute < level.lengthS / S_PER_MIN)).toBe(true);
  });

  it('every body of the waves and every elite arrives off screen, the whole of it spawn_ring_margin_L past the edge', () => {
    const view = r.bed.state.view;
    const margin = settingNumber('spawn_ring_margin_L');
    for (const s of of(r, 'enemySpawned')) {
      if (s.event.form === 'event') continue;
      const radius = r.spawned.get(s.event.id)!.radius;
      const past = Math.max(Math.abs(s.event.pos.x - view.x) - view.w / 2 - radius, Math.abs(s.event.pos.y - view.y) - view.h / 2 - radius);
      expect(past).toBeCloseTo(margin);
    }
  });

  it('the elites arrive at elite_times_s with the bodies of their slots, none inside a clear window', () => {
    const ctx = r.bed.sim.ctx;
    const arrived = of(r, 'eliteArrived');
    expect(arrived.map((s) => s.wave)).toEqual(eliteTimesS(level.level).map((at) => ctx.ticks(at)));
    expect(arrived.map((s) => s.event.slot)).toEqual(arrived.map((_, i) => i));
    const slots = eliteSlots(r.bed.sim.data, level);
    arrived.forEach((s, i) => {
      expect(s.event.body).toBe(slots[i]!.body);
      expect(r.spawned.get(s.event.id)!.form).toBe(slots[i]!.form);
      expect(inClearWindow(r.bed.sim.data, level, s.wave / r.bed.sim.data.stepHz)).toBe(false);
    });
  });

  it('the count never passes the cap of the row: the ordinary cap, or the cap of an event while event bodies are on the field', () => {
    const row = r.bed.state.meta.capRow;
    expect(row.ordinary).toBe(settingNumber('cap_computer'));
    expect(r.mostOrdinary).toBeLessThanOrEqual(row.ordinary);
    expect(r.mostBodies).toBeLessThanOrEqual(row.event);
    expect(r.mostOnScreen).toBeLessThanOrEqual(row.event);
    expect(r.pastOrdinaryWithoutEvent).toBe(false);
    // The run reaches the cap: the test is no empty one.
    expect(r.mostBodies).toBeGreaterThanOrEqual(row.ordinary);
    expect(r.bed.state.director.unspawned).toBeGreaterThan(0);
  });

  // Ruling O4; BALANCE.md l.323 to l.330.
  it('the events are the stampede, the ring and the ambush, on their clocks, with the two taught bodies and no gold runner', () => {
    const ctx = r.bed.sim.ctx;
    const started = of(r, 'eventStarted');
    const kinds = ['stampede', 'ring', 'ambush'];
    expect([...new Set(started.map((s) => s.event.kind))].sort()).toEqual([...kinds].sort());
    for (const kind of kinds) {
      const own = started.filter((s) => s.event.kind === kind);
      const first = settingNumber(`ev_${kind}_first_s` as keyof typeof settings);
      const every = settingNumber(`ev_${kind}_every_s` as keyof typeof settings);
      expect(own[0]!.wave, kind).toBeGreaterThanOrEqual(ctx.ticks(first));
      // No more of a kind than its clock gives.
      expect(own.length, kind).toBeLessThanOrEqual(Math.floor((level.lengthS - first) / every) + 1);
    }
    // The first event is the stampede, on its first second (nothing holds it back).
    expect(started[0]!.event.kind).toBe('stampede');
    expect(started[0]!.wave).toBe(ctx.ticks(settingNumber('ev_stampede_first_s')));
    for (let i = 1; i < started.length; i++) {
      expect(started[i]!.wave - started[i - 1]!.wave).toBeGreaterThanOrEqual(ctx.ticks(settingNumber('ev_min_gap_s')));
    }
    for (const s of started) {
      // None in the ev_boss_clear_s before a boss warning that is still to come.
      level.fights.forEach((fight, i) => {
        const over = of(r, 'bossWarning').some((w) => w.event.fight === i && w.tick <= s.tick);
        const ahead = ctx.ticks(fight.atS) - s.wave;
        if (!over) expect(ahead, `${s.event.kind} at ${s.wave}`).toBeGreaterThan(ctx.ticks(settingNumber('ev_boss_clear_s')));
      });
      expect(s.held).toBe('none');
    }
    const taught = taughtBodies(r.bed.sim.data, level).map((b) => b.id);
    const bodies = of(r, 'enemySpawned').filter((s) => s.event.form === 'event');
    expect(bodies.length).toBeGreaterThan(0);
    for (const s of bodies) expect(taught).toContain(s.event.body);
  });

  it('an event brings no more bodies than the greatest size of its kind', () => {
    const started = of(r, 'eventStarted');
    const bodies = of(r, 'enemySpawned').filter((s) => s.event.form === 'event');
    started.forEach((s, i) => {
      const until = started[i + 1]?.tick ?? Infinity;
      const own = bodies.filter((b) => b.tick >= s.tick && b.tick < until);
      const size = settings[`ev_${s.event.kind}_size` as keyof typeof settings].value as { from: number; to: number };
      expect(own.length, `${s.event.kind} at ${s.wave}`).toBeLessThanOrEqual(size.to);
      // Its bodies land at the end of its warning, all on one tick.
      const warn = r.bed.sim.ctx.ticks(settingNumber(`ev_${s.event.kind}_warn_s` as keyof typeof settings));
      for (const b of own) expect(b.tick).toBe(s.tick + warn);
    });
    // The first stampede finds room under the cap: its size is in its range.
    const first = bodies.filter((b) => b.tick < (started[1]?.tick ?? Infinity));
    const range = settings['ev_stampede_size'].value as { from: number; to: number };
    expect(first.length).toBeGreaterThanOrEqual(range.from);
  });

  // LR4; ENEMIES-behaviours.md l.697; BALANCE.md l.319.
  it('at the middle warning the elites alive withdraw with their health, in arrival order, and drop no chest', () => {
    const warning = of(r, 'bossWarning')[0]!;
    const before = of(r, 'eliteArrived').filter((s) => s.tick < warning.tick);
    const withdrawn = of(r, 'eliteWithdrawn').filter((s) => s.tick === warning.tick);
    expect(before.length).toBeGreaterThan(0);
    expect(withdrawn.map((s) => s.event.id)).toEqual(before.map((s) => s.event.id));
    const hurt = [...r.hurt.entries()][0]!;
    expect(withdrawn.find((s) => s.event.id === hurt[0])!.event.hp).toBe(hurt[1]);
    expect(of(r, 'enemyKilled').filter((s) => s.event.form === 'elite' || s.event.form === 'namedElite')).toEqual([]);
  });

  it('after the middle boss they return in that order, one every elite_return_gap_s, with the health they left with', () => {
    const ctx = r.bed.sim.ctx;
    const killed = r.stamped.find((s) => s.event.type === 'bossKilled')!;
    const withdrawn = of(r, 'eliteWithdrawn').filter((s) => s.tick < killed.tick);
    const returned = of(r, 'eliteReturned').filter((s) => s.tick > killed.tick && s.wave < ctx.ticks(level.lengthS));
    expect(returned.map((s) => s.event.body)).toEqual(withdrawn.map((s) => s.event.body));
    expect(returned.map((s) => s.event.hp)).toEqual(withdrawn.map((s) => s.event.hp));
    // The first comes on the first tick of the director after the boss's death.
    expect(returned[0]!.tick).toBe(killed.tick + 1);
    for (let i = 1; i < returned.length; i++) {
      expect(returned[i]!.tick - returned[i - 1]!.tick).toBe(ctx.ticks(settingNumber('elite_return_gap_s')));
    }
  });

  it('at the last warning the elites withdraw and none returns', () => {
    const last = of(r, 'bossWarning')[level.fights.length - 1]!;
    const withdrawn = of(r, 'eliteWithdrawn').filter((s) => s.tick === last.tick);
    expect(withdrawn.length).toBeGreaterThan(0);
    expect(of(r, 'eliteReturned').filter((s) => s.tick >= last.tick)).toEqual([]);
    expect(r.bed.state.director.heldElites.length).toBe(withdrawn.length);
  });

  it('the same seed gives the same Ride', () => {
    const again = record(makeBed({ capRow: 'computer', modules: { boss: bossDouble() } }), settingNumber('ev_stampede_first_s') + settingNumber('ev_min_gap_s'));
    const here = r.stamped.slice(0, again.stamped.length);
    expect(again.stamped.length).toBeGreaterThan(0);
    expect(again.stamped).toEqual(here);
  }, 120_000);
});

describe('a Ride in which every body of the waves is taken off the field each second', () => {
  let r: Record_;
  const level = makeBed().sim.data.level('LA1.1');
  beforeAll(() => {
    const bed = makeBed();
    const hz = bed.sim.data.stepHz;
    const stamped: Stamped[] = [];
    bed.toWave(level.lengthS, (state, events) => {
      for (const event of events) stamped.push({ event, tick: state.clock.tick, wave: state.clock.wave, minute: state.clock.minute, held: state.clock.held });
      if (state.clock.wave % hz !== 0) return;
      for (const e of mine(state)) if (e.form !== 'elite' && e.form !== 'namedElite') bed.sim.modules.enemies.remove(state, bed.sim.ctx, e.id, 'silent');
    });
    r = { bed, stamped, mostBodies: 0, mostOrdinary: 0, mostOnScreen: 0, regularAt: new Map(), spawned: new Map(), pastOrdinaryWithoutEvent: false, hurt: new Map() };
  }, 600_000);

  it('every minute of the level brings the bodies of its plan, each slot within one body of its share', () => {
    const data = r.bed.sim.data;
    for (let minute = 0; minute < level.lengthS / S_PER_MIN; minute++) {
      const plan = minutePlan(data, level, minute);
      const arrivals = of(r, 'enemySpawned').filter((s) => s.minute === minute && s.event.form === 'regular');
      // No fewer than the flow of the minute's first second brings in a minute.
      expect(arrivals.length, `minute ${minute}`).toBeGreaterThanOrEqual(Math.floor(budgetAt(data, level, minute * S_PER_MIN, [0]).flowPerS * S_PER_MIN) - 1);
      plan.slots.forEach((slot, i) => {
        const count = arrivals.filter((s) => s.event.body === slot.body).length;
        expect(Math.abs(count - slot.share * arrivals.length), `minute ${minute}, slot ${i}`).toBeLessThanOrEqual(1);
      });
      expect(arrivals.every((s) => plan.slots.some((slot) => slot.body === s.event.body))).toBe(true);
    }
  });

  it('nothing is spawned past the cap and no budget is turned into health while the field is thin', () => {
    expect(r.bed.state.director.unspawned).toBe(0);
  });

  // kit/addenda/004, rule 4; ruling O4.
  it('no gold runner runs on a level before the one on which the roster first meets the land\'s Plunderer', () => {
    const data = r.bed.sim.data;
    const land = data.tables.rosters.find((l) => l.code === level.landCode)!;
    const plunderer = land.bodies.find((b) => b.fields['Behaviour']?.raw === 'Plunderer')!;
    // The plan's own rule: the roster's first meeting of the Plunderer is a later level than this one.
    expect(plunderer.fields['First met']!.level).toBeGreaterThan(level.level);
    expect(goldRunner(data, level)).toBeNull();
    const ids = new Set(of(r, 'enemySpawned').map((s) => s.event.body));
    expect(ids.has(bodyId(data, land.code, plunderer.name))).toBe(false);
    expect(of(r, 'eventStarted').every((s) => ['stampede', 'ring', 'ambush'].includes(s.event.kind))).toBe(true);
    // On the level of its first meeting the same rule gives the runner.
    const later = data.level(`LA${level.land}.${plunderer.fields['First met']!.level}` as typeof level.id);
    expect(goldRunner(data, later)?.name).toBe(plunderer.name);
  });
});
