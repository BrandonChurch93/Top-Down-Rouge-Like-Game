// CASTELLAN VANE, THE KEYS MIRRORED BY CODE (assets-src/body-la1-castellan-vane; the lead's words of Dec 5, 2026,
// 2:04 PM MT: "THE HALBERD CHANGING SIDES ... in a lords own clip that is a pop a player meets in every Banner, so
// it IS cured, cheapest first: (a) ... tell 2 and the strike MIRRORED by script in the clip, no take", and of
// 2:23 PM MT on the trial's sheet: "YES, the mirror is the lesser fault"). keys.json names the keys (`mirrored`),
// cut-keys.py turns each about the anchor's column after it is laid on its canvas, and derive.py makes its edge
// and flash from the key as it lies. Which side a halberd stands on is a picture's matter and is judged on the
// sheet; what is held here is that the files agree with each other: the list, the cut's index, the paint, the
// flash and the heads' boxes. No number of the game is typed.
//
// SINCE DEC 10, 2026 (the lead's kp21 of 4:45 AM MT; rows O1670, O1702 and O1653 (2) of the list, the cure this
// painter named on Dec 5: "tell-2 and strike-1 asked anew with tell-4 passed in beside them, the halberd on our
// right"): the two keys are PAINTED ANEW from rows that passed them in as they lay mirrored, their heads turned
// back to our right, and are mirrored by the cut no more. keys.json names them (`mirrored.paintedAnew`); the
// clauses of the paint, the flash and the head's box hold for them as they held while they were mirrored, and
// three clauses of their own hold the cut. A working picture: no look is called finished here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. This file decodes
// a handful of keys of one canvas each and rides no loop of the game.
const LIMIT_MS = 120_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const DIR = join(__dirname, '..', '..', '..', 'assets-src', 'body-la1-castellan-vane');
/** A pixel counts as paint above this alpha: cut-keys.py's own line (`ALPHA_MIN`), a unit of the picture. */
const PAINT_ALPHA = 24;
/** PICK, px of the key: how far the paint's box may lie inside the index's box (the cut makes a figure smaller with a soft edge). */
const BOX_SLACK_PX = 3;
/** heads.json's own word of its boxes: read by eye, "good to about three of the key's pixels". */
const EYE_PX = 3;
/** cut-keys.py's own line (`POLE`), a share of a figure's breadth: the planted halberd is read in the figure's right share of this breadth. */
const POLE_SHARE = 0.2;
/** PICK, px of the key: how far a pole's length in the key may stand from its length in the row (a resize's rounding and a soft tip). */
const POLE_SLACK_PX = 4;

interface Canvas { width: number; height: number; footX: number; footY: number }
interface Sheet { row: string; figures: string[]; sizeOf?: string | string[]; sizeBy?: string }
interface Keys {
  canvas: Canvas; mirrored?: { say: string; keys: string[]; paintedAnew?: string[]; paintedAnewSay?: string };
  sheets: Record<string, Sheet>; thrown: Record<string, string>; ground?: Record<string, number>;
}
interface Index { keys: Record<string, { box: [number, number, number, number]; stance: number; sheet: string; mirrored?: boolean }> }
interface Heads { boxes: Record<string, [number, number, number, number]>; mirrored?: { say: string; keys: string[]; paintedAnew?: string[] } }
interface Row { file: string; keysFactor: number; boxes: [number, number, number, number][]; figures: { key: string; blob?: string }[] }
/** The planted pole's length in a box of a picture (left, top, breadth, height): from the highest paint in the box's right POLE_SHARE down to the box's foot. */
const poleLength = (p: { width: number; height: number; a: Uint8Array }, [bx, by, bw, bh]: [number, number, number, number]): number => {
  for (let y = by; y < by + bh; y += 1) for (let x = bx + Math.round(bw * (1 - POLE_SHARE)); x < bx + bw; x += 1) {
    if (p.a[y * p.width + x]! > PAINT_ALPHA) return by + bh - y;
  }
  return 0;
};
const json = <T>(rel: string): T => JSON.parse(readFileSync(join(DIR, rel), 'utf8')) as T;
const alpha = (rel: string): { width: number; height: number; a: Uint8Array } => {
  const p = decodePng(readFileSync(join(DIR, rel))) as { width: number; height: number; data: Uint8Array };
  const a = new Uint8Array(p.width * p.height);
  for (let i = 0; i < a.length; i += 1) a[i] = p.data[i * 4 + 3]!;
  return { width: p.width, height: p.height, a };
};
const named = (): string[] => json<Keys>('keys.json').mirrored?.keys ?? [];
/** The keys that were mirrored and are painted anew, facing as the clip's other keys face. */
const anew = (): string[] => json<Keys>('keys.json').mirrored?.paintedAnew ?? [];
/** Every key these clauses hold: those the cut mirrors and those painted anew. */
const held = (): string[] => [...named(), ...anew()];
/** The box of a picture's paint: left, top, right, bottom. */
const paintBox = (p: { width: number; height: number; a: Uint8Array }): [number, number, number, number] => {
  let x0 = p.width, y0 = p.height, x1 = -1, y1 = -1;
  for (let y = 0; y < p.height; y += 1) for (let x = 0; x < p.width; x += 1) {
    if (p.a[y * p.width + x]! > PAINT_ALPHA) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  }
  return [x0, y0, x1, y1];
};

