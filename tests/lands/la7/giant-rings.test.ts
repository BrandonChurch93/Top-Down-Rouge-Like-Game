// The land's two giants whose added card is a shockwave ring, ridden on the real loop: the Giant Redcap
// Cutthroat's Warcry Rally (card G1) and the Giant Blackthorn Knight's Bulwark Slam (card G4).
//
// THE PLAN (game-plan/ENEMIES-bosses.md):
//   Card G1, l.625 to l.633:
//     l.627, When: "any range; once per loop. Helpers: calls up to 6 of its own regular kind (cap 6)."
//     l.628, Tell: "Shockwave ring (FX6-9, way B, LR217) from the giant, 0 to 2.5 L, its band shown, filling
//       0.9 s; entry marks (dashed grey) at six points of the ring wall."
//     l.630, Strike: "0.5 s: the band grows to 2.5 L. Hit; the knight is not moved (LR69). Six regulars enter
//       at the marks."
//     l.632: "be outside 2.5 L".
//     l.108: "Helpers enter at least 2 L from the rider through the ring wall or on an entry mark".
//   Card G4, l.656 to l.664:
//     l.658, When: "the rider is within 4 L."
//     l.659, Tell: "Shockwave ring (FX6-9, way B, LR217) from the giant, 1 to 4 L, its band 0.6 L thick shown,
//       with a gap 90 degrees wide behind the giant (the shield faces the rider, so the safe side is its
//       back), filling 1.0 s. The ground inside 1 L and beyond 4 L is not struck. ... for a rider in front,
//       riding out past 4 L is the way out the check finds".
//     l.661, Strike: "0.8 s: it slams the edge into the ground; the band grows from 1 to 4 L. Heavy."
//     l.662, Recovery: "1.0 s: the shield is down in the ground; its back is open. Open from behind only:
//       hits from the half behind the giant take `open_bonus_giant`; hits from the front land on the planted
//       shield at normal damage."
//     l.663: "ride round behind it before the slam."
//   The kit's addendum 010, rule 6: "A When's range is measured from the giant's middle to the rider's middle".
//   The land's fights: the first level of the land whose list of fights holds a giant made of the Swarmer (the
//   Giant Redcap Cutthroat) and of the Heavy (the Giant Blackthorn Knight), asked of the data.
//
// THE HAND OF THE MEASURE is ./elite-ride.ts's (the lords' ride suite's: the wave's clock put one tick before
// the fight's second and the fights before it marked done, the levels given, his health filled, the giant's
// health filled so that his weapons do not fell it, the safety after a hit put out; each said there). With
// the safety out a band hurts him on every tick it lies on him: the hurts are counted and each is held to its
// place and time, and "once" is not held here (it is the safety's, the rider's module's).
// The bed's rider steers the knight till the fight's ring is locked; from then he is moved by his inputs
// alone. Between two cards he keeps HOME, the middle of the card's struck ground, from the giant, on his own
// side of it (turned along the ring's wall where the wall is in the way). From the tick a card is told to
// the tick its recovery is said he goes one of two ways:
//   - STAND: he stands where he is.
//   - OUT: he rides out past the card's far end and his own hurt circle.
//   - ROUND (the Slam alone): he keeps ROUND_L, one band's thickness past the struck ground's near end, in
//     place of HOME; from the tell he rides round the giant at that distance, the way that keeps clear of
//     the ring's wall, to the line behind it, and stays there to the recovery's end.
//   - BEHIND (the Slam alone): between cards he keeps HOME, as the knight who stands does, in front of the
//     giant where the Slam is told loop after loop; from the tell he rides in and round as ROUND does, to the
//     line behind it, and stays there to the recovery's end. Ridden to TIMES cards. He is not always round
//     in time (the first loop's tell is the longer one; the later ones are the card's): where his middle
//     kept in the gap through the strike he is held not hurt, and the open back is held at every card.
// A ride ends when the TIMES-th card's recovery is said (the Slam's: is over), or the fight is over. A ROUND
// ride is ridden to one card: so near the giant the Slam is seldom told again (MEASURED, the report,
// LAND-7 11: 2 more in 14,307 steps on one seed, none in 36,000 on the other).
//
// THE OPEN BACK (l.662) is read off the knight's own blows, the event enemyHit: a blow's amount, its weapon,
// and where the knight stood (the event names no place of a blow of his: its `from` is a foe's blow's
// alone). A weapon's PLAIN amounts are those of its blows in the fight while nothing is open and no guard
// cut them; a blow of the recovery is held against them. Critical blows are left out, and a blow of a
// weapon with no plain amount in the ride is not judged.
//   - From behind (ROUND): each blow is a plain amount and the giant's bonus.
//   - From the front (STAND): each blow is a plain amount, or a plain amount and the bonus, and nothing
//     else; and a weapon is found whose blows there were plain and in the same seed's ROUND took the bonus.
//     The front is not held to plain alone: a strike with no place on the ground (a curse, a tick of a
//     status) has no side by the boss's marked PICK (src/sim/boss/index.ts, onShield: "it does not land on
//     the shield and takes the bonus"), and the event does not say which blow is one. Counted in the report.
//
// No number of the game is typed here: each time and length is the kit's, read of the data by its name.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { kitOf } from '../../../src/sim/boss/kit';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { DataId, InputBody, LevelId, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { data } from '../../sim/integration/bed';
import { HURT, SAY, SEEDS, begin, hands, rideTo, steer } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { LAND_CODE, land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

/** The test's own choices, no number of the game: the cards a ride is ridden to; the turns tried along the wall. */
const TIMES = 3;
const TURNS = 12;
const TURN = Math.PI / TURNS;
/** The measure's own slack, no number of the game: a length's rounding. */
const EPS = 1e-9;

const KIT = kitOf(data, land.number);

interface Card {
  /** The behaviour the giant is the giant of, in the data's list of a level's fights. */
  kind: string;
  name: string;
  code: string;
  cls: string;
  tell: number;
  first: number;
  strike: number;
  /** The struck ground: from and to, from the giant's middle; the band's thickness. */
  innerL: number;
  outerL: number;
  bandL: number;
  /** Half the struck arc, about the line to the knight; null: all round. */
  half: number | null;
  /** The When's far end, middle to middle; null: any range. */
  withinL: number | null;
}
const W = KIT.giant.warcry;
const B = KIT.giant.bulwark;
const cardOf = (kind: string, c: typeof W | typeof B, innerL: number, outerL: number, half: number | null, withinL: number | null): Card => ({
  kind, name: c.name, code: c.code, cls: c.class, tell: ticksOf(c.tellS), first: ticksOf(c.tellS + KIT.firstLoopExtraTellS),
  strike: Math.max(1, ticksOf(c.strikeS ?? 0)), innerL, outerL, bandL: c.bandL, half, withinL,
});
const RALLY = cardOf('Swarmer', W, 0, W.radiusL, null, null);
const SLAM = cardOf('Heavy', B, B.innerL, B.outerL, Math.PI - B.gap / 2, B.withinL);

type Way = 'stand' | 'out' | 'round' | 'behind';
const WAYS = ['stand', 'out'] as const;
/** ROUND: where he keeps, how far ahead round the giant he steers, and the cards a ride of it is ridden to. */
const ROUND_L = B.innerL + B.bandL;
const LEAD = Math.PI / 6;
const ROUND_TIMES = 1;
const timesOf = (way: Way): number => (way === 'round' ? ROUND_TIMES : TIMES);
/** The Slam's recovery in ticks, and the bonus of a blow on its open back. */
const REC = ticksOf(B.recoveryS);
const BONUS = KIT.giant.openBonus;

interface Where {
  level: LevelId;
  fight: number;
  atS: number;
  giant: string;
}
/** The land's first level whose list of fights holds a giant made of a behaviour, and that fight's place in it. */
function whereOf(kind: string): Where {
  for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    const fights = data.level(level).fights;
    const fight = fights.findIndex((f) => (f.row as { giantOf?: readonly string[] }).giantOf?.[0] === kind);
    if (fight >= 0) return { level, fight, atS: fights[fight]!.atS, giant: fights[fight]!.card };
  }
  throw new Error(`no level of land ${land.number} holds a giant made of the ${kind}`);
}
/** The land's regular body of a behaviour, as the data's id. */
function regularOf(kind: string): DataId {
  const body = data.tables.rosters.find((l) => l.number === land.number)?.bodies.find((b) => b.fields['Behaviour']?.raw === kind);
  if (body === undefined) throw new Error(`land ${land.number} has no body of the ${kind}`);
  return bodyId(data, LAND_CODE, body.name);
}

