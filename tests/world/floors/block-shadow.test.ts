// THE FALLEN BLOCK'S SHADOW LIES WITH THE GROUND, UNDER A MARK ACROSS IT (the lead's ruling of Dec 7, 2026, 3:00 PM
// MT, (5): "the fallen block as it stands (src/world/floors/raised.ts l.180) lay their shadow among the bodies and
// so over a mark. THE SAME CURE: the grounds painter lays those shadows flat with the ground and the solids painters
// lay none"; his word of 3:02 PM MT: the block alone).
// raised.test.ts holds what each painter lays of an item built by hand. THIS FILE asks the SCENE's own list, with
// the painters the game names (raised.ts, registerRaised): a block that lies, a danger mark in its tell across it,
// a body by it. Everything the painters lay about the block's place that is no picture of the block lies BEFORE the
// mark in the list; from the mark on, the block's item lays the block's one picture and nothing else.
// It is not about the view: its bed lies at a view of 1 BY NAME. It types no number of the game.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { addHazard } from '../../../src/sim/contract/index';
import type { Barrier } from '../../../src/sim/contract/index';
import { PHASE_1_BODIES, demoScene, placeBody } from '../../../src/scenes/level/dev/demo-state';
import { SceneModel } from '../../../src/scenes/level/model';
import { lookFor } from '../../../src/world/index';
import { FALLEN_BLOCK, RAISED, SOLID_SHADOW } from '../../../src/world/floors/look';
import { paintRaised, paintRaisedFoot, registerRaised, unregisterRaised } from '../../../src/world/floors/raised';
import { drop, hold } from '../../../src/world/sheets/pack';
import { PHASE_1_WINDOWS, aspectOf } from '../../scenes/level/run';
import { READ_MS } from './limits';
import { partPack } from './walled';

const ROOT = join(import.meta.dirname, '..', '..', '..');
/** The view the bed lies at, by name (the closer view rule): a view of 1. */
const VIEW_OF_ONE = 1;
/** Ticks far enough off that the test's mark and block neither land nor end in it. No number of the game. */
const FAR_TICKS = 100_000;
/** How far from the knight the block lies, and how wide the mark across it is, in the block's radius: inside every window. No number of the game. */
const OFF = 4, MARK = 3;

interface Laid { at: number; kind: 'picture' | 'shape'; what: string; x: number; y: number; sx: number }

describe('the fallen block\'s shadow lies with the ground, under a mark across it (the lead\'s ruling of Dec 7, 2026, 3:00 PM MT)', () => {
  it('in the scene\'s own list, at the four windows: the shadow is laid by the block\'s foot before the mark; from the mark on the block lays its one picture and no shadow', { timeout: READ_MS }, () => {
    // The radius the rules raise the block with (src/sim/boss/skylord.ts: half the kit card S2's `Strike.across_L`), read by its name.
    const cards = (JSON.parse(readFileSync(join(ROOT, 'src', 'data', 'views.json'), 'utf8')) as { kitNumbers: { cards: Record<string, { numbers: Record<string, number> }> } }).kitNumbers.cards;
    const r = cards.S2!.numbers['Strike.across_L']! / 2;
    const pack = partPack();
    hold(pack as never);
    registerRaised();
    try {
      for (const window of PHASE_1_WINDOWS) {
        const state = demoScene(aspectOf(window), 'computer', VIEW_OF_ONE).state;
        state.enemies = [];
        state.hazards = [];
        state.field.solids = [];
        state.field.barriers = [];
        const model = new SceneModel();
        model.tick(state, []);
        const at = { x: state.rider.pos.x, y: state.rider.pos.y - OFF * r };
        const t = state.clock.tick;
        // As the field lays a block that lies (src/sim/field/barriers.ts, raiseBarrier: ids falling from -1; a round one).
        const block: Barrier = { id: -1, class: 'barrier', owner: 'boss', until: t + FAR_TICKS, shape: { kind: 'circle', x: at.x, y: at.y, r } };
        state.field.barriers = [block];
        // A mark in its tell across the block and its shadow, and a body beside the block.
        addHazard(state, { ownerId: -1, owner: 'enemies', attack: 'a test', class: 'Hit', phase: 'tell', shape: { kind: 'circle', x: at.x, y: at.y, r: MARK * r }, liveAt: t + FAR_TICKS, endAt: t + 2 * FAR_TICKS, once: true, own: {} });
        placeBody(state, PHASE_1_BODIES[0]!, at.x - 2 * r, at.y);
        state.clock.tick++;
        model.tick(state, []);
        const list = model.list(state, 1).map((it) => ({ ...it }));
        const mark = list.findIndex((it) => it.kind === 'hazard');
        expect(mark, `${window}: the bed holds a mark`).toBeGreaterThan(-1);
        // All that the game's painters lay of the block's items, each with its item's place in the list.
        const laid: Laid[] = [];
        const painters: unknown[] = [];
        list.forEach((it, i) => {
          if (it.kind !== 'solid' || it.look !== RAISED.look) return;
          const painter = lookFor('solid', it.look, it.form ?? '');
          expect(painter, `${window}: a painter answers for the form "${it.form ?? ''}"`).not.toBeNull();
          painters.push(painter);
          painter!(it as unknown as WorldItem, {
            add: (shape: string, x: number, y: number, sx: number) => { laid.push({ at: i, kind: 'shape', what: shape, x, y, sx }); },
            picture: (frame: string, x: number, y: number, sx: number) => { laid.push({ at: i, kind: 'picture', what: frame, x, y, sx }); },
            now: state.clock.tick,
          } as unknown as WorldSink);
        });
        expect(painters, `${window}: the foot's painter, then the standing block's`).toEqual([paintRaisedFoot, paintRaised]);
        const isBlock = (l: Laid): boolean => l.kind === 'picture' && l.what.startsWith(`${FALLEN_BLOCK.part}/`);
        const shadow = laid.filter((l) => !isBlock(l));
        const body = laid.filter(isBlock);
        // The shadow: laid, about the block's place, as wide as every solid's, and every piece of it before the mark.
        expect(shadow.length, `${window}: the shadow is laid`).toBeGreaterThan(0);
        for (const s of shadow) {
          expect([s.x, s.y]).toEqual([at.x, at.y]);
          expect(s.at, `${window}: under the mark`).toBeLessThan(mark);
          expect(s.at).toBeGreaterThan(list.findIndex((it) => it.kind === 'ground'));
        }
        expect(Math.max(...shadow.map((s) => s.sx))).toBeCloseTo(r * SOLID_SHADOW.wide, 9);
        // The block: its one picture, among the bodies, over the mark on the ground (the scene lists a mark's
        // item first on the ground and again among and over the bodies; the first is the one a shadow would dim).
        expect(body.length, `${window}: the block's one picture`).toBe(1);
        expect(body[0]!.at, `${window}: the block stands over the mark`).toBeGreaterThan(mark);
        expect(laid.filter((l) => l.at >= mark)).toEqual(body);
      }
    } finally {
      unregisterRaised();
      drop(pack as never);
    }
  });
});
