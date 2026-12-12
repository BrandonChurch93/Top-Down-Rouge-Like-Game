// TWO DRUMS OF THE GOLD-SEAM TITAN CAN ROLL AT ONCE, AND THE RUMBLE MUST LAST AS LONG AS A DRUM ROLLS (row O3287).
// By the roles' builder (J2), Dec 12, 2026. The row: the floor reader's question of Dec 11, 2026, 9:54 PM MT
// (tests/sim/boss/breaker-drum-roll-end.test.ts, "NOT HELD HERE: two drums that roll at once"): can two drums
// of the Breaker of land 8 roll at once, so that the first break ends the loop while the other rolls?
//
// THE PLAN'S LINES:
//   game-plan/boss-cards/LA8-dawnreach-terrace.md l.56: a drum "lies for `titan.drum_life_s`"; l.57: pushed,
//   it rolls "until it hits a body or the ring of light"; "Each drum rolls once".
//   game-plan/ENEMIES-bosses.md l.196 (LR34), the Rise again: "The boss returns to its rest pose for 2.0 s
//   (`revive_boss_rest_s` = 2.0) and then starts its loop again from the first attack."
//   game-plan/sound/cues.tsv, the Titan's drum_roll_rumble, a loop: "release or travel of Loose Drum"; its
//   ends by the data (src/data: soundEndLines) are the moments of the drum's two breaks.
//   src/sound/loops.ts: a loop has one voice; asked again while it sounds it starts no second; an end stops it.
//
// THE READING (src/sim/boss/breaker-la8.ts, src/sim/boss/index.ts): in a loop that is not cut short the next
// Smash ends later than a drum lies, so no two drums LIE at once; but a drum pushed late in its time still
// rolls when the next Smash leaves its drum, and after a Rise again the loop starts anew from its first
// attack, so the next Smash comes sooner by the rest of the loop that was cut. Then two drums roll at once.
//
// WHAT IS HELD, on the whole boss module, with no sound engine and no page:
//   1. THE READING'S PROOF: in the loop as it plays, with a knight who dies under the Titan's last attack and
//      rises, there is a tick on which two drums roll.
//   2. THE RUMBLE: read as the data's lines give it (on from a moment that begins the loop, off from a moment
//      that ends it, in the order the moments are said), the loop is on at the end of every tick on which a
//      drum rolls.
//
// STAGES OF THE TEST, and what is NOT a stage:
//   - Before the first Smash the Titan and the knight are set on their places (the Titan walks at the knight,
//     so a knight leads it there). From that tick the Titan is moved by the loop alone.
//   - From that tick the knight moves by his legs alone: toward a place of the test, no farther in a tick
//     than a knight rides (`knight_ride_speed_L_s`). On every tick it is held that he stands in the ring of
//     light, in no drum that lies, not in the Titan's body, and in no live mark of the Titan, but for the
//     one tick of his death.
//   - His death and his rise are the test's hand: on the first tick a live mark of the Titan holds him, the
//     door the rider's module calls at a Rise again is called (src/sim/rider/index.ts: boss.rest with
//     `revive_boss_rest_s`). The fixture's knight is a stub with no health.
//   - A push is the knight's steering into the drum's side from where he stands, as the signature reads it.
// NOT HELD HERE: the sound's engine itself (src/sound: tests/sound); the picture; the loop that is not cut
// short (by the reading the window is there too, and narrow).
// No id of a cue and no number of the game is typed: the cue is found by the plan's words, its ends by the data.
import { describe, expect, it, vi } from 'vitest';
import { SOUND_KEY_JOIN, levels, soundCues, soundEndLines, soundTriggers } from '../../../src/data/index';
import { drumShape, looseDrum, looseDrumOwn } from '../../../src/sim/boss/breaker-la8';
import type { Drum } from '../../../src/sim/boss/breaker-la8';
import { RIDER_PASSING, solidGap } from '../../../src/sim/contract/index';
import type { LevelId, Vec } from '../../../src/sim/contract/index';
import { bossBody, bossFixture, enter, inside, momentOf, own, planNumber, rideTo, tick, until } from './helpers';
import type { BossFixture } from './helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * boss builder's term (4) of Dec 11, 2026, 9:23 PM MT: a test of the real loop sets 240,000 ms). No number
 * of the game.
 */
const REAL_LOOP_MS = 240_000;
vi.setConfig({ testTimeout: REAL_LOOP_MS });

