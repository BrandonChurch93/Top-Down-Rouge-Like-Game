// Shatter the Hot Slab in a ridden game (OWED O860 and O223; the card, game-plan/boss-cards/LA6-ashen-citadel.md
// l.107: "The cracked slab breaks after 3 hits from the rider's weapons"; l.108 "step between the four lines").
// The file beside this one (skylord-la6.test.ts) holds the signature on a fixture, its hits told by the test's
// own hand; this one asks whether a weapon of the knight's reaches the slab in the game as it is played.
//
// The real loop (src/sim/loop/) with every real module of the registry, the rider's, the weapons' and the
// boss's too: no role and no signature is handed in by the test, and the knight is moved by his inputs alone;
// his weapons strike as the game has them strike. The level is the data's first whose fight is the Skylord's
// in land 6, in each form (role-helpers.ts, fightOf). The hand of the measure, as warlord-la7-ride.test.ts
// has it: the knight starts as a first ride starts, the wave's clock is put one tick before the Wyrm's fight
// and the fights before it are marked done, and his health is filled before every tick (whether he lives is
// not asked here). What is read: the events of each step, the role's own state (skylordOwn), the signature's
// (hotSlabOwn) and the role's parts by their name (partName, BLOCK_PART), each through its owner's export.
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { partName } from '../../../src/sim/boss/role';
import { BLOCK_PART, skylordOwn } from '../../../src/sim/boss/skylord';
import { HOT_SLAB_KEY, SLAB_SHARD, hotSlabOwn } from '../../../src/sim/boss/skylord-la6';
import { ticksOf } from '../../../src/sim/contract/index';
import type { State } from '../../../src/sim/contract/index';
import { STEER_GRID, buildModules, createSim } from '../../../src/sim/index';
import type { InputBody } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import type { BedRider } from '../integration/bed';
import { fightOf } from './role-helpers';

/** The time limit of a test of this file, in the machine's milliseconds: it rides the real loop with every real module (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000 for such a test); no number of the game. */
const REAL_RIDE_MS = 240_000;
vi.setConfig({ testTimeout: REAL_RIDE_MS });

const LAND = 6;
type P = { x: number; y: number };
const far = (a: P, b: P) => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));
/** A name of the data this file reads as a number. */
const num = (name: string) => data.number(name as Parameters<typeof data.number>[0]);
/** The slabs' targets that stand: the parts the role laid on its fallen blocks. */
const targets = (state: State) => state.enemies.filter((e) => !e.gone && partName(e) === BLOCK_PART);

/** The four diagonals of a slab that lies on the floor's own axes, as units: geometry, no number of the game. */
const DIAGONALS: P[] = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, y]) => ({ x: x! * Math.SQRT1_2, y: y! * Math.SQRT1_2 }));

/**
 * A rider who does what the card's "Can do" says: while a cracked slab lies he rides to a corner of it, in
 * along its diagonal (the way between two of its four lines), where his weapons reach it. With no slab on
 * the floor, and when `seeks` is false (the other rider, the control), he is the bed's own rider, who seeks
 * nothing.
 */
class AtTheSlab implements BedRider {
  /** The corner he has chosen of the slab he rides for: the slab's number and the diagonal's unit. */
  private corner: { slab: number; u: P } | null = null;

  constructor(private readonly bed: BedRider, private readonly seeks = true) {}

  inputs(state: State): InputBody[] {
    const fight = state.boss;
    if (!this.seeks || state.run.overlay !== null || fight === null || fight.stage !== 'fight' || fight.own[HOT_SLAB_KEY] === undefined) return this.bed.inputs(state);
    const at = state.rider.pos;
    // The nearest slab that lies.
    const slab = targets(state).sort((a, b) => far(a.pos, at) - far(b.pos, at) || a.id - b.id)[0];
    if (slab === undefined) return this.bed.inputs(state);
    // A corner of it, reached along the slab's diagonal: the way between two of its four lines. The corner is
    // chosen once a slab: the nearest to him of those that lie in the ring with room for his body (a slab may
    // lie against the ring's wall). He rides for a place on that diagonal a reach nearer the slab than he
    // is, and never nearer than the corner.
    const reach = slab.radius + num('rider_body_radius_L');
    if (this.corner?.slab !== slab.id) {
      const ring = fight.ring;
      const free = DIAGONALS.filter((u) => ring === null || far({ x: slab.pos.x + u.x * reach, y: slab.pos.y + u.y * reach }, ring) + num('rider_body_radius_L') <= ring.r);
      const near = (u: P) => far({ x: slab.pos.x + u.x * reach, y: slab.pos.y + u.y * reach }, at);
      const best = [...free].sort((a, b) => near(a) - near(b))[0];
      if (best === undefined) return this.bed.inputs(state);
      this.corner = { slab: slab.id, u: best };
    }
    const u = this.corner.u;
    const along = Math.max(reach, (at.x - slab.pos.x) * u.x + (at.y - slab.pos.y) * u.y - reach);
    const to = { x: slab.pos.x + u.x * along, y: slab.pos.y + u.y * along };
    const d = far(to, at);
    if (d <= 0) return [];
    // `+ 0`: no minus zero goes into an input (as the bed's riders have it).
    return [{ type: 'steer', x: Math.round(((to.x - at.x) / d) * STEER_GRID) + 0, y: Math.round(((to.y - at.y) / d) * STEER_GRID) + 0 }];
  }
}

