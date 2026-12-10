// The rider's moments on his item, for a painter of src/world/ that keeps no memory (the lead's R9 of
// Dec 3, 2026, 2:37 AM MT; src/contracts/world.ts, WorldItem): `speed` from the rules' `vel`, `hitAt` the
// tick of his last hit with `angle` the way it threw him, `since` the tick his facing last changed.
// Every expected number is read from the state or worked out from it here.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { SimEvent, State } from '../../../src/sim/contract/index';
import { buildModules, createSim, firstRideStart, viewOf } from '../../../src/sim/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { riderFlipS } from '../../../src/scenes/level/bodies';
import { FLAG, RING_LOOKS, riderFlashS, isKnight } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy, rideLevel } from './run';

// The turn's length in this file is given by the file's own hand, above no time, whatever the data holds (the
// lead's ruling of Dec 3, 2026, 11:20 PM MT, point 4: "green with the row AND with a flip above 0 given by the
// test's own hand, so no later move of the value reddens them"). The data's `facing_flip_s` went to no time by
// a row of the pipeline's overrides (the manager's BUILD-38); the flip's rule stays and runs above 0, and is
// held here. The hand's value: the plan's own (game-plan/BALANCE-feel.md l.520), kept in the data's provenance
// where a row moved it; else the data's as it stands; and were that no time, the first elite's grace.
// The turn at no time is held in flip-none.test.ts.
const { FLIP } = vi.hoisted(() => ({ FLIP: 'facing_flip_s' }));
vi.mock('../../../src/data/index', async (theirs) => {
  const real = await theirs<typeof import('../../../src/data/index')>();
  const provenance = (await import('../../../src/data/provenance/settings.json')).default as unknown as Record<string, { overridden?: { plan_value: string } } | undefined>;
  const moved = provenance[FLIP]?.overridden;
  const plan = moved ? Number(moved.plan_value) : real.settingNumber('facing_flip_s');
  const hand = plan > 0 ? plan : real.settingNumber('arrival_grace_s');
  return { ...real, settingNumber: (name: string) => (name === FLIP ? hand : real.settingNumber(name as never)) };
});

function begin(): { model: SceneModel; state: State } {
  return { model: new SceneModel(), state: demoScene(aspectOf(PHASE_1_WINDOWS[0])).state };
}

/** One more tick of the rules with these events, and the rider's item of the list at a share of the tick. */
function step(model: SceneModel, state: State, events: SimEvent[] = [], alpha = 0.5): DrawItem {
  state.clock.tick++;
  for (const e of events) e.tick = state.clock.tick;
  model.tick(state, events);
  return copy(model.list(state, alpha)).find(isKnight)!;
}

function hit(state: State, from: number): SimEvent {
  return { type: 'riderHit', tick: state.clock.tick, class: 'Hit', raw: state.rider.maxHp, taken: state.rider.hp, attack: 'a test', from };
}

/**
 * A ride of the real rules in one test: the machine's time for it, under a loaded whole run too (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own).
 * No number of the game.
 */
const LONG_TEST_MS = 240_000;

/** The kinds beside his own that say the player's word on motion in this state: the marks on the ground. */
const SAID_TOO: readonly string[] = ['hazard', 'warning'];

