// Fae Glamour, the land rule of LA7 (game-plan/ENEMIES-behaviours.md l.592 to l.601; the table's row l.514;
// its cap l.532; the shared rules l.517 to l.523): the copy beside a Gloam Hound, a Will-o'-Wisp and a
// Glamour Changeling, its pops and its ends, and the step to it, played in the real module. Every number is
// read from the data: the card's measures, the settings, the bodies' own cards. A weapon's touch on the
// copy is not built and has no test here.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CLOCKWISE, addHazard, shapeBox, shapeHoled, sharedStatus, solidCircle } from '../../../src/sim/contract/index';
import type { Enemy, EnemyForm, Hazard, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { SOUND_KEY_ANY, SOUND_KEY_JOIN, enemyCards, soundTriggerLines, soundTriggers } from '../../../src/data/index';
import { bodyDef, bodyId, enemies, hostOf } from '../../../src/sim/enemies/index';
import { COPY, GLAMOUR_CARRIERS, GLAMOUR_NAMED, GLAMOUR_RULE, carriesGlamour, copyOf, copyOffset, formed, glamour, glamourMeasures, glamourStage, lessonCap } from '../../../src/sim/enemies/glamour';
import { eliteNumber } from '../../../src/sim/enemies/elites/reads';
import { keysOf } from '../../../src/sim/enemies/hand';
import { carries, ruleCap, ruleInPlay } from '../../../src/sim/enemies/landrule';
import { COUNT_WORDS, NEUTRAL_CLASS, num } from '../../../src/sim/enemies/reads';
import { onRuleLand } from '../../../src/sim/enemies/ruleland';
import { VIEW_OF_ONE, bodiesOf, makeBed } from './driver';
import type { Bed } from './driver';

/**
 * The time limit of one test of this file that names none of its own, in the machine's milliseconds (the
 * lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none
 * stands on vitest's own 5,000").
 * PICK (no line of the plan): the least the rule names. MEASURED Dec 4, 2026, 2:15 to 2:39 AM MT, in a whole
 * npm test: this file's longest test took 50 ms. A limit of the clock only: no rule of the game reads it
 * and no expect is moved.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const CARD = 'Fae Glamour, LA7 Flanker, Skirmisher and Splitter';
const LAND = 'LA7';
const CAP = 'LandRule.FaeGlamourCap';
const BOLT = 'Single Bolt, Skirmisher';
const SNAP = 'Shell Snap, Splitter';
const SPEAR_VAULT = 'Glamour Spear-Vault, Huntsman of the Glade';
const [HOUND, WISP, CHANGELING] = GLAMOUR_CARRIERS as [string, string, string];
const [HUNTSMAN] = GLAMOUR_NAMED as [string];

const raw = (field: string): string => enemyCards.find((c) => c.heading === CARD)!.fields[field]!.raw;
const idOf = (bed: Bed, name: string, land = LAND) => bodyId(bed.data, land, name);
type BeatEvent = Extract<SimEvent, { type: 'attackBeat' }>;
const graceTicks = (bed: Bed): number => bed.ctx.ticks(bed.data.number('arrival_grace_s'));
const appearTicks = (bed: Bed): number => bed.ctx.ticks(glamourMeasures().appear);
const stepTicks = (bed: Bed): number => bed.ctx.ticks(glamourMeasures().step);
const lessonOn = (bed: Bed): void => void (bed.state.director.own['lessonUntil'] = Number.MAX_SAFE_INTEGER);
const placeOf = (e: Enemy): unknown => e.ai['place'];
const at = (h: Hazard): Vec => (h.shape.kind === 'circle' ? { x: h.shape.x, y: h.shape.y } : { x: Number.NaN, y: Number.NaN });
const gap = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
/** Every copy the rule ever laid for a body, spent or not. */
const copies = (bed: Bed, e: Enemy): Hazard[] => bed.state.hazards.filter((h) => h.ownerId === e.id && h.own['hand'] === COPY);
const standing = (bed: Bed): Hazard[] => bed.state.hazards.filter((h) => h.own['hand'] === COPY && h.phase !== 'spent');

/** The riders' modules a test wrote a double on: taken off again after each test (the stubs are shared). */
const doubled: object[] = [];
afterEach(() => {
  for (const rider of doubled.splice(0)) {
    delete (rider as { wayOut?: unknown }).wayOut;
    delete (rider as { tellWayOut?: unknown }).tellWayOut;
  }
});

/** The rider's way out, doubled (as the enemies' own wayout.test.ts doubles it): it answers as `open` says and notes the tick of each asking. */
function wayDouble(bed: Bed): { open: boolean; asks: number[] } {
  const way = { open: false, asks: [] as number[] };
  doubled.push(bed.ctx.modules.rider);
  Object.assign(bed.ctx.modules.rider, {
    wayOut(state: State) {
      way.asks.push(state.clock.tick);
      return way.open ? { place: { ...state.rider.pos }, at: state.clock.tick, still: true } : null;
    },
    tellWayOut: () => undefined,
  });
  return way;
}

/** A bed on LA7 at the first level where the rule's own cap holds (l.523: levels 4 to 10), or at the first level. */
function bedAt(later = true): Bed {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  const land = Number(LAND.replace(/\D/g, ''));
  bed.state.meta.level = { ...bed.state.meta.level, land, level: 1 };
  if (!later) return bed;
  const own = bed.data.number(CAP);
  for (let level = 1; ruleCap(bed.state, bed.ctx, CAP) !== own; level++) bed.state.meta.level = { ...bed.state.meta.level, level };
  return bed;
}

/**
 * Every body of the bed behind a glass that notes each word asked of it (the body's id and the word); the
 * list of what was asked.
 */
function watch(bed: Bed): string[] {
  const asked: string[] = [];
  bed.state.enemies = bed.state.enemies.map((e) => new Proxy(e, {
    get(body, word, self) {
      asked.push(`${body.id}.${String(word)}`);
      return Reflect.get(body, word, self) as unknown;
    },
  }));
  return asked;
}

/** The range of a carrier's own card: from how near to how far its feet may stand from the rider. */
function band(bed: Bed, e: Enemy): { lo: number; hi: number } {
  const name = bodyDef(bed.data, e.body, e.form).name;
  if (name === WISP) return { lo: num(BOLT, 'rangeFrom_L'), hi: num(BOLT, 'range_L') };
  if (name === CHANGELING) return { lo: 0, hi: num(SNAP, 'range_L') };
  const card = bodyDef(bed.data, e.body, e.form).cards[0]!;
  return { lo: card.minL, hi: card.rangeL };
}

/** A carrier far enough from the rider that its copy is whole before its card is in range: `rows` apart from the others. */
function put(bed: Bed, name: string, row = 0, form: 'regular' | 'elite' = 'regular'): Enemy {
  const rider = bed.state.rider.pos;
  const probe = bed.put(idOf(bed, name), form, { x: rider.x, y: rider.y });
  const far = band(bed, probe).hi + bed.state.view.w / 6;
  const apart = copyOffset(probe) * 4;
  enemies.remove(bed.state, bed.ctx, probe.id, 'silent');
  return bed.put(idOf(bed, name), form, { x: rider.x + far, y: rider.y + row * apart });
}

/**
 * `ticks` steps of a body that stands where it is: at a zero speed through its arrival grace and after it
 * until its copy stands whole, and held (a stun, as the weapons write a Freeze: Enemy.stunUntil) for good
 * from then on; or, with `hold` 0, free from the grace's end. A hold inside the grace would keep the grace
 * from ending ("a tick a body is held inside its arrival grace is no tick of the grace", the manager's
 * BUILD-57, point 10 (c); the enemies' index.ts, `graceOver`); a body held after it is shown no copy, and an
 * outline does not thread in while its body is held (BALANCE-build.md l.94, LR80; glamour.hold.test.ts). So
 * a body with no copy to come stands at its zero speed and is never held.
 */
function stand(bed: Bed, e: Enemy, ticks: number, hold = Number.MAX_SAFE_INTEGER, each?: () => void): void {
  for (let i = 0; i < ticks; i++) {
    brace(bed, e, hold);
    bed.step(1, each);
  }
}

/** Before a tick of a body that stands (`stand`): its zero speed until its copy stands whole, its hold from then; with `hold` 0, free from the grace's end. */
function brace(bed: Bed, e: Enemy, hold = Number.MAX_SAFE_INTEGER): void {
  const next = bed.state.clock.tick + 1;
  if (e.onScreenTick < 0 || next < e.onScreenTick + graceTicks(bed)) e.slowMult = 0;
  else if (e.slowMult === 0) {
    const h = copyOf(bed.state, e);
    if (hold !== 0 && (!h || !formed(bed.state, h))) return;
    e.slowMult = 1;
    e.stunUntil = hold === 0 ? next : hold;
  }
}

/** Step until the body's copy stands whole; its hazard. */
function shown(bed: Bed, e: Enemy): Hazard {
  for (let i = 0; i <= graceTicks(bed) + appearTicks(bed) + 1; i++) {
    const h = copyOf(bed.state, e);
    if (h && formed(bed.state, h)) return h;
    bed.step(1);
  }
  throw new Error('no whole copy');
}

/** Set the rider down (no ride between) where the copy's point is in the card's range, on the far side of the copy from the body. */
function lure(bed: Bed, e: Enemy): void {
  const c = at(copyOf(bed.state, e)!);
  const { lo, hi } = band(bed, e);
  const near = Math.max(lo, e.radius + bed.data.number('rider_body_radius_L'));
  const d = (near + hi) / 2;
  const len = gap(c, e.pos);
  const to = { x: c.x + ((c.x - e.pos.x) / len) * d, y: c.y + ((c.y - e.pos.y) / len) * d };
  bed.state.rider.pos = { ...to };
  bed.state.rider.prev = { ...to };
}

/** Set the rider down far from every body: out of every card's range. */
function away(bed: Bed): void {
  const v = bed.state.view;
  const to = { x: v.x - v.w / 2 + bed.data.number('rider_body_radius_L'), y: v.y - v.h / 2 + bed.data.number('rider_body_radius_L') };
  bed.state.rider.pos = { ...to };
  bed.state.rider.prev = { ...to };
}

/** Ride the rider in one tick through a point, from one side to the other, ending `far` from it. */
function rideThrough(bed: Bed, p: Vec, far: number, dir: Vec = { x: 0, y: 1 }): void {
  bed.state.rider.prev = { x: p.x - dir.x * far, y: p.y - dir.y * far };
  bed.state.rider.pos = { x: p.x + dir.x * far, y: p.y + dir.y * far };
}

/** The unit vector across the line from one point to another. */
function across(a: Vec, b: Vec): Vec {
  const len = gap(a, b);
  return { x: (a.y - b.y) / len, y: (b.x - a.x) / len };
}

/** A carrier with a whole copy, the rider lured, and the step begun on the next tick. */
function stepping(name: string, form: 'regular' | 'elite' = 'regular'): { bed: Bed; e: Enemy; h: Hazard; point: Vec } {
  const bed = bedAt();
  const e = put(bed, name, 0, form);
  const h = shown(bed, e);
  lure(bed, e);
  bed.step(1);
  expect(glamourStage(e), name).toBe('step');
  return { bed, e, h, point: at(h) };
}

describe('Fae Glamour: what the rule reads', () => {
  it('reads its measures from the card, each by the sentence that names it (l.594, l.595, l.598)', () => {
    const m = glamourMeasures();
    expect(m.offset).toBe(Number(/`GlamourOffset` ([\d.]+) L/.exec(raw('When'))![1]));
    expect(m.clearance).toBe(Number(/`GlamourClearance` ([\d.]+) L/.exec(raw('When'))![1]));
    expect(m.appear).toBe(Number(/`GlamourAppear` ([\d.]+) s/.exec(raw('Tell'))![1]));
    expect(m.step).toBe(Number(/`GlamourStep` ([\d.]+) s/.exec(raw('Tell'))![1]));
    expect(m.dissolve).toBe(Number(/`GlamourDissolve` ([\d.]+) s/.exec(raw('Recovery'))![1]));
    expect(COUNT_WORDS[lessonCap()]).toBe(/cap (\w+) in lessons/.exec(raw('When'))![1]);
    expect(GLAMOUR_RULE).toBe(CARD.split(',')[0]);
  });

  it('names the three carriers of the plan\'s table, each a body of LA7, and no body of the first Ride (l.514, l.517)', () => {
    const bed = bedAt();
    for (const name of GLAMOUR_CARRIERS) expect(carriesGlamour(bed.ctx, put(bed, name)), name).toBe(true);
    const first = makeBed(undefined, VIEW_OF_ONE);
    for (const b of bodiesOf(first)) expect(carriesGlamour(first.ctx, first.put(b.body, b.form, { x: 0, y: 0 })), b.name).toBe(false);
  });

  it('the answer kept by a body\'s id is landrule.carries\' own for every owner and form, whichever body is asked first (l.517, l.601)', () => {
    // The name's test is kept by the body's id (glamour.ts, `kept`: the rule is asked of every body on every
    // tick on every land); the owner and the form are tested on every call, before it. Asked here of every
    // carrier and of a body of the first Ride under each owner and form, there and back, each answer beside
    // landrule.carries' own for the same body.
    const bed = bedAt();
    const forms: readonly EnemyForm[] = ['regular', 'elite', 'namedElite', 'giant', 'boss', 'helper', 'event', 'child', 'part'];
    const owners: readonly Enemy['owner'][] = ['boss', 'enemies'];
    const bodies = [...GLAMOUR_CARRIERS.map((name) => put(bed, name)), bed.put(bodiesOf(makeBed(undefined, VIEW_OF_ONE))[0]!.body, 'regular', { x: 0, y: 0 })];
    const asks: Enemy[] = [];
    for (const b of bodies) for (const owner of owners) for (const form of forms) asks.push({ ...b, owner, form });
    let yes = 0;
    for (const e of [...asks, ...[...asks].reverse()]) {
      const own = carries(bed.ctx, e, GLAMOUR_CARRIERS);
      expect(carriesGlamour(bed.ctx, e), `${e.body} ${e.owner} ${e.form}`).toBe(own);
      if (own) yes++;
    }
    // Each carrier as a regular and as an elite of the enemies, there and back; no other.
    expect(yes).toBe(GLAMOUR_CARRIERS.length * 2 * 2);
  });

  it('the Huntsman of the Glade carries the rule as the named elite he is, under no other form or owner, and no other body carries it as a named elite (l.601; ENEMIES-elites.md l.439)', () => {
    const bed = bedAt();
    const hunter = bed.put(idOf(bed, HUNTSMAN), 'namedElite', { x: 0, y: 0 });
    const hound = put(bed, HOUND);
    const forms: readonly EnemyForm[] = ['regular', 'elite', 'namedElite', 'giant', 'boss', 'helper', 'event', 'child', 'part'];
    const owners: readonly Enemy['owner'][] = ['boss', 'enemies'];
    const yes: string[] = [];
    // There and back: the answer is kept by the body's id, and must not ride from one form to another.
    const asks: Enemy[] = [];
    for (const b of [hound, hunter]) for (const owner of owners) for (const form of forms) asks.push({ ...b, owner, form });
    for (const e of [...asks, ...[...asks].reverse()]) if (carriesGlamour(bed.ctx, e)) yes.push(`${e.body === hunter.body ? HUNTSMAN : HOUND} ${e.owner} ${e.form}`);
    const once = [`${HOUND} enemies regular`, `${HOUND} enemies elite`, `${HUNTSMAN} enemies namedElite`];
    expect(yes).toEqual([...once, ...[...once].reverse()]);
  });

  it('asks the land first: on a level of a land the rule is not of, no call of the rule asks anything of a body (ruleland.ts; l.514, l.517)', () => {
    // The first Ride: its own bodies and a carrier of each name, each handed to the rule behind a glass.
    const far = makeBed(undefined, VIEW_OF_ONE);
    expect(onRuleLand(far.state, far.ctx, GLAMOUR_CARRIERS)).toBe(false);
    for (const name of GLAMOUR_CARRIERS) put(far, name);
    for (const b of bodiesOf(far)) far.put(b.body, b.form, { x: 0, y: 0 });
    const host = hostOf(far.state, far.ctx);
    const asked = watch(far);
    glamour.tick!(far.state, far.ctx, host);
    for (const e of far.state.enemies) {
      expect(glamour.step!(far.state, far.ctx, host, e)).toBe(false);
      expect(glamour.start!(far.state, far.ctx, host, e, () => null)).toBe(false);
    }
    expect(far.state.enemies.length).toBeGreaterThan(GLAMOUR_CARRIERS.length);
    expect(asked).toEqual([]);
    // The control: on the rule's land each of the three calls asks a body, one that carries nothing too.
    const near = bedAt();
    expect(onRuleLand(near.state, near.ctx, GLAMOUR_CARRIERS)).toBe(true);
    near.put(bodiesOf(makeBed(undefined, VIEW_OF_ONE))[0]!.body, 'regular', { x: 0, y: 0 });
    const there = hostOf(near.state, near.ctx);
    const heard = watch(near);
    const e = near.state.enemies[0]!;
    glamour.tick!(near.state, near.ctx, there);
    const atTick = heard.length;
    expect(atTick).toBeGreaterThan(0);
    expect(glamour.step!(near.state, near.ctx, there, e)).toBe(false);
    const atStep = heard.length;
    expect(atStep).toBeGreaterThan(atTick);
    expect(glamour.start!(near.state, near.ctx, there, e, () => null)).toBe(false);
    expect(heard.length).toBeGreaterThan(atStep);
  });

  it('a carrier on a level of another land keeps its plain attack: no copy beside it; on its own land, one (ruleland.ts, the PICK; l.517)', () => {
    const ticks = (bed: Bed): number => graceTicks(bed) + appearTicks(bed) + 1;
    const far = makeBed(undefined, VIEW_OF_ONE);
    const stray = put(far, HOUND);
    far.step(ticks(far));
    expect(copies(far, stray)).toEqual([]);
    expect(glamourStage(stray)).toBe('none');
    const near = bedAt();
    const home = put(near, HOUND);
    near.step(ticks(near));
    expect(copies(near, home).length).toBe(1);
  });

  it('offsets the copy by the greater of GlamourOffset and twice the body radius plus GlamourClearance (l.594)', () => {
    const bed = bedAt();
    const m = glamourMeasures();
    for (const name of GLAMOUR_CARRIERS) {
      const e = put(bed, name);
      expect(copyOffset(e)).toBe(Math.max(m.offset, e.radius + e.radius + m.clearance));
    }
    const big = put(bed, HOUND);
    big.radius = m.offset;
    expect(copyOffset(big)).toBe(m.offset + m.offset + m.clearance);
    expect(copyOffset(big)).toBeGreaterThan(m.offset);
  });
});

describe('Fae Glamour: the copy', () => {
  it('shows no copy in the arrival grace, and one on the first tick after it (l.594)', () => {
    const bed = bedAt();
    const e = put(bed, HOUND);
    // The module's grace (graceOver) is over on the tick after its last: no copy through it, one on that tick.
    bed.step(graceTicks(bed));
    expect(copies(bed, e)).toHaveLength(0);
    expect(glamourStage(e)).toBe('none');
    bed.step(1);
    expect(copies(bed, e)).toHaveLength(1);
    expect(glamourStage(e)).toBe('copy');
  });

  it('shows the Huntsman of the Glade no copy in his arrival grace and one on the first tick after it, beside him at the rule\'s offset for his radius, holding one place of the shared cap (ENEMIES-elites.md l.439; l.601)', () => {
    const bed = bedAt();
    // Far to the side of the rider: he walks in through his grace (the elites' hand plays him), and at its
    // end he still stands past his Spear-Vault's range, so that no card of his is ready on the copy's tick
    // (a card ready on that tick asks the rule's start of a copy not yet whole, and the copy ends, l.595).
    const v = bed.state.view;
    const e = bed.put(idOf(bed, HUNTSMAN), 'namedElite', { x: v.x + (v.w * 3) / 8, y: v.y });
    bed.step(graceTicks(bed));
    expect([copies(bed, e).length, glamourStage(e), ruleInPlay(bed.state, GLAMOUR_RULE)]).toEqual([0, 'none', 0]);
    bed.step(1);
    expect(gap(e.pos, bed.state.rider.pos)).toBeGreaterThan(eliteNumber(SPEAR_VAULT, 'range_L'));
    expect([copies(bed, e).length, glamourStage(e), ruleInPlay(bed.state, GLAMOUR_RULE)]).toEqual([1, 'copy', 1]);
    const h = copyOf(bed.state, e)!;
    const m = glamourMeasures();
    expect(copyOffset(e)).toBe(Math.max(m.offset, 2 * e.radius + m.clearance));
    expect(h.shape.kind === 'circle' ? h.shape.r : Number.NaN).toBe(e.radius);
    expect(h.mark).toBeUndefined();
    // No card of his began on that tick or the next: the copy stands, and he walks on beside it.
    bed.step(1);
    expect([keysOf(e).st, glamourStage(e), standing(bed).length]).toEqual(['move', 'copy', 1]);
  });

  it('lays a circle of the body\'s radius that hurts nothing, with no danger mark, never live (l.595, l.597)', () => {
    const bed = bedAt();
    const e = put(bed, HOUND);
    const h = shown(bed, e);
    expect(h.shape.kind).toBe('circle');
    expect(h.shape.kind === 'circle' && h.shape.r).toBe(e.radius);
    expect(h.effect).toBe('none');
    expect(h.class).toBe(NEUTRAL_CLASS);
    expect(h.raw).toBe(0);
    expect(h.own['rule']).toBe(GLAMOUR_RULE);
    bed.step(appearTicks(bed), () => {
      if (h.phase !== 'spent') expect(h.phase).toBe('tell');
      expect(bed.state.clock.tick).toBeLessThan(h.liveAt);
    });
  });

  it('threads the outline in over GlamourAppear (l.595)', () => {
    const bed = bedAt();
    const e = put(bed, HOUND);
    bed.step(graceTicks(bed) + 1);
    const h = copyOf(bed.state, e)!;
    const born = bed.state.clock.tick;
    expect(formed(bed.state, h)).toBe(false);
    bed.step(appearTicks(bed) - 1);
    expect(formed(bed.state, h)).toBe(false);
    bed.step(1);
    expect(formed(bed.state, h)).toBe(true);
    expect(bed.state.clock.tick - born).toBe(appearTicks(bed));
  });

  it('stands beside the carrier, across its movement, at the offset, on the side the body was given (l.594)', () => {
    const bed = bedAt();
    const a = put(bed, HOUND, 1);
    let b = put(bed, HOUND, -1);
    // The module gives each body a side at its birth: a second body until the two sides differ.
    for (let i = 0; i < bed.ctx.data.stepHz && keysOf(b).side === keysOf(a).side; i++) {
      enemies.remove(bed.state, bed.ctx, b.id, 'silent');
      const spare = bed.put(idOf(bed, HOUND), 'regular', { ...b.pos });
      enemies.remove(bed.state, bed.ctx, spare.id, 'silent');
      b = put(bed, HOUND, -1);
    }
    expect(keysOf(a).side).toBe(-keysOf(b).side);
    bed.step(graceTicks(bed) + 1);
    for (const e of [a, b]) {
      const c = at(copyOf(bed.state, e)!);
      const move = { x: e.pos.x - e.prev.x, y: e.pos.y - e.prev.y };
      expect(Math.hypot(move.x, move.y)).toBeGreaterThan(0);
      const off = { x: c.x - e.pos.x, y: c.y - e.pos.y };
      expect(Math.hypot(off.x, off.y)).toBeCloseTo(copyOffset(e));
      expect(off.x * move.x + off.y * move.y).toBeCloseTo(0);
      expect(Math.sign(move.x * off.y - move.y * off.x)).toBe(CLOCKWISE * keysOf(e).side);
    }
  });

  it('uses the last facing for a body that does not move (l.594)', () => {
    const bed = bedAt();
    const e = put(bed, HOUND);
    bed.step(1);
    stand(bed, e, graceTicks(bed));
    expect(gap(e.pos, e.prev)).toBe(0);
    const c = at(copyOf(bed.state, e)!);
    const k = keysOf(e);
    const off = { x: c.x - e.pos.x, y: c.y - e.pos.y };
    expect(Math.hypot(off.x, off.y)).toBeCloseTo(copyOffset(e));
    expect(off.x * k.fx + off.y * k.fy).toBeCloseTo(0);
    expect(Math.sign(k.fx * off.y - k.fy * off.x)).toBe(CLOCKWISE * k.side);
  });

  it('moves with the carrier by the same fixed offset until the step (l.594)', () => {
    const bed = bedAt();
    const e = put(bed, HOUND);
    const h = shown(bed, e);
    const off = { x: at(h).x - e.pos.x, y: at(h).y - e.pos.y };
    let moved = 0;
    bed.step(appearTicks(bed), () => {
      moved += gap(e.pos, e.prev);
      expect(at(h).x - e.pos.x).toBeCloseTo(off.x);
      expect(at(h).y - e.pos.y).toBeCloseTo(off.y);
    });
    expect(moved).toBeGreaterThan(0);
    expect(glamourStage(e)).toBe('copy');
  });

  /**
   * A hound one tick before the end of its grace, standing at its zero speed and free (a held body is shown
   * no copy at all: LR80, glamour.hold.test.ts), and where its copy would be laid on the coming tick:
   * across its facing, on its side, at the offset. A free body's facing is its own to turn, so the point is
   * read before each tick.
   */
  function atGraceEnd(): { bed: Bed; e: Enemy; point: () => Vec } {
    const bed = bedAt();
    const e = put(bed, HOUND);
    bed.step(1);
    stand(bed, e, graceTicks(bed) - 1);
    brace(bed, e);
    expect(e.stunUntil).toBe(0);
    const point = (): Vec => {
      const k = keysOf(e);
      const turn = CLOCKWISE * k.side * copyOffset(e);
      return { x: e.pos.x - k.fy * turn, y: e.pos.y + k.fx * turn };
    };
    return { bed, e, point };
  }

  it('is not laid on the rider (l.594)', () => {
    // Control: with the rider where the bed set him the copy is laid on this tick, at the point.
    const plain = atGraceEnd();
    const c0 = plain.point();
    plain.bed.step(1);
    expect(copies(plain.bed, plain.e)).toHaveLength(1);
    expect(at(copies(plain.bed, plain.e)[0]!).x).toBeCloseTo(c0.x);
    expect(at(copies(plain.bed, plain.e)[0]!).y).toBeCloseTo(c0.y);
    // The rider on the point: none. (The rule asks before the body thinks; what the free body does of a
    // rider beside it after that is its card's.)
    const { bed, e, point } = atGraceEnd();
    const c = point();
    expect(c).toEqual(c0);
    bed.state.rider.pos = { ...c };
    bed.state.rider.prev = { ...c };
    const first = bed.state.nextId.hazard;
    bed.step(1);
    expect(copies(bed, e)).toHaveLength(0);
    // None was laid and taken away within the tick either: a copy laid on him would be ended by the body's own
    // card on this tick and swept at its end, and the line above would see none. Every hazard the tick made stands.
    expect(bed.state.hazards.filter((h) => h.id >= first)).toHaveLength(bed.state.nextId.hazard - first);
  });

  it('is not laid where a solid stands between the body and the point, and is laid once the solid is gone (l.594)', () => {
    const { bed, e, point } = atGraceEnd();
    let c = point();
    bed.state.field.solids = [{ id: 0, class: 'small', shape: solidCircle((e.pos.x + c.x) / 2, (e.pos.y + c.y) / 2, e.radius / 4) }];
    bed.step(1);
    expect(copies(bed, e)).toHaveLength(0);
    bed.state.field.solids = [];
    c = point();
    bed.step(1);
    expect(copies(bed, e)).toHaveLength(1);
    expect(at(copies(bed, e)[0]!).x).toBeCloseTo(c.x);
    expect(at(copies(bed, e)[0]!).y).toBeCloseTo(c.y);
  });

  it('is not laid where a danger mark lies or outside the view, and is laid once the ground is clean (l.594)', () => {
    const bed = bedAt();
    const e = put(bed, HOUND);
    const never = Number.MAX_SAFE_INTEGER;
    const mark = addHazard(bed.state, {
      ownerId: -1, owner: 'enemies', attack: 'a mark', class: 'Hit', phase: 'tell',
      shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: bed.state.view.w }, liveAt: never, endAt: never, once: true, raw: 0, own: {},
    });
    bed.step(graceTicks(bed) + 1);
    expect(copies(bed, e)).toHaveLength(0);
    mark.phase = 'spent';
    // The view's edges round the body, nearer than where its copy would stand whole on either side.
    const view = { ...bed.state.view };
    const half = copyOffset(e) - e.radius;
    bed.state.view = { ...view, x: e.pos.x, y: e.pos.y, w: half + half, h: half + half };
    bed.step(1);
    expect(copies(bed, e)).toHaveLength(0);
    bed.state.view = view;
    bed.step(1);
    expect(copies(bed, e)).toHaveLength(1);
  });
});

