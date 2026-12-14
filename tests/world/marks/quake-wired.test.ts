// MARKS 208. THE TICKS OF THE QUAKE STOMP ON THE GROUND, IN A RIDE OF THE RULES (the debt of MARKS 201: "A
// ride test of the real Quake item stays OWED until J 103 stands under my head by a main"; J 103, 742e171d,
// stands in main 817cc4b7, merged under this head).
//
// THE PLAN (game-plan/ENEMIES-bosses.md l.280, card B3 of the Siege-Breaker Ogre: "Tell: Shockwave ring
// (FX6-8, way A, LR217) drawn as its full path: the band from 1 L out to the ring wall, centred on the Ogre
// wherever it stands, with one gap 70 degrees wide. ... Short ticks run outward along the band"; l.282: "Only
// the band hurts, and only where it is at that moment"; game-plan/ENEMIES-behaviours.md l.46, l.52;
// game-plan/GAME-PLAN-settings.md l.136, l.137; game-plan/BALANCE-feel.md l.189, "Clipping at walls is done
// after growing").
//
// Until now the ticks were held on items made BY HAND (shock-ticks.test.ts: the painter's own law, its
// numbers, its rows, its run, Reduce Motion, the hole) and the word on the rules' hazard by the rules' own
// test (tests/sim/boss/quake-ticks.test.ts). Nothing held the three together: that the item the SCENE makes
// of the rules' Quake is one the painter lays ticks on. This file does, and reads nothing by hand.
//
// THE LAW, on every land's Breaker in its own fight by the rules' own loop (tests/sim/boss/helpers.ts), the
// scene's model ticked beside it:
//   - AT EVERY TICK OF THE TELL the scene lists, on the ground, ONE item of the kind `hazard` for the
//     Quake's hazard and no `shot`: in its tell, with the word of the ticks, its places and sizes the
//     rules' printed band whole (the card's full path, about the Breaker, unmoved through the tell), `t`
//     the share of the tell that is spent, rising with every tick;
//   - the game's painter lays on that item THE TICKS and no fill: pale arrowheads of the said size at full
//     strength, in rows of the said number, each pointing outward from the Breaker, each whole inside the
//     card's band and none in the gap; the same number at every tick; the first circle farther out with
//     every tick of the tell (a guard against a green for nothing); the same item without the word wears
//     the growing fill instead (the word is what asks the ticks);
//   - AT EVERY TICK OF THE STRIKE the scene lists ONE such item, live, the word still on it, its sizes the
//     band of the rules ON THAT TICK; the painter lays NO tick on it, and the core on every place the
//     rules' band hurts on that tick and on no place farther from it than the paint is grown (and a hair);
//   - IN THE TELL AND IN THE STRIKE no paint of the mark lies beyond the face of the ring's wall as the
//     rules hold it (but for a hair): the scene says the cut where the grown mark passes the face, and the
//     painter keeps it, the ticks too; and the cut is no empty word (without it paint lies beyond).
//
// A HELD LAW, not a cure: green the day it was written (2:34 AM MT Dec 10, 2026; with the word unhooked in numbers.ts: 24 failed of 33), on the scene and the
// painter as they stand. NOT held by MARKS 208: Reduce Motion and the hole of Land 7's strip (then on hand-made
// items alone, shock-ticks.test.ts and hole.test.ts). Its reason given then, "the fixture of a Breaker's fight
// lays no stone", was WRONG and is withdrawn (MEASURED at MARKS 210: the fixture's Boggart plants its stone in
// the Smash, and the rules lay the strip once the rider stands behind it as the Quake locks; the rider of this
// file's first rides stood on the ring's middle, where no strip is laid). The look: no picture is read.
//
// MARKS 210 (the lead's mp165c: "NOT HELD (Reduce Motion on the Quake; Land 7s hole under it): ... yours to
// pick up after MARKS 209"). TWO MORE HELD LAWS, in rides of the same loop:
//   - REDUCE MOTION (game-plan/GAME-PLAN-settings.md l.103, "a steady positional step at 0%, 50% and 90% of
//     the authored tell can replace smooth travel, with the endpoint reached at the same release event"; the
//     lead's ruling of Dec 5, 2026, 4:02 PM MT: "the lead point stands at tell 0, 50 and 90 of 100, no slide,
//     no strength change"), on every land's Breaker with the SCENE's option on (SceneModel.setReduceMotion):
//     every listing of the Quake's hazard says the contract's bit at every tick and is else the listing of
//     the ride with the option off (which says the bit nowhere), and the rules' hazard is the same; in the
//     tell the painter's ticks stand at three places and no more, each the place the ticks have without the
//     bit at the data's step the tell has last reached, never inward; in the strike the painter lays what
//     it lays without the bit (the band is painted where it hurts on that tick).
//   - LAND 7'S HOLE (game-plan/boss-cards/LA7-gloaming-glade.md l.53: "left unfilled behind it, in a strip
//     ... The strip's edges are drawn with a thin ivory line, never the danger colour"; l.56: "drawn from the
//     first frame of the Quake's tell"), on the Boggart's fight with the rider put behind the stone on the
//     last tick of the rest before the Quake (the rules show the strip only where the knight can reach it):
//     at every tick of the tell and the strike the rules' shape has its hole and every listing of the
//     hazard says it, the rules' box, unmoved; the painter lays NOTHING in the hole but the ivory line (a
//     hair in from its sides: no wash, no tick, no fill, no edge), and nothing at all along its middle; no
//     tick of the mark stands in the hole, those away from it stand as on the mark without the hole, and the
//     hole is no empty word (ticks of the mark whole lie in it); in the strike the core lies where the
//     rules' holed band hurts; and each long side of the hole wears the ivory line, inside the hole and
//     beside the side, wherever that side lies in the grown band of the tick, and none beyond its grown rim.
//   Both green the day they were written (see the record, MARKS 210, for the teeth). NOT held: the ivory
//   line's breadth (hole.test.ts, by hand); the line where the ring's wall cuts it (on this ride the band
//   ends short of the wall along the strip); the stronger Boggart; Reduce Motion and the hole together.
//   THE LAST TWO ARE HELD SINCE (the keeper's row O2627, two of its three cells): the laws of the strip are
//   asked on three rides, the plain Boggart's, the stronger Boggart's (the land's first level whose Breaker
//   the data calls the stronger form; the rules' fight says so) and the plain one's with the scene's Reduce
//   Motion on (every listing says the bit). Still NOT held: the line's breadth.
//   THE LINE AT THE RING'S WALL IS HELD SINCE (O2627, its third cell): a fourth ride, the plain Boggart's,
//   waits for a stone planted in the ring's outer half (a Charge's lane's end) and puts the rider between
//   it and the wall; the Quake's band then reaches beyond the wall behind the stone. All the laws of the
//   strip are asked on it, and one more on all four rides: no ivory line beyond the wall's face but for a
//   hair, and on the fourth ride the band lies over such places (the cut is no empty word there).
//   THE EDGES' LISTING AND THE BREADTH ARE HELD SINCE (O2627, its rest): on all four rides the mark's other
//   listing, its edges (a boss's mark has no pale line: kit/addenda/029, rule 6), lays the ivory line where
//   the ground's lays it and none beyond the wall's face; and on both listings the line is as wide as the
//   mark's pale edge and no wider (numbers.ts, PICK 26). NOT held: the pale line of a holed mark of the
//   enemies at the wall (paint.ts, lineOf), and the edges' line where a box stands near (edgesLess).
// No number of the game is typed: the band is read off the rules' hazard, the ticks' sizes off numbers.ts.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { levels } from '../../../src/data/index';
import type { Hazard, HazardShape, LevelId } from '../../../src/sim/contract/index';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { REDUCE_MOTION_BIT, SHOCK_TICKS, STRIP, chevronStep, paintNumbers } from '../../../src/world/marks/numbers';
import { hazard, widths } from '../../../src/world/marks/paint';
import { packState } from '../../../src/world/marks/dev/pack-state';
import { standingStone } from '../../../src/sim/boss/breaker-la7';
import { bossBody, bossFixture, hazard as hazardOf, inside, own, rideTo, tick, warn } from '../../sim/boss/helpers';
import { reader, recorder, type Part } from './raster';
import { RIDE_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

/** The test's own: the length of a point in L, how near two numbers are one, a hair's breadth about an outline that is not asked (L). */
const POINT_L = 1 / 96;
const EPS = 1e-9;
const HAIR = 0.01;
/** The test's own: how near the face of the ring's wall a place is called beside the wall (L). */
const BESIDE = 0.25;
/** The test's own: the most ticks it waits for a thing of the fight (a limit of the test, no number of the game). */
const WAIT_LIMIT = 100_000;
/** The parts of a picture between two ticks the list is asked at. */
const ALPHAS = [0, 0.5];
const TURN = Math.PI * 2;

const n = paintNumbers();
const WORD = SHOCK_TICKS.word;
const LONG = SHOCK_TICKS.headLongL;
const ACROSS = SHOCK_TICKS.headAcrossL;
const ROWS = SHOCK_TICKS.rows;

/** An angle held to (-pi, pi]. */
const near = (a: number): number => { const v = ((a + Math.PI) % TURN + TURN) % TURN - Math.PI; return v === -Math.PI ? Math.PI : v; };

type Band = Extract<HazardShape, { kind: 'sector' }>;
interface Seen {
  /** The step of the card and the tick's count within it. */
  step: 'tell' | 'strike';
  k: number;
  /** The rules' hazard as it stands on the tick, copied. */
  rule: Hazard;
  /** The scene's ground items of that hazard at each alpha, copied; and how many `shot` items it listed for it. */
  items: WorldItem[][];
  shots: number;
  /** Every listing of that hazard of the kind `hazard` on the tick itself, copied: the ground item, its pale line, its edges. */
  every: WorldItem[];
  /** The ring's wall as the rules hold it on the tick. */
  ring: { x: number; y: number; r: number; locked: boolean };
  /** Whether the rules' fight says its boss is in the stronger form. */
  stronger: boolean;
}

function bandOf(s: HazardShape | undefined, what: string): Band {
  if (s === undefined || s.kind !== 'sector') throw new Error(`${what}: no band with a gap but ${s === undefined ? 'nothing' : `a ${s.kind}`}`);
  return s;
}

/** How a ride is asked: with the scene's Reduce Motion on; with the rider put behind the Boggart's stone as the Quake locks; of the land's first Breaker the data calls the stronger form; with that stone one planted in the ring's outer half. */
interface Ask { reduce?: boolean; shelter?: boolean; stronger?: boolean; wall?: boolean }

/** A land's Breaker in its ring (the first such fight of the land), from the Quake's first tick of the tell to its strike's last; the scene's model ticked beside the rules' loop. */
function ride(land: number, ask: Ask = {}): Seen[] {
  for (const lv of levels.find((l) => l.number === land)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && (ask.stronger !== true || x.strongerForm === true));
    if (fight < 0) continue;
    const f = bossFixture({ level: `LA${land}.${lv.level}` as LevelId });
    const model = new SceneModel();
    if (ask.reduce) model.setReduceMotion(true);
    const step = (): void => {
      tick(f);
      model.tick(f.state, []);
    };
    warn(f, fight);
    model.tick(f.state, []);
    for (let i = 0; f.state.boss!.stage !== 'fight'; i++) {
      if (i > WAIT_LIMIT) throw new Error('the ring never locked');
      step();
    }
    expect(own(f).kind).toBe('breaker');
    const quake = (): boolean => own(f).attack === 'quake' && (own(f).phase === 'tell' || own(f).phase === 'strike');
    if (ask.shelter) {
      // The last tick of a rest with a round stone standing: the rider is put behind the stone on the line
      // from the Breaker through it, half the strip's width beyond its far side, and the next attack locks.
      const stone = (): { x: number; y: number; r: number } | undefined => {
        const b = (f.state.field.barriers ?? []).find((x) => x.shape.kind === 'circle');
        return b && b.shape.kind === 'circle' ? b.shape : undefined;
      };
      // With `wall` the stone waited for is one planted in the ring's outer half (a Charge's lane's end,
      // breaker-la7.ts): the Quake's band then reaches beyond the wall behind it, and the strip ends on the wall.
      const near = (): boolean => {
        const st = stone();
        const ring = f.state.boss!.ring;
        return st !== undefined && (ask.wall !== true || (!!ring && Math.hypot(st.x - ring.x, st.y - ring.y) > ring.r / 2));
      };
      for (let i = 0; !(near() && own(f).phase === 'rest' && own(f).until - f.state.clock.tick <= 1); i++) {
        if (i > WAIT_LIMIT) throw new Error('no stone stood at the end of a rest');
        step();
      }
      const st = stone()!;
      const from = bossBody(f).pos;
      const away = Math.hypot(st.x - from.x, st.y - from.y);
      let beyond = st.r + f.data.number('boggart.lee_width_L') / 2;
      if (ask.wall) {
        // Beside the wall the strip is short: he stands midway between the stone's far side and the wall's face on that line.
        const ring = f.state.boss!.ring!;
        const ux = (st.x - from.x) / away;
        const uy = (st.y - from.y) / away;
        const bx = st.x - ring.x;
        const by = st.y - ring.y;
        const along = bx * ux + by * uy;
        const toWall = -along + Math.sqrt(Math.max(0, along * along - (bx * bx + by * by - ring.r * ring.r)));
        beyond = (st.r + toWall) / 2;
      }
      rideTo(f, { x: st.x + ((st.x - from.x) / away) * beyond, y: st.y + ((st.y - from.y) / away) * beyond });
      step();
      if (!quake()) throw new Error(`the attack after the stone's is no Quake but ${own(f).attack}`);
    }
    for (let i = 0; !quake(); i++) {
      if (i > WAIT_LIMIT) throw new Error('the Breaker never began a Quake');
      step();
    }
    const seen: Seen[] = [];
    const counts = { tell: 0, strike: 0 };
    for (let i = 0; quake(); i++) {
      if (i > WAIT_LIMIT) throw new Error('the Quake never ended');
      const phase = own(f).phase as 'tell' | 'strike';
      const rule = hazardOf(f);
      // Less the mark's listing once more as its pale edge line and as its edges over the weapons' shapes
      // (src/contracts/world.ts, WorldItem.line, WorldItem.edges): this test reads the mark ON THE GROUND.
      const all = ALPHAS.map((alpha) => model.list(f.state, alpha).filter((it) => it.id === rule.id && (it.kind === 'hazard' || it.kind === 'shot')).map((it) => structuredClone({ ...it }) as WorldItem));
      const ring = f.state.boss!.ring;
      if (!ring) throw new Error('the fight has no ring');
      seen.push({
        step: phase, k: counts[phase]++, rule: structuredClone(rule),
        items: all.map((list) => list.filter((it) => it.kind === 'hazard' && it.edges !== true && it.line !== true)),
        shots: all.reduce((sum, list) => sum + list.filter((it) => it.kind === 'shot').length, 0),
        every: all[0]!.filter((it) => it.kind === 'hazard'),
        ring: { x: ring.x, y: ring.y, r: ring.r, locked: ring.locked },
        stronger: f.state.boss!.stronger === true,
      });
      step();
    }
    return seen;
  }
  throw new Error(`land ${land} has no Breaker`);
}