/** The plan's words of the loop (src/data/sound.json: the cue's name, then when it plays). */
const RUMBLE = /drum_roll_rumble: release or travel of Loose Drum/;
const LAND = looseDrum().land;
/** Counts and shares of the test, no numbers of the game. */
const NONE = 0;
const ONE = 1;
const TWO = 2;
const HALF = 1 / 2;
/** How far west of the ring's middle the Titan is set for the first Smash, as a share of the ring's radius. */
const WEST_SHARE = 1 / 6;
/** The bearing of the knight's ray from the Titan's place of the first Smash: a twelfth of a turn north of east (y grows down the screen). */
const RAY = -Math.PI / 6;
/** How much farther than body to body the knight stands from the Titan where he waits for its last attack: a share of that distance. */
const HUG_SHARE = 1 / 8;
/** How far from a drum's side, beyond touching, the knight stands before he pushes: a share of his body's radius, less than a tick of his ride. */
const SIDE_SHARE = 1 / 16;
/** The share of a drum's time left on the tick the knight pushes the first drum. */
const LATE_SHARE = 1 / 10;
/** How far a body's edge may sink into another by the arithmetic alone, in L: no number of the game. */
const HAIR = 1 / 1_000_000;

interface Scene {
  f: BossFixture;
  /** The moment that begins the loop, the body it is keyed to and the moments that end it. */
  moment: string;
  who: string;
  ends: Set<string>;
  /** The events read so far, and whether the loop is on by them. */
  read: number;
  on: boolean;
  /** True on the stretch in which the knight waits for his death. */
  dying: boolean;
  /** The Titan's phase and attack as last noted. */
  phase: string;
  /** The ticks on which two drums rolled; the ticks that ended with a drum rolling and the loop off; where the knight stood as no knight can. */
  both: number[];
  silent: number[];
  faults: string[];
  /** What happened, a line a thing: for the reader of a red. */
  log: string[];
}

/** The plain Gold-Seam Titan in its ring, entered; with the loop's begin and its ends by the data. */
function titan(): Scene {
  for (const lv of levels.find((l) => l.number === LAND)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && x.strongerForm !== true);
    if (fight < NONE) continue;
    const level: LevelId = `LA${LAND}.${lv.level}`;
    const f = bossFixture({ level });
    const who = enter(f, fight).body;
    const moment = momentOf(f, RUMBLE);
    const begun = `${who}${SOUND_KEY_JOIN}${moment}`;
    const cues = Object.entries(soundTriggers.cues).filter(([cue, lines]) => {
      const row = (soundCues as Record<string, Record<string, string | number | null>>)[cue];
      return row !== undefined && RUMBLE.test(`${row['name']}: ${row['plays_when']}`) && lines.some((l) => l.trigger === 'bossBeat' && l.key === begun);
    });
    expect(cues, 'one cue of the plan is worded so and begun by this moment').toHaveLength(ONE);
    const ends = new Set<string>();
    for (const l of soundEndLines(cues[NONE]![NONE])) {
      if (l.trigger !== 'bossBeat') continue;
      const [body, end] = l.key.split(SOUND_KEY_JOIN);
      if (body === who) ends.add(end!);
    }
    expect(ends.size, 'the loop has ends that are moments of the Titan').toBeGreaterThan(NONE);
    return { f, moment, who, ends, read: NONE, on: false, dying: false, phase: '', both: [], silent: [], faults: [], log: [] };
  }
  throw new Error(`land ${LAND} has no plain Breaker`);
}

const drums = (a: Scene): Drum[] => looseDrumOwn(a.f.state.boss!).drums;
const rolling = (a: Scene): Drum[] => drums(a).filter((d) => d.way !== NONE);
const knight = (a: Scene): Vec => a.f.state.rider.pos;
const body = (a: Scene): number => a.f.data.number('rider_body_radius_L');
const away = (p: Vec, q: Vec): number => Math.hypot(p.x - q.x, p.y - q.y);
const along = (from: Vec, bearing: number, far: number): Vec => ({ x: from.x + Math.cos(bearing) * far, y: from.y + Math.sin(bearing) * far });
const seconds = (a: Scene, since: number): string => ((a.f.state.clock.tick - since) / a.f.ctx.data.stepHz).toFixed(TWO);

/** True where a live mark of the Titan holds the knight's middle. */
function held(a: Scene): boolean {
  return a.f.state.hazards.some((h) => h.owner === 'boss' && h.phase === 'live' && inside(h.shape, knight(a)));
}

