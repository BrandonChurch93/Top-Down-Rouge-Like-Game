// EnemiesModule.toldBlows (the lead's order of Dec 7, 2026, 7:19 PM MT and its correction of 7:20 PM, on the
// boss builder's J 89): the blow to come of a body in the tell of a card that lays no mark, said from the
// tell's first tick: the id of its maker, the shape its strike will lay, the tick that shape first hurts
// and the tick it ends. A card that lays no mark lays its hazard on the strike's first tick
// (game-plan/ENEMIES-behaviours.md l.81, "No ground mark for a regular ... The wind-up is the warning"), so
// a reader of state.hazards sees nothing of it through the tell; l.37, "On its first frame, a tell locks its
// origin, facing vector and endpoint"; l.39, "check existing and new damage shapes plus solid bodies with
// hazard start/end times". Held here, each against the hazard that is laid in the end:
//   - every card of a regular that lays no mark: the answer of every tick of its tell is the hazard its
//     strike then lays (a lane: its card's whole lane; a shot: the whole ground its ray crosses);
//   - (a) a body that dies in its tell has no entry from that step (l.28, "Death cancels the tell");
//   - (b) a body frozen in its tell keeps its entry, the thaw counted in (l.28, "Freeze ... pauses the body
//     and its clocks ... it resumes from exactly there on thaw");
//   - (c) a hit and a root change no entry (l.28, "A normal flinch does not cancel or aim a strike"; "Root
//     stops a regular's or elite's travel, not its tell");
//   - a card that lays its mark in its tell has no entry (its hazard stands in state.hazards already);
//   - the call changes nothing: the same ride with and without a reader asking it every step;
//   - NOTHING OF THE ENEMIES' HURTS UNSAID (the lead's line of Dec 7, 2026, 9:13 PM MT: "Elites with no entry
//     is a search alone, so UNKNOWN until a test reads it"): every hurting hazard of the enemies' that first
//     stands live either stood in its tell before, or was said by an entry on the tick before with its
//     liveAt, its endAt and a shape that holds it. Read for every body the director's elite slots name on
//     any level, each beside the rider, and on the real loop's ride. An elite has an entry exactly where
//     its strike lays a shape its tell did not lay: the elites of the Skirmisher's bodies (their Bolt line
//     is a hazard spent at the tell's end that never hurts, skirmisher.ts), and no other.
// Which cards lay no mark is read from the data's cards; every time is a card's own.
import { describe, expect, it } from 'vitest';
import { attackCardForm, enemyCards, levels, settingNumber } from '../../../src/data/index';
import { hashState, levelId, sharedStatus } from '../../../src/sim/contract/index';
import type { DataId, Enemy, EnemyForm, Hazard, HazardShape, LevelId, State, ToldBlow } from '../../../src/sim/contract/index';
import { eliteSlots } from '../../../src/sim/director/index';
import { bodyDef, bodyId, enemies } from '../../../src/sim/enemies/index';
import { handOf } from '../../../src/sim/enemies/hands';
import { has, num } from '../../../src/sim/enemies/reads';
import { LEVEL_RIDE_LIMIT_MS, makeBed as makeRide } from '../director/driver';
import { VIEW_OF_ONE, cardOf, closerViews, first, makeBed, nearOf, toItsSide } from './driver';
import type { Bed } from './driver';

/** The cards whose Tell opens with the plan's words for no mark: the wind-up alone warns. */
const NO_MARK: string[] = enemyCards.filter((c) => c.fields['Tell']?.raw.startsWith('No ground mark')).map((c) => c.heading);
/** The seven the lead's ruling of 7:25 PM MT names for the contract's text, by their headings. */
const NAMED: string[] = [
  'Hook, Swarmer', 'Cut-in, Pack Flanker', 'Shield Shove, Heavy Shieldbearer', 'Back Kick, Plunderer', 'Shell Snap, Splitter',
  'Single Bolt, Skirmisher', 'Acid Glob and Puddle, LA3 Venom Toad',
];
/** The forms of a card that are a missile in flight (the data's form of the card). */
const MISSILES: readonly string[] = ['shot', 'shotPool'];
const nameOf = (heading: string): string => heading.split(',')[0]!.trim();
const tellOf = (bed: { ctx: Bed['ctx'] }, heading: string): number => bed.ctx.ticks(first(cardOf(nameOf(heading)), 'Tell', 's'));
/** A slack for the rounding of a sum of steps, the test's own: no number of the game. */
const SLACK = 1e-9;
/** A share of a body's health that does not kill it, and the middle of a tell: the test's own. */
const HALF = 1 / 2;
/** The seed of the ride with and without a reader: a seed is no number of the game. */
const RIDE_SEED = 20261207;
/** The seconds an elite is watched beside the rider: a length of the test's own, no number of the game. */
const WATCH_S = 45;
/** The share of the view's height an elite is set down from the rider: the test's own. */
const QUARTER = 1 / 4;

