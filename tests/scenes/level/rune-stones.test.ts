// THE RUNE STONES' TWO LINES (the effects' painter's ask of Dec 6, 2026, 2:47 AM MT; the scene's order by the
// lead's mail of 3:15 AM MT; kinds.ts, RING_STONE_BOUNCE):
// (A) the rules' event `weaponFired` of the weapon `rune_stones` with the beat `bounce` makes one item `ring`
//     of the look `stoneBounce` at the event's place, listed for the scene's spark life and no longer;
// (B) a weapon's shape with `flight` whose shape is a circle says the way of its last step in `angle`
//     (atan2(dy, dx)) and the step's length in L in `size2`; 0 and 0 where the scene has not seen it move (its
//     first tick), and on a circle with no `flight`.
// RED before the row: no item for the bounce; `angle` and `size2` 0 on every circle.
// (C) THE WAY OF A BOUNCE (T55; the lead's yes of Dec 6, 2026, 5:41 PM MT, "the angle and size2 of stoneBounce
//     from weaponFired.way, red first"; src/contracts/world.ts, the sentence at the look `stoneBounce`: "`angle`
//     the stone's NEW way ... `size2` 1 where `angle` is told, `size2` 0 and `angle` 0 where it is not ...
//     `stateSince` the bounce's tick"; the effects' painter's lines of 5:36 PM and 5:48 PM MT): the ring says
//     the event's `way` (src/sim/contract/events.ts, weaponFired) and that it is told; a bounce whose event
//     tells none says 0 and not told; either says the tick of the bounce.
//     RED before the row: `angle` 0 and `size2` 0 on every such ring, no `stateSince`.
// (E) HOW FAR A STONE HAS FLOWN SINCE ITS TURN (T55; the lead's yes of Dec 6, 2026, 6:34 PM MT: "build arc =
//     WeaponShape.sinceTurn, 0 where absent, red first"; src/contracts/world.ts, at `shape`: "on a flown circle
//     `arc` how far it has flown since its way last turned, in L, to its place on this tick
//     (WeaponShape.sinceTurn ..., handed on as the rules say it)"): the item's `arc` is the shape's own word
//     at every picture, and 0 on a circle of no flight whatever it says.
//     NOT TOLD IS BELOW 0 (kit/REQUESTS.md R229; the lead's sc194 of Dec 10, 2026, 8:51 PM MT; the contract's
//     sentence at the contract builder's 82078d3f, src/contracts/world.ts l.526 to l.532: "`arc` 0 on a flown
//     circle: nought, the tick of a turn or of the release, and no trace is laid behind it on that tick.
//     `arc` below 0 on a flown circle: not told (its shape says no `sinceTurn`), and the trace is then drawn
//     as before the word; a circle of no flight carries 0 in `arc`, as before the word"): a flown circle
//     whose shape says none says an `arc` below 0, and 0 is said at a turn alone.
//     RED before the row: `arc` 0 on every circle. RED before R229: `arc` 0 on a flown circle that says none.
// (D) the same against the weapon's REAL rules (the weapons' own bed, tests/sim/weapons/helper.ts): every bounce
//     the stones make in a stone's life, one that tells a way and one that tells none.
// The state is the scene's demo state; every length is the knight's radius, every time a named one. Neither
// line reads the view: the bed is laid at no view by name. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import type { SimEvent, State, WeaponShape } from '../../../src/sim/contract/index';
import { runeStones } from '../../../src/sim/weapons/rune_stones';
import { weapons } from '../../../src/sim/weapons/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { RING_LOOKS, RING_STONE_BOUNCE, RUNE_STONES_BOUNCE, RUNE_STONES_LOOK, WAY_NOT_TOLD, WAY_TOLD, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { SceneModel } from '../../../src/scenes/level/model';
import { casesOf } from '../../../src/scenes/level/table';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';
import { bound, checkRows, forward, still, weaponFixture } from '../../sim/weapons/helper';
import { lordRide } from '../../sim/boss/lords/union-ride';
import { made, put } from '../../sim/weapons/made_loop';
import { factsOf } from '../../../src/sim/weapons/recipes';

