// THE GUARDS A WARLORD SENDS, AND THE GUARDS IT STANDS STILL, IN A RIDDEN GAME (OWED O297, the writer's part:
// the contract's words `Enemy.goTo`, `Enemy.harmlessUntil` and `Enemy.pausedUntil` of
// src/sim/contract/types.ts, each "WRITTEN by its boss alone (the roles of the Warlord, in boss.move)" and
// read by the body's owner in its walk, one tick later). The plan's two lines:
//   game-plan/boss-cards/LA3-blighted-mire.md l.141, the Empty-Bank Clapper: "Already risen guards walk to
//     the indicated bank, harmless while moving"; l.145 "Guard attacks ... and boss tells do not overlap the
//     transfer."
//   game-plan/boss-cards/LA4-scorched-wastes.md l.158, the Outrider Fork: "pauses that opposite flank's
//     guards for 1.0 s".
//
// The real loop (src/sim/loop/) with every real module of the registry, the enemies' and the boss's too: no
// role and no signature is handed in by the test, the guards are walked by their owner (src/sim/enemies/),
// and the words are written by the role alone (src/sim/boss/warlord.ts, `writeGuards`). The level is the
// data's first whose fight is the Warlord's in the land, in each form (role-helpers.ts, fightOf).
// The hand of the measure, as tests/sim/boss/warlord-la7-ride.test.ts has it: the knight starts as a first
// ride starts, the wave's clock is put one tick before the fight and the fights before it are marked done,
// and his health is filled before every tick (whether he lives among the guards is not asked).
// In land 4 one thing more, said where it is done: an Outrider of the standing fork is felled between two
// steps by the enemies' own `kill`, as a weapon's kill is (the bed's kiter fells none in the fork's window).
// The harmless touch is read by the rider's step where a body's touch is tested against him (`harmlessAt` in
// takeHits of src/sim/rider/index.ts, since the main of round T56); the one ride of the knight who rides to
// the bank the guards are sent to is said where it is done.
// Nothing else of the game is written. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { WARLORD_KEY, warlordOwn } from '../../../src/sim/boss/warlord';
import { OUTRIDER_FORK_KEY, forkOwn } from '../../../src/sim/boss/warlord-la4';
import { STEER_GRID, harmlessAt, pausedAt, sentStrays, sentTo, ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, Enemy, InputBody, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { fightOf } from './role-helpers';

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
/** The knight's hurt circle, in L: the circle a body's touch is tested against (src/sim/rider/index.ts, takeHits). */
const hurtR = data.number('rider_hurt_radius_L');

/** The sendings a ride of land 3 is ridden through: a count of the test, no number of the game. */
const SENDINGS = 2;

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

/** A ridden fight of the land's Warlord, stepped until `seen` says it has seen enough or a level's length of fight is over. */
function rideIn(land: number, strong: boolean, seed: number, seen: (state: State, fight: BossFight, kill: (id: number) => void, events: readonly SimEvent[]) => boolean, way: (state: State, fight: BossFight) => Vec | null = () => null): void {
  const where = fightOf('Warlord', strong, land);
  const row = data.level(where.level);
  const who = where.fight;
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < who);
  state.clock.wave = ticksOf(row.fights[who]!.atS) - 1;
  const rider = new EveryTickRider(seed);
  // The guard of the ride: as long as the level's waves last, a length of the data.
  const cap = ticksOf(row.lengthS);
  const kill = (id: number) => sim.modules.enemies.kill(state, sim.ctx, id, null);
  let fought = 0;
  // The steps of the gate (a reward's pause is a step and no tick), as the bed has it.
  for (let steps = 0; state.run.end === null && fought < cap && steps < 4 * cap; steps++) {
    state.rider.hp = state.rider.maxHp;
    const tick = state.clock.tick;
    // `way`: a place the knight of this ride rides to instead of the bed's kiter's way, while it names one
    // and no hand or chest waits for his answer (the bed's rider answers those).
    const fighting = state.boss !== null && state.boss.fight === who && state.boss.stage === 'fight' && state.boss.own[WARLORD_KEY] !== undefined;
    const to = fighting && state.run.overlay === null ? way(state, state.boss!) : null;
    const events = sim.step(to === null ? rider.inputs(state) : steerTo(state, to)).events;
    if (events.some((e) => e.type === 'bossKilled' && e.fight === who)) return;
    const fight = state.boss;
    if (fight === null || fight.fight !== who || fight.stage !== 'fight' || fight.own[WARLORD_KEY] === undefined) continue;
    if (state.clock.tick === tick) continue;
    fought += 1;
    if (seen(state, fight, kill, events)) return;
  }
}

