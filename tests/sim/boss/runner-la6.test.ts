// Molten Trail and Greed Turn, the signature of the Ashen Tithe-Rider (game-plan/boss-cards/LA6-ashen-citadel.md
// l.157 to l.161, its gold l.163): one describe a line of its card, Sees, Happens, Can do, Never. Every
// expected number is read from the data by its name, never from the role's kit or the signature's file.
//
// The role asks at every seam of the signature (`tick`, `patchLifeS`, `cooled`, `shies`), and the tests of
// "through the role" ride the role's own Molten Tithe Spill to its cooling. The field of these tests is a
// stand that only notes what is placed, so a test lays each placed coin on the field's list as the field
// does (`step`). Where a test needs a trail at a place and a tick of its own it asks `cooled` as the role
// does (`harden`): once a puddle, the coin laid at its middle and counted in the role's gold.
//
// Two numbers of l.159 had no name in the data until its DV16 (main 4d7e88cd). On a data set that names
// one, the test of its own value runs; on one that does not, the fixture stands another number of the data
// in for it (signs-b-helpers.ts), so the rule is proved and not the value.
import { describe, expect, it, vi } from 'vitest';
import { kitCardNumber } from '../../../src/data/index';
import { buildData } from '../../../src/sim/contract/index';
import type { Coin, Vec } from '../../../src/sim/contract/index';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { moltenTrail, moltenTrailOwn, MOLTEN_TRAIL_KEY } from '../../../src/sim/boss/runner-la6';
import { at, events, rideTo, standing } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { cueAsks, landFixture, saidAt, turns, unnamed, withStandIns } from './signs-b-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file stands on vitest's own 5,000). Its ground: these
// tests ride a fixture, a second or two the file on a quiet machine, and a whole run on two cores under load
// has made such files many times slower; no limit nobody named may redden it. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<RunnerKit>;

const LAND = 6;
const real = buildData();
/** The stand-ins (a stage of the test): all the coins of a health spill for the count, the stagger's time for the window. */
const DATA = withStandIns({
  'tithe_rider.greed_coins': real.number('tithe_rider.spill.coins'),
  'tithe_rider.greed_window_s': real.number('tithe_rider.greed_stagger_s'),
});
const S = moltenTrail().seams;

/** The Tithe-Rider: the Runner's role with the Citadel's signature. */
const titheRider = (strong = false, data = DATA): F => landFixture((frame) => runner(frame, [moltenTrail()]), LAND, 'Runner', strong, data);
/** The role with no signature handed in. */
const plain = (): F => landFixture(runner, LAND, 'Runner', false, DATA);
const own = (f: F) => runnerOwn(f.fight);
const trail = (f: F) => moltenTrailOwn(f.fight);
const n = (f: F, name: string) => f.data.number(name as Parameters<F['data']['number']>[0]);
const need = (f: F) => n(f, 'tithe_rider.greed_coins');
const fresh = (f: F) => f.ctx.ticks(n(f, 'tithe_rider.greed_window_s'));
/** Farther from the Runner than every card's range: no attack starts. */
let coinId = 0;
const beyond = (f: F) => Math.max(...(['R1', 'R2', 'R3', 'R4'] as const).map((c) => kitCardNumber(c, 'When', 'within_L'))) + n(f, 'rider_body_radius_L');

/** The rider keeps far from the Runner, toward the ring's middle from it: it flees and starts no attack. */
function keepAway(f: F): void {
  const ring = f.fight.ring!;
  rideTo(f, at(f.body.pos, Math.atan2(ring.y - f.body.pos.y, ring.x - f.body.pos.x), beyond(f)));
}

/** One world tick: the role's move (it asks the signature's `tick` first), then the field lays what was placed. */
function step(f: F, away = true): void {
  if (away) keepAway(f);
  f.state.clock.tick += 1;
  const placed = f.calls.placed.length;
  f.role.move(f.state, f.ctx, f.fight, f.body);
  for (const thing of f.calls.placed.slice(placed) as { kind: string; pos: Vec; gold: number; line: Coin['line'] }[]) {
    if (thing.kind !== 'coin') continue;
    coinId += 1;
    f.state.field.coins.push({ id: coinId, pos: { ...thing.pos }, gold: thing.gold, line: thing.line });
  }
}