/** One slab of a ride that broke. */
interface Broken {
  /** The hits the signature had counted on it on the tick before it broke. */
  hitsBefore: number;
  /** How often the cue of the break was said on that tick. */
  said: number;
  /** Its target stood the tick before and is gone with it; the block is off the role's floor. */
  targetGone: boolean;
  offTheFloor: boolean;
  /** The smoke reached the Wyrm (the cue of the updraft, on that tick): how far its middle was from the slab's, whether it stands open and for how many ticks. */
  smoke: { away: number; open: boolean; openTicks: number } | null;
}

interface Ride {
  level: string;
  /** The slabs that lay as targets in the ride. */
  slabs: number;
  broken: Broken[];
  /** The cue of the break said for no slab that broke on that tick; the cue of the updraft said with no break. */
  strayBreaks: number;
  straySmokes: number;
  /** The most hits the signature held on a slab that lay: never the count itself. */
  mostHeld: number;
  /** His hits by a Slab Shard in the whole ride, on his way to a corner too. */
  shards: number;
  /** The ticks he stood on a slab's corner (his circle against the slab's, within cornerRoom of its diagonal), and his hits by a Slab Shard on such a tick. */
  onCorner: number;
  shardsOnCorner: number;
  /** The ticks of the fight ridden. */
  fought: number;
}

/**
 * The room of a slab's corner, in L: how far to either side of the slab's diagonal a knight against the slab
 * is still clear of both lines beside him, by his whole body. From the data's names and the slab's own
 * radius: his middle on the diagonal is `reach` from the slab's, so reach times the diagonal's unit from
 * each line's middle; a line reaches half its width from there, and his body its radius.
 */
function cornerRoom(slabR: number): number {
  return (slabR + num('rider_body_radius_L')) * Math.SQRT1_2 - num('ember_wyrm.shard_width_L') / [slabR, slabR].length - num('rider_body_radius_L');
}

/** The slabs a ride is ridden to: a count of the test, no number of the game. */
const BREAKS = 3;

/** A length under which two places are one to this file's reading: a slack of the test, no number of the game. */
const HAIR = 1e-6;

/** A ridden fight of the Ember Wyrm: to BREAKS broken slabs and a smoke, or `ticks` ticks of the fight where given; a level's length of fight at the most. */
function ride(strong: boolean, seed: number, seeks: boolean, ticks?: number): Ride {
  const where = fightOf('Skylord', strong, LAND);
  const row = data.level(where.level);
  const who = where.fight;
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < who);
  state.clock.wave = ticksOf(row.fights[who]!.atS) - 1;
  const rider = new AtTheSlab(new EveryTickRider(seed), seeks);
  const out: Ride = { level: where.level, slabs: 0, broken: [], strayBreaks: 0, straySmokes: 0, mostHeld: 0, shards: 0, onCorner: 0, shardsOnCorner: 0, fought: 0 };
  // The guard of the ride: as long as the level's waves last, a length of the data.
  const cap = ticks ?? ticksOf(row.lengthS);
  const riderR = num('rider_body_radius_L');
  const seen = new Set<number>();
  /** The slabs as they lay after the tick before: the block's number, its hits, its target's number and place. */
  let before: { block: number; hits: number; part: number; x: number; y: number }[] = [];
  for (let steps = 0; state.run.end === null && out.fought < cap && steps < 4 * cap; steps++) {
    state.rider.hp = state.rider.maxHp;
    const tick = state.clock.tick;
    // On a slab's corner: his circle against the slab's, and nearer its diagonal than the corner's own room.
    const onCorner = targets(state).some((t) => {
      const dx = Math.abs(state.rider.pos.x - t.pos.x);
      const dy = Math.abs(state.rider.pos.y - t.pos.y);
      return far(t.pos, state.rider.pos) <= t.radius + riderR + HAIR && Math.abs(dx - dy) * Math.SQRT1_2 < cornerRoom(t.radius);
    });
    const events = sim.step(rider.inputs(state)).events;
    if (events.some((e) => e.type === 'bossKilled' && e.fight === who)) break;
    const fight = state.boss;
    if (fight === null || fight.fight !== who || fight.stage !== 'fight' || fight.own[HOT_SLAB_KEY] === undefined) continue;
    const body = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if (body === undefined) continue;
    if (state.clock.tick !== tick) out.fought += 1;
    const role = skylordOwn(fight);
    const held = hotSlabOwn(fight).slabs;
    const breaks = events.filter((e) => e.type === 'bossBeat' && e.id === body.id && e.moment === 'B590').length;
    const smokes = events.filter((e) => e.type === 'bossBeat' && e.id === body.id && e.moment === 'B261').length;
    const grazes = events.filter((e) => e.type === 'riderHit' && e.attack === SLAB_SHARD).length;
    out.shards += grazes;
    if (onCorner) out.shardsOnCorner += grazes;
    if (onCorner) out.onCorner += 1;
    // A slab the signature held the tick before and holds no more, whose target a weapon hit on this tick: it
    // broke (one whose life ran out crumbles with no hit).
    const brokeNow = before.filter((b) => !held.some((s) => s.block === b.block) && events.some((e) => e.type === 'enemyHit' && e.id === b.part));
    for (const b of brokeNow) {
      out.broken.push({
        hitsBefore: b.hits,
        said: breaks,
        targetGone: !targets(state).some((t) => t.id === b.part),
        offTheFloor: !role.blocks.some((k) => k.id === b.block),
        smoke: smokes > 0 ? { away: far(body.pos, b), open: fight.open, openTicks: fight.openUntil - state.clock.tick } : null,
      });
    }
    if (breaks > 0 && brokeNow.length === 0) out.strayBreaks += breaks;
    if (smokes > 0 && brokeNow.length === 0) out.straySmokes += smokes;
    for (const s of held) out.mostHeld = Math.max(out.mostHeld, s.hits);
    before = [];
    for (const b of role.blocks) {
      const slab = held.find((s) => s.block === b.id);
      if (slab === undefined || b.part === undefined) continue;
      if (!seen.has(b.id)) { seen.add(b.id); out.slabs += 1; }
      before.push({ block: b.id, hits: slab.hits, part: b.part, x: b.x, y: b.y });
    }
    if (ticks === undefined && out.broken.length >= BREAKS && out.broken.some((b) => b.smoke !== null)) break;
  }
  return out;
}

