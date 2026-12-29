import '../ui/fit/limit-files';
import { expect, it } from 'vitest';
import config from 'virtual:showcase-config';
import { rideMeter } from '../../src/app/ride-meter';
import { noWorld, WorldBoot } from '../../src/app/world';
import { pctOf, pressTaken, shareCome } from '../../src/ui/press-taken';
import type { Kit } from '../../src/ui/paint';

const forms = { asked: 120, come: 120 };
const land = { asked: 4, come: 1, askedBytes: 9_000_000, comeBytes: 0, ready: false };

it('uses the encoded sizes in all three shipped packs without fetching a manifest', () => {
  for (const address of ['assets/ui/kit/art.forge.wide.webp', 'assets/items/greatsword.webp',
    'assets/mutations/mutation_holy_wings_of_light_cue.webp']) {
    expect(config.ridePictureBytes[address], address).toBeGreaterThan(0);
  }
});

it('counts only post-press work, including singles, without letting small files win the bar', () => {
  const sizes = { warm: 5_000_000, oldItem: 2_000_000, ui: 400_000, weapon: 590_000, cue: 10_000 };
  const held = new Set(['warm', 'oldItem']);
  const kit: Pick<Kit, 'tally'> = {
    tally(weight, singles) {
      let asked = 0, come = 0;
      for (const id of ['warm', 'ui', ...singles!]) {
        const size = weight!(id, held.has(id));
        asked += size;
        if (held.has(id)) come += size;
      }
      return { asked, come };
    },
  };
  const meter = rideMeter(kit, ['oldItem', 'weapon', 'cue'], sizes);
  const mark = pressTaken('ride');
  for (const id of ['ui', 'weapon', 'cue']) held.add(id);
  expect(mark.count(meter({ ...land, askedBytes: null, comeBytes: null }, forms, true))).toBe(0);
  expect(mark.count(meter(land, forms, true))).toBe(0.1);
  expect(mark.count(meter({ ...land, comeBytes: 4_000_000 }, forms, true))).toBe(0.5);
  // A new manifest during retry cannot rewind the mark; a new press starts clean.
  expect(mark.count(meter(land, forms, true))).toBe(0.5);
  expect(shareCome(rideMeter(kit, ['oldItem', 'weapon', 'cue'], sizes)(land, forms, true))).toBe(0);
});

it('holds the end through decode, shared retry, bars and a rotated window with layouts pending', () => {
  const meter = rideMeter({}, [], {});
  const all = { ...land, comeBytes: land.askedBytes, come: land.asked, ready: true };
  expect(pctOf(shareCome(meter({ ...all, come: 3 }, forms, true)))).toBe(99);
  expect(pctOf(shareCome(meter({ ...all, ready: false }, forms, true)))).toBe(99);
  expect(pctOf(shareCome(meter(all, forms, false)))).toBe(99);
  expect(pctOf(shareCome(meter(all, { asked: 8, come: 7 }, true)))).toBe(99);
  expect(shareCome(meter(all, forms, true))).toBe(1);
});

it('keeps file units for an uncounted world and for invalid lengths', async () => {
  const meter = rideMeter({}, [], {});
  const world = new WorldBoot(noWorld);
  const asking = world.ask('LA1.1');
  const none = { asked: 0, come: 0 };
  const read = () => shareCome(meter(world.rideLoad('LA1.1'), none, true));
  expect(read()).toBe(0);
  await asking;
  expect(read()).toBe(1);
  world.end();
  expect(shareCome(meter({ ...land, comeBytes: -1 }, none, true))).toBe(0.25);
});
