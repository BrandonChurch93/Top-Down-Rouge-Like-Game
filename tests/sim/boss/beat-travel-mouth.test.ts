// A SHOT THAT A SIGNATURE'S GROUND SENDS ALONG A LANE SAYS WHERE IT LEFT AND HOW FAR IT HAS FLOWN (row 2 of
// the roles' seat, handed over Dec 6, 2026, 1:19 AM MT; the contract's T49, src/sim/contract/types.ts,
// Hazard.mouth: "a travelling shot's mouth, the place it left its maker, in L. Its maker writes it ONCE, on
// the tick of the release, and never moves it"; Hazard.flown: "the length of the way behind a travelling
// shot, in L, from its mouth along the path it flew ...: nought at the release, and its maker adds each
// tick's step on the tick it lays the shot again. Never under nought (shotStrays of state.ts)").
// The maker is the beats' ground (src/sim/boss/beat.ts, `layGround` and `pre`): a Ground a signature answers
// may send its last marks along a lane each (Ground.travels), and one sent `as: 'shot'` is told as its whole
// lane and, from the tick its tell ends to the tick its life ends, laid again every tick as the piece of its
// lane it flew through on that tick (role.ts, flownPart): game-plan/ENEMIES-bosses.md l.155, l.156. It is the
// third maker of a travelling shot in the seat, beside the Runner's knives and the Marksman's bolts
// (tests/sim/boss/runner-flick-mouth.test.ts, marksman-shot-mouth.test.ts); the handover named those two,
// the file shows this one. The contract's builder's word of Dec 6, 2026, 1:41 AM MT says who owes the two
// words: "only a hazard laid each tick, live and once, as the capsule piece of its line with no ground mark".
// Its one caller today is the Marksman's signature of land 5 (src/sim/boss/marksman-la5.ts, the two shards of
// the Wall Shatter Ricochet, LA5-frostpeak-pass.md l.54, l.55): STATED, by a search of src/sim/boss for
// `travels`.
//
// THE RELEASE: the ground's own `liveAt`, the first tick the shot is laid as a piece of its lane.
// FLOWN ON A TICK: the way from the mouth to the NEAR end of that tick's piece, where the shot stood as the
// tick began: nought on the release tick, the lane's length less the last step on its last tick. The same
// reading as the knives' and the bolts' (their headers' PICK; the contract's builder's word of 1:41 AM MT:
// it stands). To undo: the far end, one step more on every tick (the marked line of `flownAt` here, and the
// maker's one line).
// PICK (the contract's builder's word above speaks of a shot; a mark sent along a lane as a roll, the leading
// edge of a thing that rolls, role.ts leadingBand, is none, as the kegs are none by his word): a mark that
// travels as a roll, or with no word of how, says neither. To undo: clause 3's first half.
//
// A GROUND LAID LIVE AT ONCE (clause 5; the seat's open row of Dec 6, 2026, 2:13 AM MT, row 2's pick 5): a
// ground with no tell of its own (`told`: laid on a place told) or with a tell of no length has its first
// tick of life on the tick it is laid. A mark of it that travels is laid on THAT tick as the first piece of
// its lane, live: a shot says its mouth and nought there, and a mark that rolls is its leading band at the
// first step, not the whole lane; on the tick after, each is one step along. Before the cure the whole lane
// stood for that tick and the first step was never laid as a piece.
//
// One clause, one test:
//   1. a ground of the test's own with a mark that stays and two that fly as shots: neither word on any mark
//      through the tell; on the release tick each shot's mouth is its lane's first point, a point of the
//      hazard's own, and its flown is nought; on every later tick of its life the mouth is the very same and
//      the flown is the way to the near end of the tick's piece, never less than the tick before; spent at
//      its life's end it keeps both; the mark that stays says neither on any tick;
//   2. a shot spent in flight (a hit spends it, l.156) keeps its mouth, and its flown stays where it was;
//   3. a mark that travels as a roll, and one with no word of how, say neither on any tick; a shot whose lane
//      has no length says its mouth and nought;
//   4. the Marksman as it is built, in every land and form: shots of a signature's ground flew, the same held
//      of each on every tick, and no hazard of the fight strays (shotStrays) on any tick;
//   5. a ground laid live at once, by a tell of no length in a later loop and as `told` ground: on the tick
//      it is laid a shot is live, says its mouth and nought, and is the first piece of its lane; a mark that
//      rolls is live and its leading band at the first step; every later tick as clause 1 holds it.
// No number of the game is typed here: the ground's seconds and lengths are the test's own stand-ins.
import { describe, expect, it, vi } from 'vitest';
import { TAU, hypot } from '../../../src/core/math';
import { levels } from '../../../src/data/index';
import { shotStrays, wholeOf } from '../../../src/sim/contract/index';
import type { AnyShape, Hazard, Vec } from '../../../src/sim/contract/index';
import type { Ground, Travel } from '../../../src/sim/boss/beat';
import type { RoleName } from '../../../src/sim/boss/role';
import { flownPart, leadingBand, spend } from '../../../src/sim/boss/role';
import { rolesOn } from '../../../src/sim/boss/roles';
import { marksman, marksmanOwn } from '../../../src/sim/boss/marksman';
import type { MarksmanKit, MarksmanSeams } from '../../../src/sim/boss/marksman';
import { at, fightOf, loopOf, rideTo, roleFixture, sameCapsule, tick, toldOfLane, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT). These tests ride the role's fixture, not the real loop, for a
 * few loops in every land and form, and read no carried file. No number of the game.
 */
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The test's own seconds and lengths of its ground: stand-ins, no number of the game. */
const T = { tell: 1 / 2, life: 1 / 4, wide: 1 };
/** The name of the test's own ground: no card's. */
const NAME = 'a shard of the test';
/** How many loops of a fight a ride plays, and how often the rider rounds the ring in a level's length: the test's own, no number of the game. */
const LOOPS = 3;
const ROUNDS = 61;
/** How near two lengths are to be the same, in decimal places: a bound of the arithmetic, no number of the game. */
const PLACES = 9;