it('finishes the Wyrd fan at contact before its returns while riding across the line', () => {
  const id = RUNE_STONES_LOOK, facts = factsOf(id)!;
  const run = made('LA1.5', { id, rank: settingNumber('rank_cap'), form: 'base' }, { poolUnlocks: [id] });
  const { state, ctx } = run.sim;
  run.modules.cards.grant(state, ctx, facts.relic);
  run.modules.weapons.applyRecipe(state, ctx, run.modules.weapons.readyRecipes(state, ctx)[0]!);
  const scene = new SceneModel();
  const origin = { ...state.rider.pos };
  const foe = put(run, 'enemy_la1_boar_raider', { x: origin.x + 2.6, y: origin.y }, 100);
  foe.spawnTick = foe.onScreenTick = -100;
  foe.stunUntil = ctx.ticks(2);
  let lead: number | undefined, struck = false;
  for (let i = 0; i < ctx.ticks(1); i++) {
    const { events } = run.sim.step([{ type: 'face', side: 1, x: 1000, y: 0 },
      { type: 'steer', x: 0, y: lead === undefined ? 0 : 1000 }]);
    scene.tick(state, events);
    const rows = scene.list(state, 1);
    if (lead === undefined) {
      const fan = rows.filter(q => q.look === id && q.shape === 'circle');
      if (!fan.length) continue;
      expect(fan).toHaveLength(3);
      lead = fan.find(q => Math.abs(q.y - origin.y) < 1e-6)!.id;
    }
    const hit = events.find(e => e.type === 'enemyHit' && e.id === foe.id && e.weapon === id && e.arrowWay === 0);
    if (!hit) continue;
    expect(state.rider.pos.y).toBeGreaterThan(origin.y);
    if (struck) {
      expect(rows.some(q => q.look === RING_STONE_BOUNCE && q.state === 'return')).toBe(true);
      return;
    }
    const spent = rows.find(q => q.look === id && q.id === lead)!;
    expect(spent.endAt).toBeDefined();
    expect(spent.y).toBeCloseTo(origin.y);
    expect(foe.pos.x - spent.x).toBeLessThanOrEqual(foe.hurtRadius + spent.size);
    struck = true;
  }
  throw Error('Missing Wyrd return');
});

it('keeps the two launched stones and their bounce hits plain until the first Wyrd fan', () => {
  const id = RUNE_STONES_LOOK, facts = factsOf(id)!;
  const run = made('LA1.5', { id, rank: settingNumber('rank_cap'), form: 'base' }, { poolUnlocks: [id] });
  const { state, ctx } = run.sim;
  run.modules.cards.grant(state, ctx, facts.relic);
  const scene = new SceneModel();
  scene.setDamageNumbers('big_hits');
  const step = (inputs: Parameters<typeof run.sim.step>[0] = []) => {
    const { events } = run.sim.step(inputs);
    scene.tick(state, events);
    return events;
  };
  const fan = () => state.shapes.filter(s => s.weapon === id && s.flight);
  for (let i = 0; i < ctx.ticks(1) && !fan().length; i++) step();
  const old = fan().map(s => s.id);
  expect(old).toHaveLength(2);
  run.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  step();
  for (let i = 0; i < ctx.ticks(5); i++) {
    const chest = state.run.overlay;
    if (chest?.kind !== 'chest') break;
    if (state.run.gateTick < chest.inputFrom) step();
    else if (chest.stage === 'reveal') step([{ type: 'skip' }]);
    else if (chest.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: facts.evolvedId }]);
    else step([{ type: 'prompt', prompt: 'chestCollect' }]);
  }
  expect(state.build.weapons[0]?.form).toBe('evolved');
  expect(fan().map(s => s.id)).toEqual(old);
  state.build.derived.critChancePct = 0;
  const first = put(run, 'enemy_la1_boar_raider', { x: 3, y: 0 }, 100);
  const second = put(run, 'enemy_la1_boar_raider', { x: 3, y: 1.6 }, 100);
  const contacts = new Set<number>();
  let returned = false;
  for (let i = 0; i < ctx.ticks(2); i++) {
    const events = step();
    const rows = scene.list(state, 1);
    if (fan().some(s => s.form === 'evolved')) {
      expect(fan()).toHaveLength(settingNumber('w_runestones_count_evolved'));
      expect(contacts).toEqual(new Set([first.id, second.id]));
      expect(returned).toBe(true);
      return;
    }
    for (const e of events) {
      if (e.type === 'weaponFired' && e.weapon === id && e.beat === 'bounce') {
        expect(e.form).toBe('base');
        if (e.way === undefined) returned = true;
        else expect(rows).toContainEqual(expect.objectContaining({ look: RING_STONE_BOUNCE, angle: e.way }));
      }
      if (e.type !== 'enemyHit' || e.weapon !== id) continue;
      contacts.add(e.id);
      expect(rows.filter(r => r.kind === 'number').map(r => r.value)).toEqual([]);
      expect(e.castForm).toBe('base');
    }
  }
  throw Error('No Wyrd cast after Collect');
});

