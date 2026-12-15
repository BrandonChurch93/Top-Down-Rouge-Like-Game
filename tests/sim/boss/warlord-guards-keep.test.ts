// THE GUARDS KEEP THEIR DISTANCE IN THE WARLORD'S OWN TELLS, IN A RIDDEN GAME (game-plan/ENEMIES-bosses.md
// l.485, "How the guards behave": "During the Warlord's own tells, guards keep their distance (2 L) and do
// not attack"; the data's `warlord.guard_keep_L`; the lead's ruling of Dec 7, 2026, 3:08 AM MT: the distance
// is from the KNIGHT, "the line keeps guards off him while he reads a tell of the Warlord").
//
// The word is the contract's `Enemy.goTo` (OWED O297, src/sim/contract/types.ts: "the boss writes a place
// for each"), written by the role alone (src/sim/boss/warlord.ts, `writeGuards`, `keepPlace`) on every tick
// of a tell of its own, with `Enemy.harmlessUntil` a tick ahead, and read by the body's owner in its walk,
// one tick later (src/sim/enemies/).
// The harmless touch is read by the rider's step where a body's touch is tested against him (`harmlessAt` in
// takeHits of src/sim/rider/index.ts, since the main of round T56): THE STILL KNIGHT below is held whole.
//
// The real loop (src/sim/loop/) with every real module of the registry: no role and no signature is handed
// in by the test and the guards are walked by their owner. Land 1, both forms of its Warlord (the Warchief
// and the stronger one), both seeds of the bed, and two knights: the bed's kiter, who rides, and THE STILL
// KNIGHT, who gives no input but his answers to a hand or a chest. The hand of the measure, as
// tests/sim/boss/warlord-sent-ride.test.ts has it: the knight starts as a first ride starts, the wave's
// clock is put one tick before the fight and the fights before it are marked done, and his health is filled
// before every tick (whether he lives among the guards is not asked). Nothing else of the game is written.
//
// THE MUSTER LINE'S KEEP LASTS ON INTO ITS MARCH (the keeper's row O3453; l.485 "none may cut off the rider's
// way out"; src/sim/boss/warlord.ts, `rowAhead`): the stronger form's guards are kept off the knight from
// the Muster Line's tell until its row has passed him, so to this file a Muster Line's tell ends on the
// first tick on which the row has passed him (or the march is over), read from the bands that hurt
// (./warlord-march). Every clause below is asked of those marching ticks as of the tell's own. On a tick on
// which the row's back crosses him (within one tick's march of his ground point) nothing is asked: neither
// word is due. tests/sim/boss/warlord-way-out-march.test.ts holds the march by itself, on land 3.
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { WARLORD_KEY, warlordOwn } from '../../../src/sim/boss/warlord';
import { harmlessAt, sentStrays, sentTo, ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, Enemy, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { fightOf } from './role-helpers';
import { before as rowBefore, marchOf, passed as rowPassed } from './warlord-march';

/**
 * The time limit of a test of this file, in the machine's milliseconds: it rides the real loop with every
 * real module (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: at least 240,000 for such a test). A named
 * number of the file's own, no number of the game.
 */
const REAL_RIDE_MS = 240_000;
vi.setConfig({ testTimeout: REAL_RIDE_MS });

const far = (a: Vec, b: Vec) => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));

/** A length under which two places are one to this file's reading: a slack of the test, no number of the game. */
const HAIR = 1e-6;

/** The land whose Warlord is ridden: the first, the Warchief's. A place of the plan, no number of the game. */
const LAND = 1;

/** The tells with living guards a ride is ridden through: a count of the test, no number of the game. */
const KEEPS = 8;

/** How far the guards keep off the knight in the Warlord's own tells: the data's, by name. */
const keepL = data.number('warlord.guard_keep_L');
/** The knight's hurt circle, in L: the circle a body's touch is tested against (src/sim/rider/index.ts, takeHits). */
const hurtR = data.number('rider_hurt_radius_L');

/** True for a body that plays no card now: it walks (Enemy.act, E15: absent = 'move'). */
const walks = (e: Enemy) => e.act === undefined || e.act.state === 'move';

/** The Warlord's living guards, by its own bag. */
function guardsOf(state: State, fight: BossFight): Enemy[] {
  const out: Enemy[] = [];
  for (const g of warlordOwn(fight).guards) {
    const e = state.enemies.find((x) => x.id === g.id && !x.gone && x.hp > 0);
    if (e !== undefined) out.push(e);
  }
  return out;
}

