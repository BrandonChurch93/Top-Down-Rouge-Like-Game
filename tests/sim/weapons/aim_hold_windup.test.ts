// game-plan/BALANCE-weapons.md l.75 (`aim_hold_when_empty`) ON THE TICK THE WIND-UP ENDS, in
// src/sim/weapons/thunder_bell.ts (l.38, `land`) and src/sim/weapons/the_wild_hunt.ts (l.189, the volley): the
// keeper's O2481; the lead's wb34 of Dec 9, 2026, 8:00 PM MT ("yours to cure by the same ruling, a failing test
// first"). The reading is PICK G5, as built in rime_glaive.ts l.83 and as the lead ruled for longbow.ts on
// Dec 9, 2026, 8:56 AM MT (BALANCE-weapons.md l.312): where nothing is in reach on the tick the wind-up ends,
// nothing leaves and no cooldown is spent; the next attack starts on the first tick a body is in reach.
//
// THE RULE HELD HERE, a clause a test, on every row of each file:
//   (1) the premise: a body that stands in reach: the things of an attack leave one wind-up after each start, the
//       starts a period apart;
//   (2) a body in reach when the attack starts, moved by hand a hair past every reach before the tick the
//       wind-up ends and back to where it stood on a later tick inside that period (the next tick; a share of
//       the period): nothing leaves on the tick the wind-up ends; the next attack's things leave one wind-up
//       after the tick the body is back, and the attack after it one period later;
//   (3) the same body back only after the period is over: the things leave one wind-up after the tick it is back.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW); no test here reads the view.
// Every loop is a count of ticks. No number of the game is typed: every time and length is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { checkRows, forward, fusionRow, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** A setting's name, as the data's reader takes it. */
type Name = Parameters<typeof settingNumber>[0];
/** A share under the whole of a length or a time, and a hair of one. The test's own. */
const NEAR = 3 / 4;
const HAIR = 1 / 1024;

interface Piece {
  /** The weapon's id and its file. */
  id: string; file: string;
  rows: CheckRow[];
  /** The settings of its period, its wind-up and its whole attack, by name. */
  cooldown: string; windup: Name; anim: Name;
  /** The beat of an attack's start (null: the clock names none) and the beat its things leave on. */
  start: string | null; leave: string;
  /** The reaches its aim reads, by name. */
  reaches: Name[];
}

const PIECES: Piece[] = [
  {
    id: 'thunder_bell', file: 'thunder_bell.ts', rows: checkRows('thunder_bell'),
    cooldown: 'w_bell_cooldown_s', windup: 'w_bell_windup_s', anim: 'w_bell_anim_s',
    start: 'fire', leave: 'land', reaches: ['aim_reach_nearest_L'],
  },
  {
    id: 'the_wild_hunt', file: 'the_wild_hunt.ts', rows: [fusionRow('the_wild_hunt')],
    cooldown: 'f_wildhunt_arrow_cooldown_s', windup: 'w_longbow_windup_s', anim: 'w_longbow_anim_s',
    start: null, leave: 'volley', reaches: ['aim_reach_nearest_L', 'aim_reach_strongest_L'],
  },
];

interface Bed {
  fx: WeaponFixture;
  target: Enemy;
  /** Where the body stands in reach, and a place a hair past every reach. */
  stood: Vec; out: Vec;
  /** The period and the wind-up, in ticks. */
  gap: number; wind: number;
}

