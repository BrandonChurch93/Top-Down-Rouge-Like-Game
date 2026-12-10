// SHATTER SHARDS AND THE DEATH OF THEIR CARRIER (the lead's ruling of Dec 10, 2026, 1:16 PM MT, his ld5zc, on
// the bosses' builder's red tests/sim/boss/giant-death-land-rule.test.ts: "a carrier that lives when its shards
// are laid (Snow Stalker, Rime Javelineer, the giant) and dies inside their tell loses them and the marks fade
// as spent; the Shatter Wisps stand (its fuse is its own death; a Dead Fuse makes none); shards already
// released fly on").
//
// THE PLAN: game-plan/ENEMIES-behaviours.md l.37, "Cancel an unlaunched strike when the enemy dies or a required
// warning is hidden; once released, projectiles already seen by the rider persist through shooter death";
// l.576, of Shatter Shards, "the extra projectiles survive its death once released"; l.572, "Shatter Wisp's
// actual Lit Fuse centre", "Dead Fuse ... make no shards".
//
// The giant killed inside the tell is held by the bosses' builder's file. Here: the two regular carriers, as
// regulars and as elites, killed or taken off the field inside the tell and in flight, by the rule's own call
// and by their own attacks in the module; the tick of the release, which is the line between the two; the
// Wisp; and the giant killed with his cast in flight.
//
// Every number is read by its name from the data or from the fixture; no number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { makeFixture, stubModules } from '../../../src/sim/contract/index';
import type { Enemy, EnemyForm, EnemyHit, Fixture, Hazard, LevelId, State, Vec } from '../../../src/sim/contract/index';
import { hypot, sin } from '../../../src/core/math';
import { lords } from '../../../src/sim/boss/lords/index';
import { bodyDef, bodyId, enemies, hostOf } from '../../../src/sim/enemies/index';
import { ruleInPlay } from '../../../src/sim/enemies/landrule';
import { num } from '../../../src/sim/enemies/reads';
import { RAY, SHARD_CARRIERS, SHARD_GIANTS, SHARD_RULE, shardMeasures, shards } from '../../../src/sim/enemies/shards';
import { TEST_WEAPON } from '../boss/helpers';
import { makeBed } from './driver';
import type { Bed } from './driver';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone: no rule of the game reads it. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const CARD = 'Shatter Shards, LA5 Flanker, Skirmisher and Sapper';
/** The rule's land, read from its card's heading. */
const LAND = /LA\d+/.exec(CARD)![0];
const [STALKER, JAVELINEER, WISP] = SHARD_CARRIERS as [string, string, string];
/** The carriers that live when their shards are laid (the ruling's words). */
const LIVING = [STALKER, JAVELINEER];
const FORMS: EnemyForm[] = ['regular', 'elite'];
const CUT = 'Cut-in, Pack Flanker';
const BOLT = 'Single Bolt, Skirmisher';
const FUSE = 'Lit Fuse, Sapper';
const m = shardMeasures();
const RIGHT: Vec = { x: 1, y: 0 };

const raysIn = (state: State): Hazard[] => state.hazards.filter((h) => h.own['hand'] === RAY);
const standing = (state: State): string[] => raysIn(state).filter((h) => h.phase !== 'spent').map((h) => `${h.id} ${h.phase}`);
const idOf = (bed: Bed, name: string) => bodyId(bed.data, LAND, name);
/** A place in the view, clear of the rider: the cast to the right of it. */
const spot = (bed: Bed): Vec => ({ x: bed.state.rider.pos.x + m.reach, y: bed.state.rider.pos.y - (m.reach * sin(m.side) + m.radius) * 3 });
/** A carrier far from the rider, so that it comes to no card of its own within a test. */
const idle = (bed: Bed, name: string, form: EnemyForm): Enemy =>
  bed.put(idOf(bed, name), form, { x: bed.state.rider.pos.x - bed.state.view.w * 4, y: bed.state.rider.pos.y });
