// ROW O3538: THE BEATS OF SHATTER SHARDS AND SAND RIDGES (the lords' builder's two land rules,
// src/sim/enemies/shards.ts and src/sim/enemies/ridges.ts).
//
// THE PLAN: game-plan/SOUND.md l.1613, cue A058, "Sand Ridges: a ridge starts (0.70 s warning)"; l.1614, cue
// A059, "Sand Ridges: the ridge crumbles after 2.00 s"; l.1615, cue A060, "Shatter Shards: shard lines start
// (0.75 s warning)"; l.481, cue E094, "Shatter Shards: three shards fly". game-plan/ENEMIES-behaviours.md
// l.562, of the ridge's tell, "soft dry rattle, distinct from the parent attack"; l.565, "At solid expiry
// collision drops immediately", "A rejected preview starts the same fade without showing a raised crest";
// l.573, of the shards' tell, "Sound: pause then a distinct brittle crackle"; l.575, "At release throw three
// 0.18 L disks", "Graze once for the group, not once per shard"; l.576, "the extra projectiles survive its
// death once released"; l.517, "Drop pending or live land effects on an arena boundary or stage end".
//
// THE KEYS: src/data/sound-triggers.json holds a line of the trigger attackBeat for each of the four cues, its
// key the body (or the word for any body), the attack's name and the beat. The event is the contract's
// (src/sim/contract/events.ts, attackBeat: "one beat of an attack, one event a hazard"; "`pos` at 'strike' is
// where the strike lands"; "`class` is the hit's class, or 'none' for a mark that hurts nothing"). The floor
// reader 4's sheet of Dec 12, 2026 names the four lines as sent by no one: shards.ts and ridges.ts send no
// event at all.
//
// MEASURED Dec 13, 2026, on the tree named in the commit that lays this file: red as laid (no beat is sent).
//
// The cue ids are names of the plan's list; every key is read from the data. Every number is read by its name
// from the data or from the bed; no number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import type { BossFight, Enemy, Hazard, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { SOUND_KEY_ANY, SOUND_KEY_JOIN, soundTriggerLines } from '../../../src/data/index';
import { sin } from '../../../src/core/math';
import { bodyId, hostOf } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { RIDGE, RIDGE_CARRIERS, RIDGE_RULE, ridgeMeasures, ridges } from '../../../src/sim/enemies/ridges';
import { RAY, SHARD_CARRIERS, SHARD_RULE, shardMeasures, shards } from '../../../src/sim/enemies/shards';
import { makeBed } from './driver';
import type { Bed } from './driver';
import { makeBed as makeRidgeBed } from './ridges-bed';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone: no rule of the game reads it. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** Counts and places of the test's own bed, no number of the game. */
const NONE = 0;
const ONCE = 1;
/** How many views away an idle carrier stands, and how many measures off the rider a cast is laid. */
const VIEWS_AWAY = 4;
const CLEAR_OF_RIDER = 3;
/** Ticks ridden past a thing's end, to see that nothing follows it. */
const AFTER = 5;

const SHARD_LAND = 'LA5';
const RIDGE_LAND = 'LA4';
const CUT = 'Cut-in, Pack Flanker';
const FUSE = 'Lit Fuse, Sapper';
const [STALKER, , WISP] = SHARD_CARRIERS as [string, string, string];
const RIGHT: Vec = { x: 1, y: 0 };
const sm = shardMeasures();
const rm = ridgeMeasures();

/** A beat as the bed holds it: with the tick it was sent on. */
type Beat = Extract<SimEvent, { type: 'attackBeat' }>;

/** The beats of one rule in the order sent: `take` reads what was sent since the last reading. */
function follow(bed: Bed, rule: string): { heard: Beat[]; take(): void; step(): void; to(tick: number): void } {
  let read = bed.events.length;
  const heard: Beat[] = [];
  const take = (): void => {
    bed.events.push(...bed.ctx.takeEvents());
    for (; read < bed.events.length; read++) {
      const e = bed.events[read]!;
      if (e.type === 'attackBeat' && e.attack === rule) heard.push(e);
    }
  };
  const step = (): void => {
    bed.step();
    take();
  };
  return {
    heard, take, step,
    to(tick) {
      if (bed.state.clock.tick > tick) throw new Error(`the bed is past tick ${tick}`);
      while (bed.state.clock.tick < tick) step();
    },
  };
}