const rides = new Map<string, Seen[]>();
function rideOf(land: number, ask: Ask = {}): Seen[] {
  const key = `${land} ${ask.reduce === true} ${ask.shelter === true} ${ask.stronger === true} ${ask.wall === true}`;
  let r = rides.get(key);
  if (!r) rides.set(key, (r = ride(land, ask)));
  return r;
}

/**
 * All the game's painter lays of an item, its wash too. `bare`: the sink answers the painter's three askings
 * of a box (the knight's, the maker's, a body's) with none, as a picture with no body in it does: the listing
 * with `edges` lays nothing where the sink cannot be asked (src/world/marks/paint.ts, edgesOf).
 */
function laid(it: WorldItem, bare = false): Part[] {
  const rec = recorder(POINT_L, 0);
  const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  sink.wash = (shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) => { rec.parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); };
  if (bare) {
    sink.riderBox = () => null;
    sink.laidBox = () => null;
    sink.coverBox = () => null;
  }
  hazard(it, sink);
  return rec.parts;
}

/** The same item with no word of a cut: the mark whole. */
function whole(it: WorldItem): WorldItem {
  const { paintCut: _cut, ...rest } = it as WorldItem & { paintCut?: unknown };
  return rest as WorldItem;
}

/** The ticks laid on an item: its pale triangles at full strength, each with its place about a middle. */
function ticksOf(parts: readonly Part[], mid: { x: number; y: number }): { p: Part; r: number; a: number }[] {
  return parts
    .filter((p) => p.shape === 'tri' && p.colour === n.palette.bright && p.alpha === 1)
    .map((p) => ({ p, r: Math.hypot(p.x - mid.x, p.y - mid.y), a: Math.atan2(p.y - mid.y, p.x - mid.x) }));
}

