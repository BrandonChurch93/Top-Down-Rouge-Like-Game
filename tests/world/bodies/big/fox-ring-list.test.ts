// O2607 of the keeper's book, THE LIST OF THE PAINTED RING OF THE FOX PLUNDER-RIDER'S DEATH (the lead's gp241 of
// Dec 12, 2026, 11:29 PM MT: "the coins of key 3 at their painted sizes, laid in an oval about the wreck"; the
// card: game-plan/boss-cards/LA1-borderland-keep.md l.165, "4, a short spray and a ring of coins, fading").
// The knight's painter cuts those coins as frames of the Fox's part and names them in the part's keys/index.json:
// `coins.ring`, the list in his own order, and `coins.ringSet`, the set of part.json that holds them (his mail of
// Dec 13, 2026, 12:05 AM MT: 33d33769e13a26b6d0ebe198dbc216626ce0c95c of agent/knight-storm-layers). The maker of
// saddles.json (src/world/bodies/big/saddles.mjs, coinsOf) carries that list to the body key for key, and stops
// on a list the body could not lay (src/world/bodies/big/fox.ts, layRing; ./fox-ring.test.ts holds the laying).
// A tree may hold his cut or not: the index of the first three clauses is the part's own with a ring of the
// test's own names laid in, and the last clause holds whichever the part says. No number of the game is typed.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FOX_PART, saddlesOf } from '../../../../src/world/bodies/big/fox';
import * as maker from '../../../../src/world/bodies/big/saddles.mjs';
import keptSaddles from '../../../../src/world/bodies/big/saddles.json';

const P = FOX_PART;

interface Coins { readonly frame: string; readonly at: Readonly<Record<string, readonly (readonly number[])[]>>; readonly ring?: readonly string[] }
type Sets = Readonly<Record<string, readonly string[]>>;
interface Index { readonly coins: Readonly<Record<string, unknown>> & { readonly ring?: readonly string[]; readonly ringSet?: string }; readonly keys: Readonly<Record<string, unknown>> }
interface Part {
  readonly size: { readonly px: number; readonly L: number };
  readonly frames: readonly { readonly name: string }[];
  readonly looks: readonly { readonly sets: Sets }[];
}
/**
 * The maker's own reading of a part's loose coins. Asked of the module through this shape so that the file
 * type-checks on a tree whose maker does not give it yet (there every clause below is red at its first line).
 */
type CoinsOf = (name: string, index: unknown, sets: Sets, perPx: number, frames: readonly string[]) => { readonly coins?: Coins };
const coinsOf = (maker as unknown as { readonly coinsOf?: CoinsOf }).coinsOf;
const given = (): CoinsOf => {
  expect(typeof coinsOf, 'src/world/bodies/big/saddles.mjs gives its coinsOf').toBe('function');
  return coinsOf!;
};

const index = JSON.parse(readFileSync(`assets-src/${P}/keys/index.json`, 'utf8')) as Index;
const part = JSON.parse(readFileSync(`assets-src/${P}/part.json`, 'utf8')) as Part;
const perPx = part.size.L / part.size.px;
const SETS = part.looks[0]!.sets, FRAMES = part.frames.map((f) => f.name);

/** A ring of the test's own names, and the set that holds it. */
const RING: readonly string[] = ['ring-of-the-test-a', 'ring-of-the-test-b', 'ring-of-the-test-c'];
const SET = 'ring-of-the-test';
const edges = (ring: readonly string[]): string[] => ring.flatMap((k) => [k, `edge-${k}`]);
/** The part's own index, naming no ring whatever the part says. */
const NONE: Index = { ...index, coins: Object.fromEntries(Object.entries(index.coins).filter(([word]) => word !== 'ring' && word !== 'ringSet')) };
/** The part's own index, naming `ring` as its ring and `set` as the set that holds it. */
const naming = (ring: unknown, set: unknown = SET): unknown => ({ ...NONE, coins: { ...NONE.coins, ring, ringSet: set } });
const setsOf = (ring: readonly string[]): Sets => ({ ...SETS, [SET]: ring });
const framesOf = (ring: readonly string[]): string[] => [...FRAMES, ...edges(ring)];

