// The guard of a giant made of the Heavy Shieldbearer, and the block the Giant Sandstone Golem's cue names.
// The plan: game-plan/ENEMIES-behaviours.md l.163, the Heavy Shieldbearer: "`GuardArc` 100 degrees full centred
// on its facing, measured to the attack origin or incoming projectile. A guard in motion or wind-up reduces
// eligible direct frontal damage to half (`GuardMultiplier`) ... Hits resolving from behind, area hits, and
// weapons flagged as piercing bypass guard"; "stops turning during a tell". ENEMIES-bosses.md l.612, LR74: a
// giant "is a regular made large". ENEMIES-behaviours.md l.194, the Giant Shield Shove's Recovery: "Guard off".
// game-plan/boss-cards/LA4-scorched-wastes.md l.246, the Giant Sandstone Golem: "`GuardArc` 100 degrees halves
// direct frontal damage while walking or winding up, showing stone sparks instead of a flinch; back, area and
// piercing hits bypass guard"; l.250, its opening: "guard completely down". ENEMIES-bosses.md l.662, the
// Bulwark Slam's recovery: "hits from the front land on the planted shield at normal damage".
// The block as a moment: game-plan/sound/cues.tsv l.525 (the Golem's "landing or hit of shield block": "A blow
// lands on a great stone slab shield"), by the lead's ruling of Dec 4, 2026, 4:50 AM MT: the tick a rider's
// direct frontal hit is halved by the guard.
// Every expected number is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
import { enemyCardNumber, kitCardNumber, levels, proseNumber } from '../../../src/data/index';
import { boss } from '../../../src/sim/boss/index';
import type { EnemyHit, LevelId } from '../../../src/sim/contract/index';
import { NEAR, TEST_WEAPON, at, bossBody, bossFixture, enter, momentOf, moments, own, radians, rideTo, tick, until } from './helpers';
import type { BossFixture } from './helpers';

/** Every test of this file plays whole fights of the boss, some of them every fight of the data: its time limit, in ms; no number of the game. */
const GUARD_TEST_MS = 60_000;
vi.setConfig({ testTimeout: GUARD_TEST_MS });

const SHOVE = 'Giant Shield Shove, inherited giant Heavy Shieldbearer move';
/** The guard's whole angle, in radians, and the share of a hit it lets through. */
const arc = (): number => radians(proseNumber('heavy_shieldbearer_GuardArc_deg'));
const share = (): number => proseNumber('GuardMultiplier');
/** A degree: how far inside or outside the arc's edge a test stands. */
const TURN = radians(1);

/** Each fight of a Breaker or a giant the levels hold, once a land, card and form; `heavy` where it is a giant made of the Heavy. */
function fights(): { level: LevelId; fight: number; land: number; who: string; heavy: boolean }[] {
  const out: { level: LevelId; fight: number; land: number; who: string; heavy: boolean }[] = [];
  const seen = new Set<string>();
  for (const land of levels) {
    for (const lv of land.levels) {
      lv.fights.forEach((x, fight) => {
        if (x.lord === true || (x.role !== 'Breaker' && x.giantOf === undefined)) return;
        const key = `${land.number} ${x.card} ${x.strongerForm}`;
        if (seen.has(key)) return;
        seen.add(key);
        out.push({ level: `LA${land.number}.${lv.level}`, fight, land: land.number, who: x.who, heavy: x.giantOf?.[0] === 'Heavy' });
      });
    }
  }
  return out;
}

/** A giant made of the Heavy in its ring: the first the data holds, or a land's. */
function heavy(land?: number): BossFixture {
  const where = fights().find((x) => x.heavy && (land === undefined || x.land === land));
  if (!where) throw new Error(`no giant made of the Heavy${land === undefined ? '' : ` in land ${land}`}`);
  const f = bossFixture({ level: where.level });
  enter(f, where.fight);
  expect(own(f).giant).toBe('Heavy');
  return f;
}

/** A distance at which the Shove's When and the Bulwark Slam's both hold. */
function bothRange(): number {
  const d = enemyCardNumber(SHOVE, 'When', 'within_L') - NEAR;
  expect(d).toBeLessThan(kitCardNumber('G4', 'When', 'within_L'));
  return d;
}

