import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { STEER_GRID } from '../../../src/sim';
import { lookFor } from '../../../src/world/index';
import { showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { made, step } from '../../sim/weapons/made_loop';

it('coils the first Giant Snow Stalker Cut-in and springs up the original lane after a sidestep', () => {
  const run = made('LA5.2', null), scene = new SceneModel();
  const { state, ctx } = run.sim;
  state.due.bossWarning = 0;
  run.modules.boss.warning(state, ctx);
  const advance = (x = 0) => scene.tick(state, step(run, [{ type: 'steer', x, y: 0 }]));
  for (let n = 0; n < ctx.ticks(16) && state.boss?.pose !== 'rest'; n++) advance();
  const fight = state.boss!;
  const cat = state.enemies.find(e => e.id === fight.enemyId)!;
  const restEnd = cat.act!.until;
  while (state.clock.tick + 1 < restEnd) advance();
  const { x, y } = fight.ring!;
  cat.pos = { x, y };
  state.rider.pos = { x: x - .65, y: y - 1.9 };
  advance();
  const lane = state.hazards.find(q => q.ownerId === cat.id && q.attack === 'Giant Cut-in' && q.phase === 'tell')!;
  const angle = Math.atan2(-1.9, -.65);
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));
  const key = 'field-la5/enemy_la5_snow_stalker', sheet = pack.frames[key]!.sheet;
  showSheet(pack, sheet, true);
  try {
    function muzzle() {
      const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === cat.id)!;
      expect(row.angle).toBeCloseTo(angle);
      expect(row.facing).toBe(-1);
      const pics: Parameters<WorldSink['picture']>[] = [];
      lookFor(row.kind, row.look, row.form)!(row, { now: state.clock.tick, add() {}, picture: (...p) => pics.push(p) });
      const [, , , w, h, rot, , , , , , , bend] = pics.find(p => p[0] === key)!;
      expect(w).toBeLessThan(0);
      const pin = bend?.pins?.points.find(p => p.u === 184/192 && p.v === 55/95);
      const u = (184/192 - .5 + (pin?.du ?? 0))*w, v = (55/95 - 1 + (pin?.dv ?? 0))*h;
      return u*Math.cos(angle - rot) + v*Math.sin(angle - rot);
    }
    const start = muzzle();
    const launch = lane.liveAt;
    while (state.clock.tick + 1 < launch) advance(STEER_GRID);
    expect(state.rider.pos.x).toBeGreaterThan(cat.pos.x);
    const loaded = muzzle();
    expect(lane.phase).toBe('tell');
    advance();
    expect(lane.phase).toBe('live');
    const spring = muzzle();
    expect(loaded).toBeLessThan(start);
    expect(spring).toBeGreaterThan(start);
  } finally { showSheet(pack, sheet, false); }
});
