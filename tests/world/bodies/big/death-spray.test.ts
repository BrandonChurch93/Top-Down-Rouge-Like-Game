// THE SPRAY AT THE END OF A BIG BODY'S DEATH IS CALLED BY THE BODY'S PAINTER (the house rule of deaths,
// game-plan/boss-cards/LA1-borderland-keep.md l.15: "by element, a short fading spray, no pools, no
// dismemberment"; the last death key of each card of that land, l.27, l.55, l.83, l.138, l.165, l.193, l.206,
// l.219: every big body of the land this folder paints). The
// spray is the effects painter's, built and joined (src/world/effects/index.ts, bigDeathSpray; its drawer
// src/world/effects/steel.ts; tests/world/effects/big-spray.test.ts); it is no row of the seam, "called by the
// body's painter", who alone knows when its keys end. Until this file no painter called it: no big body's death
// showed the spray its card ends in.
// What is held here is the CALL: who makes it, when, with what item. What the spray lays is his file's to hold.
// Every time and every place is read from the body's clips or from the book; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../../src/contracts/world';
import { bigDeathSpray } from '../../../../src/world/effects/index';
import { PART as SPRAY_PART } from '../../../../src/world/effects/steel';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { deathShares, deathSprayShare, deathTicks } from '../../../../src/world/bodies/big/big';
import { BADGER_PART, badgerBody } from '../../../../src/world/bodies/big/badger';
import { GIANT_RAMMER_PART, chargerGiantBody } from '../../../../src/world/bodies/big/charger';
import { GIANT_HOUND_PART, flankerGiantBody } from '../../../../src/world/bodies/big/flanker';
import { FOX_PART, foxBody } from '../../../../src/world/bodies/big/fox';
import { GIANT_BOAR_PART, giantBody } from '../../../../src/world/bodies/big/giant';
import { BODIES } from '../../../../src/world/bodies/big/index';
import { warchiefPainter } from '../../../../src/world/bodies/big/carried';
import type { LayeredBody } from '../../../../src/world/bodies/big/layered';
import { layeredPainter } from '../../../../src/world/bodies/big/layered';
import { OGRE_PART, ogreBody } from '../../../../src/world/bodies/big/ogre';
import type { BigBody } from '../../../../src/world/bodies/big/painter';
import { bigPainter } from '../../../../src/world/bodies/big/painter';
import { landOf, partKeys } from '../../../../src/world/bodies/big/plan';
import { QUARRELMASTER_PART, quarrelmasterBody } from '../../../../src/world/bodies/big/quarrelmaster';
import { STANDARD_PART, standardBody } from '../../../../src/world/bodies/big/standard';
import { WARCHIEF_PART, warchiefBody } from '../../../../src/world/bodies/big/warchief';

type Book = (name: string) => { wL: number; hL: number; ax: number; ay: number } | null;
/** The painter of a body as the game's line makes it (src/world/bodies/big/index.ts, LINES): the big bodies' own, the layered one, the Warchief's with his standard. */
type Maker = (body: BigBody, frames: Book) => WorldPainter;
const plain: Maker = (body, frames) => bigPainter(body, frames);
const layered: Maker = (body, frames) => layeredPainter(body as LayeredBody, frames);
const carrying: Maker = (body, frames) => warchiefPainter(body, standardBody(STANDARD_PART), frames);

/** The bodies whose card ends the death in the spray the effects painter painted, each with the card's line. */
const SPRAYED: readonly { readonly body: BigBody; readonly line: string; readonly make: Maker }[] = [
  { body: ogreBody(OGRE_PART), line: 'l.27', make: plain },
  { body: quarrelmasterBody(QUARRELMASTER_PART), line: 'l.55', make: layered },
  { body: badgerBody(BADGER_PART), line: 'l.83', make: plain },
  { body: warchiefBody(WARCHIEF_PART), line: 'l.138', make: carrying },
  { body: foxBody(FOX_PART), line: 'l.165', make: plain },
  { body: giantBody(GIANT_BOAR_PART), line: 'l.193', make: plain },
  { body: flankerGiantBody(GIANT_HOUND_PART), line: 'l.206', make: plain },
  { body: chargerGiantBody(GIANT_RAMMER_PART), line: 'l.219', make: plain },
];

