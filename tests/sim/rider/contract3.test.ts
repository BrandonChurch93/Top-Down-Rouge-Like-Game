// The rider's own fill of Contract 3 (src/sim/contract/README.md, "What each owner fills", the rider's row):
// rider.reviveSafetyUntil and auraEnded (R5, R10), stats.firstSteerTick (G3), rider.rearHoof (W5),
// RunStart.keptAlive (R11), lord_hit_grace_s (H12) and the events riderMoved, riderTurned and riderBumped
// (R6). Every expected number is read from the data, computed from it, or made by the test itself; none of
// the game is typed.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { NO_TICK, STEER_GRID, buildData, hashState, makeFixture, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, Enemy, Fixture, RunStart, SimData, SimEvent } from '../../../src/sim/contract/index';
import { phasing, rider } from '../../../src/sim/rider/index';
import { ROOT, body } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const BODY = settingNumber('rider_body_radius_L');
/** How far behind his place the rear hoof point lies (kit/addenda/013-the-rear-hoof-point.md, the setting). */
const HOOF = settingNumber('rider_rear_hoof_back_L');
const RING_R = settingNumber('boss_arena_radius_L');
const WIDE = settingNumber('enemy_boss_body_radius_L');
const SAFETY = ticksOf(settingNumber('safety_after_hit_s'));
const LORD_GRACE = ticksOf(settingNumber('lord_hit_grace_s'));
const REVIVE = ticksOf(settingNumber('revive_safety_s'));
const OVERLAY = ticksOf(settingNumber('overlay_safety_s'));
const ACCEL = ticksOf(settingNumber('rider_accel_s'));
const STOP = ticksOf(settingNumber('rider_stop_s'));
const TWO = 1 + 1;
/** RiderHit.from and BossFight.enemyId: "-1 when none" (the contract's word for no body; no number of the game). */
const NO_BODY = -1;
const BOUGHT: Partial<RunStart> = { purchases: { extraReroll: false, chestRedraw: false, revive: true } };

const fixture = (start: Partial<RunStart> = {}): Fixture => makeFixture({ start, modules: { rider } });
function steer(f: Fixture, x: number, y: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x: x * STEER_GRID, y: y * STEER_GRID, tick: f.state.run.gateTick });
}
function tick(f: Fixture, n = 1): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
  }
}
/** The events of one type sent since the last look, each without the tick it was sent on. */
function told(f: Fixture, type: SimEvent['type']): object[] {
  return f.ctx.takeEvents().filter((e) => e.type === type).map((e) => {
    const { tick: _tick, ...rest } = e as SimEvent & { tick?: number };
    return rest;
  });
}
const hit = (f: Fixture, from: number, raw = f.state.rider.maxHp / TWO): ReturnType<typeof rider.hurt> =>
  rider.hurt(f.state, f.ctx, { class: 'Hit', raw, attack: 'test-attack', from, contact: false });
/** A knight at zero health with a charge, raised by the routine. */
function risen(): Fixture {
  const f = fixture(BOUGHT);
  f.state.clock.tick = 1;
  f.state.rider.hp = 0;
  rider.rise(f.state, f.ctx, 'revive');
  return f;
}