/**
 * A ridden fight of land 1's Warlord, stepped until `seen` says it has seen enough or a level's length of
 * fight is over. `still`: the knight gives no input of his own (he answers a hand or a chest as the bed's
 * rider does, and stands).
 */
function rideIn(strong: boolean, seed: number, still: boolean, seen: (state: State, fight: BossFight, events: readonly SimEvent[]) => boolean): void {
  const where = fightOf('Warlord', strong, LAND);
  const row = data.level(where.level);
  const who = where.fight;
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < who);
  state.clock.wave = ticksOf(row.fights[who]!.atS) - 1;
  const rider = new EveryTickRider(seed);
  // The guard of the ride: as long as the level's waves last, a length of the data.
  const cap = ticksOf(row.lengthS);
  let fought = 0;
  // The steps of the gate (a reward's pause is a step and no tick), as the bed has it.
  for (let steps = 0; state.run.end === null && fought < cap && steps < 4 * cap; steps++) {
    state.rider.hp = state.rider.maxHp;
    const tick = state.clock.tick;
    const events = sim.step(still && state.run.overlay === null ? [] : rider.inputs(state)).events;
    if (events.some((e) => e.type === 'bossKilled' && e.fight === who)) return;
    const fight = state.boss;
    if (fight === null || fight.fight !== who || fight.stage !== 'fight' || fight.own[WARLORD_KEY] === undefined) continue;
    if (state.clock.tick === tick) continue;
    fought += 1;
    if (seen(state, fight, events)) return;
  }
}

/** One guard through one tell of the Warlord. */
interface Kept {
  id: number;
  /** How far from the knight it stood after the tell's first tick and after its last. */
  first: number;
  last: number;
  /** It walked on every tick of the tell (no card of its own under way on any). */
  walked: boolean;
  /** Its card's state after the tell's first tick ('move' when it walked), and the states it went through, in order. */
  under: string;
  trail: string[];
  /** A body pressed on it on some tick of the tell. */
  pressed: boolean;
  /** Walking and not pressed, it stood nearer the knight than it began and than the keep, on some tick. */
  inside: boolean;
}

/** One tell of the Warlord's own with living guards: from its first tick to its last. */
interface Keep {
  attack: string;
  from: number;
  to: number;
  guards: Kept[];
  /** Guard by tick: a living guard on a tick of the tell. */
  guardTicks: number;
  /** Of them: the guard carried no place (sentTo). */
  unsaid: number;
  /** Of them: its place was not the keep from the knight, and not on the ring's wall where its body meets it. */
  offPlace: number;
  /** Of them: its touch was not harmless on that tick (harmlessAt). */
  touching: number;
  /** The tells a guard began at a step of its own that read the hold: the guard and the tick. */
  begun: { id: number; since: number }[];
  /** A walking guard's steps against the place its step read: nearer it; neither; farther with no body pressed on it; farther, pressed (it gave way). */
  nearer: number;
  stood: number;
  farther: number;
  crowded: number;
  /** The knight's hits in the tell: by touch, and by a guard's card, with the guard and its card's state at the tell's first tick. */
  touches: { tick: number; from: number }[];
  strikes: { tick: number; from: number; attack: string; under: string }[];
  /** What the contract's guard said of the bodies, a line a fault (sentStrays). */
  strays: string[];
  /**
   * On the first tick after it: the living guards that still carried `goTo` or `harmlessUntil`, or a hold
   * past the turn's (the tick after the guard's next step: ENEMIES-bosses.md l.485 "Only one guard attack
   * is allowed at a time", `turnOf` of warlord.ts; before the turns, Dec 7, 2026, any hold past that
   * tick), the guards free at their next step, and how many the turn says are: one where guards live and
   * no card of a guard is under way, none where one is.
   */
  kept: number;
  freed: number;
  turn: number;
  /**
   * The guards that lived after the tick before and live no more on the tick the tell ended: fallen after the
   * Warlord's step of that tick (the roles' builder's turn of Dec 10, 2026, 3:47 PM MT, by his yes by name).
   */
  fell: number;
  /** After it, before the Warlord's next tell: the cards its guards began, and the guards that came nearer the knight than they stood at its last tick. */
  cardsAfter: number;
  cameOn: number[];
  /**
   * Guard by tick of the tell on which the guard's body stood over the knight's hurt circle, where the
   * rider's step tests a body's touch (src/sim/rider/index.ts, takeHits: the two radii): a touch that would
   * have been tested had its boss not held it harmless.
   */
  inReach: number;
  /** After it, before the Warlord's next tell: the knight's hits by its guards' touch and by their cards. */
  touchesAfter: number;
  strikesAfter: number;
}