/** The rule's own call, as the module makes it when a carrier's attack ended: the rays it laid for that body. */
function end(bed: Bed, e: Enemy): Hazard[] {
  const before = new Set(bed.state.hazards.map((h) => h.id));
  shards.ended!(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, { at: spot(bed), dir: RIGHT, card: CUT, blocked: false });
  return raysIn(bed.state).filter((h) => !before.has(h.id));
}
function until(bed: Bed, stop: () => boolean, most = 2000): void {
  for (let n = 1; n <= most; n++) {
    bed.step();
    if (stop()) return;
  }
  throw new Error('The bed never came to the stop');
}
/** The two ways a body leaves the field: killed, or taken off it with no word. */
const WAYS = ['killed', 'taken off the field'] as const;
function leave(bed: Bed, e: Enemy, way: typeof WAYS[number]): void {
  if (way === 'killed') bed.ctx.modules.enemies.kill(bed.state, bed.ctx, e.id, null);
  else bed.ctx.modules.enemies.remove(bed.state, bed.ctx, e.id, 'silent');
  expect(e.gone, way).toBe(true);
}
/** After the carrier left inside the tell: the cast is spent on that very tick, off the list at the tick's end, the rule holds nothing, and none stands again through the ticks it would have flown. */
function lost(bed: Bed, rays: readonly Hazard[], what: string): void {
  expect(rays.map((h) => h.phase), `${what}: on the tick it left`).toEqual(rays.map(() => 'spent'));
  const last = Math.max(...rays.map((h) => h.endAt));
  bed.step();
  expect([raysIn(bed.state).length, ruleInPlay(bed.state, SHARD_RULE)], `${what}: at the next tick's end`).toEqual([0, 0]);
  while (bed.state.clock.tick <= last) {
    bed.step();
    expect(standing(bed.state), `${what}: tick ${bed.state.clock.tick}`).toEqual([]);
  }
}
/** After the carrier left with the cast released: every ray flies on, live, to its own end. */
function fliesOn(bed: Bed, rays: readonly Hazard[], what: string): void {
  expect(rays.map((h) => h.phase), `${what}: on the tick it left`).toEqual(rays.map(() => 'live'));
  const last = Math.max(...rays.map((h) => h.endAt));
  while (bed.state.clock.tick < last - 1) {
    bed.step();
    for (const h of rays) expect(h.phase, `${what}: tick ${bed.state.clock.tick}, ray ${h.id}`).toBe(bed.state.clock.tick < h.endAt ? 'live' : 'spent');
  }
  until(bed, () => raysIn(bed.state).length === 0);
  expect(bed.state.clock.tick, what).toBe(last);
}

describe('Shatter Shards: a carrier that lives when its shards are laid and leaves inside their tell loses them (ENEMIES-behaviours.md l.37)', () => {
  for (const name of LIVING) for (const form of FORMS) for (const way of WAYS) {
    it(`${form === 'elite' ? 'an' : 'a'} ${form} ${name} ${way} inside the tell: the three are spent on that tick and none comes live`, () => {
      const bed = makeBed();
      const e = idle(bed, name, form);
      const rays = end(bed, e);
      expect(rays.length).toBe(SHARD_CARRIERS.length);
      bed.step();
      expect(rays.map((h) => h.phase)).toEqual(rays.map(() => 'tell'));
      leave(bed, e, way);
      lost(bed, rays, `${form} ${name} ${way}`);
    });
  }

  for (const name of LIVING) {
    it(`a ${name} killed on the last tick of the tell loses them; one killed on the tick of the release does not (l.576, "once released")`, () => {
      for (const ahead of [1, 0]) {
        const bed = makeBed();
        const e = idle(bed, name, 'regular');
        const rays = end(bed, e);
        const release = rays[0]!.liveAt;
        while (bed.state.clock.tick < release - ahead) bed.step();
        leave(bed, e, 'killed');
        if (ahead > 0) lost(bed, rays, `${name}, the tick before the release`);
        else fliesOn(bed, rays, `${name}, the tick of the release`);
      }
    });
  }
});

describe('Shatter Shards: shards already released fly on when their carrier leaves (ENEMIES-behaviours.md l.37, l.576)', () => {
  for (const name of LIVING) for (const form of FORMS) for (const way of WAYS) {
    it(`${form === 'elite' ? 'an' : 'a'} ${form} ${name} ${way} with the three in flight: each flies to its own end`, () => {
      const bed = makeBed();
      const e = idle(bed, name, form);
      const rays = end(bed, e);
      until(bed, () => rays[0]!.phase === 'live');
      bed.step();
      leave(bed, e, way);
      fliesOn(bed, rays, `${form} ${name} ${way}`);
    });
  }
});

