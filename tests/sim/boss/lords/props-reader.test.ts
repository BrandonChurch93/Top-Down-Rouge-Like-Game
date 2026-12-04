// The reader of a lord's props by the fight alone (the scene's NEED, the mapper's O773: "A reader of the
// props that takes the fight alone and allocates nothing"): `lordProps` of src/sim/boss/lords/index. It hands
// the fight's own list, the one `lordView` hands as `props`, and builds nothing. Lands 1 to 4, every phase.
import { describe, expect, it, vi } from 'vitest';
import type { BossFight } from '../../../../src/sim/contract/index';
import { hasLord, lordProps, lordView } from '../../../../src/sim/boss/lords/index';
import { PHARAOH_LAND, SEAM } from '../../../../src/sim/boss/lords/pharaoh';
import { enter, kit, lordBody, lordFixture, own, tick, toPhase, warn } from './helpers';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const LANDS = [1, 2, 3, 4].filter((land) => hasLord(land));
/** The ticks ridden in each phase: a length of the test, long enough for a loop of its cards; no number of the game. */
const TICKS = 1500;

/** A fight that is no lord's, written by hand: what the reader reads of it is the kind of its own bag. */
const other = (): BossFight => ({ fight: 0, last: false, card: 'A fight of the test', enemyId: -1, stage: 'fight', warningUntil: 0, ring: null, open: false, openUntil: 0, own: {} });

describe('lordProps: a lord\'s props by the fight alone', () => {
  it('takes the fight and nothing else', () => {
    expect(lordProps.length).toBe(1);
  });

  it('no fight, and a fight that is no lord\'s: the one empty list, the same every call, and frozen', () => {
    const none = lordProps(null);
    expect(none).toEqual([]);
    expect(Object.isFrozen(none)).toBe(true);
    expect(lordProps(null)).toBe(none);
    expect(lordProps(other())).toBe(none);
    // A middle boss's bag with props of its own kind is not read.
    expect(lordProps({ ...other(), own: { kind: 'boss', props: [{}] } })).toBe(none);
  });

  for (const land of LANDS) {
    it(`land ${land}: from the warning through every phase it hands the fight's own list on every tick, the list lordView hands, and the same list twice in a row`, () => {
      const f = lordFixture({ land });
      warn(f);
      expect(lordProps(f.state.boss)).toBe(own(f).props);
      expect(lordProps(f.state.boss)).toEqual([]);
      enter(f);
      const kinds = new Set<string>();
      let withProps = 0;
      for (let phase = 1; phase <= kit(f).phases; phase++) {
        toPhase(f, phase);
        for (let i = 0; i < TICKS; i++) {
          tick(f);
          const read = lordProps(f.state.boss);
          expect(read).toBe(own(f).props);
          expect(lordProps(f.state.boss)).toBe(read);
          expect(lordView(f.data, f.state.boss, lordBody(f))!.props).toBe(read);
          if (read.length > 0) withProps += 1;
          for (const p of read) kinds.add(p.kind);
        }
      }
      console.log(`lordProps, land ${land}: ticks with a prop ${withProps} of ${TICKS * kit(f).phases}; kinds: ${[...kinds].sort().join(', ') || 'none'}`);
      // The Pharaoh's travel seam (O126) is read by it: the prop the scene asked the reader for.
      if (land === PHARAOH_LAND) expect(kinds.has(SEAM)).toBe(true);
    });
  }

  it('a list a card handed the fight anew is the list read at the next call', () => {
    const f = lordFixture({ land: LANDS[0]! });
    warn(f);
    const before = lordProps(f.state.boss);
    const anew: ReturnType<typeof own>['props'] = [];
    own(f).props = anew;
    expect(lordProps(f.state.boss)).toBe(anew);
    expect(lordProps(f.state.boss)).not.toBe(before);
  });
});
