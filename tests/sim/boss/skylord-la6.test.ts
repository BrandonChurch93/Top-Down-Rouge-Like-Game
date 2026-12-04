// Shatter the Hot Slab, the signature of the Ember Wyrm (game-plan/boss-cards/LA6-ashen-citadel.md l.105 to
// l.110): one describe a line of its card, Sees, Happens, Can do, Never, and the stronger form's line. Every
// expected number is read from the data by its name, never from the role's kit or the signature's file.
//
// The slab is the role's own block, fallen in the role's own Block Drop, and its lines are the hazards the
// role laid at the signature's word. Where a test needs a slab at a place of its own it lays a block as the
// role's Block Drop leaves one and asks the signature's `landed` as the role does. A weapon's hit on the slab
// comes through the role's own door (`hit`) on the slab's own target: a part of the Skylord the role lays on
// the block at the signature's word (`landed` answering `target`; skylord.ts, BLOCK_PART). A slab the test
// lays by itself has no such part: there the test stands a body in the slab. The seam `struck` is also
// asked by itself, for its answer.
//
// Five numbers of l.106 and l.107 had no name in the data until its DV16 (main 4d7e88cd). On a data set
// that names one, the test of its own value runs; on one that does not, the fixture stands another number of
// the data in for it (signs-b-helpers.ts), so the rule is proved and not the value.
import { describe, expect, it, vi } from 'vitest';
import { kitCardDurationS, kitNumber } from '../../../src/data/index';
import { addEnemy, buildData, wholeOf } from '../../../src/sim/contract/index';
import type { Enemy, Hazard, HazardShape } from '../../../src/sim/contract/index';
import { partName } from '../../../src/sim/boss/role';
import { BLOCK_PART, skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { Block, SkylordKit } from '../../../src/sim/boss/skylord';
import { HOT_SLAB_KEY, SLAB_SHARD, hotSlabOwn, shatterTheHotSlab } from '../../../src/sim/boss/skylord-la6';
import { NEAR, at, awayFrom, hazardById, phaseLog, rideTo, standing, tick, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { cueAsks, landFixture, named, saidAt, unnamed, withStandIns } from './signs-b-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file stands on vitest's own 5,000). Its ground: these
// tests ride a fixture, a second or two the file on a quiet machine, and a whole run on two cores under load
// has made such files many times slower; no limit nobody named may redden it. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<SkylordKit>;
type Capsule = { kind: 'capsule'; x0: number; y0: number; x1: number; y1: number; r: number };
type P = { x: number; y: number };

const LAND = 6;
const real = buildData();
/** The stand-ins (a stage of the test): five numbers of the data, no two alike and none the smoke's opening. */
const DATA = withStandIns({
  'ember_wyrm.shard_tell_s': real.number('marshal.isolate_open_s'),
  'ember_wyrm.shard_length_L': real.number('marshal.aura_radius_L'),
  'ember_wyrm.shard_width_L': real.number('rider_body_radius_L'),
  'ember_wyrm.slab_break_hits': real.number('tithe_rider.spill.coins'),
  'ember_wyrm.slab_vent_range_L': real.number('way_out_clear_L'),
});
const S = shatterTheHotSlab().seams;

/** The Ember Wyrm: the Skylord's role with the Citadel's signature. */
const wyrm = (strong = false, data = DATA): F => landFixture((frame) => skylord(frame, [shatterTheHotSlab()]), LAND, 'Skylord', strong, data);
/** The role with no signature handed in. */
const plain = (strong = false): F => landFixture(skylord, LAND, 'Skylord', strong, DATA);
const own = (f: F) => skylordOwn(f.fight);
const slabs = (f: F) => hotSlabOwn(f.fight).slabs;
const n = (f: F, name: string) => f.data.number(name as Parameters<F['data']['number']>[0]);
const far = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
const need = (f: F) => n(f, 'ember_wyrm.slab_break_hits');
/** One hit of a weapon on a slab, as the role will tell it: what the weapon dealt, whatever it is. */
const hit = (f: F, block: Block, dealt = n(f, 'rider_body_radius_L')) => S.struck!(f.state, f.ctx, f.fight, f.body, block, dealt);

/** The Slab Shards the role has laid and that are not spent. */
const shards = (f: F): Hazard[] => f.state.hazards.filter((h) => h.attack === SLAB_SHARD && h.phase !== 'spent');

/** The role's own Block Drop lands its block: the tick it fell, and the lines the role laid from it. */
function drop(f: F) {
  untilPhase(f, 'flight');
  const block = own(f).blocks[own(f).blocks.length - 1]!;
  return { block, lines: shards(f) };
}

/** The slabs' targets that stand: the parts of the Skylord the role laid on its fallen blocks (skylord.ts, BLOCK_PART). */
const targets = (f: F): Enemy[] => f.state.enemies.filter((e) => !e.gone && partName(e) === BLOCK_PART);

/** A body of the fight that stands in a slab the test laid by itself: what a weapon hits when it hits that slab. */
function bodyIn(f: F, block: Block): Enemy {
  return addEnemy(f.state, {
    ...structuredClone(f.body), form: 'helper', owner: 'boss', pos: { x: block.x, y: block.y }, prev: { x: block.x, y: block.y },
    radius: block.r, hurtRadius: block.r, carriesGold: false, ai: {},
  });
}

/** A slab on the floor at a place the test needs: a block as the role's Block Drop leaves it, landed this tick. */
function slabAt(f: F, pos: P) {
  const r = radiusOfBlock();
  const block: Block = { id: own(f).fallen, x: pos.x, y: pos.y, r, until: f.state.clock.tick + f.ctx.ticks(n(f, 'skylord.block_life_s')) };
  own(f).blocks.push(block);
  own(f).fallen += 1;
  const got = S.landed!(f.state, f.ctx, f.fight, f.body, block);
  return { block, lines: got?.lines ?? null };
}

let blockR = -1;
/** A fallen block's radius, as the first Block Drop of a fight of the land leaves it. */
function radiusOfBlock(): number {
  if (blockR < 0) {
    const f = plain();
    untilPhase(f, 'flight');
    blockR = own(f).blocks[0]!.r;
  }
  return blockR;
}

/** Breaks a slab: the hits short of the count, each answered "not yet", then the last one's answer. */
function shatter(f: F, block: Block) {
  for (let k = 1; k < need(f); k++) expect(hit(f, block)).toEqual({ breaks: false, openS: null });
  return hit(f, block);
}

/** A place this far from the Wyrm's body, toward the ring's middle from it. */
function fromWyrm(f: F, away: number): P {
  const ring = f.fight.ring!;
  const r = radiusOfBlock();
  const toward = Math.atan2(ring.y - f.body.pos.y, ring.x - f.body.pos.x);
  // Toward the ring's middle first, then turned by sixteenths of a turn, to the first place that lies in the
  // ring and on no slab that already lies (the role finds a hit's slab by its place).
  for (let k = 0; k < 16; k++) {
    const p = at(f.body.pos, toward + (k * Math.PI) / 8, away);
    if (far(p, ring) + r < ring.r && own(f).blocks.every((b) => far(p, b) > b.r + r)) return p;
  }
  throw new Error('no free place for a slab at that range of the Wyrm');
}

// A hazard's shape is every shape of the contract, the holed one among them (HazardShape); the lines here
// are capsules. What the shape is, is read whole (wholeOf): a line has no hole.
const capsules = (marks: HazardShape[]) => marks.map((m) => structuredClone(wholeOf(m)) as Capsule);
/** The four sides of a slab on the floor's own axes: right, down, left and up of the screen. */
const SIDES: P[] = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }];

