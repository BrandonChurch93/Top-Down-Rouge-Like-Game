// A LONG HOLD TELLS ITS END, ON THE SCENE'S OWN ITEMS (work/manager/BUILD-56.md l.14, point 1 (g); kit/REQUESTS.md
// R212: a held living body's item says `heldSince` and `heldUntil` and wears the bit reduceMotion while the option
// is on; R104: the item `status`, `frozen` says `stateSince` and `until`, and wears no such bit, the scene builder's
// pick of Dec 9, 2026, 9:32 PM MT). kit/addenda/025-the-thaw-and-two-rules-for-a-mark.md l.30: under Reduce Motion
// the telling is a still change and no shake. What is held here, on the items the scene lists (model.ts, read and
// never written): a painted regular's ice trembles in the telling and stands still under Reduce Motion; and THE
// ICE LAID BY THE ITEM `frozen` (a body no painter told of; a body whose painter told its box and wears no ice of
// its own) NEVER SHAKES UNDER REDUCE MOTION, though that item does not wear the bit: it shakes only where the
// body's own painter said that motion is on. No number of the game is typed: the test's own counts are named.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import type { Enemy, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { STATUS_FROZEN } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { FLAG, lookFor, register, unregister } from '../../../src/world/index';
import { PAINTED, installBodies } from '../../../src/world/bodies/index';
import { GLASS, holdEndTimes, noteBody } from '../../../src/world/bodies/ice';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { aspectOf } from '../../scenes/level/run';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

/** How many ticks longer than the telling the test's hold is, and how many of its first ticks are ridden before the calm picture is read: the test's own. */
const OVER = 6;
const CALM_AT = 2;
const TELL = holdEndTimes().tellTicks;
const LONG = TELL + OVER;
const ICE_PART = `${GLASS.part}/`;
const ROW = `${ICE_PART}${GLASS.row}`;
const BODY = { wL: 1, hL: 2, ax: 0.5, ay: 1 };
const CUT = JSON.parse(readFileSync(resolve('assets-src/body-ice/pieces/index.json'), 'utf8')) as Record<string, { box: [number, number, number, number] }>;
const PX = 100;
const withIce: FrameBook = (name) => {
  if (!name.startsWith(ICE_PART)) return BODY;
  const cut = CUT[name.slice(ICE_PART.length)];
  return cut ? { wL: cut.box[2] / PX, hL: cut.box[3] / PX, ax: 0.5, ay: 1 } : null;
};

type Pic = { frame: string; x: number; alpha: number };
const lines: [WorldItem['kind'], string, string][] = [];
/** The bodies' painters in the register: all of them, or the two of the ice's items alone (every body a stand-in of the scene's). */
function paintBodies(only?: 'status'): void {
  installBodies({ paint: (_pack, kind, look, form, painter) => { if (only === undefined || kind === only) { register(kind, look, form, painter); lines.push([kind, look, form]); } }, frameInfo: withIce });
}
afterEach(() => {
  for (const l of lines.splice(0)) unregister(...l);
});

interface Bed { state: State; model: SceneModel; body: Enemy }
function bed(): Bed {
  const dev = demoScene(aspectOf('wide'));
  const model = new SceneModel();
  model.tick(dev.state, dev.events);
  const body = dev.state.enemies.find((e) => e.form === 'regular' && !e.gone && e.hp > 0 && e.act === undefined && PAINTED.some((p) => p.id === e.body && p.forms.includes('regular')));
  if (!body) throw new Error('the demo state holds no free painted regular');
  return { state: dev.state, model, body };
}
/** One tick on with the body held until `until` as the weapons' rule holds it, and what the register's painters lay of the body's own items in that picture: the ice's row. */
function step(b: Bed, until: number): Pic {
  b.state.clock.tick++;
  b.body.stunUntil = until;
  b.body.shown = [STATUS_FROZEN];
  b.body.prev = { ...b.body.pos };
  b.model.tick(b.state, []);
  const pics: Pic[] = [];
  const sink = { now: b.state.clock.tick, add: () => {}, picture: (frame: string, x: number, _y: number, _sx: number, _sy: number, _rot: number, _tint: number, alpha: number) => { pics.push({ frame, x, alpha }); } } as unknown as WorldSink;
  for (const it of b.model.list(b.state, 0)) if (it.id === b.body.id && (it.kind === 'enemy' || it.kind === 'status')) lookFor(it.kind, it.look, it.form)?.({ ...it } as WorldItem, sink);
  const row = pics.filter((p) => p.frame === ROW);
  expect(row.length, 'the ice\'s row is laid once for the held body').toBe(1);
  return row[0]!;
}
/** A hold longer than the telling, ridden whole: the calm picture's row, and the row on each tick of the telling. */
function longHold(b: Bed): { calm: Pic; told: Pic[] } {
  const until = b.state.clock.tick + 1 + LONG;
  let calm: Pic | null = null;
  const told: Pic[] = [];
  for (let i = 0; i < LONG; i++) {
    const row = step(b, until);
    const left = until - b.state.clock.tick;
    if (i === CALM_AT) { expect(left).toBeGreaterThan(TELL); calm = row; }
    if (left <= TELL) told.push(row);
  }
  expect(told.length).toBe(TELL);
  return { calm: calm!, told };
}
const trembles = (h: { calm: Pic; told: Pic[] }): boolean => h.told.some((p) => p.x !== h.calm.x);
const thins = (h: { calm: Pic; told: Pic[] }): boolean => h.told[h.told.length - 1]!.alpha < h.calm.alpha;

