import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { noteDeparture } from '../../../src/sim/contract/state';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { ANY, register, unregister } from '../../../src/world/index';
import { beatsOf, makeEliteBed, start } from '../../sim/enemies/elites/bed';

it.each(['hit', 'kill', 'cancel'])('locks the veteran star through release: %s', outcome => {
  // The rider consumes the event queue. Keep it for the death scene instead.
  const bed = makeEliteBed('Judicator of the Gate', outcome === 'hit', true);
  const { e, state } = bed;
  state.meta.level = bed.data.level('LA8.6');
  state.meta.start = { ...state.meta.start, level: 'LA8.6' };
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  hold(pack);
  const scene = new SceneModel(), paint = fieldPainter(e.body)!;
  register('enemy', e.body, ANY, paint);
  try {
    bed.rider(1.5, 1.5);
    const card = bed.cards[start(bed, 'Judgement Halberd-Cross, Judicator of the Gate')]!;
    const draw = () => {
      const body = scene.list(state, 1).find(i => i.kind === 'enemy' && i.id === e.id)!;
      const keys: string[] = [];
      paint(body, { now: state.clock.tick, add() {}, picture: key => keys.push(key) });
      return keys.find(k => k.includes('judicator'));
    };
    scene.tick(state, []);
    bed.step(card.acts[0]!.tell + card.acts[0]!.strike);
    scene.tick(state, []);
    const base = 'field-la8-veteran/' + e.body;
    expect(draw()).toBe(base + '_tell');
    const star = bed.hazards().filter(h => h.phase === 'tell');
    expect(star).toHaveLength(4);
    const locked = star.map(h => ({ ...h.shape }));
    const release = star[0]!.liveAt;
    for (let t = 0; t < card.acts[1]!.tell; t++) {
      bed.rider(1.5, Math.max(0, 1.5 - .04 * t));
      bed.step();
      if (state.clock.tick < release) scene.tick(state, []);
    }
    expect(bed.hazards().filter(h => h.phase === 'live').map(h => h.shape)).toEqual(locked);
    expect(bed.hits).toHaveLength(0);
    const weapon = state.meta.start.loadout.starter;
    const beats = beatsOf(bed).filter(b => b.tick === release);
    const events = [...(outcome === 'cancel' ? [] : beats),
      { type: 'enemyHit' as const, tick: release, id: e.id, weapon, amount: 1, crit: false, pos: e.pos }];
    if (outcome !== 'hit') {
      expect(beats.filter(b => b.beat === 'strike')).toHaveLength(4);
      e.hp = 0;
      noteDeparture(state, e, true, weapon);
      bed.leave();
      state.enemies = [];
      scene.tick(state, [...events, { type: 'enemyKilled', tick: release, id: e.id, body: e.body, form: e.form, weapon, credit: true, pos: e.pos }]);
      expect(bed.hazards().every(h => h.phase === 'spent')).toBe(true);
      expect(draw()).toBe(base + (outcome === 'cancel' ? '_tell' : '_strike'));
      return;
    }
    scene.tick(state, events);
    expect(draw()).toBe(base + '_strike');
    bed.step(star[0]!.endAt - release);
    scene.tick(state, []);
    expect(bed.bag().guard).toBe('down');
    expect(draw()).toBe(base + '_strike');
    bed.step(bed.ctx.ticks(.85) - 1);
    scene.tick(state, []);
    expect(bed.bag().guard).toBe('down');
    expect(draw()).toBe(base + '_strike');
    bed.step();
    scene.tick(state, []);
    expect(bed.bag().guard).toBe('up');
    expect(draw()).not.toBe(base + '_strike');
  } finally {
    unregister('enemy', e.body, ANY);
    drop(pack);
  }
});