function bed(p: Piece, r: CheckRow): Bed {
  const fx = weaponFixture(p.id, r.rank, r.form);
  // The period and the wind-up as the files read them (frame.ts, periodS and animScale; BALANCE-build.md l.35,
  // BALANCE-weapons.md l.79).
  const period = Math.max(settingNumber('cooldown_min_s'), rowSetting(p.cooldown, r) / fx.state.build.derived.attackRateMult);
  const whole = settingNumber(p.anim);
  const scale = period < whole ? period / whole : 1;
  const way = forward(fx);
  const reaches = p.reaches.map((name) => settingNumber(name));
  const inside = Math.min(...reaches) * NEAR;
  const outside = Math.max(...reaches) * (1 + HAIR);
  const target = still(fx, way.x * inside, way.y * inside);
  const at = fx.state.rider.pos;
  return {
    fx, target, stood: { ...target.pos }, out: { x: at.x + way.x * outside, y: at.y + way.y * outside },
    gap: fx.ctx.ticks(period), wind: fx.ctx.ticks(settingNumber(p.windup) * scale),
  };
}

/** The ticks of a beat of the weapon over `ticks` ticks; `each` runs before a tick's fire, with the tick. */
function ride(p: Piece, b: Bed, ticks: number, each?: (n: number) => void): Record<string, number[]> {
  const said: Record<string, number[]> = {};
  b.fx.ctx.takeEvents();
  for (let i = 0; i < ticks; i++) {
    const n = b.fx.state.clock.tick;
    each?.(n);
    run(b.fx, 1);
    for (const e of b.fx.ctx.takeEvents()) if (e.type === 'weaponFired' && e.weapon === p.id) (said[e.beat] ??= []).push(n);
  }
  return said;
}

/** The body moved by the test's hand before a tick is run. */
function move(b: Bed, to: Vec): void {
  b.target.prev = { ...b.target.pos };
  b.target.pos = { ...to };
}

for (const p of PIECES) {
  for (const r of p.rows) {
    describe(`${p.file}, ${r.label}: BALANCE-weapons.md l.75 \`aim_hold_when_empty\` on the tick the wind-up ends`, () => {
      it(`(1) the premise: a body stands in reach: the beat \`${p.leave}\` is said one wind-up after each start, the starts a period apart`, () => {
        const b = bed(p, r);
        // The premise of the bed: the wind-up is over before the period is, and the body can be back inside it.
        expect(b.wind).toBeGreaterThan(0);
        expect(b.wind + 1).toBeLessThan(b.gap);
        const said = ride(p, b, b.gap + b.wind + 1);
        expect(said[p.leave] ?? []).toEqual([b.wind, b.gap + b.wind]);
        if (p.start !== null) expect(said[p.start] ?? []).toEqual([0, b.gap]);
      });

      it(`(2) a body in reach at the start, a hair past every reach before the tick the wind-up ends, back on the next tick or a share of the period later: no \`${p.leave}\` on the tick the wind-up ends; one a wind-up after the tick it is back and one a period after that`, () => {
        const laid = bed(p, r);
        for (const back of [laid.wind + 1, laid.wind + Math.floor((laid.gap - laid.wind) * NEAR)]) {
          const b = bed(p, r);
          // The premise: it is back after the wind-up's end and before the period of the first start is over.
          expect(back).toBeGreaterThan(b.wind);
          expect(back).toBeLessThan(b.gap);
          const said = ride(p, b, back + b.gap + b.wind + 1, (n) => {
            if (n === b.wind) move(b, b.out);
            if (n === back) move(b, b.stood);
          });
          expect(said[p.leave] ?? [], `back on tick ${back}`).toEqual([back + b.wind, back + b.gap + b.wind]);
          if (p.start !== null) expect(said[p.start] ?? [], `back on tick ${back}`).toEqual([0, back, back + b.gap]);
        }
      });

      it(`(3) the same body back only after the period is over: \`${p.leave}\` is said one wind-up after the tick it is back, and on no tick before`, () => {
        const b = bed(p, r);
        const back = b.gap + Math.floor(b.gap * NEAR);
        const said = ride(p, b, back + b.wind + 1, (n) => {
          if (n === b.wind) move(b, b.out);
          if (n === back) move(b, b.stood);
        });
        expect(said[p.leave] ?? []).toEqual([back + b.wind]);
        if (p.start !== null) expect(said[p.start] ?? []).toEqual([0, back]);
      });
    });
  }
}
