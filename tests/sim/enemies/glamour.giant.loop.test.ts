// FAE GLAMOUR, THE GIANT GLOAM HOUND IN THE REAL LOOP (R89; game-plan/ENEMIES-behaviours.md l.594 to l.601;
// game-plan/ENEMIES-bosses.md l.612, LR74: "These giants carry it: ... Giant Gloam Hound").
// glamour.giant.test.ts asks the rule on the enemies' bed with a boss the test plays. This file plays THE REAL
// LOOP (createSim, every real module, the level of the data that holds the giant, from one tick before the
// fight's mark): the boss asks the land's rule through the contract's seam (EnemiesModule.landRuleStart,
// landRuleCarry), the enemies' door hands the asking on, the rule lays the copy and carries the step, and the
// weapons write the shapes the rule reads. What is held: that the copy is shown, that the step is carried to
// its end where nothing pops it, that a weapon pops it, and that no second copy follows (l.598).
// The knight is handed no input and stands where the fight finds him; his health is made whole before every
// step (the case asks what becomes of the copy, not who lives). Every number of the game is read from the
// data; the span of a ride is a length of the test's own.
import { describe, expect, it, vi } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { DataId, Hazard, LevelId, Modules, WeaponShape } from '../../../src/sim/index';
import { shapeHits } from '../../../src/sim/contract/index';
import type { Ctx, State } from '../../../src/sim/contract/index';
import { levels, weapons as weaponRows } from '../../../src/data/index';
import { COPY, GLAMOUR_GIANTS, glamourStage } from '../../../src/sim/enemies/glamour';
import { shapeTouches } from '../../../src/sim/enemies/hand';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop"). PICK (no line of the plan): the least
 * the rule names. A limit of the clock only: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const data = buildData();
const [GIANT] = GLAMOUR_GIANTS as [string];
const SEED = 20261205;
/** The length of a ride from the fight's first tick, in seconds: a length of the test's own, no number of the game. */
const SPAN_S = 60;
/** A weapon as a new knight first carries it: its first rank (a count of ranks, no measure of the game). */
const FIRST_RANK = 1;

/** The first level of the data whose fight is the giant that carries the rule. */
function fightOf(): { id: LevelId; fight: number } {
  for (const land of levels) {
    for (const lv of land.levels) {
      const fight = lv.fights.findIndex((x) => x.cardName === GIANT);
      if (fight >= 0) return { id: `LA${land.number}.${lv.level}` as LevelId, fight };
    }
  }
  throw new Error(`no fight of the ${GIANT}`);
}

/** A shape that hits, as the rule asks it: a carried weapon's, and the weapons' own word through the contract's one reader. */
const hitbox = (state: State, ctx: Ctx, sh: WeaponShape): boolean => sh.slot >= 0 && shapeHits(state, ctx, sh);

interface Ride {
  /** True when the fight was reached and its body stood. */
  reached: boolean;
  /** The copies shown over the ride, each counted once. */
  copies: number;
  /** What ended each copy ('pop', 'end', 'used'), in order. */
  outs: string[];
  /** The ticks the rule's step was under way. */
  stepTicks: number;
  /** On the tick before each pop: whether a hitbox of the list touched the copy, and whether the giant's health fell. */
  pops: { touched: boolean; hurt: boolean }[];
  /** The giant's health at the ride's end, as a share of its whole. */
  hpLeft: number;
}

/**
 * One ride. `carried`: the knight's weapons: 'first' as the first ride gives them, 'none', or one weapon of
 * the data at its first rank. `harmless`: the enemies' and the boss's `damage` deal nothing, so that a pop is
 * never the landed hit's (l.597: "even if the hit would not damage the real carrier").
 */
