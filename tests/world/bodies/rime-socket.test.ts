import { expect, it } from 'vitest';
import type { PictureBend, WorldItem } from '../../../src/contracts/world';
import { blankItem } from '../../../src/scenes/level/kinds';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { lordHitLA5 } from '../../../src/world/bodies/lord-hit-la5';
import { sovereignAttack } from '../../../src/world/bodies/sovereign-attack';
import { recorder } from '../marks/raster';

it.each([
  ['F1', 'tell', 1, 162],
  ['F7', 'strike', 3, 236.76], // first hip recoil, just below the flinch hinge
] as const)('%s moves the whole grip at its haft row, not the loose ice', (card, state, picture, row) => {
  const look = 'enemy_la5_the_winter_sovereign';
  const body: WorldItem = { ...blankItem(), kind: 'enemy', form: 'boss', flags: 0, look,
    card, state, picture, stateSince: 0, until: ticksOf(1.5) };
  const key = 'field-la5/' + look + (picture === 1 ? '_tell' : '_phase3_strike');
  const w = -254.5, h = 216, rot = .37;
  function draw(bend?: PictureBend) {
    const { sink, parts } = recorder(0, ticksOf(.45));
    sovereignAttack(body, sink, key, 3, 4, w, h, rot, bend);
    return parts;
  }
  const base = draw();
  expect(base).toHaveLength(card === 'F1' ? 12 : 20);
  const hit = lordHitLA5(body, key, w, h, rot, 0);
  expect(hit).toBeDefined();
  expect(draw(hit)).toEqual(base);

  // A deeper bend reaches the socket halfway, in world axes despite mirror and lean.
  const socket = (row - 432) / 2;
  const moved = draw({ from: socket + 30, to: socket - 30, dx: 6, dy: -4 });
  for (const [i, part] of base.slice(0, 12).entries()) {
    expect(moved[i]!.x - part.x).toBeCloseTo(3, 8);
    expect(moved[i]!.y - part.y).toBeCloseTo(-2, 8);
  }
  expect(moved.slice(12)).toEqual(base.slice(12));
});
