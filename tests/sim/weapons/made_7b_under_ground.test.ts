// BUILD-53 point 7, row (b) (work/manager/BUILD-53.md l.40), on THE REAL LOOP: "UNDER GROUND NOTHING NEW
// ROOTS IT": a real Burrower under the soil on a carried Iron Snare, and under a jaw of the Maw (the
// evolved form): it springs none, and takes no snap, bite, pull or root (ENEMIES-behaviours.md l.462,
// untargetable under the soil, "ordinary hits miss"). The weapons' builder holds it on the module's bed
// (tests/sim/weapons/iron_snares.test.ts); here the Burrower, its dig and its travel are the enemies' own
// and the snare's turn is the weapon's own tick in the loop's step 7.
// Two cases a form: (1) armed snares lie where it goes under and in the middle of its way: none springs;
// (2) a second Burrower above the soil, a target (it has just come and may not dig: one Erupt at a time,
// l.466), springs a snare ahead of the Burrower on its way, which
// lies inside the snap's circle and the Maw's pull: the second body takes the snap, the root, the bites
// and the pull (the control: the snare is live there), the Burrower nothing. In case (1) the Burrower's
// ride is the twin's, tick for tick, the twin being the same ride with no snare laid; in case (2) the
// marks a control leaves are read and no twin: the case asks nothing of what a body above the soil does to
// the Burrower's travel (the enemies' PICK of Dec 5, 2026, src/sim/enemies/index.ts, separate: a Burrower
// under the soil is out of the crowd's separation; before it the second body held the Burrower back and
// the ride was longer). WHEN AND WHERE THE SECOND BODY IS PUT: half of the twin's travel in, and for the
// Maw early enough that its second bite is live, from its first tick to its last, before the twin is up
// (w_snares_bite_gap_s_evolved, w_snares_hit_s); on the twin's way, in the middle between where the twin
// is when the jaw springs and where it is on the last live tick of the snap (the base form) or of the
// second bite (the Maw), so that the jaw's circle holds the Burrower from the one to the other. The bite
// the Burrower is asked to take nothing of is one that is live over it, by the twin's own travel and not
// by a wait the second body brings.
// The pull is kept from it twice over: the weapon asks only its foes (frame.ts, foes), and the enemies'
// share of a push on a body under the soil is 0 (src/sim/enemies/index.ts, planted): the test reds on the
// pull only with both gone (MEASURED by a rule-off of each and of both, in the report).
// That a snare so laid does spring on the Burrower while it is a target (its dig) is row (a)'s test
// (./made_7a_root_mid_travel.test.ts). The bed is ./made_loop.ts. No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { hashState, sharedStatus } from '../../../src/sim/contract/index';
import type { Enemy, SimEvent, Vec } from '../../../src/sim/contract/index';
import { underground } from '../../../src/sim/enemies/burrower';
import { num } from '../../../src/sim/enemies/reads';
import { dist, inCircle } from '../../../src/sim/weapons/frame';
import type { Snare } from '../../../src/sim/weapons/iron_snares';
import { sized } from '../../../src/sim/weapons/shapes';
import { checkRows, rowSetting } from './helper';
import type { CheckRow } from './helper';
import { LOOP_MS, fireOf, firstOf, holdDrops, laySnare, made, put, step, whole } from './made_loop';
import type { Made } from './made_loop';

const ID = 'iron_snares';
const ERUPT = 'Erupt, Burrower';
const rows: Record<'base' | 'evolved', CheckRow> = { base: checkRows(ID).find((r) => r.form === 'base')!, evolved: checkRows(ID).find((r) => r.form === 'evolved')! };
const met = firstOf('Burrower');
/** Bounds and halves of the test's own, no numbers of the game. */
const TWICE = 2;
/** A step of the loop: a snare laid before a step springs in it, a tick after the lay. */
const A_TICK = 1;

/** What a control of the weapons could leave on a body, read after a step. */
interface Frame { tick: number; x: number; y: number; hp: number; status: string; slowMult: number; stunUntil: number; shown: string; under: boolean }
type Lay = 'none' | 'path' | 'second';
interface Ride { m: Made; e: Enemy; second: Enemy | null; frames: Frame[]; events: SimEvent[]; snares: Snare[]; underAt: number; upAt: number; laidAt: number; inSnap: boolean; inPull: boolean; pulled: number; bites: number; /** The snap's radius as the weapon sizes it, read when the second body is put. */ snapR: number }