/** Places about a middle: circles a step apart from `from` to `to`, ways all round. */
function* about(mid: { x: number; y: number }, from: number, to: number, rings: number, ways: number): Generator<{ x: number; y: number; d: number; a: number }> {
  for (let i = 0; i <= rings; i++) {
    const d = from + ((to - from) * i) / rings;
    for (let j = 0; j < ways; j++) {
      const a = -Math.PI + (TURN * (j + 0.37)) / ways;
      yield { x: mid.x + Math.cos(a) * d, y: mid.y + Math.sin(a) * d, d, a };
    }
  }
}

/** How far a place about the band's middle lies outside the band (0 in it): the lesser bound, by its radii and its two sides. */
function outsideBand(b: Band, d: number, a: number): number {
  const radial = Math.max(0, b.rInner - d, d - b.rOuter);
  const over = Math.abs(near(a - b.dir)) - b.halfAngle;
  const side = over > 0 ? d * Math.sin(Math.min(over, Math.PI / 2)) : 0;
  return Math.max(radial, side);
}

/** The lands that hold a Breaker, by the data. */
const LANDS = levels.filter((l) => l.levels.some((lv) => lv.fights.some((x) => x.role === 'Breaker'))).map((l) => l.number);

describe('MARKS 208: the Quake Stomp of the rules, listed by the scene, wears the painter\'s ticks (ENEMIES-bosses.md l.280, way A)', () => {
  it('the look sample\'s land holds a Breaker', () => {
    expect(LANDS).toContain(1);
  });

  for (const land of LANDS) {
    it(`land ${land}: at every tick of the tell the scene lists one ground item of the Quake: in its tell, the word of the ticks, the card's whole path unmoved, and no shot`, () => {
      const tell = rideOf(land).filter((s) => s.step === 'tell');
      expect(tell.length).toBeGreaterThan(0);
      const first = bandOf(tell[0]!.rule.mark?.shape, 'the mark of the first tick');
      expect(tell.length).toBe(tell[0]!.rule.liveAt - (tell[0]!.rule.tellAt ?? NaN));
      let last = -1;
      for (const s of tell) {
        const at = `tell ${s.k}`;
        expect(s.rule.mark?.kind, at).toBe(WORD);
        expect(bandOf(s.rule.mark?.shape, at), at).toEqual(first);
        expect(s.shots, `${at}: a shot`).toBe(0);
        let was = last;
        for (const [a, items] of s.items.entries()) {
          expect(items.length, `${at}, alpha ${ALPHAS[a]}: the ground items`).toBe(1);
          const it = items[0]!;
          expect(it.form, at).toBe('tell');
          expect(it.mark, at).toBe(WORD);
          expect([it.x, it.y, it.size, it.size2, it.angle, it.arc], at).toEqual([first.x, first.y, first.rOuter, first.rInner, first.dir, first.halfAngle]);
          // The share of the tell that is spent: rising, never whole before the strike.
          expect(it.t, `${at}, alpha ${ALPHAS[a]}: the share`).toBeGreaterThan(was);
          expect(it.t, `${at}, alpha ${ALPHAS[a]}: the share`).toBeLessThan(1);
          was = it.t;
        }
        expect(s.items[0]![0]!.t, `${at}: the share on the tick`).toBeCloseTo(s.k / tell.length, 9);
        last = s.items[0]![0]!.t;
      }
    });

    it(`land ${land}: the painter lays the ticks on that item and no fill: pale arrowheads in rows, outward from the Breaker, whole inside the band, none in the gap, farther out with every tick`, () => {
      const tell = rideOf(land).filter((s) => s.step === 'tell');
      const band = bandOf(tell[0]!.rule.mark?.shape, 'the mark of the first tick');
      let reach = 0;
      let number = -1;
      for (const s of tell) {
        const at = `tell ${s.k}`;
        const item = whole(s.items[0]![0]!);
        const parts = laid(item);
        expect(parts.some((p) => p.colour === n.palette.core), `${at}: a fill`).toBe(false);
        const ticks = ticksOf(parts, band);
        expect(ticks.length, `${at}: the ticks`).toBeGreaterThanOrEqual(ROWS);
        expect(ticks.length % ROWS, `${at}: whole rows`).toBe(0);
        if (number < 0) number = ticks.length;
        expect(ticks.length, `${at}: as many as on the first tick`).toBe(number);
        for (const k of ticks) {
          expect(k.p.sx, at).toBeCloseTo(LONG, 9);
          expect(k.p.sy, at).toBeCloseTo(ACROSS, 9);
          expect(near(k.p.rot - k.a), `${at}: outward`).toBeCloseTo(0, 9);
          expect(k.r - LONG / 2, `${at}: clear of the band's inner side`).toBeGreaterThan(band.rInner);
          expect(k.r + LONG / 2, `${at}: clear of the band's outer side`).toBeLessThan(band.rOuter + EPS);
          // None in the gap: the whole breadth of the arrowhead's foot lies in the band's angle.
          expect(Math.abs(near(k.a - band.dir)) + Math.atan2(ACROSS / 2, k.r - LONG / 2), `${at}: in the gap`).toBeLessThan(band.halfAngle);
        }
        const out = Math.max(...ticks.map((k) => k.r));
        expect(out, `${at}: the first circle runs outward`).toBeGreaterThan(reach);
        reach = out;
      }
      // The word is what asks them: the same item without it, in the middle of the tell, wears the growing fill and no tick.
      const mid = whole(tell[Math.floor(tell.length / 2)]!.items[0]![0]!);
      const { mark: _word, ...bare } = mid as WorldItem & { mark?: string };
      const plain = laid(bare as WorldItem);
      expect(plain.some((p) => p.colour === n.palette.core)).toBe(true);
      expect(ticksOf(plain, band).length).toBe(0);
    });

    it(`land ${land}: at every tick of the strike the scene lists one live ground item, its sizes the rules' band of that tick; the painter lays no tick, and the core where that band hurts and nowhere beyond its grown edge`, () => {
      const all = rideOf(land);
      const told = bandOf(all[0]!.rule.mark?.shape, 'the mark of the first tick');
      const strike = all.filter((s) => s.step === 'strike');
      expect(strike.length).toBeGreaterThan(0);
      let reach = 0;
      for (const s of strike) {
        const at = `strike ${s.k}`;
        const band = bandOf(s.rule.shape, at);
        expect(s.rule.phase, at).toBe('live');
        expect(s.shots, `${at}: a shot`).toBe(0);
        // The band travels outward (a guard against a green for nothing).
        expect(band.rOuter, at).toBeGreaterThan(reach);
        reach = band.rOuter;
        for (const [a, items] of s.items.entries()) {
          expect(items.length, `${at}, alpha ${ALPHAS[a]}: the ground items`).toBe(1);
          const it = items[0]!;
          expect(it.form, at).toBe('live');
          expect(it.mark, at).toBe(WORD);
          expect([it.x, it.y, it.size, it.size2, it.angle, it.arc], at).toEqual([band.x, band.y, band.rOuter, band.rInner, band.dir, band.halfAngle]);
        }
        // The ticks are read on the mark whole (a mark cut at the wall is laid in cut pieces, triangles among them: the next clause).
        expect(ticksOf(laid(whole(s.items[0]![0]!)), band).length, `${at}: a tick in the strike`).toBe(0);
        const parts = laid(s.items[0]![0]!);
        const core = reader(parts.filter((p) => p.colour === n.palette.core));
        const far = n.outsetL + HAIR;
        for (const p of about(told, told.rInner - 0.5, told.rOuter + 0.5, 60, 96)) {
          // Beyond the wall's face the paint is cut: not asked here (the next clause).
          if (Math.hypot(p.x - s.ring.x, p.y - s.ring.y) > s.ring.r - HAIR) continue;
          const off = outsideBand(band, p.d, p.a);
          if (off === 0) {
            // Well inside the band (a hair from its outline is not asked).
            if (p.d - band.rInner < HAIR || band.rOuter - p.d < HAIR || (band.halfAngle - Math.abs(near(p.a - band.dir))) * p.d < HAIR) continue;
            expect(inside(s.rule.shape, p), `${at}: the test's own reading of the band`).toBe(true);
            expect(core(p.x, p.y), `${at}: no core where the band hurts, at ${p.d.toFixed(3)} L and ${p.a.toFixed(3)}`).toBeGreaterThan(0);
          } else if (off > far) {
            expect(core(p.x, p.y), `${at}: core ${off.toFixed(3)} L beyond the band, at ${p.d.toFixed(3)} L and ${p.a.toFixed(3)}`).toBe(0);
          }
        }
      }
      expect(reach).toBe(told.rOuter);
    });

    it(`land ${land}: in the tell and in the strike no paint of the mark lies beyond the face of the ring's wall, the ticks neither; and the cut is no empty word`, () => {
      const all = rideOf(land);
      const told = bandOf(all[0]!.rule.mark?.shape, 'the mark of the first tick');
      let beyondWhole = 0;
      let asked = 0;
      for (const s of all) {
        const at = `${s.step} ${s.k}`;
        expect(s.ring.locked, `${at}: the ring stands locked`).toBe(true);
        const item = s.items[0]![0]!;
        const cut = reader(laid(item));
        const uncut = reader(laid(whole(item)));
        for (const p of about(told, told.rInner, told.rOuter + n.outsetL + 0.2, 40, 96)) {
          if (Math.hypot(p.x - s.ring.x, p.y - s.ring.y) <= s.ring.r + HAIR) continue;
          asked++;
          expect(cut(p.x, p.y), `${at}: paint beyond the wall's face, at ${p.x.toFixed(3)}, ${p.y.toFixed(3)}`).toBe(0);
          if (uncut(p.x, p.y) > 0) beyondWhole++;
        }
      }
      // The Breaker stands off the ring's middle, so the card's path passes the face: places were asked, and the mark whole would have painted there.
      expect(asked).toBeGreaterThan(0);
      expect(beyondWhole).toBeGreaterThan(0);
    });
  }
});