/** The tells of a ride with living guards, as the state stood after each tick. */
function keepsOf(strong: boolean, seed: number, still: boolean): Keep[] {
  const out: Keep[] = [];
  let now: Keep | null = null;
  /** The tell last ended, while the Warlord has begun no other. */
  let last: Keep | null = null;
  /** Where each guard stood after the tick before, the place it carried then, and whether it walked. */
  let before = new Map<number, { at: Vec; to: Vec; walked: boolean }>();
  /** Where every body of the field stood after the tick before. */
  let stood = new Map<number, Vec>();
  /** The guards that lived after the tick before. */
  let lived = new Set<number>();
  rideIn(strong, seed, still, (state, fight, events) => {
    const tick = state.clock.tick;
    const own = warlordOwn(fight);
    const guards = guardsOf(state, fight);
    const livedBefore = lived;
    lived = new Set(guards.map((e) => e.id));
    const knight = state.rider.pos;
    const ring = fight.ring!;
    // A tell of the Warlord's own; and a Muster Line's march while its row has not passed the knight.
    const march = marchOf(state, fight);
    const telling = own.phase === 'tell' || (march !== null && rowBefore(march));
    // The row's back crosses him on this tick: the keep has neither ended nor stands, to this reading.
    if (!telling && now !== null && march !== null && !rowPassed(march)) return false;
    if (!telling) {
      before = new Map();
      stood = new Map();
      // The knight's hits by the guards after a tell (the tick it ended is the first after it).
      const open = now ?? last;
      if (open !== null) {
        for (const ev of events) {
          if (ev.type !== 'riderHit' || !guards.some((e) => e.id === ev.from)) continue;
          if (ev.attack === 'contact') open.touchesAfter += 1;
          else open.strikesAfter += 1;
        }
      }
      if (now !== null) {
        // The tick the tell ended: the hold stood to this tick and no longer, so a card a guard begins at
        // its own step of this tick is the first after the tell, none of it.
        for (const e of guards) {
          if (e.act?.state === 'tell' && e.act.since === tick) now.cardsAfter += 1;
          if ('goTo' in e || 'harmlessUntil' in e || (e.holdAttackUntil !== undefined && e.holdAttackUntil > tick + 2)) now.kept += 1;
          if (e.holdAttackUntil === undefined || !(tick + 1 < e.holdAttackUntil)) now.freed += 1;
        }
        now.turn = guards.length > 0 && !guards.some((e) => e.act !== undefined && e.act.state !== 'move') ? 1 : 0;
        now.fell = [...livedBefore].filter((id) => !guards.some((e) => e.id === id)).length;
        out.push(now);
        last = now;
        now = null;
        return false;
      }
      if (last !== null) {
        for (const e of guards) {
          if (e.act?.state === 'tell' && e.act.since === tick) last.cardsAfter += 1;
          const was = last.guards.find((g) => g.id === e.id);
          if (was !== undefined && far(e.pos, knight) < was.last - HAIR && !last.cameOn.includes(e.id)) last.cameOn.push(e.id);
        }
      }
      return false;
    }
    if (now === null) {
      if (guards.length === 0) return false;
      if (out.length >= KEEPS) return true;
      last = null;
      now = { attack: own.attack, from: tick, to: tick, guards: [], guardTicks: 0, unsaid: 0, offPlace: 0, touching: 0, begun: [], nearer: 0, stood: 0, farther: 0, crowded: 0, touches: [], strikes: [], strays: [], kept: 0, freed: 0, turn: 0, fell: 0, cardsAfter: 0, cameOn: [], inReach: 0, touchesAfter: 0, strikesAfter: 0 };
    }
    now.to = tick;
    const after = new Map<number, { at: Vec; to: Vec; walked: boolean }>();
    // A pressed body: another body of the field, or the knight's, stands so near that the two circles
    // touch, now or after the tick before. Such a pair is parted by its owner's keeping apart: a step that
    // gives way there is no step away from its place.
    const bodies = state.enemies.filter((x) => !x.gone);
    const pressed = (e: Enemy): boolean => {
      const stoodAt = stood.get(e.id) ?? e.pos;
      return bodies.some((x) => x.id !== e.id && (far(x.pos, e.pos) <= x.radius + e.radius + HAIR || far(stood.get(x.id) ?? x.pos, stoodAt) <= x.radius + e.radius + HAIR));
    };
    for (const e of guards) {
      now.guardTicks += 1;
      const d = far(e.pos, knight);
      const state0 = e.act?.state ?? 'move';
      let g = now.guards.find((x) => x.id === e.id);
      if (g === undefined) {
        g = { id: e.id, first: d, last: d, walked: true, under: state0, trail: [state0], pressed: false, inside: false };
        now.guards.push(g);
      }
      g.last = d;
      if (!walks(e)) g.walked = false;
      if (g.trail[g.trail.length - 1] !== state0) g.trail.push(state0);
      const tight = pressed(e);
      if (tight) g.pressed = true;
      if (g.walked && !tight && d < Math.min(g.first, keepL) - HAIR) g.inside = true;
      // The words: the place, and the harmless touch.
      const place = sentTo(e);
      if (place === undefined) now.unsaid += 1;
      else if (Math.abs(far(place, knight) - keepL) > HAIR && Math.abs(far(place, ring) - (ring.r - e.radius)) > HAIR) now.offPlace += 1;
      if (!harmlessAt(e, tick)) now.touching += 1;
      if (e.contact && d <= e.radius + hurtR) now.inReach += 1;
      // The first tick's own step ran before the hold was written: a tell of that tick is no tell of the Warlord's tell.
      if (e.act?.state === 'tell' && e.act.since > now.from && !now.begun.some((b) => b.id === e.id && b.since === e.act!.since)) now.begun.push({ id: e.id, since: e.act.since });
      // The walk: its step of this tick read the place it carried after the tick before.
      const was = before.get(e.id);
      if (was !== undefined && was.walked && walks(e)) {
        const step = far(was.at, was.to) - far(e.pos, was.to);
        if (step > HAIR) now.nearer += 1;
        else if (step < -HAIR && !tight) now.farther += 1;
        else if (step < -HAIR) now.crowded += 1;
        else now.stood += 1;
      }
      if (place !== undefined) after.set(e.id, { at: { x: e.pos.x, y: e.pos.y }, to: { x: place.x, y: place.y }, walked: walks(e) });
    }
    for (const ev of events) {
      if (ev.type !== 'riderHit') continue;
      const g = now.guards.find((x) => x.id === ev.from);
      if (g === undefined) continue;
      if (ev.attack === 'contact') now.touches.push({ tick, from: ev.from });
      else now.strikes.push({ tick, from: ev.from, attack: ev.attack, under: g.under });
    }
    before = after;
    stood = new Map(bodies.map((x) => [x.id, { x: x.pos.x, y: x.pos.y }]));
    for (const line of sentStrays(state.enemies)) if (!now.strays.includes(line)) now.strays.push(line);
    return false;
  });
  return out;
}