describe('Shatter the Hot Slab, Sees (LA6 l.106)', () => {
  it('the slab that lands throws four lines from its four sides: Slab Shard, Graze, each from the slab\'s edge, ember_wyrm.shard_length_L long and ember_wyrm.shard_width_L wide', () => {
    const f = wyrm();
    expect(f.fight.own[HOT_SLAB_KEY]).toEqual({ slabs: [] });
    const ring = f.fight.ring!;
    // The rider waits in the ring's middle: the slab falls there, far from the wall.
    rideTo(f, { x: ring.x, y: ring.y });
    const { block, lines } = drop(f);
    expect(far(block, ring) + block.r + n(f, 'ember_wyrm.shard_length_L')).toBeLessThan(ring.r);
    expect(lines).toHaveLength(SIDES.length);
    for (const h of lines) {
      expect(h.class).toBe('Graze');
      expect(h.owner).toBe('boss');
      expect(h.ownerId).toBe(f.body.id);
    }
    capsules(lines.map((h) => h.shape)).forEach((m, k) => {
      const side = SIDES[k]!;
      expect(m.kind).toBe('capsule');
      expect(m.x0).toBeCloseTo(block.x + side.x * block.r, 9);
      expect(m.y0).toBeCloseTo(block.y + side.y * block.r, 9);
      expect(m.x1).toBeCloseTo(block.x + side.x * (block.r + n(f, 'ember_wyrm.shard_length_L')), 9);
      expect(m.y1).toBeCloseTo(block.y + side.y * (block.r + n(f, 'ember_wyrm.shard_length_L')), 9);
      expect(m.r).toBeCloseTo(n(f, 'ember_wyrm.shard_width_L') / 2, 9);
    });
  });

  it('a line toward a ring wall nearer than its length is drawn only up to the wall; the others keep their length', () => {
    const f = wyrm();
    untilPhase(f, 'flight');
    const ring = f.fight.ring!;
    const short = n(f, 'ember_wyrm.shard_length_L') / 2;
    const r = radiusOfBlock();
    // Half a line's length of floor between the slab's right side and the wall.
    const { block, lines } = slabAt(f, { x: ring.x + ring.r - short - r, y: ring.y });
    const marks = capsules(lines!.marks);
    expect(marks).toHaveLength(SIDES.length);
    expect(far({ x: marks[0]!.x1, y: marks[0]!.y1 }, ring)).toBeCloseTo(ring.r, 9);
    expect(marks[0]!.x1 - marks[0]!.x0).toBeCloseTo(short, 9);
    expect(marks[2]!.x0 - marks[2]!.x1).toBeCloseTo(n(f, 'ember_wyrm.shard_length_L'), 9);
    for (const m of marks) expect(far({ x: m.x1, y: m.y1 }, ring)).toBeLessThanOrEqual(ring.r + NEAR);
    expect(block.x + block.r).toBeLessThan(ring.x + ring.r);
  });

  it('the slab stays for the rest of its skylord.block_life_s: the signature leaves the role\'s block as it fell, and keeps it as cracked with no hit taken', () => {
    const f = wyrm();
    const { block } = drop(f);
    expect(block.until - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'skylord.block_life_s')));
    expect(slabs(f)).toEqual([{ block: block.id, hits: 0 }]);
    expect(own(f).blocks).toEqual([block]);
  });

  it('a slab that has crumbled away is kept no longer: at the next slab\'s landing only slabs that lie are held', () => {
    const f = wyrm();
    const first = drop(f).block;
    hit(f, first);
    until(f, () => !own(f).blocks.some((b) => b.id === first.id), 'the first slab crumbles');
    const ring = f.fight.ring!;
    const second = slabAt(f, { x: ring.x, y: ring.y }).block;
    expect(slabs(f)).toEqual([{ block: second.id, hits: 0 }]);
  });

  it('the lines are told before they fly: laid on the tick the slab lands, a tell of ember_wyrm.shard_tell_s (longer by boss_first_loop_extra_tell_s in the fight\'s first loop), then live for the kit\'s Bolt-line strike, each spent by its first hit', () => {
    const f = wyrm();
    const { lines } = drop(f);
    const landed = f.state.clock.tick;
    expect(own(f).loop).toBe(0);
    const tell = f.ctx.ticks(n(f, 'ember_wyrm.shard_tell_s') + n(f, 'boss_first_loop_extra_tell_s'));
    for (const h of lines) {
      expect(h.phase).toBe('tell');
      expect(h.liveAt - landed).toBe(tell);
      expect(h.endAt - h.liveAt).toBe(f.ctx.ticks(kitCardDurationS('M1', 'Strike')));
      expect(h.once).toBe(true);
    }
    until(f, () => f.state.clock.tick === lines[0]!.liveAt, 'the tell ends');
    expect(lines.every((h) => h.phase === 'live')).toBe(true);
    until(f, () => f.state.clock.tick === lines[0]!.endAt, 'the shards have flown');
    expect(shards(f)).toHaveLength(0);
    // The seam's own answer: the card's tell, plain.
    const again = slabAt(f, { x: f.fight.ring!.x, y: f.fight.ring!.y }).lines!;
    expect(again).toMatchObject({ name: SLAB_SHARD, class: 'Graze', tellS: n(f, 'ember_wyrm.shard_tell_s'), lifeS: kitCardDurationS('M1', 'Strike'), once: true });
  });

  it('each of the three names is needed: with any one of them not in the data no shard is thrown, and the slab still lies and is counted', () => {
    for (const lacking of ['ember_wyrm.shard_tell_s', 'ember_wyrm.shard_length_L', 'ember_wyrm.shard_width_L']) {
      const data: typeof DATA = {
        ...DATA,
        number: (name) => {
          if (name === lacking) throw new Error(`the data holds no ${lacking}`);
          return DATA.number(name);
        },
      };
      const f = wyrm(false, data);
      const { block, lines } = drop(f);
      expect(lines).toHaveLength(0);
      // No line, and the slab is a target all the same: it breaks by its hits, whatever the shards' names.
      expect(S.landed!(f.state, f.ctx, f.fight, f.body, block)).toEqual({ target: { radiusL: block.r } });
      expect(targets(f)).toHaveLength([block].length);
      expect(slabs(f)).toContainEqual({ block: block.id, hits: 0 });
    }
  });

  named('ember_wyrm.shard_tell_s', 'the plan\'s own numbers stand by their names: ember_wyrm.shard_tell_s, ember_wyrm.shard_length_L, ember_wyrm.shard_width_L', () => {
    const f = wyrm(false, real);
    const ring = f.fight.ring!;
    rideTo(f, { x: ring.x, y: ring.y });
    untilPhase(f, 'flight');
    const lines = slabAt(f, { x: ring.x, y: ring.y }).lines!;
    const m = capsules(lines.marks)[0]!;
    expect(lines.tellS).toBe(real.number('ember_wyrm.shard_tell_s' as never));
    expect(m.x1 - m.x0).toBeCloseTo(real.number('ember_wyrm.shard_length_L' as never), 9);
    expect(m.r).toBeCloseTo(real.number('ember_wyrm.shard_width_L' as never) / 2, 9);
  });
});