/**
 * A Burrower in the middle of its dig band of the standing rider, ridden until it is up again. `lay`: 'path',
 * armed snares where it goes under and in the middle of its way, laid on the tick it goes under; 'second', a
 * second body of its kind at `place`, ahead of it on its way, with a snare under that body, both put `after`
 * ticks after it went under.
 */
function ride(form: 'base' | 'evolved', lay: Lay, after = 0, place: Vec | null = null): Ride {
  const r = rows[form];
  const m = made(met.level, { id: ID, rank: r.rank, form: r.form });
  holdDrops(m);
  const { state, ctx } = m.sim;
  const rider = state.rider.pos;
  const target: Vec = { x: rider.x, y: rider.y };
  const e = put(m, met.body, { x: rider.x + (num(ERUPT, 'digFrom_L') + num(ERUPT, 'digTo_L')) / 2, y: rider.y });
  const out: Ride = { m, e, second: null, frames: [], events: [], snares: [], underAt: -1, upAt: -1, laidAt: -1, inSnap: false, inPull: false, pulled: 0, bites: 0, snapR: 0 };
  const most = (ctx.ticks(settingNumber('arrival_grace_s')) + ctx.ticks(num(ERUPT, 'dig_s')) + ctx.ticks(settingNumber('burrower_soil_travel_s'))) * TWICE;
  for (let i = 0; i < most && out.upAt < 0; i += 1) {
    if (out.underAt >= 0 && out.laidAt < 0) {
      if (lay === 'path') {
        out.snares.push(laySnare(m, e.pos), laySnare(m, { x: (e.pos.x + target.x) / TWICE, y: (e.pos.y + target.y) / TWICE }));
        out.laidAt = state.clock.tick;
      }
      if (lay === 'second' && place !== null && state.clock.tick === out.underAt + after) {
        const at: Vec = { x: place.x, y: place.y };
        out.second = put(m, met.body, at);
        out.snares.push(laySnare(m, at));
        out.laidAt = state.clock.tick;
        const f = fireOf(m);
        // The case's ground, by the weapon's own circles: the Burrower lies inside the snap and, of the Maw, the pull.
        out.snapR = sized(f, rowSetting(form === 'evolved' ? 'w_snares_snap_radius_L_evolved' : 'w_snares_snap_radius_L', r));
        out.inSnap = inCircle(e, at.x, at.y, out.snapR);
        out.inPull = inCircle(e, at.x, at.y, settingNumber('w_snares_pull_radius_L_evolved'));
      }
    }
    out.events.push(...step(m));
    const tick = state.clock.tick;
    // The control's own marks on the second body: a pull asked of it on this tick, the bites its jaw has begun.
    if (out.second !== null && sharedStatus(out.second).push?.tick === tick) out.pulled += 1;
    for (const s of out.snares) out.bites = Math.max(out.bites, s.bites);
    if (out.underAt < 0 && underground(e)) out.underAt = tick;
    if (out.underAt >= 0 && out.upAt < 0 && !underground(e)) out.upAt = tick;
    out.frames.push({ tick, x: e.pos.x, y: e.pos.y, hp: e.hp, status: JSON.stringify(e.status), slowMult: e.slowMult, stunUntil: e.stunUntil, shown: JSON.stringify(e.shown ?? null), under: underground(e) });
    expect(whole(e)).toBe(true);
    expect(() => hashState(state)).not.toThrow();
  }
  return out;
}


/** The frames of a ride while the Burrower is under the soil. */
const under = (x: Ride) => x.frames.filter((f) => f.under);
/** What the weapons told of a body: its hits and the statuses laid on it. */
const told = (x: Ride, e: Enemy) => x.events.filter((ev) => (ev.type === 'enemyHit' || ev.type === 'statusLaid') && ev.id === e.id);

