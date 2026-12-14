// The page of tests/ui/stills/over3.mjs (the keeper's rows O2148 and O3808; the lead's sh3bs of Dec 13, 2026,
// 2:31 PM MT, point 5, and his sh3bt of 2:38 PM MT, point 1): the level's scene, the world's painters with
// the game's packs, the composer and the screens' painter themselves on one canvas of a judged window's size,
// seated and told as the page does it (src/app/game.ts: the scene's root under the painter's, the scene's
// second picture of the knight a guest at the row's depth, the boxes told before each drawing).
// WHAT IS DRAWN is the case of over3.case.ts: a stand of the window by the test's own measure, the one the
// tool asks for (over3.mjs, PICK J110: the deepest in which a drawn pixel differs, which need not be the
// deepest by the measure), the bar of that kind bound with all five marks showing. BEFORE: no box is told (the head before the cure draws
// so). AFTER: the row's boxes are told, as `tellRiderOver` tells them.
// IT IS NO RIDE OF THE RULES: the field's state is the measure's (a fight laid by hand on the walled map), the
// bar's state another (the data's first fight of the kind); the two meet on this page alone.
// No number of the game is typed. Not a part of the site.
import { Container } from 'pixi.js';
import { createStage, finish } from '../../../src/core/renderer';
import type { Stage } from '../../../src/core/renderer';
import { PHASE_1_BODIES, placeBody } from '../../../src/scenes/level/dev/demo-state';
import { createLevelScene } from '../../../src/scenes/level/index';
import { compose } from '../../../src/ui/compose';
import { holdBars } from '../../../src/ui/hud-top';
import { wellOf } from '../../../src/ui/kit-register';
import { loadLayout } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { committedKit, ScreenPainter } from '../../../src/ui/paint';
import { OVER_DEPTH, overBoxes, tellRiderOver } from '../../../src/ui/status-row-over';
import { layoutWindow, textScales } from '../../../src/ui/window-rule';
import type { Rect } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';
import { install } from '../../../src/world/index';
import { barBound, barState, bed, BODY, GROUND, PCT, pictureOf, reachOf, SHOWN, foeSpecs, standsOf, stoodAt, windowOf, worstOf } from './over3.case';
import type { Box, Stood } from './over3.case';

const name = new URLSearchParams(location.search).get('window') ?? '';
const win = windowOf(name);
const lay = layoutWindow(win);
const textPct = textScales()[0]! * PCT;
const CH = 4; // the bytes of a pixel
const TWO = 2; // a half
const canvas = document.getElementById('stage') as HTMLCanvasElement;

let stage: Stage;
const root = new Container();
const scene = createLevelScene();
const kit = committedKit(() => lay.family);
const painter = new ScreenPainter(kit);
const door = install('/assets/');
/** The pictures kept, by a name: every pixel of the canvas as it was drawn. */
const kept = new Map<string, Uint8ClampedArray>();

async function boot(): Promise<{ shared: boolean; land: boolean; faults: readonly string[]; door: boolean; node: boolean }> {
  stage = await createStage(canvas, win.width, win.height);
  canvas.style.width = `${win.width}px`;
  canvas.style.height = `${win.height}px`;
  scene.resize(win.width, win.height, win.deviceScale);
  root.addChild(scene.root, painter.root);
  // As src/app/game.ts seats it: the scene's second picture of the knight, a guest at the row's depth.
  if (scene.riderOver !== undefined) painter.guest(OVER_DEPTH, scene.riderOver);
  await kit.ready;
  // What a built page asks of its site before a screen is laid (src/app/game.ts; src/ui/hud-top.ts `holdBars`):
  // the bars of this window's family at its Text size, which the measure reads without a wait; and the table
  // of widths, by which the words are set. Under Node both are to hand from the first; here they come when asked.
  await Promise.all([holdBars(lay.family, textPct), widths()]);
  const shared = await door.ready;
  const land = await door.enter(GROUND);
  return { shared, land, faults: door.faults(), door: scene.setRiderOver !== undefined, node: scene.riderOver !== undefined };
}

/** The worst stand of this window, by the measure (over3.case.ts `worstOf`). */
const worst = (): Stood | null => worstOf(name) ?? null;
/** Every stand of this window where a mark's place lies over his picture, the deepest first (over3.case.ts `standsOf`). */
const stands = (): Stood[] => standsOf(name);
/** A foe of the made case: which body of the first land's row, and where he stands from the knight, in shares of the knight's body (aside, and down the picture). */
interface Foe { spec: number; aside: number; down: number }
/** The bodies of the first land's row the made case may stand before him (over3.case.ts `foeSpecs`). */
const foes = (stood: Stood): number[] => foeSpecs(name, stood);

const inside = (boxes: readonly Box[], x: number, y: number, grain: number): boolean => boxes.some((b) => x >= b.x - grain && x < b.x + b.w + grain && y >= b.y - grain && y < b.y + b.h + grain);

