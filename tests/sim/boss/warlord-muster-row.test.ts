/**
 * THE MUSTER LINE'S ROW HURTS WHERE ITS GUARDS STAND, FROM WALL TO WALL (card W4; the lead's ruling of Dec
 * 8, 2026, 6:12 AM MT, on the scene builder's finding of that morning: on 2,322 of 20,923 marching steps of
 * a ride of LA1.9 a guard touched no band, MEASURED by him in tests/scenes/level/muster-march.test.ts).
 * The plan, game-plan/ENEMIES-bosses.md:
 *   l.522, the Tell: "Six spectral guards form side by side in one straight row along the wall behind the
 *   Warlord, at right angles to the march. The row is 1.2 L deep from front to back, reaches from wall to
 *   wall of the ring wherever it stands, and has one gap 2.1 L wide."
 *   l.524, the Strike: "The row hurts (Hit) along its whole length, between the guards as well as on them;
 *   the gap does not. ... where the round wall cuts the row short, those beyond the wall do not show."
 * The ruling: "(b) rowOf: the stand-in capsule's far tip on the wall on the row's middle line, at both ends.
 * ... BUILD-36 (one) stands as I read it: nothing hurts beyond the row where a body can stand, since inside
 * the wall the capsule lies inside the row's strip; hold that in a clause (on no marching step is a place
 * inside the ring and outside the row's strip hurt). ... (a) rowReach: the row whole at the start wall from
 * the strike's first step, standing while its front would have come there, then marching; the march's
 * length and every later step as now."
 *
 * WHAT IS HELD, on every marching step (a side's hazard live), of the rules alone (no picture is read):
 *   1. EVERY GUARD THAT SHOWS HAS ITS MIDDLE IN THE BAND of its own side: a player sees no guard he can
 *      stand on unhurt (the red before the cure, in the fixture's sweep and in the ride of the real loop);
 *   2. THE GUARDS STAND ON THE BAND'S MIDDLE LINE along the march, from the strike's first step (a): the
 *      row is whole at the start wall, it does not grow out of the wall behind guards that stand before it;
 *   3. THE BAND REACHES THE WALL (b): the far tip of each side's band lies on the round wall, on the row's
 *      middle line, wherever the side has floor on that line;
 *   4. NOTHING HURTS BEYOND THE ROW WHERE A BODY CAN STAND (BUILD-36, one): every place of the band that
 *      lies inside the ring lies in the row's strip, the card's depth along the march about the band's
 *      middle line, from the aisle's edge outward on its own side; and the strip itself is the row's by the
 *      test's own reckoning of the march (its front from the start wall at the march's pace, whole at the
 *      start wall until its front would have come there), to the hair of one step's march;
 *   5. THE ROW HAS THE CARD'S DEPTH on every marching step, on a side whose floor on the middle line is as
 *      long as the row is deep.
 * The band is a STAND-IN still (src/sim/boss/warlord.ts, rowOf): a capsule across the march. Its corners
 * beyond the round wall, where no body stands, are not what hurts a rider; the row's true shape, the strip
 * cut by the round wall, is owed and not built.
 * The fixture's rider is put at other places of the ring from loop to loop, so that the aisle lies at other
 * places; the ride of the real loop is the stronger Warlord of the first land that has one, the knight kept
 * alive and the Warlord kept alive so that its Muster Lines are played. No number of the game is typed.
 */
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMITS of this file, in milliseconds, named numbers of its own (the lead's rule 1 of Dec 4, 2026,
// 1:22 AM MT): the sweep rides one fixture, a few seconds alone; the ride goes through the real loop (at
// least 240,000). A whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 120_000;
const REAL_RIDE_MS = 240_000;
vi.setConfig({ testTimeout: FILE_MS });
import { ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, Hazard, State } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { warlord, warlordKit, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { unitOf } from '../../../src/sim/boss/role';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { NEAR, fightOf, rideTo, roleFixture, tick } from './role-helpers';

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
/** The places of a band that clause 4 asks: so many along its line, so many turns about each, so many rings. */
const ASKED = { line: 12, turns: 16, rings: 3 };
/** How many Muster Lines the ride of the real loop waits for: a limit of the test. */
const MUSTERS = 4;

/** What a sweep or a ride saw, and what it found against the clauses (each a line of words; none is right). */
interface Seen {
  musters: Set<number>;
  steps: number;
  guards: number;
  /** Clause 1. */
  clear: string[];
  worstClear: number;
  /** Clause 2. */
  offLine: string[];
  /** Clause 3. */
  short: string[];
  worstShort: number;
  /** Clause 4. */
  beyond: string[];
  /** Clause 5. */
  shallow: string[];
  /** Bands asked by clause 3, by clause 5; places asked by clause 4, and those of them inside the ring. */
  tips: number;
  deep: number;
  places: number;
  inside: number;
}

function newSeen(): Seen {
  return { musters: new Set(), steps: 0, guards: 0, clear: [], worstClear: 0, offLine: [], short: [], worstShort: 0, beyond: [], shallow: [], tips: 0, deep: 0, places: 0, inside: 0 };
}

/**
 * One step of a state on which a Muster Line may march: each live side of it is read against the clauses.
 * `kit` is the Warlord's of the fight's land. The march's way and the aisle are the role's own words (its
 * bag's `aim` and `gap`); the sides are its two hazards in its bag's order, to the march's left and to its
 * right (warlord.ts, MUSTER_SIDES; leftOf: (u.y, -u.x)).
 */
function read(state: State, fight: BossFight, kit: WarlordKit, seen: Seen): void {
  const ring = fight.ring;
  if (ring === null) return;
  const own = warlordOwn(fight);
  if (own.attack !== 'muster') return;
  const m = kit.muster;
  const now = state.clock.tick;
  const u = unitOf(own.aim);
  const alongOf = (x: number, y: number): number => (x - ring.x) * u.x + (y - ring.y) * u.y;
  const leftOf = (x: number, y: number): number => (x - ring.x) * u.y - (y - ring.y) * u.x;
  let marched = false;
  own.hazards.forEach((id, k) => {
    const h: Hazard | undefined = state.hazards.find((x) => x.id === id);
    if (!h || h.phase !== 'live' || h.attack !== m.name || h.shape.kind !== 'capsule') return;
    marched = true;
    seen.musters.add(h.id);
    const side = k === 0 ? 1 : -1;
    const what = `tick ${now}, step ${now - h.liveAt} of the march, the side ${side > 0 ? 'to the left' : 'to the right'}`;
    const c = h.shape;
    // Across the march counted outward on this side; the aisle's edge on it.
    const outOf = (x: number, y: number): number => side * leftOf(x, y);
    const edge = side * own.gap + m.gapL / 2;
    const line = alongOf(c.x0, c.y0);
    const near = outOf(c.x0, c.y0);
    const far = outOf(c.x1, c.y1);
    // The row's line between the round walls on the band's middle line: the chord's end on this side.
    const end = Math.sqrt(Math.max(0, ring.r * ring.r - line * line));
    // How far a place is from the band's line between its two ends.
    const ax = c.x1 - c.x0;
    const ay = c.y1 - c.y0;
    const len2 = ax * ax + ay * ay;
    const fromBand = (x: number, y: number): number => {
      const t = len2 > 0 ? Math.min(1, Math.max(0, ((x - c.x0) * ax + (y - c.y0) * ay) / len2)) : 0;
      const dx = x - (c.x0 + ax * t);
      const dy = y - (c.y0 + ay * t);
      return Math.sqrt(dx * dx + dy * dy);
    };

    // 1 and 2: the guards of this side.
    for (const g of h.figures ?? []) {
      seen.guards += 1;
      const off = fromBand(g.x, g.y) - c.r;
      if (off > NEAR) {
        seen.clear.push(`${what}: the guard ${g.body} at ${g.x.toFixed(3)}, ${g.y.toFixed(3)} stands ${off.toFixed(3)} L clear of the band (radius ${c.r.toFixed(3)})`);
        seen.worstClear = Math.max(seen.worstClear, off);
      }
      const on = alongOf(g.x, g.y) - line;
      if (Math.abs(on) > NEAR) seen.offLine.push(`${what}: the guard ${g.body} stands ${on.toFixed(3)} L along the march from the band's middle line`);
    }

    // 3: the far tip on the round wall, on the middle line, where the side has floor on that line.
    if (end - edge > NEAR) {
      seen.tips += 1;
      const tip = far + c.r;
      if (Math.abs(tip - end) > NEAR) {
        seen.short.push(`${what}: the band's far tip at ${tip.toFixed(3)} L across, the wall on its middle line at ${end.toFixed(3)} L`);
        seen.worstShort = Math.max(seen.worstShort, end - tip);
      }
    }

    // 5: the card's depth, where the floor on the middle line is as long as the row is deep.
    if (end - Math.max(edge, -end) >= m.deepL) {
      seen.deep += 1;
      if (Math.abs(c.r + c.r - m.deepL) > NEAR) seen.shallow.push(`${what}: the band ${(c.r + c.r).toFixed(3)} L deep, the card's ${m.deepL} L`);
    }

    // 4: the strip. By the test's own reckoning the row's front has marched from the start wall at the
    // march's pace, and the row stands whole at that wall until its front would have come there; which end
    // of a step the front is read at is the role's, so the reckoning has the hair of two steps' march.
    const perTick = (ring.r + ring.r) / Math.max(1, h.endAt - h.liveAt);
    const hair = perTick + perTick;
    const front = Math.min(Math.max(-ring.r + perTick * (now - h.liveAt), m.deepL - ring.r), ring.r);
    if (Math.abs(line - (front - m.deepL / 2)) > hair) seen.beyond.push(`${what}: the band's middle line at ${line.toFixed(3)} L along the march, the row's at ${(front - m.deepL / 2).toFixed(3)} L`);
    for (let i = 0; i <= ASKED.line; i++) {
      const px = c.x0 + (ax * i) / ASKED.line;
      const py = c.y0 + (ay * i) / ASKED.line;
      for (let ringOf = 0; ringOf <= ASKED.rings; ringOf++) {
        for (let turn = 0; turn < ASKED.turns; turn++) {
          const way = unitOf((turn * Math.PI * 2) / ASKED.turns);
          const x = px + (way.x * c.r * ringOf) / ASKED.rings;
          const y = py + (way.y * c.r * ringOf) / ASKED.rings;
          // Of the band alone: a place the capsule holds.
          if (fromBand(x, y) > c.r + NEAR) continue;
          seen.places += 1;
          const dx = x - ring.x;
          const dy = y - ring.y;
          // Where a body can stand: inside the ring's wall.
          if (dx * dx + dy * dy > ring.r * ring.r) continue;
          seen.inside += 1;
          const a = alongOf(x, y) - line;
          const o = outOf(x, y);
          if (Math.abs(a) > m.deepL / 2 + NEAR) seen.beyond.push(`${what}: a place of the band ${a.toFixed(3)} L along the march from the row's middle line, the row ${m.deepL} L deep`);
          if (o < edge - NEAR) seen.beyond.push(`${what}: a place of the band ${(edge - o).toFixed(3)} L inside the aisle`);
        }
      }
    }
    // The band lies across the march: its two ends on one line along it, the far end no nearer the aisle.
    if (Math.abs(alongOf(c.x1, c.y1) - line) > NEAR || far < near - NEAR) seen.beyond.push(`${what}: the band does not lie across the march`);
  });
  if (marched) seen.steps += 1;
}

/** The first of a list of findings and how many they are; nothing where there is none. */
const firstOf = (found: readonly string[]): string => (found.length === 0 ? '' : `${found.length} in all; the first: ${found[0]}`);

function say(where: string, seen: Seen): void {
  console.log(
    `MUSTER ROW, ${where}: ${seen.musters.size / 2} Muster Lines, ${seen.steps} marching steps, ${seen.guards} guards shown on them; ` +
    `guards clear of their band ${seen.clear.length} (the farthest ${seen.worstClear.toFixed(3)} L); guards off the band's middle line ${seen.offLine.length}; ` +
    `bands short of the wall ${seen.short.length} of ${seen.tips} (the shortest by ${seen.worstShort.toFixed(3)} L); bands short of the card's depth ${seen.shallow.length} of ${seen.deep}; ` +
    `places asked ${seen.places}, inside the ring ${seen.inside}, outside the row's strip ${seen.beyond.length}`,
  );
}

function hold(seen: Seen): void {
  // The ride saw what it holds.
  expect(seen.musters.size, 'the sides of the Muster Lines ridden').toBeGreaterThan(0);
  expect(seen.steps, 'marching steps').toBeGreaterThan(0);
  expect(seen.guards, 'guards shown on marching steps').toBeGreaterThan(0);
  expect(seen.tips, 'bands with floor on their middle line').toBeGreaterThan(0);
  expect(seen.deep, 'bands with floor as long as the row is deep').toBeGreaterThan(0);
  expect(seen.inside, 'places of a band inside the ring').toBeGreaterThan(0);
  // 1. Every guard that shows has its middle in the band.
  expect(firstOf(seen.clear), 'a guard that shows stands clear of the band that hurts').toBe('');
  // 2. The guards stand on the band's middle line.
  expect(firstOf(seen.offLine), 'a guard stands off the band\'s middle line').toBe('');
  // 3. The band reaches the wall on its middle line.
  expect(firstOf(seen.short), 'a band ends short of the round wall').toBe('');
  // 4. Nothing hurts beyond the row where a body can stand.
  expect(firstOf(seen.beyond), 'a place inside the ring and outside the row\'s strip is hurt').toBe('');
  // 5. The row has the card's depth.
  expect(firstOf(seen.shallow), 'a band is not as deep as the card says').toBe('');
}

describe('W4 Muster Line: the row hurts where its guards stand, from wall to wall (ENEMIES-bosses.md l.522, l.524)', () => {
  it('a sweep of the fixture, the aisle at other places from loop to loop: on every marching step every guard that shows stands in the band that hurts; a player would see no guard of the row he can stand on unhurt', () => {
    const f = roleFixture<WarlordKit>(warlord, 'Warlord', true);
    const ring = f.fight.ring!;
    const seen = newSeen();
    for (let t = 0; t < RIDE_TICKS; t++) {
      const own = warlordOwn(f.fight);
      // Between two Muster Lines the rider is put at the loop's place; while one is told or marches he stays.
      if (own.attack !== 'muster') {
        const place = PLACES[own.loop % PLACES.length]!;
        const way = unitOf((place.turn * Math.PI) / 2);
        rideTo(f, { x: ring.x + way.x * ring.r * place.share, y: ring.y + way.y * ring.r * place.share });
      }
      tick(f);
      read(f.state, f.fight, f.kit, seen);
    }
    say('the fixture\'s sweep', seen);
    hold(seen);
  });

  it('a ride of the real loop, the stronger Warlord of the first land that has one: on every marching step every guard that shows stands in the band that hurts', () => {
    const where = fightOf('Warlord', true);
    const row = data.level(where.level);
    const kit = warlordKit(data, where.land);
    const seed = BED_SEEDS[0];
    const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
    const state = sim.state;
    // The fights before it are done and the wave's clock stands a step before its own.
    state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
    state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
    const rider = new EveryTickRider(seed);
    const seen = newSeen();
    // The guard of the ride: as long as the level's waves last, a length of the data.
    const cap = ticksOf(row.lengthS);
    let steps = 0;
    let met = false;
    // A step that a screen holds does not move the clock; the bed's rider answers every screen.
    for (; steps < cap + cap && state.run.end === null; steps++) {
      // The knight is kept alive, and the Warlord, so that its Muster Lines are played: the fight's length
      // is not what is held here.
      state.rider.hp = state.rider.maxHp;
      const fight = state.boss;
      if (fight !== null && fight.fight === where.fight) {
        met = true;
        for (const e of state.enemies) if (e.id === fight.enemyId && !e.gone) e.hp = e.maxHp;
      } else if (met) break;
      sim.step(rider.inputs(state));
      const after = state.boss;
      if (after !== null && after.fight === where.fight && after.stage === 'fight') read(state, after, kit, seen);
      // So many Muster Lines marched whole: the last of them is spent.
      if (seen.musters.size >= MUSTERS + MUSTERS && !state.hazards.some((h) => seen.musters.has(h.id) && h.phase === 'live')) break;
    }
    say(`${where.level}, seed ${seed}, ${steps} steps`, seen);
    expect(seen.musters.size / 2, 'Muster Lines of the ride').toBeGreaterThanOrEqual(MUSTERS);
    hold(seen);
  }, REAL_RIDE_MS);
});
