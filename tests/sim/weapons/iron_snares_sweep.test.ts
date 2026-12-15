// THE SWEEP OF src/sim/weapons/iron_snares.ts (the keeper's LOT SG of Dec 12, 2026, 1:22 AM MT, under the
// weapons' builder's LOT PV; a head over e6621f0f): WHAT THE SWEEP FOUND HELD BY NO TEST, HELD HERE. Tests
// alone: no line of src is changed. The file was changed by hand one line at a time (251 changes of l.31 to
// l.240) and each change ridden against the test files that run the file's own functions; a change every one
// of them let by is held here where an outcome moves by it. tests/sim/weapons/iron_snares.test.ts,
// iron_snares_wall, iron_snares_ring and tests/sim/weapons-sweep/iron-snares-edges.test.ts hold the plan's
// clauses of the file and are not said again.
//
// WHAT IS HELD, each a reading or a PICK of iron_snares.ts as built, none of them a number:
//   (1) A DROP IS LAID ABOUT WHERE THE KNIGHT IS ON ITS TICK (iron_snares.ts l.31; game-plan/
//       BALANCE-weapons.md l.134, "a line straight behind the knight", "round the knight"). The tests that
//       read a drop's places had him stand, where the place he is at and the place he was at a tick before
//       are one. Here he rides straight through the drop: the snares lie about his place of that tick as
//       they lie about a knight who stands, and not a step of his behind it.
//   (2) A MAP'S WALL IS HELD FIRST, THEN THE RING'S (iron_snares.ts l.80, "A map's wall is held first, then
//       the ring's"; l.91). The tests laid a wall or a ring, never both. Here a locked ring is laid by hand on
//       each walled map of the data: a snare the map's walls let by is still held the trigger's radius inside
//       the ring's wall.
//   (3) A LOCKED RING NARROWER THAN A SNARE'S TRIGGER HOLDS EVERY SNARE AT ITS MIDDLE (iron_snares.ts l.99,
//       as built: the room inside the wall is never under none). Here a ring half a trigger wide is laid by
//       hand about the knight: every snare of the drop lies on the ring's middle.
//   (4) THE CAP COUNTS THE SNARES THAT WAIT (iron_snares.ts l.114, l.115; BALANCE-weapons.md l.620, "the
//       oldest unsprung snare vanishes when a new one would pass this"). The tests filled the cap on a bed
//       where nothing sprang. Here the cap is full and its oldest snare is sprung a tick before a drop: the
//       sprung snare is not counted against the cap and is not the one that goes.
//   (5) THE BLEED OF A SNAP IS OF THE HIT THE BUILD MADE (iron_snares.ts l.135; frame.ts, the status basis:
//       "the local hit after rider and rank bonuses"). None of the four files above reads a Bleed stack's
//       strength. Here the build's Damage is doubled by hand: each Bleed stack of the snap has the row's hit
//       times that Damage for its strength, and that is told from the row's hit alone.
//   (6) AREA SCALES THE CIRCLE A SPRUNG SNARE SHOWS (iron_snares.ts l.6, "Area scales the snap radius"; l.192,
//       l.229). The tests held the snap's reach under Area by who is hit, and the shown circle on a bed with
//       an Area of none. Here Area stands at its cap: the live circle of a sprung snare has the row's snap
//       radius times the Area.
//   (7) OF THE SNARES THAT END ON ONE TICK THE LAST ALONE SAYS `last` (iron_snares.ts l.234; contract 3, V8:
//       "true on the one after which no snare of this weapon is on the field"). On the data a later drop
//       lies on the field whenever a drop's snares end, so no test saw a tick that ends more than one and
//       leaves none. Here the life is half a cooldown by hand: the snares of the first drop end on one tick
//       and leave none; each says `end`, the last of them alone `last`.
//   AND THE PREMISES that say why changes of the sweep at l.42, l.135, l.220 and l.227 move nothing: every
//   row has a Bleed time above none; the Maw's bites, in ticks, are each live a tick or more, a gap no
//   shorter than a bite, the last one ending past the pull's end, so no jaw stands to a fourth gap and the
//   bites alone say how long it stays; the Maw's row lays as many jaws as the plan lists angles, so no jaw
//   stands past the list; and the plan's angles are even round the knight from the first, so the list and
//   the even ring are one.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW); no test here reads the view.
// Every loop is a count of ticks or of a list, or stands under the bed's bound (helper.ts, runWhile). No
// number of the game is typed: every time, length and count is read from the data or from the build.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Fixture, SimEvent, Vec } from '../../../src/sim/contract/index';
import { DEG, TURN } from '../../../src/sim/weapons/frame';
import { planWord, planWords } from '../../../src/sim/weapons/plan_words';
import { checkRows, rideStraight, rowSetting, run, runWhile, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';
import { ARENA, fight, from, heldInRing, inRing } from './ring_bed';
import type { Ring } from './ring_bed';
import { BODY, TRIGGER, WAYS, firstDrop, fixtureOn, heldIn, hitsOn, jawsOf, stand, stillAt, walledLevels } from './wall_bed';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** A share of a length a test lays a thing at or tells two places apart by. The test's own. */
const HALF = 1 / 2;
/** The gain a test lays by hand: a doubling, exact in the machine's numbers. The test's own. */
const TWICE = 2;

const ID = 'iron_snares';
const rows = checkRows(ID);
/** The first rank, the last rank (the longest line) and the evolved row of the plan's check (iron_snares_wall.test.ts reads them so). */
const FIRST = rows[0]!;
const LONGEST = rows.at(-2)!;
const MAW = rows.at(-1)!;
const count = (r: CheckRow) => rowSetting('w_snares_count', r);
const place = (p: Vec): Vec => ({ x: p.x, y: p.y });
const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

describe('the Iron Snares, the sweep: a drop is laid about where the knight is on its tick (iron_snares.ts l.31)', () => {
  for (const r of [FIRST, LONGEST, MAW]) {
    it(`${r.label}: he rides straight through the drop: its snares lie about his place of that tick as they lie about a knight who stands`, () => {
      // The twin: a knight who stands through his first drop; where its snares lie about him.
      const twin = weaponFixture(ID, r.rank, r.form);
      const stood = place(twin.state.rider.pos);
      runWhile(twin, () => jawsOf(twin.slot.own).length === 0);
      const about = jawsOf(twin.slot.own).map((s) => ({ x: s.x - stood.x, y: s.y - stood.y }));
      const ticks = twin.state.clock.tick;
      expect(about.length).toBe(count(r));
      // The ride: the same bed, the knight a step on before every tick's fire, as many ticks.
      const fx = weaponFixture(ID, r.rank, r.form);
      let at = place(fx.state.rider.pos);
      let was = at;
      const ride = (f: Fixture): void => {
        rideStraight(f);
        was = place(f.state.rider.prev);
        at = place(f.state.rider.pos);
      };
      run(fx, ticks - 1, ride);
      expect(jawsOf(fx.slot.own).length).toBe(0);
      run(fx, 1, ride);
      const jaws = jawsOf(fx.slot.own).map(place);
      expect(jaws.length).toBe(about.length);
      // The premise: on the tick of the drop he is a step on from where he was.
      const step = far(at, was);
      expect(step).toBeGreaterThan(0);
      jaws.forEach((jaw, i) => {
        const want = { x: at.x + about[i]!.x, y: at.y + about[i]!.y };
        expect(far(jaw, want), `snare ${i}`).toBeLessThan(step * HALF);
        // Told from the place a step behind: the two readings lie a whole step apart.
        expect(far(jaw, { x: was.x + about[i]!.x, y: was.y + about[i]!.y }), `snare ${i}`).toBeGreaterThan(step * HALF);
      });
    });
  }
});

describe('the Iron Snares, the sweep: a map\'s wall is held first, then the ring\'s (iron_snares.ts l.80, l.91)', () => {
  for (const w of walledLevels()) {
    it(`the ${w.shape} (${w.level}), a locked ring of the data's radius laid about the level's start: against the ring's wall on each of the eight ways, his back to it, every snare lies at the plan's place held in by the map's walls and then by the ring`, () => {
      let moved = 0;
      for (const out of WAYS) {
        const fx = fixtureOn(ID, LONGEST, w.level);
        const ring: Ring = { x: fx.start.x, y: fx.start.y, r: ARENA };
        fight(fx, ring, true);
        const at = inRing(ring, out, BODY);
        const back = { x: -out.x, y: -out.y };
        stand(fx, at, back);
        runWhile(fx, () => jawsOf(fx.slot.own).length === 0);
        const jaws = jawsOf(fx.slot.own).map(place);
        // The plan's places: the same knight on the same level with no wall and no ring.
        const plan = firstDrop(ID, LONGEST, w.level, false, at, back).jaws;
        expect(jaws.length).toBeGreaterThan(0);
        expect(jaws.length).toBe(plan.length);
        jaws.forEach((jaw, i) => {
          const walled = heldIn(fx.bounds, plan[i]!);
          const want = heldInRing(ring, walled);
          expect(jaw.x, `on the way ${out.x}, ${out.y}`).toBeCloseTo(want.x);
          expect(jaw.y, `on the way ${out.x}, ${out.y}`).toBeCloseTo(want.y);
          // A snare the map's walls let by, or held, with its trigger circle still past the ring's wall.
          if (from(ring, walled) + TRIGGER > ring.r + TRIGGER * HALF) moved += 1;
        });
      }
      // The case is the one named: on this map the ring holds in a snare the walls did not.
      expect(moved).toBeGreaterThan(0);
    });
  }
});

describe('the Iron Snares, the sweep: a locked ring narrower than a snare\'s trigger (iron_snares.ts l.99)', () => {
  for (const r of [FIRST, MAW]) {
    it(`${r.label}: a locked ring half a trigger wide about the knight: every snare of the drop lies on the ring's middle`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const mid = place(fx.state.rider.pos);
      // A RING LAID BY HAND, narrower than the trigger: the test's choice of a length; no number of the game.
      const ring: Ring = { x: mid.x, y: mid.y, r: TRIGGER * HALF };
      expect(ring.r).toBeGreaterThan(0);
      expect(ring.r).toBeLessThan(TRIGGER);
      fight(fx, ring, true);
      runWhile(fx, () => jawsOf(fx.slot.own).length === 0);
      const jaws = jawsOf(fx.slot.own).map(place);
      expect(jaws.length).toBe(count(r));
      for (const jaw of jaws) expect(far(jaw, mid)).toBe(0);
    });
  }
});

