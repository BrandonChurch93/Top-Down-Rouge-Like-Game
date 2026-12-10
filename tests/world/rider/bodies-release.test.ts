// THE CROSSBOWMAN'S RELEASE POINT AND HIS SIGHT'S PLACE (assets-src/body-la1-brigand-crossbowman/release.json, made
// by release.py; the lead's row of Dec 5, 2026, 2:15 AM MT, from game-plan/ENEMIES-behaviours.md, Single Bolt,
// Skirmisher: `W3 holds the straight aiming silhouette, sight glint at the origin`; `Shoot at height visually but
// use a small ground shadow as the centre of the collision disk`: `THE RELEASE POINT of the Crossbowman, in L from
// his ground point, a key and a facing (the quarrel's tip on W3 and on S1), written in your own file beside
// part.json, so the scene draws the glint on W3 and the quarrel from the bow and not from his feet`).
// What is held here is read from the file, from the body's own data (part.json, keys.json, keys/quarrel.json) and
// from the keys as they lie in keys/. No number of the game is typed: the size is part.json's.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
// THE PARTS HELD: the regular, and his tougher form (Dec 10, 2026: the bodies' builder's word of 3:04 AM MT, his
// bod166: `src/world/bodies/sight.ts reads every assets-src/body-*/release.json by a glob`; `a release.json in
// assets-src/body-la1-brigand-crossbowman-tougher/ by your release.py makes the tougher lay it with no line of
// mine`). The tougher form's keys are its own pictures: its places are measured on them, not copied.
const PARTS = ['assets-src/body-la1-brigand-crossbowman', 'assets-src/body-la1-brigand-crossbowman-tougher'] as const;
const SOLID = 127;      // a painted pixel's alpha is over this (release.py's own line)
const HALF_PX = 0.5;    // a point stands on a pixel's middle
const json = <T>(rel: string): T => JSON.parse(readFileSync(join(ROOT, rel), 'utf8')) as T;

interface Place { px: [number, number]; forward_L: number; up_L: number }
interface Release {
  part: string; facing: number; release_key: string; sight_key: string;
  release_forward_L: number; release_up_L: number; sight_forward_L: number; sight_up_L: number;
  pxPerL: number; groundPx: [number, number];
  keys: Record<string, { quarrel: string; tip?: Place; head?: Place; front?: Place }>;
}
interface Part { part: string; size: { px: number; L: number }; anchor: [number, number]; looks: { sets: Record<string, string[]> }[] }
interface Keys { quarrel: { on: string[]; off: string[] }; dangerCue?: { red?: { atLeast: number; overGreenAndBlue: number } } }
interface Boxes { keys: Record<string, { after: { box: number[] | null } }> }
interface Picture { width: number; height: number; data: Uint8Array }


