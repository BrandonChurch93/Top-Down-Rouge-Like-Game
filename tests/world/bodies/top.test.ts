// The one number of each painted body's highest drawn top (src/world/bodies/top.ts; the lead's order of Dec 3,
// 2026, 2:35 PM MT, for the scene's health bar): kept beside its sheet at assets-src/<part>/top.json, made here
// from the frames of the packed sheet (its own land, `npm run art`) and the painter's own poses,
// and held: the test fails where the kept number is under a frame of the sheet, under a pose the painter
// draws, or parts from what it measures (BODIES_WRITE=1 writes it, and the run after it holds it: the name
// reads the file as the module loads; BODIES_SAY=1 says the measures).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { visibleArea } from '../../../src/core/window';
import { settingNumber } from '../../../src/data/index';
import { FLAG } from '../../../src/world/index';
import { attackAt, poseAt } from '../../../src/world/bodies/clip';
import { PAINTED } from '../../../src/world/bodies/index';
import { edgeAndShadow } from '../../../src/world/bodies/plan';
import type { FrameBook, FrameFacts } from '../../../src/world/bodies/regular';
import { frozenOf, momentOf, regularBody, regularPainter, SHADOW_FRAME, veteranBit } from '../../../src/world/bodies/regular';
import { bodyTopL, bodyTopOf, topAmong } from '../../../src/world/bodies/top';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

/** Moments looked at in one tick of the rules, and the place of L a kept number is rounded up at: counts of this test's looking and writing, not numbers of the game. */
const STEPS = 4;
const PLACES = 1e4;
const roundUp = (l: number): number => Math.ceil(l * PLACES - 1e-9) / PLACES;

const fileOf = (pack: string) => `public/assets/${pack}/pack.json`;
type Sheet = { frames: Record<string, FrameFacts>; parts: Record<string, { edge?: string }> };
const FRAMES: Sheet['frames'] = {};
const PARTS: Sheet['parts'] = {};
// A frame in another atlas cannot satisfy the current land's height check.
for (const pack of new Set(PAINTED.map(b => b.pack))) {
  if (!existsSync(fileOf(pack))) continue;
  const sheet = JSON.parse(readFileSync(fileOf(pack), 'utf8')) as Sheet;
  const mine = new Set(PAINTED.filter(b => b.pack === pack).map(b => b.part));
  for (const [name, part] of Object.entries(sheet.parts)) if (mine.has(name)) PARTS[name] = part;
  for (const [name, frame] of Object.entries(sheet.frames)) if (mine.has(name.split('/')[0]!)) FRAMES[name] = frame;
}
/** THE BAKED EDGE: the pack says the word of a part (pack.json, parts.<part>.edge), and the sheets say it of each of its frames (src/world/sheets/pack.ts, PackFrame.baked): so does this book. */
const bakedPart = (name: string): boolean => PARTS[name.slice(0, name.indexOf('/'))]?.edge === 'baked';
const book: FrameBook = (name) => { const f = FRAMES[name]; return f === undefined ? null : bakedPart(name) ? { ...f, baked: true } : f; };

/** The four windows of the proofs (config/showcase.json) and the cap row of each (src/core/window.ts l.30): the windows of a proof, not numbers of the game. */
const ROWS: Record<string, string> = { wide: 'computer', ipad: 'ipad', phoneUpright: 'phone', phoneSideways: 'phone' };
const WINDOWS = Object.entries((JSON.parse(readFileSync('config/showcase.json', 'utf8')) as { windows: Record<string, { name: string; width: number; height: number } | string> }).windows)
  .filter((e): e is [string, { name: string; width: number; height: number }] => typeof e[1] !== 'string')
  .map(([key, w]) => {
    const pxPerL = visibleArea(w.width, w.height, { areaL2: settingNumber('view_area_L2'), minAspect: settingNumber('view_min_aspect'), maxAspect: settingNumber('view_max_aspect') }).pxPerL;
    return { name: w.name, pxPerL, more: { pixelL: 1 / pxPerL, widthPx: w.width, heightPx: w.height, capRow: ROWS[key]! } };
  });

const item = (look: string, form: string, over: Record<string, unknown> = {}): WorldItem =>
  ({ kind: 'enemy', id: 0, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look, form, t: 0, value: 1, flags: 0, ...over }) as WorldItem;