describe('Shatter the Hot Slab, Happens (LA6 l.107)', () => {
  it('the cracked slab breaks at ember_wyrm.slab_break_hits hits: every hit short of them leaves it lying, the last one breaks it', () => {
    const f = wyrm();
    const { block } = drop(f);
    for (let k = 1; k < need(f); k++) {
      expect(hit(f, block)).toEqual({ breaks: false, openS: null });
      expect(slabs(f)).toEqual([{ block: block.id, hits: k }]);
    }
    expect(hit(f, block)!.breaks).toBe(true);
    expect(slabs(f)).toEqual([]);
    // A broken slab takes no more hits.
    expect(hit(f, block)).toBeNull();
  });

  it('broken while the Wyrm hovers within ember_wyrm.slab_vent_range_L, in its flight to the wall after the drop: the smoke drops it, open for ember_wyrm.slab_vent_open_s', () => {
    const f = wyrm();
    untilPhase(f, 'flight');
    expect(own(f).air).toBe('air');
    // The range is counted from the Wyrm's body to the slab's middle: at the range itself the smoke still reaches.
    const { block } = slabAt(f, fromWyrm(f, n(f, 'ember_wyrm.slab_vent_range_L')));
    expect(shatter(f, block)).toEqual({ breaks: true, openS: n(f, 'ember_wyrm.slab_vent_open_s') });
  });

  it('broken while the Wyrm hovers farther than the range: the slab breaks and the smoke drops nobody', () => {
    const f = wyrm();
    untilPhase(f, 'flight');
    const { block } = slabAt(f, fromWyrm(f, n(f, 'ember_wyrm.slab_vent_range_L') + NEAR));
    expect(shatter(f, block)).toEqual({ breaks: true, openS: null });
  });

  it('"or next tell": broken within the range while the next attack\'s tell fills, the smoke drops it as well', () => {
    const f = wyrm();
    untilPhase(f, 'flight');
    untilPhase(f, 'tell');
    // The Cinder Swoop's tell: the role holds it out of the view at the wall rim, over its shadow.
    expect(own(f).attack).toBe('swoop');
    expect(own(f).air).toBe('out');
    const { block } = slabAt(f, fromWyrm(f, n(f, 'ember_wyrm.slab_vent_range_L') / 2));
    expect(shatter(f, block)).toEqual({ breaks: true, openS: n(f, 'ember_wyrm.slab_vent_open_s') });
  });

  it('a strike under way is played out: a slab broken beside the diving Wyrm breaks, and no smoke drops it', () => {
    const f = wyrm();
    untilPhase(f, 'flight');
    untilPhase(f, 'strike');
    const { block } = slabAt(f, fromWyrm(f, n(f, 'ember_wyrm.slab_vent_range_L') / 2));
    expect(shatter(f, block)).toEqual({ breaks: true, openS: null });
  });

  it('it must hover: a slab broken beside the Wyrm on its perch on the ground breaks, and no smoke drops it', () => {
    const f = wyrm();
    untilPhase(f, 'perch');
    expect(own(f).air).toBe('ground');
    const { block } = slabAt(f, fromWyrm(f, n(f, 'ember_wyrm.slab_vent_range_L') / 2));
    expect(shatter(f, block)).toEqual({ breaks: true, openS: null });
  });

  it('a hit that dealt nothing is no hit, and a hit on a block that is no cracked slab is none of the signature\'s', () => {
    const f = wyrm();
    const { block } = drop(f);
    expect(hit(f, block, 0)).toBeNull();
    expect(slabs(f)).toEqual([{ block: block.id, hits: 0 }]);
    expect(hit(f, { ...block, id: block.id + need(f) })).toBeNull();
    expect(slabs(f)).toEqual([{ block: block.id, hits: 0 }]);
  });

  named('ember_wyrm.slab_break_hits', 'the plan\'s own numbers stand by their names: ember_wyrm.slab_break_hits, ember_wyrm.slab_vent_range_L', () => {
    const f = wyrm(false, real);
    untilPhase(f, 'flight');
    const range = real.number('ember_wyrm.slab_vent_range_L' as never);
    const near = slabAt(f, fromWyrm(f, range)).block;
    for (let k = 1; k < real.number('ember_wyrm.slab_break_hits' as never); k++) expect(hit(f, near)!.breaks).toBe(false);
    expect(hit(f, near)).toEqual({ breaks: true, openS: real.number('ember_wyrm.slab_vent_open_s') });
    const beyond = slabAt(f, fromWyrm(f, range + NEAR)).block;
    expect(shatter(f, beyond)).toEqual({ breaks: true, openS: null });
  });

  it('through the role\'s own door: the hits of the count on a body in the slab take the slab off the floor, drop the Wyrm where it hovers and open it for ember_wyrm.slab_vent_open_s; then the loop is taken up', () => {
    const f = wyrm();
    untilPhase(f, 'flight');
    const { block } = slabAt(f, fromWyrm(f, n(f, 'ember_wyrm.slab_vent_range_L') / 2));
    const stood = bodyIn(f, block);
    const where = { ...f.body.pos };
    for (let k = 1; k < need(f); k++) {
      f.role.hit!(f.state, f.ctx, f.fight, stood, n(f, 'rider_body_radius_L'));
      expect(own(f).blocks).toContainEqual(block);
      expect(own(f).phase).toBe('flight');
      expect(f.fight.open).toBe(false);
    }
    f.role.hit!(f.state, f.ctx, f.fight, stood, n(f, 'rider_body_radius_L'));
    expect(own(f).blocks.some((b) => b.id === block.id)).toBe(false);
    expect(own(f).phase).toBe('beat');
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'ember_wyrm.slab_vent_open_s')));
    expect(f.body.pos).toEqual(where);
    until(f, () => !f.fight.open, 'the opening ends');
    until(f, () => own(f).phase === 'tell', 'the loop is taken up with a tell');
  });

  it('through the role\'s own door: a slab broken beyond the range is off the floor and the Wyrm flies on, never open', () => {
    const f = wyrm();
    untilPhase(f, 'flight');
    const { block } = slabAt(f, fromWyrm(f, n(f, 'ember_wyrm.slab_vent_range_L') + NEAR));
    const stood = bodyIn(f, block);
    for (let k = 0; k < need(f); k++) f.role.hit!(f.state, f.ctx, f.fight, stood, n(f, 'rider_body_radius_L'));
    expect(own(f).blocks.some((b) => b.id === block.id)).toBe(false);
    expect(own(f).phase).toBe('flight');
    expect(f.fight.open).toBe(false);
  });

  // "The cracked slab breaks after 3 hits from the rider's weapons" (l.107): a weapon must reach it. THE HOT
  // SLAB's target (the lead's ruling of Dec 3, 2026, 8:31 PM MT; game-plan/BALANCE-feel.md l.373 "1.00 x
  // 1.00 solid slab"): the role lays a part on the block at the signature's word, the slab's own solid.
  it('a weapon reaches the slab: the slab the Block Drop lands is a target, one part of the Skylord on the slab\'s middle, the circle of the slab\'s own solid (half the kit card S2\'s across_L), with the four lines beside it', () => {
    const f = wyrm();
    const { block, lines } = drop(f);
    expect(lines).toHaveLength(SIDES.length);
    expect(targets(f)).toHaveLength([block].length);
    const part = targets(f)[0]!;
    expect(block.part).toBe(part.id);
    expect(part.pos).toEqual({ x: block.x, y: block.y });
    expect(part.radius).toBe(kitNumber('S2', 'Strike', 'across_L') / [block, block].length);
    expect(part.radius).toBe(block.r);
    expect(part.hurtRadius).toBe(part.radius);
    expect(part.targetable).toBe(true);
    expect(part.contact).toBe(false);
    // The seam's own answer: the target beside the lines.
    const got = S.landed!(f.state, f.ctx, f.fight, f.body, block)!;
    expect(got.target).toEqual({ radiusL: block.r });
    expect(got.lines!.marks).toHaveLength(SIDES.length);
  });

  it('through the role\'s own door, on the slab\'s own target: each hit of a weapon on it is counted in the signature\'s state and leaves the target standing with its bar whole; the last of the count breaks the slab, and its target goes with it', () => {
    const f = wyrm();
    const { block } = drop(f);
    const part = targets(f)[0]!;
    const dealt = n(f, 'rider_body_radius_L');
    for (let k = 1; k < need(f); k++) {
      part.hp -= dealt;
      f.role.hit!(f.state, f.ctx, f.fight, part, dealt);
      expect(slabs(f)).toContainEqual({ block: block.id, hits: k });
      expect(own(f).blocks.some((b) => b.id === block.id)).toBe(true);
      expect(targets(f).map((e) => e.id)).toEqual([part.id]);
      expect(part.hp).toBe(part.maxHp);
    }
    part.hp -= dealt;
    f.role.hit!(f.state, f.ctx, f.fight, part, dealt);
    expect(own(f).blocks.some((b) => b.id === block.id)).toBe(false);
    expect(slabs(f)).toEqual([]);
    expect(targets(f)).toEqual([]);
    expect(saidAt(f, 'B590')).toEqual([f.state.clock.tick]);
  });

  it('a slab that can not break is no target: while the data names no ember_wyrm.slab_break_hits the role lays no part on it, and its lines are thrown all the same', () => {
    const data: typeof DATA = {
      ...DATA,
      number: (name) => {
        if (name === 'ember_wyrm.slab_break_hits') throw new Error('the data holds no ember_wyrm.slab_break_hits');
        return DATA.number(name);
      },
    };
    const f = wyrm(false, data);
    const { block, lines } = drop(f);
    expect(lines).toHaveLength(SIDES.length);
    expect(targets(f)).toEqual([]);
    expect(block.part).toBeUndefined();
    expect(S.landed!(f.state, f.ctx, f.fight, f.body, block)!.target).toBeUndefined();
  });

  it('the role with no signature lays no target on its block', () => {
    const f = plain();
    untilPhase(f, 'flight');
    expect(own(f).blocks).toHaveLength([f].length);
    expect(targets(f)).toEqual([]);
  });
});

