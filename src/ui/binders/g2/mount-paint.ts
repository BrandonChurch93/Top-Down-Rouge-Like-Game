import cuts from '../../stall-mutations.json';
import { stallCloth } from './loadout-rider';
import { marshalCape } from '../../../world/rider/marshal-cape';
import { stallFire } from './stall-fire';
import { stallStorm } from './stall-storm';
import { stallBlight } from './stall-blight';
import { stallFrost } from './stall-frost';
import { stallSteel } from './stall-steel';
import { stallHoly } from './stall-holy';
import { gryphonStorm, stallGryphon } from './stall-gryphon';
import { eraseLance } from './erase-lance';
import { starterSword } from './starter-sword';
import { starterBow } from './starter-bow';
import { starterFlail } from './starter-flail';

// Only these grips can paint a weapon before its item picture arrives.
export const waitingStarter = new Map([
  ['greatsword', starterSword], ['longbow', starterBow],
]);
export const starterPaint = new Map<string, typeof starterFlail>([
  ...waitingStarter, ['spiked_flail', starterFlail],
]);

type Stages = Readonly<Record<string, number>>;
const stagesInOrder = [
  ['steel', stallSteel], ['blight', stallBlight], ['storm', stallStorm],
  ['frost', stallFrost], ['holy', stallHoly], ['fire', stallFire],
] as const;

// All sockets use the original right-facing painting. Mirror the finished
// preview as a unit, not the individual stamps or their attachment points.
export function paintStages(ctx: CanvasRenderingContext2D, mount: string, ranks: Stages, sheet: CanvasImageSource): void {
  const gryphon = mount === 'mount_gryphon';
  if (gryphon) stallGryphon(ctx, ranks.holy ?? 0);
  type Stamp = Parameters<typeof stallHoly>[2];
  const stampOn = (target: CanvasRenderingContext2D): Stamp => (name, x, y, w, h, angle = 0, ax = .5, ay = .5) => {
    if (gryphon && name.includes('wing')) return;
    const cut = cuts[name as keyof typeof cuts];
    if (!cut) return;
    target.save();
    if (name.endsWith('/far-wing')) target.globalCompositeOperation = 'destination-over';
    target.translate(x, y);
    target.rotate(angle);
    if (w < 0) target.scale(-1, 1);
    const width = Math.abs(w);
    target.drawImage(sheet, cut[0]!, cut[1]!, cut[2]!, cut[3]!, -ax * width, -ay * h, width, h);
    target.restore();
  };
  const stamp = stampOn(ctx);
  for (const [line, paint] of stagesInOrder) {
    const rank = ranks[line];
    if (!rank) continue;
    if (gryphon && line === 'storm') {
      const layer = document.createElement('canvas');
      layer.width = ctx.canvas.width;
      layer.height = ctx.canvas.height;
      const target = layer.getContext('2d');
      if (target) {
        target.setTransform(ctx.getTransform());
        paint(mount, rank, stampOn(target));
        gryphonStorm(ctx, layer);
        continue;
      }
    }
    paint(mount, rank, stamp);
  }
}

export function mountCanvas(original: CanvasImageSource, width: number, height: number, mount: string,
  cloth?: string, ranks?: Stages, sheet?: CanvasImageSource, starter?: string, weapon?: CanvasImageSource,
  hidePlume = false, marshal = false): HTMLCanvasElement | null {
  const base = cloth ? stallCloth(original, width, height, mount, cloth) : null;
  const drawWeapon = starter && weapon ? starterPaint.get(starter) : undefined;
  const pending = starter && !weapon ? waitingStarter.get(starter) : undefined;
  if ((!ranks || !sheet) && !drawWeapon && !pending && !hidePlume && !marshal) return base;
  // Allow sparks and the tips of the sword or wings to extend beyond the
  // original trim. The sprite grows by this same margin in layout pixels.
  const pad = 24;
  const canvas = document.createElement('canvas');
  canvas.width = width + pad * 2;
  canvas.height = height + pad * 2;
  const ctx = canvas.getContext('2d');
  if (!ctx) return base;
  ctx.translate(pad, pad);
  ctx.drawImage(base ?? original, 0, 0);
  if (marshal) marshalCape(ctx, mount);
  if (hidePlume) {
    for (const rect of plumes[mount] ?? []) ctx.clearRect(...rect);
    // The Gravewarden hood is narrower than the coronet. Trim the exposed
    // visor down to (but not through) the ridge of the far pauldron.
    if (!marshal) {
      if (mount === 'mount_war_bear') ctx.clearRect(259, 0, 32, 105);
      if (mount === 'mount_wingless_drake') ctx.clearRect(318, 0, 28, 94);
      if (mount === 'mount_aurochs') ctx.clearRect(303, 0, 18, 70);
    }
  }
  if (drawWeapon || pending) eraseLance(ctx, mount);
  if (sheet && ranks) paintStages(ctx, mount, ranks, sheet);
  if (drawWeapon && weapon) drawWeapon(ctx, mount, weapon);
  else pending?.(ctx, mount);
  return canvas;
}

// Stop at the cape seam or the Hart's antlers, before the stand is turned.
const plumes: Record<string, [number, number, number, number][]> = {
  mount_aurochs: [[175, 0, 127, 57]],
  mount_giant_boar: [[147, 0, 132, 59]],
  mount_gryphon: [[170, 0, 124, 54], [202, 54, 32, 6]],
  mount_ninth: [[164, 0, 135, 62]],
  mount_sabre_cat: [[144, 0, 124, 52]],
  mount_war_bear: [[132, 0, 137, 46], [132, 46, 100, 20]],
  mount_war_wolf: [[150, 0, 142, 58]],
  mount_wingless_drake: [[202, 0, 119, 55]],
};