/**
 * The knight's input of a tick on which he rides straight at a place at full tilt, or, the place within
 * his hurt circle, stands (a steer of no tilt).
 */
function steerTo(state: State, to: Vec): InputBody[] {
  const d = far(to, state.rider.pos);
  if (d <= hurtR) return [{ type: 'steer', x: 0, y: 0 }];
  return [{ type: 'steer', x: Math.round(((to.x - state.rider.pos.x) / d) * STEER_GRID) + 0, y: Math.round(((to.y - state.rider.pos.y) / d) * STEER_GRID) + 0 }];
}

/** One sending of a ride: from the first tick the Warlord's bag named a place for its guards to the last. */
interface Sending {
  from: number;
  to: number;
  /** The places named, in turn (the second toll names the other bank). */
  places: Vec[];
  /** Guard by tick: a living guard on a tick the sending stood. */
  guardTicks: number;
  /** Of them: the guard did not carry the bag's place as its `goTo`. */
  unsaid: number;
  /** Of them: the guard's touch was not harmless on that tick (harmlessAt). */
  touching: number;
  /** The tells a guard began at a step of its own that read the sending: the guard and the tick. */
  begun: { id: number; since: number }[];
  /**
   * A walking guard's steps, the place the same as the tick before: nearer the place; no nearer and no
   * farther; farther with no body pressed on it; farther, pressed by a body (it gave way).
   */
  nearer: number;
  still: number;
  farther: number;
  crowded: number;
  /** The guards that stood on the very place on some tick. */
  onPlace: number[];
  /** What the contract's guard said of the bodies, a line a fault (sentStrays). */
  strays: string[];
  /** On the first tick after it: the living guards that still carried `goTo` or `harmlessUntil`. */
  kept: number;
  /**
   * Guard by tick of the sending on which the guard's body stood over the knight's hurt circle, where the
   * rider's step tests a body's touch (src/sim/rider/index.ts, takeHits: the two radii).
   */
  inReach: number;
  /** The knight's hits by a sent guard's touch on a tick of the sending: the tick and the guard. */
  touches: { tick: number; from: number }[];
}

/**
 * The sendings of a ride of land 3, as the state stood after each tick. `atBank`: the knight of the ride
 * rides to the place the guards are sent to and stands on it while a sending names one (the bed's kiter
 * else, who keeps away from every body).
 */
