// LOT SG (under O3162; the lead's fr9xx of Dec 15, 2026, 3:27 PM MT), the sweep of src/sim/weapons/frost_horn.ts
// by hand: the change no test caught that an outcome of the game moves with, held here by that outcome. No
// number of the game is typed: every length, time and angle is read from the data; the factors named below
// are this test's own and name no value of the game.
//
// Held here (frost_horn.ts by its line on the head this file is committed over):
//   l.44  `strikeProps(f, (b) => inSector(b, at.x, at.y, length, facing - half, facing + half))`: the cone a
//         prop is tested against lies from the knight's own place (src/sim/contract/modules.ts l.471 to l.473,
//         `hitProp`: "a weapon's hit reached a breakable prop ... the weapon tests its own shape against the
//         prop's pos and radius"; frost_horn.ts l.2, "a cone on the facing"). With the two of his place
//         swapped every test of the lists stayed green; here the knight stands where they differ.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { stubField } from '../../../src/sim/contract/index';
import type { FieldModule } from '../../../src/sim/contract/index';
import { checkRows, forward, rowSetting, run, weaponFixture } from './helper';

const ID = 'frost_horn';
const rows = checkRows(ID);

/** Where a prop lies on the way forward, a share of the cone's length. The test's own. */
const HALF = 1 / 2;
/** How far along x the knight is moved from the bed's place, in lengths of the cone. The test's own. */
const AWAY = 2;
/** The ticks a ride is watched past the attack's reckoned end. The test's own. */
const SPARE = 2;

for (const r of rows) {
  describe(`frost_horn.ts l.44, ${r.label}: the cone a prop is tested against lies from the knight's own place`, () => {
    it('with the knight where his x and his y differ, a prop on his way forward at half the length is given to the field on every tick of the hit span and on no other; a prop that lies the same way from the place with his x and y swapped is never given', () => {
      const given: { id: number; tick: number }[] = [];
      const field: FieldModule = {
        ...stubField,
        hitProp(state, _ctx, id) {
          given.push({ id, tick: state.clock.tick });
          return true;
        },
      };
      const fx = weaponFixture(ID, r.rank, r.form, { modules: { field } });
      // What the plan gives the row (as tests/sim/weapons/frost_horn_clauses.test.ts reads it, `laid`): the
      // period, the scale of the timings, the cone's length under the build and the local cap.
      const d = fx.state.build.derived;
      const period = Math.max(settingNumber('cooldown_min_s'), rowSetting('w_horn_cooldown_s', r) / d.attackRateMult);
      const anim = settingNumber('w_horn_anim_s');
      const scale = period < anim ? period / anim : 1;
      const length = rowSetting('w_horn_length_L', r);
      const window = fx.state.view.base;
      const hold = Math.max(length, settingNumber('area_local_short_side_share') * Math.min(window.w, window.h));
      const last = Math.min(length * d.areaMult, hold);
      const windS = settingNumber('w_horn_windup_s') * scale;
      const wind = fx.ctx.ticks(windS);
      const span = fx.ctx.ticks(windS + settingNumber('w_horn_hit_s') * scale) - wind;
      expect(span).toBeGreaterThan(0);

      // The knight, moved along x alone: his x and his y differ by so much that the prop laid from the swapped
      // place lies out of the true cone's reach.
      const at = fx.state.rider.pos;
      at.x += last * AWAY;
      expect(Math.abs(at.x - at.y)).toBeGreaterThan(last * (1 + HALF));
      const way = forward(fx);
      const face = Math.atan2(way.y, way.x);
      const prop = (x: number, y: number): number => {
        const id = fx.state.nextId.prop++;
        fx.state.field.props.push({ id, pos: { x: x + Math.cos(face) * last * HALF, y: y + Math.sin(face) * last * HALF }, kind: 'standard', hp: 1, radius: 0 });
        return id;
      };
      const on = prop(at.x, at.y);
      const swapped = prop(at.y, at.x);

      const start = fx.state.clock.tick;
      run(fx, wind + span + SPARE);
      expect(given.filter((g) => g.id === on).map((g) => g.tick)).toEqual(Array.from({ length: span }, (_, into) => start + wind + into));
      expect(given.filter((g) => g.id === swapped).length).toBe(0);
    });
  });
}
