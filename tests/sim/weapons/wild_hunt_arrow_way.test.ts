// A MEASURE, PRINTED AND HELD BY NO BAR (the lead's word of Dec 7, 2026, 9:40 AM MT: "the angle ... of the
// arrow of the Wild Hunt printed, no bar, and your pick on the arrow comes to me with the figure").
//
// The Wild Hunt's arrow (src/sim/weapons/the_wild_hunt.ts, `fly`; BALANCE-weapons.md l.1122, "arrows that home
// on marked foes (turning up to 360 deg a second)") is the one shot in flight left whose way turns and whose
// shape says no `sinceTurn` (src/sim/contract/types.ts, WeaponShape): it is laid as a capsule of the piece it
// flew on this tick, not as a circle at its place (since_turn_keep.test.ts holds the circles).
//
// WHAT IS HELD: the bed is the one named (a volley flew, its arrows were read on more ticks than one, each as
// a capsule in flight from where it stood to where it stands, and an arrow's way turned). WHAT IS PRINTED: the
// greatest angle between an arrow's way on a tick and the straight line from the place it was loosed to its
// place on that tick, at a lone foe that runs across the knight's way at the mount's speed.
// Every number is read from the data or from the state.
import { describe, expect, it, vi } from 'vitest';
import { cos, hypot, sin } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { stepSeconds } from '../../../src/sim/contract/index';
import type { Tick, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { bound, forward, fusionRow, run, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const HUNT = 'the_wild_hunt';
/** The degrees of a half turn: a unit, for the angle that is printed. */
const HALF_TURN_DEG = 180;

/** An arrow as the Hunt keeps it (the_wild_hunt.ts, Arrow): what this test reads of it. */
interface Arrow { x: number; y: number; heading: number; born: Tick; n: number }
const arrowsOf = (fx: WeaponFixture): Arrow[] => ((fx.slot.own['arrows'] ?? []) as unknown as Arrow[]).map((a) => ({ ...a }));
const capsules = (fx: WeaponFixture): WeaponShape[] => fx.state.shapes.filter((s) => s.weapon === HUNT && s.flight === true && s.shape.kind === 'capsule');
const half = (n: number): number => n / [n, n].length;

describe('the Wild Hunt\'s homing arrow: how far its way leaves the straight line from the hand (a measure, printed)', () => {
  it('at a lone foe that runs across the knight\'s way at the mount\'s speed: the arrows of the first volley are read tick by tick, an arrow\'s way turns, and the greatest angle is printed', () => {
    const row = fusionRow(HUNT);
    const fx = weaponFixture(HUNT, row.rank, row.form);
    const ahead = forward(fx);
    const far = half(settingNumber('aim_reach_nearest_L'));
    const foe = still(fx, ahead.x * far, ahead.y * far);
    const stride = fx.state.build.derived.mountSpeed * stepSeconds();
    const runs = (): void => {
      foe.prev = { ...foe.pos };
      foe.pos.x += -ahead.y * stride;
      foe.pos.y += ahead.x * stride;
    };
    const hand: Vec = { ...fx.state.rider.pos };
    const turn = bound(fx);
    const seen: { tick: Tick; before: Arrow | undefined; after: Arrow }[] = [];
    let first: Set<number> | undefined;
    const go = (): void => {
      const was = arrowsOf(fx);
      run(fx, 1, runs);
      const tick = fx.state.clock.tick - 1;
      const now = arrowsOf(fx);
      if (first === undefined && now.length > 0) first = new Set(now.map((a) => a.n));
      for (const after of now.filter((a) => first?.has(a.n))) {
        seen.push({ tick, before: was.find((b) => b.n === after.n), after });
        // The arrow's shape of this tick: a capsule in flight from where it stood to where it stands. The
        // arrows of one volley at one lone foe fly one way, so as many capsules lie there as arrows do.
        const stood = (n: number): Vec => was.find((b) => b.n === n) ?? hand;
        const from = stood(after.n);
        const twins = now.filter((o) => o.x === after.x && o.y === after.y && stood(o.n).x === from.x && stood(o.n).y === from.y).length;
        expect(capsules(fx).filter((s) => s.shape.kind === 'capsule' && s.shape.x1 === after.x && s.shape.y1 === after.y && s.shape.x0 === from.x && s.shape.y0 === from.y).length, `arrow ${after.n} at tick ${tick}`).toBe(twins);
      }
    };
    while (first === undefined && turn()) go();
    while (arrowsOf(fx).some((a) => first!.has(a.n)) && turn()) go();
    // The knight stood: the place every arrow was loosed at is his.
    expect(fx.state.rider.pos).toEqual(hand);
    expect(first!.size, 'the arrows of the first volley').toBeGreaterThan(0);
    expect(seen.length, 'ticks an arrow of the first volley was read on').toBeGreaterThan(first!.size);
    let greatest = { deg: 0, tick: -1, n: -1 };
    let turned = 0;
    for (const s of seen) {
      if (s.before !== undefined && s.before.heading !== s.after.heading) turned += 1;
      const line = { x: s.after.x - hand.x, y: s.after.y - hand.y };
      const c = (cos(s.after.heading) * line.x + sin(s.after.heading) * line.y) / hypot(line.x, line.y);
      const deg = (Math.acos(Math.min(1, Math.max(-1, c))) * HALF_TURN_DEG) / Math.PI;
      // Row O3675: an angle that is no number is kept too, and no later angle takes its place (no number is
      // greater than it), so the expect below can fail: it holds that every angle read is a number.
      if (deg > greatest.deg || !Number.isFinite(deg)) greatest = { deg, tick: s.tick, n: s.after.n };
    }
    expect(turned, 'ticks on which an arrow\'s way turned').toBeGreaterThan(0);
    expect(Number.isFinite(greatest.deg)).toBe(true);
    // PRINTED, not held.
    console.log(`WILD HUNT ARROW, ${row.label}, the foe running across at the mount's speed: the greatest angle between an arrow's way on a tick and the straight line from the hand to its place is ${greatest.deg} degrees, at tick ${greatest.tick} (arrow ${greatest.n}); ${seen.length} arrow ticks read, ${turned} with a turn.`);
  });
});
