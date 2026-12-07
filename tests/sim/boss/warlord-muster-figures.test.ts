/**
 * O1774, the figures of the Muster Line's row (the lead's yes of Dec 6, 2026, 3:19 PM MT to the scene
 * builder's muster row: "for each guard that shows, the data id of its look and its place"; the contract's
 * key `Hazard.figures`, src/sim/contract/types.ts, and its guard figureStrays, src/sim/contract/figures.ts).
 * The plan, game-plan/ENEMIES-bosses.md, card W4:
 *   l.522, the Tell: "Six spectral guards form side by side in one straight row along the wall behind the
 *   Warlord, at right angles to the march. The row is 1.2 L deep from front to back, reaches from wall to
 *   wall of the ring wherever it stands, and has one gap 2.1 L wide."
 *   l.524, the Strike: "the row of six spectral guards in the land's guard looks ... marches broadside
 *   across the whole ring at Run and fades at the far wall. ... The guards stand evenly spaced outside the
 *   gap ...; where the round wall cuts the row short, those beyond the wall do not show. ... They are a
 *   formation effect, not helpers, and they do not count toward the cap."
 *
 * What is held here, of the rules alone (no picture is read): from the first tick of its tell to its end
 * each of the two hazards of a Muster Line says its side's figures;
 *   - each figure wears one of the land's guards (the roster's bodies of the role's three behaviours), by
 *     the catalogue's id;
 *   - all the figures of a tick stand on one straight line across the march: in the tell the middle line of
 *     the row as it stands whole at the start wall, the card's depth inside it; in the strike the row's
 *     middle line as it marches, and at the far wall the same;
 *   - the row has as many places as the Warlord's guards at full count (six), shared between the two sides
 *     of the gap as their floors are long, and each side's stand evenly over its own floor from the aisle's
 *     edge to the wall, so that all six show where the row is widest; a side's list runs from the aisle
 *     outward;
 *   - a place whose body would reach beyond the round wall does not show, every other does;
 *   - where all six show, the land's three guards stand twice each;
 *   - nothing else is written: no helper is called for a figure and no hazard but the row's says the key.
 * The rider is put at other places of the ring from loop to loop, so that the aisle lies at other places.
 * Before the cure no hazard of the Muster Line said the key.
 */
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT). Its ground: each test rides one fixture through its Muster Lines, a few
// seconds alone; a whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });
import { rosters } from '../../../src/data/index';
import { figureStrays } from '../../../src/sim/contract/index';
import type { Hazard, HazardFigure } from '../../../src/sim/contract/index';
import { bodyIdOf } from '../../../src/sim/boss/kit';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { unitOf } from '../../../src/sim/boss/role';
import { bodyDef } from '../../../src/sim/enemies/bodies';
import { NEAR, rideTo, roleFixture, tick } from './role-helpers';

/** As many ticks as tests/sim/boss/warlord-muster-mark.test.ts rides its Muster Lines: a limit of the test. */
const RIDE_TICKS = 9000;
/**
 * Where the rider is put, loop by loop: the ring's middle, then places a share of the ring's radius from it
 * (`share`) at a turn about it (`turn`, in quarter turns). Conditions of the test, no numbers of the game.
 */
const PLACES: readonly { share: number; turn: number }[] = [
  { share: 0, turn: 0 }, { share: 0.5, turn: 0 }, { share: 0.5, turn: 1 }, { share: 0.5, turn: 2 }, { share: 0.5, turn: 3 },
  { share: 0.8, turn: 0.5 }, { share: 0.8, turn: 1.5 }, { share: 0.8, turn: 2.5 }, { share: 0.8, turn: 3.5 },
];

/** One place of the row as the plan's words give it: its side, its turn from the aisle outward, how far out, whose walk. */
interface Place { side: number; turn: number; out: number; body: string; radius: number }

