import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { enter, hazards, lordFixture, own, tick, until, untilStep } from '../../sim/boss/lords/helpers';
import { inRange, toTell } from '../../sim/boss/lords/lord-suite';
import { recorder } from '../marks/raster';

it('bows and releases Thorn Courtesy from the solid Queen after resuming out of Mirror Court', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8'));
  const f = lordFixture({ land: 7 }), scene = new SceneModel();
  const look = enter(f).body, base = 'field-la7/' + look;
  const show = (key: string) => {
    const slot = pack.frames[key]!.sheet;
    showSheet(pack, slot, true);
    onTestFinished(() => { showSheet(pack, slot, false); });
  };
  show(base);
  const draw = () => {
    scene.tick(f.state, []);
    const rows = scene.list(f.state, 1).filter(r => r.kind === 'enemy' && r.look === look);
    return rows.map(row => {
      const { sink, parts } = recorder(0, f.state.clock.tick);
      let key = '', bow: number | undefined;
      let bud: { x: number; y: number } | undefined;
      sink.picture = (name, x, y, w, h, rot, _tint, _alpha, ax, ay, _add, _cut, bend) => {
        if (!name.startsWith(base)) return;
        key = name;
        if (bend) bow = bend.dy * Math.cos(rot) - bend.dx * Math.sin(rot);
        if (name === base && row.card === 'G1' && bend) {
          const u = (62/206 - ax!) * w, v = (46/320 - ay!) * h;
          bud = { x: x + u*Math.cos(rot) - v*Math.sin(rot) + bend.dx,
            y: y + u*Math.sin(rot) + v*Math.cos(rot) + bend.dy };
        }
      };
      fieldPainter(look)!(row, sink);
      if (bud) {
        const tip = parts.find(p => p.colour === 0xffdda1)!;
        expect(tip.x).toBeCloseTo(bud.x);
        expect(tip.y).toBeCloseTo(bud.y);
      }
      return { key, bow, pale: row.pale, buds: parts.filter(p => p.colour === 0xffdda1).length,
        line: parts.filter(p => p.colour === 0x52777a).length };
    });
  };
  toTell(f, 'G2', () => inRange(f));
  const copies = draw().filter(r => r.pale !== undefined);
  expect(copies).toHaveLength(2);
  for (const copy of copies) expect(copy).toMatchObject({ bow: undefined, buds: 0, line: 0 });
  f.modules.boss.resumed!(f.state, f.ctx);
  until(f, () => {
    if (f.state.boss?.stage !== 'fight') return false;
    inRange(f);
    return own(f).step === 'tell';
  }, 'first tell after resume');
  expect(own(f).card).toBe('G1');
  const first = draw();
  expect(first).toHaveLength(1);
  expect(first[0]).toMatchObject({ key: base, pale: undefined, buds: 1, line: 0 });
  while (f.state.clock.tick < own(f).until - 1) tick(f);
  expect(draw()[0]!.bow!).toBeGreaterThan(0);
  untilStep(f, 'strike', 'G1');
  expect(hazards(f).some(h => h.card === 'G1' && h.phase === 'live')).toBe(true);
  expect(draw()[0]).toMatchObject({ key: base, buds: 1, line: 0 });
  show(base + '_strike');
  expect(draw()[0]).toMatchObject({ key: base + '_strike', buds: 1, line: 0 });
});
