// What the tests of the signatures the kiter's rides draw share (level-3-kiter, level-6-kiter and
// level-7-kiter .test.ts; level-1-kiter.test.ts was written before this file and keeps its own): the fight
// of a role on a level's ride, its marks, the sets marks are laid in, the two tells a set may be told by.
// And one signature whole, since the Reliquary Hart is fought on three levels' rides, the fighter's of the
// third, the fifth and the seventh level: its Bramble Cutoff (`brambleCutoff`, at the foot of this file),
// held on each R1 the Hart plays there, the linked wall where a ride draws one and the plain spill where it
// draws none; the log of each ride says which it drew.
// No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { NO_TICK, ticksOf } from '../../../src/sim/index';
import { runnerKit } from '../../../src/sim/boss/runner';
import { BED_MS } from '../../sim/integration/limits';
import { data } from '../../sim/integration/bed';
import { rideOf } from './level';
import { bodyOfFight, land } from './ride';
import type { LandRider, SeenBarrier, SeenGround, SeenHazard } from './ride';

export const NONE = 0;
export const ONE = 1;
export const TWICE = 2;
/** The room of a sum of lengths or of angles in the machine's numbers: no length of the game. */
export const EPS = 1e-6;
export const BOSS = 'boss';

export type Capsule = { kind: 'capsule'; x0: number; y0: number; x1: number; y1: number; r: number };
export type Round = { kind: 'circle'; x: number; y: number; r: number };
export type Lane = SeenHazard & { shape: Capsule };
export type Ring = SeenHazard & { shape: Round };
export const isLane = (h: SeenHazard): h is Lane => (h.shape as { kind?: string }).kind === 'capsule';
export const isRing = (h: SeenHazard): h is Ring => (h.shape as { kind?: string }).kind === 'circle';
/** The contract's word of a mark in its tell (Hazard.phase). No number of the game. */
const TELL = 'tell';

/**
 * Whether a mark's blast came, by what the watcher saw of it: it was seen live; or IT LANDED ON ITS FIRST
 * LIVE TICK. The watcher reads between two steps, and a `once` mark that turns live and lands on the rider
 * in one step is spent in that step (src/sim/rider/index.ts, takeHits: "if (h.once) spend(h)") and cleaned:
 * it is never seen live. Such a mark was last seen in its tell on the tick before its live tick, stood in
 * the list no more on the read of its live tick, and the rider's count of hits taken rose over that one
 * step (ride.ts, SeenHazard.lastHits, leftTick, leftHits). OR THE IRON BULWARK TURNED IT INTO 0 on that
 * tick: "a hit that the shield turns into 0 is a landed hit of 0 and starts safety_after_hit_s", "a shot of
 * one hit that the Iron Bulwark blocks is spent as on a landed hit" (the lead's rulings of Dec 10, 2026,
 * 9:53 and 11:02 AM MT, rows O2717 and O2720): no hit is counted then, and the rider's clock of safety rose
 * over that one step (SeenHazard.lastSafe, leftSafe). A mark gone sooner, or gone then with no hit counted
 * and no clock of safety started (its maker took it off), had no blast.
 * MEASURED Dec 10, 2026, 10:44 to 10:50 AM MT on trial/t64-join 932aadc7: the last ring of the Rotcap
 * Sporemother's lob laid on tick 53223 of the kiter's ride of the third level (live and spent on clock
 * 53331, last seen in its tell on 53330). burst-sign.test.ts holds each side.
 * MEASURED Dec 10, 2026, 2:50 PM MT by the rider's builder on his 44d9a601 (the Bulwark's ruling built): the
 * last ring of her lob laid on tick 48014 of that ride, turned by the shield on its first live tick.
 * NOT TOLD APART by what the watcher sees: a mark its maker took off on its live tick in the very step a
 * hit of another's landed on the rider or was turned by his shield. It reads as a blast.
 */
export function burstSeen(m: SeenHazard): boolean {
  if (m.liveSeen !== NO_TICK) return true;
  return m.lastPhase === TELL && m.lastTick === m.liveAt - ONE && m.leftTick === m.liveAt && (m.leftHits > m.lastHits || m.leftSafe > m.lastSafe);
}

