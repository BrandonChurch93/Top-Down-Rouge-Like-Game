// THE WORD ON THE QUAKE STOMP'S MARK: `ticks`, the plan's way A of a Shockwave ring (the lead's bb11 of Dec 9,
// 2026, 2:55 PM MT; the marks' painter's record MARKS 194 at 0b9bcb70, agent/world-marks-status).
//
// THE PLAN (game-plan/ENEMIES-bosses.md l.280, card B3 of the Siege-Breaker Ogre): "Tell: Shockwave ring
// (FX6-8, way A, LR217) drawn as its full path: the band from 1 L out to the ring wall, centred on the Ogre
// wherever it stands, with one gap 70 degrees wide. ... Short ticks run outward along the band."
// Before this the Quake's hazard carried no mark at all, so the scene laid its tell as way B's fill growing
// out from the hole; the painter's ticks are built and wait on a word a maker writes
// (src/sim/contract/types.ts, DANGER_MARK_KINDS, `ticks`).
//
// WHAT IS HELD:
//  - every land's Breaker: the hazard of its Quake carries a mark from the tick it is laid, the tell's first
//    tick (`mark.from` and `tellAt`, the whole tell before `liveAt`), whose word is `ticks` and whose shape is
//    the band's own form: the card's whole band, a sector about the Breaker from the card's inner to its
//    outer radius with the kit's one gap, the shape the tell shows;
//  - the mark stands unmoved through the tell; through the strike it is the band where it is at that moment
//    (l.282 "Only the band hurts, and only where it is at that moment"; index.ts, quakePrint, the PICK there),
//    the same sector as the whole of the hazard's own shape on every tick;
//  - a strip left unfilled (Land 7) stays the hole of the hazard's shape: the mark's shape is the band whole
//    (HazardMark.shape holds no hole), as the scene lists a shape with a hole (its whole, the hole beside);
//  - no other attack of a Breaker's loop carries the word;
//  - the mark is state: the hash of a state in which a Quake stands is another with the mark than without it
//    (types.ts, DANGER_MARK_KINDS: "the hash moves with it"), so a ride whose checkpoint is cut while a Quake
//    stands moves by its hash;
//  - THE STORED RIDES (a measure, QUAKE_RIDES=1): each stored ride of this data set is played anew, and
//    every Quake in it carries the word from its first tick; the lines say which rides hold a Quake, how
//    many of a ride's checkpoints are cut while one stands, and where the ride leaves its file.
//
// No number of the game is typed: the radii, the gap and the times are the data's and the plan's.
import { describe, expect, it, vi } from 'vitest';
import { cardOverride, levels } from '../../../src/data/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { hashState, wholeOf } from '../../../src/sim/contract/index';
import type { DangerMarkKind, Hazard, HazardMark, LevelId } from '../../../src/sim/contract/index';
import { data, inputsByTick } from '../integration/bed';
import { bossBody, bossFixture, enter, hazard, own, planNumber, radians, tick, untilPhase } from './helpers';
import type { BossFixture } from './helpers';
import { ofThisDataSet, stored } from './word-watch';

/** This file's own limit for a test of the boss's fixture, in milliseconds. No number of the game. */
const FIXTURE_TEST_MS = 60_000;
/** The limit of the measure, which plays every stored ride anew on the real loop. No number of the game. */
const RIDES_MS = 3_600_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The contract's word; tsc holds the name against the contract's list. */
const TICKS: DangerMarkKind = 'ticks';
/** The Quake's card in the kit (ENEMIES-bosses.md l.277, "Card B3: Quake Stomp"): a name, no number of the game. */
const QUAKE_CARD = 'B3';

/** A land's Breaker in its ring: the first such fight of the land, plain or stronger. */
function breaker(land: number): BossFixture {
  for (const lv of levels.find((l) => l.number === land)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker');
    if (fight < 0) continue;
    const f = bossFixture({ level: `LA${land}.${lv.level}` as LevelId });
    enter(f, fight);
    expect(own(f).kind).toBe('breaker');
    return f;
  }
  throw new Error(`land ${land} has no Breaker`);
}

/** A mark as it stands on this tick, copied: the hazard's own may be written again. */
function copyOf(mark: HazardMark | undefined): HazardMark | undefined {
  return mark === undefined ? undefined : structuredClone(mark);
}

/** True where the Breaker's own card sets a gap set for its Quake in place of the kit's one turning gap (LA8-dawnreach-terrace.md l.52, `breaker.quake.gaps`). */
function gapSet(f: BossFixture): boolean {
  return cardOverride(bossBody(f).body, QUAKE_CARD, 'breaker.quake.gaps') !== null;
}

/** The lands that hold a Breaker, by the data. */
const LANDS = levels.filter((l) => l.levels.some((lv) => lv.fights.some((x) => x.role === 'Breaker'))).map((l) => l.number);

