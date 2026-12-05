// A dev page's two views of a danger mark's pale line, put on in turn: the stand-in that lays the line
// before the scene lists it (src/world/marks/dev/rim-over.ts) and the views of the game's own line
// (src/world/marks/dev/line-game.ts). Each names a painter over the register's own line of a mark. A page
// that uses both (dev/pack.ts: a load sets the stand-in, the cost's tool sets the view of the game's line)
// puts them on one after the other, and MEASURED Dec 5, 2026 on a scratch union with the scene's R123: the
// second load ended in "Maximum call stack size exceeded", each view holding the other as the game's painter.
// So: ONE view stands on a mark's line at a time, the last put; under it the GAME'S OWN painter, never a
// page's. The places and sizes here are the test's own and reach no picture of the game.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { ANY, lookFor, register, unregister } from '../../../src/world/index';
import { rimOver } from '../../../src/world/marks/dev/rim-over';
import { lineGame } from '../../../src/world/marks/dev/line-game';
import { item } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const LANE = item('hazard', { id: 7, look: 'capsule.Hit', form: 'tell', x: 0, y: 0, x2: 1.5, y2: 0.4, size: 0.26, t: 0.5, mark: 'lane', maker: 5 } as Partial<WorldItem>);
const LANE_LINE = { ...LANE, line: true } as WorldItem;
const SINK = { add() { /* nothing is drawn here */ }, picture() { /* nor here */ }, laidBox: () => null, now: 1, pointL: 1 / 80 } as unknown as WorldSink;

/** A stand-in for the game's own painter of a mark: it counts the things it was handed. */
function counting(): { painter: WorldPainter; first: () => number; second: () => number } {
  let first = 0;
  let second = 0;
  const painter: WorldPainter = (it) => { if (it.line) second++; else first++; };
  return { painter, first: () => first, second: () => second };
}

/** Lay a thing as the scene does: by the painter the register names for it at that moment. */
const lay = (it: WorldItem): void => { lookFor(it.kind, it.look, it.form)!(it, SINK); };

let own = counting();
beforeEach(() => {
  own = counting();
  register('hazard', ANY, ANY, own.painter);
});
afterEach(() => {
  unregister('hazard', ANY, ANY);
});

describe('a dev page\'s two views of the pale line, put on in turn', () => {
  it('as the pack page puts them (a load, the view, a load, the view): a thing is laid, the game\'s painter once', () => {
    rimOver(null);
    lineGame('off');
    rimOver(null);
    lineGame(null);
    expect(() => lay(LANE)).not.toThrow();
    expect(own.first()).toBe(1);
    lay(LANE_LINE);
    expect(own.second()).toBe(1);
  });

  it('in turn a hundred times: still the game\'s painter once a thing', () => {
    for (let i = 0; i < 100; i++) {
      rimOver(null);
      lineGame(i % 2 ? 'off' : null);
    }
    lineGame(null);
    expect(() => lay(LANE)).not.toThrow();
    expect(own.first()).toBe(1);
  });

  it('the view put last stands: after a load the view of the game\'s line is asked again and hides the second item', () => {
    rimOver(null);
    lineGame('off');
    rimOver(null);
    lineGame('off');
    expect(() => { lay(LANE); lay(LANE_LINE); }).not.toThrow();
    expect(own.first()).toBe(1);
    expect(own.second()).toBe(0);
  });

  it('the stand-in put last stands alone: the view of the game\'s line under it hides nothing', () => {
    lineGame('off');
    rimOver(null);
    expect(() => { lay(LANE); lay(LANE_LINE); }).not.toThrow();
    expect(own.first()).toBe(1);
    expect(own.second()).toBe(1);
  });

  it('the game\'s painter named anew (a door entered again) is the one under the next view', () => {
    rimOver(null);
    lineGame(null);
    const anew = counting();
    register('hazard', ANY, ANY, anew.painter);
    rimOver(null);
    lineGame(null);
    lay(LANE);
    expect(anew.first()).toBe(1);
    expect(own.first()).toBe(0);
  });
});