/** The module's call, asked twice: the same answer both times, and nothing of the state moved by it. */
function ask(state: State, ctx: Bed['ctx']): ToldBlow[] {
  const before = hashState(state);
  const one = structuredClone(enemies.toldBlows!(state, ctx)) as ToldBlow[];
  const two = structuredClone(enemies.toldBlows!(state, ctx)) as ToldBlow[];
  expect(two, 'asked twice on one tick').toEqual(one);
  expect(hashState(state), 'the call moved the state').toBe(before);
  return one;
}

/** The headings of the cards a body plays: its hand's card, or the module's own list. */
function cardsOf(bed: Bed, e: Enemy): string[] {
  const hand = handOf(e);
  if (!hand) return bodyDef(bed.data, e.body, e.form).cards.map((c) => c.heading);
  return hand.card ? [hand.card(bed.ctx, e)] : [];
}

/** A distance at which the card's "When" holds (as act.test.ts lays it): the Acid Glob takes the Single Bolt's band (l.264). */
function near(heading: string, own: boolean): number {
  if (own) return nearOf(cardOf(nameOf(heading)));
  const band = has(heading, 'range_L') ? heading : 'Single Bolt, Skirmisher';
  return has(band, 'rangeFrom_L') ? (num(band, 'rangeFrom_L') + num(band, 'range_L')) / 2 : num(band, 'range_L') / 2;
}

/** One tick of a ride, read after the enemies' move and clean-up of it. */
interface Seen {
  tick: number;
  /** Enemy.act.state of the body, undefined between two cards. */
  state: string | undefined;
  /** The entries of the body in the module's answer. */
  told: ToldBlow[];
  /** The hazards of the card that the body's strike laid on this tick, each as it was laid. */
  laid: Hazard[];
  /** The hazards of the card that stand on the field after this tick, as they are then. */
  field: Hazard[];
}

interface Ride { bed: Bed; e: Enemy; seen: Seen[]; tell: number }
interface Row { land: string; name: string; own: boolean }

/** Every hazard pushed into the list is copied as it is laid, before anything trims or flies it. */
function watch(state: State, into: Hazard[]): void {
  const list = state.hazards;
  if (Object.prototype.hasOwnProperty.call(list, 'push')) return;
  const push = list.push.bind(list);
  list.push = (...items: Hazard[]): number => {
    for (const h of items) into.push(structuredClone(h));
    return push(...items);
  };
}

/**
 * One card played once by a body, from where it is set down to the tick its act is gone again (or, of a
 * body that left, for a tell and as long again). `each` runs after each tick is read: what a test does to
 * the body in its tell. `view`: the view the bed stands on.
 */