describe('the Iron Snares, the sweep: the cap counts the snares that wait (iron_snares.ts l.114; BALANCE-weapons.md l.620)', () => {
  type Fired = Extract<SimEvent, { type: 'weaponFired' }>;
  const most = settingNumber('w_snares_max_alive');
  const newest = (fx: WeaponFixture): number => jawsOf(fx.slot.own).reduce((n, s) => Math.max(n, s.n), -1);
  /** The knight rides on while no body is on the bed (helper.ts, rideStraight, carries every body with him). */
  const rideAlone = (f: Fixture): void => {
    if (f.state.enemies.length === 0) rideStraight(f);
  };
  /** A bed of the longest line with a life so long that only the cap takes a snare away (iron_snares.test.ts, the cap). */
  const bed = (): WeaponFixture => {
    const fx = weaponFixture(ID, LONGEST.rank, LONGEST.form);
    fx.state.build.derived.durationMult = most;
    return fx;
  };

  it('the cap full and its oldest snare sprung a tick before a drop: the sprung one is not counted and is not the one that goes; one waiting snare fewer vanishes', () => {
    // The twin finds the tick of the first drop that lands on a full cap: nothing springs a snare on it.
    const twin = bed();
    const drops = Math.ceil(most / count(LONGEST)) + 1;
    run(twin, drops * twin.ctx.ticks(rowSetting('w_snares_cooldown_s', LONGEST)), rideAlone);
    expect(jawsOf(twin.slot.own).length).toBe(most);
    const before = newest(twin);
    runWhile(twin, () => newest(twin) === before, rideAlone);
    const dropTick = twin.state.clock.tick - 1;
    // The premises: a snap is live for more than a tick, so a snare sprung a tick before the drop is in the
    // list on the drop's tick; and the drop lays more than one snare.
    expect(twin.ctx.ticks(settingNumber('w_snares_hit_s'))).toBeGreaterThan(1);
    expect(count(LONGEST)).toBeGreaterThan(1);

    const fx = bed();
    run(fx, dropTick - 1, rideAlone);
    expect(fx.state.clock.tick).toBe(dropTick - 1);
    expect(jawsOf(fx.slot.own).length).toBe(most);
    expect(jawsOf(fx.slot.own).every((s) => s.sprungAt < 0)).toBe(true);
    const oldest = jawsOf(fx.slot.own)[0]!;
    const spot = { x: oldest.x, y: oldest.y };
    stillAt(fx, spot);
    run(fx, 1, rideAlone);
    // It alone sprang, on the tick before the drop, and is still in the list.
    expect(jawsOf(fx.slot.own).filter((s) => s.sprungAt >= 0).map((s) => [s.n, s.sprungAt])).toEqual([[oldest.n, dropTick - 1]]);
    fx.ctx.takeEvents();
    run(fx, 1, rideAlone);
    const ends = fx.ctx.takeEvents().filter((e): e is Fired => e.type === 'weaponFired' && e.weapon === ID && e.beat === 'end');
    // The drop: its first snare fills the place the sprung one left in the count; each later one sends the
    // oldest WAITING snare away, and none of them is the sprung one.
    expect(newest(fx)).toBeGreaterThan(before);
    expect(ends.length).toBe(count(LONGEST) - 1);
    for (const e of ends) expect(far(e.pos, spot)).toBeGreaterThan(0);
    expect(jawsOf(fx.slot.own).filter((s) => s.sprungAt < 0).length).toBe(most);
  });
});