interface Hurt {
  tick: number;
  cls: string;
  /** How far the step of the hurt moved him. */
  moved: number;
  /** His middle from the mark's middle, and off the mark's own line (0: all round). */
  d: number;
  off: number;
  /** The band as it stood after that step. */
  rIn: number;
  rOut: number;
}
interface Blow {
  tick: number;
  /** The weapon, and beside it the word of a status' tick where the event says one. */
  key: string;
  amount: number;
  /** A tick of a status, by the event's own word. */
  status: boolean;
  /** Where the knight stood, off the mark's line: from 0 (dead in front) to pi (dead behind). */
  off: number;
  /** The fight said open on that tick. */
  open: boolean;
}
interface Told {
  hz: number;
  told: number;
  tell: number;
  live: number;
  liveAt: number;
  endAt: number;
  /** The tick its recovery was said; -1: not in the ride. */
  rest: number;
  /** The mark as it was told: its kind, its middle, its two radii, its line and half its arc (a ring: none). */
  kind: string;
  at: Vec;
  rIn: number;
  rOut: number;
  dir: number | null;
  half: number | null;
  cls: string;
  code: string;
  giant: Vec;
  knight: Vec;
  /** The band in its strike, tick by tick as it stood after the step: [rInner, rOuter]. */
  band: [number, number][];
  /** The knight's middle from the mark's middle: the least and the most in the strike. */
  near: number;
  far: number;
  hurts: Hurt[];
  /** The entry marks: how many, how far the farthest lies off the ring's wall, and their three ticks. */
  marks: { n: number; off: number; from: number; liveAt: number; endAt: number } | null;
  /** The helpers alive before the strike's tick, and those that came in it: body, form, how far from the knight and off the nearest mark. */
  /** ROUND: the way round he took (1 or -1; 0: none), and the least angle his middle lay past the arc's edge in the strike. */
  side: number;
  deep: number;
  /** The Slam: his blows on the giant in its recovery that were not critical. */
  blows: Blow[];
  before: number;
  came: { body: string; form: string; away: number; mark: number }[];
  /** The helpers that came and left in the strike's one step (felled as they stepped in). */
  fell: number;
}
interface Ride {
  seed: number;
  level: LevelId;
  way: Way;
  steps: number;
  fought: number;
  told: Told[];
  /** The giant's tells in the fight, in their order, by the attack's name. */
  tells: string[];
  /** The most helpers alive on one tick. */
  most: number;
  /** A weapon's plain amounts: of its blows on the giant while nothing was open, not critical, cut by no guard. */
  plain: Record<string, number[]>;
  stray: number;
  ended: string;
}

