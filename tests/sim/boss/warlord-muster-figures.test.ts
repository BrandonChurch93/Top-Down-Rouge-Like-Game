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
 * THE GUARDS IN THE TELL (the lead's rulings of Dec 7, 2026, on the sheet of the row, where two of the six
 * showed at the start wall). 1:23 AM MT: "In the tell the six stand evenly on the chord the row has at the
 * start wall, outside the gap, none in the gap and none through the wall; as the row marches they spread
 * without a jump to the even spacing of l.524; at the far side those beyond the round wall do not show, as
 * l.524 says. The hurt, the band, the gap and the mark do not move by it: the guards are a picture." And
 * 1:35 AM MT, on the measure that six on the chord, none in the gap and no jump leave a side of the march
 * with no guard: way (B), "l.524 to the letter: evenly on the widest row, a guard with no floor on the
 * chord not shown until the wall lets it"; the head of the seat's words of 1:34 AM MT: "the sides as on
 * 0c9cf86c; in the tell each side's guards stand evenly on that side's floor of the chord at the start
 * wall, none in the gap, none through the wall, a side with no floor on the chord shows none until the
 * wall lets it; no jump from the tell's last tick through the march".
 *
 * What is held here, of the rules alone (no picture is read): from the first tick of its tell to its end
 * each of the two hazards of a Muster Line says its side's figures;
 *   - each figure wears one of the land's guards (the roster's bodies of the role's three behaviours), by
 *     the catalogue's id;
 *   - all the figures of a tick stand on one straight line across the march: in the tell the middle line of
 *     the row as it stands whole at the start wall, the card's depth inside it; in the strike the row's
 *     middle line as it marches, and at the far wall the same;
 *   - THE SIDES are those of the widest row, as before the tell's cure: the six are shared between the two
 *     sides of the gap as their floors from the aisle's edge to the wall are long, and a guard keeps its
 *     side (none crosses the gap);
 *   - IN THE TELL a side that has floor on the chord of that line (for the widest guard's whole body,
 *     inside the round wall and outside the gap) shows all its guards on every tick, evenly on that floor
 *     from end to end; a side with no floor there has its guards at their places of the widest row, where
 *     none shows until the wall lets it;
 *   - IN THE STRIKE the guards of the chord spread as the row's line grows longer between the walls, to
 *     their places of the widest row (each side's guards evenly over its own floor from the aisle's edge
 *     to the wall, half a space from each), which they reach at the ring's middle; until the middle each
 *     of them shows;
 *   - FROM THE RING'S MIDDLE TO THE FAR WALL each side's list is the list the rule before the tell's cure
 *     gives (ruleBefore, below), figure by figure: that half of the march is not moved;
 *   - EVENLY ON EVERY TICK (the head of the seat's word of Dec 7, 2026, 1:44 AM MT: "on every tick of the
 *     first half each side's guards stand evenly on that side's floor (l.524's 'evenly spaced outside the
 *     gap' then holds on every tick of the march, which is the letter of the line)"): on every tick, the
 *     tell, the first half of the march and the second, the figures a side lists stand the same space apart
 *     across the march, read from the figures alone, each body whole outside the gap and inside the wall;
 *   - NO JUMP (NO_JUMP, below): from one tick to the next no figure moves as far as the radius of its own
 *     body, the tell's last tick to the strike's first among them, and a figure that has shown and gone
 *     beyond the wall does not come back;
 *   - a place whose body would reach beyond the round wall does not show, every other does;
 *   - where all six show, the land's three guards stand twice each;
 *   - nothing else is written: no helper is called for a figure and no hazard but the row's says the key.
 * The rider is put at other places of the ring from loop to loop, so that the aisle lies at other places.
 * THE CASES of this test's ride, MEASURED by its own count on the cure (its MUSTER-CASE lines; 12 Muster
 * Lines; the gap's middle in L to the left of the ring's middle; the chord at the start wall holds 3.39 L
 * for the widest body; before the cure 2 of 6 showed in the first tell, the red):
 *   - one side holds the whole chord and all the six, 6 of 6 show in the tell: the gap at 5.12 and at
 *     -4.98 (the six 0.68 L apart);
 *   - the side beyond the aisle has no floor on the chord and its guards wait for the wall: 5 of 6 show
 *     with the gap at 2.50 or -2.50 (four Muster Lines, the five 0.70 L apart) and at 3.89 (0.85 L apart);
 *     4 of 6 at 1.91 and at -1.93 (the four 0.74 and 0.75 L apart);
 *   - the gap near the chord's middle, a short floor on either side, where a side's guards lie over one
 *     another: 6 of 6 at -0.12 (three on 0.43 L, three on 0.18 L) and at 0.27 (three on 0.03 L, three on
 *     0.58 L); 3 of 6 at 0.46 (three on 0.77 L; the other side's three wait). 10 pairs of neighbours stand
 *     nearer than their two radii, all of them on these three Muster Lines; on the nine others none.
 * Before the cure of O1774 no hazard of the Muster Line said the key; before the cure of the tell the places
 * of the widest row stood at the start wall too, and those beyond the wall did not show there (ruleBefore).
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

/**
 * One side's figures by the rule before the tell's cure (src/sim/boss/warlord.ts, figuresOf, on the
 * seat's head 0c9cf86c93cd319b3c2eae414397e31423ddc764), written out again here so that the half of the
 * march from the ring's middle to the far wall is held figure by figure. The six shared as the two floors
 * of the widest row are long; a side's guards evenly over its floor, half a space from the aisle's edge and
 * from the wall; the kinds in turn from the march's left end; a figure where its whole body lies inside the
 * round wall. `along` is the row's line from the ring's middle, `u` the march's way.
 */
function ruleBefore(
  ring: { r: number; x: number; y: number }, u: { x: number; y: number }, gapL: number, gap: number, six: number,
  looks: readonly { id: string; radius: number }[], side: number, along: number,
): HazardFigure[] {
  const floors = [1, -1].map((s) => Math.max(0, ring.r - Math.max(s * gap + gapL / 2, -ring.r)));
  const left = Math.round((six * floors[0]!) / (floors[0]! + floors[1]!));
  const k = side > 0 ? 0 : 1;
  const mine = k === 0 ? left : six - left;
  const figures: HazardFigure[] = [];
  for (let turn = 0; turn < mine; turn++) {
    const out = ring.r - floors[k]! + ((turn + 1 / 2) * floors[k]!) / mine;
    const look = looks[(k === 0 ? left - 1 - turn : left + turn) % looks.length]!;
    const room = ring.r - look.radius;
    if (room * room < along * along + out * out) continue;
    // To the left of the march: (u.y, -u.x) (warlord.ts, leftOf).
    figures.push({ body: look.id, x: ring.x + u.x * along + u.y * side * out, y: ring.y + u.y * along - u.x * side * out });
  }
  return figures;
}

/**
 * NO JUMP, the measure of "they spread without a jump" (the lead's ruling of Dec 7, 2026, 1:23 AM MT).
 * PICK (the ruling and ENEMIES-bosses.md l.522, l.524 name no measure of a jump): from one tick to the next
 * a figure's ground point moves by less than this share of the radius of its own body, so the body of the
 * new tick still covers the point it stood on. One whole radius. A condition of the test, no number of the
 * game. To undo: another share here.
 */
const NO_JUMP = 1;

/**
 * One place of the row as the ruling's words give it: its side, its turn from the aisle outward, how far out
 * it stands in the tell (`start`) and from the ring's middle on (`wide`), whose walk.
 */
interface Place { side: number; turn: number; start: number; wide: number; body: string; radius: number }

describe('W4 Muster Line: the figures of the row, each side\'s hazard its own guards (O1774; ENEMIES-bosses.md l.522, l.524)', () => {
  it('from the tell\'s first tick to the row\'s end each side says its figures: in the tell a side\'s guards on its floor of the start wall\'s chord, spreading without a jump to the even spacing outside the gap, from the ring\'s middle on as before, those beyond the round wall not shown', () => {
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
    // The widest of the land's guards: the body the chord at the start wall is read for.
    const widest = Math.max(...looks.map((l) => l.radius));
    const seen = {
      musters: 0, tellTicks: 0, liveTicks: 0, figures: 0, tellFigures: 0, most: 0, all: 0, hidden: 0, none: 0, bare: 0, quiet: 0,
      joins: 0, steps: 0, farthestStep: 0, tightest: Infinity, spread: 0, onChord: 0, waiting: 0, over: 0, asBefore: 0,
      // Ticks of a side with three or more figures, where "the same space apart" is a word that can fail.
      evenTell: 0, evenOut: 0, evenBack: 0,
    };
    const first = new Set<number>();
    const shared = new Set<number>();
    // THE CASES, Muster Line by Muster Line, for the head of this file: the gap, each side's guards and its
    // floor on the chord, how many show on the tell's first tick, the neighbours that lie over one another.
    const cases: string[] = [];
    let before = -Infinity;
    // Where each place's figure stood on the tick before (by side and turn), and the places that have gone.
    let stood = new Map<string, { x: number; y: number; live: boolean }>();
    let gone = new Set<string>();
    let shownOnce = new Set<string>();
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
        stood = new Map();
        gone = new Set();
        shownOnce = new Set();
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
      // THE SIDES, as before the tell's cure: the row at its widest, each side's floor across the march from
      // the aisle's edge (no nearer than the other wall) to this side's wall. The six are shared between the
      // two sides as those floors are long, to the nearest whole guard (the left side's count rounded, the
      // right side the rest), and each side's guards stand evenly over their own floor, half a space of
      // theirs from the aisle's edge and half a space from the wall: the even spacing of l.524.
      const edges = [1, -1].map((side) => Math.max(side * mine.gap + m.gapL / 2, -ring.r));
      const wides = edges.map((edge) => Math.max(0, ring.r - edge));
      const whole = wides[0]! + wides[1]!;
      expect(whole, `tick ${now}: the row has floor`).toBeGreaterThan(0);
      const left = Math.round((six * wides[0]!) / whole);
      const counts = [left, six - left];
      // THE CHORD OF THE TELL. The line the row forms on at the start wall, and the chord it has there for
      // the middle of the widest guard's body: the body whole inside the round wall. On that chord each
      // side's floor runs from the aisle's edge and the body's radius more (the body whole outside the gap;
      // no nearer than the chord's other end) to the chord's end.
      const formed = m.deepL / 2 - ring.r;
      const reach = Math.sqrt(Math.max(0, (ring.r - widest) * (ring.r - widest) - formed * formed));
      const nearest = edges.map((edge) => Math.max(edge + widest, -reach));
      const floors = nearest.map((near) => Math.max(0, reach - near));
      // Whose walk each place wears: the land's guards in turn along the row from its left end to its right.
      // In the tell the guards of a side with floor on the chord stand evenly on it from end to end: the
      // first body at the aisle's edge, the last at the wall, one alone in the floor's middle. The guards of
      // a side with no floor there stand at their wide places from the first tick.
      const places: Place[][] = [1, -1].map((side, k) => {
        const n = counts[k]!;
        return Array.from({ length: n }, (_, turn) => {
          const look = looks[(side > 0 ? left - 1 - turn : left + turn) % looks.length]!;
          const wide = edges[k]! + ((turn + 1 / 2) * wides[k]!) / n;
          const start = floors[k]! <= 0 ? wide : n > 1 ? nearest[k]! + (turn * floors[k]!) / (n - 1) : nearest[k]! + floors[k]! / 2;
          return { side, turn, start, wide, body: look.id, radius: look.radius };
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
      // HOW FAR THEY HAVE SPREAD: as the row's line has grown longer between the walls since it formed, from
      // the chord at the start wall to the ring's whole width at its middle; from the middle on, wholly (the
      // row "reaches from wall to wall of the ring wherever it stands", l.522). Read at the line the figures
      // stand on; where none shows, at the line of the reading.
      const at = alongs.length > 0 ? stands : line;
      const span = (along: number): number => (along < 0 ? Math.sqrt(Math.max(0, ring.r * ring.r - along * along)) : ring.r);
      const grown = ring.r - span(formed);
      const share = grown > 0 ? Math.min(1, Math.max(0, (span(at) - span(formed)) / grown)) : 1;
      const outOf = (place: Place): number => place.start + (place.wide - place.start) * share;
      if (share > 0 && share < 1) seen.spread += 1;
      // In the tell, and in the strike until the row's line is past the ring's middle (a tick's march of
      // the reading's hair before the middle at the latest), a side with floor on the chord shows all its
      // guards.
      const outward = !live || line <= -hair;
      if (outward) {
        for (const { side, figures } of listed) {
          const k = side > 0 ? 0 : 1;
          if (floors[k]! <= 0) continue;
          expect(figures.length, `tick ${now} (${live ? 'the strike, before the ring\'s middle' : 'the tell'}): side ${side} has ${floors[k]} L of floor on the chord at the start wall, its guards show`).toBe(counts[k]);
          if (counts[k]! > 0) seen.onChord += 1;
        }
      }
      // THE CASE, said once for a Muster Line, on the first tick of its tell.
      if (!shared.has(of[0]!.id)) {
        shared.add(of[0]!.id);
        const sides = listed.map(({ side, figures }) => {
          const k = side > 0 ? 0 : 1;
          const mineOf = places[k]!;
          let over = 0;
          for (let i = 1; i < figures.length; i++) {
            const apart = Math.hypot(figures[i]!.x - figures[i - 1]!.x, figures[i]!.y - figures[i - 1]!.y);
            if (apart < mineOf[i - 1]!.radius + mineOf[i]!.radius) over += 1;
          }
          seen.over += over;
          if (counts[k]! > 0 && floors[k]! <= 0) seen.waiting += 1;
          const apart = figures.length > 1 ? `${(floors[k]! / (counts[k]! - 1)).toFixed(2)} L apart, ${over} pair(s) over one another` : '';
          return `${side > 0 ? 'left' : 'right'} ${counts[k]} guard(s), floor on the chord ${floors[k]!.toFixed(2)} L, ${figures.length} show ${apart}`.trim();
        });
        cases.push(`tick ${now}: the gap's middle ${mine.gap.toFixed(2)} L to the left: ${sides.join('; ')}: ${listed.reduce((n, l) => n + l.figures.length, 0)} of ${six} show in the tell`);
      }
      let shown = 0;
      const standing = new Map<string, { x: number; y: number; live: boolean }>();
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
          const at = mineOf.findIndex((p) => Math.abs(outOf(p) - out) <= NEAR);
          expect(at, `tick ${now}: side ${side}, a figure ${out} out from the ring's middle is a place of the row (${mineOf.map((p) => outOf(p)).join(', ')})`).toBeGreaterThanOrEqual(0);
          expect(at, `tick ${now}: side ${side}, from the aisle outward`).toBeGreaterThan(turn);
          turn = at;
          const place = mineOf[at]!;
          expect(g.body, `tick ${now}: side ${side}, place ${at}: whose walk`).toBe(place.body);
          expect(Math.hypot(g.x - ring.x, g.y - ring.y) + place.radius, `tick ${now}: side ${side}, place ${at}: the body inside the round wall`).toBeLessThanOrEqual(ring.r + NEAR);
          // Outside the gap, its body too.
          expect(out - place.radius, `tick ${now}: side ${side}, place ${at}: outside the gap`).toBeGreaterThanOrEqual(side * mine.gap + m.gapL / 2 - NEAR);
          // NO JUMP: where it stood a tick ago, and that it had not gone.
          const key = `${side}:${at}`;
          expect(gone.has(key), `tick ${now}: side ${side}, place ${at}: a figure that had gone beyond the wall is back`).toBe(false);
          const was = stood.get(key);
          if (was) {
            const step = Math.hypot(g.x - was.x, g.y - was.y);
            expect(step, `tick ${now}: side ${side}, place ${at}: a step of ${step} L in one tick, its body's radius ${place.radius} L`).toBeLessThan(place.radius * NO_JUMP);
            seen.steps += 1;
            seen.farthestStep = Math.max(seen.farthestStep, step / place.radius);
            if (live && !was.live) seen.joins += 1;
          }
          standing.set(key, { x: g.x, y: g.y, live });
          shownOnce.add(key);
        }
        // EVENLY ON EVERY TICK: in the tell, in the march's first half and in its second, a side's guards stand
        // the same space apart across the march (three or more of them), read from the figures alone.
        const outs = figures.map((g) => side * ((g.x - ring.x) * u.y - (g.y - ring.y) * u.x));
        const when = !live ? 'the tell' : outward ? 'the march, before the ring\'s middle' : 'the march, from the ring\'s middle on';
        for (let i = 2; i < outs.length; i++) {
          expect(Math.abs(outs[i]! - outs[i - 1]! - (outs[1]! - outs[0]!)), `tick ${now} (${when}): side ${side}: evenly on its floor (${outs.join(', ')})`).toBeLessThanOrEqual(NEAR);
        }
        if (outs.length > 2) {
          if (!live) seen.evenTell += 1;
          else if (outward) seen.evenOut += 1;
          else seen.evenBack += 1;
        }
        // The narrowest space two neighbours of a tell stand apart.
        if (!live && outs.length > 1) seen.tightest = Math.min(seen.tightest, outs[1]! - outs[0]!);
        shown += figures.length;
        // Each place that is not listed lies beyond the round wall, its body with it: on the line the row
        // stands on, or, where no figure says the line, anywhere within the hair of the reading.
        const farthest = Math.abs(stands) + (alongs.length > 0 ? NEAR : hair);
        mineOf.forEach((place, at) => {
          const out = outOf(place);
          if (figures.some((g) => Math.abs(side * ((g.x - ring.x) * u.y - (g.y - ring.y) * u.x) - out) <= NEAR)) return;
          seen.hidden += 1;
          if (shownOnce.has(`${side}:${at}`)) gone.add(`${side}:${at}`);
          expect(Math.hypot(farthest, out) + place.radius, `tick ${now}: side ${side}, place ${at} (${out} out) shows no figure: beyond the round wall`).toBeGreaterThanOrEqual(ring.r - NEAR);
        });
      }
      // FROM THE RING'S MIDDLE ON (the row's line at or past it by the figures' own word, or by the reading
      // where none shows): each side's list is the list of the rule before the tell's cure, figure by figure.
      if (live && at >= 0) {
        for (const { side, figures } of listed) {
          const were = ruleBefore({ r: ring.r, x: ring.x, y: ring.y }, u, m.gapL, mine.gap, six, looks, side, at);
          expect(figures.length, `tick ${now}: side ${side}: as many figures as before the tell's cure`).toBe(were.length);
          figures.forEach((g, i) => {
            expect(g.body, `tick ${now}: side ${side}, figure ${i}: whose walk, as before`).toBe(were[i]!.body);
            expect(Math.hypot(g.x - were[i]!.x, g.y - were[i]!.y), `tick ${now}: side ${side}, figure ${i}: its place, as before`).toBeLessThanOrEqual(NEAR * NEAR);
          });
        }
        seen.asBefore += 1;
      }
      stood = standing;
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
    for (const line of cases) console.log(`MUSTER-CASE ${line}`);
    // The test met what it holds: Muster Lines told and marching, figures in the tell and in the strike, all
    // six at once, places beyond the wall, a side with no place; and ticks of the row with no helper called.
    expect(seen.musters).toBeGreaterThan(PLACES.length);
    expect(seen.tellTicks).toBeGreaterThan(0);
    expect(seen.liveTicks).toBeGreaterThan(0);
    expect(seen.tellFigures).toBeGreaterThan(0);
    // The cases were met: guards on the chord, a side whose guards wait for the wall, the march's second half.
    expect(seen.onChord).toBeGreaterThan(0);
    expect(seen.waiting).toBeGreaterThan(0);
    expect(seen.asBefore).toBeGreaterThan(0);
    expect(seen.figures).toBeGreaterThan(seen.tellFigures);
    expect(seen.most).toBe(six);
    expect(seen.all).toBeGreaterThan(0);
    expect(seen.hidden).toBeGreaterThan(0);
    expect(seen.bare).toBeGreaterThan(0);
    expect(seen.quiet).toBeGreaterThan(0);
    // The spread was met between its ends, steps were measured, and the tell's last tick to the strike's first.
    expect(seen.spread).toBeGreaterThan(0);
    expect(seen.steps).toBeGreaterThan(0);
    expect(seen.joins).toBeGreaterThan(0);
    // "The same space apart" was asked of three or more guards of a side in the tell and in both halves.
    expect(seen.evenTell).toBeGreaterThan(0);
    expect(seen.evenOut).toBeGreaterThan(0);
    expect(seen.evenBack).toBeGreaterThan(0);
  });
});