function steps(f: F, k: number, away = true): void {
  for (let i = 0; i < k; i++) step(f, away);
}

/** The Runner flees with no attack under way. */
function fleeing(f: F): void {
  step(f);
  expect(own(f).phase).toBe('run');
}

/**
 * The rider rides close behind the Rider until its Molten Tithe Spill is told: the puddles the role laid.
 * `middle` stands the Rider in the ring's middle first, where the whole line behind it lies in the ring (a
 * ring beyond the wall is not laid, ENEMIES-bosses.md l.154).
 */
function spillTold(f: F, middle = true) {
  if (middle) {
    const ring = f.fight.ring!;
    f.body.pos = { x: ring.x, y: ring.y };
    f.body.prev = { x: ring.x, y: ring.y };
  }
  for (let i = 0; own(f).phase !== 'tell'; i++) {
    if (i > f.ctx.ticks(n(f, 'runner.escape_s'))) throw new Error('never told the spill');
    rideTo(f, at(f.body.pos, own(f).head + Math.PI, f.body.radius + n(f, 'rider_body_radius_L')));
    step(f, false);
  }
  expect(own(f).attack).toBe('caltrop');
  return standing(f).filter((h) => h.shape.kind === 'circle');
}

/**
 * A trail hardens: the role asks `cooled` for each puddle on this tick and lays what it answers through its
 * spill, a coin of the ordinary value at the puddle's middle, counted in the fight's gold. Gives the coins' ids.
 */
function harden(f: F, places: Vec[]): number[] {
  const ids: number[] = [];
  for (const p of places) {
    const got = S.cooled!(f.state, f.ctx, f.fight, f.body, p);
    for (let k = 0; k < (got?.coins ?? 0); k++) {
      coinId += 1;
      f.state.field.coins.push({ id: coinId, pos: { ...p }, gold: n(f, 'coin'), line: 'coin' });
      own(f).spilt += n(f, 'coin');
      ids.push(coinId);
    }
  }
  return ids;
}

/** The rider sweeps coins up: the field takes them off the ground. */
function sweep(f: F, ids: number[]): void {
  f.state.field.coins = f.state.field.coins.filter((c) => !ids.includes(c.id));
}

/** The middles of a Molten Tithe Spill's puddles: the card's count, rim to rim, in a line from a place. */
function puddles(f: F, from: Vec = { x: f.fight.ring!.x, y: f.fight.ring!.y }): Vec[] {
  return Array.from({ length: f.kit.caltrop.count }, (_, k) => ({ x: from.x + k * n(f, 'runner.caltrop.spacing_L'), y: from.y }));
}

