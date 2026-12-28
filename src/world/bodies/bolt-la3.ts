import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

const toad = 'enemy_la3_venom_toad';

/** The Acid Glob has already left. Only the shooter recovers here. */
export function boltBendLA3(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.look !== toad || item.card !== 'Acid Glob and Puddle, LA3 Venom Toad' ||
      item.state !== 'recover' || (item.form !== 'regular' && item.form !== 'event' && item.form !== 'helper') ||
      item.deadAt !== undefined || item.flags & (FLAG.stunned | FLAG.leaving | FLAG.reduceMotion) ||
      item.stateSince === undefined || item.until === undefined || sink.now === undefined ||
      sink.now < item.stateSince || sink.now >= item.until) return;
  if (!key.endsWith('/' + toad) && !key.endsWith('/' + toad + '_strike')) return;

  // Both 192 x 163 cuts share the bottom of the sac and the planted toes.
  // R1 starts at rangedBend's release endpoint, then pulls the jaw down
  // over the pale skin. Do not restart the swallow when the cut changes.
  const beat = 3 * (sink.now - item.stateSince) / (item.until - item.stateSince);
  const fold = Math.min(1, beat);
  const hop = Math.max(0, Math.min(1, beat - 1));
  const land = Math.max(0, beat - 2);
  const arc = 4 * hop * (1 - hop);
  const press = 4 * land * (1 - land);
  // R2 carries the forelegs up with the throat; R3 puts their weight
  // back over the toes without moving the actor's world position.
  const u = w * (.05 - .125*fold - .045*arc + .075*land);
  const v = h * (.06 + .09*fold - .13*hop - .215*arc + .055*press - .02*land);
  const c = Math.cos(rot), s = Math.sin(rot);
  return {
    from: h * (-.24 + .21*arc), to: h * (-.81 + .105*fold + .34*arc),
    dx: u*c - v*s, dy: u*s + v*c,
  };
}
