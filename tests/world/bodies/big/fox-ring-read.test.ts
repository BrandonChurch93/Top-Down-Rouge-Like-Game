// O2607 of the keeper's book, THE MAKER'S READING OF A PART THAT NAMES A PAINTED RING, ON A ROOT OF THE TEST'S OWN
// (the lead's gp241 of Dec 12, 2026, 11:29 PM MT; the card: game-plan/boss-cards/LA1-borderland-keep.md l.165,
// "4, a short spray and a ring of coins, fading"). ./fox-ring-list.test.ts holds what the maker's `coinsOf` makes
// of an index, sets and frames it is handed; nothing held that `read` of src/world/bodies/big/saddles.mjs hands
// it the part's OWN: the frames of its part.json, the sets of its one look, its keys/index.json. This does, as the
// join of the knight's painter's cut will ask it: the Fox's own three files are copied under a root of the test's
// own, a ring of the test's own names is laid into the copy as its painter says he lays his (his mail of Dec 13,
// 2026, 12:05 AM MT: frames `ring-<n>` and `edge-ring-<n>` in part.json, a set that holds them, `coins.ring` and
// `coins.ringSet` in keys/index.json), and the maker reads that root. A tree may hold his cut or not: whatever
// ring the part itself names is struck from the copy first. No number of the game is typed.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { FOX_PART } from '../../../../src/world/bodies/big/fox';
import { read as readSaddles } from '../../../../src/world/bodies/big/saddles.mjs';

const P = FOX_PART;

interface Coins { readonly frame: string; readonly at: Readonly<Record<string, readonly (readonly number[])[]>>; readonly ring?: readonly string[] }
interface Saddle { readonly rider: string; readonly mount: string; readonly ride: readonly string[]; readonly down: Readonly<Record<string, number>>; readonly coins?: Coins }
const read = readSaddles as unknown as (root?: string) => { readonly parts: Readonly<Record<string, Saddle>> };

type Json = Record<string, unknown>;
interface Part extends Json { frames: { name: string }[]; looks: { sets: Record<string, string[]> }[] }
interface Index extends Json { coins: Json }
const DIR = `assets-src/${P}`;
const LAYERS = readFileSync(`${DIR}/layers.json`, 'utf8');
const part = (): Part => JSON.parse(readFileSync(`${DIR}/part.json`, 'utf8')) as Part;
const index = (): Index => JSON.parse(readFileSync(`${DIR}/keys/index.json`, 'utf8')) as Index;

/** A ring of the test's own names, and the set that holds it. */
const RING: readonly string[] = ['ring-of-the-test-a', 'ring-of-the-test-b', 'ring-of-the-test-c'];
const SET = 'ring-of-the-test';
const edges = (ring: readonly string[]): string[] => ring.flatMap((k) => [k, `edge-${k}`]);

/** The part's own index, naming no ring whatever the part says. */
const ringless = (): Index => {
  const i = index();
  delete i.coins.ring;
  delete i.coins.ringSet;
  return i;
};
/** The part's own index, naming the test's ring and its set. */
const naming = (): Index => {
  const i = ringless();
  i.coins.ring = [...RING];
  i.coins.ringSet = SET;
  return i;
};
/** The part's own part.json with `frames` more and, where `set` is a list, the test's set of it. */
const holding = (frames: readonly string[], set?: readonly string[]): Part => {
  const p = part();
  for (const name of frames) p.frames.push({ name });
  if (set) p.looks[0]!.sets[SET] = [...set];
  return p;
};

const roots: string[] = [];
/** A root of the test's own that holds the Fox's part alone: its layers.json as it is, this part.json and, where one is given, this keys/index.json. */
const rootOf = (p: Part, i?: Index): string => {
  const root = mkdtempSync(join(tmpdir(), 'fox-ring-read-'));
  roots.push(root);
  mkdirSync(join(root, DIR, 'keys'), { recursive: true });
  writeFileSync(join(root, DIR, 'layers.json'), LAYERS);
  writeFileSync(join(root, DIR, 'part.json'), JSON.stringify(p));
  if (i) writeFileSync(join(root, DIR, 'keys', 'index.json'), JSON.stringify(i));
  return root;
};
afterAll(() => { for (const root of roots) rmSync(root, { recursive: true, force: true }); });

/** A saddle without the ring of its coins. */
const unringed = (s: Saddle): Saddle => {
  if (!s.coins) return s;
  const { ring: _ring, ...coins } = s.coins;
  return { ...s, coins };
};

describe('the maker of saddles.json, reading a part that names a painted ring', () => {
  it('hands the reading of the coins the part\'s own frames, sets and index: the ring is carried, and nothing else moves', () => {
    const plain = read(rootOf(part(), ringless())).parts[P]!;
    const ringed = read(rootOf(holding(edges(RING), RING), naming())).parts[P]!;
    expect(ringed.coins?.ring).toEqual(RING);
    expect(unringed(ringed)).toEqual(plain);
    // and the copy under the test's root reads as the tree's own part does, its ring aside
    expect(plain).toEqual(unringed(read().parts[P]!));
  });

  it('stops where the part\'s own files do not hold the ring its index names', () => {
    // the same root with nothing amiss stops nowhere
    expect(() => read(rootOf(holding(edges(RING), RING), naming()))).not.toThrow();
    // part.json holds no frame of a key, or no edge of it
    for (const lacking of edges(RING)) expect(() => read(rootOf(holding(edges(RING).filter((f) => f !== lacking), RING), naming())), lacking).toThrow(`holds no frame ${lacking} `);
    // the set of part.json holds the same keys in another order
    expect(() => read(rootOf(holding(edges(RING), [...RING].reverse()), naming()))).toThrow(/is not its set/);
    // part.json holds no such set
    expect(() => read(rootOf(holding(edges(RING)), naming()))).toThrow(/is not its set/);
  });

  it('gives a part that holds no keys/index.json no coins, and all else as it was', () => {
    const { coins: _coins, ...bare } = read(rootOf(part(), ringless())).parts[P]!;
    expect(read(rootOf(holding(edges(RING), RING))).parts[P]).toEqual(bare);
  });
});