describe('Molten Trail and Greed Turn, Sees (LA6 l.158, l.163)', () => {
  it('a puddle that has lain its time hardens into tithe_rider.trail_puddle.coins coins: the answer to the role, and the puddle is kept as fresh', () => {
    const f = titheRider();
    expect(f.fight.own[MOLTEN_TRAIL_KEY]).toEqual({ puddles: [], heard: false, turned: -1, seen: -1 });
    fleeing(f);
    const p = puddles(f)[0]!;
    expect(S.cooled!(f.state, f.ctx, f.fight, f.body, p)).toEqual({ coins: n(f, 'tithe_rider.trail_puddle.coins') });
    expect(trail(f).puddles).toEqual([{ x: p.x, y: p.y, at: f.state.clock.tick, laid: n(f, 'tithe_rider.trail_puddle.coins'), coins: [], looked: false, swept: 0 }]);
  });

  it('up to five coins per spill: every puddle of a spill hardens into its coins while the cap has room', () => {
    const f = titheRider();
    fleeing(f);
    const ids = harden(f, puddles(f));
    expect(ids).toHaveLength(f.kit.caltrop.count * n(f, 'tithe_rider.trail_puddle.coins'));
    expect(trail(f).puddles).toHaveLength(f.kit.caltrop.count);
    // The coins are seen lying on the next tick, each by its puddle.
    step(f);
    expect(trail(f).puddles.map((p) => p.coins)).toEqual(ids.map((id) => [id]));
    expect(trail(f).puddles.every((p) => p.looked && p.swept === 0)).toBe(true);
  });

  it('once runner.trail_gold_cap is reached a puddle cools to slag: no coin, and nothing of it is kept', () => {
    const f = titheRider();
    fleeing(f);
    const gold = n(f, 'tithe_rider.trail_puddle.coins') * n(f, 'coin');
    const p = puddles(f);
    // Room for one puddle's coins exactly: it is laid, to the cap.
    own(f).spilt = n(f, 'runner.trail_gold_cap') - gold;
    expect(harden(f, [p[0]!])).toHaveLength(n(f, 'tithe_rider.trail_puddle.coins'));
    expect(own(f).spilt).toBe(n(f, 'runner.trail_gold_cap'));
    // The cap is reached: slag.
    expect(S.cooled!(f.state, f.ctx, f.fight, f.body, p[1]!)).toEqual({ coins: 0 });
    expect(trail(f).puddles).toHaveLength(1);
  });

  it('through the role: a puddle of the Molten Tithe Spill lies live for tithe_rider.r1_patch_life_s, the land\'s own time and not the kit card\'s, and then the role lays its coin at its middle', () => {
    const f = titheRider();
    fleeing(f);
    const laid = spillTold(f);
    expect(laid).toHaveLength(f.kit.caltrop.count);
    const life = f.ctx.ticks(n(f, 'tithe_rider.r1_patch_life_s'));
    expect(life).not.toBe(f.ctx.ticks(kitCardNumber('R1', 'Strike', 'for_s')));
    for (const h of laid) expect(h.endAt - h.liveAt).toBe(life);
    const before = f.calls.placed.length;
    const spilt = own(f).spilt;
    while (f.state.clock.tick < laid[0]!.endAt) {
      expect(laid.every((h) => h.phase !== 'spent')).toBe(true);
      expect(trail(f).puddles).toHaveLength(0);
      step(f);
    }
    // Hardened: the molten ground is spent, a coin of the ordinary value lies at each puddle's middle.
    expect(laid.every((h) => h.phase === 'spent')).toBe(true);
    const coins = f.calls.placed.slice(before);
    const each = n(f, 'tithe_rider.trail_puddle.coins');
    expect(coins).toHaveLength(laid.length * each);
    laid.forEach((h, k) => {
      const m = h.shape as { x: number; y: number };
      expect(coins[k * each]).toEqual({ kind: 'coin', pos: { x: m.x, y: m.y }, gold: n(f, 'coin'), line: 'coin' });
    });
    expect(own(f).spilt).toBe(spilt + laid.length * each * n(f, 'coin'));
    expect(trail(f).puddles.map((p) => p.at)).toEqual(laid.map(() => f.state.clock.tick));
  });

  it('through the role: with the fight\'s gold at runner.trail_gold_cap the puddles lie their time and cool to slag, no coin laid', () => {
    const f = titheRider();
    fleeing(f);
    const laid = spillTold(f);
    own(f).spilt = n(f, 'runner.trail_gold_cap');
    const before = f.calls.placed.length;
    while (f.state.clock.tick < laid[0]!.endAt) step(f);
    expect(laid.every((h) => h.phase === 'spent')).toBe(true);
    expect(f.calls.placed.slice(before)).toHaveLength(0);
    expect(trail(f).puddles).toHaveLength(0);
    expect(own(f).spilt).toBe(n(f, 'runner.trail_gold_cap'));
  });
});

