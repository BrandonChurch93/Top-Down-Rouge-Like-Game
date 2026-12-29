import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, hold, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { recorder } from '../../scenes/level/run';
import { item } from '../marks/raster';

it('keeps Blackwood bodies at their own size and feet while the standing atlas recovers', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  hold(pack);
  onTestFinished(() => drop(pack));
  const thrall = item('enemy', { look: 'enemy_la2_briar_thrall', form: 'regular', size: .35, facing: -1 });
  const hunt = item('enemy', { look: 'enemy_la2_briar_huntmistress', form: 'boss', size: .8 });
  const paint = (body: typeof hunt) => {
    const rec = recorder();
    fieldPainter(body.look)?.(body, rec.sink);
    return rec.pictures.find(p => p.frame.startsWith('field-la2/' + body.look));
  };
  const a = paint(thrall)!, b = paint(hunt)!;
  expect(a.frame).toBe('field-la2/' + thrall.look);
  expect(b.frame).toBe('field-la2/' + hunt.look);
  const slot = pack.frames[a.frame]!.sheet;
  showSheet(pack, slot, false);
  expect(paint(thrall)).toEqual({ ...a, frame: a.frame + '_stride' });
  expect(paint(hunt)).toEqual({ ...b, frame: b.frame + '_tell' });
  expect(paint({ ...hunt, flags: FLAG.open })?.frame).toBe(b.frame + '_open');
  expect(paint({ ...hunt, state: 'strike' })?.frame).toBe(b.frame + '_strike');
  showSheet(pack, slot, true);
  expect(paint(thrall)).toEqual(a);
  expect(paint(hunt)).toEqual(b);
});