describe('Shatter the Hot Slab, Can do (LA6 l.108)', () => {
  it('step between the four lines: the rider against the slab on any of its corners is clear of every line by more than his body; then the hits of the count smoke the Wyrm down', () => {
    const f = wyrm();
    untilPhase(f, 'flight');
    const { block, lines } = slabAt(f, fromWyrm(f, n(f, 'ember_wyrm.slab_vent_range_L')));
    const body = n(f, 'rider_body_radius_L');
    for (let k = 0; k < SIDES.length; k++) {
      const corner = at(block, Math.PI / 4 + (k * Math.PI) / 2, block.r + body);
      for (const m of lines!.marks) expect(awayFrom(m, corner)).toBeGreaterThan(body);
    }
    expect(shatter(f, block)!.openS).toBe(n(f, 'ember_wyrm.slab_vent_open_s'));
  });
});

describe('Shatter the Hot Slab, Never (LA6 l.109)', () => {
  it('never a Slab Shard without its full tell: every slab\'s lines carry ember_wyrm.shard_tell_s, the first and the later ones, near the wall or far from it', () => {
    const f = wyrm();
    const ring = f.fight.ring!;
    const tellS = n(f, 'ember_wyrm.shard_tell_s');
    const first = drop(f);
    for (const h of first.lines) expect(h.liveAt - f.state.clock.tick).toBeGreaterThanOrEqual(f.ctx.ticks(tellS));
    expect(slabAt(f, { x: ring.x - ring.r / 2, y: ring.y + ring.r / 3 }).lines!.tellS).toBe(tellS);
    expect(slabAt(f, { x: ring.x, y: ring.y - ring.r + radiusOfBlock() }).lines!.tellS).toBe(tellS);
  });

  it('never hurts the rider with the smoke: breaking the slab lays no hazard, changes none, and hands the role no mark', () => {
    const f = wyrm();
    untilPhase(f, 'flight');
    const { block } = slabAt(f, fromWyrm(f, n(f, 'ember_wyrm.slab_vent_range_L') / 2));
    rideTo(f, { x: block.x + block.r + n(f, 'rider_body_radius_L'), y: block.y });
    const hazards = structuredClone(f.state.hazards);
    const hp = f.state.rider.hp;
    const answer = shatter(f, block)!;
    expect(Object.keys(answer).sort()).toEqual(['breaks', 'openS']);
    expect(answer.openS).toBe(n(f, 'ember_wyrm.slab_vent_open_s'));
    expect(f.state.hazards).toEqual(hazards);
    expect(f.state.rider.hp).toBe(hp);
  });

  it('never drops the slab without its full Landing ring: with the signature the Molten Slab Drop\'s tell is skylord.drop.tell_s, as the plain role\'s', () => {
    const tells = [wyrm(), plain()].map((f) => {
      until(f, () => own(f).phase === 'tell' && own(f).attack === 'drop', 'the Molten Slab Drop\'s tell');
      const from = f.state.clock.tick;
      const h = hazardById(f, own(f).hazard);
      expect(h.phase).toBe('tell');
      // The card's tell at the least: the role lengthens a fight's first tells, never shortens one.
      expect(h.liveAt - from).toBeGreaterThanOrEqual(f.ctx.ticks(n(f, 'skylord.drop.tell_s')));
      until(f, () => own(f).blocks.length > 0, 'the slab lands');
      expect(f.state.clock.tick).toBeGreaterThanOrEqual(h.liveAt);
      return h.liveAt - from;
    });
    expect(tells[0]).toBe(tells[1]);
  });

  it('no tell is taken away, no mark hidden, the rider neither slowed nor held: the signature touches no hazard, no solid and nothing of the rider', () => {
    const f = wyrm();
    const { block } = drop(f);
    const hazards = structuredClone(standing(f));
    const rider = structuredClone(f.state.rider);
    shatter(f, block);
    expect(standing(f)).toEqual(hazards);
    expect(f.state.rider).toEqual(rider);
  });
});

