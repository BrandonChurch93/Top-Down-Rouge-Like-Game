import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { makeCore, stepTo } from '../app/helpers';
import { layoutPath, loadLayout, loadedLayout, type LayoutFile } from '../../src/ui/layouts';

// Private RED seam: use the stock G4 reader for the candidate, with no registration.
const candidate = loadLayout;

it('selects the generated lesson lane for the opening sideways hand at 125%', async () => {
  const core = makeCore();
  core.act('menu.title.ride');
  stepTo(core, 'level_up');
  const { id, moment } = core.screen();
  expect(core.state()!.run.overlay!.kind).toBe('hand');
  expect(id).toBe('level_up');
  expect(moment).toBeTypeOf('string');

  const key = [id, moment!, 'sideways_phone', 125] as const;
  const path = layoutPath(...key).replace('./layouts/', 'src/ui/laid/');
  const generated = JSON.parse(readFileSync(path, 'utf8')) as LayoutFile;
  const header = { screen_id: id, shape: key[2], text_scale: 1.25 };
  expect(generated).toMatchObject(header);
  expect(generated).toHaveProperty('lessonLane.children');
  const carried = await loadLayout(...key);
  expect(carried).toMatchObject(header);
  expect(loadedLayout(...key)).toBe(carried);
  expect(Object.hasOwn(carried, 'lessonLane')).toBe(false);

  const selected = await candidate(...key);
  expect(Object.hasOwn(selected, 'lessonLane'), path).toBe(Object.hasOwn(generated, 'lessonLane'));
});
