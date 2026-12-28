import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';
import { stepHz } from './plan';

const liftTicks = ticksOf(.16); // releaseBendLA3 owns the initial lift from rest.

export function travelBendLA3(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const speed = item.speed ?? 0;
  if (item.form !== 'boss' || sink.now === undefined || item.card ||
    item.deadAt !== undefined || item.pale !== undefined || item.glamour || item.heldSince !== undefined ||
    item.pose === 'out' || item.pose === 'under' ||
    item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.open | FLAG.leaving | FLAG.untargetable)) return;
  if (key !== 'field-la3/' + item.look && key !== 'field-la3-dread/' + item.look) return;
  const queen = item.look === 'enemy_la3_bloodfen_mosquito_queen';
  if (queen) {
    // Feeding Reach is a committed 'beat' even though it carries no card.
    if (item.pose !== 'air' || (item.state !== 'flight' && item.state !== 'rest' && item.state !== 'toMiddle')) return;
    if (item.state === 'rest' && item.poseSince !== undefined && sink.now - item.poseSince < liftTicks) return;
  } else if (!(speed > 0) || item.state !== (item.look === 'enemy_la3_toadback_smuggler' ? 'run' : 'rest')) return;

  // Use the field's actual lift beat, including its pause during a hold.
  const seconds = (sink.now - (item.since ?? 0) - (item.heldTicks ?? 0)) / stepHz();
  const beat = seconds * Math.PI * 2 * Math.min(4, 1.6 + speed * .34) + item.id * 2.4;
  const rise = Math.sin(beat), swing = Math.cos(beat);
  const bend = (from: number, to: number, forward: number, down: number): PictureBend => {
    const x = forward * h * Math.sign(w), y = down * h;
    const c = Math.cos(rot), s = Math.sin(rot);
    return { from: -from * h, to: -to * h, dx: x * c - y * s, dy: x * s + y * c };
  };
  switch (item.look) {
    case 'enemy_la3_bloodfen_mosquito_queen': {
      // The ash wings join the thorax just above the eye, 70% up the
      // standing cut. A short downstroke and longer return leave the
      // needle, heavy abdomen and hanging clot below the hinge.
      const travelling = speed > 0;
      const cycles = seconds * (travelling ? 5 : 3) + item.id * .37;
      const phase = cycles - Math.floor(cycles);
      const stroke = phase < .32 ? phase / .32 : (1 - phase) / .68;
      const flap = 2 * stroke * stroke * (3 - 2 * stroke) - 1;
      return bend(.70, .94, (travelling ? -.052 : -.025) * flap, (travelling ? .104 : .055) * flap);
    }
    case 'enemy_la3_drowned_colossus':
      // Settle the stone thighs first; the loaded bell drags behind the lift.
      return bend(.12, .55, -.072 * rise - .025 * swing, .065 * Math.max(0, -swing));
    case 'enemy_la3_fen_hydra_spawn':
      // Reverse the hinge: roll the black coil below the frills, not the necks.
      return bend(.39, .08, .125 * swing, .038 * rise);
    case 'enemy_la3_marsh_gas_ferryman':
      // Plant the pole heel while the rack swings across the leading shoulder.
      return bend(.15, .69, .071 * swing - .034 * rise, .044 * Math.max(0, -rise));
    case 'enemy_la3_drowned_bell_captain':
      // Drag the rear boot under the hook, keeping the raised lantern steady.
      return bend(.35, .055, .09 * swing, -.045 * Math.max(0, rise));
    case 'enemy_la3_toadback_smuggler':
      // The toad's jaw stays below the saddle. The rider rocks back at launch
      // and folds over the box as the forelegs take the landing.
      return bend(.43, .79, -.094 * swing, .077 * Math.max(0, -swing) - .03 * rise);
  }
}
