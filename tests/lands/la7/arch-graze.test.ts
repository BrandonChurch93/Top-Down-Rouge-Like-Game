// Follow Her Through, the cost the card says for it, on the real loop
// (game-plan/boss-cards/LA7-gloaming-glade.md l.83, the Courtier's "Can do": "The cost is plain to see: the
// near arch stands in the thorn patch, so following costs at most one Graze (the shared patch clock).";
// game-plan/ENEMIES-bosses.md l.158: "Lingering ground (caltrops, pools, clouds): touching any number of
// patches of the same attack is one Graze at most once a second, on one shared clock."; l.338, the kit's Fall
// Back: "Each ring touched is a Graze, at most once a second.").
//
// WHY THIS FILE: MEASURED on a copy of the tree before this file stood, each change alone over the seven
// files tests/sim/boss/marksman.test.ts, marksman-edges.test.ts, marksman-la7.test.ts,
// marksman-la7-arch-edges.test.ts, marksman-la7-lure.test.ts, ./signatures.test.ts and
// tests/data/signature-measures.test.ts (200 tests): the card's "one" written "two" passed all seven; the
// mouth (`courtier.arch_mouth_L`) made wider than the patch passed all seven; each patch given a clock of its
// own (src/sim/boss/role.ts, lingering) failed one test, of marksman.test.ts, on a knight set down by hand
// with no arch and no follow. No test rode a follow and counted what it cost.
// MEASURED here too: the knight who waits at the arch pays his one Graze as the patch goes live and is taken
// in within his own safety after a hit (`safety_after_hit_s`), so his ride passes with each patch on its own
// clock and with the clock a quarter of itself: he proves the cost, not the clock. The clock is proved by
// the follower who lingers (below) and by the rider who stays.
//
// THE HAND OF THE MEASURE: the harness of ./signatures.test.ts (the real loop, the land's first level of her
// plain form and of her stronger form, the bed's two seeds, his health filled before each tick so that no
// ride ends on a death). Two Fall Backs are read on each ride, each whole, to the end of its patches. Three
// riders: one who WAITS on the near arch's middle from the lock; one who LINGERS (out beside the row's second
// patch while the arches grow, onto that patch's middle once the near arch stands, there until the safety of
// his first hit has ended, then to the arch); one who STAYS in the patch at the near arch, outside the mouth.
//
// WHAT IS HELD:
//   (A) the card's count and class are read from its own words: the count a word of the language, the class
//       the kit's of the Fall Back;
//   (B) by the numbers: the leap and the pass together are shorter than the clock; the mouth is narrower
//       than a patch; his safety is shorter than the clock;
//   (C) each follower, each Fall Back: the arches formed, he was taken in and came out; as he was taken in
//       the whole mouth lay inside a live patch of that Fall Back ("the near arch stands in the thorn
//       patch"); the hits of the Fall Back on him from its lock to the end of its patches are the card's
//       count at most, each of the card's class, and a follow of the ride cost exactly the count ("plain to
//       see");
//   (D) the follower who lingers was taken in after his safety had ended and before the clock came round,
//       and on every tick between his hurt circle touched a live patch of the Fall Back, of more than one
//       laid: on those ticks nothing but the shared clock kept a patch from landing;
//   (E) the rider who stays is never taken in, pays more than the card's count each Fall Back, and his
//       second hit lands the clock after his first, to the tick.
//
// PICK (card l.83 "following costs at most one Graze"; game-plan/ENEMIES-bosses.md l.158): "following" is
// read as riding to the arch and in, inside the clock of his first Graze: the two followers above. It is
// NOT read as every path that ends in the arch. By the plan's own numbers a patch lies live from the end of
// its tell, she leaps for the kit's time and the arch then stands `courtier.arch_open_s`, longer together
// than the clock: MEASURED, a rider who rode out past the far end of a full row while the arches grew and
// back in through all its patches was taken in after the clock had come round and paid two Grazes, on the
// second Fall Back of each of the four rides. To undo the pick: a rider of that path added to FOLLOWERS,
// whom (C) then holds to the count.
//
// NOT HELD: "plain to see" as a thing seen (the patch's mark under the arch: a painted look, judged by
// nobody before the look sample is approved); the cost under a card or a tool that takes a hit away (not
// asked); the rows of the patches that the ring's wall cuts short (two, three or four of the kit's count
// were laid on these rides; held only as "more than the card's count" in (D)).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { marksmanKit } from '../../../src/sim/boss/marksman';
import { FOLLOW_KEY, followOwn } from '../../../src/sim/boss/marksman-la7';
import { firstHit, levelId, solidsOf, ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, Enemy, LevelId, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { STEER_GRID, buildModules, createSim } from '../../../src/sim/index';
import type { InputBody } from '../../../src/sim/index';
import { BED_SEEDS, BODY_L, EveryTickRider, clearSteer, data, start } from '../../sim/integration/bed';
import type { BedRider } from '../../sim/integration/bed';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

const MARKSMAN = 'Marksman';
/** The moment of the plan's sound list (game-plan/sound/cues.tsv) said when she is caught: an id, no measure. */
const GASP = 'B295';
/** The Fall Backs a ride is read to: a count of the test, no number of the game. */
const TIMES = 2;
/** The window of the bed's rides (tests/sim/boss/warlord-la7-ride.test.ts): the cap row's name. */
const CAP_ROW = 'computer';
const SAY = process.env['LA7_SAY'] !== undefined;

const KIT = marksmanKit(data, land.number).fallback;
const MOUTH_L = data.number('courtier.arch_mouth_L');

/** The patches' clock (game-plan/ENEMIES-bosses.md l.158, "at most once a second"), in ticks. */
const EVERY = ticksOf(data.number('lingering_ground_every_s'));
/** The knight's own safety after a hit, from any source (game-plan/BALANCE.md l.72, `safety_after_hit_s`), in ticks. */
const SAFE = ticksOf(data.number('safety_after_hit_s'));
const HURT_L = data.number('rider_hurt_radius_L');

/** The words of a count, each at its own place: the language's, no number of the game. */
const COUNT_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const CARD = readFileSync(join(__dirname, '..', '..', '..', 'game-plan', 'boss-cards', 'LA7-gloaming-glade.md'), 'utf8');
/** The card's own words of the cost (l.83): the count, as a word, and the class. */
const SAID = /the near arch stands in the thorn patch, so following costs at most ([a-z]+) ([A-Z][a-z]+) \(the shared patch clock\)/.exec(CARD);
const COST = COUNT_WORDS.indexOf(SAID?.[1] ?? '');

const far = (a: Vec, b: Vec): number => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));

