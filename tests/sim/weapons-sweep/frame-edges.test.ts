// THE EDGES OF THE WEAPONS' FRAME THAT NO FAST TEST HELD (the lead's wh29 of Dec 10, 2026, 5:28 PM MT: a
// sweep of small changes over the weapons' own rules, tests alone).
//
// HOW THEY WERE FOUND: 40 places of src/sim/weapons/frame.ts, drawn by the seed 20261210 from the 695 places
// of the file where one sign may be turned (`<` and `<=`, `>` and `>=`, `+` and `-`, `*` and `/`, `&&` and
// `||`, `===` and `!==`, a `!` taken off, `min` and `max`, `true` and `false`), each turned alone and ridden
// against the 93 fast files of tests/sim/weapons (the files that ride no whole loop). A change that stood is
// held here by a clause that is red on the change and green on the rule as it stands. Each clause names its
// place (the line of frame.ts at main caf5e0f3) and the sign that stood. The slow files of the folder were
// not ridden: a place named here may be held there too, by a ride.
//
// No number of the game is typed: the scene's lengths are shares of the bed's own view, and every number of
// a rule is read from the data.
import { describe, expect, it } from 'vitest';
import { catalogue, settingNumber } from '../../../src/data/index';
import { addRot, aimable, deal, inSector, openBooks, spotsNear, toViewEdge, wallStop } from '../../../src/sim/weapons/frame';
import type { Fire } from '../../../src/sim/weapons/frame';
import { mutationId } from '../../../src/sim/weapons/mutation';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { still, weaponFixture } from '../weapons/helper';
import type { WeaponFixture } from '../weapons/helper';

const cap = settingNumber('rank_cap');
const pool = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined);

/** A bed that carries the first weapon of the pool: the frame's functions under test read no weapon. */
function bed(): WeaponFixture {
  return weaponFixture(pool[0]!, cap);
}

/** The Fire the weapons' module hands a weapon of the bed (src/sim/weapons/iron_bulwark.ts l.95 lays one so). */
function fireOf(fx: WeaponFixture): Fire {
  const def = WEAPONS[fx.slot.item]!;
  return {
    state: fx.state, ctx: fx.ctx, slot: fx.slot, own: fx.slot.own, id: fx.slot.item, key: def.key, prefix: def.prefix,
    now: fx.state.clock.tick, d: fx.state.build.derived, evolved: fx.slot.form === 'evolved',
  };
}

/** The scene of the walls: the field's four faces half a view from the middle, and a short step to the side. */
function walled(): { f: Fire; face: number; side: number } {
  const fx = bed();
  const face = fx.state.view.w / 2;
  fx.state.field.bounds = { x0: -face, y0: -face, x1: face, y1: face };
  return { f: fireOf(fx), face, side: face / 4 };
}

describe('wallStop: where a shot that flies ends on a face of the field (frame.ts l.233)', () => {
  it('l.238, `at === null` turned to `!==`: a stretch straight through a face ends on the face', () => {
    const { f, face } = walled();
    expect(wallStop(f, 0, 0, face + face, 0)).toEqual({ x: face, y: 0 });
    expect(wallStop(f, 0, 0, -face - face, 0)).toEqual({ x: -face, y: 0 });
    expect(wallStop(f, 0, 0, 0, face + face)).toEqual({ x: 0, y: face });
    expect(wallStop(f, 0, 0, 0, -face - face)).toEqual({ x: 0, y: -face });
  });

  it('a stretch that ends short of every face is not cut', () => {
    const { f, face, side } = walled();
    expect(wallStop(f, 0, 0, face - side, side)).toBeNull();
  });

  it('l.250, `y0 + ...` turned to `-` and `* t` turned to `/`: through the face across the width, the place along the height is the share flown of the stretch', () => {
    const { f, face, side } = walled();
    // From a step to the side to as far past the face as it began short of it: the face is met half-way.
    expect(wallStop(f, 0, side, face + face, side + side + side)).toEqual({ x: face, y: side + side });
    expect(wallStop(f, 0, side, -face - face, side + side + side)).toEqual({ x: -face, y: side + side });
  });

  it('l.253, `x0 + ...` turned to `-`: through the face along the height, the place across the width is the share flown of the stretch', () => {
    const { f, face, side } = walled();
    expect(wallStop(f, side, 0, side + side + side, face + face)).toEqual({ x: side + side, y: face });
    expect(wallStop(f, side, 0, side + side + side, -face - face)).toEqual({ x: side + side, y: -face });
  });
});

