// The Lure Bolts, the Lantern Courtier's Tracking Burst in the Gloaming Glade: the land table's row of the
// kit card M2 (game-plan/boss-cards/LA7-gloaming-glade.md l.76): "Three curved Bolt lines (new FX: the 0.25 L
// Bolt line drawn as an arc), each passing through the rider's position at its lock and bowing
// `courtier.lure_bulge_L` = 1.0 L to one side at mid-length, left, right, left; each locked in world space
// when it appears | `marksman.burst.line_shape` = arc". One test a clause of the row, and one a rule the kit
// has of a bolt that the pieces of a bent one must keep (ENEMIES-bosses.md l.154 to l.160).
//
// THE ARC OF THE PLAN is found here by this file's own reading, never by the file under test: the circle
// through the three places the row names, the bow's mouth, the rider's place at the lock and the place the
// line ends at. Every expected number is read from the data (the setting `courtier.lure_bulge_L`, the kit
// card's named measures), never from the role's kit or the file under test.
//
// The role is made here with the seam handed in alone (`marksman(frame, [{ ..., seams: { lines: lureLines } }])`):
// the land's signature (marksman-la7.ts, Follow Her Through) is the signs' builder's, and the one line that
// hands the seam on is his. Until it stands the last test of this file is a todo. The beats of a mark of
// several pieces are the boss builder's (beats.ts, PIECE_OF and sayMarks, agent/boss-39 61912407): one test
// here holds the role's bolts under his look, called as the frame calls it, once a tick after the role's move.
import { describe, expect, it, vi } from 'vitest';
import { cardOverride, kitCard, kitCardDurationS, kitCardNumber } from '../../../src/data/index';
import { leftOf, pieceStrays, piecesOf, thingOf } from '../../../src/sim/contract/index';
import type { Bounds, Hazard, Vec } from '../../../src/sim/contract/index';
import { PIECE_OF, beatsBegin, sayMarks } from '../../../src/sim/boss/beats';
import { marksman, marksmanOwn } from '../../../src/sim/boss/marksman';
import type { Flown, MarksmanKit, MarksmanSeams, Shot } from '../../../src/sim/boss/marksman';
import { LINE_SHAPE, lureArc, lureLines, lurePieces } from '../../../src/sim/boss/marksman-la7-lure';
import { rolesOn } from '../../../src/sim/boss/roles';
import { mayLand, ofSpentGroup, wordsBegin, wordsLanded } from '../../../src/sim/rider/words';
import type { WordsOwn } from '../../../src/sim/rider/words';
import { at, fightOf, hazardById, inside, rawOfClass, rideTo, roleFixture, standing, tick, ticks, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT: no test stands on vitest's own 5,000; at least 60,000 for one that reads a pack). Its
// ground: these tests ride a fixture, a second or two the file on a quiet machine, and a whole run on two
// cores under load has made such files many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<MarksmanKit>;
type Piece = { shot: Shot; hazard: Hazard };

/** The Courtier, by the id the data's card of the land names her by; the kit card of the burst. */
const BODY = 'enemy_la7_lantern_courtier';
const CARD = 'M2';
/** The land of her card, as the data's row of the arc says it (its code's number). */
const LAND = Number(cardOverride(BODY, CARD, LINE_SHAPE)!.land.replace(/\D/g, ''));
/**
 * The lead's ruling of Dec 6, 2026, 11:42 AM MT, his number: "the middle line of the capsules strays from the
 * arc of the plan by no more than a tenth of the half breadth of the shape". Typed here from his mail, not
 * read from the file under test.
 */
const TENTH = 1 / 10;
/** As near as two numbers of a search that closes in by halves need be: no number of the game. */
const CLOSE = 9;

const fixture = (strong = false, more: Partial<MarksmanSeams> = {}, land = LAND, bare = false): F =>
  roleFixture((frame) => marksman(frame, bare ? [] : [{ land, role: 'Marksman', name: 'the arc alone', key: 'lure.test', seams: { lines: lureLines, ...more } }]), 'Marksman', strong, land);
const own = (f: F) => marksmanOwn(f.fight);
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const bearing = (from: Vec, to: Vec) => Math.atan2(to.y - from.y, to.x - from.x);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const wide = () => kitCardNumber(CARD, 'Strike', 'wide_L');
/** The most the middle line may stray: a tenth of the half breadth of the line. */
const most = () => (wide() / 2) * TENTH;
const first = (s: { x0: number; y0: number }): Vec => ({ x: s.x0, y: s.y0 });
const last = (s: { x1: number; y1: number }): Vec => ({ x: s.x1, y: s.y1 });

function park(f: F): void {
  rideTo(f, at(f.body.pos, bearing(f.body.pos, middle(f)), n(f, 'marksman.keep_L')));
}

function stage(f: F, body: Vec, rider: Vec): void {
  f.body.pos = { ...body };
  f.body.prev = { ...body };
  rideTo(f, rider);
}

/** Play on, the rider far off, to the last tick before the Tracking Burst of the first loop (its tell starts on the next). */
function toBurst(f: F): void {
  until(f, () => {
    const o = own(f);
    if (o.loop === 0 && o.phase === 'rest' && o.step === 0 && f.state.clock.tick + 1 >= o.until) return true;
    park(f);
    return false;
  }, 'the rest before the burst');
}

/** A scene off every axis: the Marksman a way from the middle, the rider across it. */
function apart(f: F): { body: Vec; rider: Vec; aim: number } {
  const ring = f.fight.ring!;
  const body = at(ring, 2 / 3, ring.r / 2);
  const rider = at(ring, 5 / 2, ring.r / 3);
  return { body, rider, aim: bearing(body, rider) };
}

/** The pieces of each bolt of the burst that has locked, by the bolt's number, in the order they were laid. */
function bolts(f: F): Piece[][] {
  const out: Piece[][] = [];
  for (const shot of own(f).shots) {
    if (shot.attack !== 'burst') continue;
    (out[shot.nth] ??= []).push({ shot, hazard: hazardById(f, shot.id) });
  }
  return out;
}

type Shown = { tick: number; rider: Vec; body: Vec };

/**
 * The burst's lines show one after another, the rider riding on in one direction (ENEMIES-bosses.md l.329):
 * where he stood and what tick it was when each showed. It ends on the tick the last showed.
 */
function show(f: F, scene = apart(f), each: () => void = () => undefined): Shown[] {
  toBurst(f);
  stage(f, scene.body, scene.rider);
  const count = f.kit.burst.count;
  const stride = (n(f, 'speed_run') * n(f, 'knight_ride_speed_L_s')) / f.data.stepHz;
  const shown: Shown[] = [];
  for (let t = 0; shown.length < count; t++) {
    if (t > f.ctx.ticks(n(f, 'marksman.burst.gap_s')) * count) throw new Error('the burst never showed its lines');
    const rider = at(scene.rider, scene.aim + Math.PI / 2, stride * t);
    rideTo(f, rider);
    tick(f);
    each();
    if (own(f).burst.shown > shown.length) shown.push({ tick: f.state.clock.tick, rider, body: { ...f.body.pos } });
  }
  return shown;
}

/** The circle through three places: its middle and its radius. */
function circleThrough(a: Vec, b: Vec, c: Vec): { x: number; y: number; r: number } {
  const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
  const a2 = a.x * a.x + a.y * a.y;
  const b2 = b.x * b.x + b.y * b.y;
  const c2 = c.x * c.x + c.y * c.y;
  const x = (a2 * (b.y - c.y) + b2 * (c.y - a.y) + c2 * (a.y - b.y)) / d;
  const y = (a2 * (c.x - b.x) + b2 * (a.x - c.x) + c2 * (b.x - a.x)) / d;
  return { x, y, r: far({ x, y }, a) };
}

/** The turn between two places on a circle, by the short way: the chord's own angle at the middle. */
const turnOf = (circle: { r: number }, a: Vec, b: Vec) => 2 * Math.asin(Math.min(1, far(a, b) / (2 * circle.r)));

/**
 * The arc of the plan for a bolt's pieces, by this file's own reading of the row: the circle through the
 * mouth, the rider's place at the lock and the end; its whole turn; and the place of its mid-length.
 */
function planArc(pieces: { x0: number; y0: number; x1: number; y1: number }[], rider: Vec) {
  const mouth = first(pieces[0]!);
  const end = last(pieces[pieces.length - 1]!);
  const circle = circleThrough(mouth, rider, end);
  const turn = pieces.reduce((sum, p) => sum + turnOf(circle, first(p), last(p)), 0);
  const half = { x: (mouth.x + end.x) / 2, y: (mouth.y + end.y) / 2 };
  // The mid-length of an arc of less than a half turn lies beyond the middle of its chord, from the circle's middle.
  const out = far(half, circle);
  const mid = { x: circle.x + ((half.x - circle.x) / out) * circle.r, y: circle.y + ((half.y - circle.y) / out) * circle.r };
  return { mouth, end, circle, turn, half, mid };
}

/** How far a place is from a straight piece's middle line. */
function offLine(p: Vec, s: { x0: number; y0: number; x1: number; y1: number }): number {
  const dx = s.x1 - s.x0;
  const dy = s.y1 - s.y0;
  const len2 = dx * dx + dy * dy;
  const t = len2 > 0 ? Math.min(1, Math.max(0, ((p.x - s.x0) * dx + (p.y - s.y0) * dy) / len2)) : 0;
  return far(p, { x: s.x0 + dx * t, y: s.y0 + dy * t });
}

/** The place a length along the pieces' middle line, from the mouth. */
function along(pieces: { x0: number; y0: number; x1: number; y1: number }[], length: number): Vec {
  let left = length;
  for (const p of pieces) {
    const len = far(first(p), last(p));
    if (left <= len) return { x: p.x0 + ((p.x1 - p.x0) * left) / len, y: p.y0 + ((p.y1 - p.y0) * left) / len };
    left -= len;
  }
  return last(pieces[pieces.length - 1]!);
}

const lengthOf = (pieces: { x0: number; y0: number; x1: number; y1: number }[]) => pieces.reduce((sum, p) => sum + far(first(p), last(p)), 0);

describe('the Lure Bolts (LA7-gloaming-glade.md l.76): the Tracking Burst\'s lines drawn as arcs', () => {
  it('the data names the arc for the Courtier\'s Tracking Burst and its bow by a setting; the seam bends no other attack and no other land\'s Marksman', () => {
    expect(cardOverride(BODY, CARD, LINE_SHAPE)!.value).toMatchObject({ kind: 'word', value: 'arc' });
    const f = fixture();
    expect(f.body.body).toBe(BODY);
    expect(n(f, 'courtier.lure_bulge_L')).toBeGreaterThan(0);
    const ring = f.fight.ring!;
    const line = { x0: f.body.pos.x, y0: f.body.pos.y, x1: ring.x, y1: ring.y };
    rideTo(f, { x: (line.x0 + line.x1) / 2, y: (line.y0 + line.y1) / 2 });
    expect(lureLines(f.state, f.ctx, f.fight, f.body, 'burst', 0, [line])).not.toBeNull();
    expect(lureLines(f.state, f.ctx, f.fight, f.body, 'fan', 0, [line])).toBeNull();
    expect(lureLines(f.state, f.ctx, f.fight, f.body, 'wall', 0, [line])).toBeNull();
    // Every other land's Marksman, handed the seam: its burst is the kit's, to the last word of its state.
    const lands = f.data.numbers('boss_rest_by_land_s').length;
    let others = 0;
    for (let land = 1; land <= lands; land++) {
      if (land === LAND) continue;
      try {
        fightOf('Marksman', false, land);
      } catch {
        continue;
      }
      others += 1;
      const [bent, kit] = [fixture(false, {}, land), fixture(false, {}, land, true)];
      for (const g of [bent, kit]) {
        toBurst(g);
        const scene = apart(g);
        stage(g, scene.body, scene.rider);
        tick(g);
        untilPhase(g, 'recovery', 'burst');
      }
      expect(bent.state.hazards).toEqual(kit.state.hazards);
      expect(own(bent)).toEqual(own(kit));
    }
    expect(others).toBeGreaterThan(0);
  });

  for (const strong of [false, true]) {
    const form = strong ? 'the stronger form' : 'the plain form';

    it(`${form}: the card's count of lines, each ONE bolt of several pieces end to end from the bow's mouth, each locked in world space when it appears`, () => {
      const f = fixture(strong);
      const shown = show(f);
      const all = bolts(f);
      expect(all).toHaveLength(f.kit.burst.count);
      // The first loop of a boss's first fight plays every tell longer (ENEMIES-bosses.md l.146).
      expect(own(f).loop).toBe(0);
      const tell = f.ctx.ticks(n(f, 'marksman.burst.tell_s') + n(f, 'boss_first_loop_extra_tell_s'));
      const strike = f.ctx.ticks(kitCardNumber(CARD, 'Strike', 'time_s'));
      all.forEach((pieces, k) => {
        expect(pieces.length).toBeGreaterThan(1);
        // The mouth is the kit's: the edge of her body on her line of aim to the rider's place (marksman.ts, mouth).
        const mouth = at(shown[k]!.body, bearing(shown[k]!.body, shown[k]!.rider), f.body.hurtRadius);
        expect(pieces[0]!.shot.x0).toBeCloseTo(mouth.x, CLOSE);
        expect(pieces[0]!.shot.y0).toBeCloseTo(mouth.y, CLOSE);
        // End to end: each piece begins where the one before ends.
        for (let i = 1; i < pieces.length; i++) expect(first(pieces[i]!.shot)).toEqual(last(pieces[i - 1]!.shot));
        const head = pieces[0]!.hazard;
        for (const [i, p] of pieces.entries()) {
          // One bolt: one number, the kit card's name, class and damage, a shot spent by its first hit.
          expect(p.shot.nth).toBe(k);
          expect(p.hazard.attack).toBe(kitCard(CARD).name);
          expect(p.hazard.class).toBe('Hit');
          expect(p.hazard.raw).toBe(rawOfClass(f, 'Hit'));
          expect(p.hazard.once).toBe(true);
          expect(p.hazard.phase).toBe('tell');
          // One hit: the pieces are one group to the bolt's end (types.ts, H2).
          expect(p.hazard.group).toBe(head.id);
          expect(p.hazard.groupUntil).toBe(shown[k]!.tick + tell + strike);
          // One mark: every further piece names the first (beats.ts, PIECE_OF), and the first is laid first.
          expect(p.hazard.own[PIECE_OF]).toBe(i === 0 ? undefined : head.id);
          if (i > 0) expect(p.hazard.id).toBeGreaterThan(pieces[i - 1]!.hazard.id);
        }
        // "fired 0.9 s after it appears" (ENEMIES-bosses.md l.325), "each bolt 0.25 s" (l.327): the whole bolt.
        expect(head.liveAt).toBe(shown[k]!.tick + tell);
        expect(pieces[pieces.length - 1]!.hazard.endAt).toBe(shown[k]!.tick + tell + strike);
      });
      // Each line had its own way-out check when it showed (l.158), asked of all its pieces together.
      expect(f.calls.wayOut.slice(-all.length).map((c) => c.marks.length)).toEqual(all.map((pieces) => pieces.length));
      expect(f.calls.wayOut.slice(-all.length).every((c) => c.answer)).toBe(true);
      // "each locked in world space when it appears": the first line stands as it was laid while the rider rides on.
      expect(far(shown[0]!.rider, shown[shown.length - 1]!.rider)).toBeGreaterThan(wide());
    });

    it(`${form}: each line passes through the rider's position at its lock, on a circle's arc from the mouth to the first wall`, () => {
      const f = fixture(strong);
      const shown = show(f);
      const ring = f.fight.ring!;
      bolts(f).forEach((pieces, k) => {
        const lines = pieces.map((p) => p.shot);
        const arc = planArc(lines, shown[k]!.rider);
        // Every end of a piece lies on the circle through the mouth, her place and the end.
        for (const l of lines) expect(far(last(l), arc.circle)).toBeCloseTo(arc.circle.r, CLOSE);
        // Her place lies on the line: between the mouth and the end, and no farther from the pieces' middle line than they may stray.
        expect(turnOf(arc.circle, arc.mouth, shown[k]!.rider)).toBeLessThan(arc.turn);
        expect(Math.min(...lines.map((l) => offLine(shown[k]!.rider, l)))).toBeLessThanOrEqual(most());
        // It ends at the first wall (ENEMIES-bosses.md l.154, l.156) and meets none before.
        expect(far(arc.end, ring)).toBeCloseTo(ring.r, CLOSE);
        for (const l of lines) expect(far(first(l), ring)).toBeLessThan(ring.r);
        // An arc, not a turn about: less than a half turn.
        expect(arc.turn).toBeLessThan(Math.PI);
      });
    });

    it(`${form}: each line bows courtier.lure_bulge_L to one side at mid-length: left, right, left`, () => {
      const f = fixture(strong);
      const shown = show(f);
      const bulge = n(f, 'courtier.lure_bulge_L');
      const sides: number[] = [];
      bolts(f).forEach((pieces, k) => {
        const arc = planArc(pieces.map((p) => p.shot), shown[k]!.rider);
        // The bow: how far the arc's mid-length stands from the straight line between its two ends.
        expect(far(arc.mid, arc.half)).toBeCloseTo(bulge, CLOSE);
        expect(arc.circle.r * (1 - Math.cos(arc.turn / 2))).toBeCloseTo(bulge, CLOSE);
        // The side: the left of the bolt as the player sees it fly from above (contract, ground.ts, leftOf).
        const left = leftOf(bearing(arc.mouth, arc.end));
        sides.push(Math.round(((arc.mid.x - arc.half.x) * Math.cos(left) + (arc.mid.y - arc.half.y) * Math.sin(left)) / bulge));
      });
      expect(sides).toEqual(Array.from({ length: f.kit.burst.count }, (_, k) => (k % 2 === 0 ? 1 : -1)));
    });

    it(`${form}: the pieces' middle line strays from the arc by no more than a tenth of the half breadth, and their count is the least that holds it`, () => {
      const f = fixture(strong);
      const shown = show(f);
      bolts(f).forEach((pieces, k) => {
        const lines = pieces.map((p) => p.shot);
        const arc = planArc(lines, shown[k]!.rider);
        // A straight piece whose ends are on the arc is farthest from it at its own middle.
        const strays = lines.map((l) => arc.circle.r - far({ x: (l.x0 + l.x1) / 2, y: (l.y0 + l.y1) / 2 }, arc.circle));
        for (const s of strays) {
          expect(s).toBeGreaterThanOrEqual(0);
          expect(s).toBeLessThanOrEqual(most());
        }
        // The pieces are even, so one fewer would be these: they stray too far.
        for (const l of lines) expect(far(first(l), last(l))).toBeCloseTo(far(first(lines[0]!), last(lines[0]!)), CLOSE);
        expect(arc.circle.r * (1 - Math.cos(arc.turn / (2 * (lines.length - 1))))).toBeGreaterThan(most());
      });
    });

    it(`${form}: what is told is one line as wide as the card with no gap at a joint, and nothing of it behind the mouth or beyond the wall`, () => {
      const f = fixture(strong);
      const shown = show(f);
      const half = wide() / 2;
      const ring = f.fight.ring!;
      bolts(f).forEach((pieces, k) => {
        const lines = pieces.map((p) => p.shot);
        const whole = lengthOf(lines);
        const arc = planArc(lines, shown[k]!.rider);
        for (const p of pieces) expect(p.hazard.shape).toMatchObject({ kind: 'capsule', r: half });
        // Every place within the line's half breadth of its middle line, a half breadth off each far end, is told.
        const steps = pieces.length * pieces.length;
        for (let s = 0; s <= steps; s++) {
          const on = along(lines, half + ((whole - wide()) * s) / steps);
          const out = { x: (on.x - arc.circle.x) / arc.circle.r, y: (on.y - arc.circle.y) / arc.circle.r };
          for (const aside of [-1, 0, 1]) {
            const p = { x: on.x + out.x * aside * (half - most()), y: on.y + out.y * aside * (half - most()) };
            expect(pieces.some((piece) => inside(piece.hazard.shape, p))).toBe(true);
          }
        }
        // "reaches past neither end of the card" (BUILD-36): nothing told behind the mouth or beyond the wall.
        const back = bearing(last(lines[0]!), first(lines[0]!));
        const on = bearing(first(lines[lines.length - 1]!), last(lines[lines.length - 1]!));
        for (const piece of pieces) {
          expect(inside(piece.hazard.shape, at(arc.mouth, back, most()))).toBe(false);
          expect(inside(piece.hazard.shape, at(arc.end, on, most()))).toBe(false);
        }
        expect(pieces.some((piece) => inside(piece.hazard.shape, at(arc.mouth, back, -most())))).toBe(true);
        expect(far(arc.end, ring)).toBeCloseTo(ring.r, CLOSE);
      });
    });

    it(`${form}: a bolt covers its whole bent line in the card's strike time, mouth to wall, one bolt in flight at a time`, () => {
      const f = fixture(strong);
      show(f);
      const strike = f.ctx.ticks(kitCardNumber(CARD, 'Strike', 'time_s'));
      const all = bolts(f);
      all.forEach((pieces, k) => {
        const lines = pieces.map((p) => ({ ...p.shot }));
        const whole = lengthOf(lines);
        const from = pieces[0]!.hazard.liveAt;
        ticks(f, from - 1 - f.state.clock.tick);
        for (const p of pieces) expect(p.hazard.phase).toBe('tell');
        let flew = 0;
        for (let t = 0; t < strike; t++) {
          tick(f);
          const live = pieces.filter((p) => p.hazard.phase === 'live');
          expect(live.length).toBeGreaterThan(0);
          flew += 1;
          // The pieces in flight are neighbours, and those behind them are spent, those before them still told.
          const at0 = pieces.indexOf(live[0]!);
          live.forEach((p, i) => expect(pieces.indexOf(p)).toBe(at0 + i));
          for (const p of pieces.slice(0, at0)) expect(p.hazard.phase).toBe('spent');
          for (const p of pieces.slice(at0 + live.length)) expect(p.hazard.phase).toBe('tell');
          // What hurts on this tick is the part of the line flown through since the last (l.156).
          const was = (whole * t) / strike;
          const is = (whole * (t + 1)) / strike;
          for (const share of [0, 1 / 2, 1]) expect(live.some((p) => inside(p.hazard.shape, along(lines, was + (is - was) * share)))).toBe(true);
          if (was - wide() > 0) expect(live.some((p) => inside(p.hazard.shape, along(lines, was - wide())))).toBe(false);
          if (is + wide() < whole) expect(live.some((p) => inside(p.hazard.shape, along(lines, is + wide())))).toBe(false);
          // The mouth and the way behind it, along the path it flew (types.ts, T49 and T51).
          for (const p of live) expect(p.hazard.mouth).toEqual(first(lines[0]!));
          expect(Math.min(...live.map((p) => p.hazard.flown!))).toBeCloseTo(was, CLOSE);
          for (const p of live) expect(p.hazard.flown!).toBeLessThan(is);
          // One at a time: no other bolt of the burst flies.
          for (const other of all) if (other !== pieces) expect(other.every((p) => p.hazard.phase !== 'live')).toBe(true);
        }
        tick(f);
        expect(flew).toBe(strike);
        expect(f.state.clock.tick).toBe(from + strike);
        for (const p of pieces) expect(p.hazard.phase).toBe('spent');
        expect(own(f).shots.filter((s) => s.nth === k)).toEqual([]);
      });
      // The recovery starts when the last has flown.
      expect(own(f)).toMatchObject({ phase: 'recovery', attack: 'burst' });
      expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(kitCardDurationS(CARD, 'Recovery')));
      expect(standing(f)).toHaveLength(0);
    });
  }

  it('one hit a bolt (ENEMIES-bosses.md l.156): a knight who stands on the line through its whole flight is hit once, the rest of that bolt is spent, and the next bolt may hit again', () => {
    const told: Flown[] = [];
    const f = fixture(false, { flown: (_s, _c, _f, _b, bolt) => (bolt.attack === 'burst' && told.push({ ...bolt }), null) });
    show(f);
    const all = bolts(f);
    const ends = all.map((pieces) => ({ mouth: first(pieces[0]!.shot), end: last(pieces[pieces.length - 1]!.shot) }));
    const words: WordsOwn = {};
    const landed: { tick: number; bolt: number; piece: number }[] = [];
    // He stands where two pieces of the first bolt meet, at a joint the bolt comes over in one tick's step
    // from beyond its own reach: both pieces are live and on him on the tick it first touches him.
    const strike = f.ctx.ticks(kitCardNumber(CARD, 'Strike', 'time_s'));
    const lines = all[0]!.map((p) => p.shot);
    const whole = lengthOf(lines);
    let reach = 0;
    const meet = lines.slice(0, -1).find((l) => {
      reach += far(first(l), last(l));
      const step = Math.floor((reach * strike) / whole);
      return reach - (whole * step) / strike > wide() && (whole * (step + 1)) / strike - reach > 0;
    });
    expect(meet).toBeDefined();
    const joint = last(meet!);
    const lastEnd = Math.max(...all.flat().map((p) => p.hazard.endAt));
    let both = 0;
    /** The rider's step 10 as rider/index.ts plays it with rider/words.ts: what lands on a body of no size at a place. */
    const step10 = (): Hazard[] => {
      const now = f.state.clock.tick;
      wordsBegin(words, f.state.hazards, now);
      const touched: Hazard[] = [];
      for (const h of f.state.hazards) {
        if (h.phase === 'spent') continue;
        // A mark of a cast whose one hit has landed is spent from its first tick, in its tell too.
        if (ofSpentGroup(words, h)) h.phase = 'spent';
        else if (h.phase === 'live' && inside(h.shape, joint)) touched.push(h);
      }
      const hits: Hazard[] = [];
      for (const h of touched) {
        if (h.phase !== 'live' || !mayLand(words, h)) continue;
        if (h.once) h.phase = 'spent';
        wordsLanded(words, f.state.hazards, h, now);
        for (const o of f.state.hazards) if (o.phase !== 'spent' && ofSpentGroup(words, o)) o.phase = 'spent';
        hits.push(h);
      }
      if (touched.length > 1) both += 1;
      return hits;
    };
    while (f.state.clock.tick < lastEnd) {
      tick(f);
      for (const h of step10()) {
        const bolt = all.findIndex((pieces) => pieces.some((p) => p.hazard === h));
        landed.push({ tick: f.state.clock.tick, bolt, piece: all[bolt]!.findIndex((p) => p.hazard === h) });
        // Nothing of that bolt is told or flies after it: the rider's hand spent its cast, and the role lays none of it again.
        tick(f);
        expect(step10()).toEqual([]);
        for (const p of all[bolt]!) expect(p.hazard.phase).toBe('spent');
      }
    }
    // Two pieces of the first bolt were in his reach on one tick, and one hit landed of it.
    expect(both).toBeGreaterThan(0);
    expect(landed.filter((l) => l.bolt === 0)).toHaveLength(1);
    // `flown` is told once a bolt, with its two ends, its number and whether it hit.
    expect(told.map((b) => b.nth)).toEqual(all.map((_, k) => k));
    told.forEach((b, k) => {
      expect(b.attack).toBe('burst');
      expect(first(b)).toEqual(ends[k]!.mouth);
      expect(last(b)).toEqual(ends[k]!.end);
      expect(b.hit).toBe(landed.some((l) => l.bolt === k));
    });
    expect(told[0]!.hit).toBe(true);
    expect(own(f).shots).toEqual([]);
    expect(standing(f)).toHaveLength(0);
  });

  it('a stagger (l.160): a bolt in flight finishes, pieces and all; the lines still told are cleared', () => {
    let armed = false;
    const f = fixture(false, { staggers: () => (armed ? ((armed = false), { openS: 1 }) : null) });
    show(f);
    const all = bolts(f);
    const flying = all[0]!;
    const strike = f.ctx.ticks(kitCardNumber(CARD, 'Strike', 'time_s'));
    // Its first tick of flight: its later pieces are not live yet.
    ticks(f, flying[0]!.hazard.liveAt - f.state.clock.tick);
    expect(flying[0]!.hazard.phase).toBe('live');
    expect(flying[flying.length - 1]!.hazard.phase).toBe('tell');
    armed = true;
    tick(f);
    expect(own(f).phase).toBe('beat');
    for (const pieces of all.slice(1)) for (const p of pieces) expect(p.hazard.phase).toBe('spent');
    // It flies on to the wall in the card's time.
    for (let t = 1; t < strike; t++) {
      expect(flying.some((p) => p.hazard.phase === 'live')).toBe(true);
      tick(f);
    }
    expect(flying[flying.length - 1]!.hazard.endAt).toBe(f.state.clock.tick);
    for (const p of flying) expect(p.hazard.phase).toBe('spent');
    expect(own(f).shots).toEqual([]);
  });

  it('a line the signature drops in its tell (MarksmanSeams.drops) is asked of once a tick as one bolt and cleared whole; the others fly', () => {
    const asked: { tick: number; nth: number; from: Vec }[] = [];
    const told: Flown[] = [];
    let armed = false;
    const f = fixture(false, {
      drops: (state, _c, _f, _b, shot) => (shot.attack === 'burst' && asked.push({ tick: state.clock.tick, nth: shot.nth, from: { x: shot.x0, y: shot.y0 } }), armed && shot.attack === 'burst' && shot.nth === 1),
      flown: (_s, _c, _f, _b, bolt) => (bolt.attack === 'burst' && told.push({ ...bolt }), null),
    });
    show(f);
    const all = bolts(f);
    expect(all).toHaveLength(f.kit.burst.count);
    const mouths = all.map((pieces) => first(pieces[0]!.shot));
    for (const pieces of all) expect(pieces.length).toBeGreaterThan(1);
    asked.length = 0;
    armed = true;
    tick(f);
    // One asking a bolt still in its tell, by its first piece: the second answered true and is gone, every piece of it.
    expect(asked.map((a) => a.nth)).toEqual(all.map((_, k) => k));
    asked.forEach((a) => expect(a.from).toEqual(mouths[a.nth]));
    for (const p of all[1]!) expect(p.hazard.phase).toBe('spent');
    expect(own(f).shots.some((s) => s.nth === 1)).toBe(false);
    for (const k of [0, 2]) for (const p of all[k]!) expect(p.hazard.phase).toBe('tell');
    // The others fly, and no `flown` is told of the one dropped.
    until(f, () => own(f).phase === 'recovery', 'the burst\'s recovery');
    expect(told.map((b) => b.nth)).toEqual([0, 2]);
    // A bolt in flight is asked of no more: the last asking of each is before its release.
    for (const k of [0, 2]) expect(Math.max(...asked.filter((a) => a.nth === k).map((a) => a.tick))).toBe(all[k]![0]!.hazard.liveAt - 1);
  });

  it('no way out of a bent line (l.158): nothing of it is laid, it and the lines after it are cancelled', () => {
    const f = fixture();
    toBurst(f);
    const scene = apart(f);
    stage(f, scene.body, scene.rider);
    tick(f);
    expect(bolts(f)).toHaveLength(1);
    const before = f.state.hazards.length;
    f.answer = () => false;
    ticks(f, f.ctx.ticks(n(f, 'marksman.burst.gap_s')));
    expect(own(f).burst.cancelled).toBe(true);
    expect(f.state.hazards).toHaveLength(before);
    expect(bolts(f)).toHaveLength(1);
  });
});

