import { textureImage } from '../../core/texture-image';

// The two fall keys include a lance. Keep the originals for the lancer.
export function loadDrop(starter?: string) {
  if (typeof Image === 'undefined' || (starter !== 'greatsword' && starter !== 'longbow' && starter !== 'spiked_flail')) return;
  const image = textureImage('assets/items/' + starter + '.webp');
  return { starter, image };
}

// Work in the original right-facing cut. The scene mirrors the entire pose
// (including the drop) around its existing anchor.
export function dropStarter(ctx: CanvasRenderingContext2D, name: string, drop: NonNullable<ReturnType<typeof loadDrop>>): void {
  const down = name.endsWith('-2');
  const edge = name.startsWith('rider/edge-'), rim = name.startsWith('rider/rim-');
  ctx.save();
  if (edge) ctx.translate(1, 1);
  if (rim) ctx.translate(-1, 0);
  if (down) {
    // Follow the underside of the cloak, glove and boot above the shaft.
    ctx.beginPath();
    ctx.moveTo(17, 41);
    ctx.lineTo(76, 40);
    ctx.lineTo(80, 44);
    ctx.lineTo(89, 43);
    ctx.lineTo(91, 39);
    ctx.lineTo(132, 35);
    ctx.lineTo(158, 30);
    ctx.lineTo(185, 28);
    ctx.lineTo(185, 56);
    ctx.lineTo(17, 56);
    ctx.clip();
    ctx.clearRect(0, 0, 185, 56);
  } else {
    ctx.clearRect(58, 0, 146, 41);
    ctx.clearRect(58, 40, 29, 11);
  }
  ctx.restore();
  const { image, starter } = drop;
  if (edge || rim || !image.complete || !image.naturalWidth) return;
  const bow = starter === 'longbow', flail = starter === 'spiked_flail';
  ctx.save();
  if (!flail) ctx.globalCompositeOperation = 'destination-over';
  ctx.translate(down ? (flail ? 120 : 104) : 128, flail ? (down ? 34 : 22) : (down ? 38 : 25));
  ctx.rotate(down ? -.08 : -.32);
  if (flail) ctx.scale(.14, down ? .09 : .14);
  else ctx.scale(.21, down ? .15 : .19);
  ctx.rotate(bow ? 1.1 : flail ? 1.12 : .94);
  ctx.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2);
  ctx.restore();
}