describe.each(['base', 'evolved'] as const)('BUILD-53 point 7 (b): under ground nothing new roots it, the Iron Snares carried in the %s form on the real loop', (form) => {
  it('armed snares where it goes under and in the middle of its way: none springs, and its ride is the twin\'s, tick for tick', () => {
    const twin = ride(form, 'none');
    const x = ride(form, 'path');
    expect(x.underAt).toBeGreaterThan(0);
    expect(x.upAt).toBeGreaterThan(x.underAt);
    expect(x.laidAt).toBe(x.underAt);
    // The case's ground: the snares were armed for the whole of the travel, and the body passed over both.
    expect(x.snares.length).toBe(TWICE);
    for (const s of x.snares) {
      expect(s.armAt).toBeLessThanOrEqual(x.underAt);
      expect(s.until).toBeGreaterThan(x.upAt);
      expect(under(x).some((f) => dist(f, s) < settingNumber('w_snares_trigger_radius_L'))).toBe(true);
      expect(s.sprungAt).toBeLessThan(0);
      expect(s.bites).toBe(0);
    }
    expect(told(x, x.e)).toEqual([]);
    expect(x.frames).toEqual(twin.frames);
  }, LOOP_MS);

  it('a second body springs a snare beside it: the second body takes the snap and the root, the Burrower in the snap\'s circle no hit, no root, no pull and no slow', () => {
    const twin = ride(form, 'none');
    const travel = twin.upAt - twin.underAt;
    const { ctx } = twin.m.sim;
    // The Maw's second bite begins a gap after the jaw springs and is live for the hit's span; the base form snaps once.
    const gap = form === 'evolved' ? ctx.ticks(settingNumber('w_snares_bite_gap_s_evolved')) : 0;
    const live = ctx.ticks(settingNumber('w_snares_hit_s'));
    // Half of the twin's travel in; for the Maw no later than lets its second bite end before the twin is up.
    const after = Math.min(Math.floor(travel / TWICE), travel - gap - live - A_TICK);
    // The jaw springs a tick after it is laid; its last bite's last live tick comes the gap and the hit's span later.
    const springs = twin.underAt + after + A_TICK;
    const ends = springs + gap + live - A_TICK;
    const twinAt = (tick: number): Frame => twin.frames.find((f) => f.tick === tick)!;
    const x = ride(form, 'second', after, { x: (twinAt(springs).x + twinAt(ends).x) / TWICE, y: (twinAt(springs).y + twinAt(ends).y) / TWICE });
    const second = x.second!;
    const snare = x.snares[0]!;
    // The control: the snare was live there. It sprang on the second body, hit it and rooted it.
    expect(x.inSnap).toBe(true);
    expect(snare.sprungAt).toBeGreaterThanOrEqual(x.laidAt);
    expect(snare.sprungAt).toBeLessThan(x.upAt);
    const hits = told(x, second);
    const struck = hits.filter((ev) => ev.type === 'enemyHit' && ev.weapon === ID).length;
    expect(struck).toBeGreaterThan(0);
    expect(hits.some((ev) => ev.type === 'statusLaid' && ev.status === 'root')).toBe(true);
    if (form === 'evolved') {
      // The Maw: the Burrower lay inside the pull's circle while the jaw pulled the second body and bit again.
      expect(x.inPull).toBe(true);
      expect(x.pulled).toBeGreaterThan(0);
      // More bites begun, and more hits on the second body, than the one snare's one snap.
      expect(x.bites).toBeGreaterThan(x.snares.length);
      expect(struck).toBeGreaterThan(x.snares.length);
      // The case's ground: on every tick that second bite was live the Burrower was under the soil and in
      // the bite's circle as the weapon asks it of a foe (frame.ts, inCircle: the radius and the body's own).
      const bitten = under(x).filter((f) => f.tick >= snare.sprungAt + gap && f.tick < snare.sprungAt + gap + live);
      expect(snare.sprungAt).toBe(springs);
      expect(bitten.length).toBe(live);
      for (const f of bitten) expect(dist(f, snare)).toBeLessThanOrEqual(x.snapR + x.e.hurtRadius);
    }
    // The Burrower under it: nothing told of it, and no mark of a control on it on any tick it was under.
    expect(told(x, x.e)).toEqual([]);
    const first = twin.frames[0]!;
    for (const f of under(x)) {
      expect([f.tick, f.hp, f.status, f.slowMult, f.stunUntil, f.shown]).toEqual([f.tick, x.e.maxHp, first.status, first.slowMult, first.stunUntil, first.shown]);
    }
    expect(under(x).length).toBeGreaterThan(snare.sprungAt - x.underAt);
  }, LOOP_MS);
});
