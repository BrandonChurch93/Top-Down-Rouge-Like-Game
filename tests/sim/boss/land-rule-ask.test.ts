// R89, the boss's side of it (kit/REQUESTS.md R89; ENEMIES-bosses.md l.612, LR74: "These giants carry it";
// ENEMIES-behaviours.md l.159, "apply it to this attack as on its regular"; the lead's order of Dec 5, 2026,
// 2:24 AM MT: "the asking in src/sim/boss/index.ts is yours, red first"): a giant asks its land's rule at its
// inherited attack through the contract's four calls and no other way (EnemiesModule.landRuleAim,
// landRuleStart, landRuleCarry, landRuleEnded; src/sim/contract/modules.ts). The boss imports nothing of the
// enemies, so the door here is a double of this file's own that answers as a test sets it and keeps what it
// was asked; what the rules answer is the enemies' to test (tests/sim/enemies/glamour.giant.test.ts,
// formation.giant.test.ts). Every expected number is read from the data or from the state the boss laid.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { GIANTS, giantOf, kitOf } from '../../../src/sim/boss/kit';
import type { GiantOf } from '../../../src/sim/boss/kit';
import { boss } from '../../../src/sim/boss/index';
import { addHazard, hashState } from '../../../src/sim/contract/index';
import type { Ctx, Enemy, Hazard, LaidShape, LandRuleEnd, LandRuleStart, LevelId, State, Vec } from '../../../src/sim/contract/index';
import { at, bossBody, bossFixture, enter, own, rideTo, tick, until } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The heading of each giant's inherited card, as the plan writes it (ENEMIES-behaviours.md l.101, l.150, l.225, l.188). */
const HEADING: Record<GiantOf, string> = {
  'Swarmer': 'Giant Hook, inherited giant Swarmer move',
  'Pack Flanker': 'Giant Cut-in, inherited giant Pack Flanker move',
  'Charger': 'Giant Ram, inherited giant Telegraphed Charger move',
  'Heavy': 'Giant Shield Shove, inherited giant Heavy Shieldbearer move',
};
/** The bag's word of each inherited attack. */
const ATTACK: Record<GiantOf, string> = { 'Swarmer': 'hook', 'Pack Flanker': 'cutin', 'Charger': 'ram', 'Heavy': 'shove' };
/** The two inherited attacks in which the body travels a lane. */
const RUSHES: readonly GiantOf[] = ['Pack Flanker', 'Charger'];

/** A share of a card's far end at which the rider stands in its range and clear of the body: the test's own, no number of the game. */
const IN_RANGE = 9 / 10;
/** Nearer shares of it, at which a giant's added attack may not begin and its inherited card is told in its place: the test's own. */
const NEARER: readonly number[] = [1 / 2, 3 / 10];
/** A share of it beyond the range, at which the giant walks up for the whole of its slot: the test's own. */
const BEYOND = 3 / 2;
/** How many far ends away the rider stands out of every range: the test's own. */
const OUT_OF_RANGE = 3;
/** The ticks a double carries the body for, and its stride in L a tick: the test's own. */
const CARRIED = 4;
const STRIDE = 1 / 64;
/** The turn a double gives an aim, in radians: the test's own. */
const TURN = Math.PI / 12;

/** The name the double's rule gives its mark: the test's own word, no rule of the game. */
const RULE = 'the test\'s rule';

/** What a double was asked, in order, with the tick. */
interface Asked { tick: number; word: 'carry' | 'start' | 'aim' | 'ended' }
interface Door {
  asked: Asked[];
  /** The answers, as a test sets them. */
  carry: number;
  start: LandRuleStart;
  aim: (plain: Vec) => Vec | null;
  /** Where the rule lays its own mark for the body as it answers 'step' (Fae Glamour's copy); null: it lays none. */
  copy: Vec | null;
  /** What the asking handed over. */
  aims: { tick: number; card: string; plain: Vec }[];
  ends: { tick: number; end: LandRuleEnd }[];
  /** What `ready` gave from the feet at each asking of the start, and from a place out of every range. */
  ready: { tick: number; feet: readonly LaidShape[] | null; far: readonly LaidShape[] | null; back: Vec }[];
}

