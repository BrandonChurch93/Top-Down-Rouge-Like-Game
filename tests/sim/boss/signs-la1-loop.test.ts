// The two signatures of land 1's first bosses, in a whole fight of the real loop (OWED O861; the lead's
// order of Dec 4, 2026, 8:29 PM MT: "a kept test steps the real loop through a fight of land 1 in which
// Crank Wind fires and one in which Hold Still fires").
//
// Until this file the two were asked in the role's fixture alone (marksman-la1.test.ts,
// bombardier-la1.test.ts: the signature handed to the role by the test, every module but the boss a stub)
// and in the table's tests (roles-wired.test.ts, roles-table.test.ts). Here nothing is handed in: the
// loop is `createSim` with `buildModules()`, every module the game's own, a level of land 1 started as the
// game starts it and stepped to the tick before the fight (as bombardier-run.test.ts steps to its fights).
// The signature is there only if `rolesOn` (src/sim/boss/roles.ts) lays it.
//
//   Crank Wind (game-plan/boss-cards/LA1-borderland-keep.md l.64 to l.70): "after every Fan Volley the
//   crank handle spins ... for `quarrel.crank_wind_s`"; "if the rider comes within 2.5 L while the crank
//   spins ... The Quarrelmaster fumbles ... and it stands open for `quarrel.jam_open_s`".
//   Hold Still (the same file, l.92 to l.99): "if the rider has stood still for the last `badger.still_s`
//   ... before a throw's ring would appear, the Badger loses him. No ring is drawn and no keg flies ...
//   it yelps, drops the keg ... no blast ... open for `badger.singed_paw_open_s`".
//
// Each has two riders: the one who does the play and the one who does not, so that the play is the cause.
// The measure's hands, as in bombardier-run.test.ts: the rider's health and the boss's are filled every
// tick, so that neither ends the fight before the asks are answered. No number of the game is typed: the
// lengths and times are the data's by their names, the seed is the bed's, and the counts of jams, spins,
// drops and Keg Lobs ridden are this file's own.
import { describe, expect, it } from 'vitest';
import { STEER_GRID, buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { InputBody as Input, LevelId, State } from '../../../src/sim/index';
import type { BossFight, Enemy, SimEvent, Vec } from '../../../src/sim/contract/index';
import { soundCues } from '../../../src/data/index';
import { bombardierOwn } from '../../../src/sim/boss/bombardier';
import { HOLD_STILL_KEY, holdStillOwn } from '../../../src/sim/boss/bombardier-la1';
import { marksmanKit, marksmanOwn } from '../../../src/sim/boss/marksman';
import { CRANK_WIND_KEY, crankSpins, crankWindOwn } from '../../../src/sim/boss/marksman-la1';
import { fightOf } from './role-helpers';
import { BED_SEEDS, EveryTickRider } from '../integration/bed';

/** A ride of the real loop: its own limit, in milliseconds. */
const RIDE_MS = 240_000;
/** The land whose first bosses these are. */
const LAND = [CRANK_WIND_KEY].length;
/** How many jams, and how many spins of the crank left alone, a ride is stepped through. */
const JAMS = [CRANK_WIND_KEY, HOLD_STILL_KEY].length;
/** How many dropped kegs, and how many Keg Lobs thrown whole, a ride is stepped through. */
const DROPS = JAMS;

const data = buildData();
const SEED = BED_SEEDS[0];
const RIDE_LS = data.number('knight_ride_speed_L_s');
const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const half = (n: number): number => n / [CRANK_WIND_KEY, HOLD_STILL_KEY].length;

/** The id of a cue by the name the plan's sound list gives it (game-plan/sound/cues.tsv). */
function cue(name: string): string {
  const found = Object.entries(soundCues).filter(([, c]) => String(c['name']).endsWith(`: ${name}`));
  expect(found).toHaveLength([name].length);
  return found[0]![0];
}

type Beat = Extract<SimEvent, { type: 'bossBeat' }>;
const beats = (events: SimEvent[]): Beat[] => events.filter((e): e is Beat => e.type === 'bossBeat');

/** A steering toward a place, on the grid of the input; none within a tick's stride of it. */
function toward(me: Vec, p: Vec): Input[] {
  const d = far(me, p);
  if (!(d > RIDE_LS / data.stepHz)) return [{ type: 'steer', x: 0, y: 0 }];
  // `+ 0`: a rounded nought is never the negative one in an input.
  return [{ type: 'steer', x: Math.round(((p.x - me.x) / d) * STEER_GRID) + 0, y: Math.round(((p.y - me.y) / d) * STEER_GRID) + 0 }];
}

interface Seen {
  state: State;
  fight: BossFight;
  body: Enemy;
  events: SimEvent[];
  ticks(s: number): number;
}

/**
 * Land 1's first fight of a role in its plain form, in the real loop. `way` steers the rider once the boss
 * stands in its ring (before that, and through a hand of cards, the bed's rider rides); `each` sees every
 * tick of the fight after its step and ends the ride by answering true. Answers whether `each` ended it.
 */
function ride(role: 'Marksman' | 'Bombardier', way: (state: State, fight: BossFight, body: Enemy) => Input[], each: (seen: Seen) => boolean): boolean {
  const at = fightOf(role, false, LAND);
  const row = data.level(at.level);
  const sim = createSim({ ...firstRideStart(data), level: at.level as LevelId, firstRun: false }, SEED, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < at.fight);
  state.clock.wave = sim.ctx.ticks(row.fights[at.fight]!.atS) - [at].length;
  const bed = new EveryTickRider(SEED);
  const cap = sim.ctx.ticks(data.number('boss_warning_s')) + sim.ctx.ticks(row.lengthS);
  for (let i = 0; i < cap && state.run.end === null; i += 1) {
    state.rider.hp = state.rider.maxHp;
    const before = state.boss;
    const stood = before !== null && before.stage === 'fight' ? state.enemies.find((e) => e.id === before.enemyId && !e.gone) : undefined;
    if (stood !== undefined) stood.hp = stood.maxHp;
    const mine = state.run.overlay === null && before !== null && before.ring !== null && stood !== undefined;
    const events = sim.step(mine ? way(state, before, stood) : bed.inputs(state)).events;
    const fight = state.boss;
    if (fight === null || fight.stage !== 'fight' || fight.ring === null) continue;
    const body = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if (body === undefined) continue;
    if (each({ state, fight, body, events, ticks: (s) => sim.ctx.ticks(s) })) return true;
  }
  return false;
}

// ---------------------------------------------------------------------------------------------------
// Crank Wind

interface Spin { began: number; phase: string; attack: string; ticks: number; nearest: number }
interface Jam { tick: number; jams: number; jammed: number; said: Beat[]; open: boolean; openUntil: number; openS: number; at: number; body: Enemy; spun: boolean }

interface CrankRide {
  ended: boolean;
  /** The signature's bag on the first tick of the fight, as the loop made it. */
  first: unknown;
  card: string;
  spins: Spin[];
  jams: Jam[];
  /** Every fumble said in the ride, and the ticks from a jam to its opening's end on which it did not stand open. */
  fumbles: Beat[];
  shut: number[];
  /** The Fall Backs begun while the crank spun. */
  leapt: number;
  withinL: number;
  crankTicks: number;
}

/** A rider who keeps off, past the Fall Back's range, and (if he `dashes`) rides in at the shooter while the crank spins. */
function crankRide(dashes: boolean): CrankRide {
  const kit = marksmanKit(data, LAND);
  const fumble = cue('quarrel_fumble');
  // Off by the range and half of what he rides in the spin: he is within it before the clatter stops.
  const keep = kit.fallback.withinL + half(RIDE_LS * data.number('quarrel.crank_wind_s'));
  const out: CrankRide = { ended: false, first: undefined, card: '', spins: [], jams: [], fumbles: [], shut: [], leapt: 0, withinL: kit.fallback.withinL, crankTicks: 0 };
  let seenFirst = false;
  let spun = false;
  let spin: Spin | null = null;
  let jamsBefore = 0;
  out.ended = ride('Marksman', (state, fight, body) => {
    const me = state.rider.pos;
    if (dashes && crankSpins(fight)) return toward(me, body.pos);
    const d = far(me, body.pos);
    if (!(d > 0)) return toward(me, fight.ring!);
    return toward(me, { x: body.pos.x + ((me.x - body.pos.x) / d) * keep, y: body.pos.y + ((me.y - body.pos.y) / d) * keep });
  }, ({ state, fight, body, events, ticks }) => {
    const tick = state.clock.tick;
    if (!seenFirst) {
      seenFirst = true;
      // A copy: the bag itself is written on through the fight.
      out.first = structuredClone(fight.own[CRANK_WIND_KEY]);
      out.card = fight.card;
      out.crankTicks = ticks(data.number('quarrel.crank_wind_s'));
    }
    const own = crankWindOwn(fight);
    const bag = marksmanOwn(fight);
    const spins = crankSpins(fight);
    const at = far(state.rider.pos, body.pos);
    out.fumbles.push(...beats(events).filter((e) => e.moment === fumble));
    if (spins && bag.phase !== 'rest' && bag.attack === 'fallback') out.leapt += [bag].length;
    if (spins) {
      if (!spun) {
        spin = { began: tick, phase: bag.phase, attack: String(bag.attack), ticks: 0, nearest: at };
        out.spins.push(spin);
      }
      spin!.ticks += [spin].length;
      spin!.nearest = Math.min(spin!.nearest, at);
    }
    if (own.jams !== jamsBefore) {
      out.jams.push({ tick, jams: own.jams, jammed: own.jammed, said: beats(events), open: fight.open, openUntil: fight.openUntil, openS: ticks(data.number('quarrel.jam_open_s')), at, body, spun });
      jamsBefore = own.jams;
    }
    const last = out.jams[out.jams.length - [out].length];
    if (last !== undefined && tick < last.openUntil && !fight.open) out.shut.push(tick);
    spun = spins;
    // The ride ends when the last jam's opening is over, or when the crank has spun out often enough alone.
    if (dashes) return out.jams.length >= JAMS && tick >= last!.openUntil;
    return out.spins.length >= JAMS && !spins;
  });
  return out;
}

describe('Crank Wind in a whole fight of land 1, the real loop', () => {
  it('the loop lays the signature: the Marksman\'s first fight of land 1 holds its bag from the fight\'s first tick', () => {
    const r = crankRide(true);
    expect(r.ended).toBe(true);
    // Nothing has spun and nothing has jammed yet.
    const none: CrankRide['jams'] = [];
    expect(r.first).toMatchObject({ left: none.length, jams: none.length });
    expect(Object.keys(r.first as object).sort()).toEqual(['jammed', 'jams', 'left']);
    expect(r.card).toBe('Brigand Quarrelmaster');
  }, RIDE_MS);

  it('a rider who rides in at the shooter while the crank spins jams it: the fumble is said once, on that tick, by its body, and it stands open for quarrel.jam_open_s', () => {
    const r = crankRide(true);
    expect(r.ended).toBe(true);
    expect(r.jams).toHaveLength(JAMS);
    expect(r.jams.map((j) => j.jams)).toEqual(r.jams.map((_, i) => i + [r].length));
    for (const j of r.jams) {
      // The crank spun on the tick before, he is within the Fall Back's range, and the jam is this tick's.
      expect(j.spun).toBe(true);
      expect(j.at).toBeLessThanOrEqual(r.withinL);
      expect(j.jammed).toBe(j.tick);
      expect(j.said).toEqual([{ type: 'bossBeat', id: j.body.id, body: j.body.body, moment: cue('quarrel_fumble'), tick: j.tick }]);
      expect(j.open).toBe(true);
      expect(j.openUntil).toBe(j.tick + j.openS);
    }
    // One fumble a jam and no other; it stood open on every tick of each opening.
    expect(r.fumbles.map((e) => e.tick)).toEqual(r.jams.map((j) => j.tick));
    expect(r.shut).toEqual([]);
    // Every spin began on the first tick of a Fan Volley's recovery, and it leapt in none of them.
    expect(r.spins.length).toBeGreaterThanOrEqual(JAMS);
    for (const s of r.spins) expect([s.phase, s.attack]).toEqual(['recovery', 'fan']);
    expect(r.leapt).toBe(0);
  }, RIDE_MS);

  it('the same rider who keeps off: the crank spins after its Fan Volleys, for no longer than quarrel.crank_wind_s, and nothing jams', () => {
    const r = crankRide(false);
    expect(r.ended).toBe(true);
    expect(r.spins).toHaveLength(JAMS);
    for (const s of r.spins) {
      expect([s.phase, s.attack]).toEqual(['recovery', 'fan']);
      expect(s.ticks).toBeGreaterThan(0);
      expect(s.ticks).toBeLessThanOrEqual(r.crankTicks);
      expect(s.nearest).toBeGreaterThan(r.withinL);
    }
    expect(r.jams).toEqual([]);
    expect(r.fumbles).toEqual([]);
  }, RIDE_MS);
});

// ---------------------------------------------------------------------------------------------------
// Hold Still

interface Drop { tick: number; drops: number; dropped: number; still: number; said: string[]; saidBy: Beat[]; open: boolean; openUntil: number; openS: number; body: Enemy; marks: number }

interface StillRide {
  ended: boolean;
  first: unknown;
  card: string;
  drops: Drop[];
  /** The three cues said in the ride, in order. */
  said: string[];
  shut: number[];
  /** The marks of the body first seen from a drop to the end of its opening. */
  burst: number[];
  /** The Keg Lobs begun, the marks of the body laid in them, and the longest he stood. */
  lobs: number;
  lobMarks: number;
  stood: number;
  stillTicks: number;
}

/** A rider who rides to the ring's middle and lets go (he `stands`), or who rides round it and never stops. */
function stillRide(stands: boolean): StillRide {
  const cues = [cue('badger_sniff'), cue('badger_yelp'), cue('fuse_sputter')];
  const out: StillRide = { ended: false, first: undefined, card: '', drops: [], said: [], shut: [], burst: [], lobs: 0, lobMarks: 0, stood: 0, stillTicks: 0 };
  let seenFirst = false;
  let dropsBefore = 0;
  let attackBefore = '';
  let known = new Set<number>();
  out.ended = ride('Bombardier', (state, fight) => {
    const me = state.rider.pos;
    const mid = fight.ring!;
    if (stands) return toward(me, mid);
    // Round the middle at half the ring: along the ring's turn, and back toward that half when he is off it.
    const d = far(me, mid);
    if (!(d > 0)) return [{ type: 'steer', x: STEER_GRID, y: 0 }];
    const off = (half(mid.r) - d) / mid.r;
    const ux = (me.x - mid.x) / d;
    const uy = (me.y - mid.y) / d;
    return toward(me, { x: me.x + (-uy + ux * off) * mid.r, y: me.y + (ux + uy * off) * mid.r });
  }, ({ state, fight, body, events, ticks }) => {
    const tick = state.clock.tick;
    if (!seenFirst) {
      seenFirst = true;
      out.first = structuredClone(fight.own[HOLD_STILL_KEY]);
      out.card = fight.card;
      out.stillTicks = ticks(data.number('badger.still_s'));
    }
    const own = holdStillOwn(fight);
    const bag = bombardierOwn(fight);
    const said = beats(events).filter((e) => cues.includes(e.moment));
    out.said.push(...said.map((e) => e.moment));
    out.stood = Math.max(out.stood, own.still);
    const marks = state.hazards.filter((h) => h.ownerId === body.id);
    const fresh = marks.filter((h) => !known.has(h.id));
    known = new Set([...known, ...marks.map((h) => h.id)]);
    const attack = String(bag.attack);
    if (attack === 'lob' && attackBefore !== 'lob') out.lobs += [bag].length;
    if (attack === 'lob') out.lobMarks += fresh.length;
    if (own.drops !== dropsBefore) {
      out.drops.push({ tick, drops: own.drops, dropped: own.dropped, still: own.still, said: said.map((e) => e.moment), saidBy: said, open: fight.open, openUntil: fight.openUntil, openS: ticks(data.number('badger.singed_paw_open_s')), body, marks: fresh.length });
      dropsBefore = own.drops;
    }
    const last = out.drops[out.drops.length - [out].length];
    if (last !== undefined && tick < last.openUntil) {
      if (!fight.open) out.shut.push(tick);
      if (fresh.length > 0) out.burst.push(tick);
    }
    const ended = attack !== 'lob' && attackBefore === 'lob';
    attackBefore = attack;
    // The ride ends when the last drop's opening is over, or when enough Keg Lobs have been thrown whole.
    if (stands) return out.drops.length >= DROPS && tick >= last!.openUntil;
    return out.lobs >= DROPS && ended;
  });
  return out;
}

describe('Hold Still in a whole fight of land 1, the real loop', () => {
  it('the loop lays the signature: the Bombardier\'s first fight of land 1 holds its bag from the fight\'s first tick', () => {
    const r = stillRide(true);
    expect(r.ended).toBe(true);
    // He has not stood yet and nothing is dropped.
    const none: StillRide['drops'] = [];
    expect(r.first).toMatchObject({ still: none.length, drops: none.length });
    expect(Object.keys(r.first as object).sort()).toEqual(['dropped', 'drops', 'lost', 'still', 'x', 'y']);
    expect(r.card).toBe('Powder-Badger');
  }, RIDE_MS);

  it('a rider who lets go in the ring\'s middle is lost at the Keg Lob: the sniff, the yelp and the sputter are said by its body, the keg is dropped with no blast, and it stands open for badger.singed_paw_open_s', () => {
    const r = stillRide(true);
    expect(r.ended).toBe(true);
    expect(r.drops).toHaveLength(DROPS);
    expect(r.drops.map((d) => d.drops)).toEqual(r.drops.map((_, i) => i + [r].length));
    const three = [cue('badger_sniff'), cue('badger_yelp'), cue('fuse_sputter')];
    for (const d of r.drops) {
      expect(d.still).toBeGreaterThanOrEqual(r.stillTicks);
      expect(d.dropped).toBe(d.tick);
      // No ring was drawn before this throw, so it is lost and the keg dropped on the one tick.
      expect(d.said).toEqual(three);
      for (const e of d.saidBy) expect(e).toMatchObject({ id: d.body.id, body: d.body.body, tick: d.tick });
      expect(d.open).toBe(true);
      expect(d.openUntil).toBe(d.tick + d.openS);
      expect(d.marks).toBe(0);
    }
    // The three are said once a drop and at no other time; it stood open through each opening, and from a
    // drop to its opening's end no mark of the body was laid: "a dropped keg never bursts".
    expect(r.said).toEqual(r.drops.flatMap(() => three));
    expect(r.shut).toEqual([]);
    expect(r.burst).toEqual([]);
  }, RIDE_MS);

  it('the same fight with a rider who never stops: its Keg Lobs are thrown, their rings are laid, and no keg is dropped', () => {
    const r = stillRide(false);
    expect(r.ended).toBe(true);
    expect(r.lobs).toBeGreaterThanOrEqual(DROPS);
    expect(r.lobMarks).toBeGreaterThan(0);
    expect(r.stood).toBeLessThan(r.stillTicks);
    expect(r.drops).toEqual([]);
    expect(r.said).toEqual([]);
  }, RIDE_MS);
});