describe('the sounds of a bent bolt (beats.ts: a mark laid as several hazards is ONE mark to the look)', () => {
  it('under the boss\'s look a bent bolt says ONE tell when it shows, with the tick of its release, ONE strike on that tick and ONE end when its last piece is over', () => {
    const f = fixture();
    const mem = beatsBegin();
    mem.who = { id: f.body.id, body: f.body.body };
    type Said = { tick: number; what: string; hazard?: number; liveAt?: number; attack: string };
    const said: Said[] = [];
    let read = f.ctx.events.length;
    /** The look, as the frame makes it: once a tick, after the role's move. */
    const look = (): void => {
      sayMarks(f.state, f.ctx, mem, [], false);
      for (const e of f.ctx.events.slice(read)) {
        if (e.type === 'attackBeat') said.push({ tick: f.state.clock.tick, what: e.beat, hazard: e.hazard, attack: e.attack, ...(e.liveAt !== undefined ? { liveAt: e.liveAt } : {}) });
        if (e.type === 'hazardEnded') said.push({ tick: f.state.clock.tick, what: 'ended', attack: e.attack });
      }
      read = f.ctx.events.length;
    };
    const shown = show(f, apart(f), look);
    const all = bolts(f);
    const heads = all.map((pieces) => pieces[0]!.hazard);
    const ends = all.map((pieces) => pieces[pieces.length - 1]!.hazard.endAt);
    const from = shown[0]!.tick;
    // To the tick after the last bolt's end, a look on every tick.
    const last = Math.max(...ends);
    while (f.state.clock.tick <= last) {
      tick(f);
      look();
    }
    const name = kitCard(CARD).name;
    const ofBurst = said.filter((s) => s.tick >= from && s.attack === name);
    // One tell a bolt, under its first hazard, on the tick it showed, with the tick its strike goes live.
    expect(ofBurst.filter((s) => s.what === 'tell')).toEqual(heads.map((h, k) => ({ tick: shown[k]!.tick, what: 'tell', hazard: h.id, attack: name, liveAt: h.liveAt })));
    // One strike a bolt, on the tick of its release.
    expect(ofBurst.filter((s) => s.what === 'strike').map((s) => s.tick)).toEqual(heads.map((h) => h.liveAt));
    // One end a bolt, on the tick its last piece is over.
    expect(ofBurst.filter((s) => s.what === 'ended').map((s) => s.tick)).toEqual(ends);
    expect(ofBurst).toHaveLength(all.length + all.length + all.length);
    // And each bolt was of several pieces.
    for (const pieces of all) expect(pieces.length).toBeGreaterThan(1);
  });
});

