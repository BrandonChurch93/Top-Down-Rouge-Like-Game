// Shatter Shards, the land rule of LA5 (game-plan/ENEMIES-behaviours.md l.570 to l.579; the table of l.512;
// the caps of l.522 to l.533; the shared placement of l.519). Every number is read from the data: the card's
// measures, the settings, the views.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SOLID_STOPS, makeFixture, sharedStatus, stopsShot, stubModules } from '../../../src/sim/contract/index';
import type { Barrier, Enemy, EnemyForm, Hazard, Solid, SolidClass, State, Vec } from '../../../src/sim/contract/index';
import { cos, hypot, sin } from '../../../src/core/math';
import { attackCardLaysMark, eliteAttackNumber, enemyCardNumber, enemyCards } from '../../../src/data/index';
import { radians } from '../../../src/sim/enemies/bodies';
import { bodyDef, bodyId, enemies, hostOf } from '../../../src/sim/enemies/index';
import { ruleCap, ruleInPlay } from '../../../src/sim/enemies/landrule';
import { warningBudget } from '../../../src/sim/enemies/plan';
import { classOf, marksOf, num } from '../../../src/sim/enemies/reads';
import { RAY, SHARD_CARRIERS, SHARD_RULE, carriesShards, shardMeasures, shards } from '../../../src/sim/enemies/shards';
import { shapeTouchesRider } from '../../../src/sim/rider/geometry';
import { rider as riderModule } from '../../../src/sim/rider/index';
import { makeBed } from './driver';
import type { Bed } from './driver';
import { pairAtItsStart } from './pair-start';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const CARD = 'Shatter Shards, LA5 Flanker, Skirmisher and Sapper';
const LAND = 'LA5';
const ALPHA = 'Triple Briar Lunge, Alpha Dire Wolf';
const CAP = 'LandRule.ShatterShardsCap';
const [STALKER, JAVELINEER, WISP] = SHARD_CARRIERS as [string, string, string];
const CUT = 'Cut-in, Pack Flanker';
const BOLT = 'Single Bolt, Skirmisher';
const FAN = 'Fan Shot, elite Skirmisher';
const FUSE = 'Lit Fuse, Sapper';
const m = shardMeasures();
const RIGHT: Vec = { x: 1, y: 0 };

/** The riders' modules a test wrote a double on: taken off again after each test (the stubs are shared). */
const doubled: object[] = [];
afterEach(() => {
  for (const rider of doubled.splice(0)) {
    delete (rider as { wayOut?: unknown }).wayOut;
    delete (rider as { tellWayOut?: unknown }).tellWayOut;
  }
});

/** The rider's way out, doubled: it notes what stood when it was asked and what it was told. */
function double(bed: Bed, open: () => boolean): { asks: { laid: number; rays: number }[]; told: string[] } {
  const way = { asks: [] as { laid: number; rays: number }[], told: [] as string[] };
  doubled.push(bed.ctx.modules.rider);
  Object.assign(bed.ctx.modules.rider, {
    wayOut(state: State, _ctx: unknown, laid: readonly unknown[]) {
      way.asks.push({ laid: laid.length, rays: state.hazards.filter((h) => h.own['hand'] === RAY && h.phase !== 'spent').length });
      return open() ? { place: { ...state.rider.pos }, at: state.clock.tick, still: true } : null;
    },
    tellWayOut: (_state: State, outcome: string) => void way.told.push(outcome),
  });
  return way;
}

const raysOf = (bed: Bed): Hazard[] => bed.state.hazards.filter((h) => h.own['hand'] === RAY);
const idOf = (bed: Bed, name: string, land = LAND) => bodyId(bed.data, land, name);
const laterLevel = (): number => eliteAttackNumber(ALPHA, 'snagCapLaterFromLevel');
const atLevel = (bed: Bed, level: number): void => {
  bed.state.meta.level = { ...bed.state.meta.level, level };
};
/** A place in the view, the i-th of a column of places whose casts to the right stand clear of one another. */
const spot = (bed: Bed, i = 0): Vec => ({ x: bed.state.rider.pos.x + m.reach, y: bed.state.rider.pos.y + (i - 1) * (m.reach * sin(m.side) + m.radius) * 3 });
/** A carrier far from the rider, so that it comes to no card of its own within a test. */
const idle = (bed: Bed, name = STALKER, form: EnemyForm = 'regular', land = LAND): Enemy =>
  bed.put(idOf(bed, name, land), form, { x: bed.state.rider.pos.x - bed.state.view.w * 4, y: bed.state.rider.pos.y });