/** The knight's one tick of riding toward a place: no farther than a knight rides in a tick. He stands where no place is given. */
function ride(a: Scene, to: Vec | null): void {
  const rider = a.f.state.rider;
  const far = to === null ? NONE : away(to, rider.pos);
  if (to === null || far === NONE) {
    rider.steer = { x: NONE, y: NONE };
    rideTo(a.f, rider.pos);
    return;
  }
  const stride = Math.min(far, a.f.data.number('knight_ride_speed_L_s') / a.f.ctx.data.stepHz);
  const way = { x: (to.x - rider.pos.x) / far, y: (to.y - rider.pos.y) / far };
  rideTo(a.f, far <= stride ? to : { x: rider.pos.x + way.x * stride, y: rider.pos.y + way.y * stride });
  rider.steer = way;
}

/** What one tick left: the loop by the moments said on it, the drums that roll, and where the knight stands. */
function note(a: Scene): void {
  const f = a.f;
  const now = f.state.clock.tick;
  for (; a.read < f.ctx.events.length; a.read++) {
    const e = f.ctx.events[a.read]!;
    if (e.type !== 'bossBeat' || e.body !== a.who) continue;
    if (e.moment === a.moment) a.on = true;
    else if (a.ends.has(e.moment)) a.on = false;
  }
  const rolls = rolling(a).length;
  if (rolls >= TWO) a.both.push(now);
  if (rolls > NONE && !a.on) a.silent.push(now);
  const ring = f.state.boss!.ring!;
  const at = knight(a);
  const phase = `${own(f).phase} of ${own(f).attack}`;
  if (phase !== a.phase) {
    a.phase = phase;
    const t = bossBody(f).pos;
    const marks = f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent').map((h) => `${h.attack} ${h.phase} ${h.shape.kind}`).join(', ');
    a.log.push(`  tick ${now}: ${phase}; the Titan at (${(t.x - ring.x).toFixed(TWO)}, ${(t.y - ring.y).toFixed(TWO)}), the knight at (${(at.x - ring.x).toFixed(TWO)}, ${(at.y - ring.y).toFixed(TWO)}), ${away(at, t).toFixed(TWO)} L apart; marks: ${marks}`);
  }
  if (away(at, ring) + body(a) > ring.r + HAIR) a.faults.push(`tick ${now}: the knight stands outside the ring of light`);
  if (!a.dying && held(a)) a.faults.push(`tick ${now}: a live mark of the Titan holds the knight`);
  const titanAt = bossBody(f);
  if (away(at, titanAt.pos) < titanAt.radius + body(a) - HAIR) a.faults.push(`tick ${now}: the knight stands in the Titan's body`);
  for (const d of drums(a)) {
    if (d.solid === undefined) continue;
    const passes = (f.state.field.barriers ?? []).find((b) => b.id === d.solid)?.passing?.includes(RIDER_PASSING) === true;
    if (!passes && solidGap(drumShape(f.ctx, d), at.x, at.y, body(a)) < -HAIR) a.faults.push(`tick ${now}: the knight stands in a drum that lies`);
  }
}

/** The knight rides toward the place given on each tick (he stands for none) until a thing holds; throws if it never does. */
function play(a: Scene, to: () => Vec | null, holds: () => boolean, what: string): void {
  const limit = a.f.ctx.ticks(a.f.data.number('level_length_s'));
  for (let i = 0; i < limit; i++) {
    if (holds()) return;
    ride(a, to());
    tick(a.f);
    note(a);
  }
  throw new Error(`never reached: ${what}\n${a.log.join('\n')}`);
}

/** The knight rides a way of several places, one after the other, and stands on the last. */
function wayOf(a: Scene, places: readonly Vec[]): () => Vec {
  let next = NONE;
  return () => {
    while (next < places.length - ONE && away(knight(a), places[next]!) === NONE) next += ONE;
    return places[next]!;
  };
}

/** The knight's place at a drum's side, on the side given along its roll axis (1 or -1), a hair off touching it. */
function sideOf(a: Scene, drum: { x: number; y: number; rollsX: boolean }, side: number): Vec {
  const off = (a.f.data.number('titan.drum_across_L') * HALF + body(a) * (ONE + SIDE_SHARE)) * side;
  return drum.rollsX ? { x: drum.x + off, y: drum.y } : { x: drum.x, y: drum.y + off };
}