function play(heading: string, form: EnemyForm, row: Row, view: number, each?: (ride: Ride, now: Seen) => void): Ride {
  const bed = makeBed(undefined, view);
  const rider = bed.state.rider.pos;
  const e = toItsSide(bed, bed.put(bodyId(bed.data, row.land, row.name), form, { x: rider.x + near(heading, row.own), y: rider.y }));
  // It stands where it was set down, so that the card's "When" holds when its grace ends.
  e.slowMult = 0;
  const attack = nameOf(heading);
  const ride: Ride = { bed, e, seen: [], tell: tellOf(bed, heading) };
  const pushed: Hazard[] = [];
  let was = false;
  let after = ride.tell + ride.tell;
  let left = bed.ctx.ticks(settingNumber('arrival_grace_s')) + bed.ctx.ticks(bed.data.level(bed.state.meta.start.level).lengthS);
  while (left-- > 0) {
    watch(bed.state, pushed);
    bed.step();
    const mine = (h: Hazard): boolean => h.ownerId === e.id && h.attack === attack;
    const now: Seen = {
      tick: bed.state.clock.tick,
      state: e.gone ? undefined : e.act?.state,
      told: ask(bed.state, bed.ctx).filter((b) => b.ownerId === e.id),
      laid: pushed.splice(0).filter((h) => mine(h) && h.phase === 'live'),
      field: bed.state.hazards.filter(mine).map((h) => structuredClone(h)),
    };
    ride.seen.push(now);
    each?.(ride, now);
    was ||= now.state !== undefined;
    if (e.gone ? after-- <= 0 : was && now.state === undefined) break;
  }
  return ride;
}

/** The entry a laid hazard should have had through its tell. */
const entryOf = (h: Hazard): ToldBlow => ({ ownerId: h.ownerId, shape: h.shape, liveAt: h.liveAt, endAt: h.endAt });

type Capsule = Extract<HazardShape, { kind: 'capsule' }>;
const isCapsule = (shape: HazardShape): shape is Capsule => shape.kind === 'capsule';

/** How far a point lies from the middle line of a capsule. */
function offLine(of: Capsule, x: number, y: number): number {
  const ax = of.x1 - of.x0;
  const ay = of.y1 - of.y0;
  const len = ax * ax + ay * ay;
  const t = len > 0 ? Math.min(Math.max(((x - of.x0) * ax + (y - of.y0) * ay) / len, 0), 1) : 0;
  return Math.hypot(x - (of.x0 + ax * t), y - (of.y0 + ay * t));
}

/** True when a capsule lies wholly in another: both its round ends do, and a capsule has no hollow. */
function lies(inner: Capsule, outer: Capsule): boolean {
  return offLine(outer, inner.x0, inner.y0) + inner.r <= outer.r + SLACK && offLine(outer, inner.x1, inner.y1) + inner.r <= outer.r + SLACK;
}

/** The ticks of the ride's first tell, and the tick its strike laid its hazards. */
function parts(ride: Ride): { tells: Seen[]; lay: Seen } {
  const lay = ride.seen.find((s) => s.laid.length > 0);
  expect(lay, 'the strike laid a hazard of the card').toBeDefined();
  const tells = ride.seen.filter((s) => s.state === 'tell' && s.tick < lay!.tick);
  expect(tells.length, 'the ticks of the tell').toBeGreaterThan(0);
  return { tells, lay: lay! };
}

/**
 * The clause of every ride: on every tick of the tell the body's entries are the hazards its strike then
 * laid (owner, liveAt, endAt, and the shape: the very one for a blow that stands or a lane, the whole
 * ground of its flight for a shot), and on no other tick of the ride does the body have an entry.
 */
function holds(ride: Ride, shot: boolean): { tells: Seen[]; lay: Seen } {
  const { tells, lay } = parts(ride);
  const want = lay.laid.map(entryOf);
  for (const s of tells) {
    expect(s.told.length, `tick ${s.tick} of the tell`).toBe(want.length);
    s.told.forEach((got, i) => {
      expect([got.ownerId, got.liveAt, got.endAt], `tick ${s.tick} of the tell`).toEqual([want[i]!.ownerId, want[i]!.liveAt, want[i]!.endAt]);
      if (!shot) expect(got.shape, `tick ${s.tick} of the tell`).toEqual(want[i]!.shape);
    });
    // Nothing of the card that hurts lies in state.hazards through the tell: the entry is the one word of
    // the blow. (A Toad's reservation of its pool is a hazard of the effect 'none' that never goes live.)
    expect(s.field.filter((h) => h.effect !== 'none'), `tick ${s.tick} of the tell`).toEqual([]);
  }
  // The strike goes live on the tick the entry said, and from that tick the body has no entry.
  expect(lay.tick).toBe(tells[0]!.told[0]!.liveAt);
  for (const s of ride.seen) if (s.state !== 'tell') expect(s.told, `tick ${s.tick}, ${s.state}`).toEqual([]);
  // What stands on the field of the card, on every tick from the strike on, lies in an entry of the tell:
  // a lane's box behind the body in its whole lane, a shot in flight in the ground of its ray.
  const said = tells[0]!.told;
  for (const s of ride.seen) {
    for (const h of s.field) {
      if (h.phase !== 'live' || !isCapsule(h.shape) || !lay.laid.some((l) => l.id === h.id)) continue;
      const shape = h.shape;
      const inOne = said.some((b) => isCapsule(b.shape) && lies(shape, b.shape) && s.tick >= b.liveAt && s.tick < b.endAt);
      expect(inOne, `tick ${s.tick}: the hazard ${h.id} of the strike lies in an entry of its tell`).toBe(true);
    }
  }
  return { tells, lay };
}

