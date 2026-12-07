// O722 (the lead's order of Dec 3, 2026, 8:33 PM MT; the contract's rev e58ffb5d, src/contracts/world.ts,
// WorldItem.picture): the model's row of a body says which picture of its Bestiary entry the body is drawn
// as. Absent = the first. A lord: the fight's phase. Every other body that is no regular: absent. The page
// draws the first picture until a painter has a further one, so nothing of the stand-ins is asked here.
// A REGULAR SAYS THE FURTHER PICTURE BY ITS OWN WORD (the lead's order of Dec 7, 2026, 9:40 AM MT: "pictureOf
// reads the own word of each body (Enemy.tougher, absent = plain) and no longer the number of the level ...;
// a body born plain stays drawn plain to its end, a body born tougher stays tougher"; the enemies builder's
// table, work/reports/enemies_builder.md at 40875ae1: from level 6 on the tougher forms arrive by the
// director's clock beside plain ones, and "a body is plain or tougher from its spawn to its end"). Before
// that order the scene asked the number of the level, and every regular of a level from `tier2_from_level`
// on was drawn tougher from its first step.
// Every expected number is read from the data, from the state or from the scene's own names; none is typed.
import { afterEach, describe, expect, it } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, enemyById, parseLevelId } from '../../../src/sim/contract/index';
import type { Bounds, Departure, Enemy, EnemyForm, SimEvent, Solid, State } from '../../../src/sim/contract/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { deadBodyListedTicks } from '../../../src/scenes/level/bodies';
import { FIRST_PICTURE, FURTHER_PICTURE, LORD_ROLE, MAP_GATE } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

const lines: [ItemKind, string, string][] = [];
function paint(kind: ItemKind, painter: WorldPainter): void {
  register(kind, ANY, ANY, painter);
  lines.push([kind, ANY, ANY]);
}
afterEach(() => {
  for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
});

/** A test's own limit, in milliseconds: demo states and lists, nothing rides the loop. */
const TEST_MS = 60_000;
/** The level from which a land's regulars can be of the tougher tier (game-plan/BALANCE.md l.958). */
const FROM = settingNumber('tier2_from_level');
/** The demo state on a level of its own land, at a view of 1 by name (no test of this file is about the view). */
function onLevel(level: number): { state: State; events: readonly SimEvent[] } {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
  const land = parseLevelId(dev.state.meta.start.level).land;
  dev.state.meta.start.level = `LA${land}.${level}`;
  return dev;
}
/** The last level of the demo state's land. */
function lastLevel(): number {
  const land = parseLevelId(demoScene(aspectOf(PHASE_1_WINDOWS[0])).state.meta.start.level).land;
  return Math.max(...levels.find((l) => l.number === land)!.levels.map((l) => l.level));
}
const bodiesOf = (list: readonly DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'enemy' && !it.windPart);

/** The body's own word of its tier, as the rules lay it at its spawn (Enemy.tougher: true, or absent = plain). */
function bear(e: Enemy, tougher: boolean): void {
  // STAND-IN CAST until the contract's word is under this branch (the contract builder's rev of Dec 7, 2026).
  const body = e as Enemy & { tougher?: true };
  if (tougher) body.tougher = true;
  else delete body.tougher;
}
/** The picture the scene owes a regular of that word. */
const owed = (tougher: boolean): number | undefined => (tougher ? FURTHER_PICTURE : undefined);
/** The levels the word is held on: the last before the tier's, the tier's first, the land's last. */
const heldOn = (): number[] => [FROM - 1, FROM, lastLevel()];
/** Plain and tougher, the two words a body can be born with. */
const WORDS = [false, true] as const;