describe('Molten Trail and Greed Turn, Happens (LA6 l.159)', () => {
  it('fewer swept than tithe_rider.greed_coins: nothing; with the last of them the Rider skids, open for tithe_rider.greed_stagger_s, and spills nothing', () => {
    const f = titheRider();
    fleeing(f);
    const ids = harden(f, puddles(f));
    expect(need(f)).toBeLessThanOrEqual(ids.length);
    step(f);
    sweep(f, ids.slice(0, need(f) - 1));
    step(f);
    expect(trail(f).puddles.reduce((sum, p) => sum + p.swept, 0)).toBe(need(f) - 1);
    expect(own(f).phase).toBe('run');
    expect(f.fight.open).toBe(false);
    const placed = f.calls.placed.length;
    sweep(f, [ids[need(f) - 1]!]);
    step(f);
    expect(own(f).phase).toBe('opening');
    expect(own(f).shied).toBe(true);
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'tithe_rider.greed_stagger_s')));
    expect(events(f, 'bossOpen')).toMatchObject([{ type: 'bossOpen', open: true }]);
    expect(f.calls.placed).toHaveLength(placed);
    expect(trail(f).turned).toBe(own(f).loop);
    // The trail is used up; the opening runs out and it flees again.
    expect(trail(f).puddles).toHaveLength(0);
    steps(f, f.ctx.ticks(n(f, 'tithe_rider.greed_stagger_s')));
    expect(f.fight.open).toBe(false);
    expect(own(f).phase).not.toBe('opening');
  });

  it('within tithe_rider.greed_window_s of them hardening: the last coin swept on the window\'s last tick earns the turn, a tick later it earns nothing', () => {
    for (const late of [0, 1]) {
      const f = titheRider();
      fleeing(f);
      const ids = harden(f, puddles(f));
      step(f);
      sweep(f, ids.slice(0, need(f) - 1));
      steps(f, fresh(f) - 2 + late);
      expect(own(f).phase).toBe('run');
      sweep(f, [ids[need(f) - 1]!]);
      step(f);
      expect(own(f).phase).toBe(late === 0 ? 'opening' : 'run');
      expect(f.fight.open).toBe(late === 0);
      if (late === 1) expect(trail(f).puddles).toHaveLength(0);
    }
  });

  it('from the same trail: coins of two trails do not add up', () => {
    const f = titheRider();
    fleeing(f);
    const first = harden(f, puddles(f));
    step(f);
    const second = harden(f, puddles(f, { x: f.fight.ring!.x, y: f.fight.ring!.y + n(f, 'runner.caltrop.spacing_L') }));
    step(f);
    sweep(f, [...first.slice(0, need(f) - 1), second[0]!]);
    step(f);
    expect(own(f).phase).toBe('run');
    expect(f.fight.open).toBe(false);
    // The first trail's last coin: the turn.
    sweep(f, [first[need(f) - 1]!]);
    step(f);
    expect(own(f).phase).toBe('opening');
  });

  it('a coin swept on the very tick its puddle hardens counts: it never lay to be seen', () => {
    const f = titheRider();
    fleeing(f);
    const ids = harden(f, puddles(f));
    sweep(f, ids.slice(0, need(f)));
    step(f);
    expect(own(f).phase).toBe('opening');
  });

  it('at most once per loop: a second trail swept in the same loop earns nothing, and one in the next loop earns the turn again', () => {
    const f = titheRider();
    fleeing(f);
    sweep(f, harden(f, puddles(f)).slice(0, need(f)));
    step(f);
    expect(own(f).phase).toBe('opening');
    steps(f, f.ctx.ticks(n(f, 'tithe_rider.greed_stagger_s')) + 1);
    expect(own(f).phase).toBe('run');
    sweep(f, harden(f, puddles(f)).slice(0, need(f)));
    steps(f, 2);
    expect(own(f).phase).toBe('run');
    expect(f.fight.open).toBe(false);
    expect(trail(f).heard).toBe(false);
    // A stage of the test: the loop has turned.
    own(f).loop += 1;
    sweep(f, harden(f, puddles(f)).slice(0, need(f)));
    steps(f, 2);
    expect(own(f).phase).toBe('opening');
    expect(trail(f).turned).toBe(own(f).loop);
  });

  it('not triggered after runner.escape_s expires: a Rider that leaves for the gate does not turn', () => {
    const f = titheRider();
    fleeing(f);
    const ids = harden(f, puddles(f));
    // A stage of the test: its escape clock has run out.
    own(f).lived = f.ctx.ticks(n(f, 'runner.escape_s'));
    step(f);
    expect(own(f).leaving).toBe(true);
    sweep(f, ids.slice(0, need(f)));
    steps(f, 2);
    expect(own(f).phase).toBe('gate');
    expect(f.fight.open).toBe(false);
    expect(trail(f).heard).toBe(false);
  });

  it('a sweep in a tell takes no tell away: the attack under way is played out, then the Rider skids', () => {
    const f = titheRider();
    fleeing(f);
    // The rider rides close behind it: the Molten Tithe Spill is told.
    for (let i = 0; own(f).phase !== 'tell'; i++) {
      if (i > f.ctx.ticks(n(f, 'runner.escape_s'))) throw new Error('never told the spill');
      rideTo(f, at(f.body.pos, own(f).head + Math.PI, f.body.radius + n(f, 'rider_body_radius_L')));
      step(f, false);
    }
    expect(own(f).attack).toBe('caltrop');
    const marks = standing(f).length;
    expect(marks).toBeGreaterThan(0);
    sweep(f, harden(f, puddles(f)).slice(0, need(f)));
    step(f, false);
    expect(trail(f).heard).toBe(true);
    expect(own(f).phase).toBe('tell');
    expect(standing(f)).toHaveLength(marks);
    for (let i = 0; own(f).phase === 'tell'; i++) {
      if (i > fresh(f)) throw new Error('the tell never ended');
      step(f, false);
    }
    // Its puddles went live, and it skids.
    expect(standing(f).filter((h) => h.phase === 'live')).toHaveLength(marks);
    expect(own(f).phase).toBe('opening');
    expect(f.fight.open).toBe(true);
  });

  if (unnamed('tithe_rider.greed_coins') || unnamed('tithe_rider.greed_window_s')) {
    it.todo('by the plan\'s own numbers: tithe_rider.greed_coins (l.159 "at least three") and tithe_rider.greed_window_s (l.159 "within 2.0 s"), asked of the data agent; the tests above run on them from the data set that names them');

    it('while the data holds no name for the count or the window the Rider never turns', () => {
      const f = titheRider(false, real);
      fleeing(f);
      const ids = harden(f, puddles(f));
      sweep(f, ids);
      steps(f, 3);
      expect(own(f).phase).toBe('run');
      expect(f.fight.open).toBe(false);
      expect(trail(f)).toMatchObject({ puddles: [], heard: false, turned: -1 });
    });
  }
});

