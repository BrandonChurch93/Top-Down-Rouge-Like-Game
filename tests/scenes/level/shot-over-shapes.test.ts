// A SHOT THAT CAN HURT THE KNIGHT LIES OVER HIS WEAPONS' SHAPES (the lead's ruling of Dec 12, 2026, 9:12 PM
// MT, scene227 (i), a fault: "a shot that can hurt the knight is listed after every weapon shape and is
// drawn over them"; game-plan/BALANCE-feel.md l.205: the missile is "drawn above every body and every weapon
// effect ... a shot that can hurt is never hidden").
// The bed: the scene's own demo state with its hazards and shapes taken out, ONE weapon's shape of the over
// layer about the knight, ONE mark on the ground that hurts, and ONE foe's missile whose line crosses the
// shape. Every number is read from the data or the state; a place and a share are the test's own.
// AND OVER THE EFFECTS (the lead's ruling of Dec 12, 2026, 9:57 PM MT, scene228 (2)(ii), a fault of the same
// kind: "The traces, the sparks, the bursts and every ring that is no gold cue ... are effects ... THE SHOTS
// GO OVER THEM ... a shot that crosses a trace, a spark, a burst and a dust ring lies after each in the list,
// and before the gold cues and the numbers"; BALANCE-feel.md l.205 and l.206).
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard, shapeBox, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, Hazard, SimEvent, State, WeaponShape } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ELITE_FORMS, RING_COMING, RING_GOING, RING_STONE_BOUNCE, RUNE_STONES_BOUNCE, RUNE_STONES_LOOK, SPARKS_LIE, WEAPON_SHAPES } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy, firsts } from './run';

const ALPHAS = [0, 0.25, 0.5, 1];

/** A hazard of a foe: a missile where `once` and `own` say so, a mark on the ground else. */
function mark(state: State, shape: Hazard['shape'], more: Partial<Hazard> = {}): Hazard {
  const tick = state.clock.tick;
  return addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'a test mark', class: 'Hit', phase: 'live', shape,
    liveAt: tick, endAt: tick + 2, once: false, raw: 1, own: {}, ...more,
  });
}

/** A shape of the starter weapon in slot 0, live for a span of the data (as weapon-shapes.test.ts lays it). */
function laid(state: State, id: number, shape: AnyShape): WeaponShape {
  const tick = state.clock.tick;
  const span = ticksOf(settingNumber('arrival_grace_s'));
  const sh: WeaponShape = { id, slot: 0, weapon: state.meta.start.loadout.starter, form: 'base', from: tick, until: tick + span, phase: 'live', shape };
  state.shapes.push(sh);
  return sh;
}

/** The shapes of the test about (x, y), one of every geometry a weapon's shape has, by its kind. */
function shapeAt(kind: (typeof WEAPON_SHAPES)[number], x: number, y: number, r: number): AnyShape {
  if (kind === 'circle') return { kind, x, y, r: r * 2 };
  if (kind === 'capsule') return { kind, x0: x - r * 2, y0: y, x1: x + r * 2, y1: y, r };
  if (kind === 'sector') return { kind, x, y, rInner: 0, rOuter: r * 3, dir: 0, halfAngle: Math.PI / 2 };
  if (kind === 'ring') return { kind, x, y, rInner: r, rOuter: r * 3 };
  return shapeBox(x - r * 2, y, x + r * 2, y, r);
}