describe('Fae Glamour: the cap', () => {
  const crowd = (bed: Bed, n: number): Enemy[] => Array.from({ length: n }, (_, i) => put(bed, HOUND, i - (n - 1) / 2));

  it('holds one copy at the first levels and the rule\'s own cap later, the first to arrive first (l.523, l.532, l.594)', () => {
    for (const later of [false, true]) {
      const bed = bedAt(later);
      const cap = ruleCap(bed.state, bed.ctx, CAP);
      expect(cap).toBe(later ? bed.data.number(CAP) : lessonCap());
      const all = crowd(bed, bed.data.number(CAP) + 1);
      bed.step(graceTicks(bed) + 1);
      expect(standing(bed)).toHaveLength(cap);
      expect(ruleInPlay(bed.state, GLAMOUR_RULE)).toBe(cap);
      expect(all.map((e) => glamourStage(e))).toEqual(all.map((_, i) => (i < cap ? 'copy' : 'none')));
    }
  });

  it('holds one copy while a lesson\'s beat runs (l.594)', () => {
    const bed = bedAt();
    lessonOn(bed);
    expect(lessonCap()).toBeLessThan(bed.data.number(CAP));
    const all = crowd(bed, bed.data.number(CAP));
    bed.step(graceTicks(bed) + 1);
    expect(standing(bed)).toHaveLength(lessonCap());
    expect(glamourStage(all[0]!)).toBe('copy');
  });

  it('gives the place back the moment a copy pops, to the next carrier, and never again to the same body (l.594, l.598)', () => {
    const bed = bedAt(false);
    const [a, b] = crowd(bed, 2) as [Enemy, Enemy];
    const h = shown(bed, a);
    expect(glamourStage(b)).toBe('none');
    away(bed);
    bed.step(1);
    // Through the copy and on, to far from both bodies, the way they came from behind the rider.
    rideThrough(bed, at(h), bed.state.view.w / 3, { x: -1, y: 0 });
    bed.step(1);
    expect(h.phase).toBe('spent');
    expect(h.own['out']).toBe('pop');
    expect(glamourStage(a)).toBe('over');
    expect(glamourStage(b)).toBe('copy');
    bed.state.rider.prev = { ...bed.state.rider.pos };
    enemies.remove(bed.state, bed.ctx, b.id, 'silent');
    bed.step(graceTicks(bed));
    expect(glamourStage(a)).toBe('over');
    expect(standing(bed)).toHaveLength(0);
  });
});

