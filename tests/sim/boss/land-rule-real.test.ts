// R89 ON THE REAL LOOP, WITH THE MODULE'S OWN DOOR (the lead's order of Dec 5, 2026, 5:06 AM MT: "the
// real-loop test with the module's own door (a carried step, a turned Ram), red first where it is red").
//
// tests/sim/boss/land-rule-ask.test.ts holds the boss's half against a door of the test's own, on a fixture
// with stub enemies. This one holds the two halves together: every real module, the enemies' own four calls
// (EnemiesModule.landRuleAim, landRuleStart, landRuleCarry, landRuleEnded), which are wrapped to be read
// and answer as they answer, and a fight of the data played from one tick before its mark.
//
// HELD, with no count typed:
// - the door is the module's own: the four calls are there before the test wraps them;
// - THE GIANT GLOAM HOUND (ENEMIES-behaviours.md l.595 to l.598, the Fae Glamour; ENEMIES-bosses.md l.612):
//   a step is begun ('step'); on that tick the body stands, a copy of the rule's lies for it and the body is
//   shown turned to it, and its pose's clock stands; on every tick the rule then carries it the boss lays
//   nothing, the pose's clock stands and the body is shown turned the way it was moved; the body is moved;
//   and after the step the inherited card is tried (its aim is asked);
// - on every tick the start is asked the carry was asked before it, each once;
// - THE GIANT DAWN LANCER (l.605, the Geometric Formation's Lancer; l.612): for a rider who holds a post
//   beside one of the floor's axes from the body, inside the ring, the Giant Ram is turned: the rule answers
//   one of the floor's axes that is not the body's own bearing, the card is told on that tick, and the body
//   is shown turned along that axis.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { levels, proseNumber } from '../../../src/data/index';
import { FORMATION_GIANTS, GRID_AXES, formationMeasures } from '../../../src/sim/enemies/formation';
import { GLAMOUR_GIANTS } from '../../../src/sim/enemies/glamour';
import { STEER_GRID, buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { InputBody, LevelId, State, Vec } from '../../../src/sim/index';
import type { Ctx, Enemy, LaidShape, LandRuleEnd, LandRuleStart } from '../../../src/sim/contract/index';
import { AwayRider, EveryTickRider } from '../integration/bed';
import type { BedRider } from '../integration/bed';

/**
 * The test's own choices, no numbers of the game: the seconds of a fight that are played, the riders' seed,
 * the decimals to which a shown heading is read, and the time limit in milliseconds (the lead's rule of
 * Dec 4, 2026, 1:22 AM MT: a named number of the test's own; the real loop).
 */
const FIGHT_S = 90;
const SEED = 1;
const DECIMALS = 9;
const PLAY_MS = 600_000;
/** The share of the ring's radius a post is kept inside the wall by, as the bed's riders reckon their look. */
const INSIDE = 1 / 4;

const data = buildData();

type Ask =
  | { word: 'carry'; answer: boolean }
  | { word: 'start'; answer: LandRuleStart }
  | { word: 'aim'; plain: Vec; answer: Vec | null }
  | { word: 'ended'; end: LandRuleEnd };

interface TickOf {
  tick: number;
  asks: Ask[];
  /** The body's place before the step and after it. */
  from: Vec;
  to: Vec;
  /** The body's shown pose after the step: its state, its clock from the tick, its heading. */
  state: string;
  left: number;
  dir: Vec;
  /** The hazards of the boss's first seen on this tick, and the centre of the rule's mark for the body. */
  laid: number;
  copy: Vec | null;
  /** Where the rider stands from the body after the step. */
  rider: Vec;
}

type Door = {
  landRuleAim: (s: State, c: Ctx, b: Enemy, card: string, plain: Vec) => Vec | null;
  landRuleStart: (s: State, c: Ctx, b: Enemy, ready: () => readonly LaidShape[] | null) => LandRuleStart;
  landRuleCarry: (s: State, c: Ctx, b: Enemy) => boolean;
  landRuleEnded: (s: State, c: Ctx, b: Enemy, end: LandRuleEnd) => void;
};
const WORDS = ['landRuleAim', 'landRuleStart', 'landRuleCarry', 'landRuleEnded'] as const;

/** The data's first fight of a giant by its shown name. */
function fightOf(name: string): { id: LevelId; fight: number } {
  for (const land of levels) {
    for (const lv of land.levels) {
      const fight = lv.fights.findIndex((f) => (f.cardName ?? f.who) === name);
      if (fight >= 0) return { id: `LA${land.number}.${lv.level}` as LevelId, fight };
    }
  }
  throw new Error(`the data holds no fight of ${name}`);
}

/**
 * A rider who holds a post beside one of the floor's axes from the boss's body: along the axis by the middle
 * of the Giant Ram's range, to its side by half the rule's bound, both read from the data. The axis is the
 * one that points nearest the ring's middle, kept until its post would leave the ring; he rides as the
 * bed's kiter does until a boss stands in its ring.
 */
class PostRider implements BedRider {
  private readonly kiter = new EveryTickRider(SEED);
  private axis: Vec | null = null;

  inputs(state: State): InputBody[] {
    const fight = state.boss;
    const body = fight !== null && fight.stage === 'fight' ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
    const ring = fight?.ring ?? null;
    if (state.run.overlay !== null || body === undefined || ring === null) return this.kiter.inputs(state);
    const along = (proseNumber('giant_ram_from_L') + proseNumber('giant_ram_to_L')) / 2;
    const side = formationMeasures().ramSide / 2;
    const postOf = (a: Vec): Vec => ({ x: body.pos.x + a.x * along - a.y * side, y: body.pos.y + a.y * along + a.x * side });
    const inside = (p: Vec): boolean => hypot(p.x - ring.x, p.y - ring.y) <= ring.r * (1 - INSIDE);
    if (this.axis === null || !inside(postOf(this.axis))) {
      let best = Number.NEGATIVE_INFINITY;
      for (const a of GRID_AXES) {
        const toward = (ring.x - body.pos.x) * a.x + (ring.y - body.pos.y) * a.y;
        if (toward > best) { best = toward; this.axis = a; }
      }
    }
    const post = postOf(this.axis!);
    const dx = post.x - state.rider.pos.x;
    const dy = post.y - state.rider.pos.y;
    const d = hypot(dx, dy);
    // Within half his room to the side he stands: still beside the axis, never on it.
    if (d <= side / 2) return [{ type: 'steer', x: 0, y: 0 }];
    return [{ type: 'steer', x: Math.round((dx / d) * STEER_GRID) + 0, y: Math.round((dy / d) * STEER_GRID) + 0 }];
  }
}

/** One fight on the real loop, FIGHT_S of it: what the door was asked and what the body showed, tick by tick. */
function play(name: string, rider: BedRider): { own: boolean; ticks: TickOf[] } {
  const row = fightOf(name);
  const modules = buildModules();
  const mod = modules.enemies as unknown as Partial<Door>;
  const own = WORDS.every((w) => typeof mod[w] === 'function');
  const was: Partial<Door> = {};
  for (const w of WORDS) Object.assign(was, { [w]: mod[w] });
  let asks: Ask[] = [];
  const ticks: TickOf[] = [];
  try {
    if (own) {
      const door = was as Door;
      Object.assign(mod, {
        landRuleAim(s: State, c: Ctx, b: Enemy, card: string, plain: Vec): Vec | null {
          const answer = door.landRuleAim(s, c, b, card, plain);
          asks.push({ word: 'aim', plain: { x: plain.x, y: plain.y }, answer: answer === null ? null : { x: answer.x, y: answer.y } });
          return answer;
        },
        landRuleStart(s: State, c: Ctx, b: Enemy, ready: () => readonly LaidShape[] | null): LandRuleStart {
          const answer = door.landRuleStart(s, c, b, ready);
          asks.push({ word: 'start', answer });
          return answer;
        },
        landRuleCarry(s: State, c: Ctx, b: Enemy): boolean {
          const answer = door.landRuleCarry(s, c, b);
          asks.push({ word: 'carry', answer });
          return answer;
        },
        landRuleEnded(s: State, c: Ctx, b: Enemy, end: LandRuleEnd): void {
          asks.push({ word: 'ended', end });
          door.landRuleEnded(s, c, b, end);
        },
      } satisfies Door);
    }
    const level = data.level(row.id);
    const sim = createSim({ ...firstRideStart(data), level: row.id, firstRun: false }, SEED, 'computer', modules);
    const state = sim.state;
    state.fightsDone = level.fights.map((_, i) => i).filter((i) => i < row.fight);
    state.clock.wave = sim.ctx.ticks(level.fights[row.fight]!.atS) - 1;
    const seen = new Set<number>();
    const cap = sim.ctx.ticks(FIGHT_S);
    const bodyOf = (): Enemy | undefined => {
      const fight = state.boss;
      return fight !== null && fight.stage === 'fight' ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
    };
    for (let i = 0; i < 2 * cap + sim.ctx.ticks(level.fights[row.fight]!.atS) && ticks.length < cap; i += 1) {
      state.rider.hp = state.rider.maxHp;
      const before = bodyOf();
      const from = before ? { x: before.pos.x, y: before.pos.y } : null;
      asks = [];
      sim.step(rider.inputs(state));
      const body = bodyOf();
      let laid = 0;
      for (const h of state.hazards) {
        if (seen.has(h.id)) continue;
        seen.add(h.id);
        if (h.owner === 'boss') laid += 1;
      }
      const act = body?.act;
      if (!body || !act || from === null || body.id !== before!.id) continue;
      const mark = state.hazards.find((h) => h.owner === 'enemies' && h.ownerId === body.id && h.phase !== 'spent' && h.shape.kind === 'circle');
      ticks.push({
        tick: state.clock.tick, asks, from, to: { x: body.pos.x, y: body.pos.y },
        state: act.state, left: act.until - state.clock.tick, dir: { x: act.dir.x, y: act.dir.y },
        laid, copy: mark && mark.shape.kind === 'circle' ? { x: mark.shape.x, y: mark.shape.y } : null,
        rider: { x: state.rider.pos.x - body.pos.x, y: state.rider.pos.y - body.pos.y },
      });
    }
  } finally {
    for (const w of WORDS) {
      if (was[w] === undefined) delete mod[w];
      else Object.assign(mod, { [w]: was[w] });
    }
  }
  return { own, ticks };
}

const unit = (v: Vec): Vec => {
  const d = hypot(v.x, v.y);
  return { x: v.x / d, y: v.y / d };
};
const wordsOf = (t: TickOf): string[] => t.asks.map((a) => a.word);

describe('R89 on the real loop: a giant asks its land\'s rule through the enemies\' own door', () => {
  it(`the ${GLAMOUR_GIANTS[0]}: a step of the Fae Glamour is begun and carried, the body turned to its copy and then the way it is moved, its clocks standing, and the card tried after it`, () => {
    const got = play(GLAMOUR_GIANTS[0]!, new AwayRider(SEED, 'far'));
    expect(got.own, 'the four calls of R89 are the enemies\' module\'s own').toBe(true);
    const ticks = got.ticks;
    expect(ticks.length).toBeGreaterThan(0);
    // The carry before the start, each once a tick.
    for (const t of ticks) {
      const words = wordsOf(t);
      expect(words.filter((w) => w === 'carry').length, `tick ${t.tick}`).toBeLessThanOrEqual([t].length);
      expect(words.filter((w) => w === 'start').length, `tick ${t.tick}`).toBeLessThanOrEqual([t].length);
      if (!words.includes('start')) continue;
      expect(words, `tick ${t.tick}: the carry is asked where the start is`).toContain('carry');
      expect(words.indexOf('carry'), `tick ${t.tick}: the carry before the start`).toBeLessThan(words.indexOf('start'));
    }
    // The 'step' tick.
    const began = ticks.map((t, i) => ({ t, i })).filter(({ t }) => t.asks.some((a) => a.word === 'start' && a.answer === 'step'));
    expect(began.length, 'a step is begun').toBeGreaterThan(0);
    for (const { t, i } of began) {
      const where = `tick ${t.tick}, the step begun`;
      expect(t.to, `${where}: the body stands`).toEqual(t.from);
      expect(t.laid, `${where}: the boss lays nothing`).toBe(0);
      expect(t.copy, `${where}: the rule's copy lies for the body`).not.toBeNull();
      const way = unit({ x: t.copy!.x - t.to.x, y: t.copy!.y - t.to.y });
      expect(t.dir.x, `${where}: shown turned to the copy`).toBeCloseTo(way.x, DECIMALS);
      expect(t.dir.y, `${where}: shown turned to the copy`).toBeCloseTo(way.y, DECIMALS);
      const last = ticks[i - 1]!;
      expect(t.state, `${where}: the pose`).toBe(last.state);
      expect(t.left, `${where}: the pose's clock stands`).toBe(last.left);
    }
    // The carried ticks.
    const carried = ticks.map((t, i) => ({ t, i })).filter(({ t }) => t.asks.some((a) => a.word === 'carry' && a.answer));
    expect(carried.length, 'the step is carried').toBeGreaterThan(0);
    let moved = 0;
    for (const { t, i } of carried) {
      const where = `tick ${t.tick}, carried`;
      expect(wordsOf(t), `${where}: nothing but the carry is asked`).toEqual(['carry']);
      expect(t.laid, `${where}: the boss lays nothing`).toBe(0);
      const last = ticks[i - 1]!;
      expect(t.state, `${where}: the pose`).toBe(last.state);
      expect(t.left, `${where}: the pose's clock stands`).toBe(last.left);
      if (t.to.x === t.from.x && t.to.y === t.from.y) continue;
      moved += 1;
      const way = unit({ x: t.to.x - t.from.x, y: t.to.y - t.from.y });
      expect(t.dir.x, `${where}: shown turned the way it is moved`).toBeCloseTo(way.x, DECIMALS);
      expect(t.dir.y, `${where}: shown turned the way it is moved`).toBeCloseTo(way.y, DECIMALS);
    }
    expect(moved, 'the rule moves the body').toBeGreaterThan(0);
    // After the step the card is tried: its aim is asked.
    const end = carried[carried.length - 1]!.i;
    expect(ticks.slice(end + 1).some((t) => wordsOf(t).includes('aim')), 'the card is tried after the step').toBe(true);
  }, PLAY_MS);

  it(`the ${FORMATION_GIANTS.ram}: for a rider who holds a post beside one of the floor's axes, inside the ring, the Giant Ram is turned along that axis`, () => {
    const got = play(FORMATION_GIANTS.ram, new PostRider());
    expect(got.own, 'the four calls of R89 are the enemies\' module\'s own').toBe(true);
    const ticks = got.ticks;
    const aims = ticks.filter((t) => t.asks.some((a) => a.word === 'aim'));
    expect(aims.length, 'the aim is asked').toBeGreaterThan(0);
    const turned = aims.filter((t) => t.asks.some((a) => a.word === 'aim' && a.answer !== null && (a.answer.x !== a.plain.x || a.answer.y !== a.plain.y)));
    expect(turned.length, 'an aim is turned').toBeGreaterThan(0);
    for (const t of turned) {
      const where = `tick ${t.tick}, the turned aim`;
      const ask = t.asks.find((a) => a.word === 'aim') as Ask & { word: 'aim' };
      expect(GRID_AXES.some((a) => a.x === ask.answer!.x && a.y === ask.answer!.y), `${where}: one of the floor's axes`).toBe(true);
      expect(t.laid, `${where}: the card is told on that tick`).toBeGreaterThan(0);
      expect(t.dir.x, `${where}: shown turned along the axis`).toBeCloseTo(ask.answer!.x, DECIMALS);
      expect(t.dir.y, `${where}: shown turned along the axis`).toBeCloseTo(ask.answer!.y, DECIMALS);
      // The rider stands beside it, within the rule's bound.
      const side = Math.abs(t.rider.x * ask.answer!.y - t.rider.y * ask.answer!.x);
      expect(side, `${where}: the rider beside the axis`).toBeGreaterThan(0);
      expect(side, `${where}: within the rule's bound`).toBeLessThanOrEqual(formationMeasures().ramSide);
    }
  }, PLAY_MS);

  // ROW O3759 (the sweep of the teeth, lots 15 and 16): under the rider of the first case the one step begins with its
  // copy straight along y, and a heading mirrored in x would pass there. Under the bed's every-tick rider the step
  // begins off both axes (ENEMIES-behaviours.md l.594: the copy stands "beside the carrier perpendicular to its recent
  // movement"). OFF is how far off each axis a way must lie to be asked here: a heading mirrored in x is then 2 * OFF
  // or more from the way, against a closeness of DECIMALS places.
  it(`the ${GLAMOUR_GIANTS[0]}: where the step begins off both of the floor's axes, the body is shown turned to its copy and then the way it is moved, not to a mirror of either`, () => {
    const OFF = 0.1;
    const ticks = play(GLAMOUR_GIANTS[0]!, new EveryTickRider(SEED)).ticks;
    let begun = 0;
    for (const t of ticks) {
      if (!t.asks.some((a) => a.word === 'start' && a.answer === 'step') || t.copy === null) continue;
      const way = unit({ x: t.copy.x - t.to.x, y: t.copy.y - t.to.y });
      if (Math.abs(way.x) < OFF || Math.abs(way.y) < OFF) continue;
      begun += 1;
      expect(hypot(t.dir.x - way.x, t.dir.y - way.y), `tick ${t.tick}, the step begun: shown turned to the copy`).toBeCloseTo(0, DECIMALS);
    }
    expect(begun, 'a step is begun with its copy off both axes').toBeGreaterThan(0);
    let moved = 0;
    for (const t of ticks) {
      if (!t.asks.some((a) => a.word === 'carry' && a.answer) || (t.to.x === t.from.x && t.to.y === t.from.y)) continue;
      const way = unit({ x: t.to.x - t.from.x, y: t.to.y - t.from.y });
      if (Math.abs(way.x) < OFF || Math.abs(way.y) < OFF) continue;
      moved += 1;
      expect(hypot(t.dir.x - way.x, t.dir.y - way.y), `tick ${t.tick}, carried: shown turned the way it is moved`).toBeCloseTo(0, DECIMALS);
    }
    expect(moved, 'the body is moved off both axes').toBeGreaterThan(0);
  }, PLAY_MS);
});
