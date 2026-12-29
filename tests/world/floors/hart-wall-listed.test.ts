// THE HART'S WALL IS IN THE PICTURE (the keeper's row O1547: "Whether the scene draws the barrier of the
// Hart's wall is UNKNOWN: the boss roles' builder made it a solid of the field, and no line says the picture
// lists it").
//
// What stood before this file: tests/scenes/level/barrier.test.ts (the scene's builder's) holds that a live
// barrier of state.field.barriers is an item of the kind `solid`, of the look `barrier`, at its place, on a
// demo state with a barrier raised by the test's own hand; tests/sim/boss/runner-wall.test.ts and
// runner-wall-what.test.ts (the boss roles' builder's) hold that the Reliquary Hart's Bramble Cutoff
// (boss-cards/LA2-blackwood-weald.md l.166 to l.168: "they are solid to both riders while live") lays its
// discs as barriers of the field that carry the word `bramble`. No test rode the Hart and read the PICTURE.
//
// What this file holds, on the real loop with every real module, the Hart's fight ridden in its own land on
// both forms, the scene's own model told every tick as the page tells it:
//   1. every live disc of the wall whose middle lies in the view is ONE item of the scene's list: kind solid,
//      look barrier, what bramble, at the disc's middle, of the disc's radius;
//   2. each such item is LAID: layItem lays parts for it, every part of them seen (alpha over nothing);
//      the Weald's painted hedge must fit inside its own blocking disc;
//   3. a disc that is gone from the field is, after the scene's own show of its going, in the list no more.
//
// The rider and the hand of the ride are those of runner-wall-what.test.ts clause 4 (its InsideTheBend is
// not exported and is said again here, word for word in what it does). THE CLOSER VIEW RULE: this test is
// not about the view, so its bed is laid at a view of 1 BY NAME.
// No number of the game is typed: every length is the data's or the role's own bag's.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { register, unregister } from '../../../src/world';
import { paintBramble } from '../../../src/world/hart-hinge';
import { hold, drop, type PackJson } from '../../../src/world/sheets/pack';
import { TAU } from '../../../src/core/math';
import { BARRIER } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { BARRIER_GONE_TICKS, BARRIER_SINK_TICKS } from '../../../src/scenes/level/gone-barriers';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { RUNNER_KEY, runnerKit, runnerOwn } from '../../../src/sim/boss/runner';
import { brambleCutoff } from '../../../src/sim/boss/runner-la2';
import { STEER_GRID, ticksOf } from '../../../src/sim/contract/index';
import type { Barrier, BarrierWhat, State, Vec } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import type { InputBody } from '../../../src/sim/index';
import { at, fightOf } from '../../sim/boss/role-helpers';
import { BED_SEEDS, EveryTickRider, data, start } from '../../sim/integration/bed';
import type { BedRider } from '../../sim/integration/bed';
import { recorder } from '../../scenes/level/run';
import { RIDE_MS } from './limits';

/** The word the Hart's wall carries (src/sim/contract/types.ts, BARRIER_WHATS; runner-la2.ts, the Bramble Cutoff). */
const WORD: BarrierWhat = 'bramble';
const QUARTER = TAU / 4;
const LAND = brambleCutoff().land;
/** THE CLOSER VIEW RULE: a view of 1, by name (this test is not about the view). */
const VIEW_OF_ONE = 1;
/** The end of a tick, as the page draws it when a step is whole (model.ts, list: `alpha` from 0 to 1). */
const TICK_END = 1;
/** The longest the scene lists a barrier that is gone, from the tick it went (gone-barriers.ts, goneTicks: its two shows). */
const SHOW_TICKS = Math.max(BARRIER_GONE_TICKS, BARRIER_SINK_TICKS);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

/** The rider of runner-wall-what.test.ts clause 4: behind the Hart within R1's range, on the inside of its bend, where a link is legal (LA2 l.168). */
class InsideTheBend implements BedRider {
  private readonly kit = runnerKit(data, LAND);

  constructor(private readonly bed: BedRider) {}

