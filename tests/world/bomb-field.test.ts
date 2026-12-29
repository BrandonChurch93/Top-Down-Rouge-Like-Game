import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { isLobRing, KEG_KIND, KEG_LOB, KEG_SHADOW_FORM } from '../../src/scenes/level/kegs';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { bombardier } from '../../src/sim/boss/bombardier';
import { backdraftBloom } from '../../src/sim/boss/bombardier-la2';
import { edgeAndShadow } from '../../src/world/bodies/plan';
import { installEffects } from '../../src/world/effects/index';
import { ANY, register, unregister } from '../../src/world/index';
import { drop, frameInfo, hold, type PackJson } from '../../src/world/sheets/pack';
import { recorder } from '../scenes/level/run';
import { roleFixture, standing, tick, until } from '../sim/boss/role-helpers';

it('lists and paints the Rotcap’s airborne Bo1 bulb above a growing shadow on its original lock without the Keep pack', () => {
  const sign = backdraftBloom();
  const f = roleFixture(frame => bombardier(frame, [sign]), 'Bombardier', false, sign.land);
  const { state } = f;
  const model = new SceneModel();
  const packs = ['common', 'la2'].map(name =>
    JSON.parse(readFileSync(`public/assets/${name}/pack.json`, 'utf8')) as PackJson);
  try {
    for (const pack of packs) hold(pack);
    // Register only the production lob painter. SceneModel suppresses both
    // rows without it; the regional branch in layItem needs the fight too.
    installEffects({ frameInfo, ANY, paint(pack, kind, look, form, painter) {
      if (pack === 'common' && kind === KEG_KIND && look === KEG_LOB) register(kind, look, form, painter);
    } });
    expect(frameInfo('fx-keg/stand-1')).toBeNull();
    until(f, () => standing(f).some(isLobRing), 'first Spore Lob');
    const h = standing(f).find(isLobRing)!;
    if (h.shape.kind !== 'circle') throw Error('Bo1 needs a landing ring');
    const { x, y } = h.shape;
    const from = { ...f.body.pos };
    let events = 0;
    function update() {
      model.tick(state, f.ctx.events.slice(events));
      events = f.ctx.events.length;
    }
    function draw() {
      const rows = model.list(state, 0).filter(row => row.kind === KEG_KIND && row.look === KEG_LOB && row.id === h.id);
      expect(rows.map(row => row.form)).toEqual([KEG_SHADOW_FORM, '']);
      const [shadow, bulb] = rows.map(row => {
        const rec = recorder();
        expect(layItem(row, rec.sink, undefined, false, state)).toBe(true);
        expect(rec.pictures).toEqual([]);
        return rec.parts;
      });
      expect(shadow!.length).toBeGreaterThan(0);
      expect(shadow!.every(p => p.shape === 'disc' && p.x === x && p.y === y &&
        p.colour === edgeAndShadow().shadowRgb && p.alpha > 0)).toBe(true);
      const skin = bulb!.find(p => p.colour === 0xcf5417);
      expect(skin).toBeDefined();
      expect(bulb!.some(p => p.colour === edgeAndShadow().shadowRgb)).toBe(false);
      return { width: Math.max(...shadow!.map(p => p.sx)), skin: skin! };
    }
    update();
    const first = draw();
    expect(first.skin.x).toBeCloseTo(from.x);
    const mid = (state.clock.tick + h.liveAt) / 2;
    while (state.clock.tick < mid) { tick(f); update(); }
    const half = draw();
    expect(half.width).toBeGreaterThan(first.width);
    expect(half.skin.x).toBeCloseTo((from.x + x) / 2);
    expect(half.skin.y).toBeLessThan(Math.min(from.y, y));
    // Standing still stacks all three washes over the last lob's warning.
    until(f, () => standing(f).filter(isLobRing).length === f.kit.lob.count, 'overlapping last lock');
    update();
    const rows = model.list(state, 0);
    const shadows = rows.filter(row => row.look === KEG_LOB && row.form === KEG_SHADOW_FORM);
    expect(shadows.map(row => [row.x, row.y])).toEqual(Array(f.kit.lob.count).fill([x, y]));
    const striped = shadows.filter(row => {
      const rec = recorder();
      layItem(row, rec.sink, undefined, false, state);
      return rec.parts.some(p => p.shape === 'box');
    });
    expect(striped.map(row => row.id)).toEqual([standing(f).filter(isLobRing).at(-1)!.id]);
    const fills = rows.filter(row => row.kind === 'hazard' && !row.line);
    expect(rows.indexOf(striped[0]!)).toBeGreaterThan(rows.indexOf(fills.at(-1)!));
  } finally {
    unregister(KEG_KIND, KEG_LOB, ANY);
    for (const pack of packs) drop(pack);
  }
});