describe('Shatter Shards in the module: the carriers\' own attacks, and the carrier killed inside the shards\' tell', () => {
  /** A body beside the rider at a distance along x. */
  const beside = (bed: Bed, name: string, dx: number): Enemy => bed.put(idOf(bed, name), 'regular', { x: bed.state.rider.pos.x + dx, y: bed.state.rider.pos.y });
  const mid = (h: string): number => (num(h, 'rangeFrom_L') + num(h, 'range_L')) / 2;

  it('a Snow Stalker killed in its recovery, after its Cut-in laid the three: they are spent on that tick', () => {
    const bed = makeBed();
    const card = bodyDef(bed.data, idOf(bed, STALKER), 'regular').cards[0]!;
    expect(card.heading).toBe(CUT);
    const e = beside(bed, STALKER, (card.minL + card.rangeL) / 2);
    until(bed, () => raysIn(bed.state).length > 0);
    const rays = raysIn(bed.state);
    expect([rays.length, rays.map((h) => h.ownerId), rays.map((h) => h.phase), e.gone]).toEqual([SHARD_CARRIERS.length, rays.map(() => e.id), rays.map(() => 'tell'), false]);
    bed.step();
    leave(bed, e, 'killed');
    lost(bed, rays, 'the Stalker after its Cut-in');
  });

  it('a Rime Javelineer killed after its shot ended and laid the three: they are spent on that tick', () => {
    const bed = makeBed();
    const e = beside(bed, JAVELINEER, mid(BOLT));
    let moved = false;
    until(bed, () => {
      const shot = bed.state.hazards.find((h) => h.ownerId === e.id && h.phase === 'live' && h.shape.kind === 'capsule' && h.own['hand'] !== RAY);
      // The rider leaves the line, so that the shot flies its whole reach.
      if (shot && !moved) {
        moved = true;
        bed.state.rider.pos = { x: shot.prev!.x, y: shot.prev!.y + num(BOLT, 'shotReach_L') * 4 };
      }
      return raysIn(bed.state).length > 0;
    });
    const rays = raysIn(bed.state);
    expect([rays.length, rays.map((h) => h.ownerId), rays.map((h) => h.phase), e.gone]).toEqual([SHARD_CARRIERS.length, rays.map(() => e.id), rays.map(() => 'tell'), false]);
    bed.step();
    leave(bed, e, 'killed');
    lost(bed, rays, 'the Javelineer after its shot');
  });

  it('the Shatter Wisp\'s stand: it is gone from its own blast when they are laid, and they stand their whole tell and fly', () => {
    const bed = makeBed();
    const e = beside(bed, WISP, num(FUSE, 'range_L') / 2);
    until(bed, () => raysIn(bed.state).length > 0);
    const rays = raysIn(bed.state);
    expect([rays.length, e.gone, rays.map((h) => h.phase)]).toEqual([SHARD_CARRIERS.length, true, rays.map(() => 'tell')]);
    until(bed, () => rays[0]!.phase !== 'tell');
    expect([bed.state.clock.tick, rays.map((h) => h.phase)]).toEqual([rays[0]!.liveAt, rays.map(() => 'live')]);
    until(bed, () => raysIn(bed.state).length === 0);
    expect(bed.state.clock.tick).toBe(Math.max(...rays.map((h) => h.endAt)));
  });
});

const probe = makeFixture({});
/** The giant that carries the rule (shards.ts, SHARD_GIANTS): its level and its fight's place in the level's list, as the data's table holds them. */
const GIANT = (() => {
  for (const land of probe.data.tables.levels) for (const l of land.levels) {
    const fight = l.fights.findIndex((x) => x.giantOf !== undefined && SHARD_GIANTS.includes(x.cardName ?? ''));
    if (fight >= 0) return { level: `LA${land.number}.${l.level}` as LevelId, fight, name: l.fights[fight]!.cardName! };
  }
  throw new Error('no level holds a giant that carries Shatter Shards');
})();

interface Real extends Fixture { tick(): void }
/** The enemies' module and the game's boss module; every other module a stub. One tick in the loop's order: the enemies' step, the boss's, the clean-up (as tests/sim/boss/giant-death-land-rule.test.ts rides it). */
function real(level: LevelId): Real {
  const f = makeFixture({ modules: { ...stubModules(), enemies, boss: lords }, start: { level } });
  return {
    ...f,
    tick() {
      f.state.clock.tick += 1;
      enemies.move(f.state, f.ctx);
      f.modules.boss.move(f.state, f.ctx);
      enemies.cleanUp(f.state, f.ctx);
      f.ctx.takeEvents();
    },
  };
}

describe(`${GIANT.name} (${GIANT.level}), killed with the cast of his land's rule in flight (ENEMIES-behaviours.md l.576)`, () => {
  it('the three released under his id fly on after the tick he is killed on, each to its own end, and then none stands', () => {
    const f = real(GIANT.level);
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    const ride = (holds: () => boolean, what: string): void => {
      for (let i = 0; i < limit; i++) {
        if (holds()) return;
        f.tick();
      }
      throw new Error(`never: ${what}`);
    };
    f.tick();
    f.state.due.bossWarning = GIANT.fight;
    f.modules.boss.warning(f.state, f.ctx);
    ride(() => f.state.boss?.stage === 'fight', 'the giant\'s fight starts');
    const id = f.state.boss!.enemyId;
    const mine = (): Hazard[] => raysIn(f.state).filter((h) => h.ownerId === id && h.phase !== 'spent');
    ride(() => mine().length > 0 && mine().every((h) => h.phase === 'live'), 'the cast under the giant\'s id is released');
    const giant = f.state.enemies.find((e) => e.id === id)!;
    const rays = mine();
    const last = Math.max(...rays.map((h) => h.endAt));
    expect(f.state.clock.tick).toBeLessThan(last - 1);
    const hit: EnemyHit = { enemyId: giant.id, amount: giant.hp, weapon: TEST_WEAPON, crit: false };
    expect(f.modules.boss.damage(f.state, f.ctx, giant, hit).killed).toBe(true);
    enemies.cleanUp(f.state, f.ctx);
    f.ctx.takeEvents();
    expect(f.state.boss).toBeNull();
    expect(rays.map((h) => h.phase), `tick ${f.state.clock.tick}, the tick of his death`).toEqual(rays.map(() => 'live'));
    while (f.state.clock.tick < last - 1) {
      f.tick();
      for (const h of rays) expect(h.phase, `tick ${f.state.clock.tick}, ray ${h.id}`).toBe(f.state.clock.tick < h.endAt ? 'live' : 'spent');
    }
    ride(() => mine().length === 0, 'the cast ends');
    expect(f.state.clock.tick).toBe(last);
  });
});