/** The double of the door on the fixture's own module of the enemies (an object of the fixture: nothing to take off). */
function door(f: BossFixture): Door {
  const d: Door = { asked: [], carry: 0, start: 'none', aim: (plain) => plain, copy: null, aims: [], ends: [], ready: [] };
  const now = (s: State): number => s.clock.tick;
  Object.assign(f.ctx.modules.enemies, {
    landRuleCarry(s: State, _c: Ctx, body: Enemy): boolean {
      d.asked.push({ tick: now(s), word: 'carry' });
      if (d.carry <= 0) return false;
      d.carry -= 1;
      // The rule moves the body (a new place of its own, as the rules write it).
      body.pos = { x: body.pos.x + STRIDE, y: body.pos.y };
      return true;
    },
    landRuleStart(s: State, _c: Ctx, body: Enemy, ready: () => readonly LaidShape[] | null): LandRuleStart {
      d.asked.push({ tick: now(s), word: 'start' });
      const feet = ready();
      // "a rule may set `body.pos` for the call and sets it back" (modules.ts, landRuleStart).
      const stood = body.pos;
      body.pos = { x: stood.x + farOf(f), y: stood.y };
      const far = ready();
      body.pos = stood;
      d.ready.push({ tick: now(s), feet, far, back: { ...body.pos } });
      // A mark of the enemies' for this body, as a rule lays its copy (a hazard of owner 'enemies' whose
      // ownerId is the body's, that hurts nobody): no time of it is ever due.
      if (d.start === 'step' && d.copy !== null) {
        addHazard(s, {
          ownerId: body.id, owner: 'enemies', attack: RULE, class: 'Graze', phase: 'tell',
          shape: { kind: 'circle', x: d.copy.x, y: d.copy.y, r: body.radius }, liveAt: Number.MAX_SAFE_INTEGER, endAt: Number.MAX_SAFE_INTEGER,
          once: false, raw: 0, effect: 'none', tellAt: now(s), own: {},
        });
      }
      return d.start;
    },
    landRuleAim(s: State, _c: Ctx, _body: Enemy, card: string, plain: Vec): Vec | null {
      d.asked.push({ tick: now(s), word: 'aim' });
      d.aims.push({ tick: now(s), card, plain: { ...plain } });
      return d.aim(plain);
    },
    landRuleEnded(s: State, _c: Ctx, _body: Enemy, end: LandRuleEnd): void {
      d.asked.push({ tick: now(s), word: 'ended' });
      d.ends.push({ tick: now(s), end: { ...end, at: { ...end.at }, dir: { ...end.dir } } });
    },
  });
  return d;
}

/** The first fight of the Keep's levels that is a giant of a kind. */
function fightOf(kind: GiantOf): { level: LevelId; fight: number } {
  for (const land of levels) {
    for (const lv of land.levels) {
      const fight = lv.fights.findIndex((x) => giantOf(x) === kind);
      if (fight >= 0) return { level: `LA${land.number}.${lv.level}` as LevelId, fight };
    }
  }
  throw new Error(`no giant made of the ${kind}`);
}

/** A giant of a kind in its ring, on the first tick of its fight. */
function giant(kind: GiantOf): BossFixture {
  const where = fightOf(kind);
  const f = bossFixture({ level: where.level });
  enter(f, where.fight);
  expect(own(f).kind).toBe('giant');
  expect(own(f).giant).toBe(kind);
  return f;
}

/** The far end of the inherited card's range, by the kit's reading of the data. */
function farEnd(f: BossFixture): number {
  const g = kitOf(f.data, f.state.meta.level.land).giant;
  const kind = own(f).giant;
  return kind === 'Pack Flanker' ? g.cutin.toL : kind === 'Charger' ? g.ram.toL : kind === 'Heavy' ? g.shove.rangeL : g.hook.rangeL;
}
const farOf = (f: BossFixture): number => OUT_OF_RANGE * farEnd(f);

