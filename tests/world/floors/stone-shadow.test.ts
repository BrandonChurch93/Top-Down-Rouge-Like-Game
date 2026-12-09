// THE STANDING STONES' SHADOWS LIE WITH THE GROUND, UNDER A MARK ACROSS THEM (the lead's ruling of Dec 7, 2026,
// 3:00 PM MT, (5): "the same cure for the standing stones and the fallen block: the grounds painter lays those
// shadows flat with the ground and the solids painters lay none; red first; no width changes and no new picture";
// his order of 4:05 PM MT, when the scene's foot line landed (b41cfdef): "the wider shadow of the standing stones by
// that foot, built as the pillars and the blocks was").
// WHY THE FOOT: a standing solid is listed among the bodies by its ground anchor (src/scenes/level/kinds.ts,
// STANDING_SOLIDS), over every danger mark, and all its painter lays goes with it; a shadow laid in the stone's own
// call so lies OVER a mark across it. The scene lists a small, a medium and a long solid once more with the foot's
// form, after the ground and before the danger marks, where a painter of its own answers for it
// (src/scenes/level/wall-foot.ts, STONE_FOOT_FORM, STONE_FOOT_CLASSES; tests/scenes/level/stone-foot.test.ts).
// solids.test.ts holds what each painter lays of an item built by hand. THIS FILE asks the SCENE's own list, with
// the painters the game names (solids.ts, registerSolids): one stone of each of the three classes, a danger mark in
// its tell across each. Everything the painters lay about a stone's place that is no picture of the stone lies
// BEFORE the first mark in the list; from the first mark on, the stone's item lays its one picture and nothing else.
// It is not about the view: its bed lies at a view of 1 BY NAME. It types no number of the game.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { addHazard, solidCapsule, solidCircle } from '../../../src/sim/contract/index';
import type { Solid } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SceneModel } from '../../../src/scenes/level/model';
import { STONE_FOOT_CLASSES, STONE_FOOT_FORM } from '../../../src/scenes/level/wall-foot';
import { lookFor } from '../../../src/world/index';
import meta from '../../../src/world/floors/frames.json';
import { PACK } from '../../../src/world/floors/layout';
import { SOLID_SHADOW } from '../../../src/world/floors/look';
import { SOLIDS, registerSolids, unregisterSolids } from '../../../src/world/floors/solids';
import solids from '../../../src/world/floors/solids.json';
import { drop, hold } from '../../../src/world/sheets/pack';
import { PHASE_1_WINDOWS, aspectOf } from '../../scenes/level/run';
import { READ_MS } from './limits';

/** The view the bed lies at, by name (the closer view rule): a view of 1. */
const VIEW_OF_ONE = 1;
/** Ticks far enough off that the test's marks neither land nor end in it. No number of the game. */
const FAR_TICKS = 100_000;
/** How wide the mark across a stone is, in the stone's own reach: wider than its shadow. No number of the game. */
const MARK = 3;
/** The way the wall's spine runs: a turn of the test's own, on no axis. */
const SPINE = Math.PI / 5;

interface Laid { at: number; form: string; kind: 'picture' | 'shape'; what: string; x: number; y: number; sx: number }

