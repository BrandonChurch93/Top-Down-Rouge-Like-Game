import { expect, it } from 'vitest';
import { regularMovePoseRatePerS } from '../../../src/data/index';
import { boss } from '../../../src/sim/boss/index';
import { snagOwn } from '../../../src/sim/boss/bombardier-la8';
import { censerPhase } from '../../../src/sim/boss/bombardier-la8-swing';
import { bossFixture, enter, momentOf, moments, rideRound, tick, ticks, until } from './helpers';
import { fightOf } from './role-helpers';

// Independent landmarks: start centred, reach a side after two Walk keys,
// then cross the full four-key stride to each opposite side (behaviours:624).
const stride = (hz: number) => ['near', 'rise', 'far', 'drop'].length * hz / regularMovePoseRatePerS('Walk');
const limit = 60_000;

function terrace(strong: boolean) {
  const { level, fight } = fightOf('Bombardier', strong, 8);
  const f = bossFixture({ level });
  const body = enter(f, fight);
  const cue = momentOf(f, /chainbearer_chain_rattle/);
  const heard = () => moments(f, cue).map(e => e.tick);
  const now = () => f.state.clock.tick;
  const first = Math.ceil(stride(f.ctx.data.stepHz) / 2);
  return { f, body, heard, now, first, level };
}

it('at a fractional key time the first tick past the extreme counts it, not the nearest tick', () => {
  const hz = 61; // Test clock only.
  const side = stride(hz) / 2;
  expect(censerPhase(Math.floor(side), hz).turns).toBe(0);
  expect(censerPhase(Math.ceil(side), hz).turns).toBe(1);
  expect(censerPhase(side, hz).sweeps).toBe(0.5);
  expect(censerPhase(side + stride(hz), hz).sweeps).toBe(1.5);
});

for (const strong of [false, true]) {
  it(`matches every reversal against the displayed rest clock, even through a walk in (strong=${strong})`, () => {
    const { f, body, heard, now, level } = terrace(strong);
    const step = stride(f.ctx.data.stepHz);
    const expected: number[] = [];
    let hauling = 0, returned = 0, extended = 0, covered = 0;
    const swing = () => {
      const fight = f.state.boss!;
      const sign = snagOwn(fight);
      return fight.pose === 'rest' && !fight.open && !sign.haul && !sign.owed;
    };
    // Read the frame's pose and the actor's since, not the helper under test.
    for (let left = f.ctx.ticks(180); left > 0; left--) {
      const wasFree = swing();
      const out = snagOwn(f.state.boss!).haul !== null;
      tick(f);
      const away = snagOwn(f.state.boss!).haul !== null;
      if (out && !away) returned++;
      if (f.state.boss!.pose !== 'rest') continue;
      const act = body.act!;
      if (now() >= act.until) extended++;
      if (away) hauling++;
      const age = now() - act.since;
      if (Math.floor((age - 1 - step / 2) / step) === Math.floor((age - step / 2) / step)) continue;
      if (wasFree && swing()) expected.push(now());
      else covered++;
    }
    console.log(JSON.stringify({ level, hauling, returned, extended, covered, expected }));
    expect(returned).toBeGreaterThan(0);
    expect(expected.length).toBeGreaterThan(1);
    expect(heard()).toEqual(expected);
  }, limit);
}

it('a Freeze just before a turn delays it; thawing into a moving rest says it once', () => {
  const { f, body, heard, now, first } = terrace(false);
  until(f, () => f.state.boss!.pose === 'rest', 'rest after the lob');
  ticks(f, first - 1);
  const hold = 3; // Challenge the boundary for several ticks.
  body.stunUntil = now() + hold + 1;
  ticks(f, hold);
  expect(heard()).toEqual([]);
  const ring = f.state.boss!.ring!;
  const { x, y } = body.pos;
  const walkAway = (f.data.number('bombardier.flee_within_L') + f.data.number('bombardier.keep_from_L')) / 2;
  rideRound(f, walkAway, Math.atan2(y - ring.y, x - ring.x));
  tick(f);
  expect([body.pos.x, body.pos.y]).not.toEqual([x, y]);
  const turned = now();
  tick(f);
  expect(heard()).toEqual([turned]);
}, limit);

it('a Rise again clears a haul and starts a new centred rest with repeated opposite turns', () => {
  const { f, heard, now } = terrace(true);
  until(f, () => snagOwn(f.state.boss!).haul !== null, 'the bowl leaves its chain out');
  const at = now(), before = heard().length;
  const seconds = f.data.number('revive_boss_rest_s');
  boss.rest!(f.state, f.ctx, seconds);
  const duration = f.ctx.ticks(seconds);
  const step = stride(f.ctx.data.stepHz);
  const turns: number[] = [];
  for (let age = step / 2; Math.ceil(age) < duration; age += step) turns.push(at + Math.ceil(age));
  ticks(f, duration);
  expect(snagOwn(f.state.boss!).haul).toBeNull();
  expect(turns.length).toBeGreaterThan(1);
  expect(heard().slice(before)).toEqual(turns);
}, limit);
