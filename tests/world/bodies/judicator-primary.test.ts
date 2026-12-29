import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { item, recorder } from '../marks/raster';

it('warns on the standing Judicator shield or the high fork, never both, including the quiet second Cross', ({ onTestFinished }) => {
  const look = 'enemy_la8_judicator_of_the_gate', base = 'field-la8/' + look;
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8'));
  showSheet(pack, pack.frames[base]!.sheet, true);
  onTestFinished(() => drop(pack));
  const march = 'Cardinal Bastion March, Judicator of the Gate';
  const cross = 'Judgement Halberd-Cross, Judicator of the Gate';
  const draw = (card: string, now: number, second = false) => {
    const { sink, parts } = recorder(0, now);
    const row = item('enemy', { look, form: 'elite', size: .8, card, state: 'tell', stateSince: 0, until: 100,
      facing: -1, starTurn: second, flags: second ? FLAG.veteran | FLAG.reduceMotion : 0 });
    let pose: [number, number, number, number, number] | undefined;
    sink.picture = (key, x, y, w, h, rot) => { if (key === base) pose = [x, y, w, h, rot]; };
    fieldPainter(look)!(row, sink);
    const [x, y, w, h, rot] = pose!;
    const c = Math.cos(rot), s = Math.sin(rot);
    return parts.filter(p => p.shape === 'diamond' && p.colour === 0xfff1bc).map(p => ({
      u: Math.round(228*(.5+((p.x-x)*c+(p.y-y)*s)/w)),
      v: Math.round(320*(1+((p.y-y)*c-(p.x-x)*s)/h)),
      alpha: p.alpha,
    }));
  };
  const shield = draw(march, 50);
  expect(shield).toHaveLength(1);
  expect(shield[0]!.u).toBeGreaterThan(170);
  expect(shield[0]!.v).toBeGreaterThan(120);
  const fork = draw(cross, 50);
  expect(fork).toHaveLength(2);
  expect(fork[0]!.u).toBeLessThan(20);
  expect(fork[1]!.u).toBeGreaterThan(40);
  expect(fork.every(p => p.v < 65 && p.u < 58)).toBe(true);
  const quiet = draw(cross, 10, true);
  expect(quiet).toHaveLength(2);
  expect(draw(cross, 90, true)).toEqual(quiet);
});