describe('W4 Muster Line: the figures of the row, each side\'s hazard its own guards (O1774; ENEMIES-bosses.md l.522, l.524)', () => {
  it('from the tell\'s first tick to the row\'s end each side says its figures: the land\'s guards, evenly spaced outside the gap on one line across the march, those beyond the round wall not shown', () => {
    const f = roleFixture<WarlordKit>(warlord, 'Warlord', true);
    const ring = f.fight.ring!;
    const m = f.kit.muster;
    const land = f.state.meta.level.land;
    // The land's guards, in the order of the role's three behaviours (warlord.ts, GUARDS; l.105, l.477).
    const roster = rosters.find((l) => l.number === land)!;
    const looks = f.kit.guards.map((behaviour) => {
      const body = roster.bodies.find((b) => b.fields['Behaviour']?.raw === behaviour)!;
      const id = bodyIdOf(f.data, land, body.name);
      return { id, radius: bodyDef(f.data, id, 'helper').radius };
    });
    expect(looks.length, 'the land\'s guards').toBe(f.kit.guards.length);
    // "Six spectral guards" (l.522): the Warlord's guards at full count, as many of each as the cap gives.
    const six = f.kit.perGuard * f.kit.guards.length;
    const seen = { musters: 0, tellTicks: 0, liveTicks: 0, figures: 0, tellFigures: 0, most: 0, all: 0, hidden: 0, none: 0, bare: 0, quiet: 0 };
    const first = new Set<number>();
    let before = -Infinity;
    for (let t = 0; t < RIDE_TICKS; t++) {
      const own = warlordOwn(f.fight);
      // Between two Muster Lines the rider is put at the loop's place; while one is told or marches he stays.
      if (own.attack !== 'muster') {
        const place = PLACES[own.loop % PLACES.length]!;
        const way = unitOf((place.turn * Math.PI) / 2);
        rideTo(f, { x: ring.x + way.x * ring.r * place.share, y: ring.y + way.y * ring.r * place.share });
      }
      // A figure is no helper (l.524): on a tick of the Muster Line the role calls none and nothing is spawned.
      const called = f.calls.helpers.length + f.calls.spawned.length;
      tick(f);
      const now = f.state.clock.tick;
      if (own.attack === 'muster') {
        expect(f.calls.helpers.length + f.calls.spawned.length, `tick ${now}: a figure is no helper`).toBe(called);
        seen.quiet += 1;
      }
      // The form of the key, as the bed asks it of every ride (figures.ts).
      expect(figureStrays(f.state.hazards), `tick ${now}`).toEqual([]);
      const of: Hazard[] = f.state.hazards.filter((h) => h.owner === 'boss' && h.attack === m.name && h.phase !== 'spent');
      // No hazard but a Muster Line's says the key (a spent row, until it is swept, keeps its last word).
      for (const h of f.state.hazards) if (h.attack !== m.name) expect(h.figures, `tick ${now}: hazard ${h.id} (${h.attack}) is no row`).toBeUndefined();
      if (of.length === 0) continue;
      const mine = warlordOwn(f.fight);
      const u = unitOf(mine.aim);
      expect(of.length, `tick ${now}: the two sides of a Muster Line`).toBe(2);
      const live = of[0]!.phase === 'live';
      if (!first.has(of[0]!.id)) {
        first.add(of[0]!.id);
        seen.musters += 1;
        before = -Infinity;
      }
      if (live) seen.liveTicks += 1;
      else seen.tellTicks += 1;
      // The row's middle line along the march, from the ring's middle. In the tell the row stands whole at
      // the start wall, the card's depth inside it (l.522 "along the wall behind the Warlord", "1.2 L deep
      // from front to back"). In the strike its front has marched from the start wall at the card's pace
      // (l.524); the guards stand where they formed until the row's front has gone the card's depth, then
      // on its middle line. One tick's march is the hair of this reading: which end of a tick the front is
      // read at is the role's.
      const liveAt = of[0]!.liveAt;
      const endAt = of[0]!.endAt;
      const perTick = (ring.r + ring.r) / Math.max(1, endAt - liveAt);
      const front = live ? Math.min(-ring.r + perTick * (now - liveAt), ring.r) : -ring.r;
      const line = Math.max(front, m.deepL - ring.r) - m.deepL / 2;
      const hair = live ? perTick + perTick : NEAR;
      // The row's whole line from wall to wall outside the gap: each side's floor across the march, from
      // the aisle's edge (no nearer than the other wall) to this side's wall. The six are shared between
      // the two sides as their floors are long, to the nearest whole guard, and each side's guards stand
      // evenly over their own floor: half a space of theirs from the aisle's edge, half a space from the wall.
      const floors = [1, -1].map((side) => Math.max(0, ring.r - Math.max(side * mine.gap + m.gapL / 2, -ring.r)));
      const whole = floors[0]! + floors[1]!;
      expect(whole, `tick ${now}: the row has floor`).toBeGreaterThan(0);
      const left = Math.round((six * floors[0]!) / whole);
      const counts = [left, six - left];
      // Whose walk each place wears: the land's guards in turn along the row from its left end to its right.
      const places: Place[][] = [1, -1].map((side, k) => {
        const edge = ring.r - floors[k]!;
        const space = counts[k]! > 0 ? floors[k]! / counts[k]! : 0;
        return Array.from({ length: counts[k]! }, (_, turn) => {
          const look = looks[(side > 0 ? left - 1 - turn : left + turn) % looks.length]!;
          return { side, turn, out: edge + (turn + 1 / 2) * space, body: look.id, radius: look.radius };
        });
      });
      expect(places[0]!.length + places[1]!.length, `tick ${now}: the places of the row`).toBe(six);
      // The line the listed figures stand on, read from them: one line for both sides.
      const listed: { side: number; figures: HazardFigure[] }[] = [];
      for (const h of of) {
        const k = mine.hazards.indexOf(h.id);
        expect(k, `tick ${now}: hazard ${h.id} is one of the role's two sides`).toBeGreaterThanOrEqual(0);
        expect(h.figures, `tick ${now}: side ${k === 0 ? 1 : -1} says its figures`).toBeDefined();
        listed.push({ side: k === 0 ? 1 : -1, figures: h.figures ?? [] });
      }
      const alongs = listed.flatMap((s) => s.figures.map((g) => (g.x - ring.x) * u.x + (g.y - ring.y) * u.y));
      const stands = alongs.length > 0 ? alongs[0]! : line;
      for (const a of alongs) {
        expect(Math.abs(a - stands), `tick ${now}: one straight line across the march`).toBeLessThanOrEqual(NEAR);
        expect(Math.abs(a - line), `tick ${now}: a figure ${a} along the march, the row's middle line at ${line}`).toBeLessThanOrEqual(hair);
      }
      // In the tell the row stands still; in the strike it never steps back.
      if (alongs.length > 0) {
        expect(stands, `tick ${now}: the row never steps back`).toBeGreaterThanOrEqual(before - NEAR);
        before = stands;
      }
      let shown = 0;
      for (const { side, figures } of listed) {
        const mineOf = places[side > 0 ? 0 : 1]!;
        // A side with no place of the row: its floor too short for a guard, or none.
        if (mineOf.length === 0) seen.bare += 1;
        // Each listed figure is a place of its side, in the order from the aisle outward, wears that
        // place's walk, and its body lies inside the round wall.
        let turn = -1;
        for (const g of figures) {
          // Across the march to its left (warlord.ts, leftOf: (u.y, -u.x)), counted outward on this side.
          const out = side * ((g.x - ring.x) * u.y - (g.y - ring.y) * u.x);
          const at = mineOf.findIndex((p) => Math.abs(p.out - out) <= NEAR);
          expect(at, `tick ${now}: side ${side}, a figure ${out} out from the ring's middle is a place of the row (${mineOf.map((p) => p.out).join(', ')})`).toBeGreaterThanOrEqual(0);
          expect(at, `tick ${now}: side ${side}, from the aisle outward`).toBeGreaterThan(turn);
          turn = at;
          const place = mineOf[at]!;
          expect(g.body, `tick ${now}: side ${side}, place ${at}: whose walk`).toBe(place.body);
          expect(Math.hypot(g.x - ring.x, g.y - ring.y) + place.radius, `tick ${now}: side ${side}, place ${at}: the body inside the round wall`).toBeLessThanOrEqual(ring.r + NEAR);
          // Outside the gap, its body too.
          expect(out - place.radius, `tick ${now}: side ${side}, place ${at}: outside the gap`).toBeGreaterThanOrEqual(side * mine.gap + m.gapL / 2 - NEAR);
        }
        shown += figures.length;
        // Each place that is not listed lies beyond the round wall, its body with it: on the line the row
        // stands on, or, where no figure says the line, anywhere within the hair of the reading.
        const farthest = Math.abs(stands) + (alongs.length > 0 ? NEAR : hair);
        mineOf.forEach((place, at) => {
          const out = place.out;
          if (figures.some((g) => Math.abs(side * ((g.x - ring.x) * u.y - (g.y - ring.y) * u.x) - out) <= NEAR)) return;
          seen.hidden += 1;
          expect(Math.hypot(farthest, out) + place.radius, `tick ${now}: side ${side}, place ${at} (${out} out) shows no figure: beyond the round wall`).toBeGreaterThanOrEqual(ring.r - NEAR);
        });
      }
      seen.figures += shown;
      if (!live) seen.tellFigures += shown;
      if (shown === 0) seen.none += 1;
      seen.most = Math.max(seen.most, shown);
      expect(shown, `tick ${now}: never more than the six`).toBeLessThanOrEqual(six);
      if (shown === six) {
        seen.all += 1;
        // The land's three guards, twice each (l.477 "two Ogre-Knights, two Boar Raiders, two Gargoyle Hounds").
        const worn = listed.flatMap((s) => s.figures.map((g) => g.body));
        for (const look of looks) expect(worn.filter((b) => b === look.id).length, `tick ${now}: the ${look.id} of the six`).toBe(f.kit.perGuard);
      }
    }
    console.log(`MUSTER-FIGURES ${JSON.stringify(seen)}`);
    // The test met what it holds: Muster Lines told and marching, figures in the tell and in the strike, all
    // six at once, places beyond the wall, a side with no place; and ticks of the row with no helper called.
    expect(seen.musters).toBeGreaterThan(PLACES.length);
    expect(seen.tellTicks).toBeGreaterThan(0);
    expect(seen.liveTicks).toBeGreaterThan(0);
    expect(seen.tellFigures).toBeGreaterThan(0);
    expect(seen.figures).toBeGreaterThan(seen.tellFigures);
    expect(seen.most).toBe(six);
    expect(seen.all).toBeGreaterThan(0);
    expect(seen.hidden).toBeGreaterThan(0);
    expect(seen.bare).toBeGreaterThan(0);
    expect(seen.quiet).toBeGreaterThan(0);
  });
});
