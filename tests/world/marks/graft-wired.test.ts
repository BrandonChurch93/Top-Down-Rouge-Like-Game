// THE SEAM OF CROSSED GRAFT ON THE SENTINEL'S OWN FIGHT (the keeper's row O1835; owed by graft-seam.test.ts:
// "the seam of the Sentinel's own fight ridden through a crossing (a wired test, owed)").
//
// graft-seam.test.ts holds the painter and the scene's listing with a ground LAID BY HAND. This file asks
// the same of the seam the Hollow Sentinel's own Crossed Graft locks (src/sim/boss/breaker-la2.ts), on the
// boss's fixture with the rules' own hand: the Quake Stomp's recovery ends, the seam is locked, the rider is
// ridden out through it and back, as tests/sim/boss/breaker-la2.test.ts rides him (its `offered` and its
// rides, said again here: the rider on the ring's middle, the Sentinel two body widths west of it).
//
// THE LAW ASKED, on every tick from the lock to the fill's end:
//   - WIRED: the scene lists ONE `warning` of the look for the one ground of the word, its two ends, its
//     ticks, its side and its state the ground's own; none once the fill has ended; none at any tick where
//     the marks are not named;
//   - BEFORE THE CROSSING (game-plan/boss-cards/LA2-blackwood-weald.md l.32 "light the nearer side's ticks
//     first"): the register's painter lays dashes on the seam's line and ticks on both sides; the off-white
//     stands in the ticks of the side the rider stood on at the lock and in none of the far side's; no arrow;
//   - CROSSED (l.33 "the far ticks turn into return arrows"), from the very tick the rules say it: an arrow
//     for each dash on the far side and no tick there; none on the near side;
//   - RETURNED: no arrow; ticks on both sides, the off-white in every one;
//   - the three states are all ridden, in that order.
//   - THE ROOTS (the keeper's row O3450, the same card's l.33) are no sign of the seam: an item that bears
//     the word `roots` is laid whole and laid less the word; the whole lay holds every part of the bare one
//     (a root takes none of the seam's), and the signs above are counted on the bare lay.
// NOT ASKED: the look (a still of the game's page is owed: no look is called finished); the roots' own
// shape (graft-roots.test.ts, with lists laid by hand).
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { levels } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { SEAM_KIND, SEAM_STATES, crossedGraft } from '../../../src/sim/boss/breaker-la2';
import { groundsOf } from '../../../src/sim/contract/index';
import type { FightGround, LevelId, Vec } from '../../../src/sim/contract/index';
import { ANY, lookFor, unregister } from '../../../src/world/index';
import { MARK_ROWS, installMarks } from '../../../src/world/marks/index';
import { GRAFT_SEAM, NEUTRAL } from '../../../src/world/marks/numbers';
import { NEAR, bossBody, bossFixture, enter, own, rideTo, tick, until } from '../../sim/boss/helpers';
import type { BossFixture } from '../../sim/boss/helpers';
import { recorder, type Part } from './raster';
import { RIDE_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

const EPS = 1e-9;
const [CROSSED, RETURNED] = SEAM_STATES;

const marksOff = (): void => {
  for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY);
};
afterEach(marksOff);

/** The Hollow Sentinel in its ring: the first plain Breaker of the signature's land (breaker-la2.test.ts, `sentinel`). */
function sentinel(): BossFixture {
  const land = crossedGraft().land;
  for (const lv of levels.find((l) => l.number === land)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && x.strongerForm !== true);
    if (fight < 0) continue;
    const f = bossFixture({ level: `LA${land}.${lv.level}` as LevelId });
    enter(f, fight);
    return f;
  }
  throw new Error(`land ${land} has no plain Breaker`);
}

/** The seam offered east of the rider: he on the ring's middle, the Sentinel two body widths west (breaker-la2.test.ts, `endQuake`, `offered`). */
function offered(f: BossFixture): { rider: Vec; mid: Vec } {
  const ring = f.state.boss!.ring!;
  const rider = { x: ring.x, y: ring.y };
  until(f, () => own(f).phase === 'recovery' && own(f).attack === 'quake' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the Quake Stomp\'s recovery');
  const b = bossBody(f);
  const at = { x: ring.x - 4 * b.radius, y: ring.y };
  b.pos = { ...at };
  b.prev = { ...at };
  rideTo(f, rider);
  tick(f);
  expect(own(f).phase).toBe('sign');
  return { rider, mid: { x: rider.x + f.data.number('sentinel.graft.reach_L'), y: rider.y } };
}

