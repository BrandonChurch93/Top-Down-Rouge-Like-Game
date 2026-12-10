// CLAUSES OF THE SPIKED FLAIL THAT NO TEST OF THE FOLDER HELD. Tests alone: no line of the rules is changed.
// Found by changing spiked_flail.ts a line at a time and running the tests that name the Flail: each clause
// below stayed green on a wrong line. The plan, game-plan/BALANCE-weapons.md:
//   l.126 (the timing table, the Flail's row): "Continuous: the ball starts on the facing when the weapon is
//     taken and turns clockwise one full circle per `w_flail_period_s`; it never stops." Follows the knight: "Yes".
//   l.242: "Morning Star of Ruin has two balls opposite each other".
//   l.253: "`w_flail_ball_radius_L` = 0.35 (L): ball hit radius; Area scales it."
//   l.266: "Attack speed shortens the circle; Area scales chain and ball; Projectile count does nothing (two
//     balls stay two) ... Big targets: a boss in reach takes one hit per ball pass, the one-target rate".
//   l.84: "`weapon_rehit_gate_s` = 0.50 (s): a weapon shape that stays live (Flail ball, glaive, stone) cannot
//     hit the same foe twice inside this time".
// game-plan/BALANCE-build.md l.35 ("period = max(cooldown_min_s, row_period / (1 + p_attack_speed +
//   Hourglass))"), l.36 ("scaled_length = base_length x min(area_mult_cap, 1 + p_area + Grimoire) ... For any
//   rider-centred radial attack, cap the outer radius to max(authored_radius, area_local_short_side_share x
//   viewport_short_L)").
// game-plan/SOUND.md l.281 (W007, "Spiked Flail: the ball passes"), l.283 (W009, "two balls opposite each
//   other, so a ball passes the front twice a circle"): the beat `pass`.
//
// AS BUILT, held as built and named where it is held (each a reading of spiked_flail.ts, none of the plan's
// own words): the shown ball is the ball's place at the END of the tick's turn (so on the tick the weapon is
// taken it is one tick's turn past the facing); the ball hits along its whole path of the tick, from the place
// it stood at the tick's start; the hit's origin is that start (the PICK of spiked_flail.ts l.49, under the
// manager's ruling of Dec 2, 2026, Part 1 point 1).
//
// THE RE-HIT GATE IS A BALL'S OWN (the lead's ruling of Dec 9, 2026, 3:57 AM MT, on the finding mailed 3:49 AM:
// "The gate is a balls own; one gate a foe for both balls is a fault of the code against l.84 and l.266. THE
// CURE IS ORDERED: the gate keyed by ball and foe."). As it was built, the gate was one a foe for every ball:
// under Attack speed the Evolved row's two balls pass a foe oftener than the gate's time, so every second pass
// was shut out. The clauses of the cure stand at the foot of each row's tests; they were written first and were
// red on the code as it stood, on the Evolved row (work/reports/weapons_builder.md).
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW; most_build.ts, builtMost). The
// two tests of the radial hold lay the window at 1.00x by hand (state.view.base, as pyre_nova.test.ts and
// iron_bulwark.test.ts do) and say so; no other test reads the view. Every loop is a count of ticks.
// No number of the game is typed: every time, length and count is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { CLOCKWISE, stepSeconds, stubField } from '../../../src/sim/contract/index';
import type { Enemy, FieldModule, Vec } from '../../../src/sim/contract/index';
import { checkRows, forward, liftMarks, ridden, rideStraight, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';
import { builtMost } from './most_build';
import type { Most } from './most_build';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'spiked_flail';
const rows = checkRows(ID);

const TURN = 2 * Math.PI;
/** The test's own nudge either side of a limit, a share of the limit. No number of the game. */
const HAIR = 1 / 16;
/** The circles a ride is watched for. The test's own count. */
const WATCH = 4;
/** The ticks ridden before a ride changes. The test's own count. */
const LEG = 3;
/** Where a body stands round the circle from the facing, with the clock, as a share of a turn: clear of the ball's first place and of a circle's end. The test's own. */
const ASIDE = 1 / 4;

/** The builds the gate's clauses are run under. The test's own. */
const BUILDS: Most[][] = [[], ['speed'], ['speed', 'area']];
const told = (most: Most[]): string => (most.length ? `the most of ${most.join(' and ')} a build holds` : 'no gain of the build');
/** A Flail of one ball: the count the as-built hold of the gate's name is written for. The test's own. */
const ONE_BALL = 1;

/** The ways the knight has last ridden when the weapon is taken, each a share of a full turn from the way a run starts. The test's own. */
const FACINGS: { name: string; turn: number }[] = [
  { name: 'the way a run starts', turn: 0 },
  { name: 'three eighths of a turn from it', turn: 3 / 8 },
];

interface Bed {
  fx: WeaponFixture;
  /** The facing when the weapon was taken, as an angle of the state's own axes. */
  facing: number;
  /** One circle in seconds, as the plan scales it (BALANCE-build.md l.35). */
  period: number;
  /** One tick's turn, signed as the clock turns on the screen. */
  step: number;
  /** The ball's centre from the knight, as the plan scales and holds it (BALANCE-build.md l.36). */
  chain: number;
  /** The ball's hit radius under the build's Area. */
  ball: number;
  /** The row's count of balls. */
  count: number;
}

const angleOf = (v: Vec): number => Math.atan2(v.y, v.x);
const rowChain = (r: CheckRow): number => rowSetting('w_flail_chain_L', r);

/** What the plan gives the bed's build of a row: read from the data and the build the game made, never from the weapon. */
function laid(fx: WeaponFixture, r: CheckRow, turn = 0): Bed {
  if (turn !== 0) {
    const a = angleOf(forward(fx)) + turn * TURN;
    ridden(fx, Math.cos(a), Math.sin(a));
  }
  const d = fx.state.build.derived;
  const period = Math.max(settingNumber('cooldown_min_s'), rowSetting('w_flail_period_s', r) / d.attackRateMult);
  const window = fx.state.view.base;
  const hold = Math.max(rowChain(r), settingNumber('area_local_short_side_share') * Math.min(window.w, window.h));
  return {
    fx, facing: angleOf(forward(fx)), period, step: (CLOCKWISE * TURN * stepSeconds()) / period,
    chain: Math.min(rowChain(r) * d.areaMult, hold),
    ball: settingNumber('w_flail_ball_radius_L') * d.areaMult,
    count: rowSetting('w_flail_balls', r),
  };
}

const bed = (r: CheckRow, most: Most[] = [], turn = 0): Bed => laid(builtMost(ID, r, ...most), r, turn);

interface Ball { id: number; x: number; y: number; r: number }

/** The balls the weapon shows on the tick just run, in the order it said them. */
function shown(b: Bed): Ball[] {
  const out: Ball[] = [];
  for (const s of b.fx.state.shapes) if (s.weapon === ID && s.shape.kind === 'circle') out.push({ id: s.id, x: s.shape.x, y: s.shape.y, r: s.shape.r });
  return out;
}

/** A place round the knight: `far` from him at `angle`. */
const round = (b: Bed, angle: number, far: number): Vec => {
  const at = b.fx.state.rider.pos;
  return { x: at.x + Math.cos(angle) * far, y: at.y + Math.sin(angle) * far };
};

/** Where the plan puts ball `i` after `n` ticks of turning from the facing it was taken on. */
const due = (b: Bed, n: number, i = 0): Vec => round(b, b.facing + n * b.step + (i * TURN) / b.count, b.chain);

const apart = (p: Vec, q: Vec): number => Math.hypot(p.x - q.x, p.y - q.y);
/** How near two places are held to be one: a hair of the way the ball goes in one tick. */
const near = (b: Bed): number => HAIR * b.chain * Math.abs(b.step);
/** The ticks of `circles` circles, the last one whole. */
const ticksOf = (b: Bed, circles: number): number => Math.ceil((circles * b.period) / stepSeconds());

/** A still body `far` from the knight, `turn` of a turn round the clock from the facing. */
function body(b: Bed, turn: number, far: number, form: Enemy['form'] = 'regular'): Enemy {
  const at = round(b, b.facing + CLOCKWISE * turn * TURN, far);
  const p = b.fx.state.rider.pos;
  return still(b.fx, at.x - p.x, at.y - p.y, form);
}

/** An angle brought to within half a turn of none. */
function wrapped(a: number): number {
  let x = a % TURN;
  if (x > TURN / 2) x -= TURN;
  if (x <= -TURN / 2) x += TURN;
  return x;
}

describe('the premise of these tests: the data and the test\'s own counts agree', () => {
  for (const r of rows) {
    it(`${r.label}: a tick's turn is a small share of a circle, and a body a quarter turn aside is clear of the ball's first place`, () => {
      const b = bed(r);
      expect(Math.abs(b.step)).toBeGreaterThan(0);
      expect(Math.abs(b.step) * LEG).toBeLessThan(TURN * ASIDE / 2);
      expect(apart(round(b, b.facing + CLOCKWISE * ASIDE * TURN, b.chain), due(b, 0))).toBeGreaterThan(b.ball);
      // The balls stand evenly round the circle, each further from the next than a body stands aside: so a body aside meets no ball at a circle's end.
      expect(1 / b.count).toBeGreaterThan(ASIDE);
    });
  }
  it('the data reaches the case the gate\'s clauses are written for: on some row, under the most Attack speed, a ball passes a foe sooner after the last ball than the gate\'s time; and no ball\'s own circle is shorter than the gate', () => {
    const passes = rows.map((r) => bed(r, ['speed'])).map((b) => b.period / b.count);
    expect(Math.min(...passes)).toBeLessThan(settingNumber('weapon_rehit_gate_s'));
    for (const r of rows) expect(bed(r, ['speed']).period, r.label).toBeGreaterThan(settingNumber('weapon_rehit_gate_s'));
  });
  it('the most Attack speed and the most Area a build holds are more than none', () => {
    expect(builtMost(ID, rows[0]!, 'speed').state.build.derived.attackRateMult).toBeGreaterThan(builtMost(ID, rows[0]!).state.build.derived.attackRateMult);
    expect(builtMost(ID, rows[0]!, 'area').state.build.derived.areaMult).toBeGreaterThan(builtMost(ID, rows[0]!).state.build.derived.areaMult);
  });
});

for (const r of rows) {
  describe(`the Spiked Flail's ball on its circle, ${r.label} (BALANCE-weapons.md l.126)`, () => {
    for (const f of FACINGS) {
      it(`taken facing ${f.name}: the ball starts on the facing, so the tick the weapon is taken ends with it shown a chain from the knight, one tick's turn round the clock from the facing (as built: shown where the tick's turn ends)`, () => {
        const b = bed(r, [], f.turn);
        run(b.fx, 1);
        const balls = shown(b);
        expect(balls.length).toBeGreaterThan(0);
        expect(apart(balls[0]!, due(b, 1))).toBeLessThan(near(b));
        // The clock's way, said apart from the place: the ball stands on the clock's side of the facing.
        expect(Math.sign(wrapped(angleOf({ x: balls[0]!.x - b.fx.state.rider.pos.x, y: balls[0]!.y - b.fx.state.rider.pos.y }) - b.facing))).toBe(CLOCKWISE);
      });
    }

    it('it turns clockwise one full circle a period: on every tick of the watched circles the ball is that tick\'s share of a circle further round the clock', () => {
      const b = bed(r);
      const ticks = ticksOf(b, WATCH);
      for (let n = 1; n <= ticks; n++) {
        run(b.fx, 1);
        expect(apart(shown(b)[0]!, due(b, n)), `tick ${n}`).toBeLessThan(near(b));
      }
    });

    it('it never stops: a foe in its path takes its hits and the ball goes on as if none stood there', () => {
      const b = bed(r);
      body(b, ASIDE, b.chain);
      const ticks = ticksOf(b, WATCH);
      for (let n = 1; n <= ticks; n++) {
        run(b.fx, 1, liftMarks);
        expect(apart(shown(b)[0]!, due(b, n)), `tick ${n}`).toBeLessThan(near(b));
      }
      expect(b.fx.hits.length).toBeGreaterThan(0);
    });

    it('it follows the knight: as he rides, the ball is a chain from where he is on that tick', () => {
      const b = bed(r);
      const ticks = ticksOf(b, 1);
      const from = { ...b.fx.state.rider.pos };
      for (let n = 1; n <= ticks; n++) {
        run(b.fx, 1, () => rideStraight(b.fx));
        expect(apart(shown(b)[0]!, due(b, n)), `tick ${n}`).toBeLessThan(near(b));
      }
      // The bed's premise: he rode further than the ball's own size, so a ball left behind would be seen.
      expect(apart(b.fx.state.rider.pos, from)).toBeGreaterThan(b.chain + b.ball);
    });

    it('it starts on the facing when the weapon is TAKEN: when the knight turns after, the ball keeps the turn it had and does not leap to the new facing', () => {
      const b = bed(r);
      const ticks = ticksOf(b, 1);
      const turned = b.facing - CLOCKWISE * ASIDE * TURN;
      for (let n = 1; n <= ticks; n++) {
        if (n === LEG + 1) ridden(b.fx, Math.cos(turned), Math.sin(turned));
        run(b.fx, 1);
        expect(apart(shown(b)[0]!, due(b, n)), `tick ${n}`).toBeLessThan(near(b));
      }
      expect(Math.abs(wrapped(angleOf(forward(b.fx)) - b.facing))).toBeGreaterThan(TURN * ASIDE / 2);
    });

    it(`the row's count of balls (${rowSetting('w_flail_balls', r)}) is shown on every tick, each under one id of its own for the whole ride, evenly round the circle (two: opposite each other through the knight, l.242)`, () => {
      const b = bed(r);
      const ticks = ticksOf(b, 1);
      let first: number[] = [];
      for (let n = 1; n <= ticks; n++) {
        run(b.fx, 1);
        const balls = shown(b);
        expect(balls.length, `tick ${n}`).toBe(b.count);
        if (n === 1) first = balls.map((x) => x.id);
        expect(balls.map((x) => x.id), `tick ${n}`).toEqual(first);
        for (let i = 0; i < b.count; i++) expect(apart(balls[i]!, due(b, n, i)), `tick ${n}, ball ${i}`).toBeLessThan(near(b));
      }
      expect(new Set(first).size).toBe(b.count);
    });

    it('a foe the ball touches where it starts is hit on the tick the weapon is taken, though the ball\'s place a tick on is clear of it (as built: the ball hits along its path of the tick)', () => {
      const b = bed(r);
      const since = b.fx.state.clock.tick;
      // Against the clock from the ball's first place, a hair inside the ball's radius of it.
      const back = 2 * Math.asin((b.ball * (1 - HAIR)) / (2 * b.chain));
      const foe = still(b.fx, Math.cos(b.facing - CLOCKWISE * back) * b.chain, Math.sin(b.facing - CLOCKWISE * back) * b.chain);
      expect(apart(foe.pos, due(b, 0))).toBeLessThan(b.ball);
      expect(apart(foe.pos, due(b, 1))).toBeGreaterThan(b.ball);
      run(b.fx, 1);
      expect(b.fx.hits.map((h) => [h.enemyId, h.tick])).toEqual([[foe.id, since]]);
    });

    it('a hit comes from the place the ball stood when the tick began: where it was shown the tick before (as built, the PICK of spiked_flail.ts l.49)', () => {
      const b = bed(r);
      body(b, ASIDE, b.chain);
      const ticks = ticksOf(b, 1);
      let before: Ball[] = [];
      let seen = 0;
      for (let n = 1; n <= ticks; n++) {
        const had = b.fx.hits.length;
        run(b.fx, 1, liftMarks);
        for (const h of b.fx.hits.slice(had)) {
          expect(h.from).toBeDefined();
          expect(Math.min(...before.map((x) => apart(x, h.from!))), `tick ${n}`).toBeLessThan(near(b));
          seen += 1;
        }
        before = shown(b);
      }
      expect(seen).toBe(b.count);
    });
  });

  describe(`the Spiked Flail under Attack speed, ${r.label} (BALANCE-weapons.md l.266; BALANCE-build.md l.35)`, () => {
    it('Attack speed shortens the circle: with the most a build holds the ball turns a circle in the row\'s period over the build\'s rate, on every tick', () => {
      const b = bed(r, ['speed']);
      expect(b.period).toBeLessThan(bed(r).period);
      expect(b.period).toBeGreaterThan(settingNumber('cooldown_min_s'));
      const ticks = ticksOf(b, WATCH);
      for (let n = 1; n <= ticks; n++) {
        run(b.fx, 1);
        expect(apart(shown(b)[0]!, due(b, n)), `tick ${n}`).toBeLessThan(near(b));
      }
    });

    it('with the most Attack speed a foe on the chain takes one hit a ball a shortened circle', () => {
      const b = bed(r, ['speed']);
      body(b, ASIDE, b.chain);
      run(b.fx, ticksOf(b, WATCH), liftMarks);
      expect(b.fx.hits.length).toBe(WATCH * b.count);
    });
  });

  describe(`the Spiked Flail's re-hit gate is a ball's own, ${r.label} (BALANCE-weapons.md l.84, l.266; the lead's ruling of Dec 9, 2026, 3:57 AM MT)`, () => {
    for (const most of BUILDS) {
      it(`with ${told(most)}, the hits of a foe on the chain come a ball's pass apart: one ball's hit shuts no other ball out`, () => {
        const b = bed(r, most);
        body(b, ASIDE, b.chain);
        run(b.fx, ticksOf(b, WATCH), liftMarks);
        // A ball's pass, in ticks: the circle over the row's count of balls.
        const pass = b.period / b.count / stepSeconds();
        expect(b.fx.hits.length).toBe(WATCH * b.count);
        for (let i = 1; i < b.fx.hits.length; i++) {
          const gap = b.fx.hits[i]!.tick - b.fx.hits[i - 1]!.tick;
          expect(gap, `hit ${i}`).toBeGreaterThanOrEqual(Math.floor(pass));
          expect(gap, `hit ${i}`).toBeLessThanOrEqual(Math.ceil(pass));
        }
      });
    }

    for (const size of ['enemy_boss_hurt_radius_L', 'enemy_lord_hurt_radius_L'] as const) {
      it(`under the most Attack speed a big target in reach takes one hit a ball a pass (l.266): a body of \`${size}\`, stood where the ball touches it longest, is hit ${WATCH} times a ball in ${WATCH} circles`, () => {
        const b = bed(r, ['speed']);
        const reach = b.ball + settingNumber(size);
        expect(b.chain).toBeGreaterThan(reach);
        const foe = body(b, ASIDE, Math.sqrt(b.chain * b.chain - reach * reach), 'boss');
        foe.hurtRadius = settingNumber(size);
        // The premise: the ball's first place is clear of it.
        expect(apart(foe.pos, due(b, 0))).toBeGreaterThan(reach);
        run(b.fx, ticksOf(b, WATCH), liftMarks);
        expect(b.fx.hits.length).toBe(WATCH * b.count);
      });
    }

    for (let i = 0; i < rowSetting('w_flail_balls', r); i++) {
      it(`the gate is still a gate: a foe that ball ${i} rests on is hit by it once a gate's time, not on every tick`, () => {
        const b = bed(r);
        const foe = body(b, ASIDE, b.chain);
        const gate = b.fx.ctx.ticks(settingNumber('weapon_rehit_gate_s'));
        // The foe rides round with the ball: laid on the ball's place of every tick before the tick is run.
        const ticks = WATCH * gate;
        for (let n = 0; n < ticks; n++) {
          const at = due(b, n, i);
          foe.pos = { x: at.x, y: at.y };
          foe.prev = { x: at.x, y: at.y };
          run(b.fx, 1, liftMarks);
        }
        expect(b.fx.hits.length).toBe(WATCH);
        for (let k = 1; k < b.fx.hits.length; k++) expect(b.fx.hits[k]!.tick - b.fx.hits[k - 1]!.tick, `hit ${k}`).toBe(gate);
      });
    }

    if (rowSetting('w_flail_balls', r) === ONE_BALL) {
      // AS BUILT, held so that the cure moves nothing of a Flail of one ball (the lead's order, (a)): a state
      // carried from before the cure (a stored ride, a save) reads the same after it.
      it('a Flail of one ball carries its gate as it did before the cure: under the name `gate`, the foe\'s id against the tick it may be hit again', () => {
        const b = bed(r);
        const foe = body(b, 0, b.chain);
        run(b.fx, 1);
        expect(b.fx.hits.map((h) => h.enemyId)).toEqual([foe.id]);
        expect(Object.keys(b.fx.slot.own).sort()).toEqual(['angle', 'gate']);
        expect(b.fx.slot.own['gate']).toEqual({ [foe.id]: b.fx.hits[0]!.tick + b.fx.ctx.ticks(settingNumber('weapon_rehit_gate_s')) });
      });
    }
  });

  describe(`the Spiked Flail under Area, ${r.label} (BALANCE-weapons.md l.253, l.266; BALANCE-build.md l.36)`, () => {
    it('Area scales the chain: with the most a build holds the ball is shown the scaled chain from the knight, a foe there is hit and a foe on the row\'s own chain is not', () => {
      const b = bed(r, ['area']);
      expect(b.chain).toBeGreaterThan(rowChain(r));
      expect(b.chain).toBeCloseTo(rowChain(r) * b.fx.state.build.derived.areaMult);
      // The bed's premise: the two circles are further apart than the ball reaches.
      expect(b.chain - rowChain(r)).toBeGreaterThan(b.ball);
      const out = body(b, ASIDE, b.chain);
      const inner = body(b, ASIDE, rowChain(r));
      const ticks = ticksOf(b, 1);
      for (let n = 1; n <= ticks; n++) {
        run(b.fx, 1, liftMarks);
        expect(apart(shown(b)[0]!, due(b, n)), `tick ${n}`).toBeLessThan(near(b));
      }
      expect(b.fx.hits.some((h) => h.enemyId === out.id)).toBe(true);
      expect(b.fx.hits.some((h) => h.enemyId === inner.id)).toBe(false);
    });

    it('the scaled chain is held to the share of the window\'s short side at 1.00x: on a window laid by this test so that the hold lies between the row\'s chain and the scaled one, the ball is the hold from the knight', () => {
      const fx = builtMost(ID, r, 'area');
      const share = settingNumber('area_local_short_side_share');
      const between = (rowChain(r) * (1 + fx.state.build.derived.areaMult)) / 2;
      // THE WINDOW AT 1.00x LAID BY HAND (shapes.ts, radial, reads state.view.base): this test is about the hold.
      fx.state.view.base = { ...fx.state.view.base, w: between / share, h: (between / share) * (1 + HAIR) };
      const b = laid(fx, r);
      expect(b.chain).toBeCloseTo(between);
      expect(b.chain).toBeGreaterThan(rowChain(r));
      expect(b.chain).toBeLessThan(rowChain(r) * fx.state.build.derived.areaMult);
      run(b.fx, 1);
      expect(apart(shown(b)[0]!, due(b, 1))).toBeLessThan(near(b));
    });

    it('the hold never cuts the chain under the row\'s own: on a window whose share is shorter than the row\'s chain, the ball under the most Area is the row\'s chain from the knight', () => {
      const fx = builtMost(ID, r, 'area');
      const share = settingNumber('area_local_short_side_share');
      const side = (rowChain(r) * (1 - HAIR)) / share;
      // THE WINDOW AT 1.00x LAID BY HAND, as above.
      fx.state.view.base = { ...fx.state.view.base, w: side, h: side };
      const b = laid(fx, r);
      expect(b.chain).toBe(rowChain(r));
      run(b.fx, 1);
      expect(apart(shown(b)[0]!, due(b, 1))).toBeLessThan(near(b));
    });

    for (const most of [[], ['area']] as Most[][]) {
      it(`the shown ball is the ball that hits, with ${most.length ? 'the most Area' : 'no Area'}: its radius is \`w_flail_ball_radius_L\` times the build's Area`, () => {
        const b = bed(r, most);
        run(b.fx, 1);
        const balls = shown(b);
        expect(balls.length).toBe(b.count);
        for (const x of balls) expect(x.r).toBeCloseTo(b.ball);
        if (most.length) expect(b.ball).toBeGreaterThan(settingNumber('w_flail_ball_radius_L'));
        else expect(b.ball).toBe(settingNumber('w_flail_ball_radius_L'));
      });
    }
  });

  describe(`the Spiked Flail's beat \`pass\`, ${r.label} (SOUND.md l.281, l.283: a ball passes the front)`, () => {
    interface Pass { at: number; pos: Vec; balls: Ball[]; facing: number }

    /** Rides `ticks` ticks, `each(n)` before tick n's fire: every `pass` said, with the balls shown and the facing on its tick. */
    function passes(b: Bed, ticks: number, each?: (n: number) => void): Pass[] {
      const out: Pass[] = [];
      b.fx.ctx.takeEvents();
      for (let n = 1; n <= ticks; n++) {
        each?.(n);
        run(b.fx, 1);
        for (const e of b.fx.ctx.takeEvents()) {
          if (e.type === 'weaponFired' && e.weapon === ID && e.beat === 'pass') out.push({ at: n, pos: e.pos, balls: shown(b), facing: angleOf(forward(b.fx)) });
        }
      }
      return out;
    }

    /** A `pass` is said on the tick a ball crosses the facing, at that ball: some ball is shown within one tick's turn round the clock from the facing, and the beat's place is that ball's. */
    function crossing(b: Bed, p: Pass): void {
      const at = b.fx.state.rider.pos;
      const fuzz = HAIR * Math.abs(b.step);
      const over = p.balls.filter((x) => {
        const past = CLOCKWISE * wrapped(angleOf({ x: x.x - at.x, y: x.y - at.y }) - p.facing);
        return past >= -fuzz && past <= Math.abs(b.step) + fuzz;
      });
      expect(over.length, `tick ${p.at}`).toBe(1);
      expect(apart(p.pos, over[0]!), `tick ${p.at}`).toBeLessThan(near(b));
    }

    it(`it is said once for each ball each circle: ${WATCH} circles and a quarter from the take say it ${WATCH} times a ball`, () => {
      const b = bed(r);
      expect(passes(b, ticksOf(b, WATCH + ASIDE)).length).toBe(WATCH * b.count);
    });

    it('it is said on the tick a ball crosses the facing, at the place of that ball', () => {
      const b = bed(r);
      const got = passes(b, ticksOf(b, WATCH + ASIDE));
      expect(got.length).toBeGreaterThan(0);
      for (const p of got) crossing(b, p);
    });

    it('the front is the knight\'s facing NOW: after he turns, the beat is said as a ball crosses the new facing', () => {
      const b = bed(r);
      const turned = b.facing - CLOCKWISE * ASIDE * TURN;
      const got = passes(b, ticksOf(b, WATCH + ASIDE), (n) => {
        if (n === LEG + 1) ridden(b.fx, Math.cos(turned), Math.sin(turned));
      });
      expect(got.length).toBeGreaterThanOrEqual((WATCH - 1) * b.count);
      for (const p of got) {
        expect(wrapped(p.facing - turned), `tick ${p.at}`).toBeCloseTo(0);
        crossing(b, p);
      }
    });
  });

  describe(`the Spiked Flail's ball and what it reaches, ${r.label}`, () => {
    it('a breakable prop the ball\'s body reaches is given to the field; one a hair past its reach is not (the ball\'s own radius, not a smaller one)', () => {
      const given: number[] = [];
      const field: FieldModule = {
        ...stubField,
        hitProp(_state, _ctx, id) {
          given.push(id);
          return true;
        },
      };
      const b = laid(weaponFixture(ID, r.rank, r.form, { modules: { field } }), r);
      const prop = (far: number): number => {
        const id = b.fx.state.nextId.prop++;
        b.fx.state.field.props.push({ id, pos: round(b, b.facing + CLOCKWISE * ASIDE * TURN, far), kind: 'standard', hp: 1, radius: 0 });
        return id;
      };
      const inside = prop(b.chain + b.ball * (1 - HAIR));
      const past = prop(b.chain + b.ball * (1 + HAIR));
      run(b.fx, ticksOf(b, 1));
      expect(given).toContain(inside);
      expect(given).not.toContain(past);
    });

    for (const size of ['enemy_boss_hurt_radius_L', 'enemy_lord_hurt_radius_L'] as const) {
      it(`a big target in reach takes one hit a ball a pass (l.266): a body of \`${size}\`, stood where the ball touches it longest, is hit ${WATCH} times a ball in ${WATCH} circles`, () => {
        const b = bed(r);
        const reach = b.ball + settingNumber(size);
        // The ball touches a body longest when the body's centre is this far from the knight: the bed's premise is that the chain is longer than the reach.
        expect(b.chain).toBeGreaterThan(reach);
        const foe = body(b, ASIDE, Math.sqrt(b.chain * b.chain - reach * reach), 'boss');
        foe.hurtRadius = settingNumber(size);
        // The premise: the ball's first place is clear of it.
        expect(apart(foe.pos, due(b, 0))).toBeGreaterThan(reach);
        run(b.fx, ticksOf(b, WATCH), liftMarks);
        expect(b.fx.hits.length).toBe(WATCH * b.count);
      });
    }
  });
}
