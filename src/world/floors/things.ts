// The painter of the things that lie on the field of land 1 (work/SAMPLE-MAP.md 3.2, P10): the breakable
// props, the gems and the gold. One thing is one painted picture (LR282: painted once, alone; code places
// it) over the plan's contact shadow, which is laid by code under its ground pivot, since the plan's light is
// one for the whole field (game-plan/BALANCE-feel.md l.216; kit/03-METHOD.md l.131, "a coded shadow and a
// small coded motion"). A gem hovers over its shadow by the moment of the rules; nothing else moves.
// It reads the item and the moment and changes nothing; it keeps nothing between two pictures.
import type { WorldItem, WorldKind, WorldPainter, WorldSink } from '../../contracts/world';
import { ticksOf } from '../../sim/contract/index';
import { lay, paint, register, unregister } from '../index';
import { HOVER, SHADOW_STEPS, SHADOW_WIDE } from './look';
import made from './things.json';

/** One row of things.json (assets-src/props-la1/make.py): what a kind, a look and a form are painted with. */
export interface Thing {
  readonly kind: string; readonly look: string; readonly form: string;
  /** The frame's name in the pack. */
  readonly frame: string;
  /** How wide its painted body is, in L. */
  readonly wL: number;
  /** Whether it hovers over its shadow (a gem). */
  readonly hovers: boolean;
}

export const THINGS: readonly Thing[] = made.things;
export const THINGS_PACK: string = made.pack;

const PER_CENT = 100;
const TURN = 2 * Math.PI;
/** The plan's contact shadow (things.json names the plan's line it was read from): colour, shape, most opacity, soft edge. */
const SHADOW_RGB = parseInt(made.shadow.rgb.slice(1), 16);
const SHADOW_FLAT = made.shadow.hL / made.shadow.wL;
const SHADOW_FEATHER = made.shadow.featherL / made.shadow.hL;
/** Each of the steps lays this much, so that all of them together reach the plan's most opacity in the middle. */
const STEP_ALPHA = 1 - Math.pow(1 - made.shadow.alphaPct / PER_CENT, 1 / SHADOW_STEPS);

/**
 * The contact shadow of a thing `wL` wide, with its middle on the ground pivot: the plan's ellipse, scaled to
 * the thing, in the plan's colour. Its soft edge is laid as steps (the sink has no soft shape): the plan's
 * feather is the same share of the short axis as on a body's shadow, cut into SHADOW_STEPS rings.
 */
export function shadowOf(sink: WorldSink, x: number, y: number, wL: number, wide: number): void {
  const rx = 0.5 * wL * wide;
  const ry = rx * SHADOW_FLAT;
  const feather = 2 * ry * SHADOW_FEATHER;
  for (let i = 0; i < SHADOW_STEPS; i++) {
    const in_ = SHADOW_STEPS > 1 ? feather * i / (SHADOW_STEPS - 1) : 0;
    sink.add('disc', x, y, rx - in_, ry - in_, 0, SHADOW_RGB, STEP_ALPHA);
  }
}

/** How far over the ground a hovering thing stands at a moment, in L: between HOVER.lowL and HOVER.highL, each thing on its own beat. */
export function hoverOf(id: number, now: number): number {
  const beat = now / ticksOf(HOVER.periodS) + id * HOVER.apart;
  return HOVER.lowL + (HOVER.highL - HOVER.lowL) * 0.5 * (1 + Math.sin(TURN * beat));
}

function painterOf(thing: Thing): WorldPainter {
  const wide = SHADOW_WIDE[thing.kind] ?? 1;
  return (item: WorldItem, sink: WorldSink): void => {
    shadowOf(sink, item.x, item.y, thing.wL, wide);
    const up = thing.hovers ? hoverOf(item.id, sink.now ?? 0) : 0;
    lay(sink, thing.frame, item.x, item.y - up);
  };
}

/** Name the painters of the things for as long as their pack stands (`paint` of src/world/index.ts). */
export function paintThings(): void {
  for (const t of THINGS) paint(THINGS_PACK, t.kind as WorldKind, t.look, t.form, painterOf(t));
}

/** Name them outright, with no pack (a test). */
export function registerThings(): void {
  for (const t of THINGS) register(t.kind as WorldKind, t.look, t.form, painterOf(t));
}

/** Take them back (a test). */
export function unregisterThings(): void {
  for (const t of THINGS) unregister(t.kind as WorldKind, t.look, t.form);
}