function ride(carried: 'first' | 'none' | DataId, harmless = false): Ride {
  const level = fightOf();
  const row = data.level(level.id);
  const real = buildModules();
  const nothing = (): { dealt: number; killed: boolean } => ({ dealt: 0, killed: false });
  const modules: Modules = harmless ? { ...real, enemies: { ...real.enemies, damage: nothing }, boss: { ...real.boss, damage: nothing } } : real;
  const sim = createSim({ ...firstRideStart(data), level: level.id, firstRun: false }, SEED, 'computer', modules);
  const { state, ctx } = sim;
  if (carried !== 'first') {
    state.build.weapons = carried === 'none' ? [] : [{ item: carried, rank: FIRST_RANK, form: 'base', since: state.clock.tick, own: {} }];
    modules.weapons.rebuild(state, ctx);
  }
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < level.fight);
  state.clock.wave = ctx.ticks(row.fights[level.fight]!.atS) - 1;
  const span = ctx.ticks(SPAN_S);
  const cap = 4 * ctx.ticks(data.number('boss_warning_s')) + span;
  const got: Ride = { reached: false, copies: 0, outs: [], stepTicks: 0, pops: [], hpLeft: 1 };
  const seen = new Set<number>();
  const standing = new Map<number, Hazard>();
  let fought = 0;
  let hurt = false;
  for (let i = 0; i < cap && fought < span; i++) {
    state.rider.hp = state.rider.maxHp;
    const fight = state.boss;
    const body = fight !== null && fight.stage === 'fight' ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
    if (got.reached && body === undefined) break;
    const hpWas = body?.hp ?? 0;
    let touched = false;
    for (const h of standing.values()) {
      if (h.shape.kind !== 'circle') continue;
      const c = h.shape;
      touched ||= state.shapes.some((sh) => hitbox(state, ctx, sh) && shapeTouches(sh.shape, { x: c.x, y: c.y }, c.r));
    }
    sim.step([]);
    if (fight === null || body === undefined) continue;
    got.reached = true;
    fought += 1;
    got.hpLeft = body.hp / body.maxHp;
    if (glamourStage(body) === 'step') got.stepTicks += 1;
    for (const h of state.hazards) {
      if (h.own['hand'] !== COPY || seen.has(h.id)) continue;
      seen.add(h.id);
      got.copies += 1;
      standing.set(h.id, h);
    }
    for (const [id, h] of standing) {
      const out = h.own['out'];
      if (out === undefined) continue;
      got.outs.push(String(out));
      if (out === 'pop') got.pops.push({ touched, hurt });
      standing.delete(id);
    }
    hurt = body.hp < hpWas;
  }
  return got;
}

describe('Fae Glamour, the Giant Gloam Hound in the real loop', () => {
  it('against a knight who carries no weapon the giant shows one copy, steps to it and uses it, and shows no second (l.594, l.596; l.598, "No second copy for the same source")', () => {
    const r = ride('none');
    expect(r.reached).toBe(true);
    expect(r.copies).toBe(1);
    expect(r.stepTicks).toBeGreaterThan(0);
    expect(r.outs).toEqual(['used']);
    expect(r.hpLeft).toBe(1);
  });

  it('against the first ride\'s weapons the copy pops and no second is shown (l.597, "A landed rider-weapon hit on the real carrier also pops its copy"; l.598)', () => {
    const r = ride('first');
    expect(r.reached).toBe(true);
    expect(r.copies).toBe(1);
    expect(r.outs).toEqual(['pop']);
    expect(r.stepTicks).toBe(0);
    expect(r.pops[0]!.touched || r.pops[0]!.hurt).toBe(true);
    expect(r.hpLeft).toBeLessThan(1);
  });

  it('with no hit dealing damage, of the weapons of the data carried one at a time at least one pops the giant\'s copy, each on the tick after a hitbox of the list touched it, the giant unhurt (l.597, "even if the hit would not damage the real carrier")', () => {
    const popped: string[] = [];
    for (const id of Object.keys(weaponRows)) {
      const r = ride(id, true);
      expect(r.reached, id).toBe(true);
      expect(r.copies, id).toBe(1);
      expect(r.hpLeft, id).toBe(1);
      if (r.outs[0] !== 'pop') continue;
      popped.push(id);
      expect(r.pops[0], id).toEqual({ touched: true, hurt: false });
    }
    console.log(`READING the giant's copy, a weapon's touch alone: popped by ${popped.length} of ${Object.keys(weaponRows).length} (${popped.join(', ')})`);
    expect(popped.length).toBeGreaterThan(0);
  });
});
