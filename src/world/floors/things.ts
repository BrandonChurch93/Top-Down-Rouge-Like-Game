// The painter of the things that lie on the field of land 1 (work/SAMPLE-MAP.md 3.2, P10): the breakable
// props, the gems and the gold. One thing is one painted picture (LR282: painted once, alone; code places
// it) over the plan's contact shadow, which is laid by code under its ground pivot, since the plan's light is
// one for the whole field (game-plan/BALANCE-feel.md l.216; kit/03-METHOD.md l.131, "a coded shadow and a
// small coded motion"). A gem hovers over its shadow by the moment of the rules; nothing else moves.
// It reads the item and the moment and changes nothing; it keeps nothing between two pictures.
import type { WorldItem, WorldKind, WorldPainter, WorldSink } from '../../contracts/world';
import { ticksOf } from '../../sim/contract/index';
import { FLAG, frame, lay, paint, register, unregister } from '../index';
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
  /** A chest: the frame it is seen in once the rider touched it (the scene's flag `set`), its lid open. */
  readonly open?: string;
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
/** The plan's most opacity, 0 to 1. */
const SHADOW_ALPHA = made.shadow.alphaPct / PER_CENT;
/** Each of the steps lays this much, so that all of them together reach the plan's most opacity in the middle. */
const STEP_ALPHA = 1 - Math.pow(1 - SHADOW_ALPHA, 1 / SHADOW_STEPS);

/**
 * The soft contact shadow of the pack every land shares (assets-src/body-common/, the bodies' part: a white
 * ellipse made by code whose alpha falls to nothing at its rim over the plan's feather; the code tints it).
 */
export const SHADOW_FRAME = 'body-common/shadow';

/**
 * The contact shadow of a thing `wL` wide, with its middle on the ground pivot: the plan's ellipse, scaled to
 * the thing, in the plan's colour. `soft`: it is laid as the one soft-edged frame the bodies stand on (floor
 * pass 4: one picture, an even fall to the rim), which is so wherever the shared pack stands. Where it does
 * not (no pack on disk, a test), its soft edge is laid as steps: the plan's feather is the same share of the
 * short axis as on a body's shadow, cut into SHADOW_STEPS rings. `rot`: the way its long axis runs (a wall's
 * spine); `alpha`: the share of it that is left (a solid that leaves).
 */
export function shadowOf(sink: WorldSink, x: number, y: number, wL: number, wide: number, rot = 0, alpha = 1, soft: boolean = frame(SHADOW_FRAME) !== null): void {
  const rx = 0.5 * wL * wide;
  const ry = rx * SHADOW_FLAT;
  if (soft) {
    sink.picture(SHADOW_FRAME, x, y, rx + rx, ry + ry, rot, SHADOW_RGB, SHADOW_ALPHA * alpha);
    return;
  }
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
 * What a broken prop is seen as (kit/REQUESTS.md R17): `spent` is the share of the scene's show that is over,
 * the `t` of an item that carries `brokenAt` (src/contracts/world.ts). Its bursting frame for the first
 * BREAK.burstShare, then its wreck, which fades over the last BREAK.fadeShare; at 1 nothing. `null`: nothing
 * is drawn.
 */
export function breakAt(thing: Thing, spent: number): { frame: string; alpha: number } | null {
  const [burst, wreck] = thing.breaks ?? [];
  if (!burst || !wreck || spent >= 1) return null;
  if (spent < BREAK.burstShare) return { frame: burst, alpha: 1 };
  return { frame: wreck, alpha: Math.min(1, (1 - spent) / BREAK.fadeShare) };
}

function painterOf(thing: Thing): WorldPainter {
  const wide = SHADOW_WIDE[thing.kind] ?? 1;
  return (item: WorldItem, sink: WorldSink): void => {
    if (item.brokenAt !== undefined) {
      const seen = breakAt(thing, item.t);
      if (!seen) return;
      shadowOf(sink, item.x, item.y, thing.wL, wide, 0, seen.alpha);
      lay(sink, seen.frame, item.x, item.y, 1, false, 0, WHITE, seen.alpha);
      return;
    }
    shadowOf(sink, item.x, item.y, thing.wL, wide);
    const up = thing.hovers && !(item.flags & FLAG.reduceMotion) ? hoverOf(item.id, sink.now ?? 0) : 0;
    // Two diminishing Horn chips on the far side of the actual gem.
    // No extra clock: the direction stays legible through a Level Up hold.
    if (thing.kind === 'gem' && item.state === 'magnet') {
      const dx = Math.cos(item.angle), dy = Math.sin(item.angle);
      const back = thing.wL / 2 + .12, alpha = (sink.brightnessPct ?? 100) / 100;
      lay(sink, 'fx-rings/chip', item.x + dx * back, item.y - up + dy * back, .36, false, 0, WHITE, alpha);
      lay(sink, 'fx-rings/chip', item.x + dx * (back + .2), item.y - up + dy * (back + .2), .22, false, 0, WHITE, .72 * alpha);
    }
    // a chest the rider touched stands open until the rules open its screen and take it off the field
    const frame = thing.open && (item.flags & FLAG.set) ? thing.open : thing.frame;
    lay(sink, frame, item.x, item.y - up);
  };
}

/** Name the painters of the things for as long as their pack stands (`paint` of src/world/index.ts). */
export function paintThings(): void {
  for (const t of THINGS) paint(THINGS_PACK, t.kind as WorldKind, t.look, t.form, painterOf(t));
}

// Tie the painters to the land, not to common: leaving LA1 removes its look
// registrations even when the shared textures remain loaded.
export function paintLandThings(pack: string): void {
  for (const t of THINGS) {
    const part = t.kind === 'prop' ? 'props-' + pack : 'field-loot';
    const local = (name: string) => part + name.slice(name.indexOf('/'));
    paint(pack, t.kind as WorldKind, t.look, t.form, painterOf({
      ...t, frame: local(t.frame),
      ...(t.breaks && { breaks: t.breaks.map(local) }),
      ...(t.open && { open: local(t.open) }),
    }));
  }
}

/** Name them outright, with no pack (a test). */
export function registerThings(): void {
  for (const t of THINGS) register(t.kind as WorldKind, t.look, t.form, painterOf(t));
}

/** Take them back (a test). */
export function unregisterThings(): void {
  for (const t of THINGS) unregister(t.kind as WorldKind, t.look, t.form);
}