const RIDES = [false, true].flatMap((strong) => BED_SEEDS.flatMap((seed) => [false, true].map((still) => ({
  strong, seed, still, name: `${strong ? 'the stronger form' : 'the plain form'}, seed ${seed}, the knight who ${still ? 'stands still' : 'rides'}`,
}))));

/** The rides of this file, each ridden once. */
const ridden = new Map<string, Keep[]>();
const rideOf = (r: (typeof RIDES)[number]): Keep[] => {
  if (!ridden.has(r.name)) ridden.set(r.name, keepsOf(r.strong, r.seed, r.still));
  return ridden.get(r.name)!;
};

describe('the guards keep their distance in the Warlord\'s own tells, in a ridden game of land 1 (ENEMIES-bosses.md l.485)', () => {
  for (const r of RIDES) {
    it(`${r.name}: on every tick of a tell each living guard carries the place warlord.guard_keep_L from the knight and a harmless touch; its owner walks it there, and no step of its walk leaves that place farther but where a body presses on it; it begins no attack; and the tick the tell ends no guard is sent, held or harmless`, () => {
      const got = rideOf(r);
      expect(got).toHaveLength(KEEPS);
      for (const k of got) {
        const what = `the ${k.attack}'s tell from tick ${k.from} to ${k.to}`;
        expect(k.to, what).toBeGreaterThan(k.from);
        expect(k.guardTicks, what).toBeGreaterThan(0);
        // The words (the role's): the place and the harmless touch, on every tick, and neither after.
        expect(k.unsaid, what).toBe(0);
        expect(k.offPlace, what).toBe(0);
        expect(k.touching, what).toBe(0);
        // The reader (harmlessAt in the rider's takeHits): no guard's touch landed a hit on him in the tell.
        expect(k.touches, what).toEqual([]);
        expect(k.kept, what).toBe(0);
        // The turn after the tell: one guard is free at its next step, none where a card is under way.
        // The loop's order (src/sim/loop/sim.ts l.374 to l.377: rider.move, enemies.move, boss.move,
        // weapons.fire): the Warlord writes the turn on what stands at its step; a guard the knight's weapons
        // fell after that step, on the same tick, took the turn with it, and the next has it one step later.
        if (k.fell === 0) expect(k.freed, what).toBe(k.turn);
        else expect(k.freed, what).toBeLessThanOrEqual(k.turn);
        expect(k.strays, what).toEqual([]);
        // The walk (the enemies', on the role's word): no step of a walking guard leaves the place its
        // step read farther, but where it gives way to a body pressed on it.
        expect(k.farther, what).toBe(0);
        // "and do not attack" (l.485): no guard began a tell at a step that read the hold.
        expect(k.begun, what).toEqual([]);
      }
      // Guards walked toward their places in the ride.
      expect(got.reduce((n, k) => n + k.nearer, 0)).toBeGreaterThan(0);
      console.log(`  ${r.name}: ${got.filter((k) => k.fell > 0).length} of ${got.length} tells ended on a tick a guard fell after the Warlord's step`);
    }, REAL_RIDE_MS);
  }
});

