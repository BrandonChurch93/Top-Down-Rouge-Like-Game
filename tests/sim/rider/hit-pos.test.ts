// THE PLACE A HIT ON THE KNIGHT CAME FROM, THE SENDER'S PART (OWED O199; work/CONTRACT-3-ASKS.md N3, the scene
// builder's ask; the lead's yes of Dec 6, 2026, 9:00 PM MT, and his word of Dec 7, 2026, 3:37 AM MT: "O199s
// sender: YES, begin now. Red first"). The plan: his flinch is "away from the attacker"
// (game-plan/BALANCE-feel.md l.252, Knock on hit); the kit's request for the rider's item says of its angle
// "or from the hit's place" (kit/REQUESTS.md l.25, R9).
// The contract (the contract builder's 4b88ec4a; src/sim/contract/events.ts at `riderHit`, modules.ts at
// `RiderHit.pos`, hits.ts): "`pos` is the place the hit came from, on the state's ground, as the hit handed
// to rider.hurt names it (RiderHit.pos): the place of the body whose touch it was; for a mark or a shot,
// hitPlace(shape, x, y) of hits.ts, the one reading, at his place on the tick it lands. Absent where the hit
// names none"; "The rider sends it on as the event riderHit's `pos`, a pair of its own, and reads it for
// nothing else." Who: "the rider field's builder sends (src/sim/rider/index.ts, land and its two callers)".
// The keys' form, hitPlace on every shape and the guard riderHitPosStrays are held by the contract's
// tests/sim/contract/rider-hit-pos.test.ts; this file holds what the rider sends.
// No expected number is typed: a place is the body's own, or hitPlace of the contract at his place, and the
// sizes of the test's bodies and marks are settings of the plan.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { hashState, hitPlace, makeFixture, riderHitPosStrays, shapeBox, shapeHoled, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, Fixture, HazardShape, InputBody, RiderHit, SimEvent } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { classDamage, rider } from '../../../src/sim/rider/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { ROOT, body, hazard } from './helpers';
import { RIDE_LIMIT_MS, TEST_LIMIT_MS } from './ride-limit';

const HURT = settingNumber('rider_hurt_radius_L');
const BODY = settingNumber('rider_body_radius_L');
/** A length of this file's marks: the knight's width. */
const LONG = BODY + BODY;
/** Fills of this file's cone: no inner edge, cast along the x axis, a quarter turn to each side. No numbers of the game. */
const NONE = 0;
const QUARTER_TURN = Math.PI / 2;
/** The touches the ride of the real loop waits for: a count of the test, no number of the game. */
const WANTED = 5;
/** How many hits of this file's a pool must outlast: a count of the test, more than any test lands. */
const MANY = 100;

type Landed = Extract<SimEvent, { type: 'riderHit' }>;

/** A rider at tick 1 with a pool no hit of a test can empty. */
function bed(): Fixture {
  const f = makeFixture({ modules: { rider } });
  f.state.build.derived.maxHp = f.state.rider.maxHp + MANY * classDamage(f.state, f.ctx, 'Crushing');
  rider.regen(f.state, f.ctx);
  f.state.clock.tick = 1;
  return f;
}
/** Step 10 on this tick: the hits that landed in it. */
function strike(f: Fixture): Landed[] {
  rider.takeHits(f.state, f.ctx);
  return f.ctx.takeEvents().filter((e): e is Landed => e.type === 'riderHit');
}
/** The one hit that landed on this tick. */
function one(f: Fixture): Landed {
  const hits = strike(f);
  expect(hits.length).toBe(1);
  return hits[0]!;
}