/** The rule's own call, as the module makes it when a carrier's attack ended: the rays it laid for that body. */
function end(bed: Bed, e: Enemy, at: Vec, dir: Vec = RIGHT): Hazard[] {
  const before = new Set(bed.state.hazards.map((h) => h.id));
  shards.ended!(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, { at, dir, card: CUT, blocked: false });
  // The ray that holds the cast's place first, then the others as they were laid.
  return raysOf(bed).filter((h) => !before.has(h.id)).sort((a, b) => Number(b.own['place'] === true) - Number(a.own['place'] === true) || a.id - b.id);
}
function until(bed: Bed, stop: () => boolean, most = 2000): number {
  for (let n = 1; n <= most; n++) {
    bed.step();
    if (stop()) return n;
  }
  throw new Error('The bed never came to the stop');
}
const capsule = (h: Hazard): { x0: number; y0: number; x1: number; y1: number; r: number } => {
  if (h.shape.kind !== 'capsule') throw new Error('A ray is a capsule');
  return h.shape;
};
const lengthOf = (h: Hazard): number => hypot(capsule(h).x1 - capsule(h).x0, capsule(h).y1 - capsule(h).y0);
/** The bearing of a ray's line against the x axis, in radians, by its own record. */
const turnOf = (h: Hazard): number => Math.atan2(h.own['uy'] as number, h.own['ux'] as number);
/** A wall across the way to the right of a place, `ahead` L from it. */
function wall(bed: Bed, at: Vec, ahead: number, half: number): Solid {
  const solid: Solid = { id: 900001, class: 'wall', shape: { kind: 'capsule', x: at.x + ahead + m.radius, y: at.y, hx: 0, hy: half, r: m.radius } };
  bed.state.field.solids = [...(bed.state.field.solids ?? []), solid];
  return solid;
}
/** A body far outside the view that holds a place of the land. */
function holder(bed: Bed, i: number): Enemy {
  const rider = bed.state.rider.pos;
  const o = bed.put(idOf(bed, 'Boar Raider', 'LA1'), 'regular', { x: rider.x - bed.state.view.w * 4, y: rider.y + bed.state.view.h * i });
  expect(hostOf(bed.state, bed.ctx).place!(o)).toBe(true);
  return o;
}

describe('Shatter Shards: who carries the rule and what the data says of it', () => {
  it('the three carriers are bodies of LA5 of the three roles the card names, and the card lays a mark', () => {
    const bed = makeBed();
    const card = enemyCards.find((c) => c.heading === CARD)!;
    for (const name of SHARD_CARRIERS) {
      const e = idle(bed, name);
      expect(CARD.includes(e.role.split(' ').slice(-1)[0]!), e.role).toBe(true);
      expect(card.fields['When']!.raw).toContain(name);
      expect([carriesShards(bed.ctx, e), carriesShards(bed.ctx, idle(bed, name, 'elite'))]).toEqual([true, true]);
      expect(carriesShards(bed.ctx, idle(bed, name, 'helper'))).toBe(false);
    }
    expect(CARD).toContain(LAND);
    expect(shards.rule).toBe(SHARD_RULE);
    expect(CARD.startsWith(SHARD_RULE)).toBe(true);
    expect(attackCardLaysMark('behaviours', CARD, true)).toBe(true);
    expect(marksOf(CARD, true)).toEqual(['Bolt line']);
  });

  it('the measures are the card\'s: the tell, the side rays\' angle, the disk, the reach and the flight', () => {
    const card = enemyCards.find((c) => c.heading === CARD)!;
    const of = (field: string, unit: string): number[] => card.fields[field]!.measures.filter((x) => x.unit === unit).map((x) => x.value);
    expect(m.tell).toBe(enemyCardNumber(CARD, 'Tell', 'time_s'));
    expect([m.tell]).toEqual(of('Tell', 's'));
    expect([m.side]).toEqual(of('Tell', 'degree').map(radians));
    expect([m.radius * 2, m.reach]).toEqual(of('Strike', 'L'));
    expect([m.flight]).toEqual(of('Strike', 's'));
    expect([m.reach, m.flight]).toEqual([enemyCardNumber(CARD, 'Strike', 'to_L'), enemyCardNumber(CARD, 'Strike', 'over_s')]);
    for (const v of [m.tell, m.side, m.radius, m.reach, m.flight]) expect(v).toBeGreaterThan(0);
  });

  it('no shards for a helper, for another body of the land, for a body of another land', () => {
    const bed = makeBed();
    expect(end(bed, idle(bed, STALKER, 'helper'), spot(bed))).toEqual([]);
    expect(end(bed, idle(bed, 'Frost Draugr'), spot(bed))).toEqual([]);
    expect(end(bed, idle(bed, 'Gargoyle Hound', 'regular', 'LA1'), spot(bed))).toEqual([]);
    expect(bed.state.hazards.filter((h) => h.own['rule'] !== undefined)).toEqual([]);
    expect(end(bed, idle(bed), spot(bed)).length).toBe(3);
  });
});