describe('THE STILL KNIGHT and the guards of land 1\'s Warlord (ENEMIES-bosses.md l.485; the lead\'s case 1 of Dec 7, 2026, 3:08 AM MT)', () => {
  for (const r of RIDES.filter((x) => x.still)) {
    it(`${r.name}: a guard that walks and stands nearer than warlord.guard_keep_L when a tell begins walks out to its place and stands that far off; a walking guard that no body presses is never nearer him than it began and than the keep; and after the tell the guards come on again and begin their cards again (no guard stays sent)`, () => {
      const got = rideOf(r);
      expect(got).toHaveLength(KEEPS);
      let near = 0;
      let out = 0;
      let onPlace = 0;
      let pressedOut = 0;
      for (const k of got) {
        const what = `the ${k.attack}'s tell from tick ${k.from} to ${k.to}`;
        for (const g of k.guards) {
          expect(g.inside, `${what}, guard ${g.id}`).toBe(false);
          if (!g.walked || g.first >= keepL - HAIR) continue;
          // A guard that walked through the whole tell and began nearer than the keep.
          near += 1;
          // It ends farther off than it began, and no farther than the keep: it walked out, to its place.
          if (!g.pressed) expect(g.last, `${what}, guard ${g.id}, ${g.first} L off when it began`).toBeGreaterThan(g.first);
          // A guard a halted body presses out beyond the keep keeps its distance (l.485): two guards on one
          // bearing have one place (the role's keepPlace), and bodies halt at touch (O969). Turned by the
          // enemies' builder on the roles' builder's yes by name (Dec 10, 2026, 3:40 PM MT).
          if (!g.pressed) expect(g.last, `${what}, guard ${g.id}`).toBeLessThanOrEqual(keepL + HAIR);
          else if (g.last > keepL + HAIR) pressedOut += 1;
          if (g.last > g.first) out += 1;
          if (Math.abs(g.last - keepL) <= HAIR) onPlace += 1;
        }
      }
      // Such guards were there, they walked out, and some stood on their place, the keep from him, at a tell's last tick.
      console.log(`  ${r.name}: ${near} guards walked a whole tell from nearer than the keep; ${out} ended farther off, ${onPlace} on their place, ${pressedOut} pressed out beyond the keep`);
      expect(near).toBeGreaterThan(0);
      expect(out).toBeGreaterThan(0);
      expect(onPlace).toBeGreaterThan(0);
      // After a tell: the guards come nearer the knight than they stood at its last tick, and begin cards again.
      expect(got.filter((k) => k.cameOn.length > 0).length).toBeGreaterThan(0);
      expect(got.reduce((n, k) => n + k.cardsAfter, 0)).toBeGreaterThan(0);
    }, REAL_RIDE_MS);
  }

  // The lead's case 1, whole (his order of Dec 7, 2026, 3:11 AM MT): THE STILL KNIGHT. The word was written
  // and held above on every tick; since the main of round T56 (c1274b26) the rider's step reads it where a
  // body's touch is tested against him (harmlessAt, src/sim/rider/index.ts, takeHits), so the hit by touch
  // is held back too. Before the reader the same rides counted 8, 9, 8 and 9 such hits (the print of the
  // case 2 below, on 3fb54f8e).
  for (const r of RIDES.filter((x) => x.still)) {
    it(`THE STILL KNIGHT, ${r.name}: the guards that walked when a tell began and stood nearer than warlord.guard_keep_L walk out; no guard hurts him by touch from the tell's first tick to its last, though guards stand over him in it; and after the tell they come on, touch him and strike him again`, () => {
      const got = rideOf(r);
      expect(got).toHaveLength(KEEPS);
      let out = 0;
      for (const k of got) {
        const what = `the ${k.attack}'s tell from tick ${k.from} to ${k.to}`;
        // No hurt by touch to the last step of the tell.
        expect(k.touches, what).toEqual([]);
        expect(k.touching, what).toBe(0);
        for (const g of k.guards) if (g.walked && g.first < keepL - HAIR && g.last > g.first) out += 1;
      }
      const sum = (of: (k: Keep) => number) => got.reduce((n, k) => n + of(k), 0);
      // They walked out.
      expect(out).toBeGreaterThan(0);
      // The check is no empty one: on ticks of the tells a guard's body stood over his hurt circle, where
      // a touch is tested, and dealt nothing.
      expect(sum((k) => k.inReach)).toBeGreaterThan(0);
      // After the tell: they come on again, and can hurt him again, by touch and by a card.
      expect(got.filter((k) => k.cameOn.length > 0).length).toBeGreaterThan(0);
      expect(sum((k) => k.cardsAfter)).toBeGreaterThan(0);
      expect(sum((k) => k.touchesAfter)).toBeGreaterThan(0);
      expect(sum((k) => k.strikesAfter)).toBeGreaterThan(0);
      console.log(`THE STILL KNIGHT, ${r.name}: ${got.length} tells; ${out} guards walked out from nearer than the keep; a guard stood over his hurt circle on ${sum((k) => k.inReach)} guard-ticks of the tells and ${sum((k) => k.touches.length)} touches hurt him there; after the tells ${sum((k) => k.cameOn.length)} guards came on, ${sum((k) => k.cardsAfter)} cards begun, ${sum((k) => k.touchesAfter)} hits by touch and ${sum((k) => k.strikesAfter)} by a card`);
    }, REAL_RIDE_MS);
  }
});