/** The land's first level whose fight is a role's, in its plain or its stronger form: the level and the fight's place. */
function fightOf(role: string, strong: boolean): { level: LevelId; fight: number } {
  for (const row of land.levels) {
    const at = row.fights.findIndex((f) => f.role === role && f.strongerForm === strong);
    if (at >= 0) return { level: levelId({ land: land.number, level: row.level }), fight: at };
  }
  throw new Error(`Land ${land.number} holds no fight of the ${role}${strong ? ', stronger form' : ''}`);
}

/**
 * A rider who rides to a place (./signatures.test.ts, Answering): where `aim` names a place he rides to it,
 * round a solid in his way (the bed's clearSteer), and stands on it; where it names none he is the bed's kiter.
 */
class Answering implements BedRider {
  constructor(private readonly bed: BedRider, private readonly aim: (state: State, fight: BossFight, body: Enemy) => Vec | null) {}

  inputs(state: State): InputBody[] {
    const fight = state.boss;
    if (state.run.overlay !== null || fight === null || fight.stage !== 'fight') return this.bed.inputs(state);
    const body = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if (body === undefined) return this.bed.inputs(state);
    const to = this.aim(state, fight, body);
    if (to === null) return this.bed.inputs(state);
    const at = state.rider.pos;
    const d = far(to, at);
    if (d <= BODY_L / STEER_GRID) return [{ type: 'steer', x: 0, y: 0 }];
    const straight: readonly [number, number] = [(to.x - at.x) / d, (to.y - at.y) / d];
    const blocked = firstHit(solidsOf(state), at.x, at.y, to.x, to.y, BODY_L) !== null;
    const way = (blocked ? clearSteer(state, straight[0], straight[1]) : null) ?? straight;
    // `+ 0`: no minus zero goes into an input (as the bed's riders have it).
    return [{ type: 'steer', x: Math.round(way[0] * STEER_GRID) + 0, y: Math.round(way[1] * STEER_GRID) + 0 }];
  }
}