/** The way from the giant to the ring's middle; along x where it stands on it. */
function inward(f: BossFixture): number {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f).pos;
  return Math.hypot(ring.x - b.x, ring.y - b.y) > 0 ? Math.atan2(ring.y - b.y, ring.x - b.x) : 0;
}

/** The rider at a distance from the giant on the ring's middle side (the stub of the rider moves nobody). */
function keep(f: BossFixture, away: number): void {
  rideTo(f, at(bossBody(f).pos, inward(f), away));
}
const inRange = (f: BossFixture): void => keep(f, IN_RANGE * farEnd(f));
const outOfRange = (f: BossFixture): void => keep(f, farOf(f));

/** Run to a tick of the first inherited slot with no card begun: the rider out of every range. */
function toSlot(f: BossFixture): void {
  until(f, () => {
    outOfRange(f);
    return own(f).phase === 'approach';
  }, 'the first inherited slot');
  expect(own(f).attack).toBe(ATTACK[own(f).giant as GiantOf]);
}

/** True while a card of the giant's is under way: the rider stands where he stood. */
function inCard(f: BossFixture): boolean {
  const o = own(f);
  return o.phase === 'tell' || o.phase === 'strike' || o.phase === 'crouch' || o.phase === 'slam';
}

/** The place of the added attack in a giant's loop, counted from nothing (ENEMIES-bosses.md l.614: the third attack). */
const ADDED_PLACE = 2;
/** An id that no body of a fixture has: the test's own. */
const NOBODY = -1;
/** The loops a likeness is played for: the test's own. */
const LOOPS = 2;

/** One tick, and what the door was asked in it, in order. */
function words(f: BossFixture, d: Door): string[] {
  tick(f);
  return d.asked.filter((a) => a.tick === f.state.clock.tick).map((a) => a.word);
}

/** The hazards of the boss's that are not spent. */
function told(f: BossFixture): Hazard[] {
  return f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent');
}

const unit = (angle: number): Vec => ({ x: Math.cos(angle), y: Math.sin(angle) });
const turned = (v: Vec, by: number): Vec => ({ x: v.x * Math.cos(by) - v.y * Math.sin(by), y: v.x * Math.sin(by) + v.y * Math.cos(by) });
const gap = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

