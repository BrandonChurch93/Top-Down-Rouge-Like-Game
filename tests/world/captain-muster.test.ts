import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { warlord, warlordOwn } from '../../src/sim/boss/warlord';
import { clapperOwn, emptyBankClapper } from '../../src/sim/boss/warlord-la3';
import { captainMuster } from '../../src/world/captain-muster';
import { hold } from '../../src/world/sheets/pack';
import { at, rideTo, roleFixture, tick, until } from '../sim/boss/role-helpers';
import { recorder } from './marks/raster';

it('rims the Captain’s actual guards as they enter protection and the gust reaches them, never the clapper', () => {
  for (const pack of ['common', 'la3']) hold(JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8')));
  const f = roleFixture(frame => warlord(frame, [emptyBankClapper()]), 'Warlord', false, 3);
  f.answer = () => true;
  rideTo(f, f.fight.ring!);
  const role = warlordOwn(f.fight);
  until(f, () => role.guards.length > 0, 'Green Watch Call');
  const guards = role.guards.map(g => f.state.enemies.find(e => e.id === g.id)!);
  const near = guards[0]!, far = guards[1]!;
  near.pos = at(role.banner, Math.PI, 1);
  far.pos = at(role.banner, Math.PI, 4);
  near.prev = { ...near.pos };
  far.prev = { ...far.pos };
  tick(f);
  const scene = new SceneModel();
  function contour() {
    scene.tick(f.state, []);
    const q = scene.list(f.state, 0).find(i => i.kind === 'enemy' && i.id === near.id)!;
    const { sink } = recorder(1 / 48, f.state.clock.tick);
    const colours = new Set<number>();
    let silhouette = '', picture = '';
    layItem({ ...q, emptyBanner: captainMuster(f.state, near) }, { ...sink,
      picture(key) { if (key.includes(near.body)) picture = key; },
      shapeOf(key, _x, _y, _w, _h, _rot, tint) {
        if (key.includes(near.body)) {
          silhouette = key;
          colours.add(tint);
        }
      },
    }, undefined, false, f.state);
    expect(colours.size).toBe(1);
    expect(silhouette).toBe(picture);
    return [...colours][0];
  }
  expect(captainMuster(f.state, near)).toEqual({ guarded: true, haste: false });
  expect(captainMuster(f.state, far)).toBeUndefined();
  const guarded = contour();
  until(f, () => role.hasted.some(g => g.id === near.id), 'Bank-Turn Toll reaches near guard');
  expect(captainMuster(f.state, far)).toBeUndefined();
  expect(contour()).not.toBe(guarded);
  until(f, () => clapperOwn(f.fight).window > f.state.clock.tick, 'empty bank');
  const clapper = f.state.enemies.find(e => e.id === role.clapper)!;
  expect(captainMuster(f.state, clapper)).toBeUndefined();
  rideTo(f, clapper.pos);
  clapper.hp--;
  tick(f);
  expect(clapperOwn(f.fight).rung).toBe(true);
  expect(captainMuster(f.state, near)).toMatchObject({ haste: true });
});
