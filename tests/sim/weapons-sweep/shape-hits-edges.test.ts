// THE EDGES OF THE READER OF A WEAPON'S SHAPE THAT NO FAST TEST HELD (the lead's wh33 of Dec 10, 2026,
// 10:39 PM MT: the sweep goes on until every weapons file is swept; the last lot, by the weapons' builder's
// word of Dec 11, 1:25 AM: index.ts, shape_hits.ts, registry.ts).
//
// HOW THEY WERE FOUND: the 18 small changes of src/sim/weapons/shape_hits.ts, every place where one sign may
// be turned, each ridden alone against 109 files of tests/sim/weapons (every file that rides no long loop bed,
// iron_snares_ring.test.ts and stormward_snares_ring.test.ts). A change that stood is held here by a clause
// that is red on the change and green on the rule as it stands. Each clause names its place (the line of
// shape_hits.ts at main caf5e0f3) and the sign that stood.
//
// WHAT STOOD: l.70, each of the two `||` of `ids === null || typeof ids !== 'object' || Array.isArray(ids)`
// turned to `&&`. Either turn sends a state that keeps NO names on to `Object.keys` of nothing, which throws.
// The frame keeps no names whenever no shape stands (frame.ts, `writeShapes`: the key is taken away with the
// last shape), so the state is a real one: a rule that kept a shape of an earlier tick and asks of it when
// the list stands empty. The builder's file asks only while names are kept.
//
// NAMED AS READ, no clause: none. Both changes that stood are held.
//
// No number of the game is typed: every length and tick is read from the data or from the bed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { shapeHits } from '../../../src/sim/contract/index';
import type { WeaponShape } from '../../../src/sim/contract/index';
import { THREAD } from '../../../src/sim/weapons/shape_hits';
import { checkRows, rowSetting, run, still, weaponFixture } from '../weapons/helper';
import type { CheckRow, WeaponFixture } from '../weapons/helper';

const CURSE = 'blight_curse';
const rows = checkRows(CURSE);
const cooldown = (r: CheckRow): number => rowSetting('w_curse_cooldown_s', r);
const reach = settingNumber('aim_reach_nearest_L');
const half = (n: number): number => n / [n, n].length;
const windup = (fx: WeaponFixture): number => fx.ctx.ticks(settingNumber('w_curse_windup_s'));
const NAMES = 'shapeIds';

/** A curse's first thread on a lone foe, as it stands in the list on the tick it lands, and the name kept for it. */
function firstThread(fx: WeaponFixture): WeaponShape {
  still(fx, half(reach), [].length);
  run(fx, windup(fx) + 1);
  const threads = fx.state.shapes.filter((s) => s.weapon === CURSE);
  expect(threads.length).toBe(1);
  const thread = threads[0]!;
  const names = fx.state.build.own[NAMES] as Record<string, number>;
  const name = Object.keys(names).find((k) => names[k] === thread.id && k.startsWith(`${CURSE}|`));
  expect(name?.slice(`${CURSE}|`.length).startsWith(THREAD)).toBe(true);
  return thread;
}

describe('a shape asked of when the weapons keep no names (shape_hits.ts, `nameOf`, l.70)', () => {
  it.each(rows)('l.70, each `||` turned to `&&`, $label: a thread kept from an earlier tick, asked of when no shape stands and the frame keeps no names, is answered by the word of its phase and nothing is thrown', (r) => {
    const fx = weaponFixture(CURSE, r.rank, r.form);
    const thread = firstThread(fx);
    // With its name kept the thread is a picture: it hits nothing though its phase says live.
    expect(thread.phase).toBe('live');
    expect(shapeHits(fx.state, fx.ctx, thread)).toBe(false);
    const kept: WeaponShape = { ...thread };
    // On to the first tick with no shape in the list: the bound is the cast's own cooldown.
    for (let t = fx.ctx.ticks(cooldown(r)); t > [].length && fx.state.shapes.length > [].length; t--) run(fx, 1);
    // The premise: the list is empty and the frame has taken the names away with the last shape.
    expect(fx.state.shapes.length).toBe([].length);
    expect(NAMES in fx.state.build.own).toBe(false);
    expect(shapeHits(fx.state, fx.ctx, kept)).toBe(true);
    expect(shapeHits(fx.state, fx.ctx, { ...kept, phase: 'tell' })).toBe(false);
    expect(shapeHits(fx.state, fx.ctx, { ...kept, phase: 'armed' })).toBe(false);
  });

  it('l.70, the first `||` turned to `&&`: a state whose names are laid as nothing (a null) is read as one that keeps none', () => {
    const r = rows[[].length]!;
    const fx = weaponFixture(CURSE, r.rank, r.form);
    const thread = firstThread(fx);
    fx.state.build.own[NAMES] = null;
    expect(shapeHits(fx.state, fx.ctx, thread)).toBe(true);
    expect(shapeHits(fx.state, fx.ctx, { ...thread, phase: 'tell' })).toBe(false);
  });
});
