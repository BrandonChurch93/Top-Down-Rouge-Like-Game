// O559's rest, the reservation of a Fae Glamour step (game-plan/ENEMIES-behaviours.md l.595): "Otherwise
// reserve the ordinary attack place and lock the copy's current ground point. ... The reservation prevents
// a new same-kind tell until this attempt cancels or the true tell starts and its normal `StartGap` runs."
//
// BEFORE THE CURE (the enemies' builder's record, work/reports/enemies_builder.md, "A QUESTION, MY PICK: NOT
// BUILT"): a body in the Glamour's step holds the land's place and stands at 'move', and the count of a
// card's attacks under way reads the bodies that are not at 'move' (src/sim/enemies/index.ts, `active`;
// src/sim/enemies/hand.ts, inProgress). So the stepping body is not counted under its own card's cap.
//
// WHAT THIS FILE FOUND, on the real module in a bed of the enemies' driver, with the view of one:
//  - StartGap (l.38) is longer than the step by the data's own numbers, and the step's place is a start of
//    its behaviour. So while nothing holds the stepping body, no other body of its behaviour can take a
//    place before the step is over: the clause is kept, by StartGap and not by a count. Held green below.
//  - "Freeze pauses a regular or elite's step at its current pose and progress" (l.597). A step so held
//    outlasts StartGap; then another body of the card begins its tell, and the stepping body, let go,
//    ends its step, finds its card's cap full, begins nothing and gives its place back. The regression
//    below keeps its original O559 name. With a spare place we also measure the gap from the true tell.
//  - THE FIGURE the ruling asks: whole levels of LA7 the test rides itself with every module of the game
//    (buildModules), the seeds, the levels and the starter named below. It is printed, and held only as far
//    as it is a count.
//
// THE TEST'S HANDS, no number of the game: two Gloam Hounds (the first carrier the rule names), a lesson's
// beat (the cap of the Cut-in is the lesson's then, read from the plan by its name), where they are set
// down, the hold (Enemy.stunUntil, as the weapons write a Freeze, for the weapons' own Freeze length),
// and for the rides the level, the seed, the rider of the integration bed and the weapon he starts with.
// No file of the game is touched; no stored ride is read or moved.
import { describe, expect, it, vi } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId } from '../../../src/sim/index';
import type { Enemy, RunStart } from '../../../src/sim/contract/index';
import { bodyDef, bodyId, enemies } from '../../../src/sim/enemies/index';
import { GLAMOUR_CARRIERS, copyOf, formed, glamourMeasures, glamourStage } from '../../../src/sim/enemies/glamour';
import { inLesson, keysOf } from '../../../src/sim/enemies/hand';
import { hookCap, planNumber, startGapS, warningBudget } from '../../../src/sim/enemies/plan';
import { frostHorn } from '../../../src/sim/weapons/frost_horn';
import { BED_SEEDS, ScriptedRider } from '../integration/bed';
import { VIEW_OF_ONE, makeBed } from './driver';
import type { Bed } from './driver';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it. One whole level of LA7 with every module:
 * MEASURED 35 to 59 s on two cores.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const LAND = 'LA7';
const HOUND = GLAMOUR_CARRIERS[0]!;

/** What a hold of the scene is laid on: nothing, the first Hound once its copy stands whole, or the first Hound in its step. */
type Hold = 'none' | 'copy' | 'step';

interface Scene {
  /** The card's cap while the scene ran, read from the plan by its name. */
  cap: number;
  /** StartGap and the Glamour's step, in ticks of the bed. */
  gapTicks: number;
  stepTicks: number;
  /** The tick the first Hound's step began and the tick it was over; null when the scene saw none. */
  stepFrom: number | null;
  stepTo: number | null;
  /** The ticks the second Hound began a tell: with the first in its step, and in the whole scene. */
  inside: number[];
  tells: number[];
  /** The first Hound on the tick its step was over: where its card stood, and whether the place was still its own. */
  after: string | null;
  placeKept: boolean | null;
  /** The most bodies of the card at once in a step, a tell, a strike or a recovery. */
  most: number;
}

/**
 * Two Gloam Hounds of one card in a lesson's beat. The first as the rule's own tests set a Hound down
 * (glamour.test.ts, the real loop): out of the card's range, the knight looking away. The second stands in
 * the card's reach, held from the start (a Freeze) and let go on the tick the scene's hold is laid on the
 * first (with no hold: on the tick the first's step begins), so that it is ready and has begun nothing
 * before. The hold on the first is a Freeze of the weapons' own length. Every loop ends by the level's own
 * length at the latest.
 */
