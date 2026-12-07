// THE TOUCH OF A SENT GUARD, IN A RIDDEN GAME (OWED O297, the reader's part; the lead's row of Dec 7, 2026,
// 3:02 AM MT: "You write the reader where the touch of a foe hurts the knight ... the test names the line of
// the plan, and it holds two cases: (1) a guard on its way by a sending does not hurt by touch; (2) THE
// STILL KNIGHT: a knight who stands still is hurt again by that guard from the tick its sending ends").
//
// The plan's line: game-plan/boss-cards/LA3-blighted-mire.md l.141, the Empty-Bank Clapper, the signature of
// the land's Warlord (the role the Skull-Banner Warchief gives its name to in the lead's row): "Already
// risen guards walk to the indicated bank, harmless while moving". The file reads that line off the card and
// takes the land from the card's own name.
//
// The contract's word is `Enemy.harmlessUntil` (src/sim/contract/types.ts), read through `harmlessAt`
// (src/sim/contract/sent.ts) and no other way. Its writer is the Warlord (src/sim/boss/warlord.ts,
// writeGuards): on every tick a sending stands it names the tick after on each living guard of its own,
// and on the tick the sending ends it takes the word off, in boss.move, before the rider's takeHits of the
// same tick. Its reader is the step where a body's touch is tested against the knight
// (src/sim/rider/index.ts, takeHits). tests/sim/rider/harmless.test.ts holds the reader on a made state;
// this file holds it in the real loop (src/sim/loop/) with every real module of the registry: the guards
// are the land's own, walked by their owner, and the word is written by the role alone.
//
// THE HAND OF THE TEST, all of it:
//  - as tests/sim/boss/warlord-sent-ride.test.ts has it: the knight starts as a first ride starts, the
//    wave's clock is put one tick before the fight, the fights before it are marked done, and his health is
//    filled before every tick (whether he lives among the guards is not asked);
//  - THE STILL KNIGHT: on the tick a sending names a bank (the first toll's on the sending's first tick, the
//    second toll's, "one opposite transfer", on the tick the bag's place changes) the knight is put on that
//    bank (his place and the place of the tick before), and from that tick on the bed's rider steers
//    nowhere (a steer of nothing at all): he stands where he was put until the ride ends. One ride for each
//    bank the sending names. (On the second bank he is put only when it is named: the clapper of that bank
//    takes a weapon's hit through the first transfer's window alone, l.141, and a knight who stood there
//    from the first toll would ring it and end the sending with no guard near him.)
// Nothing else of the game is written. No number of the game is typed here.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { WARLORD_KEY, warlordOwn } from '../../../src/sim/boss/warlord';
import { harmlessAt, ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, Enemy, InputBody, State, Vec } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { fightOf } from '../boss/role-helpers';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { RIDE_LIMIT_MS, TEST_LIMIT_MS } from './ride-limit';

/** The card of the plan, from the repo's root (vitest runs there), and the words of its line. */
const CARD = 'game-plan/boss-cards/LA3-blighted-mire.md';
const WORDS = 'Already risen guards walk to the indicated bank, harmless while moving';
/** The land of the card, read off the card's own name. */
const LAND = Number(/LA(\d+)-/.exec(CARD)![1]);

/** The seed of the rides: the bed's first. */
const SEED = BED_SEEDS[0];
/** The two forms of the land's Warlord. */
const FORMS = [false, true] as const;

/** How far a body's touch reaches: its own radius and the knight's hurt radius (ENEMIES-behaviours.md l.27). */
const HURT_L = settingNumber('rider_hurt_radius_L');
/** The longer of his two timers after a touch that landed (BALANCE.md l.933 and l.934). */
const TIMER_TICKS = Math.max(ticksOf(settingNumber('safety_after_hit_s')), ticksOf(settingNumber('contact_damage_interval_s')));

/** The Warlord's living guards, by its own bag. */
function guardsOf(state: State, fight: BossFight): Enemy[] {
  const out: Enemy[] = [];
  for (const g of warlordOwn(fight).guards) {
    const e = state.enemies.find((x) => x.id === g.id && !x.gone && x.hp > 0);
    if (e !== undefined) out.push(e);
  }
  return out;
}

/** True where the body's touch reaches the knight, as takeHits asks it: its word `contact` and the two radii. */
function touches(state: State, e: Enemy): boolean {
  if (!e.contact || e.gone) return false;
  const dx = e.pos.x - state.rider.pos.x;
  const dy = e.pos.y - state.rider.pos.y;
  const reach = e.radius + HURT_L;
  return dx * dx + dy * dy <= reach * reach;
}