/** A patch of a Fall Back as it was laid. */
interface Patch {
  id: number;
  x: number;
  y: number;
  r: number;
  endAt: number;
}

/** One Fall Back of a ride, from the tick its patches were laid. */
interface Fall {
  /** The world tick its patches were laid in their tell. */
  lock: number;
  /** True where the arches formed with it. */
  arches: boolean;
  /** The near arch's middle; the knight's place as the patches were laid. */
  near: Vec;
  knight: Vec;
  patches: Patch[];
  /**
   * The ticks, after the safety of his first hit of this Fall Back had ended and before he was taken in, on
   * which his hurt circle touched a live patch of it: the ticks on which the patches' clock alone kept him.
   */
  open: number;
  /** The tick he was taken into the arch, and the tick he came out; -1: never. */
  entered: number;
  out: number;
  /** As he was taken in: whether the whole mouth lay inside a live patch of this Fall Back. */
  mouthInPatch: boolean;
  /** The hits of the Fall Back's name on him from its lock on: the tick and the class. */
  hits: { tick: number; class: string }[];
}

interface Ride {
  level: LevelId;
  falls: Fall[];
  followed: number;
}

type Aim = (now: Fall | null, state: State, fight: BossFight, body: Enemy) => Vec | null;

function ride(strong: boolean, seed: number, aim: Aim): Ride {
  const where = fightOf(MARKSMAN, strong);
  const row = data.level(where.level);
  const who = where.fight;
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, CAP_ROW, buildModules());
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < who);
  state.clock.wave = ticksOf(row.fights[who]!.atS) - 1;
  const out: Ride = { level: where.level, falls: [], followed: 0 };
  let now: Fall | null = null;
  const rider = new Answering(new EveryTickRider(seed), (s, f, b) => (f.fight === who && f.own[FOLLOW_KEY] !== undefined ? aim(now, s, f, b) : null));
  const cap = ticksOf(row.lengthS);
  const known = new Set<number>();
  let arch = '';
  let fought = 0;
  /** A Fall Back is read whole once its patches have ended. */
  const whole = (f: Fall): boolean => f.patches.every((p) => state.clock.tick >= p.endAt);
  for (let steps = 0; state.run.end === null && fought < cap && steps < 4 * cap; steps++) {
    state.rider.hp = state.rider.maxHp;
    const events: readonly SimEvent[] = sim.step(rider.inputs(state)).events;
    if (events.some((e) => e.type === 'bossKilled' && e.fight === who)) break;
    const fight = state.boss;
    if (fight === null || fight.fight !== who || fight.stage !== 'fight' || fight.own[FOLLOW_KEY] === undefined) continue;
    const body = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if (body === undefined) continue;
    fought += 1;
    const own = followOwn(fight);
    const tick = state.clock.tick;
    const mine = state.hazards.filter((h) => h.owner === 'boss' && h.ownerId === body.id && h.attack === KIT.name && !h.once);
    const fresh = mine.filter((h) => !known.has(h.id));
    if (fresh.length > 0) {
      for (const h of fresh) known.add(h.id);
      now = {
        lock: tick, arches: own.arch === 'grows', near: { x: own.x0, y: own.y0 }, knight: { x: state.rider.pos.x, y: state.rider.pos.y },
        patches: fresh.map((h) => { const c = h.shape as unknown as { x: number; y: number; r: number }; return { id: h.id, x: c.x, y: c.y, r: c.r, endAt: h.endAt }; }),
        open: 0, entered: -1, out: -1, mouthInPatch: false, hits: [],
      };
      out.falls.push(now);
    }
    if (now !== null) {
      const live = mine.filter((h) => h.phase === 'live' && now!.patches.some((p) => p.id === h.id)).map((h) => now!.patches.find((p) => p.id === h.id)!);
      const hit = now.hits[0];
      if (hit !== undefined && now.entered < 0 && tick > hit.tick + SAFE && live.some((p) => far(state.rider.pos, p) <= p.r + HURT_L)) now.open += 1;
      if (own.arch === 'passes' && arch !== 'passes') {
        now.entered = tick;
        now.mouthInPatch = live.some((p) => far(now!.near, p) + MOUTH_L <= p.r);
      }
      for (const e of events) {
        if (e.type === 'riderHit' && e.attack === KIT.name) now.hits.push({ tick, class: e.class });
        if (e.type === 'bossBeat' && e.id === body.id && e.moment === GASP) now.out = tick;
      }
    }
    arch = own.arch;
    out.followed = own.followed;
    if (out.falls.filter(whole).length >= TIMES) break;
  }
  out.falls = out.falls.filter(whole).slice(0, TIMES);
  if (SAY) console.log(JSON.stringify({ strong, seed, ...out }));
  return out;
}

