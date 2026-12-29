import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/settings';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';
import { strongbox } from './release-la3';

const brace = ticksOf(.3);
const settle = ticksOf(.18);
const trapped = ticksOf(settingNumber('colossus.sinkhole.open_s'));

// Both open cuts share the 281 x 320 painting. Pin the iron mouth in
// place around the brass clapper so its shake never moves the planted rim.
function clapper(swing: number): PictureBend['pins'] {
  const points = [];
  for (const y of [0, 112, 237, 252, 263, 271, 281, 320]) {
    for (const x of [0, 207, 231, 244, 266, 281]) {
      const moving = (x === 231 || x === 244) && (y === 263 || y === 271);
      points.push({ u: x / 281, v: y / 320, du: moving ? swing * 7 / 281 : 0, dv: 0 });
    }
  }
  return { columns: 6, points };
}
function ease(t: number): number {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
}

export function vulnerableLA3(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.kind !== 'enemy' || item.form !== 'boss' || !(item.flags & FLAG.open) ||
    item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving | FLAG.untargetable) ||
    item.deadAt !== undefined || item.heldSince !== undefined || item.pale !== undefined || item.glamour ||
    item.pose === 'air' || item.pose === 'out' || item.pose === 'under' || item.state === 'dying' ||
    sink.now === undefined || item.stateSince === undefined || item.until === undefined) return;
  const cut = item.look + '_open';
  if (key !== 'field-la3/' + cut && key !== 'field-la3-dread/' + cut) return;
  const age = sink.now - item.stateSince, left = item.until - sink.now;
  if (age < 0 || left <= 0) return;
  // Bellside and Committed Landing can extend an opening already in progress.
  // Only the last fraction of the actual remaining time lifts the guard.
  const ready = ease(1 - left / Math.min(brace, (age + left) / 3));
  const fold = Math.sin(Math.PI * Math.min(1, age / settle));
  const breath = Math.sin((sink.now - (item.heldTicks ?? 0)) * 2 * Math.PI / ticksOf(.72));
  const slack = 1 - ready;
  const bend = (from: number, to: number, side: number, down: number): PictureBend => {
    const x = side * Math.sign(w) * h, y = down * h;
    const c = Math.cos(rot), s = Math.sin(rot);
    return { from: -from * h, to: -to * h, dx: x * c - y * s, dy: x * s + y * c };
  };
  switch (item.look) {
    case 'enemy_la3_bloodfen_mosquito_queen': {
      // Feeding Reach, not a normal dive perch. The two wing tips sit
      // above the eye in the open cut; keep the low needle and legs still.
      if (item.state !== 'beat') return;
      const shake = Math.sin(age * 2 * Math.PI / ticksOf(.16));
      return bend(.49, .72, 0, -slack * (.045 * fold + .023 * shake));
    }
    case 'enemy_la3_drowned_colossus': {
      // Rock onto the free wrist, then pull away from the buried bell lip.
      const pose = bend(.26, .65, .085 * fold - .075 * ready, (.045 + .06 * fold + .017 * breath) * slack - .1 * ready);
      if (item.card !== 'B2' || item.until - item.stateSince < trapped) return pose;
      return { ...pose, pins: clapper(slack * Math.sin(age * 2 * Math.PI / ticksOf(.24))) };
    }
    case 'enemy_la3_fen_hydra_spawn':
      // Cough over the flattened coil, then lift the frills together.
      return bend(.24, .58, -.06 * fold + .045 * ready, (.04 + .048 * fold + .028 * breath) * slack - .15 * ready);
    case 'enemy_la3_marsh_gas_ferryman':
      // The rack kicks back above the planted pole and rolls upright.
      return bend(.16, .73, -.11 * fold + .055 * ready, (.055 - .075 * fold + .02 * breath) * slack - .085 * ready);
    case 'enemy_la3_drowned_bell_captain':
      // Fold onto the hook and rock the lantern with the chest.
      return bend(.2, .62, (.052 + .028 * breath) * slack - .06 * ready, (.05 + .08 * fold + .019 * breath) * slack - .09 * ready);
    case 'enemy_la3_toadback_smuggler': {
      const pose = bend(.37, .68, (-.075 - .05 * fold) * slack + .105 * ready, (.046 + .028 * breath) * slack - .065 * ready);
      if (item.liveAt === undefined) return pose;
      const t = (sink.now - item.liveAt) / ticksOf(settingNumber('smuggler.hop.impact_s'));
      if (t < 0 || t >= 2) return pose;
      const pitch = Math.sin(Math.PI * t / 2);
      return { ...pose, pins: strongbox(187, 98, 228, 4 * (1 - ease(t)) + 6 * pitch, .27 * pitch) };
    }
  }
}
