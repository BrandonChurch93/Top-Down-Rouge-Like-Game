import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { bodyDef } from '../../../src/sim/enemies/bodies';
import { enemies } from '../../../src/sim/enemies/index';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { huntEntry } from '../../../src/world/bodies/hunt-entry';
import { paceCycle } from '../../../src/world/bodies/pace-clock';
import { SHADOW_FRAME } from '../../../src/world/bodies/regular';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { enter, lordFixture, own, rideTo, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { recorder } from '../marks/raster';

it.each([{ land: 7, primary: true }, { land: 7, primary: false }, { land: 2, primary: false }])(
  'LA$land primary=$primary: only the committed hunt helper coils before its strike; both keep a solid shadow', ({ land, primary }) => {
  hold(JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')));
  const art: PackJson = JSON.parse(readFileSync('public/assets/la' + land + '/pack.json', 'utf8'));
  hold(primary ? { ...art, frames: Object.fromEntries(Object.entries(art.frames)
    .filter(([, frame]) => art.sheets[frame.sheet]!.file === 'field-la7.webp')) } : art);
  onTestFinished(() => drop(art));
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
        if (primary && frame === base && (q.state === 'tell' || q.state === 'strike')) {
          const dir = first.act!.dir;
          expect(_w * dir.x).toBeGreaterThan(0);
          if (q.state === 'tell') {
            const edge = bend?.pins?.points.filter(p => p.u === 1);
            expect((edge?.[0]?.dv ?? 0) * dir.y).toBeGreaterThan(0);
            expect(edge?.at(-1)?.dv).toBeCloseTo(0);
          } else expect(bend!.dx * dir.x + bend!.dy * dir.y).toBeGreaterThan(0);
        }
        if (bend) bent = true;
      };
      fieldPainter(q.look)!(q, sink);
      expect(frames).toContain(SHADOW_FRAME);
      if (q.state === 'tell' || q.state === 'strike') {
        expect(q.id).toBe(first.id);
        expect(q.card).toBe('Cut-in, Pack Flanker');
        expect(frames).toContain(primary ? base : base + '_' + q.state);
        expect(bent).toBe(true);
        seen.add(q.state);
      } else if (!q.state) {
        if (land === 7 && q.huntEntry !== undefined) {
          const cycle = paceCycle(q, now);
          const stride = !primary && cycle !== undefined && cycle < .5;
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
  if (land === 7 && !primary) expect(rising).toEqual(new Set(pack.map(e => e.id)));
});