interface Bed { state: State; model: SceneModel; body: Enemy }
/** A demo state on `level` with one living regular of it born with the word `tougher`, not yet looked at. */
function bedOf(level: number, tougher: boolean): Bed & { events: readonly SimEvent[] } {
  const dev = onLevel(level);
  const body = dev.state.enemies.find((e) => !e.gone && e.owner === 'enemies' && e.form === 'regular')!;
  expect(body).toBeDefined();
  bear(body, tougher);
  return { state: dev.state, model: new SceneModel(), body, events: dev.events };
}
/** The body's one item of the list. */
function itemOf(b: Bed, alpha = 0): DrawItem {
  const items = bodiesOf(copy(b.model.list(b.state, alpha))).filter((it) => it.id === b.body.id);
  expect(items.length).toBe(1);
  return items[0]!;
}
/** The record of a body that leaves the list with no credit (src/sim/contract/types.ts, Departure). */
const recordOf = (e: Enemy, tick: number): Departure => ({ enemyId: e.id, body: e.body, form: e.form, owner: e.owner, tick, credit: false, helper: false, weapon: null, pos: { x: e.pos.x, y: e.pos.y } });

describe('the picture of a body inside its Bestiary entry (O722)', () => {
  it('names the first picture and the further one as the contract counts them', () => {
    expect(FURTHER_PICTURE).toBe(FIRST_PICTURE + 1);
    expect(FROM).toBeGreaterThan(FIRST_PICTURE);
  });

  it('a regular says its own word and not the level\'s number: born plain it is absent and born tougher the further picture, side by side, before the tier\'s level, on it and on the land\'s last; living and dead', () => {
    // The dead are listed for a painter alone (model.ts, the bodies that died): one stands in here.
    paint('enemy', () => {});
    expect(lastLevel()).toBeGreaterThan(FROM);
    for (const level of heldOn()) {
      const dev = onLevel(level);
      const state = dev.state;
      const model = new SceneModel();
      // Every second regular of the demo state is born tougher, the others plain: both stand on one field.
      const word = new Map<number, boolean>();
      state.enemies.filter((e) => e.form === 'regular' && !e.gone).forEach((e, k) => { word.set(e.id, k % WORDS.length === 1); bear(e, word.get(e.id)!); });
      model.tick(state, dev.events);
      const living = bodiesOf(copy(model.list(state, 0))).filter((it) => word.has(it.id));
      for (const it of living) expect(it.picture, `level ${level}, living ${it.id}`).toBe(owed(word.get(it.id)!));
      for (const tougher of WORDS) {
        const shown = living.filter((it) => word.get(it.id) === tougher);
        expect(shown.length, `level ${level}, tougher ${tougher}`).toBeGreaterThan(0);
        // One of that word dies: it is out of the state's list and the scene shows what it kept.
        const one = state.enemies.find((e) => e.id === shown[0]!.id)!;
        state.clock.tick++;
        const killed: SimEvent = { type: 'enemyKilled', tick: state.clock.tick, id: one.id, body: one.body, form: one.form, weapon: state.meta.start.loadout.starter, credit: true, pos: { ...one.pos } };
        state.enemies = state.enemies.filter((e) => e.id !== one.id);
        model.tick(state, [killed]);
        const dead = model.list(state, 0).find((it) => it.kind === 'enemy' && it.id === one.id && it.deadAt !== undefined)!;
        expect(dead, `level ${level}, tougher ${tougher}`).toBeDefined();
        expect(dead.picture, `level ${level}, the dead one born tougher ${tougher}`).toBe(owed(tougher));
        // And the living ones are as they were: a death beside them turns no picture.
        for (const it of bodiesOf(copy(model.list(state, 0)))) if (word.has(it.id) && it.deadAt === undefined) expect(it.picture).toBe(owed(word.get(it.id)!));
      }
    }
  }, TEST_MS);

  it('a body killed before the scene ever saw it alive says the word of the rules\' own body', () => {
    paint('enemy', () => {});
    for (const level of heldOn()) {
      for (const tougher of WORDS) {
        const b = bedOf(level, tougher);
        // Not looked at once: the first tick the model sees holds the body and its death together.
        const one = b.body;
        const killed: SimEvent = { type: 'enemyKilled', tick: b.state.clock.tick, id: one.id, body: one.body, form: one.form, weapon: b.state.meta.start.loadout.starter, credit: true, pos: { ...one.pos } };
        one.gone = true;
        b.model.tick(b.state, [...b.events, killed]);
        const dead = b.model.list(b.state, 0).find((it) => it.kind === 'enemy' && it.id === one.id && it.deadAt !== undefined);
        expect(dead, `level ${level}, tougher ${tougher}`).toBeDefined();
        expect(dead!.picture, `level ${level}, tougher ${tougher}`).toBe(owed(tougher));
      }
    }
  }, TEST_MS);

  it('what the scene keeps of a regular that perished at its own blast keeps its word, through the strike and the recovery', () => {
    paint('enemy', () => {});
    for (const level of heldOn()) {
      for (const tougher of WORDS) {
        const b = bedOf(level, tougher);
        const { state, model, body } = b;
        const strike = deadBodyListedTicks(body.form);
        body.act = { state: 'tell', since: state.clock.tick, until: state.clock.tick + 1, card: 'a fuse of the test', dir: { x: 0, y: 1 } };
        model.tick(state, b.events);
        expect(itemOf(b).picture).toBe(owed(tougher));
        state.clock.tick += 1;
        const d = recordOf(body, state.clock.tick);
        (d as Departure & { blast?: { strikeUntil: number; recoverUntil: number } }).blast = { strikeUntil: d.tick + strike, recoverUntil: d.tick + strike + strike };
        state.enemies = state.enemies.filter((e) => e !== body);
        state.departed = [d];
        model.tick(state, []);
        const said: string[] = [];
        // Every tick of the two lengths: the kept item, no dead body, the word it had.
        for (let k = 1; k < strike + strike; k++) {
          const it = itemOf(b);
          expect(it.deadAt).toBeUndefined();
          expect(it.picture, `level ${level}, tougher ${tougher}, tick ${k} of the blast`).toBe(owed(tougher));
          const act = it.state ?? '';
          if (!said.includes(act)) said.push(act);
          state.clock.tick += 1;
          if (state.clock.tick > d.tick + 1) state.departed = [];
          model.tick(state, []);
        }
        expect(said).toEqual(['strike', 'recover']);
      }
    }
  }, TEST_MS);

  it('what the scene keeps of a regular taken by the field\'s clearing keeps its word in the ash', () => {
    paint('enemy', () => {});
    for (const level of heldOn()) {
      for (const tougher of WORDS) {
        const b = bedOf(level, tougher);
        const { state, model, body } = b;
        model.tick(state, b.events);
        expect(itemOf(b).picture).toBe(owed(tougher));
        state.clock.tick += 1;
        state.enemies = state.enemies.filter((e) => e !== body);
        state.departed = [recordOf(body, state.clock.tick)];
        // One body taken off, and it stood on the screen (a living item of it was listed above).
        model.tick(state, [{ type: 'fieldCleared', tick: state.clock.tick, left: state.departed.length, removed: state.departed.length }]);
        const ash = itemOf(b);
        expect(ash.ash, 'the kept item is the ash').toBeDefined();
        expect(ash.picture, `level ${level}, tougher ${tougher}`).toBe(owed(tougher));
      }
    }
  }, TEST_MS);

  it('what the scene keeps of a regular that left through a gate keeps its word on its way out', () => {
    // A walled field with one gate on the side of the greater x, as the field lays it (gate-leaving.test.ts, made).
    const court = settingNumber('courtyard_size_L') / 2;
    const depth = settingNumber('camera_wall_overscan_L') / 2;
    const half = settingNumber('escape_gate_width_L') / 2 + depth;
    const speed = settingNumber('speed_run') * settingNumber('knight_ride_speed_L_s');
    const bounds = (): Bounds => ({ x0: -court, y0: -court, x1: court, y1: court });
    const gate = (id: number): Solid => ({ id, class: MAP_GATE, shape: { kind: 'capsule', x: court + depth, y: 0, hx: 0, hy: half, r: depth } });
    for (const level of heldOn()) {
      for (const tougher of WORDS) {
        const b = bedOf(level, tougher);
        const { state, model, body } = b;
        state.field.bounds = bounds();
        state.field.solids = [gate(state.enemies.length)];
        state.enemies = [body];
        // His middle a share of his radius inside the line, running out.
        const at = { x: court - body.radius / WORDS.length, y: 0 };
        body.pos = { ...at };
        body.prev = { ...at };
        body.vel = { x: speed, y: 0 };
        state.rider.pos = { x: 0, y: 0 };
        state.rider.prev = { x: 0, y: 0 };
        state.view.x = at.x;
        state.view.y = at.y;
        model.tick(state, []);
        expect(itemOf(b).picture).toBe(owed(tougher));
        // The rules end his escape: the beat, and the body out of the list.
        state.clock.tick++;
        state.enemies = [];
        model.tick(state, [{ type: 'enemyBeat', tick: state.clock.tick, id: body.id, body: body.body, beat: 'escape' }]);
        const leaving = itemOf(b);
        expect(leaving.deadAt).toBeUndefined();
        expect(leaving.picture, `level ${level}, tougher ${tougher}`).toBe(owed(tougher));
      }
    }
  }, TEST_MS);

  it('every body that is no regular and no lord: absent on every level, with the word and without it (the further picture is the regulars\' alone: model.ts, pictureOf, PICK)', () => {
    const others: EnemyForm[] = ['elite', 'namedElite', 'giant', 'boss', 'helper', 'event', 'child'];
    for (const [level, tougher] of heldOn().flatMap((l) => WORDS.map((w) => [l, w] as const))) {
      const dev = onLevel(level);
      const state = dev.state;
      const model = new SceneModel();
      // One living body of the demo state for each form, the fight's own body left as it is.
      const fightBody = state.boss !== null ? state.boss.enemyId : -1;
      const free = state.enemies.filter((e) => !e.gone && e.id !== fightBody);
      expect(free.length).toBeGreaterThanOrEqual(others.length);
      const formOf = new Map<number, EnemyForm>();
      others.forEach((form, k) => { free[k]!.form = form; bear(free[k]!, tougher); formOf.set(free[k]!.id, form); });
      model.tick(state, dev.events);
      const list = bodiesOf(copy(model.list(state, 0)));
      const seen = list.filter((it) => formOf.has(it.id));
      expect(seen.length).toBeGreaterThan(0);
      for (const it of seen) expect([it.form, it.picture]).toEqual([formOf.get(it.id), undefined]);
      // The fight's body, a boss that is no lord and not said to be stronger: absent.
      const boss = list.find((it) => it.id === fightBody);
      if (boss) expect(boss.picture).toBeUndefined();
    }
  });

  it('a lord: the fight\'s phase from the second on, absent in the first; his body alone', () => {
    const phases = settingNumber('lord_phases');
    expect(phases).toBeGreaterThan(FIRST_PICTURE);
    for (let phase = FIRST_PICTURE; phase <= phases; phase++) {
      const dev = onLevel(FROM - 1);
      const state = dev.state;
      const fight = state.boss!;
      fight.role = LORD_ROLE;
      fight.stage = 'fight';
      fight.phase = phase;
      fight.phases = phases;
      const body = enemyById(state, fight.enemyId)!;
      const model = new SceneModel();
      model.tick(state, dev.events);
      const list = bodiesOf(copy(model.list(state, 0)));
      const lord = list.find((it) => it.id === body.id)!;
      expect(lord).toBeDefined();
      expect(lord.picture).toBe(phase === FIRST_PICTURE ? undefined : phase);
      for (const it of list) if (it.id !== body.id) expect(it.picture).toBeUndefined();
      // A fight with no phase said is in its first.
      delete fight.phase;
      expect(bodiesOf(copy(model.list(state, 0))).find((it) => it.id === body.id)!.picture).toBeUndefined();
    }
  });
});
