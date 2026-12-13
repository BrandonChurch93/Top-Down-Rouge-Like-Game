// THE CROSSING'S WARNING ROW IS HANDED WITH THE HERD'S SIDE FIRST (kit/REQUESTS.md R174: "The scene hands the
// crossing's row with the herd's side first (PICK 69, `CHEVRON.onCrossing`)"; the marks' painter draws a lane's
// chevrons "from the attacker's end", the row's x and y, to its x2 and y2: src/world/marks/paint.ts, wayAOf and
// the lane's card). The herd is the rules' own: the director's stampede, made due as
// tests/sim/director/stampede-ring.test.ts makes it due, and its bodies where the rules laid them
// (the event `enemySpawned`). Nothing is typed: both ends are read off the scene's row, the herd off the rules.
import { describe, expect, it } from 'vitest';
import type { Enemy, State } from '../../../src/sim/contract/index';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { makeBed } from '../../sim/director/driver';
import { copy } from './run';

/** The limit of a test of this file, in milliseconds: four short rides to one crossing each. */
const TEST_MS = 120_000;
/** The seeds ridden, so that more than one way of a lane is read: a stand-in of this test, no number of the game. */
const SEEDS = [1, 2, 3, 4];
const EVENT = 'stampede';
/** The longest a ride of this test waits for the herd, in seconds: a stand-in of this test, no number of the game. */
const WAIT_S = 30;

type Own = { next: { [kind: string]: number } };
const herdOf = (state: State): Enemy[] => state.enemies.filter((e) => e.form === 'event' && !e.gone);

interface Crossing { row: DrawItem; herd: { x: number; y: number; vx: number; vy: number }[] }

/** One ride to a crossing: the scene's warning row of it as first listed, and each body of the herd where the rules laid it, with its velocity. */
function crossing(seed: number): Crossing | null {
  const bed = makeBed({ seed });
  bed.steps(1);
  const own = bed.state.director.own as unknown as Own;
  // No other event before the level's end; the crossing on the next tick (the director's own bed).
  const never = bed.sim.data.level(bed.state.meta.start.level).lengthS;
  for (const k of Object.keys(own.next)) own.next[k] = never + never;
  own.next[EVENT] = bed.state.clock.wave / bed.sim.data.stepHz;
  const model = new SceneModel();
  let row: DrawItem | undefined;
  let herd: Crossing['herd'] = [];
  const limit = bed.sim.data.stepHz * WAIT_S;
  for (let i = 0; i < limit && herd.length === 0; i++) {
    bed.steps(1, (state, events) => {
      model.tick(state, events);
      const list = copy(model.list(state, 0));
      row ??= list.find((it0) => it0.kind === 'warning' && it0.event === EVENT);
      const laid = herdOf(state);
      if (laid.length > 0) {
        herd = laid.map((e) => {
          const at = bed.events.find((x) => x.type === 'enemySpawned' && x.id === e.id);
          const pos = at && at.type === 'enemySpawned' ? at.pos : e.pos;
          return { x: pos.x, y: pos.y, vx: e.vel.x, vy: e.vel.y };
        });
      }
    });
  }
  return row === undefined || herd.length === 0 ? null : { row, herd };
}

describe('the warning row of the level\'s crossing', () => {
  it('its first end is the herd\'s side: every body of the herd is laid nearer the row\'s x, y than its x2, y2, and runs from the first toward the second', () => {
    const ways = new Set<string>();
    let read = 0;
    for (const seed of SEEDS) {
      const c = crossing(seed);
      expect(c, `seed ${seed}: a crossing with its row and its herd`).not.toBeNull();
      const { row, herd } = c!;
      const ax = row.x2 - row.x, ay = row.y2 - row.y;
      expect(Math.hypot(ax, ay), `seed ${seed}`).toBeGreaterThan(0);
      ways.add(`${Math.sign(Math.round(ax))},${Math.sign(Math.round(ay))}`);
      for (const b of herd) {
        read++;
        expect(Math.hypot(b.x - row.x, b.y - row.y), `seed ${seed}`).toBeLessThan(Math.hypot(b.x - row.x2, b.y - row.y2));
        if (b.vx !== 0 || b.vy !== 0) expect(b.vx * ax + b.vy * ay, `seed ${seed}`).toBeGreaterThan(0);
      }
    }
    expect(read).toBeGreaterThan(SEEDS.length);
    // RED CONTROL: the rides hold more than one way, so no one side of the screen makes the reading true.
    expect(ways.size).toBeGreaterThan(1);
  }, TEST_MS);
});
