import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

// Normal and Dread share the same feet and canvas per role. Hinge heights
// are measured up from the foot; the four offsets follow the entry keys.
type Arrival = {
  from: number;
  to: number;
  keys: readonly (readonly [number, number])[];
};
const arrivals: ReadonlyMap<string, Arrival> = new Map([
  // Shoulders surface, bell lip rolls outward, visor rises.
  ['enemy_la3_drowned_colossus', { from: .1, to: .63,
    keys: [[-.06, .29], [.09, .14], [.045, .04], [0, -.035]] }],
  // Leave the bottom coil heavy as the tall necks unbend and turn.
  ['enemy_la3_fen_hydra_spawn', { from: .13, to: .76,
    keys: [[-.14, .38], [-.09, .19], [-.055, -.07], [.07, -.015]] }],
  // Pole heel stays down through the tap; the loaded rack rocks back.
  ['enemy_la3_marsh_gas_ferryman', { from: .18, to: .66,
    keys: [[.08, -.025], [.055, .085], [-.07, .03], [-.02, -.03]] }],
  // The field owns the flight height. Twitch above the needle's socket.
  ['enemy_la3_bloodfen_mosquito_queen', { from: .42, to: .84,
    keys: [[-.09, -.11], [.055, -.07], [-.04, .08], [.035, -.055]] }],
  // Lead with the hook; lag over the boot, then set the lantern.
  ['enemy_la3_drowned_bell_captain', { from: .16, to: .56,
    keys: [[.13, .035], [.07, .085], [-.055, -.035], [.025, .035]] }],
  // Glance back over the box after the toad straightens under the saddle.
  ['enemy_la3_toadback_smuggler', { from: .21, to: .68,
    keys: [[.085, .14], [.035, -.055], [-.12, .025], [-.06, -.025]] }],
]);

export function entryBendLA3(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.state !== 'entry' || item.form !== 'boss' || item.deadAt !== undefined ||
    item.pale !== undefined || item.glamour || item.pose === 'out' || item.pose === 'under' ||
    item.flags & (FLAG.stunned | FLAG.leaving | FLAG.open | FLAG.untargetable | FLAG.reduceMotion) ||
    item.stateSince === undefined || item.until === undefined || sink.now === undefined) return;
  const elapsed = sink.now - item.stateSince, span = item.until - item.stateSince;
  if (elapsed < 0 || elapsed >= span) return;
  const pose = arrivals.get(item.look);
  if (!pose || (key !== 'field-la3/' + item.look && key !== 'field-la3-dread/' + item.look)) return;

  // The act clock survives resume. Ease the final key back into the standing
  // cut without consulting first-seen time, movement or the attack clock.
  const beat = pose.keys.length * elapsed / span;
  const i = Math.floor(beat), t = beat - i, mix = t * t * (3 - 2 * t);
  const [x0, y0] = pose.keys[i]!, next = pose.keys[i + 1];
  const dx = h * Math.sign(w) * (x0 + ((next?.[0] ?? 0) - x0) * mix);
  const dy = h * (y0 + ((next?.[1] ?? 0) - y0) * mix);
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -pose.from * h, to: -pose.to * h, dx: dx * c - dy * s, dy: dx * s + dy * c };
}
