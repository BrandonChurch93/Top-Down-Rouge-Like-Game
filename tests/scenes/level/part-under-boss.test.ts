// A BOSS'S PART THAT STANDS INSIDE ITS BOSS'S OWN BODY CIRCLE IS LAID RIGHT BEFORE ITS BOSS (the lead's ruling
// of Dec 5, 2026, 6:19 PM MT, on two sheets of the Skull-Banner Warchief at play: "the STANDING STANDARD IS
// LAID OVER HIM and its cloth hides his head ... RULED: a boss's part that stands inside its boss's own body
// circle is laid right BEFORE its boss, so the boss is drawn over it; outside that circle the order is as it
// is today"). The cause: the rules stand the standard on the Warlord's own place (src/sim/boss/warlord.ts,
// plantAt), and the scene laid two bodies of one height by their ids, the part (made later) after its boss.
// The part here is made as the rules make one (src/sim/boss/role.ts, addPart: the boss's body and role, the
// form 'part', the owner 'boss', no parent). Every expected order is worked from the places and the radius
// read from the state; the lengths are the test's own (named below).
import { describe, expect, it } from 'vitest';
import { addEnemy } from '../../../src/sim/contract/index';
import type { Enemy, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop. */
const TEST_MS = 60_000;
/** "One length off it": one L of the ground, the unit itself. No number of the game. */
const ONE_LENGTH = 1;
/** The part's radius as a share of its boss's, and how far inside the circle's edge the test stands a part: the test's own. */
const PART_OF_RADIUS = 0.5;
const INSIDE = 0.75;

/** A part of the fight's body at a place off it, as the rules make one (role.ts, addPart). */
function part(state: State, boss: Enemy, dx: number, dy: number, more: Partial<Enemy> = {}): Enemy {
  const pos = { x: boss.pos.x + dx, y: boss.pos.y + dy };
  const r = boss.radius * PART_OF_RADIUS;
  return addEnemy(state, {
    body: boss.body, role: boss.role, hpClass: '', form: 'part', owner: 'boss',
    pos: { ...pos }, prev: { ...pos }, vel: { x: 0, y: 0 }, radius: r, hurtRadius: r, hp: boss.maxHp, maxHp: boss.maxHp,
    spawnTick: state.clock.tick, onScreenTick: state.clock.tick, targetable: false, contact: false, contactClass: 'Hit',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: { part: 'a test' },
    ...more,
  });
}

interface Bed { state: State; boss: Enemy; model: SceneModel }
function bed(window: string): Bed {
  const state = demoScene(aspectOf(window)).state;
  const boss = state.enemies.find((e) => e.id === state.boss!.enemyId)!;
  // The fight's body over the rider, halfway to the window's top, alone with what the test stands by it.
  boss.pos = { x: state.view.x, y: state.view.y - state.view.h / 4 };
  boss.prev = { ...boss.pos };
  state.enemies = [boss];
  state.field.solids = [];
  return { state, boss, model: new SceneModel() };
}
/** The living bodies' items of a picture, in the list's order: the ids. */
function order(b: Bed, alpha: number): number[] {
  b.state.clock.tick++;
  b.model.tick(b.state, []);
  return copy(b.model.list(b.state, alpha)).filter((it: DrawItem) => it.kind === 'enemy' && it.deadAt === undefined).map((it) => it.id);
}

describe('a boss\'s part among the bodies', () => {
  it('on its boss\'s own place, and anywhere inside his body circle, it is laid right before him; one length off his place the order is by the feet, as it was', () => {
    for (const window of PHASE_1_WINDOWS) {
      for (const alpha of [0, 0.5, 1]) {
        // On his place: the standard of the Warlord (plantAt). The part is the later made: by the ids alone it lay after him.
        let b = bed(window);
        let p = part(b.state, b.boss, 0, 0);
        expect(p.id).toBeGreaterThan(b.boss.id);
        expect(order(b, alpha), `${window}, alpha ${alpha}: on his place`).toEqual([p.id, b.boss.id]);
        // Inside his circle, lower than his feet, higher, and to each side.
        const d = b.boss.radius * INSIDE;
        for (const [dx, dy] of [[0, d], [0, -d], [d, 0], [-d, 0]] as const) {
          b = bed(window);
          p = part(b.state, b.boss, dx, dy);
          expect(order(b, alpha), `${window}, alpha ${alpha}: inside, ${dx}, ${dy}`).toEqual([p.id, b.boss.id]);
        }
        // One length off his place, outside his circle (the proof that it is outside: his radius, read from the state).
        expect(ONE_LENGTH).toBeGreaterThan(b.boss.radius);
        b = bed(window);
        p = part(b.state, b.boss, 0, ONE_LENGTH);
        expect(order(b, alpha), `${window}, alpha ${alpha}: one length lower`).toEqual([b.boss.id, p.id]);
        b = bed(window);
        p = part(b.state, b.boss, 0, -ONE_LENGTH);
        expect(order(b, alpha), `${window}, alpha ${alpha}: one length higher`).toEqual([p.id, b.boss.id]);
        // At his height, one length to the side: by the ids, as it was.
        b = bed(window);
        p = part(b.state, b.boss, ONE_LENGTH, 0);
        expect(order(b, alpha), `${window}, alpha ${alpha}: one length beside`).toEqual([b.boss.id, p.id]);
      }
    }
  }, TEST_MS);

  it('the part takes its boss\'s place in the order, right before him: a body that stands between the two by its feet lies under both, and one lower than the boss over both', () => {
    for (const window of PHASE_1_WINDOWS) {
      const b = bed(window);
      const d = b.boss.radius * INSIDE;
      // The part higher than the boss, inside his circle; a regular between their heights, a length to the side.
      const p = part(b.state, b.boss, 0, -d);
      const mid = part(b.state, b.boss, ONE_LENGTH, -d / 2, { form: 'regular', owner: 'enemies', ai: {} });
      // The part's place in the order is its boss's: the body between lies under both.
      expect(order(b, 0), `${window}: a body between`).toEqual([mid.id, p.id, b.boss.id]);
      // A body lower than the boss lies over both.
      const low = part(b.state, b.boss, ONE_LENGTH, d / 2, { form: 'regular', owner: 'enemies', ai: {} });
      expect(order(b, 0), `${window}: a body lower`).toEqual([mid.id, p.id, b.boss.id, low.id]);
    }
  }, TEST_MS);

  it('a part that names a body as its holder (Enemy.parent) is laid by that body; a part of no living boss, and a boss aloft over a part on the ground, are laid as they were', () => {
    for (const window of PHASE_1_WINDOWS) {
      // The holder named: another body of the fight than its first.
      let b = bed(window);
      const twin = part(b.state, b.boss, 2 * ONE_LENGTH, ONE_LENGTH, { form: 'boss', ai: {} });
      let p = part(b.state, twin, 0, 0, { parent: twin.id });
      expect(order(b, 0), `${window}: the named holder`).toEqual([b.boss.id, p.id, twin.id]);
      // No fight and no holder: by the ids.
      b = bed(window);
      p = part(b.state, b.boss, 0, 0);
      b.state.boss = null;
      expect(order(b, 0), `${window}: no fight`).toEqual([b.boss.id, p.id]);
      // The boss aloft: he is over all that stands, as he was; the part by its feet.
      b = bed(window);
      p = part(b.state, b.boss, 0, 0);
      b.boss.pose = 'air';
      const low = part(b.state, b.boss, ONE_LENGTH, ONE_LENGTH, { form: 'regular', owner: 'enemies', ai: {} });
      expect(order(b, 0), `${window}: the boss aloft`).toEqual([p.id, low.id, b.boss.id]);
    }
  }, TEST_MS);
});