describe('the Iron Snares, the sweep: the Bleed of a snap is of the hit the build made (iron_snares.ts l.135; frame.ts, the status basis)', () => {
  it(`${FIRST.label}: the build's Damage doubled by hand before the drop: each Bleed stack the snap lays has the row's hit times that Damage for its strength`, () => {
    const fx = weaponFixture(ID, FIRST.rank, FIRST.form);
    const was = fx.state.build.derived.damageMult;
    fx.state.build.derived.damageMult *= TWICE;
    const gain = fx.state.build.derived.damageMult;
    expect(gain).toBeGreaterThan(was);
    runWhile(fx, () => jawsOf(fx.slot.own).length === 0);
    const first = jawsOf(fx.slot.own)[0]!;
    const foe = stillAt(fx, { x: first.x, y: first.y });
    runWhile(fx, () => hitsOn(fx, foe) === 0);
    const stacks = (foe.status['bleed'] ?? []) as { basis: number }[];
    expect(stacks.length).toBe(settingNumber('w_snares_bleed_stacks_per_hit'));
    expect(stacks.length).toBeGreaterThan(0);
    const hit = rowSetting('w_snares_damage', FIRST);
    for (const stack of stacks) expect(stack.basis).toBe(hit * gain);
    // The premise of the reading: the row's hit times the doubled Damage is told from the row's hit.
    expect(hit * gain).toBeGreaterThan(hit * was);
  });
});

