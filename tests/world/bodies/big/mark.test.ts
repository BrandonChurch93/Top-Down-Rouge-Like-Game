// The health mark over a big painted body, on every key, in the four windows (the lead's order of Dec 4, 2026,
// 6:00 AM MT, point 3, kept by its word of 6:12 AM MT): the lower edge of the PAINTED mark (the kit's track, fill
// and rim as the pack `common` holds them, laid by the field's own painter) stands above the body as its painter
// draws it, key by key, where the scene lifts the mark: over the body's one top (src/world/bodies/top.ts,
// bodyTopL; src/scenes/level/bodies.ts, paintedHealthBarLiftOver; the manager's BUILD-37, point 5).
// What the scene's own test holds (tests/scenes/level/seam-marks.test.ts): that its list lays the mark at that
// lift, and the stand-in's dark back over the number. What is held here: the painted mark, which is another
// height than the stand-in's back, against every picture the painter lays of every key, at the body's own radius.
// GIANTS_SAY=1 says the table of the keys (the report's).
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../../src/contracts/world';
import { visibleArea } from '../../../../src/core/window';
import { settingNumber } from '../../../../src/data/index';
import { paintedHealthBarLift, paintedHealthBarLiftOver } from '../../../../src/scenes/level/bodies';
import { FLAG, frameInfo } from '../../../../src/world/index';
import { bodyTopL } from '../../../../src/world/bodies/top';
import { BODIES, CAPTAIN_PART, GIANT_BOAR_PART, OGRE_PART, bigTopL, captainBody, giantBody, ogreBody, partReach, partTopL } from '../../../../src/world/bodies/big/index';
import { partKeys } from '../../../../src/world/bodies/big/plan';
import type { PartName } from '../../../../src/world/bodies/big/plan';
import { fieldPictures, health } from '../../../../src/world/marks/field';
import { drop, hold } from '../../../../src/world/sheets/pack';
import type { PackJson } from '../../../../src/world/sheets/pack';

/** The time a test that reads the packs and lays every key in four windows may take (a time of the test runner, no number of the game). */
const READ_MS = 120_000;
/** The ticks of a moment looked at, and the shares of health a mark is laid at: counts of this test's looking. */
const TICKS = 130;
const SHARES = [0, 0.5, 1];

/** The four windows of the proofs (config/showcase.json) and the cap row of each (src/core/window.ts): as tests/world/bodies/top.test.ts has them. */
const ROWS: Record<string, string> = { wide: 'computer', ipad: 'ipad', phoneUpright: 'phone', phoneSideways: 'phone' };
const WINDOWS = Object.entries((JSON.parse(readFileSync('config/showcase.json', 'utf8')) as { windows: Record<string, { name: string; width: number; height: number } | string> }).windows)
  .filter((e): e is [string, { name: string; width: number; height: number }] => typeof e[1] !== 'string')
  .map(([key, w]) => {
    const pxPerL = visibleArea(w.width, w.height, { areaL2: settingNumber('view_area_L2'), minAspect: settingNumber('view_min_aspect'), maxAspect: settingNumber('view_max_aspect') }).pxPerL;
    return { name: w.name, pixelL: 1 / pxPerL, more: { pixelL: 1 / pxPerL, widthPx: w.width, heightPx: w.height, capRow: ROWS[key]! } };
  });

const itemOf = (kind: string, look: string, form: string, over: Record<string, unknown> = {}): WorldItem =>
  ({ kind, id: 0, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look, form, t: 0, value: 1, flags: 0, ...over }) as WorldItem;

/** The highest and the lowest a laid picture reaches over the place y = 0 (up is over): its corners from its anchor, turned by `rot` (x right, y down). */
function span(sx: number, sy: number, rot: number, ax: number, ay: number, y: number): { top: number; low: number } {
  let top = Infinity, low = -Infinity;
  for (const lx of [-ax * sx, (1 - ax) * sx]) for (const ly of [-ay * sy, (1 - ay) * sy]) {
    const at = y + lx * Math.sin(rot) + ly * Math.cos(rot);
    top = Math.min(top, at);
    low = Math.max(low, at);
  }
  return { top: -top, low: -low };
}