describe('Molten Trail and Greed Turn, Can do (LA6 l.160)', () => {
  it('ride straight down the cooled line: at knight_ride_speed_L_s the rider scoops the coins needed inside the window, and the Rider stands open', () => {
    const f = titheRider();
    fleeing(f);
    const line = puddles(f);
    const ids = harden(f, line);
    // The rider at the first puddle as it hardens; he rides down the line and takes each coin his body reaches.
    let x = line[0]!.x;
    const stride = n(f, 'knight_ride_speed_L_s') / f.data.stepHz;
    let ran = 0;
    while (own(f).phase !== 'opening') {
      if (ran > fresh(f)) throw new Error('the line was not ridden inside the window');
      sweep(f, ids.filter((_, k) => Math.abs(line[k]!.x - x) <= n(f, 'rider_body_radius_L')));
      step(f);
      x += stride;
      ran += 1;
    }
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'tithe_rider.greed_stagger_s')));
  });
});

describe('Molten Trail and Greed Turn, Can do through the role (LA6 l.160)', () => {
  it('wait for the role\'s own trail to cool, sweep tithe_rider.greed_coins of its coins: the Rider skids, open for tithe_rider.greed_stagger_s', () => {
    const f = titheRider();
    fleeing(f);
    const laid = spillTold(f);
    while (f.state.clock.tick < laid[0]!.endAt) step(f);
    const lying = f.state.field.coins.filter((c) => laid.some((h) => Math.hypot(c.pos.x - (h.shape as { x: number }).x, c.pos.y - (h.shape as { y: number }).y) === 0));
    expect(lying.length).toBeGreaterThanOrEqual(need(f));
    // The coins are seen lying; then the rider sweeps them up, one short first.
    step(f);
    sweep(f, lying.slice(0, need(f) - 1).map((c) => c.id));
    step(f);
    expect(f.fight.open).toBe(false);
    sweep(f, lying.slice(need(f) - 1, need(f)).map((c) => c.id));
    while (own(f).phase !== 'opening') {
      if (f.state.clock.tick > laid[0]!.endAt + fresh(f)) throw new Error('the Rider never turned');
      step(f);
    }
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'tithe_rider.greed_stagger_s')));
    expect(trail(f).turned).toBe(own(f).loop);
  });
});

