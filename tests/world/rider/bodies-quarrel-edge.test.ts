// THE DARK EDGE ON THE CROSSBOWMAN'S QUARREL (assets-src/body-la1-brigand-crossbowman; the lead's ruling of Dec 4,
// 2026, 9:45 PM MT: `the inner strip of the dark edge is not laid over the crimson of a danger's cue on a body; the
// outer strip always stands, so the silhouette stays closed`; `one place of derive.py, switched on by a named entry
// in that body's own data (this body alone today), not a colour sweep over every body`).
// What is held here is read from the body's own data (keys.json), from the frames as they lie in keys/ and edge/,
// and from the bake's own measure of them (proof/cue-edge.json, written by derive.py with the frames).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file's tests read some tens of small pictures from the disk and ride no loop of the game.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const PART = 'assets-src/body-la1-brigand-crossbowman';
const OTHER = 'assets-src/body-la1-warhorn-herald';
const ENTRY = 'dangerCue';
const SWITCH = 'innerStripOff';
const read = (rel: string): string => readFileSync(join(ROOT, rel), 'utf8');
const json = <T>(rel: string): T => JSON.parse(read(rel)) as T;

interface Keys { quarrel: { on: string[]; off: string[] }; [name: string]: unknown }
interface Boxes { keys: Record<string, { after: { box: number[] | null } }> }
interface Measure { box: number[] | null; crimsonPx: number; innerStripOnCrimsonPx: { withoutTheEntry: number; laid: number }; edgePxChanged: number; changedOutsideTheBoxPx: number; edgeSha256: string }
interface Proof { entry: string; keys: Record<string, Measure> }
interface Picture { width: number; height: number; data: Uint8Array }

const keys = json<Keys>(`${PART}/keys.json`);
const boxes = json<Boxes>(`${PART}/keys/quarrel.json`);
const picture = (rel: string): Picture => decodePng(readFileSync(join(ROOT, rel)), rel) as Picture;
const proof = (): Proof => json<Proof>(`${PART}/proof/cue-edge.json`);

// The cue's red, read out of the body's own entry (the bake reads the same): a red pixel is one whose red is at
// least RED_MIN and stands RED_OVER over its green and its blue. Typed nowhere else but in the proof sheet's count.
const red = (keys[ENTRY] as { red?: { atLeast: number; overGreenAndBlue: number } } | undefined)?.red;
const RED_MIN = Number(red?.atLeast);
const RED_OVER = Number(red?.overGreenAndBlue);
// Paint, as the plan's danger tool and the bake count it: a pixel of the key that is more than half there (the
// keys' paint is seldom wholly there: 244 to 251 of 255 on the quarrel).
const HALF = 127;

/** In a key's quarrel box: the painted red pixels, those of them under an inked pixel of the edge frame, and the
 *  inked pixels of the edge that lie where the key holds no paint at all. */
function inTheBox(key: string): { red: number; redUnderInk: number; inkOffThePaint: number } {
  const box = boxes.keys[key]!.after.box!;
  const k = picture(`${PART}/keys/${key}.png`);
  const e = picture(`${PART}/edge/${key}.png`);
  expect([e.width, e.height]).toEqual([k.width, k.height]);
  let red = 0, redUnderInk = 0, inkOffThePaint = 0;
  for (let y = box[1]!; y < box[3]!; y += 1) {
    for (let x = box[0]!; x < box[2]!; x += 1) {
      const i = (y * k.width + x) * 4;
      const inked = e.data[i + 3]! > 0;
      if (k.data[i + 3]! === 0 && inked) inkOffThePaint += 1;
      if (k.data[i + 3]! <= HALF) continue;
      const r = k.data[i]!;
      if (r < RED_MIN || r - Math.max(k.data[i + 1]!, k.data[i + 2]!) < RED_OVER) continue;
      red += 1;
      if (inked) redUnderInk += 1;
    }
  }
  return { red, redUnderInk, inkOffThePaint };
}

describe('the dark edge on the Crossbowman\'s quarrel', () => {
  it('the body\'s own data names the entry that switches it on, and the Herald\'s data names none', () => {
    const entry = keys[ENTRY] as Record<string, unknown> | undefined;
    expect(entry?.[SWITCH]).toBe(true);
    expect(json<Record<string, unknown>>(`${OTHER}/keys.json`)[ENTRY]).toBeUndefined();
  });

  it('the bake reads the entry by its name out of the body\'s own data', () => {
    const script = read(`${PART}/derive.py`);
    expect(script).toContain(`'${ENTRY}'`);
    expect(script).toContain(`'${SWITCH}'`);
    expect(script).toContain('keys.json');
  });

  it('the entry\'s red is the red the proof sheet counts: the two never part', () => {
    const counted = /RED_MIN, RED_OVER = (\d+), (\d+)/.exec(read(`${PART}/edge-sheet.py`));
    expect([RED_MIN, RED_OVER]).toEqual([Number(counted?.[1]), Number(counted?.[2])]);
  });

  it('the bake\'s measure is of the frames that stand: every edge frame by its sha256', () => {
    const measured = proof();
    const names = [...keys.quarrel.on, ...keys.quarrel.off].sort();
    expect(Object.keys(measured.keys).sort()).toEqual(names);
    for (const name of names) {
      const sha = createHash('sha256').update(readFileSync(join(ROOT, `${PART}/edge/${name}.png`))).digest('hex');
      expect(measured.keys[name]!.edgeSha256, name).toBe(sha);
    }
  });

  it('on every key that carries the quarrel the bake laid no inner strip on its crimson, where the bake without the entry lays some', () => {
    const measured = proof();
    expect(keys.quarrel.on.length).toBeGreaterThan(0);
    for (const name of keys.quarrel.on) {
      const m = measured.keys[name]!;
      expect(m.crimsonPx, `${name}: no crimson in the quarrel's box`).toBeGreaterThan(0);
      expect(m.innerStripOnCrimsonPx.withoutTheEntry, `${name}: nothing to mend`).toBeGreaterThan(0);
      expect(m.innerStripOnCrimsonPx.laid, name).toBe(0);
    }
  });

  it('read from the frames themselves: in the quarrel\'s box no inked pixel of the edge lies on a painted red pixel of the key', () => {
    expect(Number.isFinite(RED_MIN) && Number.isFinite(RED_OVER)).toBe(true);
    const eaten: string[] = [];
    for (const name of keys.quarrel.on) {
      const got = inTheBox(name);
      expect(got.red, `${name}: no red pixel in the box`).toBeGreaterThan(0);
      if (got.redUnderInk > 0) eaten.push(`${name}: ${got.redUnderInk} of ${got.red} px`);
    }
    expect(eaten).toEqual([]);
  });

  it('the outer strip stands: in the quarrel\'s box the edge is inked where the key holds no paint, on every key that carries it', () => {
    for (const name of keys.quarrel.on) expect(inTheBox(name).inkOffThePaint, name).toBeGreaterThan(0);
  });

  it('the entry changes no pixel outside the quarrel\'s box', () => {
    const measured = proof();
    for (const name of keys.quarrel.on) {
      expect(measured.keys[name]!.edgePxChanged, name).toBeGreaterThan(0);
      expect(measured.keys[name]!.changedOutsideTheBoxPx, name).toBe(0);
    }
  });

  it('a key whose bow is empty is baked as it was: the entry changes no pixel of it', () => {
    const measured = proof();
    expect(keys.quarrel.off.length).toBeGreaterThan(0);
    for (const name of keys.quarrel.off) expect(measured.keys[name]!.edgePxChanged, name).toBe(0);
  });
});
