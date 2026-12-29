import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

// The field cut supplies the pose. Move only its upper rows, never the
// footprint, recipient links or the mark on the ground.
export function callBend(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { card, state, stateSince, until, look } = item;
  if (state === 'recover' && card === 'Solar Standard, Sun-Priestess' && item.liveAt !== undefined &&
      look === 'enemy_la4_sun_priestess' && (key.endsWith('/' + look) || key.endsWith('/' + look + '_strike')) &&
      item.deadAt === undefined && !(item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving | FLAG.untargetable)) &&
      sink.now !== undefined && until !== undefined && sink.now >= item.liveAt && sink.now < until) {
    // The planted zone takes over from the strike mark. Keep the shaft
    // fixed while the sleeve snaps back, then gather the hem into the glide.
    const p = (sink.now - item.liveAt) / (until - item.liveAt);
    const release = Math.sin(Math.PI * Math.min(1, p * 2));
    const glide = Math.sin(Math.PI * Math.max(0, (p - .15) / .85)) ** 2;
    const points = [];
    for (const v of [0, .23, .5, .72, .9, 1]) {
      for (const u of [0, .35, .47, .58, .76, 1]) {
        const body = u >= .58 && v >= .23;
        const sleeve = u === .58 && v === .5;
        const hem = v >= .72 && v < 1;
        points.push({ u, v, du: body ? (sleeve ? .048 * release : 0) + (hem ? .115 : .078) * glide : 0,
          dv: body && hem ? -.044 * glide : 0 });
      }
    }
    return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 6, points } };
  }
  const lowerPipes = state === 'recover' && card === 'Rally, War Banner' && item.form === 'regular' &&
    look === 'enemy_la7_gloom_piper' && (key.endsWith('/' + look) || key.endsWith('/' + look + '_strike'));
  const dawn = card === 'Rally, War Banner' && item.form === 'regular' &&
    look === 'enemy_la8_standard_of_dawn' && key === 'field-la8/' + look;
  if ((!lowerPipes && state !== 'tell' && state !== 'strike') || !card || item.glamour || item.deadAt !== undefined ||
    item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving | FLAG.untargetable) ||
    !w || !h || stateSince === undefined || until === undefined || sink.now === undefined ||
    sink.now < stateSince || sink.now >= until || (!lowerPipes && !dawn && !key.endsWith('/' + look + '_' + state))) return;

  const t = (sink.now - stateSince) / (until - stateSince);
  const tell = state === 'tell';
  const raise = Math.sin(Math.min(1, t * 1.35) * Math.PI / 2);
  const snap = (1 - t) ** 2;
  if (card === 'Sunburst Split-Orb, Sun-Priestess' && look === 'enemy_la4_sun_priestess') {
    // The 252 × 320 tell already holds the palm high. Start below that
    // pose, then extend along the locked bolt, never tracking the rider.
    const lift = Math.min(1, t * 4);
    const draw = Math.sin(Math.PI * Math.min(1, t * 1.6));
    const reach = Math.max(0, Math.min(1, (t - .45) * 3));
    const recoil = Math.sin(Math.PI * Math.min(1, t * 1.5));
    const thrust = tell ? .105 * reach - .064 * draw : .105 * snap - .11 * recoil;
    const du = thrust * Math.cos(item.angle - rot) * Math.sign(w);
    const dv = thrust * Math.sin(item.angle - rot) * Math.abs(w) / h;
    const drop = tell ? .115 * (1 - lift) ** 2 : .068 * Math.sin(Math.PI * t) ** 2;
    const points = [];
    for (const v of [0, .45, .72, 1]) {
      for (const u of [0, .48, .72, .88, 1]) {
        // Keep the shaft and hem still. The crown follows the hand
        // only part way; the sleeve folds back on the launch beat.
        const arm = u >= .88 ? 1 : u === .72 ? .44 : 0;
        const weight = v <= .45 ? arm : 0;
        points.push({ u, v, du: du * weight, dv: (dv + drop * arm) * weight });
      }
    }
    return { from: -.18 * h, to: -.65 * h, dx: 0, dy: 0, pins: { columns: 5, points } };
  }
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
    case 'enemy_la3_swamp_hag': {
      if (!tell || item.form !== 'regular')
        return bend(.32, .82, tell ? .065*Math.sin(2*Math.PI*t) : .05*snap, tell ? -.07*raise : .086*snap);
      // EN15: lift the crook, then let the hanging cage describe one loop
      // relative to it. The chalk variant carries its staff farther in.
      const chalk = key.startsWith('field-la3-tough/');
      const shaft = chalk ? .735 : .79, cage = chalk ? .77 : .83;
      const turn = 2 * Math.PI * t;
      const points = [];
      for (const v of [0, .2, .32, .56, .78, 1]) {
        for (const u of [0, .58, shaft, cage, 1]) {
          const lift = u >= shaft && v <= .56 ? -.067 * raise : 0;
          const swing = u >= cage && v >= .32 && v <= .56;
          points.push({ u, v, du: swing ? .028 * Math.sin(turn) : 0,
            dv: lift + (swing ? .023 * (Math.cos(turn) - 1) : 0) });
        }
      }
      return { ...bend(.32, .82, .012 * Math.sin(turn), -.029 * raise), pins: { columns: 5, points } };
    }
    case 'enemy_la5_runecarver': // pull the mallet back, drive it into the rune
      return bend(.24, .66, tell ? -.072*raise : .093*snap, tell ? -.026*raise : .045*snap);
    case 'enemy_la6_banner_of_ruin': // cloth above the fist whips back
      return bend(.55, .92, tell ? .066*raise : -.13*snap, tell ? -.04*raise : -.055*snap);
    case 'enemy_la7_gloom_piper': {
      // The three silver bars turn about the brass shoulder pin only
      // during the trill. Keep the hood and pipes out of the rotation.
      const chin = bend(.39, .81, tell ? -.052*raise : .056*snap, tell ? -.072*raise : -.062*(1-t)*Math.cos(3*Math.PI*t));
      const phase = 2 * Math.PI * t;
      const angle = tell ? .28 * Math.sin(phase) : -.34 * Math.sin(phase / 2);
      const c = Math.cos(angle), s = Math.sin(angle), aspect = Math.abs(w / h);
      const points = [];
      for (const v of [0, .18, .33, .5, .68, 1]) {
        for (const u of [0, .24, .4, .54, .63, 1]) {
          const arm = (u - .54) * aspect, rise = v - .24;
          const weight = u <= .54 && v <= .5 ? (v === .5 && u >= .4 ? 0 : 1) : 0;
          points.push({ u, v, du: weight * ((c - 1) * arm - s * rise) / aspect,
            dv: weight * (s * arm + (c - 1) * rise) });
        }
      }
      return { ...chin, pins: { columns: 6, points } };
    }
    case 'enemy_la8_standard_of_dawn': // straighten the crossbar, vertical pulse
      if (dawn) return raiseDawn(w, h, rot, tell ? raise : snap, tell ? 16 : 32);
      return bend(.38, .89, tell ? -.067*(1-raise) : 0, tell ? -.035*raise : -.105*snap);
  }
}

// On the 174×192 standing painting the socket is at (87,41), the brass
// finial at (161,25). Level the cloth under the bar as the astrolabe rises.
function raiseDawn(w: number, h: number, rot: number, phase: number, lift: number): PictureBend {
  const c = Math.cos(rot), s = Math.sin(rot), unit = Math.abs(w)/174;
  const points = [];
  for (const y of [0, 20, 25, 41, 70, 102, 130, 166, 185, 192]) {
    for (const x of [0, 65, 87, 110, 161, 174]) {
      const u = x/174, v = y/192;
      const cloth = Math.max(0, x-87) * 16/74;
      const weight = Math.max(0, Math.min(1, (166-y)/96));
      const px = (u-.5)*w, py = (y-192 + (cloth-lift)*phase*weight)*unit;
      // Cancel the shared combat lean and squash at the planted plinth.
      points.push({ u, v, du: (px*c + py*s)/w - (u-.5), dv: (py*c - px*s)/h - (v-1) });
    }
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 6, points } };
}