/** What a reader of state.hazards and of the call holds from tick to tick: the hazards it has seen, and the call's last answer. */
interface Reader {
  /** Each hazard seen, by its id: the phase it was first seen in. */
  known: Map<number, Hazard['phase']>;
  /** The call's answer on the tick before. */
  before: ToldBlow[];
  /** The hurting hazards that first stood live with no tell of their own before, each said by an entry. */
  said: Hazard[];
  /** The hurting hazards that first stood in their tell. */
  marked: Hazard[];
}
const reader = (): Reader => ({ known: new Map(), before: [], said: [], marked: [] });

/**
 * One tick of that reader, after the step: the hurting hazards of the enemies' that first stand live now
 * and stood in no tell before, and that no entry of the tick before said (its maker, its liveAt, its endAt,
 * and, of a capsule, a shape that holds it as it stands after this tick's move: a lane is trimmed and a
 * shot has flown a step by then). Empty where nothing hurts unsaid. `now`: the call's answer of this tick.
 */
function unsaid(state: State, r: Reader, now: ToldBlow[]): string[] {
  const out: string[] = [];
  for (const h of state.hazards) {
    if (r.known.has(h.id)) continue;
    r.known.set(h.id, h.phase);
    // A hazard that never hurts (a reservation, a slowing patch, a solid to rise) is no blow.
    if (h.owner !== 'enemies' || h.effect !== undefined) continue;
    if (h.phase === 'tell') r.marked.push(structuredClone(h));
    if (h.phase !== 'live') continue;
    const shape = h.shape;
    const by = r.before.some((b) => b.ownerId === h.ownerId && b.liveAt === h.liveAt && b.endAt === h.endAt
      && (!isCapsule(shape) || !isCapsule(b.shape) || lies(shape, b.shape)));
    if (by) r.said.push(structuredClone(h));
    else out.push(`tick ${state.clock.tick}: ${h.attack} of the body ${h.ownerId} hurts from ${h.liveAt} to ${h.endAt} with no tell and no entry before`);
  }
  r.before = now;
  return out;
}

