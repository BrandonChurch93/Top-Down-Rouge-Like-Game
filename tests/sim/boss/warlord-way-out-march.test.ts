// NO GUARD CUTS OFF THE KNIGHT'S WAY OUT OF THE MUSTER LINE (the keeper's row O3453; game-plan/
// ENEMIES-bosses.md l.485, "How the guards behave": "Only one guard attack is allowed at a time, and none
// may cut off the rider's way out. During the Warlord's own tells, guards keep their distance (2 L) and do
// not attack."; card W4, l.522 to l.527: "one clear aisle", "What the rider does: ride to the gap").
//
// THE FAULT, as the riders' builder found it (STATED here: his mail of Dec 12, 2026, 8:20 PM MT; LA3.8, the
// stronger Warlord of land 3, his campaign rider, seeds 0 to 7): 18 hits on the knight, every one by a Mire Troll of
// the Warlord's guard, 12 by its touch and 6 by its Shield Shove, 17 of them while the Muster Line's row
// marched and none in its tell; each Shove began its own tell after the row had begun to march; in seed 5
// the knight stood still in the aisle and fell to one Shove and four touches before the row had passed him.
// The aisle is the one way out the card shows him, and while the row has not passed him he cannot leave it:
// a guard that walks onto him there, or begins a card on him there, has cut it off.
//
// WHAT IS HELD (the roles' builder's pick at l.485, which names no measure for "cut off"): from the row's
// first marching step until its back has passed the knight's ground point, the Warlord's living guards are
// as in its own tells: each carries the place `warlord.guard_keep_L` from the knight (Enemy.goTo), a touch
// that deals nothing (Enemy.harmlessUntil) and a hold that refuses a new card at its next step
// (Enemy.holdAttackUntil); a card already under way runs out (the lead's ruling of Dec 7, 2026, 3:08 AM MT,
// case 2). Once the row has passed him the floor behind it is clear (l.524) and the guards are free again:
// none is sent, none harmless, and one may begin a card at its next step (the turn, l.485).
//
// Where the row stands to the knight is the test's own reckoning from the bands that hurt (./warlord-march).
// Two parts:
//  1. THE WORDS, in the role's fixture: the knight is put into the aisle at other places along the march
//     from loop to loop, so that the row passes him early, in the middle and late.
//  2. THE RIDES, the real loop with every real module of the registry: LA3.8, both seeds of the bed, the
//     bed's kiter and the still knight; the hand of the measure is that of
//     tests/sim/boss/warlord-guards-keep.test.ts (the wave's clock a tick before the fight, the fights
//     before it done, the knight's health filled before every tick).
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { unitOf } from '../../../src/sim/boss/role';
import { WARLORD_KEY, warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { harmlessAt, sentStrays, sentTo, ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, Enemy, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { fightOf, rideTo, roleFixture, tick } from './role-helpers';
import { before, marchOf, passed } from './warlord-march';

/**
 * The time limits of this file, in the machine's milliseconds, named numbers of its own (the lead's rule 1
 * of Dec 4, 2026, 1:22 AM MT): the fixture's sweep rides no loop; a ride goes through the real loop with
 * every real module (at least 240,000). No number of the game.
 */
const FILE_MS = 120_000;
const REAL_RIDE_MS = 240_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The land of the row: the Blighted Mire, whose stronger Warlord the fault was measured on. A place of the plan. */
const LAND = 3;
/** The ticks the fixture is ridden at most, and the Muster Lines it waits for: limits of the test. */
const SWEEP_TICKS = 12000;
const SWEEP_MUSTERS = 6;
/** The Muster Lines with living guards a ride of the real loop waits for: a limit of the test. */
const RIDE_MUSTERS = 3;
/**
 * Where along the march the fixture's knight is put into the aisle, loop by loop, as a share of the ring's
 * radius from its middle: near the start wall (the row passes him early), the middle, near the far wall.
 * Conditions of the test, no numbers of the game.
 */
const ALONGS = [-1 / 2, 0, 1 / 2];
/** A length under which two places are one to this file's reading: a slack of the test, no number of the game. */
const HAIR = 1e-6;

/** How far the guards keep off the knight: the data's, by name. */
const keepL = data.number('warlord.guard_keep_L');

const far = (a: Vec, b: Vec) => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));
/** True for a body whose card is under way (Enemy.act, E15: absent = 'move'). */
const attacks = (e: Enemy) => e.act !== undefined && e.act.state !== 'move';
/** True for a body that may begin a card at its next step, the enemies' of the tick after `now`. */
const freeAt = (e: Enemy, now: number) => e.holdAttackUntil === undefined || !(now + 1 < e.holdAttackUntil);
/** The first of a list of findings and how many they are; nothing where there is none. */
const firstOf = (found: readonly string[]): string => (found.length === 0 ? '' : `${found.length} in all; the first: ${found[0]}`);

