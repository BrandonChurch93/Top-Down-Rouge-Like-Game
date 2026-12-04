// The dry snap of the Bramble Cutoff (the Reliquary Hart, land 2): the sound of the husks that unwrap on the
// last beat of a linked R1's tell.
//   game-plan/boss-cards/LA2-blackwood-weald.md l.167: "husks unwrap on the last beat. The inside end shows a
//     pale arrow and a dry snap."
//   game-plan/sound/cues.tsv l.945 (B643): "tell of R1: Bramble Cutoff, last beat of the linked R1 tell: the
//     husks unwrap and the inside end shows its pale arrow".
//   game-plan/ENEMIES-animation.md l.47: "The last key ... is reached at 0.8 T and held to T" (the setting
//     `tell_last_key_share`).
// The lead's order of Dec 3, 2026, 7:56 PM MT: on a legal link alone, the Hart says the moment on the tick
// the tell's last key is reached, that share of the tell's ticks, rounded up; an R1 without a legal link
// says nothing of it.
//
// THE TEST'S OWN CONDITIONS: a moment is sent where the data pairs it with the body (beats.ts, sayMoment).
// This test does not wait for the data's view to pair the cue with the Hart, nor hope that it does not: it
// lays that one line itself where the data has none, under the body the data's own lines of the cue name,
// and leaves a line the data holds as it is. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { TAU } from '../../../src/core/math';
import { kitCardNumber } from '../../../src/data/index';
import type { SimEvent, Vec } from '../../../src/sim/contract/index';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { brambleCutoff, cutoffOwn } from '../../../src/sim/boss/runner-la2';
import { NEAR, at, events, rideTo, roleFixture, standing, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/** The cue of the plan's sound list (game-plan/sound/cues.tsv l.945). */
const SNAP = vi.hoisted(() => 'B643');

vi.mock('../../../src/data/index', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/data/index')>();
  const lines = real.soundTriggers.cues[SNAP as keyof typeof real.soundTriggers.cues] as readonly { key: string; trigger: string }[];
  // The body the data's own lines of the cue name: the Hart (the test holds it against the fixture's body).
  const body = lines[0]!.key.split(real.SOUND_KEY_JOIN)[0]!;
  const key = body + real.SOUND_KEY_JOIN + SNAP;
  if (lines.some((l) => l.trigger === 'bossBeat' && l.key === key)) return real;
  return {
    ...real,
    soundTriggers: { ...real.soundTriggers, cues: { ...real.soundTriggers.cues, [SNAP]: [...lines, { key, trigger: 'bossBeat' }] } },
  };
});

type F = RoleFixture<RunnerKit>;
const QUARTER = TAU / 4;
const LAND = brambleCutoff().land;
const own = (f: F) => runnerOwn(f.fight);
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const far = (a: Vec, b: Vec) => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));
const snaps = (f: F) => events(f, 'bossBeat').filter((e) => (e as Extract<SimEvent, { type: 'bossBeat' }>).moment === SNAP);

/** The Hart in its own land, with its signature; every way-out check answered yes, so an R1 without a link is told too. */
function hart(): F {
  const f: F = roleFixture((frame) => runner(frame, [brambleCutoff()]), 'Runner', false, LAND);
  f.answer = () => true;
  return f;
}

/** Play the loop, the rider far off while it rests, until the Hart flees at the place of its Caltrop Spill in the loop asked. */
function toCaltropPlace(f: F, loop: number): void {
  const ring = f.fight.ring!;
  const within = kitCardNumber('R1', 'When', 'within_L');
  const trail: Vec[] = [];
  const lag = Math.max(1, Math.round((within / 2 / (n(f, 'speed_run') * n(f, 'knight_ride_speed_L_s'))) * f.data.stepHz));
  until(f, () => {
    const o = own(f);
    if (o.loop === loop && o.step === 0 && o.phase === 'run') return true;
    if (o.phase === 'rest' || o.phase === 'start') {
      const out = far(f.body.pos, ring) > 0 ? { x: (f.body.pos.x - ring.x) / far(f.body.pos, ring), y: (f.body.pos.y - ring.y) / far(f.body.pos, ring) } : { x: 1, y: 0 };
      rideTo(f, { x: ring.x - (out.x * ring.r) / 2, y: ring.y - (out.y * ring.r) / 2 });
    } else {
      // The rider chases: he rides where the Hart rode a few ticks ago, nearer than every card's range.
      trail.push({ ...f.body.pos });
      if (trail.length > lag) rideTo(f, trail[trail.length - 1 - lag]!);
    }
    return false;
  }, `the place of the Caltrop Spill in loop ${loop}`);
}

/**
 * The Hart on its chase line, half the ring's radius out, heading along the wall; the rider behind it. With
 * `inside` he stands off the row on the side of the ring's middle, clear of every disc: a legal link (LA2
 * l.168 "he is already on the Hart's side of the wall"). Without, he stands on the row itself, on a disc: no
 * link (l.168 "no disc lies under the knight").
 */
function stage(f: F, inside: boolean): void {
  const ring = f.fight.ring!;
  const p = at(ring, 0, ring.r / 2);
  f.body.pos = { ...p };
  f.body.prev = { ...p };
  own(f).head = QUARTER;
  const within = kitCardNumber('R1', 'When', 'within_L');
  if (!inside) {
    rideTo(f, at(p, QUARTER + TAU / 2, within / 2));
    return;
  }
  // Behind its middle by a hair, and off the row toward the ring's middle by more than a disc, his body and
  // the card's clear of his body's edge.
  const aside = f.kit.caltrop.radiusL + n(f, 'rider_body_radius_L') + n(f, 'hart.bramble.clear_L') + NEAR;
  const behind = at(p, QUARTER + TAU / 2, NEAR);
  const rider = at(behind, TAU / 2, aside);
  expect(far(rider, p), 'the rider is within the range of R1').toBeLessThan(within);
  rideTo(f, rider);
}

