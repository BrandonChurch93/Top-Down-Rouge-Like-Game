import './fit/limit-files';
import { expect, it, vi } from 'vitest';
import { heldLayout, heldTeaching, layoutPath, loadedLayout, loadLayout, loadLayoutPath } from '../../src/ui/layouts';
import type { Family } from '../../src/ui/window-rule';

// Stop one half of a single request. The other half really loads; its
// resolution, not a timer, tells the test when to look for an orphan.
const faults = vi.hoisted(() => {
  type Read = () => Promise<unknown>;
  function once(message: string) {
    const error = new Error(message);
    let release!: () => void, arrived!: (file: unknown) => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    const ready = new Promise<unknown>(resolve => { arrived = resolve; });
    let first = true;
    const fail = (read: Read) => async () => {
      if (!first) return read();
      first = false;
      await gate;
      throw error;
    };
    const pass = (read: Read) => () => {
      const real = read();
      arrived(real);
      return real;
    };
    return { fail, pass, ready, release, error };
  }
  return { native: once('caption unavailable'), touch: once('touch unavailable') };
});

vi.mock('../../src/ui/layout-maps/map_teach_captions.ts', async original => {
  const real = await original<typeof import('../../src/ui/layout-maps/map_teach_captions')>();
  const a = '../layouts/teach_captions/teach_first_hand_ipad_t150.json';
  const b = '../layouts/teach_captions/teach_second_hand_sideways_phone_t125.json';
  return {
    ...real,
    default: { ...real.default, [a]: faults.native.fail(real.default[a]!), [b]: faults.touch.pass(real.default[b]!) },
    teaching: { ...real.teaching, [a]: faults.native.pass(real.teaching[a]), [b]: faults.touch.fail(real.teaching[b]) },
  };
});

it('retries both halves after either caption request rejects without exposing an orphan or losing a held pair', async () => {
  const id = 'teach_captions';
  const other = ['teach_first_hand', 'sideways_phone', 100] as const;
  const held = await loadLayout(id, ...other), touch = heldTeaching(...other);
  expect(touch).toMatchObject({ device: 'touch' });
  const cases: [[string, Family, number], typeof faults.native][] = [
    [['teach_first_hand', 'ipad', 150], faults.native],
    [['teach_second_hand', 'sideways_phone', 125], faults.touch],
  ];
  for (const [key, fault] of cases) {
    const path = layoutPath(id, ...key);
    const cold = () => {
      expect(heldLayout(path)).toBeNull();
      expect(loadedLayout(id, ...key)).toBeNull();
      expect(heldTeaching(...key)).toBeNull();
    };
    const both = Promise.allSettled([loadLayout(id, ...key), loadLayoutPath(path)]);
    let sibling: unknown;
    try { sibling = await fault.ready; cold(); } finally { fault.release(); }
    for (const result of await both) {
      expect(result.status).toBe('rejected');
      if (result.status === 'rejected') expect(result.reason).toBe(fault.error);
    }
    cold();
    const [file, again] = await Promise.all([loadLayoutPath(path), loadLayout(id, ...key)]);
    expect(again).toBe(file);
    expect(heldLayout(path)).toBe(file);
    expect(file).toMatchObject({ screen_id: id, shape: key[1], text_scale: key[2] / 100 });
    const side = heldTeaching(...key);
    expect(side).toMatchObject({ device: 'touch', moment: key[0], shape: key[1], text_scale: key[2] / 100 });
    expect(fault === faults.native ? side : file).toBe(sibling);
    expect(loadedLayout(id, ...other)).toBe(held);
    expect(heldTeaching(...other)).toBe(touch);
  }
});
