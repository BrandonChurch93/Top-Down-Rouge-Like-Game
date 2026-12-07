// THE TWO DOORS OF THE DANGER MARKS IN THE CONTRACT OF THE SCENE (the lead's ruling of Dec 7, 2026, 12:28 AM
// MT, on a fault the effects' painter named: "setMarkPalette and setHighlightAttacks ... have NO caller under
// src/ ... a player who picks a safe palette in Settings sees the danger marks stay in the default colours.
// RULED: ... the apps builder hands danger_mark_palette and highlight_enemy_attacks to the scene as he hands
// the five; the two members in the contract are yours"; game-plan/GAME-PLAN-settings.md l.43 and l.44).
// Held here: a scene held BY THE CONTRACT'S TYPE (src/contracts/level-scene.ts, LevelScene: what the app
// sees of it) carries the two members, and what is handed through them reaches a painter of a danger mark on
// its sink (src/contracts/world.ts, `markPalette`, `highlightAttacks`) from the next picture; null takes each
// back to the setting's start (the sink says nothing, and a painter reads the data); an empty word throws;
// both are the player's words and stand through reset().
// RED FIRST by the types: while LevelScene named neither member this file did not compile (npm test's tsc).
// Not a test of the view: the bed is laid at a view of 1 by name. No number of the game is typed.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { settingWord } from '../../../src/data/index';
import { ZOOM_NONE, addHazard, ticksOf } from '../../../src/sim/contract/index';
import { settingNumber } from '../../../src/data/index';
import type { LevelScene } from '../../../src/contracts/level-scene';
import type { WorldPainter } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { riderRadius } from '../../../src/scenes/level/kinds';
import type { ItemKind } from '../../../src/scenes/level/kinds';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, windowPx } from './run';

/** This file's own time limit, in milliseconds: it builds the scene's view. */
const TEST_MS = 60_000;

type ViewModule = typeof import('../../../src/scenes/level/view');
let viewModule: ViewModule;
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  viewModule = await import('../../../src/scenes/level/view');
}, TEST_MS);

const lines: [ItemKind, string, string][] = [];
function paint(kind: ItemKind, painter: WorldPainter): void {
  unregister(kind, ANY, ANY);
  register(kind, ANY, ANY, painter);
  if (!lines.some((l) => l[0] === kind)) lines.push([kind, ANY, ANY]);
}
afterEach(() => {
  for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
});

describe('the contract of the scene carries the player\'s Danger mark colour and Highlight enemy attacks', () => {
  it('through the contract\'s two members the words reach a danger mark\'s painter; null takes each back; they stand through reset()', () => {
    const START = settingWord('danger_mark_palette');
    for (const name of PHASE_1_WINDOWS) {
      const px = windowPx(name);
      const dev = demoScene(aspectOf(name), undefined, ZOOM_NONE);
      const state = dev.state;
      const tick = state.clock.tick;
      const stands = ticksOf(settingNumber('arrival_grace_s'));
      state.hazards = [];
      addHazard(state, {
        ownerId: -1, owner: 'enemies', attack: 'a test mark', class: 'Heavy', phase: 'tell',
        shape: { kind: 'circle', x: state.rider.pos.x, y: state.rider.pos.y, r: riderRadius() },
        liveAt: tick + stands, endAt: tick + stands + stands, once: false, raw: state.rider.maxHp, own: {},
      });
      let got: [boolean | undefined, string | undefined][] = [];
      paint('hazard', (_item, sink) => { got.push([sink.highlightAttacks, sink.markPalette]); });
      // The scene as the app holds it: by the contract's type alone.
      const scene: LevelScene = new viewModule.LevelView();
      expect(typeof scene.setHighlightAttacks, name).toBe('function');
      expect(typeof scene.setMarkPalette, name).toBe('function');
      scene.resize(px.width, px.height);
      scene.tick(state, dev.events);
      const told = (): [boolean | undefined, string | undefined][] => { got = []; scene.draw(state, 1); return got; };
      const all = (pair: [boolean | undefined, string | undefined], what: string): void => {
        const seen = told();
        expect(seen.length, `${name}: ${what}: the mark's painter was asked`).toBeGreaterThan(0);
        for (const g of seen) expect(g, `${name}: ${what}`).toEqual(pair);
      };
      all([undefined, undefined], 'never told: the sink says nothing, the setting\'s start');
      const other = `${START}.other`;
      scene.setHighlightAttacks!(true);
      scene.setMarkPalette!(other);
      all([true, other], 'told on and another palette');
      // The player's words: they stand through a reset.
      scene.reset();
      scene.tick(state, dev.events);
      all([true, other], 'after reset()');
      scene.setHighlightAttacks!(false);
      scene.setMarkPalette!(START);
      all([false, START], 'told off and the setting\'s own word');
      scene.setHighlightAttacks!(null);
      all([undefined, START], 'the highlight taken back');
      scene.setMarkPalette!(null);
      all([undefined, undefined], 'the palette taken back');
      expect(() => scene.setMarkPalette!(''), name).toThrow(/danger_mark_palette/);
    }
  }, TEST_MS);
});