/** A part as one word, for a list of parts to be held equal to another. */
const wordOf = (p: Part): string => [p.shape, p.x, p.y, p.sx, p.sy, p.rot, p.colour, p.alpha, p.p0, p.p1].map((v) => (typeof v === 'number' ? v.toFixed(9) : v)).join(' ');

/** The same item less the bit of Reduce Motion, at another share of its tell. */
function unreduced(it: WorldItem, t: number): WorldItem {
  return { ...it, flags: it.flags & ~REDUCE_MOTION_BIT, t };
}

describe('MARKS 210: the Quake Stomp under the scene\'s Reduce Motion (GAME-PLAN-settings.md l.103; the lead\'s ruling of Dec 5, 2026, 4:02 PM MT)', () => {
  for (const land of LANDS) {
    it(`land ${land}: with the option on every listing of the Quake's hazard says the bit at every tick and is else the listing of the ride with it off, which says it nowhere; the rules' hazard is the same`, () => {
      const plain = rideOf(land);
      const reduced = rideOf(land, { reduce: true });
      expect(reduced.length).toBe(plain.length);
      const less = (it: WorldItem): WorldItem => ({ ...it, flags: it.flags & ~REDUCE_MOTION_BIT });
      for (const [i, s] of reduced.entries()) {
        const at = `${s.step} ${s.k}`;
        const p = plain[i]!;
        expect([s.step, s.k], at).toEqual([p.step, p.k]);
        expect(s.rule, `${at}: the rules' hazard`).toEqual(p.rule);
        // The ground item, its pale line and its edges: more than one listing, each with the bit.
        expect(s.every.length, `${at}: the listings`).toBeGreaterThan(1);
        for (const it of s.every) expect(it.flags & REDUCE_MOTION_BIT, `${at}: the bit on a listing`).toBe(REDUCE_MOTION_BIT);
        for (const it of p.every) expect(it.flags & REDUCE_MOTION_BIT, `${at}: the bit with the option off`).toBe(0);
        expect(s.every.map(less), `${at}: the listings less the bit`).toEqual(p.every);
        expect(s.items.map((list) => list.map(less)), `${at}: the ground items less the bit`).toEqual(p.items);
      }
    });

    it(`land ${land}: in the tell the painter's ticks stand at three places and no more, each the place of the ticks without the bit at the data's step the tell has last reached, never inward; in the strike the painter lays what it lays without the bit`, () => {
      const reduced = rideOf(land, { reduce: true });
      const tell = reduced.filter((s) => s.step === 'tell');
      const band = bandOf(tell[0]!.rule.mark?.shape, 'the mark of the first tick');
      const number = ticksOf(laid(whole(rideOf(land)[0]!.items[0]![0]!)), band).length;
      expect(number).toBeGreaterThanOrEqual(ROWS);
      const stood: number[] = [];
      for (const s of tell) {
        const at = `tell ${s.k}`;
        const item = whole(s.items[0]![0]!);
        const ticks = ticksOf(laid(item), band);
        expect(ticks.length, `${at}: as many as with the option off`).toBe(number);
        // The same ticks as the item wears without the bit at the step its share has reached.
        const step = chevronStep(item.t);
        expect(step, `${at}: the step`).toBeLessThanOrEqual(item.t);
        expect(ticks.map((k) => wordOf(k.p)), `${at}: the ticks at the step ${step}`).toEqual(ticksOf(laid(unreduced(item, step)), band).map((k) => wordOf(k.p)));
        const out = Math.max(...ticks.map((k) => k.r));
        if (stood.length === 0 || Math.abs(out - stood[stood.length - 1]!) > EPS) {
          if (stood.length > 0) expect(out, `${at}: a step inward`).toBeGreaterThan(stood[stood.length - 1]!);
          stood.push(out);
        }
      }
      expect(stood.length, 'the places the first circle stands at through the tell').toBe(3);
      // A guard against a green for nothing: without the bit the same items' ticks stand at more places than three.
      const free = new Set(tell.map((s) => Math.max(...ticksOf(laid(unreduced(whole(s.items[0]![0]!), s.items[0]![0]!.t)), band).map((k) => k.r)).toFixed(6)));
      expect(free.size).toBe(tell.length);
      const strike = reduced.filter((s) => s.step === 'strike');
      expect(strike.length).toBeGreaterThan(0);
      for (const s of strike) {
        const item = s.items[0]![0]!;
        expect(item.flags & REDUCE_MOTION_BIT, `strike ${s.k}`).toBe(REDUCE_MOTION_BIT);
        expect(laid(item).map(wordOf), `strike ${s.k}: the paint with the bit and without`).toEqual(laid(unreduced(item, item.t)).map(wordOf));
      }
    });
  }
});