type F = RoleFixture<MarksmanKit>;
const own = (f: F) => marksmanOwn(f.fight);
/** The Marksman with a signature of the test's own. */
const fixture = (seams: MarksmanSeams): F =>
  roleFixture((frame) => marksman(frame, [{ land: fightOf('Marksman', false).land, role: 'Marksman', name: 'a test', key: 'test', seams }]), 'Marksman', false);
/** The Marksman as it is built, with every land's signature, in its fight of a land and form. */
const built = (strong: boolean, land: number): F => roleFixture((frame) => rolesOn(frame).Marksman!, 'Marksman', strong, land) as unknown as F;
/** The lands whose levels hold a fight of a role in a form. */
const landsOf = (role: RoleName, strong: boolean): number[] =>
  levels.filter((l) => l.levels.some((lv) => lv.fights.some((x) => x.role === role && (x.strongerForm === true) === strong))).map((l) => l.number);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const hazardOf = (f: F, id: number): Hazard | undefined => f.state.hazards.find((h) => h.id === id);

/** The rider keeps the role's own keep from the Marksman, on its side of the ring's middle (tests/sim/boss/marksman.test.ts, `park`). */
function park(f: F): void {
  const b = f.body.pos;
  const m = middle(f);
  const far = hypot(m.x - b.x, m.y - b.y);
  const keep = f.data.number('marksman.keep_L');
  rideTo(f, far > 0 ? { x: b.x + ((m.x - b.x) * keep) / far, y: b.y + ((m.y - b.y) * keep) / far } : { x: b.x + keep, y: b.y });
}

/** A mark of a ground as the watch keeps it: its hazard, whether it flies as a shot, its lane's first point and length and its clock, and what it said last. */
interface Mark { id: number; shot: boolean; first: Vec; length: number; liveAt: number; endAt: number; released: boolean; mouth: Vec | undefined; flown: number; last: number; spentAt: number }

/** The way behind a shot on the tick `t` of a life of `span` ticks (the release is tick nought): the header's reading. */
const flownAt = (length: number, t: number, span: number): number => (length * t) / span; // the far end: t + 1

