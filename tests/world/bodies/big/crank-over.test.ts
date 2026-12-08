// WHAT A LAYERED BODY LAYS OVER ITS OWN ITEM: the hook `over` (the lead's ruling of Dec 7, 2026, 4:57 PM MT: "THE WIRING
// OF THE CRANKS LIGHT: WAY B ... src/world/bodies/big/index.ts is NOT touched. LayeredBody gains an optional over, laid
// right after the bodys own item; layeredPainter calls it; quarrelmasterBody sets it to crankGlint"; his condition (a):
// "one test clause that holds that over is set by the Quarrelmasters body alone and is unset on every other body").
//
// WHY NOT THE REGISTER'S LINE: the bodies builder's record assets-src/body-common/proof/boss-flash.json holds the
// sha256 of src/world/bodies/big/index.ts (tests/world/bodies/boss-flash.test.ts), so a change of that file asks a
// browser's measure of a whole fight anew. The hook lies in the body instead: the register's line is as it was, and
// through it the game lays the effects painter's glint (src/world/effects/crank.ts, crankGlint).
//
// EVERY OTHER BODY is read, not typed: each body the great bodies' door makes is a call `<maker>(<PART>)` of
// src/world/bodies/big/index.ts; this file finds every such call in that file's text, makes the same body by the same
// maker of the same part and asks it for the hook. A body made there by a maker this file cannot find fails it.
// Not to be mistaken for BigPose.over (./big.ts: the Fox's rider laid over his boar), a word of a pose.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../../src/contracts/world';
import { settingNumber } from '../../../../src/data/index';
import { ticksOf } from '../../../../src/sim/contract/ticks';
import * as badger from '../../../../src/world/bodies/big/badger';
import * as captain from '../../../../src/world/bodies/big/captain';
import * as charger from '../../../../src/world/bodies/big/charger';
import * as flanker from '../../../../src/world/bodies/big/flanker';
import * as fox from '../../../../src/world/bodies/big/fox';
import * as giant from '../../../../src/world/bodies/big/giant';
import * as heavy from '../../../../src/world/bodies/big/heavy';
import * as houndmaster from '../../../../src/world/bodies/big/houndmaster';
import { LINES } from '../../../../src/world/bodies/big/index';
import { layeredPainter } from '../../../../src/world/bodies/big/layered';
import type { LayeredBody } from '../../../../src/world/bodies/big/layered';
import * as ogre from '../../../../src/world/bodies/big/ogre';
import * as quarrelmaster from '../../../../src/world/bodies/big/quarrelmaster';
import * as standard from '../../../../src/world/bodies/big/standard';
import * as warchief from '../../../../src/world/bodies/big/warchief';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { crankGlint } from '../../../../src/world/effects/crank';

const DOOR = 'src/world/bodies/big/index.ts';
/** Everything the makers' files hand out, by its name. */
const HANDED: Record<string, unknown> = { ...badger, ...captain, ...charger, ...flanker, ...fox, ...giant, ...heavy, ...houndmaster, ...ogre, ...quarrelmaster, ...standard, ...warchief };
/** Every body the door makes: the maker and the part of each call `<maker>(<PART>)` in its text. */
const MADE = [...readFileSync(resolve(DOOR), 'utf8').matchAll(/\b(\w+Body)\((\w+_PART)\)/g)].map((m) => ({ maker: m[1]!, part: m[2]! }));
const HIS = 'quarrelmasterBody';
const hookOf = (body: unknown): unknown => (body as { over?: unknown }).over;

type Pic = { frame: string; x: number; y: number };
function sinkOf(now: number): { pics: Pic[]; sink: WorldSink } {
  const pics: Pic[] = [];
  const s = { now, brightnessPct: 100, flashing: 'on', add: () => { /* a shape by code is no picture */ }, shapeOf: () => { /* nor is a shape asked for */ }, picture: (frame: string, x: number, y: number) => { pics.push({ frame, x, y }); } };
  return { pics, sink: s as unknown as WorldSink };
}
/** A book that holds every frame it is asked for. */
const UNIT = { wL: 1, hL: 1, ax: 0.5, ay: 0.5 };
const book = ((): typeof UNIT => UNIT) as unknown as FrameBook;
const none = ((): null => null) as FrameBook;

const body = quarrelmaster.quarrelmasterBody();
/** The Crank Wind's whole length in ticks, by its name in the data. */
const WHOLE = ticksOf(settingNumber('quarrel.crank_wind_s'));
const item = (over: Record<string, unknown> = {}): WorldItem =>
  ({ kind: 'enemy', id: 9, x: 3, y: 4, x2: 0, y2: 0, size: body.radiusL, size2: 0, angle: 0, arc: 0, facing: 1, look: body.id, form: 'boss', t: 0, value: 1, flags: 0, speed: 0, ...over }) as WorldItem;