describe('Shatter Shards: the cast, from its warning to its end', () => {
  for (const name of SHARD_CARRIERS) {
    for (const form of ['regular', 'elite'] as const) {
      it(`a ${form} ${name}: three lines from the fixed point for the tell, three disks thrown along them, then nothing`, () => {
        const bed = makeBed();
        bed.step();
        const at = spot(bed);
        const e = idle(bed, name, form);
        const dir: Vec = { x: cos(m.side / 2), y: sin(m.side / 2) };
        const rays = end(bed, e, at, dir);
        const tick = bed.state.clock.tick;
        const cls = classOf(CARD);
        const steps = bed.ctx.ticks(m.flight);
        expect(rays.length).toBe(3);
        // The parent's bearing first, then the same angle to either side of it.
        const base = Math.atan2(dir.y, dir.x);
        expect(rays.map((h) => Math.round((turnOf(h) - base) / m.side))).toEqual([0, -1, 1]);
        for (const [i, h] of rays.entries()) {
          expect(turnOf(h) - base).toBeCloseTo([0, 0 - m.side, m.side][i]!);
          expect(h).toMatchObject({
            ownerId: e.id, owner: 'enemies', attack: SHARD_RULE, card: CARD, class: cls, phase: 'tell', once: true, raw: hostOf(bed.state, bed.ctx).raw(cls),
            liveAt: tick + bed.ctx.ticks(m.tell), endAt: tick + bed.ctx.ticks(m.tell) + steps, tellAt: tick, group: rays[0]!.id,
          });
          expect(h.effect).toBeUndefined();
          expect(h.raw).toBeGreaterThan(0);
          // In its tell a ray is its whole line, from the fixed point, as wide as the disk; its mark is the same line.
          const c = capsule(h);
          expect([c.x0, c.y0, c.r]).toEqual([at.x, at.y, m.radius]);
          expect(lengthOf(h)).toBeCloseTo(m.reach);
          expect(h.mark).toEqual({ kind: 'boltLine', shape: h.shape, from: tick });
        }
        expect(cls).toBe('Graze');
        // The lines stand unmoved for the whole tell.
        const lines = rays.map((h) => ({ ...capsule(h) }));
        until(bed, () => rays[0]!.phase === 'live', bed.ctx.ticks(m.tell));
        expect(bed.state.clock.tick).toBe(rays[0]!.liveAt);
        // The flight: each disk a step of the reach a tick along its own line, the first on the tick of the release.
        const step = m.reach / steps;
        for (let n = 1; n <= steps; n++) {
          for (const [i, h] of rays.entries()) {
            const c = capsule(h);
            const line = lines[i]!;
            const ux = (line.x1 - line.x0) / m.reach;
            const uy = (line.y1 - line.y0) / m.reach;
            expect(h.phase).toBe('live');
            expect([c.x0, c.y0]).toEqual([h.prev!.x, h.prev!.y]);
            expect(hypot(c.x0 - (at.x + ux * step * (n - 1)), c.y0 - (at.y + uy * step * (n - 1)))).toBeCloseTo(0);
            expect(hypot(c.x1 - (at.x + ux * step * n), c.y1 - (at.y + uy * step * n))).toBeCloseTo(0);
            expect(c.r).toBe(m.radius);
            // The mark stays the warned line.
            expect(h.mark!.shape).toEqual(line);
          }
          if (n < steps) bed.step();
        }
        // The last step ended at the reach; on the next tick the three are gone and nothing is left to hurt.
        for (const [i, h] of rays.entries()) expect(hypot(capsule(h).x1 - lines[i]!.x1, capsule(h).y1 - lines[i]!.y1)).toBeCloseTo(0);
        bed.step();
        expect(bed.state.clock.tick).toBe(rays[0]!.endAt);
        expect(raysOf(bed)).toEqual([]);
        expect(bed.state.hazards.filter((h) => h.effect === undefined)).toEqual([]);
      });
    }
  }

  it('the bearing is the parent\'s whatever its length; with none there is no cast', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    const e = idle(bed);
    const long = end(bed, e, spot(bed), { x: 0, y: -m.reach });
    expect(long.length).toBe(3);
    expect([long[0]!.own['ux'], long[0]!.own['uy']]).toEqual([0, -1]);
    expect(end(bed, e, spot(bed, 1), { x: 0, y: 0 })).toEqual([]);
  });

  it('no minus zero stands in a ray, whatever the bearing, from its tell to its end', () => {
    const minusZeros = (value: unknown, path: string, out: string[] = []): string[] => {
      if (typeof value === 'number') {
        if (Object.is(value, -0)) out.push(path);
      } else if (Array.isArray(value)) value.forEach((v, i) => minusZeros(v, `${path}[${i}]`, out));
      else if (value !== null && typeof value === 'object') for (const [k, v] of Object.entries(value)) minusZeros(v, `${path}.${k}`, out);
      return out;
    };
    expect(minusZeros({ a: [0, { b: -0 }] }, 's')).toEqual(['s.a[1].b']);
    const ways = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]] as const;
    // The point itself may come with a minus zero (a body's feet on an axis): it is not kept either.
    for (const [zero, x, y] of [0, -0].flatMap((z) => ways.map(([x, y]) => [z, x, y] as const))) {
      const bed = makeBed();
      const rays = end(bed, idle(bed), { x: zero, y: zero }, { x, y });
      expect(rays.length, `${x} ${y}`).toBe(3);
      expect(minusZeros(rays, 'rays'), `${x} ${y}`).toEqual([]);
      until(bed, () => {
        expect(minusZeros(rays, 'rays'), `${x} ${y}`).toEqual([]);
        return raysOf(bed).length === 0;
      });
    }
  });

  // The pick this test held to Dec 10, 2026 ("a carrier killed or removed in the shards' tell or flight changes
  // nothing") is ruled out for the tell by the lead (1:16 PM MT: a carrier that lives when its shards are laid
  // and dies inside their tell loses them; shards already released fly on). Each clause of the ruling is held
  // in shards-death.test.ts; here the two halves side by side, for a living carrier.
  it('the rays outlive their source once released: a carrier killed or removed with them in flight changes nothing; inside their tell it takes them with it', () => {
    for (const leave of ['kill', 'remove'] as const) {
      for (const when of ['tell', 'live'] as const) {
        const bed = makeBed();
        const e = idle(bed);
        const rays = end(bed, e, spot(bed));
        if (when === 'live') until(bed, () => rays[0]!.phase === 'live');
        else bed.step();
        if (leave === 'kill') bed.ctx.modules.enemies.kill(bed.state, bed.ctx, e.id, null);
        else bed.ctx.modules.enemies.remove(bed.state, bed.ctx, e.id, 'silent');
        expect(e.gone, `${leave} ${when}`).toBe(true);
        expect(rays.map((h) => h.phase), `${leave} ${when}`).toEqual(when === 'live' ? ['live', 'live', 'live'] : ['spent', 'spent', 'spent']);
        bed.step();
        if (when === 'tell') {
          expect([raysOf(bed).length, ruleInPlay(bed.state, SHARD_RULE)], `${leave} ${when}`).toEqual([0, 0]);
          continue;
        }
        expect(rays.map((h) => h.phase), `${leave} ${when}`).toEqual(['live', 'live', 'live']);
        until(bed, () => raysOf(bed).length === 0);
        expect(bed.state.clock.tick, `${leave} ${when}`).toBe(rays[0]!.endAt);
      }
    }
  });
});

