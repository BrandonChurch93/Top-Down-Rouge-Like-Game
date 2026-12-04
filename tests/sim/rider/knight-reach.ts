// How far the painted knight reaches above his pivot (state.rider.pos), in L: read from the knight's
// painter's own code (src/world/rider/index.ts, `riderPainter`, `riderPlan`) laid over the committed pack
// (public/assets/common/pack.json: each frame's box as the packer cut it and its anchor). No reach is typed.
// Every picture the painter lays for a moment is taken as its box, turned and mirrored as laid; the shadow
// is left out (it lies on the ground). The moments: riding, slowing and standing over the rig's keys, both
// facings; after a hit, thrown each way, through its safety; risen with the aura, through its safety; the
// fall of the death moment, through its length. The painter lays in L, so the reach is the same at every
// zoom (src/contracts/world.ts, WorldSink.picture: "in L").
// To read the same of a further mount or weapon: nothing here names one; the painter's own names are read.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import { FLAG } from '../../../src/world/index';
import { PACK, SHADOW_FRAME, riderPainter, riderPlan } from '../../../src/world/rider/index';
import type { FrameBook } from '../../../src/world/rider/index';
import rig from '../../../src/world/rider/rig.json';

interface Frame { wL: number; hL: number; ax: number; ay: number }
const pack = JSON.parse(readFileSync(fileURLToPath(new URL(`../../../public/assets/${PACK}/pack.json`, import.meta.url)), 'utf8')) as { frames: Record<string, Frame> };
/** The pack's frames as the painter asks them. */
export const packFrames: FrameBook = (name) => {
  const f = pack.frames[name];
  return f === undefined ? null : { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay };
};

const TWO = 1 + 1;
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'rider', id: 0, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 1, flags: 0, ...over });

/** How far above the item's place the highest corner of any picture laid for it stands, the shadow left out; and how many pictures were laid. */
export function reachOf(over: Partial<WorldItem>, now: number, sinceEnd?: number): { up: number; laid: number } {
  let top = Infinity;
  let laid = 0;
  const it = item(over);
  const sink: WorldSink = {
    now,
    ...(sinceEnd === undefined ? {} : { sinceEnd }),
    add: () => { throw new Error('the painted rider lays no stand-in shape'); },
    picture: (frame, _x, y, sx, sy, rot, _tint, _alpha, ax, ay) => {
      if (frame === SHADOW_FRAME) return;
      const f = packFrames(frame);
      if (f === null) return;
      laid += 1;
      const px = ax ?? f.ax;
      const py = ay ?? f.ay;
      const sin = Math.sin(rot);
      const cos = Math.cos(rot);
      for (const u of [-px * sx, (1 - px) * sx]) for (const v of [-py * sy, (1 - py) * sy]) top = Math.min(top, y + u * sin + v * cos);
    },
  };
  riderPainter(packFrames)(it, sink);
  return { up: it.y - top, laid };
}

export interface KnightReach {
  /** Riding, slowing, starting and standing, with no hit and no aura. */
  plain: number;
  /** After a hit, through the safety it starts: the hurt's outline and the throw. */
  hit: number;
  /** Risen, with the golden aura, through its safety. */
  aura: number;
  /** The fall of the death moment (the run is over; the world stands). */
  fall: number;
  /** The greatest while the run goes on. */
  live: number;
  /** The greatest of all. */
  most: number;
  /** How many moments were painted, and that each laid a picture. */
  moments: number;
  empty: number;
}

/**
 * The painted knight's reach above his pivot, the greatest over the moments named at the top of this file.
 * A hit and a rise are painted on their own first tick at every tick of the round (STATED, read in the
 * painter: the outline and the aura stand widest and the throw farthest on that tick and only draw in after
 * it, and his keys go by `now` alone), and once through their whole safety from the round's first tick.
 */
export function knightReach(): KnightReach {
  const plan = riderPlan();
  // Ticks enough for every key of the rig to come round at a gallop and at a halt: a second for each key.
  const keys = rig.gallop.length + rig.halt.length + rig.mane.length + rig.tail.length + rig.cape.length;
  const round = ticksOf(1) * keys;
  const speeds = [plan.rideSpeed, plan.rideSpeed / TWO, 0];
  const facings: (1 | -1)[] = [1, -1];
  let moments = 0;
  let empty = 0;
  const most = (overs: (now: number) => Partial<WorldItem>[], from: number, to: number, sinceEnd?: (now: number) => number): number => {
    let up = -Infinity;
    for (let now = from; now <= to; now++) {
      for (const over of overs(now)) {
        for (const facing of facings) {
          const r = reachOf({ ...over, facing }, now, sinceEnd?.(now));
          moments += 1;
          if (r.laid === 0) empty += 1;
          else up = Math.max(up, r.up);
        }
      }
    }
    return up;
  };
  const plain = most(() => speeds.map((speed) => ({ speed })), 0, round);
  // Thrown each way of a turn's eighths (straight up is one), under the plain safety and a lord's.
  const safeties = [ticksOf(settingNumber('safety_after_hit_s')), ticksOf(settingNumber('lord_hit_grace_s'))];
  const EIGHTHS = TWO * TWO * TWO;
  const ways = Array.from({ length: EIGHTHS }, (_, i) => (i / EIGHTHS) * TWO * Math.PI);
  const hitAtFrom = (at: number, safety: number): Partial<WorldItem>[] => speeds.flatMap((speed) => ways.map((angle) => ({ speed, hitAt: at, endAt: at + safety, angle })));
  let hit = most((now) => hitAtFrom(now, safeties[0]!), 0, round);
  for (const safety of safeties) hit = Math.max(hit, most(() => hitAtFrom(0, safety), 0, safety - 1));
  const rise = ticksOf(settingNumber('revive_safety_s'));
  const risenFrom = (at: number): Partial<WorldItem>[] => speeds.map((speed) => ({ speed, state: 'risen', stateSince: at, until: at + rise }));
  const aura = Math.max(most((now) => risenFrom(now), 0, round), most(() => risenFrom(0), 0, rise - 1));
  const fall = most(() => [{ speed: 0, state: 'down', flags: FLAG.down }], 0, plan.deathTicks, (now) => now);
  const live = Math.max(plain, hit, aura);
  return { plain, hit, aura, fall, live, most: Math.max(live, fall), moments, empty };
}