describe('a long hold tells its end on the scene\'s own items', () => {
  it('IN THE LEVEL: a painted regular\'s ice trembles in the hold\'s last ticks (its item says the hold\'s two ticks), from nothing on the telling\'s first tick', () => {
    paintBodies();
    const h = longHold(bed());
    expect(h.told[0]!.x).toBe(h.calm.x);
    expect(trembles(h)).toBe(true);
    expect(thins(h)).toBe(false);
  });

  it('UNDER REDUCE MOTION a painted regular\'s ice never moves and thins once (its item wears the bit)', () => {
    paintBodies();
    const b = bed();
    b.model.setReduceMotion(true);
    const h = longHold(b);
    expect(trembles(h)).toBe(false);
    expect(thins(h)).toBe(true);
  });

  it('THE ICE OF THE ITEM `frozen` ROUND A BODY NO PAINTER TOLD OF never shakes, with Reduce Motion on and off (PICK: nobody says the option to it): its telling is the still change', () => {
    for (const reduce of [true, false]) {
      paintBodies('status');
      const b = bed();
      b.model.setReduceMotion(reduce);
      const h = longHold(b);
      expect(trembles(h), `Reduce Motion ${reduce}`).toBe(false);
      expect(thins(h), `Reduce Motion ${reduce}`).toBe(true);
      for (const l of lines.splice(0)) unregister(...l);
    }
  });

  it('THE ICE OF THE ITEM `frozen` ROUND A BODY WHOSE PAINTER TOLD ITS BOX: still under Reduce Motion; still where the painter says nothing of motion; it trembles where the painter says motion is on', () => {
    // a painter of another file as it stands today: the body's box told, no ice of its own, no word of motion
    const silent = (item: WorldItem, sink: WorldSink): void => { noteBody(sink, item.id, item.x, item.y - BODY.hL / 2, BODY.wL, BODY.hL, 1); };
    // a painter that reads the bit off its own item, as the contract's sentence of the bit has it
    const saying = (item: WorldItem, sink: WorldSink): void => { noteBody(sink, item.id, item.x, item.y - BODY.hL / 2, BODY.wL, BODY.hL, 1, true, false, (item.flags & FLAG.reduceMotion) === 0); };
    const run = (painter: (item: WorldItem, sink: WorldSink) => void, reduce: boolean): { calm: Pic; told: Pic[] } => {
      paintBodies('status');
      const b = bed();
      register('enemy', b.body.body, b.body.form, painter);
      lines.push(['enemy', b.body.body, b.body.form]);
      b.model.setReduceMotion(reduce);
      const h = longHold(b);
      for (const l of lines.splice(0)) unregister(...l);
      return h;
    };
    for (const reduce of [true, false]) {
      const h = run(silent, reduce);
      expect(trembles(h), `no word of motion, Reduce Motion ${reduce}`).toBe(false);
      expect(thins(h), `no word of motion, Reduce Motion ${reduce}`).toBe(true);
    }
    const still = run(saying, true);
    expect(trembles(still)).toBe(false);
    expect(thins(still)).toBe(true);
    const moved = run(saying, false);
    expect(trembles(moved)).toBe(true);
    expect(thins(moved)).toBe(false);
  });
});
