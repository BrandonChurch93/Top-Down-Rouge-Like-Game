// The moment of a body on the scene's item, for a painter of src/world/ (src/contracts/world.ts, WorldItem:
// speed, since, hitAt, deadAt; kit/REQUESTS.md R1, step 2; the bodies painter's asks 2 to 6): a living body
// says how fast it goes, since when it is on screen and when it was last hit; a body that died stays listed,
// for a painter alone, for the longest death of the plan's clip table; and a body turns by a dead zone and a
// hold counted in ticks. Every expected number is read from the data or from the made run itself.
import { afterEach, describe, expect, it } from 'vitest';
import type { WorldPainter } from '../../../src/contracts/world';
import { planTable, settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { BodyMoments, FIGHT_FORMS, deadBodyListedS, deadBodyListedTicks, deadFightBodyListedTicks, enemyTurnHoldS, facingDeadShare } from '../../../src/scenes/level/bodies';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { bodyLook } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { measuresTop } from '../../../src/scenes/level/measure';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy, madeRun, recorder } from './run';

let painted = false;
function paintBodies(painter: WorldPainter): void {
  register('enemy', ANY, ANY, painter);
  painted = true;
}
let burstPainted = false;
afterEach(() => {
  if (painted) unregister('enemy', ANY, ANY);
  painted = false;
  if (burstPainted) unregister('burst', ANY, ANY);
  burstPainted = false;
});

/** The steps of the made run a test rides: the run's own count (it kills a body every sixth step), no number of the game. */
const STEPS = 60;
/** The bodies' own items: the striking part of a stand-in laid over the knight (wind-up.test.ts) is none. */
const bodiesOf = (list: readonly DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'enemy' && it.windPart !== true);
const living = (list: readonly DrawItem[]): DrawItem[] => bodiesOf(list).filter((it) => it.deadAt === undefined);
const dead = (list: readonly DrawItem[]): DrawItem[] => bodiesOf(list).filter((it) => it.deadAt !== undefined);

/**
 * A long made-up run in one test (measured over 200 ms alone): the machine's time for it, under a loaded whole run
 * too (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own). No number of the game.
 */
const HEAVY_TEST_MS = 60_000;

