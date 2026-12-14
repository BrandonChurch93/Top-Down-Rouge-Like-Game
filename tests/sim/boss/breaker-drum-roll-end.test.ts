// THE RUMBLE OF THE TITAN'S ROLLING DRUM ENDS WHERE THE DRUM BREAKS, AND NOT WHILE A DRUM ROLLS (row O296).
// By floor reader 2, on the roles' builder's lend of Dec 11, 2026, 9:34 PM MT. The file is floor reader 2's.
//
// THE ROW (the keeper's O296): the ends of the loops B314, B358, B368. No test of tests/sim/boss named
// B358's end (grep on main e6621f0f, Dec 11, 2026).
//
// THE PLAN'S LINES:
//   game-plan/sound/cues.tsv, the Gold-Seam Titan's drum_roll_rumble, a loop: "release or travel of Loose Drum".
//   game-plan/boss-cards/LA8-dawnreach-terrace.md l.57: the knight riding into the drum's side pushes it; it
//   rolls "until it hits a body or the ring of light".
//   src/sim/boss/breaker-la8.ts: the push says the loop's moment; the break says one of the drum's two ends.
//
// WHAT IS HELD, on the whole boss module, with no sound engine and no page. The loop is read as the data's
// lines give it: on from a moment that begins it, off from a moment that ends it.
//   1. THE DATA: the loop begins on a moment of the Titan's body and has ends that are moments of that body.
//   2. ONE DRUM, pushed away from the Titan: begun on the tick it starts to roll; no end while it rolls; one
//      end on the tick it breaks on the ring of light.
//   3. ONE DRUM, pushed at the Titan: the same, and it breaks on the Titan.
//   4. ONE DRUM LEFT TO LIE, never pushed: no begin and no end from the Smash to the tick it is gone.
// STAGES OF THE TEST: the Titan is set on its ring's middle for each Smash and held there while a drum
// rolls; the knight is set at a drum's side with his steering into it (the fixture's rideTo).
// NOT HELD HERE: two drums that roll at once (by a probe of floor reader 2 on e6621f0f, STATED, held by no
// test: an unpushed drum is gone before the next Smash leaves its drum, and a drum pushed away from the
// Titan breaks on the ring within a second, so the stage would be the test's own hand and not the loop);
// the sound's engine (src/sound: that a voice stops, or how many voices a cue has); the
// loop's other ends (the body gone, the run ended); the picture.
// No id of a cue and no number of the game is typed: the cue is found by the plan's words, its ends by the data.
import { describe, expect, it, vi } from 'vitest';
import { SOUND_KEY_JOIN, levels, soundCues, soundEndLines, soundTriggers } from '../../../src/data/index';
import { looseDrum, looseDrumOwn } from '../../../src/sim/boss/breaker-la8';
import type { Drum } from '../../../src/sim/boss/breaker-la8';
import type { LevelId, SimEvent, Vec } from '../../../src/sim/contract/index';
import { bossBody, bossFixture, enter, momentOf, own, planNumber, rideTo, tick, until, untilPhase } from './helpers';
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
const HALF = 1 / 2;
/** The two ways along an axis, and the bearing east of the Titan, in radians. */
const UP = 1;
const DOWN = -1;
const EAST = 0;

interface Found { f: BossFixture; moment: string; who: string; ends: Set<string> }

/** The plain Gold-Seam Titan in its ring, entered; with the loop's begin and its ends by the data. */
function titan(): Found {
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
      expect(body, 'an end by a moment is a moment of the same body').toBe(who);
      ends.add(end!);
    }
    return { f, moment, who, ends };
  }
  throw new Error(`land ${LAND} has no plain Breaker`);
}

const drums = (a: Found): Drum[] => looseDrumOwn(a.f.state.boss!).drums;
const middle = (a: Found): Vec => ({ x: a.f.state.boss!.ring!.x, y: a.f.state.boss!.ring!.y });
/** The Titan set on its ring's middle: a stage of the test. */
function hold(a: Found): void {
  const b = bossBody(a.f);
  b.pos = middle(a);
  b.prev = middle(a);
}

/** A Smash of the Titan on its ring's middle at a rider on a bearing from it, played to its recovery. Gives the drum it left. */
function smash(a: Found, bearing: number): Drum {
  const f = a.f;
  const had = drums(a).length;
  until(f, () => own(f).phase === 'rest' && own(f).attack === 'charge' && own(f).until - f.state.clock.tick <= ONE, 'the last tick of the rest before the Smash');
  hold(a);
  const reach = f.data.number('enemy_boss_hurt_radius_L') + planNumber('breaker.smash.offset_L');
  const at = middle(a);
  f.state.rider.steer = { x: NONE, y: NONE };
  rideTo(f, { x: at.x + Math.cos(bearing) * reach, y: at.y + Math.sin(bearing) * reach });
  tick(f);
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe('smash');
  untilPhase(f, 'recovery', 'smash');
  expect(drums(a), 'the Smash left its drum').toHaveLength(had + ONE);
  return drums(a)[had]!;
}