/** One tick's reading: the ground's marks laid since the last are taken up, and what each mark taken up says is held against the header's words. */
function read(f: F, marks: Map<number, Mark>, done: Mark[]): void {
  const tickNow = f.state.clock.tick;
  // No hazard of the fight strays, on any tick.
  expect(f.state.hazards.filter(shotStrays).map((h) => h.id), 'the hazards that stray').toEqual([]);
  for (const g of own(f).ground) {
    if (marks.has(g.id) || done.some((m) => m.id === g.id)) continue;
    const t = g.travel;
    marks.set(g.id, {
      id: g.id, shot: t?.shot === true, first: { x: t?.x0 ?? 0, y: t?.y0 ?? 0 }, length: t?.length ?? 0, liveAt: g.liveAt, endAt: g.endAt,
      released: false, mouth: undefined, flown: 0, last: -1, spentAt: -1,
    });
  }
  for (const m of marks.values()) {
    const h = hazardOf(f, m.id);
    if (h === undefined) continue;
    const span = m.endAt - m.liveAt;
    if (!m.shot) {
      // Ground that stays, and a mark that rolls: no shot, and it says neither on any tick.
      expect(h.mouth, 'no mouth on a mark that is no shot').toBeUndefined();
      expect(h.flown, 'no flown on a mark that is no shot').toBeUndefined();
      if (h.phase === 'spent') m.spentAt = tickNow;
    } else if (tickNow >= m.liveAt && tickNow < m.endAt && h.phase !== 'spent') {
      const t = tickNow - m.liveAt;
      expect(h.phase).toBe('live');
      // The release, and every tick it is laid again: the mouth is the lane's first point, written once.
      expect(h.mouth, `a shot's mouth, tick ${t} of its life`).toEqual(m.first);
      if (!m.released) {
        expect(t).toBe(0);
        expect(h.flown).toBe(0);
        // A point of its own: no other shot's, and plain data (a checkpoint carries it).
        for (const other of marks.values()) if (other !== m && other.mouth !== undefined) expect(other.mouth).not.toBe(h.mouth);
        expect(JSON.parse(JSON.stringify(h.mouth))).toStrictEqual(h.mouth);
        m.mouth = h.mouth;
      }
      expect(h.mouth).toBe(m.mouth);
      expect(h.flown, `a shot's flown, tick ${t} of ${span}`).toBeCloseTo(flownAt(m.length, t, span), PLACES);
      expect(h.flown!).toBeGreaterThanOrEqual(m.flown);
      expect(h.flown!).toBeLessThanOrEqual(m.length);
      m.released = true;
      m.flown = h.flown!;
      m.last = t;
    } else if (m.released) {
      // Spent, by a hit or by its life's end: it keeps both, as it last said them.
      expect(h.phase).toBe('spent');
      expect(h.mouth).toBe(m.mouth);
      expect(h.mouth).toEqual(m.first);
      expect(h.flown).toBe(m.flown);
      m.spentAt = tickNow;
    } else {
      // Not yet released (its tell), or spent before it flew: it says neither.
      expect(h.mouth, 'no mouth before the release').toBeUndefined();
      expect(h.flown, 'no flown before the release').toBeUndefined();
      if (h.phase === 'spent') m.spentAt = tickNow;
    }
    // A spent mark is laid no more: read once as spent, it leaves the watch.
    if (m.spentAt >= 0) {
      marks.delete(m.id);
      done.push(m);
    }
  }
}

/** The shots that flew their whole life: released, and read on its last tick. */
const whole = (marks: Mark[]): Mark[] => marks.filter((m) => m.shot && m.released && m.last === m.endAt - m.liveAt - 1);

/** Two lanes across the ring's middle, each its own way, and a place that stays: the test's own. */
function lanesOf(f: F): { ends: { from: Vec; to: Vec }[]; still: Vec } {
  return { ends: [0, 1].map((k) => ({ from: at(middle(f), 2 + k, 1), to: at(middle(f), 2 + k + TAU / 2, 2) })), still: at(middle(f), 4, 2) };
}
const capsuleOf = (e: { from: Vec; to: Vec }) => toldOfLane({ kind: 'capsule', x0: e.from.x, y0: e.from.y, x1: e.to.x, y1: e.to.y, r: T.wide / 2 });
const circleAt = (p: Vec): AnyShape => ({ kind: 'circle', x: p.x, y: p.y, r: T.wide / 2 });

/**
 * A fight whose signature answers the role's `flown` once with the ground `make` gives (the Marksman asks it
 * on the tick a line's strike is over): played, the rider parked, to the tick the ground is laid, then on,
 * each tick read, to `beyond` ticks after its life's end. Gives every mark of the ground in its order.
 * `late`: the signature answers only once it holds; `watch`: called after every reading, the first too (the
 * tick the ground was laid on).
 */