describe('the Iron Snares, the sweep: Area scales the circle a sprung snare shows (iron_snares.ts l.192, l.229)', () => {
  for (const r of [FIRST, MAW]) {
    it(`${r.label}: Area at its cap: the live circle of a sprung snare has the row's snap radius times the Area`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const area = settingNumber('area_mult_cap');
      expect(area).toBeGreaterThan(1);
      fx.state.build.derived.areaMult = area;
      runWhile(fx, () => jawsOf(fx.slot.own).length === 0);
      const first = jawsOf(fx.slot.own)[0]!;
      const foe = stillAt(fx, { x: first.x, y: first.y });
      runWhile(fx, () => hitsOn(fx, foe) === 0);
      // The shapes of the tick it sprang on: its live circle on its place (iron-snares-edges.test.ts reads it so).
      const radii: number[] = [];
      for (const s of fx.state.shapes) {
        if (s.weapon === ID && s.phase === 'live' && s.shape.kind === 'circle' && s.shape.x === first.x && s.shape.y === first.y) radii.push(s.shape.r);
      }
      expect(radii).toEqual([rowSetting('w_snares_snap_radius_L', r) * area]);
    });
  }
});

describe('the Iron Snares, the sweep: of the snares that end on one tick the last alone says `last` (iron_snares.ts l.234; contract 3, V8)', () => {
  type Fired = Extract<SimEvent, { type: 'weaponFired' }>;
  for (const r of [LONGEST, MAW]) {
    it(`${r.label}: a life of half a cooldown by hand and nothing springs: the snares of the first drop end on one tick and leave none; each says \`end\`, the last of them alone \`last\``, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      // The life of a waiting snare is the data's time times Duration: half the row's cooldown, by hand.
      fx.state.build.derived.durationMult = (HALF * rowSetting('w_snares_cooldown_s', r)) / settingNumber('w_snares_armed_s');
      expect(count(r)).toBeGreaterThan(1);
      runWhile(fx, () => jawsOf(fx.slot.own).length === 0);
      // Before each tick: how many lie, and the events so far put by; after the loop the last tick's alone stand.
      let lay = 0;
      runWhile(fx, () => jawsOf(fx.slot.own).length > 0, () => {
        lay = jawsOf(fx.slot.own).length;
        fx.ctx.takeEvents();
      });
      expect(lay).toBe(count(r));
      const ends = fx.ctx.takeEvents().filter((e): e is Fired => e.type === 'weaponFired' && e.weapon === ID && e.beat === 'end');
      expect(ends.map((e) => e.last)).toEqual(Array.from({ length: count(r) }, (_, i) => i === count(r) - 1));
    });
  }
});