/** How far over the place y = 0 a laid box reaches: its corners from its anchor, turned by `rot` (x right, y down). */
function rise(sx: number, sy: number, rot: number, ax: number, ay: number, y: number): number {
  let top = Infinity;
  for (const lx of [-ax * sx, (1 - ax) * sx]) for (const ly of [-ay * sy, (1 - ay) * sy]) top = Math.min(top, y + lx * Math.sin(rot) + ly * Math.cos(rot));
  return -top;
}

interface Seen { own: number; ownAt: string; all: number; lineFrom: number; ice: number }

/**
 * Every pose the painter gives the body `B`, at STEPS moments a tick, looking both ways: its walk, its idle,
 * its arrival, a hit, each card's tell, strike and recovery, its death, and held in ice. `own`: the highest
 * top of its own pictures (those laid on its place; of a line by code round it, laid off its place, the
 * body's own shape and the outline pair's dark edge outside it, which is where the line's reach begins: the
 * highest of those alone is `lineFrom`); `all`: with the lines as they are laid; `ice`: the ice block's shapes.
 */
function sweep(B: (typeof PAINTED)[number], form: string, flags = 0, more: Record<string, unknown> = {}): Seen {
  const body = regularBody(B.id, B.part, B.elite === true);
  const paint = regularPainter(body, book);
  const dark = edgeAndShadow().darkOutsideL;
  const seen: Seen = { own: -Infinity, ownAt: '', all: -Infinity, lineFrom: -Infinity, ice: -Infinity };
  let own0 = 0;
  const look = (now: number, moment: Record<string, unknown>, what: string): void => {
    for (const facing of [1, -1]) {
      const laid = (made: boolean) => (frame: string, x: number, y: number, sx: number, sy: number, rot: number, _tint: number, _alpha: number, ax = 0.5, ay = 0.5) => {
        if (frame === SHADOW_FRAME) return;
        const r = rise(sx, sy, rot, ax, ay, y);
        seen.all = Math.max(seen.all, r);
        // a Flier's own place is its pose's lift over its ground point (regular.ts, `iy`): a line by code is
        // measured from there, and the lift itself is in the body's top (the bar stands over it in flight)
        const off = Math.hypot(x, y - own0);
        // A line's shape made at the draw of a key with its edge baked in (regular.ts, `outside`) reaches the
        // dark edge's outer side already: its box IS the body's own. Any other line's shape (a plain key's; the
        // stored layers of a head that travels) ends the edge's outer strip short of it.
        const short = made && bakedPart(frame) ? 0 : dark;
        const own = off > 0 ? r - (off - short) : r;
        if (off > 0) seen.lineFrom = Math.max(seen.lineFrom, own);
        if (own > seen.own) { seen.own = own; seen.ownAt = `${frame} ${what} tick ${now}`; }
      };
      const sink = {
        now,
        add: (shape: string, _x: number, y: number, sx: number, sy: number, rot: number) => {
          // a `box` is laid by its middle; a `tri` points along its own x, its foot behind its middle
          const pts = shape === 'tri' ? [[sx / 2, 0], [-sx / 2, -sy / 2], [-sx / 2, sy / 2]] : [[-sx / 2, -sy / 2], [sx / 2, -sy / 2], [-sx / 2, sy / 2], [sx / 2, sy / 2]];
          for (const [lx, ly] of pts) seen.ice = Math.max(seen.ice, -(y + lx! * Math.sin(rot) + ly! * Math.cos(rot)));
        },
        picture: laid(false),
        // a flash made at the draw (regular.ts, `one`: the plain frame's shape by the plain frame's own box, size
        // and anchor): a body with no stored head flash lays its rim's and its ring's lines by this word alone,
        // so a sink without it would see no line of such an elite (found on the elite Brigand Crossbowman, Dec 5, 2026)
        shapeOf: laid(true),
        ...more,
      } as unknown as WorldSink;
      const it = item(B.id, form, { facing, flags, ...moment });
      const pose = poseAt(body.clips, frozenOf(it) ? { ...momentOf(it), held: true } : momentOf(it), now);
      own0 = pose.lift === undefined ? 0 : -pose.lift * body.drawnL;
      paint(it, sink);
    }
  };
  const c = body.clips;
  const each = (ticks: number, f: (t: number) => void): void => { for (let i = 0; i <= ticks * STEPS; i++) f(i / STEPS); };
  each(c.move.ticks, (t) => look(t, {}, 'move'));
  each(c.idle.ticks, (t) => look(t, { speed: 0 }, 'idle'));
  each(c.arrival.ticks, (t) => look(t, { since: 0 }, 'arrival'));
  each(c.hit.ticks, (t) => look(t, { hitAt: 0, flags: flags | FLAG.flash }, 'hit'));
  each(c.death.ticks, (t) => look(t, { deadAt: 0 }, 'death'));
  for (const [card, a] of c.attacks) {
    each(a.times.tell + a.times.strike + a.times.recovery, (t) => {
      const at = attackAt(a, t);
      if (at.state !== 'move') look(t, { state: at.state, until: t + at.left, card }, `${card} ${at.state}`);
    });
  }
  look(0, { flags: flags | FLAG.stunned }, 'held in ice');
  return seen;
}