/**
 * One picture, kept under `keep`: the stand drawn, the bar of its kind over it with all five marks. `told`: the
 * row's boxes are told to the scene (after the cure); else none is (before it). `foe`: a body of the first
 * land stands before him (lower in the picture and aside, by the shares given), so that its picture may reach
 * into a mark's box where his does: THE MADE CASE of sh3bt (1). The tool tries bodies and places and tells
 * which one it took (over3.mjs).
 */
async function show(stood: Stood, told: boolean, foe: Foe | null, keep: string): Promise<Record<string, unknown>> {
  const { f, fight } = bed(name, stood.kind, stood.fromLeft, stood.fromTop);
  const rested = stoodAt(f, fight, reachOf(stood.kind), stood.share);
  const state = f.state;
  const body = foe ? placeBody(state, PHASE_1_BODIES[foe.spec]!, state.rider.pos.x + BODY * foe.aside, state.rider.pos.y + BODY * foe.down) : null;
  const bar = barState(name, stood.kind, SHOWN);
  const file = await loadLayout(bar.screen, bar.moment, lay.family, textPct);
  const elements = barBound(file, bar.screen, bar.state);
  const cut = (part: string): boolean => kit.register.parts[part] !== undefined;
  const well = (piece: Parameters<typeof wellOf>[1], rect: Rect): Rect => wellOf(kit.register, piece, rect);
  const composed = compose({ ...file, elements }, lay, { overScene: true, words, nameOf, deviceScale: win.deviceScale, scroll: {}, cut, well });
  const boxes = overBoxes(elements, lay);
  scene.reset();
  scene.tick(state, []);
  // As the page does before each drawing (src/app/game.ts beside `tellCovered`).
  if (told) tellRiderOver(scene, { laid: { elements }, family: lay.family }, lay);
  else scene.setRiderOver?.(null);
  scene.draw(state, 1);
  painter.show(composed, null, null);
  stage.renderer.render(root);
  finish(stage);
  const plain = document.createElement('canvas');
  plain.width = canvas.width;
  plain.height = canvas.height;
  const ctx = plain.getContext('2d')!;
  ctx.drawImage(canvas, 0, 0);
  kept.set(keep, ctx.getImageData(0, 0, plain.width, plain.height).data);
  // THE CUT of the still: the boxes told and his picture (as wide to either side of his middle as it is high), with half its height of room about them, inside the canvas.
  const pic = pictureOf(state, lay);
  const high = pic.foot - pic.top;
  const room = high / TWO;
  const xs = [...boxes.flatMap((b) => [b.x, b.x + b.w]), pic.at - high, pic.at + high];
  const ys = [...boxes.flatMap((b) => [b.y, b.y + b.h]), pic.top, pic.foot];
  const x0 = Math.max(0, Math.floor(Math.min(...xs) - room));
  const y0 = Math.max(0, Math.floor(Math.min(...ys) - room));
  const x1 = Math.min(canvas.width, Math.ceil(Math.max(...xs) + room));
  const y1 = Math.min(canvas.height, Math.ceil(Math.max(...ys) + room));
  const about = document.createElement('canvas');
  about.width = x1 - x0;
  about.height = y1 - y0;
  about.getContext('2d')!.drawImage(plain, x0, y0, about.width, about.height, 0, 0, about.width, about.height);
  return {
    keep, told, foe: body === null || foe === null ? null : { body: body.body, form: body.form, spec: foe.spec, aside: foe.aside, down: foe.down, x: body.pos.x, y: body.pos.y }, rested, kind: stood.kind, screen: bar.screen, moment: bar.moment, family: lay.family,
    canvas: [canvas.width, canvas.height], knight: pic, bodyPx: BODY * pic.perL, boxes, cut: [x0, y0, x1, y1], url: about.toDataURL('image/png'),
  };
}

/** Two kept pictures against each other: the pixels that differ, the most a channel differs by, the box they lie in, and how many of them lie outside these boxes grown by a grain. */
function differ(a: string, b: string, boxes: readonly Box[], grain: number): { count: number; most: number; box: number[] | null; outside: number } {
  const p = kept.get(a)!;
  const q = kept.get(b)!;
  const w = canvas.width;
  let count = 0, most = 0, outside = 0, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < p.length; i += CH) {
    const d = Math.max(Math.abs(p[i]! - q[i]!), Math.abs(p[i + 1]! - q[i + 1]!), Math.abs(p[i + 2]! - q[i + 2]!));
    if (d === 0) continue;
    count += 1;
    if (d > most) most = d;
    const x = (i / CH) % w;
    const y = Math.floor(i / CH / w);
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
    if (!inside(boxes, x, y, grain)) outside += 1;
  }
  return { count, most, box: count > 0 ? [x0, y0, x1 + 1, y1 + 1] : null, outside };
}

(window as unknown as { over3: unknown }).over3 = { ready: boot(), window: name, size: [win.width, win.height], deviceScale: win.deviceScale, worst, stands, foes, show, differ };
