import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { resumeRide } from '../../../src/sim/loop/sim';
import { lookFor } from '../../../src/world/index';
import { showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { made, step } from '../../sim/weapons/made_loop';

it('raises the resident staff and swings through the first Boreal Sweep after Resume', () => {
  const save = made('LA5.10', null);
  const { state: old, ctx } = save.sim;
  old.due.bossWarning = ctx.data.level(old.meta.start.level).fights.findIndex(f => f.row.lord === true);
  save.modules.boss.warning(old, ctx);
  const run = { ...save, sim: resumeRide(structuredClone(old), save.modules) };
  const { state } = run.sim, scene = new SceneModel();
  const advance = () => scene.tick(state, step(run));
  for (let i = 0; i < ctx.ticks(30) && state.boss?.pose !== 'tell'; i++) advance();
  const fight = state.boss!;
  expect(fight.pose).toBe('tell');
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));
  const key = 'field-la5/enemy_la5_the_winter_sovereign';
  const base = pack.frames[key]!.sheet, strike = pack.frames[key + '_strike']!.sheet;
  showSheet(pack, base, true);
  try {
    function paint(frame = key) {
      const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === fight.enemyId)!;
      expect(row.card).toBe('F1');
      const pics: Parameters<WorldSink['picture']>[] = [];
      lookFor(row.kind, row.look, row.form)!(row, { now: state.clock.tick, add() {}, picture: (...p) => pics.push(p) });
      const [, , , w, h, rot, , , , , , , bend] = pics.find(p => p[0] === frame)!;
      const head = bend?.pins?.points.find(p => p.u === 288/320 && p.v === 48/272);
      const x = (.4 + (head?.du ?? 0))*w, y = (48/272 - 1 + (head?.dv ?? 0))*h;
      return x*Math.sin(rot) + y*Math.cos(rot);
    }
    const start = paint();
    const body = state.enemies.find(e => e.id === fight.enemyId)!;
    const launch = body.act!.until;
    while (state.clock.tick + 1 < launch) advance();
    const raised = paint();
    advance();
    expect(fight.pose).toBe('strike');
    expect(state.hazards.some(q => q.ownerId === body.id && q.phase === 'live')).toBe(true);
    const release = paint();
    const end = body.act!.until;
    while (state.clock.tick + 1 < end) advance();
    const finish = paint();
    showSheet(pack, strike, true);
    paint(key + '_strike');
    expect(raised).toBeLessThan(start);
    expect(release).toBeGreaterThan(raised);
    expect(finish).toBeGreaterThan(release);
  } finally {
    showSheet(pack, strike, false);
    showSheet(pack, base, false);
  }
});
