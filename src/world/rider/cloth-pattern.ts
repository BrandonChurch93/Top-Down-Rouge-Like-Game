// CO8-2..6. Thread coverage across one visible flank, crest to hem.
// The painter supplies the colour and the folds; stock keeps its painted suns.
export function clothPattern(id: string, u: number, v: number): number {
  if (u < 0 || u > 1 || v < 0 || v > 1) return 0;
  // Three repeats. Measure the vertical coordinate in repeat widths too.
  const x = Math.abs((3 * u) % 1 - .5);
  const y = (v - .68) * 3;
  let distance: number;
  switch (id) {
    case 'horse_cloth_midnight_chevrons':
      distance = Math.min(Math.abs(y + .45), Math.max(Math.abs(y - .28 + x * 1.05) * .7, x - .36));
      break;
    case 'horse_cloth_pine_leaves': {
      const leaf = Math.hypot((x - y - .23) * 1.3, (x + y - .21) * 3.4);
      distance = Math.min(Math.max(x, Math.abs(y) - .31), (leaf - .44) * .3 + .08);
      break;
    }
    case 'horse_cloth_amber_steps':
      distance = Math.min(Math.max(Math.abs(x - .25), Math.abs(y) - .24),
        Math.abs(y - (x < .25 ? .24 : -.24)));
      break;
    case 'horse_cloth_ivory_loops':
      distance = Math.abs(Math.hypot(x - .25, y * .59) - .204);
      break;
    case 'horse_cloth_copper_lozenges':
      distance = Math.abs(x + Math.abs(y) - .39) * .707;
      break;
    default: return 0;
  }
  return Math.max(0, Math.min(1, (.105 - distance) / .05));
}
