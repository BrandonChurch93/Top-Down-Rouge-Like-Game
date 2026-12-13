// ROW O3464: THE CLINK OF THE GIANT GLACIAL RAM'S REST IS A MOMENT OF ITS OWN, TOLD FROM A STEP OF ITS TROT.
//
// THE PLAN: game-plan/sound/cues.tsv, B247, "Giant Glacial Ram (LA5): iron fetlock clank": "every step of the
// trot (a step sound); softer in rest pose 2"; boss-cards/LA5-frostpeak-pass.md l.201, the trot "makes the
// iron fetlock cuffs clank ... on every step", and l.204, rest pose 2: "iron cuffs clinking softly". Two
// things the cuffs do: a clank on a step, and a soft clink in the rest.
//
// WHAT STOOD (J 187, src/sim/boss/index.ts, sayTrot): both were said as ONE moment, the cue's own word, so
// an event of the clink was the same as an event of a step and nobody who hears the events alone could play
// the one softer than the other. The sound owner's ask (the core maths builder, Dec 13, 2026, 6:24 AM MT, the
// keeper's row O3464) and the lead's ruling (cm261 (5), Dec 13, 2026, 6:35 AM MT: "the key of its own for the
// rest clink stays as you took it ..., a failing test first ... No sound is made or called"): the clink is
// said under a key of its own.
//
// PICK (the plan names no word for the moment; the bosses' builder's, by that ruling): the key's word is
// `restClink`, a short name as the data keys `sprint`, `coins` and `gate` by (beats.ts, sayMoment: "a cue's id
// of the plan's sound list (or the short name the data keys the moment by)"). To undo: the one constant CLINK
// below, the sender's word and the data's line.
//
// HELD:
// - the ground: the data pairs the cue with this body twice, each a `bossBeat`: the step under the cue's own
//   word and the clink under CLINK (the data's line is its owner's to lay; the boss sends a moment only where
//   the data pairs it, beats.ts);
// - in a rest in which the body stands, the clink is said once, under CLINK, on the first tick at or past the
//   share of the rest from which rest pose 2 shows;
// - the step's moment is not said in that rest (a test of its own: each of the two is red by itself);
// - while the giant walks up, the step's moment is said and the clink's never.
// No number of the game is typed: the share of the rest is the painter's word of two keys evenly spread
// (tests/sim/boss/giant-trot-clank.test.ts, which holds the steps themselves).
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

/** The cue, by its id of the plan's sound list; a step of the trot is said under this word. */
const CUE = 'B247';
/** The word the clink of the rest is said under (the PICK of this file's head). */
const CLINK = 'restClink';
/** The data's lines of the cue. */
const LINES = (soundTriggers.cues as Record<string, readonly { key: string; trigger: string }[]>)[CUE] ?? [];
/** The body the data pairs the step with: the first part of the key of the line whose moment is the cue's own word. */
const BODY = (LINES.find((l) => l.key.split(SOUND_KEY_JOIN)[1] === CUE)?.key.split(SOUND_KEY_JOIN)[0] ?? '') as DataId;

/** The share of a rest from which its second pose shows: the painter's word (two keys spread evenly). */
const REST_POSE_2_FROM = 1 / ['rest-1', 'rest-2'].length;
/** The keys of the trot's loop (the painter's word), the loops the giant is walked up for and how many far ends of its card is out of every range: the test's own. */
const LOOP_KEYS = ['move-1', 'move-2', 'move-3'];
const LOOPS = 2;
const OUT_OF_RANGE = 3;

type Moment = Extract<SimEvent, { type: 'bossBeat' }>;

/** The fights of the data that are a giant's, in the data's order. */
const GIANT_FIGHTS: { level: LevelId; fight: number }[] = levels.flatMap((land) => land.levels.flatMap((lv) =>
  lv.fights.map((x, fight) => ({ level: `LA${land.number}.${lv.level}` as LevelId, fight, kind: giantOf(x) }))
    .filter((x) => x.kind !== null).map(({ level, fight }) => ({ level, fight }))));

/** The cue's own giant in its ring, on the first tick of its fight. */
function ram(): BossFixture {
  for (const where of GIANT_FIGHTS) {
    const f = bossFixture({ level: where.level });
    enter(f, where.fight);
    if (own(f).kind === 'giant' && bossBody(f).body === BODY) return f;
  }
  throw new Error(`no fight of the data is the body ${BODY}`);
}

/** The ticks of a pose of the giant's trot, off the plan's own cell (giant-trot-clank.test.ts, poseTicks). */
function poseTicks(f: BossFixture): number {
  const gait = kitOf(f.data, f.state.meta.level.land).giantGait[own(f).giant as GiantOf];
  return f.data.stepHz / regularMovePoseRatePerS((gait.charAt(0).toUpperCase() + gait.slice(1)) as MoveGait);
}