/** A book that holds every frame asked of it: a body's key lower and off its middle, the spray's pieces square. */
const KEY = { wL: 4, hL: 3, ax: 0.4, ay: 0.9 };
const SHADOW = { wL: 3, hL: 1, ax: 0.5, ay: 0.5 };
const PIECE = { wL: 1, hL: 1, ax: 0.5, ay: 0.5 };
const book: Book & FrameBook = (name) => (name === SHADOW_FRAME ? SHADOW : name.startsWith(`${SPRAY_PART}/`) ? PIECE : KEY);

type Lay = readonly [name: string, x: number, y: number, w: number, h: number, rot: number, rgb: number, alpha: number, ax: number, ay: number, add: boolean];
function lays(paint: WorldPainter, item: WorldItem, now: number): Lay[] {
  const out: Lay[] = [];
  const picture = (name: string, x: number, y: number, w: number, h: number, rot: number, rgb: number, alpha: number, ax: number, ay: number, add?: boolean): void => { out.push([name, x, y, w, h, rot, rgb, alpha, ax, ay, add === true]); };
  paint(item, { now, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture, shapeOf: picture } as unknown as WorldSink);
  return out;
}
const ofSpray = (all: readonly Lay[]): Lay[] => all.filter((l) => l[0].startsWith(`${SPRAY_PART}/`));
const notSpray = (all: readonly Lay[]): Lay[] => all.filter((l) => !l[0].startsWith(`${SPRAY_PART}/`));

const X = 30, Y = 40, HALF = 1 / 2;
const item = (body: BigBody, over: Record<string, unknown> = {}): WorldItem => ({ kind: 'enemy', id: 7, x: X, y: Y, x2: 0, y2: 0, size: body.radiusL, size2: 0, angle: 0, arc: 0, facing: 1, look: body.id, form: partKeys(body.part as Parameters<typeof partKeys>[0]).form, t: 0, value: 1, flags: 0, speed: 0, ...over } as WorldItem);
/** The middle of what the last key paints, as the book answers the key: where the spray rises. */
const middle = (facing: 1 | -1): readonly [number, number] => [X + (HALF - KEY.ax) * KEY.wL * facing, Y + (HALF - KEY.ay) * KEY.hL];