/** The knight, standing at a drum's side, steers into it for one tick. */
function push(a: Scene, drum: Drum, side: number): void {
  const rider = a.f.state.rider;
  rideTo(a.f, rider.pos);
  rider.steer = drum.rollsX ? { x: -side, y: NONE } : { x: NONE, y: -side };
  tick(a.f);
  note(a);
  rider.steer = { x: NONE, y: NONE };
}

/** The scene, played once: from the first Smash to the tick no drum is left. A step that fails says what happened before it. */
function scene(): Scene {
  const a = titan();
  try {
    return played(a);
  } catch (e) {
    const broke = looseDrumOwn(a.f.state.boss!);
    throw new Error(`${e instanceof Error ? e.message : String(e)}\n${a.log.join('\n')}\nat tick ${a.f.state.clock.tick}: the Titan in its ${own(a.f).phase} of ${own(a.f).attack}; the last drum broke on '${broke.brokeOn}' at tick ${broke.brokeAt}; ${a.faults.length} faults: ${a.faults.slice(NONE, TWO + TWO).join('; ')}`);
  }
}

function played(a: Scene): Scene {
  const f = a.f;
  const ring = f.state.boss!.ring!;
  const reach = f.data.number('enemy_boss_hurt_radius_L') + planNumber('breaker.smash.offset_L');
  // THE STAGE: the Titan west of the ring's middle, the knight east of it in the Smash's reach, on the last tick of the rest before the Smash.
  until(f, () => own(f).phase === 'rest' && own(f).attack === 'charge' && own(f).until - f.state.clock.tick <= ONE, 'the last tick of the rest before the Smash');
  const first: Vec = { x: ring.x - ring.r * WEST_SHARE, y: ring.y };
  const b = bossBody(f);
  b.pos = { ...first };
  b.prev = { ...first };
  f.state.rider.steer = { x: NONE, y: NONE };
  rideTo(f, { x: first.x + reach, y: first.y });
  rideTo(f, knight(a));
  tick(f);
  note(a);
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe('smash');
  const t0 = f.state.clock.tick;
  // 1. Out of the Landing ring while it is told, up the ray, to the nearest place of the ray clear of the ring by his body twice over.
  const told = f.state.hazards.find((h) => h.id === own(f).hazard)!.shape;
  if (told.kind !== 'circle') throw new Error('the Smash is told as no circle');
  let out = reach;
  while (away(along(first, RAY, out), told) < told.r + body(a) * TWO) out += body(a) * HALF;
  play(a, () => along(first, RAY, out), () => drums(a).length === ONE, 'the first Smash leaves its drum');
  const one = drums(a)[NONE]!;
  const smashed = f.state.clock.tick;
  a.log.push(`the first drum lies at ${seconds(a, t0)} s after the Smash's tell began, at (${(one.x - ring.x).toFixed(TWO)}, ${(one.y - ring.y).toFixed(TWO)}) from the ring's middle, rollsX ${one.rollsX}`);
  // 2. Back down the ray to the Titan's side; where its last attack is told as a band, onto the band's way,
  // his middle a body's radius beyond its inner edge on his bearing from the Titan; there until a live mark
  // of the Titan holds him: his death.
  const hug = (bossBody(f).radius + body(a)) * (ONE + HUG_SHARE);
  const dies = (): Vec => {
    const band = f.state.hazards.find((h) => h.owner === 'boss' && h.phase !== 'spent' && h.shape.kind === 'sector')?.shape;
    return band?.kind === 'sector' ? along(bossBody(f).pos, RAY, band.rInner + body(a)) : along(first, RAY, hug);
  };
  a.dying = true;
  play(a, dies, () => held(a), 'a live mark of the Titan holds the knight');
  a.dying = false;
  a.log.push(`the knight dies ${seconds(a, smashed)} s after the first drum lay, under the Titan's ${own(f).attack}`);
  // THE STAGE: the Rise again, by the door the rider's module calls.
  f.ctx.modules.boss.rest?.(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
  expect(own(f).phase).toBe('rest');
  expect(held(a), 'the Rise again spends every live mark of the Titan').toBe(false);
  // 3. He stands where he rose until the loop's first attack is told, then rides round the drum to its east side, clear of the lane.
  play(a, () => null, () => own(f).phase === 'tell', 'the loop begins again');
  expect(own(f).attack).toBe('charge');
  a.log.push(`the Charge is told ${seconds(a, smashed)} s after the first drum lay`);
  const east = sideOf(a, one, ONE);
  const clear = f.data.number('titan.drum_long_L') * HALF + body(a) * TWO;
  const round = wayOf(a, [{ x: one.x, y: one.y - clear }, { x: east.x, y: one.y - clear }, east]);
  const late = Math.floor(f.ctx.ticks(f.data.number('titan.drum_life_s')) * LATE_SHARE);
  play(a, round, () => one.until - f.state.clock.tick <= late, 'the first drum is late in its time');
  expect(drums(a), 'the first drum still lies').toContain(one);
  expect(one.way, 'the first drum was not pushed on the way').toBe(NONE);
  expect(away(knight(a), east), 'the knight stands at the first drum\'s east side').toBe(NONE);
  // 4. He pushes it west, late in its time, and stands until the Titan tells its next attack.
  push(a, one, ONE);
  expect(one.way, 'the first drum rolls west from the tick of the push').toBe(-ONE);
  a.log.push(`the first drum is pushed ${seconds(a, smashed)} s after it lay, the Titan in its ${own(f).phase}`);
  play(a, () => null, () => own(f).phase === 'tell', 'the Titan tells its next attack');
  a.log.push(`the Titan tells its ${own(f).attack} ${seconds(a, smashed)} s after the first drum lay, ${away(knight(a), bossBody(f).pos).toFixed(TWO)} L from the knight`);
  expect(own(f).attack, 'the knight stands in the Smash\'s reach').toBe('smash');
  // 5. Out of the second Landing ring to where the second drum will lie, on its far side from the Titan.
  const armed = looseDrumOwn(f.state.boss!);
  expect(armed.armed).toBe(true);
  const lie = along(armed, armed.line, armed.r);
  const rollsX = Math.abs(Math.cos(armed.line)) >= Math.abs(Math.sin(armed.line));
  const far = (d: { x: number; y: number; rollsX: boolean }): number => Math.sign(d.rollsX ? d.x - bossBody(f).pos.x : d.y - bossBody(f).pos.y);
  const wait = sideOf(a, { x: lie.x, y: lie.y, rollsX }, far({ x: lie.x, y: lie.y, rollsX }));
  play(a, () => wait, () => drums(a).some((d) => d !== one), 'the second Smash leaves its drum');
  const two = drums(a).find((d) => d !== one)!;
  a.log.push(`the second drum lies ${seconds(a, smashed)} s after the first lay; the first ${drums(a).includes(one) ? 'still rolls' : 'is gone'}`);
  // 6. He pushes it at the Titan from where he stands, or from its side if it came to lie elsewhere.
  const side = far(two);
  play(a, () => sideOf(a, two, side), () => away(knight(a), sideOf(a, two, side)) === NONE, 'the knight stands at the second drum\'s side');
  const tries = f.ctx.ticks(f.data.number('revive_boss_rest_s'));
  for (let i = 0; i < tries && two.way === NONE && drums(a).includes(two); i++) push(a, two, side);
  expect(two.way, 'the second drum rolls at the Titan').toBe(-side);
  a.log.push(`the second drum is pushed ${seconds(a, smashed)} s after the first lay; the first ${drums(a).includes(one) ? 'still rolls' : 'is gone'}`);
  // 7. He stands until no drum is left.
  play(a, () => null, () => drums(a).length === NONE, 'no drum is left');
  a.log.push(`no drum is left ${seconds(a, smashed)} s after the first lay; the last broke on the ${looseDrumOwn(f.state.boss!).brokeOn}`);
  return a;
}

describe('two drums of the Gold-Seam Titan roll at once, and the rumble (cues.tsv, drum_roll_rumble: "release or travel of Loose Drum") lasts as long as a drum rolls (row O3287)', () => {
  it('1. the reading: after a Rise again the next Smash leaves its drum while the drum before it, pushed late in its time, still rolls: two drums roll on one tick, with a knight who moves by his legs alone', () => {
    const a = scene();
    expect(a.faults, a.log.join('\n')).toEqual([]);
    expect(a.both.length, a.log.join('\n')).toBeGreaterThan(NONE);
  });

  it('2. the rumble: read by the data\'s lines of its begin and its ends, the loop is on at the end of every tick on which a drum rolls', () => {
    const a = scene();
    expect(a.faults, a.log.join('\n')).toEqual([]);
    expect(a.both.length, a.log.join('\n')).toBeGreaterThan(NONE);
    expect(a.silent, `${a.log.join('\n')}\nthe ticks that ended with a drum rolling and the loop off`).toEqual([]);
  });
});
