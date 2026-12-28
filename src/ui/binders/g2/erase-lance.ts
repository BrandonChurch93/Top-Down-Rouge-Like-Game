// Original kit pixels, before scaling or mirroring. The short vertical cut
// stops at the front knuckles. The lower edge skirts the mane, ears or horns.
const masks: Record<string, string> = {
  mount_aurochs: 'M356 102 L540 85 V128 L439 127 L384 122 L357 121 L356 119 Z',
  mount_destrier: 'M345 96 L516 79 V120 L410 115 L397 113 L346 116 L345 114 Z',
  mount_giant_boar: 'M336 105 L523 87 V134 L393 131 L337 130 L336 126 Z',
  mount_gryphon: 'M345 100 L524 83 V123 L390 123 L347 120 L345 118 Z',
  mount_ninth: 'M355 114 L386 114 L409 113 L433 109 L447 105 L465 96 L490 96 L540 98 V130 L436 130 L432 126 L391 126 L375 129 L356 132 L355 130 Z',
  mount_sabre_cat: 'M320 108 L496 93 V133 L321 136 L320 128 Z',
  mount_war_bear: 'M321 115 L507 93 V143 L322 147 L321 137 Z',
  mount_war_wolf: 'M342 103 L515 86 V131 L343 132 L342 124 Z',
  mount_wingless_drake: 'M373 95 L540 78 V114 L405 113 L374 115 L373 113 Z',
};

// The Ninth alone has paint behind the shaft. Continue the ivory roots and
// the narrow gold brow band between their cut ends, clipped to the lost strip.
function crown(ctx: CanvasRenderingContext2D): void {
  function stroke(path: string, width: number, ink: string): void {
    ctx.lineWidth = width;
    ctx.strokeStyle = ink;
    ctx.stroke(new Path2D(path));
  }
  const roots = 'M401 99 Q410 111 408 131 M435 101 Q428 114 423 128';
  stroke(roots, 17, '#160f11');
  stroke(roots, 13, '#91674e');
  stroke(roots, 8, '#e3c29d');
  stroke('M403 98 Q412 111 410 129 M438 101 Q428 113 425 127', 3, '#fff3d8');
  stroke('M391 110 L386 118 L396 111', 2, '#201719');
  stroke('M392 130 Q405 115 427 129', 10, '#27151a');
  stroke('M392 130 Q405 115 427 129', 6, '#aa5822');
  stroke('M392 129 Q404 115 427 128', 2, '#ffcf70');
}

/** Use on the isolated, right-facing mount layer, never the plinth behind it. */
export function eraseLance(ctx: CanvasRenderingContext2D, mount: string): void {
  if (!Object.hasOwn(masks, mount)) return;
  ctx.save();
  ctx.clip(new Path2D(masks[mount]!));
  ctx.clearRect(300, 70, 245, 80);
  if (mount === 'mount_ninth') crown(ctx);
  ctx.restore();
}
