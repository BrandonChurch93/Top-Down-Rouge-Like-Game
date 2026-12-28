import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { loanAt } from '../../../src/sim/cards/pool';
import { BRIDGE, shapeOfLevel } from '../../../src/sim/field/maps';
import { weaponLines } from '../../../src/world/effects/index';
import { PYRE_LOOK } from '../../../src/world/effects/pyre';
import { recorder } from '../../scenes/level/run';
import { checkRows } from '../../sim/weapons/helper';
import { made, put, step } from '../../sim/weapons/made_loop';

const rows = checkRows(PYRE_LOOK);
const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
const paint = weaponLines(name => pack.frames[name] ?? null).find(line => line.look === PYRE_LOOK)!.painter;

it.each([rows[0]!, rows.at(-1)!])('$label: the bridge Ogre-Knight is inside visible fire on every Pyre hit', row => {
  const loan = loanAt('LA1.5', []);
  expect(loan).toBe(PYRE_LOOK);
  expect(shapeOfLevel(5)).toBe(BRIDGE);
  const run = made('LA1.5', { id: PYRE_LOOK, rank: row.rank, form: row.form }, { loan });
  const { state } = run.sim;
  const { x, y } = state.rider.pos;
  const ogre = put(run, 'enemy_la1_ogre_knight', { x, y: y + 2.7 });
  const ram = put(run, 'enemy_la1_battering_rammer', { x: x - 3.5, y });
  const scene = new SceneModel();
  const hits = new Set<number>();
  let warned = false;
  for (let i = 0; i < run.sim.ctx.ticks(1.5); i++) {
    const events = step(run);
    scene.tick(state, events);
    const items = scene.list(state, 1);
    const rings = items.filter(o => o.kind === 'shape' && o.look === PYRE_LOOK && o.shape === 'ring' && o.endAt === undefined);
    const lane = state.hazards.find(h => h.ownerId === ram.id && h.phase === 'tell');
    const warning = lane && items.find(o => o.kind === 'hazard' && o.id === lane.id);
    if (warning && rings.length) {
      expect(paint.dimInMark).toBe(true);
      expect(rings.every(o => items.indexOf(o) < items.indexOf(warning))).toBe(true);
      warned = true;
    }
    const hit = events.find(e => e.type === 'enemyHit' && e.id === ogre.id && e.weapon === PYRE_LOOK && e.kind !== 'status');
    if (hit?.type !== 'enemyHit') continue;
    const ring = rings.find(o => Math.abs(hit.pos.y - o.y) - ogre.hurtRadius <= o.size &&
      Math.abs(hit.pos.y - o.y) + ogre.hurtRadius >= o.size2)!;
    const rec = recorder();
    paint(ring, { ...rec.sink, now: state.clock.tick });
    const front = rec.pictures.filter(p => !p.add && p.frame === 'fx-trail/front');
    expect(front.some(p => Math.abs(p.x - hit.pos.x) < ogre.hurtRadius && p.y > ring.y &&
      p.y + p.sy * p.ay! >= hit.pos.y - ogre.hurtRadius)).toBe(true);
    hits.add(ring.id);
  }
  expect(hits.size).toBe(row.form === 'evolved' ? 2 : 1);
  expect(warned).toBe(true);
});