describe('toldBlows: the blow to come of a body in the tell of a card that lays no mark', () => {
  const probe = makeBed(undefined, VIEW_OF_ONE);
  const rows = probe.data.tables.rosters.flatMap((land) => land.bodies
    .filter((b) => b.fields['Stats']?.classes?.['health']?.class !== 'Elite')
    .map((b) => ({ land: land.code, name: b.name })));
  /** The first roster body whose regular form plays each card. */
  const bodyOf = new Map<string, Row>();
  for (const row of rows) {
    const e = probe.put(bodyId(probe.data, row.land, row.name), 'regular', { x: 0, y: 0 });
    for (const heading of cardsOf(probe, e)) if (!bodyOf.has(heading)) bodyOf.set(heading, { ...row, own: handOf(e) === undefined });
  }
  /** The cards whose strike is a missile in flight, by the data's form of the card (as mark-none.test.ts reads it). */
  const isShot = (heading: string): boolean => MISSILES.includes(attackCardForm('behaviours', heading));

  it('the cards of a regular that lay no mark are the seven the contract\'s text names, and a regular of the rosters plays each', () => {
    expect([...NO_MARK].sort()).toEqual([...NAMED].sort());
    for (const heading of NO_MARK) expect(bodyOf.has(heading), heading).toBe(true);
    expect(NO_MARK.filter(isShot).sort()).toEqual(['Acid Glob and Puddle, LA3 Venom Toad', 'Single Bolt, Skirmisher']);
  });

  it.each(NAMED)('%s: on every tick of its tell the answer names the hazard its strike then lays', (heading) => {
    const ride = play(heading, 'regular', bodyOf.get(heading)!, VIEW_OF_ONE);
    const { tells } = holds(ride, isShot(heading));
    // From the tell's first tick: the whole tell is answered, and the same on each tick of it.
    expect(tells.length).toBe(ride.tell);
    for (const s of tells) expect(s.told).toEqual(tells[0]!.told);
  });

  it.each(NAMED)('%s: a shot\'s entry begins at the mouth its shot leaves and is as wide as the shot; a blow\'s is the very shape', (heading) => {
    const ride = play(heading, 'regular', bodyOf.get(heading)!, VIEW_OF_ONE);
    const { tells, lay } = parts(ride);
    tells[0]!.told.forEach((got, i) => {
      const laid = lay.laid[i]!.shape;
      if (!isShot(heading)) return void expect(got.shape).toEqual(laid);
      if (!isCapsule(got.shape) || !isCapsule(laid)) throw new Error(`${heading}: a shot and its entry are capsules`);
      expect([got.shape.x0, got.shape.y0, got.shape.r]).toEqual([laid.x0, laid.y0, laid.r]);
      // The piece the release lays is the first step of the flight: shorter than the ground of the ray.
      expect(Math.hypot(got.shape.x1 - got.shape.x0, got.shape.y1 - got.shape.y0)).toBeGreaterThan(Math.hypot(laid.x1 - laid.x0, laid.y1 - laid.y0));
    });
  });

  it.each(NAMED)('%s, (a): a body that dies in its tell has no entry from that step, and no hazard of the card is laid', (heading) => {
    let died = -1;
    const ride = play(heading, 'regular', bodyOf.get(heading)!, VIEW_OF_ONE, (r, now) => {
      if (died >= 0 || now.state !== 'tell') return;
      expect(now.told.length, 'an entry on the tick before the death').toBeGreaterThan(0);
      enemies.kill(r.bed.state, r.bed.ctx, r.e.id, null);
      died = now.tick;
      // Asked on the very tick of the death, after it: nothing of the body.
      expect(ask(r.bed.state, r.bed.ctx).filter((b) => b.ownerId === r.e.id)).toEqual([]);
    });
    expect(died).toBeGreaterThan(0);
    const later = ride.seen.filter((s) => s.tick > died);
    expect(later.length).toBeGreaterThanOrEqual(ride.tell);
    for (const s of later) expect([s.told, s.laid], `tick ${s.tick}`).toEqual([[], []]);
  });

  it.each(NAMED)('%s, (b): a body frozen in its tell keeps its entry, and the entry says the tick the strike is laid after the thaw', (heading) => {
    let began = -1;
    let held = 0;
    const ride = play(heading, 'regular', bodyOf.get(heading)!, VIEW_OF_ONE, (r, now) => {
      if (began >= 0 || now.state !== 'tell') return;
      began = now.tick;
      // A Freeze as the weapons write it (Enemy.stunUntil), laid after the enemies' move of the tick: the
      // body is held for as many ticks as its tell is long.
      held = r.tell;
      r.e.stunUntil = now.tick + 1 + held;
      now.told = ask(r.bed.state, r.bed.ctx).filter((b) => b.ownerId === r.e.id);
    });
    const { tells, lay } = holds(ride, isShot(heading));
    // The strike came a held tick later for each held tick, and every tick of the hold was answered.
    expect(lay.tick).toBe(began + ride.tell + held);
    expect(tells.length).toBe(ride.tell + held);
    for (const s of tells) expect(s.told).toEqual(tells[0]!.told);
  });

  it.each(NAMED)('%s, (c): a hit in its tell changes no entry', (heading) => {
    let hit = -1;
    const ride = play(heading, 'regular', bodyOf.get(heading)!, VIEW_OF_ONE, (r, now) => {
      if (hit >= 0 || now.state !== 'tell') return;
      hit = now.tick;
      const out = enemies.damage(r.bed.state, r.bed.ctx, { enemyId: r.e.id, amount: r.e.hp * HALF, weapon: r.bed.state.meta.start.loadout.starter, crit: false });
      expect(out.killed).toBe(false);
    });
    expect(hit).toBeGreaterThan(0);
    const { tells, lay } = holds(ride, isShot(heading));
    expect([tells.length, lay.tick]).toEqual([ride.tell, hit + ride.tell]);
    for (const s of tells) expect(s.told).toEqual(tells[0]!.told);
  });

  it.each(NAMED)('%s, (c): a root in its tell changes no entry, and the strike lays its hazard on the tick said', (heading) => {
    let rooted = -1;
    const ride = play(heading, 'regular', bodyOf.get(heading)!, VIEW_OF_ONE, (r, now) => {
      if (rooted >= 0 || now.state !== 'tell') return;
      rooted = now.tick;
      // A root as the weapons write it (SharedStatus.rootUntil), that still holds when the tell ends.
      sharedStatus(r.e).rootUntil = now.tick + r.tell + r.tell;
    });
    expect(rooted).toBeGreaterThan(0);
    const { tells, lay } = holds(ride, isShot(heading));
    expect([tells.length, lay.tick]).toEqual([ride.tell, rooted + ride.tell]);
    for (const s of tells) expect(s.told).toEqual(tells[0]!.told);
  });

  it('a card that lays its mark in its tell has no entry: its hazard stands in state.hazards, and is read there', () => {
    // The elite of the Swarmer's body plays its own card with its mark (l.40; mark-none.test.ts).
    const heading = 'Raking Pair, elite Swarmer';
    const row = bodyOf.get('Hook, Swarmer')!;
    const ride = play(heading, 'elite', row, VIEW_OF_ONE);
    const tells = ride.seen.filter((s) => s.state === 'tell');
    expect(tells.length).toBeGreaterThan(0);
    for (const s of tells) expect(s.field.length, `tick ${s.tick}`).toBeGreaterThan(0);
    for (const s of ride.seen) expect(s.told, `tick ${s.tick}`).toEqual([]);
  });

  it('with no body in such a tell the answer is an empty list', () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    expect(ask(bed.state, bed.ctx)).toEqual([]);
    bed.step();
    expect(ask(bed.state, bed.ctx)).toEqual([]);
  });

  // The rule reads no view; the closer view moves where a body stands on the screen and nothing of a tell.
  // ONE test of the rule at each closer view the data names (the lead's rule of the closer view, (ii)).
  it('at each closer view: the Hook\'s, the Cut-in\'s and the Shield Shove\'s entries are the hazards their strikes lay', () => {
    const views = closerViews(probe.data);
    expect(views.length).toBeGreaterThan(0);
    for (const view of views) {
      for (const heading of NAMED.filter((h) => bodyOf.get(h)!.own)) {
        const ride = play(heading, 'regular', bodyOf.get(heading)!, view);
        expect(holds(ride, false).tells.length, `${heading} at ${view}`).toBe(ride.tell);
      }
    }
  });

  /**
   * The ride of the real loop, half a level, once without a reader and once with one that asks the call
   * after the enemies' move of every tick, as the boss asks it; ridden once for the two tests that read it.
   */
  interface Rides { without: string[]; withReader: string[]; entries: number; faults: string[]; r: Reader }
  let ridden: Rides | undefined;
  function rides(): Rides {
    if (ridden) return ridden;
    let entries = 0;
    let answer: ToldBlow[] = [];
    const asking = { ...enemies, move: (state: State, ctx: Bed['ctx']): void => {
      enemies.move(state, ctx);
      answer = structuredClone(enemies.toldBlows!(state, ctx)) as ToldBlow[];
      entries += answer.length;
    } };
    const plain = makeRide({ seed: RIDE_SEED, start: { fieldZoomStart: VIEW_OF_ONE } });
    const read = makeRide({ seed: RIDE_SEED, start: { fieldZoomStart: VIEW_OF_ONE }, modules: { enemies: asking } });
    const length = plain.sim.data.level(plain.state.meta.start.level).lengthS * HALF;
    const marks = (bed: ReturnType<typeof makeRide>, each?: (state: State) => void): string[] => {
      const out: string[] = [];
      // A checkpoint a second of the wave clock, and one at the end.
      bed.toWave(length, (state) => {
        if (state.clock.tick % bed.sim.data.stepHz === 0) out.push(`${state.clock.tick}:${hashState(state)}`);
        each?.(state);
      });
      out.push(`${bed.state.clock.tick}:${hashState(bed.state)}`);
      return out;
    };
    const without = marks(plain);
    // The ride with the reader is read as a way-out check reads it: the hazards of each tick, and the answer.
    const r = reader();
    const faults: string[] = [];
    const withReader = marks(read, (state) => void faults.push(...unsaid(state, r, answer)));
    ridden = { without, withReader, entries, faults, r };
    return ridden;
  }

  it('the call changes no state: the same ride of the real loop with and without a reader asking it every step', () => {
    const { without, withReader, entries } = rides();
    expect(without.length).toBeGreaterThan(1);
    expect(withReader).toEqual(without);
    // The reader was answered on that ride: the clause is no empty one.
    expect(entries).toBeGreaterThan(0);
  }, LEVEL_RIDE_LIMIT_MS);

  it('on that ride of the real loop nothing of the enemies\' hurts unsaid: each hazard that first stands live stood in its tell, or an entry said it the tick before', () => {
    const { faults, r } = rides();
    expect(faults).toEqual([]);
    // Both kinds of warning were read on it: blows said by an entry alone, and blows that stood in their tell.
    expect(r.said.length).toBeGreaterThan(0);
    expect(r.marked.length).toBeGreaterThan(0);
  }, LEVEL_RIDE_LIMIT_MS);
});