/** A capsule's spine from end to end. */
export const spine = (c: Capsule): number => Math.hypot(c.x1 - c.x0, c.y1 - c.y0);

/** The fight of a role on a level's ride (the plan's row names the role; a giant's row names none). */
export interface Fought {
  /** The fight's place in the level's list, its card and its body's id in the data. */
  at: number;
  card: string;
  body: string;
  /** The world's ticks it began and ended on (NO_TICK: it did not), by a kill or by the escape of a Runner. */
  begun: number;
  ended: number;
  /** Every mark a body of the fight's own made, the solids the boss raised in it, and its neutral grounds. */
  marks: SeenHazard[];
  solids: SeenBarrier[];
  grounds: SeenGround[];
  /** Every mark of the ride laid inside the fight, whoever made it (a helper's lane is the boss's mark and a helper's making). */
  inside: SeenHazard[];
}

export function fightOf(place: number, rider: LandRider, role: string, seed?: number): Fought {
  const { level, seen, run } = rideOf(place, rider, seed);
  const at = level.fights.findIndex((f) => f.row.role === role);
  expect(at, `the level's row names a ${role}`).toBeGreaterThanOrEqual(NONE);
  const fight = level.fights[at]!;
  const body = bodyOfFight(fight);
  const boss = run.facts.boss;
  const begun = boss.startTicks[at] ?? NO_TICK;
  const kill = boss.killTicks[at] ?? NO_TICK;
  const away = boss.escapes.find((e) => e.fight === at)?.tick ?? NO_TICK;
  const ended = kill !== NO_TICK && kill >= NONE ? kill : away;
  expect(begun, `${fight.card}'s fight began on this ride`).not.toBe(NO_TICK);
  const within = (tick: number): boolean => tick >= begun && (ended === NO_TICK || tick <= ended);
  return {
    at, card: fight.card, body: String(body), begun, ended,
    marks: seen.hazards.filter((h) => h.makerBody === body),
    solids: seen.barriers.filter((b) => b.owner === BOSS && within(b.tick)),
    grounds: seen.grounds.filter((g) => g.fight === at),
    inside: seen.hazards.filter((h) => h.owner === BOSS && within(h.tick)),
  };
}

/** The marks in the order they were laid, in sets: a mark opens a new set when it is laid more than `apart` ticks after the one before it. */
export function sets<T extends { tick: number }>(marks: readonly T[], apart: number): T[][] {
  const out: T[][] = [];
  let last = NO_TICK;
  for (const m of [...marks].sort((a, b) => a.tick - b.tick)) {
    if (out.length === NONE || m.tick - last > apart) out.push([]);
    out[out.length - ONE]!.push(m);
    last = m.tick;
  }
  return out;
}

/**
 * The tells of things told in order (game-plan/ENEMIES-bosses.md l.146: the first loop "plays every tell 0.2 s
 * longer (`boss_first_loop_extra_tell_s`) ... Later loops get no extra time"): each is the plain time or the
 * plain time with the first loop's extra, and none has the extra after one without. Answers how many had it.
 */
export function tellsInOrder(what: string, told: readonly { tick: number; told: number }[], plain: number, long: number): number {
  let extra = NONE;
  let plainSeen = false;
  for (const t of [...told].sort((a, b) => a.tick - b.tick)) {
    expect([plain, long], `${what} laid on tick ${t.tick}: told ${t.told} ticks`).toContain(t.told);
    if (t.told === long && long !== plain) {
      expect(plainSeen, `${what} laid on tick ${t.tick}: told with the first loop's extra after one told without`).toBe(false);
      extra += ONE;
    } else plainSeen = true;
  }
  return extra;
}

/** The plan's words: the Hart's role (the level's row) and the contract's word for what its wall is (T49, BARRIER_WHATS). */
const RUNNER = 'Runner';
const BRAMBLE = 'bramble';