function play(make: (f: F) => Ground, meddle?: (f: F, marks: Map<number, Mark>) => void, late?: (f: F) => boolean, watch?: (f: F) => void): { f: F; marks: Mark[] } {
  const seams: MarksmanSeams = {};
  const f = fixture(seams);
  let askedOn = -1;
  seams.flown = () => {
    if (askedOn >= 0 || (late !== undefined && !late(f))) return null;
    askedOn = f.state.clock.tick;
    return make(f);
  };
  until(f, () => {
    park(f);
    return askedOn >= 0;
  }, 'the end of a line that struck');
  const laid = f.state.hazards.filter((h) => h.attack === NAME);
  expect(laid.length, 'the ground was laid').toBeGreaterThan(0);
  const marks = new Map<number, Mark>();
  const done: Mark[] = [];
  read(f, marks, done);
  watch?.(f);
  expect(marks.size).toBe(laid.length);
  const endAt = laid[0]!.endAt;
  // Two ticks beyond its end: a spent mark is read as spent.
  while (f.state.clock.tick < endAt + 2) {
    park(f);
    tick(f);
    read(f, marks, done);
    watch?.(f);
    meddle?.(f, marks);
  }
  const all = [...done, ...marks.values()];
  return { f, marks: laid.map((h) => all.find((m) => m.id === h.id)!) };
}

