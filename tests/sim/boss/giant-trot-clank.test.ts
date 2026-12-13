// THE IRON FETLOCK CUFFS OF THE GIANT GLACIAL RAM CLANK ON ITS STEPS (the cue B247 of
// game-plan/sound/cues.tsv, a should: "Giant Glacial Ram (LA5): iron fetlock clank", "every step of the trot
// (a step sound); softer in rest pose 2", "An iron band on a fetlock clanks"; boss-cards/LA5-frostpeak-pass.md
// l.201: a "mountain trot that makes the iron fetlock cuffs clank ... on every step", l.204, rest pose 2:
// "iron cuffs clinking softly", l.210, the card's "Sounds needed"; the row of tests/sound/owed.json; the
// keeper's word of Dec 12, 2026, 7:34 PM MT).
//
// WHO SAYS IT: nobody did; the data pairs the cue as a `bossBeat` of this body, and a bossBeat of a middle
// boss has one sender, the boss (beats.ts).
//
// WHAT A STEP IS, by the giants' painter's word of Dec 12, 2026, 7:31 PM MT: the trot is the body's clip
// `move`, a loop of three keys evenly spread, a key as long as a pose of the walk of the regular the giant
// grows from; the hooves strike on the first step the first key shows and on the first the third shows:
// "two strikes a loop, a third of a loop and two thirds apart". The walk shows where the body moves outside
// the entry, the tell, the strike, the recovery and the opening. Rest pose 2 shows from the half of a rest
// on; his pick: one clank on the first step it shows. The picture's own clock is not in the state (it
// stands apart by the body's number), so the sim picks the stride from its own clock: said so to him.
//
// HELD, with no number of the game typed (the pose rate is read off the plan's own cell, the gait off the kit):
// - while the giant walks up, the moment is said on ticks it moved alone, two to a loop of three poses, a
//   pose and two poses apart by turns;
// - nothing is said in the entry, and nothing from a tell's first tick to the rest after it;
// - in a rest in which the body stands, the moment is NOT said (row O3464, the lead's br227 (1) of Dec 13,
//   2026, 1:59 PM MT: the clink of the rest is said once, at its half, under a key of its own, and that once
//   is held by tests/sim/boss/giant-rest-clink-own-key.test.ts, its second case);
// - a giant the data does not pair the cue with says none.
import { describe, expect, it, vi } from 'vitest';
import { SOUND_KEY_JOIN, levels, regularMovePoseRatePerS, soundTriggers } from '../../../src/data/index';
import type { MoveGait } from '../../../src/data/index';
import { giantOf, kitOf } from '../../../src/sim/boss/kit';
import type { GiantOf } from '../../../src/sim/boss/kit';
import type { DataId, LevelId, SimEvent } from '../../../src/sim/contract/index';
import { at, bossBody, bossFixture, enter, own, rideTo, tick, until } from './helpers';
import type { BossFixture } from './helpers';

/** This file's own limit for a test of the boss's fixture, in milliseconds. No number of the game. */
const FIXTURE_TEST_MS = 240_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The cue, by its id of the plan's sound list. */
const CUE = 'B247';
/** The data's line of the cue: the body and the moment. */
const LINE = (soundTriggers.cues as Record<string, readonly { key: string; trigger: string }[]>)[CUE]![0]!;
const [BODY, MOMENT] = LINE.key.split(SOUND_KEY_JOIN) as [DataId, string];

/** The keys of the trot's loop and the ones the hooves strike on: the painter's word, no number of the game. */
const LOOP_KEYS = ['move-1', 'move-2', 'move-3'];
const STRIKE_KEYS = ['move-1', 'move-3'];
/** The share of a rest from which its second pose shows: the painter's word (two keys spread evenly). */
const REST_POSE_2_FROM = 1 / ['rest-1', 'rest-2'].length;
/** The loops of the trot a test walks the giant for, how many far ends of its card is out of every range, and a tick of slack for a time that is no whole count of ticks: the test's own. */
const LOOPS = 6;
const OUT_OF_RANGE = 3;
const SLACK = 1;

type Moment = Extract<SimEvent, { type: 'bossBeat' }>;

/** The fights of the data that are a giant's, in the data's order. */
const GIANT_FIGHTS: { level: LevelId; fight: number }[] = levels.flatMap((land) => land.levels.flatMap((lv) =>
  lv.fights.map((x, fight) => ({ level: `LA${land.number}.${lv.level}` as LevelId, fight, kind: giantOf(x) }))
    .filter((x) => x.kind !== null).map(({ level, fight }) => ({ level, fight }))));

