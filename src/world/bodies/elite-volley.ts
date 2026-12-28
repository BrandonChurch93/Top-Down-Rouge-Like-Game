import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

// Lower pin, working row, travel as shares of the painted height. A tall
// choir robe hinges much higher than a throat; the low scarab lifts from
// its carapace while the LA7 caps flex above their separate root basket.
type Profile = readonly [number, number, number];
const fan: Record<string, Profile> = {
  enemy_la2_thorn_archer: [.29, .68, .16],
  enemy_la3_venom_toad: [.22, .61, .19],
  enemy_la4_sun_cult_archer: [.26, .64, .15],
  enemy_la5_rime_javelineer: [.22, .76, .22],
  enemy_la6_cinder_acolyte: [.32, .72, .18],
  enemy_la7_will_o_wisp: [.28, .65, .13],
  enemy_la8_choir_cantor: [.43, .79, .11],
};
const fuse: Record<string, Profile> = {
  enemy_la2_spore_puff: [.18, .60, .21],
  enemy_la3_bloat_corpse: [.23, .71, .18],
  enemy_la4_cinder_scarab: [.15, .55, .16],
  enemy_la5_shatter_wisp: [.2, .68, .14],
  enemy_la6_magma_imp: [.22, .63, .17],
  enemy_la7_cap_blight_toadstool: [.31, .74, .18],
  enemy_la8_votive_censer: [.22, .65, .15],
};

function ramp(t: number, a: number, b: number): number {
  const p = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return p * p * (3 - 2 * p);
}

export function eliteVolleyBend(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.form !== 'elite' || item.kind !== 'enemy' || item.deadAt !== undefined ||
      item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving | FLAG.untargetable) ||
      !w || h <= 0 || sink.now === undefined || item.stateSince === undefined || item.until === undefined ||
      sink.now < item.stateSince || sink.now >= item.until) return;
  const deep = item.card === 'Deep Fuse, elite Sapper';
  // Skirmisher.card reports the Toad's pool card even for the elite fan.
  const toad = item.look === 'enemy_la3_venom_toad' && item.card === 'Acid Glob and Puddle, LA3 Venom Toad';
  if (!deep && !toad && item.card !== 'Fan Shot, elite Skirmisher') return;
  const profile = (deep ? fuse : fan)[item.look];
  if (!profile || !key.includes('/' + item.look)) return;
  const [pin, row, travel] = profile;
  const t = (sink.now - item.stateSince) / (item.until - item.stateSince);
  const from = -pin * h, to = -row * h;
  if (deep) {
    // Both zones go live together. The body is gone on that very tick;
    // don't bend the departure, a Dead Fuse or a retained blast cut.
    if (item.state !== 'tell') return;
    const fold = ramp(t, 0, .3);
    const swell = ramp(t, .3, .78);
    const strain = ramp(t, .82, 1);
    return { from, to,
      dx: Math.sign(w) * h * travel * (.46 * fold - .31 * swell + .17 * strain) - Math.sin(rot) * row * h,
      dy: h * travel * (.44 * fold - .96 * swell - .48 * strain) };
  }

  // Fire on S1, not at peak recoil. Use the locked middle ray, not the
  // rider's later position or a fresh aim for each shot in the fan.
  let thrust: number, drop: number;
  if (item.state === 'tell') {
    const brace = ramp(t, 0, .21);
    const draw = ramp(t, .21, .66);
    thrust = .15 * brace - .78 * draw + .11 * ramp(t, .8, .95);
    drop = .27 * brace - (toad ? .96 : .74) * draw;
  } else if (item.state === 'strike') {
    const kick = ramp(t, 0, .43), steady = ramp(t, .43, 1);
    thrust = 1 - 1.48 * kick + .48 * steady;
    drop = .13 - .48 * kick + .53 * steady;
  } else if (item.state === 'recover') {
    thrust = -.18 * Math.sin(Math.PI * t);
    drop = .18 + .19 * ramp(t, 0, .31) - .37 * ramp(t, .31, 1);
  } else return;
  return { from, to,
    dx: h * (Math.cos(item.angle) * travel * thrust - Math.sin(rot) * row),
    dy: h * travel * (Math.sin(item.angle) * thrust + drop) };
}