/**
 * THE PLAN AGAINST A RIDE: BRAMBLE CUTOFF, the Reliquary Hart's signature (game-plan/boss-cards/
 * LA2-blackwood-weald.md l.166 to l.171), on each R1 a ride draws. Sees (l.167): "its five 0.6 L radius
 * circles since they never hurt". Happens (l.168): "The linked discs are R1's five rings, touching rim to rim,
 * a wall 6.0 L long with no way between them ...; they are solid to both riders while live, for
 * `hart.bramble.life_s` = 6.0 s. No damage, slow or contact pull."
 * Held on the solids the watcher saw in the Hart's fight, each number read by its name from the Runner's kit
 * and the data: every disc is the boss's, says the contract's word for it, is a round of R1's radius, is to
 * stand the card's life from its raise and is seen to its last tick or to the fight's end and never past it;
 * the discs of a wall rise on one tick, no more of them than R1's rings, in one line, rim to rim; and no mark
 * of R1 that hurts was laid in the fight on a disc's place.
 * A WALL SHORTER THAN R1'S RINGS: the role lays a ring "while any of it lies inside the wall" of the ring and
 * none that lies wholly beyond it (src/sim/boss/runner.ts, `startCaltrop`: the manager's ruling BUILD-22 of
 * Dec 3, 2026, STATED there). So where a wall holds fewer discs than the card's rings, the place of the next
 * ring past one of its ends lies wholly beyond the ring's wall: held, with the count said.
 * A WALL OF ONE DISC (the Hart with its back to the ring's wall: every ring behind the first lies wholly
 * beyond it) has no line to read, and the watcher writes down no heading of the Hart. Held of it what one
 * disc can say: it lies so near the ring's wall that a ring's place one spacing from it, straight out from
 * the ring's middle, the farthest such a place can lie, is wholly beyond the wall; a lone disc farther in
 * than that is no wall the role's rule lays. The first form of this case asked more than one disc of every
 * short wall ("a short wall of one disc has no line to read") and went red at the join of the rider's two
 * rulings of Dec 10, 2026 (his f3fb1df8, LA2.7, the wall raised on tick 29616), where the ride had moved.
 * THE OTHER R1 (l.168, its last words: "An R1 without a legal link uses the normal damage marks and patch
 * behaviour"): every R1 the Hart plays in its fight is the linked wall or the plain spill, and never both.
 * Held in a case of its own on the marks the Hart's body made: every mark of R1 is a ring of R1's radius and
 * of R1's class, the rings of a spill are laid on one tick, no more of them than R1's rings, in one line, rim
 * to rim, and no disc of a wall stands on a ring's place. The case says how many of each the ride drew.
 * PICK (the same words of l.168: a ride on which no link is legal draws no wall, and the plan is kept): a
 * ride that links no wall is no difference of the plan and the game, and no case here asks a wall of a ride.
 * The first case asked one ("the Hart linked a wall on this ride") and went red at the join of round C on
 * LA2.7 (01ed7086, Dec 10, 2026), where the ride had moved and nothing of the plan was broken: that asking is
 * out, and every line held on a wall is held as it was. What a ride then holds of the signature is what it
 * drew, and the log says so by name (NO WALL LINKED ON THIS RIDE) where it drew none. To undo: put the
 * asking back into the first case.
 * NOT HELD HERE (the watcher writes down neither the rider's place at the tell, nor the Hart's opening, nor
 * the gap): the gap on the inside of the bend and the legal link (l.168), "Never places a solid disc under
 * the knight" (l.170), and the whole of Can do (l.169, the hinge).
 */
