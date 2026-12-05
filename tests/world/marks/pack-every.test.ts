// The dev page's heaviest load of lines (src/world/marks/dev/pack-state.ts, `lay: 'every'`), for the measure
// owed by kit/addenda/029-the-pale-line-of-a-danger-mark.md, rule 10: "the batches and the frame's time at
// each window's cap with marks live, beside the same without the line". The densest pack lays ONE mark
// under the cap of bodies; this lays the cap of bodies and a mark of EVERY one of them, each its maker's:
// more lines than any state of play holds, a bound from above and no picture of the game. This test holds
// that the state is what those words say. It reads no pack and no picture; every count and length is the
// data's by name.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { makerIn } from '../../../src/world/marks/dev/maker';
import { denseCone, densePlaces, type CapName } from '../../../src/world/marks/dev/pack-places';
import { packState, type Asked } from '../../../src/world/marks/dev/pack-state';
import { item } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const CAPS: readonly CapName[] = ['cap_phone', 'cap_ipad', 'cap_computer'];
/** The window's width over its height: the test's own, a wide window and an upright one. */
const ASPECTS = [16 / 9, 9 / 16];
const every = (more: Partial<Asked> = {}): Asked => ({ land: 'LA1', pack: 'free', marks: 'live', lay: 'every' as Asked['lay'], cap: 'cap_phone', ...more });

describe('the dev page\'s heaviest load of lines: the cap of bodies and a mark of every one', () => {
  for (const cap of CAPS) {
    for (const aspect of ASPECTS) {
      it(`${cap}, aspect ${aspect.toFixed(2)}: as many bodies as the cap, and of each one mark, the land's smallest, at its maker's place`, () => {
        const { state, at } = packState(every({ cap }), aspect);
        const count = settingNumber(cap);
        expect(state.enemies.length).toBe(count);
        expect(state.hazards.length).toBe(count);
        expect(at.length).toBe(1);
        const places = densePlaces(at[0]!.x, at[0]!.y, count);
        expect(state.enemies.map((e) => ({ x: e.pos.x, y: e.pos.y }))).toEqual(places);
        const makers = new Set<number>();
        for (const h of state.hazards) {
          expect(h.owner).toBe('enemies');
          expect(h.phase).toBe('live');
          const maker = state.enemies.find((e) => e.id === h.ownerId);
          expect(maker, `hazard ${h.id}`).toBeDefined();
          makers.add(maker!.id);
          expect(h.shape).toEqual({ kind: 'sector', ...denseCone(maker!.pos.x, maker!.pos.y) });
          // The page's word of a mark's maker (dev/maker.ts) names that body.
          expect(makerIn(state, item('hazard', { id: h.id }))?.id).toBe(maker!.id);
        }
        expect(makers.size).toBe(count);
      });
    }
  }

  it('in their tell the marks are told, and with no mark asked none is laid', () => {
    expect(packState(every({ marks: 'tell' }), ASPECTS[0]!).state.hazards.every((h) => h.phase === 'tell')).toBe(true);
    const none = packState(every({ marks: 'none' }), ASPECTS[0]!).state;
    expect(none.hazards.length).toBe(0);
    expect(none.enemies.length).toBe(settingNumber('cap_phone'));
  });

  it('with no body asked the same marks are laid, and nobody made them', () => {
    const { state } = packState(every({ pack: 'none' }), ASPECTS[0]!);
    expect(state.enemies.length).toBe(0);
    expect(state.hazards.length).toBe(settingNumber('cap_phone'));
    expect(state.hazards.every((h) => h.ownerId === -1)).toBe(true);
  });

  it('held, every body is held as the densest pack\'s are', () => {
    const { state, tick } = packState(every({ pack: 'held' }), ASPECTS[0]!);
    expect(state.enemies.length).toBe(settingNumber('cap_phone'));
    expect(state.enemies.every((e) => e.stunUntil > tick && e.shown?.includes('frozen'))).toBe(true);
  });

  it('it is asked with the name of its cap', () => {
    const { cap: _cap, ...bare } = every();
    expect(() => packState(bare as Asked, ASPECTS[0]!)).toThrow(/cap/);
  });
});