const dist = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
/** An angle folded into minus pi to pi. */
const fold = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

/** A place `d` from the giant on the knight's side of it, turned along the ring's wall where the wall is in the way. */
function place(state: State, giant: Vec, d: number): Vec {
  const ring = state.boss?.ring;
  const k = state.rider.pos;
  const base = Math.atan2(k.y - giant.y, k.x - giant.x);
  if (ring === undefined || ring === null) return { x: giant.x + Math.cos(base) * d, y: giant.y + Math.sin(base) * d };
  for (let i = 0; i <= TURNS; i += 1) {
    for (const side of i === 0 ? [1] : [1, -1]) {
      const a = base + side * i * TURN;
      const p = { x: giant.x + Math.cos(a) * d, y: giant.y + Math.sin(a) * d };
      if (dist(p, ring) <= ring.r - HURT - HURT) return p;
    }
  }
  return { x: ring.x, y: ring.y };
}

/** ROUND: round the mark's middle at one distance, the way that keeps clear of the ring's wall, to the line behind the giant. */
function round(state: State, t: Told, r: number): InputBody[] {
  const k = state.rider.pos;
  const front = t.dir ?? 0;
  const a = Math.atan2(k.y - t.at.y, k.x - t.at.x);
  const at = (angle: number): Vec => ({ x: t.at.x + Math.cos(angle) * r, y: t.at.y + Math.sin(angle) * r });
  if (t.side === 0) {
    const mid = state.boss?.ring ?? t.at;
    t.side = dist(at(front + Math.PI / 2), mid) <= dist(at(front - Math.PI / 2), mid) ? 1 : -1;
  }
  return Math.abs(fold(front + Math.PI - a)) <= LEAD ? rideTo(state, at(front + Math.PI), HURT / 2) : rideTo(state, at(a + t.side * LEAD), 0);
}