/** The land whose Breaker plants the stone the strip lies behind (src/sim/boss/breaker-la7.ts): read, not typed. */
const STONE_LAND = standingStone().land;

type HoleSaid = NonNullable<WorldItem['hole']>;

/** A place by a said hole's own measures: along its length from its middle, across it; and how deep it lies in the rectangle (under nought: outside). */
function byHole(h: HoleSaid, x: number, y: number): { u: number; v: number; deep: number } {
  const mx = (h.x + h.x2) / 2;
  const my = (h.y + h.y2) / 2;
  const u = (x - mx) * Math.cos(h.angle) + (y - my) * Math.sin(h.angle);
  const v = -(x - mx) * Math.sin(h.angle) + (y - my) * Math.cos(h.angle);
  return { u, v, deep: Math.min(h.size2 - Math.abs(u), h.size - Math.abs(v)) };
}

/** The place of a said hole at so far along its length from its middle and so far across. */
function inHole(h: HoleSaid, u: number, v: number): { x: number; y: number } {
  return { x: (h.x + h.x2) / 2 + Math.cos(h.angle) * u - Math.sin(h.angle) * v, y: (h.y + h.y2) / 2 + Math.sin(h.angle) * u + Math.cos(h.angle) * v };
}

/** The same item with no word of a hole. */
function unholed(it: WorldItem): WorldItem {
  const { hole: _hole, ...rest } = it as WorldItem & { hole?: unknown };
  return rest as WorldItem;
}

/** The rides the laws of the strip are asked on (the keeper's row O2627): the plain Boggart's; the stronger Boggart's; the plain one's under the scene's Reduce Motion; the plain one's with the stone beside the ring's wall. */
const HOLE_RIDES: { name: string; ask: Ask }[] = [
  { name: '', ask: {} },
  { name: ', THE STRONGER BOGGART', ask: { stronger: true } },
  { name: ', REDUCE MOTION AND THE STRIP TOGETHER', ask: { reduce: true } },
  { name: ', THE STONE BESIDE THE RING\'S WALL', ask: { wall: true } },
];