/** The Warlord's living guards, by its own bag. */
function guardsOf(state: State, fight: BossFight): Enemy[] {
  const out: Enemy[] = [];
  for (const g of warlordOwn(fight).guards) {
    const e = state.enemies.find((x) => x.id === g.id && !x.gone && x.hp > 0);
    if (e !== undefined) out.push(e);
  }
  return out;
}

/** What a sweep or a ride saw of the guards on the marching ticks, and what it found against the rule. */
interface Seen {
  /** The Muster Lines whose row marched with living guards, by the tick each strike began. */
  marches: Set<number>;
  /** Guard by tick while the row had not passed the knight, and after it had. */
  beforeTicks: number;
  passedTicks: number;
  /** Before the row passed him: a guard with no place, a place that is not the keep (or the wall), a touch that hurts, a next step free for a new card. */
  unsent: string[];
  offPlace: string[];
  touching: string[];
  unheld: string[];
  /** After it passed him: a guard still sent or harmless; in the fixture, a tick on which no guard, or more than one, may begin a card though no card is under way. */
  kept: string[];
  turn: string[];
  /** What the contract's guard said of the bodies (sentStrays), a line a fault. */
  strays: string[];
}

const newSeen = (): Seen => ({ marches: new Set(), beforeTicks: 0, passedTicks: 0, unsent: [], offPlace: [], touching: [], unheld: [], kept: [], turn: [], strays: [] });

/** One tick of a state on which a Muster Line may march: the guards' words are read against the rule. */
function read(state: State, fight: BossFight, seen: Seen, turns: boolean): void {
  const m = marchOf(state, fight);
  if (m === null) return;
  const guards = guardsOf(state, fight);
  if (guards.length === 0) return;
  const now = state.clock.tick;
  const ring = fight.ring!;
  const knight = state.rider.pos;
  const own = warlordOwn(fight);
  seen.marches.add(own.from);
  for (const line of sentStrays(state.enemies)) if (!seen.strays.includes(line)) seen.strays.push(line);
  if (before(m)) {
    for (const e of guards) {
      seen.beforeTicks += 1;
      const what = `tick ${now}, guard #${e.id}, the knight ${(m.knight - m.back).toFixed(2)} L before the row's back`;
      const place = sentTo(e);
      if (place === undefined) seen.unsent.push(what);
      else if (Math.abs(far(place, knight) - keepL) > HAIR && Math.abs(far(place, ring) - (ring.r - e.radius)) > HAIR) seen.offPlace.push(`${what}: its place ${far(place, knight).toFixed(3)} L from him`);
      if (!harmlessAt(e, now)) seen.touching.push(what);
      if (freeAt(e, now)) seen.unheld.push(what);
    }
  } else if (passed(m)) {
    for (const e of guards) {
      seen.passedTicks += 1;
      if (sentTo(e) !== undefined || 'harmlessUntil' in e) seen.kept.push(`tick ${now}, guard #${e.id}, the knight ${(m.back - m.knight).toFixed(2)} L behind the row's back`);
    }
    // The turn (l.485): one guard may begin a card at its next step where none is under way, and none where
    // one is. Asked where `turns` says so: in a ridden game a guard a Freeze or a stagger holds is passed
    // over for the turn (warlord.ts, `turnOf`), which this reading does not reckon.
    const free = guards.filter((e) => freeAt(e, now)).length;
    const due = guards.some(attacks) ? 0 : 1;
    if (turns && free !== due) seen.turn.push(`tick ${now}: ${free} guards free at their next step, ${due} due`);
  }
}