describe('the list of the painted ring of the Fox Plunder-Rider\'s death', () => {
  it('is carried from the part\'s index to the body key for key and in the index\'s own order, and nothing else moves', () => {
    const read = given();
    const none = read(P, NONE, SETS, perPx, FRAMES).coins, told = read(P, naming(RING), setsOf(RING), perPx, framesOf(RING)).coins;
    expect(none).toBeDefined();
    expect(told?.ring).toEqual(RING);
    expect(Object.keys(told!)).toEqual([...Object.keys(none!), 'ring']);
    expect({ frame: told!.frame, at: told!.at }).toEqual(none);
    // the index's order is the body's: the same keys named the other way round are carried the other way round
    const back = [...RING].reverse();
    expect(read(P, naming(back), setsOf(back), perPx, framesOf(back)).coins?.ring).toEqual(back);
    // the list is the maker's own, not the index's: what is carried does not move when the index is turned after
    const loose = [...RING], made = read(P, naming(loose), setsOf(RING), perPx, framesOf(RING)).coins?.ring;
    loose.reverse();
    expect(made).toEqual(RING);
  });

  it('names no ring where the part\'s index names none, and no coin where the part holds no index or names no coin', () => {
    const read = given();
    const none = read(P, NONE, SETS, perPx, FRAMES).coins;
    expect(Object.keys(none!)).toEqual(['frame', 'at']);
    // a set and frames that would hold a ring name none by themselves
    expect(Object.keys(read(P, NONE, setsOf(RING), perPx, framesOf(RING)).coins!)).toEqual(['frame', 'at']);
    expect(read(P, undefined, SETS, perPx, FRAMES)).toEqual({});
    expect(read(P, { keys: index.keys }, SETS, perPx, FRAMES)).toEqual({});
  });

  it('stops on a ring the body could not lay', () => {
    const read = given();
    const all = framesOf(RING), sets = setsOf(RING);
    // the same call with nothing amiss stops nowhere
    expect(() => read(P, naming(RING), sets, perPx, all)).not.toThrow();
    // no list of keys
    expect(() => read(P, naming(RING[0]), sets, perPx, all)).toThrow(/is no list of keys/);
    expect(() => read(P, naming([]), setsOf([]), perPx, all)).toThrow(/is no list of keys/);
    expect(() => read(P, naming([...RING.slice(1), RING.length]), sets, perPx, all)).toThrow(/is no list of keys/);
    // a key named twice
    const twice = [...RING, RING[0]!];
    expect(() => read(P, naming(twice), setsOf(twice), perPx, all)).toThrow(/names the key .* twice/);
    // a key the part holds no frame of, and a key the part holds no edge of
    for (const lacking of edges(RING)) expect(() => read(P, naming(RING), sets, perPx, all.filter((f) => f !== lacking)), lacking).toThrow(`holds no frame ${lacking} `);
    // the set the index names: none at all, a set the part does not hold, fewer keys, more keys, the same keys in another order
    expect(() => read(P, { ...NONE, coins: { ...NONE.coins, ring: RING } }, sets, perPx, all)).toThrow(/is not its set/);
    expect(() => read(P, naming(RING), SETS, perPx, all)).toThrow(/is not its set/);
    expect(() => read(P, naming(RING), setsOf(RING.slice(0, -1)), perPx, all)).toThrow(/is not its set/);
    expect(() => read(P, naming(RING), setsOf([...RING, 'another']), perPx, [...all, ...edges(['another'])])).toThrow(/is not its set/);
    expect(() => read(P, naming(RING), setsOf([...RING].reverse()), perPx, all)).toThrow(/is not its set/);
  });

  it('keeps in saddles.json the ring the part itself names, each key a frame of the part with its edge, and tells the body that list', () => {
    const read = given();
    const kept = (keptSaddles.parts as unknown as Readonly<Record<string, { readonly coins?: Coins }>>)[P]!.coins;
    // a part that names no ring keeps none; a part that names one keeps that one
    expect(kept?.ring).toEqual(index.coins.ring);
    expect(saddlesOf(P).coins?.ring).toEqual(index.coins.ring);
    for (const k of edges(index.coins.ring ?? [])) expect(FRAMES, k).toContain(k);
    // and the maker's reading of the part as it stands is what is kept
    expect(read(P, index, SETS, perPx, FRAMES).coins).toEqual(kept);
  });
});