/** The knight set at the drum's side with his steering into it, for one tick: it rolls the given way along its axis. */
function push(a: Found, drum: Drum, way: number): SimEvent[] {
  const f = a.f;
  const off = f.data.number('titan.drum_across_L') * HALF + f.data.number('rider_body_radius_L');
  rideTo(f, drum.rollsX ? { x: drum.x - way * off, y: drum.y } : { x: drum.x, y: drum.y - way * off });
  f.state.rider.steer = drum.rollsX ? { x: way, y: NONE } : { x: NONE, y: way };
  const heard = f.ctx.events.length;
  tick(f);
  f.state.rider.steer = { x: NONE, y: NONE };
  expect(drum.way, 'the drum rolls from the tick of the push').toBe(way);
  return f.ctx.events.slice(heard);
}

const begins = (a: Found, said: readonly SimEvent[]) => said.filter((e) => e.type === 'bossBeat' && e.body === a.who && e.moment === a.moment);
const endsOf = (a: Found, said: readonly SimEvent[]) => said.filter((e) => e.type === 'bossBeat' && e.body === a.who && a.ends.has(e.moment));

/** One tick with the Titan held on its ring's middle; gives what was said on it. */
function step(a: Found): SimEvent[] {
  const heard = a.f.ctx.events.length;
  hold(a);
  tick(a.f);
  return a.f.ctx.events.slice(heard);
}

/** One drum pushed a way and followed to its break: the loop begun on the push, no end while it rolls, one end on the tick it is gone. */
function oneDrum(way: number, on: string): void {
  const a = titan();
  const drum = smash(a, EAST);
  expect(drum.rollsX).toBe(true);
  const said = push(a, drum, way);
  expect(begins(a, said), 'the loop begins on the tick of the push').toHaveLength(ONE);
  expect(endsOf(a, said)).toHaveLength(NONE);
  const limit = a.f.ctx.ticks(a.f.data.number('level_length_s'));
  const early: string[] = [];
  let closing: SimEvent[] = [];
  for (let i = 0; i < limit; i++) {
    const now = step(a);
    if (drums(a).includes(drum)) {
      if (endsOf(a, now).length > NONE) early.push(`tick ${a.f.state.clock.tick}: an end said while the drum rolls`);
      continue;
    }
    closing = endsOf(a, now);
    break;
  }
  expect(early, 'no end while the drum rolls').toEqual([]);
  expect(drums(a)).not.toContain(drum);
  expect(looseDrumOwn(a.f.state.boss!).brokeOn).toBe(on);
  expect(looseDrumOwn(a.f.state.boss!).brokeAt).toBe(a.f.state.clock.tick);
  expect(closing, 'one end is said on the tick the drum breaks').toHaveLength(ONE);
}

describe('the rumble of the Titan\'s rolling drum (cues.tsv, drum_roll_rumble: "release or travel of Loose Drum") ends where the drum breaks (row O296)', () => {
  it('1. the data: the loop begins on a moment of the Titan\'s body and has ends that are moments of the same body, none of them the moment that begins it', () => {
    const a = titan();
    expect(a.who).toBe(bossBody(a.f).body);
    expect(a.ends.size).toBeGreaterThan(NONE);
    expect(a.ends.has(a.moment)).toBe(false);
  });

  it('2. one drum pushed away from the Titan: begun on the push; no end while it rolls; one end on the tick it breaks on the ring of light', () => {
    oneDrum(UP, 'ring');
  });

  it('3. one drum pushed at the Titan: begun on the push; no end while it rolls; one end on the tick it breaks on the Titan', () => {
    oneDrum(DOWN, 'titan');
  });

  it('4. one drum left to lie, never pushed: no begin and no end is said from the Smash to the tick it is gone, and it is gone at the end of its time unbroken', () => {
    const a = titan();
    const drum = smash(a, EAST);
    const broke = looseDrumOwn(a.f.state.boss!).brokeAt;
    const life = a.f.ctx.ticks(a.f.data.number('titan.drum_life_s'));
    const said: SimEvent[] = [];
    for (let i = 0; i <= life && drums(a).includes(drum); i++) {
      said.push(...step(a));
      expect(drum.way, 'it is not pushed').toBe(NONE);
    }
    expect(drums(a), 'gone by the end of its time').not.toContain(drum);
    expect(a.f.state.clock.tick, 'gone on the tick its time ends').toBe(drum.until);
    expect(looseDrumOwn(a.f.state.boss!).brokeAt, 'it did not break').toBe(broke);
    expect(begins(a, said), 'no loop begun by a drum that never rolled').toHaveLength(NONE);
    expect(endsOf(a, said), 'no end said for a loop that never began').toHaveLength(NONE);
  });
});