describe('aimable: the bodies a weapon may aim at (frame.ts l.407)', () => {
  it('l.411, `<= hw` turned to `<`: a body whose centre lies exactly on the edge of the view plus the margin is aimed at, one past it is not', () => {
    const fx = bed();
    const v = fx.state.view;
    const m = settingNumber('aim_view_margin_L');
    const onX = still(fx, 0, 0);
    onX.pos = { x: v.x + (v.w / 2 + m), y: v.y };
    const onY = still(fx, 0, 0);
    onY.pos = { x: v.x, y: v.y - (v.h / 2 + m) };
    const past = still(fx, 0, 0);
    past.pos = { x: v.x + (v.w / 2 + m) + m, y: v.y };
    // The scene stands on the edge to the bit: the sum the rule makes is the sum the scene made.
    expect(Math.abs(onX.pos.x - v.x)).toBe(v.w / 2 + m);
    expect(Math.abs(onY.pos.y - v.y)).toBe(v.h / 2 + m);
    expect(aimable(fx.state).map((e) => e.id)).toEqual([onX.id, onY.id]);
  });
});

describe('spotsNear: the spots of the densest grid nearer than a gap to a spot taken (frame.ts l.492)', () => {
  it('l.500, `< gap` turned to `<=`: a spot exactly the gap away is not near', () => {
    const fx = bed();
    const grid = settingNumber('aim_densest_grid_L');
    const at = fx.state.rider.pos;
    // The gap is one step of the grid: the four spots beside the taken one lie exactly the gap away.
    expect(spotsNear(fireOf(fx), [{ x: at.x, y: at.y }], grid)).toEqual([{ x: at.x, y: at.y }]);
  });
});

describe('toViewEdge: how far along a direction the view ends (frame.ts l.528)', () => {
  it('l.530, `d.x > 0` turned to `>=`: a direction with no part across the width reads the height alone, from any place', () => {
    // The Knight Lance asks it from the knight's own place (knight_lance.ts l.88); the function's word is
    // "from a place", and from a place on the view's own edge the turned sign divides nothing by nothing.
    const fx = bed();
    const v = fx.state.view;
    const from = { x: v.x + v.w / 2, y: v.y };
    expect(toViewEdge(fx.state, from, { x: 0, y: 1 })).toBe(v.y + v.h / 2 - from.y);
    expect(toViewEdge(fx.state, from, { x: 0, y: -1 })).toBe(from.y - (v.y - v.h / 2));
  });
});

describe('inSector: a sector against a body\'s hurt circle (frame.ts l.573)', () => {
  it('l.583, `<= e.hurtRadius` turned to `<`: a body outside the two edges whose hurt circle just touches an edge is hit', () => {
    const fx = bed();
    const r = fx.state.view.w / 4;
    const hurt = r / 8;
    // A quarter turn from the width's own direction; the body stands beside the first edge, half-way out.
    const touching = { pos: { x: r / 2, y: -hurt }, hurtRadius: hurt };
    const apart = { pos: { x: r / 2, y: -hurt - hurt }, hurtRadius: hurt };
    expect(inSector(touching, 0, 0, r, 0, Math.PI / 2)).toBe(true);
    expect(inSector(apart, 0, 0, r, 0, Math.PI / 2)).toBe(false);
  });
});

describe('deal: one damage event under the marks and the ledgers (frame.ts l.847)', () => {
  it('l.875, `+ byRot` turned to `-`: where the ledger of the line that laid the Rot has room for a part of its gain, the hit lands whole with that part ADDED', () => {
    // BALANCE-build.md l.198: "If there is not enough room for that bonus, clip just the bonus and still land
    // the underlying hit". The fast files clip the gain to nothing, where adding it and taking it off are one.
    const fx = bed();
    const foe = still(fx, 0, 0);
    const line = mutationId('blight');
    const bonus = settingNumber('status_rot_damage_taken');
    addRot({ ...fireOf(fx), id: line }, foe, settingNumber('status_rot_s'));
    // The hit: the knight's whole health as its amount (a number of the scene); the line's room: half its gain.
    const amount = fx.state.rider.maxHp;
    const part = (amount * bonus) / 2;
    const sent = { enemyId: foe.id, amount, weapon: fx.slot.item, crit: false };
    openBooks({ room: (weapon) => (weapon === line ? part : Number.POSITIVE_INFINITY), paid: () => undefined });
    try {
      const got = deal(fx.state, fx.ctx, foe, sent);
      expect(part).toBeGreaterThan(0);
      expect(sent.amount).toBe(amount + part);
      expect(got.dealt).toBe(amount + part);
    } finally {
      openBooks(undefined);
    }
  });
});
