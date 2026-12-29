import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { SHADOW_FRAME } from '../../../src/world/bodies/regular';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { enter, hazards, lordFixture, own, tick, toPhase, untilStep } from '../../sim/boss/lords/helpers';

it('releases the Glass glint only on the true Queen for the one live G6 line', () => {
  for (const name of ['common', 'la7']) {
    const pack: PackJson = JSON.parse(readFileSync('public/assets/' + name + '/pack.json', 'utf8'));
    hold(pack);
    onTestFinished(() => drop(pack));
  }
  const f = lordFixture({ land: 7 }), scene = new SceneModel();
  const queen = enter(f);
  toPhase(f, 2);
  untilStep(f, 'tell', 'G6');
  const line = hazards(f)[0]!;
  for (;;) {
    scene.tick(f.state, []);
    const rows = scene.list(f.state, 1).filter(q => q.kind === 'enemy' && q.look === queen.body);
    const live = own(f).step === 'strike';
    expect(rows).toHaveLength(2);
    for (const row of rows) {
      let flash = 0, shadow = 0, torso = 0;
      layItem(row, {
        now: f.state.clock.tick,
        add(_shape, _x, _y, _w, _h, _rot, colour) { if (colour === 0xf0fffc) flash++; },
        picture(key) { if (key === SHADOW_FRAME) shadow++; },
        part() { torso++; },
      }, undefined, false, f.state);
      const real = row.id === queen.id;
      expect(shadow).toBe(Number(real));
      expect(torso > 0).toBe(!real);
      expect(flash).toBe(Number(real && live));
    }
    if (own(f).step === 'recovery') break;
    expect(hazards(f)).toHaveLength(1);
    expect(line.phase).toBe(live ? 'live' : 'tell');
    tick(f);
  }
  expect(hazards(f)).toHaveLength(0);
}, 30000);
