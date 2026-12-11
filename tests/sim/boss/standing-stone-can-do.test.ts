// STANDING STONE'S "CAN DO", ON THE REAL LOOP. The signature of the Briar Boggart, the Breaker of Gloaming
// Glade, the seventh land (src/sim/boss/breaker-la7.ts; game-plan/boss-cards/LA7-gloaming-glade.md l.52 to
// l.58). Its card's play (l.55): "choose where the shelter will be by where you stand when the Smash comes.
// Bait the Smash to fall between you and the Boggart, step out of the ring, then slip behind the stone
// before the Quake. Riding the strip earns 1.5 s of extra open time before the normal opening"; (l.54) "If
// the knight is inside the strip when the band passes the stone, the Boggart ... flies into a tantrum ...
// for `boggart.tantrum_open_s` = 1.5 s, open (`open_bonus_boss`). Then it goes to haul out the stone, which
// is its normal opening"; (l.54) "the strip behind it stays safe"; (l.53) "The kit's own gap is always drawn
// too and is the guaranteed way out".
//
// tests/sim/boss/breaker-la7.test.ts holds every sentence of the card on the boss's fixture, where the rider
// is a stub the test PLACES in the strip. NOT HELD before this file: that a knight who rides as the card
// says, with the real rider's start and speed, round the real body and the real stone, in the real ring,
// has the Smash fall between him and the Boggart, is out of its ring when it lands, is shown the strip and
// is inside it when the band passes the stone, and has the tantrum for it.
//
// THE RIDE: can-do-ride.ts. HIS WAY, of both knights: the props of the field stand in a Breaker's ring
// (a lord's ring alone clears them: kit/addenda/009-a-lords-ring.md, rule 2), so he rides round the first
// body in his straight way, the Boggart's, the stone or a prop, and takes no place where his body lies in a
// solid. (The first rides knew no prop: one knight stood four loops between a prop and the Boggart's body
// and was hit by every Smash. A test's fault.) While a Charge's lane or the Smash's ring stands he leaves a
// mark he stands in for the nearest clear place, and stands clear of it till it is spent; so he steps out
// of the Landing ring in its tell. With no mark and no stone on the floor he rides for his baiting place:
// the nearest clear place that lies midway between the Smash's ring's middle and the Smash's range from
// the Boggart (so the ring's middle, where the stone lands, falls between him and the Boggart, and the
// Smash is the loop's second attack: ENEMIES-bosses.md l.253), where the stone has room to stand and its
// whole strip behind it as the card draws it (l.53, l.56), and he has room behind the ring to step out of
// it inside the wall. With no mark and the stone standing he slips behind it: he rides for the place on
// the line from the Boggart through the stone, two bodies of his beyond the stone's far side.
// THE TWO KNIGHTS differ by the one thing, where he is while the Quake is told and struck:
//  - THE ONE BEHIND THE STONE, where the Quake's mark shows the strip, rides for the nearest place of the
//    strip's middle line where his body is clear of the stone and the wall, and stands there; where it shows
//    none he leaves the Quake by its gap;
//  - THE ONE IN THE GAP leaves every Quake by the kit's gap (can-do-ride.ts: a hole of a band is no way
//    out), for a place where no part of his body lies in the strip. (The kit turns the gap toward the rider
//    where the gap a quarter turn round is out of his reach, ENEMIES-bosses.md l.280: the gap then lies
//    over the strip, and a knight who stood in both had the tantrum, as the card says.)
// So the knight inside the strip is the cause of the tantrum.
//
// HELD, on every Boggart's fight of the data and both seeds of the bed: the one behind the stone is inside
// the strip, read off the Quake's mark as a player sees it, when the band passes the stone, in every fight;
// each such Quake hits him with nothing from its tell to its recovery's end, a tantrum follows it of
// `boggart.tantrum_open_s`, open all through, and the loop's opening follows the tantrum in the same loop;
// no tantrum follows a Quake he was not inside the strip of. The one in the gap is shown the strip too and
// is outside it when the band passes the stone, in every fight; no tantrum follows any Quake of his.
// PRINTED, read and not held (`READING ...`): every Quake by loop: what planted the stone, whether the strip
// was shown and, where a stone stood with none, the card's cause as the test reads the floor (l.56: the
// stone too near, the wall, and l.53: a prop in the strip, his reach in the tell), where he was when the
// band passed the stone, the tantrum's ticks and those open, the opening's ticks, his hits in it; the hits
// of the fight by card; the steps he stood between a solid and the Boggart's body.
//
// No number of the game is typed: the stone, the ring, its offset, the range and the tantrum are read by name.
import { describe, expect, it, vi } from 'vitest';
import { standingStone, standingStoneOwn } from '../../../src/sim/boss/breaker-la7';
import { kitOf } from '../../../src/sim/boss/kit';
import { firstHit, isHoled, placeFree, PROP_CLASSES, solidsOf, ticksOf, wholeOf } from '../../../src/sim/contract/index';
import type { BoxShape, InputBody, Vec } from '../../../src/sim/contract/index';
import { BED_SEEDS, data } from '../integration/bed';
import { breakersOf, endedBy, listOf, rideFight, ROUND, steerRound, STAND } from './can-do-ride';
import type { Ridden, Where } from './can-do-ride';
import { inside } from './helpers';