describe.each(HOLE_RIDES)('MARKS 210: the strip behind the Boggart\'s stone, the hole of the Quake\'s mark, in the rules\' ride (LA7-gloaming-glade.md l.53, l.56)$name', ({ ask }) => {
  /** The steps of the grid a hole is looked at by, along and across: the test's own. */
  const ALONG = 48;
  const CROSS = 24;
  const sheltered = (): Seen[] => rideOf(STONE_LAND, { shelter: true, ...ask });
  const holeOf = (s: Seen): HoleSaid => {
    const h = s.items[0]![0]!.hole;
    if (!h) throw new Error(`${s.step} ${s.k}: the ground item says no hole`);
    return h;
  };

  it('the land of the stone holds a Breaker, and its ride with the rider behind the stone has a tell and a strike', () => {
    expect(LANDS).toContain(STONE_LAND);
    const all = sheltered();
    expect(all.filter((s) => s.step === 'tell').length).toBeGreaterThan(0);
    expect(all.filter((s) => s.step === 'strike').length).toBeGreaterThan(0);
    // The ride is the one asked: the rules' fight says the stronger form, and every listing the bit of Reduce Motion, where asked and nowhere else.
    for (const s of all) {
      expect(s.stronger, `${s.step} ${s.k}: the stronger form`).toBe(ask.stronger === true);
      for (const it of [...s.every, ...s.items.flat()]) expect((it.flags & REDUCE_MOTION_BIT) !== 0, `${s.step} ${s.k}: the bit of Reduce Motion`).toBe(ask.reduce === true);
    }
  });

  it('at every tick of the tell and the strike the rules\' shape has its hole, and every listing of the hazard says it: the rules\' box, the same from the first tick to the last', () => {
    const all = sheltered();
    const first = holeOf(all[0]!);
    expect(first.size).toBeGreaterThan(0);
    // Along the strip the hole is longer than it is wide, but beside the wall, where the strip is as short as the room behind the stone.
    if (ask.wall === true) expect(first.size2).toBeGreaterThan(0);
    else expect(first.size2).toBeGreaterThan(first.size);
    for (const s of all) {
      const at = `${s.step} ${s.k}`;
      const shape = s.rule.shape;
      if (shape.kind !== 'holed') throw new Error(`${at}: the rules' shape is a ${shape.kind}, no shape with a hole`);
      expect(s.every.length, `${at}: the listings`).toBeGreaterThan(1);
      for (const it of [...s.every, ...s.items.flat()]) expect(it.hole, `${at}: the hole said`).toEqual(first);
      const box = shape.hole;
      expect([(first.x + first.x2) / 2, (first.y + first.y2) / 2], `${at}: the middle`).toEqual([expect.closeTo(box.x, 9), expect.closeTo(box.y, 9)]);
      expect(first.size, `${at}: half the breadth`).toBeCloseTo(box.w, 9);
      expect(first.size2, `${at}: half the length`).toBeCloseTo(Math.hypot(box.hx, box.hy), 9);
      expect(Math.cos(first.angle) * box.hx + Math.sin(first.angle) * box.hy, `${at}: the way of its length`).toBeCloseTo(first.size2, 9);
    }
  });

  it('the painter lays nothing in the hole but the ivory line: a hair in from its sides no wash, no tick, no fill and no edge, in the tell and in the strike; and along its middle nothing at all', () => {
    let asked = 0;
    let washedWhole = 0;
    for (const s of sheltered()) {
      const at = `${s.step} ${s.k}`;
      const h = holeOf(s);
      const item = s.items[0]![0]!;
      const parts = laid(item);
      const danger = reader(parts.filter((p) => p.colour !== STRIP.line));
      const ivory = reader(parts.filter((p) => p.colour === STRIP.line));
      const uncut = reader(laid(unholed(item)));
      for (let i = 0; i <= ALONG; i++) {
        const u = (h.size2 - HAIR) * ((2 * i) / ALONG - 1);
        for (let j = 0; j <= CROSS; j++) {
          const v = (h.size - HAIR) * ((2 * j) / CROSS - 1);
          const p = inHole(h, u, v);
          asked++;
          expect(danger(p.x, p.y), `${at}: paint of the mark in the hole, ${u.toFixed(3)} L along and ${v.toFixed(3)} L across`).toBe(0);
          if (uncut(p.x, p.y) > 0) washedWhole++;
        }
        const mid = inHole(h, u, 0);
        expect(ivory(mid.x, mid.y), `${at}: the line on the hole's middle, ${u.toFixed(3)} L along`).toBe(0);
      }
    }
    // The hole is no empty word: the mark without it paints there.
    expect(asked).toBeGreaterThan(0);
    expect(washedWhole).toBeGreaterThan(0);
  });

  it('in the tell no tick of the mark stands in the hole, the ticks away from it stand as on the mark without the hole, and ticks of the mark without the hole lie in it', () => {
    const all = sheltered();
    const tell = all.filter((s) => s.step === 'tell');
    const band = bandOf(tell[0]!.rule.mark?.shape, 'the mark of the first tick');
    let met = 0;
    let kept = 0;
    for (const s of tell) {
      const at = `tell ${s.k}`;
      const h = holeOf(s);
      const item = whole(s.items[0]![0]!);
      const cut = laid(item);
      const laidCut = reader(cut.filter((p) => p.colour !== STRIP.line));
      const words = new Set(cut.map(wordOf));
      for (const k of ticksOf(laid(unholed(item)), band)) {
        const deep = byHole(h, k.p.x, k.p.y).deep;
        if (deep > HAIR) {
          met++;
          expect(laidCut(k.p.x, k.p.y), `${at}: a tick in the hole`).toBe(0);
        } else if (deep < -LONG) {
          kept++;
          expect(words.has(wordOf(k.p)), `${at}: a tick away from the hole, ${(-deep).toFixed(3)} L off it`).toBe(true);
        }
      }
      for (const k of ticksOf(cut, band)) expect(byHole(h, k.p.x, k.p.y).deep, `${at}: the middle of a whole tick`).toBeLessThan(HAIR);
    }
    expect(met, 'ticks of the mark without the hole that lie in it').toBeGreaterThan(0);
    expect(kept, 'ticks away from the hole').toBeGreaterThan(0);
  });

  it('in the strike the core lies where the rules\' holed band hurts on that tick, beside the hole too', () => {
    const all = sheltered();
    const told = bandOf(all[0]!.rule.mark?.shape, 'the mark of the first tick');
    let beside = 0;
    for (const s of all.filter((x) => x.step === 'strike')) {
      const at = `strike ${s.k}`;
      const h = holeOf(s);
      const shape = s.rule.shape;
      if (shape.kind !== 'holed') throw new Error(`${at}: no shape with a hole`);
      const band = bandOf(shape.of, at);
      const core = reader(laid(s.items[0]![0]!).filter((p) => p.colour === n.palette.core));
      for (const p of about(told, told.rInner - 0.5, told.rOuter + 0.5, 60, 96)) {
        if (Math.hypot(p.x - s.ring.x, p.y - s.ring.y) > s.ring.r - HAIR) continue;
        if (outsideBand(band, p.d, p.a) !== 0) continue;
        if (p.d - band.rInner < HAIR || band.rOuter - p.d < HAIR || (band.halfAngle - Math.abs(near(p.a - band.dir))) * p.d < HAIR) continue;
        const deep = byHole(h, p.x, p.y).deep;
        if (Math.abs(deep) < HAIR) continue;
        expect(inside(shape, p), `${at}: the rules' own reading`).toBe(deep < 0);
        if (deep > 0) expect(core(p.x, p.y), `${at}: core in the hole`).toBe(0);
        else {
          expect(core(p.x, p.y), `${at}: no core where the band hurts, at ${p.d.toFixed(3)} L and ${p.a.toFixed(3)}`).toBeGreaterThan(0);
          if (deep > -h.size) beside++;
        }
      }
    }
    expect(beside, 'places of the band within the hole\'s half breadth of it').toBeGreaterThan(0);
  });

  it('each long side of the hole wears the ivory line, inside the hole and beside the side, where the side lies in the grown band of the tick; none beyond the band\'s grown rim; and the line is ivory, no colour of the mark', () => {
    for (const c of [n.palette.rim, n.palette.core, n.palette.fill, n.palette.bright]) expect(STRIP.line).not.toBe(c);
    let lined = 0;
    let bare = 0;
    for (const s of sheltered()) {
      const at = `${s.step} ${s.k}`;
      const h = holeOf(s);
      const shape = s.rule.shape;
      if (shape.kind !== 'holed') throw new Error(`${at}: no shape with a hole`);
      // The band the paint is grown from: the printed band whole in the tell, the band of the tick in the strike.
      const band = bandOf(s.step === 'tell' ? s.rule.mark?.shape : shape.of, at);
      const ivory = reader(laid(s.items[0]![0]!).filter((p) => p.colour === STRIP.line));
      for (const side of [-1, 1]) {
        for (let i = 0; i <= ALONG * 4; i++) {
          const u = (h.size2 - HAIR) * ((2 * i) / (ALONG * 4) - 1);
          // On the side itself, and half a hair inside it.
          const on = inHole(h, u, side * h.size);
          const p = inHole(h, u, side * (h.size - HAIR / 2));
          if (Math.hypot(on.x - s.ring.x, on.y - s.ring.y) > s.ring.r - HAIR) continue;
          const d = Math.hypot(on.x - band.x, on.y - band.y);
          const a = Math.atan2(on.y - band.y, on.x - band.x);
          // Asked where the side lies in the band's own angle (there the way to the band is along the radius alone), a hair from its two sides.
          if ((band.halfAngle - Math.abs(near(a - band.dir))) * d < n.outsetL + HAIR) continue;
          const off = Math.max(0, band.rInner - d, d - band.rOuter);
          if (off < n.outsetL - HAIR) {
            lined++;
            expect(ivory(p.x, p.y), `${at}: no ivory line on a side in the mark, ${u.toFixed(3)} L along, ${off.toFixed(3)} L off the band`).toBeGreaterThan(0);
          } else if (off > n.outsetL + HAIR) {
            bare++;
            expect(ivory(p.x, p.y), `${at}: an ivory line ${off.toFixed(3)} L off the band, ${u.toFixed(3)} L along`).toBe(0);
          }
        }
      }
    }
    expect(lined, 'places of a side in the mark').toBeGreaterThan(0);
    expect(bare, 'places of a side beyond the grown rim').toBeGreaterThan(0);
  });

  it('where the ring\'s wall cuts a long side of the hole the ivory line ends at the wall\'s face: none beyond it but for a hair; and on the ride with the stone beside the wall the band lies over such places', () => {
    let beyond = 0;
    let banded = 0;
    for (const s of sheltered()) {
      const at = `${s.step} ${s.k}`;
      const h = holeOf(s);
      const shape = s.rule.shape;
      if (shape.kind !== 'holed') throw new Error(`${at}: no shape with a hole`);
      const band = bandOf(s.step === 'tell' ? s.rule.mark?.shape : shape.of, at);
      const ivory = reader(laid(s.items[0]![0]!).filter((p) => p.colour === STRIP.line));
      for (const side of [-1, 1]) {
        for (let i = 0; i <= ALONG * 4; i++) {
          const u = (h.size2 - HAIR) * ((2 * i) / (ALONG * 4) - 1);
          const on = inHole(h, u, side * h.size);
          const p = inHole(h, u, side * (h.size - HAIR / 2));
          // A place of the side, and the place half a hair inside it, both beyond the wall's face by a hair.
          if (Math.min(Math.hypot(on.x - s.ring.x, on.y - s.ring.y), Math.hypot(p.x - s.ring.x, p.y - s.ring.y)) < s.ring.r + HAIR) continue;
          beyond++;
          expect(ivory(p.x, p.y), `${at}: an ivory line beyond the wall's face, ${u.toFixed(3)} L along`).toBe(0);
          expect(ivory(on.x, on.y), `${at}: an ivory line on the side beyond the wall's face, ${u.toFixed(3)} L along`).toBe(0);
          // Whether the band lies over the place, as the law above reckons it: there a line would stand but for the wall.
          const d = Math.hypot(on.x - band.x, on.y - band.y);
          const a = Math.atan2(on.y - band.y, on.x - band.x);
          if ((band.halfAngle - Math.abs(near(a - band.dir))) * d < n.outsetL + HAIR) continue;
          if (Math.max(0, band.rInner - d, d - band.rOuter) < n.outsetL - HAIR) banded++;
        }
      }
    }
    if (ask.wall === true) {
      expect(beyond, 'places of a side beyond the wall\'s face').toBeGreaterThan(0);
      expect(banded, 'of them, places the band lies over').toBeGreaterThan(0);
    }
  });

  it('the mark\'s other listing, its edges, lays the ivory line where the ground\'s listing lays it and none beyond the wall\'s face', () => {
    let lined = 0;
    let beyond = 0;
    for (const s of sheltered()) {
      const at = `${s.step} ${s.k}`;
      const h = holeOf(s);
      const ground = reader(laid(s.items[0]![0]!).filter((p) => p.colour === STRIP.line));
      // A boss's mark is listed once more as its edges alone, never as its pale line (kinds.ts, isLined).
      const others = s.every.filter((it) => it.line === true || it.edges === true);
      expect(others.map((it) => (it.edges === true ? 'edges' : 'line')).sort(), `${at}: the other listings`).toEqual(['edges']);
      for (const other of others) {
        const what = 'edges';
        const ivory = reader(laid(other, true).filter((p) => p.colour === STRIP.line));
        for (const side of [-1, 1]) {
          for (let i = 0; i <= ALONG * 4; i++) {
            const u = (h.size2 - HAIR) * ((2 * i) / (ALONG * 4) - 1);
            // Half a hair inside the side, where the laws above read the line.
            const p = inHole(h, u, side * (h.size - HAIR / 2));
            if (ground(p.x, p.y) > 0) {
              lined++;
              expect(ivory(p.x, p.y), `${at}: the listing of the ${what} lays no ivory line where the ground's lays one, ${u.toFixed(3)} L along`).toBeGreaterThan(0);
            }
            if (Math.hypot(p.x - s.ring.x, p.y - s.ring.y) < s.ring.r + HAIR) continue;
            beyond++;
            expect(ivory(p.x, p.y), `${at}: the listing of the ${what} lays an ivory line beyond the wall's face, ${u.toFixed(3)} L along`).toBe(0);
          }
        }
      }
    }
    expect(lined, 'places where the ground\'s listing lays the line').toBeGreaterThan(0);
    if (ask.wall === true) expect(beyond, 'places of a side beyond the wall\'s face, on the edges').toBeGreaterThan(0);
  });

  it('the ivory line is as wide as the mark\'s pale edge and no wider, on the ground\'s listing and on the edges\', beside the ring\'s wall too', () => {
    // The line's width is the mark's own pale edge (numbers.ts, PICK 26; LA7 l.53: "a thin ivory line").
    const LINE = widths(n, POINT_L, true, 0).pale;
    let asked = 0;
    let beside = 0;
    for (const s of sheltered()) {
      const at = `${s.step} ${s.k}`;
      const h = holeOf(s);
      const listings: [string, Part[]][] = [['ground', laid(s.items[0]![0]!)]];
      for (const it of s.every) if (it.edges === true) listings.push(['edges', laid(it, true)]);
      for (const [what, parts] of listings) {
        const ivory = reader(parts.filter((p) => p.colour === STRIP.line));
        for (const side of [-1, 1]) {
          for (let i = 0; i <= ALONG * 4; i++) {
            const u = (h.size2 - HAIR) * ((2 * i) / (ALONG * 4) - 1);
            // Half a hair inside the side, where the laws above read the line.
            const p = inHole(h, u, side * (h.size - HAIR / 2));
            if (ivory(p.x, p.y) === 0) continue;
            // Half a hair deeper in the hole than the line is wide: nothing.
            const past = inHole(h, u, side * (h.size - LINE - HAIR / 2));
            expect(ivory(past.x, past.y), `${at}: the ${what}'s ivory line is wider than the mark's pale edge, ${u.toFixed(3)} L along`).toBe(0);
            // Half a hair short of its breadth: the line, where that place lies inside the wall's face by a hair.
            const deep = inHole(h, u, side * (h.size - LINE + HAIR / 2));
            const off = s.ring.r - Math.hypot(deep.x - s.ring.x, deep.y - s.ring.y);
            if (off < HAIR) continue;
            asked++;
            if (off < BESIDE) beside++;
            expect(ivory(deep.x, deep.y), `${at}: the ${what}'s ivory line is thinner than the mark's pale edge, ${u.toFixed(3)} L along`).toBeGreaterThan(0);
          }
        }
      }
    }
    expect(asked, 'places where the line\'s breadth is asked').toBeGreaterThan(0);
    if (ask.wall === true) expect(beside, 'of them, places beside the wall').toBeGreaterThan(0);
  });
});