describe('Shatter Shards: one Graze for the cast (the rider is the rider\'s own module and takes what touches him)', () => {
  /** A bed whose rider is the real one: the enemies move, then he takes what touches him. */
  function takingBed() {
    const f = makeFixture({ modules: { ...stubModules(), enemies, rider: riderModule } });
    const hits: { tick: number; class: string; attack: string }[] = [];
    const step = (n = 1): void => {
      for (let i = 0; i < n; i++) {
        f.state.clock.tick += 1;
        enemies.move(f.state, f.ctx);
        riderModule.takeHits(f.state, f.ctx);
        enemies.cleanUp(f.state, f.ctx);
        for (const ev of f.ctx.takeEvents()) if (ev.type === 'riderHit') hits.push({ tick: f.state.clock.tick, class: ev.class, attack: ev.attack });
      }
    };
    const put = (name: string, pos: Vec): Enemy => enemies.spawn(f.state, f.ctx, { body: bodyId(f.data, LAND, name), form: 'regular', pos, hpMult: 1, hp: null, slot: -1 });
    return { ...f, hits, step, put };
  }

  it('a rider on the fixed point, where the three lines start, takes one Graze and the three are spent', () => {
    const bed = takingBed();
    bed.step();
    const rider = bed.state.rider.pos;
    const e = bed.put(STALKER, { x: rider.x - bed.state.view.w * 4, y: rider.y });
    shards.ended!(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, { at: { ...rider }, dir: RIGHT, card: CUT, blocked: false });
    const rays = bed.state.hazards.filter((h) => h.own['hand'] === RAY);
    expect(rays.length).toBe(3);
    // Nothing through the tell, though he stands on all three lines.
    bed.step(rays[0]!.liveAt - bed.state.clock.tick - 1);
    expect(bed.hits).toEqual([]);
    expect(rays.every((h) => shapeTouchesRider(h.shape, rider, rider, bed.data.number('rider_hurt_radius_L')))).toBe(true);
    bed.step();
    expect(bed.hits).toEqual([{ tick: rays[0]!.liveAt, class: 'Graze', attack: SHARD_RULE }]);
    bed.step(bed.ctx.ticks(m.flight) + 1);
    expect(bed.hits.length).toBe(1);
    expect(bed.state.hazards.filter((h) => h.own['hand'] === RAY)).toEqual([]);
  });

  it('a shard hurts only where it travels: a rider on the far half of the centre line is hit when the disk comes, not before', () => {
    const bed = takingBed();
    bed.step();
    const rider = bed.state.rider.pos;
    const hurt = bed.data.number('rider_hurt_radius_L');
    const far = m.reach - m.radius;
    expect(far).toBeGreaterThan(hurt + m.radius * 2);
    const at = { x: rider.x - far, y: rider.y };
    const e = bed.put(STALKER, { x: rider.x - bed.state.view.w * 4, y: rider.y });
    shards.ended!(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, { at, dir: RIGHT, card: CUT, blocked: false });
    const centre = bed.state.hazards.filter((h) => h.own['hand'] === RAY)[0]!;
    bed.step(centre.liveAt - bed.state.clock.tick);
    // Live from here, and he stands on the warned line: no hit until the disk's stretch of this tick reaches him.
    expect(bed.hits).toEqual([]);
    const step = m.reach / bed.ctx.ticks(m.flight);
    const due = centre.liveAt + Math.ceil((far - hurt - m.radius) / step) - 1;
    expect(due).toBeGreaterThan(centre.liveAt);
    bed.step(due - bed.state.clock.tick - 1);
    expect(bed.hits).toEqual([]);
    bed.step();
    expect(bed.hits).toEqual([{ tick: due, class: 'Graze', attack: SHARD_RULE }]);
  });

  it('a rider in the wedge between two lines is touched by none of the three', () => {
    const bed = takingBed();
    bed.step();
    const rider = bed.state.rider.pos;
    const hurt = bed.data.number('rider_hurt_radius_L');
    // On the bisector of the centre and a side ray, as far out as the two lines stand clear of him.
    const out = (hurt + m.radius) / sin(m.side / 2);
    expect(out + hurt).toBeLessThan(m.reach);
    const gap = out + (m.reach - out) / 2;
    const at = { x: rider.x - cos(m.side / 2) * gap, y: rider.y - sin(m.side / 2) * gap };
    const e = bed.put(STALKER, { x: rider.x - bed.state.view.w * 4, y: rider.y });
    shards.ended!(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, { at, dir: RIGHT, card: CUT, blocked: false });
    expect(bed.state.hazards.filter((h) => h.own['hand'] === RAY).length).toBe(3);
    bed.step(bed.ctx.ticks(m.tell) + bed.ctx.ticks(m.flight) + 1);
    expect(bed.hits).toEqual([]);
    expect(bed.state.hazards.filter((h) => h.own['hand'] === RAY)).toEqual([]);
  });
});

