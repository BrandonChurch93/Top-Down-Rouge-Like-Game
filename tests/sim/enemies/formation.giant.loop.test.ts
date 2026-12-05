// GEOMETRIC FORMATION, THE GIANT DAWN LANCER IN THE REAL LOOP (R89; game-plan/ENEMIES-behaviours.md l.605;
// game-plan/ENEMIES-bosses.md l.612, LR74). formation.giant.test.ts asks the rule's aim on the enemies' bed.
// This file plays THE REAL LOOP (createSim, every real module, the level of the data that holds the giant,
// from one tick before the fight's mark): the boss asks the land's rule where it takes the aim of its
// inherited Ram (EnemiesModule.landRuleAim), the enemies' door hands the asking on, the rule answers the
// grid's axis, and the boss lays its lane along it. What is held: that a Ram told while the knight stands a
// little off the giant's row, within the rule's bound to the side, runs along a grid axis and not at him.
// The knight is steered off the row by the rider's own module and then left; his health is made whole before
// every step; he carries no weapon. Every number of the game is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { STEER_GRID, buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { InputBody, LevelId, Vec } from '../../../src/sim/index';
import { levels } from '../../../src/data/index';
import { FORMATION_GIANTS, GRID_AXES, formationMeasures } from '../../../src/sim/enemies/formation';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop"). PICK (no line of the plan): the least
 * the rule names. A limit of the clock only: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const data = buildData();
const SEED = 20261205;
/** The length of a ride from the fight's first tick, in seconds: a length of the test's own, no number of the game. */
const SPAN_S = 60;
/** How far off the giant's row the knight is steered, as a share of the rule's bound to the side: the test's own. */
const OFF_SHARE = 1 / 4;
/** Two directions are one when the sine of the angle between them is under this: a grain of the test's arithmetic. */
const SAME = 1e-9;
/** A lane is told away from the knight when the sine of its angle to the way at him is over this: the test's own. */
const AWAY = 1 / 100;

const unit = (x: number, y: number): Vec => {
  const l = Math.hypot(x, y);
  return l > 0 ? { x: x / l, y: y / l } : { x: 0, y: 0 };
};
const sine = (a: Vec, b: Vec): number => Math.abs(a.x * b.y - a.y * b.x);
const along = (a: Vec, b: Vec): boolean => sine(a, b) < SAME && a.x * b.x + a.y * b.y > 0;

/** The first level of the data whose fight is the giant that takes the grid's axis at its Ram. */
function fightOf(): { id: LevelId; fight: number } {
  for (const land of levels) {
    for (const lv of land.levels) {
      const fight = lv.fights.findIndex((x) => x.cardName === FORMATION_GIANTS.ram);
      if (fight >= 0) return { id: `LA${land.number}.${lv.level}` as LevelId, fight };
    }
  }
  throw new Error(`no fight of the ${FORMATION_GIANTS.ram}`);
}

interface Lane {
  /** The lane's direction as the boss laid it. */
  dir: Vec;
  /** The way from the giant's body to the knight on the tick the lane was first seen. */
  plain: Vec;
}

/** One ride: every lane the giant told, in order. */
function ride(): { reached: boolean; lanes: Lane[] } {
  const level = fightOf();
  const row = data.level(level.id);
  const modules = buildModules();
  const sim = createSim({ ...firstRideStart(data), level: level.id, firstRun: false }, SEED, 'computer', modules);
  const { state, ctx } = sim;
  state.build.weapons = [];
  modules.weapons.rebuild(state, ctx);
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < level.fight);
  state.clock.wave = ctx.ticks(row.fights[level.fight]!.atS) - 1;
  const span = ctx.ticks(SPAN_S);
  const cap = 4 * ctx.ticks(data.number('boss_warning_s')) + span;
  const off = OFF_SHARE * formationMeasures().ramSide;
  const seen = new Set<number>();
  const lanes: Lane[] = [];
  let reached = false;
  let fought = 0;
  let row0: number | null = null;
  for (let i = 0; i < cap && fought < span; i++) {
    state.rider.hp = state.rider.maxHp;
    const fight = state.boss;
    const body = fight !== null && fight.stage === 'fight' ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
    if (reached && body === undefined) break;
    let inputs: InputBody[] = [];
    if (body !== undefined) {
      row0 ??= state.rider.pos.y;
      inputs = [{ type: 'steer', x: 0, y: state.rider.pos.y - row0 < off ? STEER_GRID : 0 }];
    }
    sim.step(inputs);
    if (fight === null || body === undefined) continue;
    reached = true;
    fought += 1;
    for (const h of state.hazards) {
      if (h.owner !== 'boss' || h.ownerId !== body.id || seen.has(h.id)) continue;
      seen.add(h.id);
      if (h.shape.kind !== 'capsule') continue;
      lanes.push({ dir: unit(h.shape.x1 - h.shape.x0, h.shape.y1 - h.shape.y0), plain: unit(state.rider.pos.x - body.pos.x, state.rider.pos.y - body.pos.y) });
    }
  }
  return { reached, lanes };
}

describe('Geometric Formation, the Giant Dawn Lancer in the real loop', () => {
  it('a Ram told while the knight stands a little off the giant\'s row runs along a grid axis and not at him (l.605, "Pick the legal axis with least perpendicular distance to the rider")', () => {
    const r = ride();
    expect(r.reached).toBe(true);
    expect(r.lanes.length).toBeGreaterThan(0);
    const onAxis = r.lanes.filter((l) => GRID_AXES.some((a) => along(l.dir, a)));
    const turned = onAxis.filter((l) => sine(l.dir, l.plain) > AWAY);
    console.log(`READING the giant's Ram on the grid: ${r.lanes.length} lanes told, ${onAxis.length} along an axis, ${turned.length} of them away from the way at the knight`);
    expect(turned.length).toBeGreaterThan(0);
    // Every lane is the rule's axis or the plain aim at the knight: no third way.
    for (const l of r.lanes) expect(GRID_AXES.some((a) => along(l.dir, a)) || sine(l.dir, l.plain) <= AWAY).toBe(true);
  });
});