/** The marks of this file, each laid so that it touches a knight at (x, y) and its place is not his. */
function marks(x: number, y: number): [string, AnyShape | HazardShape][] {
  const lane: AnyShape = { kind: 'capsule', x0: x - LONG, y0: y + HURT, x1: x + LONG, y1: y + HURT, r: LONG };
  const box = shapeBox(x - LONG, y - HURT, x + LONG, y - HURT, LONG);
  return [
    ['a blast (a circle)', { kind: 'circle', x: x + BODY, y, r: LONG }],
    ['a ring', { kind: 'ring', x: x + BODY, y, rInner: HURT, rOuter: LONG + LONG }],
    ['a cone (a sector)', { kind: 'sector', x: x - BODY, y, rInner: NONE, rOuter: LONG + LONG, dir: NONE, halfAngle: QUARTER_TURN }],
    ['a lane (a capsule)', lane],
    ['a beam (a box)', box],
    ['a lane with a hole away from him', shapeHoled(lane, shapeBox(x + LONG + LONG, y + HURT, x + LONG + LONG + LONG, y + HURT, HURT))],
  ];
}

describe('the plan and the contract', () => {
  it('the plan\'s line and the contract\'s words are as this file reads them', () => {
    expect(readFileSync(join(ROOT, 'game-plan', 'BALANCE-feel.md'), 'utf8')).toContain('away from the attacker');
    const events = readFileSync(join(ROOT, 'src', 'sim', 'contract', 'events.ts'), 'utf8').replace(/\s*\n\s*\*\s*/g, ' ');
    expect(events).toContain('the place of the body whose touch it was; for a mark or a shot, hitPlace(shape, x, y) of hits.ts');
    expect(events).toContain('at his place on the tick it lands');
  }, TEST_LIMIT_MS);
});