function ride(card: Card, where: Where, seed: number, way: Way): Ride {
  const { sim, bed, cap } = begin({ level: where.level, atS: where.atS }, seed);
  const state = sim.state;
  const out: Ride = { seed, level: where.level, way, steps: 0, fought: -1, told: [], tells: [], most: 0, plain: {}, stray: 0, ended: 'cap' };
  const home = way === 'round' ? ROUND_L : (card.innerL + card.outerL) / 2;
  const back = way === 'round' || way === 'behind';
  const rec = card.half === null ? 0 : REC;
  const clear = card.outerL + HURT + HURT + HURT;
  const seen = new Set<number>();
  let id = -1;
  while (state.run.end === null && out.steps < cap) {
    hands(state, id);
    const body = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
    const now = out.told[out.told.length - 1];
    const open = now !== undefined && (now.rest < 0 || (back && state.clock.tick < now.rest + rec));
    let inputs: InputBody[] | null = null;
    if (body !== undefined && state.run.overlay === null) {
      if (!open) inputs = rideTo(state, place(state, body.pos, home), HURT / 2);
      else if (way === 'stand') inputs = steer(0, 0);
      else if (back) inputs = round(state, now, ROUND_L);
      else inputs = rideTo(state, place(state, now.at, clear), HURT / 2);
    }
    const was: Vec = { x: state.rider.pos.x, y: state.rider.pos.y };
    const openWas = state.boss?.open === true;
    const helpersWas = new Set(state.enemies.filter((e) => e.form === 'helper' && !e.gone).map((e) => e.id));
    const events: readonly SimEvent[] = sim.step(inputs ?? bed.inputs(state)).events;
    out.steps += 1;
    const tick = state.clock.tick;
    const fight = state.boss;
    if (id < 0 && fight !== null && fight.fight === where.fight && fight.stage === 'fight') {
      id = fight.enemyId;
      out.fought = tick;
    }
    if (id < 0) continue;
    const giant = state.enemies.find((e) => e.id === id && !e.gone);
    const helpers = state.enemies.filter((e) => e.form === 'helper' && !e.gone);
    out.most = Math.max(out.most, helpers.length);
    // The card told: its hazard is new on this tick.
    for (const h of state.hazards) {
      if (h.owner !== 'boss' || h.ownerId !== id || h.attack !== card.name || seen.has(h.id)) continue;
      seen.add(h.id);
      const s = h.shape;
      if (s.kind !== 'ring' && s.kind !== 'sector') throw new Error(`a ${s.kind} of the ${card.name} at tick ${tick}: no shape of the card this file knows`);
      const m = fight?.entryMarks;
      const ring = fight?.ring;
      out.told.push({
        hz: h.id, told: tick, tell: h.liveAt - tick, live: h.endAt - h.liveAt, liveAt: h.liveAt, endAt: h.endAt, rest: -1,
        kind: s.kind, at: { x: s.x, y: s.y }, rIn: s.rInner, rOut: s.rOuter, dir: s.kind === 'sector' ? s.dir : null, half: s.kind === 'sector' ? s.halfAngle : null,
        cls: h.class, code: h.card ?? '(no card)',
        giant: giant === undefined ? { x: Number.NaN, y: Number.NaN } : { x: giant.pos.x, y: giant.pos.y },
        knight: { x: state.rider.pos.x, y: state.rider.pos.y }, band: [], near: Number.POSITIVE_INFINITY, far: 0, hurts: [],
        marks: m === undefined || ring === undefined || ring === null ? null
          : { n: m.marks.length, off: Math.max(...m.marks.map((p) => Math.abs(dist(p, ring) - ring.r))), from: m.from, liveAt: m.liveAt, endAt: m.endAt },
        side: 0, deep: Number.POSITIVE_INFINITY, blows: [],
        before: -1, came: [], fell: 0,
      });
    }
    const t = out.told[out.told.length - 1];
    const hz = t === undefined ? undefined : state.hazards.find((h) => h.id === t.hz);
    if (t !== undefined && hz !== undefined) {
      // A hold of the giant's clocks slides a mark's ticks: read as they stand now.
      t.liveAt = hz.liveAt;
      t.endAt = hz.endAt;
    }
    if (t !== undefined && t.rest < 0 && tick >= t.liveAt && tick <= t.endAt) {
      const s = hz?.shape;
      if (s !== undefined && (s.kind === 'ring' || s.kind === 'sector') && tick < t.endAt) t.band.push([s.rInner, s.rOuter]);
      const d = dist(state.rider.pos, t.at);
      t.near = Math.min(t.near, d, dist(was, t.at));
      t.far = Math.max(t.far, d, dist(was, t.at));
      if (t.dir !== null && t.half !== null && tick < t.endAt) {
        for (const p of [was, state.rider.pos]) t.deep = Math.min(t.deep, Math.abs(fold(Math.atan2(p.y - t.at.y, p.x - t.at.x) - t.dir)) - t.half);
      }
      if (tick === t.liveAt) {
        t.before = helpersWas.size;
        const marks = fight?.entryMarks?.marks ?? [];
        // "At least 2 L from the rider": from where he was before the step or after it, the farther.
        t.came = helpers.filter((e) => !helpersWas.has(e.id)).map((e) => ({
          body: e.body, form: e.form, away: Math.max(dist(e.pos, state.rider.pos), dist(e.pos, was)),
          mark: marks.length > 0 ? Math.min(...marks.map((p) => dist(p, e.pos))) : Number.NaN,
        }));
        t.fell = state.departed.filter((d) => d.tick === tick && d.form === 'helper' && !helpersWas.has(d.enemyId)).length;
      }
    }
    let over = false;
    for (const e of events) {
      if (e.type === 'bossKilled' || e.type === 'bossEscaped') over = true;
      if (e.type === 'attackBeat' && e.id === id && e.beat === 'tell') out.tells.push(e.attack);
      if (e.type === 'attackBeat' && e.id === id && e.attack === card.name && e.beat === 'recovery' && t !== undefined && t.rest < 0) t.rest = tick;
      if (e.type === 'enemyHit' && e.id === id && !e.crit && e.source !== 'enemy') {
        const key = `${e.weapon ?? '(no weapon)'}${e.kind === undefined ? '' : ` ${e.kind}`}`;
        const isOpen = fight?.open === true;
        // Plain: nothing open before the step nor after it, so that a blow of an opening's last step is left out.
        if (!isOpen && !openWas && e.guarded !== true) {
          const list = (out.plain[key] ??= []);
          if (!list.includes(e.amount)) list.push(e.amount);
        }
        if (t !== undefined && t.dir !== null && t.rest >= 0 && tick > t.rest && tick < t.rest + rec) {
          t.blows.push({ tick, key, amount: e.amount, status: e.kind === 'status', off: Math.abs(fold(Math.atan2(was.y - t.at.y, was.x - t.at.x) - t.dir)), open: isOpen });
        }
      }
      if (e.type === 'riderHit' && e.from === id && e.attack === card.name) {
        if (t === undefined || tick < t.liveAt || tick > t.endAt) {
          out.stray += 1;
          continue;
        }
        const s = hz?.shape;
        const band = s !== undefined && (s.kind === 'ring' || s.kind === 'sector') ? s : { rInner: Number.NaN, rOuter: Number.NaN };
        // He stands or rides out along a line from the mark's middle: the place before the step is read.
        t.hurts.push({
          tick, cls: e.class, moved: dist(state.rider.pos, was), d: dist(was, t.at),
          off: t.dir === null ? 0 : Math.abs(fold(Math.atan2(was.y - t.at.y, was.x - t.at.x) - t.dir)), rIn: band.rInner, rOut: band.rOuter,
        });
      }
    }
    if (out.told.length >= timesOf(way) && t !== undefined && t.rest >= 0 && tick >= t.rest + rec) {
      out.ended = 'cards';
      break;
    }
    if (over || giant === undefined) {
      out.ended = 'fight over';
      break;
    }
  }
  if (state.run.end !== null) out.ended = `run ${JSON.stringify(state.run.end)}`;
  if (SAY) console.log(JSON.stringify({ card: card.name, ...out }));
  return out;
}