/** A tick of the fight, from the first of the sending on. */
interface Row {
  tick: number;
  /** The sending stood: the Warlord's bag named a place for its guards. */
  sent: boolean;
  /** The guards whose touch reached the knight, and of them those whose touch was harmless (harmlessAt). */
  touching: number[];
  harmless: number[];
  /** Every living guard that carried a harmless touch on this tick. */
  carried: number[];
  /** The touches that landed on him: the body each came from. */
  hurtBy: number[];
  /** Every hit that landed on him, a touch or not. */
  hits: number;
  /** His two timers were run out when the tick began: a touch that reaches him lands. */
  free: boolean;
  /** Where he stood when the tick was over. */
  at: Vec;
}

interface Ride {
  /** The places the first sending named, in turn. */
  places: Vec[];
  /** The rows from the sending's first tick to the last ridden. */
  rows: Row[];
  /** The index in `rows` of the tick the sending ended on (the first on which no place stood), or -1. */
  ended: number;
}

/**
 * A ridden fight of the land's Warlord through its first sending and `after` ticks past the tick it ends
 * on. The knight is put on the bank the sending names as its `bank`-th, on the tick it names it, and steers
 * nowhere from then on.
 */
function ride(strong: boolean, bank: number, after: number): Ride {
  const where = fightOf('Warlord', strong, LAND);
  const row = data.level(where.level);
  const who = where.fight;
  const sim = createSim({ ...start, level: where.level, firstRun: false }, SEED, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < who);
  state.clock.wave = ticksOf(row.fights[who]!.atS) - 1;
  const rider = new EveryTickRider(SEED);
  // The guard of the ride: as long as the level's waves last, a length of the data.
  const cap = ticksOf(row.lengthS);
  const out: Ride = { places: [], rows: [], ended: -1 };
  let still = false;
  let fought = 0;
  // The steps of the gate (a reward's pause is a step and no tick), as the bed has it.
  for (let steps = 0; state.run.end === null && fought < cap && steps < 4 * cap; steps++) {
    state.rider.hp = state.rider.maxHp;
    const tick = state.clock.tick;
    const safeUntil = state.rider.safetyUntil;
    const touchUntil = state.rider.contactUntil;
    let inputs: InputBody[] = rider.inputs(state);
    // The still knight: every steer of the bed's rider is a steer of nothing.
    if (still) inputs = inputs.map((i) => (i.type === 'steer' ? { ...i, x: 0, y: 0 } : i));
    const events = sim.step(inputs).events;
    const fight = state.boss;
    if (fight === null || fight.fight !== who || fight.stage !== 'fight' || fight.own[WARLORD_KEY] === undefined) continue;
    if (state.clock.tick === tick) continue;
    fought += 1;
    const now = state.clock.tick;
    const to = warlordOwn(fight).guardsTo;
    if (out.rows.length === 0 && to === null) continue;
    if (out.ended < 0 && to !== null) {
      const last = out.places[out.places.length - 1];
      if (last === undefined || last.x !== to.x || last.y !== to.y) out.places.push({ x: to.x, y: to.y });
    }
    const guards = guardsOf(state, fight);
    const ids = guards.map((e) => e.id);
    const touching = guards.filter((e) => touches(state, e));
    const hurtBy: number[] = [];
    let hits = 0;
    for (const e of events) {
      if (e.type !== 'riderHit') continue;
      hits += 1;
      if (e.attack === 'contact' && e.from !== undefined && e.from !== null && ids.includes(e.from)) hurtBy.push(e.from);
    }
    out.rows.push({
      tick: now,
      sent: to !== null,
      touching: touching.map((e) => e.id),
      harmless: touching.filter((e) => harmlessAt(e, now)).map((e) => e.id),
      carried: guards.filter((e) => harmlessAt(e, now)).map((e) => e.id),
      hurtBy,
      hits,
      free: now >= safeUntil && now >= touchUntil,
      at: { x: state.rider.pos.x, y: state.rider.pos.y },
    });
    if (!still && out.places.length === bank + 1) {
      // THE HAND: he is put on the bank between two steps, and stands from here on.
      const on = out.places[bank]!;
      state.rider.pos = { x: on.x, y: on.y };
      state.rider.prev = { x: on.x, y: on.y };
      still = true;
    }
    if (out.ended < 0 && to === null) out.ended = out.rows.length - 1;
    if (out.ended >= 0 && out.rows.length - 1 - out.ended >= after) break;
  }
  return out;
}