describe('a foe\'s shot and the knight\'s weapons\' shapes', () => {
  it('lists a shot that crosses a weapon\'s shape of the over layer after it, after every other shape and after the edges of every mark', () => {
    let asked = 0;
    for (const name of PHASE_1_WINDOWS) {
      for (const kind of WEAPON_SHAPES) {
        for (const alpha of ALPHAS) {
          const state = demoScene(aspectOf(name)).state;
          state.hazards.length = 0;
          state.shapes = [];
          const at = state.rider.pos;
          const r = settingNumber('rider_body_radius_L');
          const model = new SceneModel();
          model.tick(state, []);
          const sh = laid(state, 1, shapeAt(kind, at.x, at.y, r));
          // A mark on the ground that hurts, beside the knight: its edges are listed over the shapes.
          const ground = mark(state, { kind: 'circle', x: at.x + r * 4, y: at.y, r });
          // The missile: it flies down the picture, across the shape and the knight's place.
          const reach = r * 6;
          const shot = mark(state, { kind: 'capsule', x0: at.x, y0: at.y - reach, x1: at.x, y1: at.y + reach, r: r / 4 }, { once: true, own: { vx: 0, vy: reach } });
          model.tick(state, []);
          const list: DrawItem[] = firsts(copy(model.list(state, alpha)));
          const where = `${name}, ${kind}, alpha ${alpha}`;
          const kinds = list.map((it) => it.kind);
          const shotAt = list.findIndex((it) => it.kind === 'shot' && it.id === shot.id);
          const shapeAtList = list.findIndex((it) => it.kind === 'shape' && it.id === sh.id);
          const rider = kinds.indexOf('rider');
          expect(shotAt, `${where}: the missile is listed as a shot`).toBeGreaterThanOrEqual(0);
          expect(kinds.filter((k) => k === 'shot').length, where).toBe(1);
          expect(shapeAtList, `${where}: the shape is listed`).toBeGreaterThanOrEqual(0);
          // The bed holds what it says: the shape is of the over layer (it lies over the knight), and the
          // mark on the ground has its edges listed once more.
          expect(rider, where).toBeGreaterThanOrEqual(0);
          expect(shapeAtList, `${where}: the shape lies over the knight`).toBeGreaterThan(rider);
          const edges = list.flatMap((it, i) => (it.kind === 'hazard' && it.edges === true ? [i] : []));
          expect(edges.length, `${where}: the edges of the mark ${ground.id}`).toBeGreaterThan(0);
          // THE RULING: of the two the shot is listed last; and after every shape and every mark's edges.
          expect(shotAt, `${where}: the shot after the shape it crosses`).toBeGreaterThan(shapeAtList);
          expect(shotAt, `${where}: the shot after the last shape`).toBeGreaterThan(kinds.lastIndexOf('shape'));
          expect(shotAt, `${where}: the shot after the edges`).toBeGreaterThan(Math.max(...edges));
          // And as before: over the knight.
          expect(shotAt, `${where}: the shot over the knight`).toBeGreaterThan(rider);
          asked++;
        }
      }
    }
    expect(asked).toBe(PHASE_1_WINDOWS.length * WEAPON_SHAPES.length * ALPHAS.length);
  });

  it('with no shape and no mark in the picture, lists the shot over the knight as it did', () => {
    for (const name of PHASE_1_WINDOWS) {
      const state = demoScene(aspectOf(name)).state;
      state.hazards.length = 0;
      state.shapes = [];
      const at = state.rider.pos;
      const r = settingNumber('rider_body_radius_L');
      const reach = r * 6;
      const model = new SceneModel();
      model.tick(state, []);
      const shot = mark(state, { kind: 'capsule', x0: at.x, y0: at.y - reach, x1: at.x, y1: at.y + reach, r: r / 4 }, { once: true, own: { vx: 0, vy: reach } });
      model.tick(state, []);
      const list = firsts(copy(model.list(state, 0)));
      const kinds = list.map((it) => it.kind);
      expect(kinds.includes('shape'), name).toBe(false);
      expect(list.findIndex((it) => it.kind === 'shot' && it.id === shot.id), name).toBeGreaterThan(kinds.indexOf('rider'));
    }
  });

  it('lists a shot after every trace, spark, burst, number and ring that is no gold cue, and before the gold cues, wherever the sparks lie', () => {
    /** The effects of the ruling: a trace, a spark, a burst, and a ring that is no gold cue. */
    const GOLD: readonly string[] = [RING_GOING, RING_COMING];
    const effect = (it: DrawItem): boolean => it.kind === 'trace' || it.kind === 'spark' || it.kind === 'burst' || (it.kind === 'ring' && !GOLD.includes(it.look));
    let asked = 0;
    for (const lie of Object.values(SPARKS_LIE)) {
      for (const name of PHASE_1_WINDOWS) {
        for (const alpha of ALPHAS) {
          const dev = demoScene(aspectOf(name));
          const state = dev.state;
          state.hazards.length = 0;
          state.shapes = [];
          const at = state.rider.pos;
          const r = settingNumber('rider_body_radius_L');
          const reach = r * 6;
          const model = new SceneModel();
          model.sparksLie = lie;
          // An elite the model has seen is taken off by the rules at the next tick (going.test.ts, withdraw):
          // the gold cue of his going, a ring of the look going, is in the picture.
          model.tick(state, []);
          const elite = state.enemies.find((o) => o.form === ELITE_FORMS[0])!;
          state.clock.tick++;
          state.enemies = state.enemies.filter((o) => o.id !== elite.id);
          const gone: SimEvent = { type: 'eliteWithdrawn', tick: state.clock.tick, id: elite.id, body: elite.body, hp: elite.hp };
          // The demo's own hits and its death (a trace, a spark and a number each; a burst), and one bounce
          // of a Rune Stone beside the knight (a ring that is no gold cue, in the shot's way).
          const bounce: SimEvent = { type: 'weaponFired', tick: state.clock.tick, slot: 0, weapon: RUNE_STONES_LOOK, form: 'base', beat: RUNE_STONES_BOUNCE, pos: { x: at.x, y: at.y - r } };
          const shot = mark(state, { kind: 'capsule', x0: at.x, y0: at.y - reach, x1: at.x, y1: at.y + reach, r: r / 4 }, { once: true, own: { vx: 0, vy: reach } });
          model.tick(state, [...dev.events, ...dev.late, bounce, gone]);
          const list: DrawItem[] = copy(model.list(state, alpha));
          const where = `${lie}, ${name}, alpha ${alpha}`;
          const shotAt = list.findIndex((it) => it.kind === 'shot' && it.id === shot.id);
          expect(shotAt, `${where}: the missile is listed as a shot`).toBeGreaterThanOrEqual(0);
          // The bed holds what it says: each kind of the ruling is in the picture, and a number.
          for (const kind of ['trace', 'spark', 'burst', 'number']) expect(list.some((it) => it.kind === kind), `${where}: a ${kind} is listed`).toBe(true);
          expect(list.some((it) => it.kind === 'ring' && it.look === RING_STONE_BOUNCE), `${where}: the stone's ring is listed`).toBe(true);
          expect(list.filter((it) => it.kind === 'ring' && it.look === RING_GOING).length, `${where}: the gold cue of the elite ${elite.id} going`).toBe(1);
          // THE RULING: the shot after each effect and after every number (the lead's ruling of Dec 12, 2026, 10:37 PM MT, scene231: "the damage numbers are of the field and lie UNDER a
          // foes missile, since a number over a shot hides a thing that can hurt; the gold cue of an elite stays
          // over it"); before every gold cue.
          for (const [i, it] of list.entries()) {
            if (effect(it)) expect(i, `${where}: the ${it.kind} ${it.look} under the shot`).toBeLessThan(shotAt);
            if (it.kind === 'number') expect(i, `${where}: the number under the shot`).toBeLessThan(shotAt);
            if (it.kind === 'ring' && GOLD.includes(it.look)) expect(i, `${where}: the ${it.kind} ${it.look} over the shot`).toBeGreaterThan(shotAt);
          }
          asked++;
        }
      }
    }
    expect(asked).toBe(Object.values(SPARKS_LIE).length * PHASE_1_WINDOWS.length * ALPHAS.length);
  });
});
