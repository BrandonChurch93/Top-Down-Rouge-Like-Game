// THE EDGES OF THE IRON SNARES THAT NO FAST TEST HELD (the lead's wh31 of Dec 10, 2026, 7:00 PM MT: the sweep
// of small changes, on the next files the weapons' builder names; his word of 7:05 PM: iron_snares.ts third).
//
// HOW THEY WERE FOUND: 40 places of src/sim/weapons/iron_snares.ts, drawn by the seed 20261210 from the 110
// places of the file where one sign may be turned, each turned alone and ridden against 107 files of
// tests/sim/weapons (every file that rides no long loop bed), then, where a change stood in `inRing`, against
// tests/sim/weapons/iron_snares_ring.test.ts, which that list had left out. A change that stood against both
// is held here by a clause that is red on the change and green on the rule as it stands. Each clause names
// its place (the line of iron_snares.ts at main caf5e0f3) and the sign that stood.
//
// No number of the game is typed: every length is read from the data or from the bed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Vec } from '../../../src/sim/contract/index';
import { bound, checkRows, run, runWhile, weaponFixture } from '../weapons/helper';
import type { CheckRow, WeaponFixture } from '../weapons/helper';
import { ARENA, fight, from, heldInRing, inRing } from '../weapons/ring_bed';
import type { Ring } from '../weapons/ring_bed';
import { BODY, TRIGGER, WAYS, hitsOn, jawsOf, stand, stillAt } from '../weapons/wall_bed';

const SNARES = 'iron_snares';

/** The first drop of the first row's knight, stood at a place with his way laid, a locked ring about him or none. */
function firstDrop(ring: Ring | null, at: Vec, way: Vec): Vec[] {
  const first = checkRows(SNARES)[0]!;
  const fx: WeaponFixture = weaponFixture(SNARES, first.rank, first.form);
  if (ring !== null) fight(fx, ring, true);
  stand(fx, at, way);
  runWhile(fx, () => jawsOf(fx.slot.own).length === 0);
  return jawsOf(fx.slot.own).map((s) => ({ x: s.x, y: s.y }));
}

describe('a locked ring whose middle is off the field\'s own (iron_snares.ts, `inRing`, l.102)', () => {
  it('l.102, `p.y - ring.y` turned to `+`: about a ring that stands a ring\'s radius off the bed\'s start along both of the field\'s lines, a snare past its wall is laid at the wall\'s inner face on its own line to THAT ring\'s middle', () => {
    const bed = weaponFixture(SNARES, checkRows(SNARES)[0]!.rank, checkRows(SNARES)[0]!.form);
    const start = bed.state.rider.pos;
    // The ring: of the data's radius, its middle that radius off the bed's start on both lines, so neither of
    // its middle's two numbers is nought (ring_bed.ts lays its ring about the start itself).
    const ring: Ring = { x: start.x + ARENA, y: start.y + ARENA, r: ARENA };
    expect(ring.x).not.toBe(0);
    expect(ring.y).not.toBe(0);
    for (const out of WAYS) {
      // The knight against the ring's wall on the way `out`, his back to it: the line behind him passes the wall.
      const at = inRing(ring, out, BODY);
      const back = { x: -out.x, y: -out.y };
      const jaws = firstDrop(ring, at, back);
      const plan = firstDrop(null, at, back);
      expect(jaws.length).toBeGreaterThan(0);
      expect(jaws.length).toBe(plan.length);
      let moved = 0;
      jaws.forEach((jaw, i) => {
        const want = heldInRing(ring, plan[i]!);
        expect(jaw.x, `on the way ${out.x}, ${out.y}`).toBeCloseTo(want.x);
        expect(jaw.y, `on the way ${out.x}, ${out.y}`).toBeCloseTo(want.y);
        // The whole waiting snare lies inside the wall.
        expect(from(ring, jaw) + TRIGGER).toBeCloseTo(Math.min(ring.r, from(ring, plan[i]!) + TRIGGER));
        if (jaw.x !== plan[i]!.x || jaw.y !== plan[i]!.y) moved += 1;
      });
      // The case is the one named: on this way the plan lays a snare past the wall.
      expect(moved, `on the way ${out.x}, ${out.y}`).toBeGreaterThan(0);
    }
  });
});