describe('the Quake Stomp\'s mark says ticks (ENEMIES-bosses.md l.280, way A of a Shockwave ring)', () => {
  it('every land of the data holds a Breaker', () => {
    expect(LANDS).toEqual(levels.map((l) => l.number));
  });

  for (const land of LANDS) {
    it(`land ${land}: from the tell's first tick the Quake's hazard carries the word and the band's own form, the card's whole path`, () => {
      const f = breaker(land);
      untilPhase(f, 'tell', 'quake');
      const h = hazard(f);
      const b = bossBody(f);
      expect(h.card).toBe(QUAKE_CARD);
      expect(h.phase).toBe('tell');
      // The tick it is laid is the tell's first: the mark shows from it.
      expect(h.tellAt).toBe(f.state.clock.tick);
      const mark = h.mark;
      if (mark === undefined) throw new Error('the Quake\'s hazard carries no mark');
      expect(mark.kind).toBe(TICKS);
      expect(mark.from).toBe(h.tellAt);
      expect(mark.preview).toBeUndefined();
      expect(mark.wide).toBeUndefined();
      // The band's own form: the shape the tell shows, whole (a strip left unfilled is the hazard's hole alone).
      expect(mark.shape).toEqual(wholeOf(h.shape));
      const band = mark.shape;
      if (band.kind !== 'sector') throw new Error(`the Quake's mark is a ${band.kind}, no band with a gap`);
      expect({ x: band.x, y: band.y }).toEqual({ x: b.pos.x, y: b.pos.y });
      expect(band.rInner).toBe(planNumber('breaker.quake.inner_L'));
      expect(band.rOuter).toBe(planNumber('breaker.quake.outer_L'));
      const cast = f.state.hazards.filter((p) => p.owner === 'boss' && p.card === QUAKE_CARD && p.phase !== 'spent');
      if (!gapSet(f)) {
        // The kit's Quake: one hazard, the whole turn less the kit's one gap.
        expect(cast.map((p) => p.id)).toEqual([h.id]);
        expect(band.halfAngle).toBeCloseTo(Math.PI - radians(f.data.number('breaker.quake.gap_deg')) / 2, 9);
      } else {
        // A land's own gap set (breaker.ts, BreakerSeams.gaps; the Titan's four, breaker-la8-gaps.test.ts,
        // which holds the gaps' places and width): one cast of fans, every one with the word and its own fan.
        expect(cast.length).toBeGreaterThan(1);
        for (const p of cast) {
          expect(p.group).toBe(h.id);
          expect(p.mark).toEqual({ kind: TICKS, shape: wholeOf(p.shape), from: h.tellAt });
        }
      }
    });

    it(`land ${land}: the mark stands unmoved through the tell, and through the strike it is the band where it is at that moment`, () => {
      const f = breaker(land);
      untilPhase(f, 'tell', 'quake');
      const id = own(f).hazard;
      const first = copyOf(hazard(f).mark);
      expect(first).toBeDefined();
      let tells = 0;
      while (own(f).phase === 'tell') {
        expect(hazard(f).id).toBe(id);
        expect(hazard(f).mark).toEqual(first);
        tells += 1;
        tick(f);
      }
      expect(tells).toBe(hazard(f).liveAt - first!.from);
      expect(own(f).phase).toBe('strike');
      let strikes = 0;
      let reach = 0;
      while (own(f).phase === 'strike') {
        const h = hazard(f);
        expect(h.id).toBe(id);
        expect(h.phase).toBe('live');
        const mark = h.mark;
        if (mark === undefined) throw new Error('the Quake\'s hazard carries no mark in its strike');
        // The word and the tick it shows from are the tell's; the shape is the band of this tick, whole.
        expect(mark.kind).toBe(TICKS);
        expect(mark.from).toBe(first!.from);
        expect(mark.shape).toEqual(wholeOf(h.shape));
        const band = mark.shape;
        const told = first!.shape;
        if (band.kind !== 'sector' || told.kind !== 'sector') throw new Error('the Quake has no band');
        // It travels outward inside the path the tell showed.
        expect(band.rInner).toBeGreaterThanOrEqual(told.rInner);
        expect(band.rOuter).toBeLessThanOrEqual(told.rOuter);
        expect(band.rOuter).toBeGreaterThan(reach);
        expect(band.halfAngle).toBeLessThanOrEqual(told.halfAngle);
        reach = band.rOuter;
        strikes += 1;
        tick(f);
      }
      expect(strikes).toBeGreaterThan(0);
      const told = first!.shape;
      expect(reach).toBe(told.kind === 'sector' ? told.rOuter : NaN);
    });

    it(`land ${land}: the mark is state: the hash of the state is another with it than without it, in the tell and in the strike`, () => {
      const f = breaker(land);
      for (const phase of ['tell', 'strike'] as const) {
        untilPhase(f, phase, 'quake');
        const bare = structuredClone(f.state);
        const twin = bare.hazards.find((h) => h.id === own(f).hazard)!;
        expect(twin.mark).toBeDefined();
        expect(hashState(bare)).toBe(hashState(f.state));
        delete twin.mark;
        expect(hashState(bare)).not.toBe(hashState(f.state));
      }
    });

    it(`land ${land}: no other attack of the Breaker's loop carries the word`, () => {
      const f = breaker(land);
      const seen = new Map<number, Hazard>();
      const loop = own(f).loop;
      // One whole loop and the Quake of the next.
      for (let quakes = 0; quakes < 2; ) {
        const was = own(f).phase === 'tell' && own(f).attack === 'quake';
        tick(f);
        for (const h of f.state.hazards) if (h.ownerId === bossBody(f).id && !seen.has(h.id)) seen.set(h.id, h);
        if (!was && own(f).phase === 'tell' && own(f).attack === 'quake') quakes += 1;
      }
      expect(own(f).loop).toBeGreaterThan(loop);
      const worded = [...seen.values()].filter((h) => h.mark?.kind === TICKS);
      const quakes = [...seen.values()].filter((h) => h.card === QUAKE_CARD);
      // Two Quakes: each one hazard, or, with a land's own gap set, one cast of fans under one group.
      expect(new Set(quakes.map((h) => h.group ?? h.id)).size).toBe(2);
      if (gapSet(f)) expect(quakes.length).toBeGreaterThan(2);
      else expect(quakes.length).toBe(2);
      expect(worded.length).toBe(quakes.length);
      expect([...new Set(worded.map((h) => h.card))]).toEqual([QUAKE_CARD]);
      expect(seen.size).toBeGreaterThan(quakes.length);
    });
  }
});

