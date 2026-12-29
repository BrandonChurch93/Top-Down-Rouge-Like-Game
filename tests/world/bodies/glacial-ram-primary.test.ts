import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { lookFor } from '../../../src/world/index';
import { showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { made, step } from '../../sim/weapons/made_loop';

it('loads and drives the resident Giant Glacial Ram horns up the first locked uphill lane', () => {
  const run = made('LA5.4', null);
  const { state, ctx } = run.sim, scene = new SceneModel();
  state.due.bossWarning = 0;
  run.modules.boss.warning(state, ctx);
  const advance = () => scene.tick(state, step(run));
  for (let i = 0; i < ctx.ticks(16) && state.boss?.pose !== 'rest'; i++) advance();
  const fight = state.boss!;
  const ram = state.enemies.find(e => e.id === fight.enemyId)!;
  while (state.clock.tick + 1 < ram.act!.until) advance();
  const { x, y } = fight.ring!;
  ram.pos = { x, y };
  state.rider.pos = { x: x + .6, y: y - 3 };
  advance();
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));
  const key = 'field-la5/enemy_la5_glacial_ram';
  const sheet = pack.frames[key]!.sheet;
  showSheet(pack, sheet, true);
  try {
    const horn = () => {
      const row = scene.list(state, 1).find(r => r.kind === 'enemy' && r.id === ram.id)!;
      const pics: Parameters<WorldSink['picture']>[] = [];
      lookFor(row.kind, row.look, row.form)!(row, { now: state.clock.tick, add() {}, picture: (...p) => pics.push(p) });
      expect(row.angle).toBeCloseTo(Math.atan2(-3, .6));
      const [, , , w, h, rot, , , ax = .5, ay = 1, , , bend] = pics.find(p => p[0] === key)!;
      expect(w).toBeGreaterThan(0);
      const u = (182/192 - ax)*w, v = (76/149 - ay)*h;
      const weight = bend ? bendWeight(bend, v) : 0;
      if (bend) expect(bendWeight(bend, -.08*h)).toBe(0);
      return u*Math.sin(rot) + v*Math.cos(rot) + (bend?.dy ?? 0)*weight;
    };
    expect(fight.pose).toBe('tell');
    const start = horn();
    while (state.clock.tick + 1 < ram.act!.until) advance();
    const loaded = horn();
    advance();
    expect(fight.pose).toBe('strike');
    const contact = horn();
    expect(loaded).toBeGreaterThan(start);
    expect(contact).toBeLessThan(start);
  } finally { showSheet(pack, sheet, false); }
});