describe('a guard whose own card is under way when the Warlord\'s tell begins (the lead\'s case 2 of Dec 7, 2026, 3:08 AM MT: measured and stated, nothing changed for it)', () => {
  it('the word breaks no card off: such a guard plays its card out in its order (tell, strike, recovery) and walks only after it; what its strike does to the knight inside the Warlord\'s tell is printed, ride by ride', () => {
    const ORDER = ['tell', 'strike', 'recover', 'move'];
    let under = 0;
    for (const r of RIDES) {
      const got = rideOf(r);
      let landed = 0;
      const lines: string[] = [];
      for (const k of got) {
        for (const g of k.guards) {
          if (g.under === 'move') continue;
          under += 1;
          // Its states through the tell, in order, are a run of the card's own order from where it stood: no state twice, none before the one it was in.
          const places = g.trail.map((s) => ORDER.indexOf(s));
          expect(places.every((p) => p >= 0), `${r.name}, tick ${k.from}, guard ${g.id}: ${g.trail.join(' > ')}`).toBe(true);
          for (let i = 1; i < places.length; i++) expect(places[i]!, `${r.name}, tick ${k.from}, guard ${g.id}: ${g.trail.join(' > ')}`).toBeGreaterThan(places[i - 1]!);
        }
        for (const s of k.strikes) {
          landed += 1;
          lines.push(`the ${k.attack}'s tell ${k.from} to ${k.to}: guard ${s.from}, in its ${s.under} when the tell began, lands ${s.attack} on tick ${s.tick}`);
          // Every strike of a guard that lands in a tell is of a card under way when the tell began.
          expect(s.under, `${r.name}: ${lines[lines.length - 1]}`).not.toBe('move');
        }
      }
      console.log(`A GUARD'S CARD UNDER WAY, ${r.name}: ${landed} of its strikes landed on the knight inside a tell of the Warlord's, ${got.reduce((n, k) => n + k.touches.length, 0)} touches of guards did${lines.length > 0 ? `\n  ${lines.join('\n  ')}` : ''}`);
    }
    expect(under).toBeGreaterThan(0);
  }, 4 * REAL_RIDE_MS);
});
