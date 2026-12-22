import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { makeCore, stepTo } from '../app/helpers';
import { layoutPath, layoutsOf, loadLayout, loadedLayout, type LayoutFile } from '../../src/ui/layouts';
import { createLaidReader, loadLaid, loadedLaid } from '../../src/ui/laid';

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

  const selected = await loadLaid(...key);
  expect(selected).not.toBeNull();
  expect(Object.hasOwn(selected!, 'lessonLane'), path).toBe(Object.hasOwn(generated, 'lessonLane'));
});

const family = 'sideways_phone';
const key = ['level_up', 'hand_standard', family, 125] as const;
const pcts = [100, 125, 150];
const hands = layoutsOf(['level_up'], family, 100).map(([, moment]) => moment);
const pathFor = (moment: string, pct: number) =>
  layoutPath('level_up', moment, family, pct).replace('./layouts/', './laid/');
const read = (path: string): LayoutFile & { lessonLane?: unknown } =>
  JSON.parse(readFileSync('src/ui/' + path.slice(2), 'utf8'));

it('reads all 24 exact samples and holds each separately from the carried twin', async () => {
  const map = (await import('../../src/ui/laid-map')).default;
  expect(hands).toHaveLength(8);
  const paths = hands.flatMap(m => pcts.map(pct => pathFor(m, pct)));
  expect(Object.keys(map).sort()).toEqual(paths.sort());
  const seen = new Set<LayoutFile>();
  let lanes = 0;
  for (const moment of hands) for (const pct of pcts) {
    const args = ['level_up', moment, family, pct] as const;
    const sample = read(pathFor(moment, pct));
    const before = loadedLayout(...args);
    const file = await loadLaid(...args);
    expect(file).toEqual(sample);
    expect(file).toMatchObject({ screen_id: 'level_up', screen: `Level-up cards, ${moment}`,
      shape: family, text_scale: pct / 100 });
    expect(loadedLayout(...args)).toBe(before);
    expect(loadedLaid(...args)).toBe(file);
    expect(await loadLaid(...args)).toBe(file);
    expect(Object.hasOwn(file!, 'lessonLane')).toBe(!moment.startsWith('hand_pick_'));
    lanes += Number(Object.hasOwn(file!, 'lessonLane'));
    seen.add(file!);
  }
  expect(seen.size).toBe(24);
  expect(lanes).toBe(18);
});

it('leaves all twelve Banish confirmations carried, including both not-approved moments', async () => {
  const prompts = ['banish_carried', 'banish_carried_not_approved', 'banish_new', 'banish_new_not_approved'];
  for (const pct of pcts) {
    expect(layoutsOf(['banish_confirm'], family, pct).map(([, m]) => m)).toEqual(prompts);
    for (const moment of prompts) {
      const args = ['banish_confirm', moment, family, pct] as const;
      expect(await loadLaid(...args)).toBeNull();
      expect(loadedLaid(...args)).toBeNull();
      const carried = await loadLayout(...args);
      expect(carried).toMatchObject({ screen_id: 'banish_confirm', shape: family, text_scale: pct / 100 });
      // The carried heading omits the approval suffix, but the path must never drop it.
      expect(carried.screen).toBe(`Banish confirm, ${moment.replace(/_not_approved$/, '')}`);
      expect(carried).toEqual(read(layoutPath(...args)));
      expect(loadedLayout(...args)).toBe(carried);
    }
  }
});

it('does not ask for a table on a held lookup, a rotation, an alias or an unsupported scale', async () => {
  let calls = 0;
  const reader = createLaidReader(async () => { calls++; return {}; });
  expect(reader.loaded(...key)).toBeNull();
  for (const shape of ['computer', 'ipad', 'upright_phone'] as const) {
    expect(await reader.load('level_up', key[1], shape, 125)).toBeNull();
  }
  for (const pct of [1.25, 0, 110, 125.1, NaN, Infinity]) {
    expect(await reader.load('level_up', key[1], family, pct)).toBeNull();
  }
  for (const moment of ['', 'hand_standard_not_approved', 'hand_pick', 'constructor', '../hand_standard']) {
    expect(await reader.load('level_up', moment, family, 125)).toBeNull();
  }
  expect(await reader.load('banish_confirm', key[1], family, 125)).toBeNull();
  expect(calls).toBe(0);
});

