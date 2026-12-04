// The things on the ground of land 1 (work/SAMPLE-MAP.md 3.2, P10; LR282): the breakable props, the gems, the
// gold, the chests and the pickups, each painted once, a cut-out with no shadow of its own (the plan's contact shadow is laid by
// code), sized by the data's names and by picks that make.py says, and traced to the tool's own file.
// What `assets-src/props-la1/make.py` writes is held here to the data, to the scene's looks and to the
// originals as they are now. No Python is needed: the pictures are read by the pack's own reader.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { alphaBox } from '../../../pipeline/art/lib/image.mjs';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import settings from '../../../src/data/settings.json';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { CHEST_SOURCES, COIN_LOOKS, PICKUP_LOOKS, PROP_LOOKS, blankItem, gemLook, gemTiers } from '../../../src/scenes/level/kinds';
import { ticksOf } from '../../../src/sim/contract/index';
import { FLAG, lookFor } from '../../../src/world/index';
import { BREAK, HOVER, SHADOW_STEPS, SHADOW_WIDE } from '../../../src/world/floors/look';
import { SHADOW_FRAME, THINGS, THINGS_PACK, breakAt, hoverOf, registerThings, shadowOf, unregisterThings } from '../../../src/world/floors/things';
import things from '../../../src/world/floors/things.json';
import { hold, drop } from '../../../src/world/sheets/pack';
import { PACK } from '../../../src/world/floors/layout';
import layouts from './layouts.json';
import { READ_MS, SUMS_MS } from './limits';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const SRC = join(ROOT, 'assets-src', 'props-la1');
const sha = (file: string): string => createHash('sha256').update(readFileSync(file)).digest('hex');

interface Frame { name: string; file: string; anchor: [number, number]; from: string }
interface Fact { original: string; original_sha256: string; body_px_in_the_original?: number; scaled_by: number; px: [number, number]; longest_side_L?: number; danger_window_pct_after?: number; edge_px_of_this_file?: number }
interface Part {
  part: string; pack: string; size: { px: number; setting: string; times: number; L?: number };
  frames: Frame[]; looks: { kind: string; look: string; form: string; sets: Record<string, string[]> }[];
  facts: Record<string, Fact>; danger_window: { from: string; most_pct: number };
}
const part = JSON.parse(readFileSync(join(SRC, 'part.json'), 'utf8')) as Part;
// The body is the solid paint (make.py, SOLID).
const SOLID = 250;
const setting = (name: string): { unit?: string; value?: unknown } => (settings as Record<string, { unit?: string; value?: unknown }>)[name]!;
const framesOf = (kind: string): Frame[] => part.looks.filter((l) => l.kind === kind).map((l) => part.frames.find((f) => f.name === l.sets.still![0])!);