describe('Shatter the Hot Slab, the stronger form (LA6 l.110): the Dread Ember Wyrm adds Twin Cinder Cross to the loop', () => {
  it('the slab is the same in the stronger form: the same four lines with the same tell, the same hits, the same smoke', () => {
    const lay = (f: F) => {
      untilPhase(f, 'flight');
      const ring = f.fight.ring!;
      const lines = slabAt(f, { x: ring.x, y: ring.y }).lines!;
      const near = slabAt(f, fromWyrm(f, n(f, 'ember_wyrm.slab_vent_range_L') / 2)).block;
      return { lines, answer: shatter(f, near) };
    };
    const a = lay(wyrm(true));
    const b = lay(wyrm(false));
    expect(a.lines).toEqual(b.lines);
    expect(a.answer).toEqual({ breaks: true, openS: real.number('ember_wyrm.slab_vent_open_s') });
    expect(a.answer).toEqual(b.answer);
  });

  it('the stronger form\'s loop has the cross, with the signature as without it', () => {
    const f = wyrm(true);
    expect(own(f).strong).toBe(true);
    until(f, () => own(f).attack === 'cross', 'the Twin Cinder Cross');
  });
});

describe('Shatter the Hot Slab is the Citadel\'s alone', () => {
  it('the role with no signature handed in keeps no cracked slab and lays no shard; the signature adds its lines beside the loop and changes no step of it', () => {
    const loop = (f: F) => phaseLog(f, () => {
      if (f === a) expect(shards(f)).toHaveLength(0);
      else thrown += shards(f).length;
      return own(f).loop >= 1;
    });
    let thrown = 0;
    const a = plain();
    const b = wyrm();
    expect(loop(b)).toEqual(loop(a));
    expect(a.fight.own[HOT_SLAB_KEY]).toBeUndefined();
    expect(thrown).toBeGreaterThan(0);
    expect(b.state.hazards.filter((h) => h.attack !== SLAB_SHARD).map((h) => h.attack)).toEqual(a.state.hazards.map((h) => h.attack));
  });
});