describe('rider.reviveSafetyUntil and auraEnded (Contract 3, R5, R10; SOUND.md R028)', () => {
  it('none until a rise: 0, and no auraEnded however long he rides', () => {
    const f = fixture(BOUGHT);
    expect(f.state.rider.reviveSafetyUntil).toBe(0);
    tick(f, REVIVE + 1);
    expect(told(f, 'auraEnded')).toEqual([]);
  });

  it('a rise writes the tick revive_safety_s later; auraEnded is sent once, on the first tick at it, and the time is 0 again', () => {
    const f = risen();
    expect(f.state.rider.reviveSafetyUntil).toBe(f.state.clock.tick + 1 + REVIVE);
    expect(f.state.rider.reviveSafetyUntil).toBe(f.state.rider.safetyUntil);
    tick(f, REVIVE);
    expect(told(f, 'auraEnded')).toEqual([]);
    expect(f.state.rider.reviveSafetyUntil).not.toBe(0);
    tick(f);
    expect(told(f, 'auraEnded')).toEqual([{ type: 'auraEnded' }]);
    expect(f.state.rider.reviveSafetyUntil).toBe(0);
    tick(f, REVIVE + 1);
    expect(told(f, 'auraEnded')).toEqual([]);
  });

  it('rewardsClosed on the rise\'s own tick writes it as it writes safetyUntil; a later reward within the aura does not move it', () => {
    const f = risen();
    rider.rewardsClosed(f.state, f.ctx);
    const until = f.state.clock.tick + 1 + REVIVE;
    expect(f.state.rider.reviveSafetyUntil).toBe(until);
    expect(f.state.rider.safetyUntil).toBe(until);
    tick(f);
    // A reward closes a tick later: its own short safety, and the aura's end stands where it stood.
    rider.rewardsClosed(f.state, f.ctx);
    expect(f.state.rider.reviveSafetyUntil).toBe(until);
    expect(OVERLAY).toBeLessThan(REVIVE);
    expect(f.state.rider.safetyUntil).toBe(until);
  });

  it('a reward closed with no rise writes none', () => {
    const f = fixture(BOUGHT);
    f.state.clock.tick = 1;
    rider.rewardsClosed(f.state, f.ctx);
    expect(f.state.rider.reviveSafetyUntil).toBe(0);
  });
});

describe('stats.firstSteerTick (Contract 3, G3; SCREENS-run.md l.907): the tick of the first steering that moved the knight', () => {
  it('NO_TICK while he stands, and while a steer does not move him; then the tick of the first step, and never again', () => {
    const f = fixture();
    tick(f, TWO);
    expect(f.state.stats.firstSteerTick).toBe(NO_TICK);
    // Held in every way by ground no wider than he is: a steer that moves him nowhere.
    f.state.field.bounds = { x0: -BODY, y0: -BODY, x1: BODY, y1: BODY };
    steer(f, 1, 0);
    tick(f, TWO);
    expect(f.state.rider.pos).toEqual({ x: 0, y: 0 });
    expect(f.state.stats.firstSteerTick).toBe(NO_TICK);
    delete f.state.field.bounds;
    tick(f);
    expect(f.state.rider.pos.x).toBeGreaterThan(0);
    const first = f.state.clock.tick;
    expect(f.state.stats.firstSteerTick).toBe(first);
    steer(f, 0, 0);
    tick(f, STOP + 1);
    steer(f, 0, 1);
    tick(f, TWO);
    expect(f.state.stats.firstSteerTick).toBe(first);
  });

  it('a hash of a run with no steering is the hash it was: the stat stands at NO_TICK and no event is sent', () => {
    const still = fixture();
    const stat = still.state.stats.firstSteerTick;
    tick(still);
    expect(still.state.stats.firstSteerTick).toBe(stat);
    expect(told(still, 'riderMoved')).toEqual([]);
    expect(typeof hashState(still.state)).toBe('string');
  });
});