/** Ride R1's tell from the tick it is told to the tick it ends; gives the tick of the tell each snap was said on, counted from its first. */
function rideTell(f: F): { total: number; saidAt: number[] } {
  tick(f);
  const o = own(f);
  expect(o.phase).toBe('tell');
  expect(o.attack).toBe('caltrop');
  const from = o.from;
  const total = o.until - o.from;
  // A linked tell ends on the tick the wall goes live (runner-la2.ts, CutoffOwn.from).
  if (o.solids.length > 0) expect(cutoffOwn(f.fight).from).toBe(o.until);
  const saidAt: number[] = [];
  // The tick the tell is laid on says nothing of its last key.
  expect(snaps(f)).toHaveLength(0);
  let had = 0;
  while (own(f).phase === 'tell' && f.state.clock.tick < from + total) {
    tick(f);
    const now = snaps(f).length;
    for (let k = had; k < now; k++) saidAt.push(f.state.clock.tick - from);
    had = now;
  }
  return { total, saidAt };
}

describe('Bramble Cutoff, Sees (LA2 l.167): the dry snap on the last beat of a linked R1\'s tell (cues.tsv l.945, B643)', () => {
  for (const loop of [0, 1]) {
    const which = loop === 0 ? 'the first loop\'s longer tell' : 'a later loop\'s plain tell';
    it(`a legal link, ${which}: the Hart says the moment once, on the tick the tell's last key is reached, under its own body`, () => {
      const f = hart();
      toCaltropPlace(f, loop);
      stage(f, true);
      const before = snaps(f).length;
      expect(before).toBe(0);
      const told = rideTell(f);
      // The link is made: the rings are neutral and solid, no hazard is laid, and the wall goes live as the tell ends.
      expect(own(f).solids.length).toBeGreaterThan(0);
      expect(standing(f)).toHaveLength(0);
      // The tell is the kit's own, with the first loop's extension in the first loop alone (l.167).
      const extra = loop === 0 ? n(f, 'boss_first_loop_extra_tell_s') : 0;
      expect(told.total).toBe(f.ctx.ticks(f.kit.caltrop.tellS + extra));
      // "reached at 0.8 T" (ENEMIES-animation.md l.47): that share of the CARD'S OWN tell's ticks, rounded
      // up, in a first loop too: "A boss's first-loop extra 0.2 s is added to the hold on the last key, with
      // no extra key" (ENEMIES-animation.md l.51; the card, boss-cards/LA2-blackwood-weald.md l.6, "add no
      // painted key"; the manager's BUILD-41B 1 (b), Dec 4, 2026, 1:08 AM MT). The picture reaches its last
      // key there (src/world/bodies/big/big.ts, attackPose) and holds it through the extra.
      const share = n(f, 'tell_last_key_share');
      const card = f.ctx.ticks(f.kit.caltrop.tellS);
      const reached = Math.ceil(share * card);
      expect(reached).toBeGreaterThan(0);
      expect(reached).toBeLessThan(card);
      expect(told.total - card).toBe(f.ctx.ticks(f.kit.caltrop.tellS + extra) - card);
      expect(told.saidAt).toEqual([reached]);
      const said = snaps(f)[0] as Extract<SimEvent, { type: 'bossBeat' }>;
      expect(said.id).toBe(f.body.id);
      expect(said.body).toBe(f.body.body);
      // Nothing more of it after the tell: the wall's life says no snap.
      until(f, () => own(f).solids.length === 0, 'the wall\'s end');
      expect(snaps(f)).toHaveLength(1);
    });
  }

  it('an R1 without a legal link is told with its danger rings and says nothing of the snap', () => {
    const f = hart();
    toCaltropPlace(f, 0);
    stage(f, false);
    const told = rideTell(f);
    // No link: the rings are the card's own marks, and no wall is kept.
    expect(own(f).solids).toHaveLength(0);
    expect(own(f).patches.length + standing(f).length).toBeGreaterThan(0);
    expect(told.total).toBeGreaterThan(0);
    expect(told.saidAt).toEqual([]);
    expect(snaps(f)).toHaveLength(0);
  });

  it('a linked tell cut by a Rise again a tick before its last key says nothing of it', () => {
    const f = hart();
    toCaltropPlace(f, 0);
    stage(f, true);
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).solids.length).toBeGreaterThan(0);
    const total = own(f).until - own(f).from;
    // The last key of a first loop's tell is the card's own (ENEMIES-animation.md l.51).
    const reached = Math.ceil(n(f, 'tell_last_key_share') * f.ctx.ticks(f.kit.caltrop.tellS));
    // The knight rises again a tick before the last key: the tell is cut and the body rests.
    while (f.state.clock.tick < own(f).from + reached - 1) tick(f);
    expect(snaps(f)).toHaveLength(0);
    f.role.rest(f.state, f.ctx, f.fight, f.body, n(f, 'revive_boss_rest_s'));
    expect(own(f).phase).not.toBe('tell');
    for (let k = 0; k < total; k++) tick(f);
    expect(snaps(f)).toHaveLength(0);
  });
});