/** The knight at a distance from the giant on the side of the ring's middle (the stub of the rider moves nobody). */
function keep(f: BossFixture, away: number): void {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f).pos;
  const inward = Math.hypot(ring.x - b.x, ring.y - b.y) > NEAR ? Math.atan2(ring.y - b.y, ring.x - b.x) : 0;
  rideTo(f, at(b, inward, away));
}

/** Run with the knight kept in both ranges between two attacks (in a tell and a strike he stays) to the first tick of a phase of an attack. */
function to(f: BossFixture, phase: string, attack: string): void {
  until(f, () => {
    const o = own(f);
    if (o.phase !== 'tell' && o.phase !== 'strike') keep(f, bothRange());
    return o.phase === phase && o.attack === attack;
  }, `${attack} ${phase}`);
}

/** A small hit on the boss: the share of it that landed, and whether its event says the guard cut it. */
function struck(f: BossFixture, part: Partial<EnemyHit> = {}): { share: number; guarded: boolean } {
  const b = bossBody(f);
  // Small, so that a probe on every tick of a loop leaves the boss alive: a measure of the test, no number of the game.
  const amount = b.hp / 100000;
  const before = f.ctx.events.length;
  const dealt = boss.damage(f.state, f.ctx, b, { enemyId: b.id, amount, weapon: TEST_WEAPON, crit: false, ...part }).dealt;
  const said = f.ctx.events.slice(before).filter((e) => e.type === 'enemyHit');
  expect(said).toHaveLength(1);
  const e = said[0]!;
  if (e.type !== 'enemyHit') throw new Error('no enemyHit');
  expect(e.amount).toBeCloseTo(dealt);
  return { share: dealt / amount, guarded: e.guarded === true };
}

function cut(got: { share: number; guarded: boolean }, what: string): void {
  expect(got.share, what).toBeCloseTo(share());
  expect(got.guarded, what).toBe(true);
}

function whole(got: { share: number; guarded: boolean }, what: string, times = 1): void {
  expect(got.share, what).toBeCloseTo(times);
  expect(got.guarded, what).toBe(false);
}

describe('the data of the guard', () => {
  it('the arc is a part of a half turn and the share a part of the hit', () => {
    expect(arc()).toBeGreaterThan(0);
    expect(arc()).toBeLessThan(Math.PI);
    expect(share()).toBeGreaterThan(0);
    expect(share()).toBeLessThan(1);
  });
});

describe('the guard of the Giant Heavy while it winds up', () => {
  it('in the Shove\'s tell a direct hit from inside the arc round the locked aim is cut to the guard\'s share and says so; outside the arc, from behind, an area hit, a piercing hit and a strike with no place land whole', () => {
    const f = heavy();
    to(f, 'tell', 'shove');
    const b = bossBody(f);
    const aim = own(f).aim;
    const d = bothRange();
    for (const a of [0, arc() / 2 - TURN, -(arc() / 2 - TURN)]) cut(struck(f, { kind: 'direct', from: at(b.pos, aim + a, d) }), `from ${a}`);
    for (const a of [arc() / 2 + TURN, -(arc() / 2 + TURN), Math.PI / 2, Math.PI]) whole(struck(f, { kind: 'direct', from: at(b.pos, aim + a, d) }), `from ${a}`);
    whole(struck(f, { kind: 'area', from: at(b.pos, aim, d) }), 'an area hit from the front');
    whole(struck(f, { kind: 'direct', pierces: true, from: at(b.pos, aim, d) }), 'a piercing hit from the front');
    whole(struck(f, { kind: 'direct' }), 'a strike with no place');
  });

  it('it stops turning at the tell, through the strike: a hit that names no place comes from where the knight stands, cut while he stands in the locked front and whole once he has ridden round behind', () => {
    const f = heavy();
    to(f, 'tell', 'shove');
    const b = bossBody(f);
    const aim = own(f).aim;
    cut(struck(f), 'the knight where the tell locked');
    rideTo(f, at(b.pos, aim + Math.PI, bothRange()));
    whole(struck(f), 'the knight behind it');
    // And on the next tick of the tell, the knight still behind: the front has not turned to him.
    tick(f);
    expect(own(f).phase).toBe('tell');
    whole(struck(f), 'the knight behind it, a tick on');
    rideTo(f, at(b.pos, aim, bothRange()));
    cut(struck(f), 'the knight in front again');
    // Through the strike the front is the locked aim still: behind it he lands whole, before it he is cut.
    until(f, () => own(f).phase === 'strike', 'the Shove strikes');
    expect(own(f).attack).toBe('shove');
    rideTo(f, at(b.pos, aim + Math.PI, bothRange()));
    whole(struck(f), 'the knight behind it in the strike');
    rideTo(f, at(b.pos, aim, bothRange()));
    cut(struck(f), 'the knight in front in the strike');
  });
});