describe('Fae Glamour: what pops the copy and what ends it', () => {
  function whole(): { bed: Bed; e: Enemy; h: Hazard } {
    const bed = bedAt();
    const e = put(bed, HOUND);
    const h = shown(bed, e);
    away(bed);
    return { bed, e, h };
  }

  it('pops when the rider\'s body touches it or rides through it in one tick (l.597)', () => {
    const touch = whole();
    touch.bed.state.rider.pos = { ...at(touch.h) };
    touch.bed.state.rider.prev = { ...at(touch.h) };
    touch.bed.step(1);
    expect(touch.h.own['out']).toBe('pop');
    const sweep = whole();
    const far = copyOffset(sweep.e) * 2;
    expect(far).toBeGreaterThan(sweep.e.radius + sweep.bed.data.number('rider_body_radius_L'));
    rideThrough(sweep.bed, at(sweep.h), far);
    sweep.bed.step(1);
    expect(sweep.h.phase).toBe('spent');
    expect(sweep.h.own['out']).toBe('pop');
    expect(glamourStage(sweep.e)).toBe('over');
    // A rider that rides by, farther off than the two radii, pops nothing.
    const by = whole();
    const off = by.e.radius + by.bed.data.number('rider_body_radius_L');
    by.bed.state.rider.prev = { x: at(by.h).x + off * 2, y: at(by.h).y - far };
    by.bed.state.rider.pos = { x: at(by.h).x + off * 2, y: at(by.h).y + far };
    by.bed.step(1);
    expect(by.h.phase).toBe('tell');
  });

  it('pops when a hit lands on the real carrier (l.597)', () => {
    const { bed, e, h } = whole();
    const out = enemies.damage(bed.state, bed.ctx, { enemyId: e.id, amount: e.hp / 2, weapon: bed.state.meta.start.loadout.starter, crit: false });
    expect(out.dealt).toBeGreaterThan(0);
    expect(out.killed).toBe(false);
    bed.step(1);
    expect(h.phase).toBe('spent');
    expect(h.own['out']).toBe('pop');
    expect(glamourStage(e)).toBe('over');
  });

  it('ends harmlessly on a solid, on another copy, at the view\'s edge and on a warning (l.594)', () => {
    const cases: Record<string, (bed: Bed, e: Enemy, h: Hazard) => void> = {
      solid: (bed, e, h) => {
        const move = { x: e.pos.x - e.prev.x, y: e.pos.y - e.prev.y };
        const len = Math.hypot(move.x, move.y);
        const r = e.radius;
        bed.state.field.solids = [{ id: 0, class: 'small', shape: solidCircle(at(h).x + (move.x / len) * (r + r + r), at(h).y + (move.y / len) * (r + r + r), r) }];
      },
      copy: (bed, _e, h) => {
        const never = Number.MAX_SAFE_INTEGER;
        addHazard(bed.state, { ownerId: -1, owner: 'enemies', attack: GLAMOUR_RULE, class: NEUTRAL_CLASS, phase: 'tell', shape: { ...h.shape }, liveAt: never, endAt: never, once: false, raw: 0, effect: 'none', own: { hand: COPY, effect: 'none' } });
      },
      view: (bed, _e, h) => {
        bed.state.view = { ...bed.state.view, y: at(h).y - Math.sign(at(h).y - bed.state.view.y || 1) * (bed.state.view.h / 2) };
      },
      warning: (bed, _e, h) => {
        const never = Number.MAX_SAFE_INTEGER;
        addHazard(bed.state, { ownerId: -1, owner: 'enemies', attack: 'a mark', class: 'Hit', phase: 'tell', shape: { ...h.shape }, liveAt: never, endAt: never, once: true, raw: 0, own: {} });
      },
    };
    for (const [name, lay] of Object.entries(cases)) {
      const { bed, e, h } = whole();
      const hp = bed.state.rider.hp;
      const view = { ...bed.state.view };
      lay(bed, e, h);
      for (let i = 0; i < appearTicks(bed) && h.phase !== 'spent'; i++) bed.step(1);
      expect(h.phase, name).toBe('spent');
      expect(h.own['out'], name).toBe('end');
      expect(glamourStage(e), name).toBe('over');
      expect(bed.state.rider.hp, name).toBe(hp);
      // No second copy for the same body (l.598), the ground clean again.
      bed.state.field.solids = [];
      bed.state.hazards = [];
      bed.state.view = { ...view };
      bed.step(graceTicks(bed));
      expect(standing(bed), name).toHaveLength(0);
      expect(glamourStage(e), name).toBe('over');
    }
  });

  // CONTRACT 3C (src/sim/contract/shapes.ts, touchesHoled; LA7-gloaming-glade.md l.53, l.54): a warning with
  // a hole. The floor inside the hole is clear, so a copy whose whole disk lies in it stands on no warning;
  // a copy with any part over the hole's edge is on it. Laid by the test's hand: the hazard's shape is
  // written through `Hazard['shape']`, which takes a shape with a hole once the contract's word is flipped.
  it('reads a warning with a hole by the contract\'s rule: the copy stands wholly inside the hole and ends across its edge (l.594)', () => {
    const never = Number.MAX_SAFE_INTEGER;
    const warn = (bed: Bed, h: Hazard, holeFromX: number): void => {
      const v = bed.state.view;
      const of = { kind: 'circle' as const, x: at(h).x, y: at(h).y, r: v.w + v.h };
      const shape = shapeHoled(of, shapeBox(holeFromX, at(h).y, at(h).x + v.w, at(h).y, v.h)) as unknown as Hazard['shape'];
      addHazard(bed.state, { ownerId: -1, owner: 'enemies', attack: 'a mark', class: 'Hit', phase: 'tell', shape, liveAt: never, endAt: never, once: true, raw: 0, own: {} });
    };
    // The hole's end runs through the copy's middle: half the copy is over the edge.
    const across = whole();
    warn(across.bed, across.h, at(across.h).x);
    for (let i = 0; i < appearTicks(across.bed) && across.h.phase !== 'spent'; i++) across.bed.step(1);
    expect(across.h.phase).toBe('spent');
    expect(across.h.own['out']).toBe('end');
    expect(glamourStage(across.e)).toBe('over');
    // The hole spans the view to both sides of the copy: the whole copy is in it.
    const within = whole();
    warn(within.bed, within.h, at(within.h).x - within.bed.state.view.w);
    for (let i = 0; i < appearTicks(within.bed); i++) within.bed.step(1);
    expect(within.h.phase).not.toBe('spent');
    expect(glamourStage(within.e)).toBe('copy');
  });

  it('ends harmlessly where the floor ends (l.594)', () => {
    const bed = bedAt();
    const e = put(bed, HOUND);
    const h = shown(bed, e);
    // The field's own answer for a place: none is free where it was asked.
    bed.ctx.modules.field.freePlace = (_state, _ctx, p) => ({ x: p.x + e.radius, y: p.y });
    bed.step(1);
    expect(h.own['out']).toBe('end');
    expect(glamourStage(e)).toBe('over');
  });

  it('goes with its carrier: a death drops the copy and frees the cap\'s place (l.598)', () => {
    const { bed, e, h } = whole();
    expect(ruleInPlay(bed.state, GLAMOUR_RULE)).toBeGreaterThan(0);
    enemies.kill(bed.state, bed.ctx, e.id, null);
    bed.step(1);
    expect(h.phase).toBe('spent');
    expect(ruleInPlay(bed.state, GLAMOUR_RULE)).toBe(0);
  });

  /** The rule's words for the sound that the bed has heard. */
  const words = (bed: Bed): BeatEvent[] => bed.events.filter((ev): ev is BeatEvent => ev.type === 'attackBeat' && ev.attack === GLAMOUR_RULE);
  /** The pop's cue: the one cue of the data whose line is an attack beat of this rule; that line's key, part by part. */
  const popLine = (): string[] => {
    const lines = Object.keys(soundTriggers.cues).flatMap((cue) => soundTriggerLines(cue)).filter((l) => l.trigger === 'attackBeat' && l.key.split(SOUND_KEY_JOIN)[1] === GLAMOUR_RULE);
    expect(lines).toHaveLength(1);
    return lines[0]!.key.split(SOUND_KEY_JOIN);
  };

  it('says the pop once, where the copy stood, by the key the data plays the pop\'s cue on: at the rider\'s touch and at a landed hit (contract 3, V1; SOUND.md l.1617)', () => {
    for (const how of ['touch', 'hit'] as const) {
      const { bed, e, h } = whole();
      expect(words(bed), how).toEqual([]);
      const stood = at(h);
      const popTick = bed.state.clock.tick + (how === 'touch' ? 1 : 0);
      if (how === 'touch') rideThrough(bed, stood, copyOffset(e) * 2);
      else enemies.damage(bed.state, bed.ctx, { enemyId: e.id, amount: e.hp / 2, weapon: bed.state.meta.start.loadout.starter, crit: false });
      bed.step(1);
      expect(h.own['out'], how).toBe('pop');
      expect(words(bed), how).toEqual([{ type: 'attackBeat', id: e.id, hazard: -1, body: e.body, attack: GLAMOUR_RULE, class: 'none', beat: 'strike', pos: stood, tick: popTick }]);
      expect(gap(stood, e.pos), how).toBeGreaterThan(e.radius);
      const said = words(bed)[0]!;
      const [body, attack, beat] = popLine();
      expect([body === SOUND_KEY_ANY || body === said.body, attack, beat], how).toEqual([true, said.attack, said.beat]);
      // Nothing more after it: the copy is gone, and the body is given no second one (l.598).
      away(bed);
      bed.step(graceTicks(bed));
      expect(words(bed), how).toHaveLength(1);
    }
  });

  it('says nothing where a copy ends harmlessly or goes with its carrier (l.594, l.598)', () => {
    const ends = whole();
    ends.bed.ctx.modules.field.freePlace = (_state, _ctx, p) => ({ x: p.x + ends.e.radius, y: p.y });
    ends.bed.step(1);
    expect(ends.h.own['out']).toBe('end');
    expect(words(ends.bed)).toEqual([]);
    const dies = whole();
    enemies.kill(dies.bed.state, dies.bed.ctx, dies.e.id, null);
    dies.bed.step(1);
    expect(dies.h.phase).toBe('spent');
    expect(words(dies.bed)).toEqual([]);
  });
});

