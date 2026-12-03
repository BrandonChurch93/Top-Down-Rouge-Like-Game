// The painter of the things that lie on the field of land 1 (work/SAMPLE-MAP.md 3.2, P10): the breakable
// props, the gems and the gold. One thing is one painted picture (LR282: painted once, alone; code places
// it) over the plan's contact shadow, which is laid by code under its ground pivot, since the plan's light is
// one for the whole field (game-plan/BALANCE-feel.md l.216; kit/03-METHOD.md l.131, "a coded shadow and a
// small coded motion"). A gem hovers over its shadow by the moment of the rules; nothing else moves.
// It reads the item and the moment and changes nothing; it keeps nothing between two pictures.
import type { WorldItem, WorldKind, WorldPainter, WorldSink } from '../../contracts/world';
import { ticksOf } from '../../sim/contract/index';
import { lay, paint, register, unregister } from '../index';
import { BREAK, HOVER, SHADOW_STEPS, SHADOW_WIDE } from './look';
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
  /** A breakable prop: the two frames it is seen in as it breaks, bursting and then its wreck. */
  readonly breaks?: readonly string[];
}

export const THINGS: readonly Thing[] = made.things;
export const THINGS_PACK: string = made.pack;

const PER_CENT = 100;
const WHITE = 0xffffff;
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
 * feather is the same share of the short axis as on a body's shadow, cut into SHADOW_STEPS rings. `rot`: the
 * way its long axis runs (a wall's spine); `alpha`: the share of it that is left (a solid that leaves).
 */
export function shadowOf(sink: WorldSink, x: number, y: number, wL: number, wide: number, rot = 0, alpha = 1): void {
  const rx = 0.5 * wL * wide;
  const ry = rx * SHADOW_FLAT;
  const feather = 2 * ry * SHADOW_FEATHER;
  for (let i = 0; i < SHADOW_STEPS; i++) {
    const in_ = SHADOW_STEPS > 1 ? feather * i / (SHADOW_STEPS - 1) : 0;
    sink.add('disc', x, y, rx - in_, ry - in_, rot, SHADOW_RGB, STEP_ALPHA * alpha);
  }
}

/** How far over the ground a hovering thing stands at a moment, in L: between HOVER.lowL and HOVER.highL, each thing on its own beat. */
export function hoverOf(id: number, now: number): number {
  const beat = now / ticksOf(HOVER.periodS) + id * HOVER.apart;
  return HOVER.lowL + (HOVER.highL - HOVER.lowL) * 0.5 * (1 + Math.sin(TURN * beat));
}

/**
 * kit/REQUESTS.md R17: the tick a prop broke, where the scene's item carries it ("a prop that broke stays in
 * the scene's list for a short named time with brokenAt, as a dead body's deadAt"). Absent: it is whole.
 */
function brokenAtOf(item: WorldItem): number | undefined {
  return (item as WorldItem & { readonly brokenAt?: number }).brokenAt;
}

/**
 * What a broken prop is seen as at a moment: its bursting frame for BREAK.burstS, then its wreck, which
 * fades in the last BREAK.fadeShare of BREAK.wreckS; after that nothing. `null`: nothing is drawn.
 */
export function breakAt(thing: Thing, brokenAt: number, now: number): { frame: string; alpha: number } | null {
  const [burst, wreck] = thing.breaks ?? [];
  if (!burst || !wreck) return null;
  const gone = now - brokenAt;
  const burstTicks = ticksOf(BREAK.burstS);
  if (gone < burstTicks) return { frame: burst, alpha: 1 };
  const spent = (gone - burstTicks) / ticksOf(BREAK.wreckS);
  if (spent >= 1) return null;
  return { frame: wreck, alpha: Math.min(1, (1 - spent) / BREAK.fadeShare) };
}

function painterOf(thing: Thing): WorldPainter {
  const wide = SHADOW_WIDE[thing.kind] ?? 1;
  return (item: WorldItem, sink: WorldSink): void => {
    const brokenAt = brokenAtOf(item);
    if (brokenAt !== undefined) {
      const seen = breakAt(thing, brokenAt, sink.now ?? 0);
      if (!seen) return;
      shadowOf(sink, item.x, item.y, thing.wL, wide, 0, seen.alpha);
      lay(sink, seen.frame, item.x, item.y, 1, false, 0, WHITE, seen.alpha);
      return;
    }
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