describe('W4 Muster Line and the guards, the words of the role (ENEMIES-bosses.md l.485 "none may cut off the rider\'s way out"; the keeper\'s row O3453)', () => {
  /** The fixture ridden through its Muster Lines, the knight put into the aisle at the loop's place along the march. */
  const swept = (() => {
    let got: Seen | null = null;
    return (): Seen => {
      if (got !== null) return got;
      const f = roleFixture<WarlordKit>(warlord, 'Warlord', true, LAND);
      const ring = f.fight.ring!;
      const seen = newSeen();
      let put = -1;
      for (let t = 0; t < SWEEP_TICKS && seen.marches.size < SWEEP_MUSTERS + 1; t++) {
        tick(f);
        const own = warlordOwn(f.fight);
        // In the Muster Line's tell, once: the knight rides into the aisle (its middle line), at the loop's
        // place along the march; where the round wall leaves that place no floor, at the ring's middle line.
        if (own.attack === 'muster' && own.phase === 'tell' && put !== own.from) {
          put = own.from;
          const u = unitOf(own.aim);
          const l = { x: u.y, y: -u.x };
          const along = ALONGS[own.loop % ALONGS.length]! * ring.r;
          const inside = (a: number) => a * a + own.gap * own.gap < (ring.r - keepL) * (ring.r - keepL);
          const a = inside(along) ? along : 0;
          rideTo(f, { x: ring.x + u.x * a + l.x * own.gap, y: ring.y + u.y * a + l.y * own.gap });
        }
        read(f.state, f.fight, seen, true);
      }
      console.log(
        `O3453, THE FIXTURE (land ${LAND}, the stronger Warlord): ${seen.marches.size} Muster Lines marched with living guards; guard by tick before the row passed the knight ${seen.beforeTicks}: ` +
        `no place ${seen.unsent.length}, a place off the keep ${seen.offPlace.length}, a touch that hurts ${seen.touching.length}, a next step free for a card ${seen.unheld.length}; ` +
        `guard by tick after it passed him ${seen.passedTicks}: still sent or harmless ${seen.kept.length}, ticks with the turn awry ${seen.turn.length}; strays ${seen.strays.length}`,
      );
      got = seen;
      return seen;
    };
  })();

  it('while the row has not passed the knight every living guard carries the place warlord.guard_keep_L from him, a touch that deals nothing and a hold on its next step: a player in the aisle is not walked onto and no guard begins a card on him there', () => {
    const seen = swept();
    expect(seen.marches.size, 'Muster Lines marched with living guards').toBeGreaterThanOrEqual(SWEEP_MUSTERS);
    expect(seen.beforeTicks, 'guard by tick before the row passed the knight').toBeGreaterThan(0);
    expect(firstOf(seen.unsent), 'a guard carries no place while the row has not passed the knight').toBe('');
    expect(firstOf(seen.offPlace), 'a guard\'s place is not the keep from the knight').toBe('');
    expect(firstOf(seen.touching), 'a guard\'s touch hurts while the row has not passed the knight').toBe('');
    expect(firstOf(seen.unheld), 'a guard may begin a card at its next step while the row has not passed the knight').toBe('');
    expect(seen.strays, 'the contract\'s guard of a sent body').toEqual([]);
  });

  it('once the row has passed the knight no guard is sent or harmless any more and one guard may begin a card at its next step (the turn): no guard stays held behind the row', () => {
    const seen = swept();
    expect(seen.passedTicks, 'guard by tick after the row passed the knight').toBeGreaterThan(0);
    expect(firstOf(seen.kept), 'a guard is still sent or harmless behind the row').toBe('');
    expect(firstOf(seen.turn), 'the turn behind the row').toBe('');
  });
});

