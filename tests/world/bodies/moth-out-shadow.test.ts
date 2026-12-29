import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, hold, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { item } from '../marks/raster';

it('tracks the hidden Moth with just its dive shadow while the LA7 action sheets load', ({ onTestFinished }) => {
  const look = 'enemy_la7_deaths_head_moth';
  const common: PackJson = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8'));
  hold(common);
  showSheet(pack, pack.frames['field-la7/' + look]!.sheet, true);
  onTestFinished(() => { drop(pack); drop(common); });
  const paint = fieldPainter(look)!;
  for (const card of ['S1', 'S4']) {
    const row = item('enemy', { look, card, form: 'boss', size: .7, pose: 'out',
      x: 3, y: -2, state: 'tell', stateSince: 0, until: 100 });
    const pictures: unknown[] = [];
    paint(row, { now: 50, add() {}, picture(key, x, y) { pictures.push([key, x, y]); } });
    expect(pictures).toEqual([['body-common/shadow', row.x, row.y]]);
  }
});