describe('Molten Trail and Greed Turn, Never (LA6 l.161)', () => {
  it('never cools a puddle into a coin past runner.trail_gold_cap: with the fight\'s gold one coin short of room, every puddle is slag', () => {
    const f = titheRider();
    fleeing(f);
    own(f).spilt = n(f, 'runner.trail_gold_cap') - n(f, 'tithe_rider.trail_puddle.coins') * n(f, 'coin') + n(f, 'coin');
    expect(harden(f, puddles(f))).toHaveLength(0);
    expect(trail(f).puddles).toHaveLength(0);
    expect(own(f).spilt).toBeLessThanOrEqual(n(f, 'runner.trail_gold_cap'));
  });

  it('never damages the rider once a puddle has cooled: the signature lays no hazard, for a coin or for slag, nor for the skid', () => {
    const f = titheRider();
    fleeing(f);
    const before = f.state.hazards.length;
    sweep(f, harden(f, puddles(f)).slice(0, need(f)));
    step(f);
    expect(own(f).phase).toBe('opening');
    own(f).spilt = n(f, 'runner.trail_gold_cap');
    harden(f, puddles(f));
    step(f);
    expect(f.state.hazards).toHaveLength(before);
  });

  it('never skips the tell on R1: with the signature the Molten Tithe Spill is told for the card\'s whole time', () => {
    const f = titheRider();
    fleeing(f);
    spillTold(f, false);
    let told = 0;
    for (const go = turns(f); go() && own(f).phase === 'tell'; ) {
      expect(standing(f).every((h) => h.phase === 'tell')).toBe(true);
      step(f, false);
      told += 1;
    }
    // The first loop of a boss's first fight tells longer (ENEMIES-bosses.md l.146).
    expect(told).toBe(f.ctx.ticks(kitCardNumber('R1', 'Tell', 'time_s') + n(f, 'boss_first_loop_extra_tell_s')));
  });
});

describe('Molten Trail and Greed Turn, the stronger form and the role (LA6 l.162)', () => {
  it('the Dread Tithe-Rider turns by the same rule', () => {
    const f = titheRider(true);
    expect(own(f).strong).toBe(true);
    fleeing(f);
    sweep(f, harden(f, puddles(f)).slice(0, need(f)));
    step(f);
    expect(own(f).phase).toBe('opening');
    expect(f.fight.openUntil - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'tithe_rider.greed_stagger_s')));
  });

  it('the role with no signature handed in is unchanged: it keeps no state of the signature, its puddles lie the kit card\'s time and leave no coin; the signature changes no step and no tell of the ride', () => {
    const a = titheRider();
    const b = plain();
    expect(b.fight.own[MOLTEN_TRAIL_KEY]).toBeUndefined();
    const run = a.ctx.ticks(n(a, 'runner.opening_s')) * a.kit.caltrop.count;
    const ride = (f: F) => ({ phase: own(f).phase, attack: own(f).attack, loop: own(f).loop, head: own(f).head, until: own(f).until });
    for (let i = 0; i < run; i++) {
      // The rider rides close behind the one, and stands at the same place for the other: attacks are told.
      const behind = at(a.body.pos, own(a).head + Math.PI, a.body.radius + n(a, 'rider_body_radius_L'));
      rideTo(a, behind);
      rideTo(b, behind);
      step(a, false);
      step(b, false);
      expect(b.body.pos).toEqual(a.body.pos);
      expect(ride(b)).toEqual(ride(a));
    }
    const told = (f: F) => f.state.hazards.map((h) => ({ attack: h.attack, class: h.class, shape: h.shape, liveAt: h.liveAt }));
    expect(a.state.hazards.length).toBeGreaterThan(0);
    expect(told(b)).toEqual(told(a));
    const patches = (f: F) => f.state.hazards.filter((h) => h.shape.kind === 'circle').map((h) => h.endAt - h.liveAt);
    expect(new Set(patches(b))).toEqual(new Set([b.ctx.ticks(kitCardNumber('R1', 'Strike', 'for_s'))]));
    expect(new Set(patches(a))).toEqual(new Set([a.ctx.ticks(n(a, 'tithe_rider.r1_patch_life_s'))]));
    expect(b.calls.placed).toHaveLength(0);
  });
});

