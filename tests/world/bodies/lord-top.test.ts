// THE ONE NUMBER OF A LORD'S HIGHEST DRAWN TOP (the mapper's row O1604, "the lord's `top`", not done since Dec 5,
// 2026; src/world/bodies/top.ts, bodyTopL: one name for every body). A lord is no line of PAINTED and no line of
// the big bodies' TOPS, so the name answered nothing for him. His number is made here as a regular's is
// (tests/world/bodies/top.test.ts): from the frames of the packed sheet (public/assets/<pack>/pack.json, `npm run
// art`) and from every pose his painter lays (src/world/bodies/lord.ts), kept in src/world/bodies/lord-tops.json
// (BODIES_WRITE=1 writes it; the run after it holds it), and the test fails where the kept number is under a frame
// of the sheet, under a pose the painter draws, or parts from what it measures. No number of the game is typed.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { visibleArea } from '../../../src/core/window';
import { settingNumber } from '../../../src/data/index';
import { FLAG } from '../../../src/world/index';
import { LORD_FORM, LORDS, lordBody, lordPainter } from '../../../src/world/bodies/lord';
import type { FrameBook, FrameFacts } from '../../../src/world/bodies/regular';
import { SHADOW_FRAME } from '../../../src/world/bodies/regular';
import { bodyTopL, bodyTopOf } from '../../../src/world/bodies/top';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

/** Moments looked at in one tick of the rules, and the place of L a kept number is rounded up at (top.test.ts): counts of this test's looking and writing, not numbers of the game. */
const STEPS = 4;
const PLACES = 1e4;
const roundUp = (l: number): number => Math.ceil(l * PLACES - 1e-9) / PLACES;

const FILE = 'src/world/bodies/lord-tops.json';
/** No test here is left unridden where the pack is not made: it fails and says so (tools/skips.mjs keeps the tree's list of skips, and none is added). */
const PACKED_WORD = 'his frames stand in the packed sheet (npm run art)';
const MADE_BY = 'BODIES_WRITE=1 npx vitest run tests/world/bodies/lord-top.test.ts';
interface Kept { part: string; topL: number; at: string; posesL: number; framesL: number }
const keptFile = (): { made: string; tops: Kept[] } => (existsSync(FILE) ? (JSON.parse(readFileSync(FILE, 'utf8')) as { made: string; tops: Kept[] }) : { made: '', tops: [] });

const packOf = (pack: string): Record<string, FrameFacts> => {
  const file = `public/assets/${pack}/pack.json`;
  return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as { frames: Record<string, FrameFacts> }).frames : {};
};

/** The four windows of the proofs (config/showcase.json) and the cap row of each (src/core/window.ts l.30): the windows of a proof, not numbers of the game. */
const ROWS: Record<string, string> = { wide: 'computer', ipad: 'ipad', phoneUpright: 'phone', phoneSideways: 'phone' };
const WINDOWS = Object.entries((JSON.parse(readFileSync('config/showcase.json', 'utf8')) as { windows: Record<string, { name: string; width: number; height: number } | string> }).windows)
  .filter((e): e is [string, { name: string; width: number; height: number }] => typeof e[1] !== 'string')
  .map(([key, w]) => {
    const pxPerL = visibleArea(w.width, w.height, { areaL2: settingNumber('view_area_L2'), minAspect: settingNumber('view_min_aspect'), maxAspect: settingNumber('view_max_aspect') }).pxPerL;
    return { name: w.name, more: { pixelL: 1 / pxPerL, widthPx: w.width, heightPx: w.height, capRow: ROWS[key]! } };
  });

const item = (look: string, form: string, over: Record<string, unknown> = {}): WorldItem =>
  ({ kind: 'enemy', id: 0, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look, form, t: 0, value: 1, flags: 0, ...over }) as WorldItem;