  inputs(state: State): InputBody[] {
    const fight = state.boss;
    if (state.run.overlay !== null || fight === null || fight.stage !== 'fight' || fight.ring === null || fight.own[RUNNER_KEY] === undefined) return this.bed.inputs(state);
    const body = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if (body === undefined) return this.bed.inputs(state);
    const head = runnerOwn(fight).head;
    const behind = at(body.pos, head, -this.kit.caltrop.withinL / 2);
    const off = this.kit.caltrop.radiusL * 2 + data.number('rider_body_radius_L');
    const sides = [QUARTER, -QUARTER].map((turn) => at(behind, head + turn, off));
    const to = far(sides[0]!, fight.ring) <= far(sides[1]!, fight.ring) ? sides[0]! : sides[1]!;
    const here = state.rider.pos;
    const d = far(to, here);
    if (d <= 0) return [];
    // `+ 0`: no minus zero goes into an input (as the bed's riders have it).
    return [{ type: 'steer', x: Math.round(((to.x - here.x) / d) * STEER_GRID) + 0, y: Math.round(((to.y - here.y) / d) * STEER_GRID) + 0 }];
  }
}

/** Whether a disc's middle lies in the view of the state as it stands (the picture's rectangle, in L). */
const inView = (state: State, b: Barrier): boolean =>
  b.shape.kind === 'circle' && Math.abs(b.shape.x - state.view.x) <= state.view.w / 2 && Math.abs(b.shape.y - state.view.y) <= state.view.h / 2;

/** The scene's items of a barrier: every item of the kind solid with its number and the look of a raised solid, a foot aside (a foot is the ground's part of it). */
const itemsOf = (list: readonly DrawItem[], id: number): DrawItem[] => list.filter((it) => it.kind === 'solid' && it.id === id && it.look === BARRIER && it.form === WORD);

interface Seen {
  /** The discs that lay in the field with the word, by number. */
  lain: Set<number>;
  /** Steps on which a live disc lay in the view, and the discs so read. */
  inViewSteps: number;
  read: Set<number>;
  /** Discs laid, and the parts laid for them. */
  laid: number;
  parts: number;
  /** What was not as the file says, the first few. */
  faults: string[];
  /** Discs gone from the field, and the tick each went. */
  gone: Map<number, number>;
  /** Steps on which a gone disc was looked for after its show, and found. */
  lingered: number;
  checkedGone: number;
  /** RED CONTROL: steps before the first disc lay on which the list was read, and items with the word found in it. */
  beforeSteps: number;
  beforeItems: number;
}

/** The faults a ride keeps by name: a count of the test. */
const KEPT = 8;

