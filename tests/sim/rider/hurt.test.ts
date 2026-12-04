// S2 of work/PHASE-1-MAP.md, 3.8: incoming damage (the worked example of check_build_output.txt, the armour
// floor, the Crushing cap), the two rider-wide timers of ruling O13 (a test for each), the one new
// overlay_safety_s of J24, the swept test against the fastest shot the data holds, the model's way of
// ruling O10 (on and off), and ruling O11 (no healing at zero health). No expected number is typed.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { MODEL_WAY_STREAM, makeFixture, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { DamageClass, Fixture, RiderHit, RunStart } from '../../../src/sim/contract/index';
import { classDamage, rider } from '../../../src/sim/rider/index';
import { ROOT, body, exactCase, hazard, planTables } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const fixture = (start: Partial<RunStart> = {}, seed = 1): Fixture => makeFixture({ modules: { rider }, start, seed });
const hitOf = (raw: number, cls: DamageClass = 'Hit', contact = false): RiderHit => ({ class: cls, raw, attack: 'test-attack', from: -1, contact });
const SAFETY = ticksOf(settingNumber('safety_after_hit_s'));
const CONTACT = ticksOf(settingNumber('contact_damage_interval_s'));
/** Give the rider a pool no test hit can empty, through the build as the weapons module would. */
function deepPool(f: Fixture, hits: number, raw: number): void {
  f.state.build.derived.maxHp = f.state.rider.maxHp + hits * raw;
  rider.regen(f.state, f.ctx);
}

describe('incoming damage (BALANCE-build.md l.41)', () => {
  it('the worked example of the plan\'s build check: raw minus armour', () => {
    const line = readFileSync(join(ROOT, 'game-plan', 'model', 'check_build_output.txt'), 'utf8').split('\n').find((l) => l.includes('incoming minus'))!;
    const m = /(\d+)HP max, ([\d.]+)HP incoming minus ([\d.]+)HP armour becomes ([\d.]+)HP/.exec(line)!;
    const [maxHp, raw, armour, becomes] = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
    const f = fixture();
    f.state.build.derived.maxHp = maxHp;
    f.state.build.derived.armour = armour;
    f.state.clock.tick = 1;
    const result = rider.hurt(f.state, f.ctx, hitOf(raw));
    expect(result.landed).toBe(true);
    expect(result.waived).toBe(false);
    expect(result.taken).toBeCloseTo(becomes, 12);
    expect(f.state.rider.maxHp).toBe(maxHp);
    expect(f.state.rider.hp).toBeCloseTo(maxHp - becomes, 12);
    expect(f.state.stats.hitsTaken).toBe(1);
    expect(f.state.stats.lostByMinute[f.state.clock.minute]).toBeCloseTo(becomes, 12);
    const hit = f.ctx.takeEvents().find((e) => e.type === 'riderHit')!;
    expect(hit).toMatchObject({ type: 'riderHit', class: 'Hit', raw, taken: result.taken, from: -1 });
  });

  it('armour never takes a hit under armour_floor_share of it', () => {
    const f = fixture();
    const raw = classDamage(f.state, f.ctx, 'Graze');
    f.state.build.derived.armour = settingNumber('armour_cap');
    expect(settingNumber('armour_cap')).toBeGreaterThan(raw * (1 - settingNumber('armour_floor_share')));
    f.state.clock.tick = 1;
    expect(rider.hurt(f.state, f.ctx, hitOf(raw, 'Graze')).taken).toBe(raw * settingNumber('armour_floor_share'));
  });

  it('a Crushing attack takes at most crushing_cap_share of maximum health; another class takes it all', () => {
    const f = fixture();
    const raw = f.state.rider.maxHp;
    f.state.clock.tick = 1;
    expect(rider.hurt(f.state, f.ctx, hitOf(raw, 'Crushing')).taken).toBe(f.state.rider.maxHp * settingNumber('crushing_cap_share'));
    expect(f.state.rider.hp).toBeGreaterThan(0);
    const g = fixture();
    g.state.clock.tick = 1;
    expect(rider.hurt(g.state, g.ctx, hitOf(raw, 'Heavy')).taken).toBe(raw);
    expect(g.state.rider.hp).toBe(0);
  });

  it('a class\'s raw damage is its setting on the first level, and rises by the level and land steps', () => {
    const f = fixture();
    for (const [cls, name] of [['Graze', 'graze'], ['Hit', 'hit'], ['Heavy', 'heavy'], ['Crushing', 'crushing']] as const) {
      expect(classDamage(f.state, f.ctx, cls)).toBe(settingNumber(name));
    }
    f.state.meta.level = { land: f.state.meta.level.land + 1, level: f.state.meta.level.level + 1 };
    expect(classDamage(f.state, f.ctx, 'Hit')).toBeCloseTo(settingNumber('hit') * (1 + settingNumber('level_dmg_step')) * (1 + settingNumber('land_dmg_step')), 12);
  });
});