describe('Molten Trail and Greed Turn, its sounds (game-plan/sound/cues.tsv, B267 and B268)', () => {
  it('the data asks for both cues by a moment of the Tithe-Rider, and of the Dread Tithe-Rider', () => {
    for (const strong of [false, true]) {
      const f = titheRider(strong);
      expect(cueAsks(f, 'B267', 'bossBeat', 'B267')).toBe(true);
      expect(cueAsks(f, 'B268', 'bossBeat', 'B268')).toBe(true);
    }
  });

  it('B267, the coins cool: through the role, one chime on the tick its trail hardens, for all its puddles, and none while they lie molten', () => {
    const f = titheRider();
    fleeing(f);
    const laid = spillTold(f);
    expect(laid.length).toBeGreaterThan(1);
    while (f.state.clock.tick < laid[0]!.endAt) {
      expect(saidAt(f, 'B267')).toEqual([]);
      step(f);
    }
    expect(trail(f).puddles).toHaveLength(laid.length);
    expect(saidAt(f, 'B267')).toEqual([laid[0]!.endAt]);
    steps(f, fresh(f));
    expect(saidAt(f, 'B267')).toEqual([laid[0]!.endAt]);
  });

  it('B267 chimes for a second trail on its own tick', () => {
    const f = titheRider();
    fleeing(f);
    harden(f, puddles(f));
    const first = f.state.clock.tick;
    step(f);
    harden(f, puddles(f));
    expect(saidAt(f, 'B267')).toEqual([first, f.state.clock.tick]);
  });

  it('B267 is not said for slag: with the fight\'s gold at runner.trail_gold_cap nothing chimes; with room for one puddle\'s coins, one chime', () => {
    const f = titheRider();
    fleeing(f);
    own(f).spilt = n(f, 'runner.trail_gold_cap');
    expect(harden(f, puddles(f))).toEqual([]);
    expect(saidAt(f, 'B267')).toEqual([]);
    const g = titheRider();
    fleeing(g);
    own(g).spilt = n(g, 'runner.trail_gold_cap') - n(g, 'tithe_rider.trail_puddle.coins') * n(g, 'coin');
    harden(g, puddles(g));
    expect(trail(g).puddles).toHaveLength(1);
    expect(saidAt(g, 'B267')).toEqual([g.state.clock.tick]);
  });

  it('B268, the rein yank and skid: nothing while fewer than tithe_rider.greed_coins are swept; said on the tick the Rider skids, once', () => {
    const f = titheRider();
    fleeing(f);
    const ids = harden(f, puddles(f));
    step(f);
    sweep(f, ids.slice(0, need(f) - 1));
    step(f);
    expect(saidAt(f, 'B268')).toEqual([]);
    sweep(f, [ids[need(f) - 1]!]);
    step(f);
    expect(own(f).shied).toBe(true);
    const skid = f.state.clock.tick;
    expect(saidAt(f, 'B268')).toEqual([skid]);
    steps(f, f.ctx.ticks(n(f, 'tithe_rider.greed_stagger_s')));
    expect(saidAt(f, 'B268')).toEqual([skid]);
  });

  it('the role with no signature says neither', () => {
    const f = plain();
    fleeing(f);
    const laid = spillTold(f);
    while (f.state.clock.tick <= laid[0]!.endAt) step(f);
    expect(saidAt(f, 'B267')).toEqual([]);
    expect(saidAt(f, 'B268')).toEqual([]);
  });
});