/** The limit of a test that rides the real loop (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop"). */
const RIDE_MS = 240_000;
vi.setConfig({ testTimeout: RIDE_MS });

const SIGN = standingStone();
const LAND = SIGN.land;
const BOGGARTS: Where[] = breakersOf(LAND);
/** The pose the signature gives the frame for its opening (breaker-la7.ts, seams.poses.earned). */
const TANTRUM = SIGN.seams.poses!.earned!;
/** The frame's words of the kit's attacks and of the loop's opening (breaker.ts, BreakerNow.attack; index.ts, BossPhase). */
const QUAKE = 'quake';
const OPENING = 'opening';
/** How many loops of the Boggart a ride asks before it ends: a limit of the test. */
const LOOPS_ASKED = 6;
/** How far off a body's middle he keeps where it lies in his way, over its own reach, in bodies of his: a limit of the test. */
const KEEP_BODIES = 1.5;
/** How far beyond the stone's far side he stands, in bodies of his: a limit of the test. */
const BEHIND_BODIES = 2;
/** How far a way out of a mark is looked for, in lengths of his body: a limit of the test. */
const REACH_BODIES = 60;
/** The classes of the field's props (the contract's PROP_CLASSES), as words. */
const PROPS: readonly string[] = PROP_CLASSES;
type Kind = 'behind the stone' | 'in the gap';

interface Quake {
  loop: number;
  /** What planted the stone that stood as the Quake was told ('' with none), and whether its mark showed the strip. */
  planted: string;
  strip: boolean;
  /** Where a stone stood and no strip was shown: the card's cause (l.53, l.56), as the test reads the floor. */
  why: string;
  /** Where he was on the step the band passed the stone: 'inside' the strip or 'outside' it; '' where it did not pass. */
  at: string;
  /** The steps of the tantrum that followed it, and those of them the Boggart stood open. */
  tantrum: number;
  open: number;
  /** The steps of the loop's opening that followed the tantrum. */
  opening: number;
  /** The hits he took from its tell to its recovery's end. */
  hits: number;
}

interface Reading extends Ridden {
  kind: Kind;
  quakes: Quake[];
  /** The steps he stood against a solid of the field and the Boggart's body at once. */
  wedged: number;
}