describe('ruling O13: the rider-wide timer of safety_after_hit_s (any landed hit)', () => {
  it('no second hit of any kind lands inside it; the first tick after it one lands', () => {
    const f = fixture();
    const raw = classDamage(f.state, f.ctx, 'Graze');
    deepPool(f, 3, raw);
    const start = 1;
    f.state.clock.tick = start;
    expect(rider.hurt(f.state, f.ctx, hitOf(raw, 'Graze')).landed).toBe(true);
    expect(f.state.rider.safetyUntil).toBe(start + SAFETY);
    const hp = f.state.rider.hp;
    for (let t = start; t < start + SAFETY; t++) {
      f.state.clock.tick = t;
      expect(rider.hurt(f.state, f.ctx, hitOf(raw, 'Graze')), `tick ${t}`).toEqual({ landed: false, taken: 0, waived: false });
      expect(rider.hurt(f.state, f.ctx, hitOf(raw, 'Heavy', true)).landed).toBe(false);
    }
    expect(f.state.rider.hp).toBe(hp);
    expect(f.state.stats.hitsTaken).toBe(1);
    f.state.clock.tick = start + SAFETY;
    expect(rider.hurt(f.state, f.ctx, hitOf(raw, 'Graze')).landed).toBe(true);
    expect(f.state.stats.hitsTaken).toBe(2);
  });

  it('a hit that does not land starts no window', () => {
    const f = fixture();
    f.state.rider.safetyUntil = SAFETY;
    f.state.clock.tick = 1;
    rider.hurt(f.state, f.ctx, hitOf(classDamage(f.state, f.ctx, 'Graze'), 'Graze'));
    expect(f.state.rider.safetyUntil).toBe(SAFETY);
    expect(f.state.rider.contactUntil).toBe(0);
  });
});

describe('ruling O13: the rider-wide timer of contact_damage_interval_s (between landed body hits)', () => {
  it('a landed body hit starts it; a hit that is no touch does not', () => {
    const f = fixture();
    const raw = classDamage(f.state, f.ctx, 'Graze');
    deepPool(f, 2, raw);
    f.state.clock.tick = 1;
    rider.hurt(f.state, f.ctx, hitOf(raw, 'Graze'));
    expect(f.state.rider.contactUntil).toBe(0);
    f.state.clock.tick = 1 + SAFETY;
    rider.hurt(f.state, f.ctx, hitOf(raw, 'Graze', true));
    expect(f.state.rider.contactUntil).toBe(1 + SAFETY + CONTACT);
  });

  it('with the other timer set aside: no second body hit inside it, from this body or another, while a strike lands', () => {
    const f = fixture();
    const raw = classDamage(f.state, f.ctx, 'Graze');
    deepPool(f, 4, raw);
    const first = body(f, 0, 0);
    const second = body(f, 0, 0);
    const start = 1;
    f.state.clock.tick = start;
    expect(rider.hurt(f.state, f.ctx, { ...hitOf(raw, 'Graze', true), from: first.id }).landed).toBe(true);
    for (let t = start; t < start + CONTACT; t++) {
      f.state.clock.tick = t;
      f.state.rider.safetyUntil = 0; // only the contact interval is under test
      expect(rider.hurt(f.state, f.ctx, { ...hitOf(raw, 'Graze', true), from: first.id }).landed, `tick ${t}`).toBe(false);
      expect(rider.hurt(f.state, f.ctx, { ...hitOf(raw, 'Graze', true), from: second.id }).landed, `tick ${t}`).toBe(false);
    }
    expect(f.state.stats.hitsTaken).toBe(1);
    // A strike that is no touch is not held by the contact interval.
    f.state.rider.safetyUntil = 0;
    expect(rider.hurt(f.state, f.ctx, hitOf(raw, 'Graze')).landed).toBe(true);
    f.state.clock.tick = start + CONTACT;
    f.state.rider.safetyUntil = 0;
    expect(rider.hurt(f.state, f.ctx, { ...hitOf(raw, 'Graze', true), from: second.id }).landed).toBe(true);
  });

  it('step 10: a crowd standing on the rider lands one body hit for each window of the two timers', () => {
    const f = fixture();
    const raw = classDamage(f.state, f.ctx, 'Hit');
    const period = Math.max(SAFETY, CONTACT);
    const windows = SAFETY + CONTACT; // a count of windows to ride through, made of the data's own ticks
    deepPool(f, windows + 1, raw);
    for (const _ of [0, 1, 2]) body(f, 0, 0);
    const last = windows * period;
    for (let t = 1; t <= last; t++) {
      f.state.clock.tick = t;
      rider.takeHits(f.state, f.ctx);
    }
    expect(f.state.stats.hitsTaken).toBe(Math.floor((last - 1) / period) + 1);
    const hits = f.ctx.takeEvents().filter((e) => e.type === 'riderHit');
    expect(hits.length).toBe(f.state.stats.hitsTaken);
    expect(hits.every((e) => e.type === 'riderHit' && e.taken === raw && e.attack === 'contact')).toBe(true);
  });

  it('a body touches at its radius plus rider_hurt_radius_L, and not past it; a body without contact never', () => {
    const reach = settingNumber('rider_hurt_radius_L');
    const size = settingNumber('rider_body_radius_L');
    const near = fixture();
    body(near, size + reach, 0, { radius: size });
    near.state.clock.tick = 1;
    rider.takeHits(near.state, near.ctx);
    expect(near.state.stats.hitsTaken).toBe(1);
    const far = fixture();
    body(far, size + reach + reach, 0, { radius: size });
    body(far, 0, 0, { contact: false });
    body(far, 0, 0, { gone: true });
    far.state.clock.tick = 1;
    rider.takeHits(far.state, far.ctx);
    expect(far.state.stats.hitsTaken).toBe(0);
  });
});