/** A giant in its ring, on the first tick of its fight: the cue's own body, or the first that is another. */
function giant(theCues: boolean): BossFixture {
  for (const where of GIANT_FIGHTS) {
    const f = bossFixture({ level: where.level });
    enter(f, where.fight);
    if (own(f).kind === 'giant' && (bossBody(f).body === BODY) === theCues) return f;
  }
  throw new Error(theCues ? `no fight of the data is the body ${BODY}` : `every giant is the body ${BODY}`);
}

/** The ticks of a pose of the giant's trot: a second's steps over the poses a second of a walk at the gait of its regular (the plan's own cell). */
function poseTicks(f: BossFixture): number {
  const gait = kitOf(f.data, f.state.meta.level.land).giantGait[own(f).giant as GiantOf];
  return f.data.stepHz / regularMovePoseRatePerS((gait.charAt(0).toUpperCase() + gait.slice(1)) as MoveGait);
}

/** The far end of the inherited card's range, by the kit's reading of the data (land-rule-ask.test.ts, farEnd). */
function farEnd(f: BossFixture): number {
  const g = kitOf(f.data, f.state.meta.level.land).giant;
  const kind = own(f).giant as GiantOf;
  return kind === 'Pack Flanker' ? g.cutin.toL : kind === 'Charger' ? g.ram.toL : kind === 'Heavy' ? g.shove.rangeL : g.hook.rangeL;
}

/** The rider at a distance from the giant on the ring's middle side (land-rule-ask.test.ts, keep). */
function keep(f: BossFixture, away: number): void {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f).pos;
  const inward = Math.hypot(ring.x - b.x, ring.y - b.y) > 0 ? Math.atan2(ring.y - b.y, ring.x - b.x) : 0;
  rideTo(f, at(b, inward, away));
}

/** What a tick did: its number, the phase it ended in, whether the body moved in it and whether the moment was said in it. */
interface Did { tick: number; phase: string; moved: boolean; said: boolean; since: number; until: number }

/** One tick, read: the rider is put by `ride` first. */
function step(f: BossFixture, ride: () => void): Did {
  ride();
  const was = { ...bossBody(f).pos };
  const heard = f.ctx.events.length;
  tick(f);
  const b = bossBody(f);
  const said = f.ctx.events.slice(heard).filter((e): e is Moment => e.type === 'bossBeat' && e.moment === MOMENT);
  for (const e of said) expect(e).toEqual({ type: 'bossBeat', id: b.id, body: b.body, moment: MOMENT, tick: f.state.clock.tick });
  expect(said.length, `the moment is said twice on tick ${f.state.clock.tick}`).toBeLessThanOrEqual(1);
  return { tick: f.state.clock.tick, phase: own(f).phase, moved: b.pos.x !== was.x || b.pos.y !== was.y, said: said.length > 0, since: b.act?.since ?? 0, until: b.act?.until ?? 0 };
}

/**
 * Ask `ends` until it says yes, as the fixture's `until` but with NO tick of its own: `ends` takes each tick
 * itself, read (step), so that no tick goes by unread. Throws if it never ends (the fixture's own limit).
 */
function each(f: BossFixture, ends: () => boolean, what: string): void {
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit; i++) if (ends()) return;
  throw new Error(`never reached: ${what}`);
}

/** The giant walking up for LOOPS loops of its trot, the rider kept out of every range. */
function walkUp(f: BossFixture): Did[] {
  const far = (): void => keep(f, OUT_OF_RANGE * farEnd(f));
  until(f, () => {
    far();
    return own(f).phase === 'approach';
  }, 'the giant walks up');
  const out: Did[] = [];
  const ticks = Math.ceil(LOOPS * LOOP_KEYS.length * poseTicks(f));
  for (let i = 0; i < ticks; i++) out.push(step(f, far));
  return out;
}