/** What a ride of the real loop saw beside the words. */
interface Ridden extends Seen {
  /** The knight's hits by a guard's touch on a tick before the row passed him (and the tick before it too). */
  touches: string[];
  /** The cards a guard began at a step that read the hold: on a tick before the row passed him, the tick before it too. */
  begun: string[];
  /** His hits by a card of a guard that began so. */
  strikes: string[];
  /**
   * From the end of the ride's first Muster Line to the ride's end: the cards its guards began (they come on
   * again; none of them on a step that read the march's hold, which `begun` counts).
   */
  cardsAfter: number;
  steps: number;
}

/** A ridden fight of land 3's stronger Warlord, to so many Muster Lines with living guards and a march's length more. */
function rideOf(seed: number, still: boolean): Ridden {
  const where = fightOf('Warlord', true, LAND);
  const row = data.level(where.level);
  const who = where.fight;
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < who);
  state.clock.wave = ticksOf(row.fights[who]!.atS) - 1;
  const rider = new EveryTickRider(seed);
  const seen: Ridden = { ...newSeen(), touches: [], begun: [], strikes: [], cardsAfter: 0, steps: 0 };
  // The guard of the ride: as long as the level's waves last, a length of the data.
  const cap = ticksOf(row.lengthS);
  /** The row had not passed the knight after the tick before. */
  let wasBefore = false;
  /** The cards begun against the hold, by guard: the tick each began. */
  const against = new Map<number, number>();
  /** The tick the last Muster Line asked for ended its march; the ride goes on as many ticks as that march lasted. */
  let done: number | null = null;
  let marched = 0;
  let march = -1;
  /** The first Muster Line of the ride with living guards has ended its march. */
  let first = false;
  let fought = 0;
  for (let steps = 0; state.run.end === null && fought < cap && steps < 4 * cap; steps++) {
    state.rider.hp = state.rider.maxHp;
    const at = state.clock.tick;
    const events: readonly SimEvent[] = sim.step(still && state.run.overlay === null ? [] : rider.inputs(state)).events;
    seen.steps = steps + 1;
    if (events.some((e) => e.type === 'bossKilled' && e.fight === who)) break;
    const fight = state.boss;
    if (fight === null || fight.fight !== who || fight.stage !== 'fight' || fight.own[WARLORD_KEY] === undefined) continue;
    if (state.clock.tick === at) continue;
    fought += 1;
    // The Warlord is kept alive so that its Muster Lines are played: the fight's length is not what is held.
    for (const e of state.enemies) if (e.id === fight.enemyId && !e.gone) e.hp = e.maxHp;
    const now = state.clock.tick;
    const guards = guardsOf(state, fight);
    const m = marchOf(state, fight);
    const own = warlordOwn(fight);
    if (m !== null) {
      if (march !== own.from) marched = 0;
      march = own.from;
      marched += 1;
    }
    const isBefore = m !== null && guards.length > 0 && before(m);
    if (wasBefore && isBefore) {
      for (const e of guards) {
        if (e.act?.state === 'tell' && e.act.since === now) {
          against.set(e.id, now);
          seen.begun.push(`tick ${now}, guard #${e.id} (${e.body}) began ${e.act.card}, the knight ${(m!.knight - m!.back).toFixed(2)} L before the row's back`);
        }
      }
      for (const ev of events) {
        if (ev.type !== 'riderHit' || ev.attack !== 'contact' || !guards.some((e) => e.id === ev.from)) continue;
        seen.touches.push(`tick ${now}, guard #${ev.from}, ${ev.taken.toFixed(1)} taken`);
      }
    }
    for (const ev of events) {
      if (ev.type !== 'riderHit' || ev.attack === 'contact' || !against.has(ev.from)) continue;
      seen.strikes.push(`tick ${now}, ${ev.attack} of guard #${ev.from}, begun at tick ${against.get(ev.from)}, ${ev.taken.toFixed(1)} taken`);
    }
    for (const e of guards) if (against.has(e.id) && !attacks(e)) against.delete(e.id);
    // The Muster Line's own tell counts as before the row for the step after it: a card a guard begins on
    // the row's first marching tick was begun at a step that read the tell's last word. The tell's first
    // tick does not count so (its own step ran before the hold was written).
    wasBefore = isBefore || (guards.length > 0 && own.attack === 'muster' && own.phase === 'tell');
    read(state, fight, seen, false);
    if (seen.marches.size > 0 && m === null) first = true;
    if (first) for (const e of guards) if (e.act?.state === 'tell' && e.act.since === now && !against.has(e.id)) seen.cardsAfter += 1;
    if (done === null && seen.marches.size >= RIDE_MUSTERS && m === null) done = now;
    // A march's own length more after the last: the guards have the time to come on again.
    if (done !== null && now - done > marched) break;
  }
  return seen;
}