function ride(where: Where, seed: number, kind: Kind): Reading {
  const quakes: Quake[] = [];
  let now: Quake | null = null;
  /** The Quake whose tantrum and opening are counted: the last told. */
  let last: Quake | null = null;
  let planted = '';
  let stood = false;
  let gone = false;
  let wedged = 0;
  /** The place he chose to leave a mark by, while it is good. */
  let goal: Vec | null = null;
  const smash = kitOf(data, LAND).breaker.smash;
  const half = data.number('boggart.stone_across_L') / 2;
  const lee = data.number('boggart.lee_width_L') / 2;
  const ridden = rideFight(where, seed, LOOPS_ASKED, (step) => {
    const { state, fight, boss, frame, events, marks, body, p, clear } = step;
    const own = standingStoneOwn(fight);
    const ring = fight.ring!;
    const solids = solidsOf(state);
    const stone = own.solid !== undefined ? { x: own.x, y: own.y } : null;
    // What planted the stone: the attack of the frame on the step it first stands.
    if (stone !== null && !stood) planted = frame.attack;
    if (stone === null) planted = '';
    stood = stone !== null;
    const hits = events.filter((e) => e.type === 'riderHit').length;
    const mark = frame.attack === QUAKE ? marks.find((h) => wholeOf(h.shape).kind === 'sector') : undefined;
    const hole: BoxShape | null = mark !== undefined && isHoled(mark.shape) ? mark.shape.hole : null;
    /** How far it is from the Boggart along a way of length one to the ring's wall. */
    const toWall = (ux: number, uy: number): number => {
      const ox = boss.pos.x - ring.x;
      const oy = boss.pos.y - ring.y;
      const b = ox * ux + oy * uy;
      return Math.sqrt(Math.max(0, b * b - (ox * ox + oy * oy - ring.r * ring.r))) - b;
    };
    /**
     * Whether a stone that stands `away` from the Boggart along a way of length one has its whole strip
     * (l.53, l.56): '' where it has, else the card's cause why not.
     */
    const noStrip = (ux: number, uy: number, away: number): string => {
      if (away <= data.number('boggart.stone_min_from_L')) return 'the stone too near the Boggart';
      const from = away + half;
      const cut = [-1, 1].some((side) => Math.hypot(boss.pos.x + ux * from - uy * lee * side - ring.x, boss.pos.y + uy * from + ux * lee * side - ring.y) > ring.r);
      if (cut || toWall(ux, uy) < from + 2 * body) return 'the wall cuts the strip';
      const others = solids.filter((x) => !(x.class === 'barrier' && x.id === own.solid));
      const till = toWall(ux, uy);
      if (firstHit(others, boss.pos.x + ux * from, boss.pos.y + uy * from, boss.pos.x + ux * till, boss.pos.y + uy * till, lee) !== null) return 'a prop stands in the strip';
      return '';
    };
    if (frame.attack === QUAKE && (frame.phase === 'tell' || frame.phase === 'strike' || frame.phase === 'recovery')) {
      if (now === null || gone) {
        let why = '';
        if (stone !== null && hole === null) {
          const away = Math.hypot(stone.x - boss.pos.x, stone.y - boss.pos.y);
          why = away > 0 ? noStrip((stone.x - boss.pos.x) / away, (stone.y - boss.pos.y) / away, away) || 'out of his reach in the tell' : 'the stone too near the Boggart';
        }
        now = { loop: frame.loop, planted, strip: hole !== null, why, at: '', tantrum: 0, open: 0, opening: 0, hits: 0 };
        quakes.push(now);
        last = now;
        gone = false;
      }
      now.hits += hits;
      // "when the band passes the stone" (l.54), read off the mark: the first step of the strike on which
      // the band's outer edge lies beyond the strip's near end, the stone's far side.
      if (now.at === '' && mark !== undefined && hole !== null && mark.phase === 'live') {
        const band = wholeOf(mark.shape);
        const near = Math.hypot(hole.x - hole.hx - boss.pos.x, hole.y - hole.hy - boss.pos.y);
        if (band.kind === 'sector' && band.rOuter > near) now.at = inside(hole, p) ? 'inside' : 'outside';
      }
    } else if (now !== null) gone = true;
    if (last !== null && last.loop === frame.loop) {
      if (fight.pose === TANTRUM) {
        last.tantrum += 1;
        if (fight.open) last.open += 1;
      } else if (frame.phase === OPENING && last.tantrum > 0) last.opening += 1;
    }
    const keep = body * KEEP_BODIES;
    // The round bodies in his way: the Boggart's, the stone, and every prop of the field, a long one as
    // the circle round its middle that holds it.
    const bodies = [{ x: boss.pos.x, y: boss.pos.y, r: boss.radius }, ...solids.filter((x) => x.class === 'barrier' || PROPS.includes(x.class)).map((x) => ({ x: x.shape.x, y: x.shape.y, r: x.shape.kind === 'capsule' ? Math.hypot(x.shape.hx, x.shape.hy) + x.shape.r : x.shape.r }))];
    /** The steering to a place, round the first body that lies in his straight way. */
    const to = (q: Vec): InputBody[] => {
      const dx = q.x - p.x;
      const dy = q.y - p.y;
      const len2 = dx * dx + dy * dy;
      // He has come to the place where less than a tenth of his body is left to it: a limit of the test.
      if (Math.sqrt(len2) < body / 10) return STAND;
      let first: { x: number; y: number; r: number } | null = null;
      let least = Number.POSITIVE_INFINITY;
      for (const c of bodies) {
        const t = Math.min(1, Math.max(0, ((c.x - p.x) * dx + (c.y - p.y) * dy) / len2));
        if (Math.hypot(c.x - (p.x + dx * t), c.y - (p.y + dy * t)) >= c.r + keep || t >= least) continue;
        least = t;
        first = c;
      }
      return first === null ? steerRound(p, q, boss.pos, 0) : steerRound(p, q, first, first.r + keep);
    };
    /** True where his body stands clear of the Boggart, the wall, every mark and every solid of the field. */
    const free = (q: Vec): boolean => clear(q) && placeFree(solids, q.x, q.y, body);
    if (!placeFree(solids, p.x, p.y, body, -body / 10) && Math.hypot(p.x - boss.pos.x, p.y - boss.pos.y) < boss.radius + body * (1 + 1 / 10)) wedged += 1;
    /**
     * The steering to the nearest place that is good, of the sixteen ways and by his body's lengths;
     * standing where he is good. He keeps to the place he chose while it is good (the first rides chose
     * anew on every step, and he went to and fro between two places: a test's fault).
     */
    const nearest = (good: (q: Vec) => boolean): InputBody[] | null => {
      if (good(p)) {
        goal = null;
        return STAND;
      }
      if (goal !== null && good(goal)) return to(goal);
      goal = null;
      for (let n = 1; n <= REACH_BODIES && goal === null; n++) {
        for (const r of ROUND) {
          const q = { x: p.x + r.x * body * n, y: p.y + r.y * body * n };
          if (!good(q)) continue;
          goal = q;
          break;
        }
      }
      return goal === null ? null : to(goal);
    };
    if (marks.length === 0) goal = null;
    if (mark !== undefined && hole !== null && kind === 'behind the stone') {
      // The strip's middle line, from its near end to its far end, and the place of it nearest him where
      // his body is clear of the stone and inside the wall.
      const len = Math.hypot(hole.hx, hole.hy);
      const ux = hole.hx / len;
      const uy = hole.hy / len;
      const along = (p.x - hole.x) * ux + (p.y - hole.y) * uy;
      const from = -len + body * BEHIND_BODIES;
      const till = len - body * BEHIND_BODIES;
      const at = Math.min(Math.max(along, from), Math.max(from, till));
      return to({ x: hole.x + ux * at, y: hole.y + uy * at });
    }
    // Out of a mark he stands in, and clear of it till it is spent: the way of can-do-ride.ts, and round
    // the solids of the field. The knight in the gap takes no place whose body lies in the strip.
    if (marks.length > 0) return nearest((q) => free(q) && (hole === null || (!inside(hole, q) && !ROUND.some((r) => inside(hole, { x: q.x + r.x * body, y: q.y + r.y * body })))));
    if (stone !== null) {
      // "then slip behind the stone before the Quake" (l.55).
      const away = Math.hypot(stone.x - boss.pos.x, stone.y - boss.pos.y);
      if (!(away > 0)) return null;
      const behind = away + half + body * BEHIND_BODIES;
      const q = { x: boss.pos.x + ((stone.x - boss.pos.x) / away) * behind, y: boss.pos.y + ((stone.y - boss.pos.y) / away) * behind };
      return free(q) ? to(q) : null;
    }
    // "choose where the shelter will be by where you stand when the Smash comes. Bait the Smash to fall
    // between you and the Boggart" (l.55): the ring's middle lies its offset from the Boggart toward him;
    // he stands beyond it and within the Smash's range, where the stone has room to stand and its whole
    // strip behind it (l.53), and he has room behind the ring to step out of it.
    const bait = (smash.offsetL + smash.rangeL) / 2;
    const room = smash.offsetL + smash.radiusL + body * BEHIND_BODIES;
    let best: Vec | null = null;
    let least = Number.POSITIVE_INFINITY;
    for (const r of ROUND) {
      const q = { x: boss.pos.x + r.x * bait, y: boss.pos.y + r.y * bait };
      if (!free(q) || !free({ x: boss.pos.x + r.x * room, y: boss.pos.y + r.y * room })) continue;
      if (!placeFree(solids, boss.pos.x + r.x * smash.offsetL, boss.pos.y + r.y * smash.offsetL, half) || noStrip(r.x, r.y, smash.offsetL) !== '') continue;
      const far = Math.hypot(q.x - p.x, q.y - p.y);
      if (far < least) {
        least = far;
        best = q;
      }
    }
    return best === null ? null : to(best);
  }, ({ fight }) => fight.pose === TANTRUM);
  return { ...ridden, kind, quakes, wedged };
}