/** The keys the data holds for a cue under the trigger attackBeat. */
const keysOf = (cue: string): string[] => soundTriggerLines(cue).filter((l) => l.trigger === 'attackBeat').map((l) => l.key);
/** A beat's key by its own body, and by the word for any body. */
const keyOf = (b: Beat): string => [b.body, b.attack, b.beat].join(SOUND_KEY_JOIN);
const anyKeyOf = (b: Beat): string => [SOUND_KEY_ANY, b.attack, b.beat].join(SOUND_KEY_JOIN);

const far = (state: State): Vec => ({ x: state.rider.pos.x - state.view.w * VIEWS_AWAY, y: state.rider.pos.y });
const mid = (h: Hazard): Vec => {
  if (h.shape.kind !== 'capsule') throw new Error(`a ${h.shape.kind}, not a capsule`);
  return { x: (h.shape.x0 + h.shape.x1) / 2, y: (h.shape.y0 + h.shape.y1) / 2 };
};

describe('row O3538, Shatter Shards: the tell of a cast (cue A060) and the one strike of its three (cue E094)', () => {
  const raysIn = (state: State): Hazard[] => state.hazards.filter((h) => h.own['hand'] === RAY);
  /** A place in the view, clear of the rider: the cast to the right of it. */
  const spot = (bed: Bed): Vec => ({ x: bed.state.rider.pos.x + sm.reach, y: bed.state.rider.pos.y - (sm.reach * sin(sm.side) + sm.radius) * CLEAR_OF_RIDER });
  const idle = (bed: Bed, name: string): Enemy => bed.put(bodyId(bed.data, SHARD_LAND, name), 'regular', far(bed.state));
  /** The rule's own call, as the module makes it when a carrier's attack ended: the rays it laid for that body. */
  function end(bed: Bed, e: Enemy, at: Vec): Hazard[] {
    const before = new Set(bed.state.hazards.map((h) => h.id));
    shards.ended!(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, { at, dir: RIGHT, card: CUT, blocked: false });
    return raysIn(bed.state).filter((h) => !before.has(h.id));
  }

  for (const name of SHARD_CARRIERS) {
    it(`${name}: one tell on the tick of the cast, for the three as one, with the tick of the release; one strike on that tick, keyed by its body; no other beat`, () => {
      const bed = makeBed();
      bed.step();
      const e = idle(bed, name);
      const ear = follow(bed, SHARD_RULE);
      const at = spot(bed);
      const rays = end(bed, e, at);
      ear.take();
      const cast = bed.state.clock.tick;
      expect(rays.length, 'the ground: a cast of more rays than one').toBeGreaterThan(ONCE);
      const first = rays[0]!;
      const tell: Beat = { type: 'attackBeat', tick: cast, id: e.id, hazard: first.group!, body: e.body, attack: SHARD_RULE, class: first.class, beat: 'tell', pos: at, liveAt: first.liveAt };
      expect(ear.heard).toEqual([tell]);
      expect(keysOf('A060')).toContain(anyKeyOf(tell));
      // Through the tell: nothing more.
      ear.to(first.liveAt - ONCE);
      expect(ear.heard).toHaveLength(ONCE);
      // The release: one strike for the group, where the three are thrown from.
      ear.step();
      const strike: Beat = { type: 'attackBeat', tick: first.liveAt, id: e.id, hazard: first.group!, body: e.body, attack: SHARD_RULE, class: first.class, beat: 'strike', pos: at };
      expect(ear.heard.slice(ONCE)).toEqual([strike]);
      expect(keysOf('E094')).toContain(keyOf(strike));
      // Through the flight and past it: nothing more.
      ear.to(Math.max(...rays.map((h) => h.endAt)) + AFTER);
      expect(raysIn(bed.state)).toHaveLength(NONE);
      expect(ear.heard).toHaveLength(ONCE + ONCE);
    });
  }

  it('the Shatter Wisp by its own fuse: it is gone when the three are laid, and the tell and the strike carry its body all the same', () => {
    const bed = makeBed();
    const body = bodyId(bed.data, SHARD_LAND, WISP);
    const ear = follow(bed, SHARD_RULE);
    const e = bed.put(body, 'regular', { x: bed.state.rider.pos.x + num(FUSE, 'range_L') / (ONCE + ONCE), y: bed.state.rider.pos.y });
    while (raysIn(bed.state).length === NONE) ear.step();
    const rays = raysIn(bed.state);
    const first = rays[0]!;
    expect(e.gone, 'the ground: the Wisp is gone from its own blast').toBe(true);
    expect(ear.heard.map((b) => [b.tick, b.beat, b.id, b.body, b.hazard, b.liveAt])).toEqual([[bed.state.clock.tick, 'tell', e.id, body, first.group, first.liveAt]]);
    ear.to(Math.max(...rays.map((h) => h.endAt)) + AFTER);
    expect(ear.heard.slice(ONCE).map((b) => [b.tick, b.beat, b.id, b.body, b.hazard])).toEqual([[first.liveAt, 'strike', e.id, body, first.group]]);
    expect(keysOf('E094')).toContain(keyOf(ear.heard[ONCE]!));
  });

  it('a carrier that leaves inside the tell loses its three (the lead\'s ruling of Dec 10, 2026): the tell was sent, no strike is', () => {
    const bed = makeBed();
    bed.step();
    const e = idle(bed, STALKER);
    const ear = follow(bed, SHARD_RULE);
    const rays = end(bed, e, spot(bed));
    ear.take();
    ear.step();
    bed.ctx.modules.enemies.kill(bed.state, bed.ctx, e.id, null);
    ear.take();
    ear.to(Math.max(...rays.map((h) => h.endAt)) + AFTER);
    expect(ear.heard.map((b) => b.beat)).toEqual(['tell']);
  });

  it('holding: a cast that lays nothing (its point outside the view) sends no beat', () => {
    const bed = makeBed();
    bed.step();
    const e = idle(bed, STALKER);
    const ear = follow(bed, SHARD_RULE);
    expect(end(bed, e, far(bed.state))).toHaveLength(NONE);
    ear.take();
    ear.to(bed.state.clock.tick + AFTER);
    expect(ear.heard).toHaveLength(NONE);
  });
});