const RIDES = BED_SEEDS.flatMap((seed) => [false, true].map((still) => ({ seed, still, name: `seed ${seed}, the knight who ${still ? 'stands still' : 'rides'}` })));

describe('W4 Muster Line and the guards, in a ridden game of LA3.8 (ENEMIES-bosses.md l.485; the keeper\'s row O3453)', () => {
  for (const r of RIDES) {
    it(`${r.name}: while the row has not passed him no guard hurts him by touch and none begins a card; each guard carries its place off him, a harmless touch and a hold; behind the row no guard is sent or harmless, and after a Muster Line they begin their cards again`, () => {
      const seen = rideOf(r.seed, r.still);
      console.log(
        `O3453, THE RIDE, ${r.name}, ${seen.steps} steps: ${seen.marches.size} Muster Lines marched with living guards; guard by tick before the row passed the knight ${seen.beforeTicks}: ` +
        `no place ${seen.unsent.length}, a place off the keep ${seen.offPlace.length}, a touch that hurts ${seen.touching.length}, a next step free for a card ${seen.unheld.length}; ` +
        `his hits by a guard's touch there ${seen.touches.length}; cards begun there ${seen.begun.length}, his hits by them ${seen.strikes.length}; ` +
        `guard by tick after it passed him ${seen.passedTicks}: still sent or harmless ${seen.kept.length}; cards begun from the first Muster Line's end on, none of them there, ${seen.cardsAfter}; strays ${seen.strays.length}` +
        (seen.touches.length > 0 ? `; the first touch: ${seen.touches[0]}` : '') + (seen.begun.length > 0 ? `; the first card: ${seen.begun[0]}` : '') + (seen.strikes.length > 0 ? `; the first strike: ${seen.strikes[0]}` : ''),
      );
      expect(seen.marches.size, 'Muster Lines marched with living guards').toBeGreaterThanOrEqual(RIDE_MUSTERS);
      expect(seen.beforeTicks, 'guard by tick before the row passed the knight').toBeGreaterThan(0);
      // What a player meets: no touch of a guard and no card begun on him while he cannot leave the aisle.
      expect(firstOf(seen.touches), 'a guard hurt the knight by touch before the row had passed him').toBe('');
      expect(firstOf(seen.begun), 'a guard began a card before the row had passed the knight').toBe('');
      expect(firstOf(seen.strikes), 'a card begun before the row had passed him hurt the knight').toBe('');
      // The words of the role, as in the fixture.
      expect(firstOf(seen.unsent), 'a guard carries no place while the row has not passed the knight').toBe('');
      expect(firstOf(seen.offPlace), 'a guard\'s place is not the keep from the knight').toBe('');
      expect(firstOf(seen.touching), 'a guard\'s touch hurts while the row has not passed the knight').toBe('');
      expect(firstOf(seen.unheld), 'a guard may begin a card at its next step while the row has not passed the knight').toBe('');
      expect(seen.strays, 'the contract\'s guard of a sent body').toEqual([]);
      // Behind the row, and after the Muster Line: free again.
      expect(firstOf(seen.kept), 'a guard is still sent or harmless behind the row').toBe('');
      expect(seen.cardsAfter, 'cards the guards began from the end of the first Muster Line on').toBeGreaterThan(0);
    }, REAL_RIDE_MS);
  }
});
