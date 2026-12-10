// The Hex-Cross Root Glyph's word on the real loop: where a level of the plan brings the Elder Briar Witch by
// the director's own hand and she casts her Crossed Hex-Wands, the glyph laid where her two bolts cross says
// 'patch.cross' on its footprint (game-plan/ENEMIES-elites.md l.143: "attempts one separately named elite-only
// Hex-Cross Root Glyph (LR52: distinct crossed-X neutral broken thorn-amber root glyph, visually distinct from
// regular circular LA2 `Briar Snags`, 0.90 L across ...)"), and the Alpha Dire Wolf's Briar Snag (l.111) keeps
// 'patch'.
//
// WHY THIS FILE. ./glyph-word.test.ts holds the word on beds of the hand. What the real loop does with it I
// had only by a probe of my own (Dec 6, 2026, 8:07 to 8:10 AM MT, one ride of LA2.2 on agent/elites 80df9fee:
// the glyph's mark read 'patch.cross', and the same ride played with the word put back to 'patch' failed at a
// checkpoint taken while a glyph lay, with the same steps and the same end). The lead's rule: "a figure of a
// builders own probe is STATED until a test holds it". This file holds the two things the probe said:
//  - on the real loop the Witch's glyph lies with the word, on a copy of the disc it slows in (the card's own
//    width across), from the tick its tell began, through its tell and while it is live, and no other thing
//    on the field says the word; the Wolf's snag, laid by the land's rule on the real loop, says 'patch';
//  - the word is IN the state's hash while a glyph lies: the hash of that tick's state is another with the
//    word 'patch' in the glyph's mark, and the same again with the word put back. So a recorded ride that
//    holds a glyph is turned by the word (the lead's rule of Dec 6, 2026, 3:59 AM MT: "A stored ride that a
//    ruled change turns is made anew on the cut's head by its owner; it is never held equal by keeping the new
//    value out of the hash").
// What it does NOT hold: that the page paints an X (the marks painter's and the scene builder's), and which
// checkpoint of which recorded ride moves.
//
// HOW IT RIDES (as ./field-cleared.test.ts rides, and for its reasons): the real loop and the real modules
// (createSim, buildModules); the level's first elite is made due on the ride's first tick by the loop's own
// word of it (State.due.elites), so the director brings him by its own hand; the knight waits where he
// stands, so the elite comes into his card's range, and answers what is asked of him as the bed's every-tick
// rider does; his health is kept whole on every tick. The Witch rides with the level's regulars about her.
// The Wolf rides alone (the director brings nobody after him): with the regulars about him his follow-up
// snags are not laid before another body's card holds the place (./field-cleared.test.ts, its header).
// The view is the level's own, as the data lays it (field_zoom_start): no bed is laid here.
// No number of the game is typed: each is read by its name.
import { describe, expect, it } from 'vitest';
import { buildData, firstRideStart, hashState, markFamilyOf } from '../../../../src/sim/contract/index';
import type { DangerMarkKind, DataId, Hazard, InputBody, LevelId, Modules, RunStart, State } from '../../../../src/sim/contract/index';
import { eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { buildModules, createSim, enemyById } from '../../../../src/sim/index';
import type { Sim } from '../../../../src/sim/index';
import { BED_SEEDS, EveryTickRider } from '../../integration/bed';
import { half, idByName } from './bed';

/**
 * The time a test of this file may take: a test's own clock, no number of the game. Each rides the real loop
 * (createSim), so it has the long limit of the lead's rule of Dec 4, 2026, 1:22 AM MT.
 */
const REAL_LOOP_MS = 240_000;

/** The contract's word of T52 for the glyph, and the word of its family, which the snag keeps. */
const CROSS: DangerMarkKind = 'patch.cross';
const PATCH: DangerMarkKind = 'patch';
/** The hand's form of a thing that lingers and slows (src/sim/enemies/elites/play.ts `seedPatch`, own.form). */
const FORM = 'patch';

const WITCH = 'Elder Briar Witch';
const WITCH_CARD = 'Crossed Hex-Wands, Elder Briar Witch';
const WOLF = 'Alpha Dire Wolf';

const data = buildData();
const SEED = BED_SEEDS[0];

interface Ride {
  sim: Sim;
  state: State;
  /** The elite: his number and his body. */
  id: number;
  body: DataId;
  step(): void;
}

/** The levels of a land ("LA2"), in the plan's order: each id the data holds, from the land's first on. */
function levelsOf(land: string): LevelId[] {
  const out: LevelId[] = [];
  // The loop's bound: no land holds more levels than the longest land of the data's own table.
  const most = Math.max(...data.tables.levels.map((l) => l.levels.length));
  for (let n = 1; n <= most; n++) {
    const id = `${land}.${n}` as LevelId;
    try { data.level(id); } catch { return out; }
    out.push(id);
  }
  return out;
}

/**
 * A ride of a level whose first elite arrives on its first ticks: the slot is named due once, before the
 * director's first step. Null when no elite arrived within a second. `alone`: the director's step is not
 * called again after the tick he arrived on.
 */
function rideOf(level: LevelId, alone: boolean): Ride | null {
  const start: RunStart = { ...firstRideStart(data), level, firstRun: false };
  const built = buildModules();
  let told = false;
  const modules: Modules = {
    ...built,
    director: {
      ...built.director,
      spawn(state, ctx) {
        if (!told) {
          told = true;
          state.due.elites.push(0);
        } else if (alone) return;
        built.director.spawn(state, ctx);
      },
    },
  };
  const sim = createSim(start, SEED, 'computer', modules);
  const state = sim.state;
  const answers = new EveryTickRider(SEED);
  /** The knight's hand: he stands, and answers what is asked of him. */
  const inputs = (): InputBody[] => (state.run.overlay !== null ? answers.inputs(state) : []);
  const ride: Ride = {
    sim,
    state,
    id: -1,
    body: '' as DataId,
    step() {
      state.rider.hp = state.rider.maxHp;
      for (const e of sim.step(inputs()).events) if (e.type === 'eliteArrived' && ride.id < 0) { ride.id = e.id; ride.body = e.body; }
    },
  };
  for (let i = 0; i < sim.ctx.ticks(1) && ride.id < 0; i++) ride.step();
  return ride.id < 0 ? null : ride;
}

/** The ride of the first level of the elite's own land whose first elite he is. */
function rideTo(name: string, alone: boolean): Ride {
  const who = idByName(name);
  for (const level of levelsOf(who.land)) {
    const ride = rideOf(level, alone);
    if (ride && ride.body === who.id) return ride;
  }
  throw new Error(`No level of ${who.land} brings "${name}" as its first elite`);
}

/** The elite's things that linger and slow, not spent: the hand's own, by its own keys. */
const patches = (ride: Ride): Hazard[] => ride.state.hazards.filter((h) => h.owner === 'enemies' && h.ownerId === ride.id && h.own['elite'] === true && h.own['form'] === FORM && h.phase !== 'spent');

/** The ticks a ride may take to its thing: the time the level's first slot would have taken to fall due. */
const capOf = (ride: Ride): number => ride.sim.ctx.ticks(ride.sim.data.level(ride.state.meta.start.level).eliteTimesS[0]!);

/** On until the elite has such a patch in that phase, within the cap. */
function until(ride: Ride, phase: 'tell' | 'live', what: string, each?: () => void): Hazard {
  const cap = capOf(ride);
  for (let i = 0; i < cap; i++) {
    const h = patches(ride).find((m) => m.phase === phase);
    if (h) return h;
    const elite = enemyById(ride.state, ride.id);
    if (!elite || elite.gone) throw new Error(`The elite left the field before ${what}`);
    ride.step();
    each?.();
  }
  throw new Error(`The ride did not reach ${what} before the slot's own time`);
}

/** Every hazard on the field that says the glyph's word, by its number. */
const crossed = (state: State): number[] => state.hazards.filter((h) => h.mark?.kind === CROSS).map((h) => h.id);

describe('the Hex-Cross Root Glyph\'s word on the real loop (ENEMIES-elites.md l.143)', () => {
  it('the Witch\'s glyph lies with the word patch.cross, in its tell and live, on a copy of the disc it slows in, and nothing else on the field says the word', { timeout: REAL_LOOP_MS }, () => {
    const ride = rideTo(WITCH, false);
    const { state } = ride;
    // To the glyph's first tick: before it no thing on the field says the word.
    const glyph = until(ride, 'tell', 'her glyph in its tell', () => {
      if (patches(ride).length === 0) expect(crossed(state), `no glyph, no word (tick ${state.clock.tick})`).toEqual([]);
    });
    expect(glyph.tellAt, 'seen on the tick its tell began').toBe(state.clock.tick);
    expect(glyph.own['rule'], 'her own thing, under no rule of the land').toBeUndefined();
    expect(glyph.effect).toBe('slow');
    expect(glyph.mark?.kind).toBe(CROSS);
    expect(markFamilyOf(glyph.mark!.kind)).toBe(PATCH);
    expect(glyph.shape.kind).toBe('circle');
    if (glyph.shape.kind !== 'circle') return;
    expect(glyph.shape.r).toBe(half(eliteNumber(WITCH_CARD, 'glyphAcross_L')));
    expect(glyph.mark).toEqual({ kind: CROSS, shape: glyph.shape, from: glyph.tellAt });
    expect(glyph.mark!.shape, 'a copy, not the shape that slows').not.toBe(glyph.shape);
    expect(crossed(state)).toEqual([glyph.id]);
    // Through its tell to the tick it is live: the same thing, the same word, the one on the field.
    const live = until(ride, 'live', 'her glyph live', () => {
      expect(crossed(state), `the one glyph says it (tick ${state.clock.tick})`).toEqual(patches(ride).map((h) => h.id));
    });
    expect(live.id).toBe(glyph.id);
    expect(live.mark).toEqual({ kind: CROSS, shape: live.shape, from: live.tellAt });
    expect(state.clock.tick).toBe(live.liveAt);
  });

  it('the word is in the state\'s hash while a glyph lies: with patch in its place the hash is another, and put back it is the same', { timeout: REAL_LOOP_MS }, () => {
    const ride = rideTo(WITCH, false);
    const { state } = ride;
    for (const phase of ['tell', 'live'] as const) {
      const glyph = until(ride, phase, `her glyph in its ${phase}`);
      expect(glyph.mark?.kind).toBe(CROSS);
      const mark = glyph.mark!;
      const with_ = hashState(state);
      mark.kind = PATCH;
      const without = hashState(state);
      mark.kind = CROSS;
      expect(without, `the hash reads the word (${phase})`).not.toBe(with_);
      expect(hashState(state), `put back, the same state (${phase})`).toBe(with_);
    }
  });

  it('the Wolf\'s Briar Snag, laid by the land\'s rule on the real loop, keeps the word patch, and nothing on his field says patch.cross', { timeout: REAL_LOOP_MS }, () => {
    const ride = rideTo(WOLF, true);
    const { state } = ride;
    const snag = until(ride, 'live', 'a snag of his live', () => {
      expect(crossed(state), `no glyph on the Wolf's field (tick ${state.clock.tick})`).toEqual([]);
    });
    expect(typeof snag.own['rule'], 'the land\'s rule by its name').toBe('string');
    expect(snag.mark).toEqual({ kind: PATCH, shape: snag.shape, from: snag.tellAt });
    for (const h of patches(ride)) expect(h.mark?.kind).toBe(PATCH);
  });
});