interface Read { dashes: number; ticks: [number, number]; lit: [number, number]; arrows: [number, number] }
/** What the painter laid, counted by shape, colour and the side of the seam's line it lies on (the side 1, then the side -1). */
function read(g: FightGround, parts: readonly Part[]): Read {
  if (g.shape.kind !== 'capsule') throw new Error('the seam is no line');
  const s = g.shape;
  const len = Math.hypot(s.x1 - s.x0, s.y1 - s.y0);
  const r: Read = { dashes: 0, ticks: [0, 0], lit: [0, 0], arrows: [0, 0] };
  for (const p of parts) {
    const off = ((s.x1 - s.x0) * (p.y - s.y0) - (s.y1 - s.y0) * (p.x - s.x0)) / len;
    const dark = p.colour === NEUTRAL.outer;
    expect(dark || p.colour === NEUTRAL.inner, 'a colour of the neutral cue').toBe(true);
    const side = off > 0 ? 0 : 1;
    if (p.shape === 'tri') { if (dark) r.arrows[side] += 1; }
    else if (Math.abs(off) < EPS) { if (dark) r.dashes += 1; }
    else if (dark) r.ticks[side] += 1;
    else r.lit[side] += 1;
  }
  return r;
}

describe('the two words of the seam', () => {
  it('the marks\' word of the look is the role\'s word of the ground', () => {
    expect(GRAFT_SEAM.look).toBe(SEAM_KIND);
  });
});

it('braids where the horse leaves the seam, not where it first touches the extended axis beyond the tip', () => {
  const f = sentinel();
  const { mid } = offered(f);
  const model = new SceneModel();
  installMarks();
  model.tick(f.state, []);
  const n = f.data.number;
  const reach = n('rider_body_radius_L') + .05;
  const past = n('sentinel.graft.seam_L') / 2 + .25;
  const ride = (x: number, y: number) => {
    const p = f.state.rider.pos;
    const count = Math.ceil(Math.hypot(x - p.x, y - p.y) * f.data.stepHz / n('knight_ride_speed_L_s'));
    const start = { ...p };
    for (let i = 1; i <= count; i++) {
      rideTo(f, i === count ? { x, y } : { x: start.x + (x - start.x) * i / count, y: start.y + (y - start.y) * i / count });
      tick(f);
      model.tick(f.state, []);
    }
  };
  ride(mid.x + reach, mid.y);
  ride(mid.x + reach, mid.y + past);
  ride(mid.x, mid.y + past);
  ride(mid.x, mid.y);
  ride(mid.x - reach, mid.y);
  const seam = model.list(f.state, 1).find(it => it.kind === 'warning' && it.look === GRAFT_SEAM.look)!;
  expect(seam.state).toBe(RETURNED);
  const rec = recorder(1 / 32, f.state.clock.tick);
  lookFor('warning', GRAFT_SEAM.look, '')!(seam, rec.sink);
  // The two inner joints of the braid lie on opposite sides of the crossing.
  const bend = GRAFT_SEAM.tickLongL;
  const joints = rec.parts.filter(p => p.shape === 'disc' && p.colour === NEUTRAL.outer &&
    Math.abs(Math.abs(p.x - mid.x) - .63 * bend) < EPS);
  expect(joints.map(p => p.y - mid.y).sort((a, b) => a - b)).toEqual([expect.closeTo(-bend), expect.closeTo(bend)]);
});