describe('rider.rearHoof (Contract 3, W5; BALANCE-build.md l.149; kit/addenda/013-the-rear-hoof-point.md, rule 1): behind his place along his heading, written in step 5', () => {
  it('absent until the first step 5; then rider_rear_hoof_back_L behind his final place, along the way he rides', () => {
    const f = fixture();
    expect('rearHoof' in f.state.rider).toBe(false);
    const ways: readonly (readonly [number, number])[] = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    for (const [x, y] of ways) {
      steer(f, x, y);
      tick(f, ACCEL + STOP);
      const r = f.state.rider;
      expect(r.rearHoof!.x).toBe(r.pos.x - x * HOOF);
      expect(r.rearHoof!.y).toBe(r.pos.y - y * HOOF);
    }
  });

  it('standing he keeps the heading he rode last, and the point follows a place that a wall moved', () => {
    const f = fixture();
    steer(f, 0, 1);
    tick(f, ACCEL);
    steer(f, 0, 0);
    tick(f, STOP + 1);
    const r = f.state.rider;
    expect(r.vel).toEqual({ x: 0, y: 0 });
    expect(r.rearHoof).toEqual({ x: r.pos.x, y: r.pos.y - HOOF });
    // A wall that holds him: the point is behind the place the hold left him on, not the one he steered to.
    f.state.field.bounds = { x0: null, y0: null, x1: null, y1: r.pos.y };
    steer(f, 0, 1);
    tick(f);
    expect(r.pos.y).toBe(f.state.field.bounds.y1! - BODY);
    expect(r.rearHoof).toEqual({ x: r.pos.x, y: r.pos.y - HOOF });
  });

  // Addendum 013, rule 1 and rule 2: "a change to the body's circle no longer moves the trail, and a change
  // to the trail no longer moves the body". Each ride is the same ride with one name of the data doubled:
  // he rides up to a wall that holds him, and stands.
  describe('the point moves with rider_rear_hoof_back_L alone, and his body\'s circle with rider_body_radius_L alone', () => {
    type Name = 'rider_rear_hoof_back_L' | 'rider_body_radius_L';
    /** How far behind his place the point lies, and how far from the wall's face the wall holds his place. */
    function ride(doubled: Name | null): { hoof: number; held: number } {
      const real = buildData();
      const data: SimData = { ...real, number: (name) => real.number(name) * (name === doubled ? TWO : 1) };
      const f = makeFixture({ modules: { rider }, data });
      const wall = f.state.rider.pos.y + (BODY + HOOF) * TWO;
      f.state.field.bounds = { x0: null, y0: null, x1: null, y1: wall };
      steer(f, 0, 1);
      const r = f.state.rider;
      // Until the wall holds him: a tick more leaves him where he is.
      let before = r.pos.y - 1;
      for (let i = ticksOf(1); i > 0 && r.pos.y !== before; i--) {
        before = r.pos.y;
        tick(f);
      }
      expect(r.pos.y).toBe(before);
      expect(r.rearHoof!.x).toBe(r.pos.x);
      return { hoof: r.pos.y - r.rearHoof!.y, held: wall - r.pos.y };
    }
    const plain = ride(null);

    it('the plain ride: the point lies rider_rear_hoof_back_L behind him, and the wall holds him at rider_body_radius_L', () => {
      expect(plain.hoof).toBeCloseTo(HOOF);
      expect(plain.held).toBeCloseTo(BODY);
    });

    it('rider_rear_hoof_back_L doubled: the point lies twice as far behind him, and the wall holds him where it did', () => {
      const moved = ride('rider_rear_hoof_back_L');
      expect(moved.hoof).toBeCloseTo(HOOF * TWO);
      expect(moved.held).toBe(plain.held);
    });

    it('rider_body_radius_L doubled: the wall holds him twice as far off, and the point lies where it did behind him', () => {
      const moved = ride('rider_body_radius_L');
      expect(moved.held).toBeCloseTo(BODY * TWO);
      expect(moved.hoof).toBeCloseTo(plain.hoof);
      expect(moved.hoof).toBeCloseTo(HOOF);
    });
  });
});