describe('row O3538, Sand Ridges: the tell of a ridge (cue A058) and its crumble (cue A059)', () => {
  const ridgesIn = (state: State): Hazard[] => state.hazards.filter((h) => h.own['hand'] === RIDGE);
  /** A place in the view, clear of the rider: the ridge across x. */
  const spot = (bed: Bed): Vec => ({ x: bed.state.rider.pos.x + rm.across * (ONCE + ONCE), y: bed.state.rider.pos.y });
  const idle = (bed: Bed, name: string): Enemy => bed.put(bodyId(bed.data, RIDGE_LAND, name), 'regular', far(bed.state));
  /** The rule's own call, as the module makes it when a carrier's attack ended: the ridge it laid, or none. */
  function end(bed: Bed, e: Enemy, at: Vec): Hazard | undefined {
    const before = new Set(bed.state.hazards.map((h) => h.id));
    ridges.ended!(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, { at, dir: RIGHT, card: CUT, blocked: false });
    return ridgesIn(bed.state).find((h) => !before.has(h.id));
  }
  /** A fight written by hand: what the rule reads of it is its stage and the tick its warning ends. */
  const warningTo = (tick: number): BossFight => ({ fight: NONE, last: false, card: 'A fight of the test', enemyId: -ONCE, stage: 'warning', warningUntil: tick, ring: null, open: false, openUntil: NONE, own: {} });
  /** A bed with one ridge laid on its second tick by a carrier far away, and the ear that heard its tell. */
  function laid(name = RIDGE_CARRIERS[NONE]!): { bed: Bed; e: Enemy; h: Hazard; ear: ReturnType<typeof follow>; tell: Beat } {
    const bed = makeRidgeBed();
    bed.step();
    const e = idle(bed, name);
    const ear = follow(bed, RIDGE_RULE);
    const h = end(bed, e, spot(bed))!;
    expect(h, 'the ground: a ridge is laid').toBeDefined();
    ear.take();
    const tell: Beat = { type: 'attackBeat', tick: h.tellAt!, id: e.id, hazard: h.id, body: e.body, attack: RIDGE_RULE, class: 'none', beat: 'tell', pos: mid(h), liveAt: h.liveAt };
    expect([bed.state.clock.tick, ear.heard], name).toEqual([h.tellAt, [tell]]);
    return { bed, e, h, ear, tell };
  }
  /** The ridge's recovery on a tick, from its tell. */
  const recoveryOf = (tell: Beat, tick: number): Beat => ({ type: 'attackBeat', tick, id: tell.id, hazard: tell.hazard, body: tell.body, attack: tell.attack, class: 'none', beat: 'recovery', pos: tell.pos });

  for (const name of RIDGE_CARRIERS) {
    it(`${name}: one tell on the tick the ridge is laid, with the tick it would stand from; one recovery on the tick its solid ends; no other beat`, () => {
      const { bed, h, ear, tell } = laid(name);
      expect(keysOf('A058')).toContain(anyKeyOf(tell));
      // Through the tell and the solid's time: nothing more; the crest stands.
      ear.to(h.endAt - ONCE);
      expect((bed.state.field.barriers ?? []).length, 'the ground: the crest stands').toBe(ONCE);
      expect(ear.heard).toHaveLength(ONCE);
      ear.step();
      const recovery = recoveryOf(tell, h.endAt);
      expect(ear.heard.slice(ONCE)).toEqual([recovery]);
      expect(keysOf('A059')).toContain(anyKeyOf(recovery));
      ear.to(h.endAt + AFTER);
      expect(ridgesIn(bed.state)).toHaveLength(NONE);
      expect(ear.heard).toHaveLength(ONCE + ONCE);
    });
  }

  it('the carrier gone while its ridge stands: the recovery carries its body and its number all the same', () => {
    const { bed, e, h, ear, tell } = laid();
    ear.to(h.liveAt + ONCE);
    bed.ctx.modules.enemies.remove(bed.state, bed.ctx, e.id, 'silent');
    expect(e.gone).toBe(true);
    ear.to(h.endAt + AFTER);
    expect(ear.heard.slice(ONCE)).toEqual([recoveryOf(tell, h.endAt)]);
  });

  it('a rejected preview (l.565, "starts the same fade without showing a raised crest"): the rider on the bracket at the tell\'s end, one recovery on that tick, no crest and no beat after it', () => {
    const { bed, h, ear, tell } = laid();
    ear.to(h.liveAt - ONCE);
    bed.state.rider.pos = mid(h);
    ear.step();
    expect((bed.state.field.barriers ?? []).length, 'the ground: no crest').toBe(NONE);
    expect(ear.heard.slice(ONCE)).toEqual([recoveryOf(tell, h.liveAt)]);
    ear.to(h.endAt + AFTER);
    expect(ear.heard).toHaveLength(ONCE + ONCE);
  });

  for (const [what, lastOf] of [['pending', (h: Hazard) => h.liveAt - ONCE - ONCE], ['live', (h: Hazard) => h.liveAt + ONCE + ONCE]] as const) {
    it(`a ${what} ridge dropped on an arena's boundary (l.517, "Drop"): gone on that tick with no recovery, then or later`, () => {
      const { bed, h, ear } = laid();
      const last = lastOf(h);
      expect(last, 'the ground: the boundary is ahead').toBeGreaterThan(bed.state.clock.tick);
      expect(last, 'the ground: the boundary falls before the ridge\'s own end').toBeLessThan(h.endAt - ONCE);
      bed.state.boss = warningTo(last);
      ear.to(last);
      expect([ridgesIn(bed.state).length, h.phase], 'the ground: dropped on that tick').toEqual([NONE, 'spent']);
      ear.to(h.endAt + AFTER);
      expect(ear.heard.map((b) => b.beat)).toEqual(['tell']);
    });
  }

  it('holding: an end that lays no ridge (a body that carries none) sends no beat', () => {
    const bed = makeRidgeBed();
    bed.step();
    const e = bed.put(bodyId(bed.data, SHARD_LAND, STALKER), 'regular', far(bed.state));
    const ear = follow(bed, RIDGE_RULE);
    expect(end(bed, e, spot(bed))).toBeUndefined();
    ear.take();
    ear.to(bed.state.clock.tick + AFTER);
    expect(ear.heard).toHaveLength(NONE);
  });
});