it('LA2.10: two neutral shoots grow from the Dread Sentinel’s hands without occupying the crossing', () => {
  const f = bossFixture({ level: 'LA2.10' });
  enter(f, 1);
  const { mid } = offered(f);
  const boss = bossBody(f);
  const model = new SceneModel();
  installMarks();
  boss.prev = { x: boss.pos.x - .04, y: boss.pos.y + .02 };
  model.tick(f.state, []);
  const items = model.list(f.state, .5);
  const seam = items.find(it => it.kind === 'warning' && it.look === GRAFT_SEAM.look)!;
  const sentinel = items.find(it => it.kind === 'enemy' && it.id === boss.id)!;
  expect(seam.from).toEqual({ x: sentinel.x, y: sentinel.y });
  expect(seam.facing).toBe(sentinel.facing);
  const paint = (now: number, facing: 1 | -1, from?: Vec) => {
    const rec = recorder(1 / 32, now);
    lookFor('warning', GRAFT_SEAM.look, '')!({ ...seam, from, facing }, rec.sink);
    return rec.parts;
  };
  const shoots = (now: number, facing: 1 | -1 = 1) => {
    const parts = paint(now, facing, boss.pos);
    for (const p of paint(now, facing)) {
      const i = parts.findIndex(q => JSON.stringify(q) === JSON.stringify(p));
      expect(i).toBeGreaterThanOrEqual(0);
      parts.splice(i, 1);
    }
    return parts;
  };
  const start = shoots(seam.since!);
  expect(start.filter(p => p.colour === NEUTRAL.outer)).toHaveLength(2);
  expect(start.some(p => p.x < boss.pos.x)).toBe(true);
  expect(start.some(p => p.x > boss.pos.x)).toBe(true);
  expect(shoots(seam.since!, -1)[0]!.x).toBeGreaterThan(boss.pos.x);
  const grown = shoots(seam.until! - 1);
  expect(grown.length).toBeGreaterThan(start.length);
  for (const p of grown) {
    expect([NEUTRAL.outer, NEUTRAL.inner]).toContain(p.colour);
    expect(Math.hypot(p.x - mid.x, p.y - mid.y)).toBeGreaterThan(f.data.number('sentinel.graft.seam_L') / 2);
  }
  expect(shoots(seam.until!)).toHaveLength(0);
});