const FORMS = [false, true].flatMap((strong) => BED_SEEDS.map((seed) => ({ strong, seed, name: `${strong ? 'the stronger form' : 'the plain form'}, seed ${seed}` })));

describe('Shatter the Hot Slab in a ridden game of land 6 (l.107, l.108; OWED O860, O223)', () => {
  /** The rides of the knight who seeks the slab, ridden once each and read by the tests below. */
  const rides = new Map<string, Ride>();
  const ridden = (r: (typeof FORMS)[number]) => {
    if (!rides.has(r.name)) rides.set(r.name, ride(r.strong, r.seed, true));
    return rides.get(r.name)!;
  };

  for (const r of FORMS) {
    it(`${r.name}: a weapon reaches the slab: the knight on a slab's corner breaks it with his own weapons, at ember_wyrm.slab_break_hits hits and at none before; the cue of the break is said once on that tick, its target goes with it and the block is off the floor`, () => {
      const got = ridden(r);
      expect(got.slabs).toBeGreaterThanOrEqual(BREAKS);
      expect(got.broken.length).toBeGreaterThanOrEqual(BREAKS);
      for (const b of got.broken) {
        // The hits held the tick before were one short of the count: the hit of this tick was the last.
        expect(b.hitsBefore).toBe(num('ember_wyrm.slab_break_hits') - [b].length);
        expect(b.said).toBe([b].length);
        expect(b.targetGone).toBe(true);
        expect(b.offTheFloor).toBe(true);
      }
      // A slab that lies never holds the whole count, and the cue is said for no slab that did not break.
      expect(got.mostHeld).toBeLessThan(num('ember_wyrm.slab_break_hits'));
      expect(got.strayBreaks).toBe(0);
    });

    it(`${r.name}: the smoke: where the cue of the updraft is said the slab broke on that tick, the Wyrm hovered within ember_wyrm.slab_vent_range_L of it and stands open for ember_wyrm.slab_vent_open_s; it is said with no other break`, () => {
      const got = ridden(r);
      const smokes = got.broken.filter((b) => b.smoke !== null).map((b) => b.smoke!);
      expect(smokes.length).toBeGreaterThan(0);
      for (const s of smokes) {
        expect(s.away).toBeLessThanOrEqual(num('ember_wyrm.slab_vent_range_L'));
        expect(s.open).toBe(true);
        expect(s.openTicks).toBe(ticksOf(num('ember_wyrm.slab_vent_open_s')));
      }
      expect(got.straySmokes).toBe(0);
    });

    it(`${r.name}: "Step cleanly between the four cardinal Slab Shard Bolt lines, then rush up": the knight who comes in along the slab's diagonal stands on its corner, and no Slab Shard hits him there`, () => {
      const got = ridden(r);
      expect(got.onCorner).toBeGreaterThan(0);
      expect(got.shardsOnCorner).toBe(0);
    });

    it(`${r.name}: the other rider, who seeks no slab, breaks fewer in as many ticks of the fight: the breaks are the seeker's act`, () => {
      const got = ridden(r);
      const other = ride(r.strong, r.seed, false, got.fought);
      expect(other.fought).toBe(got.fought);
      expect(other.slabs).toBeGreaterThan(0);
      expect(other.broken.length).toBeLessThan(got.broken.length);
      expect(other.strayBreaks).toBe(0);
    });
  }
});