describe.each(GIANTS.map((kind) => [kind] as const))('R89: the giant made of the %s asks its land\'s rule at its inherited attack', (kind) => {
  it('between its cards it asks the carry first and then the start, once a tick each, and the aim where it takes it', () => {
    const f = giant(kind);
    const d = door(f);
    toSlot(f);
    // The tick the slot began: the carry first, as on every tick the body is between its cards, then the start.
    expect(d.asked.filter((a) => a.tick === f.state.clock.tick).map((a) => a.word)).toEqual(['carry', 'start']);
    // Nothing was asked in the entry before that tick.
    expect(d.asked.filter((a) => a.tick < f.state.clock.tick)).toHaveLength(0);
    // Out of range: no aim is taken, so none is asked.
    outOfRange(f);
    expect(words(f, d)).toEqual(['carry', 'start']);
    expect(told(f)).toHaveLength(0);
    // In range: the card begins on this tick, the aim asked where it is taken, with the card's heading and
    // the body's own bearing, a unit vector at the rider (the Giant Cut-in's at where he will be: he stands).
    inRange(f);
    const body = bossBody(f);
    const plain = unit(Math.atan2(f.state.rider.pos.y - body.pos.y, f.state.rider.pos.x - body.pos.x));
    expect(words(f, d)).toEqual(['carry', 'start', 'aim']);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe(ATTACK[kind]);
    expect(d.aims).toHaveLength(1);
    expect(d.aims[0]!.card).toBe(HEADING[kind]);
    expect(d.aims[0]!.plain.x).toBeCloseTo(plain.x);
    expect(d.aims[0]!.plain.y).toBeCloseTo(plain.y);
    // In a card nothing is asked.
    expect(words(f, d)).toEqual([]);
  });

  it('`ready` reads the card\'s own When where the body stands when called, and gives the shape the card then lays', () => {
    const f = giant(kind);
    const d = door(f);
    toSlot(f);
    outOfRange(f);
    tick(f);
    expect(d.ready.at(-1)!.feet).toBeNull();
    inRange(f);
    const stood = { ...bossBody(f).pos };
    tick(f);
    const r = d.ready.at(-1)!;
    expect(r.tick).toBe(f.state.clock.tick);
    // From a place out of the range: no attempt; and the body is where the rule left it.
    expect(r.far).toBeNull();
    expect(r.back).toEqual(stood);
    // From the feet: the one shape of the tell that began on this tick, live for the ticks it hurts.
    expect(own(f).phase).toBe('tell');
    const h = f.state.hazards.find((x) => x.id === own(f).hazard)!;
    expect(r.feet).toEqual([{ shape: h.shape, from: h.liveAt, to: h.endAt }]);
  });

  it('on \'step\' nothing more is done on that tick; while the carry answers true the boss runs nothing of its own and the slot waits; on its first false the card is tried from where the body stands', () => {
    const f = giant(kind);
    const d = door(f);
    toSlot(f);
    // The card is ready from the feet, and the rule begins a step in its place.
    inRange(f);
    d.start = 'step';
    const before = { ...bossBody(f).pos };
    // The ticks the slot has left: they wait for every tick the rule holds the body, this one among them
    // (ENEMIES-behaviours.md l.596, "The step adds time").
    const left = own(f).until - f.state.clock.tick;
    // Every clock of a held body stands (the lead's ruling of Dec 5, 2026): the pose shown is as far played
    // and has as far to go after a held tick as before it.
    const shown = (): { played: number; toGo: number } => ({ played: f.state.clock.tick - bossBody(f).act!.since, toGo: bossBody(f).act!.until - f.state.clock.tick });
    const pose = shown();
    const faced = own(f).face;
    expect(words(f, d)).toEqual(['carry', 'start']);
    expect(bossBody(f).pos).toEqual(before);
    expect(bossBody(f).vel).toEqual({ x: 0, y: 0 });
    expect(own(f).phase).toBe('approach');
    expect(told(f)).toHaveLength(0);
    expect(own(f).until - f.state.clock.tick).toBe(left);
    expect(shown()).toEqual(pose);
    // The rule laid no mark for the body: there is nothing to turn to on this tick.
    expect(own(f).face).toBe(faced);
    // The carry: the body is the rule's. The boss walks it nowhere, tells nothing and asks nothing else;
    // it is turned the way the rule moved it, at the step's speed.
    d.start = 'none';
    d.carry = CARRIED;
    for (let i = 1; i <= CARRIED; i++) {
      expect(words(f, d)).toEqual(['carry']);
      expect(bossBody(f).pos.x).toBeCloseTo(before.x + i * STRIDE);
      expect(bossBody(f).pos.y).toBe(before.y);
      expect(bossBody(f).vel.x).toBeCloseTo(STRIDE * f.data.stepHz);
      expect(bossBody(f).vel.y).toBe(0);
      expect(own(f).face).toBe(0);
      expect(own(f).phase).toBe('approach');
      expect(told(f)).toHaveLength(0);
      expect(own(f).until - f.state.clock.tick).toBe(left);
      expect(shown()).toEqual(pose);
    }
    // The first false: the card from where it stands, with its full tell (l.596).
    const from = { ...bossBody(f).pos };
    expect(words(f, d)).toEqual(['carry', 'start', 'aim']);
    expect(own(f).phase).toBe('tell');
    expect(bossBody(f).pos).toEqual(from);
    const kit = kitOf(f.data, f.state.meta.level.land);
    const h = f.state.hazards.find((x) => x.id === own(f).hazard)!;
    expect(h.liveAt - f.state.clock.tick).toBe(f.ctx.ticks(tellS(f) + kit.firstLoopExtraTellS));
  });

  it('on \'wait\' no card begins on that tick though its When holds, and the body walks as ever', () => {
    const f = giant(kind);
    const d = door(f);
    toSlot(f);
    inRange(f);
    d.start = 'wait';
    const before = { ...bossBody(f).pos };
    const away = gap(before, f.state.rider.pos);
    expect(words(f, d)).toEqual(['carry', 'start']);
    expect(own(f).phase).toBe('approach');
    expect(told(f)).toHaveLength(0);
    expect(gap(bossBody(f).pos, f.state.rider.pos)).toBeLessThan(away);
  });

  it('an aim the rule turns is the card\'s, laid on the tick it was taken; a null and no card begins on that tick', () => {
    const f = giant(kind);
    const d = door(f);
    toSlot(f);
    inRange(f);
    d.aim = () => null;
    const before = { ...bossBody(f).pos };
    expect(words(f, d)).toEqual(['carry', 'start', 'aim']);
    expect(own(f).phase).toBe('approach');
    expect(told(f)).toHaveLength(0);
    // "the body moves as ever": it walks on.
    expect(gap(bossBody(f).pos, before)).toBeGreaterThan(0);
    inRange(f);
    d.aim = (plain) => turned(plain, TURN);
    expect(words(f, d)).toEqual(['carry', 'start', 'aim']);
    const want = turned(d.aims.at(-1)!.plain, TURN);
    expect(own(f).phase).toBe('tell');
    expect(Math.cos(own(f).aim)).toBeCloseTo(want.x);
    expect(Math.sin(own(f).aim)).toBeCloseTo(want.y);
    const h = f.state.hazards.find((x) => x.id === own(f).hazard)!;
    expect(h.phase).toBe('tell');
    if (RUSHES.includes(kind)) {
      expect(h.tellAt).toBe(f.state.clock.tick);
      expect(own(f).chain[0]!.aim).toBe(own(f).aim);
    } else if (h.shape.kind === 'sector') expect(h.shape.dir).toBe(own(f).aim);
    else throw new Error(`the ${kind}'s tell is a ${h.shape.kind}`);
  });

  it('a turned aim that cannot begin falls back to the plain aim, checked; the end of each inherited attack is said once, and no other end', () => {
    const f = giant(kind);
    const d = door(f);
    toSlot(f);
    inRange(f);
    // Turned straight away from the rider, at the wall behind the giant where it entered: a rush that way has
    // no run, and the card is laid with the plain aim, checked (the PICK of ruledAim). A standing fan has a
    // mark at every aim: it is given its plain aim here, and what follows is read of it as well.
    d.aim = (bearing) => (RUSHES.includes(kind) ? { x: -bearing.x, y: -bearing.y } : bearing);
    if (RUSHES.includes(kind)) {
      // The giant stands at the wall as it entered, the rider inward of it: the far side has no run.
      const ring = f.state.boss!.ring!;
      const body = bossBody(f);
      const out = Math.atan2(body.pos.y - ring.y, body.pos.x - ring.x);
      body.pos = at(ring, out, ring.r - body.radius);
      body.prev = { ...body.pos };
      inRange(f);
    }
    tick(f);
    expect(own(f).phase).toBe('tell');
    const plain = d.aims.at(-1)!.plain;
    expect(Math.cos(own(f).aim)).toBeCloseTo(plain.x);
    expect(Math.sin(own(f).aim)).toBeCloseTo(plain.y);
    // To the end of its strike: the rider stands where he stood.
    const h = f.state.hazards.find((x) => x.id === own(f).hazard)!;
    const shape = h.shape;
    until(f, () => own(f).phase === 'recovery', 'the recovery');
    expect(d.ends).toHaveLength(1);
    const e = d.ends[0]!;
    expect(e.tick).toBe(f.state.clock.tick);
    expect(e.end.card).toBe(HEADING[kind]);
    expect(e.end.dir.x).toBeCloseTo(Math.cos(own(f).aim));
    expect(e.end.dir.y).toBeCloseTo(Math.sin(own(f).aim));
    if (RUSHES.includes(kind)) {
      // A rush: the stopped feet; not blocked in the open, where the lane is as long as its card.
      expect(e.end.at).toEqual({ ...bossBody(f).pos });
      const g = kitOf(f.data, f.state.meta.level.land).giant;
      expect(own(f).chain[0]!.travel).toBe(kind === 'Charger' ? g.ram.longL : g.cutin.longL);
      expect(e.end.blocked).toBe(false);
    } else if (shape.kind === 'sector') {
      // A standing cone: its tip.
      expect(e.end.at.x).toBeCloseTo(shape.x + Math.cos(shape.dir) * shape.rOuter);
      expect(e.end.at.y).toBeCloseTo(shape.y + Math.sin(shape.dir) * shape.rOuter);
      expect(e.end.blocked).toBe(false);
    } else throw new Error(`the ${kind}'s tell is a ${shape.kind}`);
    // The loop goes on to the added attack and its end: none of it is said.
    // The loop goes on through its added attack to the opening: an end is said for each inherited strike
    // that was completed, one for one, and none for the added attack.
    d.aim = (bearing) => bearing;
    let strikes = 1;
    let was = own(f).phase;
    until(f, () => {
      const o = own(f);
      if (!inCard(f)) inRange(f);
      if (o.phase === 'recovery' && was === 'strike' && o.attack === ATTACK[kind]) strikes += 1;
      was = o.phase;
      return o.phase === 'opening';
    }, 'the opening');
    expect(own(f).attack).not.toBe(ATTACK[kind]);
    expect(strikes).toBe(ADDED_PLACE);
    expect(d.ends).toHaveLength(strikes);
    for (const x of d.ends) expect(x.end.card).toBe(HEADING[kind]);
  });

  it('the carry is asked first on every tick the body is between its cards, once, and on no tick of a card', () => {
    const f = giant(kind);
    const d = door(f);
    toSlot(f);
    let between = 0;
    let cards = 0;
    let loops = 0;
    const seen = new Set<string>();
    until(f, () => {
      if (!inCard(f)) inRange(f);
      // The phase the tick finds the body in.
      const found = own(f).phase;
      const card = inCard(f);
      const said = words(f, d);
      seen.add(found);
      expect(said.filter((w) => w === 'carry')).toHaveLength(card ? 0 : 1);
      if (card) cards += 1;
      else {
        expect(said[0]).toBe('carry');
        between += 1;
      }
      if (own(f).phase === 'opening' && found !== 'opening') loops += 1;
      return loops === LOOPS;
    }, 'the loops');
    expect(between).toBeGreaterThan(0);
    expect(cards).toBeGreaterThan(0);
    // The walk up, the recovery, the rest and the opening were all among them.
    for (const phase of ['approach', 'recovery', 'rest', 'opening']) expect([...seen]).toContain(phase);
  });

  it('on \'step\' the body is turned to the mark the rule laid for it on that same tick', () => {
    const f = giant(kind);
    const d = door(f);
    toSlot(f);
    inRange(f);
    // A place off the way to the rider by the test's own turn, the body's own breadth away.
    const body = bossBody(f);
    const way = Math.atan2(f.state.rider.pos.y - body.pos.y, f.state.rider.pos.x - body.pos.x) + TURN;
    d.copy = at(body.pos, way, body.radius + body.radius);
    // Three marks that are not the rule's copy for this body, the other way from it and earlier in the list:
    // another body's, a spent one of this body's, and a hazard of the boss's own with this body's number.
    const away = at(body.pos, way + Math.PI, body.radius + body.radius);
    const mark = { attack: RULE, class: 'Graze', shape: { kind: 'circle', x: away.x, y: away.y, r: body.radius }, liveAt: Number.MAX_SAFE_INTEGER, endAt: Number.MAX_SAFE_INTEGER, once: false, raw: 0, effect: 'none', tellAt: f.state.clock.tick, own: {} } as const;
    addHazard(f.state, { ...mark, ownerId: NOBODY, owner: 'enemies', phase: 'tell' });
    addHazard(f.state, { ...mark, ownerId: body.id, owner: 'enemies', phase: 'spent' });
    addHazard(f.state, { ...mark, ownerId: body.id, owner: 'boss', phase: 'tell' });
    // The body walked on the tick before.
    expect(gap(body.vel, { x: 0, y: 0 })).toBeGreaterThan(0);
    d.start = 'step';
    expect(words(f, d)).toEqual(['carry', 'start']);
    // It stands, and it is turned.
    expect(bossBody(f).vel).toEqual({ x: 0, y: 0 });
    expect(Math.cos(own(f).face - way)).toBeCloseTo(1);
    expect(bossBody(f).act!.dir.x).toBeCloseTo(Math.cos(way));
    expect(bossBody(f).act!.dir.y).toBeCloseTo(Math.sin(way));
  });

  it('a step that a Rise again cuts is carried to its end before the rest runs: the body is the rule\'s until its first false, in whatever place of the loop', () => {
    const f = giant(kind);
    const d = door(f);
    toSlot(f);
    inRange(f);
    d.start = 'step';
    tick(f);
    d.start = 'none';
    d.carry = CARRIED;
    expect(words(f, d)).toEqual(['carry']);
    // The knight falls and rises again: the loop begins anew from its rest (ENEMIES-bosses.md l.196).
    boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    expect(own(f).phase).toBe('rest');
    const left = own(f).until - f.state.clock.tick;
    const carried = d.carry;
    expect(carried).toBeGreaterThan(0);
    for (let i = 1; i <= carried; i++) {
      const before = { ...bossBody(f).pos };
      expect(words(f, d)).toEqual(['carry']);
      // The rule's stride and nothing of the boss's own walk.
      expect(bossBody(f).pos.x).toBeCloseTo(before.x + STRIDE);
      expect(bossBody(f).pos.y).toBe(before.y);
      expect(own(f).phase).toBe('rest');
      expect(own(f).until - f.state.clock.tick).toBe(left);
    }
    // The first false: the rest's own tick, and its clock runs. No card follows the step: the loop began anew.
    expect(words(f, d)).toEqual(['carry']);
    expect(own(f).phase).toBe('rest');
    expect(own(f).until - f.state.clock.tick).toBe(left - 1);
    expect(told(f)).toHaveLength(0);
  });

  it.each([IN_RANGE, ...NEARER, BEYOND].map((share) => [share] as const))('with a door that answers as if no rule stood, the fight is the fight with no door, tick for tick (the rider kept at %f of the far end)', (share) => {
    const a = giant(kind);
    const b = giant(kind);
    const d = door(b);
    const drive = (f: BossFixture): void => {
      if (!inCard(f)) keep(f, share * farEnd(f));
    };
    let loops = 0;
    let same = 0;
    // Long enough for the loops: a limit of the test, no number of the game.
    const limit = a.ctx.ticks(a.data.number('level_length_s'));
    while (loops < LOOPS) {
      if (same >= limit) throw new Error('never reached: the loops');
      drive(a);
      drive(b);
      tick(a);
      tick(b);
      expect(hashState(b.state)).toBe(hashState(a.state));
      same += 1;
      if (own(a).phase === 'opening' && own(a).until - a.state.clock.tick === 1) loops += 1;
    }
    // Not an empty likeness: the ticks of the loops were compared, and the door was asked: in the range the
    // start, the aim and the end (the card begins on its slot's first tick, before a carry is asked);
    // beyond it the carry and the start, on every tick of the walk up.
    expect(same).toBeGreaterThan(a.ctx.ticks(tellS(a)) * LOOPS);
    for (const word of share > 1 ? (['carry', 'start'] as const) : (['start', 'aim', 'ended'] as const)) expect(d.asked.filter((x) => x.word === word).length).toBeGreaterThan(0);
  });

  it('in the place of its added attack the inherited card asks its aim and no start, and its end is said', () => {
    // The Warcry Rally is played at any range (card G1): the giant made of the Swarmer is not sent to its Hook
    // there from these places.
    const swapped: number[] = [];
    for (const share of NEARER) {
      const f = giant(kind);
      const d = door(f);
      until(f, () => {
        if (!inCard(f)) keep(f, share * farEnd(f));
        return own(f).step === ADDED_PLACE && own(f).phase !== 'rest';
      }, 'the place of the added attack');
      if (own(f).attack !== ATTACK[kind]) continue;
      swapped.push(share);
      // The tick the place began: the carry first (the body stood between its cards), no start (the place is
      // no slot), and the aim where it is taken.
      const began = f.state.clock.tick;
      expect(own(f).phase).toBe('tell');
      expect(d.asked.filter((x) => x.tick === began).map((x) => x.word)).toEqual(['carry', 'aim']);
      expect(d.aims.at(-1)!.card).toBe(HEADING[kind]);
      const ends = d.ends.length;
      until(f, () => own(f).phase === 'recovery', 'the recovery');
      expect(d.ends).toHaveLength(ends + 1);
      expect(d.ends.at(-1)!.tick).toBe(f.state.clock.tick);
    }
    expect(swapped.length).toBe(kind === 'Swarmer' ? 0 : kind === 'Heavy' ? 1 : NEARER.length);
  });

  it.each([IN_RANGE, ...NEARER, BEYOND].map((share) => [share] as const))('through the place of its added attack the start is never asked (the rider kept at %f of the far end)', (share) => {
    // The place is no slot of the inherited card (addendum 010, rule 4): no step begins in it.
    const f = giant(kind);
    const d = door(f);
    const place = (): boolean => own(f).step === ADDED_PLACE && own(f).phase !== 'opening';
    until(f, () => {
      if (!inCard(f)) keep(f, share * farEnd(f));
      return place();
    }, 'the place of the added attack');
    const began = f.state.clock.tick;
    let ticks = 0;
    until(f, () => {
      if (!inCard(f)) keep(f, share * farEnd(f));
      ticks += 1;
      return !place();
    }, 'the end of the place');
    expect(ticks).toBeGreaterThan(1);
    const there = d.asked.filter((x) => x.tick >= began && x.tick < f.state.clock.tick).map((x) => x.word);
    expect(there.filter((w) => w === 'start')).toEqual([]);
  });
});

