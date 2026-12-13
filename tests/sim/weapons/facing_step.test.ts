// THE STEP THE FACING IS READ ON, for the four weapons whose hit lasts more than a step and lies on the facing.
// The plan: game-plan/BALANCE-weapons.md l.120 ("angles are measured from the facing, positive to the knight's
// left"), l.124 (the Greatsword: "follows the knight: yes, both cuts are centred on the knight every frame"),
// l.125 (the Lance: "the lane is fixed to the knight while it is live"), l.131 (the Horn: the cone on the
// facing, each foe once a gust). The plan names no step on which the facing is read.
//
// THE RULE HELD HERE (the lead's ruling of Dec 7, 2026, 12:28 AM MT, a rule of the game by the lead; Brandon's
// word of Dec 5: he cannot tell where his weapons will hit): "Each side cut reads the facing ONCE, on the first
// step of its own wind-up, and holds it to the cuts end; the centre follows the knight every step; cut 1s
// wind-up starts at the attacks start, a later cuts on the step after the cut before ends. The evolved circle:
// untouched." And: "THE OTHER THREE STAY AS BUILT: the Lance (l.125: the lane is fixed to the knight while it
// is live; the lance is in his hand), the Unbroken Charge (he rides it), the Frost Horn (l.131: the cone is a
// breath from his front, each foe once a gust)": each reads the facing on every step, held below so that the
// choice is held and is no accident.
// THE LANCE SINCE DEC 12, 2026 (the lead's wb101 of 12:41 PM MT, his row O1940, the keeper's row O3378; kit/addenda/051, rule 5:
// "a weapon fires on the tick its tell is born. What that firing brings, the cut and every shape of it, falls
// where the tell lay and goes the way he had on the tell's tick"; rule 7: "nothing is turned after its firing"):
// "the lance takes the way once on the first tick of the tell and keeps it for the tell, the lane and the burst,
// as the greatsword does; its place still follows the knight (game-plan/BALANCE-weapons.md l.125)". The Lance's
// block below is TURNED to hold that: what it held before (a half turn on a step turns the shape on that step)
// is what the order ends. The Unbroken Charge stands as it stood; the Frost Horn follows.
// THE FROST HORN SINCE DEC 12, 2026 (the lead's el69 of 11:05 PM MT, the keeper's row O3387; kit/addenda/051,
// l.29, rule 5, and l.31, rule 7): "it takes the way once, on the first tick of its tell, and keeps it for the
// tell and the gust of that attack; its place still follows the knight on every tick (l.131, Follows the
// knight: yes). A plain turn in the wind-up or the hit span turns that gust no more than a roll does." His
// ruling of Dec 7 for the Horn (above) is withdrawn by el69 (3). The Horn's block below is TURNED to hold that:
// what it held before (a half turn on a step turns the shape on that step) is what el69 ends. The Unbroken
// Charge stands here as it stood.
//
// THE BED: the knight stands; the direction he last rode is laid by the test's hand (helper.ts, `ridden`) and
// turned half a turn before the fire of one step. No rider module rides, so nothing else turns him. The bed is
// weaponFixture's: the view of 1 by name (BED_VIEW); no test here is about the view.
// No number of the game is typed here: every time is read from the shapes the weapon lists (contract 3, W1:
// a shape's `from` and `until`), every length from the data.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber, settings } from '../../../src/data/index';
import type { AnyShape, WeaponShape } from '../../../src/sim/contract/index';
import { stepSeconds } from '../../../src/sim/contract/index';
import { inSector } from '../../../src/sim/weapons/frame';
import { bound, checkRows, forward, fusionRow, ridden, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: none
// stands on vitest's own). No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

/** What the rounding may leave, of a length in L or an angle: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
const TURN = 2 * Math.PI;
/**
 * The field's own count (no number of the game): the bodies of a ring round the knight, an even count, so that
 * every body has one standing opposite it through the knight.
 */
const RING = 24;
/** A share of the ring's step the ring stands off his line by: no body stands on a line a cut ends on. */
const OFF = (Math.sqrt(5) - 1) / 2;

interface Step {
  /** Every shape the weapon lists on this step. */
  shapes: WeaponShape[];
  /** The bodies hit on this step, in the order they were hit. */
  hits: number[];
  /** The knight's place on this step. */
  at: { x: number; y: number };
}

interface Ride { fx: WeaponFixture; steps: Step[]; first: number }

/**
 * `attacks` whole attacks of the weapon, a step at a time: from the step the first attack starts to the step
 * before attack `attacks + 1` starts. `before(step)` runs before the fire of the step of that number, counted
 * from the first attack's start.
 */
function ride(fx: WeaponFixture, before: (step: number, fx: WeaponFixture) => void = () => undefined, attacks = 1): Ride {
  const first = fx.state.clock.tick;
  const steps: Step[] = [];
  const turn = bound(fx);
  let seen = fx.hits.length;
  while (turn()) {
    before(steps.length, fx);
    run(fx, 1);
    if ((fx.slot.own['attackNo'] as number) > attacks) break;
    steps.push({
      shapes: structuredClone(fx.state.shapes), hits: fx.hits.slice(seen).map((h) => h.enemyId),
      at: { ...fx.state.rider.pos },
    });
    seen = fx.hits.length;
  }
  return { fx, steps, first };
}

/** The knight turns half a turn where he stands: the direction he last rode, turned about. */
function halfTurn(fx: WeaponFixture): void {
  const way = forward(fx);
  ridden(fx, -way.x, -way.y);
}

/** A turn of half a turn before the fire of step `on`, and nothing else. */
const turnOn = (on: number) => (step: number, fx: WeaponFixture): void => {
  if (step === on) halfTurn(fx);
};

/** The spans of the shapes of one phase a ride lists, in steps from the ride's first, in the order they open. */
function spans(r: Ride, phase: WeaponShape['phase']): { id: number; from: number; until: number }[] {
  const out = new Map<number, { id: number; from: number; until: number }>();
  for (const s of r.steps) for (const w of s.shapes) if (w.phase === phase) out.set(w.id, { id: w.id, from: w.from - r.first, until: w.until - r.first });
  return [...out.values()].sort((a, b) => a.from - b.from);
}

/**
 * The shape of one phase listed on a step: the one whose span holds the step. `kind`: the one of that kind,
 * where the weapon lists another thing beside it (the Charge's wave, called by a hit, beside its lane).
 */
function listed(r: Ride, step: number, phase: WeaponShape['phase'] = 'live', kind?: AnyShape['kind']): AnyShape {
  const tick = r.first + step;
  const found = r.steps[step]!.shapes.filter((w) => w.phase === phase && w.from <= tick && tick <= w.until && (kind === undefined || w.shape.kind === kind));
  if (found.length !== 1) throw new Error(`step ${step} lists ${found.length} shapes of the phase ${phase}`);
  return found[0]!.shape;
}

/** An angle's distance from another, round the circle. */
const apart = (a: number, b: number): number => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const near = (a: number, b: number): boolean => Math.abs(a - b) <= ROUND * Math.max(1, Math.abs(a), Math.abs(b));

/** `b` is `a` turned half a turn about the knight's place `at`: a sector's way, a lane's far end. */
function turnedHalf(a: AnyShape, b: AnyShape, at: { x: number; y: number }): boolean {
  if (a.kind === 'sector' && b.kind === 'sector') {
    return near(a.x, b.x) && near(a.y, b.y) && near(a.rOuter, b.rOuter) && near(a.halfAngle, b.halfAngle) && apart(a.dir + TURN / 2, b.dir) <= ROUND;
  }
  if (a.kind === 'capsule' && b.kind === 'capsule') {
    return near(a.x0, b.x0) && near(a.y0, b.y0) && near(a.r, b.r) && near(at.x + at.x - a.x1, b.x1) && near(at.y + at.y - a.y1, b.y1);
  }
  return false;
}

/** A ring of RING still bodies round the knight, `far` from him, counted from his way forward. */
function ring(fx: WeaponFixture, far: number): number[] {
  const way = forward(fx);
  const ahead = Math.atan2(way.y, way.x);
  const ids: number[] = [];
  for (let i = 0; i < RING; i++) {
    const a = ahead + ((i + OFF) * TURN) / RING;
    ids.push(still(fx, Math.cos(a) * far, Math.sin(a) * far).id);
  }
  return ids;
}

describe('the Greatsword: each side cut reads the facing once, on the first step of its own wind-up (the lead, Dec 7, 2026, 12:28 AM MT)', () => {
  const ID = 'greatsword';
  const sideCuts = settingNumber('w_greatsword_cuts');
  const hasCircle = (r: CheckRow): boolean => r.form === 'evolved' && settings['w_greatsword_circle_cut_evolved'].value === true;

  /** A fixture with the ring at half the row's reach, and the ring's bodies in its order. */
  function bed(r: CheckRow): { fx: WeaponFixture; ids: number[] } {
    const fx = weaponFixture(ID, r.rank, r.form);
    return { fx, ids: ring(fx, rowSetting('w_greatsword_radius_L', r) / 2) };
  }

  /** The ride with no turn, and each cut's own span: its wind-up's first step, its hit span's first and last. */
  function plain(r: CheckRow): { ride: Ride; cuts: { wind: number; from: number; until: number }[] } {
    const p = ride(bed(r).fx);
    const live = spans(p, 'live');
    // Cut 1's wind-up starts at the attack's start; a later cut's on the step after the cut before ends.
    return { ride: p, cuts: live.map((c, i) => ({ wind: i === 0 ? 0 : live[i - 1]!.until + 1, from: c.from, until: c.until })) };
  }

  for (const r of checkRows(ID)) {
    it(`${r.label}: the ride lists ${sideCuts} side cuts${hasCircle(r) ? ' and the circle' : ''}, each with a wind-up before it, and each side cut hits`, () => {
      const { ride: p, cuts } = plain(r);
      expect(cuts.length).toBe(sideCuts + (hasCircle(r) ? 1 : 0));
      for (const c of cuts) {
        expect(c.wind).toBeLessThan(c.from);
        expect(p.steps.slice(c.from, c.until + 1).some((s) => s.hits.length > 0)).toBe(true);
      }
    });

    for (let i = 0; i < sideCuts; i++) {
      it(`${r.label}, cut ${i + 1}: a half turn on any step after the first of its wind-up, to the last of its hit span, moves no hit and no shape`, () => {
        const { ride: p, cuts } = plain(r);
        const c = cuts[i]!;
        for (let on = c.wind + 1; on <= c.until; on++) {
          const t = ride(bed(r).fx, turnOn(on));
          // Everything the weapon lists and every hit, on every step to the cut's end, is the unturned ride's.
          expect(t.steps.slice(0, c.until + 1), `a half turn before the fire of step ${on}`).toEqual(p.steps.slice(0, c.until + 1));
        }
      });

      it(`${r.label}, cut ${i + 1}: a half turn on the first step of its wind-up turns the whole cut, and its hits lie in the arc it lists`, () => {
        const { ride: p, cuts } = plain(r);
        const c = cuts[i]!;
        const { fx, ids } = bed(r);
        const t = ride(fx, turnOn(c.wind));
        const hit: number[] = [];
        for (let s = c.from; s <= c.until; s++) {
          const arc = listed(t, s);
          expect(turnedHalf(listed(p, s), arc, t.steps[s]!.at), `step ${s}`).toBe(true);
          hit.push(...t.steps[s]!.hits);
        }
        // The cut hits where it is listed: every body it hits stands in the turned arc, and it hits one at least.
        const arc = listed(t, c.from);
        if (arc.kind !== 'sector') throw new Error('the Greatsword lists a cut that is no sector');
        expect(hit.length).toBeGreaterThan(0);
        for (const id of hit) {
          const body = fx.state.enemies.find((e) => e.id === id)!;
          expect(ids).toContain(id);
          expect(inSector(body, arc.x, arc.y, arc.rOuter, arc.dir - arc.halfAngle, arc.dir + arc.halfAngle)).toBe(true);
        }
        // The cuts before it are the unturned ride's: they ended before the turn.
        expect(t.steps.slice(0, c.wind)).toEqual(p.steps.slice(0, c.wind));
      });

      it(`${r.label}, cut ${i + 1}: its centre follows the knight on every step of its hit span, on the facing it holds`, () => {
        const { ride: p, cuts } = plain(r);
        const c = cuts[i]!;
        const { fx } = bed(r);
        // On the step after its wind-up's first he turns about, and from it he rides back the way he came, a
        // step's ride a step (the build's mount speed over the data's step); no body rides with him.
        const t = ride(fx, (step, f) => {
          if (step <= c.wind) return;
          if (step === c.wind + 1) halfTurn(f);
          const way = forward(f);
          const far = f.state.build.derived.mountSpeed * stepSeconds();
          f.state.rider.pos.x += way.x * far;
          f.state.rider.pos.y += way.y * far;
        });
        // The cut, and before it its tell (the wind-up's show, phase `tell`; the weapons builder's, the lead's
        // ruling of Dec 6, 2026, 5:41 PM MT): the tell lies on the aim the cut keeps, and goes with him.
        for (let s = c.wind + 1; s <= c.until; s++) {
          const phase = s < c.from ? 'tell' : 'live';
          const was = listed(p, s, phase);
          const arc = listed(t, s, phase);
          if (was.kind !== 'sector' || arc.kind !== 'sector') throw new Error('the Greatsword lists a cut that is no sector');
          const at = t.steps[s]!.at;
          expect(at.x === p.steps[s]!.at.x && at.y === p.steps[s]!.at.y, `step ${s}: the knight has moved`).toBe(false);
          expect([arc.x, arc.y]).toEqual([at.x, at.y]);
          expect([arc.dir, arc.halfAngle, arc.rOuter]).toEqual([was.dir, was.halfAngle, was.rOuter]);
        }
      });
    }

    it(`${r.label}: the next attack reads the facing anew`, () => {
      const { cuts } = plain(r);
      const two = 1 + 1;
      const p = ride(bed(r).fx, undefined, two);
      const on = cuts[0]!.from;
      const t = ride(bed(r).fx, turnOn(on), two);
      const next = spans(p, 'live')[cuts.length]!;
      // The first attack's first cut is held; the second attack's first cut lies on the turned facing.
      expect(listed(t, on)).toEqual(listed(p, on));
      for (let s = next.from; s <= next.until; s++) expect(turnedHalf(listed(p, s), listed(t, s), t.steps[s]!.at), `step ${s}`).toBe(true);
    });

    if (hasCircle(r)) {
      it(`${r.label}, the circle: untouched, it reads the facing on every step; a half turn moves its start and no hit`, () => {
        const { ride: p, cuts } = plain(r);
        const c = cuts[sideCuts]!;
        for (let on = c.from; on <= c.until; on++) {
          const t = ride(bed(r).fx, turnOn(on));
          for (let s = c.from; s <= c.until; s++) {
            if (s < on) expect(listed(t, s)).toEqual(listed(p, s));
            else expect(turnedHalf(listed(p, s), listed(t, s), t.steps[s]!.at), `turned on ${on}, step ${s}`).toBe(true);
          }
          expect(t.steps.map((s) => s.hits)).toEqual(p.steps.map((s) => s.hits));
        }
      });
    }
  }
});

/**
 * THE ONE THAT STAYS AS BUILT HERE, the Unbroken Charge (three until Dec 12, 2026: the Lance and the Frost Horn
 * now take the way once, `takenOnce` and `gustTakenOnce` below). One body stands behind the knight and none
 * ahead of him: with no turn the attack hits nothing. With a half turn before the fire of a step of the hit
 * span, the shape listed on that very step is the unturned ride's turned half a turn about him, and the body is
 * hit on that very step. And the wind-up's tell (the Charge's own): a half turn in the wind-up turns it on that
 * very step, and the strike that follows lies on the turned facing.
 */
function everyStep(id: string, r: CheckRow, behind: number): void {
  const bed = (): { fx: WeaponFixture; body: number } => {
    const fx = weaponFixture(id, r.rank, r.form);
    const way = forward(fx);
    return { fx, body: still(fx, -way.x * behind, -way.y * behind).id };
  };

  it(`${r.label}: with no turn the body behind him is never hit, and the hit span is listed`, () => {
    const p = ride(bed().fx);
    expect(spans(p, 'live').length).toBe(1);
    expect(p.steps.flatMap((s) => s.hits)).toEqual([]);
  });

  it(`${r.label}: a half turn on any step of the hit span turns the shape on that very step and hits the body behind him on it`, () => {
    const p = ride(bed().fx);
    const live = spans(p, 'live')[0]!;
    const kind = listed(p, live.from).kind;
    for (let on = live.from; on <= live.until; on++) {
      const { fx, body } = bed();
      const t = ride(fx, turnOn(on));
      for (let s = live.from; s <= live.until; s++) {
        if (s < on) expect(listed(t, s, 'live', kind), `turned on ${on}, step ${s}`).toEqual(listed(p, s));
        else expect(turnedHalf(listed(p, s), listed(t, s, 'live', kind), t.steps[s]!.at), `turned on ${on}, step ${s}`).toBe(true);
      }
      // The body's first hit is on the step of the turn: none before it.
      expect(t.steps.findIndex((s) => s.hits.includes(body)), `turned on ${on}`).toBe(on);
    }
  });

  it(`${r.label}: the wind-up's tell is listed where the strike lies on each step: a half turn in the wind-up turns it on that very step`, () => {
    const p = ride(bed().fx);
    const tell = spans(p, 'tell')[0]!;
    const live = spans(p, 'live')[0]!;
    for (let on = tell.from; on <= tell.until; on++) {
      const { fx, body } = bed();
      const t = ride(fx, turnOn(on));
      for (let s = tell.from; s <= tell.until; s++) {
        if (s < on) expect(listed(t, s, 'tell'), `turned on ${on}, step ${s}`).toEqual(listed(p, s, 'tell'));
        else expect(turnedHalf(listed(p, s, 'tell'), listed(t, s, 'tell'), t.steps[s]!.at), `turned on ${on}, step ${s}`).toBe(true);
      }
      // The strike that follows lies on the turned facing: the body behind him is hit as the hit span opens.
      expect(t.steps.findIndex((s) => s.hits.includes(body)), `turned on ${on}`).toBe(live.from);
    }
  });
}

/**
 * THE LANCE: THE WAY IS TAKEN ONCE, on the first step of the thrust's tell, and kept for the tell and the lane
 * (the lead's wb101 of Dec 12, 2026, 12:41 PM MT, his row O1940; addendum 051, rules 5 and 7). One body stands behind the
 * knight and none ahead of him: with no turn the thrust hits nothing. A half turn before the fire of any step
 * after the tell's first moves no shape and no hit; a half turn before the fire of the tell's first step turns
 * the whole thrust; the lane's place is the knight's on every step; the next thrust takes the way anew.
 */
function takenOnce(id: string, r: CheckRow, behind: number): void {
  /** The thrust's own shape, a lane: the kind asked of a step that may list another thing beside it (the Charge's wave). */
  const LANE = 'capsule';
  const bed = (): { fx: WeaponFixture; body: number } => {
    const fx = weaponFixture(id, r.rank, r.form);
    const way = forward(fx);
    return { fx, body: still(fx, -way.x * behind, -way.y * behind).id };
  };
  /** The thrust's two spans in the ride with no turn: its tell and its hit span. */
  const plain = (): { ride: Ride; tell: { from: number; until: number }; live: { from: number; until: number } } => {
    const p = ride(bed().fx);
    return { ride: p, tell: spans(p, 'tell')[0]!, live: spans(p, 'live')[0]! };
  };

  it(`${r.label}: with no turn the body behind him is never hit; one tell is listed from the attack's first step to the step before the one hit span`, () => {
    const p = ride(bed().fx);
    expect(spans(p, 'tell').length).toBe(1);
    expect(spans(p, 'live').length).toBe(1);
    const { tell, live } = plain();
    expect(tell.from).toBe(0);
    expect(tell.until + 1).toBe(live.from);
    expect(live.until).toBeGreaterThan(live.from);
    expect(p.steps.flatMap((s) => s.hits)).toEqual([]);
  });

  it(`${r.label}: a half turn on any step after the first of the tell, to the last of the hit span, moves no shape and no hit: the body behind him is never hit`, () => {
    const { ride: p, tell, live } = plain();
    for (let on = tell.from + 1; on <= live.until; on++) {
      const t = ride(bed().fx, turnOn(on));
      // Everything the weapon lists and every hit, on every step of the attack, is the unturned ride's.
      expect(t.steps, `a half turn before the fire of step ${on}`).toEqual(p.steps);
    }
  });

  it(`${r.label}: a half turn on the first step of the tell turns the whole thrust: the tell and the lane on every step, and the body behind him is hit as the hit span opens`, () => {
    const { ride: p, tell, live } = plain();
    const { fx, body } = bed();
    const t = ride(fx, turnOn(tell.from));
    for (let s = tell.from; s <= tell.until; s++) expect(turnedHalf(listed(p, s, 'tell', LANE), listed(t, s, 'tell', LANE), t.steps[s]!.at), `step ${s}`).toBe(true);
    for (let s = live.from; s <= live.until; s++) expect(turnedHalf(listed(p, s, 'live', LANE), listed(t, s, 'live', LANE), t.steps[s]!.at), `step ${s}`).toBe(true);
    expect(t.steps.findIndex((s) => s.hits.includes(body))).toBe(live.from);
  });

  it(`${r.label}: the lane's place is the knight's on every step of the tell and of the hit span, on the way it holds`, () => {
    const { ride: p, tell, live } = plain();
    // On the step after the tell's first he turns about, and from it he rides back the way he came, a step's
    // ride a step (the build's mount speed over the data's step); no body rides with him.
    const t = ride(weaponFixture(id, r.rank, r.form), (step, f) => {
      if (step <= tell.from) return;
      if (step === tell.from + 1) halfTurn(f);
      const way = forward(f);
      const far = f.state.build.derived.mountSpeed * stepSeconds();
      f.state.rider.prev = { ...f.state.rider.pos };
      f.state.rider.pos.x += way.x * far;
      f.state.rider.pos.y += way.y * far;
    });
    for (let s = tell.from + 1; s <= live.until; s++) {
      const phase = s < live.from ? 'tell' : 'live';
      const was = listed(p, s, phase, LANE);
      const lane = listed(t, s, phase, LANE);
      if (was.kind !== LANE || lane.kind !== LANE) throw new Error(`${id} lists a lane that is no capsule`);
      const at = t.steps[s]!.at;
      expect(at.x === p.steps[s]!.at.x && at.y === p.steps[s]!.at.y, `step ${s}: the knight has moved`).toBe(false);
      expect([lane.x0, lane.y0], `step ${s}`).toEqual([at.x, at.y]);
      // From his place the lane runs as the unturned ride's runs from his place there.
      expect(near(lane.x1 - lane.x0, was.x1 - was.x0) && near(lane.y1 - lane.y0, was.y1 - was.y0), `step ${s}`).toBe(true);
      expect(lane.r).toBe(was.r);
    }
  });

  it(`${r.label}: the next thrust takes the way anew`, () => {
    const { live } = plain();
    const two = 1 + 1;
    const p = ride(bed().fx, undefined, two);
    const t = ride(bed().fx, turnOn(live.from), two);
    const next = spans(p, 'live')[1]!;
    // The first thrust's lane is held; the second thrust's lies on the turned way.
    expect(listed(t, live.from, 'live', LANE)).toEqual(listed(p, live.from, 'live', LANE));
    for (let s = next.from; s <= next.until; s++) expect(turnedHalf(listed(p, s, 'live', LANE), listed(t, s, 'live', LANE), t.steps[s]!.at), `step ${s}`).toBe(true);
  });
}

/**
 * THE FROST HORN: THE WAY IS TAKEN ONCE, on the first step of the attack's tell, and kept for the tell and the
 * gust (the lead's el69 of Dec 12, 2026, 11:05 PM MT, the keeper's row O3387; addendum 051, rules 5 and 7). One
 * body stands behind the knight and none ahead of him: with no turn the gust hits nothing. A half turn before
 * the fire of any step after the tell's first moves no shape and no hit; a half turn before the fire of the
 * tell's first step turns the whole attack; the cone's place is the knight's on every step; the next attack
 * takes the way anew. The tell is the Horn's one show of the wind-up (the lead's ruling of Dec 6, 2026, 5:41 PM
 * MT): its place goes with him, its way is the kept one.
 */
function gustTakenOnce(id: string, r: CheckRow, behind: number): void {
  /** The gust's own shape, a cone. */
  const CONE = 'sector';
  const bed = (): { fx: WeaponFixture; body: number } => {
    const fx = weaponFixture(id, r.rank, r.form);
    const way = forward(fx);
    return { fx, body: still(fx, -way.x * behind, -way.y * behind).id };
  };
  /** The attack's two spans in the ride with no turn: its tell and its hit span. */
  const plain = (): { ride: Ride; tell: { from: number; until: number }; live: { from: number; until: number } } => {
    const p = ride(bed().fx);
    return { ride: p, tell: spans(p, 'tell')[0]!, live: spans(p, 'live')[0]! };
  };

  it(`${r.label}: with no turn the body behind him is never hit; one tell is listed from the attack's first step to the step before the one hit span`, () => {
    const p = ride(bed().fx);
    expect(spans(p, 'tell').length).toBe(1);
    expect(spans(p, 'live').length).toBe(1);
    const { tell, live } = plain();
    expect(tell.from).toBe(0);
    expect(tell.until + 1).toBe(live.from);
    expect(live.until).toBeGreaterThan(live.from);
    expect(p.steps.flatMap((s) => s.hits)).toEqual([]);
  });

  it(`${r.label}: a half turn on any step after the first of the tell, to the last of the hit span, moves no shape and no hit: the body behind him is never hit`, () => {
    const { ride: p, tell, live } = plain();
    for (let on = tell.from + 1; on <= live.until; on++) {
      const t = ride(bed().fx, turnOn(on));
      // Everything the weapon lists and every hit, on every step of the attack, is the unturned ride's.
      expect(t.steps, `a half turn before the fire of step ${on}`).toEqual(p.steps);
    }
  });

  it(`${r.label}: a half turn on the first step of the tell turns the whole attack: the tell and the cone on every step, and the body behind him is hit as the hit span opens`, () => {
    const { ride: p, tell, live } = plain();
    const { fx, body } = bed();
    const t = ride(fx, turnOn(tell.from));
    for (let s = tell.from; s <= tell.until; s++) expect(turnedHalf(listed(p, s, 'tell', CONE), listed(t, s, 'tell', CONE), t.steps[s]!.at), `step ${s}`).toBe(true);
    for (let s = live.from; s <= live.until; s++) expect(turnedHalf(listed(p, s, 'live', CONE), listed(t, s, 'live', CONE), t.steps[s]!.at), `step ${s}`).toBe(true);
    expect(t.steps.findIndex((s) => s.hits.includes(body))).toBe(live.from);
  });

  it(`${r.label}: the cone's place is the knight's on every step of the tell and of the hit span, on the way it holds`, () => {
    const { ride: p, tell, live } = plain();
    // On the step after the tell's first he turns about, and from it he rides back the way he came, a step's
    // ride a step (the build's mount speed over the data's step); no body rides with him.
    const t = ride(weaponFixture(id, r.rank, r.form), (step, f) => {
      if (step <= tell.from) return;
      if (step === tell.from + 1) halfTurn(f);
      const way = forward(f);
      const far = f.state.build.derived.mountSpeed * stepSeconds();
      f.state.rider.prev = { ...f.state.rider.pos };
      f.state.rider.pos.x += way.x * far;
      f.state.rider.pos.y += way.y * far;
    });
    for (let s = tell.from + 1; s <= live.until; s++) {
      const phase = s < live.from ? 'tell' : 'live';
      const was = listed(p, s, phase, CONE);
      const cone = listed(t, s, phase, CONE);
      if (was.kind !== CONE || cone.kind !== CONE) throw new Error(`${id} lists a cone that is no sector`);
      const at = t.steps[s]!.at;
      expect(at.x === p.steps[s]!.at.x && at.y === p.steps[s]!.at.y, `step ${s}: the knight has moved`).toBe(false);
      expect([cone.x, cone.y], `step ${s}`).toEqual([at.x, at.y]);
      // From his place the cone opens as the unturned ride's opens from his place there.
      expect([cone.dir, cone.halfAngle, cone.rOuter, cone.rInner], `step ${s}`).toEqual([was.dir, was.halfAngle, was.rOuter, was.rInner]);
    }
  });

  it(`${r.label}: the next attack takes the way anew`, () => {
    const { live } = plain();
    const two = 1 + 1;
    const p = ride(bed().fx, undefined, two);
    const t = ride(bed().fx, turnOn(live.from), two);
    const next = spans(p, 'live')[1]!;
    // The first attack's cone is held; the second attack's lies on the turned way.
    expect(listed(t, live.from, 'live', CONE)).toEqual(listed(p, live.from, 'live', CONE));
    for (let s = next.from; s <= next.until; s++) expect(turnedHalf(listed(p, s, 'live', CONE), listed(t, s, 'live', CONE), t.steps[s]!.at), `step ${s}`).toBe(true);
  });
}

describe('the Knight\'s Lance takes the way once, on the first step of its tell (the lead\'s wb101, Dec 12, 2026, 12:41 PM MT, his row O1940, the keeper\'s row O3378; kit/addenda/051, rules 5 and 7; BALANCE-weapons.md l.125 is his place alone)', () => {
  // The knight stands: every attack is a jab. The body stands at half the jab's length behind him.
  for (const r of checkRows('knight_lance')) takenOnce('knight_lance', r, rowSetting('w_lance_jab_length_L', r) / 2);
});

describe('the Unbroken Charge reads the facing on every step (he rides it; as built, the lead, Dec 7, 2026)', () => {
  // The fusion keeps the Lance's jab at its last rank's length (unbroken_charge.ts); the knight stands: a jab.
  const lengths = settings['w_lance_jab_length_L'].value as number[];
  everyStep('unbroken_charge', fusionRow('unbroken_charge'), lengths.at(-1)! / 2);
});

describe('the Frost Horn takes the way once, on the first step of its tell (the lead\'s el69, Dec 12, 2026, 11:05 PM MT, the keeper\'s row O3387; kit/addenda/051, rules 5 and 7; BALANCE-weapons.md l.131 is his place alone)', () => {
  // The body stands at half the cone's length behind him.
  for (const r of checkRows('frost_horn')) gustTakenOnce('frost_horn', r, rowSetting('w_horn_length_L', r) / 2);
});
