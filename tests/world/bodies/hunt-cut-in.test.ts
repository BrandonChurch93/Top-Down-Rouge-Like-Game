import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { bodyDef } from '../../../src/sim/enemies/bodies';
import { enemies } from '../../../src/sim/enemies/index';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { huntEntry } from '../../../src/world/bodies/hunt-entry';
import { paceCycle } from '../../../src/world/bodies/pace-clock';
import { SHADOW_FRAME } from '../../../src/world/bodies/regular';
import { hold } from '../../../src/world/sheets/pack';
import { enter, lordFixture, own, rideTo, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { recorder } from '../marks/raster';

it.each([7, 2])('LA%i: only the committed hunt helper coils before its strike; both keep a solid shadow', land => {
  for (const pack of ['common', 'la' + land]) hold(JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8')));
  const f = lordFixture({ land });
  enter(f);
  toPhase(f, 2);
  f.ctx.modules.enemies.spawn = enemies.spawn;
  const rising = new Set<number>();
  if (land === 7) untilStep(f, 'tell', 'G4');
  const scene = new SceneModel();
  scene.tick(f.state, []);
  const sites = scene.list(f.state, 0).filter(m => m.kind === 'warning' && m.look === 'entry' && m.card === 'G4')
    .map(m => [m.x, m.y]);
  untilStep(f, 'strike', land === 7 ? 'G4' : 'W4');
  const pack = f.state.enemies.filter(e => e.form === 'helper');
  expect(pack).toHaveLength(2);
  const first = pack[0]!;
  const card = bodyDef(f.data, first.body, 'helper').cards[0]!;
  const base = 'field-la' + land + '/' + first.body;
  if (land === 7) {
    expect(base).toBe('field-la7/enemy_la7_gloam_hound');
    expect(pack.map(e => [e.pos.x, e.pos.y])).toEqual(sites);
  }
  const seen = new Set<string>();
  for (let i = 0; i < f.ctx.ticks(4) && own(f).step !== 'tell' && !seen.has('strike'); i++) {
    const now = f.state.clock.tick;
    scene.tick(f.state, []);
    const rows = scene.list(f.state, 1).filter(q => q.kind === 'enemy' && q.form === 'helper');
    expect(rows).toHaveLength(2);
    for (const q of rows) {
      const frames: string[] = [];
      const { sink } = recorder(0, now);
      let bent = false;
      sink.picture = (frame, _x, _y, _w, _h, _r, _tint, _a, _ax, _ay, _add, _cut, bend) => {
        frames.push(frame);
        if (bend) bent = true;
      };
      fieldPainter(q.look)!(q, sink);
      expect(frames).toContain(SHADOW_FRAME);
      if (q.state === 'tell' || q.state === 'strike') {
        expect(q.id).toBe(first.id);
        expect(q.card).toBe('Cut-in, Pack Flanker');
        expect(frames).toContain(base + '_' + q.state);
        expect(bent).toBe(true);
        seen.add(q.state);
      } else if (!q.state) {
        if (land === 7 && q.huntEntry !== undefined) {
          const cycle = paceCycle(q, now);
          const stride = cycle !== undefined && cycle < .5;
          expect(frames.filter(key => key.startsWith('field-'))).toEqual([stride ? base + '_stride' : base]);
          if (stride) rising.add(q.id);
        }
        expect(frames).not.toContain(base + '_tell');
        expect(frames).not.toContain(base + '_strike');
        expect(bent).toBe(!huntEntry(q) && paceCycle(q, now) !== undefined);
      }
    }
    const ring = f.state.boss!.ring!;
    const angle = Math.atan2(ring.y - first.pos.y, ring.x - first.pos.x);
    const d = (card.minL + card.rangeL) / 2;
    rideTo(f, { x: first.pos.x + d * Math.cos(angle), y: first.pos.y + d * Math.sin(angle) });
    f.state.clock.tick++;
    enemies.move(f.state, f.ctx);
    f.modules.boss.move(f.state, f.ctx);
    enemies.cleanUp(f.state, f.ctx);
  }
  expect([...seen]).toEqual(['tell', 'strike']);
  if (land === 7) expect(rising).toEqual(new Set(pack.map(e => e.id)));
});
