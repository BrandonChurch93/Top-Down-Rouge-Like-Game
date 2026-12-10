// A body that died inside a Freeze keeps the bit of the hold on its dead item (kit/REQUESTS.md R105, the
// bodies' builder's ask; the lead's mails of Dec 4, 2026, 9:28 AM and 11:07 AM MT: "a dead item keeps
// FLAG.stunned when it died in a Freeze"), so that its painter plays the death in ice. The Freeze is the
// rules' own word of what the body shows (src/sim/contract/types.ts, Enemy.shown, 'frozen'), read at the last
// tick the scene saw the body alive. Nothing here is a number of the game.
import { afterEach, describe, expect, it } from 'vitest';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLAG, STATUS_FROZEN } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of its own). */
const TEST_MS = 60_000;

const lines: [ItemKind, string, string][] = [];
function paint(kind: ItemKind, painter: WorldPainter): void {
  register(kind, ANY, ANY, painter);
  lines.push([kind, ANY, ANY]);
}
afterEach(() => {
  for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
});

/** What the rules say of the body at each tick it lives, the last of them its last living tick: held by a Freeze, held by a plain stun, or free. */
type Held = 'frozen' | 'stunned' | 'free';
function hold(state: State, e: Enemy, held: Held): void {
  // A hold of either sort stops the body (Enemy.stunUntil); the Freeze alone is shown as 'frozen' (the weapons' step 7).
  e.stunUntil = held === 'free' ? state.clock.tick : state.clock.tick + 2;
  if (held === 'frozen') e.shown = [STATUS_FROZEN];
  else delete e.shown;
}

/** A regular of the demo scene lives through `ticks`, then dies: its living item at its last living tick, and its dead item at the tick of its death. */
function lifeAndDeath(ticks: Held[]): { living: DrawItem; dead: DrawItem } {
  // The dead are listed for a painter alone (model.ts, the bodies that died): one stands in here.
  paint('enemy', () => {});
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  const state = dev.state;
  const model = new SceneModel();
  const one = state.enemies.find((e) => e.form === 'regular' && !e.gone && e.hp > 0)!;
  let living: DrawItem | undefined;
  for (const held of ticks) {
    state.clock.tick++;
    hold(state, one, held);
    model.tick(state, []);
    living = copy(model.list(state, 0)).find((it) => it.kind === 'enemy' && it.id === one.id && it.deadAt === undefined && !it.windPart);
  }
  state.clock.tick++;
  const killed: SimEvent = { type: 'enemyKilled', tick: state.clock.tick, id: one.id, body: one.body, form: one.form, weapon: state.meta.start.loadout.starter, credit: true, pos: { ...one.pos } };
  state.enemies = state.enemies.filter((e) => e.id !== one.id);
  model.tick(state, [killed]);
  const dead = copy(model.list(state, 0)).find((it) => it.kind === 'enemy' && it.id === one.id && it.deadAt !== undefined);
  expect(living).toBeDefined();
  expect(dead).toBeDefined();
  return { living: living!, dead: dead! };
}
const stunned = (it: DrawItem): boolean => (it.flags & FLAG.stunned) !== 0;

describe('the dead item of a body that died in a Freeze (R105)', () => {
  it('keeps FLAG.stunned where the body showed `frozen` at its last living tick', () => {
    const { living, dead } = lifeAndDeath(['free', 'frozen']);
    expect(stunned(living)).toBe(true);
    expect(stunned(dead)).toBe(true);
  }, TEST_MS);

  it('carries no such bit where the body died free, where its Freeze ended before its last living tick, and where a plain stun held it (RED CONTROL: the living item of that body carries the bit)', () => {
    const free = lifeAndDeath(['free', 'free']);
    expect([stunned(free.living), stunned(free.dead)]).toEqual([false, false]);
    const thawed = lifeAndDeath(['frozen', 'free']);
    expect([stunned(thawed.living), stunned(thawed.dead)]).toEqual([false, false]);
    const plain = lifeAndDeath(['free', 'stunned']);
    expect([stunned(plain.living), stunned(plain.dead)]).toEqual([true, false]);
  }, TEST_MS);
});