describe('the things on the ground of land 1 (assets-src/props-la1)', () => {
  it('go to the land\'s pack and are sized by the name of the rules\' round, no size typed', { timeout: READ_MS }, () => {
    expect(part.pack).toBe(PACK);
    expect(THINGS_PACK).toBe(PACK);
    expect(part.size.L).toBeUndefined();
    // src/sim/field/index.ts places a breakable prop with the radius `prop_small_radius_L`
    expect(readFileSync(join(ROOT, 'src', 'sim', 'field', 'index.ts'), 'utf8')).toContain(`ctx.data.number('${part.size.setting}')`);
    expect(setting(part.size.setting).unit).toBe('L');
    // the body is as wide as the round: its width stands for two of the radius
    expect(part.size.times).toBe(2);
  });

  it('give every look of the scene\'s props, gems, gold, pickups and chests one frame, and no other look', { timeout: READ_MS }, () => {
    const want = [
      ...PROP_LOOKS.map((l) => `prop ${l} *`),
      ...Array.from({ length: gemTiers() }, (_, t) => `gem ${gemLook(t)} *`),
      ...COIN_LOOKS.map((l) => `coin ${l} *`),
      ...PICKUP_LOOKS.map((l) => `pickup ${l} *`),
      // a chest is told by its source, the item's form; its look is empty (src/scenes/level/table.ts, case 'chest')
      ...CHEST_SOURCES.map((f) => `chest  ${f}`),
    ].sort();
    expect(part.looks.map((l) => `${l.kind} ${l.look} ${l.form}`).sort()).toEqual(want);
    expect(THINGS.map((t) => `${t.kind} ${t.look} ${t.form}`).sort()).toEqual(want);
    for (const l of part.looks) {
      const frames = l.sets.still ?? [];
      expect(frames).toHaveLength(1);
      expect(part.frames.some((f) => f.name === frames[0])).toBe(true);
      // a breakable prop holds one more set, the two frames of its break; a chest one more, its open frame; nothing else holds another set
      expect(Object.keys(l.sets).sort()).toEqual(l.kind === 'prop' ? ['break', 'still'] : l.kind === 'chest' ? ['open', 'still'] : ['still']);
      // the painter's row names the same frame
      expect(THINGS.find((t) => t.kind === l.kind && t.look === l.look && t.form === l.form)!.frame).toBe(`${part.part}/${frames[0]}`);
    }
  });

  it('trace every frame to the tool\'s own file, untouched since it was made from', { timeout: READ_MS }, () => {
    for (const f of part.frames) {
      expect(f.from.startsWith('original/'), f.name).toBe(true);
      expect(existsSync(join(SRC, f.from)), f.from).toBe(true);
      expect(part.facts[f.name]!.original).toBe(f.from);
      expect(sha(join(SRC, f.from)), f.from).toBe(part.facts[f.name]!.original_sha256);
      // never scaled up
      expect(part.facts[f.name]!.scaled_by).toBeLessThanOrEqual(1);
    }
  });

  it('hold each prop as a body as wide as the stated size, with no painted shadow, and the foot inside the body', { timeout: READ_MS }, () => {
    for (const f of framesOf('prop')) {
      const img = decodePng(readFileSync(join(SRC, f.file)));
      expect([img.width, img.height]).toEqual(part.facts[f.name]!.px);
      const body = alphaBox(img, SOLID - 1)!;
      const all = alphaBox(img, 0)!;
      // the body's width is the size's pixels, to the pixel the scaling rounds
      expect(Math.abs(body[2] - body[0] - part.size.px), f.name).toBeLessThanOrEqual(2);
      // no shadow: no paint reaches more than the body's own soft edge past the body
      for (let i = 0; i < 4; i++) expect(Math.abs(all[i]! - body[i]!), f.name).toBeLessThanOrEqual(4);
      let seeThrough = 0;
      for (let i = 3; i < img.data.length; i += 4) if (img.data[i]! > 40 && img.data[i]! < 200) seeThrough++;
      expect(seeThrough / (img.width * img.height), f.name).toBeLessThan(0.02);
      // the foot's middle lies inside the body, in its lower half, and in the middle across
      const [ax, ay] = f.anchor;
      expect(Math.abs(ax - (body[0] + body[2]) / 2), f.name).toBeLessThanOrEqual(1);
      expect(ay, f.name).toBeGreaterThan((body[1] + body[3]) / 2);
      expect(ay, f.name).toBeLessThan(body[3]);
    }
  });

  it('hold each gem, each kind of gold and each chest larger than the one before, a gem in the plan\'s dark edge', { timeout: READ_MS }, () => {
    const pxPerL = part.size.px / (part.size.times * (setting(part.size.setting).value as number));
    const edge = (setting('gem_edge_rgb').value as string).toLowerCase();
    const rgb = [1, 3, 5].map((i) => parseInt(edge.slice(i, i + 2), 16));
    for (const kind of ['gem', 'coin', 'chest']) {
      const sides = framesOf(kind).map((f) => part.facts[f.name]!.longest_side_L!);
      expect(sides, kind).toEqual([...sides].sort((a, b) => a - b));
      expect(new Set(sides).size, kind).toBe(sides.length);
    }
    for (const f of framesOf('gem')) {
      const img = decodePng(readFileSync(join(SRC, f.file)));
      const all = alphaBox(img, 127)!;
      // the edge: the outermost solid pixel of the middle row, left and right, is the plan's colour
      const y = Math.round((all[1]! + all[3]!) / 2);
      for (const x of [all[0]! + 2, all[2]! - 3]) {
        const i = (y * img.width + x) * 4;
        expect([img.data[i], img.data[i + 1], img.data[i + 2]], `${f.name} at ${x},${y}`).toEqual(rgb);
      }
      // and it is as wide as the plan says for the upright phone, in this file's pixels
      expect(part.facts[f.name]!.edge_px_of_this_file! / pxPerL * layouts.layouts['phoneUpright-far-high'].pxPerL).toBeCloseTo(setting('gem_edge_px').value as number, 2);
      // its point stands on the ground pivot
      expect(Math.abs(f.anchor[1] - all[3]!), f.name).toBeLessThanOrEqual(1);
    }
    // no thing of the sheet keeps a pixel share in the danger window over the plan's line (make.py refuses it too)
    const loose = ['gem', 'coin', 'chest', 'pickup'].flatMap(framesOf);
    expect(loose).toHaveLength(gemTiers() + COIN_LOOKS.length + CHEST_SOURCES.length + PICKUP_LOOKS.length);
    for (const f of loose) expect(part.facts[f.name]!.danger_window_pct_after, f.name).toBeLessThanOrEqual(part.danger_window.most_pct);
    // a thing that lies or stands on the ground holds its pivot inside its paint, in its lower half
    for (const f of [...framesOf('coin'), ...framesOf('chest'), ...framesOf('pickup')]) {
      const all = alphaBox(decodePng(readFileSync(join(SRC, f.file))), 127)!;
      expect(f.anchor[1], f.name).toBeGreaterThan((all[1]! + all[3]!) / 2);
      expect(f.anchor[1], f.name).toBeLessThanOrEqual(all[3]!);
    }
  });

  // The manager's BUILD-32, 2 (b) (Dec 3, 2026, 2:35 PM MT): "the plan's edge stands (BALANCE.md l.352 `3 device
  // px wide on the upright phone`, `2 px at computer size`). The painted width is held against those numbers and
  // not by the eye." The line above this test holds the script's own word (`edge_px_of_this_file`); this one
  // reads the frame's pixels and nothing of the script. The edge is every pixel of the plan's colour; the gem's
  // own colour is every solid pixel of another colour. Where the edge goes soft at its outer rim, each soft
  // pixel says where the edge is half gone: its distance from the middle of the nearest pixel of the gem's
  // colour, moved by its own alpha (an edge that falls over one pixel); from that, half a pixel is the colour's
  // own last pixel, from its middle to its outer face. What is left is the edge's width.
  it('paints each gem\'s dark edge as wide as the plan says for the upright phone, read from the pixels', { timeout: READ_MS }, () => {
    const filePxPerL = part.size.px / (part.size.times * (setting(part.size.setting).value as number));
    const edge = (setting('gem_edge_rgb').value as string).toLowerCase();
    const rgb = [1, 3, 5].map((i) => parseInt(edge.slice(i, i + 2), 16));
    const plan = setting('gem_edge_px').value as number;
    // the plan's own cell, as the data holds it: its two numbers
    const cell = /dark outer edge (\d+) device px wide on the upright phone \(1 pt at 3x; (\d+) px at computer size\)/.exec(readFileSync(join(ROOT, 'src', 'data', 'plan-tables', 'BALANCE.json'), 'utf8'))!;
    expect(Number(cell[1])).toBe(plan);
    const atComputer = Number(cell[2]);
    const phone = layouts.layouts['phoneUpright-far-high'].pxPerL, sideways = layouts.layouts['phoneSideways-far-high'].pxPerL;
    const wide = layouts.layouts['wide-far-high'].pxPerL;
    const HALF = 0.5, FULL = 255, SOLID_FROM = 128;
    // PICKS of this test (no plan line gives a tolerance): a tenth of a device pixel on the phone for the edge
    // as a whole; a quarter for any one place on its rim.
    const WHOLE = 0.1, ANY = 0.25;
    for (const f of framesOf('gem')) {
      const img = decodePng(readFileSync(join(SRC, f.file)));
      const at = (x: number, y: number): number => (y * img.width + x) * 4;
      const isEdge = (i: number): boolean => img.data[i + 3]! > 0 && img.data[i] === rgb[0] && img.data[i + 1] === rgb[1] && img.data[i + 2] === rgb[2];
      const colour: [number, number][] = [];
      const soft: [number, number, number][] = [];
      let dark = 0;
      for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) {
        const i = at(x, y), a = img.data[i + 3]!;
        if (isEdge(i)) { dark++; if (a < FULL) soft.push([x, y, a / FULL]); }
        else if (a >= SOLID_FROM) colour.push([x, y]);
        // nothing else is painted: no pixel of another colour that is not solid (no rim of the tool's own outline)
        else expect(a, `${f.name} at ${x},${y}`).toBe(0);
      }
      expect(colour.length, f.name).toBeGreaterThan(0);
      expect(soft.length, f.name).toBeGreaterThan(0);
      expect(dark, f.name).toBeGreaterThan(soft.length);
      const widths = soft.map(([x, y, a]) => {
        let least = Infinity;
        for (const [cx, cy] of colour) { const d = (cx - x) * (cx - x) + (cy - y) * (cy - y); if (d < least) least = d; }
        return Math.sqrt(least) + a - HALF - HALF;
      }).sort((p, q) => p - q);
      const middle = widths[Math.floor(widths.length / 2)]!;
      const onPhone = middle / filePxPerL * phone;
      // the plan's number, on the upright phone and on the same phone held sideways
      expect(Math.abs(onPhone - plan), `${f.name}: ${onPhone} device px on the upright phone`).toBeLessThanOrEqual(WHOLE);
      expect(Math.abs(middle / filePxPerL * sideways - plan), f.name).toBeLessThanOrEqual(WHOLE);
      // and all round the gem: no place of its rim reads another width
      expect(Math.abs(widths[0]! / filePxPerL * phone - plan), f.name).toBeLessThanOrEqual(ANY);
      expect(Math.abs(widths[widths.length - 1]! / filePxPerL * phone - plan), f.name).toBeLessThanOrEqual(ANY);
      // The wide window. One sprite at one width in L cannot read the plan's two numbers: the phone draws
      // 96.44 px a L and the wide window 80, so the phone's 3 px are 2.49 px there, where the plan's cell says 2
      // (they would ask 0.0311 L and 0.0250 L). MEASURED, and told to the lead on Dec 3, 2026 (FLOOR 8): the
      // painter is not told the window (src/contracts/world.ts), so it cannot lay another frame there. What
      // holds: at computer size the edge is the phone's by the two views' scales, never under the plan's
      // number for computer size and never over the phone's.
      const onWide = middle / filePxPerL * wide;
      expect(onWide, f.name).toBeCloseTo(onPhone * wide / phone, 9);
      expect(onWide, f.name).toBeGreaterThanOrEqual(atComputer);
      expect(onWide, f.name).toBeLessThan(plan);
    }
  });
});