function scene(hold: Hold): Scene {
  const bed: Bed = makeBed(undefined, VIEW_OF_ONE);
  bed.state.meta.level = { ...bed.state.meta.level, land: Number(LAND.replace(/\D/g, '')), level: [HOUND].length };
  bed.state.director.own['lessonUntil'] = Number.MAX_SAFE_INTEGER;
  bed.state.rider.facing = -1;
  bed.state.rider.dir = { x: -1, y: 0 };
  const rider = bed.state.rider.pos;
  const body = bodyId(bed.data, LAND, HOUND);
  const card = bodyDef(bed.data, body, 'regular').cards[0]!;
  const far = card.rangeL + bed.state.view.w / 6;
  const a = bed.put(body, 'regular', { x: rider.x + far, y: rider.y });
  // The second, halfway between the card's nearest and farthest reach, on the knight's other side.
  const b = bed.put(body, 'regular', { x: rider.x - (card.minL + card.rangeL) / 2, y: rider.y });
  b.stunUntil = Number.MAX_SAFE_INTEGER;
  const gapTicks = bed.ctx.ticks(startGapS());
  const stepTicks = bed.ctx.ticks(glamourMeasures().step);
  const freezeTicks = bed.ctx.ticks(bed.data.number('status_freeze_s'));
  const limit = bed.ctx.ticks(bed.data.level(bed.state.meta.start.level).lengthS);
  const out: Scene = { cap: planNumber('cut_in_active_cap_lesson'), gapTicks, stepTicks, stepFrom: null, stepTo: null, inside: [], tells: [], after: null, placeKept: null, most: 0 };
  const whole = (e: Enemy): boolean => {
    const h = copyOf(bed.state, e);
    return h !== undefined && formed(bed.state, h);
  };
  let laid = false;
  let was = 'move';
  for (let i = 0; i < limit && out.stepTo === null; i++) {
    const before = glamourStage(a);
    bed.step(1);
    const tick = bed.state.clock.tick;
    const stage = glamourStage(a);
    if (stage === 'step' && before !== 'step') out.stepFrom = tick;
    if (!laid && (hold === 'copy' ? stage === 'copy' && whole(a) : stage === 'step')) {
      laid = true;
      if (hold !== 'none') a.stunUntil = tick + freezeTicks;
      b.stunUntil = 0;
    }
    const st = String(keysOf(b).st);
    if (st === 'tell' && was === 'move') {
      out.tells.push(tick);
      if (stage === 'step') out.inside.push(tick);
    }
    was = st;
    out.most = Math.max(out.most, [a, b].filter((e) => glamourStage(e) === 'step' || keysOf(e).st !== 'move').length);
    if (before === 'step' && stage !== 'step') {
      out.stepTo = tick;
      out.after = String(keysOf(a).st);
      out.placeKept = a.ai['place'] !== undefined;
    }
    // The control, the first Hound held at its copy: the scene is over when the second has begun its tell.
    if (hold === 'copy' && laid && out.tells.length > 0) break;
  }
  enemies.remove(bed.state, bed.ctx, a.id, 'silent');
  enemies.remove(bed.state, bed.ctx, b.id, 'silent');
  return out;
}

/** Outside a lesson the Cut-in has a spare place. Let the rival approach its assigned half (l.129)
 * before holding its feet still in reach. No Freeze on the rival, no grace owed when freed. */