function ride(strong: boolean): Seen {
  const where = fightOf('Runner', strong, LAND);
  const row = data.level(where.level);
  // The hand of the ride (runner-wall-what.test.ts clause 4): a first ride's start in the Hart's level, the
  // wave's clock one tick before its fight, the fights before it done, the knight's health filled each tick.
  const sim = createSim({ ...start, level: where.level, firstRun: false, fieldZoomStart: VIEW_OF_ONE }, BED_SEEDS[0], 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
  state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
  const rider = new InsideTheBend(new EveryTickRider(BED_SEEDS[0]));
  const model = new SceneModel();
  const seen: Seen = { lain: new Set(), inViewSteps: 0, read: new Set(), laid: 0, parts: 0, faults: [], gone: new Map(), lingered: 0, checkedGone: 0, beforeSteps: 0, beforeItems: 0 };
  const fault = (words: string) => { if (seen.faults.length < KEPT) seen.faults.push(`tick ${state.clock.tick}: ${words}`); };
  let fought = 0;
  const cap = ticksOf(row.lengthS);
  for (let steps = 0; state.run.end === null && steps < cap; steps++) {
    state.rider.hp = state.rider.maxHp;
    const told = sim.step(rider.inputs(state)).events;
    model.tick(state, told);
    if (state.boss !== null && state.boss.own[RUNNER_KEY] !== undefined) fought += 1;
    const wall = (state.field.barriers ?? []).filter((b) => b.what === WORD);
    for (const b of wall) seen.lain.add(b.id);
    for (const id of seen.lain) if (!seen.gone.has(id) && !wall.some((b) => b.id === id)) seen.gone.set(id, state.clock.tick);
    // RED CONTROL: while the Hart's fight stands and no disc has lain yet, the list holds no item with the word.
    if (seen.lain.size === 0 && fought > 0) {
      seen.beforeSteps += 1;
      seen.beforeItems += model.list(state, TICK_END).filter((it) => it.what === WORD).length;
    }
    const shown = wall.filter((b) => inView(state, b));
    const after = [...seen.gone].filter(([, tick]) => state.clock.tick > tick + SHOW_TICKS);
    if (shown.length > 0 || after.length > 0) {
      const list = model.list(state, TICK_END);
      if (shown.length > 0) seen.inViewSteps += 1;
      for (const b of shown) {
        if (b.shape.kind !== 'circle') continue;
        seen.read.add(b.id);
        const items = itemsOf(list, b.id);
        // 1. One item, at its place, of its size, with its word.
        if (items.length !== 1) { fault(`the disc ${b.id} at ${b.shape.x.toFixed(2)}, ${b.shape.y.toFixed(2)} has ${items.length} items of the look ${BARRIER} in the list`); continue; }
        const item = items[0]!;
        if (item.x !== b.shape.x || item.y !== b.shape.y) fault(`the disc ${b.id} is listed at ${item.x}, ${item.y}, not at ${b.shape.x}, ${b.shape.y}`);
        if (item.size !== b.shape.r) fault(`the disc ${b.id} is listed of the size ${item.size}, not ${b.shape.r}`);
        if (item.what !== WORD) fault(`the disc ${b.id} is listed with the word ${String(item.what)}`);
        // 2. It is laid, and every part of it is seen.
        const got = recorder();
        layItem(item, got.sink);
        if (!got.pictures.some(p => p.frame.startsWith('arena-la2/rim_'))) fault('missing painted thorn hedge');
        for (const p of got.pictures) {
          const along = (p.x-item.x)*Math.cos(p.rot) + (p.y-item.y)*Math.sin(p.rot);
          const across = (p.y-item.y)*Math.cos(p.rot) - (p.x-item.x)*Math.sin(p.rot);
          if (Math.hypot(Math.abs(along)+p.sx/2, Math.abs(across)+p.sy/2) > item.size)
            fault('painted thorn reaches beyond the solid disc');
        }
        const all = got.parts.length + got.pictures.length;
        if (all === 0) fault(`nothing is laid for the disc ${b.id}`);
        if (!got.parts.every((p) => p.alpha > 0)) fault(`a part of the disc ${b.id} is laid at no strength`);
        seen.laid += 1;
        seen.parts += all;
      }
      // 3. A disc that went is in the list no more once the scene's own show of its going is over.
      for (const [id] of after) {
        seen.checkedGone += 1;
        if (list.some((it) => it.kind === 'solid' && it.id === id && it.look === BARRIER)) { seen.lingered += 1; fault(`the disc ${id} is gone from the field and still in the list`); }
      }
    }
    if (fought > 0 && state.boss === null && seen.lain.size > 0 && seen.gone.size === seen.lain.size && [...seen.gone.values()].every((tick) => state.clock.tick > tick + SHOW_TICKS + 1)) break;
  }
  return seen;
}

describe('the Hart\'s wall is in the picture (the keeper\'s row O1547)', () => {
  for (const strong of [false, true]) {
    it(`${strong ? 'the strong form' : 'the first form'}: on the real loop every live disc of the Bramble Cutoff in the view is one item solid / barrier / bramble at its place, laid and seen; a disc that went is listed no more after its show`, { timeout: RIDE_MS }, () => {
      const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
      hold(pack);
      register('solid', BARRIER, WORD, paintBramble);
      let seen: Seen;
      try { seen = ride(strong); } finally {
        unregister('solid', BARRIER, WORD);
        drop(pack);
      }
      if (process.env.HART_WALL === 'all') console.log(`HART WALL strong ${strong}: discs lain ${seen.lain.size}, read in the view ${seen.read.size}, steps with a disc in the view ${seen.inViewSteps}, laid ${seen.laid} times with ${seen.parts} parts, gone ${seen.gone.size}, looked for after the show ${seen.checkedGone}, lingered ${seen.lingered}; before the first disc ${seen.beforeSteps} steps of the fight read, ${seen.beforeItems} items with the word`);
      expect(seen.faults).toEqual([]);
      // The ride saw what it is there to see: discs that lay, discs read in the view and laid, discs that went.
      expect(seen.lain.size).toBeGreaterThan(0);
      expect(seen.read.size).toBeGreaterThan(0);
      expect(seen.laid).toBeGreaterThan(0);
      expect(seen.parts).toBeGreaterThanOrEqual(seen.laid);
      expect(seen.gone.size).toBe(seen.lain.size);
      expect(seen.checkedGone).toBeGreaterThan(0);
      // RED CONTROL: the fight stood for steps with no disc, and the list held no item with the word then.
      expect(seen.beforeSteps).toBeGreaterThan(0);
      expect(seen.beforeItems).toBe(0);
    });
  }
});
