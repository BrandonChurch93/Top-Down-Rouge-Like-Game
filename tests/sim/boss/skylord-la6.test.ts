// Shatter the Hot Slab, the signature of the Ember Wyrm (game-plan/boss-cards/LA6-ashen-citadel.md l.105 to
// l.110): one describe a line of its card, Sees, Happens, Can do, Never, and the stronger form's line. Every
// expected number is read from the data by its name, never from the role's kit or the signature's file.
//
// The two seams of this signature the role does not ask at yet (WAITS, src/sim/boss/skylord-la6.ts): `landed`
// and `struck`. A test asks at them as the role will: `landed` once on the tick a Block Drop's block lands,
// `struck` once for each hit of a weapon on a fallen block. The slab is the role's own block, fallen in the
// role's own Block Drop, wherever the test needs no other place for it.
//
// Five numbers of l.106 and l.107 have no name in the data yet (asked of the data agent, its DV16): the
// fixture stands another number of the data in for each (signs-b-helpers.ts), so the rule is proved and not
// the value.
import { describe, expect, it } from 'vitest';
import { buildData } from '../../../src/sim/contract/index';
import type { Shape } from '../../../src/sim/contract/index';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { Block, SkylordKit } from '../../../src/sim/boss/skylord';
import { HOT_SLAB_KEY, SLAB_SHARD, hotSlabOwn, shatterTheHotSlab } from '../../../src/sim/boss/skylord-la6';
import { NEAR, at, awayFrom, hazardById, phaseLog, rideTo, standing, tick, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { landFixture, named, unnamed, withStandIns } from './signs-b-helpers';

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

/** The role's own Block Drop lands its block: the tick it fell, and what the signature answers the role. */
function drop(f: F) {
  untilPhase(f, 'flight');
  const block = own(f).blocks[own(f).blocks.length - 1]!;
  const before = structuredClone(block);
  const got = S.landed!(f.state, f.ctx, f.fight, f.body, block);
  expect(block).toEqual(before);
  return { block, lines: got?.lines ?? null };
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
  return at(f.body.pos, Math.atan2(ring.y - f.body.pos.y, ring.x - f.body.pos.x), away);
}

const capsules = (marks: Shape[]) => marks.map((m) => structuredClone(m) as Capsule);
/** The four sides of a slab on the floor's own axes: right, down, left and up of the screen. */
const SIDES: P[] = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }];

describe('Shatter the Hot Slab, Sees (LA6 l.106)', () => {
  it('the slab that lands throws four lines from its four sides: Slab Shard, Graze, each from the slab\'s edge, ember_wyrm.shard_length_L long and ember_wyrm.shard_width_L wide', () => {
    const f = wyrm();
    expect(f.fight.own[HOT_SLAB_KEY]).toBeUndefined();
    const ring = f.fight.ring!;
    // The rider waits in the ring's middle: the slab falls there, far from the wall.
    rideTo(f, { x: ring.x, y: ring.y });
    const { block, lines } = drop(f);
    expect(far(block, ring) + block.r + n(f, 'ember_wyrm.shard_length_L')).toBeLessThan(ring.r);
    expect(lines).not.toBeNull();
    expect(lines!.name).toBe(SLAB_SHARD);
    expect(lines!.class).toBe('Graze');
    expect(lines!.marks).toHaveLength(SIDES.length);
    capsules(lines!.marks).forEach((m, k) => {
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

  named('ember_wyrm.shard_tell_s', 'the plan\'s own numbers stand by their names: ember_wyrm.shard_tell_s, ember_wyrm.shard_length_L, ember_wyrm.shard_width_L', () => {
    const f = wyrm(false, real);
    const ring = f.fight.ring!;
    rideTo(f, { x: ring.x, y: ring.y });
    const { lines } = drop(f);
    const m = capsules(lines!.marks)[0]!;
    expect(lines!.tellS).toBe(real.number('ember_wyrm.shard_tell_s' as never));
    expect(m.x1 - m.x0).toBeCloseTo(real.number('ember_wyrm.shard_length_L' as never), 9);
    expect(m.r).toBeCloseTo(real.number('ember_wyrm.shard_width_L' as never) / 2, 9);
  });

  it.todo('through the role: on the tick the Molten Slab Drop\'s block lands the role asks `landed` and lays the four lines as hazards of its own, a tell of ember_wyrm.shard_tell_s and then live (WAITS for J2: the seam)');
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

  it.todo('through the role: a weapon\'s hit on the slab reaches `struck`; at its word the role takes the slab off the floor, drops the Wyrm where it hovers, opens it for ember_wyrm.slab_vent_open_s and clears its marks not yet live (WAITS for J2: the seam; and for the slab as a body a weapon can hit)');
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
    expect(drop(f).lines!.tellS).toBe(tellS);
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
  it('the role with no signature handed in keeps no cracked slab, and plays the same loop tick for tick', () => {
    const loop = (f: F) => phaseLog(f, () => own(f).loop >= 1);
    const a = plain();
    const b = wyrm();
    expect(loop(b)).toEqual(loop(a));
    expect(a.fight.own[HOT_SLAB_KEY]).toBeUndefined();
    expect(b.state.hazards).toEqual(a.state.hazards);
  });
});

if (unnamed('ember_wyrm.shard_tell_s') || unnamed('ember_wyrm.slab_break_hits')) {
  describe('Shatter the Hot Slab, while the data holds no name for a number of l.106 and l.107 (asked of the data agent)', () => {
    it('no shard line is laid, the slab does not break and the smoke drops nobody: the slab is the kit\'s plain block', () => {
      const f = wyrm(false, real);
      untilPhase(f, 'flight');
      const { block, lines } = slabAt(f, fromWyrm(f, NEAR));
      expect(lines).toBeNull();
      for (let k = 0; k < real.number('tithe_rider.spill.coins'); k++) expect(hit(f, block)).toBeNull();
      expect(own(f).blocks).toContainEqual(block);
      tick(f);
      expect(f.fight.open).toBe(false);
    });
  });
}
