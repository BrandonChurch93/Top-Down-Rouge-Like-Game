import { describe, expect, it } from 'vitest';
import config from 'virtual:showcase-config';
import { noInsets, type WindowSpec } from '../src/core/window';
import { buildModel, stateAt } from '../src/scenes/test/model';
import { caps, referenceShapes } from '../src/scenes/test/plan';
import { STAND_INS, STAND_IN_LOAD } from '../src/scenes/test/standins';

function named(name: string): WindowSpec {
  const w = config.windows[name]!;
  const ref = referenceShapes[name]!;
  return { name, width: w.width, height: w.height, deviceScale: ref.deviceScale, touch: ref.touch, insets: noInsets() };
}
const snapshot = (name: string, frame: number) => JSON.stringify(stateAt(buildModel(config.seed, named(name)), frame), (_k, v) => (ArrayBuffer.isView(v) ? Array.from(v as unknown as ArrayLike<number>) : v));

describe('the test scene', () => {
  it('holds the event cap of the row its window takes, in each of the four windows', () => {
    for (const name of config.formats) {
      const m = buildModel(config.seed, named(name));
      expect(m.cap).toBe(caps[m.row].event.value);
      expect(m.enemies.length).toBe(m.cap);
      for (const frame of [0, 1, 120, 7199]) expect(stateAt(m, frame).enemiesAlive).toBe(m.cap);
    }
  });
  it('keeps every body of the crowd inside the view at every frame tried', () => {
    for (const name of config.formats) {
      const m = buildModel(config.seed, named(name));
      for (const frame of [0, 37, 120, 999, 5000]) {
        const st = stateAt(m, frame);
        for (let i = 0; i < m.enemies.length; i++) {
          expect(Math.abs(st.enemyX[i]!)).toBeLessThanOrEqual(m.view.widthL / 2);
          expect(Math.abs(st.enemyY[i]!)).toBeLessThanOrEqual(m.view.heightL / 2);
        }
      }
    }
  });
  it('holds every effect of its list', () => {
    const m = buildModel(config.seed, named('wide'));
    expect(m.shots.length).toBe(Math.round(m.cap * STAND_IN_LOAD.shotsPerEnemy));
    expect(m.pickups.length).toBe(m.cap);
    expect(m.embers.length).toBe(m.cap);
    expect(m.numbers.length).toBe(Math.round(m.cap * STAND_IN_LOAD.numbersPerEnemy));
    expect(m.marks.length).toBe(Math.round(m.cap * STAND_IN_LOAD.marksPerEnemy));
  });
  it('is a pure function of the frame index: frame B after frame A equals frame B alone', () => {
    for (const name of config.formats) {
      const alone = snapshot(name, 120);
      const m = buildModel(config.seed, named(name));
      const reused = stateAt(m, 0);
      for (const frame of [300, 5, 119, 121]) stateAt(m, frame, reused);
      const after = JSON.stringify(stateAt(m, 120, reused), (_k, v) => (ArrayBuffer.isView(v) ? Array.from(v as unknown as ArrayLike<number>) : v));
      expect(after).toBe(alone);
      expect(snapshot(name, 121)).not.toBe(alone);
    }
  });
  it('moves with the seed', () => {
    const a = JSON.stringify(buildModel(config.seed, named('wide')).enemies.slice(0, 5));
    const b = JSON.stringify(buildModel(config.seed + 1, named('wide')).enemies.slice(0, 5));
    expect(a).not.toBe(b);
  });
  it('flags every piece of its art as a stand-in', () => {
    expect(STAND_INS.length).toBeGreaterThan(0);
    for (const s of STAND_INS) {
      expect(s.state).toBe('stand-in');
      expect(s.unit).toBe('test');
      expect(s.id.startsWith('test.')).toBe(true);
    }
    expect(new Set(STAND_INS.map((s) => s.id)).size).toBe(STAND_INS.length);
  });
});