/**
 * THE STORED RIDES (the lead's bb11: "say which stored rides hold a Quake and move by their hash"). A
 * measure: QUAKE_RIDES=1. Each ride of this data set is played anew from its file on the real loop; every
 * hazard of card B3 is read on the first tick it stands; the checkpoints the play makes are laid beside the
 * file's. A mark is state (types.ts, DANGER_MARK_KINDS: "the hash moves with it"), so a ride with a Quake
 * differs from its file from the first checkpoint after its first Quake, unless it differed before.
 */
describe.runIf(process.env['QUAKE_RIDES'] === '1')('MEASURE (QUAKE_RIDES=1): the stored rides that hold a Quake', () => {
  it('every Quake of every stored ride carries the word from its first tick; the lines say which rides hold one and where each leaves its file', () => {
    const faults: string[] = [];
    let rides = 0;
    let withQuake = 0;
    let quakes = 0;
    let cutInside = 0;
    for (const s of stored) {
      if (!ofThisDataSet(s.file)) {
        console.log(`QUAKE RIDE ${s.name} | of another data set, not played`);
        continue;
      }
      rides += 1;
      const inputs = inputsByTick(s.file);
      const sim = createSim(s.file.start, s.file.seed, s.file.capRow, buildModules(), { data, buildCommit: s.file.buildCommit });
      const seen = new Set<number>();
      /** The ticks each Quake stands, from the tick its tell began to its hazard's end. */
      const spans: { from: number; to: number }[] = [];
      let first = -1;
      for (let played = 0; played < s.file.steps; played++) {
        sim.step(inputs.get(played) ?? []);
        for (const h of sim.state.hazards) {
          if (h.owner !== 'boss' || h.card !== QUAKE_CARD || seen.has(h.id)) continue;
          seen.add(h.id);
          if (first < 0) first = h.tellAt ?? -1;
          spans.push({ from: h.tellAt ?? h.liveAt, to: h.endAt });
          const mark = h.mark;
          if (mark === undefined || mark.kind !== TICKS) faults.push(`${s.name}: the Quake laid at tick ${h.tellAt} carries ${mark === undefined ? 'no mark' : `the word ${mark.kind}`}`);
          else if (h.phase !== 'tell' || mark.from !== h.tellAt) faults.push(`${s.name}: the Quake laid at tick ${h.tellAt} is first seen ${h.phase} with a mark from ${mark.from}`);
          else if (JSON.stringify(mark.shape) !== JSON.stringify(wholeOf(h.shape))) faults.push(`${s.name}: the mark of the Quake laid at tick ${h.tellAt} is not the band whole`);
        }
      }
      const got = sim.state.log.checkpoints;
      const want = s.file.checkpoints;
      let same = 0;
      while (same < want.length && same < got.length && want[same]!.hash === got[same]!.hash && want[same]!.tick === got[same]!.tick) same += 1;
      const leaves = same === want.length && same === got.length ? 'equal to its file to the end' : `leaves its file at checkpoint ${same} of ${want.length} (tick ${want[same]?.tick ?? got[same]?.tick})`;
      // The checkpoints this play cut while a Quake stood: where its hash holds the mark.
      const inside = got.filter((c) => spans.some((q) => c.tick >= q.from && c.tick <= q.to)).length;
      if (seen.size > 0) withQuake += 1;
      if (inside > 0) cutInside += 1;
      quakes += seen.size;
      console.log(`QUAKE RIDE ${s.name} | ${s.file.start.level} | Quakes ${seen.size}${first < 0 ? '' : `, the first laid at tick ${first}`} | checkpoints cut while a Quake stands ${inside} of ${got.length} | ${leaves}`);
    }
    console.log(`QUAKE RIDES: ${rides} played, ${withQuake} hold a Quake, ${quakes} Quakes in all, ${cutInside} with a checkpoint cut while a Quake stands, ${faults.length} faults`);
    expect(rides).toBeGreaterThan(0);
    expect(withQuake).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  }, RIDES_MS);
});