function spare(end: 'control' | 'ordinary' | 'frozen' | 'pop'): void {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  const { state, ctx } = bed;
  state.meta.level = { ...state.meta.level, land: Number(LAND.slice(2)), level: 1 };
  expect(inLesson(state)).toBe(false);
  expect(planNumber('cut_in_active_cap')).toBeGreaterThan(1);
  state.rider.facing = -1;
  state.rider.dir = { x: -1, y: 0 };
  const rider = state.rider.pos;
  const body = bodyId(bed.data, LAND, HOUND);
  const card = bodyDef(bed.data, body, 'regular').cards[0]!;
  const a = bed.put(body, 'regular', { x: rider.x + card.rangeL + state.view.w / 6, y: rider.y });
  const b = bed.put(body, 'regular', { x: rider.x - (card.minL + card.rangeL) / 2, y: rider.y });
  b.holdAttackUntil = Number.MAX_SAFE_INTEGER;
  bed.step();
  b.pausedUntil = Number.MAX_SAFE_INTEGER;
  const limit = ctx.ticks(bed.data.level(state.meta.start.level).lengthS);
  const ready = (): boolean => {
    if (end !== 'control') return glamourStage(a) === 'step';
    const copy = copyOf(state, a);
    return glamourStage(a) === 'copy' && copy !== undefined && formed(state, copy);
  };
  while (!ready() && state.clock.tick < limit) bed.step();
  expect(ready()).toBe(true);
  expect(b.pos.y).not.toBe(rider.y);
  expect((rider.y - b.pos.y) * keysOf(b).side).toBeGreaterThan(0);
  const distance = Math.hypot(b.pos.x - rider.x, b.pos.y - rider.y);
  expect(distance).toBeGreaterThanOrEqual(card.minL);
  expect(distance).toBeLessThanOrEqual(card.rangeL);
  expect(b.onScreenTick).toBeGreaterThanOrEqual(0);
  expect(state.clock.tick - b.onScreenTick).toBeGreaterThanOrEqual(ctx.ticks(bed.data.number('arrival_grace_s')));
  expect(keysOf(b).st).toBe('move');
  delete b.holdAttackUntil;
  const from = state.clock.tick;
  if (end === 'control') {
    bed.step();
    expect(glamourStage(a)).toBe('copy');
    expect(keysOf(b).st).toBe('tell');
    enemies.remove(state, ctx, a.id, 'silent');
    enemies.remove(state, ctx, b.id, 'silent');
    return;
  }
  const gap = ctx.ticks(startGapS());
  if (end === 'frozen') a.stunUntil = from + ctx.ticks(bed.data.number('status_freeze_s'));
  if (end === 'pop') {
    // Sweep through the locked copy. With the plain attack held back, no tell starts and no gap is owed.
    const copy = copyOf(state, a)!;
    if (copy.shape.kind !== 'circle') throw new Error('Expected the Hound’s copy');
    state.rider.prev = { x: copy.shape.x, y: copy.shape.y };
    a.holdAttackUntil = Number.MAX_SAFE_INTEGER;
  }
  let first: number | null = null;
  do {
    bed.step();
    if (first === null && keysOf(b).st === 'tell') first = state.clock.tick;
  } while (glamourStage(a) === 'step' && state.clock.tick < limit);
  const to = state.clock.tick;
  expect(glamourStage(a)).toBe('over');
  if (end === 'pop') {
    expect(keysOf(a).st).toBe('move');
    expect(a.ai['place']).toBeUndefined();
  } else {
    expect(keysOf(a).st).toBe('tell');
    expect(a.ai['place']).toBeDefined();
    if (end === 'frozen') expect(to - from).toBeGreaterThan(gap);
    else expect(to - from).toBe(ctx.ticks(glamourMeasures().step));
    bed.step(gap, () => {
      if (first === null && keysOf(b).st === 'tell') first = state.clock.tick;
    });
  }
  console.log(`O559 spare ${end}: step ${from}..${to}, gap ${gap}, rival tell ${first}`);
  expect(first).toBe(end === 'pop' ? to : to + gap);
  enemies.remove(state, ctx, a.id, 'silent');
  enemies.remove(state, ctx, b.id, 'silent');
}

describe('Fae Glamour, the reservation of a step (ENEMIES-behaviours.md l.595; O559)', () => {
  it('the second Hound is ready: with the first held at its whole copy, before any step, it begins its tell', () => {
    const s = scene('copy');
    console.log(`O559 scene, the first held at its copy: the second began its tell at tick ${s.tells.join(', ')}; steps seen ${s.stepFrom === null ? 'none' : s.stepFrom}`);
    expect(s.stepFrom).toBeNull();
    expect(s.tells).toHaveLength(s.cap);
    expect(s.most).toBe(s.cap);
  });

  it('with no hold on the stepping body StartGap outlasts the step (l.38): no other body of the card begins a tell through it, and the true tell starts as it ends', () => {
    const s = scene('none');
    console.log(`O559 scene, no hold: StartGap ${s.gapTicks} ticks, the step ${s.stepTicks} ticks; the step ran from tick ${s.stepFrom} to ${s.stepTo}; the second began a tell inside it ${s.inside.length} times; the first stood at '${s.after}' as it ended`);
    expect(s.gapTicks).toBeGreaterThan(s.stepTicks);
    expect(s.stepFrom).not.toBeNull();
    expect(s.stepTo! - s.stepFrom!).toBe(s.stepTicks);
    expect(s.inside).toEqual([]);
    expect(s.after).toBe('tell');
    expect(s.placeKept).toBe(true);
    expect(s.most).toBe(s.cap);
  });

  it('O559 OWED: through a Glamour step that a Freeze holds past StartGap no other body of the card begins a tell, and the true tell starts when the step ends (l.595, l.597)', () => {
    const s = scene('step');
    console.log(`O559 scene, the step held by a Freeze: the step ran from tick ${s.stepFrom} to ${s.stepTo}; the second began a tell inside it at tick ${s.inside.join(', ') || 'none'}; the first stood at '${s.after}' as it ended, its place ${s.placeKept ? 'kept' : 'given back'}; most of the card at once ${s.most}, the cap ${s.cap}`);
    expect(s.stepFrom).not.toBeNull();
    expect(s.stepTo! - s.stepFrom!).toBeGreaterThan(s.gapTicks);
    expect(s.inside).toEqual([]);
    expect(s.after).toBe('tell');
    expect(s.most).toBe(s.cap);
  });

  it('the same rival starts immediately before a step with a spare place', () => spare('control'));
  it('with a spare place the rival starts exactly StartGap after the true tell', () => spare('ordinary'));
  it('with a spare place and a frozen step the rival starts exactly StartGap after the true tell', () => spare('frozen'));
  it('a popped step without a tell releases the rival on the cancellation tick', () => spare('pop'));
});