describe('a shot a signature\'s ground sends along a lane says its mouth and how far it has flown (Hazard.mouth, Hazard.flown; T49)', () => {
  it('1. a ground with a mark that stays and two that fly as shots: neither through the tell; on the release tick the mouth is the lane\'s first point and flown is nought; then the same mouth and the way to the near end of each tick\'s piece; spent, it keeps both; the mark that stays says neither', () => {
    let ends: { from: Vec; to: Vec }[] = [];
    const { f, marks } = play((fx) => {
      const lanes = lanesOf(fx);
      ends = lanes.ends;
      return {
        name: NAME, class: 'Graze', tellS: T.tell, lifeS: T.life, once: true, shared: true,
        marks: [circleAt(lanes.still), ...ends.map(capsuleOf)],
        travels: ends.map((e): Travel => ({ from: { ...e.from }, to: { ...e.to }, wideL: T.wide, as: 'shot' })),
      };
    });
    expect(marks).toHaveLength(3);
    const [stays, ...shots] = marks as [Mark, Mark, Mark];
    expect(stays.shot).toBe(false);
    expect(stays.spentAt).toBeGreaterThan(0);
    const span = f.ctx.ticks(T.life);
    expect(span).toBeGreaterThan(2);
    shots.forEach((m, k) => {
      const e = ends[k]!;
      expect(m.shot).toBe(true);
      expect(m.endAt - m.liveAt).toBe(span);
      // It flew its whole life, read on every tick of it, and was read spent after it.
      expect(whole([m])).toHaveLength(1);
      expect(m.spentAt).toBe(m.endAt);
      // The mouth: the lane's first point as the signature gave it, and a point of the hazard's own.
      expect(m.mouth).toEqual(e.from);
      expect(m.mouth).not.toBe(e.from);
      const long = hypot(e.to.x - e.from.x, e.to.y - e.from.y);
      expect(m.length).toBeCloseTo(long, PLACES);
      // On its last tick: the lane's length less the last step (the header's reading).
      expect(m.flown).toBeCloseTo(flownAt(long, span - 1, span), PLACES);
      expect(m.flown).toBeGreaterThan(0);
    });
    // Each shot's mouth is a point of its own.
    expect(shots[0]!.mouth).not.toBe(shots[1]!.mouth);
  });

  it('2. a shot spent in flight keeps its mouth, and its flown stays where it was; the other flies on', () => {
    let spentId = -1;
    const { f, marks } = play((fx) => {
      const { ends } = lanesOf(fx);
      // Not shared: a hit on one spends that one alone.
      return {
        name: NAME, class: 'Graze', tellS: T.tell, lifeS: T.life, once: true,
        marks: ends.map(capsuleOf),
        travels: ends.map((e): Travel => ({ from: { ...e.from }, to: { ...e.to }, wideL: T.wide, as: 'shot' })),
      };
    }, (fx, live) => {
      // After the reading of its second tick in flight: a hit spends it (role.ts, spend).
      const first = [...live.values()].find((m) => m.shot && m.last === 1);
      if (spentId < 0 && first) {
        spentId = first.id;
        spend(fx.state, first.id);
      }
    });
    expect(spentId).toBeGreaterThanOrEqual(0);
    const spent = marks.find((m) => m.id === spentId)!;
    const other = marks.find((m) => m.id !== spentId)!;
    const span = f.ctx.ticks(T.life);
    expect(span).toBeGreaterThan(3);
    expect(spent.released).toBe(true);
    expect(spent.last).toBe(1);
    expect(spent.flown).toBeCloseTo(flownAt(spent.length, 1, span), PLACES);
    // Read spent on the tick after the hit, long before its life's end; `read` held its mouth and flown there.
    expect(spent.spentAt).toBe(spent.liveAt + 2);
    expect(hazardOf(f, spent.id)?.mouth).toBe(spent.mouth);
    expect(hazardOf(f, spent.id)?.flown).toBe(spent.flown);
    // The other flew on.
    expect(whole([other])).toHaveLength(1);
  });

  it('3. a mark that travels as a roll, and one with no word of how, say neither on any tick; a shot whose lane has no length says its mouth and nought', () => {
    for (const as of ['roll', undefined] as const) {
      const { marks } = play((fx) => {
        const e = lanesOf(fx).ends[0]!;
        const way: Travel = { from: { ...e.from }, to: { ...e.to }, wideL: T.wide };
        if (as !== undefined) way.as = as;
        return { name: NAME, class: 'Graze', tellS: T.tell, lifeS: T.life, once: true, marks: [capsuleOf(e)], travels: way };
      });
      expect(marks).toHaveLength(1);
      // `read` held it to neither word on every tick, the tell, the life and after.
      expect(marks[0]!.shot).toBe(false);
      expect(marks[0]!.length).toBeGreaterThan(0);
      expect(marks[0]!.spentAt).toBeGreaterThan(0);
    }
    let place: Vec = { x: 0, y: 0 };
    const { f, marks } = play((fx) => {
      place = lanesOf(fx).still;
      return {
        name: NAME, class: 'Graze', tellS: T.tell, lifeS: T.life, once: true, marks: [circleAt(place)],
        travels: { from: { ...place }, to: { ...place }, wideL: T.wide, as: 'shot' },
      };
    });
    expect(marks).toHaveLength(1);
    const still = marks[0]!;
    expect(still.shot).toBe(true);
    expect(still.length).toBe(0);
    expect(still.released).toBe(true);
    expect(still.last).toBe(f.ctx.ticks(T.life) - 1);
    expect(still.mouth).toEqual(place);
    expect(still.flown).toBe(0);
  });

  it('4. the Marksman as it is built, in every land and form: shots of a signature\'s ground flew, each held to the same on every tick, and no hazard of the fight strays', () => {
    const rows: string[] = [];
    let flewInAll = 0;
    for (const strong of [false, true]) {
      const lands = landsOf('Marksman', strong);
      expect(lands.length).toBeGreaterThan(0);
      for (const land of lands) {
        const f = built(strong, land);
        f.answer = () => true;
        const marks = new Map<number, Mark>();
        const done: Mark[] = [];
        const ring = f.fight.ring!;
        const level = f.ctx.ticks(f.data.number('level_length_s'));
        const from = f.state.clock.tick;
        for (let i = 0; i < level && loopOf(f).loop < LOOPS; i++) {
          rideTo(f, at(ring, (TAU * ROUNDS * (f.state.clock.tick - from)) / level, ring.r / 2));
          tick(f);
          read(f, marks, done);
        }
        expect(loopOf(f).loop, 'the loops ridden').toBeGreaterThanOrEqual(LOOPS);
        const all = [...done, ...marks.values()];
        const shots = all.filter((m) => m.shot);
        const flew = shots.filter((m) => m.released);
        flewInAll += flew.length;
        rows.push(`land ${land}${strong ? ' stronger' : ''}: ${all.length} marks of ground, ${shots.length} sent as shots, ${flew.length} flew, ${whole(all).length} their whole life`);
      }
    }
    console.info(`beat-travel-mouth, the built Marksman:\n${rows.join('\n')}`);
    // A signature's ground sends shots today (the header: land 5's two shards); were there none, this clause would hold nothing.
    expect(flewInAll, 'shots of a signature\'s ground that flew, all lands and forms').toBeGreaterThan(0);
  });
  it('5. a ground laid live at once (a tell of no length in a later loop; `told` ground): on the tick it is laid a shot is live, says its mouth and nought and is the first piece of its lane; a roll is its leading band at the first step', () => {
    for (const how of ['no tell', 'told'] as const) {
      for (const as of ['shot', 'roll'] as const) {
        let end: { from: Vec; to: Vec } = { from: { x: 0, y: 0 }, to: { x: 0, y: 0 } };
        let laidOn = -1;
        /** What the mark was on each tick from the one it was laid on: its phase and shape, and the tick. */
        const seen: { tick: number; phase: string; shape: AnyShape }[] = [];
        const { f, marks } = play((fx) => {
          end = lanesOf(fx).ends[0]!;
          laidOn = fx.state.clock.tick;
          const lane = capsuleOf(end);
          // `told` ground is laid only on a place told: the lane stood its whole tell, counted (beat.ts, ToldMark).
          if (how === 'told') (own(fx).told ??= []).push({ shape: { ...lane }, from: laidOn - fx.ctx.ticks(T.tell), liveAt: laidOn, counted: true });
          const ground: Ground = {
            name: NAME, class: 'Graze', tellS: 0, lifeS: T.life, once: true, marks: [lane],
            travels: { from: { ...end.from }, to: { ...end.to }, wideL: T.wide, as },
          };
          if (how === 'told') ground.told = true;
          // A tell of no length leaves the knight no time to leave the lane: the way-out check is the laying
          // signature's to pass, and is answered here by the test (role-helpers.ts, `answer`).
          else fx.answer = () => true;
          return ground;
        // A tell of no length is none only after the first loop (role.ts, tellSeconds: the first loop's is longer).
        }, undefined, (fx) => loopOf(fx).loop >= 1, (fx) => {
          const h = fx.state.hazards.find((x) => x.attack === NAME);
          // What the shape is, piece by piece of its lane: read WHOLE, by name (the contract's 3C, wholeOf;
          // row O1849). A ground's lane has no hole; were one laid, the pieces' own asserts below would not hold it.
          if (h) seen.push({ tick: fx.state.clock.tick, phase: h.phase, shape: { ...wholeOf(h.shape) } });
        });
        const label = `${how}, as a ${as}`;
        expect(laidOn, `${label}: the ground was asked`).toBeGreaterThanOrEqual(0);
        expect(marks).toHaveLength(1);
        const m = marks[0]!;
        // Its life began on the tick it was laid: no tell.
        expect(m.liveAt, `${label}: live on the tick it is laid`).toBe(laidOn);
        const span = m.endAt - m.liveAt;
        expect(span).toBe(f.ctx.ticks(T.life));
        expect(span).toBeGreaterThan(2);
        expect(m.shot).toBe(as === 'shot');
        const long = hypot(end.to.x - end.from.x, end.to.y - end.from.y);
        const lane = { x0: end.from.x, y0: end.from.y, x1: end.to.x, y1: end.to.y, length: long };
        const step = long / span;
        const deep = Math.min(f.data.number('boss_leading_edge_L'), long);
        const pieceAt = (t: number): AnyShape => (as === 'shot' ? flownPart(lane, T.wide, step * t, step * (t + 1)) : leadingBand(lane, T.wide, deep, step * (t + 1)));
        // The same to nine places: the maker's sums and these are not the same sums (role-helpers.ts,
        // sameCapsule). A roll's piece is a box of its lane (role.ts, leadingBand; the keeper's row O783), a
        // shot's a capsule (role.ts, flownPart): each is held to its own kind, field by field.
        const same = (shape: AnyShape, t: number): boolean => {
          const piece = pieceAt(t);
          if (piece.kind !== (as === 'shot' ? 'capsule' : 'box') || shape.kind !== piece.kind) return false;
          if (piece.kind === 'capsule') return sameCapsule(shape, piece);
          if (piece.kind !== 'box' || shape.kind !== 'box') return false;
          return (['x', 'y', 'hx', 'hy', 'w'] as const).every((k) => Math.abs(shape[k] - piece[k]) < 1e-9);
        };
        // The watch saw it on the tick it was laid and on every tick of its life after: live, and the piece of
        // its lane of that tick, the first piece on the first.
        expect(seen[0]?.tick, `${label}: seen on the tick it was laid`).toBe(laidOn);
        for (let t = 0; t < span; t++) {
          expect(seen[t]!.tick).toBe(laidOn + t);
          expect(seen[t]!.phase, `${label}: live, tick ${t} of its life`).toBe('live');
          expect(same(seen[t]!.shape, t), `${label}: the piece of its lane, tick ${t} of its life: ${JSON.stringify(seen[t]!.shape)} for ${JSON.stringify(pieceAt(t))}`).toBe(true);
        }
        expect(seen[span]!.phase, `${label}: spent at its life's end`).toBe('spent');
        // A shot: `read` held it live with its mouth and nought on the tick it was laid, and to the way behind it
        // on every tick after.
        if (as === 'shot') {
          expect(m.released, `${label}: released`).toBe(true);
          expect(whole([m]), `${label}: read on every tick of its life, from the first`).toHaveLength(1);
          expect(m.mouth).toEqual(end.from);
        }
      }
    }
  });
});