describe('the rider\'s moments on his item', () => {
  it('says his speed from the rules\' vel, 0 at a halt', () => {
    const { model, state } = begin();
    const r = state.rider;
    r.vel = { x: 0, y: 0 };
    expect(step(model, state).speed).toBe(0);
    const foe = state.enemies[0]!;
    r.vel = { x: foe.pos.x - r.pos.x, y: foe.pos.y - r.pos.y };
    expect(Math.hypot(r.vel.x, r.vel.y)).toBeGreaterThan(0);
    expect(step(model, state).speed).toBe(Math.hypot(r.vel.x, r.vel.y));
  });

  it('says no hit before the first, then the tick of the last and the way away from the body that struck', () => {
    const { model, state } = begin();
    const r = state.rider;
    const first = step(model, state);
    expect(first.hitAt).toBeUndefined();
    expect(first.angle).toBe(0);
    let last = -1;
    for (const foe of state.enemies) {
      if (foe.pos.x === r.pos.x && foe.pos.y === r.pos.y) continue;
      const it = step(model, state, [hit(state, foe.id)]);
      last = state.clock.tick;
      expect(it.hitAt).toBe(last);
      expect(it.angle).toBe(Math.atan2(r.pos.y - foe.pos.y, r.pos.x - foe.pos.x));
      // Away: a step that way is farther from the body than he stands.
      const far = Math.hypot(r.pos.x + Math.cos(it.angle) - foe.pos.x, r.pos.y + Math.sin(it.angle) - foe.pos.y);
      expect(far).toBeGreaterThan(Math.hypot(r.pos.x - foe.pos.x, r.pos.y - foe.pos.y));
    }
    expect(last).toBeGreaterThan(0);
    // Ticks with no hit keep the last, at every share of the tick.
    for (const alpha of [0, 0.5, 1]) {
      const it = step(model, state, [], alpha);
      expect(it.hitAt).toBe(last);
    }
  });

  it('throws him against his facing where no body struck, where the body is gone, and where it stands on him', () => {
    const { model, state } = begin();
    const r = state.rider;
    const foe = state.enemies[0]!;
    const gone = state.enemies.reduce((most, e) => Math.max(most, e.id), 0) + 1;
    const cases: (() => number)[] = [
      () => -1,
      () => gone,
      () => { foe.pos = { ...r.pos }; return foe.id; },
    ];
    for (const from of cases) {
      for (const facing of [1, -1] as const) {
        rideLevel(state, facing);
        const it = step(model, state, [hit(state, from())]);
        expect(it.hitAt).toBe(state.clock.tick);
        // Against his facing: the way's sideways part is opposite to the side he looks to, and it has no other part.
        expect(Math.cos(it.angle)).toBe(-facing);
        expect(Math.sin(it.angle)).toBeCloseTo(0, 12);
      }
    }
  });

  it('says the end of the safety his last hit began (R63): none before the first, then the rules\' timer as that hit set it, kept through a safety laid later, gone at a reset', () => {
    const { model, state } = begin();
    const r = state.rider;
    expect(step(model, state).endAt).toBeUndefined();
    // The rules write the timer at the landing, in the tick of the event (src/sim/rider/index.ts): so does the test.
    const land = (setting: 'safety_after_hit_s' | 'lord_hit_grace_s'): number => {
      r.safetyUntil = state.clock.tick + 1 + ticksOf(settingNumber(setting));
      return r.safetyUntil;
    };
    const first = land('safety_after_hit_s');
    let it = step(model, state, [hit(state, -1)]);
    expect([it.hitAt, it.endAt]).toEqual([state.clock.tick, first]);
    expect(first).toBeGreaterThan(state.clock.tick);
    // A safety another rule lays later (a revive's) moves the rules' timer and not the hit's end.
    r.safetyUntil = state.clock.tick + ticksOf(settingNumber('revive_safety_s'));
    expect(r.safetyUntil).not.toBe(first);
    for (const alpha of [0, 0.5, 1]) expect(step(model, state, [], alpha).endAt).toBe(first);
    // The next hit, a lord's: its own end, by the lord's setting.
    const second = land('lord_hit_grace_s');
    it = step(model, state, [hit(state, -1)]);
    expect([it.hitAt, it.endAt]).toEqual([state.clock.tick, second]);
    model.reset();
    it = step(model, state);
    expect([it.hitAt, it.endAt]).toEqual([undefined, undefined]);
    // No other thing of the list takes the rider's reading of the field: a body has none.
    for (const o of copy(model.list(state, 0))) if (o.kind === 'enemy') expect(o.endAt).toBeUndefined();
  });

  it('says the same end on a run of the real rules: at each landed hit, the hit\'s tick and the plan\'s safety after a hit', () => {
    const sim = createSim({ ...firstRideStart(), view: viewOf(aspectOf(PHASE_1_WINDOWS[0])), keptAlive: true }, 1, 'computer', buildModules());
    const model = new SceneModel();
    const safety = ticksOf(settingNumber('safety_after_hit_s'));
    // The length of the test's ride, standing: a length of the test, no number of the game.
    const RIDE_TICKS = ticksOf(settingNumber('safety_after_hit_s')) * 64;
    let hits = 0;
    for (let i = 0; i < RIDE_TICKS; i++) {
      const report = sim.step([]);
      model.tick(sim.state, report.events);
      const landed = report.events.filter((e) => e.type === 'riderHit');
      const rider = model.list(sim.state, 0).find(isKnight)!;
      if (landed.length > 0) {
        hits++;
        const tick = landed[landed.length - 1]!.tick;
        expect([rider.hitAt, rider.endAt]).toEqual([tick, tick + safety]);
        expect(rider.endAt).toBe(sim.state.rider.safetyUntil);
      } else if (hits === 0) expect(rider.endAt).toBeUndefined();
      else expect(rider.endAt).toBe(rider.hitAt! + safety);
    }
    expect(hits).toBeGreaterThan(1);
  }, LONG_TEST_MS);

  it('says Reduce Motion to his painter by a bit of his flags, in every picture while it is on, hit or not; his hit, its way and its end are given under both', () => {
    const { model, state } = begin();
    const r = state.rider;
    const bit = (it: DrawItem): number => it.flags & FLAG.reduceMotion;
    expect(bit(step(model, state))).toBe(0);
    model.setReduceMotion(true);
    expect(bit(step(model, state))).toBe(FLAG.reduceMotion);
    r.safetyUntil = state.clock.tick + 1 + ticksOf(settingNumber('safety_after_hit_s'));
    const foe = state.enemies.find((e) => e.pos.x !== r.pos.x || e.pos.y !== r.pos.y)!;
    const under = step(model, state, [hit(state, foe.id)]);
    expect(bit(under)).toBe(FLAG.reduceMotion);
    expect([under.hitAt, under.endAt]).toEqual([state.clock.tick, r.safetyUntil]);
    expect(under.angle).toBe(Math.atan2(r.pos.y - foe.pos.y, r.pos.x - foe.pos.x));
    // In every picture of the tick: on him, and on the marks on the ground (reduce-motion-marks.test.ts, of
    // Dec 5, 2026: a danger mark's and a warning's painter steps its moving part by it), and on a living body
    // that is held (kit/REQUESTS.md R212: "a held living body's item ... wears the bit reduceMotion while the
    // option is on"; held-ticks.test.ts); on no other body, no solid, no shadow and no health mark.
    for (const alpha of [0, 0.5, 1]) {
      const list = copy(model.list(state, alpha));
      for (const o of list) {
        const held = o.kind === 'enemy' && o.deadAt === undefined && (o.flags & FLAG.stunned) !== 0;
        expect(o.flags & FLAG.reduceMotion, o.kind).toBe(o.kind === 'rider' || SAID_TOO.includes(o.kind) || held ? FLAG.reduceMotion : 0);
      }
    }
    // Off again: the bit goes, the hit's three stay as they were.
    model.setReduceMotion(false);
    const off = step(model, state);
    expect(bit(off)).toBe(0);
    expect([off.hitAt, off.angle, off.endAt]).toEqual([under.hitAt, under.angle, under.endAt]);
    // The bit is no other bit of the scene's.
    expect(Object.values(FLAG).filter((v) => v === FLAG.reduceMotion)).toHaveLength(1);
  });

  it('says no turn before the first, then the tick his facing last changed, and forgets all at a reset', () => {
    const { model, state } = begin();
    const r = state.rider;
    const was = r.facing;
    expect(step(model, state).since).toBeUndefined();
    expect(step(model, state).since).toBeUndefined();
    r.facing = was === 1 ? -1 : 1;
    let it = step(model, state);
    const turned = state.clock.tick;
    expect(it.since).toBe(turned);
    expect(it.facing).toBe(r.facing);
    // Facing the same side on: the same tick.
    it = step(model, state);
    expect(it.since).toBe(turned);
    r.facing = was;
    it = step(model, state, [hit(state, -1)]);
    expect(it.since).toBe(state.clock.tick);
    expect(it.since).toBeGreaterThan(turned);
    model.reset();
    // A new run: the side he faces at its first tick is no turn, and no hit is behind him.
    r.facing = was === 1 ? -1 : 1;
    it = step(model, state);
    expect([it.since, it.hitAt, it.angle]).toEqual([undefined, undefined, 0]);
  });

  it('carries no `since` under Reduce motion, so a painter\'s flip is at once (R18), and carries it again without', () => {
    const { model, state } = begin();
    const r = state.rider;
    step(model, state);
    r.facing = r.facing === 1 ? -1 : 1;
    const turned = state.clock.tick + 1;
    expect(step(model, state).since).toBe(turned);
    model.setReduceMotion(true);
    let it = step(model, state);
    expect(it.since).toBeUndefined();
    // The side he faces is still said, and a turn under the setting is still a turn of the rules.
    expect(it.facing).toBe(r.facing);
    r.facing = r.facing === 1 ? -1 : 1;
    it = step(model, state);
    const again = state.clock.tick;
    expect([it.since, it.facing]).toEqual([undefined, r.facing]);
    // The setting off: the tick of his last turn, the one made under it.
    model.setReduceMotion(false);
    expect(step(model, state).since).toBe(again);
    expect(again).toBeGreaterThan(turned);
  });

  it('says the turn before his last beside it (R22): none after one turn, then the tick of the turn before; none under Reduce motion or after a reset', () => {
    const { model, state } = begin();
    const r = state.rider;
    const turn = (): number => {
      r.facing = r.facing === 1 ? -1 : 1;
      return state.clock.tick + 1;
    };
    expect(step(model, state).sinceBefore).toBeUndefined();
    const first = turn();
    let it = step(model, state);
    // One turn: there is none before it.
    expect([it.since, it.sinceBefore]).toEqual([first, undefined]);
    const second = turn();
    it = step(model, state);
    expect([it.since, it.sinceBefore]).toEqual([second, first]);
    // Facing the same side on: both stand; the facing before this one lasted from the first turn to the second.
    it = step(model, state);
    expect([it.since, it.sinceBefore]).toEqual([second, first]);
    expect(it.since! - it.sinceBefore!).toBe(second - first);
    step(model, state);
    const third = turn();
    it = step(model, state);
    expect([it.since, it.sinceBefore]).toEqual([third, second]);
    // Under Reduce motion neither is said (R18); a turn under it is still counted.
    model.setReduceMotion(true);
    const fourth = turn();
    it = step(model, state);
    expect([it.since, it.sinceBefore]).toEqual([undefined, undefined]);
    model.setReduceMotion(false);
    it = step(model, state);
    expect([it.since, it.sinceBefore]).toEqual([fourth, third]);
    // No other item carries it.
    for (const other of copy(model.list(state, 0.5))) if (other.kind !== 'rider') expect(other.sinceBefore, other.kind).toBeUndefined();
    model.reset();
    turn();
    it = step(model, state);
    expect([it.since, it.sinceBefore]).toEqual([undefined, undefined]);
    const next = turn();
    expect([step(model, state).since, step(model, state).sinceBefore]).toEqual([next, undefined]);
  });

  it('carries none of the four on any other item but a body\'s', () => {
    const { model, state } = begin();
    step(model, state, [hit(state, state.enemies[0]!.id)]);
    const others = copy(model.list(state, 0.5)).filter((it) => it.kind !== 'rider' && it.kind !== 'enemy');
    expect(others.length).toBeGreaterThan(0);
    for (const it of others) expect([it.speed, it.since, it.hitAt, it.deadAt]).toEqual([undefined, undefined, undefined, undefined]);
  });
  it('says where a whole flip to his facing would have begun (turnFrom): the turn itself for a lone turn, earlier for a turn inside a flip, through any row of turns', () => {
    // The flip in ticks, by this file's own hand (above), as the model reads it by its own name.
    const flip = settingNumber('facing_flip_s') * settingNumber('sim_step_hz');
    expect(riderFlipS() * settingNumber('sim_step_hz')).toBe(flip);
    expect(flip).toBeGreaterThan(1);
    /** The turnFrom of each turn of a row whose turns come `gaps` ticks after the one before. */
    const row = (gaps: number[]): { at: number; from: number }[] => {
      const { model, state } = begin();
      const r = state.rider;
      expect(step(model, state).turnFrom).toBeUndefined();
      const out: { at: number; from: number }[] = [];
      for (const gap of gaps) {
        for (let k = 1; k < gap; k++) step(model, state);
        r.facing = r.facing === 1 ? -1 : 1;
        const item = step(model, state);
        expect(item.since).toBe(state.clock.tick);
        out.push({ at: state.clock.tick, from: item.turnFrom! });
      }
      return out;
    };
    // A lone turn, and turns a whole flip or more apart: each begins at its own tick.
    for (const t of row([1, Math.ceil(flip), Math.ceil(flip) * 2])) expect(t.from).toBe(t.at);
    // A turn one tick into a flip stands where that flip stood: it has all but one tick of a flip behind it.
    // The third, a tick later, finds the second flip whole (its turnFrom lay a flip and more back).
    const quick = row([1, 1, 1]);
    expect(quick.map((t) => t.at - t.from)).toEqual([0, flip - 1, 0]);
    // The rule itself, over a row of many gaps: each turn takes up what the one before had run.
    const gaps = Array.from({ length: Math.ceil(flip) * 4 }, (_, k) => 1 + (k % Math.ceil(flip)));
    const many = row(gaps);
    let from = many[0]!.at;
    for (let k = 1; k < many.length; k++) {
      const ran = Math.min(flip, many[k]!.at - from);
      from = many[k]!.at - (flip - ran);
      expect(many[k]!.from, `turn ${k}`).toBe(from);
      // Never after its own turn, never more than a flip before it.
      expect(many[k]!.from).toBeLessThanOrEqual(many[k]!.at);
      expect(many[k]!.at - many[k]!.from).toBeLessThan(flip);
    }
    // Given wherever `since` is, absent wherever it is not (Reduce motion, a reset), and on no other item.
    const { model, state } = begin();
    step(model, state);
    state.rider.facing = state.rider.facing === 1 ? -1 : 1;
    step(model, state);
    state.rider.facing = state.rider.facing === 1 ? -1 : 1;
    let item = step(model, state);
    expect(item.turnFrom).toBe(item.since! - (flip - 1));
    for (const other of copy(model.list(state, 0.5))) if (other.kind !== 'rider') expect(other.turnFrom, other.kind).toBeUndefined();
    model.setReduceMotion(true);
    item = step(model, state);
    expect([item.since, item.turnFrom]).toEqual([undefined, undefined]);
    model.setReduceMotion(false);
    model.reset();
    item = step(model, state);
    expect([item.since, item.turnFrom]).toEqual([undefined, undefined]);
  });
  it('lays no ring on the floor at his hit (addendum 012, rule 7): the list holds nothing new but his own item\'s word of it, at the hit and through his safety', () => {
    expect((RING_LOOKS as readonly string[]).includes('riderHit')).toBe(false);
    for (const from of [-1, 0]) {
      const { model, state } = begin();
      const foe = state.enemies[0]!;
      step(model, state);
      const kindsOf = (alpha: number): string[] => copy(model.list(state, alpha)).filter((it) => it.kind !== 'rider').map((it) => `${it.kind}/${it.look}/${it.id}`);
      const before = kindsOf(0);
      const rings = before.filter((k) => k.startsWith('ring/')).length;
      const struck = step(model, state, [hit(state, from < 0 ? from : foe.id)]);
      expect(struck.hitAt).toBe(state.clock.tick);
      // The list about him is the list of the tick before: no item came with the hit.
      expect(kindsOf(0)).toEqual(before);
      // Between two ticks too (the bodies' order follows their places: the same items, sorted).
      expect(kindsOf(0.5).sort()).toEqual([...before].sort());
      for (let n = 0; n < ticksOf(settingNumber('safety_after_hit_s')); n++) {
        step(model, state);
        expect(kindsOf(0).filter((k) => k.startsWith('ring/')).length).toBe(rings);
      }
    }
  });

  it('flashes him for the plan\'s pulse of a hit, read by its name (flash_hit_pulse_s), to the tick; a hit inside the pulse begins it again', () => {
    expect(riderFlashS()).toBe(proseNumber('flash_hit_pulse_s'));
    const span = ticksOf(proseNumber('flash_hit_pulse_s'));
    expect(span).toBeGreaterThan(0);
    const { model, state } = begin();
    const flashed = (it: DrawItem): boolean => (it.flags & FLAG.flash) !== 0;
    expect(flashed(step(model, state))).toBe(false);
    // The tick of the hit and every tick of the pulse after it, and no tick more.
    const seen: boolean[] = [flashed(step(model, state, [hit(state, -1)]))];
    for (let n = 1; n <= span + span; n++) seen.push(flashed(step(model, state)));
    expect(seen).toEqual(seen.map((_, n) => n < span));
    // A second hit at the pulse's last tick: the pulse runs whole from it.
    const again: boolean[] = [flashed(step(model, state, [hit(state, -1)]))];
    for (let n = 1; n < span; n++) again.push(flashed(step(model, state)));
    again[again.length - 1] = flashed(step(model, state, [hit(state, -1)]));
    for (let n = 1; n <= span; n++) again.push(flashed(step(model, state)));
    expect(again).toEqual(again.map((_, n) => n < span + span - 1));
  });
});
