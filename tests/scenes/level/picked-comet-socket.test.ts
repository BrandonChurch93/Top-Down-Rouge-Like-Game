import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data';
import { asWorldItem, isKnight } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, STEER_GRID } from '../../../src/sim';
import { weaponLines } from '../../../src/world/effects';
import { riderPainter } from '../../../src/world/rider';

it('joins both sides of a picked Comet orbit to its painted socket through steep sword cuts', () => {
  const sim = createSim(firstRideStart(), 1, 'computer', buildModules());
  const { state, ctx, modules: { cards, weapons } } = sim;
  for (const id of ['spiked_flail', 'fireball']) {
    for (let i = 0; i < settingNumber('rank_cap'); i++) cards.grant(state, ctx, id);
  }
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === 'comet_flail')!);
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const ride = riderPainter(k => frames[k]);
  const paint = weaponLines(k => frames[k]).find(q => q.look === 'comet_flail')!.painter;
  const sides = new Set<number>();
  let gap = 0, cut = false;
  for (let i = 0; i < ctx.ticks(1.5); i++) {
    scene.tick(state, sim.step([{ type: 'steer', x: STEER_GRID, y: 0 },
      { type: 'face', side: -1, x: -100, y: -STEER_GRID }]).events);
    const list = scene.list(state, .5), knight = asWorldItem(list.find(isKnight)!);
    const head = list.find(q => q.look === 'comet_flail' && q.flailRider);
    if (!head) continue;
    const layers: Parameters<WorldSink['picture']>[] = [];
    const sink: WorldSink = { now: state.clock.tick + .5, add() {}, picture(...args) { layers.push(args); } };
    paint(asWorldItem(head), sink);
    ride(knight, sink);
    if (knight.swordSweep !== undefined) {
      expect(layers.some(([k]) => k === 'rider/knight-greatsword')).toBe(true);
      cut = true;
    }
    const [, x, y, , , rot] = layers.find(([k]) => k === 'fx-comet/ball')!;
    expect([x, y]).toEqual([head.x, head.y]);
    sides.add(Math.sign(x - knight.x));
    // The painted stub sits at nine o'clock in the unrotated Comet.
    let tx = x - head.size * Math.cos(rot), ty = y - head.size * Math.sin(rot);
    const links = layers.filter(([k]) => k === 'fx-flail/chain');
    expect(links.length).toBeGreaterThan(0);
    if (knight.flailNear) links.push(links.shift()!);
    for (const [, cx, cy, w, , angle] of links.reverse()) {
      const dx = w * Math.cos(angle) / 2, dy = w * Math.sin(angle) / 2;
      gap = Math.max(gap, Math.hypot(cx + dx - tx, cy + dy - ty));
      tx = cx - dx;
      ty = cy - dy;
    }
  }
  expect(cut).toBe(true);
  expect(sides).toEqual(new Set([-1, 1]));
  expect(gap).toBeLessThan(.001);
});