describe('the standing stones\' shadows lie with the ground, under a mark across them (the lead\'s ruling of Dec 7, 2026, 3:00 PM MT, (5))', () => {
  it('in the scene\'s own list, at the windows: each stone\'s shadow is laid by its foot before the first mark; from the first mark on the stone lays its one picture and no shadow', { timeout: READ_MS }, () => {
    // The pack's facts of the solids' frames, with no picture at all (as solids.test.ts holds them).
    const pack = { packer: 1, pack: PACK, frames: Object.fromEntries(solids.solids.map((s) => [s.frame, { sheet: 0, x: 0, y: 0, w: s.px[0], h: s.px[1], wL: s.px[0]! / meta.pxPerL, hL: s.px[1]! / meta.pxPerL, ax: 0.5, ay: 0.7, from: [] }])) };
    const frames = new Set(SOLIDS.map((s) => s.frame));
    hold(pack as never);
    registerSolids();
    try {
      for (const window of PHASE_1_WINDOWS) {
        const state = demoScene(aspectOf(window), 'computer', VIEW_OF_ONE).state;
        state.enemies = [];
        state.hazards = [];
        state.field.barriers = [];
        const v = state.view;
        const long = proseNumber('prop_long_length_L');
        // One stone of each class the scene lists a foot of, each inside the view (the places of tests/scenes/level/stone-foot.test.ts).
        const stones: Solid[] = [
          { id: 1, class: 'small', shape: solidCircle(v.x - v.w / 4, v.y - v.h / 8, settingNumber('prop_small_radius_L')) },
          { id: 2, class: 'medium', shape: solidCircle(v.x + v.w / 4, v.y + v.h / 8, settingNumber('prop_medium_radius_L')) },
          { id: 3, class: 'long', shape: solidCapsule(v.x, v.y + v.h / 4, long, proseNumber('prop_long_depth_L'), SPINE) },
        ];
        expect(stones.map((s) => s.class)).toEqual([...STONE_FOOT_CLASSES]);
        state.field.solids = stones;
        const t = state.clock.tick;
        // The width of the body each class is painted to: the round's two radii, the wall's length.
        const bodyL = (s: Solid): number => (s.class === 'long' ? long : s.shape.r + s.shape.r);
        // A mark in its tell across each stone and its whole shadow.
        for (const s of stones) addHazard(state, { ownerId: -1, owner: 'enemies', attack: 'a test', class: 'Hit', phase: 'tell', shape: { kind: 'circle', x: s.shape.x, y: s.shape.y, r: MARK * bodyL(s) / 2 }, liveAt: t + FAR_TICKS, endAt: t + 2 * FAR_TICKS, once: true, own: {} });
        const model = new SceneModel();
        model.tick(state, []);
        state.clock.tick++;
        model.tick(state, []);
        const list = model.list(state, 1).map((it) => ({ ...it }));
        const ground = list.findIndex((it) => it.kind === 'ground');
        const mark = list.findIndex((it) => it.kind === 'hazard' || it.kind === 'warning');
        expect(mark, `${window}: the bed holds a mark`).toBeGreaterThan(-1);
        for (const stone of stones) {
          const say = `${window}, ${stone.class}`;
          // All that the game's painters lay of this stone's items, each with its item's place in the list.
          const laid: Laid[] = [];
          const forms: string[] = [];
          list.forEach((it, i) => {
            if (it.kind !== 'solid' || it.look !== stone.class || it.id !== stone.id) return;
            const form = it.form ?? '';
            const painter = lookFor('solid', it.look, form);
            expect(painter, `${say}: a painter answers for the form "${form}"`).not.toBeNull();
            forms.push(form);
            painter!(it as unknown as WorldItem, {
              add: (shape: string, x: number, y: number, sx: number) => { laid.push({ at: i, form, kind: 'shape', what: shape, x, y, sx }); },
              picture: (frame: string, x: number, y: number, sx: number) => { laid.push({ at: i, form, kind: 'picture', what: frame, x, y, sx }); },
              now: state.clock.tick,
            } as unknown as WorldSink);
          });
          // The scene lists the stone twice: its foot, then the stone that stands.
          expect(forms, `${say}: the foot, then the stone`).toEqual([STONE_FOOT_FORM, '']);
          const isStone = (l: Laid): boolean => l.kind === 'picture' && frames.has(l.what);
          const shadow = laid.filter((l) => !isStone(l));
          const body = laid.filter(isStone);
          // The shadow: laid by the foot, on the stone's place, as wide as every solid's, every piece of it after the ground and before the first mark.
          expect(shadow.length, `${say}: the shadow is laid`).toBeGreaterThan(0);
          for (const s of shadow) {
            expect(s.form, say).toBe(STONE_FOOT_FORM);
            expect([s.x, s.y], say).toEqual([stone.shape.x, stone.shape.y]);
            expect(s.at, `${say}: under the mark`).toBeLessThan(mark);
            expect(s.at, say).toBeGreaterThan(ground);
          }
          expect(Math.max(...shadow.map((s) => s.sx)), `${say}: the width does not change`).toBeCloseTo(bodyL(stone) / 2 * SOLID_SHADOW.wide, 9);
          // The stone: its one picture, of its class, among the bodies, over the first mark on the ground; and from that mark on nothing else.
          expect(body.length, `${say}: the stone's one picture`).toBe(1);
          expect(SOLIDS.find((r) => r.frame === body[0]!.what)?.class, say).toBe(stone.class);
          expect(body[0]!.at, `${say}: the stone stands over the mark`).toBeGreaterThan(mark);
          expect(laid.filter((l) => l.at >= mark), `${say}: from the mark on, the stone alone`).toEqual(body);
        }
      }
    } finally {
      unregisterSolids();
      drop(pack as never);
    }
  });
});