describe('the safety when the rewards close (exact-rules D8, J24)', () => {
  it('J24 names the window of overlay_safety_s', () => {
    const m = /One new ([\d.]+) s safety window/.exec(exactCase('J24')[3]!)!;
    expect(Number(m[1])).toBe(settingNumber('overlay_safety_s'));
  });

  it('one new overlay_safety_s from the tick live play goes on; no hit lands inside it', () => {
    const f = fixture();
    const window = ticksOf(settingNumber('overlay_safety_s'));
    const at = SAFETY + CONTACT;
    f.state.clock.tick = at;
    // A chest and a hand in a chain: the loop calls rewardsClosed once, after the last of them.
    rider.rewardsClosed(f.state, f.ctx);
    expect(f.state.rider.safetyUntil).toBe(at + window);
    body(f, 0, 0);
    for (let t = at; t < at + window; t++) {
      f.state.clock.tick = t;
      rider.takeHits(f.state, f.ctx);
    }
    expect(f.state.stats.hitsTaken).toBe(0);
    f.state.clock.tick = at + window;
    rider.takeHits(f.state, f.ctx);
    expect(f.state.stats.hitsTaken).toBe(1);
  });

  it('it does not shorten a longer safety that stands, and it does not stack', () => {
    const f = fixture();
    const window = ticksOf(settingNumber('overlay_safety_s'));
    f.state.clock.tick = 1;
    rider.rewardsClosed(f.state, f.ctx);
    rider.rewardsClosed(f.state, f.ctx);
    expect(f.state.rider.safetyUntil).toBe(1 + window);
    f.state.rider.safetyUntil = 1 + window + window;
    rider.rewardsClosed(f.state, f.ctx);
    expect(f.state.rider.safetyUntil).toBe(1 + window + window);
  });

  it('Pause gives none: with no call of rewardsClosed no step of the rider moves the safety', () => {
    const f = fixture();
    f.state.clock.tick = SAFETY;
    rider.move(f.state, f.ctx);
    rider.takeHits(f.state, f.ctx);
    rider.regen(f.state, f.ctx);
    rider.death(f.state, f.ctx);
    expect(f.state.rider.safetyUntil).toBe(0);
  });
});