it('keeps the incoming Wyrd Stone bearing on a lethal second contact while riding', () => {
  const ride = lordRide(1, 1);
  const { state, sim, ctx, slot } = ride;
  state.build.weapons = [{ ...slot, item: RUNE_STONES_LOOK, form: 'evolved', rank: settingNumber('rank_cap'), own: {} }];
  weapons.rebuild(state, ctx);
  const model = new SceneModel();
  const steer = { x: state.rider.pos.x + 5, y: state.rider.pos.y };
  const step = () => {
    const start = ride.events.length;
    ride.step(steer);
    const events = ride.events.slice(start);
    model.tick(state, events);
    return events;
  };
  for (let i = 0; i < ctx.ticks(1) && !state.shapes.some(s => s.weapon === RUNE_STONES_LOOK); i++) step();
  const origin = { ...state.rider.pos };
  const spawn = (dy: number) => sim.modules.enemies.spawn(state, ctx, {
    body: 'enemy_la1_camp_looter', form: 'helper', pos: { x: origin.x + 2, y: origin.y + dy }, hpMult: 1, hp: 1, slot: -1,
  });
  const first = spawn(0), second = spawn(1.5);
  let bearing: number | undefined;
  for (let i = 0; i < ctx.ticks(1); i++) {
    const events = step();
    if (events.some(e => e.type === 'enemyKilled' && e.id === first.id && e.weapon === RUNE_STONES_LOOK)) {
      const turn = events.find(e => e.type === 'weaponFired' && e.weapon === RUNE_STONES_LOOK && e.beat === 'bounce');
      if (turn?.type === 'weaponFired') bearing = turn.way;
      expect(model.list(state, 0)).toContainEqual(expect.objectContaining({ look: RING_STONE_BOUNCE, angle: bearing }));
    }
    const kill = events.find(e => e.type === 'enemyKilled' && e.id === second.id && e.weapon === RUNE_STONES_LOOK);
    if (kill?.type !== 'enemyKilled') continue;
    expect(state.rider.pos.x).toBeGreaterThan(origin.x);
    expect(bearing).toBeDefined();
    const items = model.list(state, 0);
    for (const kind of ['spark', 'burst']) {
      const contact = items.find(it => it.kind === kind && it.x === kill.pos.x && it.y === kill.pos.y);
      expect(contact?.angle, kind).toBeCloseTo(bearing!);
    }
    return;
  }
  throw new Error('Missing lethal Wyrd Stone follow-up');
});

/** A made-up run that reads no file: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
const R = riderRadius();
/** A lone foe's place ahead of the knight: half a bounce's reach, as the weapons' own bed lays it (rune_stones_way.test.ts). */
const REACH_HALF = settingNumber('w_runestones_bounce_reach_L') / [R, R].length;
/** The weapon's real rules ride its files: the machine's time for it (the lead's rule 1 of T37). */
const REAL_MS = 240_000;
/** The ids of the shapes laid here. */
const ID = { stone: 1, still: 2, notFlown: 3 } as const;

type Fired = Extract<SimEvent, { type: 'weaponFired' }>;

function bed(): { state: State; model: SceneModel; events: SimEvent[] } {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
  dev.state.shapes = [];
  return { state: dev.state, model: new SceneModel(), events: dev.events };
}

const bounces = (list: DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'ring' && it.look === RING_STONE_BOUNCE);