/** One ride's counts of the Glamour's steps. */
interface Figure {
  ticks: number;
  /** Steps begun, and of them those a hold (Enemy.stunUntil) paused at least one tick. */
  steps: number;
  held: number;
  /** Steps in which another body of the kind began its tell. */
  inside: number;
  /** How the steps ended: in the body's own tell, with nothing begun, with the body gone, or still running as the ride ended. */
  told: number;
  nothing: number;
  gone: number;
  open: number;
  /**
   * Of the steps that ended with nothing begun: those whose card's cap was full of other bodies on that tick,
   * and those of a body a hand plays, whose cap this file does not read (NOT MEASURED: counted apart).
   */
  full: number;
  unread: number;
  /** The longest step, in ticks. */
  longest: number;
  /** Steps by the carrier's body, as the data names it, and its form. */
  by: Map<string, number>;
}

const data = buildData();
/** The levels ridden, whole: the land's first (a lesson's beats run there) and one of those the rule's own cap stands on. */
const LEVELS = ['LA7.1', 'LA7.5'] as const;
/** The weapon the knight starts with: one that freezes outright (the Freeze is the one road the scenes above found). */
const STARTER = frostHorn.id;

/**
 * The cap of a body's card as the module reads it (src/sim/enemies/index.ts, capOf), by the plan's own
 * names: the land's WarningBudget for an elite, the Cut-ins' for a lane (the lesson's while a lesson's beat
 * runs), the Hooks' for the rest. Asked only of a body with a card of the module's own.
 */
function capOf(sim: ReturnType<typeof createSim>, e: Enemy, lane: boolean): number {
  const land = sim.state.meta.level.land;
  if (e.form !== 'regular') return warningBudget(land);
  if (lane) return inLesson(sim.state) ? planNumber('cut_in_active_cap_lesson') : planNumber('cut_in_active_cap');
  return hookCap(land);
}

const kept = new Map<string, Figure>();