describe('the guard of the Giant Heavy while it walks', () => {
  it('the front is the way to the knight: wherever he rides, his own hit is cut, a hit from the far side lands whole, and the arc\'s edges lie the half arc to either side of the way to him', () => {
    const f = heavy();
    // The knight beyond the Shove's range: the giant walks at him.
    const far = kitCardNumber('G4', 'When', 'within_L') + 1;
    until(f, () => {
      keep(f, far);
      return own(f).phase === 'approach';
    }, 'the giant walks');
    const b = bossBody(f);
    for (const way of [0, 1, 2, 3, 4, 5].map((k) => k * radians(60))) {
      rideTo(f, at(b.pos, way, far));
      cut(struck(f), `the knight at ${way}`);
      whole(struck(f, { kind: 'direct', from: at(b.pos, way + Math.PI, far) }), `behind, the knight at ${way}`);
      for (const side of [1, -1]) {
        cut(struck(f, { kind: 'direct', from: at(b.pos, way + side * (arc() / 2 - TURN), far) }), `inside the edge, the knight at ${way}`);
        whole(struck(f, { kind: 'direct', from: at(b.pos, way + side * (arc() / 2 + TURN), far) }), `outside the edge, the knight at ${way}`);
      }
    }
    expect(own(f).phase).toBe('approach');
  });
});

describe('the guard of the Giant Heavy through its loop', () => {
  it('is up in the entry, the tells, the strikes and the rests; off in the Shove\'s recovery; in the Slam\'s recovery the front hit lands whole on the planted shield and the back is open; in the opening it is down and the giant open', () => {
    const f = heavy();
    const bonus = f.data.number('open_bonus_giant');
    expect(bonus).toBeGreaterThan(0);
    const seen = new Map<string, Set<string>>();
    const note = (key: string, got: { share: number; guarded: boolean }): void => {
      if (!seen.has(key)) seen.set(key, new Set());
      seen.get(key)!.add(`${got.share.toFixed(6)} ${got.guarded}`);
    };
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    for (let i = 0; i < limit && own(f).loop < 1; i++) {
      const o = own(f);
      if (o.phase !== 'tell' && o.phase !== 'strike') keep(f, bothRange());
      const b = bossBody(f).pos;
      const k = f.state.rider.pos;
      const key = `${o.phase} ${o.phase === 'entry' || o.phase === 'rest' || o.phase === 'opening' ? '' : o.attack}`.trim();
      // The knight's own hit, from where he stands, and a hit from the place opposite him across the giant.
      note(`${key}, front`, struck(f));
      note(`${key}, back`, struck(f, { kind: 'direct', from: { x: 2 * b.x - k.x, y: 2 * b.y - k.y } }));
      tick(f);
    }
    expect(own(f).loop).toBe(1);
    const as = (s: number, guarded: boolean): string[] => [`${s.toFixed(6)} ${guarded}`];
    const up = { front: as(share(), true), back: as(1, false) };
    const off = { front: as(1, false), back: as(1, false) };
    const expected: Record<string, { front: string[]; back: string[] }> = {
      'entry': up,
      'tell shove': up,
      'strike shove': up,
      'recovery shove': off,
      'rest': up,
      'tell bulwark': up,
      'strike bulwark': up,
      'recovery bulwark': { front: as(1, false), back: as(1 + bonus, false) },
      'opening': { front: as(1 + bonus, false), back: as(1 + bonus, false) },
    };
    const got: Record<string, { front: string[]; back: string[] }> = {};
    for (const key of Object.keys(expected)) got[key] = { front: [...(seen.get(`${key}, front`) ?? [])], back: [...(seen.get(`${key}, back`) ?? [])] };
    expect(got).toEqual(expected);
    // And the loop held no phase the table does not name.
    expect([...seen.keys()].map((k) => k.split(',')[0]).filter((k) => !(k! in expected))).toEqual([]);
  });
});