/** The first row of the plan's check, and its last: the Maw of the Pit, the evolved row (iron_snares_ring.test.ts reads them so). */
const FIRST = checkRows(SNARES)[0]!;
const MAW = checkRows(SNARES).at(-1)!;

/** A bed of a row, ridden to its first drop, a still foe laid on its first snare, then ridden to the tick that snare springs. */
function sprung(r: CheckRow): { fx: WeaponFixture; jaw: Vec; at: number } {
  const fx = weaponFixture(SNARES, r.rank, r.form);
  runWhile(fx, () => jawsOf(fx.slot.own).length === 0);
  const first = jawsOf(fx.slot.own)[0]!;
  const jaw = { x: first.x, y: first.y };
  stillAt(fx, jaw);
  const turn = bound(fx);
  const mine = () => jawsOf(fx.slot.own).find((s) => s.n === first.n);
  while (mine() !== undefined && mine()!.sprungAt < 0 && turn()) run(fx, 1);
  expect(mine()).toBeDefined();
  expect(mine()!.sprungAt).toBe(fx.state.clock.tick - 1);
  return { fx, jaw, at: mine()!.sprungAt };
}

describe('the Maw\'s bite is live for its hit span and no longer (iron_snares.ts, `spring`, l.226)', () => {
  it('l.226, `(s.bites - 1) * gap + live` turned to `+ 1`: a foe that comes into the jaw when the first bite\'s span is over is not hit until the second bite begins, a bite gap after the jaw sprang', () => {
    expect(MAW.form).toBe('evolved');
    const { fx, jaw, at } = sprung(MAW);
    const live = fx.ctx.ticks(settingNumber('w_snares_hit_s'));
    const gap = fx.ctx.ticks(settingNumber('w_snares_bite_gap_s_evolved'));
    // The premise: the bite's span is over before the next bite begins.
    expect(live).toBeLessThan(gap);
    // The first bite is live on the ticks at, ..., at + live - 1: the weapons are ridden through them.
    const turn = bound(fx);
    while (fx.state.clock.tick < at + live && turn()) run(fx, 1);
    expect(fx.state.clock.tick).toBe(at + live);
    // A second foe comes to stand on the jaw now.
    const late = stillAt(fx, jaw);
    while (hitsOn(fx, late) === 0 && turn()) run(fx, 1);
    const firstHit = fx.hits.find((h) => h.enemyId === late.id && h.kind !== 'status')!;
    expect(firstHit.tick).toBe(at + gap);
  });
});

describe('a sprung snare says the tick it is last listed on (iron_snares.ts, `spring`, l.229)', () => {
  it.each([FIRST, MAW])('l.229, `Math.max(...) - 1` turned to `+ 1`, $label: from the tick it springs the snare\'s live circle says one last tick, and it is listed on that tick and on none after', (r) => {
    const { fx, jaw, at } = sprung(r);
    const mine = () => fx.state.shapes.filter((s) => s.weapon === SNARES && s.phase === 'live' && s.shape.kind === 'circle' && s.shape.x === jaw.x && s.shape.y === jaw.y);
    const said = new Set<number>();
    let lastListed = -1;
    // The shapes of the tick it sprang on stand now; then tick by tick until it is listed no more.
    const turn = bound(fx);
    for (let listed = mine(); listed.length > 0 && turn(); listed = mine()) {
      expect(listed.length).toBe(1);
      said.add(listed[0]!.until);
      lastListed = fx.state.clock.tick - 1;
      run(fx, 1);
    }
    expect(lastListed).toBeGreaterThanOrEqual(at);
    expect([...said]).toEqual([lastListed]);
  });
});