describe.each(RUSHES.map((kind) => [kind] as const))('R89: the rush of the giant made of the %s', (kind) => {
  it('a rush whose lane the ring\'s wall cut short of its card\'s length ends blocked, at the stopped feet', () => {
    const f = giant(kind);
    const d = door(f);
    toSlot(f);
    const g = kitOf(f.data, f.state.meta.level.land).giant;
    const long = kind === 'Charger' ? g.ram.longL : g.cutin.longL;
    // The giant half a lane from the wall, the rider between it and the wall.
    const ring = f.state.boss!.ring!;
    const body = bossBody(f);
    body.pos = { x: ring.x + ring.r - long / 2, y: ring.y };
    body.prev = { ...body.pos };
    rideTo(f, { x: body.pos.x + long / 4, y: ring.y });
    tick(f);
    expect(own(f).phase).toBe('tell');
    const travel = own(f).chain[0]!.travel;
    expect(travel).toBeLessThan(long);
    until(f, () => own(f).phase === 'recovery', 'the recovery');
    expect(d.ends).toHaveLength(1);
    expect(d.ends[0]!.end.blocked).toBe(true);
    expect(d.ends[0]!.end.at).toEqual({ ...bossBody(f).pos });
    expect(d.ends[0]!.end.at.x).toBeCloseTo(ring.x + ring.r - long / 2 + travel);
  });
});

/** The plain tell of the giant's inherited card, in seconds, by the kit's reading of the data. */
function tellS(f: BossFixture): number {
  const g = kitOf(f.data, f.state.meta.level.land).giant;
  const kind = own(f).giant;
  return kind === 'Pack Flanker' ? g.cutin.tellS : kind === 'Charger' ? g.ram.tellS : kind === 'Heavy' ? g.shove.tellS : g.hook.tellS;
}

describe('R89: who is never asked', () => {
  it('a Breaker asks nothing of the land\'s rule', () => {
    let where: { level: LevelId; fight: number } | null = null;
    for (const land of levels) {
      for (const lv of land.levels) {
        const fight = lv.fights.findIndex((x) => x.role === 'Breaker');
        if (fight >= 0 && where === null) where = { level: `LA${land.number}.${lv.level}` as LevelId, fight };
      }
    }
    const f = bossFixture({ level: where!.level });
    const d = door(f);
    enter(f, where!.fight);
    expect(own(f).kind).toBe('breaker');
    until(f, () => own(f).phase === 'opening', 'the first opening');
    expect(d.asked).toEqual([]);
  });
});