function sendingsOf(strong: boolean, seed: number, atBank = false): Sending[] {
  const out: Sending[] = [];
  let now: Sending | null = null;
  /** Where each guard stood after the tick before, for which place, and whether it walked. */
  let before = new Map<number, { at: Vec; to: Vec; walked: boolean }>();
  /** Where every body of the field stood after the tick before. */
  let stood = new Map<number, Vec>();
  rideIn(3, strong, seed, (state, fight, _kill, events) => {
    const tick = state.clock.tick;
    const to = warlordOwn(fight).guardsTo;
    const guards = guardsOf(state, fight);
    if (to === null) {
      before = new Map();
      stood = new Map();
      if (now === null) return false;
      // The tick the sending ended. The guards' own step of this tick ran before the Warlord's and read the
      // sending still: a tell begun at it is a tell begun in the sending.
      for (const e of guards) {
        if (e.act?.state === 'tell' && e.act.since === tick) now.begun.push({ id: e.id, since: tick });
        if ('goTo' in e || 'harmlessUntil' in e) now.kept += 1;
      }
      out.push(now);
      now = null;
      return out.length >= SENDINGS;
    }
    if (now === null) now = { from: tick, to: tick, places: [], guardTicks: 0, unsaid: 0, touching: 0, begun: [], nearer: 0, still: 0, farther: 0, crowded: 0, onPlace: [], strays: [], kept: 0, inReach: 0, touches: [] };
    now.to = tick;
    if (!now.places.some((p) => p.x === to.x && p.y === to.y)) now.places.push({ x: to.x, y: to.y });
    const after = new Map<number, { at: Vec; to: Vec; walked: boolean }>();
    // A pressed body: another body of the field stands so near that the two circles touch, now or after the
    // tick before. Such a pair is parted by its owner's keeping apart (the contract's word of Enemy.goTo:
    // "where several are sent to the same place they stand about it by their owner's own keeping apart"),
    // on the way and about the place: a step that gives way there is no step away from the bank.
    const bodies = state.enemies.filter((x) => !x.gone);
    const pressed = (e: Enemy): boolean => {
      const stoodAt = stood.get(e.id) ?? e.pos;
      return bodies.some((x) => x.id !== e.id && (far(x.pos, e.pos) <= x.radius + e.radius + HAIR || far(stood.get(x.id) ?? x.pos, stoodAt) <= x.radius + e.radius + HAIR));
    };
    for (const e of guards) {
      now.guardTicks += 1;
      const place = sentTo(e);
      if (place === undefined || place.x !== to.x || place.y !== to.y) now.unsaid += 1;
      if (!harmlessAt(e, tick)) now.touching += 1;
      if (e.contact && far(e.pos, state.rider.pos) <= e.radius + hurtR) now.inReach += 1;
      // The first tick's own step ran before the word was written: a tell of that tick is no tell of the sending.
      if (e.act?.state === 'tell' && e.act.since > now.from && !now.begun.some((b) => b.id === e.id && b.since === e.act!.since)) now.begun.push({ id: e.id, since: e.act.since });
      const was = before.get(e.id);
      if (was !== undefined && was.walked && walks(e) && was.to.x === to.x && was.to.y === to.y) {
        const step = far(was.at, to) - far(e.pos, to);
        if (step > HAIR) now.nearer += 1;
        else if (step < -HAIR && !pressed(e)) now.farther += 1;
        else if (step < -HAIR) now.crowded += 1;
        else now.still += 1;
      }
      if (e.pos.x === to.x && e.pos.y === to.y && !now.onPlace.includes(e.id)) now.onPlace.push(e.id);
      after.set(e.id, { at: { x: e.pos.x, y: e.pos.y }, to: { x: to.x, y: to.y }, walked: walks(e) });
    }
    for (const ev of events) {
      if (ev.type === 'riderHit' && ev.attack === 'contact' && guards.some((e) => e.id === ev.from)) now.touches.push({ tick, from: ev.from });
    }
    before = after;
    stood = new Map(bodies.map((x) => [x.id, { x: x.pos.x, y: x.pos.y }]));
    for (const line of sentStrays(state.enemies)) if (!now.strays.includes(line)) now.strays.push(line);
    return false;
  }, atBank ? (_state, fight) => warlordOwn(fight).guardsTo : undefined);
  return out;
}

/** One pause of a ride of land 4. */
interface Pause {
  /** The tick the test felled the Outrider, the tick the bag first named paused guards, and the tick the bag says their pause ends. */
  felled: number;
  from: number;
  until: number;
  /** The guards paused, and the Warlord's other living guards on that tick. */
  paused: number[];
  others: number[];
  /** Paused guard by tick, from the pause's first tick to the last before its end. */
  guardTicks: number;
  /** Of them: the guard did not carry the bag's tick as its `pausedUntil`, or pausedAt said no. */
  unsaid: number;
  /** Of them: the guard stood elsewhere than on the pause's first tick. */
  moved: number;
  /** The other guards that carried a `pausedUntil` on some tick of the pause. */
  othersSaid: number;
  /** The other guards that stood elsewhere at the pause's end than at its first tick. */
  othersMoved: number;
  /** On the tick the pause ended: the paused guards that still carried `pausedUntil`. */
  kept: number;
  /** The paused guards that stood elsewhere, the pause over, within as many ticks again. */
  walkedOn: number[];
  strays: string[];
}

