// THE EFFECTS' PAINTER'S SWEEP (his mail of Dec 10, 2026, 3:40 AM MT, by the lead's order of 2:38 AM MT: "The
// effects painter now sweeps every weapon and evolution that roots a shape at the place of the knight and
// names each further pair to you direct: take them into the same head while it is open, one test a pair").
// Seen by him in the built game, Borderland Keep level 1, the computer and the upright phone: four more pairs
// of a look and a kind of shape whose picture is laid from the knight's place on the ground and crossed his
// own picture. Each joins the shapes under the knight (kinds.ts, SHAPES_UNDER_THE_KNIGHT; R124): under the
// knight, over every enemy and its marks, live and kept alike.
//   1. the Saint's Ray's box: the beam, plain and evolved (one look), and its tell (saints_ray.ts).
//   2. the Cathedral of Dawn's box: the beams of its star and their tells (cathedral_of_dawn.ts); its smoke's
//      circle stays on the ground (cathedral-ground.test.ts, row O2110).
//   3. the Spiked Flail's circle: the ball, from which his painter lays the chain to the knight (spiked_flail.ts).
//   4. the Comet Flail's circle: the ball, as the Flail's (comet_flail.ts).
// AND ONE MORE (his mail of Dec 10, 2026, 4:27 AM MT, his pick; the lead's sc167 of 4:45 AM MT, point 2: "the
// Fireballs own blast (fireball, circle) is listed in SHAPES_UNDER_THE_KNIGHT as the Comets is; yours to build"):
//   5. the Fireball's circle: its blast, tell and live (fireball.ts, burst), laid by the same painters as the
//      Comet's; where it lands on the knight it hid him.
// AND ONE MORE (his mail of Dec 10, 2026, 6:08 AM MT, by the lead's order fx54 of 6:07 AM MT, in the lead's
// words as he gives them: "the pair thunder_bell and circle is listed in SHAPES_UNDER_THE_KNIGHT of
// src/scenes/level/kinds.ts, under the knight and over every enemy and its marks; owner the scene builder,
// the failing test first, one head over main"):
//   6. the Thunder Bell's circle: the bolt's strike at the struck place (thunder_bell.ts l.105, `bolt<n>`);
//      where the foe it strikes stands at the knight it was drawn over him.
// AND ONE MORE (his mail of Dec 10, 2026, 7:07 AM MT, by the lead's order fx57 of 7:06 AM MT, in the lead's
// words as he gives them: "the pair mutation_storm with circle goes under the knight and over the enemies, as
// mutation_steel with circle and mutation_frost with sector lie in SHAPES_UNDER_THE_KNIGHT ... Owner the
// scene builder, failing test first"):
//   7. the Storm line's circle: the scan that sparked, at the knight's place (src/sim/weapons/mutation.ts
//      l.451, `sparks@<tick>`); it was drawn over the horse and the rider. Its arc and its jumps are capsules
//      and are not of the row.
// The state is the scene's demo state with the shapes laid by hand as the weapons lay them
// (src/sim/weapons/frame.ts, show and flash). No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { shapeBox } from '../../../src/sim/contract/index';
import type { AnyShape, State, WeaponShape } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SHAPES_UNDER_THE_KNIGHT, isKnight, isShapeUnderTheKnight, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy, firsts } from './run';

/** Places a picture is asked at between two ticks: no number of the game. */
const ALPHAS = [0, 0.5, 1] as const;
/** What a shape of the row stays over: every body and the marks a body carries (under-knight-shapes.test.ts). */
const UNDER_THEM: readonly ItemKind[] = ['gem', 'coin', 'pickup', 'chest', 'enemy', 'status', 'swing', 'health'];
const R = riderRadius();
/** The look of a shape that stays over the knight: the pulse's capsule (under-knight-shapes.test.ts). */
const STEEL = 'mutation_steel';
/** A made-up run that reads no file: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT). No number of the game. */
const ORDER_TEST_MS = 60_000;

/** The ids of the shapes laid here, by what each is. */
const ID = { live: 1, tell: 2, bundle: 3 } as const;
const UNDER_HIM = [ID.live, ID.tell] as const;

/** The kinds of shape a pair of the sweep names. */
type Kind = 'box' | 'circle';
/** The other kinds of shape: a look of the sweep in one of them is not of the row by this sweep. */
const KINDS: readonly AnyShape['kind'][] = ['box', 'circle', 'capsule', 'sector'];

