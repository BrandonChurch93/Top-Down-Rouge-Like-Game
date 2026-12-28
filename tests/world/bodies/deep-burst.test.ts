import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { lookFor } from '../../../src/world/index';
import { SHADOW_FRAME } from '../../../src/world/bodies/regular';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../../scenes/level/run';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';

it('opens a Lit Fuse on the impact tick, leaves drifting smoke, and respects effect settings', () => {
  const packs: PackJson[] = ['common', 'la2'].map(p => JSON.parse(readFileSync('public/assets/' + p + '/pack.json', 'utf8')));
  packs.forEach(p => hold(p));
  try {
    const bed = makeBed(1, VIEW_OF_ONE, 'LA2.3');
    const { state, ctx } = bed, scene = new SceneModel();
    const puff = bed.put(bodyId(ctx.data, 'LA2', 'Spore Puff'), 'regular', { x: state.rider.pos.x - 3, y: state.rider.pos.y });
    const step = (n = 1) => bed.step(n, () => scene.tick(state, bed.events.splice(0)));
    const body = () => scene.list(state, 0).find(o => o.kind === 'enemy' && o.id === puff.id);
    const paint = (flashing = 'on', brightnessPct = 100) => {
      const item = body()!, rec = recorder();
      expect(item.card).toBe('Lit Fuse, Sapper');
      lookFor(item.kind, item.look, item.form)!(item, { ...rec.sink, now: state.clock.tick, flashing, brightnessPct });
      expect(rec.pictures.some(p => p.frame === SHADOW_FRAME)).toBe(false);
      return rec;
    };
    for (let i = 0; i < 360 && !puff.act; i++) step();
    step(puff.act!.until - state.clock.tick);
    const { strikeUntil, recoverUntil } = state.departed.find(d => d.enemyId === puff.id)!.blast!;
    const impact = paint();
    const spark = (rec: ReturnType<typeof recorder>) => rec.pictures.find(p => p.frame === 'fx-steel/spark-1');
    expect(spark(impact)).toMatchObject({ add: true, alpha: 1 });
    expect(impact.parts).toHaveLength(0);
    expect(spark(paint('on', 25))!.alpha).toBeCloseTo(.25);
    expect(spark(paint('reduced'))!.alpha).toBeLessThan(1);
    expect(paint('off').pictures.some(p => p.add)).toBe(false);
    scene.setReduceMotion(true);
    const still = paint();
    expect(still.pictures.every(p => p.frame.startsWith('fx-steel/puff-') && !p.add)).toBe(true);
    step(2);
    expect(paint().parts).toEqual(still.parts);
    scene.setReduceMotion(false);
    expect(paint().parts.some(p => p.shape === 'sector')).toBe(true);
    step(strikeUntil - state.clock.tick);
    const smoke = paint().pictures;
    expect(smoke.length).toBeGreaterThan(0);
    expect(smoke.every(p => p.frame.startsWith('fx-steel/puff-'))).toBe(true);
    step(recoverUntil - state.clock.tick - 1);
    const last = paint();
    expect(last.pictures[0]!.alpha).toBeLessThan(smoke[0]!.alpha);
    expect(last.parts).toHaveLength(0);
    step();
    expect(body()).toBeUndefined();
  } finally {
    packs.forEach(p => drop(p));
  }
});

it('retains only the Deep Fuse burst, never an upright Spore Puff or its shadow', () => {
  const packs: PackJson[] = ['common', 'la2'].map(p => JSON.parse(readFileSync('public/assets/' + p + '/pack.json', 'utf8')));
  packs.forEach(p => hold(p));
  try {
    const bed = makeBed(1, VIEW_OF_ONE, 'LA2.3');
    const { state, ctx } = bed, scene = new SceneModel();
    const puff = bed.put(bodyId(ctx.data, 'LA2', 'Spore Puff'), 'elite', { x: state.rider.pos.x - 4, y: state.rider.pos.y });
    const step = (n = 1) => bed.step(n, () => scene.tick(state, bed.events.splice(0)));
    const body = () => scene.list(state, 0).find(o => o.kind === 'enemy' && o.id === puff.id);
    const base = 'field-la2/enemy_la2_spore_puff';
    const frames = () => {
      const item = body()!;
      const { sink, pictures } = recorder();
      lookFor(item.kind, item.look, item.form)!(item, { ...sink, now: state.clock.tick });
      return pictures.map(p => p.frame);
    };
    for (let i = 0; i < 360 && !puff.act; i++) step();
    const tell = puff.act!;
    step(tell.until - state.clock.tick - 1);
    expect(frames()).toContain(SHADOW_FRAME);
    step();
    const { strikeUntil, recoverUntil } = state.departed.find(d => d.enemyId === puff.id)!.blast!;
    const stale = new Map<string, number>();
    while (state.clock.tick < recoverUntil) {
      const now = state.clock.tick, strike = now < strikeUntil;
      const item = body()!;
      expect([item.form, item.card, item.state, item.stateSince, item.until]).toEqual([
        'elite', 'Deep Fuse, elite Sapper', strike ? 'strike' : 'recover',
        strike ? tell.until : strikeUntil, strike ? strikeUntil : recoverUntil,
      ]);
      // Allow the cracking cut on impact, but no intact body during recovery.
      for (const f of frames()) {
        if (f === SHADOW_FRAME || f === base || f === base + '_tell' || (!strike && f === base + '_strike')) {
          if (!stale.has(f)) stale.set(f, now);
        }
      }
      step();
    }
    expect(body()).toBeUndefined();
    expect([...stale]).toEqual([]);
  } finally {
    packs.forEach(p => drop(p));
  }
});