/** The first pause of a ride of land 4: the test fells one Outrider of the first fork that has an opposite flank, in its window. */
function pauseOf(strong: boolean, seed: number): Pause | null {
  let got: Pause | null = null;
  let felled = -1;
  let stood = new Map<number, Vec>();
  let othersAt = new Map<number, Vec>();
  let done = false;
  rideIn(4, strong, seed, (state, fight, kill) => {
    if (fight.own[OUTRIDER_FORK_KEY] === undefined) return false;
    const tick = state.clock.tick;
    const fork = forkOwn(fight);
    const own = warlordOwn(fight);
    const lives = (id: number) => state.enemies.some((e) => e.id === id && !e.gone && e.hp > 0);
    if (felled < 0) {
      // THE HAND OF THE TEST: one Outrider of a fork whose window stands, both arms living, is felled by the
      // enemies' own kill, as a weapon's kill is.
      const first = fork.riders[0];
      const arm = fork.flank.find((g) => g.id === first)?.arm ?? -1;
      const opposite = fork.flank.filter((g) => g.arm >= 0 && g.arm !== arm && g.id !== first && lives(g.id));
      if (first === undefined || fork.shut || arm < 0 || !lives(first) || opposite.length === 0) return false;
      kill(first);
      felled = tick;
      return false;
    }
    const guards = guardsOf(state, fight);
    if (got === null) {
      if (own.paused.length === 0) return false;
      const ids = own.paused.map((p) => p.id);
      got = {
        felled, from: tick, until: own.paused[0]!.until, paused: ids, others: guards.filter((e) => !ids.includes(e.id)).map((e) => e.id),
        guardTicks: 0, unsaid: 0, moved: 0, othersSaid: 0, othersMoved: 0, kept: 0, walkedOn: [], strays: [],
      };
      for (const e of guards) (ids.includes(e.id) ? stood : othersAt).set(e.id, { x: e.pos.x, y: e.pos.y });
    }
    for (const line of sentStrays(state.enemies)) if (!got.strays.includes(line)) got.strays.push(line);
    if (tick < got.until) {
      for (const e of guards) {
        if (!got.paused.includes(e.id)) {
          if ('pausedUntil' in e) got.othersSaid += 1;
          continue;
        }
        got.guardTicks += 1;
        if (e.pausedUntil !== got.until || !pausedAt(e, tick)) got.unsaid += 1;
        const at = stood.get(e.id)!;
        if (e.pos.x !== at.x || e.pos.y !== at.y) got.moved += 1;
      }
      return false;
    }
    if (!done) {
      // The tick the pause ended.
      done = true;
      for (const e of guards) {
        if (got.paused.includes(e.id)) { if ('pausedUntil' in e) got.kept += 1; }
        else if (othersAt.has(e.id) && far(e.pos, othersAt.get(e.id)!) > HAIR) got.othersMoved += 1;
      }
    }
    for (const e of guards) {
      const at = stood.get(e.id);
      if (at !== undefined && far(e.pos, at) > HAIR && !got.walkedOn.includes(e.id)) got.walkedOn.push(e.id);
    }
    return tick >= got.until + (got.until - got.from);
  });
  return got;
}

const RIDES = [false, true].flatMap((strong) => BED_SEEDS.map((seed) => ({ strong, seed, name: `${strong ? 'the stronger form' : 'the plain form'}, seed ${seed}` })));

