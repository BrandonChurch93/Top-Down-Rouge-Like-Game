// How far the painted knight reaches above his pivot (state.rider.pos), in L: read from the knight's
// painter's own code (src/world/rider/index.ts, `riderPainter`, `riderPlan`) laid over the committed pack
// (public/assets/common/pack.json: each frame's box as the packer cut it and its anchor). No reach is typed.
// Every picture the painter lays for a moment is taken as its box, turned and mirrored as laid. Left out is
// what the painter itself names as laid about him and not as the painted knight (`aboutHim` below; the
// lead's ruling of Dec 4, 2026, 8:19 AM MT: "what lies on the ground about him is not the knight's reach
// ... The first count of BUILD-39 1 (j) is of the painted knight: his body, his mount, the outline, the gold
// light on his body. A ring on the ground may run under the strip and to a wall as the floor does").
// The moments: riding, slowing and standing over the rig's keys, both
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
import * as painter from '../../../src/world/rider/index';
import { PACK, riderPainter, riderPlan } from '../../../src/world/rider/index';
import type { FrameBook } from '../../../src/world/rider/index';
import rig from '../../../src/world/rider/rig.json';

interface Frame { wL: number; hL: number; ax: number; ay: number }
const pack = JSON.parse(readFileSync(fileURLToPath(new URL(`../../../public/assets/${PACK}/pack.json`, import.meta.url)), 'utf8')) as { frames: Record<string, Frame> };
/** The pack's frames as the painter asks them. */
export const packFrames: FrameBook = (name) => {
  const f = pack.frames[name];
  return f === undefined ? null : { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay };
};

/**
 * The frames the painter lays about him that are not the painted knight, by the painter's own exported names
 * and no frame's name typed here. The painter's one list, `ABOUT_HIM_FRAMES`, where it exports one (asked of
 * the knight's painter, Dec 4, 2026, 8:25 AM MT); until it stands, the single names it exports today, each
 * where it exists: `SHADOW_FRAME` (the contact shadow, on the ground), `SEGMENT_FRAME` (the segment of the
 * ring of the safety after a rise, on the ground) and `FLECK_FRAME` (the fleck that rises from that ring's
 * line and from him: MEASURED Dec 4, 2026, 8:22 AM MT on RIDER 22 d4dade31 with the pack of WORLD 20
 * 6f99d685, a fleck born on the ring's far side tops at 2.9923 L above his pivot; it is none of "his body,
 * his mount, the outline, the gold light on his body").
 * RULED by the lead, Dec 4, 2026, 8:23 AM MT, on the measure above (work/manager/BUILD-39.md l.19, 1 (j),
 * "any part of the painted knight"): "a fleck of the rise is NOT the knight's reach. The count is of what is
 * laid ON him: his body, his mount, the outline, the gold light on his body. What the painter lays ABOUT him
 * (the shadow, the ring's segment, the flecks) is left out". The guard that the list never swallows him is
 * tests/sim/rider/knight-reach.test.ts.
 */
const ABOUT_HIM_LIST = 'ABOUT_HIM_FRAMES';
const ABOUT_HIM_SINGLE = ['SHADOW_FRAME', 'SEGMENT_FRAME', 'FLECK_FRAME'];
const exported = painter as unknown as Record<string, unknown>;
const isName = (v: unknown): v is string => typeof v === 'string';
const listed = exported[ABOUT_HIM_LIST];
export const aboutHim: ReadonlySet<string> = new Set(Array.isArray(listed) ? listed.filter(isName) : ABOUT_HIM_SINGLE.map((name) => exported[name]).filter(isName));

/** What a moment's pictures came to: the highest corner (y, up is less), how many were counted, how many were left out as laid about him. */
export interface Tally { top: number; laid: number; about: number }

/** A sink that takes every picture as its box, turned and mirrored as laid, and leaves out the frames of `out` (the painter's `aboutHim`, where no other set is given). */
export function reachSink(now: number, sinceEnd?: number, out: ReadonlySet<string> = aboutHim): { sink: WorldSink; tally: Tally } {
  const tally: Tally = { top: Infinity, laid: 0, about: 0 };
  const sink: WorldSink = {
    now,
    ...(sinceEnd === undefined ? {} : { sinceEnd }),
    add: () => { throw new Error('the painted rider lays no stand-in shape'); },
    picture: (frame, _x, y, sx, sy, rot, _tint, _alpha, ax, ay) => {
      const f = packFrames(frame);
      if (f === null) return;
      if (out.has(frame)) { tally.about += 1; return; }
      tally.laid += 1;
      const px = ax ?? f.ax;
      const py = ay ?? f.ay;
      const sin = Math.sin(rot);
      const cos = Math.cos(rot);
      for (const u of [-px * sx, (1 - px) * sx]) for (const v of [-py * sy, (1 - py) * sy]) tally.top = Math.min(tally.top, y + u * sin + v * cos);
    },
  };
  return { sink, tally };
}

const TWO = 1 + 1;
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'rider', id: 0, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 1, flags: 0, ...over });

/** How far above the item's place the highest corner of any picture laid for it stands, the frames of `aboutHim` left out; how many pictures were counted; how many were left out. */
export function reachOf(over: Partial<WorldItem>, now: number, sinceEnd?: number, out: ReadonlySet<string> = aboutHim): { up: number; laid: number; about: number } {
  const it = item(over);
  const { sink, tally } = reachSink(now, sinceEnd, out);
  riderPainter(packFrames)(it, sink);
  return { up: it.y - tally.top, laid: tally.laid, about: tally.about };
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
  /** How many pictures were left out as laid about him (the shadow of every moment among them). */
  about: number;
}

/**
 * The painted knight's reach above his pivot, the greatest over the moments named at the top of this file.
 * A hit and a rise are painted on their own first tick at every tick of the round (STATED, read in the
 * painter: the outline and the aura stand widest and the throw farthest on that tick and only draw in after
 * it, and his keys go by `now` alone), and once through their whole safety from the round's first tick.
 * `out`: the frames left out; the painter's `aboutHim` where none is given.
 */
export function knightReach(out: ReadonlySet<string> = aboutHim): KnightReach {
  const plan = riderPlan();
  // Ticks enough for every key of the rig to come round at a gallop and at a halt: a second for each key.
  const keys = rig.gallop.length + rig.halt.length + rig.mane.length + rig.tail.length + rig.cape.length;
  const round = ticksOf(1) * keys;
  const speeds = [plan.rideSpeed, plan.rideSpeed / TWO, 0];
  const facings: (1 | -1)[] = [1, -1];
  let moments = 0;
  let empty = 0;
  let about = 0;
  const most = (overs: (now: number) => Partial<WorldItem>[], from: number, to: number, sinceEnd?: (now: number) => number): number => {
    let up = -Infinity;
    for (let now = from; now <= to; now++) {
      for (const over of overs(now)) {
        for (const facing of facings) {
          const r = reachOf({ ...over, facing }, now, sinceEnd?.(now), out);
          moments += 1;
          about += r.about;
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
  return { plain, hit, aura, fall, live, most: Math.max(live, fall), moments, empty, about };
}
