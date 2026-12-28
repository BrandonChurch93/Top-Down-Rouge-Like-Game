import { expect, it } from 'vitest';
import { paintTreantSeam } from '../../src/world/bodies/treant-seam';
import { FLAG } from '../../src/world/sheets/words';
import { inPart, item, recorder } from './marks/raster';

it('shows the full rear bonus half, not just the escape notch, only during the Treant slam recovery', () => {
  const tree = item('enemy', {
    look: 'enemy_la2_giant_barkskin_treant', form: 'giant', flags: FLAG.open, card: 'G4',
    state: 'recovery', stateSince: 10, until: 70, angle: .81, facing: -1, x: 3, y: -2, size: .8,
  });
  const { sink, parts } = recorder(0, 40);
  for (const change of [{ card: 'shove' }, { state: 'strike' }, { state: 'opening' },
    { flags: 0 }, { deadAt: 39 }, { look: 'enemy_la3_giant_mire_troll' }]) {
    paintTreantSeam({ ...tree, ...change }, sink);
  }
  expect(parts).toHaveLength(0);
  paintTreantSeam(tree, sink);
  for (const degrees of [0, 60, 89, 90, 91, 120, 180, 240, 269, 270, 271]) {
    const a = tree.angle + degrees * Math.PI / 180;
    const x = tree.x + tree.size * Math.cos(a), y = tree.y + tree.size * Math.sin(a);
    expect(parts.some(p => inPart(p, x, y)), String(degrees)).toBe(degrees > 90 && degrees < 270);
  }
});