const RIDES = new Map<string, Ride>();
function ridden(card: Card, where: Where, seed: number, way: Way): Ride {
  const k = `${card.code} ${seed} ${way}`;
  const had = RIDES.get(k);
  if (had !== undefined) return had;
  const made = ride(card, where, seed, way);
  RIDES.set(k, made);
  return made;
}

/** How far a band's far edge grows in one tick of its strike. */
const growOf = (card: Card): number => (card.outerL - card.innerL) / card.strike;

/** True where an amount is one of a list's, each times a factor, by the measure's own share of rounding. */
const among = (amount: number, list: readonly number[], times: number): boolean => list.some((a) => Math.abs(amount - a * times) <= EPS * Math.max(1, Math.abs(amount)));

const REGULAR = regularOf(RALLY.kind);
const CAP = KIT.giant.helperCap;
const CLEARANCE = KIT.helperClearanceL;

describe.each([RALLY, SLAM].map((card) => ({ card, where: whereOf(card.kind) })).map((c) => ({ ...c, title: `the ${c.card.name} (card ${c.card.code}) of the ${c.where.giant}, ${c.where.level}, the fight at ${c.where.atS} s` })))('$title', ({ card, where }) => {
  const of = (seed: number, way: Way): Ride => ridden(card, where, seed, way);
  beforeAll(() => {
    if (SAY) console.log(JSON.stringify({ consts: { card, where, grow: growOf(card), CAP, CLEARANCE, REGULAR, HURT, ROUND_L, REC, BONUS } }));
  });

  const ways: readonly Way[] = card.half === null ? WAYS : [...WAYS, 'round', 'behind'];
  describe.each(ways.map((way) => ({ way, name: way.toUpperCase(), times: timesOf(way) })))('$name', ({ way, times }) => {
    it.each(SEEDS)(`$name: the fight is come to, and the card is told ${times} times, each to its recovery`, ({ seed }) => {
      const r = of(seed, way);
      expect(r.fought, 'the tick the ring was locked').toBeGreaterThan(0);
      expect(r.ended).toBe('cards');
      expect(r.told).toHaveLength(times);
      for (const t of r.told) expect(t.rest, 'the tick its recovery was said').toBeGreaterThan(0);
    });

    it.each(SEEDS)('$name: the mark is told from the giant\'s middle over the card\'s struck ground, of its code and class, and where it has a gap its line is at the knight', ({ seed }) => {
      for (const t of of(seed, way).told) {
        const at = `the card told at tick ${t.told}`;
        expect(dist(t.at, t.giant), at).toBeLessThanOrEqual(EPS);
        expect(t.rIn, at).toBeCloseTo(card.innerL, 9);
        expect(t.rOut, at).toBeCloseTo(card.outerL, 9);
        expect(t.code, at).toBe(card.code);
        expect(t.cls, at).toBe(card.cls);
        if (card.half === null) {
          expect(t.kind, at).toBe('ring');
          continue;
        }
        // The gap lies behind the giant, "the shield faces the rider": the struck arc's line is at him.
        expect(t.kind, at).toBe('sector');
        expect(t.half ?? Number.NaN, at).toBeCloseTo(card.half, 9);
        const aim = Math.atan2(t.knight.y - t.giant.y, t.knight.x - t.giant.x);
        expect(Math.abs(fold(aim - (t.dir ?? Number.NaN))), at).toBeLessThanOrEqual(EPS);
      }
    });

    it.each(SEEDS)('$name: the tell is the card\'s, or the first loop\'s longer one; the strike is the card\'s; the recovery is said as the strike ends', ({ seed }) => {
      let plain = false;
      for (const t of of(seed, way).told) {
        const at = `the card told at tick ${t.told}`;
        expect([card.tell, card.first], at).toContain(t.tell);
        if (plain) expect(t.tell, at).toBe(card.tell);
        if (t.tell === card.tell) plain = true;
        expect(t.live, at).toBe(card.strike);
        expect(t.rest, at).toBe(t.endAt);
      }
    });

    it.each(SEEDS)('$name: in the strike a band of the card\'s thickness grows from the near end of the struck ground to its far end, and no farther', ({ seed }) => {
      for (const t of of(seed, way).told) {
        const at = `the card told at tick ${t.told}`;
        expect(t.band, at).toHaveLength(card.strike);
        let last = card.innerL;
        for (const [rIn, rOut] of t.band) {
          expect(rOut - rIn, at).toBeLessThanOrEqual(card.bandL + EPS);
          expect(rIn, at).toBeGreaterThanOrEqual(card.innerL - EPS);
          expect(rOut, at).toBeGreaterThanOrEqual(last - EPS);
          expect(rOut, at).toBeLessThanOrEqual(card.outerL + EPS);
          last = rOut;
        }
        expect(last, at).toBeCloseTo(card.outerL, 9);
      }
    });

    it.each(SEEDS)('$name: a hurt by the card is of its class, in its strike, and where the band reaches his hurt circle', ({ seed }) => {
      const r = of(seed, way);
      expect(r.stray, 'hurts by the card outside every strike').toBe(0);
      const grow = growOf(card);
      for (const t of r.told) {
        for (const h of t.hurts) {
          const at = `the hurt at tick ${h.tick} of the card told at tick ${t.told}`;
          expect(h.cls, at).toBe(card.cls);
          expect(h.tick, at).toBeGreaterThanOrEqual(t.liveAt);
          expect(h.tick, at).toBeLessThanOrEqual(t.endAt);
          // The band is read after the step: one tick of its growth is the measure's slack.
          expect(h.d, at).toBeGreaterThanOrEqual(h.rIn - HURT - grow - EPS);
          expect(h.d, at).toBeLessThanOrEqual(h.rOut + HURT + grow + EPS);
          if (t.half !== null) expect(h.off, at).toBeLessThanOrEqual(t.half + Math.asin(Math.min(1, HURT / h.d)) + EPS);
        }
      }
    });
  });

  it.each(SEEDS)('$name, STAND: the knight who stands in the struck ground is hurt by each card', ({ seed }) => {
    for (const t of of(seed, 'stand').told) {
      const at = `the card told at tick ${t.told}`;
      expect(t.near, at).toBeGreaterThanOrEqual(card.innerL);
      expect(t.far, at).toBeLessThanOrEqual(card.outerL);
      expect(t.hurts.length, at).toBeGreaterThan(0);
    }
  });

  it.each(SEEDS)('$name, OUT: the knight who rides out past the far end is not hurt', ({ seed }) => {
    for (const t of of(seed, 'out').told) {
      const at = `the card told at tick ${t.told}`;
      expect(t.near - HURT, at).toBeGreaterThan(card.outerL);
      expect(t.hurts, at).toHaveLength(0);
    }
  });

  if (card.withinL !== null) {
    const within = card.withinL;
    it.each(SEEDS)('$name, l.658: each card is told with the knight within the When\'s range, middle to middle; no helper comes', ({ seed }) => {
      for (const way of ways) {
        const r = of(seed, way);
        for (const t of r.told) expect(dist(t.knight, t.giant), `${way}, the card told at tick ${t.told}`).toBeLessThanOrEqual(within);
        expect(r.most, way).toBe(0);
      }
    });

    it.each(SEEDS)('$name, ROUND, l.659 and l.663: the knight who rides round behind it, his middle in the gap through the strike, is not hurt', ({ seed }) => {
      for (const t of of(seed, 'round').told) {
        const at = `the card told at tick ${t.told}`;
        expect(t.side, at).not.toBe(0);
        expect(t.deep, at).toBeGreaterThan(0);
        expect(t.near, at).toBeGreaterThanOrEqual(card.innerL);
        expect(t.far, at).toBeLessThanOrEqual(card.outerL);
        expect(t.hurts, at).toHaveLength(0);
      }
    });

    it.each(SEEDS)('$name, ROUND, l.662 "its back is open": a blow of the recovery from the half behind takes the giant\'s bonus over a plain amount of its weapon', ({ seed }) => {
      const r = of(seed, 'round');
      let judged = 0;
      for (const t of r.told) {
        for (const b of t.blows) {
          const at = `the blow of ${b.key} at tick ${b.tick}, ${b.amount}`;
          expect(b.open, at).toBe(true);
          expect(b.off, at).toBeGreaterThan(Math.PI / 2);
          const plain = r.plain[b.key];
          if (plain === undefined) continue;
          judged += 1;
          expect(among(b.amount, plain, 1 + BONUS), `${at}, against ${JSON.stringify(plain)}`).toBe(true);
        }
      }
      expect(judged, 'blows judged').toBeGreaterThan(0);
    });

    it.each(SEEDS)('$name, BEHIND, l.659 and l.663: at each card of the knight who comes round from the front, where his middle kept in the gap through the strike he is not hurt; the first card, of the longer tell, is such a one', ({ seed }) => {
      const r = of(seed, 'behind');
      for (const [i, t] of r.told.entries()) {
        const at = `the card told at tick ${t.told}`;
        expect(t.side, at).not.toBe(0);
        if (i === 0) {
          expect(t.tell, at).toBe(card.first);
          expect(t.deep, at).toBeGreaterThan(0);
        }
        if (t.deep > 0) expect(t.hurts, at).toHaveLength(0);
      }
    });

    it.each(SEEDS)('$name, BEHIND, l.662 "its back is open": at each card, a blow of the recovery from the half behind takes the giant\'s bonus over a plain amount of its weapon', ({ seed }) => {
      const r = of(seed, 'behind');
      expect(r.told).toHaveLength(TIMES);
      for (const t of r.told) {
        let judged = 0;
        for (const b of t.blows) {
          if (b.off <= Math.PI / 2) continue;
          const at = `the card told at tick ${t.told}, the blow of ${b.key} at tick ${b.tick}, ${b.amount}`;
          expect(b.open, at).toBe(true);
          const plain = r.plain[b.key];
          if (plain === undefined) continue;
          judged += 1;
          expect(among(b.amount, plain, 1 + BONUS), `${at}, against ${JSON.stringify(plain)}`).toBe(true);
        }
        expect(judged, `the card told at tick ${t.told}: blows judged`).toBeGreaterThan(0);
      }
    });

    it.each(SEEDS)('$name, STAND, l.662 "hits from the front land on the planted shield at normal damage": a weapon whose blows of the recovery are plain from the front takes the bonus from behind', ({ seed }) => {
      const r = of(seed, 'stand');
      /** Per weapon, its blows of the recovery that are a plain amount and no plain amount with the bonus. */
      const plainOnly = new Map<string, number>();
      for (const t of r.told) {
        for (const b of t.blows) {
          const at = `the blow of ${b.key} at tick ${b.tick}, ${b.amount}`;
          expect(b.open, at).toBe(true);
          expect(b.off, at).toBeLessThan(Math.PI / 2);
          const plain = r.plain[b.key];
          if (plain === undefined) continue;
          const isPlain = among(b.amount, plain, 1);
          const isMore = among(b.amount, plain, 1 + BONUS);
          expect(isPlain || isMore, `${at}, against ${JSON.stringify(plain)}`).toBe(true);
          if (isPlain && !isMore && !b.status) plainOnly.set(b.key, (plainOnly.get(b.key) ?? 0) + 1);
        }
      }
      expect(plainOnly.size, 'weapons with a plain blow from the front').toBeGreaterThan(0);
      // The same weapons from behind, the same seed: not one of their blows is plain alone.
      const back = of(seed, 'round');
      let both = 0;
      for (const key of plainOnly.keys()) {
        const blows = back.told.flatMap((t) => t.blows).filter((b) => b.key === key);
        const plain = back.plain[key];
        if (blows.length === 0 || plain === undefined) continue;
        both += 1;
        for (const b of blows) expect(among(b.amount, plain, 1 + BONUS), `${key} from behind at tick ${b.tick}, ${b.amount}`).toBe(true);
      }
      expect(both, 'weapons that struck from the front and from behind').toBeGreaterThan(0);
    });
    return;
  }

  it.each(SEEDS)('$name, l.630 "the knight is not moved (LR69)": no hurt of the card moves the knight who stands', ({ seed }) => {
    for (const t of of(seed, 'stand').told) for (const h of t.hurts) expect(h.moved, `the hurt at tick ${h.tick}`).toBeLessThanOrEqual(EPS);
  });

  it.each(SEEDS)('$name, l.627 "once per loop": no two of the card are told with no other tell of his between', ({ seed }) => {
    for (const way of WAYS) {
      const tells = of(seed, way).tells;
      for (let i = 1; i < tells.length; i += 1) expect(tells[i] === card.name && tells[i - 1] === card.name, `${way}, tell ${i + 1}`).toBe(false);
    }
  });

  it.each(SEEDS)('$name, l.628: as many entry marks as the cap, on the ring\'s wall, from the tell to the strike\'s end', ({ seed }) => {
    for (const way of WAYS) {
      for (const t of of(seed, way).told) {
        const at = `${way}, the card told at tick ${t.told}`;
        expect(t.marks, at).not.toBeNull();
        const m = t.marks!;
        expect(m.n, at).toBe(CAP);
        expect(m.off, at).toBeLessThanOrEqual(EPS);
        expect(m.from, at).toBe(t.told);
        expect(m.liveAt - m.from, at).toBe(t.tell);
        expect(m.endAt - m.liveAt, at).toBe(t.live);
      }
    }
  });

  it.each(SEEDS)('$name, l.627, l.630 and l.108: as the strike begins the land\'s own regulars come as helpers and fill the cap, each at least the clearance from the knight', ({ seed }) => {
    for (const way of WAYS) {
      const r = of(seed, way);
      expect(r.most, way).toBeLessThanOrEqual(CAP);
      for (const t of r.told) {
        const at = `${way}, the card told at tick ${t.told}`;
        expect(t.came.length, at).toBeGreaterThan(0);
        // "Six regulars enter": with those alive before, the cap is full; one felled in the step it came in is counted.
        expect(t.before + t.came.length + t.fell, at).toBe(CAP);
        for (const c of t.came) {
          expect(c.body, at).toBe(REGULAR);
          expect(c.form, at).toBe('helper');
          expect(c.away, at).toBeGreaterThanOrEqual(CLEARANCE);
        }
      }
    }
  });
});