describe('the guards the Bell Captain sends to a bank, in a ridden game of land 3 (LA3-blighted-mire.md l.141, l.145; OWED O297)', () => {
  for (const r of RIDES) {
    it(`${r.name}: on every tick a sending stands each living guard carries the bank as its goTo and a harmless touch; its owner walks it there, and no step of its walk leaves the bank farther but where a body presses on it; it begins no attack; and the tick the sending ends both words are gone`, () => {
      const got = sendingsOf(r.strong, r.seed);
      expect(got).toHaveLength(SENDINGS);
      for (const s of got) {
        expect(s.to).toBeGreaterThan(s.from);
        expect(s.guardTicks).toBeGreaterThan(0);
        // The words (the role's): the place and the harmless touch, on every tick, and neither after.
        expect(s.unsaid).toBe(0);
        expect(s.touching).toBe(0);
        expect(s.kept).toBe(0);
        expect(s.strays).toEqual([]);
        // The walk (the enemies', on the role's word): "Already risen guards walk to the indicated bank".
        // No step of a walking guard leaves the bank farther, but where it gives way to a body pressed on
        // it; and the steps toward the bank are more than all its other steps together.
        expect(s.farther).toBe(0);
        expect(s.nearer).toBeGreaterThan(s.still + s.crowded);
        // "Guard attacks ... do not overlap the transfer" (l.145): no guard began a tell at a step that read the sending.
        expect(s.begun).toEqual([]);
      }
      // Some guard came to stand on the very bank it was sent to.
      expect(got.some((s) => s.onPlace.length > 0)).toBe(true);
    }, REAL_RIDE_MS);
  }

  // "harmless while moving" (LA3-blighted-mire.md l.141), in the real loop: the word was written and held
  // above on every tick; since the main of round T56 (c1274b26) the rider's step reads it where a body's
  // touch is tested against him (harmlessAt, src/sim/rider/index.ts, takeHits).
  it('a sent guard\'s touch lands no hit on the knight in the real loop ("harmless while moving", LA3-blighted-mire.md l.141): the knight who rides to the bank the guards are sent to and stands on it has guards standing over his hurt circle in every ride\'s sendings, and no touch of a guard hurts him from a sending\'s first tick to its last; nor the bed\'s kiter', () => {
    for (const atBank of [true, false]) {
      for (const r of RIDES) {
        const got = sendingsOf(r.strong, r.seed, atBank);
        expect(got).toHaveLength(SENDINGS);
        const who = `${r.name}, ${atBank ? 'the knight at the bank' : 'the kiter'}`;
        for (const s of got) expect(s.touches, `${who}, the sending from tick ${s.from} to ${s.to}`).toEqual([]);
        const inReach = got.reduce((n, s) => n + s.inReach, 0);
        // The check is no empty one: on ticks of the sendings a sent guard's body stood over the hurt
        // circle of the knight at the bank, where a touch is tested, and dealt nothing.
        if (atBank) expect(inReach, who).toBeGreaterThan(0);
        console.log(`A SENT GUARD'S TOUCH, ${who}: ${got.length} sendings, ${got.reduce((n, s) => n + s.guardTicks, 0)} guard-ticks; a guard stood over his hurt circle on ${inReach} of them; ${got.reduce((n, s) => n + s.touches.length, 0)} touches hurt him`);
      }
    }
  }, REAL_RIDE_MS);
});

describe('the guards the Sand Khan\'s snapped tether pauses, in a ridden game of land 4 (LA4-scorched-wastes.md l.158; OWED O297)', () => {
  for (const r of RIDES) {
    it(`${r.name}: an Outrider of the fork felled in its window, the opposite flank's guards carry the tick their pause ends and stand where they stood until it, no other guard is paused, and the tick it ends the word is gone and they walk on`, () => {
      const got = pauseOf(r.strong, r.seed);
      expect(got).not.toBeNull();
      const p = got!;
      expect(p.paused.length).toBeGreaterThan(0);
      // The pause is the plan's time: the bag's tick lies its seconds after the tick the role took the fall.
      expect(p.until - p.from).toBe(ticksOf(data.number('sandkhan.fork_pause_s')));
      expect(p.guardTicks).toBeGreaterThan(0);
      // The word (the role's), on every tick of the pause, and not after.
      expect(p.unsaid).toBe(0);
      expect(p.kept).toBe(0);
      expect(p.othersSaid).toBe(0);
      expect(p.strays).toEqual([]);
      // The feet (the enemies', on the role's word): "pauses that opposite flank's guards".
      expect(p.moved).toBe(0);
      // The control: a guard of the Khan's that was not paused walked through it.
      expect(p.othersMoved).toBeGreaterThan(0);
      // The pause over, a paused guard walks on.
      expect(p.walkedOn.length).toBeGreaterThan(0);
    }, REAL_RIDE_MS);
  }
});