/** The rides of a form: the still knight on each bank the sending names, in the order it names them. */
function ridesOf(strong: boolean): Ride[] {
  const had = RIDES.get(strong);
  if (had !== undefined) return had;
  const first = ride(strong, 0, 0);
  const out = [first];
  for (let bank = 1; bank < first.places.length; bank++) out.push(ride(strong, bank, TIMER_TICKS));
  RIDES.set(strong, out);
  return out;
}
/** The rides ridden, by form: each is ridden once for the file (the loop is the same for the same seed and hand). */
const RIDES = new Map<boolean, Ride[]>();

describe("the touch of a guard its Warlord sends (O297; LA3-blighted-mire.md l.141)", () => {
  it('the card of the plan holds the line this file is built on', () => {
    const lines = readFileSync(CARD, 'utf8').split('\n').filter((l) => l.includes(WORDS));
    expect(lines.length).toBe(1);
    expect(Number.isInteger(LAND) && LAND > 0).toBe(true);
  }, TEST_LIMIT_MS);

  for (const strong of FORMS) {
    const form = strong ? 'the stronger form' : 'the first form';

    it(`(1) ${form}: a guard on its way by a sending does not hurt the knight by touch`, () => {
      const still = ridesOf(strong);
      // The measure measures: the sending named a bank and then the other (l.141, "one opposite transfer").
      expect(still.length).toBeGreaterThan(1);
      for (const r of still) {
        // The sending stood and ended, and the knight's standing did not take a toll off it.
        expect(r.ended).toBeGreaterThan(0);
        expect(r.places).toEqual(still[0]!.places);
        let met = 0;
        const sent = r.rows.slice(0, r.ended);
        expect(sent.every((x) => x.sent)).toBe(true);
        // Every touch that reached him while the sending stood was a harmless one ...
        expect(sent.filter((x) => x.touching.length !== x.harmless.length).map((x) => x.tick)).toEqual([]);
        // ... and none of them landed.
        expect(sent.filter((x) => x.hurtBy.length > 0).map((x) => x.tick)).toEqual([]);
        // Guards did reach him on their way to the bank he stood on: the rule was asked, tick by tick and
        // guard by guard.
        for (const x of sent) met += x.touching.length;
        expect(met).toBeGreaterThan(0);
      }
    }, RIDE_LIMIT_MS);

    it(`(2) ${form}, THE STILL KNIGHT: he is hurt again by that guard from the tick its sending ends`, () => {
      const still = ridesOf(strong);
      // He stands on the bank the sending ends on: the guards have walked to him.
      const r = still[still.length - 1]!;
      expect(r.ended).toBeGreaterThan(0);
      const before = r.rows[r.ended - 1]!;
      const end = r.rows[r.ended]!;
      expect(before.sent).toBe(true);
      expect(end.sent).toBe(false);
      expect(end.tick).toBe(before.tick + 1);
      // He stands still: from the sending's last tick to the last ridden he is on one place.
      expect(r.rows.slice(r.ended - 1).filter((x) => x.at.x !== before.at.x || x.at.y !== before.at.y).map((x) => x.tick)).toEqual([]);
      // The guard that touched him harmlessly on the sending's last tick touches him on the tick it ends ...
      const guard = before.harmless.filter((id) => end.touching.includes(id));
      expect(guard.length).toBeGreaterThan(0);
      // ... no guard is harmless one tick past its sending ...
      expect(end.carried).toEqual([]);
      // ... his timers are run out, so nothing but the word could hold a touch back ...
      expect(end.free).toBe(true);
      // ... and the touch of a guard that reached him lands on that very tick.
      expect(end.hurtBy.length).toBe(1);
      expect(guard).toContain(end.hurtBy[0]);
      // From that tick on, through the longer of his timers: on every tick his timers are run out and a
      // guard's touch reaches him, a touch lands (a guard's, or that of a body before it in the order of
      // ENEMIES-behaviours.md l.27).
      const past = r.rows.slice(r.ended);
      expect(past.length).toBe(TIMER_TICKS + 1);
      expect(past.filter((x) => x.free && x.touching.length > 0 && x.hits === 0).map((x) => x.tick)).toEqual([]);
    }, RIDE_LIMIT_MS);
  }
});