describe('Shatter Shards: clipped by solid terrain, each ray by itself (l.575)', () => {
  it('a wall across the centre line cuts that ray alone: its line and its flight end at the wall, the side rays fly whole', () => {
    const bed = makeBed();
    bed.step();
    const at = spot(bed);
    const ahead = m.reach / 2;
    // The wall is as tall as leaves both side rays clear of it.
    wall(bed, at, ahead, m.radius);
    const rays = end(bed, idle(bed), at);
    expect(rays.length).toBe(3);
    const cut = rays.find((h) => h.own['uy'] === 0)!;
    const whole = rays.filter((h) => h !== cut);
    // The longest first: the place is the first ray's, to the cast's last possible hit.
    expect(rays.indexOf(cut)).toBe(2);
    expect(lengthOf(cut)).toBeCloseTo(ahead);
    for (const h of whole) expect(lengthOf(h)).toBeCloseTo(m.reach);
    const steps = bed.ctx.ticks(m.flight);
    const step = m.reach / steps;
    expect(cut.endAt - cut.liveAt).toBe(Math.ceil(ahead / step));
    expect(whole.map((h) => h.endAt - h.liveAt)).toEqual([steps, steps]);
    expect(rays.every((h) => h.group === rays[0]!.id)).toBe(true);
    // The cut disk never passes the wall's near face and is gone when it reaches it; the others fly on.
    until(bed, () => cut.phase === 'live');
    let last = capsule(cut);
    until(bed, () => {
      if (cut.phase === 'live') last = capsule(cut);
      expect(capsule(cut).x1).toBeLessThanOrEqual(at.x + ahead + 1e-9);
      return cut.phase === 'spent' || !raysOf(bed).includes(cut);
    });
    expect(bed.state.clock.tick).toBe(cut.endAt);
    expect(last.x1).toBeCloseTo(at.x + ahead);
    expect(whole.map((h) => h.phase)).toEqual(['live', 'live']);
  });

  it('a prop of the field cuts nothing: only a wall, or a barrier that stops shots', () => {
    const bed = makeBed();
    bed.step();
    const at = spot(bed);
    bed.state.field.solids = [{ id: 900002, class: 'medium', shape: { kind: 'circle', x: at.x + m.reach / 2, y: at.y, r: m.radius } }];
    const rays = end(bed, idle(bed), at);
    expect(rays.map((h) => lengthOf(h)).every((l) => Math.abs(l - m.reach) < 1e-9)).toBe(true);
  });

  // O1087 (the mapper's row of Dec 4, 2026; the lead's word of 5:52 AM MT): the shards asked the class 'wall'
  // by hand, so a gate of the perimeter (BALANCE-feel.md l.307) let a shard through. l.575, "clipped
  // individually by solid terrain"; what solid terrain ends an enemy's shot is the contract's one table and
  // its word (src/sim/contract/solids.ts, SOLID_STOPS and stopsShot), read here by name: no class is typed.
  for (const cls of Object.keys(SOLID_STOPS) as SolidClass[]) {
    const shape = (at: Vec): Solid['shape'] => ({ kind: 'capsule', x: at.x + m.reach / 2 + m.radius, y: at.y, hx: 0, hy: m.radius, r: m.radius });
    const centre = (bed: Bed, at: Vec): number => lengthOf(end(bed, idle(bed), at).find((h) => h.own['uy'] === 0)!);
    if (cls !== 'barrier') {
      it(`a solid of the class '${cls}' across the centre line ends that ray there if the contract says it stops a shot, and not otherwise`, () => {
        const bed = makeBed();
        bed.step();
        const at = spot(bed);
        const solid: Solid = { id: 900004, class: cls, shape: shape(at) };
        bed.state.field.solids = [solid];
        expect(centre(bed, at)).toBeCloseTo(stopsShot(solid) ? m.reach / 2 : m.reach);
      });
      continue;
    }
    for (const word of [true, false, undefined]) {
      it(`a barrier across the centre line whose stopsShots is ${word} ends that ray there if the contract says it stops a shot, and not otherwise`, () => {
        const bed = makeBed();
        bed.step();
        const at = spot(bed);
        const solid: Barrier = { id: 900005, class: 'barrier', shape: shape(at), until: bed.state.clock.tick + bed.ctx.ticks(m.tell + m.flight), owner: 'field', ...(word === undefined ? {} : { stopsShots: word }) };
        bed.state.field.barriers = [solid];
        expect(stopsShot(solid)).toBe(word === true);
        expect(centre(bed, at)).toBeCloseTo(stopsShot(solid) ? m.reach / 2 : m.reach);
      });
    }
  }

  it('a fixed point inside a wall: every ray is cut to nothing, and there is no cast (the plain endpoint)', () => {
    const bed = makeBed();
    bed.step();
    const at = spot(bed);
    bed.state.field.solids = [{ id: 900003, class: 'wall', shape: { kind: 'circle', x: at.x, y: at.y, r: m.reach } }];
    expect(end(bed, idle(bed), at)).toEqual([]);
    expect(bed.state.hazards).toEqual([]);
  });
});