describe('the painter of the things (src/world/floors/things.ts)', () => {
  const laid: { what: string; x: number; y: number; sx: number; sy: number; colour: number; alpha: number }[] = [];
  const sink = (now: number): WorldSink => ({
    add: (shape, x, y, sx, sy, _rot, colour, alpha) => { laid.push({ what: shape, x, y, sx, sy, colour, alpha }); },
    picture: (frame, x, y, sx, sy, _rot, tint, alpha) => { laid.push({ what: frame, x, y, sx, sy, colour: tint, alpha }); },
    now,
  }) as WorldSink;
  // the pack's facts of the frames, with no picture at all: each frame as wide as its row says
  const json = { packer: 1, pack: PACK, frames: Object.fromEntries(THINGS.map((t) => [t.frame, { sheet: 0, x: 0, y: 0, w: 8, h: 8, wL: t.wL, hL: t.wL, ax: 0.5, ay: 1, from: [] }])) };
  const formOf = (form: string): string => (form === '*' ? '' : form);
  const thing = (kind: string, look: string, form: string, id: number): WorldItem => Object.freeze({ ...blankItem(), kind, id, look, form: formOf(form), x: 3, y: -2, size: 0.4 }) as unknown as WorldItem;

  it('lays the plan\'s contact shadow first, on the ground pivot, then the one picture; it changes nothing', { timeout: SUMS_MS }, () => {
    hold(json as never);
    registerThings();
    try {
      for (const t of THINGS) {
        laid.length = 0;
        const item = thing(t.kind, t.look, t.form, 7);
        lookFor(t.kind as never, t.look, formOf(t.form))!(item, sink(0));
        expect(laid).toHaveLength(SHADOW_STEPS + 1);
        const shadows = laid.slice(0, SHADOW_STEPS);
        for (const s of shadows) {
          expect(s.what).toBe('disc');
          expect([s.x, s.y]).toEqual([item.x, item.y]);
          expect(s.colour).toBe(parseInt(things.shadow.rgb.slice(1), 16));
          // the plan's shape, flat as its ellipse, no wider than the kind's share of the thing
          expect(s.sx).toBeLessThanOrEqual(t.wL / 2 * SHADOW_WIDE[t.kind]! + 1e-9);
          expect(s.sy).toBeLessThan(s.sx);
        }
        expect(shadows[0]!.sy / shadows[0]!.sx).toBeCloseTo(things.shadow.hL / things.shadow.wL, 9);
        // all the steps together are as dark in the middle as the plan's most
        expect(1 - shadows.reduce((clear, s) => clear * (1 - s.alpha), 1)).toBeCloseTo(things.shadow.alphaPct / 100, 9);
        const picture = laid[SHADOW_STEPS]!;
        expect(picture.what).toBe(t.frame);
        expect(picture.x).toBe(item.x);
        // a gem stands over its pivot, between the two heights; nothing else leaves the ground
        if (t.hovers) {
          expect(item.y - picture.y).toBeGreaterThanOrEqual(HOVER.lowL - 1e-9);
          expect(item.y - picture.y).toBeLessThanOrEqual(HOVER.highL + 1e-9);
        } else expect(picture.y).toBe(item.y);
      }
    } finally {
      unregisterThings();
      drop(json as never);
    }
    expect(lookFor('gem', gemLook(0), '')).toBeNull();
  });

  it('lays the shadow as the one soft frame of the shared pack where that stands, the plan\'s ellipse and opacity; as steps where it does not', { timeout: READ_MS }, () => {
    // the frame's own part says what it is: made by code, of the pack every land shares
    const common = JSON.parse(readFileSync(join(ROOT, 'assets-src', 'body-common', 'part.json'), 'utf8')) as { part: string; frames: { name: string }[] };
    expect(SHADOW_FRAME).toBe(`${common.part}/${common.frames[0]!.name}`);
    const wL = 0.8, wide = SHADOW_WIDE.prop!, left = 0.5, turn = 0.3;
    laid.length = 0;
    shadowOf(sink(0), 3, -2, wL, wide, turn, left, true);
    expect(laid).toHaveLength(1);
    const s = laid[0]!;
    expect(s.what).toBe(SHADOW_FRAME);
    expect([s.x, s.y]).toEqual([3, -2]);
    // the whole frame at the plan's shape: as wide as the kind's share of the thing, flat as the plan's ellipse
    expect(s.sx).toBeCloseTo(wL * wide, 9);
    expect(s.sy / s.sx).toBeCloseTo(things.shadow.hL / things.shadow.wL, 9);
    expect(s.colour).toBe(parseInt(things.shadow.rgb.slice(1), 16));
    expect(s.alpha).toBeCloseTo(things.shadow.alphaPct / 100 * left, 9);
    // no pack stands under Node: the steps
    laid.length = 0;
    shadowOf(sink(0), 3, -2, wL, wide);
    expect(laid).toHaveLength(SHADOW_STEPS);
    expect(laid.every((d) => d.what === 'disc')).toBe(true);
  });

  it('moves a gem by the moment of the rules alone: the same moment, the same place; a period on, the same again', { timeout: SUMS_MS }, () => {
    const period = ticksOf(HOVER.periodS);
    expect(hoverOf(5, 123.25)).toBe(hoverOf(5, 123.25));
    expect(hoverOf(5, 40 + period)).toBeCloseTo(hoverOf(5, 40), 9);
    expect(hoverOf(5, 40)).not.toBeCloseTo(hoverOf(6, 40), 4);
    let low = Infinity, high = -Infinity;
    for (let now = 0; now <= period; now += period / 64) { const h = hoverOf(1, now); low = Math.min(low, h); high = Math.max(high, h); }
    expect(low).toBeCloseTo(HOVER.lowL, 3);
    expect(high).toBeCloseTo(HOVER.highL, 3);
  });

  it('shows a chest the rider touched with its lid open, as wide a box on the same foot, and an untouched one closed', { timeout: SUMS_MS }, () => {
    const all = { packer: 1, pack: PACK, frames: Object.fromEntries(part.frames.map((f) => [`${part.part}/${f.name}`, { sheet: 0, x: 0, y: 0, w: 8, h: 8, wL: 1, hL: 1, ax: 0.5, ay: 1, from: [] }])) };
    hold(all as never);
    registerThings();
    try {
      const chests = THINGS.filter((t) => t.kind === 'chest');
      expect(chests.map((t) => t.form).sort()).toEqual([...CHEST_SOURCES].sort());
      for (const t of chests) {
        expect(t.open, t.form).toBeDefined();
        const shut = part.frames.find((f) => `${part.part}/${f.name}` === t.frame)!;
        const open = part.frames.find((f) => `${part.part}/${f.name}` === t.open)!;
        expect(open, t.form).toBeDefined();
        expect(open.from).not.toBe(shut.from);
        const a = alphaBox(decodePng(readFileSync(join(SRC, shut.file))), 127)!;
        const b = alphaBox(decodePng(readFileSync(join(SRC, open.file))), 127)!;
        // the lid stands up: the open chest is taller; its pivot is as far above its lowest paint as the closed one's
        expect(b[3]! - b[1]!, t.form).toBeGreaterThan(a[3]! - a[1]!);
        expect(Math.abs((b[3]! - open.anchor[1]) - (a[3]! - shut.anchor[1])), t.form).toBeLessThanOrEqual(1);
        // through the scene's register: the flag `set` alone picks the frame
        const item = (flags: number) => Object.freeze({ ...blankItem(), kind: 'chest', id: 9, look: '', form: t.form, x: 2, y: 2, size: 0.5, flags }) as unknown as WorldItem;
        laid.length = 0; lookFor('chest', '', t.form)!(item(0), sink(7));
        expect(laid).toHaveLength(SHADOW_STEPS + 1);
        expect(laid[laid.length - 1]!.what).toBe(t.frame);
        const shadow = JSON.stringify(laid.slice(0, SHADOW_STEPS));
        laid.length = 0; lookFor('chest', '', t.form)!(item(FLAG.set), sink(7));
        expect(laid).toHaveLength(SHADOW_STEPS + 1);
        expect(laid[laid.length - 1]!.what).toBe(t.open);
        expect(JSON.stringify(laid.slice(0, SHADOW_STEPS))).toBe(shadow);
        laid.length = 0; lookFor('chest', '', t.form)!(item(FLAG.flash | FLAG.open), sink(7));
        expect(laid[laid.length - 1]!.what).toBe(t.frame);
      }
    } finally { unregisterThings(); drop(all as never); }
  });

  it('shows a prop that broke bursting where it stood, then as its wreck, then not at all, by the tick of the rules (R17)', { timeout: SUMS_MS }, () => {
    const all = { packer: 1, pack: PACK, frames: Object.fromEntries(part.frames.map((f) => [`${part.part}/${f.name}`, { sheet: 0, x: 0, y: 0, w: 8, h: 8, wL: 1, hL: 1, ax: 0.5, ay: 1, from: [] }])) };
    hold(all as never);
    registerThings();
    try {
      const props = THINGS.filter((t) => t.kind === 'prop');
      expect(props.length).toBeGreaterThan(0);
      for (const t of props) {
        // the two frames of its break are frames of the part, each traced to the tool's file
        expect(t.breaks).toHaveLength(2);
        for (const b of t.breaks!) expect(part.frames.some((f) => `${part.part}/${f.name}` === b), b).toBe(true);
        // `t` of the item is the share of the scene's show that is spent (src/contracts/world.ts): no time is typed
        expect(breakAt(t, 0)).toEqual({ frame: t.breaks![0], alpha: 1 });
        expect(breakAt(t, BREAK.burstShare / 2)).toEqual({ frame: t.breaks![0], alpha: 1 });
        expect(breakAt(t, BREAK.burstShare)).toEqual({ frame: t.breaks![1], alpha: 1 });
        expect(breakAt(t, 1)).toBeNull();
        let before = 1;
        const steps = 60;
        for (let k = 0; k < steps; k++) {
          const seen = breakAt(t, BREAK.burstShare + (1 - BREAK.burstShare) * k / steps)!;
          expect(seen.frame).toBe(t.breaks![1]);
          expect(seen.alpha).toBeLessThanOrEqual(before);
          expect(seen.alpha).toBeGreaterThan(0);
          before = seen.alpha;
        }
        expect(before).toBeLessThan(1);
        // through the scene's register: a whole prop is its one picture; a broken one is the frame of its moment
        const whole = Object.freeze({ ...blankItem(), kind: 'prop', id: 3, look: t.look, form: '', x: 1, y: 1, size: 0.5 }) as unknown as WorldItem;
        const broken = (spent: number) => Object.freeze({ ...whole, brokenAt: 100, t: spent }) as unknown as WorldItem;
        laid.length = 0; lookFor('prop', t.look, '')!(whole, sink(100));
        expect(laid[laid.length - 1]!.what).toBe(t.frame);
        laid.length = 0; lookFor('prop', t.look, '')!(broken(0), sink(100));
        expect(laid).toHaveLength(SHADOW_STEPS + 1);
        expect(laid[laid.length - 1]!.what).toBe(t.breaks![0]);
        // the wall clock and the sink's tick change nothing: the share alone is read
        const first = JSON.stringify(laid);
        laid.length = 0; lookFor('prop', t.look, '')!(broken(0), sink(9_999));
        expect(JSON.stringify(laid)).toBe(first);
        laid.length = 0; lookFor('prop', t.look, '')!(broken(1), sink(130));
        expect(laid).toEqual([]);
      }
    } finally { unregisterThings(); drop(all as never); }
  });
});