describe('THE SPRAY AT THE END OF A BIG BODY\'S DEATH, CALLED BY THE BIG BODIES\' PAINTER', () => {
  it('the share of the spray\'s life is the share of the last key\'s own fade: none before it, 0 at its first tick, under 1 on the fall\'s last tick, 1 from the fall\'s end', () => {
    for (const { body, line } of SPRAYED) {
      const clips = body.clips, times = clips.times, from = times.deathHitstop + deathShares(clips)[1], end = deathTicks(clips);
      expect(end, `${body.id}, ${line}`).toBeGreaterThan(from);
      for (let t = 0; t < from; t++) expect(deathSprayShare(clips, t), `${body.id} at ${t}`).toBeUndefined();
      expect(deathSprayShare(clips, from)).toBe(0);
      let last = 0;
      for (let t = from + 1; t < end; t++) {
        const share = deathSprayShare(clips, t)!;
        expect(share, `${body.id} at ${t}`).toBeGreaterThan(last);
        expect(share).toBeLessThan(1);
        last = share;
      }
      expect(deathSprayShare(clips, end)).toBe(1);
      expect(deathSprayShare(clips, end + 1)).toBe(1);
    }
  });

  it('each body of the land whose card ends its death in a spray lays it over its last key\'s fade, as the effects painter\'s own painter lays it for the body\'s item at the middle of that key, of the body\'s radius, on the side the body is drawn to', () => {
    const alone = bigDeathSpray(book);
    for (const { body, line, make } of SPRAYED) {
      const clips = body.clips, from = clips.times.deathHitstop + deathShares(clips)[1], end = deathTicks(clips);
      const paint = make(body, book);
      let laid = 0;
      for (const facing of [1, -1] as const) {
        const dead = item(body, { deadAt: 0, facing });
        const [cx, cy] = middle(facing);
        for (let now = from; now < end; now++) {
          const share = deathSprayShare(clips, now)!;
          const want = lays(alone, { ...dead, x: cx, y: cy, t: share }, now);
          const got = ofSpray(lays(paint, dead, now));
          expect(got, `${body.id} (${line}) at ${now}, facing ${facing}`).toEqual(want);
          laid += got.length;
        }
      }
      expect(laid, `${body.id} (${line}): the spray is seen`).toBeGreaterThan(0);
    }
  });

  it('the spray is laid OVER the body: every picture of it comes after the body\'s last key, and the body\'s own pictures are what they were without it', () => {
    for (const { body, make } of SPRAYED) {
      const clips = body.clips, from = clips.times.deathHitstop + deathShares(clips)[1], end = deathTicks(clips);
      const mine = make(body, book), bare = make({ ...body, spray: undefined }, book);
      const dead = item(body, { deadAt: 0 });
      for (let now = 0; now <= end; now++) {
        const all = lays(mine, dead, now);
        expect(notSpray(all), `${body.id} at ${now}`).toEqual(lays(bare, dead, now));
        const first = all.findIndex((l) => l[0].startsWith(`${SPRAY_PART}/`));
        if (first >= 0) expect(ofSpray(all.slice(first)).length, `${body.id} at ${now}`).toBe(all.length - first);
        if (now < from) expect(first, `${body.id} at ${now}`).toBe(-1);
      }
    }
  });

  // FOUND ON THE FIRST SHEET (Dec 10, 2026): the dev page's strips hand the painter an item that says no size, and
  // the body is then drawn at its own size (./painter.ts: the scale is one), but the spray was handed the item's
  // empty size and laid nothing. The spray is of the size the body is drawn at: its own radius times that scale.
  it('the spray is of the size the body is drawn at: the body\'s own radius where the item says no size, the item\'s where it says one', () => {
    const alone = bigDeathSpray(book);
    for (const { body, line, make } of SPRAYED) {
      const clips = body.clips, from = clips.times.deathHitstop + deathShares(clips)[1], end = deathTicks(clips);
      const paint = make(body, book);
      const [cx, cy] = middle(1);
      let laid = 0;
      for (let now = from; now < end; now++) {
        const share = deathSprayShare(clips, now)!;
        const none = item(body, { deadAt: 0, size: 0 });
        const got = ofSpray(lays(paint, none, now));
        expect(got, `${body.id} (${line}) at ${now}, no size said`).toEqual(lays(alone, { ...none, size: body.radiusL, x: cx, y: cy, t: share }, now));
        laid += got.length;
      }
      expect(laid, `${body.id} (${line}): the spray is seen where the item says no size`).toBeGreaterThan(0);
    }
  });

  it('no spray while the body lives, none through the freeze of the blow, none from a body that names none', () => {
    for (const { body, make } of SPRAYED) {
      const paint = make(body, book), clips = body.clips;
      for (let now = 0; now < deathTicks(clips); now++) expect(ofSpray(lays(paint, item(body), now)).length, `${body.id} alive at ${now}`).toBe(0);
      for (let now = 0; now < clips.times.deathHitstop; now++) expect(ofSpray(lays(paint, item(body, { deadAt: 0 }), now)).length, `${body.id} frozen at ${now}`).toBe(0);
      const bare = make({ ...body, spray: undefined }, book);
      for (let now = 0; now <= deathTicks(clips); now++) expect(ofSpray(lays(bare, item(body, { deadAt: 0 }), now)).length).toBe(0);
    }
  });

  it('the game\'s own line of each of these bodies lays the spray; no line of another land lays it (their cards name other elements, which are not painted)', () => {
    const home = landOf(SPRAYED[0]!.body.id);
    for (const { body } of SPRAYED) expect(landOf(body.id), body.id).toBe(home);
    const sprays = (look: string, form: string): boolean => {
      const line = BODIES.find((l) => l.look === look && l.form === form)!;
      const paint = line.painter(book);
      // long enough for any fall of the plan: the longest of the bodies above, counted twice
      const most = Math.max(...SPRAYED.map((s) => deathTicks(s.body.clips))) * 2;
      for (let now = 0; now <= most; now++) {
        if (ofSpray(lays(paint, { kind: 'enemy', id: 7, x: X, y: Y, x2: 0, y2: 0, size: 1, size2: 0, angle: 0, arc: 0, facing: 1, look, form, t: 0, value: 1, flags: 0, speed: 0, deadAt: 0 } as WorldItem, now)).length > 0) return true;
      }
      return false;
    };
    for (const { body, line } of SPRAYED) {
      const keys = partKeys(body.part as Parameters<typeof partKeys>[0]);
      if (BODIES.some((l) => l.look === keys.look && l.form === keys.form)) expect(sprays(keys.look, keys.form), `${body.id} (${line})`).toBe(true);
    }
    for (const l of BODIES) if (landOf(l.look) !== home) expect(sprays(l.look, l.form), `${l.look} ${l.form}`).toBe(false);
  });
});