/** While the arches grow or stand. */
const up = (fight: BossFight): boolean => { const a = followOwn(fight).arch; return a === 'grows' || a === 'stands'; };
const unit = (from: Vec, to: Vec): Vec | null => { const d = far(from, to); return d > 0 ? { x: (to.x - from.x) / d, y: (to.y - from.y) / d } : null; };
/** The patches of a Fall Back, the one at the near arch first. */
const inRow = (f: Fall): Patch[] => [...f.patches].sort((a, b) => far(f.near, a) - far(f.near, b));

/** THE FOLLOWER WHO WAITS: to the near arch's middle from the lock, at her at every other time (./signatures.test.ts). */
const waits: Aim = (_now, _state, fight, body) => { const own = followOwn(fight); return up(fight) ? { x: own.x0, y: own.y0 } : body.pos; };

/**
 * THE FOLLOWER WHO LINGERS: while the arches grow he rides out of the row to the side of its second patch,
 * clear of it by his own body and as much again, on the side of the ring's middle; once the near arch stands
 * he rides onto the second patch's middle and stands there until the safety of his first hit of the Fall Back
 * has ended; then he rides to the near arch's middle.
 */
const lingers: Aim = (now, state, fight, body) => {
  const own = followOwn(fight);
  if (!up(fight)) return body.pos;
  const near = { x: own.x0, y: own.y0 };
  const [, second] = now === null ? [] : inRow(now);
  const u = now === null || second === undefined ? null : unit(now.near, second);
  if (now === null || second === undefined || u === null) return near;
  const hit = now.hits[0];
  if (own.arch === 'stands') return hit !== undefined && state.clock.tick >= hit.tick + SAFE ? near : second;
  const off = second.r + BODY_L + BODY_L;
  const sides = [{ x: second.x - u.y * off, y: second.y + u.x * off }, { x: second.x + u.y * off, y: second.y - u.x * off }];
  const middle = fight.ring ?? near;
  return sides.reduce((a, b) => (far(middle, b) < far(middle, a) ? b : a));
};

/**
 * THE OTHER RIDER, who stays: while a patch of the Fall Back lies, in the patch at the near arch and outside
 * the mouth, halfway between the mouth's edge and the patch's, on the side he stood at the lock.
 */
const stays: Aim = (now, state, _fight, body) => {
  if (now === null || now.patches.every((p) => state.clock.tick >= p.endAt)) return body.pos;
  const u = unit(now.near, now.knight);
  const [first] = inRow(now);
  if (u === null || first === undefined) return body.pos;
  const edges = [MOUTH_L, first.r];
  const out = edges.reduce((a, b) => a + b) / edges.length;
  return { x: now.near.x + u.x * out, y: now.near.y + u.y * out };
};

const FORMS = [false, true].flatMap((strong) => BED_SEEDS.map((seed) => ({ strong, seed, name: `${strong ? 'the stronger form' : 'the plain form'}, seed ${seed}` })));
const FOLLOWERS: { who: string; aim: Aim }[] = [{ who: 'the follower who waits at the arch', aim: waits }, { who: 'the follower who lingers in the patches', aim: lingers }];