/** A whole level of LA7 with every module of the game, the view of one, watched after every tick. The knight's health is filled before every tick so that the ride goes on. */
function ride(level: string, seed: number): Figure {
  const key = `${level} ${seed}`;
  const had = kept.get(key);
  if (had) return had;
  const first = firstRideStart(data);
  const start: RunStart = { ...first, level: level as LevelId, firstRun: false, fieldZoomStart: VIEW_OF_ONE, loadout: { ...first.loadout, starter: STARTER } };
  const sim = createSim(start, seed, 'computer', buildModules());
  const state = sim.state;
  const rider = new ScriptedRider(seed);
  const most = sim.ctx.ticks(data.level(level as LevelId).lengthS);
  const cards = (e: Enemy) => bodyDef(data, e.body, e.form).cards;
  /** Of one kind: a card of the same name, or for a body a hand plays (no card of the module's) the same behaviour. */
  const kin = (o: Enemy, e: Enemy): boolean => {
    const mine = cards(e).map((c) => c.name);
    return mine.length === 0 ? o.role === e.role : cards(o).some((c) => mine.includes(c.name));
  };
  const stage = new Map<number, string>();
  const st = new Map<number, string>();
  const open = new Map<number, { from: number; others: number; held: boolean; name: string }>();
  const out: Figure = { ticks: 0, steps: 0, held: 0, inside: 0, told: 0, nothing: 0, gone: 0, open: 0, full: 0, unread: 0, longest: 0, by: new Map() };
  while (state.run.end === null && out.ticks < most) {
    state.rider.hp = state.rider.maxHp;
    sim.step(rider.inputs(state));
    out.ticks += 1;
    const tick = state.clock.tick;
    const live = state.enemies.filter((e) => e.owner === 'enemies' && !e.gone);
    for (const e of live) {
      if (glamourStage(e) !== 'step') continue;
      if (stage.get(e.id) !== 'step') {
        const name = `${e.body} (${e.form})`;
        out.steps += 1;
        out.by.set(name, (out.by.get(name) ?? 0) + 1);
        open.set(e.id, { from: tick, others: 0, held: false, name });
      }
      const s = open.get(e.id)!;
      if (tick < e.stunUntil) s.held = true;
      for (const o of live) if (o.id !== e.id && kin(o, e) && (st.get(o.id) ?? 'move') === 'move' && keysOf(o).st === 'tell') s.others += 1;
    }
    for (const [id, s] of [...open]) {
      const a = live.find((e) => e.id === id);
      if (a && glamourStage(a) === 'step') continue;
      open.delete(id);
      out.longest = Math.max(out.longest, tick - s.from);
      if (s.held) out.held += 1;
      if (s.others > 0) out.inside += 1;
      if (!a) out.gone += 1;
      else if (keysOf(a).st !== 'move') out.told += 1;
      else {
        out.nothing += 1;
        const lane = cards(a).some((c) => c.kind === 'lane');
        if (cards(a).length === 0) out.unread += 1;
        else if (live.filter((o) => o.id !== id && kin(o, a) && keysOf(o).st !== 'move').length >= capOf(sim, a, lane)) out.full += 1;
      }
    }
    stage.clear();
    st.clear();
    for (const e of live) {
      stage.set(e.id, glamourStage(e));
      st.set(e.id, String(keysOf(e).st));
    }
  }
  out.open = open.size;
  kept.set(key, out);
  return out;
}

const lineOf = (f: Figure): string =>
  `steps ${f.steps} (${[...f.by].map(([name, n]) => `${name} ${n}`).join(', ') || 'none'}); held by a Freeze or a stun ${f.held}; another body of the kind began its tell inside ${f.inside}; ended in the body's own tell ${f.told}, with nothing begun ${f.nothing} (of them the card's cap full ${f.full}, a hand's body whose cap is not read here ${f.unread}), the body gone ${f.gone}, still running ${f.open}; longest ${f.longest} ticks`;

/** A count: a whole number, none below nought. */
function counts(f: Figure): void {
  for (const n of [f.ticks, f.steps, f.held, f.inside, f.told, f.nothing, f.gone, f.open, f.full, f.unread, f.longest]) {
    expect(Number.isInteger(n)).toBe(true);
    expect(n).toBeGreaterThanOrEqual(0);
  }
  expect(f.told + f.nothing + f.gone + f.open).toBe(f.steps);
  expect(f.inside).toBeLessThanOrEqual(f.steps);
  expect(f.held).toBeLessThanOrEqual(f.steps);
  expect(f.full + f.unread).toBeLessThanOrEqual(f.nothing);
  expect([...f.by.values()].reduce((sum, n) => sum + n, 0)).toBe(f.steps);
}

describe('Fae Glamour, the reservation of a step: THE FIGURE, how often another body of the kind begins its tell inside a step (O559)', () => {
  for (const level of LEVELS) {
    for (const seed of BED_SEEDS) {
      it(`${level}, seed ${seed}, whole, the knight starting with ${STARTER}: the steps are counted`, () => {
        const f = ride(level, seed);
        console.log(`O559 FIGURE ${level} seed ${seed}, ${f.ticks} ticks: ${lineOf(f)}`);
        counts(f);
      });
    }
  }

  it('the rides together', () => {
    const sum: Figure = { ticks: 0, steps: 0, held: 0, inside: 0, told: 0, nothing: 0, gone: 0, open: 0, full: 0, unread: 0, longest: 0, by: new Map() };
    let rides = 0;
    for (const level of LEVELS) {
      for (const seed of BED_SEEDS) {
        const f = ride(level, seed);
        rides += 1;
        for (const k of ['ticks', 'steps', 'held', 'inside', 'told', 'nothing', 'gone', 'open', 'full', 'unread'] as const) sum[k] += f[k];
        sum.longest = Math.max(sum.longest, f.longest);
        for (const [name, n] of f.by) sum.by.set(name, (sum.by.get(name) ?? 0) + n);
      }
    }
    console.log(`O559 FIGURE, ${rides} whole levels of ${LAND} (${LEVELS.join(', ')}; seeds ${BED_SEEDS.join(', ')}; ${STARTER}), ${sum.ticks} ticks: ${lineOf(sum)}`);
    counts(sum);
  });
});
