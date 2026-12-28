import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { regularMovePoseRatePerS, settingNumber } from '../../data/index';
import { FLAG } from '../sheets/words';

const forge = 'enemy_la6_twin_forge_wardens';
const stone = 'enemy_la6_basalt_behemoth';
const bow = 'enemy_la6_ruin_arbalester';
const marshal = 'enemy_la6_marshal_of_ruin';
const rider = 'enemy_la6_ashen_tithe_rider';
const hz = settingNumber('sim_step_hz');
const walk = regularMovePoseRatePerS('Walk'), run = regularMovePoseRatePerS('Run');
const slow = regularMovePoseRatePerS('Slow');

export function travelBendLA6(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { look, state, form } = item;
  const hammer = look === forge && form === 'part';
  if (item.kind !== 'enemy' || (!hammer && form !== 'boss') || item.card || item.pose ||
      item.deadAt !== undefined || item.pale !== undefined || item.glamour || !((item.speed ?? 0) > 0) ||
      item.flags & (FLAG.stunned | FLAG.reduceMotion | FLAG.down | FLAG.leaving | FLAG.untargetable | FLAG.open)) return;
  if (state !== 'rest' && !(look === stone && state === 'approach') &&
      !(look === rider && state === 'run') && !(look === marshal && state === 'back')) return;
  const suffix = look === forge ? (hammer ? '_hammer' : '_cannon') : '';
  if (key !== (item.picture === 2 ? 'field-la6-dread/' : 'field-la6/') + look + suffix) return;

  // Each twin has its own velocity and age. Neither has an act clock in
  // rest; the Tithe-Rider's run also has no scheduled end.
  if (sink.now === undefined) return;
  const age = sink.now - (item.since ?? 0) - (item.heldTicks ?? 0);
  if (age < 0) return;
  const rate = look === rider || look === bow ? run : look === marshal ? slow : walk;
  // Plant, pass, opposite plant, pass. A footfall loads the shoulders
  // briefly; the recovery lasts until the next boot takes the weight.
  const phase = age * rate * Math.PI / (2 * hz) + item.id * 2.4;
  const swing = Math.sin(phase), pass = Math.cos(phase);
  const load = swing ** 4;
  function bend(side: number, down: number, from: number, to: number): PictureBend {
    const u = side * w, v = down * h, c = Math.cos(rot), s = Math.sin(rot);
    return { dx: c*u - s*v, dy: s*u + c*v, from: -from*h, to: -to*h };
  }
  switch (look) {
    case stone:
      // Stiff knees take the slab's weight; both gauntlets and the broken
      // column travel together above the belt.
      return bend(.057*swing, .068*load - .018, .13, .4);
    case forge:
      // EN26-3: swing the head low across the knees, but drive the other
      // Warden from below the hip so the four barrels keep their bearing.
      return hammer ? bend(.067*swing, .034*pass + .018*load, .055, .24)
        : bend(-.046*swing, -.033*pass*pass, .32, .035);
    case bow:
      // Retreat under the stock. The bolt box and rail stay level.
      return bend(.059*swing, -.043*pass*pass, .4, .045);
    case marshal:
      // March beneath the low sword without bending the standard.
      return bend(-.049*swing, -.025*pass*pass, .19, .02);
    case rider:
      // One long airborne reach per bound; compress the chests into
      // the saddle on landing, leaving the extended paws below it.
      return bend(.071*pass, -.074*swing + .023*pass*pass, .12, .54);
  }
}