describe(`the cue ${CUE}: the iron cuffs of the giant clank on the steps of its trot, and not in a rest it stands through (row O3464: the clink's once is giant-rest-clink-own-key.test.ts's)`, () => {
  it('the ground: the data pairs the cue as a moment of one body, and a fight of the data is that giant', () => {
    expect(LINE.trigger).toBe('bossBeat');
    expect(MOMENT).toBe(CUE);
    const f = giant(true);
    expect(own(f).kind).toBe('giant');
    expect(bossBody(f).body).toBe(BODY);
  });

  it('the walk up: said on ticks the body moved alone, two to a loop of three poses, a pose and two poses apart by turns', () => {
    const f = giant(true);
    const pose = poseTicks(f);
    const did = walkUp(f);
    expect(did.every((d) => d.phase === 'approach' && d.moved), 'the giant walked up on every tick of the played time').toBe(true);
    const at = did.filter((d) => d.said).map((d) => d.tick);
    // Two strikes a loop: over LOOPS loops, twice LOOPS of them, one more or less at the ends.
    const strikes = LOOPS * STRIKE_KEYS.length;
    expect(at.length).toBeGreaterThanOrEqual(strikes - 1);
    expect(at.length).toBeLessThanOrEqual(strikes + 1);
    const gaps = at.slice(1).map((t, i) => t - at[i]!);
    const short = pose * (LOOP_KEYS.length - LOOP_KEYS.indexOf(STRIKE_KEYS[1]!));
    const long = pose * LOOP_KEYS.indexOf(STRIKE_KEYS[1]!);
    gaps.forEach((g, i) => {
      const next = gaps[i + 1];
      if (next === undefined) return;
      // Two gaps that follow each other are a loop: the short one and the long one.
      expect(Math.abs(g + next - (short + long)), `the gaps ${g} and ${next} are a loop of ${short + long} ticks`).toBeLessThanOrEqual(SLACK);
      expect(Math.abs(Math.min(g, next) - short), `the shorter of ${g} and ${next} is ${short} ticks`).toBeLessThanOrEqual(SLACK);
    });
  });

  it('the entry says none; and from the first tick of a tell to the rest after it none is said', () => {
    const f = giant(true);
    const heard = (): number => f.ctx.events.filter((e) => e.type === 'bossBeat' && e.moment === MOMENT).length;
    // The body walks in: no step of the trot.
    each(f, () => {
      if (own(f).phase !== 'entry') return true;
      expect(step(f, () => keep(f, OUT_OF_RANGE * farEnd(f))).said, `said in the entry, tick ${f.state.clock.tick}`).toBe(false);
      return false;
    }, 'the entry ends');
    expect(heard()).toBe(0);
    // The rider in the card's range: the tell begins; from there to the rest, nothing.
    until(f, () => {
      keep(f, farEnd(f) / OUT_OF_RANGE);
      return own(f).phase === 'tell';
    }, 'a tell begins');
    const phases: string[] = [];
    each(f, () => {
      if (own(f).phase === 'rest') return true;
      if (!phases.includes(own(f).phase)) phases.push(own(f).phase);
      const d = step(f, () => undefined);
      if (d.phase !== 'rest') expect(d.said, `said in the ${d.phase}, tick ${d.tick}`).toBe(false);
      return false;
    }, 'the rest after the attack');
    expect(phases).toContain('tell');
    expect(phases).toContain('strike');
    expect(phases).toContain('recovery');
  });

  it('a rest in which the body stands: the moment is not said in it (row O3464: the clink has a key of its own, held by giant-rest-clink-own-key.test.ts)', () => {
    const f = giant(true);
    until(f, () => {
      keep(f, farEnd(f) / OUT_OF_RANGE);
      return own(f).phase === 'rest';
    }, 'a rest begins');
    // The rider on the body's own place: it has no room to walk, and stands.
    const on = (): void => rideTo(f, { ...bossBody(f).pos });
    const did: Did[] = [];
    each(f, () => {
      if (own(f).phase !== 'rest') return true;
      const d = step(f, on);
      if (d.phase === 'rest') did.push(d);
      return false;
    }, 'the rest ends');
    expect(did.length).toBeGreaterThan(0);
    expect(did.every((d) => !d.moved), 'the body stood through the rest').toBe(true);
    const share = (d: Did): number => (d.tick - d.since) / (d.until - d.since);
    const first = did.find((d) => share(d) >= REST_POSE_2_FROM);
    expect(first, 'the rest reaches its half').toBeDefined();
    expect(did.filter((d) => d.said).map((d) => d.tick)).toEqual([]);
  });

  it('a giant the data does not pair the cue with walks up and says no such moment', () => {
    const f = giant(false);
    expect(bossBody(f).body).not.toBe(BODY);
    const did = walkUp(f);
    expect(did.some((d) => d.moved)).toBe(true);
    expect(did.filter((d) => d.said)).toHaveLength(0);
  });
});