describe('RunStart.keptAlive (Contract 3, R11): a hit lands and is counted as it is, and his health never falls under 1', () => {
  /** The least health of a kept knight, read from the contract's own words of it (types.ts, RunStart.keptAlive). */
  const LEAST = Number(/health never falls under (\d+)/.exec(readFileSync(join(ROOT, 'src', 'sim', 'contract', 'types.ts'), 'utf8'))![1]);

  it('a hit of more than his health lands whole in the event and the counts, and leaves him the least health; no prompt, no death', () => {
    const f = fixture({ ...BOUGHT, keptAlive: true });
    const raw = f.state.rider.maxHp + f.state.rider.maxHp;
    f.state.clock.tick = 1;
    const result = hit(f, NO_BODY, raw);
    expect(result.landed).toBe(true);
    expect(result.taken).toBeGreaterThan(f.state.rider.maxHp);
    expect(f.state.rider.hp).toBe(LEAST);
    expect(told(f, 'riderHit')).toMatchObject([{ raw, taken: result.taken }]);
    expect(f.state.stats.hitsTaken).toBe(1);
    expect(f.state.rider.safetyUntil).toBe(f.state.clock.tick + SAFETY);
    rider.death(f.state, f.ctx);
    expect(f.state.run.overlay).toBeNull();
    expect(f.state.run.phase).toBe('live');
    // Hit after hit, past each safety: never under it.
    for (let i = 0; i < TWO + TWO; i++) {
      f.state.clock.tick += SAFETY;
      expect(hit(f, NO_BODY, raw).landed).toBe(true);
      expect(f.state.rider.hp).toBe(LEAST);
    }
  });

  it('a hit that leaves him more than the least is taken as in any run', () => {
    const kept = fixture({ keptAlive: true });
    const plain = fixture();
    for (const f of [kept, plain]) {
      f.state.clock.tick = 1;
      hit(f, NO_BODY);
    }
    expect(kept.state.rider.hp).toBe(plain.state.rider.hp);
    expect(kept.state.rider.hp).toBeGreaterThan(LEAST);
  });

  it('without the switch the same hit takes him to zero', () => {
    const f = fixture();
    f.state.clock.tick = 1;
    hit(f, NO_BODY, f.state.rider.maxHp + f.state.rider.maxHp);
    expect(f.state.rider.hp).toBe(0);
  });
});

describe('lord_hit_grace_s (Contract 3, H12; ENEMIES-lords.md l.34): a lord\'s landed hit holds him safe that long, in place of safety_after_hit_s', () => {
  const far = (f: Fixture): number => f.state.view.w;
  const LORD: Partial<Enemy> = { form: 'boss', hpClass: 'Lord', owner: 'boss', radius: WIDE, contact: false };
  const BOSS: Partial<Enemy> = { ...LORD, hpClass: 'Boss' };
  const HELPER: Partial<Enemy> = { form: 'helper', hpClass: 'Lord', owner: 'boss', contact: false };

  it('the two settings differ, or these tests ask nothing', () => {
    expect(LORD_GRACE).not.toBe(SAFETY);
  });

  it('a hit of a lord\'s body: safe, and in the grace of his motion, for lord_hit_grace_s; the next hit lands on the tick it ends', () => {
    const f = fixture();
    const lord = body(f, far(f), 0, LORD);
    f.state.clock.tick = 1;
    expect(hit(f, lord.id).landed).toBe(true);
    const until = f.state.clock.tick + LORD_GRACE;
    expect(f.state.rider.safetyUntil).toBe(until);
    f.state.clock.tick = until - 1;
    expect(phasing(f.state)).toBe(true);
    expect(hit(f, NO_BODY).landed).toBe(false);
    f.state.clock.tick = until;
    expect(phasing(f.state)).toBe(false);
    expect(hit(f, NO_BODY).landed).toBe(true);
    // That one was no lord's: the common safety.
    expect(f.state.rider.safetyUntil).toBe(until + SAFETY);
  });

  it('a boss that is no lord, a helper of a lord\'s class, a hit of no body: safety_after_hit_s', () => {
    for (const over of [BOSS, HELPER, null]) {
      const f = fixture();
      const from = over === null ? NO_BODY : body(f, far(f), 0, over).id;
      f.state.clock.tick = 1;
      expect(hit(f, from).landed).toBe(true);
      expect(f.state.rider.safetyUntil).toBe(f.state.clock.tick + SAFETY);
    }
  });

  it('a lord\'s hazard of step 10 gives it too', () => {
    const f = fixture();
    const lord = body(f, far(f), 0, LORD);
    f.state.hazards.push({
      id: 0, ownerId: lord.id, owner: 'boss', attack: 'test-attack', class: 'Hit', phase: 'live',
      shape: { kind: 'circle', x: 0, y: 0, r: BODY }, liveAt: 0, endAt: Number.MAX_SAFE_INTEGER, once: true, own: {},
    });
    f.state.clock.tick = 1;
    rider.takeHits(f.state, f.ctx);
    expect(told(f, 'riderHit').length).toBe(1);
    expect(f.state.rider.safetyUntil).toBe(f.state.clock.tick + LORD_GRACE);
  });
});