const ITEMS: readonly WorldItem[] = [item(), item({ state: 'recovery', stateSince: 0, until: WHOLE, spin: WHOLE }), item({ facing: -1, state: 'recovery', stateSince: 0, until: WHOLE, spin: 1 })];
const MARK = 'a-picture-of-the-hook';

describe('what a layered body lays over its own item', () => {
  it('is set by the Quarrelmaster\'s body alone, to the effects painter\'s glint, and is unset on every other body the great bodies\' door makes', () => {
    // every line of the register has its body, and every body's maker is found
    expect(MADE.length).toBe(LINES.length);
    expect(MADE.filter((m) => typeof HANDED[m.maker] !== 'function' || typeof HANDED[m.part] !== 'string').map((m) => `${m.maker}(${m.part})`), 'made by the door and not found by this file').toEqual([]);
    expect(MADE.filter((m) => m.maker === HIS)).toHaveLength(1);
    const set: string[] = [];
    for (const m of MADE) {
      const made = (HANDED[m.maker] as (part: unknown) => object)(HANDED[m.part]);
      if (m.maker === HIS) {
        expect(hookOf(made), 'the Quarrelmaster\'s body names no glint as its `over`').toBe(crankGlint);
        continue;
      }
      if ('over' in made || hookOf(made) !== undefined) set.push(`${m.maker}(${m.part})`);
    }
    expect(set).toEqual([]);
  });

  it('is made once for the book and the body, and laid on every item after all the body\'s own pictures, which are as they are without it', () => {
    const made: { frames: FrameBook; body: LayeredBody }[] = [];
    let asked = 0;
    const hook = (frames: FrameBook, b: LayeredBody): WorldPainter => {
      made.push({ frames, body: b });
      return (it0, sink) => { asked++; sink.picture(MARK, it0.x, it0.y, 1, 1, 0, 0xffffff, 1); };
    };
    const withHook = { ...body, over: hook } as LayeredBody, without = { ...body, over: undefined } as LayeredBody;
    const hooked = layeredPainter(withHook, book), plain = layeredPainter(without, book);
    expect(made, 'the hook is not made when the painter is').toHaveLength(1);
    expect(made[0]!.frames).toBe(book);
    expect(made[0]!.body).toBe(withHook);
    ITEMS.forEach((it0, k) => {
      const a = sinkOf(7 + k), b = sinkOf(7 + k);
      hooked(it0, a.sink);
      plain(it0, b.sink);
      expect(b.pics.length, 'the body lays nothing: no measure').toBeGreaterThan(0);
      expect(b.pics.some((p) => p.frame === MARK)).toBe(false);
      expect(a.pics.slice(0, -1)).toEqual(b.pics);
      expect(a.pics[a.pics.length - 1]).toEqual({ frame: MARK, x: it0.x, y: it0.y });
    });
    expect(asked).toBe(ITEMS.length);
    expect(made).toHaveLength(1);
    // a body whose frames no pack holds lays nothing of its own, and the hook is still asked: what it lays is its own to say
    const bare = sinkOf(3);
    layeredPainter(withHook, none)(ITEMS[1]!, bare.sink);
    expect(bare.pics.map((p) => p.frame)).toEqual([MARK]);
  });

  it('through the register\'s own line the game lays what the hook lays, and that line\'s file does not name the glint', () => {
    const line = LINES.find((x) => x.look === body.id);
    expect(line, 'no line of the Quarrelmaster').toBeDefined();
    const text = readFileSync(resolve(DOOR), 'utf8');
    expect(/crankGlint|effects\//.test(text), `${DOOR} names the glint or the effects' folder`).toBe(false);
    // the same item on the same tick: the line's pictures are the body's own painter's with the body as it is made
    const a = sinkOf(12), b = sinkOf(12);
    line!.painter(book)(ITEMS[1]!, a.sink);
    layeredPainter(body, book)(ITEMS[1]!, b.sink);
    expect(a.pics).toEqual(b.pics);
    // and they are more than the body lays with the hook taken out
    const c = sinkOf(12);
    layeredPainter({ ...body, over: undefined } as LayeredBody, book)(ITEMS[1]!, c.sink);
    expect(a.pics.length).toBeGreaterThan(c.pics.length);
    expect(a.pics.slice(0, c.pics.length)).toEqual(c.pics);
  });
});