describe('who carries the guard', () => {
  it('every giant made of the Heavy the data holds, in every land that has one, and no other giant and no Breaker', () => {
    let heavies = 0;
    let others = 0;
    for (const where of fights()) {
      const f = bossFixture({ level: where.level });
      enter(f, where.fight);
      const who = `${where.who} of land ${where.land}`;
      // The knight's own hit on the first tick of the fight, and in the first tell.
      const first = struck(f);
      until(f, () => {
        if (own(f).phase !== 'tell') keep(f, NEAR + bossBody(f).radius + f.data.number('rider_body_radius_L'));
        return own(f).phase === 'tell';
      }, `${who} tells`);
      const told = struck(f);
      if (where.heavy) {
        cut(first, who);
        cut(told, who);
        heavies += 1;
      } else {
        whole(first, who);
        whole(told, who);
        others += 1;
      }
    }
    expect(heavies).toBeGreaterThan(1);
    expect(others).toBeGreaterThan(heavies);
  });
});

describe('the Golem\'s block as a moment', () => {
  const BLOCK = /landing or hit of shield block/;

  /** The land of the one body the data keys the block's moment to. */
  function golemLand(): number {
    const lands = fights().filter((x) => x.heavy).map((x) => x.land).filter((land) => {
      try {
        momentOf(heavy(land), BLOCK);
        return true;
      } catch {
        return false;
      }
    });
    expect(lands).toHaveLength(1);
    return lands[0]!;
  }

  it('is said on the tick of each hit the guard cuts, and of no hit that lands whole', () => {
    const f = heavy(golemLand());
    const block = momentOf(f, BLOCK);
    to(f, 'tell', 'shove');
    const b = bossBody(f);
    const aim = own(f).aim;
    const d = bothRange();
    expect(moments(f, block)).toEqual([]);
    const t0 = f.state.clock.tick;
    cut(struck(f), 'the knight in front');
    expect(moments(f, block)).toEqual([{ moment: block, tick: t0 }]);
    whole(struck(f, { kind: 'direct', from: at(b.pos, aim + Math.PI, d) }), 'from behind');
    whole(struck(f, { kind: 'area', from: at(b.pos, aim, d) }), 'an area hit');
    whole(struck(f, { kind: 'direct', pierces: true, from: at(b.pos, aim, d) }), 'a piercing hit');
    expect(moments(f, block)).toEqual([{ moment: block, tick: t0 }]);
    tick(f);
    cut(struck(f, { kind: 'direct', from: at(b.pos, aim, d) }), 'a direct hit from the front');
    cut(struck(f), 'the knight in front, the same tick');
    expect(moments(f, block)).toEqual([{ moment: block, tick: t0 }, { moment: block, tick: t0 + 1 }, { moment: block, tick: t0 + 1 }]);
    // With the guard off, in the Shove's recovery, the front hit lands whole and nothing is said.
    to(f, 'recovery', 'shove');
    whole(struck(f), 'in the recovery');
    expect(moments(f, block)).toHaveLength(3);
  });

  it('is said by no other giant made of the Heavy: its guard cuts the hit and the moment is the Golem\'s alone', () => {
    const golem = golemLand();
    const block = momentOf(heavy(golem), BLOCK);
    let others = 0;
    for (const where of fights().filter((x) => x.heavy && x.land !== golem)) {
      const f = heavy(where.land);
      to(f, 'tell', 'shove');
      cut(struck(f), `${where.who} of land ${where.land}`);
      expect(moments(f, block), `${where.who} of land ${where.land}`).toEqual([]);
      others += 1;
    }
    expect(others).toBeGreaterThan(0);
  });
});
