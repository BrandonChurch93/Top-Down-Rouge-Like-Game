import type { PictureBend, WorldItem, WorldSink } from '../contracts/world';
import type { PictureSink } from '../scenes/level/table';
import type { RunnerOwn } from '../sim/boss/runner';
import type { CutLooseOwn } from '../sim/boss/runner-la5';
import type { State } from '../sim/contract/index';
import { FLAG } from './sheets/words';

export type CutLoosePose = { phase: 'raise' | 'stall' | 'pole'; t: number };

export function cutLooseOf(state: State, id: number, alpha = 0): CutLoosePose | undefined {
  const fight = state.boss;
  if (!fight || fight.enemyId !== id) return;
  const sled = fight.own['runner.la5'] as CutLooseOwn | undefined;
  if (!sled?.cut) return;
  // A hit can queue the slash behind a kit attack. Only the actual beat owns the ring.
  const bag = fight.own['runner'] as unknown as RunnerOwn;
  if (bag.inter?.name === 'Cut Loose') {
    const t = Math.max(0, Math.min(1, (state.clock.tick + alpha - bag.from) / Math.max(1, bag.until - bag.from)));
    if (bag.inter.part === 'tell' && !sled.stalled) return { phase: 'raise', t };
    if (bag.inter.part === 'stand' && sled.stalled) return { phase: 'stall', t };
  }
  if (sled.stalled) {
    const moving = bag.phase === 'run' || bag.phase === 'gate';
    return { phase: 'pole', t: moving ? state.clock.tick + alpha - bag.from : 0 };
  }
}

// Both wolves are baked into every field cut. Keep the painted cargo
// behind the traces; a sink without clipping gets the simple runners.
export function paintCutLoose(item: WorldItem & { readonly cutLoose?: CutLoosePose | undefined },
  sink: WorldSink, key: string, w: number, h: number, tint: number, alpha: number, bend?: PictureBend): boolean {
  const pose = item.cutLoose;
  if (!pose) return false;
  const dead = item.deadAt !== undefined || item.state === 'dying';
  if (dead && pose.phase === 'raise') return false;
  const { x, y } = item;
  const still = (item.flags & FLAG.reduceMotion) !== 0;
  // Keep the field selector's hunched raider for both the trace stall
  // and later open skids. Neither is an axe strike or a poling stride.
  const base = key.replace(/_(tell|strike|open|fall)$/, '');
  const face = Math.sign(w);
  const ink = 0x211e24, oak = 0x80523a, steel = 0x8c999e, ice = 0xe1f6fa;
  function bar(u: number, v: number, width: number, height: number, rot: number, rgb: number) {
    sink.add('box', x + u * w, y + v * h, width * h, height * h, face * rot, rgb, alpha);
  }
  if (pose.phase === 'raise') {
    sink.picture(base + '_tell', x, y, w, h, 0, tint, alpha, .5, 1);
    // Neutral broken rim at the reins, not a new danger mark.
    const r = .925;
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5;
      sink.add('sector', x + .12 * w, y - .6 * h, r, r, a, ice,
        alpha * (still ? 1 : .72 + .28 * Math.cos(4 * Math.PI * pose.t)), .212, .92);
    }
    for (const side of [-1, 1]) {
      bar(.1, -.61 + side * .04, .31, .048, .68, ink);
      bar(.1, -.61 + side * .04, .31, .022, .68, 0xeab780);
    }
    return true;
  }

  const stall = pose.phase === 'stall';
  const stroke = still || stall ? 0 : Math.sin(pose.t * .12);
  const skid = stall && !still ? Math.max(0, 1 - pose.t * 5) : 0;
  const open = key.endsWith('_open');
  const frame = dead ? key.slice(base.length) : open ? '_open' : item.state === 'strike' ? '_strike' : item.state === 'tell' ? '_tell' : '';
  const clip = sink as WorldSink & Pick<PictureSink, 'part'>;
  if (clip.part) {
    // Source pixels on the 320 x 212 rig. Step around the first wolf's
    // shoulders below the reins, keeping the iron runner under the chest.
    const fallen = frame === '_fall';
    const ax = .29, ay = fallen ? .97 : .76;
    const angle = face * skid * .13;
    // The open cut drops the glove to the rail and buries the left
    // runner in a snow wedge below the usual bottom of the cargo.
    // On the fallen cut the runner rests at row 206, with the first
    // wolf tucked under the raider's glove at the front of the chest.
    const bands = fallen
      ? [[0, 124, 171], [124, 143, 158], [143, 160, 134], [160, 207, 112]] as const
      : open
      ? [[0, 96, 184], [96, 114, 177], [114, 133, 166], [133, 149, 143], [149, 178, 116]] as const
      : [[0, 96, 197], [96, 114, 173], [114, 133, 142], [133, 165, 120]] as const;
    for (const [top, bottom, end] of bands) {
      const rear = x - ax * w, front = x + (end / 320 - ax) * w;
      clip.part(base + frame, x, y, w, h, angle, tint, alpha, ax, ay, false,
        Math.min(rear, front), y + (top / 212 - ay) * h,
        Math.max(rear, front), y + (bottom / 212 - ay) * h, undefined, dead ? bend : undefined);
    }
    if (stall) for (const side of [-1, 1]) bar(.3, -.32 + side * .07, .16, .028, side * .64, 0xeab780);
    if (!frame && !dead) {
      // Plant the pole from the glove on the standing cut (88, 52).
      const a = 1.57 + .38 * stroke;
      const dx = .55 * Math.cos(a) * h / Math.abs(w), dy = .55 * Math.sin(a);
      bar(-.015 + dx / 2, -.515 + dy / 2, .57, .048, a, ink);
      bar(-.015 + dx / 2, -.515 + dy / 2, .55, .023, a, 0xd79e65);
    }
    return true;
  }
  sink.picture(base + frame, x, y + h * .12, w, h, face * skid * .13, tint, alpha, .43, 1, false, .62);
  if (dead) return true;
  for (const v of [-.15, -.065]) {
    bar(0, v, 1.04, .065, 0, ink);
    bar(0, v, 1.02, .022, 0, steel);
    bar(.36, v - .05, .17, .052, -.68, ink);
    bar(.36, v - .05, .16, .019, -.68, ice);
  }
  bar(0, -.34, 1, .4, 0, ink);
  for (const v of [-.43, -.32, -.21]) bar(0, v, .96, .077, 0, oak);
  for (const u of [-.27, -.15, .19, .27]) {
    bar(u, -.32, .069, .42, 0, ink);
    bar(u, -.32, .031, .4, 0, steel);
    bar(u, -.42, .033, .033, 0, ice);
  }
  bar(0, -.51, 1.04, .036, 0, steel);
  // Continue the strike cut's pick into the parted traces. On the walk,
  // pivot its haft around the glove instead, planting the tip in the snow.
  if (!open && (stall || !frame)) {
    const a = stall ? .77 : 1.37 + .38 * stroke;
    const u = stall ? .11 : -.15, v = stall ? -.62 : -.64;
    const dx = .65 * Math.cos(a) * h / Math.abs(w), dy = .65 * Math.sin(a);
    bar(u + dx / 2, v + dy / 2, .72, .072, a, ink);
    bar(u + dx / 2, v + dy / 2, .69, .033, a, 0xd79e65);
    bar(u + dx, v + dy, .29, .11, a + 1.38, ink);
    bar(u + dx, v + dy, .26, .069, a + 1.38, ice);
    if (stall) for (const side of [-1, 1]) bar(.32, -.4 + side * .095, .18, .038, side * .64, 0xeab780);
  }
  return true;
}