describe('Fae Glamour: the card\'s attempt', () => {
  it('keeps the copy while the card is in range from neither the feet nor the copy (l.595)', () => {
    const bed = bedAt();
    const e = put(bed, HOUND);
    shown(bed, e);
    away(bed);
    bed.step(appearTicks(bed), () => {
      expect(glamourStage(e)).toBe('copy');
      expect(keysOf(e).st).toBe('move');
    });
  });

  it('ends the copy and tells from the feet where the feet are in range and the copy\'s point fails by aim: it stands across the rider\'s line from the Hound\'s half (l.595; l.129)', () => {
    const bed = bedAt();
    const e = put(bed, HOUND);
    const h = shown(bed, e);
    // The rider stands still, turned to the body, and the body walks to its half of his line: its copy stands
    // on the inner side of its way, nearer the rider than its feet and past his line.
    let steps = 0;
    for (let i = 0; i < bed.ctx.data.stepHz * 4 && keysOf(e).st !== 'tell'; i++) {
      bed.step(1);
      if (glamourStage(e) === 'step') steps += 1;
    }
    expect(keysOf(e).st).toBe('tell');
    expect(steps).toBe(0);
    expect(h.own['out']).toBe('end');
    expect(glamourStage(e)).toBe('over');
    expect(gap(e.pos, at(h))).toBeGreaterThan(e.radius);
    // By aim and not by range: the point lay in the card's range, nearer than the feet.
    const { lo, hi } = band(bed, e);
    const far = gap(at(h), bed.state.rider.pos);
    expect(far).toBeLessThan(gap(e.pos, bed.state.rider.pos));
    expect(far).toBeGreaterThanOrEqual(lo);
    expect(far).toBeLessThanOrEqual(hi);
  });

  // The ruling of Dec 4, 2026, 6:12 AM MT (O1029; ENEMIES-behaviours.md l.595, "rather than requiring the
  // original feet to be in range"; LEAD-RULINGS.md l.81, "Fae Glamour must cost a rider who ignores it"):
  // "While a fully formed copy stands, the card's range is asked of the copy's point and not of the boots. A
  // carrier whose point is still too far goes on approaching with its copy though its boots are in range ...,
  // then steps, and gives its whole tell from there."
  it('goes on approaching with its copy while its feet are in range and the copy\'s point is still too far, then steps and tells from there: a Gloam Hound in the real loop (l.595)', () => {
    const bed = bedAt();
    // The rider looks away from the body: the Hound's half of his line is then the outer side of its way,
    // where its copy stands, so the point is the farther of the two and fails by range alone. His line
    // against a rider who stands is the way forward (kit/addenda/036, rule 6: rider.dir, the contract's word),
    // so the test turns both the side and the direction; the bed runs no step of the rider's that writes them.
    bed.state.rider.facing = -1;
    bed.state.rider.dir = { x: -1, y: 0 };
    const e = put(bed, HOUND);
    const h = shown(bed, e);
    const { hi } = band(bed, e);
    const rider = bed.state.rider.pos;
    let waited = 0;
    for (let i = 0; i < bed.ctx.data.stepHz * 6 && glamourStage(e) === 'copy'; i++) {
      const was = gap(e.pos, rider);
      bed.step(1);
      if (glamourStage(e) !== 'copy' || was > hi) continue;
      // Its feet were in range when it thought, and its point was not: no card began, no place was taken,
      // the copy stands and the body came nearer.
      waited += 1;
      expect(keysOf(e).st).toBe('move');
      expect(placeOf(e)).toBeUndefined();
      expect(gap(e.pos, rider)).toBeLessThan(was);
    }
    expect(waited).toBeGreaterThan(0);
    expect(glamourStage(e)).toBe('step');
    expect(gap(at(h), rider)).toBeLessThanOrEqual(hi);
    const point = at(h);
    bed.step(stepTicks(bed));
    expect(h.own['out']).toBe('used');
    expect(e.pos.x).toBeCloseTo(point.x);
    expect(e.pos.y).toBeCloseTo(point.y);
    expect(keysOf(e).st).toBe('tell');
  });

  /**
   * A carrier held from its own hand (stunned) with a whole copy, set down by the test on its line to the
   * standing rider at `d` from him, the copy across that line at the rule's offset; `ask` is a hand's asking
   * of the rule by the test, for a card that may begin where the feet stand in the body's own band of the
   * rider and lays nothing; `walk` is a hand's step toward the rider under the solids' rule and the tick after.
   */
  function heldAt(name: string, d: (lo: number, hi: number, e: Enemy) => number) {
    const bed = bedAt();
    const e = put(bed, name);
    stand(bed, e, graceTicks(bed) + 1);
    const h = shown(bed, e);
    // Held from here, its copy whole (`brace`: a body held sooner would be shown none).
    brace(bed, e);
    expect(e.stunUntil).toBe(Number.MAX_SAFE_INTEGER);
    const rider = bed.state.rider.pos;
    const { lo, hi } = band(bed, e);
    const len = gap(e.pos, rider);
    const out = { x: (e.pos.x - rider.x) / len, y: (e.pos.y - rider.y) / len };
    const off = { x: at(h).x - e.pos.x, y: at(h).y - e.pos.y };
    expect(off.x * out.x + off.y * out.y).toBeCloseTo(0);
    const at0 = d(lo, hi, e);
    e.pos = { x: rider.x + out.x * at0, y: rider.y + out.y * at0 };
    bed.step(1);
    expect([glamourStage(e), formed(bed.state, h)]).toEqual(['copy', true]);
    const host = hostOf(bed.state, bed.ctx);
    const ready = (): [] | null => {
      const from = gap(e.pos, rider);
      return from >= lo && from <= hi ? [] : null;
    };
    const ask = (): boolean => glamour.start!(bed.state, bed.ctx, host, e, ready);
    const walk = (by: number): number => {
      const went = host.step(e, -out.x * by, -out.y * by);
      bed.step(1);
      return went;
    };
    return { bed, e, h, rider, lo, hi, out, offset: gap(off, { x: 0, y: 0 }), ready, ask, walk };
  }

  it('on a straight walk at a standing rider the rule waits, with no place taken and the copy standing, from the feet\'s range until the point\'s, and steps on the first tick the point is in it (l.595)', () => {
    const { bed, e, h, rider, hi, offset, ready, ask, walk } = heldAt(HOUND, (_lo, top, body) => top - body.radius / 2);
    // Where the point comes into the card's range on that walk: the feet nearer by the offset's share.
    const need = Math.sqrt(hi * hi - offset * offset);
    const from = gap(e.pos, rider);
    expect(from).toBeGreaterThan(need);
    const stride = (from - need) / 2.5;
    const word = (): SimEvent[] => bed.ctx.takeEvents().filter((ev) => ev.type === 'enemyBeat' && ev.beat === 'copyStep');
    for (let i = 0; i < 3; i++) {
      // The feet are in range and the point is not: the rule takes the tick and no place.
      expect(ready()).not.toBeNull();
      expect(gap(at(h), rider)).toBeGreaterThan(hi);
      expect(ask(), `tick ${i}`).toBe(true);
      expect([glamourStage(e), placeOf(e), h.phase], `tick ${i}`).toEqual(['copy', undefined, 'tell']);
      expect(word()).toEqual([]);
      expect(walk(stride)).toBe(1);
    }
    // The point is in range: the step begins, on the feet's walk of `from - need` and a part of a stride.
    expect(gap(at(h), rider)).toBeLessThanOrEqual(hi);
    expect(from - gap(e.pos, rider)).toBeCloseTo(3 * stride);
    expect(ask()).toBe(true);
    expect(glamourStage(e)).toBe('step');
    expect(placeOf(e)).toBeDefined();
    expect(word()).toHaveLength(1);
    expect(h.phase).toBe('tell');
  });

  it('a Will-o\'-Wisp that walks into its band at a standing rider is not given its Bolt from the feet on its first tick there: the rule waits for its point; a hand that then brings the body no nearer has its card from the feet within the second, the copy ended (l.595; l.238)', () => {
    const bed = bedAt();
    const e = put(bed, WISP);
    const h = shown(bed, e);
    const { hi } = band(bed, e);
    const rider = bed.state.rider.pos;
    for (let i = 0; i < bed.ctx.data.stepHz * 6 && gap(e.pos, rider) > hi; i++) bed.step(1);
    // It has walked in: its feet are in the band, its copy's point is not, and it has not thought there yet.
    expect(gap(e.pos, rider)).toBeLessThanOrEqual(hi);
    expect(gap(at(h), rider)).toBeGreaterThan(hi);
    expect([glamourStage(e), keysOf(e).st]).toEqual(['copy', 'move']);
    // Its first thought in the band: no shot, no place, the copy stands; the hand moved the body as ever.
    bed.step(1);
    expect([glamourStage(e), keysOf(e).st, placeOf(e), h.phase]).toEqual(['copy', 'move', undefined, 'tell']);
    // Then, tick by tick: while the copy stands and no card has begun, the body came nearer on the tick
    // before each thought in range (the rule's wait) or its feet were out of the band.
    let ticks = 0;
    let last = gap(e.pos, rider);
    let before = Number.MAX_SAFE_INTEGER;
    while (ticks < bed.ctx.data.stepHz && keysOf(e).st === 'move' && glamourStage(e) === 'copy') {
      bed.step(1);
      ticks += 1;
      if (keysOf(e).st === 'move' && glamourStage(e) === 'copy' && last <= hi) expect(last, `tick ${ticks}`).toBeLessThan(before);
      before = last;
      last = gap(e.pos, rider);
    }
    expect(ticks).toBeLessThan(bed.ctx.data.stepHz);
    if (glamourStage(e) === 'step') {
      // A hand that went on approaching: the point came into the band and the step began.
      expect(gap(at(h), rider)).toBeLessThanOrEqual(hi);
    } else {
      // A hand that came no nearer (its strafe in the band, l.238): the copy ended and the Bolt is the feet's.
      expect([glamourStage(e), keysOf(e).st, h.own['out']]).toEqual(['over', 'tell', 'end']);
    }
  });

  // The ruling's last case: "The copy ends and the plain attack is tried from the boots ... where approaching
  // does not bring it into range: a carrier that can come no nearer never holds its card for the copy. How
  // that last case is told is the land rules' agent's marked pick, with a test of a carrier pressed to the
  // knight and one of a carrier at a solid."
  it('ends the copy at the first asking where the point is too far with the carrier pressed to the knight: the card is not held and the plain attack is the feet\'s (l.595; Shell Snap, "Rider at most" its range)', () => {
    const riderR = makeBed(undefined, VIEW_OF_ONE).data.number('rider_body_radius_L');
    const { e, h, rider, hi, offset, ready, ask } = heldAt(CHANGELING, (_lo, top, body) => (body.radius + riderR + top) / 2);
    // Body to body with the knight its copy would stand farther than the card reaches.
    const pressed = Math.hypot(e.radius + riderR, offset);
    expect(e.radius + riderR).toBeLessThan(hi);
    expect(pressed).toBeGreaterThan(hi);
    expect(gap(at(h), rider)).toBeGreaterThan(hi);
    expect(ready()).not.toBeNull();
    expect(ask()).toBe(false);
    expect([glamourStage(e), h.own['out'], h.phase, placeOf(e)]).toEqual(['over', 'end', 'spent', undefined]);
    expect(ready()).not.toBeNull();
  });

  it('a Glamour Changeling that walks to a standing rider tells its Snap from its feet on the tick they come into range, its copy ended with no step: no tick is held for a point its walk cannot bring in (l.595)', () => {
    const bed = bedAt();
    const e = put(bed, CHANGELING);
    const h = shown(bed, e);
    const { hi } = band(bed, e);
    const rider = bed.state.rider.pos;
    let held = 0;
    for (let i = 0; i < bed.ctx.data.stepHz * 8 && keysOf(e).st === 'move'; i++) {
      const was = gap(e.pos, rider);
      bed.step(1);
      expect(glamourStage(e)).not.toBe('step');
      // A tick it thought on with its feet in range and began no tell.
      if (keysOf(e).st === 'move' && was <= hi) held += 1;
    }
    expect(keysOf(e).st).toBe('tell');
    expect(held).toBe(0);
    expect(h.own['out']).toBe('end');
    expect(gap(e.pos, rider)).toBeLessThanOrEqual(hi);
  });

  it('ends the copy where a solid stops the carrier\'s walk before the point is in range: on the first asking after the tick it came no nearer, the plain attack is the feet\'s (l.595)', () => {
    const { bed, e, h, rider, hi, offset, ready, ask, walk } = heldAt(HOUND, (_lo, top, body) => top - body.radius / 2);
    const need = Math.sqrt(hi * hi - offset * offset);
    const from = gap(e.pos, rider);
    const stride = (from - need) / 2.5;
    expect(ask()).toBe(true);
    // A solid on its line to the rider, less than a stride ahead of its body.
    const small = e.radius / 4;
    const gapTo = e.radius + small + stride / 2;
    bed.state.field.solids = [{ id: 0, class: 'small', shape: solidCircle(e.pos.x - (e.pos.x - rider.x) / from * gapTo, e.pos.y - (e.pos.y - rider.y) / from * gapTo, small) }];
    // It walks up to the solid, nearer than it was: the rule waits still.
    const first = walk(stride);
    expect(first).toBeGreaterThan(0);
    expect(first).toBeLessThan(1);
    expect(gap(at(h), rider)).toBeGreaterThan(hi);
    expect(ask()).toBe(true);
    expect([glamourStage(e), placeOf(e)]).toEqual(['copy', undefined]);
    // It can come no nearer: the copy ends at the next asking and the card is the feet's.
    const stood = gap(e.pos, rider);
    walk(stride);
    expect(gap(e.pos, rider)).toBeCloseTo(stood, 9);
    expect(gap(e.pos, rider)).toBeGreaterThanOrEqual(stood);
    expect(ready()).not.toBeNull();
    expect(ask()).toBe(false);
    expect([glamourStage(e), h.own['out'], h.phase, placeOf(e)]).toEqual(['over', 'end', 'spent', undefined]);
    expect(ready()).not.toBeNull();
  });

  it('never holds the card of a carrier that stood at a solid already when its card came due: the copy ends at the first asking (l.595)', () => {
    const { e, h, rider, hi, ready, ask, walk } = heldAt(HOUND, (_lo, top, body) => top - body.radius / 2);
    // It stood through the last tick (a walk of no length, as a body at a solid goes): it came no nearer.
    expect(walk(0)).toBe(1);
    expect(gap(at(h), rider)).toBeGreaterThan(hi);
    expect(ready()).not.toBeNull();
    expect(ask()).toBe(false);
    expect([glamourStage(e), h.own['out'], placeOf(e)]).toEqual(['over', 'end', undefined]);
  });

  it('ends a copy that is not whole yet and tells from the feet (l.595)', () => {
    const bed = bedAt();
    const rider = bed.state.rider.pos;
    const probe = put(bed, HOUND);
    const { lo, hi } = band(bed, probe);
    enemies.remove(bed.state, bed.ctx, probe.id, 'silent');
    const e = bed.put(idOf(bed, HOUND), 'regular', { x: rider.x + (lo + hi) / 2, y: rider.y });
    // It stands where it is through its grace (no hold after): its card is in range from its feet on its first free tick.
    let seen: Hazard | undefined;
    stand(bed, e, graceTicks(bed) + 1, 0, () => void (seen = seen ?? bed.state.hazards.find((h) => h.own['hand'] === COPY)));
    // The copy is laid on the first tick after the grace, the body's first free one; the card asks on the next.
    expect(seen).toBeDefined();
    expect(keysOf(e).st).toBe('move');
    bed.step(1);
    expect(seen!.own['out']).toBe('end');
    expect(seen!.own['formedAt'] as number).toBeGreaterThan(bed.state.clock.tick);
    expect(standing(bed)).toHaveLength(0);
    expect(keysOf(e).st).toBe('tell');
    expect(glamourStage(e)).toBe('over');
  });

  it('does not step to a copy that is not whole yet, and steps once it is (l.595)', () => {
    const bed = bedAt();
    const e = put(bed, HOUND);
    bed.step(graceTicks(bed) + 1);
    const h = copyOf(bed.state, e)!;
    expect(formed(bed.state, h)).toBe(false);
    // The rider stands in the card's range of the copy's point and out of the feet's, tick by tick.
    for (let i = 0; i < appearTicks(bed) && !formed(bed.state, h); i++) {
      lure(bed, e);
      bed.step(1);
      if (!formed(bed.state, h)) expect(glamourStage(e)).toBe('copy');
    }
    expect(formed(bed.state, h)).toBe(true);
    lure(bed, e);
    bed.step(1);
    expect(glamourStage(e)).toBe('step');
  });

  it('does not step where a solid stands in the body\'s way to its copy (l.595)', () => {
    const bed = bedAt();
    const e = put(bed, HOUND);
    const h = shown(bed, e);
    lure(bed, e);
    const c = at(h);
    bed.state.field.solids = [{ id: 0, class: 'small', shape: solidCircle((e.pos.x + c.x) / 2, (e.pos.y + c.y) / 2, e.radius / 4) }];
    bed.step(1);
    expect(glamourStage(e)).not.toBe('step');
    expect(placeOf(e)).toBeUndefined();
    expect(keysOf(e).st).toBe('move');
  });

  it.each([WISP, CHANGELING])('%s: ends the copy, with no pop and no step, where the warning laid from the copy\'s point would leave the rider no way out; the body tells from its feet once he keeps one (l.595)', (name) => {
    const bed = bedAt();
    const e = put(bed, name);
    const h = shown(bed, e);
    const way = wayDouble(bed);
    lure(bed, e);
    bed.step(1);
    // The place was the body's to take and the way out said no: the point failed "against the rest of the tests".
    expect(way.asks).toHaveLength(1);
    expect([h.own['out'], h.phase, glamourStage(e), placeOf(e), keysOf(e).st]).toEqual(['end', 'spent', 'over', undefined, 'move']);
    expect(bed.events.filter((ev) => (ev.type === 'attackBeat' && ev.attack === GLAMOUR_RULE) || (ev.type === 'enemyBeat' && ev.beat === 'copyStep'))).toEqual([]);
    // "Try the plain parent attack independently": from the feet, at the frame's next asking of the way out.
    way.open = true;
    let later = 0;
    for (let i = 0; i < bed.ctx.data.stepHz * 6 && keysOf(e).st !== 'tell'; i++) {
      bed.step(1);
      later += standing(bed).length;
      if (glamourStage(e) === 'step') later += 1;
    }
    expect(keysOf(e).st).toBe('tell');
    expect(later).toBe(0);
    // The frame's own hold (l.39): the second asking is the plain card's, no sooner than one step of the
    // probe after the first (later where the feet come into the card's range later).
    expect(way.asks).toHaveLength(2);
    expect(way.asks[1]! - way.asks[0]!).toBeGreaterThanOrEqual(Math.max(1, bed.ctx.ticks(bed.ctx.data.number('route_probe_step_s'))));
    expect(bed.state.clock.tick).toBe(way.asks[1]);
  });

  it('keeps the copy where the place is refused before the way out is asked: a slot, the gap or a hold (l.595)', () => {
    const bed = bedAt();
    const e = put(bed, HOUND);
    const h = shown(bed, e);
    const way = wayDouble(bed);
    way.open = true;
    lure(bed, e);
    const host = { ...hostOf(bed.state, bed.ctx), place: () => false };
    let readied = 0;
    expect(glamour.start!(bed.state, bed.ctx, host, e, () => { readied += 1; return []; })).toBe(false);
    // The card was ready from the copy's point (asked once, there), and the place alone said no.
    expect([readied, h.own['out'], glamourStage(e), way.asks]).toEqual([1, undefined, 'copy', []]);
  });

  it('ends the copy when the body\'s tell begins with no step, whoever began it (l.594)', () => {
    const bed = bedAt();
    const e = put(bed, HOUND);
    const h = shown(bed, e);
    // A tell the rule was not asked of: the stage is written as a card's own start writes it.
    const k = keysOf(e);
    k.st = 'tell';
    k.until = bed.state.clock.tick + bed.ctx.data.stepHz;
    bed.step(1);
    expect(h.own['out']).toBe('end');
    expect(glamourStage(e)).toBe('over');
    expect(ruleInPlay(bed.state, GLAMOUR_RULE)).toBe(0);
  });

  it('closes the body\'s one chance when its first tell begins with no copy shown (l.594)', () => {
    const bed = bedAt(false);
    const a = put(bed, HOUND, 1);
    const b = put(bed, HOUND, -1);
    // The first body is held where it stands, so that its copy keeps the one place of this level.
    stand(bed, a, graceTicks(bed) + 1);
    const first = shown(bed, a);
    brace(bed, a);
    expect(glamourStage(b)).toBe('none');
    for (let i = 0; i < bed.ctx.data.stepHz * 4 && keysOf(b).st !== 'tell'; i++) bed.step(1);
    expect(keysOf(b).st).toBe('tell');
    expect(first.phase).toBe('tell');
    expect(copies(bed, b)).toHaveLength(0);
    bed.step(1);
    expect(glamourStage(b)).toBe('over');
    enemies.remove(bed.state, bed.ctx, a.id, 'silent');
    let seen = 0;
    bed.step(bed.ctx.data.stepHz * 4, () => void (seen += copies(bed, b).length));
    expect(seen).toBe(0);
  });
});