/**
 * The pairs of the sweep, by the weapon's name, which is the look of its shapes (src/sim/weapons/<name>.ts),
 * each with what else the rules say of that look and so stays where it is.
 */
const PAIRS: readonly { look: string; kind: Kind; what: string }[] = [
  { look: 'saints_ray', kind: 'box', what: 'the Saint\'s Ray\'s beam and its tell' },
  { look: 'cathedral_of_dawn', kind: 'box', what: 'the Cathedral of Dawn\'s beams and their tells' },
  { look: 'spiked_flail', kind: 'circle', what: 'the Spiked Flail\'s ball' },
  { look: 'comet_flail', kind: 'circle', what: 'the Comet Flail\'s ball' },
  { look: 'fireball', kind: 'circle', what: 'the Fireball\'s blast' },
  { look: 'thunder_bell', kind: 'circle', what: 'the Thunder Bell\'s bolt' },
  { look: 'mutation_storm', kind: 'circle', what: 'the Storm line\'s scan that sparked' },
];

/** A shape of the pair as the rules lay it about the knight: a beam from his place up the screen, a ball up the screen from him. */
function shapeOf(kind: Kind, x: number, y: number): AnyShape {
  return kind === 'box' ? shapeBox(x, y, x, y - R * 4, R / 2) : { kind: 'circle', x, y: y - R * 3, r: R / 2 };
}

/** A shape as a weapon shows it (frame.ts, show): from this tick, in that phase. */
function shown(state: State, id: number, weapon: string, phase: WeaponShape['phase'], shape: AnyShape): void {
  const tick = state.clock.tick;
  state.shapes.push({ id, slot: 0, weapon, form: 'base', from: tick, until: tick, phase, shape });
}

/** The demo scene with the pair's shape live and as a tell, a foe up the screen from the knight, and a shape that is not of the row. */
function begin(name: (typeof PHASE_1_WINDOWS)[number], look: string, kind: Kind): { state: State; model: SceneModel } {
  const dev = demoScene(aspectOf(name));
  const state = dev.state;
  const { x, y } = state.rider.pos;
  const [a] = state.enemies.filter((e) => !e.gone && e.hp > 0);
  expect(a).toBeDefined();
  // Up the screen from him, on his own column: the shape crosses his picture and reaches the foe.
  a!.pos = { x, y: y - R * 4 };
  state.shapes = [];
  shown(state, ID.live, look, 'live', shapeOf(kind, x, y));
  shown(state, ID.tell, look, 'tell', shapeOf(kind, x, y));
  shown(state, ID.bundle, STEEL, 'live', { kind: 'capsule', x0: x, y0: y, x1: x + R * 2, y1: y, r: R });
  const model = new SceneModel();
  model.tick(state, dev.events);
  return { state, model };
}

const shapeAt = (list: DrawItem[], id: number): number => list.findIndex((it) => it.kind === 'shape' && it.id === id);

it.each(['evolved', 'base'] as const)('keeps the boss and danger marks above clustered %s Fireball impacts and embers, not the incoming balls', form => {
  const { state, events } = demoScene(aspectOf('wide'));
  const boss = state.enemies.find(e => e.id === state.boss!.enemyId)!;
  const { x, y } = boss.pos;
  const tick = state.clock.tick;
  const model = new SceneModel();
  state.shapes = [0, 1, 2, 3, 4].map(id => ({
    id: id + 1, slot: 0, weapon: 'fireball', form, from: tick, until: tick + 1, phase: 'tell',
    shape: { kind: 'circle', x: x + [0, R, -R, 0, 0][id]!, y: y + [0, 0, 0, R, -R][id]!, r: R * 2 },
  }));
  // One Quiver ball lands clear of the cluster and retains the ordinary foreground hit.
  if (form === 'base') state.shapes[4]!.shape = { kind: 'circle', x: x - R * 6, y, r: R * 2 };
  model.tick(state, events);
  for (const phase of ['tell', 'live', 'embers']) {
    if (phase !== 'tell') {
      state.clock.tick++;
      state.run.gateTick++;
      if (phase === 'live') for (const sh of state.shapes) sh.phase = 'live';
      else state.shapes = [];
      model.tick(state, []);
    }
    const list = model.list(state, .5);
    const target = list.findIndex(it => it.kind === 'enemy' && it.id === boss.id);
    const warning = list.findIndex(it => it.kind === 'hazard');
    const bursts = list.filter(it => it.kind === 'shape' && it.look === 'fireball');
    expect(target).toBeGreaterThanOrEqual(0);
    expect(warning).toBeGreaterThanOrEqual(0);
    expect(bursts).toHaveLength(5);
    for (const it of bursts) {
      const at = list.indexOf(it);
      expect(at).toBeLessThan(list.findIndex(isKnight));
      if (phase === 'tell' || (form === 'base' && it.id === 5)) expect(at).toBeGreaterThan(target);
      else expect(at).toBeLessThan(Math.min(warning, target));
    }
  }
});