/** How far over the place y = 0 a laid box reaches: its corners from its anchor, turned by `rot` (x right, y down). */
function rise(sx: number, sy: number, rot: number, ax: number, ay: number, y: number): number {
  let top = Infinity;
  for (const lx of [-ax * sx, (1 - ax) * sx]) for (const ly of [-ay * sy, (1 - ay) * sy]) top = Math.min(top, y + lx * Math.sin(rot) + ly * Math.cos(rot));
  return -top;
}

interface Seen { top: number; at: string; laid: Set<string> }

/**
 * Every pose the painter gives the lord `L`, at STEPS moments a tick, looking both ways, in each of his phases:
 * no step, his entry, his rest, his march and his standing in it, a hit in rest and in the march, each card's
 * tell, strike, recovery and open recovery over the longer of its base tell and one breath, each gate, his
 * death key by key, and his dead body through its fade. The shadow is not his top.
 */
function sweep(L: (typeof LORDS)[number], FRAMES: Record<string, FrameFacts>): Seen {
  const book: FrameBook = (name) => FRAMES[name] ?? null;
  const body = lordBody(L.id, L.part, L.land), paint = lordPainter(body, book), T = body.times;
  const seen: Seen = { top: -Infinity, at: '', laid: new Set() };
  const keys = (set: string): number => { let n = 0; while (FRAMES[`${L.part}/${set}-${n + 1}`]) n++; return n; };
  const look = (now: number, over: Record<string, unknown>, what: string): void => {
    for (const facing of [1, -1]) {
      const laid = (frame: string, _x: number, y: number, sx: number, sy: number, rot: number, _tint: number, _alpha: number, ax = 0.5, ay = 0.5): void => {
        if (frame === SHADOW_FRAME) return;
        seen.laid.add(frame);
        const r = rise(sx, sy, rot, ax, ay, y);
        if (r > seen.top) { seen.top = r; seen.at = `${frame} ${what} tick ${now}`; }
      };
      paint(item(L.id, LORD_FORM, { facing, ...over }), { now, picture: laid, shapeOf: laid } as unknown as WorldSink);
    }
  };
  const each = (ticks: number, f: (t: number) => void): void => { for (let i = 0; i <= Math.ceil(ticks) * STEPS; i++) f(i / STEPS); };
  for (let phase = 1; phase <= body.phases; phase++) {
    const P = { picture: phase };
    each(T.breath, (t) => {
      look(t, P, `phase ${phase} no step`);
      look(t, { ...P, state: 'entry' }, `phase ${phase} entry`);
      look(t, { ...P, state: 'rest' }, `phase ${phase} rest`);
      look(t, { ...P, state: 'approach', speed: 1 }, `phase ${phase} approach`);
      look(t, { ...P, state: 'approach', speed: 0 }, `phase ${phase} approach, standing`);
    });
    each(T.flinch, (t) => {
      look(t, { ...P, state: 'rest', hitAt: 0, flags: FLAG.flash }, `phase ${phase} hit in rest`);
      look(t, { ...P, state: 'approach', speed: 1, hitAt: 0, flags: FLAG.flash }, `phase ${phase} hit in approach`);
    });
    for (const c of body.cards) {
      const card = c.names[0]!, whole = Math.max(c.tell, T.breath);
      each(whole, (t) => {
        for (const state of ['tell', 'strike', 'recovery']) look(t, { ...P, state, stateSince: 0, until: whole, card }, `phase ${phase} ${card} ${state}`);
        look(t, { ...P, state: 'recovery', stateSince: 0, until: whole, card, flags: FLAG.open }, `phase ${phase} ${card} open recovery`);
      });
    }
    // an open recovery whose item says no card: the phase's open key
    each(T.breath, (t) => look(t, { ...P, state: 'recovery', flags: FLAG.open }, `phase ${phase} open, no card`));
    each((keys(`gate${Math.max(phase - 1, 1)}`) + 1) * T.gateKey, (t) => look(t, { ...P, state: 'break', stateSince: 0 }, `phase ${phase} break`));
    each((keys('death') + 1) * T.deathKey, (t) => look(t, { ...P, state: 'dying', stateSince: 0 }, `phase ${phase} dying`));
  }
  each(T.deadFade, (t) => look(t, { deadAt: 0 }, 'dead'));
  return seen;
}