describe('the Rune Stones\' two lines', () => {
  it('the look is the weapon\'s own words: the data\'s id and the rules\' beat', () => {
    expect(RUNE_STONES_LOOK).toBe(runeStones.id);
    // A look of its own on the kind `ring`, in no list another part's test holds equal to its own.
    expect(RING_LOOKS).not.toContain(RING_STONE_BOUNCE);
    expect(casesOf('ring').map(([look]) => look)).toContain(RING_STONE_BOUNCE);
  }, TEST_MS);

  it('(A) a bounce of a stone is one ring of the look `stoneBounce` at the event\'s place, for the scene\'s spark life; no other beat and no other weapon makes one', () => {
    const { state, model, events } = bed();
    model.tick(state, events);
    expect(bounces(copy(model.list(state, 0)))).toEqual([]);
    const pos = { x: state.rider.pos.x + R, y: state.rider.pos.y - R };
    const fired = (weapon: string, beat: Fired['beat']): Fired => ({ type: 'weaponFired', tick: state.clock.tick, slot: 0, weapon, form: 'base', beat, pos: { ...pos } });
    // RED CONTROLS: the stones' other beat, and a bounce of another weapon.
    state.clock.tick++;
    model.tick(state, [fired(RUNE_STONES_LOOK, 'end'), fired(state.meta.start.loadout.starter, RUNE_STONES_BOUNCE)]);
    expect(bounces(copy(model.list(state, 0)))).toEqual([]);
    state.clock.tick++;
    const born = state.clock.tick;
    model.tick(state, [fired(RUNE_STONES_LOOK, RUNE_STONES_BOUNCE)]);
    const life = ticksOf(LIFE_S.spark);
    expect(life).toBeGreaterThan(0);
    // Listed on every tick of a spark's life, at the event's place, and on none after: the loop's bound is that life.
    for (let age = 0; age <= life; age++) {
      const got = bounces(copy(model.list(state, 0)));
      if (age < life) {
        expect(got.length, `age ${age}`).toBe(1);
        expect(got[0]!.x, `age ${age}`).toBe(pos.x);
        expect(got[0]!.y, `age ${age}`).toBe(pos.y);
        expect(got[0]!.t, `age ${age}`).toBeCloseTo(age / life, 9);
        // This event tells no way: 0 (the way of one that tells it: test (C)).
        expect(got[0]!.angle, `age ${age}`).toBe(0);
      } else {
        expect(got, `age ${age}: the ring is gone`).toEqual([]);
      }
      expect(state.clock.tick).toBe(born + age);
      state.clock.tick++;
      model.tick(state, []);
    }
  }, TEST_MS);

  it('(B) a circle in flight says the way and the length of its last step; one not yet seen to move, one that stands and one with no flight say 0 and 0', () => {
    const { state, model, events } = bed();
    const { x, y } = state.rider.pos;
    const tick = state.clock.tick;
    const shape = (id: number, flight: boolean): WeaponShape => ({
      id, slot: 0, weapon: RUNE_STONES_LOOK, form: 'base', from: tick, until: tick + ticksOf(1), phase: 'live',
      ...(flight ? { flight: true as const } : {}), shape: { kind: 'circle', x, y, r: R },
    });
    state.shapes.push(shape(ID.stone, true), shape(ID.still, true), shape(ID.notFlown, false));
    model.tick(state, events);
    const of = (id: number): DrawItem => copy(model.list(state, 0)).find((it) => it.kind === 'shape' && it.id === id)!;
    // The first tick: nothing seen of its move.
    for (const id of [ID.stone, ID.still, ID.notFlown]) {
      expect(of(id).angle, `shape ${id}, first tick`).toBe(0);
      expect(of(id).size2, `shape ${id}, first tick`).toBe(0);
    }
    // The steps: one way a quarter, each a length of the knight's radius; the fourth is the same way again at half the length.
    const steps = [{ dx: R, dy: 0 }, { dx: 0, dy: R }, { dx: -R, dy: -R }, { dx: -R / 2, dy: -R / 2 }];
    for (const [n, step] of steps.entries()) {
      state.clock.tick++;
      for (const id of [ID.stone, ID.notFlown]) {
        const s = state.shapes.find((sh) => sh.id === id)!.shape as { x: number; y: number };
        s.x += step.dx;
        s.y += step.dy;
      }
      model.tick(state, []);
      const stone = of(ID.stone);
      expect(stone.angle, `step ${n}`).toBeCloseTo(Math.atan2(step.dy, step.dx), 9);
      expect(stone.size2, `step ${n}`).toBeCloseTo(Math.hypot(step.dx, step.dy), 9);
      // Between two ticks the item says the same step: the way and the length are the step's, not the picture's.
      const mid = copy(model.list(state, 0.5)).find((it) => it.kind === 'shape' && it.id === ID.stone)!;
      expect(mid.angle, `step ${n}, between two ticks`).toBeCloseTo(stone.angle, 9);
      expect(mid.size2, `step ${n}, between two ticks`).toBeCloseTo(stone.size2, 9);
      // RED CONTROLS: a stone that stands, and a circle that moved with no `flight`.
      for (const id of [ID.still, ID.notFlown]) {
        expect(of(id).angle, `shape ${id}, step ${n}`).toBe(0);
        expect(of(id).size2, `shape ${id}, step ${n}`).toBe(0);
      }
    }
  }, TEST_MS);

  it('(C) the ring of a bounce says the way its event tells and that it is told; a bounce that tells none says 0 and not told; each says the tick of the bounce', () => {
    const { state, model, events } = bed();
    model.tick(state, events);
    const pos = { x: state.rider.pos.x + R, y: state.rider.pos.y - R };
    // Ways of the bed, no number of the game: up and to the left; straight to the right, which is 0 and is TOLD.
    const ways = [Math.atan2(-R, -R), Math.atan2(0, R)];
    expect(ways[1]).toBe(0);
    for (const way of ways) {
      state.clock.tick++;
      const born = state.clock.tick;
      const told: Fired = { type: 'weaponFired', tick: born, slot: 0, weapon: RUNE_STONES_LOOK, form: 'base', beat: RUNE_STONES_BOUNCE, pos: { ...pos }, way };
      // RED CONTROL: the same bounce a knight's length off with no way in its event.
      const mute: Fired = { type: 'weaponFired', tick: born, slot: 0, weapon: RUNE_STONES_LOOK, form: 'base', beat: RUNE_STONES_BOUNCE, pos: { x: pos.x + R, y: pos.y } };
      model.tick(state, [told, mute]);
      // At the tick and between two ticks: the way is the event's, not the picture's.
      for (const alpha of [0, 0.5]) {
        const got = bounces(copy(model.list(state, alpha))).filter((it) => it.stateSince === born);
        const [withWay] = got.filter((it) => it.x === pos.x);
        const [without] = got.filter((it) => it.x === mute.pos.x);
        expect(got.length, `way ${way}, alpha ${alpha}: the two rings of this tick say its tick`).toBe([told, mute].length);
        expect(withWay!.angle, `way ${way}, alpha ${alpha}`).toBe(way);
        expect(withWay!.size2, `way ${way}, alpha ${alpha}: told`).toBe(WAY_TOLD);
        expect(without!.angle, `no way, alpha ${alpha}`).toBe(0);
        expect(without!.size2, `no way, alpha ${alpha}: not told`).toBe(WAY_NOT_TOLD);
      }
    }
    expect(WAY_TOLD).not.toBe(WAY_NOT_TOLD);
  }, TEST_MS);

  it('(D) by the weapon\'s real rules: every bounce of a stone\'s life is a ring that says the event\'s way where it tells one, and not told where it tells none', () => {
    const row = checkRows(RUNE_STONES_LOOK)[0]!;
    // Two beds: no foe (every turn is at the box's edge and tells a way), and one lone foe ahead (the stone's
    // return on a lone target tells none: the weapons' builder's PICK, src/sim/weapons/rune_stones.ts).
    const seen = { told: 0, notTold: 0 };
    const regular = bed().state.enemies.find((e) => e.form === 'regular')!.body;
    for (const lone of [false, true]) {
      const fx = weaponFixture(RUNE_STONES_LOOK, row.rank, row.form);
      if (lone) {
        // The weapons' still body has a name of that bed alone: the scene is given a body of the bestiary to list.
        const foe = still(fx, forward(fx).x * REACH_HALF, forward(fx).y * REACH_HALF);
        foe.body = regular;
      }
      const model = new SceneModel();
      const turn = bound(fx);
      const step = (): void => {
        fx.ctx.takeEvents();
        weapons.fire(fx.state, fx.ctx);
        const fired = fx.ctx.takeEvents();
        model.tick(fx.state, fired);
        const rings = bounces(copy(model.list(fx.state, 0)));
        for (const e of fired) {
          if (e.type !== 'weaponFired' || e.weapon !== RUNE_STONES_LOOK || e.beat !== RUNE_STONES_BOUNCE) continue;
          const at = `lone foe ${lone}, the bounce at tick ${e.tick}, (${e.pos.x}, ${e.pos.y})`;
          const mine = rings.filter((it) => it.stateSince === e.tick && it.x === e.pos.x && it.y === e.pos.y);
          expect(mine.length, `${at}: its ring, with its tick`).toBeGreaterThan(0);
          for (const it of mine) {
            if (e.way === undefined) {
              seen.notTold++;
              expect(it.size2, `${at}: not told`).toBe(WAY_NOT_TOLD);
              expect(it.angle, `${at}: no way made up`).toBe(0);
            } else {
              seen.told++;
              expect(it.size2, `${at}: told`).toBe(WAY_TOLD);
              expect(it.angle, `${at}: the event's way`).toBe(e.way);
            }
          }
        }
        fx.state.clock.tick += 1;
      };
      while (fx.slot.own['named'] === undefined && turn()) step();
      for (let i = fx.ctx.ticks(settingNumber('w_runestones_life_s')); i > 0; i--) step();
    }
    // Both kinds were met: the test holds what it says.
    expect(seen.told, 'a bounce that tells a way').toBeGreaterThan(0);
    expect(seen.notTold, 'a bounce that tells none').toBeGreaterThan(0);
  }, REAL_MS);

  it('(E) a circle in flight says in `arc` how far the rules say it has flown since its turn: 0 at a turn, below 0 where they say none (R229); a circle of no flight says 0', () => {
    const { state, model, events } = bed();
    const { x, y } = state.rider.pos;
    const tick = state.clock.tick;
    const shape = (id: number, flight: boolean): WeaponShape => ({
      id, slot: 0, weapon: RUNE_STONES_LOOK, form: 'base', from: tick, until: tick + ticksOf(1), phase: 'live',
      ...(flight ? { flight: true as const } : {}), shape: { kind: 'circle', x, y, r: R },
    });
    // ID.stone says its way since the turn; ID.still flies and says none (as every stone before the weapon writes it).
    state.shapes.push(shape(ID.stone, true), shape(ID.still, true), shape(ID.notFlown, false));
    const arcOf = (id: number, alpha: number): number => copy(model.list(state, alpha)).find((it) => it.kind === 'shape' && it.id === id)!.arc;
    const stone = state.shapes.find((sh) => sh.id === ID.stone)!;
    // Lengths of the bed, in the knight's radius: flown on, then nought at a turn, then on again.
    const flown = [R, R + R, 0, R / [R, R].length];
    model.tick(state, events);
    expect(arcOf(ID.stone, 0), 'no word yet: not told').toBeLessThan(0);
    for (const [n, far] of flown.entries()) {
      state.clock.tick++;
      stone.sinceTurn = far;
      // A circle of no flight that said the word (the rules' guard forbids it: shapes.ts, sinceTurnStrays) is read as none.
      state.shapes.find((sh) => sh.id === ID.notFlown)!.sinceTurn = far;
      (stone.shape as { x: number }).x += R;
      model.tick(state, []);
      // At the tick and between two ticks: the rules' word, handed on as they say it.
      for (const alpha of [0, 0.5]) {
        expect(arcOf(ID.stone, alpha), `step ${n}, alpha ${alpha}`).toBe(far);
        // A stone whose shape says none: not told, below 0 (R229). CONTROL: a circle of no flight, 0.
        expect(arcOf(ID.still, alpha), `step ${n}, alpha ${alpha}: no word`).toBeLessThan(0);
        expect(arcOf(ID.notFlown, alpha), `step ${n}, alpha ${alpha}: no flight`).toBe(0);
      }
    }
    // The word taken off again: not told, below 0.
    state.clock.tick++;
    delete stone.sinceTurn;
    model.tick(state, []);
    expect(arcOf(ID.stone, 0), 'the word taken off').toBeLessThan(0);
    // CONTROL: 0 is said at a turn alone, by the stone that says the word 0.
    state.clock.tick++;
    stone.sinceTurn = 0;
    model.tick(state, []);
    expect(arcOf(ID.stone, 0), 'a turn').toBe(0);
    expect(arcOf(ID.notFlown, 0), 'no flight').toBe(0);
  }, TEST_MS);
});
