import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { skylordOwn } from '../../src/sim/boss/skylord';
import { STEER_GRID, type InputBody } from '../../src/sim/contract/inputs';
import { bodyId, hostOf } from '../../src/sim/enemies/index';
import { ridgeAt, ridges } from '../../src/sim/enemies/ridges';
import { hold, drop, type PackJson } from '../../src/world/sheets/pack';
import { recorder } from '../scenes/level/run';
import { made, put, step } from '../sim/weapons/made_loop';

it('rides clear of the first Roc drum beside a late Jackal ridge', () => {
  const run = made('LA4.3', null);
  const { state, ctx } = run.sim;
  const model = new SceneModel();
  const packs = ['common', 'la4'].map(p => JSON.parse(readFileSync('public/assets/' + p + '/pack.json', 'utf8')) as PackJson);
  state.due.bossWarning = ctx.data.level('LA4.3').fights.findIndex(f => f.card.includes('Great Roc'));
  run.modules.boss.warning(state, ctx);
  let inputs: InputBody[] = [];
  let locked = false, crest = false, landed = false;
  let rolling = 0, impact = 0;
  const widths: number[] = [];
  try {
    for (const pack of packs) hold(pack);
    for (let i = 0; i < ctx.ticks(30); i++) {
      const events = step(run, inputs);
      inputs = [];
      model.tick(state, events);
      const fight = state.boss;
      if (fight?.stage !== 'fight') continue;
      const own = skylordOwn(fight);
      const rows = model.list(state, .5);
      const body = rows.find(r => r.kind === 'enemy' && r.id === fight.enemyId);
      if (body?.card === 'S1' && own.phase === 'tell') {
        const rec = recorder();
        layItem(body, {...rec.sink, now: state.clock.tick}, undefined, false, state);
        if (rec.pictures[0]?.frame === 'body-common/shadow') widths.push(rec.pictures[0].sx);
      }
      const roll = own.roll;
      if (!locked && roll) {
        locked = true;
        const u = { x: (roll.x1 - roll.x0) / 3, y: (roll.y1 - roll.y0) / 3 };
        expect(Math.hypot(u.x, u.y)).toBeCloseTo(1);
        const jackal = put(run, bodyId(ctx.data, 'LA4', 'Jackal Raider'), { x: -5, y: -5 });
        const origin = ridgeAt(ctx, jackal, { x: 0, y: 0 }, u)!;
        const at = { x: roll.x0 + 2.7 * u.x - origin.mid.x, y: roll.y0 + 2.7 * u.y - origin.mid.y };
        ridges.ended!(state, ctx, hostOf(state, ctx), jackal, { at, dir: u, card: 'Cut-in, Pack Flanker', blocked: false });
        expect(state.hazards.some(h => h.effect === 'solid')).toBe(false);
        const side = { x: -u.y, y: u.x };
        const off = ridgeAt(ctx, jackal, { x: 0, y: 0 }, side)!;
        const beside = { x: roll.x0 + 3.6 * side.x - off.mid.x, y: roll.y0 + 3.6 * side.y - off.mid.y };
        ridges.ended!(state, ctx, hostOf(state, ctx), jackal, { at: beside, dir: side, card: 'Cut-in, Pack Flanker', blocked: false });
        expect(state.hazards.some(h => h.effect === 'solid')).toBe(true);
        inputs.push({ type: 'steer', x: Math.round(-u.y * STEER_GRID), y: Math.round(u.x * STEER_GRID) });
      }
      if (landed && own.phase === 'perch') {
        expect(widths[0]).toBeGreaterThan(widths.at(-1)!);
        return;
      }
      if (!locked || landed) continue;
      if (roll && own.phase === 'strike') {
        expect(Math.hypot(state.rider.pos.x - roll.x0, state.rider.pos.y - roll.y0))
          .toBeGreaterThan(1.6 + ctx.data.number('rider_body_radius_L'));
        impact++;
      }
      if (roll && roll.from >= 0) {
        const box = state.hazards.find(h => h.id === roll.hazard)!.shape;
        if (box.kind !== 'box') throw new Error('missing drum box');
        const drum = rows.find(r => r.kind === 'hazard' && r.card === 'roc-roll')!;
        expect((drum.x + drum.x2) / 2).toBeCloseTo(box.x);
        expect((drum.y + drum.y2) / 2).toBeCloseTo(box.y);
        expect(drum.size).toBeCloseTo(box.w);
        rolling++;
      }
      if (roll && Math.hypot(state.rider.pos.x - roll.x0, state.rider.pos.y - roll.y0) > 2.2)
        inputs.push({ type: 'steer', x: 0, y: 0 });
      expect(events.filter(e => e.type === 'riderHit' && e.from === fight.enemyId)).toHaveLength(0);
      crest ||= !!state.field.barriers?.some(b => b.what === 'ridge');
      if (own.blocks.length) {
        expect(impact).toBe(ctx.ticks(.15));
        expect(rolling).toBe(ctx.ticks(.6));
        expect(crest).toBe(true);
        const block = own.blocks[0]!;
        expect(Math.hypot(block.x, block.y)).toBeCloseTo(3);
        landed = true;
      }
    }
    expect.fail('no first drum');
  } finally { for (const pack of packs) drop(pack); }
});
