// The pairing of src/sound/pairing.ts is built once, at load, from two things: the data's view of the sound
// triggers and the file of the lines ahead of that view (src/sound/pairing-ahead.json). On main 567ee9a4 the
// file holds no cue, and the music list gives no two tracks one place, so the lines that lay the file over the
// view, that tell a cue ahead from a cue caught up, and that throw at two tracks of one place are walked by no
// other test (the report's SOUND 52: the twelve small changes NOT REACHED). Here the module is loaded anew over
// a file and a view of the test's own, every id, trigger and key of them taken from the data as it stands:
// none is typed.
//
// What is held (src/sound/pairing.ts l.3 to l.8: "When the view takes a row, the file's line for that cue says
// what the view says and is ahead of nothing"; l.61 to l.63, THE ORDER, the lead's mail of Dec 3, 2026, 5:17 AM
// MT, game-plan/SOUND.md l.1690, l.1691: "Two tracks named at one key, or two at `*` of one trigger, are a
// throw: the pairing would not say which plays").
import { afterEach, describe, expect, it, vi } from 'vitest';
import { musicList, soundTriggers } from '../../src/data/index';
import { CUES_AHEAD, CUES_CAUGHT_UP, CUE_IDS, OWN_TRACKS, cuesOf, pairing } from '../../src/sound/pairing';
import { ANY, KEY_JOIN } from '../../src/sound/triggers';
import type { Pair, Signal } from '../../src/sound/triggers';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

type Lines = Record<string, readonly Pair[]>;
type Pairing = typeof import('../../src/sound/pairing');

const AHEAD = '../../src/sound/pairing-ahead.json';
const DATA = '../../src/data/index';
const view = soundTriggers.cues as unknown as Lines;
const plain = (pairs: readonly Pair[]): Pair[] => pairs.map((pair) => ({ trigger: pair.trigger, key: pair.key }));

/** The module loaded anew over a file of the test's own and, where given, a view of the test's own. */
async function anew(ahead: Lines, cues?: Lines): Promise<Pairing> {
  vi.resetModules();
  vi.doMock(AHEAD, () => ({ default: ahead }));
  if (cues !== undefined) {
    vi.doMock(DATA, async (original) => {
      const real = await original<typeof import('../../src/data/index')>();
      return { ...real, soundTriggers: { ...real.soundTriggers, cues } };
    });
  }
  return import('../../src/sound/pairing');
}

afterEach(() => {
  vi.doUnmock(AHEAD);
  vi.doUnmock(DATA);
  vi.resetModules();
});

// A cue of two lines or more whose first two lines differ in both words, and a cue of one line: the view's own.
const two = CUE_IDS.find((cue) => view[cue]!.length >= 2 && view[cue]![0]!.trigger !== view[cue]![1]!.trigger && view[cue]![0]!.key !== view[cue]![1]!.key);
const [first, second] = two === undefined ? [] : view[two]!;
/** A signal that fits a line with no `*` in its key. */
const signalOf = (pair: Pair): Signal => ({ trigger: pair.trigger, key: pair.key });
// A line of another cue that the cue `two` does not hold, with no `*` in its key: what the file lays over it.
const strange = CUE_IDS.flatMap((cue) => plain(view[cue]!)).find((pair) => two !== undefined && !pair.key.split(KEY_JOIN).includes(ANY) && !pairing[two]!.some((own) => own.trigger === pair.trigger));

// The tracks of the music list that the pairing holds, and the one place of today where a track of its own
// stands before the track at `*` (S021 before S020 at the Dawn Archon's ring).
const tracks = CUE_IDS.filter((cue) => (musicList as Record<string, Record<string, string | number | null>>)[cue]?.['kind'] === 'track');
const [own, gives] = Object.entries(OWN_TRACKS)[0] ?? [];
const place = own === undefined ? undefined : pairing[own]!.find((pair) => !pair.key.split(KEY_JOIN).includes(ANY) && pairing[gives!]!.some((wide) => wide.trigger === pair.trigger && wide.key === ANY));
const others = tracks.filter((cue) => cue !== own && cue !== gives);