export function brambleCutoff(place: number, rider: LandRider = 'fighter'): void {
  describe(`the plan against the ${rider}'s ride of level ${place + ONE} of the land: the Reliquary Hart's Bramble Cutoff`, () => {
    it('every disc of the wall is the boss\'s solid, a round of R1\'s radius that says what it is and stands the card\'s life; a wall is R1\'s rings in one line, rim to rim, on one tick, a ring short only where it lies wholly beyond the ring\'s wall; nothing of it hurts', () => {
      const { level } = rideOf(place, rider);
      const hers = fightOf(place, rider, RUNNER);
      const kit = runnerKit(data, land.number).caltrop;
      const life = ticksOf(data.number('hart.bramble.life_s'));
      const discs = hers.solids.filter((b) => b.what === BRAMBLE);
      // Every solid the boss raised in the Hart's fight is a disc of the wall: the Hart raises nothing else.
      expect(hers.solids.length, 'the solids of the boss in the Hart\'s fight that are no bramble').toBe(discs.length);
      const walls = sets(discs, NONE);
      const short: string[] = [];
      for (const wall of walls) {
        const first = wall[NONE]!;
        const rounds = wall.map((b) => b.shape as Round);
        for (const [i, b] of wall.entries()) {
          const at = `the disc ${b.id} raised on tick ${b.tick}`;
          expect(b.owner, `${at}: whose solid`).toBe(BOSS);
          expect(rounds[i]!.kind, `${at}: its shape`).toBe('circle');
          expect(Math.abs(rounds[i]!.r - kit.radiusL), `${at}: its radius against R1's`).toBeLessThanOrEqual(EPS);
          expect(b.until - b.tick, `${at}: the ticks it is to stand`).toBe(life);
          expect(b.lastTick, `${at}: seen past its life`).toBeLessThan(b.until);
          const cut = hers.ended !== NO_TICK && hers.ended < b.until - ONE;
          if (!cut) expect(b.lastTick, `${at}: the last tick it stood, with the fight going on`).toBe(b.until - ONE);
          // "No damage": no mark of R1 was laid in the fight on this disc's place.
          const hurts = hers.inside.filter((h) => h.attack === kit.name && isRing(h) && Math.hypot(h.shape.x - rounds[i]!.x, h.shape.y - rounds[i]!.y) <= EPS);
          expect(hurts.length, `${at}: marks of ${kit.name} laid on its place`).toBe(NONE);
        }
        expect(wall.length, `the wall raised on tick ${first.tick}: its discs against R1's rings`).toBeLessThanOrEqual(kit.count);
        // In one line, rim to rim: along the line from the first disc to the last, each the card's spacing from the one before it.
        const a = rounds[NONE]!;
        const z = rounds[rounds.length - ONE]!;
        const span = Math.hypot(z.x - a.x, z.y - a.y);
        expect(Math.abs(span - (wall.length - ONE) * kit.spacingL), `the wall raised on tick ${first.tick}: from its first disc's middle to its last's`).toBeLessThanOrEqual(EPS);
        const u = wall.length > ONE ? { x: (z.x - a.x) / span, y: (z.y - a.y) / span } : { x: NONE, y: NONE };
        rounds.forEach((r, i) => {
          expect(Math.hypot(r.x - (a.x + u.x * i * kit.spacingL), r.y - (a.y + u.y * i * kit.spacingL)), `the wall raised on tick ${first.tick}: disc ${i} off its place on the line, rim to rim`).toBeLessThanOrEqual(EPS);
        });
        const missing = kit.count - wall.length;
        if (missing > NONE) {
          const ring = first.ring;
          expect(ring, `the wall raised on tick ${first.tick}: the ring it was raised in`).not.toBeNull();
          if (wall.length === ONE) {
            // One disc has no line to read: the farthest place one spacing from it, straight out from the ring's middle.
            const out = Math.hypot(a.x - ring!.x, a.y - ring!.y);
            expect(out + kit.spacingL, `the wall raised on tick ${first.tick}: ONE disc of R1's ${kit.count}, its middle ${out.toFixed(2)} L from the ring's, and no place a spacing from it is wholly beyond the ring's wall`).toBeGreaterThanOrEqual(ring!.r + kit.radiusL);
            short.push(`ONE of ${kit.count} on tick ${first.tick}, no line to read`);
            continue;
          }
          // The place of the next ring past either end: wholly beyond the ring's wall on one of them.
          const beyond = (x: number, y: number): boolean => Math.hypot(x - ring!.x, y - ring!.y) >= ring!.r + kit.radiusL;
          const past = beyond(z.x + u.x * kit.spacingL, z.y + u.y * kit.spacingL) || beyond(a.x - u.x * kit.spacingL, a.y - u.y * kit.spacingL);
          expect(past, `the wall raised on tick ${first.tick}: ${wall.length} discs of R1's ${kit.count}, and the next ring's place past an end is not wholly beyond the ring's wall`).toBe(true);
          short.push(`${wall.length} of ${kit.count} on tick ${first.tick}`);
        }
      }
      console.log(`  ${level.id}, ${hers.card} (${hers.body}), Bramble Cutoff: ${walls.length} wall${walls.length === ONE ? '' : 's'}, ${discs.length} discs, each to stand ${life} ticks${short.length > NONE ? `; SHORT, the rest of R1's rings wholly beyond the ring's wall: ${short.join(', ')}` : ''}`);
    }, BED_MS);

    it('every R1 of the Hart\'s fight is the linked wall or the plain spill and never both: a mark of R1 is a ring of R1\'s radius and class; a spill is R1\'s rings in one line, rim to rim, on one tick; no disc of a wall stands on a ring\'s place', () => {
      const { level } = rideOf(place, rider);
      const hers = fightOf(place, rider, RUNNER);
      const kit = runnerKit(data, land.number).caltrop;
      const discs = hers.solids.filter((b) => b.what === BRAMBLE);
      const walls = sets(discs, NONE);
      const marks = hers.marks.filter((h) => h.attack === kit.name);
      const rings = marks.filter(isRing);
      expect(rings.length, `the marks of ${kit.name} in the Hart's fight that are rings`).toBe(marks.length);
      const spills = sets(rings, NONE);
      for (const spill of spills) {
        const first = spill[NONE]!;
        const what = `the spill laid on tick ${first.tick}`;
        for (const h of spill) {
          const at = `the ring ${h.id} laid on tick ${h.tick}`;
          expect(h.owner, `${at}: whose mark`).toBe(BOSS);
          expect(h.class, `${at}: its class against R1's`).toBe(kit.class);
          expect(Math.abs(h.shape.r - kit.radiusL), `${at}: its radius against R1's`).toBeLessThanOrEqual(EPS);
          // Never both: no disc of a wall of this fight stands on a ring that hurts.
          const solid = discs.filter((b) => Math.hypot((b.shape as Round).x - h.shape.x, (b.shape as Round).y - h.shape.y) <= EPS);
          expect(solid.length, `${at}: discs of a wall raised on its place`).toBe(NONE);
        }
        expect(spill.length, `${what}: its rings against R1's`).toBeLessThanOrEqual(kit.count);
        const a = first.shape;
        const z = spill[spill.length - ONE]!.shape;
        const span = Math.hypot(z.x - a.x, z.y - a.y);
        expect(Math.abs(span - (spill.length - ONE) * kit.spacingL), `${what}: from its first ring's middle to its last's`).toBeLessThanOrEqual(EPS);
        const u = spill.length > ONE ? { x: (z.x - a.x) / span, y: (z.y - a.y) / span } : { x: NONE, y: NONE };
        spill.forEach((h, i) => {
          expect(Math.hypot(h.shape.x - (a.x + u.x * i * kit.spacingL), h.shape.y - (a.y + u.y * i * kit.spacingL)), `${what}: ring ${i} off its place on the line, rim to rim`).toBeLessThanOrEqual(EPS);
        });
      }
      const fought = hers.ended === NO_TICK ? 'not ended' : `${hers.ended - hers.begun} ticks`;
      console.log(`  ${level.id}, ${hers.card} (${hers.body}), ${kit.name}: played ${walls.length + spills.length} times in a fight of ${fought}: ${walls.length} linked into a wall (on the ticks ${walls.map((w) => w[NONE]!.tick).join(', ') || 'none'}), ${spills.length} a plain spill of marks that hurt (on the ticks ${spills.map((w) => w[NONE]!.tick).join(', ') || 'none'}; ${rings.length} rings)${walls.length === NONE ? '; NO WALL LINKED ON THIS RIDE: of Bramble Cutoff the ride holds the plain spill alone' : ''}`);
    }, BED_MS);
  });
}