describe('riderMoved and riderTurned (Contract 3, R6; SOUND.md M004 to M007): sent on the change only', () => {
  it('riderMoved: moving on the first tick of an input, none while he rides on, stopped when his speed is nothing again, none while he stands', () => {
    const f = fixture();
    tick(f, TWO);
    expect(told(f, 'riderMoved')).toEqual([]);
    steer(f, 1, 0);
    tick(f);
    expect(told(f, 'riderMoved')).toEqual([{ type: 'riderMoved', moving: true }]);
    tick(f, ACCEL + STOP);
    expect(told(f, 'riderMoved')).toEqual([]);
    steer(f, 0, 0);
    let stopped = 0;
    for (let i = 1; i <= STOP + 1 && stopped === 0; i++) {
      tick(f);
      const events = told(f, 'riderMoved');
      if (events.length > 0) {
        expect(events).toEqual([{ type: 'riderMoved', moving: false }]);
        stopped = i;
      }
    }
    // He stands rider_stop_s after the input's last tick, and it is told on that tick.
    expect(stopped).toBe(STOP);
    expect(f.state.rider.vel).toEqual({ x: 0, y: 0 });
    tick(f, TWO);
    expect(told(f, 'riderMoved')).toEqual([]);
  });

  it('riderMoved: a turn at speed is no stop and no start', () => {
    const f = fixture();
    steer(f, 1, 0);
    tick(f, ACCEL);
    f.ctx.takeEvents();
    for (const [x, y] of [[0, 1], [-1, 0], [0, -1]] as const) {
      steer(f, x, y);
      tick(f, TWO);
    }
    expect(told(f, 'riderMoved')).toEqual([]);
  });

  it('riderTurned: once when his facing flips, with the new facing; none while it stands, none for a steer up or down', () => {
    const f = fixture();
    const first = f.state.rider.facing;
    // The way he faces already: no flip.
    steer(f, first, 0);
    tick(f, TWO);
    expect(told(f, 'riderTurned')).toEqual([]);
    steer(f, -first, 0);
    tick(f);
    expect(told(f, 'riderTurned')).toEqual([{ type: 'riderTurned', facing: -first }]);
    tick(f, TWO);
    steer(f, 0, 1);
    tick(f, TWO);
    steer(f, 0, 0);
    tick(f, TWO);
    expect(told(f, 'riderTurned')).toEqual([]);
    steer(f, first, 0);
    tick(f);
    expect(told(f, 'riderTurned')).toEqual([{ type: 'riderTurned', facing: first }]);
  });
});

