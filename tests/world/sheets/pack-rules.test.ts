// Rules of src/world/sheets/pack.ts that no test held (the lead's sh38 of Dec 10, 2026, 10:08 PM MT: a sweep of
// my own folder's rules, one rule line changed at a time in a scratch copy; "write tests for the changes that
// stood"). Three changed lines stood against the tests that read the file; each clause below is red with its
// line changed. Made packs alone: no pack of the game is read and no number of the game is typed.
import { afterEach, describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { PACKER, drop, groupOfLine, heldBy, hold, lookPainter } from '../../../src/world/sheets/pack';
import type { PackJson, PackLook } from '../../../src/world/sheets/pack';

const KIND = 'enemy' as PackLook['kind'];
const look = (form: string, part: string, more: Partial<PackLook> = {}): PackLook => ({ kind: KIND, look: 'made', form, part, sets: { walk: [`${part}/a`] }, ...more });
/** A made pack: two parts, each in a group of its own, one frame each. */
const made = (looks: PackLook[], more: Record<string, unknown> = {}): PackJson => ({
  pack: 'made',
  packer: PACKER,
  sheets: [{ file: 'made-0.png', width: 8, height: 8, bytes: 1, sha256: '' }],
  frames: { 'first/a': { sheet: 0, x: 0, y: 0, w: 4, h: 4, wL: 2, hL: 3, ax: 0.5, ay: 0.5 }, 'second/a': { sheet: 0, x: 4, y: 0, w: 4, h: 4, wL: 2, hL: 3, ax: 0.5, ay: 0.5 } },
  parts: {},
  looks,
  groups: { 'of-first': { parts: ['first'], sheets: [], memoryBytes: 0 }, 'of-second': { parts: ['second'], sheets: [], memoryBytes: 0 } },
  ...more,
}) as unknown as PackJson;

describe('the group a painter\'s line draws from (groupOfLine)', () => {
  it('wears the look\'s FIRST row where the pack names neither the form asked nor a regular one', () => {
    const json = made([look('elite', 'first'), look('event', 'second')]);
    expect(groupOfLine(json, KIND, 'made', 'helper')).toBe('of-first');
    // the order of the rows decides, not their names
    expect(groupOfLine(made([look('event', 'second'), look('elite', 'first')]), KIND, 'made', 'helper')).toBe('of-second');
    // the form's own row and the regular row still come before the first
    expect(groupOfLine(json, KIND, 'made', 'event')).toBe('of-second');
    expect(groupOfLine(made([look('elite', 'first'), look('regular', 'second')]), KIND, 'made', 'helper')).toBe('of-second');
  });
});

describe('a line a pack holds back (heldBy)', () => {
  const held = (form: string, lookName = 'made') => ({ kind: KIND, look: lookName, form, part: 'first', why: 'made' });
  it('is held where ONE row of the held names it, and is not where the pack holds nothing back', () => {
    expect(heldBy(made([]), KIND, 'made', 'regular')).toBe(false);
    expect(heldBy(made([], { held: [] }), KIND, 'made', 'regular')).toBe(false);
    const json = made([], { held: [held('elite', 'other'), held('elite')] });
    expect(heldBy(json, KIND, 'made', 'elite')).toBe(true);
    expect(heldBy(json, KIND, 'made', 'regular')).toBe(false);
    // every form of the look, asked or held
    expect(heldBy(json, KIND, 'made', '*')).toBe(true);
    expect(heldBy(made([], { held: [held('elite', 'other'), held('*')] }), KIND, 'made', 'regular')).toBe(true);
  });
});

describe('the plain painter of a look (lookPainter)', () => {
  let json: PackJson | null = null;
  afterEach(() => { if (json) drop(json); json = null; });
  /** The width the painter lays a thing with, by the way it faces: under nothing, mirrored. */
  const widthOf = (painted: PackLook, facing: number): number => {
    const laid: number[][] = [];
    const sink = { now: 0, picture: (_name: string, ...rest: number[]) => { laid.push(rest); } } as unknown as WorldSink;
    lookPainter(painted, undefined)({ kind: KIND, id: 0, x: 0, y: 0, size: 0, facing } as unknown as WorldItem, sink);
    expect(laid.length).toBe(1);
    return laid[0]![2]!;
  };
  it('lays a thing that faces neither way as painted, mirrors one that faces left, and turns both for pictures painted to the left', () => {
    const right = look('regular', 'first');
    json = made([right]);
    hold(json);
    const painted = widthOf(right, 1);
    expect(painted).toBeGreaterThan(0);
    expect(widthOf(right, 0)).toBe(painted);
    expect(widthOf(right, -1)).toBe(-painted);
    const left = look('regular', 'first', { faces: 'left' });
    expect(widthOf(left, 1)).toBe(-painted);
    expect(widthOf(left, 0)).toBe(-painted);
    expect(widthOf(left, -1)).toBe(painted);
  });
});
