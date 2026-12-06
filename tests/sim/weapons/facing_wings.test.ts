// THE WINGS OF LIGHT LIE ACROSS THE WAY FORWARD (game-plan/BALANCE-build.md l.159, Holy 2: "each lateral box's
// reach and front-to-back width, push L, max targets per side"; src/sim/weapons/mutation.ts, `holy`: "a box out
// from the flank, across the facing"). GAME-PLAN-systems.md l.92: "Facing is the last direction ridden; he
// keeps it while standing still"; kit/addenda/036 (the lead's order of Dec 5, 2026, 10:44 PM MT). A flank is
// the knight's side as he rides, and front to back is along his way: so the two boxes turn with the direction
// last ridden. FOUND at the hand-in's table of the plan's lines: the boxes lay along the field's height
// whatever he rode, the one place of the weapons that knew two sides without reading one.
// The bed is weaponFixture's: the view of 1 by name (BED_VIEW, helper.ts); every body stands within the wings'
// own reach, so no test here is about the view. Every expected number is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { catalogue, settingNumber, settings } from '../../../src/data/index';
import type { BoxShape, Enemy, Vec } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { mutationId, power } from '../../../src/sim/weapons/mutation';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { forward, ridden, run, still, weaponFixture } from './helper';
import type { Form, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: none
// stands on vitest's own). No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

/** What the rounding may leave, of a length in L: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;

const LINE = 'holy';
const cap = settingNumber('rank_cap');
const pool = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined);
const weaponOfLine = (name: string) => pool.find((id) => factsOf(id)!.element.toLowerCase() === name)!;
const tuple = (name: string): number[] => (settings as Record<string, { value: unknown }>)[name]!.value as number[];

/** The line's second stage is carried at the middle rank (mutation.test.ts, AT, the same). */
const STAGE = 2;
const AT: [number, Form] = [Math.ceil(cap / 2), 'base'];

/** A run that carries the line's weapon at the stage's rank: the build shows that line alone (mutation.test.ts, `line`). */
function line(): WeaponFixture {
  const fx = weaponFixture(weaponOfLine(LINE), AT[0], AT[1]);
  weapons.rebuild(fx.state, fx.ctx);
  fx.state.build.derived.critChancePct = 0;
  expect(Object.entries(fx.state.build.mutation).map(([k, v]) => [k.toLowerCase(), v])).toEqual([[LINE, STAGE]]);
  return fx;
}

const unit = (x: number, y: number): Vec => ({ x: x / Math.hypot(x, y), y: y / Math.hypot(x, y) });
/** The directions ridden; null is a run's start, as the state stands. */
const WAYS: { name: string; d: Vec | null }[] = [
  { name: 'at a run\'s start', d: null },
  { name: 'ridden to the right', d: unit(1, 0) },
  { name: 'ridden to the left', d: unit(-1, 0) },
  { name: 'ridden along the height, one way', d: unit(0, 1) },
  { name: 'ridden along the height, the other way', d: unit(0, -1) },
  { name: 'ridden aslant', d: unit(1, 1) },
  { name: 'ridden aslant, the other way', d: unit(-1, -1) },
];

/** A place said from the knight as (ahead, to one flank), laid on the field for a way forward; and a field vector said back so. */
const laid = (p: Vec, d: Vec): Vec => ({ x: p.x * d.x - p.y * d.y, y: p.x * d.y + p.y * d.x });
const said = (p: Vec, d: Vec): Vec => ({ x: p.x * d.x + p.y * d.y, y: -p.x * d.y + p.y * d.x });

describe('the Wings of Light lie across the way forward: a flank is the knight\'s side as he last rode', () => {
  for (const way of WAYS) {
    it(`${way.name}: the nearest small bodies of a flank are swept outward from his way, a body ahead of him is not, and each box lies out from his flank`, () => {
      const [period, reach, width, pushL, most] = tuple('mutation_holy_wings_of_light');
      const fx = line();
      if (way.d !== null) ridden(fx, way.d.x, way.d.y);
      const d = forward(fx);
      const pw = power(fx.state);
      const body = settingNumber('rider_body_radius_L');
      const long = body + reach! * pw.G;
      const at = (ahead: number, flank: number): Enemy => {
        const p = laid({ x: ahead, y: flank }, d);
        const e = still(fx, p.x, p.y);
        e.hpClass = 'Light';
        return e;
      };
      // One flank holds one small body more than a wing takes; the other flank one; one stands ahead of him, as
      // far as a wing is long and so past the box's front (the bed's own check, of the data's tuple).
      const flank: Enemy[] = [];
      for (let i = 0; i < most! + 1; i++) flank.push(at(0, body + (reach! * pw.G * (i + 1)) / (most! + 2)));
      const other = at(0, -(body + (reach! * pw.G) / 2));
      const ahead = at(long, 0);
      expect(long).toBeGreaterThan((width! * pw.G) / 2);
      run(fx, fx.ctx.ticks(period!));
      for (const e of fx.state.enemies) delete e.status['push'];
      run(fx, 1);
      const asked = (e: Enemy) => e.status['push'] as { x: number; y: number } | undefined;
      expect(flank.filter((e) => asked(e) !== undefined).map((e) => e.id)).toEqual(flank.slice(0, most).map((e) => e.id));
      // Outward: straight away from his way, by the tuple's push, on each flank.
      const out = said(asked(flank[0]!)!, d);
      expect(Math.abs(out.x)).toBeLessThan(ROUND);
      expect(out.y).toBeCloseTo(pushL! * pw.f);
      const back = said(asked(other)!, d);
      expect(Math.abs(back.x)).toBeLessThan(ROUND);
      expect(back.y).toBeCloseTo(-pushL! * pw.f);
      expect(asked(ahead)).toBeUndefined();
      // The two boxes said to the scene: each from the knight's place out across his way, as long as a wing,
      // half the front-to-back width each side of it.
      const boxes = fx.state.shapes.filter((s) => s.weapon === mutationId(LINE)).map((s) => s.shape).filter((s): s is BoxShape => s.kind === 'box');
      expect(boxes.length).toBe(1 + 1);
      const ends: number[] = [];
      for (const b of boxes) {
        const half = said({ x: b.hx, y: b.hy }, d);
        const mid = said({ x: b.x - fx.state.rider.pos.x, y: b.y - fx.state.rider.pos.y }, d);
        expect(Math.abs(half.x)).toBeLessThan(ROUND);
        expect(Math.abs(Math.abs(half.y) - long / 2)).toBeLessThan(ROUND);
        expect(Math.abs(mid.x)).toBeLessThan(ROUND);
        expect(Math.abs(mid.y - half.y)).toBeLessThan(ROUND);
        expect(Math.abs(b.w - (width! * pw.G) / 2)).toBeLessThan(ROUND);
        ends.push(Math.sign(half.y));
      }
      expect(ends.sort()).toEqual([-1, 1]);
    });
  }
});