describe('Castellan Vane: the keys mirrored by code, and the two painted anew that are mirrored no more', () => {
  it('keys.json names the keys the cut mirrors and the keys painted anew, each list with its reason and no key in both, and the cut\'s index marks the mirrored ones and no other', () => {
    const spec = json<Keys>('keys.json');
    const index = json<Index>('keys/index.json');
    expect(held().length).toBeGreaterThan(0);
    expect(anew().length).toBeGreaterThan(0);
    expect((spec.mirrored?.say ?? '').length).toBeGreaterThan(0);
    expect((spec.mirrored?.paintedAnewSay ?? '').length).toBeGreaterThan(0);
    for (const k of held()) expect(index.keys[k], k).toBeDefined();
    for (const k of anew()) expect(named(), k).not.toContain(k);
    expect(Object.keys(index.keys).filter((k) => index.keys[k]!.mirrored === true).sort()).toEqual([...named()].sort());
  });

  it('the anchor\'s column is the canvas\'s middle, so a mirror moves no ground point, and a mirrored key\'s box in the index is the box of its paint as it lies', () => {
    const { canvas } = json<Keys>('keys.json');
    const index = json<Index>('keys/index.json');
    expect(held().length).toBeGreaterThan(0);
    expect(canvas.footX + canvas.footX).toBe(canvas.width);
    for (const k of held()) {
      const p = alpha(`keys/${k}.png`);
      expect([p.width, p.height], k).toEqual([canvas.width, canvas.height]);
      const [x0, y0, x1, y1] = paintBox(p);
      const [bx, by, bw, bh] = index.keys[k]!.box;
      // the paint lies in the box, and no side of the box stands further than the slack from the paint
      for (const [paint, box] of [[x0, bx], [y0, by], [bx + bw - 1, x1], [by + bh - 1, y1]] as const) {
        expect(paint - box, `${k}: paint ${[x0, y0, x1, y1].join(' ')} in box ${[bx, by, bw, bh].join(' ')}`).toBeGreaterThanOrEqual(0);
        expect(paint - box, `${k}: paint ${[x0, y0, x1, y1].join(' ')} in box ${[bx, by, bw, bh].join(' ')}`).toBeLessThanOrEqual(BOX_SLACK_PX);
      }
    }
  });

  it('a mirrored key\'s flash is its own shape as it lies: the flash was made after the mirror', () => {
    expect(held().length).toBeGreaterThan(0);
    for (const k of held()) {
      const key = alpha(`keys/${k}.png`);
      const flash = alpha(`flash/${k}.png`);
      expect([flash.width, flash.height], k).toEqual([key.width, key.height]);
      let differ = 0;
      for (let i = 0; i < key.a.length; i += 1) if (key.a[i] !== flash.a[i]) differ += 1;
      expect(differ, k).toBe(0);
    }
  });

  it('heads.json names the same keys as mirrored and the same as painted anew, and each one\'s head box lies in its key\'s box as the index has it', () => {
    const heads = json<Heads>('heads.json');
    const index = json<Index>('keys/index.json');
    expect(held().length).toBeGreaterThan(0);
    expect([...(heads.mirrored?.keys ?? [])].sort()).toEqual([...named()].sort());
    expect([...(heads.mirrored?.paintedAnew ?? [])].sort()).toEqual([...anew()].sort());
    expect((heads.mirrored?.say ?? '').length).toBeGreaterThan(0);
    for (const k of held()) {
      const [hx0, hy0, hx1, hy1] = heads.boxes[k]!;
      const [bx, by, bw, bh] = index.keys[k]!.box;
      expect(hx0 >= bx && hy0 >= by && hx1 <= bx + bw && hy1 <= by + bh, k).toBe(true);
    }
  });

  it('a key painted anew is cut from a take whose passed-in row held that key as it lay, read by its blob, and is sized by its own body; no key is cut from a take keys.json names thrown', () => {
    const spec = json<Keys>('keys.json');
    const index = json<Index>('keys/index.json');
    expect(anew().length).toBeGreaterThan(0);
    for (const k of anew()) {
      const sheet = index.keys[k]!.sheet.replace(/^original\//, '');
      const sh = spec.sheets[sheet];
      expect(sh, `${k}: its sheet ${sheet} is no sheet of keys.json`).toBeDefined();
      const at = sh!.figures.indexOf(k);
      expect(at, `${k}: no figure of ${sheet}`).toBeGreaterThanOrEqual(0);
      expect([sh!.sizeOf].flat(), `${k}: not sized by its own body`).toContain(k);
      const fig = json<Row>(sh!.row).figures[at]!;
      expect(fig.key, `${k}: the row's figure at its place`).toBe(k);
      expect((fig.blob ?? '').length, `${k}: the row reads it as it lies, not by its blob`).toBeGreaterThan(0);
    }
    const thrown = Object.keys(spec.thrown).filter((t) => t !== 'say');
    expect(thrown.length).toBeGreaterThan(0);
    for (const k of Object.keys(index.keys)) expect(thrown, k).not.toContain(index.keys[k]!.sheet.replace(/^original\//, ''));
    for (const t of thrown) expect(spec.sheets[t], `${t}: thrown and still a sheet`).toBeUndefined();
  });

  it('a sheet keys.json names as sized by its pole is cut so that the planted halberd of its key is as long as it was in the figure passed in', () => {
    const spec = json<Keys>('keys.json');
    const index = json<Index>('keys/index.json');
    const byPole = Object.keys(spec.sheets).filter((n) => spec.sheets[n]!.sizeBy === 'pole');
    expect(byPole.length).toBeGreaterThan(0);
    for (const n of byPole) {
      const sh = spec.sheets[n]!;
      const k = [sh.sizeOf].flat()[0]!;
      const row = json<Row>(sh.row);
      const at = sh.figures.indexOf(k);
      expect(at, `${n}: ${k} is no figure of it`).toBeGreaterThanOrEqual(0);
      const was = poleLength(alpha(row.file), row.boxes[at]!) / row.keysFactor;
      const now = poleLength(alpha(`keys/${k}.png`), index.keys[k]!.box);
      expect(was, k).toBeGreaterThan(0);
      expect(Math.abs(now - was), `${k}: its pole is ${now} px, it was ${was.toFixed(1)} px`).toBeLessThanOrEqual(POLE_SLACK_PX);
    }
  });

  it('the ground point of a key painted anew is where every key\'s is: its lowest paint on the foot\'s line and the middle of its stance on the foot\'s column', () => {
    const spec = json<Keys>('keys.json');
    const index = json<Index>('keys/index.json');
    expect(anew().length).toBeGreaterThan(0);
    for (const k of anew()) {
      expect(spec.ground?.[k], `${k}: a named ground row would set another line`).toBeUndefined();
      const box = paintBox(alpha(`keys/${k}.png`));
      const [bx, by, , bh] = index.keys[k]!.box;
      expect(by + bh, k).toBe(spec.canvas.footY);
      expect(spec.canvas.footY - 1 - box[3], `${k}: the lowest paint under the foot's line`).toBeGreaterThanOrEqual(0);
      expect(spec.canvas.footY - 1 - box[3], `${k}: the lowest paint over the foot's line`).toBeLessThanOrEqual(BOX_SLACK_PX);
      expect(Math.abs(bx + index.keys[k]!.stance - spec.canvas.footX), `${k}: the stance's middle`).toBeLessThanOrEqual(1);
    }
  });

  it('by heads.json\'s boxes the helm of a key painted anew is as large as the helms of its clip\'s other tells, within the eye\'s reading: its longer side lies between their shortest and their longest longer side', () => {
    const heads = json<Heads>('heads.json');
    expect(anew().length).toBeGreaterThan(0);
    // a head thrown back stands narrow and tall in its box, a head held level broad: the box's longer side is the measure that does not turn with the head
    const long = (k: string): number => Math.max(heads.boxes[k]![2] - heads.boxes[k]![0], heads.boxes[k]![3] - heads.boxes[k]![1]);
    for (const k of anew()) {
      // the clip is the key's name up to its verb's word (`p2-v6-`); its other tells are the tells not painted anew
      const clip = k.split('-').slice(0, 2).join('-');
      const others = Object.keys(heads.boxes).filter((o) => o.startsWith(`${clip}-tell-`) && !anew().includes(o));
      expect(others.length, k).toBeGreaterThan(0);
      expect(long(k), `${k}: ${long(k)} px against ${others.map(long).join(', ')}`).toBeGreaterThanOrEqual(Math.min(...others.map(long)) - EYE_PX);
      expect(long(k), `${k}: ${long(k)} px against ${others.map(long).join(', ')}`).toBeLessThanOrEqual(Math.max(...others.map(long)) + EYE_PX);
    }
  });
});