describe('the moment of a body on the scene\'s item', () => {
  it('reads the death\'s listed time from the plan\'s clip table: the longest of its row, and the turn from the two settings', () => {
    const table = planTable('ENEMIES-behaviours').tables.find((t) => t.header[0] === 'Clip')!;
    const row = table.rows.find((r) => r[0] === 'Death')!;
    const lengths = row.slice(1).map((cell) => Number(/over ([0-9.]+) s/.exec(cell)![1]));
    expect(lengths.length).toBe(table.header.length - 1);
    for (const s of lengths) expect(deadBodyListedS()).toBeGreaterThanOrEqual(s);
    expect(lengths).toContain(deadBodyListedS());
    // An enemy's turn is the plan's own line (game-plan/ENEMIES-behaviours.md l.618; the lead's order of Dec 4,
    // 2026, 10:49 PM MT, point 2): its dead zone and its hold by the plan's two names. The lock of a wind-up
    // and a strike has its own file (enemy-mirror.test.ts).
    expect(facingDeadShare()).toBe(settingNumber('enemy_mirror_deadzone_share'));
    expect(enemyTurnHoldS()).toBe(settingNumber('enemy_mirror_hold_s'));
    expect(ticksOf(enemyTurnHoldS())).toBeGreaterThan(1);
  }, HEAVY_TEST_MS);

  it('lists a dead giant for its hitstop and its fall by the data\'s names, a dead boss for the lord\'s death where that is longer, and neither shorter than a regular\'s (R20, R21)', () => {
    // game-plan/ENEMIES-bosses.md l.223: "0.12 s of hitstop ... then the body falls and fades in 1.0 s"; l.231:
    // "the four keys take 0.25 s each of the 1.0 s fall": the three names of R21, read and never typed.
    // The painter of the big bodies counts each in whole ticks (src/world/bodies/big/plan.ts): so the sum of the two.
    const fall = ticksOf(settingNumber('boss_death_hitstop_s')) + ticksOf(settingNumber('boss_death_fall_s'));
    const regular = ticksOf(deadBodyListedS());
    expect(settingNumber('boss_death_fall_s') / settingNumber('boss_death_key_s')).toBe(Math.round(settingNumber('boss_death_fall_s') / settingNumber('boss_death_key_s')));
    expect(deadFightBodyListedTicks('giant')).toBe(Math.max(fall, regular));
    expect(deadFightBodyListedTicks('boss')).toBe(Math.max(fall, ticksOf(settingNumber('lord_death_s')), regular));
    for (const form of FIGHT_FORMS) expect(deadFightBodyListedTicks(form), form).toBeGreaterThan(regular);
    // A giant's listing ends with its own death, short of the lord's.
    expect(deadFightBodyListedTicks('giant')).toBeLessThan(deadFightBodyListedTicks('boss'));
    const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    const forms = [...new Set(state.enemies.map((e) => e.form))];
    for (const form of FIGHT_FORMS) expect(forms, form).toContain(form);
    expect(forms.some((form) => !FIGHT_FORMS.includes(form))).toBe(true);
    const moments = new BodyMoments();
    const tick = state.clock.tick;
    for (const form of forms) {
      const body = state.enemies.find((e) => e.form === form)!;
      const dead = moments.killed(body.id, tick, body.pos.x, body.pos.y, body, state.rider.pos.x)!;
      const ticks = FIGHT_FORMS.includes(form) ? deadFightBodyListedTicks(form) : ticksOf(deadBodyListedS());
      expect(deadBodyListedTicks(form), form).toBe(ticks);
      expect([dead.form, dead.at, dead.until], form).toEqual([form, tick, tick + ticks]);
    }
  });

  it('keeps a dead boss on the list for a painter through the whole of its time, and the regular beside it for its own', () => {
    const asked = new Map<number, number>();
    paintBodies((item) => {
      const it = item as DrawItem;
      if (it.deadAt !== undefined) asked.set(it.id, (asked.get(it.id) ?? 0) + 1);
    });
    const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    const model = new SceneModel();
    model.tick(state, []);
    const boss = state.enemies.find((e) => e.form === 'boss')!;
    const plain = state.enemies.find((e) => !FIGHT_FORMS.includes(e.form) && e.form === 'regular')!;
    const weapon = state.meta.start.loadout.starter;
    state.clock.tick++;
    const at = state.clock.tick;
    const kills: SimEvent[] = [boss, plain].map((e) => ({ type: 'enemyKilled', tick: at, id: e.id, body: e.body, form: e.form, weapon, credit: true, pos: { ...e.pos } }));
    boss.gone = true;
    plain.gone = true;
    model.tick(state, kills);
    state.enemies = state.enemies.filter((e) => !e.gone);
    const long = deadBodyListedTicks('boss');
    const short = deadBodyListedTicks('regular');
    expect(long).toBeGreaterThan(short);
    for (let n = 0; n <= long; n++) {
      const list = copy(model.list(state, 0));
      const here = (id: number): DrawItem | undefined => list.find((item) => item.kind === 'enemy' && item.id === id);
      expect(here(boss.id) !== undefined, `the boss, ${n} ticks dead`).toBe(n < long);
      expect(here(plain.id) !== undefined, `the regular, ${n} ticks dead`).toBe(n < short);
      if (n < long) {
        const item = here(boss.id)!;
        expect([item.deadAt, item.form, item.x, item.y]).toEqual([at, 'boss', boss.pos.x, boss.pos.y]);
        const rec = recorder();
        expect(layItem(item, rec.sink)).toBe(true);
      }
      state.clock.tick++;
      model.tick(state, []);
    }
    expect(asked.get(boss.id)).toBe(long);
  });

  it('says of a living body its speed, the tick it came on screen and the tick of its last unguarded hit', () => {
    const run = madeRun();
    const model = new SceneModel();
    const state = run.dev.state;
    const lastHit = new Map<number, number>();
    let hits = 0;
    let never = 0;
    state.enemies[0]!.onScreenTick = -1;
    const hidden = state.enemies[0]!.id;
    for (let n = 0; n < STEPS; n++) {
      const events = run.step();
      // Every other hit of the run is told as a guarded one: it leaves the body's last hit where it was.
      for (const e of events) {
        if (e.type !== 'enemyHit') continue;
        if (e.id % 2 === 0 && n % 2 === 0) e.guarded = true;
        else lastHit.set(e.id, e.tick);
      }
      for (const e of state.enemies) e.vel = { x: (e.pos.x - e.prev.x) * settingNumber('sim_step_hz'), y: (e.pos.y - e.prev.y) * settingNumber('sim_step_hz') };
      model.tick(state, events);
      for (const item of living(model.list(state, 0.5))) {
        const e = state.enemies.find((b) => b.id === item.id)!;
        expect(item.speed).toBe(Math.hypot(e.vel.x, e.vel.y));
        expect(item.since).toBe(e.id === hidden ? undefined : e.onScreenTick);
        expect(item.hitAt).toBe(lastHit.get(e.id));
        if (item.hitAt === undefined) never++; else hits++;
      }
    }
    // The run showed both: bodies with a hit behind them and bodies never hit.
    expect(hits).toBeGreaterThan(0);
    expect(never).toBeGreaterThan(0);
  });

  it('lists no dead body while no painter answers for it: the list is the one of the living, as before, and the burst is the death', () => {
    const run = madeRun();
    const model = new SceneModel();
    let kills = 0;
    let bursts = 0;
    for (let n = 0; n < STEPS; n++) {
      const events = run.step();
      kills += events.filter((e) => e.type === 'enemyKilled').length;
      model.tick(run.dev.state, events);
      const list = model.list(run.dev.state, 0.5);
      expect(dead(list)).toEqual([]);
      expect(living(list).length).toBeLessThanOrEqual(run.dev.state.enemies.length);
      bursts += list.filter((it) => it.kind === 'burst').length;
    }
    expect(kills).toBeGreaterThan(0);
    // With no painter the burst is the death: it was on the list.
    expect(bursts).toBeGreaterThan(0);
  });

  it('one step is one picture: a death is listed by the painters registered at the picture, not those registered when the body died', () => {
    // Two models ride one run, tick for tick. `late` is ticked with no painter of a body registered (a page
    // stepped with no picture between, its packs not yet in); `early` with one. Then each picture is taken
    // with the same painters for both: the two lists must be one list, the dead and the bursts with them.
    // THE NUMBERS' STACK IS OUT OF THIS TEST (numbersAsBefore, the switch the stack's sheet is made with): a
    // damage number is laid clear of the others ONCE, on the tick it is born, by the boxes the painters of
    // THAT tick lay (the lead's ruling of Dec 5, 2026, 2:55 PM MT; model.ts, stackNumbers: how high a number
    // starts over its body is its painter's, kit/REQUESTS.md R39), so that the stack is the ticks' and never
    // the pictures' pace. A number born while a body's painter was not yet in keeps the room it was born
    // with, and the one the cap let go stays gone: where two models are ticked under two sets of painters
    // their stacks are two, and with them the ids of the effects born after (a hit summed into a number of
    // one stack is a new number in the other). MEASURED with the stack in, Dec 5, 2026: places of numbers up
    // to 1.61 L apart from step 1, the ids one apart from step 17. The law of this test is the deaths'.
    // PICK (no line of the plan speaks of a pack that comes in during a ride; the app holds its packs before
    // the first tick, STATED): the stack is not laid again when a painter comes in. To undo: lay it at the picture.
    const painter: WorldPainter = (item, s) => { s.picture('test/body', item.x, item.y, item.size, item.size, 0, 0xffffff, 1); };
    const run = madeRun();
    const state = run.dev.state;
    const late = new SceneModel();
    const early = new SceneModel();
    late.numbersAsBefore = true;
    early.numbersAsBefore = true;
    const seen = { deadPainted: 0, burstsPainted: 0, deadBare: 0, burstsBare: 0 };
    for (let n = 0; n < STEPS; n++) {
      const events = run.step();
      late.tick(state, events);
      paintBodies(painter);
      early.tick(state, events);
      // The picture with the painter in.
      const paintedLate = copy(late.list(state, 0.5));
      expect(paintedLate, `step ${n}, painted`).toEqual(copy(early.list(state, 0.5)));
      seen.deadPainted += dead(paintedLate).length;
      seen.burstsPainted += paintedLate.filter((it) => it.kind === 'burst').length;
      // The picture with the painter gone again.
      unregister('enemy', ANY, ANY);
      painted = false;
      const bareLate = copy(late.list(state, 0.5));
      expect(bareLate, `step ${n}, bare`).toEqual(copy(early.list(state, 0.5)));
      seen.deadBare += dead(bareLate).length;
      seen.burstsBare += bareLate.filter((it) => it.kind === 'burst').length;
    }
    // The run did kill, and each picture was its painters': the dead and no burst with one, the burst and no dead with none.
    expect(seen.deadPainted).toBeGreaterThan(0);
    expect(seen.burstsPainted).toBe(0);
    expect(seen.deadBare).toBe(0);
    expect(seen.burstsBare).toBeGreaterThan(0);
  }, HEAVY_TEST_MS);

  it('lists a dead body for a painter, where it died, for the death\'s time and no longer, with no mark and no burst of the scene\'s over it', () => {
    const asked: DrawItem[] = [];
    paintBodies((item, s) => {
      // What the list hands the painter: a body's top is measured with a sink of its own, with a body that is not the state's (measure.ts, measuresTop).
      if (!measuresTop(s)) asked.push({ ...(item as DrawItem) });
      s.picture('test/body', item.x, item.y, item.size, item.size, 0, 0xffffff, 1);
    });
    const run = madeRun();
    const model = new SceneModel();
    const state = run.dev.state;
    const listed = ticksOf(deadBodyListedS());
    const listedOf = (form: string): number => deadBodyListedTicks(form as Enemy['form']);
    const kills: { id: number; tick: number; x: number; y: number; form: string; radius: number; seenFor: number }[] = [];
    for (let n = 0; n < STEPS; n++) {
      // The body the run kills next is its last: what the scene must remember of it is read before it goes.
      const before = state.enemies[state.enemies.length - 1]!;
      const radius = before.radius;
      const events = run.step();
      for (const e of events) if (e.type === 'enemyKilled') kills.push({ id: e.id, tick: e.tick, x: e.pos.x, y: e.pos.y, form: e.form, radius, seenFor: 0 });
      model.tick(state, events);
      const list = copy(model.list(state, 0.5));
      const now = state.clock.tick;
      for (const item of dead(list)) {
        const kill = kills.find((k) => k.id === item.id)!;
        expect(kill).toBeDefined();
        expect(item.deadAt).toBe(kill.tick);
        expect(now).toBeLessThan(kill.tick + listedOf(kill.form));
        expect([item.x, item.y, item.size, item.form, item.speed]).toEqual([kill.x, kill.y, kill.radius, kill.form, 0]);
        kill.seenFor++;
        // The scene lays the painter's parts and nothing of its own over a dead body, whatever its form.
        const rec = recorder();
        expect(layItem({ ...item, form: 'elite', value: 0.5 }, rec.sink)).toBe(true);
        expect(rec.parts).toEqual([]);
        expect(rec.pictures.length).toBe(1);
      }
      // The dead lie under the living: every dead body is listed before the first living one.
      const order = bodiesOf(list).map((item) => item.deadAt !== undefined);
      expect(order.lastIndexOf(true)).toBeLessThan(order.indexOf(false) < 0 ? order.length : order.indexOf(false));
      // The painter's death is the whole death: the scene lays no burst of its own for a body a painter answers for.
      expect(list.filter((item) => item.kind === 'burst')).toEqual([]);
      // A body is on the list once: dead or living.
      expect(new Set(bodiesOf(list).map((item) => item.id)).size).toBe(bodiesOf(list).length);
    }
    expect(kills.length).toBeGreaterThan(1);
    // A death that began and ended inside the ride and stayed in the view was listed on every tick of its time.
    const whole = kills.filter((k) => k.seenFor > 0 && k.tick + listedOf(k.form) <= state.clock.tick);
    expect(whole.length).toBeGreaterThan(0);
    expect(Math.max(...whole.filter((k) => listedOf(k.form) === listed).map((k) => k.seenFor))).toBe(listed);
    for (const k of whole) expect(k.seenFor).toBeLessThanOrEqual(listedOf(k.form));
    // The painter was handed the dead body itself: its death's tick, and no speed.
    expect(asked.length).toBeGreaterThan(0);
    for (const item of asked) expect([item.deadAt !== undefined, item.speed]).toEqual([true, 0]);
  });

  it('lists a burst a painter answers for at every death, beside a painted body too: one a kill, the body its look and its form the form (R16), the blow\'s way its angle (R15)', () => {
    const asked: DrawItem[] = [];
    paintBodies(() => {});
    register('burst', ANY, ANY, (item) => { asked.push({ ...(item as DrawItem) }); });
    burstPainted = true;
    const run = madeRun();
    const model = new SceneModel();
    const state = run.dev.state;
    const kills = new Map<string, string>();
    const seen = new Map<string, string>();
    for (let n = 0; n < STEPS; n++) {
      const events = run.step();
      // The blow's way: from the rider, where he stands at the kill's tick, to the place of the death.
      for (const e of events) if (e.type === 'enemyKilled') kills.set(`${e.pos.x} ${e.pos.y}`, `${bodyLook(e.body).id} ${e.form} ${Math.atan2(e.pos.y - state.rider.pos.y, e.pos.x - state.rider.pos.x)}`);
      model.tick(state, events);
      const list = copy(model.list(state, 0.5));
      for (const item of list.filter((it) => it.kind === 'burst')) {
        // The same at every tick of its life: the burst keeps what it was born with.
        seen.set(`${item.x} ${item.y}`, `${item.look} ${item.form} ${item.angle}`);
        // The painter's parts and nothing of the scene's: no stand-in ring.
        const rec = recorder();
        expect(layItem(item, rec.sink)).toBe(true);
        expect(rec.parts).toEqual([]);
      }
      // The dead body is listed beside it, as with no painter of the burst.
      if (events.some((e) => e.type === 'enemyKilled')) expect(dead(list).length).toBeGreaterThan(0);
    }
    expect(kills.size).toBeGreaterThan(1);
    expect([...seen]).toEqual([...kills]);
    expect(asked.length).toBeGreaterThan(0);
    // The painter got the same words on the contract's item.
    for (const item of asked) expect([...kills.values()]).toContain(`${item.look} ${item.form} ${item.angle}`);
  });

  it('turns a body by a dead zone and a hold, counted in ticks', () => {
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state: State = dev.state;
    const model = new SceneModel();
    const body: Enemy = state.enemies[0]!;
    const share = facingDeadShare();
    const hold = ticksOf(enemyTurnHoldS());
    const none: SimEvent[] = [];
    const facing = (): number => model.list(state, 0).find((it) => it.kind === 'enemy' && it.id === body.id)!.facing;
    const step = (vx: number, vy: number): number => {
      state.clock.tick++;
      body.vel = { x: vx, y: vy };
      model.tick(state, none);
      return facing();
    };
    // The first look: the way it moves.
    expect(step(1, 0)).toBe(1);
    // Straight down the screen, its sideways speed crossing zero on every tick inside the dead zone: it keeps its side.
    for (let n = 0; n < 4 * hold; n++) expect(step((n % 2 === 0 ? -1 : 1) * share / 2, 1)).toBe(1);
    // Clearly to the left: it turns on that tick (its last turn is longer ago than the hold).
    expect(step(-1, 1)).toBe(-1);
    // Clearly to the right on the next tick: held for the hold's ticks, then it turns.
    for (let n = 1; n < hold; n++) expect(step(1, 0)).toBe(-1);
    expect(step(1, 0)).toBe(1);
    // Thrown from side to side on every tick, it turns once a hold and no more often.
    let turns = 0;
    let last = facing();
    const ride = 6 * hold;
    for (let n = 0; n < ride; n++) {
      const now = step(n % 2 === 0 ? -1 : 1, 0);
      if (now !== last) turns++;
      last = now;
    }
    expect(turns).toBeGreaterThan(0);
    expect(turns).toBeLessThanOrEqual(ride / hold);
    // Standing, it looks to the rider; a rider nearly straight above or under it does not turn it.
    for (let n = 0; n < hold; n++) step(0, 0);
    state.rider.pos = { x: body.pos.x + 1, y: body.pos.y };
    expect(step(0, 0)).toBe(1);
    for (let n = 0; n < hold; n++) step(0, 0);
    state.rider.pos = { x: body.pos.x - share / 2, y: body.pos.y + 1 };
    expect(step(0, 0)).toBe(1);
    state.rider.pos = { x: body.pos.x - 1, y: body.pos.y };
    expect(step(0, 0)).toBe(-1);
  });

  it('faces a body the way its owner tells over the way it moves (Enemy.facing), by the same dead zone and hold; a told way of no length is not told', () => {
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state: State = dev.state;
    const body: Enemy = state.enemies[0]!;
    const share = facingDeadShare();
    const hold = ticksOf(enemyTurnHoldS());
    const none: SimEvent[] = [];
    // A model never ticked with the state: the told way's side, against the way it moves and against the rider's side.
    for (const side of [1, -1] as const) {
      body.vel = { x: -side, y: 0 };
      state.rider.pos = { x: body.pos.x - side, y: body.pos.y };
      body.facing = { x: side, y: 0 };
      const fresh = new SceneModel();
      expect(fresh.list(state, 0).find((it) => it.kind === 'enemy' && it.id === body.id)!.facing).toBe(side);
      // Told straight up the screen, or a way of no length: the way it moves.
      for (const way of [{ x: 0, y: -1 }, { x: 0, y: 0 }]) {
        body.facing = way;
        expect(new SceneModel().list(state, 0).find((it) => it.kind === 'enemy' && it.id === body.id)!.facing, JSON.stringify(way)).toBe(-side);
      }
    }
    const model = new SceneModel();
    const facing = (): number => model.list(state, 0).find((it) => it.kind === 'enemy' && it.id === body.id)!.facing;
    const step = (fx: number, fy: number, vx: number): number => {
      state.clock.tick++;
      body.facing = { x: fx, y: fy };
      body.vel = { x: vx, y: 0 };
      model.tick(state, none);
      return facing();
    };
    // It walks left the whole test through and is told to face right: right.
    expect(step(1, 0, -1)).toBe(1);
    for (let n = 0; n < hold; n++) expect(step(1, 0, -1)).toBe(1);
    // Told nearly straight down, its sideways part inside the dead zone: it keeps its side, whatever it walks.
    const lean = share / 2;
    const down = Math.sqrt(1 - lean * lean);
    for (let n = 0; n < 2 * hold; n++) expect(step(-lean, down, -1)).toBe(1);
    // Told clearly left: it turns on that tick; told right on the next: held for the hold's ticks.
    expect(step(-1, 0, 1)).toBe(-1);
    for (let n = 1; n < hold; n++) expect(step(1, 0, 1)).toBe(-1);
    expect(step(1, 0, 1)).toBe(1);
    // No longer told: the way it moves, as before the field.
    for (let n = 0; n < hold; n++) step(1, 0, 1);
    state.clock.tick++;
    delete body.facing;
    body.vel = { x: -1, y: 0 };
    model.tick(state, none);
    expect(facing()).toBe(-1);
  });

  it('gives the same facing at any share between two ticks, and to a state it was never ticked with the plain look', () => {
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const model = new SceneModel();
    model.tick(dev.state, []);
    // By the body's id: the list's order is by each body's y at that share.
    const at = (alpha: number): [number, number][] => living(model.list(dev.state, alpha)).map((item): [number, number] => [item.id, item.facing]).sort((p, q) => p[0] - q[0]);
    expect(at(0)).toEqual(at(0.5));
    expect(at(0.5)).toEqual(at(1));
    // A model that was shown no tick of this state: each body looks the way it moves, or to the rider.
    const fresh = new SceneModel();
    for (const item of living(fresh.list(dev.state, 0))) {
      const e = dev.state.enemies.find((b) => b.id === item.id)!;
      const toward = e.vel.x !== 0 ? e.vel.x : dev.state.rider.pos.x - e.pos.x;
      expect(item.facing).toBe(toward < 0 ? -1 : 1);
    }
  });
});