describe('Shatter Shards: the cap, the view, the site, the land\'s place and the way out (l.572; l.519; l.524)', () => {
  it('a cast of three rays is one instance: one before the later level, then the rule\'s setting', () => {
    const bed = makeBed();
    const early = eliteAttackNumber(ALPHA, 'snagCap');
    const later = bed.data.number(CAP);
    expect(later).toBeGreaterThan(early);
    expect(warningBudget(bed.state.meta.level.land)).toBeGreaterThanOrEqual(later);
    const e = idle(bed);
    atLevel(bed, laterLevel() - 1);
    expect(ruleCap(bed.state, bed.ctx, CAP)).toBe(early);
    for (let i = 0; i < early; i++) expect(end(bed, e, spot(bed, i)).length).toBe(3);
    expect(end(bed, e, spot(bed, early))).toEqual([]);
    atLevel(bed, laterLevel());
    for (let i = early; i < later; i++) expect(end(bed, e, spot(bed, i)).length).toBe(3);
    expect(end(bed, e, spot(bed, later))).toEqual([]);
    expect(ruleInPlay(bed.state, SHARD_RULE)).toBe(later);
    expect(raysOf(bed).length).toBe(later * 3);
    // Live rays count as previewed ones do; an ended cast no more.
    until(bed, () => raysOf(bed).every((h) => h.phase === 'live'));
    expect(end(bed, e, spot(bed, later))).toEqual([]);
    until(bed, () => raysOf(bed).length === 0);
    expect(end(bed, e, spot(bed, later)).length).toBe(3);
  });

  it('the cap asked of the data is the rule\'s own setting', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    const asked: string[] = [];
    const number = bed.ctx.data.number.bind(bed.ctx.data);
    bed.ctx.data.number = ((name: Parameters<typeof number>[0]) => {
      asked.push(name);
      return number(name);
    }) as typeof number;
    expect(end(bed, idle(bed), spot(bed)).length).toBe(3);
    expect(asked.filter((n) => n.startsWith('LandRule.'))).toEqual([CAP]);
  });

  it('an off-screen terminal makes no shards; one whose disk is partly in the view does', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    const { view } = bed.state;
    const edge = view.x + view.w / 2;
    const e = idle(bed);
    const left: Vec = { x: -1, y: 0 };
    expect(end(bed, e, { x: edge + m.radius * 2, y: view.y }, left)).toEqual([]);
    expect(end(bed, e, { x: view.x, y: view.y + view.h / 2 + m.radius * 2 }, left)).toEqual([]);
    expect(end(bed, e, { x: edge + m.radius / 2, y: view.y }, left).length).toBe(3);
  });

  it('no cast on a site that holds one, nor for the site\'s rest after it; then again', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    const at = spot(bed);
    const e = idle(bed);
    const first = end(bed, e, at);
    // A second cast whose centre line crosses the first's.
    const across = { x: at.x + m.reach / 2, y: at.y - m.reach / 2 };
    const up: Vec = { x: 0, y: 1 };
    expect(end(bed, e, across, up)).toEqual([]);
    until(bed, () => raysOf(bed).length === 0);
    const rest = bed.ctx.ticks(eliteAttackNumber(ALPHA, 'snagSiteRest_s'));
    bed.step(rest - 1);
    expect(end(bed, e, across, up)).toEqual([]);
    bed.step();
    expect(bed.state.clock.tick).toBe(first[0]!.endAt + rest);
    expect(end(bed, e, across, up).length).toBe(3);
  });

  it('the cast takes one place of the land and holds it to its end; with none free there are no shards', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    const budget = warningBudget(bed.state.meta.level.land);
    for (let i = 1; i < budget; i++) holder(bed, i);
    const e = idle(bed);
    const rays = end(bed, e, spot(bed));
    expect(rays.length).toBe(3);
    expect(rays.map((h) => h.own['place'] === true)).toEqual([true, false, false]);
    expect(ruleInPlay(bed.state, SHARD_RULE)).toBeLessThan(ruleCap(bed.state, bed.ctx, CAP));
    // Every place is held: the next endpoint is the plain one.
    expect(end(bed, idle(bed), spot(bed, 1))).toEqual([]);
    const asker = bed.put(idOf(bed, 'Boar Raider', 'LA1'), 'regular', { x: bed.state.rider.pos.x + bed.state.view.w * 4, y: bed.state.rider.pos.y });
    expect(hostOf(bed.state, bed.ctx).place!(asker)).toBe(false);
    until(bed, () => raysOf(bed).length === 0);
    expect(bed.state.clock.tick).toBe(rays[0]!.endAt);
    expect(hostOf(bed.state, bed.ctx).place!(asker)).toBe(true);
  });

  it('the way out is asked once with the three rays on the ground: refused, no shards and the rider is told so; given, told begun', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    let open = false;
    const way = double(bed, () => open);
    const e = idle(bed);
    expect(end(bed, e, spot(bed))).toEqual([]);
    expect([way.asks, way.told, bed.state.hazards.length]).toEqual([[{ laid: 0, rays: 3 }], ['cancelled'], 0]);
    open = true;
    expect(end(bed, e, spot(bed)).length).toBe(3);
    expect(way.asks.length).toBe(2);
    expect(way.told).toEqual(['cancelled', 'begun']);
  });
});