it('puts stacked Thunder Bell strikes behind the windup and warning but keeps a separate bolt in front', () => {
  const { state, events } = demoScene(aspectOf('wide'));
  const boss = state.enemies.find(e => e.id === state.boss!.enemyId)!;
  const { x, y } = boss.pos;
  state.shapes = [];
  for (const id of [1, 2, 3, 4]) shown(state, id, 'thunder_bell', 'live',
    { kind: 'circle', x: id === 4 ? x - R * 4 : x, y, r: R });
  const model = new SceneModel();
  model.tick(state, events);
  const list = model.list(state, .5);
  const target = list.findIndex(it => it.kind === 'enemy' && it.id === boss.id);
  const warning = list.findIndex(it => it.kind === 'hazard');
  for (const id of [1, 2, 3]) {
    expect(shapeAt(list, id)).toBeGreaterThanOrEqual(0);
    expect(shapeAt(list, id)).toBeLessThan(Math.min(target, warning));
  }
  expect(shapeAt(list, 4)).toBeGreaterThan(target);
});

/** The order's terms on one picture's list. */
function held(list: DrawItem[], where: string): void {
  const knight = list.findIndex(isKnight);
  expect(knight, where).toBeGreaterThanOrEqual(0);
  expect(list.some((it) => it.kind === 'enemy'), where).toBe(true);
  // Every shape laid is listed.
  for (const id of Object.values(ID)) expect(shapeAt(list, id), `${where}: shape ${id}`).toBeGreaterThanOrEqual(0);
  for (const id of UNDER_HIM) {
    const at = shapeAt(list, id);
    expect(at, `${where}: shape ${id} under the knight`).toBeLessThan(knight);
    for (const kind of UNDER_THEM) for (const it of list.filter((i) => i.kind === kind)) {
      // The striking part of a body that winds up is laid over the knight (model.ts): it is no body under him.
      if (it.windPart === true) continue;
      expect(list.indexOf(it), `${where}: shape ${id} over ${kind} ${it.id}`).toBeLessThan(at);
    }
  }
  // RED CONTROL: what is not of the row stays over him: another look's capsule.
  expect(shapeAt(list, ID.bundle), `${where}: the bundle over the knight`).toBeGreaterThan(knight);
}

describe('the effects\' painter\'s sweep: four more shapes rooted at the knight\'s place, and the Fireball\'s blast that lands on him, are listed under him (his mails of Dec 10, 2026, 3:40 AM and 4:27 AM MT; the lead\'s orders of 2:38 AM and 4:45 AM MT)', () => {
  for (const { look, kind, what } of PAIRS) {
    it(`${what}: the pair of ${look} and ${kind} is of the row, and the look with no other kind by this sweep; it is listed under the knight and over every enemy and its marks, live and as a tell, and so while the scene keeps it, in every window of Phase 1`, () => {
      expect(SHAPES_UNDER_THE_KNIGHT.some(([l, s]) => l === look && s === kind)).toBe(true);
      expect(isShapeUnderTheKnight(look, kind)).toBe(true);
      for (const other of KINDS) if (other !== kind) expect(isShapeUnderTheKnight(look, other), other).toBe(false);
      for (const name of PHASE_1_WINDOWS) {
        const { state, model } = begin(name, look, kind);
        for (const alpha of ALPHAS) held(firsts(copy(model.list(state, alpha))), `${name}, alpha ${alpha}`);
        // The tick after they left the rules' list: the scene keeps both, and lists them under him.
        state.shapes = [];
        state.clock.tick++;
        state.run.gateTick++;
        model.tick(state, []);
        for (const alpha of ALPHAS) {
          const list = firsts(copy(model.list(state, alpha)));
          const knight = list.findIndex(isKnight);
          expect(UNDER_HIM.filter((id) => shapeAt(list, id) >= 0).length, `${name}, kept, alpha ${alpha}`).toBe(UNDER_HIM.length);
          for (const id of UNDER_HIM) expect(shapeAt(list, id), `${name}, kept, alpha ${alpha}: shape ${id} under the knight`).toBeLessThan(knight);
        }
      }
    }, ORDER_TEST_MS);
  }
});
