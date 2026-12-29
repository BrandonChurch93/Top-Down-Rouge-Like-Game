import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { skylordOwn } from '../../src/sim/boss/skylord';
import { hold, drop, type PackJson } from '../../src/world/sheets/pack';
import { recorder } from '../scenes/level/run';
import { made, step } from '../sim/weapons/made_loop';

it('carries the Ember Wyrm shadow from the S1 lock through the live pass and perch', () => {
  const run = made('LA6.4', null);
  const { state, ctx } = run.sim;
  const model = new SceneModel();
  const packs = ['common', 'la6'].map(p => JSON.parse(readFileSync('public/assets/' + p + '/pack.json', 'utf8')) as PackJson);
  state.due.bossWarning = ctx.data.level('LA6.4').fights.findIndex(f => f.card.includes('Ember Wyrm'));
  run.modules.boss.warning(state, ctx);
  try {
    for (const pack of packs) hold(pack);
    const widths: number[] = [];
    let live = 0;
    for (let i = 0; i < ctx.ticks(20); i++) {
      model.tick(state, step(run));
      const fight = state.boss;
      if (fight?.stage !== 'fight') continue;
      const own = skylordOwn(fight);
      const rows = model.list(state, .5);
      const body = rows.find(r => r.kind === 'enemy' && r.id === fight.enemyId);
      if (!body) continue;
      if (body.card !== 'S1' && own.phase !== 'perch') continue;
      const rec = recorder();
      layItem(body, {...rec.sink, now: state.clock.tick}, undefined, false, state);
      const [shadow, cut] = rec.pictures;
      expect(shadow).toMatchObject({ frame: 'body-common/shadow', x: body.x, y: body.y });
      expect(shadow!.alpha).toBeGreaterThan(0);
      const front = rows.find(h => h.kind === 'hazard' && h.card === 'S1' && h.liveBox)?.liveBox;
      if (own.phase === 'tell') {
        expect(cut).toBeUndefined();
        expect(front).toBeUndefined();
        widths.push(shadow!.sx);
      } else if (own.phase === 'strike') {
        expect(cut?.frame).toContain('ember_wyrm_strike');
        expect(front).toBeDefined();
        expect(body.facing).toBe(Math.sign(front!.hx));
        expect(front!.w).toBeCloseTo(.9);
        live++;
      } else if (own.phase === 'perch') {
        expect(widths[0]).toBeGreaterThan(widths.at(-1)!);
        expect(live).toBe(ctx.ticks(own.lane.length / 10));
        expect(front).toBeUndefined();
        expect(cut?.frame).toContain('ember_wyrm_open');
        expect(fight.open).toBe(true);
        return;
      }
    }
    expect.fail('no perch');
  } finally { for (const pack of packs) drop(pack); }
});