/** Each body: its part, its painter as the register holds it, its radius, and the moments that show its every key, hit and not. */
const giant = giantBody(), ogre = ogreBody(), captain = captainBody();
const fight = (body: typeof giant): Record<string, unknown>[] => {
  const out: Record<string, unknown>[] = [{ deadAt: 0 }];
  for (const state of ['entry', 'approach', 'rest', 'opening', 'wallStun', 'wrongFoot']) out.push({ state, until: TICKS });
  for (const a of body.clips.attacks) for (const state of ['tell', 'strike', 'recovery']) out.push({ state, until: TICKS, card: a.names[0] });
  return out.flatMap((m) => [m, { ...m, hitAt: 0, flags: FLAG.flash }]);
};
const duel = (): Record<string, unknown>[] => {
  const out: Record<string, unknown>[] = [{}, { speed: 0 }, { since: 0 }, { hitAt: 0, flags: FLAG.flash }, { deadAt: 0 }];
  captain.clips.attacks.forEach((_, k) => { for (const state of ['tell', 'strike', 'recover']) out.push({ state, until: TICKS, card: k }); });
  return out;
};
const painterOf = (part: PartName): WorldPainter => {
  const keys = partKeys(part);
  return BODIES.find((l) => l.look === keys.look && l.form === keys.form)!.painter(frameInfo);
};
const BIG: readonly { name: string; part: PartName; radiusL: number; moments: Record<string, unknown>[] }[] = [
  { name: 'Giant Boar Raider', part: GIANT_BOAR_PART, radiusL: giant.radiusL, moments: fight(giant) },
  { name: 'Siege-Breaker Ogre', part: OGRE_PART, radiusL: ogre.radiusL, moments: fight(ogre) },
  { name: 'Ironclad Captain', part: CAPTAIN_PART, radiusL: captain.radiusL, moments: duel() },
];

/** A frame of a part to the key it is a picture of: the key itself, its outline, its flash shape or its rim. */
const keyOf = (frame: string): string => frame.replace(/^(?:edge|rim|flash)-/, '');
/** A key to its clip and its place in it. */
const clipOf = (key: string): { clip: string; nth: number } => {
  const found = /^(.+)-(\d+)$/.exec(key)!;
  return { clip: found[1]!, nth: Number(found[2]) };
};

/** The highest each key of the part is drawn over the body's place, through every moment, in one window. */
function drawn(b: (typeof BIG)[number], more: Record<string, unknown>): Map<string, number> {
  const keys = partKeys(b.part), paint = painterOf(b.part), lead = `${b.part}/`;
  const tops = new Map<string, number>();
  for (const moment of b.moments) for (let now = 0; now < TICKS; now++) {
    const sink = { now, ...more, add: () => { /* a shape by code is no key */ }, picture: (frame: string, _x: number, y: number, sx: number, sy: number, rot: number, _tint: number, _alpha: number, ax = 0.5, ay = 0.5) => {
      if (!frame.startsWith(lead)) return;
      const key = keyOf(frame.slice(lead.length)), top = span(Math.abs(sx), Math.abs(sy), rot, ax, ay, y).top;
      if (top > (tops.get(key) ?? -Infinity)) tops.set(key, top);
    } } as unknown as WorldSink;
    paint(itemOf('enemy', keys.look, keys.form, { ...moment, size: b.radiusL }), sink);
  }
  return tops;
}

/** The lowest the painted mark reaches over the body's place, laid with its middle `lift` over it at every share of health, in one window; and how many pictures it laid. */
function markLow(lift: number, look: string, form: string, radius: number, more: Record<string, unknown>): { low: number; pictures: number } {
  let low = Infinity, pictures = 0;
  for (const value of SHARES) {
    const sink = { now: 0, ...more, add: () => { throw new Error('the painted mark lays pictures only'); }, picture: (_frame: string, _x: number, y: number, sx: number, sy: number, rot: number, _tint: number, _alpha: number, ax = 0.5, ay = 0.5) => {
      pictures++;
      low = Math.min(low, span(Math.abs(sx), Math.abs(sy), rot, ax, ay, y).low);
    } } as unknown as WorldSink;
    health(itemOf('health', look, form, { y: -lift, size: radius, value }), sink);
  }
  return { low, pictures };
}

