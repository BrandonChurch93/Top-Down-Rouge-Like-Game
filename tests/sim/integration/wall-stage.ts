// The bed's staged push at the ring's wall (the lead's word of Dec 2, 2026, 10:47 PM MT: the ride's own test
// asked one ride's luck, that a push of its fight should point at the wall). The ride gives the fight: its
// file is played again on the real modules up to the first tick a locked ring stands in its fight. There the
// bed stands ordinary bodies near the wall by enemies.spawn, asks enemies.push from the ring's middle for the
// most a push may be (BALANCE-build.md l.112), and reads a tick later where each stands, with the same watch
// the ride is read with (ring.ts). It writes nothing into the state itself: the bodies come and are pushed by
// the calls of the contract. No number of the game is typed here.
import { buildModules, createSim, firstHit, placeFree, solidsOf, ticksOf } from '../../../src/sim/index';
import type { DataId, ReplayFile, State } from '../../../src/sim/index';
import { COMPASS, inputsByTick } from './bed';
import { newRingFacts, newRingWatch, notePushes, watchRing } from './ring';
import type { RingFacts } from './ring';

export interface WallStage {
  /** Why nothing was staged, or '' when the push was asked and read. */
  why: string;
  /** The world tick the bodies were stood at, or -1. */
  tick: number;
  /** The bodies stood near the wall, and the directions left out because a solid stood in the body's way to the wall. */
  staged: number;
  behindSolid: number;
  /** What the watch of the ring read of the push. */
  ring: RingFacts;
}

/** A locked ring in its fight, on a tick the world ran, with no overlay over it. */
function ringOf(state: State): { x: number; y: number; r: number } | null {
  const fight = state.boss;
  if (fight === null || fight.ring === null || !fight.ring.locked || fight.stage !== 'fight' || state.run.overlay !== null) return null;
  return fight.ring;
}

export function stagePushAtWall(file: ReplayFile): WallStage {
  const out: WallStage = { why: '', tick: -1, staged: 0, behindSolid: 0, ring: newRingFacts() };
  const sim = createSim(file.start, file.seed, file.capRow, buildModules());
  const state = sim.state;
  const inputs = inputsByTick(file);

  // An ordinary body of this level, as the director sent it: one that takes a push whole (BALANCE-build.md
  // l.100 to l.106: a regular that is not Heavy).
  let body: DataId | null = null;
  let radius = 0;
  let world = false;
  let at = 0;
  for (; at < file.steps; at++) {
    if (world && body !== null && ringOf(state) !== null) break;
    world = sim.step(inputs.get(at) ?? []).worldTick;
    if (body === null) {
      const seen = state.enemies.find((e) => e.form === 'regular' && e.hpClass !== 'Heavy' && !e.gone);
      if (seen !== undefined) {
        body = seen.body;
        radius = seen.radius;
      }
    }
  }
  const ring = ringOf(state);
  if (body === null || ring === null || at === file.steps) {
    out.why = body === null ? 'the ride met no ordinary body' : 'the ride came to no locked ring in its fight';
    return out;
  }
  const push = sim.modules.enemies.push;
  if (push === undefined) {
    out.why = 'the enemies hold no push';
    return out;
  }

  // Each body half a push from where the wall stops it, on a line from the ring's middle that no solid stands
  // on between the body and the wall.
  const reach = sim.ctx.data.number('control_push_cap_L');
  const most = ring.r - radius;
  const solids = solidsOf(state);
  for (const [cx, cy] of COMPASS) {
    const x = ring.x + cx * (most - reach / 2);
    const y = ring.y + cy * (most - reach / 2);
    if (!placeFree(solids, x, y, radius) || firstHit(solids, x, y, ring.x + cx * most, ring.y + cy * most, radius) !== null) {
      out.behindSolid += 1;
      continue;
    }
    sim.modules.enemies.spawn(state, sim.ctx, { body, form: 'helper', pos: { x, y }, hpMult: 1, hp: null, slot: -1 });
    out.staged += 1;
  }
  out.tick = state.clock.tick;
  const watch = newRingWatch();
  // The pushes that waited before the bed's own are not the bed's to read here.
  notePushes(newRingFacts(), watch, state);
  push(state, sim.ctx, { x: ring.x, y: ring.y }, ring.r, reach);
  notePushes(out.ring, watch, state);

  // A tick later (the next call that runs the world; an overlay may close the gate for a call or more).
  const wait = ticksOf(1);
  for (let k = 0; k < wait && at + k < file.steps; k++) {
    const report = sim.step(inputs.get(at + k) ?? []);
    watchRing(out.ring, watch, state, report.worldTick);
    if (report.worldTick) break;
  }
  return out;
}