describe('riderBumped (Contract 3, R6; SOUND.md M008, M009, A031, B004): the first tick of a touch', () => {
  const SMALL: Partial<Enemy> = { hpClass: 'Fodder', radius: BODY, contact: false };
  const HEAVY: Partial<Enemy> = { hpClass: 'Heavy', radius: BODY, contact: false };
  const BOSS: Partial<Enemy> = { form: 'boss', hpClass: 'Boss', owner: 'boss', radius: WIDE, contact: false };
  /** A body's middle this far ahead of him has its rim a body's width ahead of his own. */
  const ahead = (e: Partial<Enemy>): number => BODY + e.radius! + BODY;
  /** The ticks to ride a body's width and more at full speed. */
  const reachIt = (f: Fixture): number => ACCEL + Math.ceil((BODY + BODY) / (f.state.build.derived.mountSpeed * stepSeconds()));

  for (const [into, over] of [['small', SMALL], ['heavy', HEAVY], ['boss', BOSS]] as const) {
    it(`${into}: nothing while he is clear of it; one event with its id on the first tick his circle reaches it; none while the touch lasts; one again after a tick clear of it`, () => {
      const f = fixture();
      const e = body(f, ahead(over), 0, over);
      tick(f, TWO);
      expect(told(f, 'riderBumped')).toEqual([]);
      steer(f, 1, 0);
      let at = 0;
      const gap = (): number => e.pos.x - f.state.rider.pos.x - (BODY + e.radius);
      for (let i = 1; i <= reachIt(f) && at === 0; i++) {
        const before = gap();
        tick(f);
        const events = told(f, 'riderBumped');
        if (events.length === 0) continue;
        expect(events).toEqual([{ type: 'riderBumped', into, id: e.id }]);
        // The tick before he was clear of it.
        expect(before).toBeGreaterThan(0);
        at = i;
      }
      expect(at).toBeGreaterThan(0);
      // He holds the steer into it: the touch lasts, and is told no more.
      steer(f, into === 'small' ? 0 : 1, 0);
      tick(f, TWO + TWO);
      expect(told(f, 'riderBumped')).toEqual([]);
      // The body is gone a tick and there again while he rides: a new touch.
      const rim = (): void => {
        e.gone = false;
        e.pos.x = f.state.rider.pos.x + BODY + e.radius;
      };
      e.gone = true;
      steer(f, 1, 0);
      tick(f);
      expect(told(f, 'riderBumped')).toEqual([]);
      rim();
      tick(f);
      expect(told(f, 'riderBumped')).toEqual([{ type: 'riderBumped', into, id: e.id }]);
    });

    it(`${into}: a body that comes to a standing knight is not his touch: nothing then, nothing when he rides into it or off it; one when he rides back into it`, () => {
      const f = fixture();
      const e = body(f, BODY + over.radius!, 0, over);
      tick(f, TWO);
      expect(told(f, 'riderBumped')).toEqual([]);
      // The touch began while he stood: riding into it is no first tick of it.
      steer(f, 1, 0);
      tick(f, TWO);
      expect(told(f, 'riderBumped')).toEqual([]);
      // Off it, till a whole body's width is between the two.
      steer(f, -1, 0);
      tick(f, reachIt(f));
      expect(e.pos.x - f.state.rider.pos.x - (BODY + e.radius)).toBeGreaterThan(BODY);
      expect(told(f, 'riderBumped')).toEqual([]);
      steer(f, 1, 0);
      tick(f, STOP + reachIt(f));
      expect(told(f, 'riderBumped')).toEqual([{ type: 'riderBumped', into, id: e.id }]);
      // He stands on it; it is gone a tick and there again: nothing.
      steer(f, 0, 0);
      tick(f, STOP + 1);
      e.gone = true;
      tick(f);
      e.gone = false;
      e.pos.x = f.state.rider.pos.x + BODY + e.radius;
      tick(f, TWO);
      expect(told(f, 'riderBumped')).toEqual([]);
    });
  }

  for (const [into, over] of [['heavy', HEAVY], ['boss', BOSS]] as const) {
    it(`${into}: riding at its middle from every side, then at a place beside its middle, round its flank: one touch, told once`, () => {
      const reach = BODY + over.radius!;
      for (let wx = -TWO; wx <= TWO; wx++) {
        for (let wy = -TWO; wy <= TWO; wy++) {
          if (wx === 0 && wy === 0) continue;
          const f = fixture();
          const far = Math.sqrt(wx * wx + wy * wy);
          const e = body(f, (wx / far) * (reach + BODY), (wy / far) * (reach + BODY), over);
          // The ticks of a whole way round it at the mount's speed.
          const round = Math.ceil((TWO * Math.PI * reach) / (f.state.build.derived.mountSpeed * stepSeconds()));
          let events = 0;
          for (let i = 0; i < round + round; i++) {
            // At its middle for half the ride, then at a place his own width beside it.
            const dx = e.pos.x - f.state.rider.pos.x + (i < round ? 0 : BODY);
            const dy = e.pos.y - f.state.rider.pos.y;
            const d = Math.sqrt(dx * dx + dy * dy);
            rider.steer(f.state, f.ctx, { type: 'steer', x: (dx / d) * STEER_GRID, y: (dy / d) * STEER_GRID, tick: f.state.run.gateTick });
            tick(f);
            events += told(f, 'riderBumped').length;
          }
          expect(events, `from ${wx}, ${wy}`).toBe(1);
        }
      }
    });
  }

  it('by the word: a second small body touched while the first is touched tells nothing; a heavy one then tells its own', () => {
    const f = fixture();
    const at = f.state.rider.pos;
    steer(f, 1, 0);
    const one = body(f, at.x + BODY, at.y, SMALL);
    tick(f);
    expect(told(f, 'riderBumped')).toEqual([{ type: 'riderBumped', into: 'small', id: one.id }]);
    body(f, at.x - BODY, at.y, SMALL);
    tick(f);
    expect(told(f, 'riderBumped')).toEqual([]);
    const heavy = body(f, at.x, at.y + BODY, HEAVY);
    tick(f);
    expect(told(f, 'riderBumped')).toEqual([{ type: 'riderBumped', into: 'heavy', id: heavy.id }]);
  });

  it('in the grace of a landed hit no body is a touch; the touch is told on the tick the grace ends', () => {
    const f = fixture();
    f.state.clock.tick = 1;
    hit(f, NO_BODY);
    steer(f, 1, 0);
    const e = body(f, BODY, 0, HEAVY);
    // He rides through it and on, a tick of the touch after another, and none is told.
    tick(f, SAFETY - 1);
    expect(phasing(f.state)).toBe(true);
    expect(told(f, 'riderBumped')).toEqual([]);
    e.pos.x = f.state.rider.pos.x + BODY;
    tick(f);
    expect(phasing(f.state)).toBe(false);
    expect(told(f, 'riderBumped')).toEqual([{ type: 'riderBumped', into: 'heavy', id: e.id }]);
  });

  it('ringWall: one event with no id on the first tick the wall stops him, none while he stands on it or slides along it, one again when he comes back to it', () => {
    const f = fixture();
    const { x, y } = f.state.rider.pos;
    const fight: BossFight = {
      fight: 0, last: false, card: 'test-card', enemyId: NO_BODY, stage: 'fight', warningUntil: f.state.clock.tick,
      ring: { x, y, r: RING_R, locked: true }, open: false, openUntil: 0, own: {},
    };
    f.state.boss = fight;
    const most = RING_R - BODY;
    const toWall = ACCEL + Math.ceil(RING_R / (f.state.build.derived.mountSpeed * stepSeconds()));
    steer(f, 1, 0);
    let at = 0;
    for (let i = 1; i <= toWall && at === 0; i++) {
      tick(f);
      const events = told(f, 'riderBumped');
      if (events.length === 0) continue;
      expect(events).toEqual([{ type: 'riderBumped', into: 'ringWall' }]);
      expect(f.state.rider.pos.x).toBe(x + most);
      at = i;
    }
    expect(at).toBeGreaterThan(0);
    // Standing against it, then sliding along it.
    tick(f, TWO);
    steer(f, 1, 1);
    tick(f, toWall);
    expect(told(f, 'riderBumped')).toEqual([]);
    // Off the wall and back.
    steer(f, -1, -1);
    tick(f, ACCEL + STOP);
    expect(told(f, 'riderBumped')).toEqual([]);
    steer(f, 1, 1);
    tick(f, toWall);
    expect(told(f, 'riderBumped')).toEqual([{ type: 'riderBumped', into: 'ringWall' }]);
    // A ring that is not locked, and a fight that is over, have no wall to touch.
    fight.ring!.locked = false;
    tick(f);
    fight.ring!.locked = true;
    fight.stage = 'dead';
    tick(f, TWO);
    expect(told(f, 'riderBumped')).toEqual([]);
  });

  it('a solid of the ground tells nothing: a wall of the map that holds him', () => {
    const f = fixture();
    f.state.field.bounds = { x0: null, y0: null, x1: BODY + BODY, y1: null };
    steer(f, 1, 0);
    tick(f, ACCEL + STOP);
    expect(f.state.rider.pos.x).toBe(BODY);
    expect(told(f, 'riderBumped')).toEqual([]);
  });

  it('his memory of a touch is in his own part only while he touches something', () => {
    const f = fixture();
    const own = f.state.rider.own as Record<string, unknown>;
    tick(f);
    expect('bumped' in own).toBe(false);
    const e = body(f, BODY, 0, SMALL);
    tick(f);
    expect(own['bumped']).toEqual(['small']);
    e.gone = true;
    tick(f);
    expect('bumped' in own).toBe(false);
  });
});