if (unnamed('ember_wyrm.shard_tell_s') || unnamed('ember_wyrm.slab_break_hits')) {
  describe('Shatter the Hot Slab, while the data holds no name for a number of l.106 and l.107 (asked of the data agent)', () => {
    it('no shard line is laid, the slab does not break and the smoke drops nobody: the slab is the kit\'s plain block', () => {
      const f = wyrm(false, real);
      expect(drop(f).lines).toHaveLength(0);
      const { block, lines } = slabAt(f, fromWyrm(f, NEAR));
      expect(lines).toBeNull();
      for (let k = 0; k < real.number('tithe_rider.spill.coins'); k++) expect(hit(f, block)).toBeNull();
      expect(own(f).blocks).toContainEqual(block);
      tick(f);
      expect(f.fight.open).toBe(false);
    });
  });
}

describe('Shatter the Hot Slab, its sounds (game-plan/sound/cues.tsv, B260, B261 and B590)', () => {
  it('the data asks for the three cues by a moment of the Ember Wyrm, and of the Dread Ember Wyrm', () => {
    for (const strong of [false, true]) {
      const f = wyrm(strong);
      for (const cue of ['B260', 'B261', 'B590']) expect(cueAsks(f, cue, 'bossBeat', cue)).toBe(true);
    }
  });

  it('B260, the shard whistles: said on the tick the slab\'s lines fire, once for them all, and not while they are told or fly', () => {
    const f = wyrm();
    const { lines } = drop(f);
    expect(lines.length).toBeGreaterThan(1);
    const fire = lines[0]!.liveAt;
    until(f, () => f.state.clock.tick === fire - 1, 'the last tick of the tell');
    expect(saidAt(f, 'B260')).toEqual([]);
    tick(f);
    expect(saidAt(f, 'B260')).toEqual([fire]);
    until(f, () => f.state.clock.tick === lines[0]!.endAt, 'the shards have flown');
    expect(saidAt(f, 'B260')).toEqual([fire]);
  });

  it('B260 is said at every Molten Slab Drop, whether the rider breaks the slab or not: again for the next loop\'s slab', () => {
    const f = wyrm();
    const first = drop(f).lines[0]!.liveAt;
    until(f, () => own(f).loop >= 1, 'the next loop');
    const second = drop(f).lines.find((h) => h.liveAt > first)!.liveAt;
    until(f, () => f.state.clock.tick === second, 'the next slab\'s lines fire');
    expect(saidAt(f, 'B260')).toEqual([first, second]);
  });

  it('B260 is not said for lines taken away within their tell', () => {
    const f = wyrm();
    const { lines } = drop(f);
    const fire = lines[0]!.liveAt;
    // A stage of the test: the lines are taken off the floor before they fire, as a mark cleared is.
    for (const h of lines) h.phase = 'spent';
    until(f, () => f.state.clock.tick === fire, 'the tick they would have fired');
    expect(saidAt(f, 'B260')).toEqual([]);
  });

  it('B590, the slab breaks: said on the breaking hit and on none before it; B261, the updraft, with it where the smoke reaches the Wyrm', () => {
    const f = wyrm();
    untilPhase(f, 'flight');
    const { block } = slabAt(f, fromWyrm(f, n(f, 'ember_wyrm.slab_vent_range_L') / 2));
    for (let k = 1; k < need(f); k++) {
      hit(f, block);
      expect(saidAt(f, 'B590')).toEqual([]);
      expect(saidAt(f, 'B261')).toEqual([]);
    }
    expect(hit(f, block)).toEqual({ breaks: true, openS: n(f, 'ember_wyrm.slab_vent_open_s') });
    expect(saidAt(f, 'B590')).toEqual([f.state.clock.tick]);
    expect(saidAt(f, 'B261')).toEqual([f.state.clock.tick]);
    // A hit on the place where it lay is no hit on a slab: nothing more is said.
    hit(f, block);
    expect(saidAt(f, 'B590')).toHaveLength(1);
    expect(saidAt(f, 'B261')).toHaveLength(1);
  });

  it('B590 with no B261: a slab broken beyond the smoke\'s range, and one broken beside the Wyrm on its perch', () => {
    const f = wyrm();
    untilPhase(f, 'flight');
    const { block } = slabAt(f, fromWyrm(f, n(f, 'ember_wyrm.slab_vent_range_L') + NEAR));
    expect(shatter(f, block)).toEqual({ breaks: true, openS: null });
    expect(saidAt(f, 'B590')).toEqual([f.state.clock.tick]);
    expect(saidAt(f, 'B261')).toEqual([]);
    const g = wyrm();
    untilPhase(g, 'flight');
    until(g, () => own(g).air === 'ground' && own(g).phase !== 'strike', 'the Wyrm stands on the ground');
    const near = slabAt(g, fromWyrm(g, n(g, 'ember_wyrm.slab_vent_range_L') / 2)).block;
    expect(shatter(g, near)).toEqual({ breaks: true, openS: null });
    expect(saidAt(g, 'B590')).toEqual([g.state.clock.tick]);
    expect(saidAt(g, 'B261')).toEqual([]);
  });

  it('through the role\'s own door: the hits of the count on a body in the slab say both, once', () => {
    const f = wyrm();
    untilPhase(f, 'flight');
    const { block } = slabAt(f, fromWyrm(f, n(f, 'ember_wyrm.slab_vent_range_L') / 2));
    const stood = bodyIn(f, block);
    for (let k = 0; k < need(f); k++) f.role.hit!(f.state, f.ctx, f.fight, stood, n(f, 'rider_body_radius_L'));
    expect(f.fight.open).toBe(true);
    expect(saidAt(f, 'B590')).toEqual([f.state.clock.tick]);
    expect(saidAt(f, 'B261')).toEqual([f.state.clock.tick]);
  });

  it('the role with no signature says none of the three through a whole loop', () => {
    const f = plain();
    until(f, () => own(f).loop >= 1, 'a whole loop');
    for (const cue of ['B260', 'B261', 'B590']) expect(saidAt(f, cue)).toEqual([]);
  });
});