describe('the picture of a bent bolt (the contract, types.ts, Hazard.pieceOf: the lead\'s ruling of Dec 6, 2026, 12:29 PM MT)', () => {
  for (const strong of [false, true]) {
    it(`${strong ? 'the stronger form' : 'the plain form'}: every further piece of a bent bolt says the contract's word, the id of the piece laid first; the contract's one reading puts each bolt together first piece first, and its guard finds no fault on any tick`, () => {
      const f = fixture(strong);
      const faults: string[] = [];
      /** The guard, as the bed asks it: of the state's hazards on every tick. */
      const guard = (): void => {
        for (const fault of pieceStrays(f.state.hazards)) faults.push(`tick ${f.state.clock.tick}: ${fault}`);
      };
      show(f, apart(f), guard);
      const all = bolts(f);
      expect(all).toHaveLength(f.kit.burst.count);
      for (const pieces of all) {
        expect(pieces.length).toBeGreaterThan(1);
        const head = pieces[0]!.hazard;
        // "a piece of the one drawn thing whose first piece has this id, laid first piece first": the role
        // writes it on every further piece, beside the word of its own bag the look reads (beats.ts, PIECE_OF).
        for (const [i, p] of pieces.entries()) {
          expect(p.hazard.pieceOf, `piece ${i} of the bolt of hazard ${head.id}`).toBe(i === 0 ? undefined : head.id);
          expect(p.hazard.pieceOf).toBe(p.hazard.own[PIECE_OF]);
          expect(thingOf(p.hazard)).toBe(head.id);
        }
        // The one reading: the bolt's pieces, in the order they join.
        expect(piecesOf(f.state.hazards, head.id).map((h) => h.id)).toEqual(pieces.map((p) => p.hazard.id));
      }
      // Through the flight of every bolt, to the tick after the last one's end.
      const end = Math.max(...all.map((pieces) => pieces[pieces.length - 1]!.hazard.endAt));
      while (f.state.clock.tick <= end) {
        tick(f);
        guard();
      }
      expect(faults).toEqual([]);
      // A bolt that flew is still one thing by the number, though its pieces are spent.
      for (const pieces of all) expect(new Set(pieces.map((p) => thingOf(p.hazard))).size).toBe(1);
    });
  }

  it('a straight line of the kit says no such word: a whole bolt is a thing of its own', () => {
    const f = fixture(false, {}, LAND, true);
    show(f);
    const all = bolts(f);
    expect(all).toHaveLength(f.kit.burst.count);
    for (const pieces of all) {
      expect(pieces).toHaveLength(1);
      expect(pieces[0]!.hazard.pieceOf).toBeUndefined();
      expect('pieceOf' in pieces[0]!.hazard).toBe(false);
    }
  });
});