function say(r: Reading): string {
  const quakes = r.quakes.map((q) => `loop ${q.loop}, ${q.planted === '' ? 'no stone' : `the stone of the ${q.planted}`}${q.strip ? ', the strip shown' : q.why === '' ? '' : `, no strip (${q.why})`}${q.at === '' ? '' : `, he ${q.at} it as the band passed`}${q.tantrum > 0 ? `, a tantrum of ${q.tantrum} ticks, ${q.open} open, then an opening of ${q.opening}` : ''}${q.hits > 0 ? `, ${q.hits} hits` : ''}`);
  return `READING Standing Stone's "can do", ${r.where.level} fight ${r.where.fight}${r.where.stronger ? ' (stronger form)' : ''}, seed ${r.seed}, the knight ${r.kind}: ${r.steps} steps, ended by ${r.ended}; Quakes ${r.quakes.length}: ${quakes.join('; ') || 'none'}; told ${listOf(r.told)}; hits ${listOf(r.hits)}; ${r.wedged} steps between a solid and the Boggart`;
}

describe('Standing Stone\'s "can do" on the real loop (breaker-la7.ts; LA7-gloaming-glade.md l.53 to l.56)', () => {
  const RIDES = BOGGARTS.flatMap((where) => BED_SEEDS.map((seed) => ({ ...where, seed })));
  const tantrumTicks = ticksOf(data.number('boggart.tantrum_open_s'));

  it('the data holds a Boggart\'s fight', () => {
    expect(BOGGARTS.length).toBeGreaterThan(0);
  });

  // l.55: "slip behind the stone before the Quake. Riding the strip earns 1.5 s of extra open time before the normal opening".
  it.each(RIDES)('$level, fight $fight (the stronger form: $stronger), seed $seed: the knight who slips behind the stone is inside the strip when the band passes it; each such Quake hits him with nothing, the Boggart stands open in a tantrum for boggart.tantrum_open_s, and the opening follows', (ride0) => {
    const r = ride({ level: ride0.level, fight: ride0.fight, stronger: ride0.stronger }, ride0.seed, 'behind the stone');
    console.log(say(r));
    expect(r.ended).toBe(endedBy(LOOPS_ASKED));
    const ridden = r.quakes.filter((q) => q.at === 'inside');
    expect(ridden.length).toBeGreaterThan(0);
    for (const q of ridden) {
      expect(q.hits).toBe(0);
      expect(q.tantrum).toBe(tantrumTicks);
      expect(q.open).toBe(tantrumTicks);
      expect(q.opening).toBeGreaterThan(0);
    }
    // No tantrum where he was not inside the strip.
    for (const q of r.quakes) if (q.at !== 'inside') expect(q.tantrum).toBe(0);
  });

  // l.54: "If the knight is inside the strip when the band passes the stone": outside it, no tantrum.
  it.each(RIDES)('$level, fight $fight (the stronger form: $stronger), seed $seed: the knight who leaves every Quake by the kit\'s gap is shown the strip and is outside it when the band passes the stone; no tantrum follows any Quake of his', (ride0) => {
    const r = ride({ level: ride0.level, fight: ride0.fight, stronger: ride0.stronger }, ride0.seed, 'in the gap');
    console.log(say(r));
    expect(r.ended).toBe(endedBy(LOOPS_ASKED));
    expect(r.quakes.filter((q) => q.at === 'outside').length).toBeGreaterThan(0);
    for (const q of r.quakes) {
      expect(q.at).not.toBe('inside');
      expect(q.tantrum).toBe(0);
    }
  });
});