describe('Shatter Shards in the module: the three carriers\' attacks (l.572)', () => {
  const near = (a: Vec, b: Vec): void => {
    expect(a.x).toBeCloseTo(b.x);
    expect(a.y).toBeCloseTo(b.y);
  };
  const origin = (h: Hazard): Vec => ({ x: h.own['ox'] as number, y: h.own['oy'] as number });
  const bearing = (h: Hazard): Vec => ({ x: h.own['ux'] as number, y: h.own['uy'] as number });
  /** The cast's rays, the one that holds its place first. */
  const cast = (bed: Bed): Hazard[] => raysOf(bed).sort((a, b) => Number(b.own['place'] === true) - Number(a.own['place'] === true) || a.id - b.id);
  /** A body beside the rider at a distance along x. */
  const beside = (bed: Bed, name: string, form: EnemyForm, dx: number): Enemy => bed.put(idOf(bed, name), form, { x: bed.state.rider.pos.x + dx, y: bed.state.rider.pos.y });
  const stalker = (bed: Bed, form: EnemyForm): Enemy => {
    const card = bodyDef(bed.data, idOf(bed, STALKER), form).cards[0]!;
    return beside(bed, STALKER, form, (card.minL + card.rangeL) / 2);
  };
  const mid = (h: string): number => (num(h, 'rangeFrom_L') + num(h, 'range_L')) / 2;

  it('a Snow Stalker\'s Cut-in: none in its tell or its strike; at its stop three rays from the stopped feet, the centre on the rush\'s locked bearing', () => {
    const bed = makeBed();
    const e = stalker(bed, 'regular');
    const card = bodyDef(bed.data, e.body, 'regular').cards[0]!;
    expect(card.heading).toBe(CUT);
    until(bed, () => {
      if (e.ai['st'] === 'tell' || e.ai['st'] === 'strike') expect(raysOf(bed)).toEqual([]);
      return raysOf(bed).length > 0;
    });
    const rays = cast(bed);
    const tick = bed.state.clock.tick;
    expect([rays.length, e.ai['st']]).toEqual([3, 'recover']);
    for (const h of rays) {
      expect(origin(h)).toEqual(e.pos);
      expect([h.ownerId, h.phase, h.tellAt, h.liveAt]).toEqual([e.id, 'tell', tick, tick + bed.ctx.ticks(m.tell)]);
    }
    near(bearing(rays[0]!), { x: e.ai['dx'] as number, y: e.ai['dy'] as number });
    // The Stalker goes on with its own recovery and its next card; the cast is one, and it flies and ends.
    until(bed, () => rays[0]!.phase === 'live');
    expect(bed.state.clock.tick).toBe(rays[0]!.liveAt);
    until(bed, () => raysOf(bed).every((h) => !rays.includes(h)));
    expect(bed.state.clock.tick).toBe(rays[0]!.endAt);
  });

  it('an elite Snow Stalker\'s pair: one cast, after its last completed movement, from where that one stopped', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    // Set where the card lets the second cut follow (./pair-start; the enemies' builder's pick of Dec 10, 2026, 5:00 PM MT).
    const e = pairAtItsStart(bed, stalker(bed, 'elite'));
    const card = bodyDef(bed.data, e.body, 'elite').cards[0]!;
    expect(card.pair).toBe(true);
    let cutAtCast = -1;
    let at: Vec | undefined;
    until(bed, () => {
      if (raysOf(bed).length > 0 && cutAtCast < 0) {
        cutAtCast = e.ai['cut'] as number;
        at = { ...e.pos };
      }
      return cutAtCast >= 0 && e.ai['st'] === 'move';
    });
    expect(cutAtCast).toBe(1);
    const rays = cast(bed);
    expect(rays.length).toBe(3);
    for (const h of rays) expect(origin(h)).toEqual(at);
  });

  it('a Cut-in that a root stopped short came to its stop: the cast from the stopped feet, short of the rush\'s reach (the PICK of shards.ts)', () => {
    const bed = makeBed();
    const e = stalker(bed, 'regular');
    const card = bodyDef(bed.data, e.body, 'regular').cards[0]!;
    let from = { ...e.pos };
    until(bed, () => {
      if (e.ai['st'] === 'tell') from = { ...e.pos };
      return e.ai['st'] === 'strike';
    });
    bed.step();
    sharedStatus(e).rootUntil = bed.state.clock.tick + bed.ctx.ticks(card.strikeS + card.recoveryS);
    // Within this Cut-in's own strike and recovery: not a later rush's cast.
    until(bed, () => raysOf(bed).length > 0, bed.ctx.ticks(card.strikeS + card.recoveryS));
    const rays = cast(bed);
    expect([rays.length, e.ai['st']]).toEqual([3, 'recover']);
    for (const h of rays) expect(origin(h)).toEqual(e.pos);
    expect(hypot(e.pos.x - from.x, e.pos.y - from.y)).toBeLessThan(card.reachL);
  });

  it('a cancelled Cut-in makes none: the Stalker killed or gone in its tell or in its strike', () => {
    for (const leave of ['kill', 'remove'] as const) {
      for (const when of ['tell', 'strike'] as const) {
        const bed = makeBed();
        const e = stalker(bed, 'regular');
        const card = bodyDef(bed.data, e.body, 'regular').cards[0]!;
        until(bed, () => e.ai['st'] === when);
        if (when === 'strike') bed.step();
        if (leave === 'kill') bed.ctx.modules.enemies.kill(bed.state, bed.ctx, e.id, null);
        else bed.ctx.modules.enemies.remove(bed.state, bed.ctx, e.id, 'silent');
        bed.step(bed.ctx.ticks(card.tellS + card.strikeS + card.recoveryS + m.tell));
        expect(raysOf(bed), `${leave} in the ${when}`).toEqual([]);
      }
    }
  });

  for (const [form, heading] of [['regular', BOLT], ['elite', FAN]] as const) {
    it(`a ${form} Rime Javelineer: one cast where its ${form === 'elite' ? 'centre ' : ''}shot ended, the centre ray on the shot's own bearing`, () => {
      const bed = makeBed();
      atLevel(bed, laterLevel());
      const e = beside(bed, JAVELINEER, form, mid(heading));
      let end: Vec | undefined;
      let dir: Vec | undefined;
      let last = -1;
      until(bed, () => {
        const shot = bed.state.hazards.find((h) => h.ownerId === e.id && h.phase === 'live' && h.shape.kind === 'capsule' && h.own['hand'] !== RAY);
        if (shot && !end) {
          const ticks = bed.ctx.ticks(num(heading, 'shotTravel_s'));
          const vx = shot.own['vx'] as number;
          const vy = shot.own['vy'] as number;
          end = { x: shot.prev!.x + vx * ticks, y: shot.prev!.y + vy * ticks };
          dir = { x: vx / hypot(vx, vy), y: vy / hypot(vx, vy) };
          last = shot.endAt;
          // The rider leaves the line, so that the shot flies its whole reach.
          bed.state.rider.pos = { x: shot.prev!.x, y: shot.prev!.y + num(heading, 'shotReach_L') * 4 };
        }
        if (!end) expect(raysOf(bed)).toEqual([]);
        return raysOf(bed).length > 0;
      });
      expect(bed.state.clock.tick).toBe(last);
      const rays = cast(bed);
      expect(rays.length).toBe(3);
      for (const h of rays) near(origin(h), end!);
      near(bearing(rays[0]!), dir!);
      // One cast for the whole fan: no side shot throws a group of its own.
      bed.step(2);
      expect(raysOf(bed).length).toBe(3);
      expect(ruleInPlay(bed.state, SHARD_RULE)).toBe(1);
    });
  }

  it('a Javelineer that fell with its shot in flight makes none', () => {
    const bed = makeBed();
    const e = beside(bed, JAVELINEER, 'regular', mid(BOLT));
    until(bed, () => bed.state.hazards.some((h) => h.ownerId === e.id && h.phase === 'live' && h.shape.kind === 'capsule'));
    bed.ctx.modules.enemies.remove(bed.state, bed.ctx, e.id, 'silent');
    bed.step(bed.ctx.ticks(num(BOLT, 'shotTravel_s') + m.tell));
    expect(raysOf(bed)).toEqual([]);
  });

  it('a Shatter Wisp\'s Lit Fuse: one cast from the live blast\'s centre on the fuse\'s bearing, which stands and flies though the Wisp is gone', () => {
    const bed = makeBed();
    const e = beside(bed, WISP, 'regular', num(FUSE, 'range_L') / 2);
    until(bed, () => {
      if (!e.gone) expect(raysOf(bed)).toEqual([]);
      return raysOf(bed).length > 0;
    });
    const rays = cast(bed);
    expect([rays.length, e.gone]).toEqual([3, true]);
    for (const h of rays) expect([origin(h), h.ownerId, h.phase]).toEqual([e.pos, e.id, 'tell']);
    expect(bearing(rays[0]!)).toEqual({ x: e.ai['fx'], y: e.ai['fy'] });
    until(bed, () => rays[0]!.phase === 'live');
    expect([bed.state.clock.tick, rays.map((h) => h.phase)]).toEqual([rays[0]!.liveAt, ['live', 'live', 'live']]);
    until(bed, () => raysOf(bed).length === 0);
    expect(bed.state.clock.tick).toBe(rays[0]!.endAt);
  });

  it('a Dead Fuse makes none: a Wisp killed in its tell', () => {
    const bed = makeBed();
    const e = beside(bed, WISP, 'regular', num(FUSE, 'range_L') / 2);
    until(bed, () => e.ai['st'] === 'tell');
    bed.ctx.modules.enemies.kill(bed.state, bed.ctx, e.id, null);
    bed.step(bed.ctx.ticks(num(FUSE, 'tell_s') + num(FUSE, 'strike_s') + m.tell));
    expect(raysOf(bed)).toEqual([]);
  });

  it('the same attacks of bodies that carry no shards make none: a Flanker, a Skirmisher and a Sapper of LA1', () => {
    const bed = makeBed();
    const card = bodyDef(bed.data, idOf(bed, 'Gargoyle Hound', 'LA1'), 'regular').cards[0]!;
    bed.put(idOf(bed, 'Gargoyle Hound', 'LA1'), 'regular', { x: bed.state.rider.pos.x + (card.minL + card.rangeL) / 2, y: bed.state.rider.pos.y });
    bed.put(idOf(bed, 'Brigand Crossbowman', 'LA1'), 'regular', { x: bed.state.rider.pos.x - mid(BOLT), y: bed.state.rider.pos.y });
    const sapper = bed.put(idOf(bed, 'Siege Sapper', 'LA1'), 'regular', { x: bed.state.rider.pos.x, y: bed.state.rider.pos.y + num(FUSE, 'range_L') / 2 });
    until(bed, () => sapper.gone);
    bed.step(bed.ctx.ticks(num(BOLT, 'shotTravel_s') + card.strikeS + card.recoveryS));
    expect(bed.state.hazards.filter((h) => h.own['rule'] !== undefined)).toEqual([]);
  });
});