describe('where the arc of the plan cannot be laid the kit\'s straight line is told (the PICKs of lureArc)', () => {
  /** A ring as the fixture's, and the row's bow. */
  const ground = () => {
    const f = fixture();
    return { f, ring: f.fight.ring!, bulge: n(f, 'courtier.lure_bulge_L') };
  };
  const open: Bounds | null = null;

  it('the pieces of an arc that can be laid hold the plan\'s three places and its bow, to either side', () => {
    const { ring, bulge } = ground();
    const mouth = at(ring, 2 / 3, ring.r / 2);
    const rider = at(ring, 5 / 2, ring.r / 3);
    for (const side of [1, -1]) {
      const arc = lureArc(open, ring, mouth, rider, { x: rider.x - mouth.x, y: rider.y - mouth.y }, bulge, side)!;
      expect(arc).not.toBeNull();
      const lines = lurePieces(arc, wide());
      const plan = planArc(lines, rider);
      expect(far(plan.mid, plan.half)).toBeCloseTo(bulge, CLOSE);
      expect(far(plan.end, ring)).toBeCloseTo(ring.r, CLOSE);
      const left = leftOf(bearing(plan.mouth, plan.end));
      expect(Math.round(((plan.mid.x - plan.half.x) * Math.cos(left) + (plan.mid.y - plan.half.y) * Math.sin(left)) / bulge)).toBe(side);
    }
  });

  it('a rider at the bow\'s mouth or behind it: no arc', () => {
    const { ring, bulge } = ground();
    const mouth = { x: ring.x, y: ring.y };
    const ahead = { x: 1, y: 0 };
    expect(lureArc(open, ring, mouth, { ...mouth }, ahead, bulge, 1)).toBeNull();
    expect(lureArc(open, ring, mouth, { x: mouth.x - bulge, y: mouth.y }, ahead, bulge, 1)).toBeNull();
    expect(lureArc(open, ring, mouth, { x: mouth.x + bulge, y: mouth.y }, ahead, bulge, 1)).not.toBeNull();
  });

  it('bow, rider and wall all within twice the bow: no arc of a half turn bows it, and the role tells the kit\'s straight line, one whole bolt', () => {
    const { ring, bulge } = ground();
    // The bow a bow's length from the wall, aimed at it, the rider half way.
    const mouth = { x: ring.x + ring.r - bulge, y: ring.y };
    const rider = { x: mouth.x + bulge / 2, y: mouth.y };
    for (const side of [1, -1]) expect(lureArc(open, ring, mouth, rider, { x: 1, y: 0 }, bulge, side)).toBeNull();
    // In the role: the Courtier that near the wall, the rider between her and it.
    const f = fixture();
    toBurst(f);
    const body = { x: ring.x + ring.r - bulge - f.body.hurtRadius, y: ring.y };
    stage(f, body, { x: body.x + f.body.hurtRadius + bulge / 2, y: body.y });
    tick(f);
    const all = bolts(f);
    expect(all).toHaveLength(1);
    expect(all[0]).toHaveLength(1);
    const { shot, hazard } = all[0]![0]!;
    expect(shot.bent).toBeUndefined();
    expect(hazard.group).toBeUndefined();
    expect(hazard.own).toEqual({});
    expect(shot.y0).toBeCloseTo(body.y, CLOSE);
    expect(shot.y1).toBeCloseTo(body.y, CLOSE);
    expect(shot.x1).toBeCloseTo(ring.x + ring.r, CLOSE);
  });

  it('a wall of the map nearer the arc\'s side than it bows before the rider: no arc to that side, an arc to the other', () => {
    const { ring, bulge } = ground();
    const mouth = { x: ring.x - ring.r / 2, y: ring.y };
    const rider = { x: ring.x + ring.r / 2, y: ring.y };
    const ahead = { x: 1, y: 0 };
    // The arc to the left of a bolt flying east bows north (y grows down the screen): a wall just north of the line.
    const walled: Bounds = { x0: null, x1: null, y0: ring.y - most(), y1: null };
    expect(lureArc(open, ring, mouth, rider, ahead, bulge, 1)).not.toBeNull();
    expect(lureArc(walled, ring, mouth, rider, ahead, bulge, 1)).toBeNull();
    const south = lureArc(walled, ring, mouth, rider, ahead, bulge, -1)!;
    expect(south).not.toBeNull();
    for (const l of lurePieces(south, wide())) expect(l.y1).toBeGreaterThanOrEqual(walled.y0! - most());
  });
});