it('shares one table and one pending read per distinct key, even out of order', async () => {
  const a = pathFor(key[1], 125), b = pathFor(key[1], 150);
  const first = read(a), second = read(b);
  let release!: (file: LayoutFile) => void;
  const delayed = new Promise<LayoutFile>(resolve => { release = resolve; });
  let asks = 0, reads = 0;
  const reader = createLaidReader(async () => {
    asks++;
    return { [a]: () => { reads++; return delayed; }, [b]: async () => { reads++; return second; } };
  });
  const pending = reader.load(...key);
  expect(reader.load(...key)).toBe(pending);
  expect(await reader.load('level_up', key[1], family, 150)).toBe(second);
  expect(reader.loaded(...key)).toBeNull();
  expect(reader.load(...key)).toBe(pending);
  release(first);
  expect(await pending).toBe(first);
  expect(await reader.load(...key)).toBe(first);
  expect(reader.loaded('level_up', key[1], 'ipad', 125)).toBeNull();
  expect(reader.loaded('level_up', key[1], family, 150)).toBe(second);
  expect([asks, reads]).toEqual([1, 2]);
});

it('evicts rejected table and file requests and retries without poisoning held entries', async () => {
  let asks = 0, reads = 0;
  const path = pathFor(key[1], 125);
  const file = read(path);
  const reader = createLaidReader(async () => {
    if (++asks === 1) throw new Error('table unavailable');
    return { [path]: async () => {
      if (++reads === 1) throw new Error('file unavailable');
      return file;
    } };
  });
  const first = reader.load(...key);
  expect(reader.load(...key)).toBe(first);
  await expect(first).rejects.toThrow('table unavailable');
  expect(reader.loaded(...key)).toBeNull();
  await expect(reader.load(...key)).rejects.toThrow('file unavailable');
  expect(reader.loaded(...key)).toBeNull();
  expect(await reader.load(...key)).toBe(file);
  await expect(reader.load('level_up', key[1], family, 100)).rejects.toThrow('No generated hand');
  expect(reader.loaded(...key)).toBe(file);
  expect([asks, reads]).toEqual([2, 2]);
});

it('rejects bad headers, missing ordinary lanes and fabricated pick lanes across all 24 keys', async () => {
  expect(hands).toHaveLength(8);
  const realLane = read(pathFor(key[1], 125)).lessonLane;
  expect(realLane).toBeDefined();
  for (const moment of hands) for (const pct of pcts) {
    const path = pathFor(moment, pct);
    const args = ['level_up', moment, family, pct] as const;
    const good = read(path);
    const missing = { ...good };
    delete missing.lessonLane;
    const wrongLane = moment.startsWith('hand_pick_') ? { ...good, lessonLane: realLane } : missing;
    const bad: LayoutFile[] = [
      { ...good, screen_id: 'banish_confirm' },
      { ...good, shape: 'upright_phone' },
      { ...good, text_scale: pct === 100 ? 1.5 : 1 },
      { ...good, screen: good.screen + '_not_approved' },
      read(pathFor(moment === 'hand_standard' ? 'hand_held_card' : 'hand_standard', pct)),
      { ...good, elements: [] },
      wrongLane,
    ];
    let sample = good;
    const reader = createLaidReader(async () => ({ [path]: async () => sample }));
    for (const file of bad) {
      sample = file;
      await expect(reader.load(...args)).rejects.toThrow('Wrong generated hand');
      expect(reader.loaded(...args)).toBeNull();
    }
    sample = good;
    expect(await reader.load(...args)).toBe(good);
    expect(reader.loaded(...args)).toBe(good);
  }
});