describe('Follow Her Through on the real loop: "the near arch stands in the thorn patch, so following costs at most one Graze (the shared patch clock)" (l.83)', () => {
  const rides = new Map<string, Ride>();
  const stayed = new Map<string, Ride>();
  beforeAll(() => {
    for (const { strong, seed, name } of FORMS) {
      for (const { who, aim } of FOLLOWERS) rides.set(`${name}, ${who}`, ride(strong, seed, aim));
      stayed.set(name, ride(strong, seed, stays));
    }
  });

  it('the card says the cost as a count of a class, and both are read: the count a word, the class the kit\'s of the Fall Back', () => {
    expect(COST, 'the count the card says').toBeGreaterThan(0);
    expect(SAID?.[2], 'the class the card says').toBe(KIT.class);
  });

  it('by the numbers: the leap and the pass together are shorter than the patch\'s clock, so the patch that lands on a knight at the arch as it goes live does not land again before he is out; the mouth is narrower than the patch; his own safety after a hit is shorter than the clock', () => {
    expect(ticksOf(KIT.leapS) + ticksOf(data.number('courtier.arch_pass_s'))).toBeLessThan(EVERY);
    expect(MOUTH_L, 'the mouth against the patch').toBeLessThan(KIT.radiusL);
    expect(SAFE, 'his own safety against the clock').toBeLessThan(EVERY);
  });

  for (const { name } of FORMS) {
    for (const { who } of FOLLOWERS) {
      const key = `${name}, ${who}`;
      it(`${key}: each Fall Back read formed its arches and he was taken in and came out`, () => {
        const got = rides.get(key)!;
        expect(got.falls).toHaveLength(TIMES);
        expect(got.followed).toBeGreaterThanOrEqual(TIMES);
        for (const f of got.falls) {
          expect(f.arches, `lock ${f.lock}: arches`).toBe(true);
          expect(f.entered, `lock ${f.lock}: taken in`).toBeGreaterThan(f.lock);
          expect(f.out, `lock ${f.lock}: out`).toBeGreaterThan(f.entered);
        }
      });

      it(`${key}: the near arch stands in the thorn patch: as he is taken in the whole mouth lies inside a live patch of that Fall Back`, () => {
        for (const f of rides.get(key)!.falls) expect(f.mouthInPatch, `lock ${f.lock}`).toBe(true);
      });

      it(`${key}: following costs the card's count of hits of the Fall Back and no more, each of the card's class, from the lock to the end of its patches`, () => {
        const got = rides.get(key)!;
        for (const f of got.falls) {
          expect(f.hits.length, `lock ${f.lock}: ${JSON.stringify(f.hits)}`).toBeLessThanOrEqual(COST);
          for (const h of f.hits) expect(h.class, `lock ${f.lock}, tick ${h.tick}`).toBe(KIT.class);
        }
        // Not idle: the cost is paid ("The cost is plain to see").
        expect(got.falls.filter((f) => f.hits.length === COST).length, 'the follows that cost the card\'s count').toBeGreaterThan(0);
      });
    }

    it(`${name}, the follower who lingers in the patches: by the shared clock: he was taken in after the safety of his first hit had ended and before the patches' clock came round, and on every tick between his hurt circle touched a live patch of the Fall Back`, () => {
      for (const f of rides.get(`${name}, ${FOLLOWERS[FOLLOWERS.length - 1]!.who}`)!.falls) {
        expect(f.patches.length, `lock ${f.lock}: patches laid`).toBeGreaterThan(COST);
        const hit = f.hits[0];
        expect(hit, `lock ${f.lock}: a first hit`).toBeDefined();
        expect(f.entered - hit!.tick, `lock ${f.lock}: taken in after his safety`).toBeGreaterThan(SAFE);
        expect(f.entered - hit!.tick, `lock ${f.lock}: taken in before the clock`).toBeLessThan(EVERY);
        expect(f.open, `lock ${f.lock}: ticks touched with no safety`).toBeGreaterThan(0);
        expect(f.open, `lock ${f.lock}: every tick from his safety's end to his being taken in`).toBe(f.entered - hit!.tick - SAFE);
      }
    });

    it(`${name}, the other rider, who stays in the patch outside the mouth: he is never taken in, each Fall Back costs him more than the card's count, and its second hit lands the patches' clock after its first, to the tick`, () => {
      const got = stayed.get(name)!;
      expect(got.falls).toHaveLength(TIMES);
      expect(got.followed).toBe(0);
      for (const f of got.falls) {
        expect(f.arches, `lock ${f.lock}: arches`).toBe(true);
        expect(f.entered, `lock ${f.lock}: never taken in`).toBeLessThan(0);
        expect(f.hits.length, `lock ${f.lock}: ${JSON.stringify(f.hits)}`).toBeGreaterThan(COST);
        const [first, second] = f.hits;
        expect(second!.tick - first!.tick, `lock ${f.lock}: the clock`).toBe(EVERY);
      }
    });
  }
});