/** The far end of the inherited card's range, by the kit's reading of the data (giant-trot-clank.test.ts, farEnd). */
function farEnd(f: BossFixture): number {
  const g = kitOf(f.data, f.state.meta.level.land).giant;
  const kind = own(f).giant as GiantOf;
  return kind === 'Pack Flanker' ? g.cutin.toL : kind === 'Charger' ? g.ram.toL : kind === 'Heavy' ? g.shove.rangeL : g.hook.rangeL;
}

/** The rider at a distance from the giant on the ring's middle side (giant-trot-clank.test.ts, keep). */
function keep(f: BossFixture, away: number): void {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f).pos;
  const inward = Math.hypot(ring.x - b.x, ring.y - b.y) > 0 ? Math.atan2(ring.y - b.y, ring.x - b.x) : 0;
  rideTo(f, at(b, inward, away));
}

/** What a tick did: its number, the phase it ended in, whether the body moved in it, and the moments of the cuffs said in it. */
interface Did { tick: number; phase: string; moved: boolean; steps: Moment[]; clinks: Moment[]; since: number; until: number }

/** One tick, read: the rider is put by `ride` first. */
function step(f: BossFixture, ride: () => void): Did {
  ride();
  const was = { ...bossBody(f).pos };
  const heard = f.ctx.events.length;
  tick(f);
  const b = bossBody(f);
  const said = f.ctx.events.slice(heard).filter((e): e is Moment => e.type === 'bossBeat');
  return {
    tick: f.state.clock.tick, phase: own(f).phase, moved: b.pos.x !== was.x || b.pos.y !== was.y,
    steps: said.filter((e) => e.moment === CUE), clinks: said.filter((e) => e.moment === CLINK),
    since: b.act?.since ?? 0, until: b.act?.until ?? 0,
  };
}

/** Ask `ends` until it says yes, with no tick of its own (giant-trot-clank.test.ts, each). Throws if it never ends. */
function each(f: BossFixture, ends: () => boolean, what: string): void {
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit; i++) if (ends()) return;
  throw new Error(`never reached: ${what}`);
}

/** The cue's giant played through one rest with the rider on its own place, so that it stands: the ticks of that rest, read, and the first at or past the share from which rest pose 2 shows. */
function standingRest(): { f: BossFixture; did: Did[]; first: Did } {
  const f = ram();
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
  return { f, did, first: first! };
}

describe(`row O3464, the cue ${CUE}: the soft clink of the giant's rest is a moment of its own, \`${CLINK}\``, () => {
  it('the ground: the data pairs the cue with one body twice, the step under the cue\'s own word and the clink under its own', () => {
    expect(BODY, 'the body of the step\'s line').not.toBe('');
    expect(LINES.map((l) => l.trigger)).toEqual(['bossBeat', 'bossBeat']);
    expect(LINES.map((l) => l.key).sort()).toEqual([[BODY, CUE].join(SOUND_KEY_JOIN), [BODY, CLINK].join(SOUND_KEY_JOIN)].sort());
  });

  it('a rest in which the body stands: the clink is said once, under its own word, on the first tick at or past the half of the rest', () => {
    const { f, did, first } = standingRest();
    const b = bossBody(f);
    expect(did.flatMap((d) => d.clinks)).toEqual([{ type: 'bossBeat', id: b.id, body: b.body, moment: CLINK, tick: first.tick }]);
  });

  it('a rest in which the body stands: no step of the trot is said in it', () => {
    const { did } = standingRest();
    expect(did.flatMap((d) => d.steps), 'the step\'s moment in a rest the body stood through').toEqual([]);
  });

  it('the walk up: the steps are said under the cue\'s own word, and the clink\'s word is never said', () => {
    const f = ram();
    const far = (): void => keep(f, OUT_OF_RANGE * farEnd(f));
    until(f, () => {
      far();
      return own(f).phase === 'approach';
    }, 'the giant walks up');
    const did: Did[] = [];
    const ticks = Math.ceil(LOOPS * LOOP_KEYS.length * poseTicks(f));
    for (let i = 0; i < ticks; i++) did.push(step(f, far));
    expect(did.every((d) => d.phase === 'approach' && d.moved), 'the giant walked up on every tick of the played time').toBe(true);
    expect(did.flatMap((d) => d.steps).length, 'steps said on the walk up').toBeGreaterThan(0);
    expect(did.flatMap((d) => d.clinks), 'the clink\'s word on the walk up').toEqual([]);
  });
});