/** The Quake as the dev page keeps it: one tick of the tell and one of the strike, each the rules' hazard whole. */
interface Kept { tell: { k: number; hazard: Hazard }; strike: { k: number; hazard: Hazard } }
/** A hazard's places and ticks, as the page's lay moves them. */
interface Moved { ownerId: number; shape: { of: { x: number; y: number }; hole: { x: number; y: number } }; mark: { shape: { x: number; y: number }; from: number }; liveAt: number; endAt: number; tellAt: number }

describe('MARKS 210: the dev page\'s Quake with its strip is the rules\' own (rows O2625, O2626: the picture\'s lay)', () => {
  const kept = (): Kept => JSON.parse(readFileSync(new URL('../../../src/world/marks/dev/quake-strip.json', import.meta.url), 'utf8')) as Kept;
  const stepOf = (step: 'tell' | 'strike', k: number): Seen => {
    const s = rideOf(STONE_LAND, { shelter: true }).find((x) => x.step === step && x.k === k);
    if (!s) throw new Error(`the ride has no ${step} ${k}`);
    return s;
  };

  it('the kept file holds the rules\' hazard of the plain sheltered ride at its two ticks, to the bit; and the strike\'s band lies over the strip there', () => {
    const file = kept();
    for (const step of ['tell', 'strike'] as const) expect(file[step].hazard, step).toEqual(stepOf(step, file[step].k).rule);
    const live = file.strike.hazard.shape;
    if (live.kind !== 'holed') throw new Error('the kept strike has no hole');
    const band = bandOf(live.of, 'the kept strike');
    const near = Math.hypot(live.hole.x - band.x, live.hole.y - band.y) - Math.hypot(live.hole.hx, live.hole.hy);
    expect(band.rInner).toBeGreaterThan(near);
  });

  it.each(['tell', 'live'] as const)('the lay `quake` with the marks at %s lays that hazard alone, moved whole so that the rider stands in the strip\'s middle, at the page\'s tick; and the scene lists it with the ride\'s hole', (marks) => {
    const step = marks === 'live' ? 'strike' : 'tell';
    const want = kept()[step];
    const { state, tick: now } = packState({ land: `LA${STONE_LAND}`, pack: 'none', marks, lay: 'quake' }, 16 / 9);
    expect(state.hazards).toHaveLength(1);
    const h = state.hazards[0]!;
    const moved = structuredClone(want.hazard) as unknown as Moved & { id: number };
    const dx = state.rider.pos.x - moved.shape.hole.x;
    const dy = state.rider.pos.y - moved.shape.hole.y;
    const dt = now - ((marks === 'live' ? moved.liveAt : moved.tellAt) + want.k);
    for (const at of [moved.shape.of, moved.shape.hole, moved.mark.shape]) {
      at.x += dx;
      at.y += dy;
    }
    moved.liveAt += dt;
    moved.endAt += dt;
    moved.tellAt += dt;
    moved.mark.from += dt;
    // No body of the page made it (as every mark of that page).
    moved.ownerId = -1;
    moved.id = h.id;
    expect(h).toEqual(moved);
    const model = new SceneModel();
    state.clock.tick = 0;
    model.tick(state, []);
    state.clock.tick = now;
    model.tick(state, []);
    const items = model.list(state, 0).filter((it) => it.id === h.id && it.kind === 'hazard' && it.edges !== true && it.line !== true);
    expect(items).toHaveLength(1);
    const hole = items[0]!.hole;
    const ridden = stepOf(step, want.k).items[0]![0]!.hole;
    if (!hole || !ridden) throw new Error('no hole said');
    expect(hole.size).toBeCloseTo(ridden.size, 9);
    expect(hole.size2).toBeCloseTo(ridden.size2, 9);
  });
});