describe('the Iron Snares, the sweep: the premises of the changes that move nothing', () => {
  it('every row of the plan\'s check has a Bleed time above none: no snap of the data is asked for no Bleed (l.135, l.179)', () => {
    for (const r of rows) expect(rowSetting('w_snares_bleed_s', r), r.label).toBeGreaterThan(0);
  });

  it('the Maw\'s bites, in ticks: a bite is live a tick or more, a gap is no shorter than a bite is live, and the last bite ends past the pull\'s end: no jaw stands to a fourth gap, and the bites alone say how long it stays (l.220, l.227)', () => {
    const fx = weaponFixture(ID, MAW.rank, MAW.form);
    const live = fx.ctx.ticks(settingNumber('w_snares_hit_s'));
    const gap = fx.ctx.ticks(rowSetting('w_snares_bite_gap_s', MAW));
    const bites = rowSetting('w_snares_bites', MAW);
    const pull = fx.ctx.ticks(planWord('w_snares_pull_s_evolved'));
    expect(live).toBeGreaterThanOrEqual(1);
    expect(gap).toBeGreaterThanOrEqual(live);
    expect(bites * gap).toBeGreaterThanOrEqual(pull);
    expect((bites - 1) * gap + live - 1).toBeGreaterThanOrEqual(pull);
  });

  const degs = planWords('w_snares_ring_deg_evolved');

  it('the Maw\'s row lays as many jaws as the plan lists angles: no jaw stands past the list (l.42, the list\'s end)', () => {
    expect(degs.length).toBe(count(MAW));
  });

  it('the plan\'s angles are even round the knight from the first: the list and the even ring are one (l.42)', () => {
    degs.forEach((deg, i) => expect(deg).toBeCloseTo(degs[0]! + (i * TURN) / degs.length / DEG));
  });
});
