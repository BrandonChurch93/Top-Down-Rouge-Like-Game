import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

// The field cut supplies the pose. Move only its upper rows, never the
// footprint, recipient links or the mark on the ground.
export function callBend(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { card, state, stateSince, until, look } = item;
  const lowerPipes = state === 'recover' && card === 'Rally, War Banner' && item.form === 'regular' &&
    look === 'enemy_la7_gloom_piper' && (key.endsWith('/' + look) || key.endsWith('/' + look + '_strike'));
  if ((!lowerPipes && state !== 'tell' && state !== 'strike') || !card || item.glamour || item.deadAt !== undefined ||
    item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving | FLAG.untargetable) ||
    !w || !h || stateSince === undefined || until === undefined || sink.now === undefined ||
    sink.now < stateSince || sink.now >= until || (!lowerPipes && !key.endsWith('/' + look + '_' + state))) return;

  const t = (sink.now - stateSince) / (until - stateSince);
  const tell = state === 'tell';
  const raise = Math.sin(Math.min(1, t * 1.35) * Math.PI / 2);
  const snap = (1 - t) ** 2;
  function bend(base: number, top: number, u: number, v: number): PictureBend {
    const c = Math.cos(rot), s = Math.sin(rot);
    return { from: -base*h, to: -top*h, dx: c*u*w - s*v*h, dy: s*u*w + c*v*h };
  }
  if (lowerPipes) {
    // The held release and standing cut share one lowering motion.
    // Settle the pipes into the mantle without repeating the trill.
    const dip = Math.sin(Math.PI * Math.min(1, t / .68)) ** 2;
    const settle = Math.sin(Math.PI * t) ** 2;
    return bend(.15, .43, .055 * dip - .044 * settle, .088 * dip + .019 * settle);
  }
  // Named rallies share cuts with damaging attacks. Leave their existing
  // muzzle, sun-wheel and gauntlet accents close to the painted anchors.
  if (card === 'Pack Snarl, Alpha Dire Wolf' && look === 'enemy_la2_alpha_dire_wolf')
    return bend(.24, .67, tell ? -.026*raise : .042*snap, tell ? -.045*raise : -.064*snap);
  if (card === 'Solar Standard, Sun-Priestess' && look === 'enemy_la4_sun_priestess')
    return bend(.2, .87, 0, tell ? .024*(1 - raise) : .055*snap);
  if (card === 'Harmonic Cadence, Chime Caller' && look === 'enemy_la8_chime_caller')
    return bend(.44, .95, 0, tell ? -.04*raise : .065*snap);
  if (card !== 'Rally, War Banner' && card !== 'Marching Rally, elite War Banner') return;
  switch (look) {
    case 'enemy_la3_swamp_hag': // lantern arcs up, then drops
      return bend(.32, .82, tell ? .065*Math.sin(2*Math.PI*t) : .05*snap, tell ? -.07*raise : .086*snap);
    case 'enemy_la5_runecarver': // pull the mallet back, drive it into the rune
      return bend(.24, .66, tell ? -.072*raise : .093*snap, tell ? -.026*raise : .045*snap);
    case 'enemy_la6_banner_of_ruin': // cloth above the fist whips back
      return bend(.55, .92, tell ? .066*raise : -.13*snap, tell ? -.04*raise : -.055*snap);
    case 'enemy_la7_gloom_piper': // chin up, short double beat of the bells
      return bend(.39, .81, tell ? -.052*raise : .056*snap, tell ? -.072*raise : -.062*(1-t)*Math.cos(3*Math.PI*t));
    case 'enemy_la8_standard_of_dawn': // straighten the crossbar, vertical pulse
      return bend(.38, .89, tell ? -.067*(1-raise) : 0, tell ? -.035*raise : -.105*snap);
  }
}