describe('the pairing loaded anew over a file and a view of the test\'s own', () => {
  it('finds in the data what it asks with: a cue of two unlike lines, a strange line, three tracks and the place of a track of its own', () => {
    expect(two).toBeDefined();
    expect(strange).toBeDefined();
    expect(place).toBeDefined();
    expect(others.length).toBeGreaterThanOrEqual(2);
    // Whatever today's file holds, the two lists of it share no cue.
    for (const cue of CUES_CAUGHT_UP) expect(CUES_AHEAD).not.toContain(cue);
  });

  it('a cue of the file whose lines are the view\'s, line for line, is caught up and ahead of nothing', async () => {
    const made = await anew({ [two!]: plain(view[two!]!) });
    expect(made.CUES_CAUGHT_UP).toEqual([two]);
    expect(made.CUES_AHEAD).toEqual([]);
    expect(made.CUE_IDS).toEqual(CUE_IDS);
    for (const cue of CUE_IDS) expect(plain(made.pairing[cue]!), cue).toEqual(plain(view[cue]!));
  });

  it.each([
    ['a key that is not the view\'s', (): Pair[] => [{ trigger: first!.trigger, key: second!.key }, ...plain(view[two!]!).slice(1)]],
    ['a trigger that is not the view\'s', (): Pair[] => [{ trigger: second!.trigger, key: first!.key }, ...plain(view[two!]!).slice(1)]],
    ['a line fewer than the view', (): Pair[] => plain(view[two!]!).slice(0, -1)],
    ['a line more than the view', (): Pair[] => [...plain(view[two!]!), strange!]],
    ['the view\'s lines in another order', (): Pair[] => [...plain(view[two!]!).slice(1), plain(view[two!]!)[0]!]],
  ])('a cue of the file with %s is ahead: its lines are the file\'s, and every other cue keeps the view\'s', async (_what, lines) => {
    const held = lines();
    const made = await anew({ [two!]: held });
    expect(made.CUES_AHEAD).toEqual([two]);
    expect(made.CUES_CAUGHT_UP).toEqual([]);
    expect(plain(made.pairing[two!]!)).toEqual(held);
    expect(made.CUE_IDS).toEqual(CUE_IDS);
    for (const cue of CUE_IDS) if (cue !== two) expect(plain(made.pairing[cue]!), cue).toEqual(plain(view[cue]!));
  });

  it('a signal fires a cue by the file\'s line and no more by the view\'s line the file dropped', async () => {
    // Before, asked of the module's own reader as it stands (`cuesOf`) and not of the table, from which the choice of
    // `strange` above is made: the strange line does not fire the cue, and the cue's own first line with no `*` does.
    const ownLine = pairing[two!]!.find((pair) => !pair.key.split(KEY_JOIN).includes(ANY));
    expect(cuesOf(signalOf(strange!))).not.toContain(two);
    if (ownLine !== undefined) expect(cuesOf(signalOf(ownLine))).toContain(two);
    const made = await anew({ [two!]: [strange!] });
    expect(made.cuesOf(signalOf(strange!))).toContain(two);
    const dropped = plain(view[two!]!).find((pair) => !pair.key.split(KEY_JOIN).includes(ANY));
    if (dropped !== undefined) expect(made.cuesOf(signalOf(dropped))).not.toContain(two);
    // In the data's order still: the cues the strange line fired before, with this one among them where it stands.
    const before = CUE_IDS.filter((cue) => cue === two || view[cue]!.some((pair) => pair.trigger === strange!.trigger && pair.key === strange!.key));
    expect(made.cuesFitting(signalOf(strange!)).filter((cue) => before.includes(cue))).toEqual(before);
  });

  it('a cue of the file that the view does not hold is a throw that names it', async () => {
    const lost = `${two!}${KEY_JOIN}${two!}`;
    expect(CUE_IDS).not.toContain(lost);
    await expect(anew({ [lost]: plain(view[two!]!) })).rejects.toThrow(lost);
    // And with the view short of a cue the file holds.
    const short = Object.fromEntries(Object.entries(view).filter(([cue]) => cue !== two));
    await expect(anew({ [two!]: plain(view[two!]!) }, short)).rejects.toThrow(two!);
    // The same view with no such cue in the file loads, without the cue.
    const made = await anew({}, short);
    expect(made.CUE_IDS).toEqual(CUE_IDS.filter((cue) => cue !== two));
  });

  it('two tracks at `*` of one trigger are a throw that names both; one track there twice is none', async () => {
    const wide: Pair = { trigger: place!.trigger, key: ANY };
    const [third, fourth] = others;
    await expect(anew({}, { ...view, [third!]: [wide] })).rejects.toThrow(new RegExp(`${gives!}.*${third!}|${third!}.*${gives!}`));
    const made = await anew({}, { ...view, [gives!]: [wide, wide] });
    expect(made.OWN_TRACKS[own!]).toBe(gives);
    // A track at `*` of another trigger than the place's own is no second track of that place.
    const elsewhere = plain(view[fourth!]!).find((pair) => pair.trigger !== place!.trigger);
    if (elsewhere !== undefined) expect((await anew({}, { ...view, [third!]: [{ trigger: elsewhere.trigger, key: ANY }], [fourth!]: [] })).OWN_TRACKS[own!]).toBe(gives);
  });

  it('two tracks named at one key are a throw that names both; one track named there twice is none', async () => {
    const [third] = others;
    const named: Pair = { trigger: place!.trigger, key: place!.key };
    await expect(anew({}, { ...view, [third!]: [named] })).rejects.toThrow(new RegExp(`${own!}.*${third!}|${third!}.*${own!}`));
    const made = await anew({}, { ...view, [own!]: [named, named] });
    expect(made.OWN_TRACKS).toEqual({ [own!]: gives });
    // The track at `*` named at the key as well gives way to none there, and the place's own track stands.
    const both = await anew({}, { ...view, [gives!]: [...plain(view[gives!]!), named] });
    expect(both.OWN_TRACKS).toEqual({ [own!]: gives });
    // With no track at `*` of the trigger, a track named at a key gives way to none and takes none's place.
    const alone = await anew({}, { ...view, [gives!]: plain(view[gives!]!).filter((pair) => !(pair.trigger === place!.trigger && pair.key === ANY)), [third!]: [named] });
    expect(alone.OWN_TRACKS).toEqual({});
  });

  it('at the place of a track of its own the track at `*` is not fired, and it is fired at every other key', async () => {
    const made = await anew({});
    expect(made.cuesFitting(signalOf(place!))).toEqual(expect.arrayContaining([own, gives]));
    expect(made.cuesOf(signalOf(place!))).toContain(own);
    expect(made.cuesOf(signalOf(place!))).not.toContain(gives);
    const other: Signal = { trigger: place!.trigger, key: `${place!.key}${place!.key}` };
    expect(made.cuesOf(other)).toContain(gives);
    expect(made.cuesOf(other)).not.toContain(own);
  });
});
