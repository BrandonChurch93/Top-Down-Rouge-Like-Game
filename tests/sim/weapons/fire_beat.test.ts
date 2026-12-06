// OWED O26 (work/OWED.md; the gate's line M10): the event `weaponFired` and the second hand's six weapon
// files (src/sim/contract/events.ts, W3: "'fire' is the tick an attack starts, sent from the weapons' frame
// for every weapon, with or without a foe"). Each of the six says a beat under its own slot; the four whose
// attack starts on their cooldown's clock (frame.ts, `cycle`) say one `fire` for each attack the slot counts,
// where the knight stands, as the first weapons agent's files are asked in contract3.test.ts ("the beat
// `fire` is the start of an attack"). The Storm Falcons' and The Wild Hunt's own starts (a dive, a volley)
// are counted there, under "the weapons the helper built". Every expected number is read from the slot.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { SimEvent } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, forward, fusionRow, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

type Fired = Extract<SimEvent, { type: 'weaponFired' }>;

/** Step 7 alone for `ticks` ticks, as helper.ts's `run`, with every weaponFired kept. */
function watch(fx: WeaponFixture, ticks: number): Fired[] {
  const fired: Fired[] = [];
  for (let i = 0; i < ticks; i++) {
    fx.ctx.takeEvents();
    weapons.fire(fx.state, fx.ctx);
    for (const e of fx.ctx.takeEvents()) if (e.type === 'weaponFired') fired.push(e);
    fx.state.clock.tick += 1;
  }
  return fired;
}

/** A span every weapon here starts an attack in (asserted below: the slot's count is past nothing). */
const span = (fx: WeaponFixture) => fx.ctx.ticks(settingNumber('w_snares_armed_s'));

interface Carried { id: string; row: CheckRow }
const ranks = (id: string): Carried[] => [checkRows(id)[0]!, checkRows(id).at(-1)!].map((row) => ({ id, row }));
const fusion = (id: string): Carried => ({ id, row: fusionRow(id) });
const name = (c: Carried) => `${c.id}, ${c.row.label}`;

/** The weapon alone, with one still foe ahead inside the aim's reach, for a whole span. */
function carried(c: Carried): { fx: WeaponFixture; fired: Fired[] } {
  const fx = weaponFixture(c.id, c.row.rank, c.row.form);
  still(fx, (settingNumber('aim_reach_nearest_L') / 2) * forward(fx).x, 0);
  return { fx, fired: watch(fx, span(fx)) };
}

describe('weaponFired: each of the second hand\'s weapon files says its beats under its own slot', () => {
  const ALL = [
    ...ranks('saints_ray'), ...ranks('rime_glaive'), ...ranks('rune_stones'), ...ranks('storm_falcons'),
    fusion('the_wild_hunt'), fusion('stormward_snares'),
  ];
  for (const c of ALL) {
    it(`${name(c)}: it says \`fire\`, and every beat names the slot's item, index and form`, () => {
      const { fx, fired } = carried(c);
      expect(fired.some((b) => b.beat === 'fire')).toBe(true);
      for (const b of fired) {
        expect(b.weapon).toBe(c.id);
        expect(b.slot).toBe(fx.state.build.weapons.indexOf(fx.slot));
        expect(b.form).toBe(fx.slot.form);
      }
    });
  }
});

describe('weaponFired: the beat `fire` is the start of an attack', () => {
  const STARTS = [...ranks('saints_ray'), ...ranks('rime_glaive'), ...ranks('rune_stones'), fusion('stormward_snares')];
  for (const c of STARTS) {
    it(`${name(c)}: one \`fire\` for each attack the slot counts, where the knight stands`, () => {
      const { fx, fired } = carried(c);
      const fires = fired.filter((b) => b.beat === 'fire');
      expect(fx.slot.own['attackNo']).toBeGreaterThan(0);
      expect(fires.length).toBe(fx.slot.own['attackNo']);
      for (const b of fires) expect(b.pos).toEqual(fx.state.rider.pos);
    });
  }
});