describe('the table of roles hands the Courtier the arc (roles.ts, rolesOn; marksman-la7.ts, the signs\' builder\'s one line, `lines: lureLines`, in the seams of Follow Her Through)', () => {
  /** The Marksman as it is built, with every land's signature, in its fight of her land. */
  const built = (strong: boolean): F => roleFixture((frame) => rolesOn(frame).Marksman!, 'Marksman', strong, LAND) as unknown as F;

  for (const strong of [false, true]) {
    it(`${strong ? 'the stronger form' : 'the plain form'}: on the role as it is built, with every seam of her signature, her burst locks as bent bolts, as many as the kit's count, each one thing by the contract's word, and they are the very lines the arc alone lays in the same scene`, () => {
      const f = built(strong);
      const faults: string[] = [];
      show(f, apart(f), () => {
        for (const fault of pieceStrays(f.state.hazards)) faults.push(`tick ${f.state.clock.tick}: ${fault}`);
      });
      const all = bolts(f);
      expect(all).toHaveLength(f.kit.burst.count);
      for (const pieces of all) {
        expect(pieces.length).toBeGreaterThan(1);
        const head = pieces[0]!.hazard;
        for (const [i, p] of pieces.entries()) {
          expect(p.hazard.pieceOf, `piece ${i} of the bolt of hazard ${head.id}`).toBe(i === 0 ? undefined : head.id);
          expect(thingOf(p.hazard)).toBe(head.id);
          // One bolt: each piece begins where the one before it ends.
          if (i > 0) expect(first(p.shot)).toEqual(last(pieces[i - 1]!.shot));
        }
      }
      expect(faults).toEqual([]);
      // The arc alone, in the same scene: the same lines, piece for piece.
      const alone = fixture(strong);
      show(alone, apart(alone));
      const lines = (x: F) => bolts(x).map((pieces) => pieces.map((p) => [p.shot.x0, p.shot.y0, p.shot.x1, p.shot.y1]));
      expect(lines(f)).toEqual(lines(alone));
    });
  }
});

// WHAT WAITED FOR ANOTHER HAND, and waits no longer (the keeper's row O2382): that on the real loop, in her
// fight of a level, her burst is bent bolts. The Land 7 team's ride holds it: tests/lands/la7/fights-ride.test.ts,
// "the Courtier's bursts are bent bolts: each bolt a thing of several pieces" (LA7.5). The todo that stood here
// is out, and its row of tests/tools/skips.list.ts with it.
