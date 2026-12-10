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
// painter as they stand. NOT held here: Reduce Motion and the hole of Land 7's strip (shock-ticks.test.ts,
// by hand: the fixture of a Breaker's fight lays no stone); the look (no picture is read).
// No number of the game is typed: the band is read off the rules' hazard, the ticks' sizes off numbers.ts.
import { describe, expect, it, vi } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { levels } from '../../../src/data/index';
import type { Hazard, HazardShape, LevelId } from '../../../src/sim/contract/index';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { SHOCK_TICKS, paintNumbers } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { bossFixture, hazard as hazardOf, inside, own, tick, warn } from '../../sim/boss/helpers';
import { reader, recorder, type Part } from './raster';
import { RIDE_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

/** The test's own: the length of a point in L, how near two numbers are one, a hair's breadth about an outline that is not asked (L). */
const POINT_L = 1 / 96;
const EPS = 1e-9;
const HAIR = 0.01;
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
  /** The ring's wall as the rules hold it on the tick. */
  ring: { x: number; y: number; r: number; locked: boolean };
}

function bandOf(s: HazardShape | undefined, what: string): Band {
  if (s === undefined || s.kind !== 'sector') throw new Error(`${what}: no band with a gap but ${s === undefined ? 'nothing' : `a ${s.kind}`}`);
  return s;
}

/** A land's Breaker in its ring (the first such fight of the land), from the Quake's first tick of the tell to its strike's last; the scene's model ticked beside the rules' loop. */
function ride(land: number): Seen[] {
  for (const lv of levels.find((l) => l.number === land)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker');
    if (fight < 0) continue;
    const f = bossFixture({ level: `LA${land}.${lv.level}` as LevelId });
    const model = new SceneModel();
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
        ring: { x: ring.x, y: ring.y, r: ring.r, locked: ring.locked },
      });
      step();
    }
    return seen;
  }
  throw new Error(`land ${land} has no Breaker`);
}

const rides = new Map<number, Seen[]>();
function rideOf(land: number): Seen[] {
  let r = rides.get(land);
  if (!r) rides.set(land, (r = ride(land)));
  return r;
}

/** All the game's painter lays of an item, its wash too. */
function laid(it: WorldItem): Part[] {
  const rec = recorder(POINT_L, 0);
  const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  sink.wash = (shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) => { rec.parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); };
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