describe('Fae Glamour: the step', () => {
  /** The step's words for the sound that the bed has heard. */
  const steps = (bed: Bed): SimEvent[] => bed.events.filter((ev) => ev.type === 'enemyBeat' && ev.beat === 'copyStep');

  it('says the step\'s word by the name the contract and the data key it by (events.ts, ENEMY_BEATS; SOUND.md l.575, L078)', () => {
    const lines = Object.keys(soundTriggers.cues).flatMap((cue) => soundTriggerLines(cue)).filter((l) => l.trigger === 'enemyBeat' && l.key.split(SOUND_KEY_JOIN)[1] === 'copyStep');
    expect(lines.length).toBeGreaterThan(0);
    // No word before the step: a copy that only stands says none, nor one that is popped or ends.
    const bed = bedAt();
    const e = put(bed, HOUND);
    shown(bed, e);
    away(bed);
    bed.step(graceTicks(bed));
    expect(glamourStage(e)).toBe('copy');
    expect(steps(bed)).toEqual([]);
  });

  // The Huntsman's line of the cue (game-plan/sound/cues.tsv, L078, "Huntsman of the Glade: Glamour copy steps
  // (thread-snap)"; the sound's finding by the lead's mail of Dec 4, 2026, 4:50 AM MT: his line had no
  // sender while the rule named the three regulars alone). The sender is the rule's one line in `start`, for
  // every carrier: his hand asks the rule's start through the frame (Host.ruleStart; the elites' side, its
  // tests/sim/enemies/elites/glamour-pair.test.ts), and here the test asks it as that hand does.
  it('the Huntsman of the Glade\'s step says the word once, by his own number and his body\'s id, and one line of the data\'s cues listens for that body\'s step (ENEMIES-behaviours.md l.601, "the same ... cues")', () => {
    const bed = bedAt();
    const v = bed.state.view;
    const e = bed.put(idOf(bed, HUNTSMAN), 'namedElite', { x: v.x + (v.w * 3) / 8, y: v.y });
    bed.step(graceTicks(bed) + 1 + appearTicks(bed));
    const h = copyOf(bed.state, e)!;
    // His copy stands whole and no card of his has begun: he is still past his Spear-Vault's range.
    expect([glamourStage(e), formed(bed.state, h), keysOf(e).st]).toEqual(['copy', true, 'move']);
    expect(gap(e.pos, bed.state.rider.pos)).toBeGreaterThan(eliteNumber(SPEAR_VAULT, 'range_L'));
    expect(steps(bed)).toEqual([]);
    const host = hostOf(bed.state, bed.ctx);
    // Asked by the test's hand between two steps, the word is read where the bed's own step reads it
    // (driver.ts: the context's taken events).
    const word = (): SimEvent[] => bed.ctx.takeEvents().filter((ev) => ev.type === 'enemyBeat' && ev.beat === 'copyStep');
    expect(glamour.start!(bed.state, bed.ctx, host, e, () => [])).toBe(true);
    expect(glamourStage(e)).toBe('step');
    const said = word();
    expect(said).toHaveLength(1);
    expect(said[0]).toMatchObject({ type: 'enemyBeat', id: e.id, body: e.body, beat: 'copyStep' });
    // Asked again in the step, it says nothing more; nor does the walk to the copy.
    expect(glamour.start!(bed.state, bed.ctx, host, e, () => [])).toBe(false);
    expect(word()).toEqual([]);
    bed.step(1);
    expect(steps(bed)).toEqual([]);
    const key = [e.body, 'copyStep'].join(SOUND_KEY_JOIN);
    const cues = Object.keys(soundTriggers.cues).filter((cue) => soundTriggerLines(cue).some((l) => l.trigger === 'enemyBeat' && l.key === key));
    expect(cues).toHaveLength(1);
    // The same cue as the three regulars' step (l.601): one cue, four bodies.
    const regulars = GLAMOUR_CARRIERS.map((name) => [idOf(bed, name), 'copyStep'].join(SOUND_KEY_JOIN));
    for (const k of regulars) expect(soundTriggerLines(cues[0]!).some((l) => l.key === k), k).toBe(true);
  });

  it.each(GLAMOUR_CARRIERS.map((n) => [n]))('%s steps to its copy and tells from there', (name) => {
    const { bed, e, h, point } = stepping(name);
    const from = { ...e.pos };
    const began = bed.state.clock.tick;
    expect(placeOf(e)).toBeDefined();
    expect(keysOf(e).st).toBe('move');
    const n = stepTicks(bed);
    let last = { ...e.pos };
    for (let i = 1; i < n; i++) {
      bed.step(1);
      expect(glamourStage(e)).toBe('step');
      expect(keysOf(e).st).toBe('move');
      // The copy stands locked; the body walks the straight line to it, with no touch (l.595, l.596, l.597).
      expect(at(h)).toEqual(point);
      expect(h.phase).toBe('tell');
      expect(e.contact).toBe(false);
      expect(placeOf(e)).toBeDefined();
      expect(gap(e.pos, point)).toBeLessThan(gap(last, point));
      expect(gap(e.pos, from) + gap(e.pos, point)).toBeCloseTo(gap(from, point));
      // "turns its full body toward the copy" (l.596).
      expect(keysOf(e).fx * (point.x - e.pos.x) + keysOf(e).fy * (point.y - e.pos.y)).toBeCloseTo(gap(e.pos, point));
      last = { ...e.pos };
    }
    bed.step(1);
    // P3 (l.596): the body stands in the copy's footing, the copy is used, the parent's tell begins at once.
    expect(e.pos.x).toBeCloseTo(point.x);
    expect(e.pos.y).toBeCloseTo(point.y);
    expect(h.phase).toBe('spent');
    expect(h.own['out']).toBe('used');
    expect(glamourStage(e)).toBe('over');
    expect(keysOf(e).st).toBe('tell');
    expect(placeOf(e)).toBeDefined();
    expect(ruleInPlay(bed.state, GLAMOUR_RULE)).toBe(0);
    // A copy the body used says no pop (the lead's ruling at glamour.ts, `pop`): the parent's own tell is heard.
    expect(bed.events.filter((ev) => ev.type === 'attackBeat' && ev.attack === GLAMOUR_RULE)).toEqual([]);
    // The step said its word once, on the tick it began (P1), and nothing since.
    expect(steps(bed).map((ev) => ({ ...ev }))).toEqual([{ type: 'enemyBeat', id: e.id, body: e.body, beat: 'copyStep', tick: began }]);
  });

  it('carries an elite of the three bodies by the same rule: its copy, its step, its tell from there (l.601)', () => {
    const { bed, e, h, point } = stepping(HOUND, 'elite');
    expect(e.form).toBe('elite');
    bed.step(stepTicks(bed));
    expect(e.pos.x).toBeCloseTo(point.x);
    expect(e.pos.y).toBeCloseTo(point.y);
    expect(h.own['out']).toBe('used');
    expect(keysOf(e).st).toBe('tell');
  });

  it('adds its time to the parent\'s tell and shortens nothing of it (l.596)', () => {
    const tellOf = (bed: Bed, e: Enemy): { ticks: number; at: Vec } => {
      for (let i = 0; i < bed.ctx.data.stepHz * 4 && keysOf(e).st !== 'tell'; i++) bed.step(1);
      const origin = { ...e.pos };
      let ticks = 0;
      for (let i = 0; i < bed.ctx.data.stepHz * 4 && keysOf(e).st === 'tell'; i++) {
        bed.step(1);
        ticks += 1;
      }
      expect(keysOf(e).st).toBe('strike');
      return { ticks, at: origin };
    };
    const plain = bedAt();
    const p = put(plain, HOUND);
    shown(plain, p);
    const own = tellOf(plain, p);
    const { bed, e, point } = stepping(HOUND);
    const begun = bed.state.clock.tick;
    const stepped = tellOf(bed, e);
    expect(stepped.ticks).toBe(own.ticks);
    expect(stepped.at.x).toBeCloseTo(point.x);
    expect(stepped.at.y).toBeCloseTo(point.y);
    expect(bed.state.clock.tick - begun).toBe(stepTicks(bed) + own.ticks);
  });

  it('shows no second copy after the step, the attack and its cooldown (l.598)', () => {
    const { bed, e } = stepping(HOUND);
    bed.step(stepTicks(bed));
    expect(glamourStage(e)).toBe('over');
    let seen = 0;
    bed.step(bed.ctx.data.stepHz * 6, () => void (seen += copies(bed, e).length));
    expect(seen).toBe(0);
    expect(glamourStage(e)).toBe('over');
  });

  it('shows no second copy to an elite the frame brings back from far past the edge, where a fresh elite beside it is shown one (l.598, "after a straggler re-entry"; l.29)', () => {
    const bed = bedAt();
    const e = put(bed, HOUND, 0, 'elite');
    shown(bed, e);
    away(bed);
    enemies.damage(bed.state, bed.ctx, { enemyId: e.id, amount: e.hp / 4, weapon: bed.state.meta.start.loadout.starter, crit: false });
    bed.step(1);
    expect(glamourStage(e)).toBe('over');
    // Left behind: farther past the edge than the far margin, for the far delay; the frame sets it back at the ring.
    const v = bed.state.view;
    const born = e.onScreenTick;
    e.pos = { x: v.x + v.w * 2, y: v.y };
    e.prev = { ...e.pos };
    const wait = bed.ctx.ticks(bed.data.number('despawn_far_delay_s')) + bed.ctx.data.stepHz;
    for (let i = 0; i < wait && e.onScreenTick !== -1; i++) bed.step(1);
    expect([e.gone, e.onScreenTick]).toEqual([false, -1]);
    for (let i = 0; i < bed.ctx.data.stepHz * 8 && e.onScreenTick < 0; i++) bed.step(1);
    expect(e.onScreenTick).toBeGreaterThan(born);
    // A fresh elite set where it stands is shown a copy in this time: the ground is clean and a place is free.
    const fresh = bed.put(e.body, 'elite', { x: e.pos.x, y: e.pos.y + copyOffset(e) * 4 });
    let seen = 0;
    let shownFresh = 0;
    for (let i = 0; i <= graceTicks(bed) + appearTicks(bed) + 1; i++) {
      bed.step(1);
      seen += standing(bed).filter((h) => h.ownerId === e.id).length;
      shownFresh += standing(bed).filter((h) => h.ownerId === fresh.id).length;
    }
    expect(shownFresh).toBeGreaterThan(0);
    expect([seen, glamourStage(e)]).toEqual([0, 'over']);
  });

  // l.598, "or boss withdrawal"; ENEMIES-bosses.md l.71: an elite that returns after a warning is a new body
  // (the director spawns it), and the rule's note of its one copy rides with it by the frame's word
  // `LandRule.keep` (frame.ts; the enemies' agent's, by the lead's ruling of Dec 3, 2026, 10:33 PM MT): the
  // module writes the entry into the bag's `note` where the body is withdrawn, the director hands the note
  // back in the bag of the body it spawns (director/index.ts; tests/sim/director/kept-note.test.ts), and the
  // module sets the entry back under its own name before any rule thinks. The director's part is written here
  // by hand, as its own test of the frame writes it (rule-keep.test.ts).
  /**
   * An elite withdrawn at a warning, and the body that returns where it stood, with its health and its note:
   * the note is read on the tick the body is withdrawn, as the director reads it, and held for a second.
   */
  function withdrawnAndBack(bed: Bed, e: Enemy): Enemy {
    enemies.remove(bed.state, bed.ctx, e.id, 'withdrawn');
    const note = e.ai['note'];
    bed.step(bed.ctx.data.stepHz);
    const back = bed.put(e.body, 'elite', { ...e.pos });
    back.hp = e.hp;
    if (note !== undefined) back.ai['note'] = note;
    return back;
  }

  /** How often in the time a fresh body is shown its copy each of two bodies had one standing. */
  function shownIn(bed: Bed, a: Enemy, b: Enemy): [number, number] {
    const seen: [number, number] = [0, 0];
    for (let i = 0; i <= graceTicks(bed) + appearTicks(bed) + 1; i++) {
      bed.step(1);
      seen[0] += standing(bed).filter((h) => h.ownerId === a.id).length;
      seen[1] += standing(bed).filter((h) => h.ownerId === b.id).length;
    }
    return seen;
  }

  it('shows no second copy to an elite that returns after a warning, where a fresh elite beside it is shown one (l.598, "boss withdrawal")', () => {
    const bed = bedAt();
    const e = put(bed, HOUND, 0, 'elite');
    shown(bed, e);
    away(bed);
    enemies.damage(bed.state, bed.ctx, { enemyId: e.id, amount: e.hp / 4, weapon: bed.state.meta.start.loadout.starter, crit: false });
    bed.step(1);
    expect(glamourStage(e)).toBe('over');
    const back = withdrawnAndBack(bed, e);
    expect(back.id).not.toBe(e.id);
    // A fresh elite set beside it is shown a copy in this time: the ground is clean and a place is free.
    const fresh = bed.put(e.body, 'elite', { x: back.pos.x, y: back.pos.y + copyOffset(back) * 4 });
    const [ofBack, ofFresh] = shownIn(bed, back, fresh);
    expect(ofFresh).toBeGreaterThan(0);
    expect([ofBack, glamourStage(back)]).toEqual([0, 'over']);
  });

  it('an elite withdrawn while its copy stands leaves no copy behind, holds no place of the cap, and is shown none when it returns (l.598, "At ... exit, drop the outline and release its cap place"; "boss withdrawal")', () => {
    const bed = bedAt();
    const e = put(bed, HOUND, 0, 'elite');
    shown(bed, e);
    away(bed);
    expect([glamourStage(e), ruleInPlay(bed.state, GLAMOUR_RULE)]).toEqual(['copy', 1]);
    const back = withdrawnAndBack(bed, e);
    expect([standing(bed).length, ruleInPlay(bed.state, GLAMOUR_RULE)]).toEqual([0, 0]);
    const fresh = bed.put(e.body, 'elite', { x: back.pos.x, y: back.pos.y + copyOffset(back) * 4 });
    const [ofBack, ofFresh] = shownIn(bed, back, fresh);
    expect(ofFresh).toBeGreaterThan(0);
    expect([ofBack, glamourStage(back)]).toEqual([0, 'over']);
  });

  it('keeps the copy and walks on while the land has no place, and steps when one is free (l.595)', () => {
    const bed = bedAt();
    const e = put(bed, HOUND);
    shown(bed, e);
    const never = Number.MAX_SAFE_INTEGER;
    const v = bed.state.view;
    const held = Array.from({ length: bed.ctx.data.stepHz }, () => addHazard(bed.state, {
      ownerId: -1, owner: 'enemies', attack: 'a place', class: NEUTRAL_CLASS, phase: 'tell',
      shape: { kind: 'circle', x: v.x - v.w, y: v.y - v.h, r: 0 }, liveAt: never, endAt: never, once: true, raw: 0, effect: 'none', own: { place: true, effect: 'none' },
    }));
    lure(bed, e);
    const was = { ...e.pos };
    bed.step(2);
    expect(glamourStage(e)).toBe('copy');
    expect(placeOf(e)).toBeUndefined();
    expect(gap(e.pos, was)).toBeGreaterThan(0);
    for (const h of held) h.phase = 'spent';
    lure(bed, e);
    bed.step(1);
    expect(glamourStage(e)).toBe('step');
    expect(placeOf(e)).toBeDefined();
  });

  it('ends the step where the body stands when the rider pops the copy, and gives the place back with no tell (l.597)', () => {
    const { bed, e, h, point } = stepping(HOUND);
    bed.step(1);
    // Through the locked copy, across the body's line to it, and on to far from the body.
    rideThrough(bed, point, bed.state.view.w / 3, across(e.pos, point));
    const stood = { ...e.pos };
    bed.step(1);
    expect(h.own['out']).toBe('pop');
    expect(glamourStage(e)).toBe('over');
    expect(gap(stood, point)).toBeGreaterThan(e.radius);
    bed.state.rider.prev = { ...bed.state.rider.pos };
    bed.step(1);
    expect(keysOf(e).st).toBe('move');
    expect(placeOf(e)).toBeUndefined();
  });

  it('stops a hit carrier mid-step and gives the real Cut-in its full warning from there', () => {
    const { bed, e, h, point } = stepping(HOUND);
    bed.step(Math.floor(stepTicks(bed) / 2));
    const feet = { ...e.pos };
    expect(gap(feet, point)).toBeGreaterThan(0);
    enemies.damage(bed.state, bed.ctx, { enemyId: e.id, amount: e.hp / 2, weapon: 'longbow', crit: false });
    expect(h.own['out']).toBe('pop');
    expect(glamourStage(e)).toBe('over');
    bed.step(1);
    expect(e.pos).toEqual(feet);
    expect(e.act?.state).toBe('tell');
    expect(e.act?.until).toBe(bed.state.clock.tick + bed.ctx.ticks(bodyDef(bed.data, e.body, 'regular').cards[0]!.tellS));
  });

  it('lets the pop win over an arrival on the same tick (l.597)', () => {
    const { bed, e, h, point } = stepping(HOUND);
    bed.step(stepTicks(bed) - 1);
    expect(glamourStage(e)).toBe('step');
    const stood = { ...e.pos };
    rideThrough(bed, point, bed.state.view.w / 3, across(stood, point));
    bed.step(1);
    expect(h.own['out']).toBe('pop');
    expect(gap(stood, point)).toBeGreaterThan(0);
    // The body did not land in the copy's footing on that tick.
    expect(gap(e.pos, point)).toBeGreaterThan(gap(stood, point) / 2);
  });

  it('ends the step at the foot point when a root stops the body (l.597)', () => {
    const { bed, e, h, point } = stepping(HOUND);
    bed.step(1);
    const stood = { ...e.pos };
    sharedStatus(e).rootUntil = Number.MAX_SAFE_INTEGER;
    bed.step(1);
    expect(h.own['out']).toBe('end');
    expect(glamourStage(e)).toBe('over');
    expect(gap(stood, point)).toBeGreaterThan(e.radius);
    expect(ruleInPlay(bed.state, GLAMOUR_RULE)).toBe(0);
  });

  it('pauses the step through a freeze and lands the same count of steps after it (l.597)', () => {
    const { bed, e, h, point } = stepping(HOUND);
    bed.step(1);
    const frozen = stepTicks(bed);
    e.stunUntil = bed.state.clock.tick + frozen + 1;
    const stood = { ...e.pos };
    bed.step(frozen, () => {
      expect(e.pos).toEqual(stood);
      expect(glamourStage(e)).toBe('step');
      expect(h.phase).toBe('tell');
      expect(placeOf(e)).toBeDefined();
    });
    bed.step(stepTicks(bed) - 2);
    expect(glamourStage(e)).toBe('step');
    bed.step(1);
    expect(h.own['out']).toBe('used');
    expect(e.pos.x).toBeCloseTo(point.x);
    expect(e.pos.y).toBeCloseTo(point.y);
    expect(keysOf(e).st).toBe('tell');
  });

  it('ends the step where a solid has come to stand in its way (l.597)', () => {
    const { bed, e, h, point } = stepping(HOUND);
    bed.step(1);
    bed.state.field.solids = [{ id: 0, class: 'small', shape: solidCircle((e.pos.x + point.x) / 2, (e.pos.y + point.y) / 2, e.radius / 4) }];
    for (let i = 0; i < stepTicks(bed) && glamourStage(e) === 'step'; i++) bed.step(1);
    expect(h.own['out']).toBe('end');
    expect(gap(e.pos, point)).toBeGreaterThan(0);
  });
});