describe.each(PARTS)("%s: the Crossbowman's release point and his sight's place, in L from his ground point", (PART) => {
  const FILE = `${PART}/release.json`;
  const part = json<Part>(`${PART}/part.json`);
  const keys = json<Keys>(`${PART}/keys.json`);
  const boxes = json<Boxes>(`${PART}/keys/quarrel.json`);
  const file = (): Release => {
    expect(existsSync(join(ROOT, FILE)), `${FILE} is not written`).toBe(true);
    return json<Release>(FILE);
  };
  const picture = (name: string): Picture => decodePng(readFileSync(join(ROOT, `${PART}/keys/${name}.png`)), name) as Picture;
  const at = (p: Picture, x: number, y: number): number[] => Array.from(p.data.subarray((y * p.width + x) * 4, (y * p.width + x) * 4 + 4));
  const painted = (p: Picture, x: number, y: number): boolean => x >= 0 && y >= 0 && x < p.width && y < p.height && at(p, x, y)[3] > SOLID;
  const RED_MIN = Number(keys.dangerCue?.red?.atLeast), RED_OVER = Number(keys.dangerCue?.red?.overGreenAndBlue);
  const red = (p: Picture, x: number, y: number): boolean => {
    const [r, g, b] = at(p, x, y);
    return painted(p, x, y) && r >= RED_MIN && r - g >= RED_OVER && r - b >= RED_OVER;
  };
  const W3 = part.looks[0].sets.windup[part.looks[0].sets.windup.length - 1];
  const S1 = part.looks[0].sets.strike[0];

  it('holds the four names as numbers, each forward of his ground point and above the ground: nothing leaves at his feet', () => {
    const r = file();
    for (const name of ['release_forward_L', 'release_up_L', 'sight_forward_L', 'sight_up_L'] as const) {
      expect(Number.isFinite(r[name]), name).toBe(true);
      expect(r[name], name).toBeGreaterThan(0);
    }
  });

  it('names its keys and its facing: the release on S1, the string snapped and the bow empty; the sight on W3, the last key of the hold, the quarrel on the bow; the keys painted facing right', () => {
    const r = file();
    expect([r.part, r.release_key, r.sight_key, r.facing]).toEqual([part.part, S1, W3, 1]);
    expect(keys.quarrel.off).toContain(S1);
    expect(keys.quarrel.on).toContain(W3);
  });

  it("is measured by part.json's own size and ground point: every place's L is its px from the ground point over the px of one L", () => {
    const r = file();
    expect(r.pxPerL).toBeCloseTo(part.size.px / part.size.L, 3);
    expect(r.groundPx).toEqual(part.anchor);
    const places = Object.values(r.keys).flatMap((k) => [k.tip, k.head, k.front].filter((p): p is Place => !!p));
    expect(places.length).toBeGreaterThan(0);
    for (const p of places) {
      expect(p.forward_L).toBeCloseTo((p.px[0] - part.anchor[0]) / (part.size.px / part.size.L), 3);
      expect(p.up_L).toBeCloseTo((part.anchor[1] - p.px[1]) / (part.size.px / part.size.L), 3);
    }
    expect([r.release_forward_L, r.release_up_L]).toEqual([r.keys[S1].front?.forward_L, r.keys[S1].front?.up_L]);
    expect([r.sight_forward_L, r.sight_up_L]).toEqual([r.keys[W3].head?.forward_L, r.keys[W3].head?.up_L]);
  });

  it("stands on S1 at the bow's front end: a painted pixel of the key, and nothing of the key is painted forward of it", () => {
    const r = file(), p = picture(S1), [x, y] = r.keys[S1].front?.px ?? [NaN, NaN];
    const col = Math.round(x - HALF_PX), row = Math.round(y - HALF_PX);
    expect(painted(p, col, row), `(${col}, ${row}) of ${S1} is not painted`).toBe(true);
    let beyond = 0;
    for (let yy = 0; yy < p.height; yy++) for (let xx = col + 1; xx < p.width; xx++) if (painted(p, xx, yy)) beyond++;
    expect(beyond).toBe(0);
  });

  it("stands on W3 on the quarrel: the tip the head's last red column, the sight inside the quarrel's own box and behind the tip", () => {
    const r = file(), p = picture(W3), box = boxes.keys[W3].after.box;
    expect(box).not.toBeNull();
    const [x0, y0, x1, y1] = box as number[];
    let last = -1;
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) if (red(p, xx, yy)) last = Math.max(last, xx);
    const tip = r.keys[W3].tip?.px ?? [NaN, NaN], head = r.keys[W3].head?.px ?? [NaN, NaN];
    expect(Math.round(tip[0] - HALF_PX)).toBe(last);
    expect(red(p, Math.round(tip[0] - HALF_PX), Math.round(tip[1] - HALF_PX))).toBe(true);
    expect(head[0] >= x0 && head[0] <= x1 && head[1] >= y0 && head[1] <= y1).toBe(true);
    expect(head[0]).toBeLessThan(tip[0]);
  });
});