/** The frames of the sheet of `part` that stand, as they are packed, over the number `n`: none where it holds. */
function over(part: string, n: number): string[] {
  return Object.entries(FRAMES).filter(([name, f]) => name.startsWith(`${part}/`) && f.ay * f.hL > n).map(([name]) => name);
}
/** The frames the source of `part` names (assets-src/<part>/part.json): the pack of this tree may not hold them all yet. */
function partFrames(part: string): string[] {
  const file = `assets-src/${part}/part.json`;
  return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as { frames: { name: string }[] }).frames.map((f) => f.name) : [];
}
/** The highest frame of the sheet of `part` as it is packed: its name and its top in L over its anchor. */
function highest(part: string): { name: string; topL: number } {
  let best = { name: '', topL: -Infinity };
  for (const [name, f] of Object.entries(FRAMES)) if (name.startsWith(`${part}/`) && f.ay * f.hL > best.topL) best = { name, topL: f.ay * f.hL };
  return best;
}

describe.skipIf(!PAINTED.some(b => existsSync(fileOf(b.pack))))('the one number of a painted body\'s highest drawn top', () => {
  for (const B of PAINTED) {
    const FILE = `assets-src/${B.part}/top.json`;
    const form = B.forms[0]!;
    const seen = sweep(B, form);
    // the higher of the two: the highest frame as it is packed, and the highest pose the painter gives a frame
    // (the stretch and the lean lift a key; a key the painter shows only sunk stands lower than it is packed)
    const high = highest(B.part);
    const made = { part: B.part, topL: roundUp(Math.max(seen.own, high.topL)), at: seen.own > high.topL ? seen.ownAt : `${high.name} as it is packed`, posesL: roundUp(seen.own), framesL: roundUp(high.topL), made: 'BODIES_WRITE=1 npx vitest run tests/world/bodies/top.test.ts, from ' + fileOf(B.pack) + ' (npm run art) and the painter\'s poses; never typed by hand' };
    if (process.env.BODIES_WRITE === '1') writeFileSync(FILE, `${JSON.stringify(made, null, 1)}\n`);
    const kept = JSON.parse(readFileSync(FILE, 'utf8')) as typeof made;
    const name = `${B.part} (${B.forms.join(', ')})`;

    it(`${name}: the kept number is what the sheet and the painter give, and every form asks it by name`, () => {
      // THE PACK MAY BE BEHIND THE SOURCE BY A HEAD'S LAYERS (public/assets is the sheets' builder's, laid over a sha of
      // this painter): where part.json names frames the pack does not hold yet, the painter of this test draws the
      // key whole and its head travels nowhere, so `posesL` of such a pack is not this source's. The kept file is
      // made of the pack WITH the layers (the builder's own pack run of the source), and of a pack behind it the
      // number, its frame and the frames' top are held, `posesL` is not. MEASURED Dec 10, 2026, between 10:23 and 10:30 AM MT on the
      // elite Brigand Crossbowman (row O1535): with his 109 layers packed posesL 1.6251, without 1.6248, topL the same.
      const behind = partFrames(B.part).some((n) => FRAMES[`${B.part}/${n}`] === undefined);
      if (behind) expect({ ...kept, posesL: null }).toEqual({ ...made, posesL: null });
      else expect(kept).toEqual(made);
      for (const f of B.forms) expect(bodyTopL(B.id, f), f).toBe(kept.topL);
    });

    it(`${name}: the number holds every frame of the sheet`, () => {
      const frames = Object.keys(FRAMES).filter((n) => n.startsWith(`${B.part}/`));
      expect(frames.length).toBeGreaterThan(0);
      expect(over(B.part, kept.topL)).toEqual([]);
    });

    it(`${name}: the number holds every pose the painter draws, at ${STEPS} moments a tick`, () => {
      expect(seen.own).toBeLessThanOrEqual(kept.topL);
      // a regular wears no line: nothing it lays stands over the number
      if (B.elite !== true) expect(seen.all).toBeLessThanOrEqual(kept.topL);
    });

    it(`${name}: RED CONTROL: a number one place lower is caught, and a number at the frames' own height is caught by a pose where a pose stands higher`, () => {
      const low = kept.topL - 1 / PLACES;
      // one place under the kept number: a frame of the sheet or a pose of the painter stands over it
      expect(over(B.part, low).length > 0 || seen.own > low).toBe(true);
      // one place under the highest frame as it is packed: that frame is named
      expect(over(B.part, roundUp(high.topL) - 1 / PLACES)).toContain(high.name);
      // one place under the highest pose: the sweep stands over it
      expect(seen.own).toBeGreaterThan(roundUp(seen.own) - 1 / PLACES);
    });

    it.skipIf(B.elite !== true)(`${name}: in each of the four windows the number and its lines hold everything the painter lays, a veteran's ring too, and the lines add what the painter lays them out by`, () => {
      const bit = veteranBit();
      expect(bit).not.toBe(0);
      for (const w of [...WINDOWS, { name: 'a sink with no pixel', pxPerL: 0, more: {} }]) {
        for (const flags of [0, bit]) {
          const here = sweep(B, form, flags, w.more);
          const top = bodyTopOf(item(B.id, form, { flags }), { now: 0, ...w.more } as unknown as WorldSink)!;
          const what = `${w.name}, ${flags ? 'veteran' : 'elite'}`;
          expect(top, what).toBeGreaterThan(kept.topL);
          expect(here.all, what).toBeLessThanOrEqual(top + 1e-9);
          // what the lines add is the outermost line's reach as it is laid: from the body's own dark edge to the line's top
          expect(top - kept.topL, what).toBeCloseTo(here.all - here.lineFrom, 9);
          if (process.env.BODIES_SAY) console.log(`${B.part} ${what}: number ${kept.topL} L, with lines ${top.toFixed(4)} L${w.pxPerL > 0 ? ` = ${(top * w.pxPerL).toFixed(1)} px` : ''}, laid ${here.all.toFixed(4)} L; the lines add ${(top - kept.topL).toFixed(4)} L${w.pxPerL > 0 ? ` = ${((top - kept.topL) * w.pxPerL).toFixed(2)} px` : ''}`);
        }
      }
    });

    it.skipIf(B.elite === true)(`${name}: the number and the item's own are one for a body with no line`, () => {
      for (const w of WINDOWS) expect(bodyTopOf(item(B.id, form), { now: 0, ...w.more } as unknown as WorldSink)).toBe(kept.topL);
      if (process.env.BODIES_SAY) console.log(`${B.part}: number ${kept.topL} L at ${kept.at} = ${WINDOWS.map((w) => `${(kept.topL * w.pxPerL).toFixed(1)} px ${w.name}`).join(', ')}; its ice block reaches ${seen.ice.toFixed(4)} L`);
    });
  }

  it('answers nothing for a body with no painted keys, and reads another folder\'s lines where they stand', () => {
    expect(bodyTopL('enemy_no_such_body', 'regular')).toBeUndefined();
    expect(bodyTopL(PAINTED[0]!.id, 'no such form')).toBeUndefined();
    expect(bodyTopOf(item('enemy_no_such_body', 'regular'), { now: 0 } as unknown as WorldSink)).toBeUndefined();
    const lines = [{ look: 'a', form: 'giant', topL: 2 }, { look: 'a', form: 'boss', topL: 3 }];
    expect(topAmong(lines, 'a', 'boss')).toBe(3);
    expect(topAmong(lines, 'a', 'regular')).toBeUndefined();
    expect(topAmong(lines, 'b', 'giant')).toBeUndefined();
  });
});