describe('the swept test (FEEL l.98, l.418: no shot passes through the rider between two ticks)', () => {
  const table = planTables('BALANCE-feel').find((t) => t.header.includes('Speed (L/s)') && t.rows.some((r) => r[0]!.includes('bolt')))!;
  const speedAt = table.header.indexOf('Speed (L/s)');
  /** The fastest thing the data holds: the largest number of the table's speed column. */
  const fastest = Math.max(...table.rows.flatMap((r) => r[speedAt]!.split('/').map((s) => Number(s.trim()))));
  const travel = fastest * stepSeconds();
  const reach = settingNumber('rider_hurt_radius_L');

  it('the fastest shot travels farther in one tick than the rider\'s hurt circle is wide', () => {
    expect(Number.isFinite(fastest)).toBe(true);
    expect(travel).toBeGreaterThan(2 * reach);
  });

  it('a point shot flying through him from afar hits, though no end of any tick\'s flight lies in his circle', () => {
    const f = fixture();
    // Starts half a step off the step's grid, so the two ends nearest him are each half a step away.
    let x = -(SAFETY + 0.5) * travel;
    const shot = hazard(f, { kind: 'capsule', x0: x, y0: 0, x1: x, y1: 0, r: 0 });
    let landedAt = -1;
    for (let t = 1; t <= 2 * SAFETY + 2 && landedAt < 0; t++) {
      f.state.clock.tick = t;
      shot.shape = { kind: 'capsule', x0: x, y0: 0, x1: x + travel, y1: 0, r: 0 };
      x += travel;
      // The end-point test alone would miss him on every tick.
      expect(Math.abs(x)).toBeGreaterThan(reach);
      rider.takeHits(f.state, f.ctx);
      if (f.state.stats.hitsTaken > 0) landedAt = t;
    }
    expect(landedAt).toBe(SAFETY + 1);
    expect(shot.phase).toBe('spent');
    expect(f.state.rider.hp).toBe(f.state.rider.maxHp - classDamage(f.state, f.ctx, 'Hit'));
  });

  it('it grazes at the sum of the radii and misses just past it', () => {
    const graze = fixture();
    hazard(graze, { kind: 'capsule', x0: -travel / 2, y0: reach, x1: travel / 2, y1: reach, r: 0 });
    graze.state.clock.tick = 1;
    rider.takeHits(graze.state, graze.ctx);
    expect(graze.state.stats.hitsTaken).toBe(1);
    const miss = fixture();
    hazard(miss, { kind: 'capsule', x0: -travel / 2, y0: reach + reach, x1: travel / 2, y1: reach + reach, r: 0 });
    miss.state.clock.tick = 1;
    rider.takeHits(miss.state, miss.ctx);
    expect(miss.state.stats.hitsTaken).toBe(0);
  });

  it('a rider riding across a shot\'s line between two ticks is hit as well', () => {
    const f = fixture();
    const r = f.state.rider;
    // He was a step to the left and is a step to the right of a point that stands still.
    r.prev = { x: -travel, y: 0 };
    r.pos = { x: travel, y: 0 };
    hazard(f, { kind: 'capsule', x0: 0, y0: 0, x1: 0, y1: 0, r: 0 });
    f.state.clock.tick = 1;
    rider.takeHits(f.state, f.ctx);
    expect(f.state.stats.hitsTaken).toBe(1);
  });

  it('a tell cannot hurt; a pool stays and a shot is spent; a hazard may carry its own raw', () => {
    const f = fixture();
    const raw = classDamage(f.state, f.ctx, 'Graze');
    const tell = hazard(f, { kind: 'circle', x: 0, y: 0, r: reach }, 'Heavy', { phase: 'tell' });
    f.state.clock.tick = 1;
    rider.takeHits(f.state, f.ctx);
    expect(f.state.stats.hitsTaken).toBe(0);
    tell.phase = 'spent';
    const pool = hazard(f, { kind: 'circle', x: 0, y: 0, r: reach }, 'Heavy', { once: false, own: { raw } });
    rider.takeHits(f.state, f.ctx);
    expect(pool.phase).toBe('live');
    expect(f.state.rider.hp).toBe(f.state.rider.maxHp - raw);
  });
});

