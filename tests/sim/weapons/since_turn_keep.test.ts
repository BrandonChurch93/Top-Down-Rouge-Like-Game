// THE KEEP OF THE WORD `sinceTurn` (src/sim/contract/types.ts, WeaponShape.sinceTurn: "Written on every tick
// the shape is listed, by the weapon that lays it"; the lead's yes of Dec 7, 2026, to the row "the keep of the
// word").
//
// WHY: a shot in flight that a weapon lays as a CIRCLE AT ITS PLACE (and not as the piece it flew on this
// tick, as an arrow's or a hatchet's capsule is) tells the scene nothing of the ground behind it; the trace
// the scene draws behind it is the word's to bound. The Rune Stones and the Rime Glaive write it (round T57);
// a flown circle that forgets it draws its trace as before the word.
//
// THE RULE HELD HERE, on every weapon at its first rank and its evolved row and every fusion that has a file:
//   (1) every shape that says `flight` and is a circle says the word on every tick it is listed: a length,
//       nought or more;
//   (2) no shape strays in the word as the contract's guard reads it (sinceTurnStrays of shapes.ts);
//   (3) the weapons that lay a flown circle are the ones named in FLOWN_CIRCLES: each is seen, and no other.
// RED FIRST on the tree whose falcons' dive said none (storm_falcons.ts: the Falcons, the Eagles, The Wild Hunt).
// Every number is read from the data or from the state.
import { describe, expect, it, vi } from 'vitest';
import { fusions, settingNumber, weapons as weaponRows } from '../../../src/data/index';
import { sinceTurnStrays } from '../../../src/sim/contract/index';
import type { WeaponShape } from '../../../src/sim/contract/index';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { checkRows, forward, fusionRow, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The word (types.ts, WeaponShape). */
const WORD = 'sinceTurn';

/** The weapons whose shot in flight is a circle at its place, by the id their shapes are said under. Names, no number of the game. */
const FLOWN_CIRCLES = ['rime_glaive', 'rune_stones', 'storm_falcons', 'the_wild_hunt'];

interface Carried { id: string; row: CheckRow }
/** Every weapon at its first rank and its evolved row, and every fusion that has a file (shape_show.test.ts, CARRIED). */
const CARRIED: Carried[] = [
  ...Object.keys(weaponRows).flatMap((id) => [checkRows(id)[0]!, checkRows(id).at(-1)!].map((row) => ({ id, row }))),
  ...Object.keys(fusions).filter((id) => WEAPONS[id] !== undefined).map((id) => ({ id, row: fusionRow(id) })),
];

/** A span every weapon starts an attack in (contract3.test.ts, `span`): a count of ticks, the loop's bound. */
const span = (fx: WeaponFixture): number => fx.ctx.ticks(settingNumber('w_snares_armed_s'));
const reach = settingNumber('aim_reach_nearest_L');
const body = settingNumber('rider_body_radius_L');
const half = (n: number): number => n / [n, n].length;

/** Still bodies for every weapon to act on: one at the knight, one half the reach ahead, one to his side. */
function field(fx: WeaponFixture): void {
  const way = forward(fx);
  still(fx, body * way.x, body * way.y);
  still(fx, half(reach) * way.x, half(reach) * way.y);
  still(fx, -(body + body) * way.y, (body + body) * way.x);
}

const flownCircles = (fx: WeaponFixture): WeaponShape[] => fx.state.shapes.filter((s) => s.flight === true && s.shape.kind === 'circle');

describe('the keep of the word: a shot in flight laid as a circle at its place says how far it has flown since its turn', () => {
  const seen = new Set<string>();
  for (const c of CARRIED) {
    it(`${c.id}, ${c.row.label}: every flown circle says the word on every tick it is listed, and the guard names no fault`, () => {
      const fx = weaponFixture(c.id, c.row.rank, c.row.form);
      field(fx);
      const faults: string[] = [];
      for (let i = span(fx); i > 0; i--) {
        run(fx, 1);
        faults.push(...sinceTurnStrays(fx.state.shapes));
        for (const s of flownCircles(fx)) {
          seen.add(s.weapon);
          const at = `${c.id} ${c.row.label}, shape ${s.id} at tick ${fx.state.clock.tick - 1}`;
          expect(WORD in s, `${at}: a flown circle says the word`).toBe(true);
          const said = (s as unknown as Record<string, unknown>)[WORD];
          expect(typeof said === 'number' && Number.isFinite(said) && said >= 0, `${at}: a length, nought or more, said ${String(said)}`).toBe(true);
        }
      }
      expect(faults).toEqual([]);
    });
  }

  it('the weapons that lay a flown circle are the ones named, each seen and no other', () => {
    expect([...seen].sort()).toEqual([...FLOWN_CIRCLES].sort());
  });
});