describe('toldBlows and the elites: nothing of an elite hurts unsaid, and an elite has an entry only for a shape its tell did not lay', () => {
  const probe = makeBed(undefined, VIEW_OF_ONE);
  /** Every body and form the director's elite slots name on any level, each with the first level that names it. */
  const slots = new Map<string, { body: DataId; form: EnemyForm; level: LevelId }>();
  for (const land of levels) {
    for (const row of land.levels) {
      const level = levelId({ land: land.number, level: row.level });
      for (const slot of eliteSlots(probe.data, probe.data.level(level))) {
        const key = `${slot.body} (${slot.form})`;
        if (!slots.has(key)) slots.set(key, { body: slot.body, form: slot.form, level });
      }
    }
  }

  it('the slots name elites of every land', () => {
    expect(new Set([...slots.values()].map((s) => probe.data.level(s.level).landCode)).size).toBe(levels.length);
  });

  it.each([...slots.keys()])('%s', (key) => {
    const slot = slots.get(key)!;
    const bed = makeBed(undefined, VIEW_OF_ONE, slot.level);
    const rider = bed.state.rider.pos;
    const e = bed.put(slot.body, slot.form, { x: rider.x + bed.state.view.h * QUARTER, y: rider.y });
    const r = reader();
    const faults: string[] = [];
    let entries = 0;
    bed.step(bed.ctx.ticks(WATCH_S), () => {
      const now = ask(bed.state, bed.ctx);
      entries += now.filter((b) => b.ownerId === e.id).length;
      faults.push(...unsaid(bed.state, r, now));
    });
    expect(faults).toEqual([]);
    const own = (h: Hazard): boolean => h.ownerId === e.id;
    // The elite attacked in the watch: the clause is no empty one.
    expect(r.said.filter(own).length + r.marked.filter(own).length).toBeGreaterThan(0);
    // It has entries exactly where a hurting shape of its own first stood live with no tell of its own
    // (the contract: no entry of a card that lays its mark, "an entry would count it twice").
    expect(entries > 0).toBe(r.said.some(own));
    // Such an elite is of a body whose regular shoots: the hand that plays that regular plays the elite, and
    // the regular's card is a missile by the data's form of it. No other hand of an elite says a blow.
    if (entries > 0) {
      const regular = probe.put(slot.body, 'regular', { x: 0, y: 0 });
      expect(handOf(e)).toBe(handOf(regular));
      expect(MISSILES).toContain(attackCardForm('behaviours', cardsOf(probe, regular)[0]!));
    }
  });
});