const PACKS = ['la1', 'common'].map((name) => JSON.parse(readFileSync(`public/assets/${name}/pack.json`, 'utf8')) as PackJson);

describe('the painted health mark over a big painted body', () => {
  beforeAll(() => { for (const p of PACKS) hold(p); });
  afterAll(() => { for (const p of PACKS) drop(p); });

  it('the test bites: the packs hold the mark\'s pictures and every key of the three bodies', () => {
    expect(fieldPictures()).toBe(true);
    expect(WINDOWS.map((w) => w.more.capRow)).toEqual(Object.values(ROWS));
    for (const b of BIG) {
      const keys = partKeys(b.part), tops = drawn(b, WINDOWS[0]!.more);
      // every key of every clip the part keeps is laid by the painter in some moment
      const want = Object.entries(keys.clips).flatMap(([clip, n]) => Array.from({ length: n }, (_, k) => `${clip}-${k + 1}`));
      expect([...tops.keys()].sort(), b.name).toEqual(want.sort());
      // and the key the kept reach names as the highest is the highest drawn
      const high = [...tops].reduce((a, e) => (e[1] > a[1] ? e : a));
      expect(high[0], b.name).toBe(keyOf(partReach(b.part).topFrame));
    }
  }, READ_MS);

  for (const b of BIG) {
    it(`${b.name}: on every key the mark's lower edge stands above the body as drawn, in the four windows`, () => {
      const keys = partKeys(b.part), one = bodyTopL(keys.look, keys.form);
      // the scene's one name answers the big bodies' own number
      expect(one).toBe(partTopL(b.part));
      expect(one).toBe(bigTopL(keys.look, keys.form, b.radiusL));
      const lift = paintedHealthBarLiftOver(one!, b.radiusL);
      const said: string[] = [];
      for (const w of WINDOWS) {
        const tops = drawn(b, w.more), mark = markLow(lift, keys.look, keys.form, b.radiusL, w.more);
        // the track and the rim at every share, the fill where health is left
        expect(mark.pictures, w.name).toBe(SHARES.length * 2 + SHARES.filter((s) => s > 0).length);
        expect(tops.size, w.name).toBeGreaterThan(0);
        for (const [key, top] of tops) {
          // no key above the one top; the mark's lower edge above the key by more than a device pixel of the window
          expect(top, `${w.name} ${key}`).toBeLessThanOrEqual(one!);
          expect(mark.low - top, `${w.name} ${key}`).toBeGreaterThan(w.pixelL);
        }
        // RED CONTROL: the mark lifted over the class's drawn length (the scene's lift of a painted body that says no
        // top) lies on the body's highest key in this window, and on every tell or strike key the table names.
        const old = markLow(paintedHealthBarLift(b.radiusL), keys.look, keys.form, b.radiusL, w.more);
        const under = [...tops].filter(([, top]) => old.low <= top).map(([key]) => key);
        expect(under, w.name).toContain(keyOf(partReach(b.part).topFrame));
        const gap = mark.low - Math.max(...tops.values());
        if (process.env['GIANTS_SAY']) {
          const rows = [...tops].filter(([key]) => /-(tell|strike)$/.test(clipOf(key).clip)).sort((x, y) => y[1] - x[1]);
          said.push(`${b.name}, ${w.name} (${(1 / w.pixelL).toFixed(2)} px a L): the one top ${one!.toFixed(3)} L; the mark's lower edge ${mark.low.toFixed(3)} L, ${gap.toFixed(3)} L (${(gap / w.pixelL).toFixed(1)} px) over the highest key; lifted over the class's length its lower edge ${old.low.toFixed(3)} L, on ${under.length} of ${tops.size} keys (${under.filter((k) => /-(tell|strike)$/.test(clipOf(k).clip)).join(', ')})`);
          if (w === WINDOWS[0]) for (const [key, top] of rows) said.push(`  ${key}: ${top.toFixed(3)} L, ${(one! - top).toFixed(3)} under the one top, ${(mark.low - top).toFixed(3)} under the mark`);
        }
      }
      if (said.length > 0) console.log(said.join('\n'));
    }, READ_MS);
  }
});