describe('wired: the seam the Hollow Sentinel\'s own Crossed Graft locks, ridden out through it and back (the boss\'s fixture, the rules\' own hand)', () => {
  /**
   * The ride. `rooted`: the crossed seam's item bears a root, from the seam's middle to the rider (MADE here:
   * this tree's scene hands none; the cut of the tenth hands the word `roots` on the seam's item, the
   * prober's read of Dec 13, 2026, 3:30 AM MT on 099925c5: the contract's l.1193, the scene's model l.6206).
   */
  const wired = (rooted: boolean): void => {
    const f = sentinel();
    const n = f.data.number;
    const model = new SceneModel();
    const { rider, mid } = offered(f);
    const seen: string[] = [];
    let pictures = 0;
    /** The parts the made root added, over the crossed ticks. */
    let rootParts = 0;
    /** One tick's picture, held to the rules' ground of the same tick. */
    const look = (): void => {
      model.tick(f.state, []);
      const said = groundsOf(f.state.boss).filter((g) => g.kind === SEAM_KIND);
      const listed = (): WorldItem[] => model.list(f.state, 0).filter((it) => it.kind === 'warning' && it.look === GRAFT_SEAM.look).map((it) => ({ ...it }) as WorldItem);
      const what = `tick ${f.state.clock.tick}`;
      marksOff();
      expect(listed(), `${what}: the marks not named`).toHaveLength(0);
      installMarks();
      const got = listed();
      expect(got, what).toHaveLength(said.length);
      if (said.length === 0) return;
      expect(said, what).toHaveLength(1);
      const g = said[0]!;
      const whole = rooted && g.state === CROSSED ? ({ ...got[0]!, roots: [[{ x: mid.x, y: mid.y }, { x: f.state.rider.pos.x, y: f.state.rider.pos.y }]] } as WorldItem) : got[0]!;
      // The item less its roots: the seam's signs are counted on it (the roots are no sign of the seam).
      const { roots: _roots, from: _hands, ...bare } = whole as WorldItem & { roots?: unknown };
      const it0: WorldItem = bare;
      if (g.shape.kind !== 'capsule') throw new Error('the seam is no line');
      expect(it0.shape, what).toBe('capsule');
      expect([it0.x, it0.y, it0.x2, it0.y2, it0.size], what).toEqual([g.shape.x0, g.shape.y0, g.shape.x1, g.shape.y1, 0]);
      expect([it0.since, it0.until, it0.state, it0.stateSince, it0.value], what).toEqual([g.since, g.until, g.state, g.stateSince, g.side]);
      expect(Math.abs(g.side!), what).toBe(1);
      const rec = recorder(1 / 32, f.state.clock.tick);
      lookFor('warning', GRAFT_SEAM.look, '')!(it0, rec.sink);
      const all = recorder(1 / 32, f.state.clock.tick);
      lookFor('warning', GRAFT_SEAM.look, '')!(whole, all.sink);
      const left = all.parts.map((p) => JSON.stringify(p));
      for (const p of rec.parts) {
        const i = left.indexOf(JSON.stringify(p));
        expect(i, `${what}: a root takes no part of the seam's`).toBeGreaterThanOrEqual(0);
        left.splice(i, 1);
      }
      if (rooted && g.state === CROSSED) rootParts += left.length;
      const r = read(g, rec.parts);
      pictures += 1;
      const state = g.state ?? '';
      if (seen[seen.length - 1] !== state) seen.push(state);
      const nearS = g.side === 1 ? 0 : 1;
      const farS = 1 - nearS;
      expect(r.dashes, what).toBeGreaterThan(1);
      expect(r.ticks[nearS], `${what}: a tick beside each dash on the nearer side`).toBe(r.dashes);
      expect(r.lit[nearS], `${what}: the nearer side's ticks are lit`).toBe(r.dashes);
      expect(r.arrows[nearS], `${what}: no arrow on the nearer side`).toBe(0);
      if (state === CROSSED) {
        expect(r.arrows[farS], `${what}: crossed, a return arrow for each dash on the far side`).toBe(r.dashes);
        expect([r.ticks[farS], r.lit[farS]], `${what}: crossed, no tick on the far side`).toEqual([0, 0]);
      } else {
        expect(r.arrows[farS], `${what}: no arrow`).toBe(0);
        expect(r.ticks[farS], `${what}: a tick beside each dash on the far side`).toBe(r.dashes);
        expect(r.lit[farS], `${what}: the far side's ticks are ${state === RETURNED ? 'lit' : 'the graphite alone'}`).toBe(state === RETURNED ? r.dashes : 0);
      }
    };
    /** Ride straight toward a place, a tick's stride at the base speed a tick, a picture at each (breaker-la2.test.ts, its rides). */
    const ride = (to: Vec): void => {
      for (;;) {
        const p = f.state.rider.pos;
        const d = Math.hypot(to.x - p.x, to.y - p.y);
        if (d <= NEAR) return;
        const step = Math.min(n('knight_ride_speed_L_s') / f.data.stepHz, d);
        rideTo(f, { x: p.x + ((to.x - p.x) / d) * step, y: p.y + ((to.y - p.y) / d) * step });
        tick(f);
        look();
      }
    };
    look();
    // Out past the seam by his whole body, then back to where he stood at the lock.
    ride({ x: mid.x + n('rider_body_radius_L'), y: mid.y });
    ride(rider);
    expect(seen, 'the three states, each ridden, in their order').toEqual(['', CROSSED, RETURNED]);
    // To the fill's end and a tick past it: the seam leaves the list with the ground.
    const seam = groundsOf(f.state.boss).find((g) => g.kind === SEAM_KIND)!;
    const back = f.state.clock.tick;
    while (f.state.clock.tick <= seam.until) {
      tick(f);
      look();
    }
    expect(groundsOf(f.state.boss).filter((g) => g.kind === SEAM_KIND)).toHaveLength(0);
    // The return was ridden before the fill's end: the returned seam stood for ticks of its own.
    expect(seam.until, 'the fill\'s end after the return').toBeGreaterThan(back);
    expect(seen).toEqual(['', CROSSED, RETURNED]);
    if (rooted) expect(rootParts, 'the made root is laid: the clause rides a root').toBeGreaterThan(0);
    console.log(`graft-wired: ${pictures} pictures of the Sentinel's own seam, states [${seen.map((s) => s || 'none').join(', ')}]`);
  };

  it('on every tick of the fill the scene lists the one seam as the rules say it and the register\'s painter lays its state: the nearer ticks lit, then return arrows on the far side, then ticks all lit; none after the fill; none where the marks are not named', () => wired(false));

  it('the same ride with a root on the crossed seam\'s item, as the cut of the tenth hands one: the seam\'s signs are read the same, the root is no tick', () => wired(true));
});
