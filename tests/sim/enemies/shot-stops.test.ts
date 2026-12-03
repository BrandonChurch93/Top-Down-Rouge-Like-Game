// A shot of the Skirmisher's hand ends at the first wall and at a Sand Ridge that stands
// (game-plan/ENEMIES-behaviours.md l.246: "Moving disk diameter 0.22 L, Hit, stopped at first wall or rider
// impact"; l.257: "clipped individually at walls"; l.268: "At wall, rider impact or maximum range stop and
// begin the pool tell"; l.564: "Straight floor-level projectiles from either side, including the rider's
// arrows, terminate at the near edge with a small sand puff, no bounce or penetration"; "an already warned
// Bolt or Ram can only become shorter, never change direction"; l.242: "Only in `FireBand` with a visible
// free line"). The manager's BUILD-30, 2 (b); the first lords' agent's word of Dec 3, 2026, 10:42 AM MT (a
// crest carries Barrier.stopsShots).
// Every number is the data's: the cards' measures by their names (src/sim/enemies/reads.ts), the ridge's
// own two lengths off its card, a setting.
import { describe, expect, it } from 'vitest';
import { atan2, hypot } from '../../../src/core/math';
import { solidCapsule, solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { Barrier, Enemy, EnemyForm, Hazard, Solid, Vec } from '../../../src/sim/contract/index';
import { keysOf } from '../../../src/sim/enemies/hand';
import { cardOf, num } from '../../../src/sim/enemies/reads';
import { lineFree, openLen, rayBearings, shotStops, skirmisher } from '../../../src/sim/enemies/skirmisher';
import { bodyDef, bodyId } from '../../../src/sim/enemies/bodies';
import { SNAG } from '../../../src/sim/enemies/landrule';
import { settingNumber } from '../../../src/data/index';
import { bodiesOf, makeBed } from './driver';
import { makeHandBed } from './handbed';
import type { HandBed } from './handbed';

/** What the rounding may leave of a disk in a solid: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
const BOLT = 'Single Bolt, Skirmisher';
const FAN = 'Fan Shot, elite Skirmisher';
const ACID = 'Acid Glob and Puddle, LA3 Venom Toad';
const RIDGES = 'Sand Ridges, LA4 Flanker, Heavy Shieldbearer and Charger';

/** The ridge's two lengths, off its card's Tell: "a 1.50 L ridge across the locked bearing, 0.45 L thick along it" (l.562). */
const [RIDGE_LONG, RIDGE_THICK] = cardOf(RIDGES).fields['Tell']!.measures.filter((m) => m.unit === 'L').map((m) => m.value) as [number, number];
const R = num(BOLT, 'shotDiameter_L') / 2;
const REACH = num(BOLT, 'shotReach_L');
/** The middle of the FireBand. */
const MID = (num(BOLT, 'rangeFrom_L') + num(BOLT, 'range_L')) / 2;

let nextId = 1;
/** A ridge that stands across the way `dir` with its middle at `at`: a barrier that says it stops shots ('unsaid': one with no such word). */
function crest(at: Vec, dir: Vec, stopsShots: boolean | 'unsaid' = true): Barrier {
  const across = atan2(dir.x, -dir.y);
  const out: Barrier = { id: nextId++, class: 'barrier', shape: solidCapsule(at.x, at.y, RIDGE_LONG, RIDGE_THICK, across), until: Number.MAX_SAFE_INTEGER, owner: 'enemies' };
  if (stopsShots !== 'unsaid') out.stopsShots = stopsShots;
  return out;
}
/** A piece of wall, and a prop of the field, of the ridge's own shape. */
const wall = (at: Vec, dir: Vec): Solid => ({ id: nextId++, class: 'wall', shape: crest(at, dir).shape });
const prop = (at: Vec, dir: Vec): Solid => ({ id: nextId++, class: 'long', shape: crest(at, dir).shape });

function bedWith(form: EnemyForm, land = 'LA1', name = 'Brigand Crossbowman'): { bed: HandBed; e: Enemy } {
  const bed = makeHandBed([skirmisher]);
  bed.rider({ x: 0, y: 0 });
  const e = bed.put(land, name, form, { x: MID, y: 0 });
  return { bed, e };
}

const shotsOf = (bed: HandBed, e: Enemy): Hazard[] => bed.hazardsOf(e).filter((h) => h.own['hand'] === 'skirmisher.shot');
const tip = (h: Hazard): Vec => (h.shape.kind === 'capsule' ? { x: h.shape.x1, y: h.shape.y1 } : { x: NaN, y: NaN });
const gapAt = (s: Solid, p: Vec): number => solidGap(s.shape, p.x, p.y, R);

/** Run a body to the tick of its release; the tick. */
function toRelease(bed: HandBed, e: Enemy): number {
  const k = keysOf(e);
  expect(bed.until(() => k.st === 'strike')).toBe(true);
  return bed.state.clock.tick;
}

/**
 * Fly a regular's Bolt with `solid` put on the field at its release (after the lock, as a ridge rises), the
 * rider ridden off the line. Each tick's tip of the shot while it is in the list, and the tick it was last in it.
 */
function fly(solid: Solid | null, as: 'barrier' | 'solid' = 'barrier'): { bed: HandBed; e: Enemy; tips: Vec[]; releaseAt: number; lastAt: number } {
  const { bed, e } = bedWith('regular');
  const releaseAt = toRelease(bed, e);
  bed.rider({ x: 0, y: REACH });
  if (solid && as === 'barrier') bed.state.field.barriers = [solid as Barrier];
  if (solid && as === 'solid') bed.state.field.solids = [solid];
  const tips: Vec[] = shotsOf(bed, e).map(tip);
  let lastAt = releaseAt;
  bed.until(() => {
    const shot = shotsOf(bed, e)[0];
    if (!shot) return true;
    tips.push(tip(shot));
    lastAt = bed.state.clock.tick;
    return false;
  });
  return { bed, e, tips, releaseAt, lastAt };
}

/** A place on the shooter's line to the rider, a share of the way from the rider. */
const onLine = (share: number): Vec => ({ x: MID * share, y: 0 });
const TO_RIDER: Vec = { x: -1, y: 0 };

describe('what ends a shot, and how far it flies', () => {
  it('a wall and a ridge that says it stops shots; no prop, no pillar, no barrier that does not say so', () => {
    const { bed } = bedWith('regular');
    const at = onLine(1 / 2);
    const ridge = crest(at, TO_RIDER);
    const plain = crest(at, TO_RIDER, 'unsaid');
    const no = crest(at, TO_RIDER, false);
    const piece = wall(at, TO_RIDER);
    const pillar: Solid = { id: nextId++, class: 'pillar', shape: solidCircle(at.x, at.y, RIDGE_THICK) };
    bed.state.field.solids = [prop(at, TO_RIDER), pillar, piece];
    bed.state.field.barriers = [plain, no, ridge];
    expect(shotStops(bed.state).map((s) => s.id)).toEqual([piece.id, ridge.id]);
  });

  it('a disk flies to where its rim meets the near edge, and its whole way where nothing stands', () => {
    const at = onLine(1 / 2);
    const ridge = crest(at, TO_RIDER);
    const open = openLen([ridge], MID, 0, TO_RIDER.x, TO_RIDER.y, REACH, R);
    // The ridge's near face is half its thickness before its middle; the disk's centre its own radius before that.
    expect(open).toBeCloseTo(MID - at.x - RIDGE_THICK / 2 - R);
    expect(gapAt(ridge, { x: MID - open, y: 0 })).toBeCloseTo(0);
    expect(openLen([], MID, 0, TO_RIDER.x, TO_RIDER.y, REACH, R)).toBe(REACH);
    // A ridge beside the way, clear of the disk's width, and one behind the start: the whole way.
    expect(openLen([crest({ x: at.x, y: RIDGE_LONG }, TO_RIDER)], MID, 0, TO_RIDER.x, TO_RIDER.y, REACH, R)).toBe(REACH);
    expect(openLen([crest({ x: MID + RIDGE_LONG, y: 0 }, TO_RIDER)], MID, 0, TO_RIDER.x, TO_RIDER.y, REACH, R)).toBe(REACH);
  });
});

describe('Single Bolt against a ridge that rises after its lock', () => {
  const whole = fly(null);

  it('with nothing in its way the Bolt flies its whole reach', () => {
    expect(whole.lastAt - whole.releaseAt).toBe(whole.bed.ctx.ticks(num(BOLT, 'shotTravel_s')) - 1);
    expect(MID - whole.tips[whole.tips.length - 1]!.x).toBeCloseTo(REACH);
  });

  it('it ends at the near edge: made shorter, on its own line, never in the ridge, never past it', () => {
    const ridge = crest(onLine(1 / 2), TO_RIDER);
    const { tips, releaseAt, lastAt } = fly(ridge);
    const last = tips[tips.length - 1]!;
    for (const p of tips) {
      expect(gapAt(ridge, p)).toBeGreaterThanOrEqual(-ROUND);
      expect(p.x).toBeGreaterThan(ridge.shape.x);
      // Never off the line of its lock.
      expect(p.y).toBe(0);
    }
    expect(gapAt(ridge, last)).toBeLessThanOrEqual(ROUND);
    expect(lastAt - releaseAt).toBeLessThan(whole.lastAt - whole.releaseAt);
    // Until the ridge it flew as with none, place for place.
    for (let i = 0; i < tips.length - 1; i++) expect(tips[i]).toEqual(whole.tips[i]);
  });

  it('a rider behind the ridge is not hit; with no ridge the same shot lands on him', () => {
    const run = (ridge: Barrier | null): number => {
      const { bed, e } = bedWith('regular');
      toRelease(bed, e);
      if (ridge) bed.state.field.barriers = [ridge];
      bed.until(() => shotsOf(bed, e).length === 0);
      return bed.touches.length;
    };
    expect(run(null)).toBe(1);
    expect(run(crest(onLine(1 / 2), TO_RIDER))).toBe(0);
  });

  it('its last step, to the edge, can still land: a rider beside the place it ends at is hit on that tick, and the shot is gone on the next', () => {
    // A ridge set so that the shot ends half a step past a whole count of steps.
    const { bed, e } = bedWith('regular');
    const releaseAt = toRelease(bed, e);
    const step = REACH / bed.ctx.ticks(num(BOLT, 'shotTravel_s'));
    const steps = Math.floor(MID / 2 / step);
    const endX = MID - (steps + 1 / 2) * step;
    const ridge = crest({ x: endX - R - RIDGE_THICK / 2, y: 0 }, TO_RIDER);
    bed.state.field.barriers = [ridge];
    // Beside the end, as far off the line as the two radii reach less a little: within the last half step's
    // touch and out of the touch of the step before.
    const reach = R + bed.data.number('rider_hurt_radius_L');
    const off = Math.sqrt(reach * reach - (step * step) / (steps * steps));
    expect(off).toBeLessThan(reach);
    expect(hypot(step / 2, off)).toBeGreaterThan(reach);
    bed.rider({ x: endX, y: off });
    expect(bed.until(() => bed.touches.length > 0 || shotsOf(bed, e).length === 0)).toBe(true);
    expect(bed.touches.length).toBe(1);
    expect(bed.touches[0]!.tick).toBe(releaseAt + steps);
    expect(bed.state.hazards).toEqual([]);
  });

  it('a piece of wall ends it as a ridge does; a prop, and a barrier that stops no shot, do not', () => {
    const at = onLine(1 / 2);
    const ridge = fly(crest(at, TO_RIDER));
    expect(fly(wall(at, TO_RIDER), 'solid').tips).toEqual(ridge.tips);
    expect(fly(prop(at, TO_RIDER), 'solid').tips).toEqual(whole.tips);
    expect(fly(crest(at, TO_RIDER, 'unsaid')).tips).toEqual(whole.tips);
  });

  it('a ridge on its very first step ends it on the tick of its release', () => {
    const { bed, e } = bedWith('regular');
    const k = keysOf(e);
    bed.until(() => k.st === 'tell');
    // Risen in the tell, its near face a disk's radius and the rounding's bound from the shooter's place.
    const step = REACH / bed.ctx.ticks(num(BOLT, 'shotTravel_s'));
    const ridge = crest({ x: MID - R - step / 2 - RIDGE_THICK / 2, y: 0 }, TO_RIDER);
    bed.state.field.barriers = [ridge];
    const releaseAt = toRelease(bed, e);
    const shot = shotsOf(bed, e)[0]!;
    expect(MID - tip(shot).x).toBeCloseTo(step / 2);
    expect(gapAt(ridge, tip(shot))).toBeGreaterThanOrEqual(-ROUND);
    bed.step();
    expect(bed.state.clock.tick).toBe(releaseAt + 1);
    expect(shotsOf(bed, e)).toEqual([]);
    expect(bed.touches).toEqual([]);
  });
});

describe('"Only in FireBand with a visible free line"', () => {
  it('no tell while a ridge or a wall stands between; a tell on the tick after it is gone', () => {
    for (const as of ['barrier', 'solid'] as const) {
      const { bed, e } = bedWith('regular');
      const k = keysOf(e);
      const at = onLine(1 / 2);
      if (as === 'barrier') bed.state.field.barriers = [crest(at, TO_RIDER)];
      else bed.state.field.solids = [wall(at, TO_RIDER)];
      expect(lineFree(bed.state, e, BOLT, TO_RIDER)).toBe(false);
      // Held on its place (it strafes while it may not shoot, and would walk round the ridge's tip).
      bed.step(bed.ctx.ticks(num(BOLT, 'tell_s')), () => {
        expect(k.st).toBe('move');
        e.pos = { x: MID, y: 0 };
      });
      bed.state.field.barriers = [];
      bed.state.field.solids = [];
      bed.step();
      expect(k.st).toBe('tell');
    }
  });

  it('a ridge behind the rider, one beside the line, a prop and a barrier that stops no shot hide nothing', () => {
    const cases: { barriers?: Barrier[]; solids?: Solid[] }[] = [
      { barriers: [crest({ x: -RIDGE_LONG, y: 0 }, TO_RIDER)] },
      { barriers: [crest({ x: MID / 2, y: RIDGE_LONG }, TO_RIDER)] },
      { solids: [prop(onLine(1 / 2), TO_RIDER)] },
      { barriers: [crest(onLine(1 / 2), TO_RIDER, false)] },
    ];
    for (const c of cases) {
      const { bed, e } = bedWith('regular');
      bed.state.field.barriers = c.barriers ?? [];
      bed.state.field.solids = c.solids ?? [];
      expect(lineFree(bed.state, e, BOLT, TO_RIDER)).toBe(true);
      bed.step();
      expect(keysOf(e).st).toBe('tell');
    }
  });
});

describe('Fan Shot: each ray by itself', () => {
  /** A round piece of wall on the way of the fan's ray `i`, half the reach from the shooter. */
  function onRay(i: number): { piece: Solid; dir: Vec; far: number } {
    const dir = rayBearings(FAN, TO_RIDER)[i]!;
    const far = num(FAN, 'shotReach_L') / 2;
    return { piece: { id: nextId++, class: 'wall', shape: solidCircle(MID + dir.x * far, dir.y * far, R) }, dir, far };
  }
  const farOf = (h: Hazard): number => hypot(tip(h).x - MID, tip(h).y);

  it('the piece of wall stands on one side ray alone, clear of the centre ray', () => {
    const { piece, far } = onRay(1);
    expect(far).toBeLessThan(MID - R - makeHandBed([skirmisher]).data.number('rider_hurt_radius_L'));
    expect(solidGap(piece.shape, MID - far, 0, R)).toBeGreaterThan(0);
    expect(openLen([piece], MID, 0, TO_RIDER.x, TO_RIDER.y, num(FAN, 'shotReach_L'), R)).toBe(num(FAN, 'shotReach_L'));
  });

  it('at the lock the line of a ray that a wall cuts ends at the wall, and the other lines are whole', () => {
    const { bed, e } = bedWith('elite');
    const { piece, far } = onRay(1);
    bed.state.field.solids = [piece];
    bed.step();
    expect(keysOf(e).st).toBe('tell');
    const lines = bed.hazardsOf(e);
    expect(lines.length).toBe(num(FAN, 'rays'));
    lines.forEach((h, i) => {
      if (i !== 1) return expect(farOf(h)).toBeCloseTo(num(FAN, 'shotReach_L'));
      // Its rim on the wall's: two radii short of the wall's middle.
      expect(farOf(h)).toBeCloseTo(far - R - R);
      expect(gapAt(piece, tip(h))).toBeCloseTo(0);
    });
  });

  it('in flight the ray the wall ends goes alone: the others fly their whole reach', () => {
    const { bed, e } = bedWith('elite');
    const { piece } = onRay(1);
    bed.state.field.solids = [piece];
    const releaseAt = toRelease(bed, e);
    bed.rider({ x: 0, y: -REACH - REACH });
    const ids = shotsOf(bed, e).map((h) => h.id);
    expect(ids.length).toBe(num(FAN, 'rays'));
    const lastAt = new Map<number, number>();
    const lastFar = new Map<number, number>();
    bed.until(() => {
      for (const h of shotsOf(bed, e)) {
        expect(gapAt(piece, tip(h))).toBeGreaterThanOrEqual(-ROUND);
        lastAt.set(h.id, bed.state.clock.tick);
        lastFar.set(h.id, farOf(h));
      }
      return shotsOf(bed, e).length === 0;
    });
    const travel = bed.ctx.ticks(num(FAN, 'shotTravel_s')) - 1;
    ids.forEach((id, i) => {
      if (i === 1) {
        expect(lastAt.get(id)! - releaseAt).toBeLessThan(travel);
        return;
      }
      expect(lastAt.get(id)! - releaseAt).toBe(travel);
      expect(lastFar.get(id)).toBeCloseTo(num(FAN, 'shotReach_L'));
    });
    expect(bed.touches).toEqual([]);
  });

  it('"one Hit maximum" holds after it: the centre ray lands on the rider and the last ray goes with it on the next tick', () => {
    const { bed, e } = bedWith('elite');
    const { piece } = onRay(1);
    bed.state.field.solids = [piece];
    toRelease(bed, e);
    // The side ray is ended first, and the two others fly on.
    expect(bed.until(() => shotsOf(bed, e).length < num(FAN, 'rays'))).toBe(true);
    expect(bed.touches).toEqual([]);
    expect(shotsOf(bed, e).length).toBe(num(FAN, 'rays') - 1);
    bed.step();
    expect(shotsOf(bed, e).length).toBe(num(FAN, 'rays') - 1);
    expect(bed.until(() => bed.touches.length > 0)).toBe(true);
    const hitAt = bed.state.clock.tick;
    bed.step();
    expect(bed.state.clock.tick).toBe(hitAt + 1);
    expect(bed.touches.length).toBe(1);
    expect(bed.state.hazards).toEqual([]);
  });
});

describe('Acid Glob: "At wall, rider impact or maximum range stop and begin the pool tell"', () => {
  it('a glob that a ridge ends fills its ring where it stopped, before the ridge', () => {
    const { bed, e } = bedWith('regular', 'LA3', 'Venom Toad');
    toRelease(bed, e);
    bed.rider({ x: 0, y: REACH });
    const ridge = crest(onLine(1 / 2), TO_RIDER);
    bed.state.field.barriers = [ridge];
    const ring = (): Hazard | undefined => bed.state.hazards.find((h) => h.shape.kind === 'circle' && h.shape.r > 0);
    expect(bed.until(() => ring() !== undefined)).toBe(true);
    const pool = ring()!;
    expect(pool.shape.kind === 'circle' && pool.shape.r).toBe(num(ACID, 'poolDiameter_L') / 2);
    const centre = pool.shape.kind === 'circle' ? { x: pool.shape.x, y: pool.shape.y } : { x: NaN, y: NaN };
    expect(centre.y).toBe(0);
    expect(gapAt(ridge, centre)).toBeGreaterThanOrEqual(-ROUND);
    expect(gapAt(ridge, centre)).toBeLessThanOrEqual(ROUND);
    expect(centre.x).toBeGreaterThan(ridge.shape.x);
  });
});

describe('a ridge that stands, in the rules\' own module', () => {
  const probe = makeBed();
  const far = settingNumber('prop_min_gap_L');

  it('a Thorn Archer\'s bolt that a ridge ends leaves its snag where it stopped (l.539), before the ridge', () => {
    const bed = makeBed();
    const rider = { ...bed.state.rider.pos };
    const e = bed.put(bodyId(bed.data, 'LA2', 'Thorn Archer'), 'regular', { x: rider.x + MID, y: rider.y });
    const shot = (): Hazard | undefined => bed.state.hazards.find((h) => h.ownerId === e.id && h.phase === 'live' && h.shape.kind === 'capsule');
    const snags = (): Hazard[] => bed.state.hazards.filter((h) => h.own['hand'] === SNAG);
    const most = bed.ctx.ticks(settingNumber('despawn_far_delay_s'));
    let left = most;
    while (!shot() && left-- > 0) bed.step();
    const first = shot()!;
    expect(first).toBeDefined();
    const from = { ...first.prev! };
    const step = hypot(first.own['vx'] as number, first.own['vy'] as number);
    const dir = { x: (first.own['vx'] as number) / step, y: (first.own['vy'] as number) / step };
    // The ridge rises across the bolt's line, half its reach on; the rider rides off the line.
    const ridge = crest({ x: from.x + dir.x * (REACH / 2), y: from.y + dir.y * (REACH / 2) }, dir);
    bed.state.field.barriers = [ridge];
    bed.state.rider.pos = { x: from.x, y: from.y + REACH + REACH };
    let lastTip: Vec = tip(first);
    left = most;
    while (snags().length === 0 && left-- > 0) {
      bed.step();
      const now = shot();
      if (now) {
        lastTip = tip(now);
        expect(gapAt(ridge, lastTip)).toBeGreaterThanOrEqual(-ROUND);
      }
    }
    expect(snags().length).toBe(1);
    const snag = snags()[0]!;
    const at = snag.shape.kind === 'circle' ? { x: snag.shape.x, y: snag.shape.y } : { x: NaN, y: NaN };
    expect(at).toEqual(lastTip);
    expect(gapAt(ridge, at)).toBeLessThanOrEqual(ROUND);
    // Short of its reach, and laid before its travel's time was over.
    expect(hypot(at.x - from.x, at.y - from.y)).toBeLessThan(REACH / 2);
    expect(bed.state.clock.tick).toBeLessThan(first.endAt);
  });

  it('a Ram stops at first contact with a ridge that rose across its lane and takes its own Recovery from there (l.564)', () => {
    const RAM = 'Ram, Telegraphed Charger';
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const e = bed.put(bodyId(bed.data, 'LA1', 'Battering Rammer'), 'regular', { x: rider.x + (num(RAM, 'rangeFrom_L') + num(RAM, 'range_L')) / 2, y: rider.y });
    const most = bed.ctx.ticks(settingNumber('despawn_far_delay_s'));
    // Held where it stands (a root is a slow of nought) until its tell begins.
    e.slowMult = 0;
    let left = most;
    while (e.act?.state !== 'tell' && left-- > 0) bed.step();
    e.slowMult = 1;
    expect(e.act?.state).toBe('tell');
    const from = { ...e.pos };
    const dir = { ...e.act!.dir };
    // Risen in the lane's tell, across it, a third of the lane on.
    const ridge = crest({ x: from.x + dir.x * (num(RAM, 'laneLength_L') / 3), y: from.y + dir.y * (num(RAM, 'laneLength_L') / 3) }, dir);
    bed.state.field.barriers = [ridge];
    left = most;
    while (e.act?.state !== 'strike' && left-- > 0) bed.step();
    const strikeAt = bed.state.clock.tick;
    left = most;
    while (e.act?.state === 'strike' && left-- > 0) {
      bed.step();
      expect(solidGap(ridge.shape, e.pos.x, e.pos.y, e.radius)).toBeGreaterThanOrEqual(-ROUND);
      // Never off the lane's line: no ricochet.
      expect(Math.abs((e.pos.x - from.x) * dir.y - (e.pos.y - from.y) * dir.x)).toBeLessThanOrEqual(ROUND);
    }
    expect(e.act?.state).toBe('recover');
    // Before the lane's time was over, against the ridge, short of the lane's end; the card's own Recovery.
    expect(bed.state.clock.tick - strikeAt).toBeLessThan(bed.ctx.ticks(num(RAM, 'strike_s')));
    expect(e.act!.until - bed.state.clock.tick).toBe(bed.ctx.ticks(num(RAM, 'recovery_s')));
    const went = (e.pos.x - from.x) * dir.x + (e.pos.y - from.y) * dir.y;
    expect(went).toBeGreaterThan(0);
    expect(went).toBeLessThan(num(RAM, 'laneLength_L') / 3);
    expect(solidGap(ridge.shape, e.pos.x, e.pos.y, e.radius)).toBeLessThan(num(RAM, 'laneLength_L') / bed.ctx.ticks(num(RAM, 'strike_s')));
    // No hit of the lane left to land, and it stays where it stopped.
    const stop = { ...e.pos };
    bed.step();
    expect(bed.state.hazards.filter((h) => h.ownerId === e.id && h.phase === 'live')).toEqual([]);
    expect(Math.abs(e.pos.x - stop.x) + Math.abs(e.pos.y - stop.y)).toBeLessThanOrEqual(ROUND);
  });

  it('no Ram begins across a ridge that stands in its lane; it begins when the ridge is gone (l.564: "New attack previews treat the ridge as solid terrain")', () => {
    const RAM = 'Ram, Telegraphed Charger';
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const d = (num(RAM, 'rangeFrom_L') + num(RAM, 'range_L')) / 2;
    const e = bed.put(bodyId(bed.data, 'LA1', 'Battering Rammer'), 'regular', { x: rider.x + d, y: rider.y });
    e.slowMult = 0;
    // Behind the rider, on the lane: clear of the body and of the rider, within the lane's length.
    const ridge = crest({ x: rider.x - (num(RAM, 'laneLength_L') - d) / 2, y: rider.y }, TO_RIDER);
    expect(d + (num(RAM, 'laneLength_L') - d) / 2).toBeLessThan(num(RAM, 'laneLength_L'));
    bed.state.field.barriers = [ridge];
    const wait = bed.ctx.ticks(settingNumber('arrival_grace_s') + num(RAM, 'cooldown_s') + num(RAM, 'tell_s'));
    for (let i = 0; i < wait; i++) {
      bed.step();
      expect(e.act?.state ?? 'move').toBe('move');
    }
    bed.state.field.barriers = [];
    bed.step();
    expect(e.act?.state).toBe('tell');
  });

  it('a ground body walks round it and is never in it (l.564: "solid for mounted and ordinary grounded movement")', () => {
    const walker = bodiesOf(probe).find((b) => b.form === 'regular')!;
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const ridge = crest({ x: rider.x + far, y: rider.y }, TO_RIDER);
    bed.state.field.barriers = [ridge];
    const e = bed.put(walker.body, 'regular', { x: rider.x + far + far, y: rider.y });
    expect(bodyDef(bed.data, walker.body, 'regular').flies).toBe(false);
    const near = far - RIDGE_THICK / 2 - e.radius;
    let left = bed.ctx.ticks(settingNumber('despawn_far_delay_s'));
    while (hypot(e.pos.x - rider.x, e.pos.y - rider.y) > near && left-- > 0) {
      bed.step();
      expect(solidGap(ridge.shape, e.pos.x, e.pos.y, e.radius)).toBeGreaterThanOrEqual(-ROUND);
    }
    // Past it: nearer the rider than the ridge's near face.
    expect(hypot(e.pos.x - rider.x, e.pos.y - rider.y)).toBeLessThanOrEqual(near);
  });

  it('a body that flies passes over it, place for place as with no ridge ("explicitly airborne travel keep their card rules")', () => {
    const flier = (() => {
      for (const land of probe.data.tables.rosters) {
        const body = land.bodies.find((b) => b.fields['Behaviour']?.raw === 'Flier');
        if (body) return bodyId(probe.data, land.code, body.name);
      }
      throw new Error('the rosters hold no Flier');
    })();
    const bed = makeBed();
    const open = makeBed();
    const rider = bed.state.rider.pos;
    const ridge = crest({ x: rider.x + far, y: rider.y }, TO_RIDER);
    bed.state.field.barriers = [ridge];
    const e = bed.put(flier, 'regular', { x: rider.x + far + far, y: rider.y });
    const twin = open.put(flier, 'regular', { ...e.pos });
    let over = 0;
    for (let i = 0; i < bed.ctx.ticks(settingNumber('despawn_far_delay_s')) && e.pos.x > rider.x + far - RIDGE_THICK; i++) {
      bed.step();
      open.step();
      expect(e.pos).toEqual(twin.pos);
      if (solidGap(ridge.shape, e.pos.x, e.pos.y, e.radius) < 0) over += 1;
    }
    expect(over).toBeGreaterThan(0);
  });
});
