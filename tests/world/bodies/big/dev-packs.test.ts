// Which packs the big bodies' dev page enters (src/world/bodies/big/dev/packs.ts, used by dev.ts `load`). The page
// named every big body's pack and stopped where one did not stand: since the packer passes whole lands by
// (pipeline/art/held.json, "passed", the sheets' builder's), `still.mjs` ended with "The pack .../la2/pack.json did
// not load" on a tree whose la1 stands (MEASURED Dec 4, 2026, 6:33 PM MT on 66817c37). The rule held here: told which
// packs stand, the page enters those of the bodies' packs that do and says the others; a pack asked for by name
// (`--packs`) and the common pack are never passed over in silence. No pack's name is typed: each is read from LINES.
import { describe, expect, it } from 'vitest';
import { LINES } from '../../../../src/world/bodies/big';
import { COMMON_PACK, packsToEnter } from '../../../../src/world/bodies/big/dev/packs';

const OWN = [...new Set(LINES.map((l) => l.pack))];

describe('the packs the big bodies\' dev page enters', () => {
  it('reads more than one pack from the bodies\' lines, none of them the common one', () => {
    expect(OWN.length).toBeGreaterThan(1);
    expect(OWN).not.toContain(COMMON_PACK);
  });

  it('told nothing of what stands, enters the common pack, every body\'s pack once and the further ones, in that order', () => {
    const more = ['a-further-pack'];
    expect(packsToEnter(LINES, more)).toEqual({ enter: [COMMON_PACK, ...OWN, ...more], absent: [] });
    expect(packsToEnter(LINES, [OWN[0]!]).enter).toEqual([COMMON_PACK, ...OWN]);
  });

  it('told which packs stand, enters those of the bodies\' packs and names the others, and stops at none of them', () => {
    const first = OWN[0]!;
    const got = packsToEnter(LINES, [], [COMMON_PACK, first, 'a-pack-of-no-body']);
    expect(got.enter).toEqual([COMMON_PACK, first]);
    expect(got.absent).toEqual(OWN.slice(1));
    // red control: with every pack standing nothing is left out
    expect(packsToEnter(LINES, [], [COMMON_PACK, ...OWN]).absent).toEqual([]);
  });

  it('refuses by name a further pack that does not stand, and a folder with no common pack', () => {
    expect(() => packsToEnter(LINES, ['a-further-pack'], [COMMON_PACK, ...OWN])).toThrow(/a-further-pack/);
    expect(() => packsToEnter(LINES, [], OWN)).toThrow(new RegExp(COMMON_PACK));
    // red control: the same further pack standing is entered
    expect(packsToEnter(LINES, ['a-further-pack'], [COMMON_PACK, 'a-further-pack']).enter).toEqual([COMMON_PACK, 'a-further-pack']);
  });

  it('says of a body whether its pack is among those entered', () => {
    const got = packsToEnter(LINES, [], [COMMON_PACK, OWN[0]!]);
    for (const l of LINES) expect(got.enter.includes(l.pack)).toBe(l.pack === OWN[0]);
  });
});
