import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { hold, drop } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { enter, hazards, lordFixture, own, tick, ticks, toGate, untilStep } from '../../sim/boss/lords/helpers';
import { recorder } from '../marks/raster';

it('carries the resident Furnace Lance into the first protected lift on Resume', () => {
  const f = lordFixture({ land: 6, rider: false }), body = enter(f);
  f.modules.boss.resumed!(f.state, f.ctx);
  const scene = new SceneModel(), key = 'field-la6/enemy_la6_the_ashen_monarch';
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
  const base = { ...pack, frames: { [key]: pack.frames[key] } };
  hold(base, []);
  function draw() {
    scene.tick(f.state, []);
    const actor = scene.list(f.state, 1).find(it => it.kind === 'enemy' && it.id === body.id)!;
    const { sink } = recorder(0, f.state.clock.tick);
    const cuts: Parameters<typeof sink.picture>[] = [];
    sink.picture = (...p) => { if (p[0] === key) cuts.push(p); };
    layItem(actor, sink);
    expect(cuts).toHaveLength(1);
    return cuts[0]![12]?.pins?.points;
  }
  try {
    untilStep(f, 'strike', 'A1');
    expect(draw()?.some(p => p.dv > 0)).toBe(true);
    expect(hazards(f).some(h => h.phase === 'live')).toBe(true);
    toGate(f);
    tick(f);
    expect(own(f).step).toBe('break');
    expect(hazards(f).some(h => h.phase === 'live')).toBe(false);
    ticks(f, f.ctx.ticks(f.data.number('lord_gate_key_every_s')) - 1);
    const raised = draw()!;
    expect(raised.some(p => p.u > .7 && p.v > .6 && p.dv < -.1)).toBe(true);
    expect(raised.filter(p => p.v === 1).every(p => p.dv === 0)).toBe(true);
    ticks(f, own(f).until - f.state.clock.tick - 1);
    expect(draw()!.every(p => Math.abs(p.dv) < .001)).toBe(true);
  } finally { drop(base); }
});

it('ends Furnace Lance on the last rear spark and lowers the point before returning to guard', () => {
  const f = lordFixture({ land: 6, rider: false }), body = enter(f);
  const model = new SceneModel();
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
  hold(pack);
  try {
    untilStep(f, 'strike', 'A1');
    const base = 'field-la6/enemy_la6_the_ashen_monarch';
    let sparks = false;
    const tipBelowHand: number[] = [];
    while (own(f).step === 'strike' || own(f).step === 'recovery') {
      model.tick(f.state, []);
      const actor = model.list(f.state, 0).find(it => it.kind === 'enemy' && it.id === body.id)!;
      const { sink } = recorder(0, f.state.clock.tick);
      const cuts: Parameters<typeof sink.picture>[] = [];
      sink.picture = (...args) => { cuts.push(args); };
      layItem(actor, sink);
      const [key, , , w, h, rot] = cuts.at(-1)!;
      const active = hazards(f).filter(h => h.phase === 'live');
      if (actor.state === 'strike') {
        expect(key).toBe(base + '_strike');
        if (active.some(h => h.own['part'] === 'sparks')) sparks = true;
      } else {
        expect(sparks).toBe(true);
        expect(active).toHaveLength(0);
        expect(actor.flags & FLAG.open).toBe(0);
        expect(key).toBe(base);
        // Project the actual glove-to-point vector in the 508 x 264 guard cut.
        tipBelowHand.push(299 * w / 508 * Math.sin(rot) - 50 * h / 264 * Math.cos(rot));
      }
      tick(f);
    }
    expect(tipBelowHand[0]).toBeGreaterThan(0);
    expect(tipBelowHand[Math.floor(tipBelowHand.length / 2)]!).toBeGreaterThan(tipBelowHand[0]!);
    expect(tipBelowHand.at(-1)!).toBeLessThan(0);
  } finally {
    drop(pack);
  }
});