describe('THE ONE NUMBER OF A LORD\'S HIGHEST DRAWN TOP (src/world/bodies/lord-tops.json)', () => {
  it('there is a lord with painted keys to measure', () => {
    expect(LORDS.length).toBeGreaterThan(0);
  });

  const made: Kept[] = [];
  for (const L of LORDS) {
    const FRAMES = packOf(L.pack);
    const own = Object.entries(FRAMES).filter(([name]) => name.startsWith(`${L.part}/`));
    const packed = own.length > 0;
    const seen = packed ? sweep(L, FRAMES) : { top: -Infinity, at: '', laid: new Set<string>() };
    let high = { name: '', topL: -Infinity };
    for (const [name, f] of own) if (f.ay * f.hL > high.topL) high = { name, topL: f.ay * f.hL };
    const over = (n: number): string[] => own.filter(([, f]) => f.ay * f.hL > n).map(([name]) => name);
    const mine: Kept = { part: L.part, topL: roundUp(Math.max(seen.top, high.topL)), at: seen.top > high.topL ? seen.at : `${high.name} as it is packed`, posesL: roundUp(seen.top), framesL: roundUp(high.topL) };
    if (packed) made.push(mine);
    const kept = (): Kept | undefined => keptFile().tops.find((k) => k.part === L.part);

    it(`${L.part}: the kept number is what the sheet and the painter give, and his form asks it by name`, () => {
      expect(packed, PACKED_WORD).toBe(true);
      expect(kept()).toEqual(mine);
      expect(bodyTopL(L.id, LORD_FORM)).toBe(mine.topL);
    });

    it(`${L.part}: the number holds every frame of the sheet`, () => {
      expect(packed, PACKED_WORD).toBe(true);
      expect(kept()).toBeDefined();
      expect(over(kept()!.topL)).toEqual([]);
    });

    it(`${L.part}: the number holds every pose the painter draws, at ${STEPS} moments a tick, and the looking laid every frame of his part`, () => {
      expect(packed, PACKED_WORD).toBe(true);
      expect(kept()).toBeDefined();
      expect(seen.top).toBeLessThanOrEqual(kept()!.topL);
      expect(own.map(([name]) => name).filter((name) => !seen.laid.has(name))).toEqual([]);
    });

    it(`${L.part}: RED CONTROL: a number one place lower is caught, by a frame or by a pose`, () => {
      expect(packed, PACKED_WORD).toBe(true);
      expect(kept()).toBeDefined();
      const low = kept()!.topL - 1 / PLACES;
      expect(over(low).length > 0 || seen.top > low).toBe(true);
      expect(over(roundUp(high.topL) - 1 / PLACES)).toContain(high.name);
      expect(seen.top).toBeGreaterThan(roundUp(seen.top) - 1 / PLACES);
    });

    it(`${L.part}: he wears no line: the item's own number is the kept one in each of the four windows, and no other form of his look has one`, () => {
      expect(packed, PACKED_WORD).toBe(true);
      expect(WINDOWS.length).toBeGreaterThan(0);
      for (const w of WINDOWS) expect(bodyTopOf(item(L.id, LORD_FORM), { now: 0, ...w.more } as unknown as WorldSink), w.name).toBe(mine.topL);
      expect(bodyTopOf(item(L.id, LORD_FORM), { now: 0 } as unknown as WorldSink)).toBe(mine.topL);
      expect(bodyTopL(L.id, 'regular')).toBeUndefined();
      if (process.env.BODIES_SAY) console.log(`${L.part}: number ${mine.topL} L at ${mine.at}; poses ${mine.posesL} L, frames ${mine.framesL} L; ${seen.laid.size} frames laid of ${own.length}`);
    });
  }

  if (process.env.BODIES_WRITE === '1' && made.length > 0) writeFileSync(FILE, `${JSON.stringify({ made: MADE_BY, tops: made }, null, 1)}\n`);
});
