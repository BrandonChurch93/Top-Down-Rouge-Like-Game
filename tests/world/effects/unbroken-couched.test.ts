// THE UNBROKEN CHARGE WHILE IT IS COUCHED: A SPENT THRUST STANDS ON THE LANE THE WHOLE TIME HE RIDES STRAIGHT.
// Found Dec 12, 2026, 2:05 AM MT on the keeper's row O2951 (his lot SZ of 1:52 AM MT: "your own part for the picture where the
// other owners' parts stand"), in the effects' own line. The rules list the couched lane as a capsule in the phase `armed`
// from the tick of the beat `couched` to the tick the couched thrust is live (src/sim/weapons/unbroken_charge.ts l.53 to
// l.71: "For the scene ... the lane the couched thrust will be"; no rule reads it, no hit moves by it). The scene lists it as
// every shape, `state` the phase, `t` 1. The effects' line of the fusion (src/world/effects/weapons.ts) left out the wind-up
// alone (notTell) and handed every other capsule to the Lance's thrust: so a thrust at the end of its hit window (its after
// piece, its body and its tip, thin) lay on the lane on every picture he was couched, and hit nothing.
// kit/FAULTS.md: one thing reads as another (a blow that is no blow). The plan gives the couched lane no look
// (game-plan/BALANCE-weapons.md l.1099 to l.1101; l.193: the couch is a clock): it lays nothing.
//
// THE BED: the real rules and the real scene. A run of Borderland Keep level 1 begun as the stored ride
// replays/la1-1-none-seed-0.json begins but for the starter, which is the Knight's Lance; before the first step the bed makes
// the carried weapon the fusion (the item and the form of the one slot, written by the BED into its own state: no stored ride
// of replays/ carries the fusion, and a fusion is not a starter); seed 20261202; one word of the hand on the first step, the
// way to ride, so the couch fills. Nothing is stored. No number of the game is typed here.
//
// Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { CHARGE_ARMED, CHARGE_LOOK } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim } from '../../../src/sim/index';
import type { ReplayFile } from '../../../src/sim/index';
import { weaponLines } from '../../../src/world/effects/index';
import type { FrameBook } from '../../../src/world/effects/steel';
import { windowPx } from '../../scenes/level/run';

// The real loop of the rules: a time limit of its own by name (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000 ms).
const LOOP_MS = 240_000;
vi.setConfig({ testTimeout: LOOP_MS });

const BEGINS_AS = 'replays/la1-1-none-seed-0.json';
const SEED = 20261202;
const WINDOW = 'wide';
const LANCE = 'knight_lance';
/** How long the bed is ridden, in steps: the test's own patience, no number of the game. */
const PATIENCE = 600;
/** The way to ride, a word of the hand as the stored rides hold it (a share of a thousand). */
const WAY = { type: 'steer', x: 1000, y: 0 } as const;

interface Picture {
  tick: number;
  beats: string[];
  /** The fusion's shapes by the rules, and the scene's items of them. */
  rules: string[];
  items: { shape: string; state: string; laid: string[] }[];
}

/** The ride, every picture: what the rules list of the fusion, what the scene lists, and what the game's line lays for each item. */
function ride(): Picture[] {
  const file = JSON.parse(readFileSync(BEGINS_AS, 'utf8')) as ReplayFile;
  const sim = createSim({ ...file.start, loadout: { ...file.start.loadout, starter: LANCE } }, SEED, file.capRow, buildModules(), { buildCommit: file.buildCommit });
  const slot = sim.state.build.weapons[0];
  if (!slot || slot.item !== LANCE) throw new Error('the bed does not begin with the Lance in its one slot');
  sim.state.build.weapons = [{ ...slot, item: CHARGE_LOOK, form: 'fusion', own: {} }];
  const model = new SceneModel();
  const win = windowPx(WINDOW);
  model.setScreen(win.width, win.height);
  const every: FrameBook = () => ({ wL: 2, hL: 2, ax: 0.5, ay: 0.5 });
  const line = weaponLines(every).find((l) => l.look === CHARGE_LOOK);
  if (!line) throw new Error('no line for the Unbroken Charge');
  const out: Picture[] = [];
  for (let n = 0; n < PATIENCE; n++) {
    const report = sim.step(n === 0 ? [{ ...WAY, tick: sim.state.clock.tick }] : []);
    model.tick(sim.state, report.events);
    const tick = sim.state.clock.tick;
    const items = model.list(sim.state, 0).filter((d) => d.kind === 'shape' && d.look === CHARGE_LOOK).map((d) => {
      const laid: string[] = [];
      const sink = { now: tick, add: () => { throw new Error('an effect lays no stand-in shape'); }, picture: (frame: string) => { laid.push(frame); } } as unknown as WorldSink;
      line.painter(d as unknown as WorldItem, sink);
      return { shape: String(d.shape), state: String(d.state), laid };
    });
    out.push({
      tick,
      beats: report.events.flatMap((e) => (e.type === 'weaponFired' && e.weapon === CHARGE_LOOK ? [e.beat as string] : [])),
      rules: (sim.state.shapes ?? []).filter((s) => s.weapon === CHARGE_LOOK).map((s) => `${s.shape.kind}:${s.phase}`),
      items,
    });
  }
  return out;
}

describe('the Unbroken Charge while it is couched (the keeper\'s row O2951, the effects\' own line)', () => {
  const seen = ride();
  const armedOf = (p: Picture) => p.items.filter((i) => i.state === CHARGE_ARMED);
  const couched = seen.filter((p) => armedOf(p).length > 0);

  it('the bed is true: the rules say the beat `couched` and list the lane as a capsule in the phase `armed`, the scene lists it from that tick, and a couched thrust follows', () => {
    const first = seen.find((p) => p.beats.includes('couched'));
    expect(first, 'no beat `couched` in the ride').toBeDefined();
    expect(first!.rules).toContain(`capsule:${CHARGE_ARMED}`);
    expect(armedOf(first!).map((i) => i.shape)).toEqual(['capsule']);
    expect(couched[0]!.tick).toBe(first!.tick);
    expect(seen.some((p) => p.tick > first!.tick && p.beats.includes('couchedThrust'))).toBe(true);
    // more than a blink: the lane waits for many pictures
    expect(couched.length).toBeGreaterThan(seen.filter((p) => p.beats.includes('couched')).length);
  });

  it('the bed is true: a thrust that is live is the Lance\'s thrust still, on every picture of it', () => {
    const live = seen.flatMap((p) => p.items.filter((i) => i.state === 'live' && i.shape === 'capsule'));
    expect(live.length).toBeGreaterThan(0);
    for (const i of live.slice(0, 4)) expect(i.laid.some((f) => f.startsWith('fx-lance/'))).toBe(true);
  });

  it('the couched lane lays nothing: no picture of a thrust stands on it while he rides', () => {
    const wrong = couched.filter((p) => armedOf(p).some((i) => i.laid.length > 0));
    expect(wrong.map((p) => p.tick), `pictures where the waiting lane lays a picture (of ${couched.length} couched), the first: ${JSON.stringify(wrong[0]?.items)}`).toEqual([]);
  });
});