describe('riderHit.pos, as the rider sends it (O199)', () => {
  it('a body\'s touch: the place of the body whose touch it was, a pair of the event\'s own', () => {
    const f = bed();
    const r = f.state.rider.pos;
    const by = body(f, r.x + HURT / 2, r.y - HURT / 2);
    const stood = { x: by.pos.x, y: by.pos.y };
    const hit = one(f);
    expect(hit.attack).toBe('contact');
    expect(hit.from).toBe(by.id);
    expect(hit.pos).toEqual(stood);
    expect(riderHitPosStrays(hit)).toBe(false);
    // A pair of its own: the body walks on and the event's place stands.
    expect(hit.pos).not.toBe(by.pos);
    by.pos.x += LONG;
    expect(hit.pos).toEqual(stood);
  }, TEST_LIMIT_MS);

  it('a mark or a shot: hitPlace of its shape at his place, for every kind of shape, with an owner that stands, one that is gone and none', () => {
    for (const [name] of marks(NONE, NONE)) {
      for (const owner of ['none', 'stands', 'gone'] as const) {
        const f = bed();
        const r = f.state.rider.pos;
        const laid = marks(r.x, r.y).find(([n]) => n === name)![1];
        // The owner stands far off, where its touch does not reach: the place is the mark's, not its owner's.
        const by = owner === 'none' ? null : body(f, r.x + MANY * LONG, r.y, { contact: false, gone: owner === 'gone' });
        hazard(f, laid as AnyShape, 'Hit', by === null ? {} : { ownerId: by.id });
        const want = hitPlace(laid, r.x, r.y);
        const hit = one(f);
        expect([name, owner, hit.from]).toEqual([name, owner, by === null ? -1 : by.id]);
        expect([name, owner, hit.pos]).toEqual([name, owner, want]);
        expect([name, owner, hit.pos!.x !== r.x || hit.pos!.y !== r.y]).toEqual([name, owner, true]);
        expect(riderHitPosStrays(hit)).toBe(false);
      }
    }
    expect(marks(NONE, NONE).length).toBeGreaterThan(0);
  }, TEST_LIMIT_MS);

  it('at his place on the tick it lands: the same lane names another place for a knight who stands elsewhere', () => {
    const places: unknown[] = [];
    for (const along of [-BODY, BODY]) {
      const f = bed();
      const r = f.state.rider;
      const lane: AnyShape = { kind: 'capsule', x0: r.pos.x - LONG, y0: r.pos.y + HURT, x1: r.pos.x + LONG, y1: r.pos.y + HURT, r: LONG };
      r.pos = { x: r.pos.x + along, y: r.pos.y };
      r.prev = { x: r.pos.x, y: r.pos.y };
      hazard(f, lane);
      const hit = one(f);
      expect(hit.pos).toEqual(hitPlace(lane, r.pos.x, r.pos.y));
      // The foot of his place on the lane's middle line: the line's own y.
      expect(hit.pos!.y).toBe(lane.y0);
      places.push(hit.pos);
    }
    expect(places[0]).not.toEqual(places[1]);
  }, TEST_LIMIT_MS);

  it('a hit handed to rider.hurt: its place is sent on, a pair of the event\'s own; with none the key is left out', () => {
    const f = bed();
    const r = f.state.rider.pos;
    const raw = classDamage(f.state, f.ctx, 'Hit');
    const from = { x: r.x - LONG, y: r.y + LONG };
    const handed: RiderHit = { class: 'Hit', raw, attack: 'a shove', from: -1, contact: false, pos: from };
    expect(rider.hurt(f.state, f.ctx, handed).landed).toBe(true);
    const hit = f.ctx.takeEvents().filter((e): e is Landed => e.type === 'riderHit')[0]!;
    expect(hit.pos).toEqual({ x: r.x - LONG, y: r.y + LONG });
    expect(hit.pos).not.toBe(from);
    from.x += LONG;
    expect(hit.pos).toEqual({ x: r.x - LONG, y: r.y + LONG });
    expect(riderHitPosStrays(hit)).toBe(false);

    const g = bed();
    expect(rider.hurt(g.state, g.ctx, { class: 'Hit', raw, attack: 'a shove', from: -1, contact: false }).landed).toBe(true);
    const bare = g.ctx.takeEvents().filter((e): e is Landed => e.type === 'riderHit')[0]!;
    expect('pos' in bare).toBe(false);
    expect(riderHitPosStrays(bare)).toBe(false);
  }, TEST_LIMIT_MS);

  it('the place is read for nothing else: a hit with a place and the same hit with none leave the same state', () => {
    const hashes: string[] = [];
    for (const named of [true, false]) {
      const f = bed();
      const r = f.state.rider.pos;
      const hit: RiderHit = { class: 'Hit', raw: classDamage(f.state, f.ctx, 'Hit'), attack: 'a shove', from: -1, contact: false };
      if (named) hit.pos = { x: r.x - LONG, y: r.y + LONG };
      expect(rider.hurt(f.state, f.ctx, hit).landed).toBe(true);
      hashes.push(hashState(f.state));
    }
    expect(hashes[0]).toBe(hashes[1]);
  }, TEST_LIMIT_MS);

  it('in the real loop: every touch that lands on a knight who stands in the wave names a place within the reach of the body that touched him, and no place strays', () => {
    const row = data.level(start.level);
    const sim = createSim({ ...start, firstRun: false }, BED_SEEDS[0], 'computer', buildModules());
    const state = sim.state;
    const bot = new EveryTickRider(BED_SEEDS[0]);
    let steered = false;
    let touches = 0;
    const cap = ticksOf(row.lengthS);
    for (let steps = 0; state.run.end === null && steps < cap && touches < WANTED; steps++) {
      state.rider.hp = state.rider.maxHp;
      let inputs: InputBody[] = bot.inputs(state);
      // He steers once (the start's safety ends with his first steer, addendum 042) and then stands.
      if (steered) inputs = inputs.map((i) => (i.type === 'steer' ? { ...i, x: NONE, y: NONE } : i));
      else steered = inputs.some((i) => i.type === 'steer' && (i.x !== NONE || i.y !== NONE));
      for (const e of sim.step(inputs).events) {
        if (e.type !== 'riderHit') continue;
        expect(riderHitPosStrays(e)).toBe(false);
        if (e.attack !== 'contact') continue;
        touches += 1;
        const by = state.enemies.find((x) => x.id === e.from);
        expect(e.pos).toBeDefined();
        if (by === undefined) continue;
        const dx = e.pos!.x - state.rider.pos.x;
        const dy = e.pos!.y - state.rider.pos.y;
        const reach = by.radius + HURT;
        expect(dx * dx + dy * dy).toBeLessThanOrEqual(reach * reach);
      }
    }
    expect(touches).toBe(WANTED);
  }, RIDE_LIMIT_MS);
});