describe('ruling O10: the riders\' "model\'s way"', () => {
  const HITS = SAFETY * CONTACT; // a count of attacks made of the data's own ticks
  /** The same attacks, each on a tick the timers leave free: a strike, a touch, a strike ... */
  function attacks(f: Fixture): { landed: number; waived: number } {
    const raw = classDamage(f.state, f.ctx, 'Graze');
    deepPool(f, HITS, raw);
    let landed = 0;
    let waived = 0;
    for (let i = 0; i < HITS; i++) {
      f.state.clock.tick = 1 + i * (SAFETY + CONTACT);
      const result = rider.hurt(f.state, f.ctx, hitOf(raw, 'Graze', i % 2 === 1));
      if (result.landed) landed += 1;
      if (result.waived) waived += 1;
      expect(result.landed && result.waived).toBe(false);
      if (result.waived) expect(result.taken).toBe(0);
    }
    return { landed, waived };
  }

  it('off (a rider of the game): the stream is never drawn and no hit is waived', () => {
    const f = fixture({ modelWay: false });
    const got = attacks(f);
    body(f, 0, 0);
    hazard(f, { kind: 'circle', x: 0, y: 0, r: 0 });
    f.state.clock.tick += SAFETY + CONTACT;
    rider.takeHits(f.state, f.ctx);
    expect(f.ctx.stream(MODEL_WAY_STREAM).draws).toBe(0);
    expect(got).toEqual({ landed: HITS, waived: 0 });
  });

  it('on: one draw for each attack the timers let through; those under the dodge share are waived and said so', () => {
    const f = fixture({ modelWay: true });
    const got = attacks(f);
    expect(f.ctx.stream(MODEL_WAY_STREAM).draws).toBe(HITS);
    // The same draws, taken apart from the rider on a fixture of the same seed.
    const twin = fixture({ modelWay: true }).ctx.stream(MODEL_WAY_STREAM);
    let waived = 0;
    for (let i = 0; i < HITS; i++) if (twin.next() < settingNumber(i % 2 === 1 ? 'dodge_contact' : 'dodge_tell')) waived += 1;
    expect(got).toEqual({ landed: HITS - waived, waived });
    expect(waived).toBeGreaterThan(0);
    expect(waived).toBeLessThan(HITS);
    expect(f.state.stats.hitsTaken).toBe(HITS - waived);
  });

  it('on: a hit the safety window turns away draws nothing, and a waived hit starts no window', () => {
    const f = fixture({ modelWay: true });
    const raw = classDamage(f.state, f.ctx, 'Graze');
    deepPool(f, HITS, raw);
    const stream = f.ctx.stream(MODEL_WAY_STREAM);
    let tick = 1;
    let result = rider.hurt(f.state, f.ctx, hitOf(raw, 'Graze'));
    for (; !result.waived && tick < HITS * SAFETY; tick += SAFETY) {
      f.state.clock.tick = tick;
      result = rider.hurt(f.state, f.ctx, hitOf(raw, 'Graze'));
      if (result.landed) {
        const before = stream.draws;
        expect(rider.hurt(f.state, f.ctx, hitOf(raw, 'Graze')).waived).toBe(false);
        expect(stream.draws).toBe(before);
      }
    }
    expect(result.waived).toBe(true);
    expect(f.state.rider.safetyUntil).toBeLessThanOrEqual(f.state.clock.tick);
  });

  it('each kind of attack is counted apart and dodged by its own share: a touch, a wave\'s strike, a boss\'s, a lord\'s', () => {
    const f = fixture({ modelWay: true });
    const raw = classDamage(f.state, f.ctx, 'Graze');
    deepPool(f, (HITS + 1) * (SAFETY + CONTACT), raw);
    const boss = body(f, f.state.view.w, 0, { owner: 'boss', form: 'boss', hpClass: 'Boss', contact: false });
    const lord = body(f, f.state.view.w, 0, { owner: 'boss', form: 'boss', hpClass: 'Lord', contact: false });
    const makers = [
      { kind: 'contact', setting: 'dodge_contact', hit: hitOf(raw, 'Graze', true) },
      { kind: 'tell', setting: 'dodge_tell', hit: hitOf(raw, 'Graze') },
      { kind: 'boss', setting: 'dodge_boss', hit: { ...hitOf(raw, 'Graze'), from: boss.id } },
      { kind: 'lord', setting: 'dodge_lord', hit: { ...hitOf(raw, 'Graze'), from: lord.id } },
    ] as const;
    const twin = fixture({ modelWay: true }).ctx.stream(MODEL_WAY_STREAM);
    const want = { contact: 0, tell: 0, boss: 0, lord: 0 };
    for (let i = 0; i < makers.length * HITS; i++) {
      const m = makers[i % makers.length]!;
      f.state.clock.tick = 1 + i * (SAFETY + CONTACT);
      const result = rider.hurt(f.state, f.ctx, m.hit);
      const waived = twin.next() < settingNumber(m.setting);
      if (waived) want[m.kind] += 1;
      expect(result.waived, `attack ${i}, ${m.kind}`).toBe(waived);
    }
    const kinds = (f.state.rider.own as unknown as { kinds: Record<string, { met: number; turned: number; waived: number; landed: number }> }).kinds;
    for (const m of makers) {
      expect(kinds[m.kind]).toEqual({ met: HITS, turned: 0, waived: want[m.kind], landed: HITS - want[m.kind] });
    }
    // A boss's hit shape in step 10 is a boss's attack as well.
    f.state.clock.tick += SAFETY + CONTACT;
    hazard(f, { kind: 'circle', x: 0, y: 0, r: 0 }, 'Graze', { owner: 'boss', ownerId: boss.id });
    rider.takeHits(f.state, f.ctx);
    expect(kinds['boss']!.met).toBe(HITS + 1);
  });
});
